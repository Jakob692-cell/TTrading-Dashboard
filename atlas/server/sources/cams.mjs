// Live cameras of public authorities (traffic and road-weather cameras).
//
// Each camera is a point on the globe. Its current picture is fetched only when someone opens the camera, through
// GET /api/cams/:layer/:id (server/api/cams.mjs): kept in memory for at most 30 s, never written to disk. ATLAS keeps
// no picture archive, does not analyse picture content (no recognition of vehicles, number plates or people) and
// shows only what the authority itself publishes for traffic and road-weather information. Live video (Caltrans) is
// played by the browser directly from the authority's streaming server.
//
// Only sources whose terms of use were read and allow this use are wired in (checked 21.12.2026). Sources that were
// looked at but are not wired in are listed in server/core/registry.mjs (TfL JamCams, NZTA, Autobahn GmbH, …).
//
// Feature shape (all camera layers):
//   { id, lon, lat, title, t, age, views: [{ v, img, t, label }], place?, road?, dir?, freq?, video?, hls? }
//   t      newest capture time of any view according to the camera list (ms), null when the list has none
//   age    'fresh' (≤ 15 min) | 'old' (≤ 2 h) | 'stale' | 'unknown' – at list time; colour only, the picture
//          itself is always shown with its own capture time
//   views  one entry per camera direction; img = picture address at the authority (hosts listed in layer.camera)

import { parseXml, xmlFindAll, xmlText } from '../lib/parse.mjs';

const FRESH_MS = 15 * 60e3, OLD_MS = 2 * 3600e3;
const ageClass = (t, now) => (!Number.isFinite(t) ? 'unknown' : now - t <= FRESH_MS ? 'fresh' : now - t <= OLD_MS ? 'old' : 'stale');
const AGE_COL = { fresh: '#39c5cf', old: '#ffb020', stale: '#6e7681', unknown: '#39c5cf' };
const AGE_LEGEND = { type: 'classes', title: { de: 'Alter des neuesten Bildes laut Kameraliste', en: 'Age of the newest picture according to the camera list' }, items: [
  { color: AGE_COL.fresh, de: 'bis 15 Minuten', en: 'up to 15 minutes' }, { color: AGE_COL.old, de: '15 Minuten bis 2 Stunden', en: '15 minutes to 2 hours' },
  { color: AGE_COL.stale, de: 'älter als 2 Stunden (Kamera liefert derzeit nichts Neues)', en: 'older than 2 hours (camera currently delivers nothing new)' },
] };
const httpsOn = (u, host) => { try { const x = new URL(u); return x.protocol === 'https:' && x.hostname === host; } catch { return false; } };
const PRIVACY_DE = 'Bilder werden nur beim Öffnen einer Kamera abgerufen, höchstens 30 Sekunden im Arbeitsspeicher gehalten und nicht gespeichert; ATLAS wertet keine Bildinhalte aus.';
const PRIVACY_EN = 'Pictures are fetched only when a camera is opened, kept in memory for at most 30 seconds and not stored; ATLAS does not analyse picture content.';
const CAM_FIELDS = [
  { key: 'place', de: 'Ort', en: 'Place', fmt: 'text' },
  { key: 'road', de: 'Straße', en: 'Road', fmt: 'text' },
  { key: 'dir', de: 'Blickrichtung laut Quelle', en: 'Direction according to the source', fmt: 'text' },
  { key: 'freq', de: 'Bildwechsel laut Quelle', en: 'Picture interval according to the source', unit: 'min', fmt: 'int' },
  { key: 'nViews', de: 'Ansichten', en: 'Views', fmt: 'int' },
  { key: 't', de: 'Neuestes Bild laut Kameraliste', en: 'Newest picture according to the camera list', fmt: 'age' },
];
const camStyle = (color) => ({ shape: 'square', size: 5, opacity: 0.95, color, label: { field: 'title', max: 30, maxKm: 60 } });

