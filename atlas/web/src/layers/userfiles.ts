// Own files as layers. GeoJSON, JSON record lists, CSV/TSV (latitude/longitude columns, WKT or geo_point_2d), KML, KMZ
// and GPX are read in the browser, checked and shown as a layer of their own with the status EIGENE DATEI. The file
// never leaves the device: it is parsed here and kept in this browser's IndexedDB, so it is there again after a reload.
// ATLAS does not verify the content: origin, date and units of the values are those of the file.
// Coordinates are taken as WGS84 degrees unless the file names another system; ETRS89/WGS84 UTM (also with zone prefix,
// EPSG:4647/5650) and Web Mercator are converted, everything else is refused with a clear message instead of being
// drawn in the wrong place. GPX tracks are drawn as lines; the time stamps of single track points are deliberately not
// evaluated (no movement profiles).
import type { Feature, LayerSpec, UserFileMeta, UserFormat } from '../app/types';
import { tr, useStore } from '../app/store';
import { num } from '../app/format';
import { engineOrNull } from '../globe/engine';
import { manager } from './manager';
import { USER_DATA } from './userdata';

export const ACCEPT = '.geojson,.json,.csv,.tsv,.txt,.kml,.kmz,.gpx';
const MAX_BYTES = 150 * 2 ** 20, KEEP_BYTES = 50 * 2 ** 20;
const MAX_ROWS = 250_000, MAX_VERTS = 3_000_000, MAX_PROPS = 60, MAX_STR = 2000;
const COLORS = ['#5ad1e6', '#ffb347', '#b892ff', '#7bd88f', '#ff8fab', '#e6edf3', '#f2d16b', '#64a8ff'];

export class UserFileError extends Error {}
const fail = (de: string, en: string): never => { throw new UserFileError(tr(de, en)); };

// ---------------------------------------------------------------- coordinate systems
type Tf = (x: number, y: number) => [number, number];
const DEG = 180 / Math.PI;
const IDENT: Tf = (x, y) => [x, y];
const R_MERC = 6378137;
const MERC: Tf = (x, y) => [(x / R_MERC) * DEG, (2 * Math.atan(Math.exp(y / R_MERC)) - Math.PI / 2) * DEG];

