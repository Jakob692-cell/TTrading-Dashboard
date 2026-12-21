// LayerManager — builds the layer catalogue (server-declared + locally computed layers), creates renderers,
// fetches and refreshes datasets, tracks the real status of every layer and resolves picks.
import { useStore } from '../app/store';
import { ApiError, getBinary, getData, getJson, openStream } from '../app/api';
import type { Category, Feature, LayerSpec, LayerUser, Meta, SourceInfo } from '../app/types';
import type { GlobeEngine, PickEvent } from '../globe/engine';
import { countryAt } from '../globe/reference';
import type { PickId, RCtx, Renderer, RendererCtor } from './base';
import { CLIENT_LAYERS } from './client-layers';
import { PointsRenderer } from './renderers/points';
import { TracksRenderer } from './renderers/tracks';
import { ArcsRenderer, LinesRenderer, PolygonsRenderer } from './renderers/vector';
import { RasterRenderer } from './renderers/raster';
import { GridRenderer, HeatRenderer } from './renderers/grid';
import { ChoroplethRenderer } from './renderers/choropleth';
import { SatellitesRenderer } from './renderers/satellites';
import { AstroRenderer } from './renderers/astro';
import { BuildingsRenderer } from './renderers/buildings';
import { UserFileRenderer } from './renderers/userfile';

const KIND: Record<string, RendererCtor> = { points: PointsRenderer, tracks: TracksRenderer, lines: LinesRenderer, polygons: PolygonsRenderer, arcs: ArcsRenderer, raster: RasterRenderer, grid: GridRenderer, heat: HeatRenderer };
const CUSTOM: Record<string, RendererCtor> = { choropleth: ChoroplethRenderer, satellites: SatellitesRenderer, astro: AstroRenderer, buildings: BuildingsRenderer, userfile: UserFileRenderer };
export function registerCustomRenderer(name: string, ctor: RendererCtor) { CUSTOM[name] = ctor; }

const BASE_CATEGORIES: Category[] = [];
const DEFAULT_USER: LayerUser = { on: false, opacity: 1, opts: {} };
type LonLat = { lon: number; lat: number };
interface Active {
  spec: LayerSpec; r: Renderer; timer: any; key: string; meta: Meta | null; dead: boolean; applyT: any; reloadT: any; loadedAt: number;
  /** the data last handed to the renderer, as delivered (export of the layer's data) */
  data?: any;
  /** view centre of the data shown (follow layers) */
  center?: LonLat;
  /** view centre of the last request, also while it is still running (near-range follow layers only) */
  req?: LonLat;
}

const M_PER_DEG = 111_320;
const distM = (a: LonLat, b: LonLat) => Math.hypot((a.lat - b.lat) * M_PER_DEG, (a.lon - b.lon) * M_PER_DEG * Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180));
/**
 * Near-range follow layers (spec.followStep, e.g. buildings in a few hundred metres around the view centre) follow the
 * camera in metres instead of the coarse 0.75° / 0.01° steps of regional follow layers. The step is capped at 40 % of
 * a numeric `radius` parameter, so a smaller radius is re-queried earlier. null = regional follow layer (unchanged).
 */
function followStep(spec: LayerSpec, p: Record<string, any>): number | null {
  const s = spec.followStep;
  if (spec.follow !== 'camera' || typeof s !== 'number' || !(s > 0)) return null;
  const r = Number(p.radius);
  return Number.isFinite(r) && r > 0 ? Math.min(s, 0.4 * r) : s;
}

export class LayerManager {
  private active = new Map<string, Active>();
  private specs = new Map<string, LayerSpec>();
  private unsub: (() => void)[] = [];
  private followT: any = null;
  constructor(private eng: GlobeEngine) {}

