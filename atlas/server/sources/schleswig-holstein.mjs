// Schleswig-Holstein — cadastre buildings (LVermGeo SH), list of cultural monuments, open-data search.
// Buildings: INSPIRE download service "Gebäude" of LVermGeo SH (WFS 2.0, GML 3.2, EPSG:25832), licence CC BY 4.0,
// attribution "© GeoBasis-DE/LVermGeo SH/CC BY 4.0" (Fees element of the capabilities, read 2026-12-20).
// Single building: stored query GetGebByGMLID of the WFS "ALKIS vereinfacht" (same licence), which adds the plain-text
// building function and the address text. Monuments: weekly tables of the Landesamt für Denkmalpflege on
// opendata.schleswig-holstein.de (CC BY 4.0). Standard land values (BORIS-SH) are NOT integrated: reuse needs written consent.
//
// Privacy: only factual building data; the services used carry no owner data. Buildings with dwellings are passed on
// without building name and address text.
import { parseXml, xmlFind, xmlFindAll, xmlChild } from '../lib/parse.mjs';
import {
  areaParams, resolveArea, bboxToUtm, utmToLonLat, gmlPolygons, polygonsAreaM2, polygonsCenter,
  buildingStyle, buildingLegend, compact, alkisClass, alkisHasDwellings, levelsHeight, keepLoopAlive,
} from '../lib/geo-util.mjs';
import { ckanSearch, ckanRow } from '../lib/ckan.mjs';

const BU = 'https://service.gdi-sh.de/SH_INSPIREDOWNLOAD_AIII_BU';
const AVE = 'https://dienste.gdi-sh.de/WFS_SH_ALKIS_vereinf_OpenGBD';
const CKAN = 'https://opendata.schleswig-holstein.de';
const HOUR = 3600e3, DAY = 24 * HOUR;
const ATTR_GEO = '© GeoBasis-DE/LVermGeo SH/CC BY 4.0';
const LIC_GEO = 'Creative Commons Namensnennung 4.0 International (CC BY 4.0)';
const ATTR_DENKMAL = 'Landesamt für Denkmalpflege Schleswig-Holstein';

export const source = {
  id: 'sh',
  name: 'Schleswig-Holstein – Geobasisdaten (LVermGeo SH) und Open-Data-Portal',
  homepage: 'https://opendata.schleswig-holstein.de/',
  license: LIC_GEO,
  attribution: ATTR_GEO,
  categories: ['realestate'],
  auth: 'none',
  spatial: 'Schleswig-Holstein; Einzelgebäude, Denkmalliste je Kreis',
  temporal: 'Kataster laufend fortgeführt; Denkmalliste wöchentlich neu veröffentlicht',
  update: 'Gebäude: laufend; Denkmalliste: wöchentlich',
  history: 'keine (aktueller Stand); ältere Wochenausgaben der Denkmalliste liegen im Open-Data-Portal',
  limits: 'keine veröffentlichten Abruflimits; der Gebäudedienst antwortet langsam (ab etwa 6 s je Abfrage), ATLAS fragt nur kleine Ausschnitte ab (≤ 0,6 km²)',
  reliability: 'hoch (amtliche Daten)',
  hosts: {
    'service.gdi-sh.de': { minIntervalMs: 1000, concurrency: 1 },
    'dienste.gdi-sh.de': { minIntervalMs: 1000, concurrency: 1 },
    'opendata.schleswig-holstein.de': { minIntervalMs: 500, concurrency: 1 },
  },
};

const clip = (v, n) => { const s = String(v ?? '').replace(/\s+/g, ' ').trim(); return s ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : null; };
const dayOf = (v) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v ?? '')); return m ? m[1] : null; };
const hrefTail = (node) => { const h = node?.attrs?.['xlink:href'] ?? ''; return h ? h.slice(h.lastIndexOf('/') + 1) : null; };

