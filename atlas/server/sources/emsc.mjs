// EMSC (European-Mediterranean Seismological Centre) — earthquake catalogue via the FDSN event web service of SeismicPortal.
// Feature fields follow server/sources/usgs.mjs (id, lon, lat, depth, t, mag, magType, title, url) so both catalogues can be compared.
export const source = {
  id: 'emsc',
  name: 'EMSC – European-Mediterranean Seismological Centre (SeismicPortal)',
  homepage: 'https://www.seismicportal.eu/',
  license: 'CC BY 4.0 (laut SeismicPortal, Seite des FDSN-Ereignisdienstes)',
  attribution: 'EMSC-CSEM / SeismicPortal (https://www.seismicportal.eu), CC BY 4.0',
  categories: ['natural'],
  auth: 'none',
  spatial: 'weltweit, dichteste Abdeckung in Europa und im Mittelmeerraum',
  temporal: 'Einzelereignisse, wenige Minuten nach dem Beben; Werte werden nachträglich überarbeitet',
  update: 'laufend',
  history: 'Katalog ab 1998 über denselben Dienst abfragbar (hier bis 30 Tage)',
  limits: 'keine dokumentierten; hier höchstens 1 Abruf je 3 Minuten und Abfrage, höchstens 2000 Ereignisse je Abruf',
  reliability: 'hoch; erste Meldungen sind automatische Lösungen und können sich ändern',
  hosts: { 'www.seismicportal.eu': { minIntervalMs: 2000, concurrency: 1 } },
};

const FDSN = 'https://www.seismicportal.eu/fdsnws/event/1/query';
const LIMIT = 2000;
const WINDOW_H = { hour: 1, day: 24, week: 168, month: 720 };
const EUROPE = { minlat: 27, maxlat: 72, minlon: -32, maxlon: 45 };
const SMALL = new Set(['of', 'the', 'and', 'near', 'off', 'to', 'in']);
/** "NEAR EAST COAST OF HONSHU, JAPAN" → "Near East Coast of Honshu, Japan" */
const nice = (s) => String(s).toLowerCase().replace(/[a-zà-ÿ]+/g, (w, i) => (i > 0 && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1)));
const time = (s) => { if (!s) return null; const t = Date.parse(/(z|[+-]\d\d:?\d\d)$/i.test(s) ? s : `${s}Z`); return Number.isFinite(t) ? t : null; };

export const datasets = [
  {
    id: 'emsc.quakes',
    title: 'Erdbeben (EMSC, aktuell)',
    nominal: 'LIVE',
    ttlMs: 3 * 60e3,
    refreshMs: 3 * 60e3,
    staleOkMs: 6 * 3600e3,
    unit: 'Magnitude',
    sourceUrl: `${FDSN}?format=json`,
    params: {
      window: { default: 'day', enum: ['hour', 'day', 'week', 'month'] },
      minmag: { default: '2.5', enum: ['all', '1.0', '2.5', '4.5', '6.0'] },
      region: { default: 'world', enum: ['world', 'europe'] },
    },
    async load(ctx, p) {
      const now = Date.now(), start = new Date(now - WINDOW_H[p.window] * 3600e3).toISOString().slice(0, 19);
      let url = `${FDSN}?format=json&orderby=time&limit=${LIMIT}&starttime=${start}`;
      if (p.minmag !== 'all') url += `&minmag=${p.minmag}`;
      if (p.region === 'europe') url += Object.entries(EUROPE).map(([k, v]) => `&${k}=${v}`).join('');
      // FDSN services answer 204 (no content) when nothing matches
      const r = await ctx.fetchUp(url, { as: 'text', timeoutMs: 45_000, okStatuses: [200, 204] });
      const fc = r.status === 204 || !r.data ? { features: [] } : JSON.parse(r.data);
      const features = [];
      let other = 0;
      for (const f of fc.features ?? []) {
        const q = f.properties ?? {}, lon = Number(q.lon ?? f.geometry?.coordinates?.[0]), lat = Number(q.lat ?? f.geometry?.coordinates?.[1]), t = time(q.time);
        if (!Number.isFinite(lon) || !Number.isFinite(lat) || q.mag == null || !Number.isFinite(Number(q.mag)) || !t) continue;
        if (q.evtype && q.evtype !== 'ke' && q.evtype !== 'se') { other++; continue; } // only known/suspected earthquakes
        const unid = q.unid ?? f.id;
        features.push({
          id: `emsc-${unid}`, lon: +lon.toFixed(4), lat: +lat.toFixed(4), depth: q.depth != null && Number.isFinite(Number(q.depth)) ? +Math.abs(Number(q.depth)).toFixed(1) : null,
          t, mag: +Number(q.mag).toFixed(2), magType: q.magtype ?? null, title: q.flynn_region ? nice(q.flynn_region) : 'Unbekannter Ort',
          net: q.auth ?? null, updated: time(q.lastupdate), suspected: q.evtype === 'se' ? 1 : 0,
          url: unid ? `https://www.seismicportal.eu/eventdetails.html?unid=${encodeURIComponent(unid)}` : null,
        });
      }
      features.sort((a, b) => b.t - a.t);
      const truncated = (fc.features?.length ?? 0) >= LIMIT;
      return {
        data: { features, truncated, newest: features[0]?.t ?? null, oldest: features[features.length - 1]?.t ?? null },
        dataTime: now, count: features.length,
        note: `Katalogabfrage zum Abrufzeitpunkt (Datenbankstand), erste Meldungen sind automatische Lösungen.${truncated ? ` Auf die neuesten ${LIMIT} Ereignisse begrenzt – der gewählte Zeitraum ist nicht vollständig abgedeckt.` : ''}${other ? ` ${other} Nicht-Erdbeben-Ereignisse (z. B. Sprengungen) ausgelassen.` : ''}`,
      };
    },
  },
];