/** inverse transverse Mercator (UTM, GRS80 ≈ WGS84), accurate to well below a metre inside the zone */
export function utmToLonLat(E: number, N: number, zone: number, south = false): [number, number] {
  const a = 6378137, f = 1 / 298.257222101, k0 = 0.9996;
  const e2 = f * (2 - f), ep2 = e2 / (1 - e2);
  const x = E - 500000, y = south ? N - 10000000 : N;
  const mu = y / k0 / (a * (1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const p1 = mu + ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) + ((21 * e1 * e1) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu)
    + ((151 * e1 ** 3) / 96) * Math.sin(6 * mu) + ((1097 * e1 ** 4) / 512) * Math.sin(8 * mu);
  const sn = Math.sin(p1), cs = Math.cos(p1), tn = Math.tan(p1);
  const N1 = a / Math.sqrt(1 - e2 * sn * sn), T1 = tn * tn, C1 = ep2 * cs * cs, R1 = (a * (1 - e2)) / Math.pow(1 - e2 * sn * sn, 1.5);
  const D = x / (N1 * k0);
  const lat = p1 - ((N1 * tn) / R1) * ((D * D) / 2 - ((5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4) / 24
    + ((61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * ep2 - 3 * C1 * C1) * D ** 6) / 720);
  const lon0 = (zone - 1) * 6 - 180 + 3;
  const lon = lon0 + ((D - ((1 + 2 * T1 + C1) * D ** 3) / 6 + ((5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * ep2 + 24 * T1 * T1) * D ** 5) / 120) / cs) * DEG;
  return [lon, lat * DEG];
}
const utm = (zone: number, south = false, eastOffset = 0): Tf => (x, y) => utmToLonLat(x - eastOffset, y, zone, south);

const SUPPORTED_DE = 'Umgerechnet werden WGS84 (EPSG:4326, CRS84), ETRS89 (EPSG:4258), UTM in ETRS89 oder WGS84 (z. B. EPSG:25832, 25833, 32632, auch mit Zonenvorsatz EPSG:4647/5650) und Web-Mercator (EPSG:3857). Bitte die Datei in WGS84 exportieren (z. B. QGIS: „Exportieren → Objekte speichern als …“ mit EPSG:4326).';
const SUPPORTED_EN = 'Converted are WGS84 (EPSG:4326, CRS84), ETRS89 (EPSG:4258), UTM in ETRS89 or WGS84 (e.g. EPSG:25832, 25833, 32632, also with zone prefix EPSG:4647/5650) and Web Mercator (EPSG:3857). Please export the file in WGS84 (e.g. QGIS: “Export → Save features as …” with EPSG:4326).';

/** transformation named by a file's coordinate reference system; throws for systems that are not converted */
export function crsTransform(name: string | number | null | undefined): { tf: Tf; label: string | null } {
  if (name === null || name === undefined || String(name).trim() === '') return { tf: IDENT, label: null };
  const s = String(name).trim();
  if (/CRS:?84$/i.test(s)) return { tf: IDENT, label: null };
  const m = /(\d{4,6})\s*$/.exec(s);
  const code = m && (/EPSG|^\d+$/i.test(s) || /esri/i.test(s)) ? +m[1] : NaN;
  if (code === 4326 || code === 4258 || code === 4269) return { tf: IDENT, label: code === 4326 ? null : `EPSG:${code}` };
  if ([3857, 900913, 3785, 102100, 102113].includes(code)) return { tf: MERC, label: `EPSG:${code} (Web-Mercator)` };
  if (code >= 25828 && code <= 25838) return { tf: utm(code - 25800), label: `EPSG:${code} (ETRS89 / UTM ${code - 25800}N)` };
  if (code >= 32601 && code <= 32660) return { tf: utm(code - 32600), label: `EPSG:${code} (WGS84 / UTM ${code - 32600}N)` };
  if (code >= 32701 && code <= 32760) return { tf: utm(code - 32700, true), label: `EPSG:${code} (WGS84 / UTM ${code - 32700}S)` };
  if (code === 4647) return { tf: utm(32, false, 32_000_000), label: 'EPSG:4647 (ETRS89 / UTM 32N, zE-N)' };
  if (code === 5650) return { tf: utm(33, false, 33_000_000), label: 'EPSG:5650 (ETRS89 / UTM 33N, zE-N)' };
  if ((code >= 31466 && code <= 31469) || (code >= 31492 && code <= 31495)) {
    fail(`Koordinatensystem EPSG:${code} (DHDN / Gauß-Krüger) wird nicht umgerechnet: dafür wäre eine Datumsumrechnung nötig, ohne sie lägen die Objekte rund 100 m daneben. ${SUPPORTED_DE}`,
      `Coordinate system EPSG:${code} (DHDN / Gauss-Krüger) is not converted: it needs a datum shift, without it objects would be about 100 m off. ${SUPPORTED_EN}`);
  }
  return fail(`Koordinatensystem „${s}“ wird nicht umgerechnet. ${SUPPORTED_DE}`, `Coordinate system “${s}” is not converted. ${SUPPORTED_EN}`);
}

// ---------------------------------------------------------------- rows
class BadCoord extends Error {}
const RESERVED = new Set(['lon', 'lat', 'paths', 'polygons', 'path', '_c', 'id']);

/** collects drawable rows: points as lon/lat, lines as `paths`, areas as `polygons`; lines and areas carry the centre of
 *  their bounding box in lon/lat (marked `_c`) so the inspector can fly there */
class Builder {
  rows: Feature[] = [];
  counts = { points: 0, lines: 0, polygons: 0 };
  skipped = 0; bad = 0; truncated = 0; verts = 0;
  bbox: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  private fb: [number, number, number, number] = [0, 0, 0, 0];
  constructor(public tf: Tf) {}
  private full() { return this.rows.length >= MAX_ROWS || this.verts >= MAX_VERTS; }
  private pt(c: any): [number, number] {
    if (!Array.isArray(c) || c.length < 2) throw new BadCoord();
    const x = +c[0], y = +c[1];
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new BadCoord();
    const [lon, lat] = this.tf(x, y);
    if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90 || Math.abs(lon) > 180.000001) throw new BadCoord();
    const b = this.fb;
    if (lon < b[0]) b[0] = lon; if (lat < b[1]) b[1] = lat; if (lon > b[2]) b[2] = lon; if (lat > b[3]) b[3] = lat;
    return [lon, lat];
  }
  private flat(cs: any): number[] {
    if (!Array.isArray(cs)) throw new BadCoord();
    const out: number[] = [];
    for (const c of cs) { const [lon, lat] = this.pt(c); out.push(lon, lat); }
    this.verts += cs.length;
    return out;
  }
  private push(f: Feature) {
    const b = this.fb, B = this.bbox;
    B[0] = Math.min(B[0], b[0]); B[1] = Math.min(B[1], b[1]); B[2] = Math.max(B[2], b[2]); B[3] = Math.max(B[3], b[3]);
    this.rows.push(f);
  }
  add(props: Record<string, any>, g: any) {
    if (!g || typeof g !== 'object') { this.skipped++; return; }
    if (g.type === 'GeometryCollection') { for (const x of g.geometries ?? []) this.add(props, x); return; }
    if (this.full()) { this.truncated++; return; }
    this.fb = [Infinity, Infinity, -Infinity, -Infinity];
    try {
      switch (g.type) {
        case 'Point': { const [lon, lat] = this.pt(g.coordinates); this.push({ ...props, lon, lat }); this.counts.points++; return; }
        case 'MultiPoint':
          for (const c of g.coordinates ?? []) {
            if (this.full()) { this.truncated++; continue; }
            this.fb = [Infinity, Infinity, -Infinity, -Infinity];
            const [lon, lat] = this.pt(c); this.push({ ...props, lon, lat }); this.counts.points++;
          }
          return;
        case 'LineString': case 'MultiLineString': {
          const lines = g.type === 'LineString' ? [g.coordinates] : g.coordinates;
          const paths = (lines ?? []).map((l: any) => this.flat(l)).filter((p: number[]) => p.length >= 4);
          if (!paths.length) { this.skipped++; return; }
          this.push({ ...props, ...this.centre(), paths, _c: 1 }); this.counts.lines++; return;
        }
        case 'Polygon': case 'MultiPolygon': {
          const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
          const polygons = (polys ?? []).map((rings: any) => (rings ?? []).map((r: any) => this.flat(r)).filter((r: number[]) => r.length >= 6)).filter((p: number[][]) => p.length);
          if (!polygons.length) { this.skipped++; return; }
          this.push({ ...props, ...this.centre(), polygons, _c: 1 }); this.counts.polygons++; return;
        }
        default: this.skipped++;
      }
    } catch (e) {
      if (e instanceof BadCoord) this.bad++;
      this.skipped++;
    }
  }
  private centre() { const b = this.fb; return { lon: (b[0] + b[2]) / 2, lat: (b[1] + b[3]) / 2 }; }
}

/** file attributes as feature properties: plain values, long texts shortened, keys the renderers use renamed */
function cleanProps(src: Record<string, any> | null | undefined): Record<string, any> {
  const out: Record<string, any> = {};
  if (!src || typeof src !== 'object') return out;
  let n = 0;
  for (const [k0, v0] of Object.entries(src)) {
    if (n >= MAX_PROPS) break;
    if (v0 === null || v0 === undefined || v0 === '') continue;
    const k = RESERVED.has(k0) ? (k0 === 'id' ? 'ID' : `${k0} (${tr('Attribut', 'attribute')})`) : k0;
    let v: any = v0;
    if (typeof v === 'object') { try { v = JSON.stringify(v); } catch { continue; } }
    if (typeof v === 'string' && v.length > MAX_STR) v = v.slice(0, MAX_STR) + ' …';
    out[k] = v; n++;
  }
  return out;
}

// ---------------------------------------------------------------- text
function decode(buf: ArrayBuffer): string {
  const u8 = new Uint8Array(buf);
  if (u8[0] === 0xff && u8[1] === 0xfe) return new TextDecoder('utf-16le').decode(u8.subarray(2));
  if (u8[0] === 0xfe && u8[1] === 0xff) return new TextDecoder('utf-16be').decode(u8.subarray(2));
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u8).replace(/^\uFEFF/, ''); }
  catch { return new TextDecoder('windows-1252').decode(u8); }
}
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

