// Country choropleth: colours the country polygons by a value per country. Two kinds of data:
// - yearly indicators (World Bank / IMF / OWID time series, server/sources/indicators.mjs) – the default;
// - recent time series per country with their own timestamps (style.mode 'series', e.g. the electricity mix of
//   server/sources/energycharts.mjs): each country shows its latest interval up to the chosen instant.
// One shared polygon primitive serves all these layers; only one of them can be shown at a time.
import { Primitive, GeometryInstance, PolygonGeometry, PolygonHierarchy, PerInstanceColorAppearance, ColorGeometryInstanceAttribute, Cartesian3, ArcType, Math as CMath } from 'cesium';
import type { Feature, LegendSpec, Meta, TimeSpan } from '../../app/types';
import type { GlobeEngine } from '../../globe/engine';
import { countryIndex, countryByIso } from '../../globe/reference';
import { auto, utcDateTime, utcTime } from '../../app/format';
import { css, lut, type RGBA } from '../expr';
import type { PickId, RCtx, Renderer, RendererCtor } from '../base';

export interface IndicatorData { id: string; years: number[]; series: Record<string, (number | null)[]>; world: (number | null)[] | null; fc: number | null; est: boolean; provider: { id: string; name: string; license: string; url: string; title: string | null; citation: string | null; updated: string | null } }

class CountrySurface {
  prim: Primitive | null = null; ids = new Map<string, PickId[]>(); private building: Promise<void> | null = null; private eng: GlobeEngine | null = null;
  owner: string | null = null;
  ensure(eng: GlobeEngine): Promise<void> {
    if (this.building) return this.building;
    this.eng = eng;
    this.building = (async () => {
      const idx = await countryIndex();
      const inst: GeometryInstance[] = [];
      const ringOf = (r: number[][]) => {
        const out: Cartesian3[] = [];
        for (let k = 0; k < r.length; k++) {
          const [x, y] = r[k];
          if (k && x === r[k - 1][0] && y === r[k - 1][1]) continue;
          out.push(Cartesian3.fromDegrees(x, Math.max(-89.99, Math.min(89.99, y))));
        }
        if (out.length > 1 && Cartesian3.equalsEpsilon(out[0], out[out.length - 1], 1e-9)) out.pop();
        return out.length >= 3 ? out : null;
      };
      idx.forEach((c, ci) => {
        const list: PickId[] = []; this.ids.set(c.props.iso3, list);
        c.polys.forEach((poly, pi) => {
          const outer = ringOf(poly[0]); if (!outer) return;
          const holes = poly.slice(1).map(ringOf).filter((r): r is Cartesian3[] => !!r).map((r) => new PolygonHierarchy(r));
          const id: PickId = { L: '@country', i: ci, k: `${c.props.iso3}#${pi}` };
          list.push(id);
          inst.push(new GeometryInstance({
            geometry: new PolygonGeometry({ polygonHierarchy: new PolygonHierarchy(outer, holes), height: 0, vertexFormat: PerInstanceColorAppearance.FLAT_VERTEX_FORMAT, arcType: ArcType.GEODESIC, granularity: CMath.toRadians(2) }),
            attributes: { color: new ColorGeometryInstanceAttribute(0, 0, 0, 0) }, id,
          }));
        });
      });
      this.prim = eng.scene.primitives.add(new Primitive({ geometryInstances: inst, appearance: new PerInstanceColorAppearance({ flat: true, translucent: true, closed: false }), asynchronous: true }));
      eng.scene.primitives.lowerToBottom(this.prim!);
      await new Promise<void>((res) => { const w = () => ((this.prim as any)?.ready ? res() : requestAnimationFrame(w)); w(); });
    })();
    return this.building;
  }
  paint(colors: Map<string, Uint8Array> | null) {
    if (!this.prim) return;
    const none = new Uint8Array([0, 0, 0, 0]);
    for (const [iso, ids] of this.ids) {
      const c = colors?.get(iso) ?? none;
      for (const id of ids) { const a = this.prim.getGeometryInstanceAttributes(id); if (a) a.color = c; }
    }
    this.prim.show = !!colors;
  }
}
export const countrySurface = new CountrySurface();

