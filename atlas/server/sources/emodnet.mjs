// EMODnet Human Activities (European Marine Observation and Data Network) — WFS vector layers for European
// seas plus the vessel-density raster. Licence read per dataset from the ISO metadata records (CSW) on
// 20 Dec 2026: wind farms, telecommunication cables, power cables, pipelines, main ports and vessel density
// each state "Creative Commons CC-BY 4.0" and "No limitations on public access".
// Notes: the cable layers are national datasets with actual routes (FR, DE, UK, ES, MT, NO); Dutch cables
// were withdrawn by Rijkswaterstaat for security reasons. Geometries are rounded to 4 decimals and simplified.
import { ISO2_TO_ISO3 } from './ourairports.mjs';

export const source = {
  id: 'emodnet',
  name: 'EMODnet Human Activities – Meeresnutzung in Europa',
  homepage: 'https://emodnet.ec.europa.eu/en/human-activities',
  license: 'CC BY 4.0 (je Datensatz in den Metadaten angegeben)',
  attribution: 'EMODnet Human Activities (emodnet.ec.europa.eu), CC BY 4.0; Datenurheber: Cogea, CETMAR, Eurofish',
  categories: ['maritime', 'energy', 'digital'],
  auth: 'none',
  spatial: 'europäische Meere und angrenzende Gebiete; Vektordaten, Schiffsdichte im 1-km-Raster',
  temporal: 'Bestandsdaten; Schiffsdichte als Jahresmittel',
  update: 'jährlich je Datensatz (Revisionsdatum laut Metadaten)',
  history: 'Schiffsdichte ab 2017; Hafenverkehr ab 1997',
  limits: 'keine veröffentlichten Ratenlimits; große Layer (bis 29 MB) werden höchstens wöchentlich geladen',
  reliability: 'hoch für amtliche Teilquellen, aber uneinheitlich: Zusammenführung nationaler Datensätze mit unterschiedlicher Vollständigkeit',
  hosts: { 'ows.emodnet-humanactivities.eu': { minIntervalMs: 0, concurrency: 2 } },
};

const OWS = 'https://ows.emodnet-humanactivities.eu';
const WEEK = 7 * 24 * 3600e3;
const META = {
  windfarms: '8201070b-4b0b-4d54-8910-abcea5dce57f', telecom: '39ebe289-410b-4a5d-88a4-51bfcde538de', power: '41b339f8-b29c-4550-b787-3d68f08fdbcc',
  pipelines: 'aca3dd01-77ac-47fe-8291-6ca916daaa6d', ports: '379d0425-8924-4a41-a088-1a002d2ea748',
};
const NAME_ISO3 = { Belgium: 'BEL', Denmark: 'DNK', Estonia: 'EST', Finland: 'FIN', France: 'FRA', Germany: 'DEU', Greece: 'GRC', Ireland: 'IRL', Italy: 'ITA', Latvia: 'LVA', Lithuania: 'LTU', Netherlands: 'NLD', Norway: 'NOR', Poland: 'POL', Portugal: 'PRT', Spain: 'ESP', Sweden: 'SWE', 'United Kingdom': 'GBR', Romania: 'ROU', Malta: 'MLT', Bulgaria: 'BGR', Croatia: 'HRV', Cyprus: 'CYP', Iceland: 'ISL', Slovenia: 'SVN', Turkey: 'TUR', 'Türkiye': 'TUR', Montenegro: 'MNE', Albania: 'ALB' };
const iso3of = (code) => (code === 'EL' ? 'GRC' : code === 'UK' ? 'GBR' : ISO2_TO_ISO3[code] ?? null);   // Eurostat uses EL/UK
const str = (v) => (v === null || v === undefined || String(v).trim() === '' ? null : String(v).trim());
const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(+v) ? null : +v);
const year = (v) => { const m = /(\d{4})/.exec(String(v ?? '')); return m ? +m[1] : null; };

async function wfs(ctx, layer, extra = {}) {
  const url = `${OWS}/wfs?` + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: `emodnet:${layer}`, outputFormat: 'application/json', srsName: 'EPSG:4326', ...extra });
  const j = await ctx.fetchJson(url, { timeoutMs: 180_000 });
  if (!Array.isArray(j?.features)) throw new Error(`EMODnet WFS ${layer}: unerwartete Antwort`);
  if (typeof j.numberMatched === 'number' && j.numberMatched > j.features.length) throw new Error(`EMODnet WFS ${layer}: Antwort unvollständig (${j.features.length} von ${j.numberMatched})`);
  return j.features;
}

