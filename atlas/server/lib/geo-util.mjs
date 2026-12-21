// Geometry helpers for cadastral/building adapters (no dependencies):
// - ETRS89 / UTM zone 32N (EPSG:25832) <-> geographic coordinates (Krüger series on GRS80, error < 1 mm inside the zone)
// - Web-Mercator tile <-> bounding box
// - polygon readers for GML (nodes of parseXml), WKT and GeoJSON -> ATLAS polygon form
//   polygons = [[outerRing, hole, …], …], every ring a flat array [lon, lat, lon, lat, …]
// ETRS89 is treated as WGS84: the two frames differ by the motion of the Eurasian plate since 1989
// (about 0.8 m in 2026), which is below the accuracy needed for display.

const A_GRS80 = 6378137, F_GRS80 = 1 / 298.257222101, K0 = 0.9996, E0 = 500000;
const N3 = F_GRS80 / (2 - F_GRS80), N3_2 = N3 * N3, N3_3 = N3_2 * N3, N3_4 = N3_3 * N3;
const A_BAR = (A_GRS80 / (1 + N3)) * (1 + N3_2 / 4 + N3_4 / 64);
const ALPHA = [
  N3 / 2 - (2 * N3_2) / 3 + (5 * N3_3) / 16 + (41 * N3_4) / 180,
  (13 * N3_2) / 48 - (3 * N3_3) / 5 + (557 * N3_4) / 1440,
  (61 * N3_3) / 240 - (103 * N3_4) / 140,
  (49561 * N3_4) / 161280,
];
const BETA = [
  N3 / 2 - (2 * N3_2) / 3 + (37 * N3_3) / 96 - N3_4 / 360,
  N3_2 / 48 + N3_3 / 15 - (437 * N3_4) / 1440,
  (17 * N3_3) / 480 - (37 * N3_4) / 840,
  (4397 * N3_4) / 161280,
];
const DELTA = [
  2 * N3 - (2 * N3_2) / 3 - 2 * N3_3 + (116 * N3_4) / 45,
  (7 * N3_2) / 3 - (8 * N3_3) / 5 - (227 * N3_4) / 45,
  (56 * N3_3) / 15 - (136 * N3_4) / 35,
  (4279 * N3_4) / 630,
];
const RAD = Math.PI / 180;
const C_CONF = (2 * Math.sqrt(N3)) / (1 + N3);

/** UTM (ETRS89, default zone 32 = EPSG:25832) -> [lon, lat] in degrees */
export function utmToLonLat(e, n, zone = 32) {
  const xi = n / (K0 * A_BAR), eta = (e - E0) / (K0 * A_BAR);
  let xi1 = xi, eta1 = eta;
  for (let j = 0; j < 4; j++) {
    const k = 2 * (j + 1);
    xi1 -= BETA[j] * Math.sin(k * xi) * Math.cosh(k * eta);
    eta1 -= BETA[j] * Math.cos(k * xi) * Math.sinh(k * eta);
  }
  const chi = Math.asin(Math.sin(xi1) / Math.cosh(eta1));
  let phi = chi;
  for (let j = 0; j < 4; j++) phi += DELTA[j] * Math.sin(2 * (j + 1) * chi);
  const lam = Math.atan2(Math.sinh(eta1), Math.cos(xi1));
  return [zone * 6 - 183 + lam / RAD, phi / RAD];
}

/** [lon, lat] degrees -> UTM [easting, northing] (ETRS89, default zone 32 = EPSG:25832) */
export function lonLatToUtm(lon, lat, zone = 32) {
  const phi = lat * RAD, lam = (lon - (zone * 6 - 183)) * RAD;
  const s = Math.sin(phi);
  const t = Math.sinh(Math.atanh(s) - C_CONF * Math.atanh(C_CONF * s));
  const xi1 = Math.atan2(t, Math.cos(lam)), eta1 = Math.atanh(Math.sin(lam) / Math.sqrt(1 + t * t));
  let xi = xi1, eta = eta1;
  for (let j = 0; j < 4; j++) {
    const k = 2 * (j + 1);
    xi += ALPHA[j] * Math.sin(k * xi1) * Math.cosh(k * eta1);
    eta += ALPHA[j] * Math.cos(k * xi1) * Math.sinh(k * eta1);
  }
  return [E0 + K0 * A_BAR * eta, K0 * A_BAR * xi];
}