/** years with at least one country value: observed part (up to the present, before the first forecast year) and
 *  forecast part (from the provider's first forecast year; values after the present are projections in any case) */
function coverage(d: IndicatorData, nowY: number): TimeSpan[] {
  let first: number | null = null, lastObs: number | null = null, fcFirst: number | null = null, fcLast: number | null = null;
  const rows = Object.values(d.series);
  d.years.forEach((y, k) => {
    if (!rows.some((arr) => arr[k] !== null && arr[k] !== undefined)) return;
    const fc = (d.fc !== null && y >= d.fc) || y > nowY;
    if (fc) { if (fcFirst === null) fcFirst = y; fcLast = y; }
    else { if (first === null) first = y; lastObs = y; }
  });
  const yr = (a: number, b: number) => ({ a: Date.UTC(a, 0, 1), b: Date.UTC(b, 11, 31, 23, 59, 59) });
  const out: TimeSpan[] = [];
  if (first !== null && lastObs !== null) out.push({ ...yr(first, lastObs), k: d.est ? 'ESTIMATED' : 'MEASURED' });
  if (fcFirst !== null && fcLast !== null) out.push({ ...yr(fcFirst, fcLast), k: 'FORECAST' });
  return out;
}

const quantile = (sorted: number[], q: number) => {
  if (!sorted.length) return NaN;
  const p = (sorted.length - 1) * q, lo = Math.floor(p), hi = Math.ceil(p);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (p - lo);
};