/** number in a cell: decimal point or comma, or degrees-minutes-seconds such as 53°33'02"N */
export function cellNumber(s: any): number {
  if (typeof s === 'number') return s;
  if (typeof s !== 'string') return NaN;
  const t = s.trim();
  if (!t) return NaN;
  if (/^[-+]?\d+(?:[.,]\d+)?(?:[eE][-+]?\d+)?$/.test(t)) return Number(t.replace(',', '.'));
  const m = /^([NSEWO])?\s*([-+])?\s*(\d+(?:[.,]\d+)?)\s*°\s*(?:(\d+(?:[.,]\d+)?)\s*['′’]\s*)?(?:(\d+(?:[.,]\d+)?)\s*(?:["″”]|''))?\s*([NSEWO])?$/i.exec(t);
  if (!m) return NaN;
  let v = +m[3].replace(',', '.') + (m[4] ? +m[4].replace(',', '.') / 60 : 0) + (m[5] ? +m[5].replace(',', '.') / 3600 : 0);
  const h = (m[1] ?? m[6] ?? '').toUpperCase();
  if (m[2] === '-' || h === 'S' || h === 'W') v = -v;
  return v;
}

// ---------------------------------------------------------------- CSV
function sniffDelimiter(text: string): string {
  const end = text.indexOf('\n');
  const line = text.slice(0, end < 0 ? Math.min(text.length, 20000) : end);
  let best = ',', bestN = 0;
  for (const d of [';', ',', '\t', '|']) {
    let n = 0, q = false;
    for (const ch of line) { if (ch === '"') q = !q; else if (!q && ch === d) n++; }
    if (n > bestN) { best = d; bestN = n; }
  }
  return best;
}
/** RFC 4180 rows (quoted fields, doubled quotes, line breaks inside quotes); rows past maxRows are only counted */
export function parseDelimited(text: string, d: string, maxRows = Infinity): { rows: string[][]; extra: number } {
  const rows: string[][] = [];
  let row: string[] = [], extra = 0;
  const n = text.length;
  let i = 0;
  const done = () => { if (row.length > 1 || row[0] !== '') { if (rows.length < maxRows) rows.push(row); else extra++; } row = []; };
  while (i < n) {
    let field: string;
    if (text[i] === '"') {
      let j = i + 1, buf = '';
      for (;;) {
        const k = text.indexOf('"', j);
        if (k < 0) { buf += text.slice(j); j = n; break; }
        buf += text.slice(j, k);
        if (text[k + 1] === '"') { buf += '"'; j = k + 2; continue; }
        j = k + 1; break;
      }
      field = buf; i = j;
      while (i < n && text[i] !== d && text[i] !== '\n' && text[i] !== '\r') i++; // junk after the closing quote
    } else {
      let j = i;
      while (j < n && text[j] !== d && text[j] !== '\n' && text[j] !== '\r') j++;
      field = text.slice(i, j); i = j;
    }
    row.push(field);
    if (i >= n) break;
    if (text[i] === d) { i++; if (i >= n) row.push(''); continue; }
    if (text[i] === '\r' && text[i + 1] === '\n') i++;
    i++;
    done();
  }
  if (row.length) done();
  return { rows, extra };
}

const LAT = ['lat', 'latitude', 'breite', 'breitengrad', 'geobreite', 'latwgs84', 'wgs84lat', 'ylat', 'latdeg', 'latdd', 'decimallatitude', 'latitudedeg'];
const LON = ['lon', 'lng', 'long', 'longitude', 'lange', 'laenge', 'langengrad', 'laengengrad', 'geolange', 'geolaenge', 'lonwgs84', 'wgs84lon', 'xlon', 'londeg', 'londd', 'decimallongitude', 'longitudedeg'];
const XS = ['x', 'xcoord', 'xkoordinate', 'rechtswert', 'easting', 'ostwert', 'east'];
const YS = ['y', 'ycoord', 'ykoordinate', 'hochwert', 'northing', 'nordwert', 'north'];
const WKT = ['wkt', 'geometry', 'geom', 'thegeom', 'geometrie', 'shape', 'wktgeom', 'geomwkt', 'wktgeometry'];
const GEOPOINT = ['geopoint2d', 'geopoint'];
const GEOSHAPE = ['geoshape', 'geojson'];

/** WKT / EWKT (POINT, LINESTRING, POLYGON and their MULTI forms) as a GeoJSON geometry; srid from an EWKT prefix */
export function parseWKT(s: string): { geom: any; srid: number | null } | null {
  let str = s.trim(), srid: number | null = null;
  const sm = /^SRID=(\d+);/i.exec(str);
  if (sm) { srid = +sm[1]; str = str.slice(sm[0].length); }
  const m = /^(POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON)\s*(?:ZM|Z|M)?\s*(\(.*\))\s*$/is.exec(str);
  if (!m) return null;
  const body = m[2];
  let i = 0;
  const ws = () => { while (i < body.length && /\s/.test(body[i])) i++; };
  const list = (): any[] => {
    ws(); if (body[i] !== '(') throw new Error('wkt'); i++;
    const out: any[] = [];
    for (;;) {
      ws();
      if (body[i] === '(') out.push(list());
      else {
        const st = i;
        while (i < body.length && body[i] !== ',' && body[i] !== ')') i++;
        out.push(body.slice(st, i).trim().split(/\s+/).map(Number));
      }
      ws();
      if (body[i] === ',') { i++; continue; }
      if (body[i] === ')') { i++; return out; }
      throw new Error('wkt');
    }
  };
  let c: any[];
  try { c = list(); } catch { return null; }
  const T = m[1].toUpperCase();
  const geom = T === 'POINT' ? { type: 'Point', coordinates: c[0] }
    : T === 'LINESTRING' ? { type: 'LineString', coordinates: c }
    : T === 'POLYGON' ? { type: 'Polygon', coordinates: c }
    : T === 'MULTIPOINT' ? { type: 'MultiPoint', coordinates: c.map((p) => (Array.isArray(p[0]) ? p[0] : p)) }
    : T === 'MULTILINESTRING' ? { type: 'MultiLineString', coordinates: c }
    : { type: 'MultiPolygon', coordinates: c };
  return { geom, srid };
}

interface Parsed { b: Builder; titleField?: string; crs: string | null; notes: string[]; format: UserFormat }

/** records with coordinate columns (CSV rows or a JSON list of objects) */
function fromRecords(header: string[], get: (r: number, c: number) => any, nRows: number, format: UserFormat): Parsed {
  const keys = header.map(norm);
  const find = (names: string[]) => { for (const nm of names) { const k = keys.indexOf(nm); if (k >= 0) return k; } return -1; };
  let lat = find(LAT), lon = find(LON);
  const wkt = find(WKT), gp = find(GEOPOINT), gs = find(GEOSHAPE);
  const notes: string[] = [];
  let tf: Tf = IDENT, crs: string | null = null;
  // x/y columns: degrees are used as they are; easting/northing only with a UTM zone prefix (e.g. 32565728)
  if ((lat < 0 || lon < 0) && wkt < 0 && gp < 0 && gs < 0) {
    const x = find(XS), y = find(YS);
    if (x >= 0 && y >= 0) {
      const xs: number[] = [], ys: number[] = [];
      for (let r = 0; r < Math.min(nRows, 200); r++) { const a = cellNumber(get(r, x)), b = cellNumber(get(r, y)); if (Number.isFinite(a) && Number.isFinite(b)) { xs.push(a); ys.push(b); } }
      if (!xs.length) fail(`Die Spalten „${header[x]}“ und „${header[y]}“ enthalten keine Zahlen.`, `The columns “${header[x]}” and “${header[y]}” hold no numbers.`);
      if (xs.every((v) => Math.abs(v) <= 180) && ys.every((v) => Math.abs(v) <= 90)) { lon = x; lat = y; }
      else {
        const zones = new Set(xs.map((v) => Math.floor(v / 1_000_000)));
        const z = [...zones][0];
        if (zones.size === 1 && z >= 28 && z <= 38 && ys.every((v) => v > 0 && v < 9_400_000)) {
          lon = x; lat = y; tf = utm(z, false, z * 1_000_000); crs = `UTM ${z}N (${tr('Ostwert mit Zonenvorsatz', 'easting with zone prefix')})`;
        } else {
          fail(`Die Spalten „${header[x]}“/„${header[y]}“ enthalten projizierte Koordinaten (z. B. UTM) ohne erkennbare Zone. Ohne Angabe des Koordinatensystems lassen sie sich nicht sicher umrechnen – bitte Längen- und Breitengrade (WGS84) liefern, eine WKT-Spalte mit SRID oder den Ostwert mit Zonenvorsatz (z. B. 32565728).`,
            `The columns “${header[x]}”/“${header[y]}” hold projected coordinates (e.g. UTM) without a recognisable zone. Without the coordinate system they cannot be converted safely – please provide longitude and latitude (WGS84), a WKT column with SRID or the easting with zone prefix (e.g. 32565728).`);
        }
      }
    }
  }
  if ((lat < 0 || lon < 0) && wkt < 0 && gp < 0 && gs < 0) {
    fail(`Keine Koordinatenspalten erkannt. Erwartet werden Spalten wie „lat“/„lon“, „latitude“/„longitude“, „Breite“/„Länge“, „x“/„y“, eine WKT-Spalte („wkt“, „geometry“) oder „geo_point_2d“. Gefundene Spalten: ${header.slice(0, 12).join(', ')}${header.length > 12 ? ' …' : ''}`,
      `No coordinate columns found. Expected columns such as “lat”/“lon”, “latitude”/“longitude”, “x”/“y”, a WKT column (“wkt”, “geometry”) or “geo_point_2d”. Columns found: ${header.slice(0, 12).join(', ')}${header.length > 12 ? ' …' : ''}`);
  }
  const geoCols = new Set([lat, lon, wkt, gp, gs].filter((k) => k >= 0));
  const useLatLon = lat >= 0 && lon >= 0;
  const b = new Builder(tf);
  const tfs = new Map<number, Tf>();
  for (let r = 0; r < nRows; r++) {
    const props: Record<string, any> = {};
    for (let c = 0; c < header.length; c++) if (!geoCols.has(c)) { const v = get(r, c); if (v !== undefined && v !== null && v !== '') props[header[c]] = v; }
    const p = cleanProps(props);
    if (useLatLon) {
      const y = cellNumber(get(r, lat)), x = cellNumber(get(r, lon));
      if (Number.isFinite(x) && Number.isFinite(y)) { b.add(p, { type: 'Point', coordinates: [x, y] }); continue; }
    }
    if (gp >= 0) {
      const parts = String(get(r, gp) ?? '').split(/[,;]\s*|\s+/).map(cellNumber);
      if (parts.length === 2 && parts.every(Number.isFinite)) { b.add(p, { type: 'Point', coordinates: [parts[1], parts[0]] }); continue; }
    }
    if (gs >= 0) {
      const v = get(r, gs);
      let g: any = null;
      try { g = typeof v === 'string' ? JSON.parse(v) : v; } catch { g = null; }
      if (g && typeof g === 'object' && g.type) { b.add(p, g.type === 'Feature' ? g.geometry : g); continue; }
    }
    if (wkt >= 0) {
      const v = get(r, wkt);
      const w = typeof v === 'string' ? parseWKT(v) : null;
      if (w) {
        if (w.srid && w.srid !== 4326) {
          let t = tfs.get(w.srid);
          if (!t) { const c = crsTransform(`EPSG:${w.srid}`); t = c.tf; tfs.set(w.srid, t); crs = c.label; }
          const prev = b.tf; b.tf = t; b.add(p, w.geom); b.tf = prev;
          continue;
        }
        b.add(p, w.geom); continue;
      }
    }
    b.skipped++;
  }
  if (crs) notes.push(tr(`Koordinaten aus ${crs} nach WGS84 umgerechnet.`, `Coordinates converted from ${crs} to WGS84.`));
  return { b, crs, notes, format, titleField: pickTitle(b.rows) };
}

function parseCSV(text: string): Parsed {
  const d = sniffDelimiter(text);
  const { rows, extra } = parseDelimited(text, d, MAX_ROWS + 1);
  if (rows.length < 2) fail('Die CSV-Datei enthält keine Datenzeilen (erste Zeile = Spaltennamen).', 'The CSV file holds no data rows (first line = column names).');
  // column names: trimmed, unique, never empty
  const seen = new Map<string, number>();
  const header = rows[0].map((h0, c) => {
    const h = h0.trim() || `${tr('Spalte', 'Column')} ${c + 1}`;
    const k = (seen.get(h) ?? 0) + 1; seen.set(h, k);
    return k > 1 ? `${h} (${k})` : h;
  });
  const p = fromRecords(header, (r, c) => rows[r + 1][c], rows.length - 1, 'CSV');
  p.b.truncated += extra;
  return p;
}

// ---------------------------------------------------------------- GeoJSON / JSON
function parseJSON(text: string): Parsed {
  let j: any;
  try { j = JSON.parse(text); } catch (e: any) { return fail(`Die Datei ist kein gültiges JSON (${e?.message ?? e}).`, `The file is not valid JSON (${e?.message ?? e}).`); }
  // a plain list of records with coordinate fields
  if (Array.isArray(j) && j.length && j.every((x) => x && typeof x === 'object' && !Array.isArray(x)) && !j.some((x) => x.type === 'Feature' || x.coordinates || x.geometries)) {
    const header = [...new Set(j.slice(0, 500).flatMap((x: any) => Object.keys(x)))];
    return fromRecords(header, (r, c) => j[r][header[c]], Math.min(j.length, MAX_ROWS), 'JSON');
  }
  const feats: any[] = Array.isArray(j) ? j
    : j?.type === 'FeatureCollection' ? j.features
    : j?.type === 'Feature' ? [j]
    : j && typeof j.type === 'string' && (j.coordinates || j.geometries) ? [{ type: 'Feature', properties: {}, geometry: j }]
    : (null as any);
  if (!Array.isArray(feats)) fail('Kein GeoJSON: weder FeatureCollection noch Feature noch Geometrie und keine Liste von Datensätzen.', 'Not GeoJSON: neither a FeatureCollection, a Feature nor a geometry, and no list of records.');
  const crsName = j?.crs ? (j.crs.properties?.name ?? (j.crs.properties?.code ? `EPSG:${j.crs.properties.code}` : null)) : null;
  const { tf, label } = crsTransform(crsName);
  const b = new Builder(tf);
  for (const f of feats) {
    if (!f || typeof f !== 'object') { b.skipped++; continue; }
    const props = cleanProps(f.properties);
    if (f.id !== undefined && f.id !== null && props.ID === undefined) props.ID = f.id;
    b.add(props, f.type === 'Feature' ? f.geometry : f);
  }
  const notes = label ? [tr(`Koordinaten aus ${label} nach WGS84 umgerechnet.`, `Coordinates converted from ${label} to WGS84.`)] : [];
  return { b, crs: label, notes, format: 'GeoJSON', titleField: pickTitle(b.rows) };
}

// ---------------------------------------------------------------- KML / KMZ
function xml(text: string, what: string): Document {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) fail(`Die ${what}-Datei ist kein gültiges XML.`, `The ${what} file is not valid XML.`);
  return doc;
}
const kids = (el: Element, name: string) => Array.from(el.children).filter((c) => c.localName === name);
const kidText = (el: Element, name: string) => kids(el, name)[0]?.textContent?.trim() ?? '';
const plain = (html: string) => (/[<&]/.test(html) ? new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '' : html).replace(/\s+/g, ' ').trim();
function kmlCoords(el: Element | undefined): number[][] {
  const c = el?.getElementsByTagNameNS('*', 'coordinates')[0];
  if (!c?.textContent) return [];
  return c.textContent.trim().split(/\s+/).map((t) => t.split(',').map(Number)).filter((p) => p.length >= 2);
}
function kmlGeom(el: Element): any {
  switch (el.localName) {
    case 'Point': { const c = kmlCoords(el); return c.length ? { type: 'Point', coordinates: c[0] } : null; }
    case 'LineString': case 'LinearRing': return { type: 'LineString', coordinates: kmlCoords(el) };
    case 'Polygon': {
      const rings = [...kids(el, 'outerBoundaryIs'), ...kids(el, 'innerBoundaryIs')].map((r) => kmlCoords(r)).filter((r) => r.length);
      return rings.length ? { type: 'Polygon', coordinates: rings } : null;
    }
    case 'MultiGeometry': return { type: 'GeometryCollection', geometries: Array.from(el.children).map(kmlGeom).filter(Boolean) };
    case 'Track': {
      // gx:Track: positions only, the <when> time stamps are not used
      const pts = Array.from(el.children).filter((c) => c.localName === 'coord').map((c) => (c.textContent ?? '').trim().split(/\s+/).map(Number));
      return { type: 'LineString', coordinates: pts };
    }
    case 'MultiTrack': return { type: 'GeometryCollection', geometries: kids(el, 'Track').map(kmlGeom).filter(Boolean) };
    default: return null;
  }
}
const KML_GEOMS = new Set(['Point', 'LineString', 'LinearRing', 'Polygon', 'MultiGeometry', 'Track', 'MultiTrack']);
function parseKML(text: string, format: UserFormat): Parsed {
  const doc = xml(text, 'KML');
  const b = new Builder(IDENT);
  for (const pm of Array.from(doc.getElementsByTagNameNS('*', 'Placemark'))) {
    const props: Record<string, any> = {};
    const name = kidText(pm, 'name'); if (name) props.name = name;
    const desc = kidText(pm, 'description'); if (desc) props.description = plain(desc);
    let up = pm.parentElement;
    while (up && up.localName !== 'Folder') up = up.parentElement;
    if (up) { const fn = kidText(up, 'name'); if (fn) props.folder = fn; }
    for (const d of Array.from(pm.getElementsByTagNameNS('*', 'Data'))) { const k = d.getAttribute('name'); if (k) props[k] = kidText(d, 'value'); }
    for (const d of Array.from(pm.getElementsByTagNameNS('*', 'SimpleData'))) { const k = d.getAttribute('name'); if (k) props[k] = d.textContent?.trim() ?? ''; }
    const ts = pm.getElementsByTagNameNS('*', 'TimeStamp')[0]; if (ts) props.time = kidText(ts, 'when');
    const span = pm.getElementsByTagNameNS('*', 'TimeSpan')[0]; if (span) { props.begin = kidText(span, 'begin'); props.end = kidText(span, 'end'); }
    const g = Array.from(pm.children).find((c) => KML_GEOMS.has(c.localName));
    b.add(cleanProps(props), g ? kmlGeom(g) : null);
  }
  return { b, crs: null, notes: [], format, titleField: b.rows.some((r) => r.name) ? 'name' : undefined };
}

/** first .kml file of a KMZ (ZIP) archive; inflated with the browser's DecompressionStream */
async function unzipKml(buf: ArrayBuffer): Promise<string> {
  const dv = new DataView(buf), u8 = new Uint8Array(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) fail('KMZ: kein gültiges ZIP-Archiv.', 'KMZ: not a valid ZIP archive.');
  const n = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const entries: { name: string; method: number; size: number; off: number }[] = [];
  for (let k = 0; k < n && p + 46 <= u8.length; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    entries.push({ name: new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl)), method: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), off: dv.getUint32(p + 42, true) });
    p += 46 + nl + el + cl;
  }
  const e = entries.find((x) => /(^|\/)doc\.kml$/i.test(x.name)) ?? entries.find((x) => /\.kml$/i.test(x.name));
  if (!e) {
    if (entries.some((x) => /\.shp$/i.test(x.name))) fail('Das Archiv enthält ein Shapefile – Shapefiles werden nicht direkt gelesen. Bitte als GeoJSON exportieren (z. B. QGIS oder ogr2ogr).', 'The archive holds a shapefile – shapefiles are not read directly. Please export as GeoJSON (e.g. QGIS or ogr2ogr).');
    fail('Das ZIP-Archiv enthält keine KML-Datei.', 'The ZIP archive holds no KML file.');
  }
  const lh = e!.off;
  if (dv.getUint32(lh, true) !== 0x04034b50) fail('KMZ: Archiv beschädigt.', 'KMZ: archive damaged.');
  const start = lh + 30 + dv.getUint16(lh + 26, true) + dv.getUint16(lh + 28, true);
  const data = u8.subarray(start, start + e!.size);
  if (e!.method === 0) return decode(data.slice().buffer);
  if (e!.method !== 8) fail('KMZ: Kompressionsverfahren nicht unterstützt.', 'KMZ: compression method not supported.');
  if (typeof DecompressionStream === 'undefined') fail('Dieser Browser kann KMZ nicht entpacken – bitte als KML speichern.', 'This browser cannot unpack KMZ – please save as KML.');
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return decode(await new Response(stream).arrayBuffer());
}

