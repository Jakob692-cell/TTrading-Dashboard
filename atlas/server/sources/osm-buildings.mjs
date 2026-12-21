// OpenStreetMap — buildings and selected public facilities through the Overpass API.
// Licence: ODbL 1.0, attribution "© OpenStreetMap-Mitwirkende" (https://www.openstreetmap.org/copyright).
//
// Overpass instances (https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances, read 2026-12-20):
// 1. overpass.private.coffee — "Feel free to use our service in any project, there is no rate limit in place."
// 2. ovp.dresel.systems      — Europe extract, updated nightly: "Free to use, no API key. Limit of 4 parallel queries per IP ...
//                              Please send a User-Agent or Referer that identifies your app." (used for areas inside Europe only)
// 3. overpass-api.de         — main instance of FOSSGIS e.V.; its terms (fossgis.de/arbeitsgruppen/osm-server/nutzungsbedingungen)
//                              allow non-commercial, non-bulk use with an identifying User-Agent and a single connection, but the
//                              instance is meant for the OSM community first and discourages data-only apps. It is therefore the
//                              last one asked. The terms also recommend not to hard-code server URLs: config key osm.overpassUrl.
// The first instance that answers with data not older than 45 days wins; older answers are only used when nothing fresher can be
// had. HTTP 429 is never answered by switching servers (the hub backs off). ATLAS sends one query at a time, >= 1.5 s apart, with
// a query timeout, and caches building tiles (z = 15) for 7 days, so moving the camera re-uses tiles.
// Every answer carries the data time reported by the answering server (osm3s.timestamp_osm_base).
//
// Privacy rules implemented here:
// - only a fixed whitelist of factual building tags leaves the adapter; contact data (phone, e-mail, fax), "owner" and
//   free-text tags are never passed on;
// - residential and ancillary buildings and buildings without a stated non-residential use carry geometry, height,
//   storeys, roof shape, building type and year of construction only (no name, no address, no operator);
// - operator is passed on only when it does not look like a personal name.
import {
  tileBBox, tilesForBBox, bboxAround, convertRing, polygonsCenter, polygonsAreaM2, pointInPolygons,
  LEVEL_HEIGHT_M, buildingStyle, buildingLegend, compact, keepLoopAlive,
} from '../lib/geo-util.mjs';

export const source = {
  id: 'osm',
  name: 'OpenStreetMap (Overpass API)',
  homepage: 'https://www.openstreetmap.org/copyright',
  license: 'Open Data Commons Open Database License (ODbL) 1.0',
  attribution: '© OpenStreetMap-Mitwirkende',
  categories: ['realestate', 'base'],
  auth: 'none',
  spatial: 'Einzelgebäude (Umrisse) und Einrichtungen, weltweit; Vollständigkeit regional unterschiedlich',
  temporal: 'laufende Bearbeitung durch Freiwillige; Datenstand je Antwort (osm_base)',
  update: 'je nach Overpass-Instanz minütlich bis täglich; der Datenstand steht in jeder Antwort',
  history: 'keine (aktueller Stand)',
  limits: 'öffentliche Overpass-Instanzen, faire Nutzung: eine Abfrage zur Zeit, ≥ 1,5 s Abstand, kein Massenabruf, Kachel-Cache 7 Tage; HTTP 429 wird abgewartet',
  reliability: 'mittel bis hoch (Community-Daten; Höhe und Geschosszahl nur bei einem Teil der Gebäude erfasst)',
  hosts: {
    'overpass.private.coffee': { minIntervalMs: 1500, concurrency: 1 },
    'ovp.dresel.systems': { minIntervalMs: 1500, concurrency: 1 },
    'overpass-api.de': { minIntervalMs: 1500, concurrency: 1 },
  },
  config: [{ key: 'osm.overpassUrl', secret: false, de: 'Eigene Overpass-Instanz (optional; vollständige https-URL des interpreter-Endpunkts)', en: 'Own Overpass instance (optional; full https URL of the interpreter endpoint)', url: 'https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances' }],
};

const ENDPOINTS = [
  { url: 'https://overpass.private.coffee/api/interpreter', region: null },
  { url: 'https://ovp.dresel.systems/api/interpreter', region: [-9.5, 36, 30, 70] },   // Geofabrik Europe extract; conservative box
  { url: 'https://overpass-api.de/api/interpreter', region: null },
];
const Z_BUILD = 15, Z_POI = 14;
const DAY = 24 * 3600e3;
const FRESH_MS = 45 * DAY;

// an instance that failed (network error, 5xx, broken answer) is not asked again for 10 minutes: saves one useless request per tile
const downUntil = new Map();
const DOWN_MS = 10 * 60e3;

const inside = (box, region) => box[0] >= region[0] && box[1] >= region[1] && box[2] <= region[2] && box[3] <= region[3];

/**
 * Runs one Overpass QL query. box = [w, s, e, n] of the query (null: unknown, e.g. lookup by id);
 * accept(elements) = false marks an answer as incomplete (regional extract without the object), then the next instance is asked.
 */
async function overpass(ctx, ql, { box = null, accept = null } = {}) {
  const custom = String(ctx.config.get('osm.overpassUrl') || '').trim();
  const endpoints = /^https:\/\/\S+$/.test(custom) ? [{ url: custom, region: null }] : ENDPOINTS;
  let lastErr = null, best = null;
  const skipped = [];
  const usable = endpoints.filter((ep) => !(ep.region && box && !inside(box, ep.region)));
  const awake = usable.filter((ep) => (downUntil.get(new URL(ep.url).host) ?? 0) <= Date.now());
  for (const ep of usable) if (awake.length && !awake.includes(ep)) skipped.push(`${new URL(ep.url).host} (nach Fehler pausiert)`);
  for (const ep of awake.length ? awake : usable) {   // every instance paused: ask them anyway
    const host = new URL(ep.url).host;
    try {
      const j = await ctx.fetchJson(`${ep.url}?data=${encodeURIComponent(ql)}`, { timeoutMs: 45_000, retries: 0 });
      if (!j || !Array.isArray(j.elements)) throw new Error('Overpass: unerwartete Antwort (Feld "elements" fehlt)');
      if (j.remark && /error|timed out|out of memory/i.test(j.remark)) throw new Error(`Overpass meldet: ${String(j.remark).slice(0, 160)}`);
      const base = Date.parse(j.osm3s?.timestamp_osm_base ?? '');
      if (!Number.isFinite(base)) throw new Error('Overpass: Antwort ohne Datenstand (osm3s.timestamp_osm_base)');
      downUntil.delete(host);
      const r = { elements: j.elements, base, host, skipped: skipped.slice() };
      const complete = !accept || accept(j.elements);
      if (complete && Date.now() - base <= FRESH_MS) return r;
      if (!best || (complete && !best.complete) || (complete === best.complete && base > best.base)) best = { ...r, complete };
      skipped.push(`${host} (${complete ? `Datenstand ${new Date(base).toISOString().slice(0, 10)}` : 'Objekt nicht enthalten'})`);
    } catch (err) {
      lastErr = err;
      if (err?.status === 429 || err?.status === 400) break;   // rate limit: wait (hub backs off); bad query: no other server helps
      downUntil.set(host, Date.now() + DOWN_MS);
      skipped.push(`${host} (nicht erreichbar)`);
    }
  }
  if (best) return best;
  throw lastErr ?? new Error('Keine Overpass-Instanz für dieses Gebiet verfügbar');
}
const instanceNote = (r) => {
  const parts = [`Overpass-Instanz ${r.host}`];
  if (Date.now() - r.base > FRESH_MS) parts.push(`OSM-Datenstand veraltet (${new Date(r.base).toISOString().slice(0, 10)})`);
  if (r.skipped.length) parts.push(`übersprungen: ${r.skipped.join(', ')}`);
  return parts.join('; ');
};