class IndicatorChoropleth implements Renderer {
  private d: IndicatorData | null = null; private meta: Meta | null = null; private dead = false;
  private values = new Map<string, { v: number; y: number }>(); private rank = new Map<string, number>();
  private shownYear: number | null = null; private kind: 'measured' | 'estimated' | 'forecast' = 'measured';
  private spans: TimeSpan[] | null = null;
  constructor(private c: RCtx) { countrySurface.owner = c.spec.id; c.eng.setAnalytic(true); }
  setData(data: any, meta: Meta | null) { this.d = data; this.meta = meta; this.spans = null; this.paint(); }
  apply() { this.paint(); }
  setTime() { this.paint(); }
  private async paint() {
    const d = this.d; if (!d) return;
    await countrySurface.ensure(this.c.eng);
    if (this.dead || countrySurface.owner !== this.c.spec.id) return;
    const st = this.c.spec.style ?? {};
    const sel = this.c.time();
    const nowY = new Date().getUTCFullYear();
    const selY = sel !== null ? new Date(sel).getUTCFullYear() : null;
    const lastObs = Math.min(nowY, d.fc ? d.fc - 1 : Infinity, d.years[d.years.length - 1]);
    this.values.clear();
    let yMin = Infinity, yMax = -Infinity;
    for (const [iso, arr] of Object.entries(d.series)) {
      if (selY !== null) {
        const k = d.years.indexOf(selY);
        const v = k >= 0 ? arr[k] : null;
        if (v !== null && v !== undefined) { this.values.set(iso, { v, y: selY }); yMin = yMax = selY; }
      } else {
        for (let k = d.years.length - 1; k >= 0; k--) {
          const y = d.years[k];
          if (y > lastObs) continue;
          if (y < lastObs - 7) break;
          const v = arr[k];
          if (v !== null && v !== undefined) { this.values.set(iso, { v, y }); if (y < yMin) yMin = y; if (y > yMax) yMax = y; break; }
        }
      }
    }
    this.shownYear = selY ?? (Number.isFinite(yMax) ? yMax : null);
    this.kind = selY !== null && ((d.fc !== null && selY >= d.fc) || selY > nowY) ? 'forecast' : d.est ? 'estimated' : 'measured';
    // scale
    const scale: string = st.scale ?? 'lin';
    const tf = scale === 'log' ? (v: number) => (v > 0 ? Math.log10(v) : NaN) : (v: number) => v;
    const tv = [...this.values.values()].map((x) => tf(x.v)).filter(Number.isFinite).sort((a, b) => a - b);
    let lo = quantile(tv, 0.03), hi = quantile(tv, 0.97);
    if (scale === 'div') { const m = Math.max(Math.abs(lo), Math.abs(hi)) || 1; lo = -m; hi = m; }
    if (!(hi > lo)) { hi = lo + 1; }
    const reverse = st.pal === 'div' ? st.dir === 1 : false;
    const mapName = st.pal === 'div' ? 'rdbu' : st.dir === -1 ? 'ylorrd' : 'viridis';
    const table = lut(mapName);
    const alpha = Math.round(255 * 0.86 * this.c.user().opacity);
    const colors = new Map<string, Uint8Array>();
    const colorAt = (t: number): RGBA => { const q = Math.round((reverse ? 1 - t : t) * 255) * 4; return [table[q] / 255, table[q + 1] / 255, table[q + 2] / 255, 1]; };
    for (const [iso, x] of this.values) {
      const t = tf(x.v);
      if (!Number.isFinite(t)) continue;
      const c = colorAt(Math.max(0, Math.min(1, (t - lo) / (hi - lo))));
      colors.set(iso, new Uint8Array([c[0] * 255, c[1] * 255, c[2] * 255, alpha]));
    }
    countrySurface.paint(colors);
    // ranks (descending by value)
    this.rank.clear();
    [...this.values.entries()].sort((a, b) => b[1].v - a[1].v).forEach(([iso], i) => this.rank.set(iso, i + 1));
    const inv = scale === 'log' ? (t: number) => 10 ** t : (t: number) => t;
    const legend: LegendSpec = { type: 'ramp', even: true, title: this.c.spec.title, unit: st.unit, fmt: st.fmt, stops: [0, 0.25, 0.5, 0.75, 1].map((f) => [inv(lo + (hi - lo) * f), css(colorAt(f))] as [number, string]) };
    const yr = selY !== null ? `${selY}` : Number.isFinite(yMin) ? (yMin === yMax ? `${yMax}` : `${yMin}–${yMax}`) : '–';
    this.c.report({
      shown: colors.size, legend,
      status: this.kind === 'forecast' ? 'FORECAST' : this.kind === 'estimated' ? 'ESTIMATED' : this.meta?.status,
      dataTime: this.shownYear ? Date.UTC(this.shownYear, 11, 31) : undefined,
      time: {
        follows: 'time', unit: 'year', kind: this.kind === 'forecast' ? 'FORECAST' : this.kind === 'estimated' ? 'ESTIMATED' : 'MEASURED',
        at: colors.size && this.shownYear ? Date.UTC(this.shownYear, 6, 1) : null,
        ...(selY === null && Number.isFinite(yMin) && yMin !== yMax ? { from: Date.UTC(yMin, 6, 1) } : {}),
        spans: this.spans ??= coverage(d, nowY),
      },
      note: `${selY !== null ? `Jahr ${yr}` : `Letzter verfügbarer Wert je Land (${yr})`} · ${colors.size} Länder · ohne Wert: nicht eingefärbt · Tag-/Nachtschattierung ausgesetzt`,
    });
  }
  resolve(id: PickId): Feature | null {
    const iso = String(id.k ?? '').split('#')[0];
    const c = countryByIso(iso); if (!c) return null;
    const x = this.values.get(iso), d = this.d;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de';
    let world: number | null = null;
    if (d?.world && x) { const k = d.years.indexOf(x.y); world = k >= 0 ? d.world[k] ?? null : null; }
    return {
      id: iso, iso3: iso, title: lang === 'de' ? c.props.nameDe : c.props.name, lon: c.props.lx, lat: c.props.ly,
      value: x?.v ?? null, year: x?.y ?? null, rank: x ? `${this.rank.get(iso)} / ${this.values.size}` : null, world,
      kind: !x ? null : this.kind === 'forecast' ? (lang === 'de' ? 'Prognose' : 'forecast') : this.kind === 'estimated' ? (lang === 'de' ? 'Schätzung (modelliert)' : 'modelled estimate') : (lang === 'de' ? 'amtliche Statistik' : 'official statistics'),
      provider: d?.provider?.name ?? null, url: d?.provider?.url ?? undefined,
    };
  }
  destroy() { if (!this.dead) this.c.eng.setAnalytic(false); this.dead = true; if (countrySurface.owner === this.c.spec.id) { countrySurface.owner = null; countrySurface.paint(null); } }
}