// ---------------------------------------------------------------- INSPIRE buildings
// Real elements per bu-core2d:Building: gml:identifier, bu-base:beginLifespanVersion, bu-base:conditionOfConstruction (xlink:href),
// bu-base:inspireId/base:localId ("Building_<ALKIS id>"), bu-base:buildingNature (xlink:href, optional), bu-base:name (optional),
// bu-base:currentUse/…/bu-base:currentUse (xlink:href, repeated), bu-base:numberOfFloorsAboveGround (optional), geometry2D/…/gml:Polygon.
const USES = {   // CurrentUseValue as delivered -> [class, de, en]
  residential: ['residential', 'Wohnen', 'Residential'],
  residenceForCommunities: ['residential', 'Gemeinschaftliches Wohnen (Heim)', 'Residence for communities'],
  individualResidence: ['residential', 'Wohnen (Einzelhaus)', 'Individual residence'],
  collectiveResidence: ['residential', 'Wohnen (Mehrparteienhaus)', 'Collective residence'],
  commerceAndServices: ['commercial', 'Handel und Dienstleistungen', 'Commerce and services'],
  trade: ['commercial', 'Handel', 'Trade'],
  office: ['commercial', 'Büro', 'Office'],
  industrial: ['industrial', 'Industrie und Gewerbe', 'Industrial'],
  industrie: ['industrial', 'Industrie und Gewerbe', 'Industrial'],
  agriculture: ['industrial', 'Land- und Forstwirtschaft', 'Agriculture'],
  versorgungEntsorgung: ['industrial', 'Ver- und Entsorgung', 'Utilities and waste'],
  publicServices: ['public', 'Öffentliche Einrichtungen', 'Public services'],
  verkehr: ['transport', 'Verkehr', 'Transport'],
  ancillary: ['other', 'Nebengebäude', 'Ancillary building'],
};
const NATURES = {   // BuildingNatureValue -> [de, en, one storey?]
  shed: ['Schuppen', 'Shed', true], garage: ['Garage', 'Garage', true], greenhouse: ['Gewächshaus', 'Greenhouse', true],
  canopy: ['Überdachung', 'Canopy', true], storageTank: ['Tank', 'Storage tank', true], silo: ['Silo', 'Silo', false],
  church: ['Kirche', 'Church', false], chapel: ['Kapelle', 'Chapel', false], mosque: ['Moschee', 'Mosque', false],
  synagogue: ['Synagoge', 'Synagogue', false], temple: ['Tempel', 'Temple', false], religiousBuilding: ['Sakralbau', 'Religious building', false],
  tower: ['Turm', 'Tower', false], castle: ['Schloss / Burg', 'Castle', false], lighthouse: ['Leuchtturm', 'Lighthouse', false],
  windmill: ['Windmühle', 'Windmill', false], windTurbine: ['Windkraftanlage', 'Wind turbine', false], stadium: ['Stadion', 'Stadium', false],
  bunker: ['Bunker', 'Bunker', true], dam: ['Stauanlage', 'Dam', true], arch: ['Bogen', 'Arch', true], caveBuilding: ['Höhlenbau', 'Cave building', true],
  bridge: ['Brücke', 'Bridge', true], bruecke: ['Brücke', 'Bridge', true], transformer: ['Umformer', 'Transformer', true], stable: ['Stall', 'Stable', true],
};
const CULTURE_NATURE = new Set(['church', 'chapel', 'mosque', 'synagogue', 'temple', 'religiousBuilding', 'castle']);
const CLS_RANK = ['health', 'education', 'culture', 'public', 'transport', 'commercial', 'industrial', 'residential', 'other'];

function inspireBuilding(b) {
  const polygons = gmlPolygons(b, utmToLonLat, 6);
  if (!polygons.length) return null;
  const localId = (xmlFind(b, 'localId')?.text ?? b.attrs['gml:id'] ?? '').trim();
  const id = localId.replace(/^Building_/, '');
  const useKeys = [...new Set(xmlFindAll(b, 'currentUse').map(hrefTail).filter(Boolean))];
  const natureKey = hrefTail(xmlChild(b, 'buildingNature'));
  const nature = natureKey ? NATURES[natureKey] ?? [natureKey, natureKey, false] : null;
  const classes = useKeys.map((k) => USES[k]?.[0] ?? 'other');
  if (natureKey && CULTURE_NATURE.has(natureKey)) classes.push('culture');
  const cls = CLS_RANK.find((c) => classes.includes(c)) ?? 'other';
  const dwell = classes.includes('residential');
  const floorsText = (xmlChild(b, 'numberOfFloorsAboveGround')?.text ?? '').trim();
  const ht = levelsHeight(floorsText === '' ? null : Number(floorsText), '', !!nature?.[2] || (useKeys.length > 0 && useKeys.every((k) => k === 'ancillary')));
  const nameNode = xmlChild(b, 'name');
  const name = dwell ? null : clip(nameNode ? xmlFind(nameNode, 'text')?.text : null, 120);
  const useDe = useKeys.map((k) => USES[k]?.[1] ?? k).join(', ') || null;
  const useEn = useKeys.map((k) => USES[k]?.[2] ?? k).join(', ') || null;
  return compact({
    id, title: name || nature?.[0] || useDe || 'Gebäude', polygons,
    height: ht.height, h: ht.h, hSource: ht.hSource, heightSource: ht.hSource, levels: ht.levels,
    use: useKeys.join(', ') || null, useDe, useEn, natur: nature?.[0] ?? null, naturEn: nature?.[1] ?? null, cls, name,
    zustand: hrefTail(xmlChild(b, 'conditionOfConstruction')),
    areaM2: Math.round(polygonsAreaM2(polygons)), updated: dayOf(xmlChild(b, 'beginLifespanVersion')?.text),
  });
}