/** latest "revision" date of a dataset from its ISO 19139 metadata record (null if not readable) */
async function revised(ctx, uuid) {
  try {
    const x = await ctx.fetchText(`${OWS}/geonetwork/srv/eng/csw?service=CSW&version=2.0.2&request=GetRecordById&elementsetname=full&id=${uuid}&outputschema=http://www.isotc211.org/2005/gmd`, { timeoutMs: 40_000 });
    let best = 0;
    for (const m of x.matchAll(/<gmd:CI_Date>([\s\S]*?)<\/gmd:CI_Date>/g)) {
      if (!/codeListValue="revision"/.test(m[1])) continue;
      const t = Date.parse(/<gco:Date(?:Time)?>([^<]+)</.exec(m[1])?.[1] ?? '');
      if (Number.isFinite(t) && t > best) best = t;
    }
    return best || null;
  } catch { return null; }
}
const stamp = (t) => (t ? 'Stand = Revisionsdatum des Datensatzes laut EMODnet-Metadaten.' : 'Revisionsdatum der Metadaten nicht lesbar.');

// ---- geometry: round to 4 decimals (≈ 11 m), drop repeated points, Douglas–Peucker (tolerance in degrees) ----
function simplify(a, tol) {
  const n = a.length / 2;
  if (n <= 2) return a;
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  const stack = [0, n - 1], tol2 = tol * tol;
  while (stack.length) {
    const b = stack.pop(), s = stack.pop();
    const ax = a[2 * s], ay = a[2 * s + 1], dx = a[2 * b] - ax, dy = a[2 * b + 1] - ay, len2 = dx * dx + dy * dy;
    let max = 0, idx = -1;
    for (let i = s + 1; i < b; i++) {
      const px = a[2 * i] - ax, py = a[2 * i + 1] - ay;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
      const ex = px - t * dx, ey = py - t * dy, d = ex * ex + ey * ey;
      if (d > max) { max = d; idx = i; }
    }
    if (idx > 0 && max > tol2) { keep[idx] = 1; stack.push(s, idx, idx, b); }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(a[2 * i], a[2 * i + 1]);
  return out;
}
function flat(coords, tol, minPts) {
  const a = [];
  for (const c of coords ?? []) {
    const x = Math.round(c[0] * 1e4) / 1e4, y = Math.round(c[1] * 1e4) / 1e4;
    if (!Number.isFinite(x) || !Number.isFinite(y) || (a.length && a[a.length - 2] === x && a[a.length - 1] === y)) continue;
    a.push(x, y);
  }
  const s = simplify(a, tol);
  return s.length >= minPts * 2 ? s : a.length >= minPts * 2 ? a : null;
}
const paths = (g, tol) => (g?.type === 'LineString' ? [g.coordinates] : g?.type === 'MultiLineString' ? g.coordinates : []).map((p) => flat(p, tol, 2)).filter(Boolean);
function polygons(g, tol) {
  const out = [];
  for (const p of g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : []) {
    const outer = flat(p[0], tol, 4);
    if (outer) out.push([outer, ...p.slice(1).map((r) => flat(r, tol, 4)).filter(Boolean)]);
  }
  return out;
}

const windProps = (p) => ({
  title: str(p.name) ?? 'Offshore-Windpark', country: str(p.country), iso3: NAME_ISO3[p.country] ?? null, status: str(p.status),
  power: num(p.power_mw), turbines: num(p.n_turbines), year: year(p.year), install: str(p.type_inst),
  distCoastKm: num(p.dist_coast) === null ? null : +(p.dist_coast / 1000).toFixed(1), updated: year(p.updateyear),
});

// national cable layers: [WFS layer, provider label, iso3, property mapping]
const CABLES = {
  telecom: [
    ['sigcables', 'FR SIGCables', 'FRA', (p) => ({ title: str(p.name), status: str(p.status), year: year(p.inst_year) })],
    ['shomcables', 'FR SHOM', 'FRA', (p) => ({ status: str(p.status) })],
    ['bshcontiscables', 'DE BSH-CONTIS', 'DEU', (p) => ({ title: str(p.name_), status: str(p.status) })],
    ['ukfibrecables', 'UK OGA/NSTA', 'GBR', (p) => ({ title: str(p.pipe_name), status: str(p.status), year: year(p.year), operator: str(p.operator) })],
    ['cicacables', 'ES CICA', 'ESP', (p) => ({ title: str(p.name) })],
    ['maltacables', 'MT IOI-MOC', 'MLT', (p) => ({ title: str(p.name) })],
  ],
  power: [
    ['pcablesnve', 'NO NVE', 'NOR', (p) => ({ title: str(p.navn), voltage: num(p.spenning_k), year: year(p.driftsatta), operator: str(p.eier) })],
    ['pcablesshom', 'FR SHOM', 'FRA', (p) => ({ status: str(p.status) })],
    ['pcablesbshcontis', 'DE BSH-CONTIS', 'DEU', (p) => ({ title: str(p.name_), status: str(p.status) })],
  ],
};
const DENSITY = { vesseldensity_allavg: 'alle Schiffstypen', vesseldensity_09avg: 'Frachtschiffe', vesseldensity_10avg: 'Tanker' };

export const datasets = [
  {
    id: 'emodnet.windfarms',
    title: 'Offshore-Windparks in Europa (Punkte)',
    nominal: 'PERIODIC', ttlMs: WEEK, staleOkMs: 120 * 24 * 3600e3, unit: 'MW',
    async load(ctx) {
      const [fs, t] = await Promise.all([wfs(ctx, 'windfarms'), revised(ctx, META.windfarms)]);
      const features = [];
      for (const f of fs) {
        const c = f.geometry?.coordinates;
        if (f.geometry?.type !== 'Point' || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) continue;
        features.push({ id: f.id, lon: +c[0].toFixed(4), lat: +c[1].toFixed(4), ...windProps(f.properties ?? {}) });
      }
      if (!features.length) throw new Error('EMODnet: keine Windparks geliefert');
      return { data: { features }, count: features.length, dataTime: t, note: stamp(t) + ' Status und Leistung laut Quelle (Zusammenführung nationaler Angaben).' };
    },
  },
  {
    id: 'emodnet.windfarms.areas',
    title: 'Offshore-Windparks in Europa (Flächen)',
    nominal: 'PERIODIC', ttlMs: WEEK, staleOkMs: 120 * 24 * 3600e3, unit: 'MW',
    async load(ctx) {
      const [fs, t] = await Promise.all([wfs(ctx, 'windfarmspoly'), revised(ctx, META.windfarms)]);
      const features = [];
      for (const f of fs) {
        const pg = polygons(f.geometry, 0.0005);
        if (pg.length) features.push({ id: f.id, ...windProps(f.properties ?? {}), areaKm2: num(f.properties?.area_sqkm) === null ? null : +(+f.properties.area_sqkm).toFixed(1), polygons: pg });
      }
      if (!features.length) throw new Error('EMODnet: keine Windparkflächen geliefert');
      return { data: { features }, count: features.length, dataTime: t, note: stamp(t) + ' Umrisse auf etwa 50 m vereinfacht.' };
    },
  },
  {
    id: 'emodnet.cables',
    title: 'Seekabel in europäischen Gewässern (tatsächliche Trassen, nationale Datensätze)',
    nominal: 'PERIODIC', ttlMs: WEEK, staleOkMs: 120 * 24 * 3600e3,
    params: { kind: { default: 'telecom', enum: Object.keys(CABLES) } },
    async load(ctx, p) {
      const t = await revised(ctx, META[p.kind]);
      const features = [], per = [];
      for (const [layer, label, iso3, map] of CABLES[p.kind]) {
        const fs = await wfs(ctx, layer);
        let n = 0;
        for (const f of fs) {
          const ps = paths(f.geometry, 0.001);
          if (!ps.length) continue;
          const m = map(f.properties ?? {});
          features.push({ id: f.id, title: m.title ?? `${p.kind === 'power' ? 'Stromkabel' : 'Telekommunikationskabel'} (${label})`, src: label, iso3, status: m.status ?? null, year: m.year ?? null, voltage: m.voltage ?? null, operator: m.operator ?? null, paths: ps });
          n++;
        }
        per.push(`${label}: ${n}`);
      }
      if (!features.length) throw new Error('EMODnet: keine Kabel geliefert');
      return {
        data: { features }, count: features.length, dataTime: t,
        note: `${stamp(t)} Teil-Datensätze: ${per.join(', ')}. Nur Gewässer der genannten Staaten, keine weltweite Abdeckung; niederländische Kabel laut EMODnet aus Sicherheitsgründen nicht veröffentlicht. Statusangaben sind unveränderte Codes der jeweiligen Quelle. Trassen auf etwa 100 m vereinfacht.`,
      };
    },
  },
  {
    id: 'emodnet.pipelines',
    title: 'Offshore-Pipelines in europäischen Meeren',
    nominal: 'PERIODIC', ttlMs: WEEK, staleOkMs: 120 * 24 * 3600e3,
    async load(ctx) {
      const [fs, t] = await Promise.all([wfs(ctx, 'pipelines'), revised(ctx, META.pipelines)]);
      const features = [];
      for (const f of fs) {
        const ps = paths(f.geometry, 0.002), p = f.properties ?? {};
        if (!ps.length) continue;
        features.push({
          id: f.id, title: str(p.name) ?? 'Pipeline', status: str(p.status), medium: str(p.medium), operator: str(p.operator), size: str(p.size_in),
          lengthKm: num(p.length_m) === null ? null : +(p.length_m / 1000).toFixed(1), year: year(p.year), from: str(p.from_loc), to: str(p.to_loc),
          country: str(p.country), iso3: iso3of(p.country_co), paths: ps,
        });
      }
      if (!features.length) throw new Error('EMODnet: keine Pipelines geliefert');
      return { data: { features }, count: features.length, dataTime: t, note: stamp(t) + ' Trassen auf etwa 200 m vereinfacht; Durchmesserangabe (Zoll) unverändert aus der Quelle.' };
    },
  },
  {
    id: 'emodnet.ports',
    title: 'Hauptseehäfen Europas mit Schiffs- und Güterverkehr (Eurostat über EMODnet)',
    nominal: 'PERIODIC', ttlMs: WEEK, staleOkMs: 120 * 24 * 3600e3, unit: 'Schiffe/Jahr',
    async load(ctx) {
      // The source also carries the running, incomplete year (checked 20 Dec 2026: revision 10 Dec 2025 holds about one quarter
      // of 2025), so only years before the revision year count as complete; without a readable revision date one more year is skipped.
      const t = await revised(ctx, META.ports);
      const yMax = (t ? new Date(t).getUTCFullYear() : new Date().getUTCFullYear() - 1) - 1, y0 = yMax - 2;
      const [locs, ves, goods] = await Promise.all([
        wfs(ctx, 'portlocations'),
        wfs(ctx, 'portvessels', { CQL_FILTER: `vesseltype='Total' AND tonnage='TOTAL' AND year>=${y0} AND year<=${yMax}`, propertyName: 'port_id,year,nofvessels,gross_tonnage__gt_thousand' }),
        wfs(ctx, 'portgoods', { CQL_FILTER: `cargo_type_code='TOTAL' AND year>=${y0} AND year<=${yMax}`, propertyName: 'port_id,year,direct,thousand_of_tonnes' }),
      ]);
      const v = new Map(), g = new Map();
      for (const f of ves) {
        const p = f.properties;
        if (typeof p.nofvessels === 'number' && (!v.has(p.port_id) || p.year > v.get(p.port_id).year)) v.set(p.port_id, p);
      }
      for (const f of goods) {
        const p = f.properties;
        if (typeof p.thousand_of_tonnes !== 'number') continue;
        const key = p.port_id, cur = g.get(key);
        if (!cur || p.year > cur.year) g.set(key, { year: p.year, [p.direct]: p.thousand_of_tonnes });
        else if (p.year === cur.year) cur[p.direct] = p.thousand_of_tonnes;
      }
      const features = [];
      for (const f of locs) {
        const c = f.geometry?.coordinates, p = f.properties ?? {};
        if (f.geometry?.type !== 'Point' || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) continue;
        const pv = v.get(p.port_id), pg = g.get(p.port_id);
        features.push({
          id: p.port_id ?? f.id, lon: +c[0].toFixed(4), lat: +c[1].toFixed(4), title: str(p.port) ?? str(p.portname) ?? String(p.port_id),
          iso2: str(p.country), iso3: iso3of(p.country),
          vessels: pv?.nofvessels ?? null, vesselsYear: pv?.year ?? null, gt: typeof pv?.gross_tonnage__gt_thousand === 'number' ? pv.gross_tonnage__gt_thousand * 1000 : null,
          goodsIn: pg?.Inwards ?? null, goodsOut: pg?.Outwards ?? null, goods: typeof pg?.Inwards === 'number' && typeof pg?.Outwards === 'number' ? pg.Inwards + pg.Outwards : null, goodsYear: pg?.year ?? null,
        });
      }
      if (!features.length) throw new Error('EMODnet: keine Häfen geliefert');
      return {
        data: { features }, count: features.length, dataTime: t,
        note: stamp(t) + ` Verkehrszahlen: je Hafen das jüngste vollständige Berichtsjahr ${y0}–${yMax} mit vorhandenem Wert (Jahr je Hafen angegeben); das unvollständige laufende Jahr der Quelle wird nicht verwendet. Güter in 1.000 t (Eingang, Ausgang, Summe), Schiffe = Anläufe aller Schiffstypen laut Eurostat. Häfen ohne gemeldeten Wert bleiben leer.`,
      };
    },
  },
  {
    id: 'emodnet.density.times',
    title: 'Schiffsverkehrsdichte: verfügbare Jahre (WMS-Zeitdimension)',
    nominal: 'PERIODIC', ttlMs: WEEK, staleOkMs: 120 * 24 * 3600e3,
    async load(ctx) {
      const x = await ctx.fetchText(`${OWS}/wms?service=WMS&version=1.3.0&request=GetCapabilities`, { timeoutMs: 120_000 });
      const layers = {};
      let last = 0;
      for (const name of Object.keys(DENSITY)) {
        const i = x.indexOf(`<Name>${name}</Name>`);
        const m = i < 0 ? null : /<Dimension name="time"[^>]*>([^<]+)<\/Dimension>/.exec(x.slice(i, x.indexOf('</Layer>', i)));
        const times = m ? m[1].split(',').map((s) => s.trim().slice(0, 10)).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)).sort() : [];
        if (!times.length) continue;
        layers[name] = { start: times[0], end: times.at(-1), period: 'P1Y', years: times.map((s) => +s.slice(0, 4)) };
        last = Math.max(last, +times.at(-1).slice(0, 4));
      }
      if (!last) throw new Error('EMODnet WMS: Zeitdimension der Schiffsdichte-Layer nicht gefunden');
      return { data: { layers }, count: Object.keys(layers).length, dataTime: Date.UTC(last, 11, 31, 23, 59, 59), note: `Jahresmittel; jüngstes verfügbares Jahr: ${last} (Stand = Ende dieses Datenjahres). Die Kacheln zeigen ohne Zeitangabe das jüngste Jahr.` };
    },
  },
];

