// Deutscher Wetterdienst (DWD) — official weather warnings for Germany as polygons (GeoServer WFS, GeoJSON).
export const source = {
  id: 'dwd',
  name: 'Deutscher Wetterdienst (DWD) – amtliche Warnungen',
  homepage: 'https://www.dwd.de/DE/wetter/warnungen_gemeinden/warnWetter_node.html',
  license: 'CC BY 4.0 (Geodaten und Geodatendienste des DWD laut dwd.de „Rechtliche Hinweise"; Quellenvermerk „Deutscher Wetterdienst" – früher GeoNutzV); Gebietsgeometrien: © GeoBasis-DE / BKG (Daten modifiziert)',
  attribution: 'Quelle: Deutscher Wetterdienst (CC BY 4.0), Geometrien vereinfacht · Geobasisdaten © GeoBasis-DE / BKG',
  categories: ['weather', 'natural'],
  auth: 'none',
  spatial: 'Gemeinden (zu Warngebieten vereinigt) bzw. Landkreise, Deutschland',
  temporal: 'Warnungen mit Beginn/Ende (Minuten)',
  update: 'laufend (bei Lageänderung, Dienst alle wenige Minuten aktualisiert)',
  history: 'nur aktuell gültige Warnungen',
  limits: 'keine dokumentierten; GeoServer maßvoll abfragen (hier höchstens alle 5 Minuten)',
  reliability: 'hoch (amtliche Primärquelle)',
  hosts: { 'maps.dwd.de': { minIntervalMs: 2000, concurrency: 1 } },
};

const TYPES = { gemeinden: 'dwd:Warnungen_Gemeinden_vereinigt', kreise: 'dwd:Warnungen_Landkreise' };
const LEVEL = { Minor: 1, Moderate: 2, Severe: 3, Extreme: 4 };
const ts = (s) => (s ? Date.parse(s) || null : null);
const hex = (rgb) => { const m = /^(\d+)\s+(\d+)\s+(\d+)$/.exec(String(rgb ?? '').trim()); return m ? '#' + m.slice(1).map((n) => (+n).toString(16).padStart(2, '0')).join('') : null; };

