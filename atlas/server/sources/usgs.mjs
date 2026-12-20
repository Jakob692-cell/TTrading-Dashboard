// USGS Earthquake Hazards Program — real-time GeoJSON feeds + FDSN event service (historical queries).
export const source = {
  id: 'usgs',
  name: 'USGS Earthquake Hazards Program',
  homepage: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php',
  license: 'Public domain (U.S. Geological Survey)',
  categories: ['natural'],
  auth: 'none',
  spatial: 'Punktereignisse, global',
  temporal: 'Ereignisse (Sekunden)',
  update: 'Feeds jede Minute',
  history: 'ab 1900 (FDSN Event Service, global vollständig ab ca. M5 seit den 1970ern)',
  limits: 'Feeds: Abruf höchstens 1×/Minute sinnvoll; FDSN: max. 20.000 Ereignisse je Abfrage',
  reliability: 'hoch (amtliche Primärquelle)',
};

const FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary';
const FDSN = 'https://earthquake.usgs.gov/fdsnws/event/1/query';

function normalize(fc) {
  const features = [];
  for (const f of fc.features ?? []) {
    const p = f.properties ?? {}, g = f.geometry?.coordinates;
    if (!g || p.mag == null || !Number.isFinite(g[0]) || !Number.isFinite(g[1])) continue;
    if (p.type && p.type !== 'earthquake') continue;
    features.push({
      id: f.id,
      lon: +g[0].toFixed(4), lat: +g[1].toFixed(4), depth: g[2] != null ? +(+g[2]).toFixed(1) : null,
      t: p.time, mag: +(+p.mag).toFixed(2), magType: p.magType ?? null,
      title: p.place ?? 'Unbekannter Ort',
      felt: p.felt ?? null, mmi: p.mmi ?? null, cdi: p.cdi ?? null,
      alert: p.alert ?? null, tsunami: p.tsunami ? 1 : 0, sig: p.sig ?? null,
      status: p.status ?? null, url: p.url ?? null, net: p.net ?? null,
    });
  }
  features.sort((a, b) => b.t - a.t);
  return features;
}

export const datasets = [
  {
    id: 'usgs.quakes',
    title: 'Erdbeben (aktuell)',
    nominal: 'LIVE',
    ttlMs: 60_000,
    refreshMs: 60_000,
    unit: 'Magnitude',
    params: {
      window: { default: 'day', enum: ['hour', 'day', 'week', 'month'] },
      minmag: { default: '2.5', enum: ['all', '1.0', '2.5', '4.5', 'significant'] },
    },
    always: true,
    alwaysParams: { window: 'week', minmag: '4.5' },
    async load(ctx, p) {
      const fc = await ctx.fetchJson(`${FEED}/${p.minmag}_${p.window}.geojson`);
      const features = normalize(fc);
      return { data: { features }, dataTime: fc.metadata?.generated ?? Date.now(), count: features.length };
    },
  },
  {
    id: 'usgs.quakes.query',
    title: 'Erdbeben (historische Abfrage)',
    nominal: 'HISTORICAL',
    ttlMs: 24 * 3600e3,
    unit: 'Magnitude',
    params: {
      start: { pattern: /^\d{4}-\d{2}-\d{2}$/ },
      end: { pattern: /^\d{4}-\d{2}-\d{2}$/ },
      minmag: { default: '6', type: 'number', min: 4, max: 9.5 },
    },
    async load(ctx, p) {
      const url = `${FDSN}?format=geojson&starttime=${p.start}&endtime=${p.end}&minmagnitude=${p.minmag}&orderby=time&limit=20000&eventtype=earthquake`;
      const fc = await ctx.fetchJson(url, { timeoutMs: 60_000 });
      const features = normalize(fc);
      return { data: { features }, dataTime: Date.parse(p.end), count: features.length };
    },
  },
];

const DEPTH_STOPS = [[0, '#ffd166'], [35, '#ffa64d'], [70, '#ff7a3d'], [300, '#ff4d3d'], [700, '#b0306a']];
export const layers = [{
  id: 'earthquakes', cat: 'natural',
  title: { de: 'Erdbeben', en: 'Earthquakes' },
  desc: {
    de: 'Erdbeben aus dem Echtzeitkatalog des U.S. Geological Survey. Kreisgröße = Magnitude, Farbe = Herdtiefe; Beben der letzten zwei Stunden pulsieren. Der Katalog wird minütlich neu veröffentlicht; kleine Beben außerhalb der USA fehlen häufig.',
    en: 'Earthquakes from the U.S. Geological Survey real-time catalogue. Circle size = magnitude, colour = focal depth; events of the last two hours pulse. The feed is republished every minute; small events outside the US are often missing.',
  },
  kind: 'points', dataset: 'usgs.quakes', defaultOn: true, z: 50,
  options: [
    { key: 'window', de: 'Zeitraum', en: 'Period', type: 'select', param: true, default: 'week', choices: [{ v: 'hour', de: 'letzte Stunde', en: 'past hour' }, { v: 'day', de: 'letzte 24 Stunden', en: 'past 24 hours' }, { v: 'week', de: 'letzte 7 Tage', en: 'past 7 days' }, { v: 'month', de: 'letzte 30 Tage', en: 'past 30 days' }] },
    { key: 'minmag', de: 'Mindestmagnitude', en: 'Minimum magnitude', type: 'select', param: true, default: '2.5', choices: [{ v: 'all', de: 'alle', en: 'all' }, { v: '1.0', de: 'M 1.0+', en: 'M 1.0+' }, { v: '2.5', de: 'M 2.5+', en: 'M 2.5+' }, { v: '4.5', de: 'M 4.5+', en: 'M 4.5+' }, { v: 'significant', de: 'nur bedeutende', en: 'significant only' }] },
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
    { key: 'felt', de: 'Wahrnehmungsmeldungen', en: 'Felt reports', fmt: 'int' },
    { key: 'mmi', de: 'Max. Intensität (ShakeMap, MMI)', en: 'Max. intensity (ShakeMap, MMI)', fmt: '0.0' },
    { key: 'alert', de: 'PAGER-Warnstufe', en: 'PAGER alert level', fmt: 'text' },
    { key: 'tsunami', de: 'Tsunami-Hinweis', en: 'Tsunami flag', fmt: 'bool' },
    { key: 'sig', de: 'Signifikanz (0–1000+)', en: 'Significance (0–1000+)', fmt: 'int' },
    { key: 'status', de: 'Prüfstatus', en: 'Review status', fmt: 'text' },
    { key: 'net', de: 'Meldendes Netz', en: 'Reporting network', fmt: 'text' },
  ],
  titleField: 'title', linkField: 'url', timeField: 't',
}];