const WIND = { Production: '#5fbf6b', Construction: '#ffb020', Approved: '#39c5cf', Planned: '#4c8dff', Dismantled: '#6e7681' };
const WIND_LEGEND = { type: 'classes', title: { de: 'Status', en: 'Status' }, items: [
  { color: WIND.Production, de: 'in Betrieb', en: 'Production' }, { color: WIND.Construction, de: 'im Bau', en: 'Construction' }, { color: WIND.Approved, de: 'genehmigt', en: 'Approved' },
  { color: WIND.Planned, de: 'geplant', en: 'Planned' }, { color: WIND.Dismantled, de: 'zurückgebaut', en: 'Dismantled' }, { color: '#c9d1d9', de: 'anderer/kein Status', en: 'other/no status' },
] };
const WIND_FIELDS = [
  { key: 'status', de: 'Status (Angabe der Quelle)', en: 'Status (as given by source)', fmt: 'text' },
  { key: 'power', de: 'Leistung', en: 'Capacity', unit: 'MW', fmt: '0.0' },
  { key: 'turbines', de: 'Anzahl Turbinen', en: 'Number of turbines', fmt: 'int' },
  { key: 'year', de: 'Jahr (Inbetriebnahme/Start laut Quelle)', en: 'Year (start, per source)', fmt: 'text' },
  { key: 'install', de: 'Gründungsart', en: 'Installation type', fmt: 'text' },
  { key: 'country', de: 'Land', en: 'Country', fmt: 'text' },
  { key: 'iso3', de: 'Ländercode (ISO 3166-1 alpha-3)', en: 'Country code (ISO 3166-1 alpha-3)', fmt: 'text' },
  { key: 'distCoastKm', de: 'Abstand zur Küste', en: 'Distance to coast', unit: 'km', fmt: '0.0' },
  { key: 'updated', de: 'Eintrag aktualisiert (Jahr)', en: 'Entry updated (year)', fmt: 'text' },
];
const CABLE_FIELDS = [
  { key: 'src', de: 'Teil-Datensatz', en: 'Source dataset', fmt: 'text' },
  { key: 'iso3', de: 'Staat des Datensatzes (ISO 3166-1 alpha-3)', en: 'State of the dataset (ISO 3166-1 alpha-3)', fmt: 'text' },
  { key: 'status', de: 'Status (Code der Quelle)', en: 'Status (source code)', fmt: 'text' },
  { key: 'year', de: 'Jahr der Verlegung/Inbetriebnahme', en: 'Year laid/commissioned', fmt: 'text' },
  { key: 'voltage', de: 'Spannung', en: 'Voltage', unit: 'kV', fmt: 'int' },
  { key: 'operator', de: 'Betreiber/Eigentümer (Unternehmen)', en: 'Operator/owner (company)', fmt: 'text' },
];
const EU_DE = ' Quelle: EMODnet Human Activities, CC BY 4.0; jährlich aktualisiert, wöchentlich abgerufen.';
const EU_EN = ' Source: EMODnet Human Activities, CC BY 4.0; updated yearly, fetched weekly.';
const DENSITY_STOPS = [[0, '#0b2c7a'], [0.5, '#20998f'], [2, '#00db00'], [5, '#ffff00'], [10, '#eda113'], [20, '#dd3a1b'], [100, '#9b1800']];   // from the layer's SLD "VesselDensity"
const gwc = (layer) => `${OWS}/geoserver/gwc/service/wmts?layer=emodnet:${layer}&style=&tilematrixset=EPSG:900913&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/png&TileMatrix=EPSG:900913:{z}&TileCol={x}&TileRow={y}`;
const densityLayer = (id, layer, de, en) => ({
  id, cat: 'maritime', source: 'emodnet', nominal: 'PERIODIC',
  title: { de: `Schiffsverkehrsdichte Europa: ${de}`, en: `Vessel density Europe: ${en}` },
  desc: {
    de: `Mittlere Aufenthaltsdauer von Schiffen (${de}) je Quadratkilometer und Monat im 1-km-Raster für europäische Meere, berechnet von EMODnet aus zugekauften AIS-Daten (CLS, ORBCOMM, vesseltracker.com). Gezeigt wird das Jahresmittel des jüngsten veröffentlichten Jahres (bei Prüfung am 20.12.2026: 2024). Einschränkungen: keine aktuellen Positionen, sondern ein Jahresmittel; für 2024 meldet EMODnet ab Juni einen Ausfall von Satellitendaten und daher geringere Datendichte; Gebiete außerhalb Europas fehlen.` + EU_DE,
    en: `Mean time spent by vessels (${en}) per square kilometre and month on a 1 km grid for European seas, computed by EMODnet from purchased AIS data (CLS, ORBCOMM, vesseltracker.com). Shown is the annual average of the latest published year (2024 when checked on 20 Dec 2026). Limitations: not current positions but an annual average; for 2024 EMODnet reports a loss of satellite data from June and therefore lower data density; areas outside Europe are missing.` + EU_EN,
  },
  kind: 'raster',
  style: {
    scheme: 'xyz', url: gwc(layer), tiling: 'webmercator', minLevel: 0, maxLevel: 10, format: 'png', opacity: 0.8,
    bounds: [-87.71, 14.96, 97.64, 85.05], timeInfo: { dataset: 'emodnet.density.times', key: layer },
    credit: 'EMODnet Human Activities, Vessel Density Map (Cogea), CC BY 4.0',
  },
  legend: { type: 'ramp', title: { de: 'Schiffsaufenthalt', en: 'Vessel presence' }, unit: 'h/km² je Monat', stops: DENSITY_STOPS },
  defaultOn: false,
});

