// Tiled imagery layers (satellite products, radar, map services). Tiles are fetched by the browser from the provider
// or — when the provider sends no CORS header — through the local ATLAS tile proxy.
//
// Honest time handling: the product time that is really shown is reported as the layer's data time. If the image for
// the wanted day (or frame) is not published yet, the renderer steps back to the latest one that actually loads and
// says so, instead of showing an empty layer under a "current" label.
import {
  ImageryLayer, UrlTemplateImageryProvider, WebMapServiceImageryProvider, GeographicTilingScheme, WebMercatorTilingScheme, Rectangle, Cartographic, SplitDirection,
  type ImageryProvider, type TilingScheme,
} from 'cesium';
import { getData } from '../../app/api';
import type { LayerRuntime, Meta, TimeRef } from '../../app/types';
import { styleVal, type RCtx, type Renderer } from '../base';
import { gibsScheme, WORLD } from '../../globe/engine';

const DAY = 86400e3;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
interface Cand { url: string; timeStr: string; t: number | null }

export class RasterRenderer implements Renderer {
  private layer: ImageryLayer | null = null; private key = '';
  private frames: { t: number; url: string }[] = [];
  private info: { start?: string; end?: string; period?: string } | null = null;
  private dead = false; private seq = 0; private ready = true; private retryT: any = null;
  private last: Partial<LayerRuntime> | null = null;
  /** side of the before/after comparison (Time Machine) this renderer draws on, or null for the whole globe */
  private splitDir: SplitDirection | null = null;
  setSplit(dir: SplitDirection | null) { this.splitDir = dir; if (this.layer) this.layer.splitDirection = dir ?? SplitDirection.NONE; }
  constructor(private c: RCtx) {
    const ti = c.spec.style?.timeInfo;
    if (ti) {
      // the provider's own statement about which dates exist; do not wait for it for ever
      this.ready = false;
      const go = () => { if (this.ready || this.dead) return; this.ready = true; this.sync(); };
      setTimeout(go, 3500);
      getData(ti.dataset).then((e) => { if (this.dead) return; this.info = e.data?.layers?.[ti.key] ?? null; if (this.ready) this.sync(); else go(); }).catch(go);
    }
    // layers without a dataset: the manager has just marked them as ready – say that the image is still being looked up
    if (!c.spec.dataset) queueMicrotask(() => { if (this.dead) return; this.c.report({ state: 'loading', error: undefined }); this.sync(); });
  }
  setData(data: any, _meta: Meta | null) {
    if (Array.isArray(data?.frames)) this.frames = data.frames.filter((f: any) => f && typeof f.url === 'string');
    // the manager has just written the dataset's state; the image that is really shown may be an earlier frame
    if (this.last) this.c.report(this.last);
    this.sync();
  }
  apply() { if (this.layer) { this.layer.alpha = this.alpha(); this.styleLayer(this.layer); } this.sync(); }
  setTime() { this.sync(); }
  /** identity of the image now wanted; changes at once (synchronously) when a new lookup starts */
  get wantKey() { return this.key; }
  private alpha() { return (this.c.spec.style?.opacity ?? 1) * this.c.user().opacity; }
  private styleLayer(l: ImageryLayer) {
    const st = this.c.spec.style ?? {};
    if (st.brightness !== undefined) l.brightness = st.brightness;
    if (st.contrast !== undefined) l.contrast = st.contrast;
    if (st.saturation !== undefined) l.saturation = st.saturation;
    if (st.gamma !== undefined) l.gamma = st.gamma;
    if (st.nightOnly) { l.dayAlpha = 0; l.nightAlpha = this.alpha(); }
  }
  /** wanted product time and the earlier fall-backs, honouring what the provider says is available */
  private times(): { str: string; t: number }[] {
    const st = this.c.spec.style ?? {};
    const mode = st.timeMode;
    if (!mode || mode === 'none') return [];
    const sel = this.c.time();
    let t = (sel ?? Date.now()) - (sel === null ? (st.timeLagDays ?? 1) * DAY : 0);
    const off = +styleVal(this.c, 'dayOffset', 0); if (off) t -= off * DAY;
    const end = this.info?.end ?? st.timeEnd, start = this.info?.start ?? st.timeStart;
    if (end) t = Math.min(t, Date.parse(String(end).slice(0, 10) + 'T00:00:00Z'));
    const t0 = start ? Date.parse(String(start).slice(0, 10) + 'T00:00:00Z') : -Infinity;
    if (t < t0) t = t0;
    const out: { str: string; t: number }[] = [];
    const d = new Date(t);
    if (mode === 'year') { for (let k = 0; k < 5; k++) { const y = d.getUTCFullYear() - k; out.push({ str: `${y}-01-01`, t: Date.UTC(y, 0, 1) }); } }
    else if (mode === 'month') { for (let k = 0; k < 6; k++) { const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - k, 1)); out.push({ str: iso(m.getTime()), t: m.getTime() }); } }
    else { for (let k = 0; k < 8; k++) { const x = t - k * DAY; out.push({ str: iso(x), t: Date.parse(iso(x) + 'T00:00:00Z') }); } }
    return out.filter((x) => x.t >= t0 - DAY);
  }
  private candidates(): Cand[] {
    const st = this.c.spec.style ?? {};
    if (st.frames) {
      if (!this.frames.length) return [];
      const sel = this.c.time();
      let i = this.frames.length - 1;
      const pick = styleVal<string>(this.c, 'frame', 'latest');
      if (sel !== null) { i = 0; for (let k = 0; k < this.frames.length; k++) if (this.frames[k].t <= sel) i = k; else break; }
      else if (pick === 'latest-observed') { const now = Date.now(); i = 0; for (let k = 0; k < this.frames.length; k++) if (this.frames[k].t <= now) i = k; }
      // geostationary images are published tile by tile: the newest listed frame is often still incomplete,
      // so the live view starts one frame earlier (the image time is always stated)
      if (sel === null) i = Math.max(0, i - (st.frameLag ?? (st.scheme === 'wmts-gibs' ? 1 : 0)));
      const out: Cand[] = [];
      for (let k = i; k >= Math.max(0, i - 4); k--) out.push({ url: this.frames[k].url, timeStr: '', t: this.frames[k].t });
      return out;
    }
    if (!st.url) return [];
    const ts = this.times();
    if (!ts.length) return [{ url: st.url, timeStr: '', t: null }];
    return ts.map((x) => ({ url: st.url, timeStr: x.str, t: x.t }));
  }
  private tiling(): { tiling: TilingScheme; rectangle: Rectangle | undefined; gibs: boolean } {
    const st = this.c.spec.style ?? {};
    const gibs = st.scheme === 'wmts-gibs' && st.tiling === 'geographic';
    const tiling = gibs ? gibsScheme() : st.tiling === 'geographic' ? new GeographicTilingScheme() : new WebMercatorTilingScheme();
    const rectangle = Array.isArray(st.bounds) ? Rectangle.fromDegrees(st.bounds[0], st.bounds[1], st.bounds[2], st.bounds[3]) : gibs ? WORLD() : undefined;
    return { tiling, rectangle, gibs };
  }
  /** parameters of the frame dataset, as the layer manager sends them */
  private dsParams(): string {
    const { spec } = this.c;
    const p: Record<string, any> = { ...(spec.params ?? {}) };
    for (const o of spec.options ?? []) if (o.param) p[o.key] = this.c.opt(o.key);
    return Object.entries(p).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `p.${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&');
  }
  private query(cd: Cand): string {
    const st = this.c.spec.style ?? {};
    return [cd.timeStr ? `time=${encodeURIComponent(cd.timeStr)}` : '', st.frames && cd.t !== null ? `ft=${cd.t}` : '', st.frames ? this.dsParams() : ''].filter(Boolean).join('&');
  }
  private template(cd: Cand): string {
    const { spec } = this.c, st = spec.style ?? {};
    if (st.proxy === true) { const q = this.query(cd); return `/api/tiles/${spec.id}/{z}/{x}/{y}${q ? '?' + q : ''}`; }
    const full = cd.url.replace(/\{time\}/gi, cd.timeStr);
    return st.scheme === 'tms' ? full.replace('{y}', '{reverseY}') : full;
  }
  /** Does one representative tile of this candidate really exist? Asked through the local server, which rebuilds the
   *  provider address from the layer specification (null = could not be checked). */
  private async probe(cd: Cand): Promise<boolean | null> {
    const { spec } = this.c, st = spec.style ?? {};
    let z: number, x: number, y: number;
    const pv = (spec as any).preview;
    if (pv && Number.isInteger(pv.z) && Number.isInteger(pv.x) && Number.isInteger(pv.y)) { z = pv.z; x = pv.x; y = pv.y; }
    else {
      const { tiling } = this.tiling();
      const b = Array.isArray(st.bounds) ? st.bounds : null;
      const level = Math.min(st.maxLevel ?? 3, Math.max(st.minLevel ?? 0, 3));
      const xy = tiling.positionToTileXY(Cartographic.fromDegrees(b ? (b[0] + b[2]) / 2 : 10, b ? (b[1] + b[3]) / 2 : 30), level);
      if (!xy) return null;
      z = level; x = xy.x; y = xy.y;
    }
    const q = this.query(cd);
    try {
      const r = await fetch(`/api/tiles/${spec.id}/probe?z=${z}&x=${x}&y=${y}${q ? '&' + q : ''}`);
      if (!r.ok) return null;
      const j = await r.json();
      return typeof j?.ok === 'boolean' ? j.ok : null;
    } catch { return null; }
  }
  private async sync() {
    if (this.dead || !this.ready) return;
    const cands = this.candidates();
    if (!cands.length) return;
    const wantKey = cands.map((x) => `${x.url}|${x.timeStr}|${x.t}`).join('§');
    if (wantKey === this.key) return;
    this.key = wantKey;
    clearTimeout(this.retryT);
    const my = ++this.seq;
    if (!this.layer) this.c.report({ state: 'loading', error: undefined });
    let chosen: Cand | null = null, stepped = 0;
    for (let k = 0; k < cands.length; k++) {
      const ok = await this.probe(cands[k]);
      if (this.dead || my !== this.seq) return;
      if (ok !== false) { chosen = cands[k]; stepped = k; break; }
    }
    if (chosen) { this.show(chosen, stepped); return; }
    // No candidate loads. A layer without a time dimension is still added (the browser may reach the provider even
    // if the local server cannot); a dated layer keeps what it shows. Either way the failure is stated, and retried.
    if (cands.length === 1 && cands[0].t === null && !cands[0].timeStr) this.show(cands[0], 0);
    this.last = { state: 'error', status: 'UNAVAILABLE', error: cands.length === 1 ? 'Der Kacheldienst des Anbieters antwortet derzeit nicht' : 'Für den gewählten Zeitraum ist beim Anbieter kein Bild abrufbar' };
    this.c.report(this.last);
    this.retryT = setTimeout(() => { this.key = ''; this.sync(); }, 120_000);
  }
  private show(cd: Cand, stepped: number) {
    const { spec, eng } = this.c, st = spec.style ?? {};
    const { tiling, rectangle } = this.tiling();
    let provider: ImageryProvider;
    const tile = st.tileSize ?? (st.scheme === 'wmts-gibs' ? 512 : 256);
    if (st.scheme === 'wms') {
      const full = cd.url.replace(/\{time\}/gi, cd.timeStr);
      const [base, query = ''] = full.split('?');
      const extra: Record<string, string> = {};
      for (const [k, v] of new URLSearchParams(query)) extra[k.toLowerCase()] = v;
      provider = new WebMapServiceImageryProvider({
        url: st.proxy === true ? `/api/tiles/${spec.id}/wms` : base, layers: st.wmsLayers ?? '', tilingScheme: tiling, rectangle, maximumLevel: st.maxLevel, minimumLevel: st.minLevel ?? 0, credit: st.credit,
        parameters: { transparent: true, format: st.format === 'jpg' ? 'image/jpeg' : 'image/png', ...(st.wmsParams ?? {}), ...extra, ...(cd.timeStr ? { time: cd.timeStr } : {}), ...(st.proxy === true && st.frames && cd.t !== null ? { ft: String(cd.t), ...Object.fromEntries(new URLSearchParams(this.dsParams())) } : {}) },
        tileWidth: tile, tileHeight: tile, enablePickFeatures: false,
      });
    } else {
      provider = new UrlTemplateImageryProvider({
        url: this.template(cd), tilingScheme: tiling, rectangle, maximumLevel: st.maxLevel, minimumLevel: st.minLevel ?? 0, credit: st.credit, tileWidth: tile, tileHeight: tile,
        subdomains: typeof st.subdomains === 'string' ? st.subdomains.split('') : st.subdomains, enablePickFeatures: false,
      });
    }
    const next = new ImageryLayer(provider, { alpha: this.alpha() });
    this.styleLayer(next);
    if (this.splitDir !== null) next.splitDirection = this.splitDir;
    eng.addRaster(next, spec.z ?? 0);
    const prev = this.layer;
    this.layer = next;
    // remove the previous frame a moment later so that the swap does not flash
    if (prev) setTimeout(() => eng.removeRaster(prev), st.frames ? 900 : 1500);
    // the image time in the product's own unit: a vintage (year), a month or a day; frames to the minute
    const label = !cd.timeStr ? (cd.t !== null ? new Date(cd.t).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '')
      : st.timeMode === 'year' ? `Jahrgang ${cd.timeStr.slice(0, 4)}` : st.timeMode === 'month' ? cd.timeStr.slice(0, 7) : cd.timeStr;
    this.last = {
      state: 'ok', error: undefined, ...(cd.t !== null ? { dataTime: cd.t } : {}),
      ...(label ? { note: `Bildstand ${label}${stepped ? ' – jüngere Aufnahme beim Anbieter noch nicht abrufbar' : ''}` } : {}),
      time: this.timeRef(cd),
    };
    this.c.report(this.last);
  }
  /** relation to the time line: dated products follow it (image date shown = `at`); the span is what the provider
   *  says it has (timeInfo), else the layer's declared start/end, else the listed frames */
  private timeRef(cd: Cand): TimeRef {
    const st = this.c.spec.style ?? {};
    const timed = !!st.frames || (!!st.timeMode && st.timeMode !== 'none');
    if (!timed) return { follows: 'no' };
    const unit: TimeRef['unit'] = st.frames ? 'minute' : st.timeMode === 'year' ? 'year' : st.timeMode === 'month' ? 'month' : 'day';
    let a: number | null = null, b: number | null = null;
    if (st.frames) { if (this.frames.length) { a = this.frames[0].t; b = this.frames[this.frames.length - 1].t; } }
    else {
      const start = this.info?.start ?? st.timeStart, end = this.info?.end ?? st.timeEnd;
      const day0 = (s: any) => Date.parse(String(s).slice(0, 10) + 'T00:00:00Z');
      const len = unit === 'year' ? 365.25 * DAY : unit === 'month' ? 31 * DAY : DAY;
      if (start) a = day0(start);
      b = end ? day0(end) + len - 1 : Date.now();
    }
    return { follows: 'time', at: cd.t, unit, spans: a !== null && b !== null && Number.isFinite(a) && Number.isFinite(b) && b > a ? [{ a, b }] : [] };
  }
  credit() { return this.c.spec.style?.credit ?? null; }
  destroy() { this.dead = true; clearTimeout(this.retryT); if (this.layer) this.c.eng.removeRaster(this.layer); this.layer = null; }
}