// ---------------------------------------------------------------- vocabulary
const KIND = {
  yes: ['Gebäude', 'Building'], house: ['Wohnhaus', 'House'], residential: ['Wohngebäude', 'Residential building'],
  apartments: ['Mehrfamilienhaus', 'Apartment building'], detached: ['Einfamilienhaus (freistehend)', 'Detached house'],
  semidetached_house: ['Doppelhaushälfte', 'Semi-detached house'], terrace: ['Reihenhaus', 'Terraced house'], bungalow: ['Bungalow', 'Bungalow'],
  dormitory: ['Wohnheim', 'Dormitory'], houseboat: ['Hausboot', 'Houseboat'], static_caravan: ['Mobilheim', 'Static caravan'], cabin: ['Hütte', 'Cabin'],
  allotment_house: ['Gartenlaube', 'Allotment house'], farm: ['Bauernhaus', 'Farmhouse'],
  garage: ['Garage', 'Garage'], garages: ['Garagen', 'Garages'], carport: ['Carport', 'Carport'], shed: ['Schuppen', 'Shed'], hut: ['Hütte', 'Hut'],
  roof: ['Überdachung', 'Roof / canopy'], greenhouse: ['Gewächshaus', 'Greenhouse'], farm_auxiliary: ['Landwirtschaftliches Nebengebäude', 'Farm outbuilding'],
  barn: ['Scheune', 'Barn'], stable: ['Stall', 'Stable'],
  commercial: ['Gewerbegebäude', 'Commercial building'], office: ['Bürogebäude', 'Office building'], retail: ['Einzelhandelsgebäude', 'Retail building'],
  supermarket: ['Supermarkt', 'Supermarket'], kiosk: ['Kiosk', 'Kiosk'], hotel: ['Hotel', 'Hotel'],
  industrial: ['Industriegebäude', 'Industrial building'], warehouse: ['Lagerhalle', 'Warehouse'], manufacture: ['Fabrikgebäude', 'Factory building'],
  service: ['Betriebs-/Technikgebäude', 'Service building'], data_center: ['Rechenzentrum', 'Data centre'], storage_tank: ['Tank', 'Storage tank'], silo: ['Silo', 'Silo'],
  transformer_tower: ['Trafoturm', 'Transformer tower'], hangar: ['Hangar', 'Hangar'],
  school: ['Schule', 'School'], university: ['Hochschulgebäude', 'University building'], college: ['Bildungseinrichtung', 'College'], kindergarten: ['Kindertagesstätte', 'Kindergarten'],
  hospital: ['Krankenhaus', 'Hospital'],
  church: ['Kirche', 'Church'], chapel: ['Kapelle', 'Chapel'], cathedral: ['Dom / Kathedrale', 'Cathedral'], mosque: ['Moschee', 'Mosque'], synagogue: ['Synagoge', 'Synagogue'],
  temple: ['Tempel', 'Temple'], religious: ['Sakralgebäude', 'Religious building'], monastery: ['Kloster', 'Monastery'],
  civic: ['Öffentliches Gebäude', 'Civic building'], public: ['Öffentliches Gebäude', 'Public building'], government: ['Behördengebäude', 'Government building'],
  fire_station: ['Feuerwache', 'Fire station'], museum: ['Museum', 'Museum'], castle: ['Schloss / Burg', 'Castle'], tower: ['Turm', 'Tower'],
  train_station: ['Bahnhofsgebäude', 'Station building'], transportation: ['Verkehrsgebäude', 'Transport building'], parking: ['Parkhaus', 'Car park'],
  bridge: ['Brückenbauwerk', 'Bridge structure'], bunker: ['Bunker', 'Bunker'], sports_hall: ['Sporthalle', 'Sports hall'], stadium: ['Stadion', 'Stadium'],
  grandstand: ['Tribüne', 'Grandstand'], pavilion: ['Pavillon', 'Pavilion'], toilets: ['Toilettengebäude', 'Toilets'], boathouse: ['Bootshaus', 'Boathouse'],
  construction: ['Gebäude im Bau', 'Building under construction'], ruins: ['Ruine', 'Ruins'], military: ['Militärgebäude', 'Military building'],
};
const RESIDENTIAL = new Set(['house', 'residential', 'apartments', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'dormitory', 'houseboat', 'static_caravan', 'cabin', 'allotment_house', 'farm']);
const ANCILLARY = new Set(['garage', 'garages', 'carport', 'shed', 'hut', 'roof', 'greenhouse', 'farm_auxiliary', 'barn', 'stable']);
const ONE_STOREY = new Set([...ANCILLARY, 'kiosk', 'toilets', 'cabin', 'static_caravan', 'houseboat', 'allotment_house', 'service', 'transformer_tower', 'pavilion', 'boathouse']);
const TWO_STOREY = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'farm']);
const CLS_BY_BUILDING = {
  commercial: ['commercial', 'office', 'retail', 'supermarket', 'kiosk', 'hotel'],
  industrial: ['industrial', 'warehouse', 'manufacture', 'service', 'data_center', 'storage_tank', 'silo', 'transformer_tower'],
  education: ['school', 'university', 'college', 'kindergarten'],
  health: ['hospital'],
  culture: ['church', 'chapel', 'cathedral', 'mosque', 'synagogue', 'temple', 'religious', 'monastery', 'museum', 'castle'],
  public: ['civic', 'public', 'government', 'fire_station', 'military'],
  transport: ['train_station', 'transportation', 'parking', 'hangar', 'bridge'],
};
const BUILDING_CLS = {};
for (const [c, list] of Object.entries(CLS_BY_BUILDING)) for (const b of list) BUILDING_CLS[b] = c;