// ---- Singapore: Land Transport Authority via data.gov.sg ------------------------------------------------------------
const SG_API = 'https://api.data.gov.sg/v1/transport/traffic-images';
const singapore = {
  source: {
    id: 'lta-traffic-cams',
    name: 'Land Transport Authority (LTA) Singapur – Verkehrskameras über data.gov.sg',
    homepage: 'https://data.gov.sg/',
    license: 'Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence)',
    attribution: 'Contains information from Traffic Images accessed from data.gov.sg (Land Transport Authority), made available under the terms of the Singapore Open Data Licence version 1.0',
    categories: ['cams'],
    auth: 'none',
    spatial: 'Singapur: so viele Kameras, wie die Schnittstelle liefert (21.12.2026: 8; Abfrage für den 1.6.2026: 90)',
    temporal: 'Standbild je Kamera mit Aufnahmezeit; die Schnittstelle liefert jeweils das neueste Bild (etwa minütlich)',
    update: 'Kameraliste mit Bildadressen und Aufnahmezeiten alle 60 s; Bild beim Öffnen',
    history: 'Die Schnittstelle bietet Abfragen nach Zeitpunkt (date_time) – von ATLAS nicht genutzt, kein Bildarchiv',
    limits: 'ohne Schlüssel abrufbar (geprüft 21.12.2026); Lizenz verlangt sichtbaren Quellenhinweis mit Verweis auf die Lizenz',
    reliability: 'amtlich (LTA); einzelne Kameras können ausfallen – die Aufnahmezeit steht an jedem Bild',
    hosts: { 'api.data.gov.sg': { minIntervalMs: 0, concurrency: 2 }, 'images.data.gov.sg': { minIntervalMs: 0, concurrency: 4 } },
  },
  datasets: [{
    id: 'lta-traffic-cams.list',
    title: 'Verkehrskameras Singapur: Liste mit neuesten Bildern',
    nominal: 'LIVE',
    ttlMs: 60_000, refreshMs: 60_000, staleOkMs: 30 * 60e3, softWaitMs: 2500, persist: false,
    sourceUrl: SG_API,
    async load(ctx) {
      const j = await ctx.fetchJson(SG_API, { timeoutMs: 25_000 });
      const item = Array.isArray(j?.items) ? j.items[0] : null;
      if (!item || !Array.isArray(item.cameras)) throw new Error('data.gov.sg: unerwartete Antwort (keine Kameraliste)');
      const now = Date.now(), features = [];
      let newest = 0;
      for (const c of item.cameras) {
        const lat = Number(c?.location?.latitude), lon = Number(c?.location?.longitude), t = Date.parse(c?.timestamp ?? '');
        if (!c?.camera_id || !Number.isFinite(lat) || !Number.isFinite(lon) || !httpsOn(c.image, 'images.data.gov.sg')) continue;
        const tt = Number.isFinite(t) ? t : null;
        if (tt && tt > newest) newest = tt;
        features.push({ id: String(c.camera_id), lon: +lon.toFixed(5), lat: +lat.toFixed(5), title: `LTA-Kamera ${c.camera_id}`, t: tt, age: ageClass(tt, now), nViews: 1, views: [{ v: 'main', img: c.image, t: tt }] });
      }
      if (!features.length) throw new Error('data.gov.sg: keine Kameras in der Antwort');
      return { data: { features }, dataTime: newest || Date.parse(item.timestamp) || null, count: features.length, note: `Die Schnittstelle liefert derzeit ${features.length} Kameras und nennt nur Kameranummern, keine Standortnamen.` };
    },
  }],
  layers: [{
    id: 'kameras-singapur',
    cat: 'cams',
    title: { de: 'Verkehrskameras Singapur (LTA)', en: 'Traffic cameras Singapore (LTA)' },
    desc: {
      de: `Standbilder der Verkehrskameras der Land Transport Authority, wie sie data.gov.sg veröffentlicht – etwa jede Minute ein neues Bild, jeweils mit Aufnahmezeit laut Quelle. Die Schnittstelle liefert derzeit nur wenige Kameras (am 21.12.2026: 8). Kamera anklicken zeigt das neueste Bild; es lässt sich an die Kamerawand anheften. ${PRIVACY_DE} Quelle: LTA über data.gov.sg, Singapore Open Data Licence v1.0.`,
      en: `Still pictures of the Land Transport Authority's traffic cameras as published by data.gov.sg – a new picture about every minute, each with its capture time according to the source. The interface currently delivers only a few cameras (21.12.2026: 8). Click a camera to see the newest picture; it can be pinned to the camera wall. ${PRIVACY_EN} Source: LTA via data.gov.sg, Singapore Open Data Licence v1.0.`,
    },
    kind: 'points',
    dataset: 'lta-traffic-cams.list',
    refreshMs: 60_000,
    camera: { hosts: ['images.data.gov.sg'], refreshMs: 60_000, time: 'list' },
    style: camStyle({ field: 'age', map: AGE_COL, default: AGE_COL.unknown }),
    legend: AGE_LEGEND,
    fields: CAM_FIELDS,
    titleField: 'title',
    defaultOn: false,
  }],
};