/** WGS84 bbox [west, south, east, north] -> enclosing EPSG:25832 envelope [minE, minN, maxE, maxN] (metres, rounded outward) */
export function bboxToUtm([w, s, e, n], zone = 32) {
  const c = [lonLatToUtm(w, s, zone), lonLatToUtm(e, s, zone), lonLatToUtm(w, n, zone), lonLatToUtm(e, n, zone)];
  return [
    Math.floor(Math.min(...c.map((p) => p[0]))), Math.floor(Math.min(...c.map((p) => p[1]))),
    Math.ceil(Math.max(...c.map((p) => p[0]))), Math.ceil(Math.max(...c.map((p) => p[1]))),
  ];
}

// ---------------------------------------------------------------- Web-Mercator tiles
/** tile (z, x, y) -> [west, south, east, north] in degrees */
export function tileBBox(z, x, y) {
  const n = 2 ** z;
  const lat = (yy) => Math.atan(Math.sinh(Math.PI * (1 - (2 * yy) / n))) / RAD;
  return [(x / n) * 360 - 180, lat(y + 1), ((x + 1) / n) * 360 - 180, lat(y)];
}
/** lon/lat -> [x, y] of the tile containing the point */
export function lonLatToTile(lon, lat, z) {
  const n = 2 ** z, la = Math.max(-85.0511, Math.min(85.0511, lat)) * RAD;
  const x = Math.floor(((lon + 180) / 360) * n);
  const y = Math.floor(((1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2) * n);
  return [Math.max(0, Math.min(n - 1, x)), Math.max(0, Math.min(n - 1, y))];
}
/** all tiles [x, y] of zoom z touching the bbox */
export function tilesForBBox([w, s, e, n], z) {
  const [x0, y0] = lonLatToTile(w, n, z), [x1, y1] = lonLatToTile(e, s, z);
  const out = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]);
  return out;
}

// ---------------------------------------------------------------- bounding boxes
/** bbox [w, s, e, n] of a circle (radius in metres) around a point */
export function bboxAround(lon, lat, radiusM) {
  const dLat = radiusM / 111320, dLon = radiusM / (111320 * Math.cos(lat * RAD));
  return [lon - dLon, lat - dLat, lon + dLon, lat + dLat];
}
export function bboxAreaKm2([w, s, e, n]) {
  return Math.max(0, (e - w) * 111.32 * Math.cos(((s + n) / 2) * RAD)) * Math.max(0, (n - s) * 110.574);
}
/** "w,s,e,n" -> [w, s, e, n]; throws a readable error for malformed or oversized boxes */
export function parseBBox(text, maxKm2) {
  const v = String(text).split(',').map(Number);
  if (v.length !== 4 || v.some((x) => !Number.isFinite(x))) throw new Error('bbox muss vier Zahlen "west,süd,ost,nord" (WGS84-Grad) enthalten');
  const [w, s, e, n] = v;
  if (!(w < e && s < n) || w < -180 || e > 180 || s < -90 || n > 90) throw new Error('bbox ungültig: west < ost und süd < nord erwartet (WGS84-Grad)');
  const km2 = bboxAreaKm2(v);
  if (maxKm2 && km2 > maxKm2) throw new Error(`bbox zu groß: ${km2.toFixed(2)} km² (höchstens ${maxKm2} km² je Abfrage)`);
  return v;
}
export const bboxIntersects = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];

// ---------------------------------------------------------------- rings and polygons
const rnd = (v, d) => { const f = 10 ** d; return Math.round(v * f) / f; };

/** flat [x, y, x, y, …] in source CRS -> flat [lon, lat, …] rounded; conv = (x, y) => [lon, lat] or null for lon/lat input */
export function convertRing(flat, conv, decimals = 6) {
  const out = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const p = conv ? conv(flat[i], flat[i + 1]) : [flat[i], flat[i + 1]];
    const lon = rnd(p[0], decimals), lat = rnd(p[1], decimals);
    const k = out.length;
    if (k >= 2 && out[k - 2] === lon && out[k - 1] === lat) continue;   // drop points that collapse after rounding
    out.push(lon, lat);
  }
  return out;
}
const validRing = (r) => r.length >= 8;   // at least 3 distinct points + closing point