// ---------------------------------------------------------------- GPX
function parseGPX(text: string): Parsed {
  const doc = xml(text, 'GPX');
  const b = new Builder(IDENT);
  const ll = (el: Element) => [+(el.getAttribute('lon') ?? NaN), +(el.getAttribute('lat') ?? NaN)];
  const meta = (el: Element) => {
    const p: Record<string, any> = {};
    for (const k of ['name', 'desc', 'cmt', 'type', 'sym', 'ele']) { const v = kidText(el, k); if (v) p[k] = v; }
    return cleanProps(p);
  };
  for (const w of Array.from(doc.getElementsByTagNameNS('*', 'wpt'))) b.add(meta(w), { type: 'Point', coordinates: ll(w) });
  for (const r of Array.from(doc.getElementsByTagNameNS('*', 'rte'))) b.add(meta(r), { type: 'LineString', coordinates: kids(r, 'rtept').map(ll) });
  for (const t of Array.from(doc.getElementsByTagNameNS('*', 'trk'))) {
    const segs = kids(t, 'trkseg').map((s) => kids(s, 'trkpt').map(ll)).filter((s) => s.length > 1);
    b.add(meta(t), { type: 'MultiLineString', coordinates: segs });
  }
  return { b, crs: null, notes: [], format: 'GPX', titleField: b.rows.some((r) => r.name) ? 'name' : undefined };
}