// ---- Finland: Fintraffic road-weather cameras (Digitraffic) ---------------------------------------------------------
const FI_API = 'https://tie.digitraffic.fi/api/weathercam/v1';
const FI_HEADERS = { 'Accept-Encoding': 'gzip', 'Digitraffic-User': 'ATLAS-GlobalIntelligenceSystem' };
const FI_PRESET_RE = /^C\d{7}$/;
/** "vt1_Espoo_Kehä_III" → "Espoo Kehä III (vt1)" – road prefixes: vt/kt/st/yt/mt = Finnish road classes */
function fiTitle(name) {
  const s = String(name ?? '').trim();
  const m = /^([a-z]{2}\d+)_(.+)$/i.exec(s);
  return m ? `${m[2].replace(/_/g, ' ')} (${m[1]})` : s.replace(/_/g, ' ');
}
const finland = {
  source: {
    id: 'fintraffic-weathercams',
    name: 'Fintraffic Digitraffic – Straßenwetterkameras (Finnland)',
    homepage: 'https://www.digitraffic.fi/en/road-traffic/',
    license: 'CC BY 4.0',
    attribution: 'Source: Fintraffic / digitraffic.fi, license CC 4.0 BY',
    categories: ['cams', 'weather'],
    auth: 'none',
    spatial: 'Finnisches Straßennetz: rund 800 Kamerastandorte mit zusammen über 2 000 Blickrichtungen',
    temporal: 'Standbild je Blickrichtung etwa alle 10 Minuten, mit Aufnahmezeit (measuredTime)',
    update: 'Standortliste zweimal täglich (laut Fintraffic); Aufnahmezeiten alle 2 Minuten; Bild beim Öffnen',
    history: 'Fintraffic bietet Bilder der letzten 24 Stunden an – von ATLAS nicht genutzt, kein Bildarchiv',
    limits: 'Accept-Encoding: gzip Pflicht; Kennung über Digitraffic-User-Kopfzeile',
    reliability: 'amtlich (Fintraffic); Kameras mit Wartungszustand werden von der Quelle markiert',
    hosts: { 'tie.digitraffic.fi': { minIntervalMs: 0, concurrency: 2 }, 'weathercam.digitraffic.fi': { minIntervalMs: 0, concurrency: 4 } },
  },
  datasets: [
    {
      id: 'fintraffic-weathercams.stations',
      title: 'Straßenwetterkameras Finnland: Standorte',
      nominal: 'PERIODIC',
      ttlMs: 12 * 3600e3, staleOkMs: 14 * 24 * 3600e3, softWaitMs: 2500,
      sourceUrl: `${FI_API}/stations`,
      async load(ctx) {
        const j = await ctx.fetchJson(`${FI_API}/stations`, { headers: FI_HEADERS, timeoutMs: 30_000 });
        if (!Array.isArray(j?.features)) throw new Error('Digitraffic: unerwartete Antwort von /weathercam/v1/stations');
        const stations = {};
        let n = 0, skipped = 0;
        for (const f of j.features) {
          const p = f?.properties ?? {}, g = f?.geometry?.coordinates;
          if (!p.id || !Array.isArray(g) || !Number.isFinite(g[0]) || !Number.isFinite(g[1])) continue;
          const presets = (p.presets ?? []).filter((x) => x?.inCollection && FI_PRESET_RE.test(x.id)).map((x) => x.id);
          if (p.collectionStatus !== 'GATHERING' || !presets.length) { skipped++; continue; }
          stations[p.id] = [+g[0].toFixed(5), +g[1].toFixed(5), String(p.name ?? p.id), presets, p.state ?? null];
          n++;
        }
        if (!n) throw new Error('Digitraffic: keine Kamerastandorte geliefert');
        return { data: { stations, skipped }, dataTime: Date.parse(j.dataUpdatedTime) || null, count: n };
      },
    },
    {
      id: 'fintraffic-weathercams.list',
      title: 'Straßenwetterkameras Finnland: Aufnahmezeiten',
      nominal: 'DELAYED',
      ttlMs: 120_000, refreshMs: 120_000, staleOkMs: 2 * 3600e3, softWaitMs: 2500, persist: false,
      sourceUrl: `${FI_API}/stations/data`,
      async load(ctx) {
        const [data, meta] = await Promise.all([
          ctx.fetchJson(`${FI_API}/stations/data`, { headers: FI_HEADERS, timeoutMs: 30_000 }),
          ctx.dataset('fintraffic-weathercams.stations'),
        ]);
        if (!Array.isArray(data?.stations)) throw new Error('Digitraffic: unerwartete Antwort von /weathercam/v1/stations/data');
        const st = meta?.value?.stations ?? {};
        const times = new Map(data.stations.map((s) => [s.id, new Map((s.presets ?? []).map((p) => [p.id, Date.parse(p.measuredTime)]))]));
        const now = Date.now(), features = [];
        let newest = 0, faulty = 0;
        for (const [id, [lon, lat, name, presets, state]] of Object.entries(st)) {
          const tm = times.get(id) ?? new Map();
          const views = presets.map((v) => { const t = tm.get(v); return { v, img: `https://weathercam.digitraffic.fi/${v}.jpg`, t: Number.isFinite(t) ? t : null, label: `Ansicht ${v.slice(-2)}` }; });
          const tMax = Math.max(0, ...views.map((x) => x.t ?? 0)) || null;
          if (tMax && tMax > newest) newest = tMax;
          if (state && !/^OK/.test(state)) faulty++;
          features.push({ id, lon, lat, title: fiTitle(name), t: tMax, age: ageClass(tMax, now), nViews: views.length, views, state: state && !/^OK/.test(state) ? state : null });
        }
        if (!features.length) throw new Error('Digitraffic: keine Kameras');
        const notes = ['Mehrere Blickrichtungen je Standort; Bildwechsel laut Fintraffic etwa alle 10 Minuten.'];
        if (faulty) notes.push(`${faulty} Standorte meldet Fintraffic mit Wartungs- oder Störungsvermerk.`);
        return { data: { features }, dataTime: newest || Date.parse(data.dataUpdatedTime) || null, count: features.length, note: notes.join(' ') };
      },
    },
  ],
  layers: [{
    id: 'kameras-finnland',
    cat: 'cams',
    title: { de: 'Straßenwetterkameras Finnland (Fintraffic)', en: 'Road-weather cameras Finland (Fintraffic)' },
    desc: {
      de: `Kameras der finnischen Verkehrsbehörde Fintraffic an rund 800 Standorten, meist mit mehreren Blickrichtungen (Fahrbahn, Wetter, Sicht). Etwa alle 10 Minuten ein neues Bild je Richtung, mit Aufnahmezeit laut Quelle. ${PRIVACY_DE} Quelle: Fintraffic / digitraffic.fi, Lizenz CC BY 4.0.`,
      en: `Cameras of the Finnish traffic agency Fintraffic at about 800 sites, mostly with several viewing directions (road surface, weather, visibility). A new picture about every 10 minutes per direction, with its capture time according to the source. ${PRIVACY_EN} Source: Fintraffic / digitraffic.fi, licence CC BY 4.0.`,
    },
    kind: 'points',
    dataset: 'fintraffic-weathercams.list',
    refreshMs: 120_000,
    camera: { hosts: ['weathercam.digitraffic.fi'], refreshMs: 120_000, time: 'header' },
    style: camStyle({ field: 'age', map: AGE_COL, default: AGE_COL.unknown }),
    legend: AGE_LEGEND,
    fields: [...CAM_FIELDS, { key: 'state', de: 'Zustand laut Fintraffic', en: 'State according to Fintraffic', fmt: 'text' }],
    titleField: 'title',
    defaultOn: false,
  }],
};