/** GeoJSON Polygon/MultiPolygon geometry -> polygons; conv converts source coordinates (null = already lon/lat) */
export function geojsonPolygons(geom, conv = null, decimals = 6) {
  if (!geom) return [];
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  const out = [];
  for (const poly of polys) {
    const rings = [];
    for (const [i, ring] of (poly ?? []).entries()) {
      const flat = [];
      for (const c of ring) flat.push(+c[0], +c[1]);
      const r = convertRing(flat, conv, decimals);
      if (validRing(r)) rings.push(r); else if (i === 0) break;
    }
    if (rings.length) out.push(rings);
  }
  return out;
}

/** WKT POLYGON / MULTIPOLYGON -> polygons */
export function wktPolygons(wkt, conv = null, decimals = 6) {
  const s = String(wkt ?? '').trim();
  const m = /^(MULTIPOLYGON|POLYGON)\s*(?:Z\s*)?\(/i.exec(s);
  if (!m) return [];
  const body = s.slice(m[0].length - 1);
  const polyTexts = m[1].toUpperCase() === 'POLYGON' ? [body] : (body.match(/\(\([^()]*\)(?:\s*,\s*\([^()]*\))*\)/g) ?? []);
  const out = [];
  for (const pt of polyTexts) {
    const rings = [];
    for (const [i, rt] of (pt.match(/\([^()]+\)/g) ?? []).entries()) {
      const flat = [];
      for (const pair of rt.slice(1, -1).split(',')) { const c = pair.trim().split(/\s+/); flat.push(+c[0], +c[1]); }
      const r = convertRing(flat, conv, decimals);
      if (validRing(r)) rings.push(r); else if (i === 0) break;
    }
    if (rings.length) out.push(rings);
  }
  return out;
}

/** WKT POINT -> [x, y] or null */
export function wktPoint(wkt) {
  const m = /^POINT\s*(?:Z\s*)?\(\s*(-?[\d.]+)\s+(-?[\d.]+)/i.exec(String(wkt ?? '').trim());
  return m ? [+m[1], +m[2]] : null;
}

const local = (name) => { const k = name.indexOf(':'); return k >= 0 ? name.slice(k + 1) : name; };
function collect(node, names, out = []) {
  for (const c of node.children) { if (names.has(local(c.name))) out.push(c); else collect(c, names, out); }
  return out;
}
const POS_NAMES = new Set(['posList', 'pos', 'coordinates']);
/** coordinates of one GML ring (LinearRing or Ring built from curve segments) as flat [x, y, …] */
function gmlRingCoords(ringNode, dimHint) {
  const flat = [];
  for (const p of collect(ringNode, POS_NAMES)) {
    const name = local(p.name);
    const txt = p.text.trim();
    if (!txt) continue;
    let nums, dim;
    if (name === 'coordinates') {     // GML 2 / 3.1: "x,y x,y" (tuple separator blank, coordinate separator comma)
      nums = []; dim = 2;
      for (const tup of txt.split(/\s+/)) { const c = tup.split(','); nums.push(+c[0], +c[1]); }
    } else {
      nums = txt.split(/\s+/).map(Number);
      dim = Number(p.attrs.srsDimension) || dimHint || 2;
    }
    for (let i = 0; i + dim - 1 < nums.length; i += dim) {
      const x = nums[i], y = nums[i + 1], k = flat.length;
      if (k >= 2 && flat[k - 2] === x && flat[k - 1] === y) continue;   // shared end/start point of consecutive segments
      flat.push(x, y);
    }
  }
  return flat;
}
const POLY_NAMES = new Set(['Polygon', 'PolygonPatch']);
/**
 * All polygons below a parsed GML node (gml:Polygon, gml:MultiSurface, gml:Surface/PolygonPatch, rings from curve members).
 * conv = (x, y) => [lon, lat]; the axis order of the document is taken as given (EPSG:25832: easting, northing).
 */
export function gmlPolygons(node, conv = null, decimals = 6) {
  const out = [];
  if (!node) return out;
  const start = POLY_NAMES.has(local(node.name)) ? [node] : collect(node, POLY_NAMES);
  for (const poly of start) {
    const dim = Number(poly.attrs.srsDimension) || Number(node.attrs?.srsDimension) || 0;
    const rings = [];
    const ext = poly.children.find((c) => local(c.name) === 'exterior' || local(c.name) === 'outerBoundaryIs');
    if (!ext) continue;
    const outer = convertRing(gmlRingCoords(ext, dim), conv, decimals);
    if (!validRing(outer)) continue;
    rings.push(outer);
    for (const c of poly.children) {
      if (local(c.name) !== 'interior' && local(c.name) !== 'innerBoundaryIs') continue;
      const hole = convertRing(gmlRingCoords(c, dim), conv, decimals);
      if (validRing(hole)) rings.push(hole);
    }
    out.push(rings);
  }
  return out;
}

/** signed area of a flat lon/lat ring in m² (equirectangular approximation around the ring; fine for buildings and zones) */
export function ringAreaM2(ring) {
  if (ring.length < 6) return 0;
  const lat0 = ring[1] * RAD, kx = 111320 * Math.cos(lat0), ky = 110574;
  let a = 0;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) a += (ring[j] * kx) * (ring[i + 1] * ky) - (ring[i] * kx) * (ring[j + 1] * ky);
  return a / 2;
}
/** area of polygons (outer rings minus holes) in m² */
export function polygonsAreaM2(polygons) {
  let a = 0;
  for (const rings of polygons) rings.forEach((r, i) => { a += (i === 0 ? 1 : -1) * Math.abs(ringAreaM2(r)); });
  return a;
}
/** [w, s, e, n] of polygons */
export function polygonsBBox(polygons) {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const rings of polygons) { const r = rings[0]; for (let i = 0; i < r.length; i += 2) { if (r[i] < w) w = r[i]; if (r[i] > e) e = r[i]; if (r[i + 1] < s) s = r[i + 1]; if (r[i + 1] > n) n = r[i + 1]; } }
  return [w, s, e, n];
}
/** representative point: centre of the bounding box of the largest outer ring */
export function polygonsCenter(polygons, decimals = 6) {
  let best = null, bestA = -1;
  for (const rings of polygons) { const a = Math.abs(ringAreaM2(rings[0])); if (a > bestA) { bestA = a; best = rings; } }
  if (!best) return null;
  const [w, s, e, n] = polygonsBBox([best]);
  return [rnd((w + e) / 2, decimals), rnd((s + n) / 2, decimals)];
}
function inRing(ring, lon, lat) {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** point-in-polygon test for the ATLAS polygon form (holes respected) */
export function pointInPolygons(polygons, lon, lat) {
  for (const rings of polygons) {
    if (!inRing(rings[0], lon, lat)) continue;
    let hole = false;
    for (let i = 1; i < rings.length; i++) if (inRing(rings[i], lon, lat)) { hole = true; break; }
    if (!hole) return true;
  }
  return false;
}
/** number of vertices (for size accounting) */
export const polygonsVertexCount = (polygons) => polygons.reduce((n, rings) => n + rings.reduce((m, r) => m + r.length / 2, 0), 0);

// ---------------------------------------------------------------- area parameters shared by building/cadastre datasets
/**
 * Parameter block for datasets that answer for a small area. Exactly one way of naming the area is used:
 * bbox="west,south,east,north" (WGS84) | Web-Mercator tile x/y at the dataset's fixed zoom | lat/lon (+ radius in metres).
 * All values are optional strings so that layers can use any of the three (the loader rejects requests without an area).
 */
export function areaParams({ radii = ['250', '350', '500'], radius = '500' } = {}) {
  return {
    bbox: { default: '', pattern: /^$|^-?\d+(\.\d+)?(,-?\d+(\.\d+)?){3}$/ },
    x: { default: '', pattern: /^\d{0,7}$/ },
    y: { default: '', pattern: /^\d{0,7}$/ },
    lat: { default: '', pattern: /^$|^-?\d{1,2}(\.\d+)?$/ },
    lon: { default: '', pattern: /^$|^-?\d{1,3}(\.\d+)?$/ },
    radius: { default: radius, enum: radii },
  };
}
/** resolves the area parameters -> { mode, bbox: [w, s, e, n], center: [lon, lat], km2, tile?, radiusM? } */
export function resolveArea(p, { z, maxKm2 }) {
  let mode, bbox, extra = {};
  if (p.bbox) { mode = 'bbox'; bbox = parseBBox(p.bbox, maxKm2); }
  else if (p.x !== '' && p.y !== '' && p.x !== undefined && p.y !== undefined) {
    const n = 2 ** z, x = +p.x, y = +p.y;
    if (!(x >= 0 && x < n && y >= 0 && y < n)) throw new Error(`Kachel x/y außerhalb des Bereichs für z=${z}`);
    mode = 'tile'; bbox = tileBBox(z, x, y); extra = { tile: { z, x, y } };
  } else if (p.lat !== '' && p.lon !== '' && p.lat !== undefined && p.lon !== undefined) {
    const lat = +p.lat, lon = +p.lon, r = +p.radius || 500;
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) throw new Error('lat/lon außerhalb des gültigen Bereichs');
    mode = 'near'; bbox = bboxAround(lon, lat, r); extra = { radiusM: r };
  } else throw new Error(`Gebiet fehlt: bbox=west,süd,ost,nord (WGS84-Grad) oder Kachel x/y (z=${z}) oder lat/lon (+radius)`);
  const km2 = bboxAreaKm2(bbox);
  if (maxKm2 && km2 > maxKm2) throw new Error(`Gebiet zu groß: ${km2.toFixed(2)} km² (höchstens ${maxKm2} km² je Abfrage)`);
  const r5 = (v) => Math.round(v * 1e5) / 1e5;
  return { mode, bbox: bbox.map(r5), center: [r5((bbox[0] + bbox[2]) / 2), r5((bbox[1] + bbox[3]) / 2)], km2: Math.round(km2 * 1000) / 1000, ...extra };
}