// ---------------------------------------------------------------- common
const TITLE_KEYS = ['name', 'title', 'titel', 'bezeichnung', 'bezeichnun', 'label', 'namede', 'gen', 'ort', 'stadt', 'city', 'station', 'standort', 'objekt'];
function pickTitle(rows: Feature[]): string | undefined {
  const sample = rows.slice(0, 300);
  const keys = new Set<string>();
  for (const r of sample) for (const k of Object.keys(r)) if (!RESERVED.has(k) && typeof r[k] === 'string') keys.add(k);
  const byNorm = new Map([...keys].map((k) => [norm(k), k]));
  for (const t of TITLE_KEYS) { const k = byNorm.get(t); if (k) return k; }
  // otherwise the first short text column that differs between rows
  for (const k of keys) {
    const vals = sample.map((r) => r[k]).filter((v) => typeof v === 'string');
    if (vals.length >= sample.length * 0.6 && vals.every((v) => v.length <= 80) && new Set(vals).size > Math.min(3, vals.length - 1)) return k;
  }
  return undefined;
}

function detect(name: string, u8: Uint8Array, head: string): UserFormat {
  const ext = (name.toLowerCase().match(/\.([a-z0-9]+)$/) ?? [])[1] ?? '';
  if (['shp', 'shx', 'dbf', 'prj', 'cpg'].includes(ext)) fail('Shapefiles werden nicht direkt gelesen – bitte als GeoJSON exportieren (z. B. QGIS oder ogr2ogr).', 'Shapefiles are not read directly – please export as GeoJSON (e.g. QGIS or ogr2ogr).');
  if (['gpkg', 'sqlite', 'gdb', 'dxf', 'dwg', 'xlsx', 'xls', 'ods'].includes(ext)) fail(`Das Format .${ext} wird nicht gelesen. Unterstützt: GeoJSON, CSV, KML/KMZ, GPX.`, `The .${ext} format is not read. Supported: GeoJSON, CSV, KML/KMZ, GPX.`);
  if (ext === 'kmz' || ext === 'zip' || (u8[0] === 0x50 && u8[1] === 0x4b && u8[2] === 3 && u8[3] === 4)) return 'KMZ';
  if (ext === 'kml') return 'KML';
  if (ext === 'gpx') return 'GPX';
  if (ext === 'geojson' || ext === 'json') return 'GeoJSON';
  if (ext === 'csv' || ext === 'tsv' || ext === 'txt') return 'CSV';
  const h = head.trimStart();
  if (h.startsWith('{') || h.startsWith('[')) return 'GeoJSON';
  if (h.startsWith('<')) return /<gpx[\s>]/i.test(h) ? 'GPX' : 'KML';
  return 'CSV';
}

