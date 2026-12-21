// Ortssuche / geocoding on OpenStreetMap data. Licence of all results: ODbL 1.0, "© OpenStreetMap-Mitwirkende".
//
// geo.search — Photon (photon.komoot.io), the only service that is asked while the user types.
//   README of the Photon project (github.com/komoot/photon, read 2026-12-20): "It is okay to also use this server in projects
//   where you have very occasional searches to make. For anything else, please set up your own instance of photon. ...
//   There are no guarantees for availability of the demo server". ATLAS therefore sends one request at a time, at least 0.5 s
//   apart, only for queries of 3 or more characters, keeps answers for 7 days and offers the config key geocode.photonUrl for an
//   own instance. The client is expected to wait for a typing pause (>= 300 ms) before it asks.
//   API as documented in docs/api-v1.md of the project: q, limit, lang, lat/lon (+ zoom) as location bias, countrycode;
//   answer = GeoJSON, properties in GeocodeJSON form; /status reports the date the index data is from.
//
// geo.reverse / geo.lookup — Nominatim (nominatim.openstreetmap.org). Usage policy
//   (operations.osmfoundation.org/policies/nominatim, read 2026-12-20): "No heavy uses (an absolute maximum of 1 request per
//   second)", "Provide a valid HTTP Referer or User-Agent identifying the application", "Results must be cached on your side",
//   unacceptable: "Auto-complete search", "Systematic queries ... reverse queries in a grid", and "periodic requests from apps
//   are considered bulk geocoding". ATLAS therefore never uses Nominatim for typing, sends one request at a time at least
//   1.1 s apart, keeps answers for 30 days, and both datasets are meant for explicit user actions only (a click on the globe,
//   opening an object) — never for camera movement or timers.
//
// Privacy: only place and address facts leave the adapter (name of the place or facility, kind, address parts, OSM reference,
// extent). The free tag collections of the services ("extra", "extratags", "namedetails") can hold phone numbers or e-mail
// addresses and are not passed on, except wikidata, wikipedia and population. Names attached to residential buildings and to
// plain address points are dropped; such results carry the address only.
import { compact, keepLoopAlive } from '../lib/geo-util.mjs';

export const source = {
  id: 'geocode',
  name: 'Ortssuche: Photon und Nominatim (OpenStreetMap)',
  homepage: 'https://www.openstreetmap.org/copyright',
  license: 'Open Data Commons Open Database License (ODbL) 1.0',
  attribution: '© OpenStreetMap-Mitwirkende',
  categories: ['base', 'realestate'],
  auth: 'none',
  spatial: 'weltweit; Adressen, Straßen, Orte und Einrichtungen als Punkt mit Ausdehnung',
  temporal: 'aktueller Stand der Suchindizes (Photon: Datenstand laut /status; Nominatim: laufend aus OpenStreetMap fortgeführt)',
  update: 'Nominatim laufend; Photon in Abständen, der Datenstand des Index wird abgefragt',
  history: 'keine',
  limits: 'Photon-Demoserver: nur gelegentliche Suchen (eine Anfrage zur Zeit, ≥ 0,5 s Abstand, ab 3 Zeichen, Ergebnis-Cache 7 Tage); Nominatim: höchstens 1 Anfrage je Sekunde, keine Suche während des Tippens, keine Reihen- oder Rasterabfragen, Ergebnis-Cache 30 Tage',
  reliability: 'hoch für Adressen und Orte in Europa; beide Dienste ohne Verfügbarkeitszusage',
  hosts: {
    'photon.komoot.io': { minIntervalMs: 500, concurrency: 1 },
    'nominatim.openstreetmap.org': { minIntervalMs: 1100, concurrency: 1 },
  },
  config: [{ key: 'geocode.photonUrl', secret: false, de: 'Eigene Photon-Instanz (optional; https-URL bis einschließlich /api, ohne Parameter)', en: 'Own Photon instance (optional; https URL up to and including /api, without parameters)', url: 'https://github.com/komoot/photon' }],
};

const PHOTON = 'https://photon.komoot.io/api';
const NOMINATIM = 'https://nominatim.openstreetmap.org';
const HOUR = 3600e3, DAY = 24 * HOUR;

// building=* values that mean a dwelling or a private outbuilding: a name on such an object is not passed on
const RESIDENTIAL = new Set(['house', 'residential', 'apartments', 'detached', 'semidetached_house', 'terrace', 'bungalow',
  'static_caravan', 'houseboat', 'cabin', 'allotment_house', 'farm', 'garage', 'garages', 'carport', 'shed', 'hut']);
const OSM_TYPES = { N: 'node', W: 'way', R: 'relation', node: 'node', way: 'way', relation: 'relation' };
const OSM_LETTER = { node: 'N', way: 'W', relation: 'R' };

