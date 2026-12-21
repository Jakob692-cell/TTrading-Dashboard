// Export of the data a layer has loaded, as CSV or GeoJSON. Every row carries its provenance (source, licence, status,
// data time, retrieval time); units go into the column names. Only what ATLAS actually loaded is written: the layer's
// filter options and the time slider apply exactly as on the globe, nothing is added, estimated or rounded beyond
// 6 decimal places of a degree (about 0.1 m).
import type { Feature, LayerSpec, Meta } from '../app/types';
import { tr, trL, useStore } from '../app/store';
import { num, statusLabel } from '../app/format';
import { buildFilter } from '../layers/base';
import { toTable } from '../layers/expr';
import { manager } from '../layers/manager';
import { normalizeGrid } from '../layers/renderers/grid';
import type { CountrySeriesData } from '../layers/renderers/choropleth';
import { USER_DATA } from '../layers/userdata';
import { countryByIso } from '../globe/reference';
import { fileStamp, isoStamp, toCsv } from './indicators';

export type ExportFormat = 'csv' | 'geojson';
type Shape = 'rows' | 'grid' | 'indicator';
const ROW_KINDS = new Set(['points', 'tracks', 'lines', 'polygons', 'heat']);
/** geometry and internal keys: written as coordinates / geometry, never as plain columns */
const GEOM = new Set(['lon', 'lat', 'paths', 'path', 'polygons', 'from', 'to']);
const MAX_COLS = 120, MAX_CELL = 2000;

function shape(spec: LayerSpec): Shape | null {
  if (spec.file) return 'rows';
  if (spec.kind === 'custom') return spec.custom === 'choropleth' ? 'indicator' : null;
  if (ROW_KINDS.has(spec.kind)) return 'rows';
  if (spec.kind === 'grid') return 'grid';
  return null;
}
/** formats offered for a layer (empty: nothing exportable, e.g. image tiles or computed scenes) */
export function exportFormats(spec: LayerSpec): ExportFormat[] {
  const s = shape(spec);
  return !s ? [] : s === 'indicator' ? ['csv'] : ['csv', 'geojson'];
}

interface Prov { source: string; url: string; license: string; status: string; statusCode: string; dataTime: string; fetched: string; note: string }
interface Prepared {
  spec: LayerSpec; prov: Prov; rows: Feature[]; total: number;
  /** columns in order; units by column key */
  cols: string[]; units: Record<string, string>; labels: Record<string, string>;
  /** what limited the rows (filter options, time slider), for the toast and the GeoJSON metadata */
  limits: string[];
  /** a GeoJSON geometry can be built (false for the long table of a country indicator) */
  geo: boolean;
}

const f6 = (x: number) => +x.toFixed(6);
const isNum = (v: any): v is number => typeof v === 'number' && Number.isFinite(v);

function provenance(spec: LayerSpec, meta: Meta | null): Prov {
  if (spec.file) {
    return {
      source: tr(`Eigene Datei: ${spec.file.name}`, `Own file: ${spec.file.name}`), url: '', license: tr('unbekannt (eigene Datei)', 'unknown (own file)'),
      status: statusLabel('USER'), statusCode: 'USER', dataTime: '', fetched: isoStamp(spec.file.loaded),
      note: tr('Inhalt von ATLAS nicht geprüft', 'content not checked by ATLAS'),
    };
  }
  const st = useStore.getState();
  const src = spec.source ? st.sources[spec.source] : undefined;
  const code = meta?.status ?? st.runtime[spec.id]?.status ?? '';
  const cached = !!meta?.stale;
  return {
    source: meta?.sourceName || src?.name || '', url: meta?.sourceUrl || src?.homepage || '', license: meta?.license || src?.license || '',
    status: code ? statusLabel(code) : '', statusCode: code, dataTime: isoStamp(meta?.dataTime), fetched: isoStamp(meta?.fetchedAt),
    note: cached ? tr(`aus Zwischenspeicher${meta?.error ? ` – Quelle zuletzt gestört: ${meta.error}` : ''}`, `from cache${meta?.error ? ` – source last failing: ${meta.error}` : ''}`) : '',
  };
}

