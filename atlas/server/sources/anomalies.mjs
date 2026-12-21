// The event engine's open findings as a map layer. The data are computed locally from other integrated sources
// (see server/events/detectors.mjs); each finding names its own sources, reference values and data quality.
export const source = {
  id: 'atlas-events',
  name: 'ATLAS Event Engine (berechnet aus integrierten Quellen)',
  homepage: '/api/events',
  license: 'abgeleitet; es gelten die Lizenzen der jeweils genannten Quellen',
  attribution: 'berechnet von ATLAS aus den bei jedem Ereignis genannten Quellen',
  categories: ['anomaly'],
  auth: 'none',
  spatial: 'Ort der stärksten Einzelbeobachtung; globale Befunde ohne Ort erscheinen nur in der Liste',
  temporal: 'je Detektor 20 Minuten bis 6 Stunden',
  update: 'laufend, solange der Server läuft',
  history: '120 Tage (Liste)',
  limits: 'keine',
  reliability: 'so gut wie die zugrunde liegenden Quellen; Methoden je Detektor dokumentiert',
};

export const datasets = [{
  id: 'atlas.anomalies',
  title: 'Auffälligkeiten (Event Engine)',
  nominal: 'PERIODIC',
  ttlMs: 60_000,
  refreshMs: 120_000,
  persist: false,
  note: 'Offene Befunde der Event Engine mit Ort. Jeder Befund nennt Abweichung, Vergleichsbasis, Datenqualität, Unsicherheit und Quellen.',
  async load(ctx) {
    const rows = ctx.db.prepare(`SELECT * FROM event WHERE json_extract(data, '$.active') = 1 AND lat IS NOT NULL AND lon IS NOT NULL ORDER BY relevance DESC LIMIT 500`).all();
    const features = rows.map((r) => {
      const d = JSON.parse(r.data || '{}');
      return {
        id: r.id, lon: r.lon, lat: r.lat, t: r.ts, title: r.title, titleEn: d.titleEn ?? r.title, region: r.region, cat: r.category, kind: r.kind,
        relevance: r.relevance, deviation: d.deviation?.de ?? null,
        measure: d.metric?.value != null ? `${d.metric.de}: ${Number(d.metric.value).toLocaleString('de-DE', { maximumFractionDigits: 2 })} ${d.metric.unit ?? ''}`.trim() : null,
        quality: d.quality?.de ?? null, firstSeen: r.first_seen, lastSeen: r.last_seen, body: r.body,
      };
    });
    return { data: { features }, dataTime: rows.length ? Math.max(...rows.map((r) => r.last_seen)) : Date.now(), count: features.length };
  },
}];

const CAT = { natural: '#ff8a5c', maritime: '#4cc3ff', space: '#b99cff', environment: '#7fd88f', economy: '#ffd166', weather: '#6fb7ff' };
export const layers = [{
  id: 'atlas-auffaelligkeiten', cat: 'anomaly',
  title: { de: 'Auffälligkeiten', en: 'Anomalies' },
  desc: {
    de: 'Befunde der Event Engine: aktuelle Werte integrierter Quellen, die deutlich von ihrer historischen Verteilung oder von amtlichen Kenn- und Schwellenwerten abweichen (Erdbebenhäufungen, Schiffsverkehr an Meerengen, Wasserstände, Luftqualität, Weltraumwetter). Größe = Relevanz, Farbe = Themenbereich; neue Befunde pulsieren 24 Stunden. Details mit Vergleichsbasis und Quellen im Fenster „Ereignisse“.',
    en: 'Findings of the event engine: current values of integrated sources that deviate clearly from their historical distribution or from official characteristic and threshold values (earthquake clusters, ship traffic at chokepoints, water levels, air quality, space weather). Size = relevance, colour = topic; new findings pulse for 24 hours. Details with reference values and sources in the "Events" window.',
  },
  kind: 'points', dataset: 'atlas.anomalies', defaultOn: true, z: 60,
  style: {
    shape: 'diamond', opacity: 0.95,
    color: { field: 'cat', map: CAT, default: '#c9d1d9' },
    size: { field: 'relevance', stops: [[0.3, 8], [0.6, 11], [0.9, 15]] },
    pulse: { field: 'firstSeen', withinMs: 24 * 3600e3 },
    label: { field: 'region', max: 26, maxKm: 9000 },
  },
  legend: [{ type: 'classes', title: { de: 'Themenbereich', en: 'Topic' }, items: [
    { color: CAT.natural, de: 'Naturereignisse', en: 'Natural events' }, { color: CAT.maritime, de: 'Schifffahrt', en: 'Shipping' },
    { color: CAT.environment, de: 'Umwelt', en: 'Environment' }, { color: CAT.space, de: 'Weltraumwetter', en: 'Space weather' },
    { color: CAT.economy, de: 'Wirtschaft (Wechselkurse)', en: 'Economy (exchange rates)' },
  ] }],
  fields: [
    { key: 'region', de: 'Region', en: 'Region', fmt: 'text' },
    { key: 'deviation', de: 'Abweichung', en: 'Deviation', fmt: 'text' },
    { key: 'measure', de: 'Messgröße', en: 'Measure', fmt: 'text' },
    { key: 'relevance', de: 'Relevanz (0–1)', en: 'Relevance (0–1)', fmt: '0.00' },
    { key: 'quality', de: 'Datenqualität', en: 'Data quality', fmt: 'text' },
    { key: 't', de: 'Datenstand', en: 'Data time', fmt: 'datetime' },
    { key: 'firstSeen', de: 'erstmals erkannt', en: 'first detected', fmt: 'datetime' },
    { key: 'lastSeen', de: 'zuletzt bestätigt', en: 'last confirmed', fmt: 'datetime' },
    { key: 'body', de: 'Beschreibung', en: 'Description', fmt: 'text' },
  ],
  titleField: 'title', timeField: 't',
}];
