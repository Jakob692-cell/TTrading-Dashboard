// US National Weather Service (NOAA/NWS) — active watches, warnings and advisories (api.weather.gov, GeoJSON).
// Only alerts that carry their own polygon are drawn; zone-based alerts (the majority) are counted in a summary table.
export const source = {
  id: 'nws',
  name: 'US National Weather Service (NOAA/NWS) – aktive Warnungen',
  homepage: 'https://www.weather.gov/documentation/services-web-api',
  license: 'Public domain (U.S. Government work, NOAA/NWS)',
  attribution: 'Quelle: NOAA / National Weather Service (api.weather.gov)',
  categories: ['weather', 'natural'],
  auth: 'none',
  spatial: 'Warnpolygone bzw. Vorhersagezonen/Countys, USA mit Küstengewässern und Territorien',
  temporal: 'Warnungen mit Beginn/Ende (Minuten)',
  update: 'laufend (Minuten)',
  history: 'nur aktive Meldungen',
  limits: 'kein festes Limit veröffentlicht („angemessene Nutzung"); aussagekräftiger User-Agent verlangt; hier höchstens alle 3 Minuten',
  reliability: 'hoch (amtliche Primärquelle)',
  hosts: { 'api.weather.gov': { minIntervalMs: 2000, concurrency: 1 } },
};

const SEV = { Extreme: 4, Severe: 3, Moderate: 2, Minor: 1 };
const ts = (s) => (s ? Date.parse(s) || null : null);
const cut = (s, n) => (s == null ? null : String(s).length > n ? String(s).slice(0, n) + ' …' : String(s));

/** GeoJSON (Multi)Polygon → [[outerRing, hole…], …] with flat rings rounded to 3 decimals (~100 m) */
function toPolygons(geom) {
  const polys = geom?.type === 'Polygon' ? [geom.coordinates] : geom?.type === 'MultiPolygon' ? geom.coordinates : [];
  const out = [];
  for (const poly of polys) {
    const rings = [];
    for (const ring of poly) {
      const flat = [];
      for (const c of ring) if (Number.isFinite(c?.[0]) && Number.isFinite(c?.[1])) flat.push(+c[0].toFixed(3), +c[1].toFixed(3));
      if (flat.length >= 8) rings.push(flat); else if (!rings.length) break;
    }
    if (rings.length) out.push(rings);
  }
  return out;
}

export const datasets = [
  {
    id: 'nws.alerts',
    title: 'Aktive Wetterwarnungen USA (NWS)',
    nominal: 'LIVE',
    ttlMs: 3 * 60e3,
    refreshMs: 3 * 60e3,
    staleOkMs: 2 * 3600e3,
    unit: 'Schweregrad 1–4',
    sourceUrl: 'https://api.weather.gov/alerts/active',
    async load(ctx) {
      const j = await ctx.fetchJson('https://api.weather.gov/alerts/active?status=actual', { timeoutMs: 60_000, headers: { Accept: 'application/geo+json' } });
      if (!Array.isArray(j?.features)) throw new Error('NWS: unerwartete Antwort (keine FeatureCollection)');
      const features = [], groups = new Map();
      let total = 0, noGeometry = 0, newest = 0;
      for (const f of j.features) {
        const q = f.properties ?? {};
        if (q.status !== 'Actual' || q.messageType === 'Cancel') continue;
        total++;
        const sev = SEV[q.severity] ?? 0, sent = ts(q.sent);
        if (sent && sent > newest) newest = sent;
        const polygons = toPolygons(f.geometry);
        const g = groups.get(q.event) ?? { event: q.event, sev: 0, n: 0, withGeometry: 0 };
        g.n++; if (sev > g.sev) g.sev = sev; if (polygons.length) g.withGeometry++;
        groups.set(q.event, g);
        if (!polygons.length) { noGeometry++; continue; }
        features.push({
          id: q.id ?? f.id, title: q.event ?? 'Alert', event: q.event ?? null, sev, severity: q.severity ?? null, urgency: q.urgency ?? null, certainty: q.certainty ?? null,
          headline: cut(q.headline, 300), area: cut(q.areaDesc, 300), sender: q.senderName ?? null,
          t: ts(q.onset) ?? ts(q.effective), ends: ts(q.ends), expires: ts(q.expires), sent,
          desc: cut(q.description, 900), instruction: cut(q.instruction, 500), response: q.response ?? null,
          url: q['@id'] ?? (q.id ? `https://api.weather.gov/alerts/${q.id}` : null),
          polygons,
        });
      }
      features.sort((a, b) => a.sev - b.sev); // most severe drawn last (on top)
      const rows = [...groups.values()].sort((a, b) => b.sev - a.sev || b.n - a.n);
      return {
        data: {
          features, total, noGeometry, rows,
          columns: [
            { key: 'event', de: 'Ereignis', en: 'Event' }, { key: 'sev', de: 'Höchster Schweregrad (1–4)', en: 'Highest severity (1–4)' },
            { key: 'n', de: 'Aktive Meldungen', en: 'Active alerts' }, { key: 'withGeometry', de: 'davon mit Polygon', en: 'of which with polygon' },
          ],
        },
        dataTime: newest || ts(j.updated) || Date.now(), count: features.length,
        note: `${total} aktive Meldungen; ${features.length} mit eigenem Warnpolygon dargestellt, ${noGeometry} zonenbezogene Meldungen ohne Geometrie nur in der Übersichtstabelle (rows) gezählt.`,
      };
    },
  },
];