export interface ParsedFile { format: UserFormat; rows: Feature[]; total: number; counts: UserFileMeta['counts']; bbox: UserFileMeta['bbox']; crs: string | null; titleField?: string; notes: string[] }

/** reads a file's bytes into drawable rows; throws UserFileError with a message for the user */
export async function parseFile(name: string, buf: ArrayBuffer): Promise<ParsedFile> {
  const u8 = new Uint8Array(buf);
  const fmt = detect(name, u8, decode(buf.slice(0, 2048)));
  let p: Parsed;
  if (fmt === 'KMZ') p = parseKML(await unzipKml(buf), 'KMZ');
  else {
    const text = decode(buf);
    p = fmt === 'KML' ? parseKML(text, 'KML') : fmt === 'GPX' ? parseGPX(text) : fmt === 'CSV' ? parseCSV(text) : parseJSON(text);
  }
  const { b } = p;
  if (!b.rows.length) {
    if (b.bad) fail(`Keine Koordinaten im Gradbereich (Länge ±180°, Breite ±90°) gefunden. Die Datei ist vermutlich projiziert (z. B. UTM), nennt ihr Koordinatensystem aber nicht. ${SUPPORTED_DE}`,
      `No coordinates within degree range (longitude ±180°, latitude ±90°). The file is probably projected (e.g. UTM) but does not name its coordinate system. ${SUPPORTED_EN}`);
    fail('Keine darstellbaren Objekte gefunden (keine Punkte, Linien oder Flächen mit Koordinaten).', 'No drawable objects found (no points, lines or areas with coordinates).');
  }
  const notes = [...p.notes];
  if (b.skipped) notes.push(tr(`${num(b.skipped)} ${b.skipped === 1 ? 'Objekt' : 'Objekte'} ohne gültige Geometrie oder Koordinaten übersprungen.`, `${num(b.skipped)} ${b.skipped === 1 ? 'object' : 'objects'} without valid geometry or coordinates skipped.`));
  if (b.truncated) notes.push(tr(`Darstellungsgrenze erreicht (${num(MAX_ROWS)} Objekte bzw. ${num(MAX_VERTS)} Stützpunkte): nur die ersten ${num(b.rows.length)} Objekte gezeigt.`, `Display limit reached (${num(MAX_ROWS)} objects or ${num(MAX_VERTS)} vertices): only the first ${num(b.rows.length)} objects shown.`));
  if (p.format === 'GPX') notes.push(tr('Zeitangaben einzelner GPX-Punkte werden bewusst nicht ausgewertet.', 'Time stamps of single GPX points are deliberately not evaluated.'));
  return { format: p.format, rows: b.rows, total: b.rows.length + b.truncated, counts: b.counts, bbox: Number.isFinite(b.bbox[0]) ? b.bbox : null, crs: p.crs, titleField: p.titleField, notes };
}