// ---------------------------------------------------------------- monuments (open-data tables)
// Real keys of the JSON tables: "Adresse-Lage", "Beschreibung", "Bezeichnung", "Kulturdenkmaltyp", "Schutzumfang" (array),
// "Gemeinde", "Begründung" (array, optional), "Objektnummer", "Kreis", "FotoURL" (optional).
const KREISE = {      // parameter value -> [slug in the dataset name, de]
  sh: ['', 'Schleswig-Holstein gesamt (ohne Hansestadt Lübeck)'],
  kiel: ['stadt-kiel', 'Landeshauptstadt Kiel'],
  flensburg: ['stadt-flensburg', 'Stadt Flensburg'],
  neumuenster: ['stadt-neumunster', 'Stadt Neumünster'],
  dithmarschen: ['kreis-dithmarschen', 'Kreis Dithmarschen'],
  'herzogtum-lauenburg': ['kreis-herzogtum-lauenburg', 'Kreis Herzogtum Lauenburg'],
  nordfriesland: ['kreis-nordfriesland', 'Kreis Nordfriesland'],
  ostholstein: ['kreis-ostholstein', 'Kreis Ostholstein'],
  pinneberg: ['kreis-pinneberg', 'Kreis Pinneberg'],
  ploen: ['kreis-plon', 'Kreis Plön'],
  'rendsburg-eckernfoerde': ['kreis-rendsburg-eckernforde', 'Kreis Rendsburg-Eckernförde'],
  'schleswig-flensburg': ['kreis-schleswig-flensburg', 'Kreis Schleswig-Flensburg'],
  segeberg: ['kreis-segeberg', 'Kreis Segeberg'],
  steinburg: ['kreis-steinburg', 'Kreis Steinburg'],
  stormarn: ['kreis-stormarn', 'Kreis Stormarn'],
};
const list = (v) => (Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean).join(', ') : clip(v, 300)) || null;
const httpsUrl = (v) => { const s = String(v ?? '').trim(); return /^https:\/\/\S+$/i.test(s) ? s.slice(0, 300) : null; };

function monumentRow(o) {
  return compact({
    nr: o.Objektnummer != null ? String(o.Objektnummer) : null,
    name: clip(o.Bezeichnung, 200), typ: clip(o.Kulturdenkmaltyp, 80), addr: clip(o['Adresse-Lage'], 240),
    gemeinde: clip(o.Gemeinde, 80), kreis: clip(o.Kreis, 60),
    schutz: list(o.Schutzumfang), begruendung: list(o['Begründung']),
    text: clip(o.Beschreibung, 700), foto: httpsUrl(o.FotoURL),
  });
}