const DEPTH_STOPS = [[0, '#ffd166'], [35, '#ffa64d'], [70, '#ff7a3d'], [300, '#ff4d3d'], [700, '#b0306a']]; // same ramp as the USGS layer

export const layers = [
  {
    id: 'emsc-erdbeben', cat: 'natural',
    title: { de: 'Erdbeben – EMSC (Europa/Mittelmeer, weltweit)', en: 'Earthquakes – EMSC (Euro-Med, worldwide)' },
    desc: {
      de: 'Erdbeben aus dem Katalog des Europäisch-Mediterranen Seismologischen Zentrums (EMSC). Ergänzt den USGS-Katalog vor allem um kleinere Beben in Europa und im Mittelmeerraum. Kreisgröße = Magnitude, Farbe = Herdtiefe; Beben der letzten zwei Stunden pulsieren. Erste Meldungen sind automatisch bestimmt und können sich ändern.',
      en: 'Earthquakes from the catalogue of the European-Mediterranean Seismological Centre (EMSC). Complements the USGS catalogue especially with smaller events in Europe and the Mediterranean. Circle size = magnitude, colour = focal depth; events of the last two hours pulse. First reports are automatic solutions and may change.',
    },
    kind: 'points', dataset: 'emsc.quakes', params: { window: 'day', minmag: '2.5', region: 'world' },
    options: [
      { key: 'window', de: 'Zeitraum', en: 'Period', type: 'select', param: true, default: 'day', choices: [{ v: 'hour', de: 'letzte Stunde', en: 'past hour' }, { v: 'day', de: 'letzte 24 Stunden', en: 'past 24 hours' }, { v: 'week', de: 'letzte 7 Tage', en: 'past 7 days' }, { v: 'month', de: 'letzte 30 Tage', en: 'past 30 days' }] },
      { key: 'minmag', de: 'Mindestmagnitude', en: 'Minimum magnitude', type: 'select', param: true, default: '2.5', choices: [{ v: 'all', de: 'alle', en: 'all' }, { v: '1.0', de: 'M 1.0+', en: 'M 1.0+' }, { v: '2.5', de: 'M 2.5+', en: 'M 2.5+' }, { v: '4.5', de: 'M 4.5+', en: 'M 4.5+' }, { v: '6.0', de: 'M 6.0+', en: 'M 6.0+' }] },
      { key: 'region', de: 'Gebiet', en: 'Region', type: 'select', param: true, default: 'world', choices: [{ v: 'world', de: 'weltweit', en: 'worldwide' }, { v: 'europe', de: 'Europa und Mittelmeerraum', en: 'Europe and Mediterranean' }] },
    ],
    style: {
      shape: 'circle', opacity: 0.88,
      color: { field: 'depth', stops: DEPTH_STOPS },
      size: { field: 'mag', stops: [[0, 1.6], [3, 3], [5, 6.5], [6, 10], [7, 15], [8, 21], [9, 28]] },
      pulse: { field: 't', withinMs: 2 * 3600e3 }, fade: { field: 't', overMs: 30 * 24 * 3600e3, min: 0.4 },
    },
    legend: [
      { type: 'ramp', title: { de: 'Herdtiefe', en: 'Focal depth' }, unit: 'km', stops: DEPTH_STOPS },
      { type: 'sizes', title: { de: 'Magnitude', en: 'Magnitude' }, items: [{ size: 3, de: 'M 3', en: 'M 3' }, { size: 6.5, de: 'M 5', en: 'M 5' }, { size: 15, de: 'M 7', en: 'M 7' }] },
    ],
    fields: [
      { key: 'mag', de: 'Magnitude', en: 'Magnitude', fmt: '0.0' },
      { key: 'magType', de: 'Magnitudentyp', en: 'Magnitude type', fmt: 'text' },
      { key: 'depth', de: 'Herdtiefe', en: 'Depth', unit: 'km', fmt: '0.0' },
      { key: 't', de: 'Zeitpunkt', en: 'Origin time', fmt: 'datetime' },
      { key: 'net', de: 'Meldende Stelle', en: 'Reporting agency', fmt: 'text' },
      { key: 'suspected', de: 'Nur vermutetes Beben', en: 'Suspected event only', fmt: 'bool' },
      { key: 'updated', de: 'Zuletzt überarbeitet', en: 'Last updated', fmt: 'datetime' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
];