/** epoch milliseconds in time fields become ISO 8601 (UTC); other values stay as delivered */
function timeKeys(spec: LayerSpec): Set<string> {
  const s = new Set<string>();
  for (const f of spec.fields ?? []) if (f.fmt === 'datetime' || f.fmt === 'age' || f.fmt === 'date') s.add(f.key);
  if (spec.timeField) s.add(spec.timeField);
  return s;
}

function rowsOf(spec: LayerSpec): { data: any; meta: Meta | null } | null {
  if (spec.file) { const u = USER_DATA.get(spec.id); return u ? { data: { features: u.rows }, meta: null } : null; }
  return manager()?.exportData(spec.id) ?? null;
}

function prepare(spec: LayerSpec): Prepared | null {
  const s = shape(spec); if (!s) return null;
  const got = rowsOf(spec); if (!got) return null;
  const { data, meta } = got;
  const prov = provenance(spec, meta);
  const units: Record<string, string> = {}, labels: Record<string, string> = {};
  for (const f of spec.fields ?? []) { if (f.unit) units[f.key] = f.unit; labels[f.key] = trL(f); }

  if (s === 'indicator' && (data as any)?.kind === 'country-series') {
    // recent time series per country (e.g. the electricity mix): one row per country and interval, every series as
    // delivered; the whole loaded window (each country's own timestamps), not only the instant on the globe
    const d = data as CountrySeriesData;
    const present = new Set<string>();
    for (const c of Object.values(d.countries ?? {})) for (const k of Object.keys(c.s ?? {})) present.add(k);
    const keys = [...(spec.fields ?? []).map((f) => f.key).filter((k) => present.has(k)), ...[...present].filter((k) => !(spec.fields ?? []).some((f) => f.key === k)).sort()];
    const rows: Feature[] = [];
    for (const [iso, c] of Object.entries(d.countries ?? {})) {
      const cn = countryByIso(iso);
      const name = cn ? (useStore.getState().lang === 'de' ? cn.props.nameDe || cn.props.name : cn.props.name) : '';
      (c.t ?? []).forEach((t, i) => {
        const r: Feature = { iso3: iso, name, start: isoStamp(t), minutes: c.step ?? '' };
        let any = false;
        for (const k of keys) { const v = c.s?.[k]?.[i]; if (typeof v === 'number' && Number.isFinite(v)) { r[k] = v; any = true; } }
        if (any) rows.push(r);
      });
    }
    for (const k of keys) {
      const u = d.series?.[k]?.unit; if (u) units[k] = u;
      if (!labels[k]) labels[k] = d.series?.[k]?.name ?? k;
    }
    if (d.provider?.name) { prov.source = d.provider.name; prov.url = d.provider.url || prov.url; prov.license = d.provider.license || prov.license; }
    Object.assign(labels, { iso3: 'ISO 3166-1 alpha-3', name: tr('Land', 'Country'), start: tr('Beginn des Intervalls (UTC)', 'Interval start (UTC)'), minutes: tr('Länge des Intervalls', 'Interval length') });
    units.minutes = 'min';
    return { spec, prov, rows, total: rows.length, cols: ['iso3', 'name', 'start', 'minutes', ...keys], units, labels, limits: [tr('alle geladenen Intervalle (letzte 24 Stunden je Land), unabhängig von der Zeitleiste', 'all loaded intervals (last 24 hours per country), independent of the time slider')], geo: false };
  }

  if (s === 'indicator') {
    const d = data as { years?: number[]; series?: Record<string, (number | null)[]>; fc?: number | null; est?: boolean; provider?: { name?: string; license?: string; url?: string } };
    if (!d?.years || !d.series) return null;
    const unit = meta?.unit ?? (Array.isArray(spec.legend) ? spec.legend[0]?.unit : spec.legend?.unit) ?? '';
    const rows: Feature[] = [];
    for (const [iso, arr] of Object.entries(d.series)) {
      const c = countryByIso(iso);
      const name = c ? (useStore.getState().lang === 'de' ? c.props.nameDe || c.props.name : c.props.name) : '';
      arr.forEach((v, k) => {
        if (v === null || v === undefined || !Number.isFinite(v)) return;
        const y = d.years![k];
        const kind = d.fc !== null && d.fc !== undefined && y >= d.fc ? tr('Prognose', 'forecast') : d.est ? tr('Schätzung', 'estimate') : tr('gemessen', 'measured');
        rows.push({ iso3: iso, name, year: y, value: v, kind });
      });
    }
    if (d.provider?.name) { prov.source = d.provider.name; prov.url = d.provider.url || prov.url; prov.license = d.provider.license || prov.license; }
    const cols = ['iso3', 'name', 'year', 'value', 'kind'];
    if (unit) units.value = unit;
    Object.assign(labels, { iso3: 'ISO 3166-1 alpha-3', name: tr('Land', 'Country'), year: tr('Jahr', 'Year'), value: trL(spec.title), kind: tr('Art des Werts', 'Kind of value') });
    return { spec, prov, rows, total: rows.length, cols, units, labels, limits: [], geo: false };
  }

  if (s === 'grid') {
    const g = normalizeGrid(data, meta);
    if (!g) return null;
    const rows: Feature[] = [];
    for (let j = 0; j < g.ny; j++) for (let i = 0; i < g.nx; i++) {
      const v = g.values[j * g.nx + i];
      if (v === null || v === undefined || Number.isNaN(v)) continue;
      const lon = ((((g.lon0 + i * g.dx) + 180) % 360) + 360) % 360 - 180;
      rows.push({ lon: f6(lon), lat: f6(g.lat0 + j * g.dy), value: v });
    }
    if (g.unit) units.value = g.unit;
    labels.value = trL(spec.title);
    const cols = ['value'];
    if (g.validTime) { cols.push('valid'); for (const r of rows) r.valid = isoStamp(g.validTime); labels.valid = tr('gültig für', 'valid for'); }
    return { spec, prov, rows, total: rows.length, cols, units, labels, limits: [tr(`Gitterpunkte ${num(g.dx, 2)}° × ${num(g.dy, 2)}°, Zellmitten`, `grid points ${num(g.dx, 2)}° × ${num(g.dy, 2)}°, cell centres`)], geo: true };
  }

  // rows: points, tracks, lines, areas, own files
  const t = toTable(data);
  const st = useStore.getState(), user = st.layers[spec.id];
  const opt = (k: string) => { const v = user?.opts?.[k]; return v !== undefined ? v : (spec.options ?? []).find((o) => o.key === k)?.default; };
  const flt = buildFilter(spec, opt);
  const sel = st.live ? null : st.time, tf = spec.timeField;
  // columnar datasets number their rows: that index is no identifier of the source
  const synthId = !!data && typeof data.n === 'number' && Array.isArray(data.lon) && !Array.isArray(data.id);
  const rows: Feature[] = [];
  let cut = 0;
  for (let i = 0; i < t.n; i++) {
    if (flt && !flt(t.get, i)) continue;
    if (tf && sel !== null && +t.get(i, tf) > sel) { cut++; continue; }
    const r = t.row(i);
    if (!r) continue;
    // a copy: the time fields are rewritten below, the layer keeps drawing from the original rows
    if (synthId) { const { id: _drop, ...rest } = r; rows.push(rest); } else rows.push({ ...r });
  }
  const limits: string[] = [];
  if (flt) limits.push(tr('Filteroptionen der Ebene angewendet', "layer's filter options applied"));
  if (cut) limits.push(tr(`${num(cut)} Objekte nach dem gewählten Zeitpunkt ${isoStamp(sel)} ausgelassen`, `${num(cut)} objects after the selected time ${isoStamp(sel)} left out`));
  // columns: identifiers and title first, then the declared fields, then whatever else the rows carry (first seen)
  const seen = new Set<string>(), order: string[] = [];
  const n = Math.min(rows.length, 20000);
  for (let i = 0; i < n; i++) {
    const r = rows[i];
    for (const k of Object.keys(r)) {
      if (seen.has(k) || GEOM.has(k) || k.startsWith('_')) continue;
      const v = r[k];
      if (v === null || v === undefined || typeof v === 'object') continue;
      seen.add(k); order.push(k);
    }
  }
  const pref = ['id', spec.titleField ?? 'title', 'name', ...(spec.fields ?? []).map((f) => f.key)];
  const all = [...new Set([...pref.filter((k) => seen.has(k)), ...order])];
  const cols = all.slice(0, MAX_COLS);
  if (all.length > MAX_COLS) limits.push(tr(`nur die ersten ${MAX_COLS} von ${all.length} Attributen`, `first ${MAX_COLS} of ${all.length} attributes only`));
  const tk = timeKeys(spec);
  for (const r of rows) for (const k of tk) if (isNum(r[k]) && r[k] > 1e11) r[k] = isoStamp(r[k]);
  return { spec, prov, rows, total: t.n, cols, units, labels, limits, geo: true };
}