// ---------------------------------------------------------------- datasets
export const datasets = keepLoopAlive([
  {
    id: 'sh.buildings',
    title: 'Schleswig-Holstein: Gebäude aus dem Liegenschaftskataster (INSPIRE-Dienst)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY, staleOkMs: 180 * DAY, persist: false,
    unit: 'm (Gebäudehöhe aus Geschosszahl × 3,2 m)',
    sourceUrl: `${BU}?SERVICE=WFS&REQUEST=GetCapabilities`,
    license: LIC_GEO, attribution: ATTR_GEO,
    params: areaParams({ radii: ['150', '250', '350'], radius: '250' }),
    async load(ctx, p) {
      const area = resolveArea(p, { z: 16, maxKm2: 0.6 });
      const [minE, minN, maxE, maxN] = bboxToUtm(area.bbox);
      const url = `${BU}?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${encodeURIComponent('bu-core2d:Building')}&COUNT=6000`
        + `&BBOX=${minE},${minN},${maxE},${maxN},urn:ogc:def:crs:EPSG::25832`;
      const xml = await ctx.fetchText(url, { timeoutMs: 120_000 });
      const doc = parseXml(xml);
      const fc = xmlFind(doc, 'FeatureCollection');
      if (!fc) throw new Error('GDI-SH: unerwartete Antwort (keine wfs:FeatureCollection)');
      const features = [];
      let newest = '';
      for (const b of xmlFindAll(fc, 'Building')) {
        const f = inspireBuilding(b);
        if (!f) continue;
        if (f.updated && f.updated > newest) newest = f.updated;
        features.push(f);
      }
      const t = Date.parse(fc.attrs.timeStamp ?? '');
      const matched = Number(fc.attrs.numberMatched), returned = Number(fc.attrs.numberReturned);
      const known = features.filter((f) => f.hSource === 'levels').length;
      const notes = [`${known} von ${features.length} Gebäuden mit Geschosszahl, übrige mit angenommener Darstellungshöhe (hSource = default)`];
      if (newest) notes.push(`jüngste Fortführung im Ausschnitt ${newest}`);
      if (Number.isFinite(matched) && Number.isFinite(returned) && returned < matched) notes.push(`Ausschnitt unvollständig: ${returned} von ${matched} Gebäuden geladen`);
      notes.push('Abruf über WFS 2.0 (service.gdi-sh.de, INSPIRE Gebäude 2D)');
      return {
        data: { features, mode: area.mode, bbox: area.bbox, center: area.center, km2: area.km2, ...(area.tile ? { tile: area.tile } : {}), ...(area.radiusM ? { radiusM: area.radiusM } : {}) },
        dataTime: Number.isFinite(t) ? t : Date.now(), count: features.length, note: notes.join('; '),
      };
    },
  },
  {
    id: 'sh.building',
    title: 'Schleswig-Holstein: Einzelgebäude aus ALKIS vereinfacht (Funktion, Geschosse, Lagebezeichnung)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY, staleOkMs: 180 * DAY, persist: false,
    unit: 'm (Gebäudehöhe aus Geschosszahl × 3,2 m)',
    sourceUrl: `${AVE}?SERVICE=WFS&REQUEST=GetCapabilities`,
    license: LIC_GEO, attribution: ATTR_GEO,
    params: { id: { pattern: /^DESH[A-Za-z0-9]{12}(BL)?$/ } },      // ALKIS object id as delivered by sh.buildings (field id)
    async load(ctx, p) {
      const oid = p.id.length === 16 ? `${p.id}BL` : p.id;          // the simplified product appends "BL" to building ids
      const xml = await ctx.fetchText(`${AVE}?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&STOREDQUERY_ID=GetGebByGMLID&oid=${oid}`, { timeoutMs: 60_000 });
      const doc = parseXml(xml);
      const fc = xmlFind(doc, 'FeatureCollection');
      if (!fc) throw new Error('GDI-SH: unerwartete Antwort (keine wfs:FeatureCollection)');
      const g = xmlFind(fc, 'GebaeudeBauwerk');
      if (!g) throw new Error(`Gebäude ${p.id} im Dienst ALKIS vereinfacht nicht gefunden`);
      const val = (n) => (xmlChild(g, n)?.text ?? '').trim() || null;
      const polygons = gmlPolygons(xmlChild(g, 'geometrie') ?? g, utmToLonLat, 6);
      if (!polygons.length) throw new Error(`Gebäude ${p.id}: keine Geometrie in der Antwort`);
      const funktion = clip(val('funktion'), 120), dwell = alkisHasDwellings(funktion);
      const ht = levelsHeight(val('anzahlgs'), funktion ?? '', /^Sonstiges/i.test(val('gebnutzbez') ?? ''));
      const c = polygonsCenter(polygons);
      const f = compact({
        id: val('oid') ?? oid, title: (!dwell && clip(val('name'), 120)) || funktion || 'Gebäude', polygons,
        height: ht.height, h: ht.h, hSource: ht.hSource, heightSource: ht.hSource, levels: ht.levels,
        funktion, art: clip(val('gebnutzbez'), 60), cls: alkisClass(funktion),
        name: dwell ? null : clip(val('name'), 120), addr: dwell ? null : clip(val('lagebeztxt'), 200),
        restricted: dwell, lon: c?.[0] ?? null, lat: c?.[1] ?? null,
        areaM2: Math.round(polygonsAreaM2(polygons)), gfk: clip(val('gfkzshh'), 20), gemeinde: clip(val('gmdschl'), 12), updated: dayOf(val('aktualit')),
      });
      const t = Date.parse(fc.attrs.timeStamp ?? '');
      const notes = [];
      if (dwell) notes.push('Gebäude mit Wohnnutzung: ohne Namen und Lagebezeichnung');
      if (f.hSource === 'default') notes.push('Geschosszahl fehlt – Darstellungshöhe ist eine Annahme');
      notes.push('Abruf über WFS 2.0 (dienste.gdi-sh.de, ALKIS vereinfacht, GetGebByGMLID)');
      return { data: { features: [f] }, dataTime: Number.isFinite(t) ? t : Date.now(), count: 1, note: notes.join('; ') };
    },
  },
  {
    id: 'sh.monuments.index',
    title: 'Schleswig-Holstein: neueste Ausgaben der Denkmalliste je Kreis (Verzeichnis)',
    nominal: 'PERIODIC',
    ttlMs: DAY, staleOkMs: 60 * DAY,
    sourceUrl: `${CKAN}/dataset?q=Denkmalliste`,
    license: LIC_GEO, attribution: ATTR_DENKMAL,
    params: {},
    async load(ctx) {
      const { packages } = await ckanSearch(ctx, CKAN, { q: 'title:Denkmalliste', rows: 80, sort: 'metadata_created desc' });
      const lists = {};
      for (const pkg of packages) {
        const m = /^denkmalliste(?:-(.+?))?-(\d{4}-\d{2}-\d{2})$/.exec(String(pkg.name ?? ''));
        if (!m) continue;
        const key = Object.keys(KREISE).find((k) => KREISE[k][0] === (m[1] ?? ''));
        if (!key || (lists[key] && lists[key].date >= m[2])) continue;
        const json = (pkg.resources ?? [])
          .filter((r) => /\/JSON$/i.test(r.format ?? '') && !/frictionless/i.test(r.name ?? '') && httpsUrl(r.url)?.startsWith(`${CKAN}/`))
          .sort((a, b) => (Number(b.size) || 0) - (Number(a.size) || 0))[0];
        if (!json) continue;
        lists[key] = compact({
          key, title: clip(pkg.title, 120), de: KREISE[key][1], date: m[2], url: json.url, bytes: Number(json.size) || null,
          page: `${CKAN}/dataset/${encodeURIComponent(pkg.name)}`, license: clip(pkg.license_title, 120),
        });
      }
      const rows = Object.values(lists).sort((a, b) => a.de.localeCompare(b.de, 'de'));
      if (!rows.length) throw new Error('Open-Data-Portal SH: keine Denkmallisten gefunden');
      const newest = rows.map((r) => r.date).sort().pop();
      return { data: { rows, lists }, dataTime: Date.parse(`${newest}T00:00:00Z`), count: rows.length, note: `neueste Ausgabe ${newest}; die Hansestadt Lübeck führt eine eigene Denkmalliste und ist nicht enthalten` };
    },
  },
  {
    id: 'sh.monuments.list',
    title: 'Schleswig-Holstein: Denkmalliste eines Kreises (vollständige Tabelle)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY, staleOkMs: 120 * DAY,
    sourceUrl: `${CKAN}/dataset?q=Denkmalliste`,
    license: LIC_GEO, attribution: ATTR_DENKMAL,
    params: { kreis: { enum: Object.keys(KREISE) } },
    async load(ctx, p) {
      const idx = (await ctx.dataset('sh.monuments.index', {})).value;
      const entry = idx.lists[p.kreis];
      if (!entry) throw new Error(`Für ${KREISE[p.kreis][1]} ist derzeit keine Denkmalliste im Open-Data-Portal veröffentlicht`);
      const arr = await ctx.fetchJson(entry.url, { timeoutMs: 90_000 });
      if (!Array.isArray(arr)) throw new Error('Denkmalliste: unerwartetes Format (JSON-Liste erwartet)');
      const rows = arr.map(monumentRow).filter((r) => r.nr || r.name);
      return {
        data: { rows, kreis: p.kreis, kreisDe: KREISE[p.kreis][1], stand: entry.date, page: entry.page },
        dataTime: Date.parse(`${entry.date}T00:00:00Z`), count: rows.length, note: `Ausgabe vom ${entry.date}`,
      };
    },
  },
  {
    id: 'sh.monuments',
    title: 'Schleswig-Holstein: Kulturdenkmale laut Denkmalliste (Tabelle, je Kreis oder Volltextsuche)',
    nominal: 'PERIODIC',
    ttlMs: DAY, staleOkMs: 120 * DAY, persist: false,
    sourceUrl: `${CKAN}/dataset?q=Denkmalliste`,
    license: LIC_GEO, attribution: ATTR_DENKMAL,
    params: {
      kreis: { default: '', enum: ['', ...Object.keys(KREISE)] },       // '' with q: search in the state-wide list
      q: { default: '', pattern: /^[^\u0000-\u001f]{0,120}$/ },
      limit: { default: '200', enum: ['50', '200', '1000'] },
    },
    async load(ctx, p) {
      const q = p.q.trim().toLowerCase();
      if (!p.kreis && q.length < 2) throw new Error('Bitte einen Kreis (kreis=…) oder einen Suchbegriff mit mindestens zwei Zeichen (q=…) angeben');
      const kreis = p.kreis || 'sh';
      const { value, meta } = await ctx.dataset('sh.monuments.list', { kreis });
      const words = q.split(/\s+/).filter(Boolean);
      const hit = (r) => { const hay = `${r.name ?? ''} ${r.addr ?? ''} ${r.gemeinde ?? ''} ${r.typ ?? ''} ${r.text ?? ''} ${r.nr ?? ''}`.toLowerCase(); return words.every((w) => hay.includes(w)); };
      const all = words.length ? value.rows.filter(hit) : value.rows;
      const rows = all.slice(0, +p.limit);
      const notes = [`${value.kreisDe}, Ausgabe vom ${value.stand}`];
      if (words.length) notes.push(`${all.length} Treffer für „${p.q.trim()}“ unter ${value.rows.length} Einträgen`);
      if (rows.length < all.length) notes.push(`nur die ersten ${rows.length} Einträge übertragen`);
      if (meta?.stale) notes.push('Liste aus dem Zwischenspeicher');
      return {
        data: { rows, total: all.length, kreis, kreisDe: value.kreisDe, stand: value.stand, page: value.page, q: p.q.trim() },
        dataTime: Date.parse(`${value.stand}T00:00:00Z`), count: rows.length, note: notes.join('; '),
      };
    },
  },
  {
    id: 'sh.search',
    title: 'Schleswig-Holstein: Suche im Open-Data-Portal',
    nominal: 'PERIODIC',
    ttlMs: 6 * HOUR, staleOkMs: 30 * DAY, persist: false,
    sourceUrl: `${CKAN}/`,
    license: 'Katalogdaten des Open-Data-Portals Schleswig-Holstein; Lizenz je Eintrag laut Feld „license“',
    attribution: 'Open-Data-Portal Schleswig-Holstein',
    params: {
      q: { pattern: /^[^\u0000-\u001f]{2,200}$/ },
      rows: { default: '10', enum: ['5', '10', '20'] },
    },
    async load(ctx, p) {
      const q = p.q.trim();
      const res = await ckanSearch(ctx, CKAN, { q, rows: +p.rows });
      const rows = res.packages.map((pkg) => ckanRow(pkg, (x) => `${CKAN}/dataset/${encodeURIComponent(x.name ?? x.id)}`));
      return { data: { rows, total: res.count, q }, dataTime: Date.now(), count: rows.length, note: `${res.count} Treffer im Katalog, Stand des Katalogs zum Abrufzeitpunkt` };
    },
  },
]);

