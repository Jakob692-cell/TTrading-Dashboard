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
