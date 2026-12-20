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

const ALERT = { Green: '#5fbf6b', Orange: '#ffb020', Red: '#ff4d3d' };
export const layers = [{
  id: 'gdacs-alerts', cat: 'natural',
  title: { de: 'Katastrophenwarnungen (GDACS)', en: 'Disaster alerts (GDACS)' },
  desc: {
    de: 'Globales Katastrophen-Warnsystem von UN und EU-Kommission: Erdbeben, tropische Wirbelstürme, Überschwemmungen, Vulkane, Dürren und Waldbrände mit automatisch abgeschätzter humanitärer Auswirkung (Grün/Orange/Rot).',
    en: 'Global Disaster Alert and Coordination System (UN / European Commission): earthquakes, tropical cyclones, floods, volcanoes, droughts and wildfires with an automatically estimated humanitarian impact (green/orange/red).',
  },
  kind: 'points', dataset: 'gdacs.events', defaultOn: true, z: 60,
  options: [
    { key: 'level', de: 'Warnstufe ab', en: 'Minimum alert level', type: 'select', default: '1', filter: { field: 'sev', op: '>=' }, choices: [{ v: '1', de: 'Grün', en: 'Green' }, { v: '2', de: 'Orange', en: 'Orange' }, { v: '3', de: 'Rot', en: 'Red' }] },
    { key: 'type', de: 'Ereignisart', en: 'Event type', type: 'select', default: 'all', filter: { field: 'type', op: '==' },
      choices: [{ v: 'all', de: 'alle', en: 'all' }, { v: 'EQ', de: 'Erdbeben', en: 'Earthquake' }, { v: 'TC', de: 'Tropischer Wirbelsturm', en: 'Tropical cyclone' }, { v: 'FL', de: 'Überschwemmung', en: 'Flood' }, { v: 'VO', de: 'Vulkan', en: 'Volcano' }, { v: 'DR', de: 'Dürre', en: 'Drought' }, { v: 'WF', de: 'Waldbrand', en: 'Wildfire' }] },
    { key: 'current', de: 'Nur laufende Ereignisse', en: 'Current events only', type: 'toggle', default: false, filter: { field: 'current', op: '==' } },
  ],
  style: { shape: 'triangle', opacity: 0.95, color: { field: 'alert', map: ALERT, default: '#5fbf6b' }, size: { field: 'sev', stops: [[1, 5.5], [2, 8], [3, 11]] }, pulse: { field: 'tMod', withinMs: 24 * 3600e3 }, label: { field: 'title', max: 24, maxKm: 9000 } },
  legend: { type: 'classes', title: { de: 'Warnstufe', en: 'Alert level' }, items: [{ color: ALERT.Red, de: 'Rot – internationale Hilfe wahrscheinlich nötig', en: 'Red – international assistance likely needed' }, { color: ALERT.Orange, de: 'Orange – mittlere Auswirkung', en: 'Orange – moderate impact' }, { color: ALERT.Green, de: 'Grün – geringe Auswirkung', en: 'Green – low impact' }] },
  fields: [
    { key: 'typeTitle', de: 'Ereignisart', en: 'Event type', fmt: 'text' },
    { key: 'alert', de: 'Warnstufe', en: 'Alert level', fmt: 'text' },
    { key: 'score', de: 'Warn-Score', en: 'Alert score', fmt: '0.0' },
    { key: 'severity', de: 'Schwere (Angabe GDACS)', en: 'Severity (as reported)', fmt: 'text' },
    { key: 'country', de: 'Betroffene Länder', en: 'Affected countries', fmt: 'text' },
    { key: 't', de: 'Beginn', en: 'Start', fmt: 'datetime' },
    { key: 'tEnd', de: 'Ende / letzte Gültigkeit', en: 'End / valid until', fmt: 'datetime' },
    { key: 'tMod', de: 'Zuletzt geändert', en: 'Last modified', fmt: 'datetime' },
    { key: 'current', de: 'Laufend', en: 'Ongoing', fmt: 'bool' },
  ],
  titleField: 'title', linkField: 'url', timeField: 't',
}];