// ---- geometry ------------------------------------------------------------------------------------------------------
const pairs = (flat: number[], close: boolean): [number, number][] => {
  const out: [number, number][] = [];
  for (let k = 0; k + 1 < flat.length; k += 2) if (isNum(flat[k]) && isNum(flat[k + 1])) out.push([f6(flat[k]), f6(flat[k + 1])]);
  if (close && out.length && (out[0][0] !== out[out.length - 1][0] || out[0][1] !== out[out.length - 1][1])) out.push([out[0][0], out[0][1]]);
  return out;
};
const polysOf = (r: Feature): [number, number][][][] | null => (Array.isArray(r.polygons) && r.polygons.length ? r.polygons.map((p: number[][]) => p.map((ring) => pairs(ring, true)).filter((ring) => ring.length >= 4)).filter((p: any[]) => p.length) : null);
const pathsOf = (r: Feature): [number, number][][] | null => {
  const ps = Array.isArray(r.paths) ? r.paths : Array.isArray(r.path) ? [r.path] : null;
  return ps?.length ? ps.map((p: number[]) => pairs(p, false)).filter((p: any[]) => p.length >= 2) : null;
};
function geometry(r: Feature): any {
  const polys = polysOf(r);
  if (polys?.length) return polys.length === 1 ? { type: 'Polygon', coordinates: polys[0] } : { type: 'MultiPolygon', coordinates: polys };
  const paths = pathsOf(r);
  if (paths?.length) return paths.length === 1 ? { type: 'LineString', coordinates: paths[0] } : { type: 'MultiLineString', coordinates: paths };
  if (isNum(r.lon) && isNum(r.lat)) return { type: 'Point', coordinates: [f6(r.lon), f6(r.lat)] };
  return null;
}
const wktPts = (ps: [number, number][]) => ps.map((p) => `${p[0]} ${p[1]}`).join(', ');
function wkt(g: any): string {
  if (!g) return '';
  switch (g.type) {
    case 'Polygon': return `POLYGON (${g.coordinates.map((r: any) => `(${wktPts(r)})`).join(', ')})`;
    case 'MultiPolygon': return `MULTIPOLYGON (${g.coordinates.map((p: any) => `(${p.map((r: any) => `(${wktPts(r)})`).join(', ')})`).join(', ')})`;
    case 'LineString': return `LINESTRING (${wktPts(g.coordinates)})`;
    case 'MultiLineString': return `MULTILINESTRING (${g.coordinates.map((r: any) => `(${wktPts(r)})`).join(', ')})`;
    default: return '';
  }
}
const cell = (v: any) => (v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v).slice(0, MAX_CELL) : typeof v === 'string' && v.length > MAX_CELL ? v.slice(0, MAX_CELL) : v);