  async init() {
    let remote: { categories: Category[]; sources: Record<string, SourceInfo>; layers: LayerSpec[] } | null = null;
    try {
      remote = await getJson('/api/layers');
      getJson('/api/health').then((h) => useStore.setState({ server: { ok: true, version: h.version, datasets: h.datasets, sources: h.sources } })).catch(() => {});
    } catch {
      useStore.setState({ server: { ok: false } });
      useStore.getState().toast(useStore.getState().lang === 'de' ? 'Lokaler ATLAS-Server nicht erreichbar – nur Offline-Basiskarte verfügbar.' : 'Local ATLAS server unreachable – offline base map only.', 'err');
    }
    const all: LayerSpec[] = [];
    for (const l of [...CLIENT_LAYERS, ...(remote?.layers ?? [])]) {
      if (l.kind === 'custom' ? !CUSTOM[l.custom ?? ''] : !KIND[l.kind]) { console.warn(`[layers] ${l.id}: no renderer for ${l.kind}/${l.custom ?? ''} – hidden`); continue; }
      if (this.specs.has(l.id)) continue;
      // image sequences name their frame list in style.frames: load it like any other dataset (status, refresh, errors)
      if (!l.dataset && typeof l.style?.frames === 'string') l.dataset = l.style.frames;
      this.specs.set(l.id, l); all.push(l);
    }
    const st = useStore.getState();
    const layers = { ...st.layers };
    for (const s of all) if (!layers[s.id]) layers[s.id] = { on: !!s.defaultOn, opacity: 1, opts: {} };
    // only one choropleth at a time
    let chor = false;
    for (const s of all) if (s.custom === 'choropleth' && layers[s.id].on) { if (chor) layers[s.id] = { ...layers[s.id], on: false }; chor = true; }
    useStore.setState({ catalog: all, categories: remote?.categories ?? BASE_CATEGORIES, sources: remote?.sources ?? {}, catalogLoaded: true, layers });
    for (const s of all) if (layers[s.id].on) this.activate(s.id);
    this.unsub.push(useStore.subscribe((s, p) => this.onState(s, p)));
    this.unsub.push(this.eng.onClick((e) => this.onClick(e)));
    this.unsub.push(this.eng.onHover((e) => this.onHover(e)));
    this.unsub.push(this.eng.onTick((dt, now) => { for (const a of this.active.values()) if (a.r.tick) { try { a.r.tick(dt, now); } catch (e) { console.error(a.spec.id, e); } } }));
    this.unsub.push(openStream((type, d) => { if (type === 'dataset') this.onDataset(d); }));
    document.addEventListener('visibilitychange', this.onVisible);
  }
  private onVisible = () => { if (document.visibilityState === 'visible') for (const [id, a] of this.active) if (a.spec.dataset && Date.now() - a.loadedAt > this.refreshMs(a)) this.load(id); };

  spec(id: string) { return this.specs.get(id); }
  /** adds (or replaces) a layer that exists only in this browser, e.g. a file the user loaded */
  addLocal(spec: LayerSpec, on = true) {
    const had = this.specs.has(spec.id);
    if (had) this.deactivate(spec.id);
    this.specs.set(spec.id, spec);
    const st = useStore.getState();
    const catalog = had ? st.catalog.map((s) => (s.id === spec.id ? spec : s)) : [...st.catalog, spec];
    // a new layers entry: onState activates the layer when it is on
    useStore.setState({ catalog, layers: { ...st.layers, [spec.id]: { ...(st.layers[spec.id] ?? DEFAULT_USER), on } } });
  }
  removeLocal(id: string) {
    this.deactivate(id);
    this.specs.delete(id);
    const st = useStore.getState();
    const layers = { ...st.layers }, runtime = { ...st.runtime };
    delete layers[id]; delete runtime[id];
    useStore.setState({ catalog: st.catalog.filter((s) => s.id !== id), layers, runtime });
  }
  renderer(id: string) { return this.active.get(id)?.r; }
  /** data and envelope of an active layer as last loaded (null: off, still loading or failed before any data) */
  exportData(id: string): { data: any; meta: Meta | null } | null {
    const a = this.active.get(id);
    return a && a.data !== undefined && a.data !== null ? { data: a.data, meta: a.meta } : null;
  }
  private user(id: string): LayerUser { return useStore.getState().layers[id] ?? DEFAULT_USER; }
  private opt(spec: LayerSpec, key: string) {
    const v = this.user(spec.id).opts[key];
    if (v !== undefined) return v;
    return (spec.options ?? []).find((o) => o.key === key)?.default;
  }
  private time() { const s = useStore.getState(); return s.live ? null : s.time; }
  private refreshMs(a: Active) { return Math.max(10_000, a.spec.refreshMs ?? a.meta?.ttlMs ?? 300_000); }