/** Douglas–Peucker on [[lon,lat],…] (tolerance in degrees) → flat, rounded [lon,lat,…] */
function simplifyRing(pts, tol, dec) {
  const n = pts.length;
  if (n > 4 && tol > 0) {
    const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
    const stack = [[0, n - 1]];
    while (stack.length) {
      const [a, b] = stack.pop();
      const ax = pts[a][0], ay = pts[a][1], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len2 = dx * dx + dy * dy;
      let max = 0, idx = -1;
      for (let i = a + 1; i < b; i++) {
        const px = pts[i][0] - ax, py = pts[i][1] - ay;
        const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
        const d = (px - t * dx) ** 2 + (py - t * dy) ** 2;
        if (d > max) { max = d; idx = i; }
      }
      if (idx > 0 && max > tol * tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
    }
    pts = pts.filter((_, i) => keep[i]);
  }
  const f = 10 ** dec, out = [];
  for (const p of pts) {
    const x = Math.round(p[0] * f) / f, y = Math.round(p[1] * f) / f;
    if (out.length >= 2 && out[out.length - 2] === x && out[out.length - 1] === y) continue;
    out.push(x, y);
  }
  return out;
}
/** GeoJSON (Multi)Polygon → [[outerRing, hole…], …] with flat rings; degenerate rings are dropped */
function toPolygons(geom, tol, dec) {
  const polys = geom?.type === 'Polygon' ? [geom.coordinates] : geom?.type === 'MultiPolygon' ? geom.coordinates : [];
  const out = [];
  for (const poly of polys) {
    const rings = [];
    for (let i = 0; i < poly.length; i++) {
      const ring = simplifyRing(poly[i], tol, dec);
      if (ring.length >= 8) rings.push(ring); else if (i === 0) break;
    }
    if (rings.length) out.push(rings);
  }
  return out;
}

export const datasets = [
  {
    id: 'dwd.warnings',
    title: 'Amtliche Wetterwarnungen Deutschland (DWD)',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    refreshMs: 5 * 60e3,
    staleOkMs: 2 * 3600e3,
    unit: 'Warnstufe 1–4',
    sourceUrl: 'https://maps.dwd.de/geoserver/dwd/ows?service=WFS&request=GetCapabilities',
    params: { level: { default: 'gemeinden', enum: Object.keys(TYPES) } },
    async load(ctx, p) {
      const url = `https://maps.dwd.de/geoserver/dwd/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=${TYPES[p.level]}&outputFormat=application/json`;
      const j = await ctx.fetchJson(url, { timeoutMs: 90_000 });
      if (!Array.isArray(j?.features)) throw new Error('DWD-WFS: unerwartete Antwort (keine FeatureCollection)');
      const build = (tol, dec) => {
        const features = [];
        for (const f of j.features) {
          const q = f.properties ?? {};
          if (q.STATUS && q.STATUS !== 'Actual') continue;
          if (q.MSGTYPE === 'Cancel') continue;
          const polygons = toPolygons(f.geometry, tol, dec);
          if (!polygons.length) continue;
          const ft = 0.3048; // ALTITUDE/CEILING are given in feet (CAP convention)
          features.push({
            id: f.id ?? q.IDENTIFIER, title: q.HEADLINE ?? `Warnung vor ${q.EVENT}`, event: q.EVENT ?? null, group: q.EC_GROUP ?? null, code: q.EC_II != null ? String(q.EC_II) : null,
            level: LEVEL[q.SEVERITY] ?? 0, severity: q.SEVERITY ?? null, urgency: q.URGENCY ?? null, certainty: q.CERTAINTY ?? null,
            t: ts(q.ONSET) ?? ts(q.EFFECTIVE), expires: ts(q.EXPIRES), sent: ts(q.SENT),
            area: q.AREADESC ?? null, state: q.GC_STATE ?? null,
            desc: q.DESCRIPTION ?? null, instruction: q.INSTRUCTION ? String(q.INSTRUCTION).slice(0, 800) : null,
            param: q.PARAMETERNAME && q.PARAMETERVALUE ? `${q.PARAMETERNAME}: ${q.PARAMETERVALUE}` : null,
            altMin: Number.isFinite(q.ALTITUDE) ? Math.round(q.ALTITUDE * ft) : null, altMax: Number.isFinite(q.CEILING) ? Math.round(q.CEILING * ft) : null,
            color: hex(q.EC_AREA_COLOR), url: q.WEB ?? 'https://www.dwd.de/warnungen',
            polygons,
          });
        }
        return features;
      };
      // simplify to ~200 m; coarsen further if a large warning situation would exceed ~2.5 MB
      let features = [], tol = 0.002, simplified = tol;
      for (let pass = 0; pass < 4; pass++, tol *= 2.5) {
        features = build(tol, 3); simplified = tol;
        if (JSON.stringify(features).length < 2.5e6) break;
      }
      features.sort((a, b) => a.level - b.level); // draw the highest level last (on top)
      const byLevel = [0, 0, 0, 0, 0];
      let newest = 0;
      for (const f of features) { byLevel[f.level]++; if (f.sent && f.sent > newest) newest = f.sent; }
      return {
        data: { features, level: p.level, byLevel: { 1: byLevel[1], 2: byLevel[2], 3: byLevel[3], 4: byLevel[4] } },
        dataTime: newest || ts(j.timeStamp) || Date.now(), count: features.length,
        note: features.length
          ? `Geometrien vereinfacht (Toleranz ca. ${Math.round(simplified * 111_000)} m). Stufe 1 Wetterwarnung, 2 markantes Wetter, 3 Unwetter, 4 extremes Unwetter.`
          : 'Derzeit keine gültigen Warnungen des DWD.',
      };
    },
  },
];

// DWD warning colours (EC_AREA_COLOR of the CAP profile): 1 = 255 235 59 and 2 = 251 140 0 seen in live data on 2026-12-20;
// 3 = 229 57 53 and 4 = 136 14 79 per the DWD CAP profile (no such warning was active when this was written).
// Every feature additionally carries the colour delivered by the DWD in `color`.
const COLORS = { 1: '#ffeb3b', 2: '#fb8c00', 3: '#e53935', 4: '#880e4f' };

export const layers = [
  {
    id: 'dwd-warnungen', cat: 'weather',
    title: { de: 'Amtliche Wetterwarnungen Deutschland (DWD)', en: 'Official weather warnings Germany (DWD)' },
    desc: {
      de: 'Aktuell gültige amtliche Warnungen des Deutschen Wetterdienstes als Flächen (Gemeinden zu Warngebieten vereinigt oder Landkreise), eingefärbt nach amtlicher Warnstufe; mit Ereignis, Gültigkeit, Beschreibung und Handlungsempfehlung. Geometrien zur Darstellung vereinfacht.',
      en: 'Currently valid official warnings of the German Weather Service as areas (municipalities merged into warning areas, or districts), coloured by official warning level; with event, validity, description and instructions. Geometries simplified for display.',
    },
    kind: 'polygons', dataset: 'dwd.warnings', params: { level: 'gemeinden' },
    options: [
      { key: 'level', de: 'Gebietsebene', en: 'Area level', type: 'select', param: true, default: 'gemeinden',
        choices: [{ v: 'gemeinden', de: 'Gemeinden (vereinigt)', en: 'Municipalities (merged)' }, { v: 'kreise', de: 'Landkreise', en: 'Districts' }] },
      { key: 'minLevel', de: 'Mindest-Warnstufe', en: 'Min. warning level', type: 'range', min: 1, max: 4, step: 1, default: 1, filter: { field: 'level', op: '>=' } },
    ],
    style: { fill: { field: 'level', map: COLORS, default: '#c9d1d9' }, fillOpacity: 0.4, stroke: '#30363d', strokeWidth: 1 },
    legend: { type: 'classes', title: { de: 'Amtliche Warnstufe (DWD)', en: 'Official warning level (DWD)' }, items: [
      { color: COLORS[1], de: 'Stufe 1 – Wetterwarnung', en: 'Level 1 – weather warning' },
      { color: COLORS[2], de: 'Stufe 2 – markantes Wetter', en: 'Level 2 – significant weather' },
      { color: COLORS[3], de: 'Stufe 3 – Unwetter', en: 'Level 3 – severe weather' },
      { color: COLORS[4], de: 'Stufe 4 – extremes Unwetter', en: 'Level 4 – extreme weather' },
    ] },
    fields: [
      { key: 'event', de: 'Ereignis', en: 'Event', fmt: 'text' },
      { key: 'level', de: 'Warnstufe', en: 'Warning level', fmt: 'int' },
      { key: 'area', de: 'Gebiet', en: 'Area', fmt: 'text' },
      { key: 'state', de: 'Bundesland', en: 'Federal state', fmt: 'text' },
      { key: 't', de: 'Gültig ab', en: 'Valid from', fmt: 'datetime' },
      { key: 'expires', de: 'Gültig bis', en: 'Valid until', fmt: 'datetime' },
      { key: 'desc', de: 'Beschreibung', en: 'Description (German)', fmt: 'text' },
      { key: 'instruction', de: 'Handlungsempfehlung', en: 'Instructions (German)', fmt: 'text' },
      { key: 'param', de: 'Schwellenwert', en: 'Threshold', fmt: 'text' },
      { key: 'altMin', de: 'Höhenlage ab', en: 'Altitude from', unit: 'm', fmt: 'int' },
      { key: 'altMax', de: 'Höhenlage bis', en: 'Altitude to', unit: 'm', fmt: 'int' },
      { key: 'certainty', de: 'Sicherheit', en: 'Certainty', fmt: 'text' },
      { key: 'sent', de: 'Ausgegeben', en: 'Issued', fmt: 'datetime' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
];