const COLORS = { 4: '#c2185b', 3: '#ff4d3d', 2: '#ffb020', 1: '#ffe066', 0: '#c9d1d9' };

export const layers = [
  {
    id: 'nws-warnungen', cat: 'weather',
    title: { de: 'Wetterwarnungen USA (NWS, Polygone)', en: 'Weather alerts USA (NWS, polygons)' },
    desc: {
      de: 'Aktive Warnungen des US National Weather Service, die ein eigenes Warnpolygon tragen (v. a. Hochwasser, Tornado, schwere Gewitter, Sturzfluten), eingefärbt nach Schweregrad. Zonenbezogene Meldungen ohne Geometrie (z. B. Wintersturm, Seewetter) sind nicht gezeichnet, sondern nur gezählt.',
      en: 'Active alerts of the US National Weather Service that carry their own warning polygon (mainly floods, tornadoes, severe thunderstorms, flash floods), coloured by severity. Zone-based alerts without geometry (e.g. winter storm, marine) are not drawn, only counted.',
    },
    kind: 'polygons', dataset: 'nws.alerts',
    options: [{ key: 'minSev', de: 'Mindest-Schweregrad', en: 'Min. severity', type: 'range', min: 0, max: 4, step: 1, default: 0, filter: { field: 'sev', op: '>=' } }],
    style: { fill: { field: 'sev', map: COLORS, default: '#c9d1d9' }, fillOpacity: 0.4, stroke: '#30363d', strokeWidth: 1 },
    legend: { type: 'classes', title: { de: 'Schweregrad (CAP severity)', en: 'Severity (CAP)' }, items: [
      { color: COLORS[4], de: '4 – Extreme', en: '4 – Extreme' }, { color: COLORS[3], de: '3 – Severe', en: '3 – Severe' },
      { color: COLORS[2], de: '2 – Moderate', en: '2 – Moderate' }, { color: COLORS[1], de: '1 – Minor', en: '1 – Minor' },
      { color: COLORS[0], de: '0 – unbekannt', en: '0 – unknown' },
    ] },
    fields: [
      { key: 'event', de: 'Ereignis', en: 'Event', fmt: 'text' },
      { key: 'severity', de: 'Schweregrad', en: 'Severity', fmt: 'text' },
      { key: 'urgency', de: 'Dringlichkeit', en: 'Urgency', fmt: 'text' },
      { key: 'certainty', de: 'Sicherheit', en: 'Certainty', fmt: 'text' },
      { key: 'area', de: 'Gebiet', en: 'Area', fmt: 'text' },
      { key: 't', de: 'Beginn', en: 'Onset', fmt: 'datetime' },
      { key: 'ends', de: 'Ende des Ereignisses', en: 'Event ends', fmt: 'datetime' },
      { key: 'expires', de: 'Meldung läuft ab', en: 'Message expires', fmt: 'datetime' },
      { key: 'headline', de: 'Schlagzeile (englisch)', en: 'Headline', fmt: 'text' },
      { key: 'desc', de: 'Beschreibung (englisch)', en: 'Description', fmt: 'text' },
      { key: 'instruction', de: 'Verhaltenshinweis (englisch)', en: 'Instruction', fmt: 'text' },
      { key: 'sender', de: 'Ausgebende Stelle', en: 'Issuing office', fmt: 'text' },
      { key: 'sent', de: 'Ausgegeben', en: 'Issued', fmt: 'datetime' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
];
