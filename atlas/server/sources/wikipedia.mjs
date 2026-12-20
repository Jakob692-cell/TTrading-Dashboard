// Wikipedia (Wikimedia Foundation) – Wissens-Kontext: Kurzfassung eines Artikels, „Was geschah am …“, Artikel in der
// Umgebung eines Punktes und Titelsuche. Schlüssellos.
// Lizenz: Artikeltexte CC BY-SA 4.0 (Namensnennung „Wikipedia“ + Link zum Artikel, Weitergabe unter gleichen Bedingungen);
// Vorschaubilder stehen unter der Lizenz der jeweiligen Datei (Wikimedia Commons) – hier wird nur die Bild-URL durchgereicht.
// User-Agent-Richtlinie (https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy): verlangt
// eine aussagekräftige Kennung mit Kontaktmöglichkeit. Die zentrale ATLAS-Kennung wird angenommen (live geprüft, HTTP 200),
// enthält aber keine Kontaktangabe; Anfragen laufen daher im niedrigen Kontingent. Auf geteilten Cloud-Adressen antwortet
// die API häufig mit HTTP 429 – das wird als „vorübergehend nicht verfügbar“ gemeldet, nicht als leeres Ergebnis.
// Sparsam: höchstens eine Anfrage gleichzeitig je Sprachversion, lange Zwischenspeicherung.

export const source = {
  id: 'wiki',
  name: 'Wikipedia',
  homepage: 'https://www.wikipedia.org/',
  license: 'Texte: CC BY-SA 4.0 (Namensnennung „Wikipedia“ mit Link zum Artikel); Vorschaubilder: Lizenz der jeweiligen Datei (Wikimedia Commons)',
  attribution: 'Wikipedia (https://www.wikipedia.org/), CC BY-SA 4.0',
  categories: ['base'],
  auth: 'none',
  spatial: 'global (Artikel mit Koordinaten)',
  temporal: 'laufend von Freiwilligen bearbeitet',
  update: 'fortlaufend; hier 1–24 Stunden zwischengespeichert',
  history: 'aktueller Artikelstand; „Was geschah am …“ für jeden Kalendertag',
  limits: 'ohne Kontaktangabe im User-Agent niedriges Kontingent (HTTP 429 bei Überschreitung); höchstens 3 gleichzeitige Anfragen laut Richtlinie – hier 1 je Sprachversion',
  reliability: 'mittel: frei bearbeitbare Enzyklopädie, Qualität je Artikel unterschiedlich',
  hosts: {
    'de.wikipedia.org': { minIntervalMs: 1000, concurrency: 1 },
    'en.wikipedia.org': { minIntervalMs: 1000, concurrency: 1 },
  },
};

const LANG = { default: 'de', enum: ['de', 'en'] };
const base = (lang) => `https://${lang}.wikipedia.org`;
const articleUrl = (lang, title) => `${base(lang)}/wiki/${encodeURIComponent(String(title).replace(/ /g, '_')).replace(/%2F/g, '/').replace(/%3A/g, ':').replace(/%2C/g, ',')}`;
const r4 = (v) => +(+v).toFixed(4);
const thumbUrl = (u) => (typeof u === 'string' && u ? (u.startsWith('//') ? `https:${u}` : u) : null);

/** Abruf mit sauberer Meldung bei Kontingentüberschreitung */
async function wikiGet(ctx, url, opts = {}) {
  try {
    return await ctx.fetchUp(url, { timeoutMs: 20_000, retries: 1, ...opts, headers: { Accept: 'application/json', ...(opts.headers ?? {}) } });
  } catch (e) {
    if (e?.status === 429) {
      const err = new Error('Wikipedia-API vorübergehend nicht verfügbar (HTTP 429: Anfragekontingent der Netzadresse erschöpft) – später erneut versuchen');
      err.status = 429;
      throw err;
    }
    throw e;
  }
}

function haversineM(lat1, lon1, lat2, lon2) {
  const k = Math.PI / 180, a = Math.sin((lat2 - lat1) * k / 2) ** 2 + Math.cos(lat1 * k) * Math.cos(lat2 * k) * Math.sin((lon2 - lon1) * k / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(a)));
}