// ---------------------------------------------------------------- shared presentation of building layers
/** storey height assumed when only the number of storeys is known (rendering assumption, flagged via hSource = 'levels') */
export const LEVEL_HEIGHT_M = 3.2;
/** use classes shared by all building layers (colour scheme by use) */
// Muted variants of the interface accents (cyan, amber, green, blue …): extruded blocks cover large parts of the
// screen, full-strength accent colours would glare. Legend and rendering use the same values.
export const BUILDING_CLASSES = {
  residential: { color: '#8b9bb4', de: 'Wohnen', en: 'Residential' },
  commercial: { color: '#4f9fa6', de: 'Büro, Handel, Dienstleistung', en: 'Office, retail, services' },
  industrial: { color: '#a8846a', de: 'Industrie, Gewerbe, Lager', en: 'Industry, trade, storage' },
  public: { color: '#c79a4b', de: 'Verwaltung, öffentliche Einrichtungen', en: 'Administration, public facilities' },
  education: { color: '#6aa673', de: 'Bildung, Forschung', en: 'Education, research' },
  health: { color: '#c47a72', de: 'Gesundheit', en: 'Health' },
  culture: { color: '#9a87c6', de: 'Kultur, Religion', en: 'Culture, religion' },
  transport: { color: '#5f83c0', de: 'Verkehr', en: 'Transport' },
  other: { color: '#6e7681', de: 'Sonstige / ohne Angabe', en: 'Other / unspecified' },
};
/** style block for kind 'custom' / custom 'buildings' (extrusion by field "height" in metres, colour by field "cls") */
export function buildingStyle(extra = {}) {
  return {
    height: { field: 'height', stops: [[0, 0], [1000, 1000]] },
    fill: { field: 'cls', map: Object.fromEntries(Object.entries(BUILDING_CLASSES).map(([k, v]) => [k, v.color])), default: BUILDING_CLASSES.other.color },
    fillOpacity: 0.9, stroke: '#21262d', strokeWidth: 1,
    ...extra,
  };
}
export const buildingLegend = () => ({
  type: 'classes', title: { de: 'Nutzung laut Quelle', en: 'Use as stated by the source' },
  items: Object.values(BUILDING_CLASSES).map((c) => ({ color: c.color, de: c.de, en: c.en })),
});
/** removes null/undefined/'' properties (keeps tile answers compact) */
export function compact(o) {
  for (const k of Object.keys(o)) if (o[k] === null || o[k] === undefined || o[k] === '') delete o[k];
  return o;
}

