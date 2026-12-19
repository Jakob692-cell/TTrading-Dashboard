// Build-time preparation of static base geodata bundled with ATLAS (so the globe works offline).
// Sources: Natural Earth (public domain). Output: web/public/data/*.json (+ provenance manifest).
// usage: node scripts/build-data.mjs [--force]
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(root, 'var', 'build-cache');
const outDir = path.join(root, 'web', 'public', 'data');
mkdirSync(cacheDir, { recursive: true }); mkdirSync(outDir, { recursive: true });
const force = process.argv.includes('--force');
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';

async function get(name, url = NE + name) {
  const file = path.join(cacheDir, name.replace(/[^\w.-]/g, '_'));
  if (existsSync(file) && !force) return JSON.parse(readFileSync(file, 'utf8'));
  process.stdout.write(`  fetching ${name} … `);
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
  const txt = await r.text();
  writeFileSync(file, txt);
  console.log(`${(txt.length / 1e6).toFixed(1)} MB`);
  return JSON.parse(txt);
}

const rd = (v, d = 3) => +v.toFixed(d);
const ring = (r, d) => { const o = []; let px, py; for (const [x, y] of r) { const a = rd(x, d), b = rd(y, d); if (a !== px || b !== py) o.push([a, b]); px = a; py = b; } return o; };
function simplifyGeom(g, d = 3) {
  if (!g) return null;
  if (g.type === 'Polygon') return { type: 'Polygon', coordinates: g.coordinates.map((r) => ring(r, d)).filter((r) => r.length >= 4) };
  if (g.type === 'MultiPolygon') return { type: 'MultiPolygon', coordinates: g.coordinates.map((p) => p.map((r) => ring(r, d)).filter((r) => r.length >= 4)).filter((p) => p.length) };
  if (g.type === 'LineString') return { type: 'LineString', coordinates: ring(g.coordinates, d) };
  if (g.type === 'MultiLineString') return { type: 'MultiLineString', coordinates: g.coordinates.map((r) => ring(r, d)) };
  return g;
}
const lines = (fc, d = 3) => {
  const out = [];
  for (const f of fc.features) {
    const g = f.geometry; if (!g) continue;
    const parts = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    for (const p of parts) { const flat = []; for (const [x, y] of ring(p, d)) flat.push(x, y); if (flat.length >= 4) out.push(flat); }
  }
  return out;
};
const save = (name, obj) => { const s = JSON.stringify(obj); writeFileSync(path.join(outDir, name), s); console.log(`  → ${name} ${(s.length / 1e6).toFixed(2)} MB`); return s.length; };
const validIso = (v) => typeof v === 'string' && /^[A-Z]{3}$/.test(v);

const manifest = { generated: new Date().toISOString(), source: 'Natural Earth (naturalearthdata.com), public domain', files: {} };

// ---- countries -------------------------------------------------------------------------------------
{
  const fc = await get('ne_50m_admin_0_countries.geojson');
  const feats = [];
  for (const f of fc.features) {
    const p = f.properties;
    let iso3 = validIso(p.ISO_A3_EH) ? p.ISO_A3_EH : validIso(p.ISO_A3) ? p.ISO_A3 : p.ADM0_A3;
    if (p.ADM0_A3 === 'KOS') iso3 = 'XKX';
    feats.push({
      type: 'Feature',
      properties: {
        iso3, adm0: p.ADM0_A3, iso2: /^[A-Z]{2}$/.test(p.ISO_A2_EH ?? '') ? p.ISO_A2_EH : null,
        name: p.NAME_EN ?? p.NAME, nameDe: p.NAME_DE ?? p.NAME, nameLong: p.NAME_LONG, formal: p.FORMAL_EN ?? null,
        type: p.TYPE, sovereign: p.SOVEREIGNT, continent: p.CONTINENT, subregion: p.SUBREGION, regionWb: p.REGION_WB,
        pop: p.POP_EST, popYear: p.POP_YEAR, income: p.INCOME_GRP, economy: p.ECONOMY,
        lx: rd(p.LABEL_X ?? 0, 2), ly: rd(p.LABEL_Y ?? 0, 2), minLabel: p.MIN_LABEL, maxLabel: p.MAX_LABEL, rank: p.LABELRANK,
        wikidata: p.WIKIDATAID ?? null,
      },
      geometry: simplifyGeom(f.geometry, 3),
    });
  }
  feats.sort((a, b) => a.properties.iso3.localeCompare(b.properties.iso3));
  manifest.files['countries.json'] = { from: 'ne_50m_admin_0_countries', features: feats.length, bytes: save('countries.json', { type: 'FeatureCollection', features: feats }) };
}