  private onState(s: ReturnType<typeof useStore.getState>, p: ReturnType<typeof useStore.getState>) {
    if (s.layers !== p.layers) {
      for (const [id, spec] of this.specs) {
        const a = s.layers[id], b = p.layers[id];
        if (a === b) continue;
        const on = !!a?.on, was = this.active.has(id);
        if (on && !was) {
          if (spec.custom === 'choropleth') for (const [oid, o] of this.active) if (o.spec.custom === 'choropleth' && oid !== id) useStore.getState().toggleLayer(oid, false);
          this.activate(id);
        } else if (!on && was) this.deactivate(id);
        else if (on && was && b && (a!.opacity !== b.opacity || a!.opts !== b.opts)) {
          const act = this.active.get(id)!;
          if (this.paramKey(spec) !== act.key) { clearTimeout(act.reloadT); act.reloadT = setTimeout(() => this.load(id), 220); }
          else { clearTimeout(act.applyT); act.applyT = setTimeout(() => { if (!act.dead) { try { act.r.apply(); } catch (e) { console.error(id, e); } } }, 50); }
        }
      }
    }
    if (s.time !== p.time || s.live !== p.live) { const t = this.time(); for (const a of this.active.values()) { try { a.r.setTime?.(t); } catch (e) { console.error(a.spec.id, e); } } }
    if (s.camera !== p.camera) { clearTimeout(this.followT); this.followT = setTimeout(() => this.follow(), 900); }
  }

  /** layers with follow:'camera' re-query around the view centre */
  private follow() {
    for (const [id, a] of this.active) {
      if (a.spec.follow !== 'camera') continue;
      const c = this.eng.viewCenter(); if (!c) continue;
      const h = useStore.getState().camera.height / 1000;
      if (a.spec.maxZoomKm && h > a.spec.maxZoomKm) continue;
      const step = followStep(a.spec, this.params(a.spec));
      if (step !== null) {
        // near-range layer: measured from the last request (a slow request is not started again for every small move)
        const ref = a.req ?? a.center, fresh = !a.loadedAt || Date.now() - a.loadedAt < this.refreshMs(a);
        if (ref && distM(ref, c) < step && fresh) continue;
      } else if (a.center && Math.abs(a.center.lat - c.lat) < 0.75 && Math.abs(a.center.lon - c.lon) * Math.cos((c.lat * Math.PI) / 180) < 0.75) continue;
      this.load(id);
    }
  }
  private params(spec: LayerSpec, center?: LonLat | null): Record<string, any> {
    const p: Record<string, any> = { ...(spec.params ?? {}) };
    for (const o of spec.options ?? []) if (o.param) p[o.key] = this.opt(spec, o.key);
    if (spec.follow === 'camera' && center) {
      const step = followStep(spec, p);
      if (step === null) { p.lat = +center.lat.toFixed(2); p.lon = +center.lon.toFixed(2); }
      else {
        // grid of half the follow step: the query centre stays within a few dozen metres of the view centre, and
        // nearby views produce the same parameters (server cache)
        const dLat = step / 2 / M_PER_DEG, lat = Math.round(center.lat / dLat) * dLat;
        const dLon = dLat / Math.max(0.05, Math.cos((lat * Math.PI) / 180));
        let lon = Math.round(center.lon / dLon) * dLon;
        if (lon > 180) lon -= 360; else if (lon < -180) lon += 360;
        p.lat = +lat.toFixed(5); p.lon = +lon.toFixed(5);
      }
    }
    return p;
  }
  /** near-range follow layer while the camera is above its maxZoomKm: nothing is queried */
  private tooFar(spec: LayerSpec) {
    return !!spec.maxZoomKm && followStep(spec, this.params(spec)) !== null && useStore.getState().camera.height > spec.maxZoomKm * 1000;
  }
  private paramKey(spec: LayerSpec) { const p = this.params(spec); delete p.lat; delete p.lon; return JSON.stringify(p); }