export const layers = [
  {
    id: 'emodnet-windparks', cat: 'energy',
    title: { de: 'Offshore-Windparks Europa', en: 'Offshore wind farms, Europe' },
    desc: {
      de: 'Offshore-Windparks in europäischen Meeren als Punkte mit Status (in Betrieb, im Bau, genehmigt, geplant, zurückgebaut), Leistung und Turbinenzahl. Punktgröße nach Leistung. Einschränkungen: Zusammenführung nationaler Quellen mit unterschiedlichem Stand; fehlende Leistungsangaben bleiben leer.' + EU_DE,
      en: 'Offshore wind farms in European seas as points with status (production, construction, approved, planned, dismantled), capacity and number of turbines. Point size by capacity. Limitations: aggregated national sources of differing currency; missing capacities stay empty.' + EU_EN,
    },
    kind: 'points', dataset: 'emodnet.windfarms',
    options: [{ key: 'minPower', de: 'Mindestleistung (MW)', en: 'Min. capacity (MW)', type: 'range', min: 0, max: 1500, step: 50, default: 0, filter: { field: 'power', op: '>=' } }],
    style: { shape: 'hex', color: { field: 'status', map: WIND, default: '#c9d1d9' }, size: { field: 'power', stops: [[0, 4], [300, 7], [1000, 11], [3000, 16]] } },
    legend: WIND_LEGEND, fields: WIND_FIELDS, titleField: 'title', defaultOn: false,
  },
  {
    id: 'emodnet-windpark-flaechen', cat: 'energy',
    title: { de: 'Offshore-Windparks Europa (Flächen)', en: 'Offshore wind farms, Europe (areas)' },
    desc: {
      de: 'Umrisse der Offshore-Windparkflächen, soweit von den nationalen Stellen veröffentlicht, eingefärbt nach Status. Einschränkungen: nicht für jeden Windpark liegt eine Fläche vor; Umrisse auf etwa 50 m vereinfacht.' + EU_DE,
      en: 'Outlines of offshore wind farm areas where published by the national authorities, coloured by status. Limitations: not every wind farm has an area; outlines simplified to about 50 m.' + EU_EN,
    },
    kind: 'polygons', dataset: 'emodnet.windfarms.areas',
    style: { fill: { field: 'status', map: WIND, default: '#c9d1d9' }, fillOpacity: 0.35, stroke: '#c9d1d9', strokeWidth: 1 },
    legend: WIND_LEGEND, fields: [...WIND_FIELDS, { key: 'areaKm2', de: 'Fläche', en: 'Area', unit: 'km²', fmt: '0.0' }], titleField: 'title', defaultOn: false,
  },
  {
    id: 'emodnet-seekabel-telekom', cat: 'digital',
    title: { de: 'Telekommunikations-Seekabel (europäische Gewässer, offene Daten)', en: 'Submarine telecommunication cables (European waters, open data)' },
    desc: {
      de: 'Tatsächliche Trassen von Telekommunikations-Seekabeln aus sechs nationalen Datensätzen (Frankreich SIGCables und SHOM, Deutschland BSH-CONTIS, Vereinigtes Königreich, Spanien, Malta). Einschränkungen: keine weltweite Karte, nur Gewässer dieser Staaten; niederländische Kabel wurden aus Sicherheitsgründen aus der Veröffentlichung genommen; teils ohne Namen, teils auch stillgelegte Kabel; Statuscodes unverändert aus der Quelle.' + EU_DE,
      en: 'Actual routes of submarine telecommunication cables from six national datasets (France SIGCables and SHOM, Germany BSH-CONTIS, United Kingdom, Spain, Malta). Limitations: not a worldwide map, only waters of these states; Dutch cables were withdrawn from publication for security reasons; some without names, some disused; status codes unchanged from the source.' + EU_EN,
    },
    kind: 'lines', dataset: 'emodnet.cables', params: { kind: 'telecom' },
    style: { color: '#39c5cf', width: 1.2, opacity: 0.85 },
    legend: { type: 'classes', title: { de: 'Seekabel', en: 'Submarine cables' }, items: [{ color: '#39c5cf', de: 'Telekommunikationskabel', en: 'Telecommunication cable' }] },
    fields: CABLE_FIELDS, titleField: 'title', defaultOn: false,
  },
  {
    id: 'emodnet-seekabel-strom', cat: 'energy',
    title: { de: 'Strom-Seekabel (Norwegen, Deutschland, Frankreich)', en: 'Submarine power cables (Norway, Germany, France)' },
    desc: {
      de: 'Tatsächliche Trassen von Unterwasser-Stromkabeln aus drei nationalen Datensätzen (Norwegen NVE mit Spannung und Netzbetreiber, Deutschland BSH-CONTIS, Frankreich SHOM). Einschränkungen: nur Gewässer dieser Staaten; Trassen auf etwa 100 m vereinfacht; Spannung nur für Norwegen angegeben.' + EU_DE,
      en: 'Actual routes of submarine power cables from three national datasets (Norway NVE with voltage and grid operator, Germany BSH-CONTIS, France SHOM). Limitations: only waters of these states; routes simplified to about 100 m; voltage given for Norway only.' + EU_EN,
    },
    kind: 'lines', dataset: 'emodnet.cables', params: { kind: 'power' },
    style: { color: '#ffb020', width: 1.2, opacity: 0.85 },
    legend: { type: 'classes', title: { de: 'Seekabel', en: 'Submarine cables' }, items: [{ color: '#ffb020', de: 'Stromkabel', en: 'Power cable' }] },
    fields: CABLE_FIELDS, titleField: 'title', defaultOn: false,
  },
  {
    id: 'emodnet-pipelines', cat: 'energy',
    title: { de: 'Offshore-Pipelines Europa', en: 'Offshore pipelines, Europe' },
    desc: {
      de: 'Unterwasser-Pipelines in europäischen Meeren mit Medium (Gas, Öl …), Status, Betreiber, Durchmesser und Länge, soweit von den nationalen Quellen angegeben. Einschränkungen: Vollständigkeit je Land unterschiedlich; Trassen auf etwa 200 m vereinfacht; Angaben unverändert aus der Quelle.' + EU_DE,
      en: 'Subsea pipelines in European seas with medium (gas, oil …), status, operator, diameter and length where given by the national sources. Limitations: completeness differs by country; routes simplified to about 200 m; attributes unchanged from the source.' + EU_EN,
    },
    kind: 'lines', dataset: 'emodnet.pipelines',
    style: { color: '#d08a4e', width: 1.2, opacity: 0.85 },
    legend: { type: 'classes', title: { de: 'Pipelines', en: 'Pipelines' }, items: [{ color: '#d08a4e', de: 'Offshore-Pipeline', en: 'Offshore pipeline' }] },
    fields: [
      { key: 'medium', de: 'Medium', en: 'Medium', fmt: 'text' }, { key: 'status', de: 'Status (Angabe der Quelle)', en: 'Status (as given by source)', fmt: 'text' },
      { key: 'operator', de: 'Betreiber (Unternehmen)', en: 'Operator (company)', fmt: 'text' }, { key: 'size', de: 'Durchmesser', en: 'Diameter', unit: 'Zoll', fmt: 'text' },
      { key: 'lengthKm', de: 'Länge', en: 'Length', unit: 'km', fmt: '0.0' }, { key: 'year', de: 'Jahr', en: 'Year', fmt: 'text' },
      { key: 'from', de: 'Von', en: 'From', fmt: 'text' }, { key: 'to', de: 'Nach', en: 'To', fmt: 'text' },
      { key: 'country', de: 'Land', en: 'Country', fmt: 'text' }, { key: 'iso3', de: 'Ländercode (ISO 3166-1 alpha-3)', en: 'Country code (ISO 3166-1 alpha-3)', fmt: 'text' },
    ],
    titleField: 'title', defaultOn: false,
  },
  {
    id: 'emodnet-haefen', cat: 'maritime',
    title: { de: 'Hauptseehäfen Europas (Eurostat)', en: 'Main seaports of Europe (Eurostat)' },
    desc: {
      de: 'Europäische Hauptseehäfen der Eurostat-Seeverkehrsstatistik mit jährlichen Schiffsanläufen und Güterumschlag. Punktgröße nach Schiffsanläufen des jüngsten vollständigen Berichtsjahres. Einschränkungen: Jahreswerte mit ein bis zwei Jahren Verzug, je Hafen kann das Bezugsjahr verschieden sein (im Inspektor angegeben); Häfen ohne gemeldeten Wert sind klein dargestellt.' + EU_DE,
      en: 'European main seaports from Eurostat maritime transport statistics with yearly vessel calls and goods handled. Point size by vessel calls of the latest complete reporting year. Limitations: annual values lagging one to two years, the reference year may differ by port (shown in the inspector); ports without a reported value are drawn small.' + EU_EN,
    },
    kind: 'points', dataset: 'emodnet.ports',
    style: { shape: 'circle', color: '#4c8dff', opacity: 0.85, size: { field: 'vessels', stops: [[0, 3], [2000, 5], [10000, 8], [40000, 13]] } },
    legend: { type: 'sizes', title: { de: 'Schiffsanläufe pro Jahr', en: 'Vessel calls per year' }, unit: 'Schiffe/Jahr', items: [{ size: 3, de: 'keine Angabe/wenige', en: 'no value/few' }, { size: 5, de: '2.000', en: '2,000' }, { size: 8, de: '10.000', en: '10,000' }, { size: 13, de: '40.000 und mehr', en: '40,000 or more' }] },
    fields: [
      { key: 'vessels', de: 'Schiffsanläufe', en: 'Vessel calls', unit: 'Schiffe/Jahr', fmt: 'int' }, { key: 'vesselsYear', de: 'Bezugsjahr Schiffe', en: 'Reference year, vessels', fmt: 'text' },
      { key: 'gt', de: 'Bruttoraumzahl der Schiffe', en: 'Gross tonnage of vessels', unit: 'GT', fmt: 'si' },
      { key: 'goods', de: 'Güterumschlag gesamt', en: 'Goods handled, total', unit: '1.000 t', fmt: 'int' }, { key: 'goodsIn', de: 'Güter Eingang', en: 'Goods inwards', unit: '1.000 t', fmt: 'int' }, { key: 'goodsOut', de: 'Güter Ausgang', en: 'Goods outwards', unit: '1.000 t', fmt: 'int' },
      { key: 'goodsYear', de: 'Bezugsjahr Güter', en: 'Reference year, goods', fmt: 'text' },
      { key: 'iso3', de: 'Ländercode (ISO 3166-1 alpha-3)', en: 'Country code (ISO 3166-1 alpha-3)', fmt: 'text' }, { key: 'id', de: 'Eurostat-Hafencode', en: 'Eurostat port code', fmt: 'text' },
    ],
    titleField: 'title', defaultOn: false,
  },
  densityLayer('emodnet-schiffsdichte', 'vesseldensity_allavg', 'alle Schiffstypen', 'all ship types'),
  densityLayer('emodnet-schiffsdichte-fracht', 'vesseldensity_09avg', 'Frachtschiffe', 'cargo ships'),
  densityLayer('emodnet-schiffsdichte-tanker', 'vesseldensity_10avg', 'Tanker', 'tankers'),
];