// ---------------------------------------------------------------- persistence (IndexedDB, this browser only)
interface Stored { id: string; name: string; size: number; modified: number; loaded: number; color: string; buf: ArrayBuffer }
const DB = 'atlas-userfiles', STORE = 'files';
function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function dbDo<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((res, rej) => {
    const t = db.transaction(STORE, mode);
    const rq = fn(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); res(rq.result); };
    t.onerror = t.onabort = () => { db.close(); rej(t.error); };
  });
}

// ---------------------------------------------------------------- layers
const layerId = (id: string) => `file:${id}`;
const nOf = (n: number, de1: string, deN: string, en1: string, enN: string) => `${num(n)} ${tr(n === 1 ? de1 : deN, n === 1 ? en1 : enN)}`;
/** "2 Punkte, 1 Linie, 1 Fläche" */
export const countsText = (c: UserFileMeta['counts']) => [
  c.points && nOf(c.points, 'Punkt', 'Punkte', 'point', 'points'),
  c.lines && nOf(c.lines, 'Linie', 'Linien', 'line', 'lines'),
  c.polygons && nOf(c.polygons, 'Fläche', 'Flächen', 'area', 'areas'),
].filter(Boolean).join(', ');
function makeSpec(rec: Stored, p: ParsedFile, persisted: boolean): LayerSpec {
  const kinds = countsText(p.counts);
  const file: UserFileMeta = { name: rec.name, format: p.format, size: rec.size, modified: rec.modified, loaded: rec.loaded, crs: p.crs, persisted, bbox: p.bbox, counts: p.counts };
  return {
    id: layerId(rec.id), cat: 'user', kind: 'custom', custom: 'userfile', style: { color: rec.color }, titleField: p.titleField, file,
    title: { de: rec.name, en: rec.name },
    desc: {
      de: `Eigene Datei (${p.format}, ${kinds}), im Browser gelesen und ${persisted ? 'nur in diesem Browser gespeichert' : 'nur für diese Sitzung geladen'}. ATLAS prüft den Inhalt nicht: Herkunft, Aktualität und Einheiten der Angaben sind die der Datei.`,
      en: `Own file (${p.format}, ${kinds}), read in the browser and ${persisted ? 'stored in this browser only' : 'loaded for this session only'}. ATLAS does not check the content: origin, currency and units of the values are those of the file.`,
    },
  };
}
function install(rec: Stored, p: ParsedFile, persisted: boolean, on: boolean): LayerSpec {
  const mgr = manager();
  if (!mgr) fail('Die Ebenenverwaltung ist noch nicht bereit.', 'The layer manager is not ready yet.');
  const spec = makeSpec(rec, p, persisted);
  const notes = [...p.notes];
  if (!persisted) notes.push(tr('Nicht dauerhaft gespeichert – nach dem Neuladen der Seite nicht mehr vorhanden.', 'Not stored – gone after the page is reloaded.'));
  USER_DATA.set(spec.id, { rows: p.rows, total: p.total, titleField: p.titleField, color: rec.color, notes });
  mgr!.addLocal(spec, on);
  return spec;
}