export const datasets = [
  {
    id: 'wiki.summary',
    title: 'Wikipedia: Kurzfassung eines Artikels',
    nominal: 'PERIODIC',
    ttlMs: 24 * 3600e3,
    staleOkMs: 30 * 24 * 3600e3,
    sourceUrl: 'https://en.wikipedia.org/api/rest_v1/',
    params: {
      title: { pattern: /^[^\u0000-\u001f#<>[\]{}|]{1,200}$/ },
      lang: LANG,
    },
    async load(ctx, p) {
      const title = String(p.title).trim().replace(/\s+/g, '_');
      const r = await wikiGet(ctx, `${base(p.lang)}/api/rest_v1/page/summary/${encodeURIComponent(title)}?redirect=true`, { okStatuses: [200, 404] });
      if (r.status === 404 || !r.data?.title) {
        return { data: { found: false, title: p.title, lang: p.lang }, dataTime: Date.now(), count: 0, note: `Kein Wikipedia-Artikel „${p.title}“ (${p.lang}) gefunden` };
      }
      const j = r.data;
      const edited = Date.parse(j.timestamp);
      const data = {
        found: true, lang: p.lang, title: j.titles?.normalized ?? j.title, type: j.type ?? null,
        description: j.description ?? null, extract: j.extract ?? null,
        thumbnail: thumbUrl(j.thumbnail?.source), thumbnailWidth: j.thumbnail?.width ?? null, thumbnailHeight: j.thumbnail?.height ?? null,
        lon: Number.isFinite(j.coordinates?.lon) ? r4(j.coordinates.lon) : null, lat: Number.isFinite(j.coordinates?.lat) ? r4(j.coordinates.lat) : null,
        url: j.content_urls?.desktop?.page ?? articleUrl(p.lang, j.title), wikidata: j.wikibase_item ?? null,
        edited: Number.isFinite(edited) ? edited : null,
        attribution: 'Wikipedia, CC BY-SA 4.0',
      };
      return {
        data, dataTime: Number.isFinite(edited) ? edited : Date.now(), count: 1,
        note: j.type === 'disambiguation' ? 'Begriffsklärungsseite – der Titel ist mehrdeutig' : 'Text: Wikipedia, CC BY-SA 4.0; Stand = letzte Bearbeitung des Artikels',
      };
    },
  },
  {
    id: 'wiki.onthisday',
    title: 'Wikipedia: Was geschah am … (Ereignisse eines Kalendertags)',
    nominal: 'HISTORICAL',
    ttlMs: 6 * 3600e3,
    staleOkMs: 7 * 24 * 3600e3,
    sourceUrl: 'https://en.wikipedia.org/api/rest_v1/#/Feed',
    params: {
      lang: LANG,
      mmdd: { default: 'today', pattern: /^(today|(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01]))$/ },
    },
    async load(ctx, p) {
      const now = new Date();
      const mm = p.mmdd === 'today' ? String(now.getUTCMonth() + 1).padStart(2, '0') : p.mmdd.slice(0, 2);
      const dd = p.mmdd === 'today' ? String(now.getUTCDate()).padStart(2, '0') : p.mmdd.slice(2, 4);
      const r = await wikiGet(ctx, `${base(p.lang)}/api/rest_v1/feed/onthisday/events/${mm}/${dd}`, { maxBytes: 8e6 });
      const events = [], features = [];
      for (const e of r.data?.events ?? []) {
        const text = String(e.text ?? '').replace(/\s+/g, ' ').trim();
        if (!text) continue;
        const year = Number.isFinite(e.year) ? e.year : null;
        const pages = [];
        for (const pg of (e.pages ?? []).slice(0, 6)) {
          const title = pg.titles?.normalized ?? String(pg.title ?? '').replace(/_/g, ' ');
          const url = pg.content_urls?.desktop?.page ?? articleUrl(p.lang, title);
          const lon = Number.isFinite(pg.coordinates?.lon) ? r4(pg.coordinates.lon) : null, lat = Number.isFinite(pg.coordinates?.lat) ? r4(pg.coordinates.lat) : null;
          pages.push({ title, description: pg.description ?? null, url, lon, lat });
          if (lon !== null && lat !== null) {
            features.push({ id: `${year}:${pg.pageid ?? title}`, lon, lat, title, year, text: text.length > 400 ? `${text.slice(0, 397)}…` : text, description: pg.description ?? null, url, thumbnail: thumbUrl(pg.thumbnail?.source) });
          }
        }
        events.push({ year, text, pages });
      }
      events.sort((a, b) => (b.year ?? -1e9) - (a.year ?? -1e9));
      return {
        data: { lang: p.lang, month: +mm, day: +dd, events, features },
        dataTime: Date.now(), count: events.length,
        note: `Historische Ereignisse zum ${+dd}.${+mm}. laut Wikipedia (${p.lang}); ${features.length} verlinkte Artikel mit Koordinaten. Der Punkt zeigt den verlinkten Artikel, nicht zwingend den Ort des Ereignisses. Text: Wikipedia, CC BY-SA 4.0`,
        extra: { located: features.length },
      };
    },
  },
  {
    id: 'wiki.geosearch',
    title: 'Wikipedia: Artikel in der Umgebung eines Punktes',
    nominal: 'PERIODIC',
    ttlMs: 24 * 3600e3,
    staleOkMs: 30 * 24 * 3600e3,
    sourceUrl: 'https://www.mediawiki.org/wiki/Extension:GeoData#API',
    params: {
      lat: { type: 'number', min: -90, max: 90, round: 0.02 },       // Raster ≈ 2 km: nahe beieinanderliegende Abfragen teilen sich den Zwischenspeicher
      lon: { type: 'number', min: -180, max: 180, round: 0.02 },
      radius: { type: 'number', default: 10000, min: 10, max: 10000 },
      lang: LANG,
    },
    async load(ctx, p) {
      const lat = +(+p.lat).toFixed(4), lon = +(+p.lon).toFixed(4), radius = Math.round(+p.radius);
      const q = new URLSearchParams({
        action: 'query', format: 'json', formatversion: '2', generator: 'geosearch', ggscoord: `${lat}|${lon}`, ggsradius: String(radius), ggslimit: '50',
        prop: 'coordinates|description|pageimages', colimit: '50', piprop: 'thumbnail', pithumbsize: '160', pilimit: '50',
      });
      const r = await wikiGet(ctx, `${base(p.lang)}/w/api.php?${q}`);
      if (r.data?.error) throw new Error(`Wikipedia-API: ${r.data.error.info ?? r.data.error.code ?? 'Fehler'}`);
      const features = [];
      for (const pg of r.data?.query?.pages ?? []) {
        const c = (pg.coordinates ?? []).find((x) => x.primary) ?? pg.coordinates?.[0];
        if (!c || !Number.isFinite(c.lat) || !Number.isFinite(c.lon) || (c.globe && c.globe !== 'earth')) continue;
        features.push({
          id: `${p.lang}:${pg.pageid}`, lon: r4(c.lon), lat: r4(c.lat), title: pg.title, description: pg.description ?? null,
          dist: Math.round(haversineM(lat, lon, c.lat, c.lon)), url: articleUrl(p.lang, pg.title), thumbnail: thumbUrl(pg.thumbnail?.source), lang: p.lang,
        });
      }
      features.sort((a, b) => a.dist - b.dist);
      return {
        data: { features }, dataTime: Date.now(), count: features.length,
        note: `Wikipedia-Artikel (${p.lang}) mit Koordinaten im Umkreis von ${radius >= 1000 ? `${+(radius / 1000).toFixed(1)} km` : `${radius} m`} um ${lat}°, ${lon}° (höchstens 50, Suchmittelpunkt auf 0,02° gerundet); Stand = Abrufzeitpunkt. Text: Wikipedia, CC BY-SA 4.0`,
        extra: { center: { lat, lon }, radius, truncated: Boolean(r.data?.continue) },
      };
    },
  },
  {
    id: 'wiki.search',
    title: 'Wikipedia: Titelsuche',
    nominal: 'PERIODIC',
    ttlMs: 6 * 3600e3,
    staleOkMs: 7 * 24 * 3600e3,
    sourceUrl: 'https://www.mediawiki.org/wiki/API:REST_API/Reference#Search_titles',
    params: {
      q: { pattern: /^[^\u0000-\u001f<>[\]{}|]{2,100}$/ },
      lang: LANG,
    },
    async load(ctx, p) {
      const r = await wikiGet(ctx, `${base(p.lang)}/w/rest.php/v1/search/title?q=${encodeURIComponent(String(p.q).trim())}&limit=8`);
      const rows = (r.data?.pages ?? []).map((pg) => ({
        title: pg.title, description: pg.description ?? null, url: articleUrl(p.lang, pg.key ?? pg.title), thumbnail: thumbUrl(pg.thumbnail?.url), lang: p.lang,
      }));
      return {
        data: { rows, columns: [{ key: 'title', de: 'Artikel', en: 'Article' }, { key: 'description', de: 'Kurzbeschreibung', en: 'Short description' }, { key: 'url', de: 'Link', en: 'Link' }] },
        dataTime: Date.now(), count: rows.length,
        note: `Titelsuche in Wikipedia (${p.lang}); Stand = Abrufzeitpunkt`,
      };
    },
  },
];

export const layers = [{
  id: 'wiki-umgebung',
  cat: 'base',
  title: { de: 'Wikipedia-Artikel in der Umgebung', en: 'Wikipedia articles nearby' },
  desc: {
    de: 'Wikipedia-Artikel mit Koordinaten im Umkreis von 10 km um die Bildmitte (höchstens 50, nächstgelegene zuerst). Zum Nutzen heranzoomen; die Ebene fragt beim Verschieben der Karte neu ab. Inhalte stammen aus der frei bearbeitbaren Wikipedia (CC BY-SA 4.0) – Koordinaten und Texte können fehlerhaft sein. Bei erschöpftem Anfragekontingent meldet die Quelle „nicht verfügbar“.',
    en: 'Wikipedia articles with coordinates within 10 km of the view centre (at most 50, nearest first). Zoom in to use; the layer re-queries when the map is moved. Content comes from the freely editable Wikipedia (CC BY-SA 4.0) – coordinates and texts may be wrong. When the request quota is exhausted the source reports "unavailable".',
  },
  kind: 'points',
  dataset: 'wiki.geosearch',
  follow: 'camera',
  params: { lat: 50, lon: 10, radius: 10000, lang: 'de' },   // lat/lon sind Platzhalter: der Client setzt die Bildmitte ein
  maxZoomKm: 150,
  options: [
    { key: 'lang', de: 'Sprachversion', en: 'Language edition', type: 'select', param: true, default: 'de', choices: [{ v: 'de', de: 'Deutsch', en: 'German' }, { v: 'en', de: 'Englisch', en: 'English' }] },
  ],
  style: { shape: 'square', size: 5, opacity: 0.9, color: '#c9d1d9', label: { field: 'title', max: 28, maxKm: 40 } },
  legend: { type: 'classes', title: { de: 'Wikipedia', en: 'Wikipedia' }, items: [{ color: '#c9d1d9', de: 'Artikel mit Koordinaten (CC BY-SA 4.0)', en: 'Article with coordinates (CC BY-SA 4.0)' }] },
  fields: [
    { key: 'description', de: 'Kurzbeschreibung', en: 'Short description', fmt: 'text' },
    { key: 'dist', de: 'Entfernung zum Suchmittelpunkt (≈ Bildmitte)', en: 'Distance from search centre (≈ view centre)', unit: 'm', fmt: 'int' },
    { key: 'lang', de: 'Sprachversion', en: 'Language edition', fmt: 'text' },
    { key: 'url', de: 'Artikel (Quelle: Wikipedia)', en: 'Article (source: Wikipedia)', fmt: 'url' },
  ],
  titleField: 'title', linkField: 'url',
  defaultOn: false,
}];