const clean = (v, n = 160) => {
  if (v === null || v === undefined || typeof v === 'object') return null;
  const s = String(v).replace(/\s+/g, ' ').trim();
  return s ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : null;
};
const r6 = (v) => Math.round(Number(v) * 1e6) / 1e6;
const countryCode = (v) => (/^[A-Za-z]{2}$/.test(String(v ?? '')) ? String(v).toUpperCase() : null);
const osmRef = (type, id) => {
  const t = OSM_TYPES[type] ?? null, i = /^\d{1,19}$/.test(String(id ?? '')) ? String(id) : null;
  return t && i ? { osmType: t, osmId: i, id: `${OSM_LETTER[t]}${i}`, url: `https://www.openstreetmap.org/${t}/${i}` } : null;
};

/** one-line label: name, street + number, postcode + place, region, country (no part twice) */
function finish(o) {
  const line = [o.street, o.housenumber].filter(Boolean).join(' ');
  const place = [o.postcode, o.city].filter(Boolean).join(' ');
  const parts = [];
  const push = (s) => { if (s && !parts.includes(s)) parts.push(s); };
  push(o.name); push(line); push(place);
  if (!o.city) { push(o.district); push(o.county); }
  if (o.state !== o.city) push(o.state);
  push(o.country);
  o.title = o.name ?? (line || o.city || o.district || o.county || o.state || o.country || o.id);
  o.label = parts.join(', ') || o.title;
  return compact(o);
}

// ---------------------------------------------------------------- Photon
function photonBase(ctx) {
  const custom = String(ctx.config.get('geocode.photonUrl') || '').trim().replace(/\/+$/, '');
  return /^https:\/\/\S+$/.test(custom) ? custom : PHOTON;
}

/** GeocodeJSON feature of Photon -> ATLAS point */
function photonFeature(f) {
  const p = f?.properties ?? {}, c = f?.geometry?.coordinates;
  if (!Array.isArray(c) || !Number.isFinite(Number(c[0])) || !Number.isFinite(Number(c[1]))) return null;
  const ref = osmRef(p.osm_type, p.osm_id);
  const key = clean(p.osm_key, 40), value = clean(p.osm_value, 60);
  const dwelling = (key === 'building' && RESIDENTIAL.has(value)) || (key === 'place' && value === 'house');
  const ext = Array.isArray(p.extent) && p.extent.length === 4 && p.extent.every((v) => Number.isFinite(Number(v))) ? p.extent.map(Number) : null;
  return finish({
    id: ref?.id ?? `${r6(c[0])},${r6(c[1])}`,
    lon: r6(c[0]), lat: r6(c[1]),
    name: dwelling ? null : clean(p.name),
    type: clean(p.type, 20),                                    // house | street | locality | district | city | county | state | country | other
    kind: key && value ? `${key}=${value}` : null,
    street: clean(p.street), housenumber: clean(p.housenumber, 20), postcode: clean(p.postcode, 20),
    city: clean(p.city), district: clean(p.district), locality: clean(p.locality), county: clean(p.county), state: clean(p.state),
    country: clean(p.country), countrycode: countryCode(p.countrycode),
    osmType: ref?.osmType ?? null, osmId: ref?.osmId ?? null,
    bbox: ext ? [r6(Math.min(ext[0], ext[2])), r6(Math.min(ext[1], ext[3])), r6(Math.max(ext[0], ext[2])), r6(Math.max(ext[1], ext[3]))] : null,   // Photon: [west, north, east, south]
    url: ref?.url ?? null,
  });
}

let photonStatusFailedAt = 0;   // a failed /status request is not repeated for 6 hours (no second request per search)