const USE = {   // tag "key=value" -> [class, de, en]
  'amenity=townhall': ['public', 'Rathaus', 'Town hall'], 'amenity=courthouse': ['public', 'Gericht', 'Courthouse'], 'amenity=police': ['public', 'Polizei', 'Police'],
  'amenity=fire_station': ['public', 'Feuerwache', 'Fire station'], 'amenity=embassy': ['public', 'Botschaft / Konsulat', 'Embassy / consulate'],
  'amenity=public_building': ['public', 'Öffentliches Gebäude', 'Public building'], 'amenity=post_office': ['public', 'Postamt', 'Post office'],
  'amenity=community_centre': ['public', 'Gemeinschaftszentrum', 'Community centre'], 'amenity=prison': ['public', 'Justizvollzugsanstalt', 'Prison'],
  'office=government': ['public', 'Behörde', 'Government office'], 'office=diplomatic': ['public', 'Diplomatische Vertretung', 'Diplomatic mission'],
  'amenity=university': ['education', 'Universität / Hochschule', 'University'], 'amenity=college': ['education', 'Bildungseinrichtung', 'College'],
  'amenity=school': ['education', 'Schule', 'School'], 'amenity=kindergarten': ['education', 'Kindertagesstätte', 'Kindergarten'],
  'amenity=research_institute': ['education', 'Forschungseinrichtung', 'Research institute'], 'office=research': ['education', 'Forschungseinrichtung', 'Research office'],
  'amenity=hospital': ['health', 'Krankenhaus', 'Hospital'], 'amenity=clinic': ['health', 'Klinik', 'Clinic'], 'amenity=nursing_home': ['health', 'Pflegeheim', 'Nursing home'],
  'amenity=pharmacy': ['health', 'Apotheke', 'Pharmacy'],
  'amenity=place_of_worship': ['culture', 'Gotteshaus', 'Place of worship'], 'amenity=theatre': ['culture', 'Theater', 'Theatre'], 'amenity=cinema': ['culture', 'Kino', 'Cinema'],
  'amenity=arts_centre': ['culture', 'Kulturzentrum', 'Arts centre'], 'amenity=library': ['culture', 'Bibliothek', 'Library'], 'amenity=concert_hall': ['culture', 'Konzerthaus', 'Concert hall'],
  'tourism=museum': ['culture', 'Museum', 'Museum'], 'tourism=gallery': ['culture', 'Galerie', 'Gallery'], 'tourism=attraction': ['culture', 'Sehenswürdigkeit', 'Attraction'],
  'historic=castle': ['culture', 'Schloss / Burg', 'Castle'], 'historic=monument': ['culture', 'Denkmal (Monument)', 'Monument'],
  'railway=station': ['transport', 'Bahnhof', 'Railway station'], 'railway=halt': ['transport', 'Haltepunkt', 'Railway halt'], 'public_transport=station': ['transport', 'Station', 'Station'],
  'aeroway=terminal': ['transport', 'Flughafenterminal', 'Airport terminal'], 'aeroway=aerodrome': ['transport', 'Flugplatz', 'Aerodrome'],
  'amenity=bus_station': ['transport', 'Busbahnhof', 'Bus station'], 'amenity=ferry_terminal': ['transport', 'Fähranleger', 'Ferry terminal'],
  'amenity=parking': ['transport', 'Parkhaus / Parkplatz', 'Parking'], 'amenity=fuel': ['commercial', 'Tankstelle', 'Fuel station'],
  'tourism=hotel': ['commercial', 'Hotel', 'Hotel'], 'tourism=hostel': ['commercial', 'Hostel', 'Hostel'], 'tourism=guest_house': ['commercial', 'Pension', 'Guest house'],
  'amenity=restaurant': ['commercial', 'Restaurant', 'Restaurant'], 'amenity=cafe': ['commercial', 'Café', 'Café'], 'amenity=bar': ['commercial', 'Bar', 'Bar'],
  'amenity=pub': ['commercial', 'Kneipe', 'Pub'], 'amenity=fast_food': ['commercial', 'Schnellimbiss', 'Fast food'], 'amenity=bank': ['commercial', 'Bank', 'Bank'],
  'amenity=marketplace': ['commercial', 'Markt', 'Marketplace'], 'amenity=nightclub': ['commercial', 'Club', 'Nightclub'],
  'power=plant': ['industrial', 'Kraftwerk', 'Power plant'], 'power=substation': ['industrial', 'Umspannwerk', 'Substation'], 'power=generator': ['industrial', 'Stromerzeuger', 'Generator'],
};
const USE_KEYS = ['amenity', 'tourism', 'office', 'shop', 'railway', 'public_transport', 'aeroway', 'historic', 'power'];
const SIGNAL_KEYS = ['leisure', 'craft', 'healthcare', 'government', 'man_made'];   // further signs of a non-residential use

function useOf(tags) {
  for (const k of USE_KEYS) {
    const v = tags[k];
    if (!v || v === 'no' || v === 'yes') continue;
    const hit = USE[`${k}=${v}`];
    if (hit) return { use: `${k}=${v}`, cls: hit[0], de: hit[1], en: hit[2] };
    if (k === 'shop') return { use: `shop=${v}`, cls: 'commercial', de: 'Geschäft', en: 'Shop' };
    if (k === 'office') return { use: `office=${v}`, cls: 'commercial', de: 'Büro', en: 'Office' };
    if (k === 'amenity' || k === 'tourism') return { use: `${k}=${v}`, cls: null, de: null, en: null };
  }
  return null;
}