// ---- recent time series per country (style.mode 'series') ---------------------------------------------------------------
export interface SeriesCountry { cc: string; t: number[]; s: Record<string, (number | null)[]>; step: number | null; tz: string | null; until: number | null; fetched: number; err: string | null }
export interface CountrySeriesData {
  kind: 'country-series'; total: number; maxAgeMs: number;
  /** ISO3 codes of every country the source covers, fetched or not */
  covered?: string[];
  series: Record<string, { name: string; unit: string }>;
  countries: Record<string, SeriesCountry>;
  provider: { name: string; license: string; url: string };
  /** link to the provider's page of one country: {lang} → de/en, {CC} → its code in capitals */
  link?: string;
}
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** index of the latest interval at or before `ref` that has a value in `arr` (any series when `arr` is null), or -1 */
function lastAt(c: SeriesCountry, arr: (number | null)[] | null, ref: number): number {
  for (let i = c.t.length - 1; i >= 0; i--) {
    if (c.t[i] > ref) continue;
    if (arr ? isNum(arr[i]) : Object.values(c.s).some((a) => isNum(a[i]))) return i;
  }
  return -1;
}

class CountrySeriesRenderer implements Renderer {
  private d: CountrySeriesData | null = null; private meta: Meta | null = null; private dead = false;
  private shown = new Map<string, { k: number; v: number }>();
  private ref = Date.now();
  constructor(private c: RCtx) { countrySurface.owner = c.spec.id; c.eng.setAnalytic(true); }
  setData(data: any, meta: Meta | null) { this.d = data?.kind === 'country-series' ? data : null; this.meta = meta; this.paint(); }
  apply() { this.paint(); }
  setTime() { this.paint(); }
  private async paint() {
    const d = this.d;
    if (!d) { this.c.report({ shown: 0, note: 'Unerwartetes Datenformat – nichts dargestellt' }); return; }
    await countrySurface.ensure(this.c.eng);
    if (this.dead || countrySurface.owner !== this.c.spec.id) return;
    const st = this.c.spec.style ?? {};
    const field: string = st.field;
    const sel = this.c.time();
    const ref = (this.ref = sel ?? Date.now());
    const maxAge = d.maxAgeMs || 12 * 3600e3;
    const de = document.documentElement.lang !== 'en';
    this.shown.clear();
    let tMin = Infinity, tMax = -Infinity, spanA = Infinity, spanB = -Infinity, noValue = 0, tooOld = 0;
    for (const [iso, c] of Object.entries(d.countries ?? {})) {
      const arr = c.s?.[field];
      if (!arr || !c.t?.length) { noValue++; continue; }
      const step = (c.step || 15) * 60e3;
      const first = arr.findIndex(isNum);
      if (first >= 0) { spanA = Math.min(spanA, c.t[first]); for (let i = arr.length - 1; i >= first; i--) if (isNum(arr[i])) { spanB = Math.max(spanB, c.t[i] + step); break; } }
      const k = lastAt(c, arr, ref);
      if (k < 0) { noValue++; continue; }
      if (ref - c.t[k] > maxAge) { tooOld++; continue; }
      this.shown.set(iso, { k, v: arr[k] as number });
      if (c.t[k] < tMin) tMin = c.t[k];
      if (c.t[k] > tMax) tMax = c.t[k];
    }
    // colour scale: a fixed range (shares), symmetric around zero (balances, optionally signed square root), or the
    // 3rd to 97th percentile of the shown values
    const vals = [...this.shown.values()].map((x) => x.v);
    const sq = st.scale === 'ssqrt';
    let lo: number, hi: number;
    if (isNum(st.min) && isNum(st.max)) { lo = st.min; hi = st.max; }
    else if (st.symmetric) { const m = Math.max(...vals.map(Math.abs), 0) || 1; lo = -m; hi = m; }
    else { const s2 = [...vals].sort((a, b) => a - b); lo = quantile(s2, 0.03); hi = quantile(s2, 0.97); if (!(hi > lo)) hi = lo + 1; }
    const m = Math.max(Math.abs(lo), Math.abs(hi));
    const toT = (v: number) => (sq ? 0.5 + 0.5 * Math.sign(v) * Math.sqrt(Math.min(1, Math.abs(v) / m)) : (v - lo) / (hi - lo));
    const fromT = (t: number) => { if (!sq) return lo + (hi - lo) * t; const u = 2 * t - 1; return Math.sign(u) * u * u * m; };
    const table = lut(st.colormap ?? 'viridis');
    const colorAt = (t: number): RGBA => { const q = Math.round(t * 255) * 4; return [table[q] / 255, table[q + 1] / 255, table[q + 2] / 255, 1]; };
    const alpha = Math.round(255 * 0.86 * this.c.user().opacity);
    const colors = new Map<string, Uint8Array>();
    let over = 0, under = 0;
    for (const [iso, x] of this.shown) {
      const t = toT(x.v);
      if (t > 1) over++; else if (t < 0) under++;
      const c = colorAt(Math.max(0, Math.min(1, t)));
      colors.set(iso, new Uint8Array([c[0] * 255, c[1] * 255, c[2] * 255, alpha]));
    }
    countrySurface.paint(colors);
    const legend: LegendSpec = { type: 'ramp', even: true, title: this.c.spec.title, unit: st.unit, fmt: st.fmt, stops: [0, 0.25, 0.5, 0.75, 1].map((f) => [fromT(f), css(colorAt(f))] as [number, string]) };
    const hm = (t: number) => utcTime(t, false);
    const range = !Number.isFinite(tMin) ? '–' : tMin === tMax ? `${hm(tMax)} UTC` : `${tMax - tMin >= 864e5 ? utcDateTime(tMin) : hm(tMin)}–${hm(tMax)} UTC`;
    const pending = Math.max(0, (d.total || 0) - Object.keys(d.countries ?? {}).length);
    const parts = de
      ? [sel !== null ? `Stand ${utcDateTime(sel)}: je Land das letzte Intervall bis dahin (Beginn ${range})` : `Je Land das letzte Intervall mit Wert (Beginn ${range})`, `${colors.size} Länder eingefärbt`]
      : [sel !== null ? `As of ${utcDateTime(sel)}: each country's latest interval up to then (start ${range})` : `Each country's latest interval with a value (start ${range})`, `${colors.size} countries coloured`];
    if (noValue) parts.push(de ? `${noValue} ohne Wert${sel !== null ? ' für diesen Zeitpunkt' : ''}` : `${noValue} without a value${sel !== null ? ' for this instant' : ''}`);
    if (tooOld) parts.push(de ? `${tooOld} ungefärbt: letzter Wert älter als ${Math.round(maxAge / 3600e3)} h` : `${tooOld} uncoloured: latest value older than ${Math.round(maxAge / 3600e3)} h`);
    if (over || under) parts.push(de ? `${over + under} außerhalb der Farbskala (in deren Randfarbe)` : `${over + under} outside the colour range (shown in its end colour)`);
    if (pending) parts.push(de ? `${pending} Länder noch nicht abgerufen` : `${pending} countries not fetched yet`);
    parts.push(de ? 'Tag-/Nachtschattierung ausgesetzt' : 'day/night shading suspended');
    this.c.report({
      shown: colors.size, legend, status: this.meta?.status,
      dataTime: Number.isFinite(tMin) ? tMin : undefined,
      time: {
        follows: 'time', kind: 'MEASURED', unit: 'minute',
        at: Number.isFinite(tMax) ? tMax : null, ...(tMin < tMax ? { from: tMin } : {}),
        spans: Number.isFinite(spanA) && spanB > spanA ? [{ a: spanA, b: spanB, k: 'MEASURED' }] : [],
      },
      note: parts.join(' · '),
    });
  }
  resolve(id: PickId): Feature | null {
    const iso = String(id.k ?? '').split('#')[0];
    return seriesFeature(this.d, iso, this.ref, new Set((this.c.spec.fields ?? []).map((x) => x.key)), this.shown.get(iso)?.k);
  }
  destroy() { if (!this.dead) this.c.eng.setAnalytic(false); this.dead = true; if (countrySurface.owner === this.c.spec.id) { countrySurface.owner = null; countrySurface.paint(null); } }
}

