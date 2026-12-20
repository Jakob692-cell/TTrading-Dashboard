// NASA EONET v3 — Earth Observatory Natural Event Tracker (curated natural events with sources).
export const source = {
  id: 'eonet',
  name: 'NASA EONET (Earth Observatory Natural Event Tracker)',
  homepage: 'https://eonet.gsfc.nasa.gov/',
  license: 'NASA Open Data (keine Einschränkungen, Quellenangabe erbeten)',
  categories: ['natural'],
  auth: 'none',
  spatial: 'Punkte / Zugbahnen, global',
  temporal: 'Ereignisse mit Verlauf',
  update: 'mehrmals täglich',
  history: 'ab 2015 (status=all)',
  limits: 'keine dokumentierten; moderat abfragen',
  reliability: 'hoch (kuratiert aus IRWIN, GDACS, SIVolcano, JTWC u. a.)',
};

export const EONET_CATEGORIES = {
  wildfires: 'Waldbrände', volcanoes: 'Vulkane', severeStorms: 'Schwere Stürme', seaLakeIce: 'Meer-/Seeeis',
  floods: 'Überschwemmungen', drought: 'Dürre', dustHaze: 'Staub/Dunst', earthquakes: 'Erdbeben',
  landslides: 'Erdrutsche', manmade: 'Menschengemacht', snow: 'Schnee', tempExtremes: 'Temperaturextreme',
  waterColor: 'Wasserfärbung',
};

export const datasets = [
  {
    id: 'eonet.events',
    title: 'Naturereignisse (EONET)',
    nominal: 'DELAYED',
    ttlMs: 15 * 60e3,
    refreshMs: 15 * 60e3,
    always: true,
    params: { days: { default: '30', enum: ['7', '30', '90', '365'] } },
    async load(ctx, p) {
      const j = await ctx.fetchJson(`https://eonet.gsfc.nasa.gov/api/v3/events?status=all&days=${p.days}`, { timeoutMs: 45_000 });
      const features = [];
      for (const e of j.events ?? []) {
        const geoms = (e.geometry ?? []).filter((g) => g.type === 'Point' && Array.isArray(g.coordinates));
        if (!geoms.length) continue;
        geoms.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
        const last = geoms[geoms.length - 1];
        const cat = e.categories?.[0]?.id ?? 'other';
        features.push({
          id: e.id,
          lon: +last.coordinates[0].toFixed(4), lat: +last.coordinates[1].toFixed(4),
          t: Date.parse(last.date), t0: Date.parse(geoms[0].date),
          title: e.title, cat, catTitle: EONET_CATEGORIES[cat] ?? e.categories?.[0]?.title ?? cat,
          closed: e.closed ? Date.parse(e.closed) : null,
          mag: last.magnitudeValue ?? null, magUnit: last.magnitudeUnit ?? null,
          track: geoms.length > 1 ? geoms.map((g) => [+g.coordinates[0].toFixed(3), +g.coordinates[1].toFixed(3), Date.parse(g.date), g.magnitudeValue ?? null]) : null,
          sources: (e.sources ?? []).map((s) => ({ id: s.id, url: s.url })),
          url: e.link,
        });
      }
      features.sort((a, b) => b.t - a.t);
      return { data: { features }, dataTime: Date.now(), count: features.length };
    },
  },
];

const CAT_COLORS = { wildfires: '#ff6b3d', volcanoes: '#ff3b6b', severeStorms: '#4c8dff', seaLakeIce: '#9fd8ff', floods: '#39c5cf', drought: '#d9a441', dustHaze: '#c2a878', landslides: '#a9745b', snow: '#e6edf3', tempExtremes: '#ffb020', waterColor: '#5fbf6b', manmade: '#b48cff', earthquakes: '#ffd166' };
export const layers = [{
  id: 'eonet-events', cat: 'natural',
  title: { de: 'Naturereignisse (NASA EONET)', en: 'Natural events (NASA EONET)' },
  desc: {
    de: 'Von NASA EONET kuratierte, derzeit offene Naturereignisse: Waldbrände, Vulkane, schwere Stürme, Eisberge, Überschwemmungen u. a. Position = zuletzt gemeldeter Ort. Kuratiert, daher mit Stunden bis Tagen Verzug.',
    en: 'Open natural events curated by NASA EONET: wildfires, volcanoes, severe storms, icebergs, floods and more. Position = last reported location. Curated, therefore hours to days behind.',
  },
  kind: 'points', dataset: 'eonet.events', defaultOn: false, z: 40,
  options: [
    { key: 'days', de: 'Zeitraum', en: 'Period', type: 'select', param: true, default: '30', choices: [{ v: '7', de: '7 Tage', en: '7 days' }, { v: '30', de: '30 Tage', en: '30 days' }, { v: '90', de: '90 Tage', en: '90 days' }, { v: '365', de: '1 Jahr', en: '1 year' }] },
    { key: 'cat', de: 'Kategorie', en: 'Category', type: 'select', default: 'all', filter: { field: 'cat', op: '==' },
      choices: [{ v: 'all', de: 'alle', en: 'all' }, { v: 'wildfires', de: 'Waldbrände', en: 'Wildfires' }, { v: 'volcanoes', de: 'Vulkane', en: 'Volcanoes' }, { v: 'severeStorms', de: 'Schwere Stürme', en: 'Severe storms' }, { v: 'seaLakeIce', de: 'Meer-/Seeeis', en: 'Sea and lake ice' }, { v: 'floods', de: 'Überschwemmungen', en: 'Floods' }] },
  ],
  style: { shape: 'diamond', size: 6, opacity: 0.92, color: { field: 'cat', map: CAT_COLORS, default: '#c9d1d9' }, pulse: { field: 't', withinMs: 36 * 3600e3 } },
  legend: { type: 'classes', title: { de: 'Ereignisart', en: 'Event type' }, items: [
    { color: CAT_COLORS.wildfires, de: 'Waldbrand', en: 'Wildfire' }, { color: CAT_COLORS.volcanoes, de: 'Vulkan', en: 'Volcano' }, { color: CAT_COLORS.severeStorms, de: 'Schwerer Sturm', en: 'Severe storm' },
    { color: CAT_COLORS.seaLakeIce, de: 'Meer-/Seeeis', en: 'Sea / lake ice' }, { color: CAT_COLORS.floods, de: 'Überschwemmung', en: 'Flood' }, { color: '#c9d1d9', de: 'Sonstige', en: 'Other' }] },
  fields: [
    { key: 'catTitle', de: 'Kategorie', en: 'Category', fmt: 'text' },
    { key: 't', de: 'Letzte Meldung', en: 'Last report', fmt: 'datetime' },
    { key: 't0', de: 'Erste Meldung', en: 'First report', fmt: 'datetime' },
    { key: 'mag', de: 'Messgröße', en: 'Magnitude value', fmt: '0.0' },
    { key: 'magUnit', de: 'Einheit der Messgröße', en: 'Magnitude unit', fmt: 'text' },
    { key: 'closed', de: 'Beendet', en: 'Closed', fmt: 'datetime' },
  ],
  titleField: 'title', linkField: 'url', timeField: 't',
}];