// ---- Hong Kong: Transport Department via DATA.GOV.HK --------------------------------------------------------------
const HK_LIST = 'https://static.data.gov.hk/td/traffic-snapshot-images/code/Traffic_Camera_Locations_En.xml';
const hongkong = {
  source: {
    id: 'hk-td-cams',
    name: 'Transport Department Hongkong – Verkehrskamera-Standbilder (DATA.GOV.HK)',
    homepage: 'https://data.gov.hk/en-data/dataset/hk-td-tis_2-traffic-snapshot-images',
    license: 'DATA.GOV.HK Terms and Conditions of Use (freie Nutzung mit Quellenangabe)',
    attribution: 'Traffic snapshot images: © Transport Department, Government of the Hong Kong SAR; via DATA.GOV.HK',
    categories: ['cams'],
    auth: 'none',
    spatial: 'Hongkong: Kameras an Hauptstraßen, Tunneln und Brücken',
    temporal: 'Standbild je Kamera, laut Bildserver alle paar Minuten neu',
    update: 'Kameraverzeichnis täglich; Bild beim Öffnen (Aufnahmezeit = Last-Modified des Bildservers)',
    history: 'kein Archiv über diese Schnittstelle und in ATLAS',
    limits: 'keine Schlüsselpflicht',
    reliability: 'amtlich (Transport Department); das Verzeichnis nennt keine Aufnahmezeiten',
    hosts: { 'static.data.gov.hk': { minIntervalMs: 0, concurrency: 2 }, 'tdcctv.data.one.gov.hk': { minIntervalMs: 0, concurrency: 4 } },
  },
  datasets: [{
    id: 'hk-td-cams.list',
    title: 'Verkehrskameras Hongkong: Verzeichnis',
    nominal: 'LIVE',
    ttlMs: 24 * 3600e3, staleOkMs: 30 * 24 * 3600e3, softWaitMs: 2500,
    sourceUrl: HK_LIST,
    async load(ctx) {
      const xml = await ctx.fetchText(HK_LIST, { timeoutMs: 30_000 });
      const root = parseXml(xml);
      const features = [];
      for (const n of xmlFindAll(root, 'image')) {
        const key = xmlText(n, 'key'), url = xmlText(n, 'url');
        const lat = Number(xmlText(n, 'latitude')), lon = Number(xmlText(n, 'longitude'));
        if (!/^[A-Za-z0-9]{2,12}$/.test(key) || !Number.isFinite(lat) || !Number.isFinite(lon) || !httpsOn(url, 'tdcctv.data.one.gov.hk')) continue;
        const desc = xmlText(n, 'description').replace(/\s*\[[A-Za-z0-9]+\]\s*$/, '');
        features.push({ id: key, lon: +lon.toFixed(5), lat: +lat.toFixed(5), title: desc || key, place: [xmlText(n, 'district'), xmlText(n, 'region')].filter(Boolean).join(', ') || null, t: null, age: 'unknown', nViews: 1, views: [{ v: 'main', img: url, t: null }] });
      }
      if (!features.length) throw new Error('DATA.GOV.HK: keine Kameras im Verzeichnis');
      return { data: { features }, dataTime: null, count: features.length, note: 'Das Verzeichnis enthält keine Aufnahmezeiten; sie werden beim Öffnen einer Kamera vom Bildserver gelesen.' };
    },
  }],
  layers: [{
    id: 'kameras-hongkong',
    cat: 'cams',
    title: { de: 'Verkehrskameras Hongkong (Transport Department)', en: 'Traffic cameras Hong Kong (Transport Department)' },
    desc: {
      de: `Standbilder der Verkehrskameras des Transport Department an Hauptstraßen, Tunneln und Brücken. Das Verzeichnis nennt keine Aufnahmezeiten – angezeigt wird die Zeit, zu der der Bildserver das Bild zuletzt erneuert hat. ${PRIVACY_DE} Quelle: Transport Department, HKSAR, über DATA.GOV.HK.`,
      en: `Still pictures of the Transport Department's traffic cameras on main roads, tunnels and bridges. The directory gives no capture times – shown is the time at which the picture server last renewed the picture. ${PRIVACY_EN} Source: Transport Department, HKSAR, via DATA.GOV.HK.`,
    },
    kind: 'points',
    dataset: 'hk-td-cams.list',
    refreshMs: 24 * 3600e3,
    camera: { hosts: ['tdcctv.data.one.gov.hk'], refreshMs: 60_000, time: 'header' },
    style: camStyle(AGE_COL.unknown),
    fields: CAM_FIELDS,
    titleField: 'title',
    defaultOn: false,
  }],
};