// ---- writers -------------------------------------------------------------------------------------------------------
export function buildCsv(p: Prepared): string {
  const head = (k: string) => (p.units[k] ? `${k} [${p.units[k]}]` : k);
  const geoms = p.geo ? p.rows.map(geometry) : null;
  // lines and areas: the geometry as WKT; their lon/lat only when the source delivered them (not the centre ATLAS
  // computed for a file's line or area)
  const hasWkt = !!geoms?.some((g) => g && g.type !== 'Point');
  const hasLL = p.geo && p.rows.some((r) => isNum(r.lon) && isNum(r.lat));
  const prov = [tr('quelle', 'source'), tr('quelle_url', 'source_url'), tr('lizenz', 'license'), 'status', tr('datenstand_utc', 'data_time_utc'), tr('abgerufen_utc', 'fetched_utc'), tr('hinweis', 'note')];
  const header = [...p.cols.map(head), ...(hasLL ? ['lon', 'lat'] : []), ...(hasWkt ? ['wkt'] : []), ...prov];
  const pv = [p.prov.source, p.prov.url, p.prov.license, p.prov.status, p.prov.dataTime, p.prov.fetched, p.prov.note];
  const out: any[][] = [header];
  p.rows.forEach((r, i) => {
    const synth = !!r._c;
    out.push([
      ...p.cols.map((k) => cell(r[k])),
      ...(hasLL ? (synth || !isNum(r.lon) || !isNum(r.lat) ? ['', ''] : [f6(r.lon), f6(r.lat)]) : []),
      ...(hasWkt ? [wkt(geoms![i])] : []),
      ...pv,
    ]);
  });
  return toCsv(out);
}