const ORG_HINT = /(gmbh|\bag\b|\bse\b|\bkg\b|\bohg\b|e\.\s?v\.|\beg\b|mbh|ggmbh|stiftung|universit|hochschule|stadt|behörde|\bamt\b|amt\s|kirche|gemeinde|verein|ministerium|bundes|landes|hansestadt|bezirk|bank|sparkasse|deutsche|group|gruppe|\binc\b|\bltd\b|hotel|gesellschaft|genossenschaft|polizei|feuerwehr|museum|theater|klinik|krankenhaus|werk|betrieb|verband|kammer|institut|schule|kita|bahn|caritas|diakonie|company|corp|holding|service|verwaltung|\bund\b|&|\bfür\b|\bder\b|\bdes\b|\bof\b)/i;
/** operator values that look like a personal name are not passed on */
function orgName(v, tags, key) {
  if (!v) return null;
  const s = String(v).trim().slice(0, 120);
  if (!s) return null;
  if (tags[`${key}:wikidata`] || tags[`${key}:type`]) return s;
  if (/^(dr|prof|herr|frau|familie|fam)\b\.?/i.test(s)) return null;
  if (ORG_HINT.test(s) || /\d/.test(s)) return s;
  const words = s.split(/\s+/);
  if (words.length >= 2 && words.length <= 4 && words.every((w) => /^\p{Lu}[\p{L}.'-]*$/u.test(w))) return null;   // "Vorname Nachname"
  return s;
}

function parseLen(v) {
  if (v == null) return null;
  const s = String(v).trim().toLowerCase().replace(',', '.');
  let m = /^(\d+(?:\.\d+)?)\s*(m|meter|metres?|meters)?$/.exec(s);
  if (m) return +m[1];
  m = /^(\d+(?:\.\d+)?)\s*(ft|feet|')$/.exec(s);
  if (m) return +m[1] * 0.3048;
  return null;
}
function parseLevels(v) {
  const m = /^\s*(\d+(?:[.,]\d+)?)/.exec(String(v ?? ''));
  if (!m) return null;
  const n = +m[1].replace(',', '.');
  return n >= 0 && n < 200 ? n : null;
}
const r1 = (v) => Math.round(v * 10) / 10;

/** height in metres for extrusion: tagged height, else storeys x 3.2 m + roof, else an assumption by building type */
function heightOf(tags, kind) {
  const h = parseLen(tags.height) ?? parseLen(tags['building:height']);
  const levels = parseLevels(tags['building:levels']);
  if (h !== null && h > 0 && h <= 1000) return { height: r1(h), h: r1(h), hSource: 'tag', levels };
  if (levels !== null) {
    const roof = parseLen(tags['roof:height']) ?? (parseLevels(tags['roof:levels']) ?? 0) * LEVEL_HEIGHT_M;
    const est = levels * LEVEL_HEIGHT_M + (roof > 0 && roof < 100 ? roof : 0);
    if (est > 0) return { height: r1(est), h: r1(est), hSource: 'levels', levels };
  }
  const assumed = ONE_STOREY.has(kind) ? 1 : TWO_STOREY.has(kind) ? 2 : 3;
  return { height: r1(assumed * LEVEL_HEIGHT_M), h: null, hSource: 'default', levels };
}

function wikipediaUrl(v) {
  const m = /^([a-z-]{2,12}):(.+)$/.exec(String(v ?? ''));
  return m ? `https://${m[1]}.wikipedia.org/wiki/${encodeURIComponent(m[2].replace(/ /g, '_'))}` : null;
}
function webUrl(tags) {
  const v = tags.website ?? tags['contact:website'] ?? tags.url;
  if (!v) return null;
  const s = String(v).trim().split(/[;\s]/)[0];
  if (/^https?:\/\/[^\s]+$/i.test(s)) return s.slice(0, 300);
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) ? `https://${s}`.slice(0, 300) : null;
}
const clip = (v, n = 160) => (v == null ? null : String(v).trim().slice(0, n) || null);

// ---------------------------------------------------------------- geometry
const same = (a, b) => a.lat === b.lat && a.lon === b.lon;
const closed = (pts) => pts.length >= 4 && same(pts[0], pts[pts.length - 1]);
const flat6 = (pts) => { const f = []; for (const p of pts) f.push(p.lon, p.lat); return convertRing(f, null, 6); };

/** joins way segments of a multipolygon relation into closed rings */
function assembleRings(segments) {
  const rings = [], open = segments.filter((s) => s.length >= 2).map((s) => s.slice());
  while (open.length) {
    let cur = open.pop(), progressed = true;
    while (!closed(cur) && progressed) {
      progressed = false;
      const end = cur[cur.length - 1];
      for (let i = 0; i < open.length; i++) {
        const s = open[i];
        if (same(s[0], end)) { cur = cur.concat(s.slice(1)); open.splice(i, 1); progressed = true; break; }
        if (same(s[s.length - 1], end)) { cur = cur.concat(s.slice(0, -1).reverse()); open.splice(i, 1); progressed = true; break; }
      }
    }
    if (closed(cur)) rings.push(cur);
  }
  return rings;
}
function polygonsOf(el) {
  if (el.type === 'way') {
    const pts = (el.geometry ?? []).filter(Boolean);
    if (!closed(pts)) return [];
    const ring = flat6(pts);
    return ring.length >= 8 ? [[ring]] : [];
  }
  const seg = (role) => (el.members ?? []).filter((m) => m.type === 'way' && (m.role === role || (role === 'outer' && !m.role)) && Array.isArray(m.geometry)).map((m) => m.geometry.filter(Boolean));
  const outers = assembleRings(seg('outer')).map(flat6).filter((r) => r.length >= 8);
  const inners = assembleRings(seg('inner')).map(flat6).filter((r) => r.length >= 8);
  const polys = outers.map((o) => [o]);
  for (const h of inners) {
    const host = polys.length === 1 ? polys[0] : polys.find((p) => pointInPolygons([[p[0]]], h[0], h[1]));
    if (host) host.push(h);
  }
  return polys;
}

// ---------------------------------------------------------------- element -> feature
/** detail = true adds the remaining factual tags for the single-building dossier */
function buildingFeature(el, detail = false) {
  const tags = el.tags ?? {};
  const kind = tags.building && tags.building !== 'no' ? String(tags.building).slice(0, 40) : tags['building:part'] ? 'yes' : null;
  if (!kind) return null;
  const polygons = polygonsOf(el);
  if (!polygons.length) return null;
  const use = useOf(tags);
  const hasSignal = !!use || SIGNAL_KEYS.some((k) => tags[k] && tags[k] !== 'no');
  const notable = !!tags.name && !!(tags.wikidata || tags.wikipedia || tags.heritage);
  const private_ = (RESIDENTIAL.has(kind) || ANCILLARY.has(kind)) && !hasSignal;
  // "open" = a non-residential use is stated in OSM (use tag, non-residential building type) or the building is a named, documented landmark
  const open = !private_ && (hasSignal || !!BUILDING_CLS[kind] || notable);
  const cls = use?.cls ?? BUILDING_CLS[kind] ?? (RESIDENTIAL.has(kind) ? 'residential' : hasSignal ? 'commercial' : 'other');
  const k = KIND[kind];
  const ht = heightOf(tags, kind);
  const start = clip(tags.start_date ?? tags.year_of_construction ?? tags.construction_year, 40);
  const id = `${el.type === 'way' ? 'w' : 'r'}${el.id}`;
  const f = {
    id, title: (open && clip(tags.name, 120)) || k?.[0] || 'Gebäude',
    polygons, height: ht.height, h: ht.h, hSource: ht.hSource, heightSource: ht.hSource, levels: ht.levels,
    kind, kindDe: k?.[0] ?? `Gebäude (${kind.replace(/_/g, ' ')})`, kindEn: k?.[1] ?? `Building (${kind.replace(/_/g, ' ')})`, cls,
    roofShape: clip(tags['roof:shape'], 30), start,
    year: start && /^\d{4}/.test(start) ? +start.slice(0, 4) : null,
    url: `https://www.openstreetmap.org/${el.type}/${el.id}`,
  };
  if (open) {
    const street = clip(tags['addr:street'], 80), nr = clip(tags['addr:housenumber'], 20);
    Object.assign(f, {
      name: clip(tags.name, 120), use: use?.use ?? null, useDe: use?.de ?? null, useEn: use?.en ?? null,
      operator: orgName(tags.operator, tags, 'operator'), brand: clip(tags.brand, 80),
      architect: clip(tags.architect, 120),
      heritage: clip(tags.heritage, 10), heritageBy: clip(tags['heritage:operator'], 30),
      wikidata: /^Q\d+$/.test(tags.wikidata ?? '') ? tags.wikidata : null, wikipedia: wikipediaUrl(tags.wikipedia),
      street, housenumber: nr, postcode: clip(tags['addr:postcode'], 12), city: clip(tags['addr:city'], 60),
      addr: street ? [`${street}${nr ? ' ' + nr : ''}`, [clip(tags['addr:postcode'], 12), clip(tags['addr:city'], 60)].filter(Boolean).join(' ')].filter(Boolean).join(', ') : null,
      website: webUrl(tags),
    });
  }
  if (detail) {
    const c = polygonsCenter(polygons);
    Object.assign(f, {
      lon: c?.[0] ?? null, lat: c?.[1] ?? null, footprintM2: Math.round(polygonsAreaM2(polygons)),
      osmType: el.type, osmId: el.id, restricted: !open,
      roofLevels: parseLevels(tags['roof:levels']), roofHeight: parseLen(tags['roof:height']), minHeight: parseLen(tags.min_height),
      roofMaterial: clip(tags['roof:material'], 40), material: clip(tags['building:material'], 40), colour: clip(tags['building:colour'], 30),
      buildingUse: clip(tags['building:use'], 40),
    });
    if (open) Object.assign(f, {
      altName: clip(tags.alt_name, 120), oldName: clip(tags.old_name, 120), officialName: clip(tags.official_name, 160),
      religion: clip(tags.religion, 30), denomination: clip(tags.denomination, 40), wheelchair: clip(tags.wheelchair, 12),
      openingHours: clip(tags.opening_hours, 200), wikimediaCommons: clip(tags.wikimedia_commons, 160),
      historic: clip(tags.historic, 40), tourism: clip(tags.tourism, 40), amenity: clip(tags.amenity, 40), shop: clip(tags.shop, 40), office: clip(tags.office, 40),
    });
  }
  return compact(f);
}

const bb = ([w, s, e, n]) => `${s},${w},${n},${e}`;
const r6 = (v) => Math.round(v * 1e6) / 1e6;

async function loadBuildingTile(ctx, x, y) {
  const box = tileBBox(Z_BUILD, x, y);
  const ql = `[out:json][timeout:25][maxsize:33554432];way["building"](${bb(box)})->.w;relation["building"]["type"="multipolygon"](${bb(box)})->.r;.w out tags geom qt;.r out body geom qt;`;
  const r = await overpass(ctx, ql, { box });
  const features = [];
  let restricted = 0;
  for (const el of r.elements) {
    const f = buildingFeature(el);
    if (!f) continue;
    if (!f.name && !f.addr && !f.use) restricted++;
    features.push(f);
  }
  return { r, box, features, restricted };
}

// ---------------------------------------------------------------- points of interest
const POI_QL = {
  public: (b) => `nwr["amenity"~"^(townhall|courthouse|police|fire_station|embassy|university|college|hospital|library|public_building|prison)$"](${b});nwr["office"~"^(government|diplomatic)$"](${b});`,
  transport: (b) => `nwr["railway"~"^(station|halt)$"](${b});nwr["public_transport"="station"](${b});nwr["aeroway"~"^(aerodrome|terminal)$"](${b});nwr["amenity"~"^(ferry_terminal|bus_station)$"](${b});`,
  energy: (b) => `nwr["power"~"^(plant|substation)$"](${b});nwr["power"="generator"]["generator:source"="wind"](${b});`,
  culture: (b) => `nwr["tourism"~"^(museum|gallery)$"](${b});nwr["amenity"~"^(theatre|cinema|arts_centre|place_of_worship|concert_hall)$"](${b});nwr["historic"~"^(castle|monument)$"](${b});`,
};
const POI_CLASSES = Object.keys(POI_QL);

async function loadPois(ctx, box, cls) {
  const ql = `[out:json][timeout:25][maxsize:16777216];(${POI_QL[cls](bb(box))});out tags center qt;`;
  const r = await overpass(ctx, ql, { box });
  const features = [], seen = new Set();
  for (const el of r.elements) {
    const tags = el.tags ?? {};
    const lon = el.lon ?? el.center?.lon, lat = el.lat ?? el.center?.lat;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    if (tags.power === 'substation' && tags.substation === 'minor_distribution') continue;   // street-level transformer kiosks
    const use = useOf(tags);
    if (!use) continue;
    const name = clip(tags.name, 120);
    const key = name ? `${use.use}|${name}` : `${el.type}${el.id}`;
    if (seen.has(key)) continue;      // stations etc. are often mapped as node + building + relation
    seen.add(key);
    const street = clip(tags['addr:street'], 80), nr = clip(tags['addr:housenumber'], 20);
    features.push(compact({
      id: `${el.type[0]}${el.id}`, lon: +lon.toFixed(5), lat: +lat.toFixed(5),
      title: name ?? use.de ?? use.use, kind: use.use, kindDe: use.de, kindEn: use.en, cls,
      operator: orgName(tags.operator, tags, 'operator'),
      addr: street ? [`${street}${nr ? ' ' + nr : ''}`, [clip(tags['addr:postcode'], 12), clip(tags['addr:city'], 60)].filter(Boolean).join(' ')].filter(Boolean).join(', ') : null,
      website: webUrl(tags), wikidata: /^Q\d+$/.test(tags.wikidata ?? '') ? tags.wikidata : null, wikipedia: wikipediaUrl(tags.wikipedia),
      source: clip(tags['plant:source'] ?? tags['generator:source'], 30), output: clip(tags['plant:output:electricity'] ?? tags['generator:output:electricity'], 30),
      voltage: clip(tags.voltage, 40),
      url: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    }));
  }
  return { r, features };
}

// ---------------------------------------------------------------- datasets
const TILE_MAX = 2 ** Z_BUILD - 1, POI_TILE_MAX = 2 ** Z_POI - 1;

export const datasets = keepLoopAlive([
  {
    id: 'osm.buildings',
    title: 'OSM-Gebäude je Kachel (z = 15)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY,
    staleOkMs: 180 * DAY,
    unit: 'm (Gebäudehöhe)',
    sourceUrl: 'https://wiki.openstreetmap.org/wiki/Overpass_API',
    params: {
      z: { default: String(Z_BUILD), enum: [String(Z_BUILD)] },
      x: { type: 'number', min: 0, max: TILE_MAX },
      y: { type: 'number', min: 0, max: TILE_MAX },
    },
    async load(ctx, p) {
      const x = Math.floor(+p.x), y = Math.floor(+p.y);
      const { r, box, features, restricted } = await loadBuildingTile(ctx, x, y);
      const known = features.filter((f) => f.hSource !== 'default').length;
      const notes = [`${known} von ${features.length} Gebäuden mit Höhe oder Geschosszahl in OSM, übrige mit angenommener Darstellungshöhe (hSource = default)`];
      if (restricted) notes.push(`${restricted} Wohn-/Nebengebäude und Gebäude ohne ausgewiesene Nutzung nur mit Geometrie, Höhe, Typ, Baujahr`);
      const inst = instanceNote(r); if (inst) notes.push(inst);
      return {
        data: { features, tile: { z: Z_BUILD, x, y }, bbox: box.map(r6), osmBase: r.base, instance: r.host },
        dataTime: r.base, count: features.length, note: notes.join('; '),
      };
    },
  },
  {
    id: 'osm.buildings.near',
    title: 'OSM-Gebäude im Umkreis eines Punktes (aus z-15-Kacheln)',
    nominal: 'PERIODIC',
    ttlMs: 6 * 3600e3,
    staleOkMs: 180 * DAY,
    persist: false,                // composed from the persisted tiles of osm.buildings
    unit: 'm (Gebäudehöhe)',
    sourceUrl: 'https://wiki.openstreetmap.org/wiki/Overpass_API',
    params: {
      lat: { type: 'number', min: -85, max: 85, round: 0.005 },
      lon: { type: 'number', min: -180, max: 180, round: 0.005 },
      radius: { default: '350', enum: ['250', '350', '500'] },
    },
    async load(ctx, p) {
      const lat = +(+p.lat).toFixed(4), lon = +(+p.lon).toFixed(4), radius = +p.radius;
      const tiles = tilesForBBox(bboxAround(lon, lat, radius), Z_BUILD);
      if (tiles.length > 12) throw new Error('Umkreis deckt zu viele Kacheln ab');
      const byId = new Map();
      let oldest = Infinity, stale = 0;
      const hosts = new Set();
      let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
      for (const [x, y] of tiles) {           // one after the other: the Overpass etiquette asks for sequential queries
        const { value, meta } = await ctx.dataset('osm.buildings', { x, y });
        for (const f of value.features) if (!byId.has(f.id)) byId.set(f.id, f);
        if (value.osmBase < oldest) oldest = value.osmBase;
        if (meta.stale && meta.error) stale++;
        if (value.instance) hosts.add(value.instance);
        const b = value.bbox; if (b[0] < w) w = b[0]; if (b[1] < s) s = b[1]; if (b[2] > e) e = b[2]; if (b[3] > n) n = b[3];
      }
      const features = [...byId.values()];
      const known = features.filter((f) => f.hSource !== 'default').length;
      const notes = [`${tiles.length} Kacheln (z = ${Z_BUILD}); ${known} von ${features.length} Gebäuden mit Höhe oder Geschosszahl in OSM, übrige mit angenommener Darstellungshöhe`];
      if (stale) notes.push(`${stale} Kacheln aus dem Zwischenspeicher (Quelle derzeit nicht erreichbar)`);
      if (hosts.size) notes.push(`Overpass-Instanz ${[...hosts].join(', ')}`);
      return {
        data: { features, center: [lon, lat], radiusM: radius, bbox: [w, s, e, n], tiles: tiles.map(([x, y]) => `${Z_BUILD}/${x}/${y}`) },
        dataTime: Number.isFinite(oldest) ? oldest : null, count: features.length, note: notes.join('; '),
      };
    },
  },
  {
    id: 'osm.building',
    title: 'OSM-Gebäude (Einzelobjekt mit Sachangaben und Umriss)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY,
    staleOkMs: 180 * DAY,
    unit: 'm (Gebäudehöhe)',
    sourceUrl: 'https://www.openstreetmap.org/',
    params: {
      type: { enum: ['way', 'relation'] },
      id: { pattern: /^\d{1,12}$/ },
    },
    async load(ctx, p) {
      const r = await overpass(ctx, `[out:json][timeout:25];${p.type}(${p.id});out ${p.type === 'relation' ? 'body' : 'tags'} geom;`,
        { accept: (els) => els.some((x) => x.type === p.type && String(x.id) === p.id) });
      const el = r.elements.find((x) => x.type === p.type && String(x.id) === p.id);
      if (!el) throw new Error(`OSM-Objekt ${p.type}/${p.id} nicht gefunden`);
      const f = buildingFeature(el, true);
      if (!f) throw new Error(`OSM-Objekt ${p.type}/${p.id} ist kein Gebäude mit geschlossenem Umriss`);
      const notes = [];
      if (f.restricted) notes.push('Wohn-/Nebengebäude oder Gebäude ohne ausgewiesene Nutzung: nur Geometrie, Höhe, Geschosse, Typ, Baujahr');
      if (f.hSource === 'default') notes.push('Höhe nicht in OSM erfasst – Darstellungshöhe ist eine Annahme');
      const inst = instanceNote(r); if (inst) notes.push(inst);
      return { data: { features: [f], osmBase: r.base, instance: r.host }, dataTime: r.base, count: 1, note: notes.join('; ') || null };
    },
  },
  {
    id: 'osm.pois',
    title: 'OSM: ausgewählte öffentliche Einrichtungen je Kachel (z = 14)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY,
    staleOkMs: 180 * DAY,
    sourceUrl: 'https://wiki.openstreetmap.org/wiki/Overpass_API',
    params: {
      z: { default: String(Z_POI), enum: [String(Z_POI)] },
      x: { type: 'number', min: 0, max: POI_TILE_MAX },
      y: { type: 'number', min: 0, max: POI_TILE_MAX },
      class: { default: 'public', enum: POI_CLASSES },
    },
    async load(ctx, p) {
      const x = Math.floor(+p.x), y = Math.floor(+p.y), box = tileBBox(Z_POI, x, y);
      const { r, features } = await loadPois(ctx, box, p.class);
      return {
        data: { features, tile: { z: Z_POI, x, y }, bbox: box.map(r6), class: p.class, osmBase: r.base, instance: r.host },
        dataTime: r.base, count: features.length, note: instanceNote(r),
      };
    },
  },
  {
    id: 'osm.pois.near',
    title: 'OSM: ausgewählte öffentliche Einrichtungen im Umkreis von 3 km',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY,
    staleOkMs: 180 * DAY,
    sourceUrl: 'https://wiki.openstreetmap.org/wiki/Overpass_API',
    params: {
      lat: { type: 'number', min: -85, max: 85, round: 0.02 },
      lon: { type: 'number', min: -180, max: 180, round: 0.02 },
      class: { default: 'public', enum: POI_CLASSES },
    },
    async load(ctx, p) {
      const lat = +(+p.lat).toFixed(4), lon = +(+p.lon).toFixed(4), box = bboxAround(lon, lat, 3000);
      const { r, features } = await loadPois(ctx, box, p.class);
      return {
        data: { features, center: [lon, lat], radiusM: 3000, bbox: box.map(r6), class: p.class, osmBase: r.base, instance: r.host },
        dataTime: r.base, count: features.length, note: instanceNote(r),
      };
    },
  },
]);

// ---------------------------------------------------------------- layers
const POI_COLORS = { public: '#ffb020', transport: '#4c8dff', energy: '#b08968', culture: '#bc8cff' };
const OSM_NOTE_DE = ' Quelle: © OpenStreetMap-Mitwirkende (ODbL), Abruf über eine öffentliche Overpass-Instanz; Datenstand laut antwortender Instanz. Fehler in den Daten melden oder beheben: https://www.openstreetmap.org/fixthemap';
const OSM_NOTE_EN = ' Source: © OpenStreetMap contributors (ODbL), queried through a public Overpass instance; data time as reported by the answering instance. Report or fix errors in the data: https://www.openstreetmap.org/fixthemap';

export const layers = [
  {
    id: 'osm-buildings-3d', cat: 'realestate',
    title: { de: 'Gebäude 3D (OpenStreetMap)', en: 'Buildings 3D (OpenStreetMap)' },
    desc: {
      de: 'Gebäudeumrisse aus OpenStreetMap rund um die Bildmitte (alle Kacheln der Zoomstufe 15, die den gewählten Umkreis von 250–500 m berühren), als Blöcke extrudiert und nach Nutzung eingefärbt. Höhe: OSM-Tag height; fehlt er, Geschosszahl × 3,2 m zuzüglich Dach; fehlt beides, eine Annahme nach Gebäudetyp (1–3 Geschosse, im Inspektor als „Annahme“ gekennzeichnet – kein Messwert). Wohn- und Nebengebäude sowie Gebäude ohne ausgewiesene Nutzung werden nur mit Geometrie, Höhe, Typ und Baujahr gezeigt; Name, Adresse, Betreiber und Website erscheinen nur bei gewerblich oder öffentlich genutzten Gebäuden. Keine Eigentümer- oder Bewohnerdaten. Einschränkungen: Community-Daten unterschiedlicher Vollständigkeit; Gebäudeteile (building:part) und Dachformen werden nicht modelliert.' + OSM_NOTE_DE,
      en: 'Building footprints from OpenStreetMap around the view centre (all zoom-15 tiles touching the chosen radius of 250–500 m), extruded as blocks and coloured by use. Height: OSM tag height; if missing, storeys × 3.2 m plus roof; if both are missing, an assumption by building type (1–3 storeys, marked as "assumption" in the inspector – not a measurement). Residential and ancillary buildings and buildings without a stated use are shown with geometry, height, type and year of construction only; name, address, operator and website appear only for commercially or publicly used buildings. No owner or resident data. Limitations: community data of varying completeness; building parts and roof shapes are not modelled.' + OSM_NOTE_EN,
    },
    kind: 'custom', custom: 'buildings',
    dataset: 'osm.buildings.near', follow: 'camera', maxZoomKm: 6, followStep: 200,
    params: { lat: 53.55, lon: 9.99, radius: '350' },      // lat/lon are placeholders: the client inserts the camera centre
    options: [
      { key: 'radius', de: 'Umkreis', en: 'Radius', type: 'select', param: true, default: '350',
        choices: [{ v: '250', de: '250 m', en: '250 m' }, { v: '350', de: '350 m', en: '350 m' }, { v: '500', de: '500 m', en: '500 m' }] },
      { key: 'minHeight', de: 'Mindesthöhe (m)', en: 'Min. height (m)', type: 'range', min: 0, max: 150, step: 5, default: 0, filter: { field: 'height', op: '>=' } },
    ],
    style: buildingStyle(),
    legend: buildingLegend(),
    fields: [
      { key: 'name', de: 'Name', en: 'Name', fmt: 'text' },
      { key: 'kindDe', de: 'Gebäudetyp', en: 'Building type (German)', fmt: 'text' },
      { key: 'kindEn', de: 'Gebäudetyp (englisch)', en: 'Building type', fmt: 'text' },
      { key: 'kind', de: 'OSM-Wert building', en: 'OSM value building', fmt: 'text' },
      { key: 'useDe', de: 'Nutzung', en: 'Use (German)', fmt: 'text' },
      { key: 'useEn', de: 'Nutzung (englisch)', en: 'Use', fmt: 'text' },
      { key: 'use', de: 'Nutzung (OSM-Tag)', en: 'Use (OSM tag)', fmt: 'text' },
      { key: 'h', de: 'Höhe laut OSM (Tag oder Geschosse × 3,2 m)', en: 'Height from OSM (tag or storeys × 3.2 m)', unit: 'm', fmt: '0.0' },
      { key: 'height', de: 'Darstellungshöhe', en: 'Rendered height', unit: 'm', fmt: '0.0' },
      { key: 'hSource', de: 'Herkunft der Höhe (tag = erfasst, levels = aus Geschossen, default = Annahme)', en: 'Height source (tag = mapped, levels = from storeys, default = assumption)', fmt: 'text' },
      { key: 'levels', de: 'Geschosse (ohne Dach)', en: 'Storeys (without roof)', fmt: '0.0' },
      { key: 'roofShape', de: 'Dachform', en: 'Roof shape', fmt: 'text' },
      { key: 'start', de: 'Baujahr / Baubeginn laut OSM', en: 'Year built as tagged', fmt: 'text' },
      { key: 'architect', de: 'Architekt / Architekturbüro', en: 'Architect', fmt: 'text' },
      { key: 'operator', de: 'Betreiber (Organisation)', en: 'Operator (organisation)', fmt: 'text' },
      { key: 'brand', de: 'Marke', en: 'Brand', fmt: 'text' },
      { key: 'addr', de: 'Gebäudeadresse', en: 'Building address', fmt: 'text' },
      { key: 'heritage', de: 'Denkmalschutz (OSM heritage, Verwaltungsebene)', en: 'Heritage protection (OSM heritage, admin level)', fmt: 'text' },
      { key: 'heritageBy', de: 'Denkmalliste (Stelle laut OSM)', en: 'Heritage register (operator as tagged)', fmt: 'text' },
      { key: 'wikidata', de: 'Wikidata', en: 'Wikidata', fmt: 'text' },
      { key: 'wikipedia', de: 'Wikipedia', en: 'Wikipedia', fmt: 'url' },
      { key: 'website', de: 'Website', en: 'Website', fmt: 'url' },
      { key: 'id', de: 'OSM-Objekt', en: 'OSM object', fmt: 'text' },
    ],
    titleField: 'title', linkField: 'url',
    defaultOn: false,
  },
  {
    id: 'osm-einrichtungen', cat: 'realestate',
    title: { de: 'Öffentliche Einrichtungen (OpenStreetMap)', en: 'Public facilities (OpenStreetMap)' },
    desc: {
      de: 'Ausgewählte Einrichtungen aus OpenStreetMap im Umkreis von 3 km um die Bildmitte, wählbar nach Klasse: Verwaltung und öffentliche Dienste (Rathaus, Behörde, Gericht, Polizei, Feuerwehr, Hochschule, Krankenhaus, Bibliothek), Verkehr (Bahnhof, Flughafen, Busbahnhof, Fähranleger), Energie (Kraftwerk, Umspannwerk, Windkraftanlage) und Kultur (Museum, Theater, Kino, Gotteshaus, Schloss). Punkte; bei flächigen Objekten der Mittelpunkt. Einschränkungen: Community-Daten, nicht vollständig; mehrfach erfasste Objekte gleichen Namens werden zusammengefasst.' + OSM_NOTE_DE,
      en: 'Selected facilities from OpenStreetMap within 3 km of the view centre, selectable by class: administration and public services (town hall, government office, court, police, fire station, university, hospital, library), transport (railway station, airport, bus station, ferry terminal), energy (power plant, substation, wind turbine) and culture (museum, theatre, cinema, place of worship, castle). Points; for areas the centre. Limitations: community data, not complete; objects of the same name mapped several times are merged.' + OSM_NOTE_EN,
    },
    kind: 'points', dataset: 'osm.pois.near', follow: 'camera', maxZoomKm: 40,
    params: { lat: 53.55, lon: 9.99, class: 'public' },
    options: [
      { key: 'class', de: 'Klasse', en: 'Class', type: 'select', param: true, default: 'public',
        choices: [
          { v: 'public', de: 'Verwaltung & öffentliche Dienste', en: 'Administration & public services' },
          { v: 'transport', de: 'Verkehr', en: 'Transport' },
          { v: 'energy', de: 'Energie', en: 'Energy' },
          { v: 'culture', de: 'Kultur', en: 'Culture' },
        ] },
    ],
    style: { shape: 'diamond', size: 7, color: { field: 'cls', map: POI_COLORS, default: '#c9d1d9' }, label: { field: 'title' } },
    legend: { type: 'classes', title: { de: 'Klasse', en: 'Class' }, items: [
      { color: POI_COLORS.public, de: 'Verwaltung & öffentliche Dienste', en: 'Administration & public services' },
      { color: POI_COLORS.transport, de: 'Verkehr', en: 'Transport' },
      { color: POI_COLORS.energy, de: 'Energie', en: 'Energy' },
      { color: POI_COLORS.culture, de: 'Kultur', en: 'Culture' },
    ] },
    fields: [
      { key: 'kindDe', de: 'Art', en: 'Type (German)', fmt: 'text' },
      { key: 'kindEn', de: 'Art (englisch)', en: 'Type', fmt: 'text' },
      { key: 'kind', de: 'OSM-Tag', en: 'OSM tag', fmt: 'text' },
      { key: 'operator', de: 'Betreiber (Organisation)', en: 'Operator (organisation)', fmt: 'text' },
      { key: 'addr', de: 'Adresse', en: 'Address', fmt: 'text' },
      { key: 'source', de: 'Energieträger', en: 'Energy source', fmt: 'text' },
      { key: 'output', de: 'Elektrische Leistung laut OSM', en: 'Electrical output as tagged', fmt: 'text' },
      { key: 'voltage', de: 'Spannung laut OSM', en: 'Voltage as tagged', unit: 'V', fmt: 'text' },
      { key: 'wikidata', de: 'Wikidata', en: 'Wikidata', fmt: 'text' },
      { key: 'wikipedia', de: 'Wikipedia', en: 'Wikipedia', fmt: 'url' },
      { key: 'website', de: 'Website', en: 'Website', fmt: 'url' },
      { key: 'id', de: 'OSM-Objekt', en: 'OSM object', fmt: 'text' },
    ],
    titleField: 'title', linkField: 'url',
    defaultOn: false,
  },
];