// ---------------------------------------------------------------- ALKIS building function (German plain text) -> class / height
// "funktion" is the plain-text building function of the AdV product "ALKIS vereinfacht" (Hamburg, Schleswig-Holstein).
const ALKIS_RULES = [
  ['residential', /^wohn|wohnhaus|wohngebäude|wohnheim|ferienhaus|wochenendhaus|gartenhaus|laube/i],
  ['health', /krankenhaus|klinik|gesundheit|pflege|heilanstalt|sanatorium|ärzte|kur(haus|mittel)|rettung/i],
  ['education', /schule|universität|forschung|kinder|bildung|kita|institut/i],
  ['culture', /kirche|kapelle|religi|gottes|synagoge|moschee|tempel|kloster|museum|theater|oper|konzert|kultur|bibliothek|bücherei|gemeindehaus|schloss|burg|veranstaltung|kino/i],
  ['public', /verwaltung|rathaus|gericht|polizei|feuerwehr|zoll|botschaft|konsulat|justiz|öffentlich|kaserne|parlament|post|rundfunk|fernseh|sozial|jugend|senioren|friedhof|bestattung|krematorium|sport|turnhalle|schwimm|hallenbad|stadion|schutz|bunker|militär|sicherheit|ordnung|vollzug/i],
  ['transport', /bahnhof|empfangsgebäude|parkhaus|parken|tiefgarage|sammelgarage|verkehr|flug|hafen|schiff|stellwerk|wartehalle|straßenmeisterei|lokschuppen|fahrzeughalle|schleuse/i],
  ['industrial', /fabrik|werkstatt|lager|industrie|gewerbe|produktion|betriebsgebäude|speicher|silo|tank(?!stelle)|kraftwerk|umspann|umformer|versorgung|entsorgung|heiz|pump|wasser|klär|müll|gas|elektrizität|werft|dock|forstwirtschaft|landwirtschaft|scheune|stall|gewächshaus/i],
  ['commercial', /büro|geschäft|handel|dienstleistung|bank|kredit|versicherung|hotel|motel|pension|bewirtung|gaststätte|restaurant|kaufhaus|laden|einkauf|messe|kiosk|markt|spielbank|freizeit|vergnügung|tankstelle|beherbergung/i],
];
/** use class (key of BUILDING_CLASSES) for an ALKIS building function text */
export function alkisClass(funktion) {
  const f = String(funktion ?? '');
  for (const [cls, re] of ALKIS_RULES) if (re.test(f)) return cls;
  return 'other';
}
/** true when the function text mentions dwellings (pure or mixed use): such buildings carry no name and no address in ATLAS */
export const alkisHasDwellings = (funktion) => /wohn|ferienhaus|wochenendhaus|gartenhaus|laube/i.test(String(funktion ?? ''));