export function buildGeoJSON(p: Prepared): string {
  const features = p.rows.map((r) => {
    const props: Record<string, any> = {};
    for (const k of p.cols) if (r[k] !== undefined) props[k] = cell(r[k]);
    return { type: 'Feature', geometry: geometry(r), properties: props };
  });
  const s = p.spec;
  const atlas = {
    layer: s.id, title: trL(s.title), source: p.prov.source, sourceUrl: p.prov.url || null, license: p.prov.license, status: p.prov.statusCode || null, statusLabel: p.prov.status || null,
    dataTime: p.prov.dataTime || null, fetched: p.prov.fetched || null, exported: isoStamp(Date.now()), note: p.prov.note || null,
    rows: p.rows.length, loaded: p.total, limits: p.limits,
    fields: Object.fromEntries(p.cols.map((k) => [k, { label: p.labels[k] ?? null, unit: p.units[k] ?? null }])),
    file: s.file ? { name: s.file.name, format: s.file.format, crs: s.file.crs, modified: isoStamp(s.file.modified) } : undefined,
  };
  // "atlas" is a foreign member (RFC 7946, 6.1): GeoJSON readers ignore it, the provenance travels with the file
  return JSON.stringify({ type: 'FeatureCollection', atlas, features });
}

function download(name: string, text: string, mime: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/** writes the layer's loaded data as a file; false (with a message) when there is nothing to write */
export function exportLayer(spec: LayerSpec, fmt: ExportFormat): boolean {
  const st = useStore.getState();
  const p = exportFormats(spec).includes(fmt) ? prepare(spec) : null;
  if (!p) { st.toast(tr(`„${trL(spec.title)}“: keine geladenen Daten zum Exportieren.`, `“${trL(spec.title)}”: no loaded data to export.`), 'err'); return false; }
  if (!p.rows.length) { st.toast(tr(`„${trL(spec.title)}“: keine Objekte im aktuellen Ausschnitt der Ebene.`, `“${trL(spec.title)}”: no objects in the layer's current selection.`), 'err'); return false; }
  const base = `atlas-${spec.id.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '')}-${fileStamp()}`;
  if (fmt === 'csv') download(`${base}.csv`, buildCsv(p), 'text/csv;charset=utf-8');
  else download(`${base}.geojson`, buildGeoJSON(p), 'application/geo+json');
  const lim = p.limits.length ? ` (${p.limits.join('; ')})` : '';
  st.toast(tr(`${fmt === 'csv' ? 'CSV' : 'GeoJSON'} gespeichert: ${num(p.rows.length)} ${p.rows.length === 1 ? 'Zeile' : 'Zeilen'}${lim}.`, `${fmt === 'csv' ? 'CSV' : 'GeoJSON'} saved: ${num(p.rows.length)} ${p.rows.length === 1 ? 'row' : 'rows'}${lim}.`));
  return true;
}
