// Base maps and thematic overlay tiles from freely usable services (no key, no registration). The browser loads
// the tiles directly; every service was checked live on 2026-12-20 (HTTP 200, image content, CORS header, terms).
//
// Conventions used here:
// - scheme 'xyz': `url` is a tile template; some providers use the order {z}/{y}/{x} (EOX, BKG) – as written.
// - scheme 'wms': `url` is the WMS base URL, `wmsLayers` the layer list, `wmsParams` the fixed parameters
//   (all services verified with VERSION=1.1.1, SRS=EPSG:3857 and 256-px tiles). A time-dependent WMS carries the
//   placeholder in the base URL (`…?TIME={time}`); Hamburg accepts YYYY, YYYY-MM-DD and full ISO timestamps.
// - Sub-hourly WMS imagery (EUMETSAT, nowCOAST): `url` without TIME always shows the latest image; `frames`
//   names the dataset that lists the last timestamps, each frame url being the WMS base URL with ?TIME=….
// - Aerial photo WMS: Hamburg is requested as 'image/vnd.jpeg-png' (JPEG inside, transparent PNG at the edge of the
//   coverage), Schleswig-Holstein as transparent PNG – so that no white frame hides the map around the coverage.
// - `proxy: true` where the server sends no Access-Control-Allow-Origin header.
// This file bundles two sources: 'basemaps' (layers) and 'terrain' (documentation of elevation tiles only).
const YEAR = new Date().getUTCFullYear(); // credits that require "year of retrieval" (BKG) or "©EUMETSAT [year]"

const BASEMAPS = {
  id: 'basemaps',
  name: 'Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel)',
  homepage: 'https://wiki.openstreetmap.org/wiki/Raster_tile_providers',
  license: 'je Dienst verschieden – siehe Ebenenbeschreibung und Quellenvermerk (u. a. ODbL, CC BY 4.0, CC BY-SA, CC BY-NC-SA 4.0, dl-de/by-2-0, EUMETSAT-Nutzungsbedingungen, US-Gemeinfreiheit)',
  attribution: 'Quellenvermerk je Ebene (Feld credit): OpenStreetMap, EOX/Copernicus, BKG, Freie und Hansestadt Hamburg (LGV), LVermGeo SH, EUMETSAT, NOAA, GEBCO, EMODnet, EC JRC',
  categories: ['base', 'maritime', 'weather', 'realestate', 'environment', 'population'],
  auth: 'none',
  spatial: 'global (OSM, EOX, TopPlusOpen, GEBCO, EUMETSAT/NOAA-Satellitenbilder) bzw. regional: Deutschland, Hamburg, Schleswig-Holstein, europäische Meere, USA (Radar)',
  temporal: 'Karten laufend bis jährlich aktualisiert; Satellitenbilder 5 Minuten bis 3 Stunden; Luftbilder jahrgangsweise',
  update: 'je Dienst (siehe Ebenen)',
  history: 'Hamburg-Luftbilder ab 2001 (lückenhaft), EOX-Mosaike 2016–2025, EUMETSAT-Bilder ab 2020/2024',
  limits: 'freiwillige Community-Dienste (OpenStreetMap, OpenTopoMap, OpenSeaMap): kein Massenabruf, kein Vorausladen, Zwischenspeichern laut HTTP-Headern; Behördendienste ohne veröffentlichte Limits',
  reliability: 'gemischt: Behördendienste hoch; Community-Kachelserver ohne Verfügbarkeitszusage (Zugang kann jederzeit eingeschränkt werden)',
  hosts: {
    'view.eumetsat.int': { minIntervalMs: 1000, concurrency: 1 },
    'nowcoast.noaa.gov': { minIntervalMs: 1000, concurrency: 1 },
    'geodienste.hamburg.de': { minIntervalMs: 500, concurrency: 1 },
  },
};

const TERRAIN = {
  id: 'terrain',
  name: 'Geländehöhen-Kacheln (Terrarium, Mapterhorn) – nur dokumentiert, keine Ebene',
  homepage: 'https://registry.opendata.aws/terrain-tiles/',
  license: 'Terrarium (Mapzen/Tilezen „Terrain Tiles" im AWS Open Data Registry): offene Daten verschiedener Urheber, Namensnennung laut Liste erforderlich. Mapterhorn: offene Höhendaten verschiedener Urheber laut Attributionsliste',
  attribution: 'Terrarium: Quellenliste https://github.com/tilezen/joerd/blob/master/docs/attribution.md · Mapterhorn: https://mapterhorn.com/attribution',
  categories: ['base'],
  auth: 'none',
  spatial: 'global; Terrarium https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png (Web Mercator, Zoom 0–15, PNG 256 px); Mapterhorn https://tiles.mapterhorn.com/{z}/{x}/{y}.webp (Web Mercator, WebP 512 px)',
  temporal: 'statisch (Höhenmodell)',
  update: 'unregelmäßig',
  history: 'keine',
  limits: 'keine veröffentlichten Limits; beide Dienste antworten mit Access-Control-Allow-Origin: * (geprüft 2026-12-20, je eine Kachel Zoom 12 über Hamburg: HTTP 200)',
  reliability: 'Terrarium: hoch (AWS Open Data); Mapterhorn: junges Community-Projekt ohne Verfügbarkeitszusage',
  encoding: 'Terrarium-Kodierung (beide Dienste): Höhe in Metern = R·256 + G + B/256 − 32768',
};

// ---- WMS time dimensions ----------------------------------------------------------------------------------------
const EUM = 'https://view.eumetsat.int/geoserver';
const NOW = 'https://nowcoast.noaa.gov/geoserver';
const HH = 'https://geodienste.hamburg.de';
const caps = (base) => `${base}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities`;

const fullIso = (s) => (/^\d{4}$/.test(s) ? `${s}-01-01T00:00:00Z` : /^\d{4}-\d{2}$/.test(s) ? `${s}-01T00:00:00Z` : /T/.test(s) ? s.replace(/\.\d+Z$/, 'Z') : `${s}T00:00:00Z`);
const isoZ = (t) => new Date(t).toISOString().slice(0, 19) + 'Z';
const stepMs = (p) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(p ?? ''); return m ? ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1000 : 0; };
const isoDuration = (ms) => { const min = Math.round(ms / 60000); return min <= 0 ? null : min % 60 === 0 ? `PT${min / 60}H` : min > 60 ? `PT${Math.floor(min / 60)}H${min % 60}M` : `PT${min}M`; };

/** The per-host rate limiter waits on an unref'ed timer; a one-shot run (scripts/try.mjs) would exit while a loader waits for its
 *  second request to the same host. This keeps the event loop alive for the duration of a loader. No effect inside the server. */
const keepAlive = async (fn) => { const k = setInterval(() => {}, 250); try { return await fn(); } finally { clearInterval(k); } };