// ---------------------------------------------------------------- layers
export const layers = [
  {
    id: 'sh-alkis-gebaeude-3d', cat: 'realestate',
    title: { de: 'Schleswig-Holstein: Gebäude 3D (Liegenschaftskataster)', en: 'Schleswig-Holstein: buildings 3D (cadastre)' },
    desc: {
      de: 'Amtliche Gebäudeumrisse aus dem Liegenschaftskataster Schleswig-Holsteins (INSPIRE-Dienst „Gebäude“ des LVermGeo SH) im Umkreis von 150–350 m um die Bildmitte, als Blöcke extrudiert und nach Nutzung eingefärbt. Höhe: Zahl der oberirdischen Geschosse × 3,2 m – eine Schätzung aus der Geschosszahl, keine gemessene Höhe; Kirchen, Hallen und Türme erscheinen dadurch zu niedrig. Ohne Geschosszahl gilt eine Annahme (1–2 Geschosse, im Inspektor als „default“ gekennzeichnet). Der Dienst antwortet langsam (etwa 6–20 Sekunden je Ausschnitt). Er enthält keine Eigentümerangaben und keine Adressen; Gebäudenamen zeigt ATLAS nur bei Gebäuden ohne Wohnnutzung. Funktion im Klartext und Lagebezeichnung eines einzelnen Gebäudes liefert der Datensatz sh.building. Quelle: © GeoBasis-DE/LVermGeo SH/CC BY 4.0.',
      en: 'Official building footprints from the real-estate cadastre of Schleswig-Holstein (INSPIRE service "Buildings" of LVermGeo SH) within 150–350 m of the view centre, extruded as blocks and coloured by use. Height: number of storeys above ground × 3.2 m – an estimate from the storey count, not a measured height; churches, halls and towers therefore appear too low. Without a storey count an assumption applies (1–2 storeys, marked "default" in the inspector). The service is slow (about 6–20 seconds per extract). It contains no owner information and no addresses; ATLAS shows building names only for buildings without dwellings. Plain-text function and address of a single building are available from dataset sh.building. Source: © GeoBasis-DE/LVermGeo SH/CC BY 4.0.',
    },
    kind: 'custom', custom: 'buildings',
    dataset: 'sh.buildings', follow: 'camera', maxZoomKm: 5, followStep: 150,
    params: { lat: 54.32, lon: 10.14, radius: '250' },      // lat/lon are placeholders: the client inserts the camera centre
    options: [
      { key: 'radius', de: 'Umkreis', en: 'Radius', type: 'select', param: true, default: '250',
        choices: [{ v: '150', de: '150 m', en: '150 m' }, { v: '250', de: '250 m', en: '250 m' }, { v: '350', de: '350 m', en: '350 m' }] },
    ],
    style: buildingStyle(),
    legend: buildingLegend(),
    fields: [
      { key: 'name', de: 'Gebäudename', en: 'Building name', fmt: 'text' },
      { key: 'useDe', de: 'Nutzung laut Kataster', en: 'Use (cadastre, German)', fmt: 'text' },
      { key: 'useEn', de: 'Nutzung (englisch)', en: 'Use', fmt: 'text' },
      { key: 'natur', de: 'Bauwerksart', en: 'Building nature (German)', fmt: 'text' },
      { key: 'levels', de: 'Oberirdische Geschosse', en: 'Storeys above ground', fmt: 'int' },
      { key: 'h', de: 'Höhe aus Geschosszahl × 3,2 m (Schätzung)', en: 'Height from storeys × 3.2 m (estimate)', unit: 'm', fmt: '0.0' },
      { key: 'height', de: 'Darstellungshöhe', en: 'Rendered height', unit: 'm', fmt: '0.0' },
      { key: 'hSource', de: 'Herkunft der Höhe (levels = aus Geschossen, default = Annahme)', en: 'Height source (levels = from storeys, default = assumption)', fmt: 'text' },
      { key: 'areaM2', de: 'Grundfläche (aus Umriss berechnet)', en: 'Footprint area (computed from outline)', unit: 'm²', fmt: 'int' },
      { key: 'zustand', de: 'Bauzustand (INSPIRE-Wert)', en: 'Condition of construction (INSPIRE value)', fmt: 'text' },
      { key: 'updated', de: 'Letzte Fortführung im Kataster', en: 'Last cadastre update', fmt: 'date' },
      { key: 'id', de: 'Objektkennung (ALKIS)', en: 'Object identifier (ALKIS)', fmt: 'text' },
    ],
    titleField: 'title',
    defaultOn: false,
  },
];