const ALKIS_ONE_LEVEL = /garage|schuppen|überdachung|gartenhaus|laube|stall|scheune|gewächshaus|kiosk|toilette|wartehalle|umformer|trafo|pump|carport|unterstand|container|baracke/i;
/**
 * extrusion height from the number of storeys above ground (x LEVEL_HEIGHT_M, hSource 'levels');
 * without that number an assumption by function (1 or 2 storeys, hSource 'default', h = null)
 */
export function levelsHeight(levels, funktion = '', oneLevel = false) {
  const r1 = (v) => Math.round(v * 10) / 10;
  const n = Number(levels);
  if (levels !== null && levels !== undefined && levels !== '' && Number.isFinite(n) && n > 0 && n < 200) {
    return { height: r1(n * LEVEL_HEIGHT_M), h: r1(n * LEVEL_HEIGHT_M), hSource: 'levels', levels: n };
  }
  const assumed = oneLevel || ALKIS_ONE_LEVEL.test(String(funktion)) ? 1 : 2;
  return { height: r1(assumed * LEVEL_HEIGHT_M), h: null, hSource: 'default', levels: null };
}

// ---------------------------------------------------------------- loader wrapper
/**
 * Wraps the load() of every dataset so that the Node event loop stays alive while a loader runs.
 * Reason: the fetcher spaces requests to one host with an unref'ed timer; a loader that sends several spaced requests
 * (pages, feature types, tiles) would let a stand-alone script such as scripts/try.mjs exit in the gap between two requests
 * ("unsettled top-level await"). Inside the server the HTTP listener keeps the loop alive, there the wrapper changes nothing.
 */
export function keepLoopAlive(datasets) {
  return datasets.map((d) => ({
    ...d,
    async load(ctx, p, previous) {
      const t = setInterval(() => {}, 250);
      try { return await d.load(ctx, p, previous); } finally { clearInterval(t); }
    },
  }));
}