/** time dimension of a WMS 1.3.0 capabilities document; `name` = layer name, or null for the first one found */
function wmsTime(xml, name) {
  let scope = xml;
  if (name) {
    const at = xml.indexOf(`<Name>${name}</Name>`);
    if (at < 0) return null;
    const end = xml.indexOf('</Layer>', at);
    scope = xml.slice(at, end < 0 ? undefined : end);
  }
  const m = /<Dimension\b([^>]*\bname="time"[^>]*)>([^<]*)<\/Dimension>/i.exec(scope);
  if (!m) return null;
  const parts = m[2].split(',').map((s) => s.trim()).filter(Boolean);
  return {
    def: /\bdefault="([^"]*)"/.exec(m[1])?.[1] ?? null,
    intervals: parts.filter((p) => p.includes('/')).map((p) => p.split('/')).filter((a) => a.length === 3),
    instants: parts.filter((p) => !p.includes('/')),
  };
}

function describeTime(d) {
  let start, end, period = null, instants;
  if (d.intervals.length) { start = d.intervals[0][0]; end = d.intervals[d.intervals.length - 1][1]; period = d.intervals[d.intervals.length - 1][2]; }
  else if (d.instants.length) {
    start = d.instants[0]; end = d.instants[d.instants.length - 1]; instants = d.instants.length;
    if (instants > 1) period = isoDuration(Date.parse(end) - Date.parse(d.instants[instants - 2]));
  } else return null;
  const s = fullIso(start), e = fullIso(end);
  return { start: s.slice(0, 10), end: e.slice(0, 10), period, startTime: s, endTime: e, default: d.def, ...(instants ? { instants } : {}) };
}

/** last n timestamps (ms, ascending) of a time dimension */
function lastTimes(d, n) {
  if (d.instants.length) return d.instants.map((s) => Date.parse(s)).filter(Number.isFinite).sort((a, b) => a - b).slice(-n);
  const out = [];
  for (let i = d.intervals.length - 1; i >= 0 && out.length < n; i--) {
    const [a, b, per] = d.intervals[i], t0 = Date.parse(fullIso(a)), t1 = Date.parse(fullIso(b)), st = stepMs(per);
    if (!Number.isFinite(t0) || !Number.isFinite(t1) || !st) continue;
    for (let t = t1; t >= t0 && out.length < n; t -= st) out.push(t);
  }
  return out.reverse();
}

// time-enabled WMS layers: key = layer id → { base (WMS base URL), name (WMS layer), server ('eum'|'now'|'hh') }
const TIMED = {
  'eumetsat-geocolour': { server: 'eum', base: `${EUM}/wms`, name: 'mtg_fd:rgb_geocolour' },
  'eumetsat-infrarot': { server: 'eum', base: `${EUM}/wms`, name: 'mtg_fd:ir105_hrfi' },
  'eumetsat-infrarot-indik': { server: 'eum', base: `${EUM}/wms`, name: 'msg_iodc:ir108' },
  'eumetsat-staub': { server: 'eum', base: `${EUM}/wms`, name: 'mtg_fd:rgb_dust' },
  'eumetsat-blitze': { server: 'eum', base: `${EUM}/wms`, name: 'mtg_fd:li_afa' },
  'eumetsat-welt-infrarot': { server: 'eum', base: `${EUM}/wms`, name: 'mumi:worldcloudmap_ir108' },
  'eumetsat-welt-naturfarben': { server: 'eum', base: `${EUM}/wms`, name: 'mumi:wideareacoverage_rgb_natural' },
  'noaa-satellit-infrarot': { server: 'now', base: `${NOW}/ows`, name: 'satellite:global_longwave_imagery_mosaic' },
  'noaa-satellit-wasserdampf': { server: 'now', base: `${NOW}/ows`, name: 'satellite:global_water_vapor_imagery_mosaic' },
  'noaa-blitzdichte': { server: 'now', base: `${NOW}/ows`, name: 'lightning_detection:ldn_lightning_strike_density' },
  'hamburg-luftbild': { server: 'hh', base: `${HH}/wms_dop_zeitreihe_unbelaubt`, name: 'dop_zeitreihe_unbelaubt' },
  'hamburg-luftbild-sommer': { server: 'hh', base: `${HH}/wms_dop_zeitreihe_belaubt`, name: 'dop_zeitreihe_belaubt' },
};
const FRAME_KEYS = Object.keys(TIMED).filter((k) => TIMED[k].server !== 'hh');

const datasets = [
  {
    id: 'basemaps.times',
    title: 'Verfügbare Zeiträume der zeitabhängigen WMS-Ebenen (Hamburg-Luftbilder, EUMETSAT, NOAA nowCOAST)',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    staleOkMs: 7 * 24 * 3600e3,
    unit: null,
    sourceUrl: caps(`${EUM}/ows`),
    load: (ctx) => keepAlive(async () => {
      const layers = {}, errors = [];
      const docs = [
        ['eum', caps(`${EUM}/ows`)], ['now', caps(`${NOW}/ows`)],
        ['hamburg-luftbild', caps(TIMED['hamburg-luftbild'].base)], ['hamburg-luftbild-sommer', caps(TIMED['hamburg-luftbild-sommer'].base)],
      ];
      for (const [which, url] of docs) {
        try {
          const xml = await ctx.fetchText(url, { timeoutMs: 60_000, maxBytes: 8 * 1024 * 1024 });
          for (const [key, t] of Object.entries(TIMED)) {
            if (t.server !== which && key !== which) continue;
            const d = wmsTime(xml, t.name), info = d && describeTime(d);
            if (info) layers[key] = { ...info, wmsLayer: t.name }; else errors.push(`${key}: keine Zeitdimension gefunden`);
          }
        } catch (e) { errors.push(`${which}: ${e.message}`); }
      }
      const n = Object.keys(layers).length;
      if (!n) throw new Error(`keine Zeitangaben abrufbar (${errors.join('; ')})`);
      const ends = Object.values(layers).map((l) => Date.parse(l.endTime)).filter(Number.isFinite);
      return { data: { layers }, dataTime: ends.length ? Math.max(...ends) : null, count: n, note: errors.length ? `Teilweise nicht verfügbar: ${errors.join('; ')}` : null };
    }),
  },
  {
    id: 'basemaps.frames',
    title: 'Bildfolge der letzten Zeitpunkte einer WMS-Satellitenebene (EUMETSAT, NOAA nowCOAST)',
    nominal: 'DELAYED',
    ttlMs: 5 * 60e3,
    refreshMs: 5 * 60e3,
    staleOkMs: 3 * 3600e3,
    unit: null,
    sourceUrl: 'https://view.eumetsat.int/',
    params: { layer: { default: 'eumetsat-geocolour', enum: FRAME_KEYS }, n: { default: '12', type: 'number', min: 2, max: 36 } },
    async load(ctx, p) {
      const t = TIMED[p.layer];
      if (!t || t.server === 'hh') throw new Error(`unbekannte Ebene ${p.layer}`);
      const n = Math.min(36, Math.max(2, Math.round(Number(p.n) || 12)));
      const [ws, name] = t.name.split(':');
      // GeoServer "virtual service" = capabilities of this single layer (a few kB instead of the full document)
      const xml = await ctx.fetchText(caps(`${t.server === 'eum' ? EUM : NOW}/${ws}/${name}/ows`), { timeoutMs: 40_000, maxBytes: 4 * 1024 * 1024 });
      const d = wmsTime(xml, null);
      if (!d) throw new Error(`keine Zeitdimension für ${t.name}`);
      const frames = lastTimes(d, n).map((ms) => ({ t: ms, time: isoZ(ms), url: `${t.base}?TIME=${isoZ(ms)}` }));
      if (!frames.length) throw new Error(`keine Zeitpunkte für ${t.name}`);
      return {
        data: { layer: p.layer, wmsLayer: t.name, scheme: 'wms', frames, period: describeTime(d)?.period ?? null },
        dataTime: frames[frames.length - 1].t,
        count: frames.length,
      };
    },
  },
];

