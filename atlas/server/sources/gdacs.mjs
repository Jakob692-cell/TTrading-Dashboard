// GDACS — Global Disaster Alert and Coordination System (UN OCHA / EC JRC).
export const source = {
  id: 'gdacs',
  name: 'GDACS (Global Disaster Alert and Coordination System)',
  homepage: 'https://www.gdacs.org/',
  license: 'Frei nutzbar mit Quellenangabe (GDACS / EC-JRC, UN OCHA)',
  categories: ['natural'],
  auth: 'none',
  spatial: 'Punkte (Ereigniszentren), global',
  temporal: 'Ereignisse / Episoden',
  update: 'laufend (Minuten bis Stunden)',
  history: 'Archiv über Such-API',
  limits: 'keine dokumentierten; moderat abfragen',
  reliability: 'hoch (automatisierte Alarmierung, Modellabschätzung der Betroffenheit)',
};

export const GDACS_TYPES = { EQ: 'Erdbeben', TC: 'Tropischer Wirbelsturm', FL: 'Überschwemmung', VO: 'Vulkan', DR: 'Dürre', WF: 'Waldbrand', TS: 'Tsunami' };
const SEV = { Green: 1, Orange: 2, Red: 3 };

export const datasets = [
  {
    id: 'gdacs.events',
    title: 'Katastrophenalarme (GDACS)',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    refreshMs: 5 * 60e3,
    always: true,
    async load(ctx) {
      const j = await ctx.fetchJson('https://www.gdacs.org/gdacsapi/api/events/geteventlist/EVENTS4APP', { timeoutMs: 45_000 });
      const features = [];
      for (const f of j.features ?? []) {
        const p = f.properties ?? {}, c = f.geometry?.coordinates;
        if (!c || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) continue;
        features.push({
          id: `${p.eventtype}${p.eventid}`,
          lon: +c[0].toFixed(4), lat: +c[1].toFixed(4),
          t: Date.parse(p.fromdate + 'Z'), tEnd: p.todate ? Date.parse(p.todate + 'Z') : null,
          tMod: p.datemodified ? Date.parse(p.datemodified + 'Z') : null,
          type: p.eventtype, typeTitle: GDACS_TYPES[p.eventtype] ?? p.eventtype,
          title: p.name || p.description || p.eventname || p.eventtype,
          alert: p.alertlevel ?? 'Green', sev: SEV[p.alertlevel] ?? 1, score: p.alertscore ?? null,
          country: p.country || null, iso3: p.iso3 || null,
          severity: p.severitydata?.severitytext ?? null, sevValue: p.severitydata?.severity ?? null, sevUnit: p.severitydata?.severityunit ?? null,
          current: p.iscurrent === 'true',
          url: p.url?.report ?? null,
        });
      }
      features.sort((a, b) => b.t - a.t);
      return { data: { features }, dataTime: Date.now(), count: features.length };
    },
  },
];