// ---------------------------------------------------------------- Nominatim
/** Nominatim place (format=jsonv2, addressdetails=1) -> ATLAS point */
function nominatimFeature(r) {
  const lon = Number(r?.lon), lat = Number(r?.lat);
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  const a = r.address && typeof r.address === 'object' ? r.address : {};
  const x = r.extratags && typeof r.extratags === 'object' ? r.extratags : {};
  const ref = osmRef(r.osm_type, r.osm_id);
  const key = clean(r.category ?? r.class, 40), value = clean(r.type, 60);
  const dwelling = (key === 'building' && RESIDENTIAL.has(value)) || (key === 'place' && value === 'house');
  const bb = Array.isArray(r.boundingbox) && r.boundingbox.length === 4 ? r.boundingbox.map(Number) : null;   // [south, north, west, east]
  return finish({
    id: ref?.id ?? `${r6(lon)},${r6(lat)}`,
    lon: r6(lon), lat: r6(lat),
    name: dwelling ? null : clean(r.name),
    type: clean(r.addresstype, 30),
    kind: key && value ? `${key}=${value}` : null,
    street: clean(a.road ?? a.pedestrian ?? a.footway ?? a.cycleway ?? a.path ?? a.square),
    housenumber: clean(a.house_number, 20), postcode: clean(a.postcode, 20),
    city: clean(a.city ?? a.town ?? a.village ?? a.municipality ?? a.hamlet),
    district: clean(a.suburb ?? a.city_district ?? a.borough ?? a.quarter ?? a.neighbourhood),
    county: clean(a.county), state: clean(a.state), region: clean(a['ISO3166-2-lvl4'], 12),
    country: clean(a.country), countrycode: countryCode(a.country_code),
    osmType: ref?.osmType ?? null, osmId: ref?.osmId ?? null,
    bbox: bb && bb.every(Number.isFinite) ? [r6(bb[2]), r6(bb[0]), r6(bb[3]), r6(bb[1])] : null,
    rank: Number.isFinite(Number(r.place_rank)) ? Number(r.place_rank) : null,
    wikidata: /^Q\d+$/.test(String(x.wikidata ?? '')) ? x.wikidata : null,
    wikipedia: clean(x.wikipedia, 120),
    population: /^\d{1,10}$/.test(String(x.population ?? '')) ? Number(x.population) : null,
    url: ref?.url ?? null,
  });
}

const NOMINATIM_NOTE = 'Nominatim nennt in der Antwort keinen Datenstand (der Index wird laufend aus OpenStreetMap fortgeführt); Zeitangabe = Abrufzeit';
const LANG = { default: 'de', pattern: /^[a-z]{2}(-[A-Z]{2})?$/ };
// One repeat only, and the fetcher keeps the 1.1 s spacing: the CDN in front of the public server sometimes answers a single
// request with an edge error (seen 2026-12-20: HTTP 629 "Unknown Error" with Retry-After: 0, the next request was served).
const NOMINATIM_FETCH = { timeoutMs: 20_000, retries: 1 };