  private activate(id: string) {
    const spec = this.specs.get(id); if (!spec || this.active.has(id)) return;
    const Ctor = spec.kind === 'custom' ? CUSTOM[spec.custom ?? ''] : KIND[spec.kind];
    const set = useStore.getState().setRuntime;
    const act = { spec, r: null as any, timer: null, key: '', meta: null, dead: false, applyT: null, reloadT: null, loadedAt: 0 } as Active;
    const ctx: RCtx = {
      eng: this.eng, spec, user: () => this.user(id), opt: (k) => this.opt(spec, k), time: () => this.time(),
      report: (p) => { if (!act.dead) set(id, p); }, reload: () => this.load(id),
    };
    try { act.r = new Ctor(ctx); } catch (e: any) { console.error(id, e); set(id, { state: 'error', error: String(e?.message ?? e) }); return; }
    this.active.set(id, act);
    if (spec.dataset) this.load(id);
    else set(id, { state: 'ok', status: spec.file ? 'USER' : spec.computed ? 'COMPUTED' : spec.nominal ?? undefined, updated: Date.now(), error: undefined });
  }
  private deactivate(id: string) {
    const a = this.active.get(id); if (!a) return;
    a.dead = true; clearTimeout(a.timer); clearTimeout(a.applyT); clearTimeout(a.reloadT);
    try { a.r.destroy(); } catch (e) { console.error(id, e); }
    this.active.delete(id);
    useStore.getState().setRuntime(id, { state: 'idle', shown: undefined, legend: undefined });
    const sel = useStore.getState().selection;
    if (sel?.kind === 'feature' && sel.layerId === id) useStore.getState().select(null);
  }
  async load(id: string) {
    const a = this.active.get(id); if (!a || !a.spec.dataset) return;
    const { spec } = a, set = useStore.getState().setRuntime, ds: string = a.spec.dataset;
    clearTimeout(a.timer);
    if (this.tooFar(spec)) {
      // near-range layer seen from too far away: no query (follow() loads once the camera is close enough); what is
      // already shown stays, the layer panel asks to zoom in
      if (!a.loadedAt && useStore.getState().runtime[id]?.state !== 'idle') set(id, { state: 'idle', error: undefined });
      return;
    }
    const center = spec.follow === 'camera' ? this.eng.viewCenter() : null;
    const params = this.params(spec, center);
    const key = this.paramKey(spec), tag = JSON.stringify(params);
    (a as any).tag = tag; a.key = key;
    const near = !!center && followStep(spec, params) !== null;
    if (near) a.req = center!;
    if (useStore.getState().runtime[id]?.state !== 'ok') set(id, { state: 'loading', error: undefined });
    try {
      let meta: Meta, data: any;
      if (spec.style?.binary === true) { const r = await getBinary(ds, params); meta = r.meta; data = r.buf; }
      else { const r = await getData(ds, params); meta = r.meta; data = r.data; }
      if (a.dead || (a as any).tag !== tag) return;
      a.meta = meta; a.loadedAt = Date.now(); if (center) a.center = center;
      set(id, { state: 'ok', status: meta.status, meta, count: meta.count, updated: Date.now(), dataTime: meta.dataTime, note: meta.note, error: meta.error ?? undefined });
      a.data = data;
      a.r.setData(data, meta);
    } catch (e: any) {
      if (a.dead || (a as any).tag !== tag) return;
      if (near) a.req = undefined; // the next camera move tries again
      const unreachable = !(e instanceof ApiError);
      set(id, { state: 'error', status: e instanceof ApiError && e.status === 503 ? 'UNAVAILABLE' : 'OFFLINE', error: unreachable ? 'Lokaler Server nicht erreichbar' : e.message });
      if (!unreachable) console.warn(`[layer ${id}]`, e.message);
    }
    if (!a.dead) a.timer = setTimeout(() => { if (document.visibilityState === 'visible') this.load(id); }, this.refreshMs(a));
  }
  private onDataset(ev: { dataset: string }) {
    for (const [id, a] of this.active) if (a.spec.dataset === ev.dataset && Date.now() - a.loadedAt > 4000) { clearTimeout(a.reloadT); a.reloadT = setTimeout(() => this.load(id), 400); }
  }

