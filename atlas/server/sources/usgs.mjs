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