// ---- California: Caltrans CCTV (CWWP2), with live video streams -----------------------------------------------------
const CT_DISTRICTS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const CT_URL = (d) => `https://cwwp2.dot.ca.gov/data/d${Number(d)}/cctv/cctvStatusD${d}.json`;
const CT_COL = { video: '#39c5cf', still: '#8b98a5' };
const caltrans = {
  source: {
    id: 'caltrans-cctv',
    name: 'Caltrans – Verkehrskameras (CCTV) des kalifornischen Verkehrsministeriums',
    homepage: 'https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm',
    license: 'gemeinfrei laut Caltrans Conditions of Use („considered in the public domain“); Nutzung der CWWP2-Daten kostenfrei',
    attribution: 'Camera images and video: California Department of Transportation (Caltrans), CWWP2',
    categories: ['cams'],
    auth: 'none',
    spatial: 'Kalifornien: Kameras am staatlichen Highway-Netz in allen 12 Caltrans-Distrikten',
    temporal: 'Standbild je Kamera (Bildwechsel laut Liste meist alle 1–5 Minuten); viele Kameras zusätzlich als Live-Videostrom (HLS)',
    update: 'Kameralisten „as necessary“ (laut Caltrans), von ATLAS alle 6 Stunden gelesen; Bild und Video beim Öffnen',
    history: 'Caltrans: „video footage and still images are neither retained nor archived“ – ATLAS speichert ebenfalls nichts',
    limits: 'keine Schlüsselpflicht; Videoströme erlauben Abruf aus dem Browser (CORS)',
    reliability: 'amtlich (Caltrans); Kameras außer Betrieb werden in der Liste markiert und nicht gezeigt',
    hosts: { 'cwwp2.dot.ca.gov': { minIntervalMs: 0, concurrency: 3 } },
  },
  datasets: [{
    id: 'caltrans-cctv.list',
    title: 'Verkehrskameras Kalifornien: Verzeichnis',
    nominal: 'LIVE',
    ttlMs: 6 * 3600e3, staleOkMs: 30 * 24 * 3600e3, softWaitMs: 4000,
    sourceUrl: CT_URL('07'),
    async load(ctx) {
      const results = await Promise.allSettled(CT_DISTRICTS.map((d) => ctx.fetchJson(CT_URL(d), { timeoutMs: 45_000 })));
      const features = [], failed = [];
      let off = 0;
      results.forEach((r, i) => {
        if (r.status !== 'fulfilled' || !Array.isArray(r.value?.data)) { failed.push(Number(CT_DISTRICTS[i])); return; }
        for (const row of r.value.data) {
          const c = row?.cctv, loc = c?.location ?? {}, st = c?.imageData?.static ?? {};
          const lat = Number(loc.latitude), lon = Number(loc.longitude);
          if (!c || !Number.isFinite(lat) || !Number.isFinite(lon) || lat === 0 || !httpsOn(st.currentImageURL, 'cwwp2.dot.ca.gov')) continue;
          if (c.inService !== 'true') { off++; continue; }
          const hls = c.imageData?.streamingVideoURL;
          const video = typeof hls === 'string' && httpsOn(hls, 'wzmedia.dot.ca.gov') && /\.m3u8$/i.test(new URL(hls).pathname);
          const freq = Number(st.currentImageUpdateFrequency);
          features.push({
            id: `${Number(loc.district)}-${c.index}`, lon: +lon.toFixed(5), lat: +lat.toFixed(5),
            title: String(loc.locationName ?? '').replace(/\s+/g, ' ').trim() || `Caltrans ${loc.district}-${c.index}`,
            place: loc.nearbyPlace || null, road: [loc.route, loc.routeSuffix].filter(Boolean).join('') || null, dir: loc.direction || null,
            freq: Number.isFinite(freq) && freq > 0 ? freq : null, t: null, age: 'unknown', video, hls: video ? hls : null, cls: video ? 'video' : 'still',
            nViews: 1, views: [{ v: 'main', img: st.currentImageURL, t: null }],
          });
        }
      });
      if (!features.length) throw new Error(`Caltrans: keine Kameralisten lesbar (Distrikte ${failed.join(', ') || '–'})`);
      const notes = ['Die Listen enthalten keine Aufnahmezeiten; sie werden beim Öffnen vom Bildserver gelesen.'];
      if (off) notes.push(`${off} Kameras laut Caltrans außer Betrieb – nicht angezeigt.`);
      if (failed.length) notes.push(`Distrikte ${failed.join(', ')} derzeit nicht abrufbar.`);
      return { data: { features }, dataTime: null, count: features.length, note: notes.join(' ') };
    },
  }],
  layers: [{
    id: 'kameras-kalifornien',
    cat: 'cams',
    title: { de: 'Verkehrskameras Kalifornien (Caltrans, mit Live-Video)', en: 'Traffic cameras California (Caltrans, with live video)' },
    desc: {
      de: `Kameras am kalifornischen Highway-Netz. Jede Kamera zeigt ihr neuestes Standbild; viele bieten zusätzlich einen Live-Videostrom, den der Browser direkt vom Caltrans-Server abspielt (übliche Verzögerung einige Sekunden bis etwa eine halbe Minute). ${PRIVACY_DE} Quelle: Caltrans (CWWP2), gemeinfrei laut Caltrans.`,
      en: `Cameras on California's state highway network. Each camera shows its newest still picture; many also offer a live video stream that the browser plays directly from the Caltrans server (usual delay a few seconds up to about half a minute). ${PRIVACY_EN} Source: Caltrans (CWWP2), public domain according to Caltrans.`,
    },
    kind: 'points',
    dataset: 'caltrans-cctv.list',
    refreshMs: 6 * 3600e3,
    camera: { hosts: ['cwwp2.dot.ca.gov'], refreshMs: 60_000, time: 'header', video: { hosts: ['wzmedia.dot.ca.gov'] } },
    style: camStyle({ field: 'cls', map: CT_COL, default: CT_COL.still }),
    legend: { type: 'classes', title: { de: 'Angebot der Kamera', en: 'What the camera offers' }, items: [
      { color: CT_COL.video, de: 'Standbild und Live-Video', en: 'Still picture and live video' }, { color: CT_COL.still, de: 'nur Standbild', en: 'Still picture only' },
    ] },
    fields: CAM_FIELDS,
    titleField: 'title',
    defaultOn: false,
  }],
};

export const sources = [singapore, finland, hongkong, caltrans];