  /** feature behind a pick result */
  private resolve(picked: any): { layerId: string; feature: Feature; meta: Meta | null } | null {
    const pid: PickId | undefined = picked?.id;
    if (!pid || typeof pid.L !== 'string') return null;
    let layerId = pid.L;
    if (layerId === '@country') { const c = [...this.active.values()].find((a) => a.spec.custom === 'choropleth'); if (!c) return null; layerId = c.spec.id; }
    const a = this.active.get(layerId); if (!a?.r.resolve) return null;
    let f: Feature | null = null;
    try { f = a.r.resolve(pid); } catch { f = null; }
    return f ? { layerId, feature: f, meta: a.meta } : null;
  }
  private onClick(e: PickEvent) {
    const st = useStore.getState();
    if ((window as any).__atlasClickCapture?.(e)) return;
    if (e.picked?.id?.intel) return; // pin of the research module: handled there
    if (typeof e.picked?.id?.orion === 'number') return; // numbered mark of an ORION answer: handled there
    const hit = this.resolve(e.picked);
    if (hit) { st.select({ kind: 'feature', layerId: hit.layerId, feature: hit.feature, meta: hit.meta ?? undefined }); return; }
    if (e.lon === null || e.lat === null) { st.select(null); return; }
    const c = st.camera.height > 60_000 ? countryAt(e.lon, e.lat) : null;
    if (c) st.select({ kind: 'country', iso3: c.iso3 });
    else st.select({ kind: 'point', lon: e.lon, lat: e.lat });
  }
  private onHover(e: PickEvent | null) {
    const st = useStore.getState();
    const hit = e ? this.resolve(e.picked) : null;
    if (!hit || !e) { if (st.hover) useStore.setState({ hover: null }); this.eng.canvas.style.cursor = ''; return; }
    const spec = this.specs.get(hit.layerId)!;
    const title = String(hit.feature[spec.titleField ?? 'title'] ?? hit.feature.title ?? hit.feature.name ?? hit.feature.id ?? '');
    useStore.setState({ hover: { x: e.x, y: e.y, layerId: hit.layerId, title, feature: hit.feature } });
    this.eng.canvas.style.cursor = 'pointer';
  }
  /** values of active gridded layers under a coordinate (cursor read-out) */
  sampleAt(lon: number, lat: number): { layerId: string; value: number; unit?: string }[] {
    const out: { layerId: string; value: number; unit?: string }[] = [];
    for (const [id, a] of this.active) if (a.r.sample) { const s = a.r.sample(lon, lat); if (s) out.push({ layerId: id, value: s.value, unit: s.unit }); }
    return out;
  }
  credits(): string[] {
    const st = useStore.getState(), out = new Set<string>();
    for (const a of this.active.values()) {
      const c = a.r.credit?.() ?? (a.spec.source ? st.sources[a.spec.source]?.attribution : null);
      if (c) out.add(c);
    }
    return [...out];
  }
  /** select the i-th feature of an active layer (used by lists, tours and tests) */
  selectIndex(layerId: string, i: number): boolean {
    const hit = this.resolve({ id: { L: layerId, i } });
    if (!hit) return false;
    useStore.getState().select({ kind: 'feature', layerId: hit.layerId, feature: hit.feature, meta: hit.meta ?? undefined });
    return true;
  }
  reloadAll() { for (const id of this.active.keys()) this.load(id); }
  destroy() { for (const u of this.unsub) u(); document.removeEventListener('visibilitychange', this.onVisible); for (const id of [...this.active.keys()]) this.deactivate(id); }
}

let _mgr: LayerManager | null = null;
export const setManager = (m: LayerManager | null) => { _mgr = m; (window as any).__atlasManager = m; };
export const manager = () => _mgr;