export const userLayers = () => useStore.getState().catalog.filter((s) => !!s.file);

/** loads one file as a layer (replacing an identical file that is already loaded) and stores it in this browser */
export async function addUserFile(file: File): Promise<LayerSpec> {
  if (file.size > MAX_BYTES) fail(`Die Datei ist zu groß (${num(file.size / 2 ** 20, 1)} MB, höchstens ${MAX_BYTES / 2 ** 20} MB).`, `The file is too large (${num(file.size / 2 ** 20, 1)} MB, at most ${MAX_BYTES / 2 ** 20} MB).`);
  if (!file.size) fail('Die Datei ist leer.', 'The file is empty.');
  const buf = await file.arrayBuffer();
  const p = await parseFile(file.name, buf);
  const same = userLayers().find((s) => s.file!.name === file.name && s.file!.size === file.size && s.file!.modified === file.lastModified);
  const id = same ? same.id.slice(5) : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const color = same?.style?.color ?? COLORS[userLayers().length % COLORS.length];
  const rec: Stored = { id, name: file.name, size: file.size, modified: file.lastModified || Date.now(), loaded: Date.now(), color, buf };
  let persisted = false;
  if (file.size <= KEEP_BYTES) {
    try { await dbDo('readwrite', (s) => s.put(rec)); persisted = true; } catch (e) { console.warn('[userfiles] not stored', e); }
  }
  return install(rec, p, persisted, true);
}

/** loads several files; reports each result as a toast and flies to the last one */
export async function loadUserFiles(files: FileList | File[]): Promise<LayerSpec[]> {
  const st = useStore.getState(), out: LayerSpec[] = [];
  for (const f of Array.from(files)) {
    try {
      const spec = await addUserFile(f);
      out.push(spec);
      const parts = countsText(spec.file!.counts);
      st.toast(tr(`„${f.name}“ geladen: ${parts}.`, `“${f.name}” loaded: ${parts}.`));
    } catch (e: any) {
      if (!(e instanceof UserFileError)) console.error('[userfiles]', f.name, e);
      st.toast(`${f.name}: ${e instanceof UserFileError ? e.message : tr('Datei konnte nicht gelesen werden', 'file could not be read') + ` (${e?.message ?? e})`}`, 'err');
    }
  }
  if (out.length) {
    useStore.setState((s) => ({ openCats: { ...s.openCats, user: true } }));
    st.openWin('layers');
    flyToUserLayer(out[out.length - 1]);
  }
  return out;
}

/** opens the browser's file dialog (works from any button or command) */
export function pickUserFiles() {
  const i = document.createElement('input');
  i.type = 'file'; i.multiple = true; i.accept = ACCEPT;
  i.onchange = () => { if (i.files?.length) void loadUserFiles(i.files); };
  i.click();
}

export async function removeUserLayer(id: string) {
  manager()?.removeLocal(id);
  USER_DATA.delete(id);
  try { await dbDo('readwrite', (s) => s.delete(id.slice(5))); } catch { /* not stored */ }
}

export function flyToUserLayer(spec: LayerSpec) {
  const b = spec.file?.bbox, eng = engineOrNull();
  if (!b || !eng) return;
  const [w, s, e, n] = b;
  if (e - w < 0.01 && n - s < 0.01) void eng.flyTo({ lon: (w + e) / 2, lat: (s + n) / 2, height: 4000, duration: 1.8 });
  else void eng.flyToBounds(w, s, e, n, 1.8);
}

/** loads the files stored in this browser again (after the layer catalogue is ready) */
export async function restoreUserFiles() {
  if (typeof indexedDB === 'undefined') return;
  let recs: Stored[] = [];
  try { recs = await dbDo<Stored[]>('readonly', (s) => s.getAll() as IDBRequest<Stored[]>); } catch { return; }
  recs.sort((a, b) => a.loaded - b.loaded);
  const ok = new Set<string>();
  for (const r of recs) {
    try {
      const p = await parseFile(r.name, r.buf);
      install(r, p, true, useStore.getState().layers[layerId(r.id)]?.on ?? true);
      ok.add(layerId(r.id));
    } catch (e) { console.warn('[userfiles] stored file not restored:', r.name, e); }
  }
  // switch states of files that are no longer stored
  const layers = useStore.getState().layers;
  const stale = Object.keys(layers).filter((k) => k.startsWith('file:') && !ok.has(k));
  if (stale.length) { const l = { ...layers }; for (const k of stale) delete l[k]; useStore.setState({ layers: l }); }
}

(window as any).__atlasUserFiles = { parseFile, crsTransform, utmToLonLat, cellNumber, parseWKT, parseDelimited, userLayers };