// ---------------------------------------------------------------- datasets
export const datasets = keepLoopAlive([
  {
    id: 'geo.photon.status',
    title: 'Ortssuche: Datenstand des Photon-Suchindex',
    nominal: 'PERIODIC',
    ttlMs: DAY, staleOkMs: 90 * DAY,
    sourceUrl: 'https://photon.komoot.io/',
    params: {},
    async load(ctx) {
      const j = await ctx.fetchJson(`${photonBase(ctx).replace(/\/api$/, '')}/status`, { timeoutMs: 15_000, retries: 0 });
      // documented: "a JSON document containing the status and the last update date of the data"
      const dates = [j?.import_date, ...Object.values(j && typeof j === 'object' ? j : {})]
        .filter((v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)).map((v) => Date.parse(v)).filter(Number.isFinite);
      if (!dates.length) throw new Error('Photon /status: kein Datum in der Antwort gefunden');
      return { data: { indexDate: new Date(dates[0]).toISOString(), status: clean(j.status, 40) }, dataTime: dates[0], count: 1 };
    },
  },
  {
    id: 'geo.search',
    title: 'Ortssuche (Suchvorschläge während der Eingabe, Photon)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY, staleOkMs: 90 * DAY, persist: false,
    sourceUrl: 'https://photon.komoot.io/',
    params: {
      q: { pattern: /^[^\u0000-\u001f]{3,200}$/ },
      lang: { default: 'de', enum: ['de', 'en', 'fr', 'default'] },   // 'default' = local names
      limit: { default: '8', pattern: /^\d{1,2}$/, type: 'number', min: 1, max: 10 },
      lat: { default: '', pattern: /^$|^-?\d{1,2}(\.\d+)?$/ },         // optional: prefer results near this point
      lon: { default: '', pattern: /^$|^-?\d{1,3}(\.\d+)?$/ },
      zoom: { default: '', pattern: /^$|^(?:[1-9]|1[0-8])$/ },         // optional: map zoom of the view (size of the preferred area)
      country: { default: '', pattern: /^$|^[A-Za-z]{2}$/ },           // optional: restrict to one country (ISO code)
    },
    async load(ctx, p) {
      const q = p.q.trim();
      if (q.length < 3) throw new Error('Suchtext zu kurz (mindestens 3 Zeichen)');
      const qs = [`q=${encodeURIComponent(q)}`, `limit=${Math.round(Number(p.limit))}`];
      if (p.lang !== 'default') qs.push(`lang=${p.lang}`);
      let bias = null;
      if (p.lat !== '' && p.lon !== '' && Math.abs(Number(p.lat)) <= 90 && Math.abs(Number(p.lon)) <= 180) {
        bias = [Number(Number(p.lon).toFixed(2)), Number(Number(p.lat).toFixed(2))];   // coarse on purpose (~1 km): enough for ranking
        qs.push(`lat=${bias[1]}`, `lon=${bias[0]}`);
        if (p.zoom !== '') qs.push(`zoom=${p.zoom}`);
      }
      if (p.country) qs.push(`countrycode=${p.country.toUpperCase()}`);
      const j = await ctx.fetchJson(`${photonBase(ctx)}?${qs.join('&')}`, { timeoutMs: 15_000, retries: 0 });
      if (!j || !Array.isArray(j.features)) throw new Error('Photon: unerwartete Antwort (Feld "features" fehlt)');
      const features = j.features.map(photonFeature).filter(Boolean);
      let dataTime = Date.now(), note = 'Datenstand des Photon-Index nicht abrufbar; Zeitangabe = Abrufzeit';
      if (Date.now() - photonStatusFailedAt > 6 * HOUR) {
        try {
          const st = await ctx.dataset('geo.photon.status', {});
          const t = Date.parse(st?.value?.indexDate ?? '');
          if (Number.isFinite(t)) { dataTime = t; note = `Datenstand des Photon-Index laut /status: ${new Date(t).toISOString().slice(0, 10)}`; }
        } catch { photonStatusFailedAt = Date.now(); }
      }
      return { data: { features, q, bias }, dataTime, count: features.length, note };
    },
  },
  {
    id: 'geo.reverse',
    title: 'Adresse zu einem Punkt (Nominatim; nur auf ausdrückliche Nutzeraktion)',
    nominal: 'PERIODIC',
    ttlMs: 30 * DAY, staleOkMs: 365 * DAY,
    sourceUrl: 'https://nominatim.openstreetmap.org/',
    params: {
      lat: { type: 'number', min: -90, max: 90, round: 0.00001 },
      lon: { type: 'number', min: -180, max: 180, round: 0.00001 },
      zoom: { default: '18', pattern: /^(?:[0-9]|1[0-8])$/ },          // 18 building, 16 street, 14 neighbourhood, 10 city, 5 state, 3 country
      layer: { default: 'address', enum: ['address', 'all'] },         // address: address points, streets, places; all: also facilities (POI) and natural features
      lang: LANG,
    },
    async load(ctx, p) {
      const lat = Number(p.lat).toFixed(5), lon = Number(p.lon).toFixed(5);
      const url = `${NOMINATIM}/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=${p.zoom}${p.layer === 'address' ? '&layer=address' : ''}&addressdetails=1&extratags=1&accept-language=${p.lang}`;
      const j = await ctx.fetchJson(url, NOMINATIM_FETCH);
      if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Nominatim: unerwartete Antwort');
      const point = [Number(lon), Number(lat)];
      if (j.error) {
        const msg = clean(typeof j.error === 'string' ? j.error : j.error?.message, 120) ?? 'kein Ergebnis';
        return { data: { features: [], point }, dataTime: Date.now(), count: 0, note: `Nominatim: ${msg} (an diesem Punkt ist kein Objekt erfasst). ${NOMINATIM_NOTE}` };
      }
      const f = nominatimFeature(j);
      if (!f) throw new Error('Nominatim: Antwort ohne Koordinaten');
      return { data: { features: [f], point }, dataTime: Date.now(), count: 1, note: NOMINATIM_NOTE };
    },
  },
  {
    id: 'geo.lookup',
    title: 'Adresse und Einordnung eines OpenStreetMap-Objekts (Nominatim; nur auf ausdrückliche Nutzeraktion)',
    nominal: 'PERIODIC',
    ttlMs: 30 * DAY, staleOkMs: 365 * DAY,
    sourceUrl: 'https://nominatim.openstreetmap.org/',
    params: {
      osm_type: { enum: ['node', 'way', 'relation'] },
      osm_id: { pattern: /^[1-9]\d{0,18}$/ },
      lang: LANG,
    },
    async load(ctx, p) {
      const url = `${NOMINATIM}/lookup?format=jsonv2&osm_ids=${OSM_LETTER[p.osm_type]}${p.osm_id}&addressdetails=1&extratags=1&accept-language=${p.lang}`;
      const j = await ctx.fetchJson(url, NOMINATIM_FETCH);
      if (!Array.isArray(j)) throw new Error('Nominatim: unerwartete Antwort (Liste erwartet)');
      const features = j.map(nominatimFeature).filter(Boolean);
      const note = features.length ? NOMINATIM_NOTE
        : `Das Objekt ist im Nominatim-Index nicht enthalten (nicht jedes OpenStreetMap-Objekt ist ein Suchobjekt). ${NOMINATIM_NOTE}`;
      return { data: { features }, dataTime: Date.now(), count: features.length, note };
    },
  },
]);

// No layers: the datasets feed the search box and the inspector (fly-to and address lookup), not a map layer of their own.
export const layers = [];