// ---- layer specs ----------------------------------------------------------------------------------------------------
const bi = (a) => ({ de: a[0], en: a[1] });
const R = (id, cat, nominal, title, desc, style, extra = {}) => ({ id, cat, title: bi(title), desc: bi(desc), kind: 'raster', source: 'basemaps', nominal, style, defaultOn: false, ...extra });
const wms = (url, wmsLayers, o) => ({ scheme: 'wms', url, wmsLayers, wmsParams: { format: o.format ?? 'image/png', transparent: o.format === 'image/jpeg' ? 'false' : 'true', version: '1.1.1' }, tiling: 'webmercator', minLevel: o.minLevel ?? 0, maxLevel: o.maxLevel, format: o.format === 'image/jpeg' ? 'jpg' : 'png', opacity: o.opacity ?? 1, credit: o.credit, ...(o.bounds ? { bounds: o.bounds } : {}), ...(o.more ?? {}) });
const timed = (id) => ({ frames: 'basemaps.frames', timeMode: 'none', timeInfo: { dataset: 'basemaps.times', key: id } });

const EOX = (year) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless${year === 2016 ? '' : `-${year}`}_3857/default/g/{z}/{y}/{x}.jpg`;
const eoxLayer = (year, nominal) => R(`eox-sentinel2-${year}`, 'base', nominal,
  [`Sentinel-2 wolkenfrei ${year} (EOX)`, `Sentinel-2 cloudless ${year} (EOX)`],
  [`Wolkenfreies Weltmosaik aus Sentinel-2-Aufnahmen des Jahres ${year} von EOX, etwa 10 m Auflösung (Detail bis Zoom 14). Feststehender Jahrgang, keine Aktualisierung. Lizenz: ${year === 2016 ? 'CC BY 4.0' : 'CC BY-NC-SA 4.0 – nur nicht-kommerzielle Nutzung, kommerziell nur nach Vereinbarung mit EOX'}; Quellenangabe Pflicht.`,
    `Cloud-free global mosaic of Sentinel-2 imagery of the year ${year} by EOX, about 10 m resolution (detail up to zoom 14). Fixed vintage, never updated. Licence: ${year === 2016 ? 'CC BY 4.0' : 'CC BY-NC-SA 4.0 – non-commercial use only, commercial use only by agreement with EOX'}; attribution required.`],
  { scheme: 'xyz', url: EOX(year), tiling: 'webmercator', minLevel: 0, maxLevel: 14, format: 'jpg', opacity: 1, credit: `EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data ${year}), ${year === 2016 ? 'CC BY 4.0' : 'CC BY-NC-SA 4.0'}` },
  { preview: { z: 10, x: 540, y: 330 } });

const C_BKG = `© GeoBasis-DE / BKG (${YEAR}) CC BY 4.0`;
const C_TOPPLUS = `Kartendarstellung: © BKG (${YEAR}) dl-de/by-2-0, Datenquellen: https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_topplusopen.html`;
const C_HH = 'Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV), dl-de/by-2-0';
const C_EUM = `© EUMETSAT ${YEAR}`;
const C_NOAA = 'NOAA nowCOAST (NOAA/NOS, NOAA/NWS) – public domain, no endorsement implied';
const C_GEBCO = 'Imagery reproduced from the GEBCO_2026 Grid, GEBCO Bathymetric Compilation Group 2026, doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa – not to be used for navigation';
const BKG = 'https://sgx.geodatenzentrum.de';
const DE = [5.5, 47.0, 15.6, 55.2], HH_BOX = [9.72, 53.38, 10.35, 53.76];
const EUM_NOTE = ['Nutzung laut EUMETSAT-Nutzungsbedingungen nur für persönliche, nicht-kommerzielle Zwecke; Quellenangabe „© EUMETSAT [Jahr]".', 'Use under the EUMETSAT terms of use for personal, non-commercial purposes only; credit "© EUMETSAT [year]".'];
const eum = (id, cat, wmsName, maxLevel, bounds, title, desc, opacity = 1) => R(id, cat, 'DELAYED', title, [`${desc[0]} ${EUM_NOTE[0]}`, `${desc[1]} ${EUM_NOTE[1]}`],
  wms(`${EUM}/wms`, wmsName, { maxLevel, bounds, opacity, credit: C_EUM, more: timed(id) }), { params: { layer: id }, refreshMs: 5 * 60e3, preview: { z: 2, x: 2, y: 1 } });
const noaa = (id, wmsName, maxLevel, bounds, title, desc, extra = {}) => R(id, 'weather', 'DELAYED', title, desc,
  wms(`${NOW}/ows`, wmsName, { maxLevel, bounds, opacity: extra.opacity ?? 1, credit: C_NOAA, more: timed(id) }), { params: { layer: id }, refreshMs: 10 * 60e3, preview: extra.preview ?? { z: 2, x: 0, y: 1 }, ...(extra.legend ? { legend: extra.legend } : {}) });

const layers = [
  // --- global base maps
  eoxLayer(2025, 'PERIODIC'), eoxLayer(2022, 'HISTORICAL'), eoxLayer(2019, 'HISTORICAL'), eoxLayer(2016, 'HISTORICAL'),
  R('osm-standard', 'base', 'PERIODIC', ['OpenStreetMap (Standardkarte)', 'OpenStreetMap (standard map)'],
    ['Standard-Kartenstil von OpenStreetMap, von Freiwilligen weltweit erfasst und laufend aktualisiert (Änderungen erscheinen nach Minuten bis Tagen). Kachelserver der OSM Foundation: Nutzung nur zum interaktiven Betrachten, kein Massenabruf oder Vorausladen, Zwischenspeichern laut HTTP-Headern, keine Verfügbarkeitszusage. Daten unter ODbL.', 'Standard map style of OpenStreetMap, mapped by volunteers worldwide and updated continuously (edits appear after minutes to days). Tile servers of the OSM Foundation: interactive viewing only, no bulk download or prefetching, cache according to HTTP headers, no availability guarantee. Data under ODbL.'],
    { scheme: 'xyz', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', tiling: 'webmercator', minLevel: 0, maxLevel: 19, format: 'png', opacity: 1, credit: '© OpenStreetMap contributors' }, { preview: { z: 12, x: 2161, y: 1324 } }),
  R('opentopomap', 'base', 'PERIODIC', ['OpenTopoMap (topografische Karte)', 'OpenTopoMap (topographic map)'],
    ['Topografische Karte mit Höhenlinien und Schummerung aus OpenStreetMap- und SRTM-Daten, Zoom bis 17. Ehrenamtlich betriebener Server: Einbindung ausdrücklich erlaubt, solange kein Massenabruf erfolgt; keine Verfügbarkeitszusage, Aktualisierung in unregelmäßigen Abständen. Lizenz CC-BY-SA.', 'Topographic map with contour lines and hillshading from OpenStreetMap and SRTM data, zoom up to 17. Volunteer-run server: embedding explicitly permitted as long as no bulk download takes place; no availability guarantee, updated at irregular intervals. Licence CC-BY-SA.'],
    { scheme: 'xyz', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', subdomains: 'abc', tiling: 'webmercator', minLevel: 0, maxLevel: 17, format: 'png', opacity: 1, credit: 'Kartendaten: © OpenStreetMap-Mitwirkende, SRTM | Kartendarstellung: © OpenTopoMap (CC-BY-SA)' }, { preview: { z: 12, x: 2161, y: 1324 } }),
  R('topplusopen', 'base', 'PERIODIC', ['TopPlusOpen (BKG, weltweit)', 'TopPlusOpen (BKG, worldwide)'],
    ['Amtliche Webkarte des Bundesamts für Kartographie und Geodäsie: weltweit aus freien Daten, in Deutschland bis Zoom 18 aus amtlichen Geobasisdaten. Lizenz dl-de/by-2-0, keine Zugriffsbeschränkung.', 'Official web map of the German Federal Agency for Cartography and Geodesy: worldwide from open data, in Germany up to zoom 18 from official geodata. Licence dl-de/by-2-0, no access restriction.'],
    { scheme: 'xyz', url: `${BKG}/wmts_topplus_open/tile/1.0.0/web/default/WEBMERCATOR/{z}/{y}/{x}.png`, tiling: 'webmercator', minLevel: 0, maxLevel: 18, format: 'png', opacity: 1, credit: C_TOPPLUS }, { preview: { z: 10, x: 540, y: 330 } }),
  R('topplusopen-grau', 'base', 'PERIODIC', ['TopPlusOpen Graustufen (BKG, weltweit)', 'TopPlusOpen greyscale (BKG, worldwide)'],
    ['Graustufen-Variante der amtlichen Webkarte TopPlusOpen – ruhiger Hintergrund für Datenebenen. Lizenz dl-de/by-2-0.', 'Greyscale variant of the official TopPlusOpen web map – a calm background for data layers. Licence dl-de/by-2-0.'],
    { scheme: 'xyz', url: `${BKG}/wmts_topplus_open/tile/1.0.0/web_grau/default/WEBMERCATOR/{z}/{y}/{x}.png`, tiling: 'webmercator', minLevel: 0, maxLevel: 18, format: 'png', opacity: 1, credit: C_TOPPLUS }, { preview: { z: 10, x: 540, y: 330 } }),
  R('gebco-relief', 'base', 'PERIODIC', ['Meeresboden und Relief (GEBCO, schattiert)', 'Seafloor and relief (GEBCO, shaded)'],
    ['Farbig schattiertes Relief von Meeresboden und Land aus dem globalen GEBCO-Gitter (15 Bogensekunden, ca. 450 m), als Bild vom GEBCO-WMS; derzeit GEBCO_2026, jährlich neue Ausgabe. Gemeinfrei nutzbar mit Quellenangabe; nicht zur Navigation.', 'Colour-shaded relief of seafloor and land from the global GEBCO grid (15 arc-seconds, about 450 m), rendered by the GEBCO WMS; currently GEBCO_2026, a new release every year. Public domain with acknowledgement; not for navigation.'],
    wms('https://wms.gebco.net/mapserv', 'GEBCO_LATEST', { maxLevel: 9, credit: C_GEBCO }), { preview: { z: 2, x: 2, y: 1 } }),
  R('gebco-hoehenfarben', 'base', 'PERIODIC', ['Meerestiefen und Höhen (GEBCO, Farbstufen)', 'Ocean depths and elevation (GEBCO, colour tints)'],
    ['Farbige Höhen- und Tiefenstufen aus dem globalen GEBCO-Gitter (15 Bogensekunden): Blautöne für Meerestiefen, Grün bis Braun für Landhöhen; derzeit GEBCO_2026. Gemeinfrei nutzbar mit Quellenangabe; nicht zur Navigation.', 'Colour-tinted elevation and depth from the global GEBCO grid (15 arc-seconds): blues for ocean depths, green to brown for land elevation; currently GEBCO_2026. Public domain with acknowledgement; not for navigation.'],
    wms('https://wms.gebco.net/mapserv', 'GEBCO_LATEST_2', { maxLevel: 9, credit: C_GEBCO }), { preview: { z: 2, x: 2, y: 1 } }),

  // --- Germany / Hamburg / Schleswig-Holstein (open government data)
  R('basemapde-farbe', 'base', 'PERIODIC', ['basemap.de Web Raster (Deutschland, farbig)', 'basemap.de web raster (Germany, colour)'],
    ['Amtliche Webkarte von Bund und Ländern aus ATKIS- und ALKIS-Daten, nur Deutschland, bis Zoom 19 (Gebäude, Hausnummern). Regelmäßig aktualisiert. Lizenz CC BY 4.0, keine Zugriffsbeschränkung.', 'Official web map of the German federal and state surveying authorities, Germany only, up to zoom 19 (buildings, house numbers). Updated regularly. Licence CC BY 4.0, no access restriction.'],
    { scheme: 'xyz', url: `${BKG}/wmts_basemapde/tile/1.0.0/de_basemapde_web_raster_farbe/default/GLOBAL_WEBMERCATOR/{z}/{y}/{x}.png`, tiling: 'webmercator', minLevel: 0, maxLevel: 19, format: 'png', opacity: 1, credit: C_BKG, bounds: DE }, { preview: { z: 10, x: 540, y: 330 } }),
  R('basemapde-grau', 'base', 'PERIODIC', ['basemap.de Web Raster (Deutschland, grau)', 'basemap.de web raster (Germany, grey)'],
    ['Graustufen-Variante der amtlichen Webkarte basemap.de, nur Deutschland, bis Zoom 19. Lizenz CC BY 4.0.', 'Greyscale variant of the official basemap.de web map, Germany only, up to zoom 19. Licence CC BY 4.0.'],
    { scheme: 'xyz', url: `${BKG}/wmts_basemapde/tile/1.0.0/de_basemapde_web_raster_grau/default/GLOBAL_WEBMERCATOR/{z}/{y}/{x}.png`, tiling: 'webmercator', minLevel: 0, maxLevel: 19, format: 'png', opacity: 1, credit: C_BKG, bounds: DE }, { preview: { z: 10, x: 540, y: 330 } }),
  R('hamburg-luftbild', 'base', 'PERIODIC', ['Hamburg Luftbilder (Frühjahr, Jahrgänge ab 2001)', 'Hamburg aerial photos (spring, vintages since 2001)'],
    ['Digitale Orthophotos der Stadt Hamburg aus Frühjahrsbefliegungen (unbelaubt), bis etwa 20 cm Auflösung, als Zeitreihe nach Jahrgang. Nicht jeder Jahrgang ist vorhanden (Stichprobe Rathausmarkt: 2001, 2012–2014, 2016–2018, 2020–2023, 2025, 2026); für Jahre ohne Befliegung zeichnet der Dienst eine blaue Schraffur statt eines Luftbilds. Lizenz: Datenlizenz Deutschland Namensnennung 2.0; einzelne Jahrgänge stammen aus Satellitenaufnahmen unter geschlossener Lizenz (Maxar).', 'Digital orthophotos of the city of Hamburg from spring flights (leaf-off), up to about 20 cm resolution, as a time series by vintage. Not every year exists (sample at Rathausmarkt: 2001, 2012–2014, 2016–2018, 2020–2023, 2025, 2026); for years without a flight the service draws a blue hatch pattern instead of imagery. Licence: Data licence Germany attribution 2.0; individual vintages come from satellite imagery under a closed licence (Maxar).'],
    wms(`${HH}/wms_dop_zeitreihe_unbelaubt?TIME={time}`, 'dop_zeitreihe_unbelaubt', { format: 'image/vnd.jpeg-png', minLevel: 9, maxLevel: 19, bounds: HH_BOX, credit: `${C_HH} · Maxar Products. Dynamic Product © 2023 Maxar Technologies`, more: { timeMode: 'year', timeLagDays: 0, timeStart: '2001-01-01', timeInfo: { dataset: 'basemaps.times', key: 'hamburg-luftbild' } } }),
    { preview: { z: 15, x: 17293, y: 10590, time: '2026' } }),
  R('hamburg-luftbild-sommer', 'base', 'PERIODIC', ['Hamburg Luftbilder (Sommer, Jahrgänge ab 2005)', 'Hamburg aerial photos (summer, vintages since 2005)'],
    ['Digitale Orthophotos der Stadt Hamburg aus Sommerbefliegungen (belaubt), als Zeitreihe nach Jahrgang. Nur wenige Jahrgänge vorhanden (Stichprobe Rathausmarkt: 2011, 2013, 2015, 2016, 2019, 2022, 2024); für Jahre ohne Befliegung zeichnet der Dienst eine blaue Schraffur statt eines Luftbilds. Lizenz: Datenlizenz Deutschland Namensnennung 2.0; einzelne Jahrgänge stammen aus Satellitenaufnahmen unter geschlossener Lizenz (Pléiades/Airbus).', 'Digital orthophotos of the city of Hamburg from summer flights (leaf-on), as a time series by vintage. Only a few years exist (sample at Rathausmarkt: 2011, 2013, 2015, 2016, 2019, 2022, 2024); for years without a flight the service draws a blue hatch pattern instead of imagery. Licence: Data licence Germany attribution 2.0; individual vintages come from satellite imagery under a closed licence (Pléiades/Airbus).'],
    wms(`${HH}/wms_dop_zeitreihe_belaubt?TIME={time}`, 'dop_zeitreihe_belaubt', { format: 'image/vnd.jpeg-png', minLevel: 9, maxLevel: 19, bounds: HH_BOX, credit: `${C_HH} · Pléiades 1A/B © CNES (2022), Distribution Airbus DS`, more: { timeMode: 'year', timeLagDays: 0, timeStart: '2005-01-01', timeInfo: { dataset: 'basemaps.times', key: 'hamburg-luftbild-sommer' } } }),
    { preview: { z: 15, x: 17293, y: 10590, time: '2024' } }),
  R('hamburg-stadtkarte', 'base', 'PERIODIC', ['Hamburg Geobasiskarten (amtliche Stadtkarte)', 'Hamburg base maps (official city map)'],
    ['Amtliche farbige Kartenwerke des Landesbetriebs Geoinformation und Vermessung für Hamburg und Umland, je nach Zoomstufe in den Maßstäben 1:125 000 bis 1:2 500. Lizenz dl-de/by-2-0.', 'Official colour map series of the Hamburg surveying agency for Hamburg and its surroundings, at scales from 1:125 000 to 1:2 500 depending on zoom. Licence dl-de/by-2-0.'],
    wms(`${HH}/HH_WMS_Geobasiskarten`, 'geobasiskarten_farbig', { minLevel: 8, maxLevel: 19, bounds: [7.97, 52.51, 12.98, 55.09], credit: C_HH }), { preview: { z: 13, x: 4323, y: 2647 } }),
  R('hamburg-bodenrichtwerte', 'realestate', 'PERIODIC', ['Hamburg Bodenrichtwertzonen 2026', 'Hamburg standard land value zones 2026'],
    ['Zonen der Bodenrichtwerte in Hamburg zum Stichtag 2026 (Gutachterausschuss für Grundstückswerte, veröffentlicht vom LGV) als Umrisslinien. Die Ebene zeigt die Zonengrenzen; die Werte selbst liefert die Abfrage im Hamburger Bodenrichtwert-Portal. Jahresebenen 2010–2026 (ohne 2021) vorhanden, hier fest der Jahrgang 2026. Lizenz dl-de/by-2-0.', 'Zones of standard land values (Bodenrichtwerte) in Hamburg as of 2026 (expert committee for property values, published by LGV) as outlines. The layer shows the zone boundaries; the values themselves are available from the Hamburg land value portal. Yearly layers 2010–2026 (except 2021) exist, fixed here to 2026. Licence dl-de/by-2-0.'],
    wms(`${HH}/HH_WMS_Bodenrichtwerte`, 'lgv_brw_zonen_2026', { minLevel: 10, maxLevel: 19, bounds: [9.33, 53.24, 10.70, 53.90], credit: 'Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung, dl-de/by-2-0' }),
    { legend: { type: 'classes', title: bi(['Bodenrichtwerte', 'Land values']), items: [{ color: '#ff0000', de: 'Grenze einer Bodenrichtwertzone', en: 'Boundary of a land value zone' }] }, preview: { z: 15, x: 17293, y: 10590 } }),
  R('hamburg-denkmalschutz', 'realestate', 'PERIODIC', ['Hamburg Denkmalschutz (Denkmalliste)', 'Hamburg heritage protection (monument list)'],
    ['Geschützte Baudenkmäler, Ensembles und Gartendenkmäler aus der Hamburger Denkmalliste (Denkmalschutzamt), laufend fortgeschrieben. Relevant für Kauf und Umbau: Veränderungen an Denkmälern sind genehmigungspflichtig. Lizenz dl-de/by-2-0.', 'Protected listed buildings, ensembles and garden monuments from the Hamburg monument list (heritage authority), continuously maintained. Relevant for purchase and conversion: alterations to monuments require a permit. Licence dl-de/by-2-0.'],
    wms(`${HH}/HH_WMS_Denkmalschutz`, 'kd_ensembles,kd_flaechen_gartendenkmale,kd_gebaeude,kd_denkmalobjekte_symbolhaft', { minLevel: 11, maxLevel: 19, bounds: HH_BOX, credit: 'Freie und Hansestadt Hamburg, zuständige Behörde, dl-de/by-2-0' }),
    { legend: { type: 'classes', title: bi(['Denkmalschutz', 'Heritage protection']), items: [{ color: '#a80000', de: 'Denkmalgeschütztes Gebäude', en: 'Listed building' }, { color: '#f57171', de: 'Ensemble (Fläche)', en: 'Ensemble (area)' }] }, preview: { z: 15, x: 17293, y: 10590 } }),
  R('hamburg-bebauungsplaene', 'realestate', 'PERIODIC', ['Hamburg Bebauungspläne (Geltungsbereiche)', 'Hamburg development plans (plan areas)'],
    ['Geltungsbereiche der Hamburger Bebauungspläne: festgestellte Pläne und Pläne im Verfahren (Behörde für Stadtentwicklung und Wohnen), laufend fortgeschrieben. Zeigt, wo verbindliches Planrecht gilt oder sich ändert; die Planinhalte stehen im Planportal. Lizenz dl-de/by-2-0.', 'Plan areas of the Hamburg binding development plans: adopted plans and plans in procedure (urban development authority), continuously maintained. Shows where binding planning law applies or is changing; plan contents are in the planning portal. Licence dl-de/by-2-0.'],
    wms(`${HH}/HH_WMS_Bebauungsplaene`, 'hh_hh_festgestellt,hh_lgv_imverfahren', { minLevel: 10, maxLevel: 19, bounds: HH_BOX, opacity: 0.6, credit: 'Freie und Hansestadt Hamburg, Behörde für Stadtentwicklung und Wohnen, dl-de/by-2-0' }),
    { legend: { type: 'classes', title: bi(['Bebauungspläne', 'Development plans']), items: [{ color: '#0000ff', de: 'Festgestellter Bebauungsplan', en: 'Adopted development plan' }, { color: '#cb0101', de: 'Bebauungsplan im Verfahren', en: 'Development plan in procedure' }] }, preview: { z: 13, x: 4323, y: 2647 } }),
  R('sh-luftbild', 'base', 'PERIODIC', ['Schleswig-Holstein Luftbilder (DOP20)', 'Schleswig-Holstein aerial photos (DOP20)'],
    ['Aktuelle digitale Orthophotos des Landes Schleswig-Holstein mit 20 cm Auflösung (LVermGeo SH); das Aufnahmejahr ist je nach Befliegungsgebiet verschieden. Lizenz CC BY 4.0. Der Dienst sendet keinen CORS-Header, daher Abruf über den lokalen ATLAS-Server.', 'Current digital orthophotos of the state of Schleswig-Holstein at 20 cm resolution (LVermGeo SH); the year of capture differs by flight area. Licence CC BY 4.0. The service sends no CORS header, so tiles go through the local ATLAS server.'],
    wms('https://service.gdi-sh.de/WMS_SH_DOP20col_OpenGBD', 'sh_dop20_rgb', { minLevel: 8, maxLevel: 19, bounds: [7.82, 53.30, 11.42, 55.15], credit: '© GeoBasis-DE/LVermGeo SH/CC BY 4.0', more: { proxy: true } }), { preview: { z: 14, x: 8653, y: 5235 } }),

  // --- maritime
  R('openseamap-seezeichen', 'maritime', 'PERIODIC', ['OpenSeaMap Seezeichen (Überlagerung)', 'OpenSeaMap seamarks (overlay)'],
    ['Transparente Überlagerung mit Seezeichen aus OpenStreetMap-Daten: Tonnen, Leuchtfeuer, Ankerplätze, Hafenanlagen (sichtbar ab etwa Zoom 9). Spendenfinanzierter Freiwilligendienst ohne veröffentlichte Nutzungsregeln für den Kachelserver und ohne Verfügbarkeitszusage – nur maßvoll abrufen. Nicht zur Navigation. Kacheln CC BY-SA 2.0, Daten ODbL.', 'Transparent overlay of seamarks from OpenStreetMap data: buoys, lights, anchorages, harbour facilities (visible from about zoom 9). Donation-funded volunteer service without published usage rules for the tile server and without availability guarantee – use sparingly. Not for navigation. Tiles CC BY-SA 2.0, data ODbL.'],
    { scheme: 'xyz', url: 'https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', tiling: 'webmercator', minLevel: 9, maxLevel: 18, format: 'png', opacity: 1, credit: '© OpenSeaMap contributors (CC BY-SA 2.0) · Map data © OpenStreetMap contributors (ODbL)' }, { preview: { z: 14, x: 8645, y: 5296 } }),
  R('emodnet-bathymetrie', 'maritime', 'PERIODIC', ['Meerestiefen Europa (EMODnet Bathymetrie)', 'Sea depths Europe (EMODnet Bathymetry)'],
    ['Mittlere Wassertiefe der europäischen Meere aus dem EMODnet-Geländemodell (DTM 2024, Gitter 1/16 Bogenminute, ca. 115 m) als Farbüberlagerung; Land bleibt transparent. Neue Ausgabe etwa alle zwei Jahre. Lizenz CC BY 4.0; nicht zur Navigation.', 'Mean water depth of the European seas from the EMODnet digital terrain model (DTM 2024, grid 1/16 arc-minute, about 115 m) as a colour overlay; land stays transparent. New release about every two years. Licence CC BY 4.0; not for navigation.'],
    { scheme: 'xyz', url: 'https://tiles.emodnet-bathymetry.eu/latest/mean_multicolour/web_mercator/{z}/{x}/{y}.png', tiling: 'webmercator', minLevel: 0, maxLevel: 12, format: 'png', opacity: 0.85, bounds: [-70.5, 11, 43, 90], credit: 'EMODnet Bathymetry Consortium (2024). EMODnet Digital Bathymetry (DTM 2024). https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1 (CC BY 4.0)' }, { preview: { z: 8, x: 135, y: 82 } }),

  // --- weather: EUMETSAT (Meteosat) and NOAA nowCOAST
  eum('eumetsat-geocolour', 'weather', 'mtg_fd:rgb_geocolour', 7, [-81.3, -77.4, 81.3, 77.4], ['Meteosat GeoColour (Europa/Afrika, alle 10 Minuten)', 'Meteosat GeoColour (Europe/Africa, every 10 minutes)'],
    ['GeoColour des geostationären Satelliten Meteosat Third Generation (MTG-I, Instrument FCI) über 0° Länge: tagsüber naturnahe Farben, nachts Infrarot mit Stadtlichtern. Alle 10 Minuten, etwa 20–30 Minuten verzögert; Archiv ab 23.09.2024.', 'GeoColour of the geostationary satellite Meteosat Third Generation (MTG-I, FCI instrument) at 0° longitude: near-natural colours by day, infrared with city lights at night. Every 10 minutes, about 20–30 minutes behind; archive since 2024-09-23.']),
  eum('eumetsat-infrarot', 'weather', 'mtg_fd:ir105_hrfi', 7, [-70, -70, 70, 70], ['Meteosat Infrarot 10,5 µm (Europa/Afrika)', 'Meteosat infrared 10.5 µm (Europe/Africa)'],
    ['Infrarotbild 10,5 µm (FCI, hochaufgelöster Kanal) von Meteosat MTG-I: Wolken Tag und Nacht, helle Töne = kalte, hohe Wolken. Alle 10 Minuten, Archiv ab 23.09.2024.', 'Infrared image 10.5 µm (FCI, high-resolution channel) from Meteosat MTG-I: clouds day and night, bright tones = cold, high clouds. Every 10 minutes, archive since 2024-09-23.']),
  eum('eumetsat-infrarot-indik', 'weather', 'msg_iodc:ir108', 6, [-35.5, -77, 118.5, 77], ['Meteosat Infrarot 10,8 µm (Indischer Ozean)', 'Meteosat infrared 10.8 µm (Indian Ocean)'],
    ['Infrarotbild 10,8 µm (SEVIRI) des Meteosat-Satelliten über dem Indischen Ozean (IODC): schließt die Lücke zwischen Meteosat 0° und Himawari, deckt Ostafrika, Nahost, Indien und Zentralasien ab. Alle 15 Minuten, Archiv ab 01.08.2020.', 'Infrared image 10.8 µm (SEVIRI) of the Meteosat satellite over the Indian Ocean (IODC): fills the gap between Meteosat 0° and Himawari, covering East Africa, the Middle East, India and Central Asia. Every 15 minutes, archive since 2020-08-01.']),
  eum('eumetsat-staub', 'environment', 'mtg_fd:rgb_dust', 7, [-70, -70, 70, 70], ['Meteosat Staub-RGB (Sahara-Staub, Asche)', 'Meteosat dust RGB (Saharan dust, ash)'],
    ['Staub-RGB aus drei Infrarotkanälen von Meteosat MTG-I (FCI): Wüstenstaub erscheint magenta bis pink, hohe dicke Wolken rotbraun, dünne Zirren dunkel, trockene Luft bläulich. Tag und Nacht, alle 10 Minuten, Archiv ab 22.10.2024. Farbkomposit zur visuellen Deutung, keine Messgröße.', 'Dust RGB from three infrared channels of Meteosat MTG-I (FCI): desert dust appears magenta to pink, thick high clouds red-brown, thin cirrus dark, dry air bluish. Day and night, every 10 minutes, archive since 2024-10-22. A colour composite for visual interpretation, not a measured quantity.']),
  eum('eumetsat-blitze', 'weather', 'mtg_fd:li_afa', 6, [-70, -70, 70, 70], ['Blitze aktuell (Meteosat Lightning Imager)', 'Lightning now (Meteosat Lightning Imager)'],
    ['Vom Lightning Imager auf Meteosat MTG-I optisch erfasste Blitzaktivität (aufsummierte Blitzflächen, „Accumulated Flash Area") über Europa, Afrika und dem Atlantik, alle 5 Minuten, Archiv ab 30.05.2025. Erfasst Wolken- und Erdblitze, tagsüber mit geringerer Empfindlichkeit.', 'Lightning activity detected optically by the Lightning Imager on Meteosat MTG-I (accumulated flash area) over Europe, Africa and the Atlantic, every 5 minutes, archive since 2025-05-30. Covers cloud and ground flashes, with lower sensitivity by day.'], 0.9),
  eum('eumetsat-welt-infrarot', 'weather', 'mumi:worldcloudmap_ir108', 5, null, ['Wolken weltweit (Infrarot-Komposit, 3-stündlich)', 'Clouds worldwide (infrared composite, 3-hourly)'],
    ['Weltweites Infrarot-Wolkenbild (10,8 µm) aus dem Ring der geostationären Wettersatelliten (Meteosat, GOES, Himawari), von EUMETSAT alle 3 Stunden zusammengesetzt; Archiv ab 06.06.2021. Polargebiete fehlen.', 'Global infrared cloud image (10.8 µm) from the ring of geostationary weather satellites (Meteosat, GOES, Himawari), composed by EUMETSAT every 3 hours; archive since 2021-06-06. Polar regions are missing.']),
  eum('eumetsat-welt-naturfarben', 'weather', 'mumi:wideareacoverage_rgb_natural', 5, null, ['Wolken weltweit (Naturfarben-Komposit, 3-stündlich)', 'Clouds worldwide (natural colour composite, 3-hourly)'],
    ['Weltweites Naturfarben-RGB aus dem Ring der geostationären Wettersatelliten, von EUMETSAT alle 3 Stunden zusammengesetzt: Vegetation grün, Wüste braun, Eiswolken cyan, Wasserwolken weiß. Nur auf der Tagseite aussagekräftig; Archiv ab 03.06.2021.', 'Global natural colour RGB from the ring of geostationary weather satellites, composed by EUMETSAT every 3 hours: vegetation green, desert brown, ice clouds cyan, water clouds white. Meaningful on the daylight side only; archive since 2021-06-03.']),
  noaa('noaa-satellit-infrarot', 'satellite:global_longwave_imagery_mosaic', 5, [-180, -72.7, 180, 72.7], ['Wolken weltweit (NOAA-Infrarot-Mosaik, stündlich)', 'Clouds worldwide (NOAA infrared mosaic, hourly)'],
    ['Globales Mosaik der geostationären Satelliten (NOAA/NESDIS GMGSI) im thermischen Infrarot (ca. 12 µm): Wolken und Oberflächentemperaturmuster, stündlich, ca. 3 km Auflösung, laut NOAA 2–3 Stunden Verzug. US-Regierungsdaten, gemeinfrei.', 'Global mosaic of geostationary satellites (NOAA/NESDIS GMGSI) in the thermal infrared (about 12 µm): clouds and surface temperature patterns, hourly, about 3 km resolution, 2–3 hours behind according to NOAA. US government data, public domain.']),
  noaa('noaa-satellit-wasserdampf', 'satellite:global_water_vapor_imagery_mosaic', 5, [-180, -72.7, 180, 72.7], ['Wasserdampf weltweit (NOAA-Mosaik, stündlich)', 'Water vapour worldwide (NOAA mosaic, hourly)'],
    ['Globales Mosaik der geostationären Satelliten (NOAA/NESDIS GMGSI) im Wasserdampfkanal (ca. 6,7 µm): Feuchte der mittleren und oberen Troposphäre, dunkel = trocken, hell = feucht; zeigt Jetstreams und Tiefdruckwirbel. Stündlich, ca. 3 km, 2–3 Stunden Verzug. Gemeinfrei.', 'Global mosaic of geostationary satellites (NOAA/NESDIS GMGSI) in the water vapour band (about 6.7 µm): moisture of the middle and upper troposphere, dark = dry, bright = moist; shows jet streams and cyclones. Hourly, about 3 km, 2–3 hours behind. Public domain.']),
  noaa('noaa-blitzdichte', 'lightning_detection:ldn_lightning_strike_density', 6, [-180, -25, 180, 80], ['Blitzdichte Amerika/Pazifik (NOAA, 15 Minuten)', 'Lightning density Americas/Pacific (NOAA, 15 minutes)'],
    ['Dichte der Blitzeinschläge der letzten 15 Minuten im 8-km-Raster aus bodengestützten Ortungsnetzen (NLDN, GLD360), aufbereitet vom US-Wetterdienst. Abdeckung 25° Süd bis 80° Nord, von 110° Ost über den Pazifik und Amerika bis 0° – Europa, Afrika und der größte Teil Asiens fehlen. Gemeinfrei.', 'Density of lightning strikes of the last 15 minutes on an 8 km grid from ground-based detection networks (NLDN, GLD360), processed by the US National Weather Service. Coverage 25° south to 80° north, from 110° east across the Pacific and the Americas to 0° – Europe, Africa and most of Asia are missing. Public domain.'],
    { opacity: 0.9, preview: { z: 3, x: 2, y: 4 }, legend: { type: 'ramp', title: bi(['Blitzdichte', 'Strike density']), unit: '10⁻³ Blitze/km²/min', stops: [[0.1, '#ffffcc'], [0.5, '#ffff00'], [1, '#ffa400'], [5, '#ff4500'], [10, '#ff0000'], [25, '#cc0066'], [50, '#ff00ff'], [100, '#4000c0'], [200, '#00c7ff']] } }),
  R('noaa-radar-usa', 'weather', 'LIVE', ['Regenradar USA (NOAA MRMS)', 'Rain radar USA (NOAA MRMS)'],
    ['Radar-Reflektivität (Basisreflektivität) als Mosaik der US-Wetterradare (MRMS: WSR-88D und Flughafenradare) für die zusammenhängenden USA, Alaska, Hawaii und die Karibik, 1 km Auflösung, etwa alle 4 Minuten neu. Gezeigt wird stets das jüngste Bild (das Radar auf Guam wird hier nicht abgerufen). Gemeinfrei.', 'Radar reflectivity (base reflectivity) as a mosaic of the US weather radars (MRMS: WSR-88D and airport radars) for the contiguous USA, Alaska, Hawaii and the Caribbean, 1 km resolution, renewed about every 4 minutes. Always shows the latest image (the Guam radar is not requested here). Public domain.'],
    wms(`${NOW}/ows`, 'weather_radar:base_reflectivity_mosaic', { maxLevel: 9, opacity: 0.8, bounds: [-180, 9, -60, 72], credit: C_NOAA }),
    { refreshMs: 5 * 60e3, preview: { z: 4, x: 3, y: 6 }, legend: { type: 'ramp', title: bi(['Radarreflektivität', 'Radar reflectivity']), unit: 'dBZ', stops: [[5, '#777777'], [10, '#00ecec'], [20, '#0000f6'], [25, '#00ff00'], [35, '#009000'], [40, '#ffff00'], [50, '#ff9000'], [55, '#ff0000'], [65, '#c00000'], [70, '#ff00ff'], [75, '#9955c9']] } }),

  // --- thematic world layers
  R('jrc-oberflaechenwasser', 'environment', 'HISTORICAL', ['Oberflächenwasser – Häufigkeit 1984–2021 (JRC)', 'Surface water – occurrence 1984–2021 (JRC)'],
    ['Global Surface Water der EU-Kommission (JRC): Anteil der Zeit, in der eine Stelle zwischen 1984 und 2021 mit Wasser bedeckt war, aus Landsat-Aufnahmen mit 30 m Auflösung. Blau = dauerhaft Wasser, blasse Rosatöne = selten überflutet. Abgeschlossener Datensatz (Kachelstand 2021), frei nutzbar ohne Einschränkung, Quellenangabe erforderlich.', 'Global Surface Water by the European Commission (JRC): share of time a location was covered by water between 1984 and 2021, from Landsat imagery at 30 m resolution. Blue = permanent water, pale pink = rarely flooded. Completed dataset (tile set 2021), free of charge without restriction of use, acknowledgement required.'],
    { scheme: 'xyz', url: 'https://storage.googleapis.com/global-surface-water/tiles2021/occurrence/{z}/{x}/{y}.png', tiling: 'webmercator', minLevel: 0, maxLevel: 13, format: 'png', opacity: 0.9, credit: 'Source: EC JRC/Google – Pekel et al. (2016), High-resolution mapping of global surface water and its long-term changes, Nature 540, 418–422, doi:10.1038/nature20584' },
    { legend: { type: 'ramp', title: bi(['Wasserhäufigkeit', 'Water occurrence']), unit: '%', stops: [[1, '#fefcfc'], [10, '#fce5e8'], [25, '#efbfcf'], [50, '#bf7fbf'], [75, '#6f3fcf'], [90, '#3019e8'], [100, '#0000ff']] }, preview: { z: 8, x: 135, y: 82 } }),
  R('ghsl-bebauung', 'population', 'HISTORICAL', ['Bebaute Fläche 2018 (GHSL, 10 m)', 'Built-up surface 2018 (GHSL, 10 m)'],
    ['Global Human Settlement Layer der EU-Kommission (JRC): bebaute Fläche je 10-m-Zelle für das Jahr 2018 aus Sentinel-2-Aufnahmen (GHS-BUILT-S, Ausgabe R2022A), Farbskala des Dienstes von Violett (wenig bebaut) bis Gelb (vollständig bebaut). Fester Stand 2018; neuere GHSL-Ausgaben bietet dieser Kartendienst nicht an. Weiterverwendung mit Quellenangabe erlaubt. Kein CORS-Header, daher Abruf über den lokalen ATLAS-Server.', 'Global Human Settlement Layer by the European Commission (JRC): built-up surface per 10 m cell for the year 2018 from Sentinel-2 imagery (GHS-BUILT-S, release R2022A), service colour scale from violet (little built-up) to yellow (fully built-up). Fixed state of 2018; newer GHSL releases are not offered by this map service. Reuse authorised with acknowledgement of the source. No CORS header, so tiles go through the local ATLAS server.'],
    wms('https://jeodpp.jrc.ec.europa.eu/jeodpp/services/ows/wms/landcover/ghsl', 'LC.GHS_BUILT_S_E2018_GLOBE_R2022A_54009_10_V1_0', { maxLevel: 13, opacity: 0.85, credit: 'GHSL (GHS-BUILT-S R2022A) – © European Union, 1995-2025; source: European Commission, Joint Research Centre (JRC)', more: { proxy: true } }), { preview: { z: 9, x: 270, y: 165 } }),
];

export const sources = [
  { source: BASEMAPS, datasets, layers },
  { source: TERRAIN, datasets: [], layers: [] },
];