// ---- boundary lines + coastline -------------------------------------------------------------------
{
  const land = await get('ne_50m_admin_0_boundary_lines_land.geojson');
  const coast = await get('ne_50m_coastline.geojson');
  const adm1 = await get('ne_50m_admin_1_states_provinces_lines.geojson');
  let disputed = { features: [] };
  try { disputed = await get('ne_50m_admin_0_boundary_lines_disputed_areas.geojson'); } catch (e) { console.log('  (no 50m disputed lines: ' + e.message + ')'); }
  const obj = { land: lines(land), coast: lines(coast), admin1: lines(adm1), disputed: lines(disputed) };
  manifest.files['borders.json'] = { from: 'ne_50m_admin_0_boundary_lines_land, ne_50m_coastline, ne_50m_admin_1_states_provinces_lines', bytes: save('borders.json', obj) };
  try {
    const land10 = await get('ne_10m_admin_0_boundary_lines_land.geojson');
    manifest.files['borders-10m.json'] = { from: 'ne_10m_admin_0_boundary_lines_land', bytes: save('borders-10m.json', { land: lines(land10, 4) }) };
  } catch (e) { console.log('  (no 10m lines: ' + e.message + ')'); }
}

// ---- populated places -----------------------------------------------------------------------------
{
  const fc = await get('ne_10m_populated_places.geojson');
  const rows = [];
  for (const f of fc.features) {
    const p = f.properties, c = f.geometry?.coordinates; if (!c) continue;
    rows.push([
      p.NAME_EN ?? p.NAME, p.NAME_DE && p.NAME_DE !== (p.NAME_EN ?? p.NAME) ? p.NAME_DE : 0, rd(c[0], 4), rd(c[1], 4),
      p.POP_MAX ?? 0, /Admin-0 capital/.test(p.FEATURECLA ?? '') ? 1 : /Admin-1 capital/.test(p.FEATURECLA ?? '') ? 2 : 0,
      p.ADM0_A3 === 'KOS' ? 'XKX' : p.ADM0_A3, p.SCALERANK ?? 10, p.TIMEZONE ?? 0, p.WIKIDATAID ?? 0, p.ADM1NAME ?? 0, p.GEONAMEID ? Math.round(p.GEONAMEID) : 0,
    ]);
  }
  rows.sort((a, b) => b[4] - a[4]);
  manifest.files['places.json'] = { from: 'ne_10m_populated_places', features: rows.length, bytes: save('places.json', { fields: ['name', 'nameDe', 'lon', 'lat', 'pop', 'capital', 'adm0', 'rank', 'tz', 'wikidata', 'adm1', 'geonameid'], rows }) };
}

// ---- time zones, marine names, lakes, rivers -------------------------------------------------------
{
  try {
    const tz = await get('ne_10m_time_zones.geojson');
    const feats = tz.features.map((f) => ({ type: 'Feature', properties: { zone: f.properties.zone, name: f.properties.time_zone, utc: f.properties.utc_format, places: f.properties.places ?? null }, geometry: simplifyGeom(f.geometry, 2) }));
    manifest.files['timezones.json'] = { from: 'ne_10m_time_zones', features: feats.length, bytes: save('timezones.json', { type: 'FeatureCollection', features: feats }) };
  } catch (e) { console.log('  (time zones skipped: ' + e.message + ')'); }
  try {
    const marine = await get('ne_50m_geography_marine_polys.geojson');
    const rows = [];
    for (const f of marine.features) {
      const p = f.properties; const g = f.geometry; if (!g) continue;
      // label position: centroid of the largest ring bbox
      let best = null, bestA = -1;
      for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
        let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
        for (const [x, y] of poly[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const a = (x1 - x0) * (y1 - y0); if (a > bestA) { bestA = a; best = [(x0 + x1) / 2, (y0 + y1) / 2]; }
      }
      rows.push([p.name_en ?? p.name, p.name_de ?? 0, rd(best[0], 2), rd(best[1], 2), p.scalerank ?? 5, p.featurecla ?? '']);
    }
    manifest.files['marine.json'] = { from: 'ne_50m_geography_marine_polys', features: rows.length, bytes: save('marine.json', { fields: ['name', 'nameDe', 'lon', 'lat', 'rank', 'cls'], rows }) };
  } catch (e) { console.log('  (marine names skipped: ' + e.message + ')'); }
  try {
    const rivers = await get('ne_50m_rivers_lake_centerlines.geojson');
    const lakes = await get('ne_50m_lakes.geojson');
    const lakeLines = [];
    for (const f of lakes.features) { const g = f.geometry; if (!g) continue; for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) { const flat = []; for (const [x, y] of ring(poly[0], 3)) flat.push(x, y); lakeLines.push(flat); } }
    manifest.files['hydro.json'] = { from: 'ne_50m_rivers_lake_centerlines, ne_50m_lakes', bytes: save('hydro.json', { rivers: lines(rivers), lakes: lakeLines }) };
  } catch (e) { console.log('  (hydro skipped: ' + e.message + ')'); }
}

writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('done.');