/**
 * The inspector feature of one country of a 'country-series' dataset at time `ref`: its latest interval with a value
 * (or interval `k`), the series values the layer declares in `declared`, the rest as text. Without a value from the
 * last maxAgeMs before `ref` it carries only name, place, link and fetch state. Shared by the renderer and ORION.
 */
export function seriesFeature(d: CountrySeriesData | null, iso: string, ref: number, declared: Set<string>, k?: number): Feature | null {
  const cn = countryByIso(iso); if (!cn) return null;
  const de = document.documentElement.lang !== 'en';
  const f: Feature = { id: iso, iso3: iso, title: de ? cn.props.nameDe : cn.props.name, lon: cn.props.lx, lat: cn.props.ly };
  const c = d?.countries?.[iso];
  if (!d || !c) return f;
  if (d.link) f.url = d.link.replace('{lang}', de ? 'de' : 'en').replace('{CC}', encodeURIComponent(c.cc.toUpperCase()));
  f.fetched = c.fetched;
  if (c.err) f.error = de ? `fehlgeschlagen: ${c.err}` : `failed: ${c.err}`;
  const maxAge = d.maxAgeMs || 12 * 3600e3;
  const i = k ?? lastAt(c, null, ref);
  if (i < 0 || ref - c.t[i] > maxAge) return f;
  f.t = c.t[i];
  f.interval = de ? `${c.step ?? '?'} Minuten ab ${utcTime(c.t[i], false)} UTC` : `${c.step ?? '?'} minutes from ${utcTime(c.t[i], false)} UTC`;
  const other: string[] = [];
  for (const [key, arr] of Object.entries(c.s)) {
    const v = arr[i];
    if (!isNum(v)) continue;
    if (declared.has(key)) f[key] = v;
    else other.push(`${d.series?.[key]?.name ?? key}: ${auto(v)} ${d.series?.[key]?.unit ?? ''}`.trim());
  }
  if (other.length) f.other_series = other.join(' · ');
  return f;
}
/** index of the latest interval of one country at or before `ref` with a value in series `key` (any series without), or -1 */
export const seriesLatest = (c: SeriesCountry, ref: number, key?: string) => lastAt(c, key ? c.s[key] ?? [] : null, ref);

/** custom renderer 'choropleth': yearly indicators, or with style.mode 'series' recent time series per country */
export const ChoroplethRenderer = function (c: RCtx): Renderer {
  return c.spec.style?.mode === 'series' ? new CountrySeriesRenderer(c) : new IndicatorChoropleth(c);
} as unknown as RendererCtor;
