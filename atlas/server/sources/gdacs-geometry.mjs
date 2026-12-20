// GDACS (Global Disaster Alert and Coordination System, EC-JRC / UN OCHA) — tropical cyclones worldwide:
// event list (SEARCH, eventlist=TC) plus, for current storms only, track, forecast track, uncertainty cone
// and wind fields from the per-event geometry service (polygons/getgeometry).
export const source = {
  id: 'gdacs-geo',
  name: 'GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder)',
  homepage: 'https://www.gdacs.org/',
  license: 'nicht geprüft – GDACS (Europäische Kommission JRC / UN OCHA) nennt freie Nutzung mit Quellenangabe; Sturmanalysen stammen von JTWC, NOAA und regionalen Wetterdiensten',
  attribution: 'GDACS – Global Disaster Alert and Coordination System (European Commission JRC, UN OCHA); Sturmdaten: JTWC / NOAA / regionale Zentren',
  categories: ['weather', 'natural'],
  auth: 'none',
  spatial: 'weltweit (alle Ozeanbecken)',
  temporal: 'Stand der letzten von GDACS verarbeiteten Lagemeldung je Sturm (meist alle 6–12 h)',
  update: 'je Lagemeldung der Warnzentren, mit Verarbeitungsverzug bei GDACS',
  history: 'Ereignisliste über frei wählbare Zeiträume; Geometrien hier nur für laufende Stürme',
  limits: 'keine dokumentierten; hier 1 Listenabruf je 20 min und höchstens 8 Geometrieabrufe je Stunde, nacheinander',
  reliability: 'mittel bis hoch – automatische Auswertung amtlicher Lagemeldungen; Windfelder und Kegel sind Modellrechnungen',
  hosts: { 'www.gdacs.org': { minIntervalMs: 1500, concurrency: 1 } },
};

const API = 'https://www.gdacs.org/gdacsapi/api';
const MAX_EVENTS = 8;
const LEVEL = { Green: 1, Orange: 2, Red: 3 };
const utc = (s) => { if (!s) return null; const t = Date.parse(/(z|[+-]\d\d:?\d\d)$/i.test(s) ? s : `${s}Z`); return Number.isFinite(t) ? t : null; };
const r2 = (v) => Math.round(v * 100) / 100;

/** "16/12 18:00[ UTC]" (day/month, no year) → epoch ms, using the year that puts it closest to refMs */
function labelTime(label, refMs) {
  const m = /(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{2})/.exec(String(label ?? ''));
  if (!m || !refMs) return null;
  const y = new Date(refMs).getUTCFullYear();
  let best = null;
  for (const yy of [y - 1, y, y + 1]) {
    const t = Date.UTC(yy, +m[2] - 1, +m[1], +m[3], +m[4]);
    if (best === null || Math.abs(t - refMs) < Math.abs(best - refMs)) best = t;
  }
  return best;
}

/** Douglas–Peucker on [lon,lat] points, then rounding; returns a flat [lon,lat,…] ring */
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
/** joins 2-point segments into continuous polylines by matching end points */
function chain(segs) {
  const key = (p) => `${p[0]},${p[1]}`, left = segs.map((s) => s.slice()), paths = [];
  while (left.length) {
    let path = left.shift(), grown = true;
    while (grown) {
      grown = false;
      for (let i = 0; i < left.length; i++) {
        const s = left[i], a = key(s[0]), b = key(s[s.length - 1]), head = key(path[0]), tail = key(path[path.length - 1]);
        if (a === tail) path = path.concat(s.slice(1));
        else if (b === head) path = s.slice(0, -1).concat(path);
        else if (b === tail) path = path.concat(s.slice(0, -1).reverse());
        else if (a === head) path = s.slice(1).reverse().concat(path);
        else continue;
        left.splice(i, 1); grown = true; break;
      }
    }
    paths.push(path);
  }
  return paths;
}
/** centre of a small circle polygon (mean of its vertices, safe across the antimeridian) */
function ringCentre(ring) {
  const pts = ring.length > 1 ? ring.slice(0, -1) : ring;
  if (!pts.length) return null;
  const x0 = pts[0][0];
  let sx = 0, sy = 0;
  for (const p of pts) { let x = p[0]; if (x - x0 > 180) x -= 360; else if (x - x0 < -180) x += 360; sx += x; sy += p[1]; }
  let lon = sx / pts.length; if (lon > 180) lon -= 360; else if (lon < -180) lon += 360;
  return [r2(lon), r2(sy / pts.length)];
}

const WIND = { Green: 60, Orange: 90, Red: 120 };

/** one getgeometry response → track segments, areas and track points of a storm */
function parseGeometry(ev, g, out) {
  const segs = [[], []];
  let issued = null;
  // polygondate is the advisory time, except for timed wind radii where it is the time the radii apply to
  for (const f of g?.features ?? []) { const t = f.properties?.featuretype === 'WindRadii' ? null : utc(f.properties?.polygondate); if (t && (!issued || t > issued)) issued = t; }
  issued ??= ev.t;
  const common = { storm: ev.name, issued, level: ev.level, agency: ev.agency, url: ev.url };
  for (const f of g?.features ?? []) {
    const p = f.properties ?? {}, cls = String(p.Class ?? ''), geo = f.geometry;
    if (!geo) continue;
    if (geo.type === 'LineString' && cls.startsWith('Line_') && geo.coordinates?.length >= 2) {
      segs[String(p.forecast).toLowerCase() === 'true' ? 1 : 0].push(geo.coordinates.map((c) => [r2(c[0]), r2(c[1])]));
    } else if (geo.type === 'Polygon' && p.featuretype === 'PointRadii') {
      const c = ringCentre(geo.coordinates?.[0] ?? []), t = labelTime(p.polygonlabel, issued);
      if (c && t) out.points.push({ id: `gdacs-tc-${ev.eventid}-p${t / 60000}`, lon: c[0], lat: c[1], t, title: `${ev.name} – ${new Date(t).toISOString().slice(0, 16).replace('T', ' ')} UTC`, forecast: t > issued ? 1 : 0, ...common });
    } else if (geo.type === 'Polygon' || geo.type === 'MultiPolygon') {
      const col = /^Poly_(Green|Orange|Red)$/.exec(cls)?.[1];
      const polygons = toPolygons(geo, 0.02, 2);
      if (!polygons.length) continue;
      if (cls === 'Poly_Cones') {
        out.areas.push({ id: `gdacs-tc-${ev.eventid}-cone`, title: `${ev.name} – Unsicherheitskegel der Zugbahnprognose`, kind: 'cone', cls: 0, kmh: null, t: null, forecast: 1, polygons, ...common });
      } else if (col) {
        const timed = p.featuretype === 'WindRadii', t = timed ? utc(p.polygondate) ?? labelTime(p.polygonlabel, issued) : null;
        const kmh = (!timed && Number(/(\d+)\s*km\/h/.exec(p.polygonlabel ?? '')?.[1])) || WIND[col];
        out.areas.push({
          id: `gdacs-tc-${ev.eventid}-${timed ? `r${p.key ?? t}` : 'w'}-${kmh}`, kind: timed ? 'radii' : 'wind', cls: LEVEL[col], kmh, t, forecast: timed ? (t && t > issued ? 1 : 0) : null,
          title: timed ? `${ev.name} – Wind ≥ ${kmh} km/h, ${t ? `${new Date(t).toISOString().slice(0, 16).replace('T', ' ')} UTC` : p.polygonlabel}` : `${ev.name} – Wind ≥ ${kmh} km/h entlang der Zugbahn`,
          polygons, ...common,
        });
      }
    }
  }
  segs.forEach((list, fc) => {
    if (!list.length) return;
    out.tracks.push({
      id: `gdacs-tc-${ev.eventid}-${fc ? 'fc' : 'obs'}`, title: `${ev.name} – ${fc ? 'prognostizierte Zugbahn' : 'bisherige Zugbahn'}`, forecast: fc, segments: list.length,
      paths: chain(list).map((path) => path.flat()), from: ev.from, t: ev.t, maxWind: ev.maxWind, alert: ev.alert, ...common,
    });
  });
}

async function bundle(ctx) { return ctx.dataset('gdacs-geo.geometry'); }
const NOTE_AGE = 'Stand je Sturm = Zeit der letzten von GDACS verarbeiteten Lagemeldung (Feld „Lagemeldung vom“); bei älteren Meldungen liegt der Prognosezeitraum teilweise schon in der Vergangenheit.';

function trackDataset(fc) {
  return {
    id: fc ? 'gdacs-geo.track.forecast' : 'gdacs-geo.track.observed',
    title: fc ? 'Tropische Wirbelstürme – prognostizierte Zugbahnen (GDACS)' : 'Tropische Wirbelstürme – bisherige Zugbahnen (GDACS)',
    nominal: fc ? 'FORECAST' : 'DELAYED',
    ttlMs: 10 * 60e3, refreshMs: 60 * 60e3, staleOkMs: 12 * 3600e3,
    sourceUrl: `${API}/polygons/getgeometry?eventtype=TC`,
    async load(ctx) {
      const { value, meta } = await bundle(ctx);
      const features = value.tracks.filter((f) => f.forecast === fc);
      return {
        data: { features }, dataTime: meta.dataTime, count: features.length,
        note: `${fc ? 'Prognose der zuständigen Warnzentren (über GDACS), keine Beobachtung.' : 'Analysierte Positionen aus den bisherigen Lagemeldungen (über GDACS).'} ${NOTE_AGE} ${meta.note ?? ''}`.trim(),
      };
    },
  };
}

export const datasets = [
  {
    id: 'gdacs-geo.storms',
    title: 'Tropische Wirbelstürme weltweit – Ereignisliste (GDACS)',
    nominal: 'DELAYED',
    ttlMs: 20 * 60e3, refreshMs: 30 * 60e3, staleOkMs: 24 * 3600e3,
    unit: 'Wind km/h',
    sourceUrl: `${API}/events/geteventlist/SEARCH?eventlist=TC`,
    params: { days: { default: '14', enum: ['7', '14', '30', '90'] }, scope: { default: 'all', enum: ['all', 'current'] } },
    async load(ctx, p) {
      const day = (ms) => new Date(ms).toISOString().slice(0, 10), now = Date.now();
      const j = await ctx.fetchJson(`${API}/events/geteventlist/SEARCH?eventlist=TC&alertlevel=Green;Orange;Red&fromDate=${day(now - Number(p.days) * 86400e3)}&toDate=${day(now + 86400e3)}`, { timeoutMs: 40_000 });
      const features = [];
      for (const f of j?.features ?? []) {
        const q = f.properties ?? {}, c = f.geometry?.coordinates;
        if (q.eventtype !== 'TC' || !Array.isArray(c) || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) continue;
        const sev = Number(q.severitydata?.severity);
        const countries = Array.isArray(q.affectedcountries) ? q.affectedcountries.map((x) => x.countryname).filter(Boolean).join(', ') : '';
        features.push({
          id: `gdacs-tc-${q.eventid}`, lon: r2(c[0]), lat: r2(c[1]), t: utc(q.todate), from: utc(q.fromdate), title: q.name || `Tropical Cyclone ${q.eventname}`, name: q.eventname ?? q.name,
          alert: q.alertlevel ?? null, level: LEVEL[q.alertlevel] ?? 0, maxWind: Number.isFinite(sev) && sev > 0 ? Math.round(sev) : null, severity: q.severitydata?.severitytext ?? null,
          countries: countries || q.country || null, iso3: q.iso3 || null, agency: q.source || null, current: String(q.iscurrent).toLowerCase() === 'true' ? 1 : 0,
          modified: utc(q.datemodified), eventid: String(q.eventid), episodeid: String(q.episodeid), url: q.url?.report ?? `https://www.gdacs.org/report.aspx?eventtype=TC&eventid=${q.eventid}`,
        });
      }
      const all = features.length, running = features.filter((f) => f.current).length;
      if (p.scope === 'current') features.splice(0, all, ...features.filter((f) => f.current));
      features.sort((a, b) => (b.t ?? 0) - (a.t ?? 0));
      const newest = features.reduce((m, f) => Math.max(m, f.modified ?? f.t ?? 0), 0);
      return {
        data: { features }, dataTime: newest || now, count: features.length,
        note: `Tropische Wirbelstürme der letzten ${p.days} Tage laut GDACS (${all} insgesamt, ${running} laufend${p.scope === 'current' ? '; nur laufende ausgegeben' : ''}). Position = letzte gemeldete Lage; die Warnstufe (grün/orange/rot) schätzt die humanitäre Auswirkung, nicht die Sturmstärke; Wind = höchste gemeldete Windgeschwindigkeit des Sturms.`,
      };
    },
  },
  {
    id: 'gdacs-geo.geometry',
    title: 'Tropische Wirbelstürme – Geometriebündel laufender Stürme (GDACS, intern)',
    nominal: 'FORECAST',
    ttlMs: 60 * 60e3, refreshMs: 60 * 60e3, staleOkMs: 12 * 3600e3,
    sourceUrl: `${API}/polygons/getgeometry?eventtype=TC`,
    async load(ctx) {
      const out = { tracks: [], areas: [], points: [], storms: [], failed: [] };
      // The fetcher's pacing timers are unref'd; this interval keeps one-shot scripts (scripts/try.mjs) alive between the sequential requests.
      const keep = setInterval(() => {}, 1000);
      let skipped = 0, cause = null;
      try {
        const { value } = await ctx.dataset('gdacs-geo.storms');
        const current = value.features.filter((f) => f.current).sort((a, b) => (b.modified ?? 0) - (a.modified ?? 0));
        skipped = Math.max(0, current.length - MAX_EVENTS);
        for (const ev of current.slice(0, MAX_EVENTS)) {
          try {
            const g = await ctx.fetchJson(`${API}/polygons/getgeometry?eventtype=TC&eventid=${encodeURIComponent(ev.eventid)}&episodeid=${encodeURIComponent(ev.episodeid)}`, { timeoutMs: 40_000 });
            parseGeometry(ev, g, out);
            out.storms.push(ev.name);
          } catch (e) { out.failed.push(ev.name); cause ??= String(e?.message ?? e).slice(0, 160); }
        }
      } finally { clearInterval(keep); }
      if (out.failed.length && !out.storms.length) throw new Error(`GDACS: Geometrie für ${out.failed.join(', ')} nicht abrufbar (${cause})`);
      out.areas.sort((a, b) => (a.kmh ?? 0) - (b.kmh ?? 0));
      out.points.sort((a, b) => a.t - b.t);
      const issued = [...out.tracks, ...out.areas].reduce((m, f) => Math.max(m, f.issued ?? 0), 0);
      return {
        data: out, dataTime: issued || Date.now(), count: out.tracks.length + out.areas.length + out.points.length,
        note: `${out.storms.length ? `Laufende Stürme: ${out.storms.join(', ')}.` : 'Derzeit führt GDACS keinen laufenden tropischen Wirbelsturm.'}${out.failed.length ? ` Nicht abrufbar: ${out.failed.join(', ')}.` : ''}${skipped ? ` ${skipped} weitere laufende Stürme wegen der Abrufbegrenzung ausgelassen.` : ''}`,
      };
    },
  },
  trackDataset(0),
  trackDataset(1),
  {
    id: 'gdacs-geo.trackpoints',
    title: 'Tropische Wirbelstürme – Positionen entlang der Zugbahn (GDACS)',
    nominal: 'FORECAST',
    ttlMs: 10 * 60e3, refreshMs: 60 * 60e3, staleOkMs: 12 * 3600e3,
    sourceUrl: `${API}/polygons/getgeometry?eventtype=TC`,
    async load(ctx) {
      const { value, meta } = await bundle(ctx);
      return {
        data: { features: value.points }, dataTime: meta.dataTime, count: value.points.length,
        note: `Positionen im Abstand der Lagemeldungen; Feld „Prognose“ = 1 für Zeitpunkte nach der letzten Lagemeldung (Prognose), 0 für analysierte Positionen. ${NOTE_AGE} ${meta.note ?? ''}`.trim(),
      };
    },
  },
  {
    id: 'gdacs-geo.areas',
    title: 'Tropische Wirbelstürme – Unsicherheitskegel und Windfelder (GDACS)',
    nominal: 'FORECAST',
    ttlMs: 10 * 60e3, refreshMs: 60 * 60e3, staleOkMs: 12 * 3600e3,
    unit: 'km/h (Windschwelle)',
    sourceUrl: `${API}/polygons/getgeometry?eventtype=TC`,
    params: { kind: { default: 'cone', enum: ['cone', 'wind', 'radii'] } },
    async load(ctx, p) {
      const { value, meta } = await bundle(ctx);
      const features = value.areas.filter((f) => f.kind === p.kind);
      const what = p.kind === 'cone' ? 'Unsicherheitskegel der Zugbahnprognose (Prognose, keine Beobachtung).'
        : p.kind === 'wind' ? 'Von GDACS berechnete Gebiete mit Wind ≥ 60/90/120 km/h entlang der gesamten Zugbahn – zurückliegender Teil aus Analysen, künftiger Teil aus der Prognose (Modellrechnung).'
          : 'Windradien (≥ 60/90/120 km/h) zu einzelnen Zeitpunkten: letzte Analyse und Prognosezeitpunkte (Modellrechnung).';
      return { data: { features, kind: p.kind }, dataTime: meta.dataTime, count: features.length, note: `${what} ${NOTE_AGE} ${meta.note ?? ''}`.trim() };
    },
  },
];

const ALERT_COL = { 1: '#3fb950', 2: '#ff9f1a', 3: '#ff4d3d' };
const F_COMMON = [
  { key: 'storm', de: 'Sturm', en: 'Storm', fmt: 'text' },
  { key: 'issued', de: 'Lagemeldung vom', en: 'Advisory time', fmt: 'datetime' },
  { key: 'agency', de: 'Quelle der Sturmdaten', en: 'Storm data source', fmt: 'text' },
  { key: 'url', de: 'GDACS-Bericht', en: 'GDACS report', fmt: 'url' },
];

export const layers = [
  {
    id: 'gdacs-tc-stuerme', cat: 'weather',
    title: { de: 'Tropische Wirbelstürme weltweit (GDACS)', en: 'Tropical cyclones worldwide (GDACS)' },
    desc: {
      de: 'Tropische Wirbelstürme aller Ozeanbecken aus dem Katastrophenwarnsystem GDACS (EU-Kommission / UN): letzte gemeldete Position, höchste Windgeschwindigkeit und Warnstufe. Die Warnstufe schätzt die humanitäre Auswirkung, nicht die Sturmstärke. Daten folgen den Lagemeldungen der Warnzentren mit Verzug.',
      en: 'Tropical cyclones in all ocean basins from the disaster alert system GDACS (European Commission / UN): last reported position, maximum wind speed and alert level. The alert level estimates humanitarian impact, not storm intensity. Data follow the advisories of the warning centres with a delay.',
    },
    kind: 'points', dataset: 'gdacs-geo.storms', params: { days: '14', scope: 'all' },
    options: [
      { key: 'days', de: 'Zeitraum', en: 'Period', type: 'select', param: true, default: '14', choices: [{ v: '7', de: '7 Tage', en: '7 days' }, { v: '14', de: '14 Tage', en: '14 days' }, { v: '30', de: '30 Tage', en: '30 days' }, { v: '90', de: '90 Tage', en: '90 days' }] },
      { key: 'scope', de: 'Auswahl', en: 'Selection', type: 'select', param: true, default: 'all', choices: [{ v: 'all', de: 'Alle Stürme im Zeitraum', en: 'All storms in period' }, { v: 'current', de: 'Nur laufende Stürme', en: 'Current storms only' }] },
    ],
    style: { shape: 'star', size: { field: 'maxWind', stops: [[60, 9], [120, 13], [250, 21]] }, color: { field: 'level', map: ALERT_COL, default: '#8b949e' }, label: { field: 'name' } },
    legend: { type: 'classes', title: { de: 'GDACS-Warnstufe (humanitäre Auswirkung)', en: 'GDACS alert level (humanitarian impact)' },
      items: [{ color: ALERT_COL[1], de: 'Grün – gering', en: 'Green – low' }, { color: ALERT_COL[2], de: 'Orange – mittel', en: 'Orange – medium' }, { color: ALERT_COL[3], de: 'Rot – hoch', en: 'Red – high' }] },
    fields: [
      { key: 'severity', de: 'Einstufung (GDACS)', en: 'Classification (GDACS)', fmt: 'text' },
      { key: 'maxWind', de: 'Höchste Windgeschwindigkeit', en: 'Maximum wind speed', unit: 'km/h', fmt: 'int' },
      { key: 'alert', de: 'Warnstufe', en: 'Alert level', fmt: 'text' },
      { key: 'countries', de: 'Betroffene Länder', en: 'Affected countries', fmt: 'text' },
      { key: 'current', de: 'Laufend', en: 'Current', fmt: 'bool' },
      { key: 'from', de: 'Beginn', en: 'Start', fmt: 'datetime' },
      { key: 't', de: 'Letzte gemeldete Lage', en: 'Last reported position', fmt: 'datetime' },
      { key: 'modified', de: 'Zuletzt geändert', en: 'Last modified', fmt: 'datetime' },
      { key: 'agency', de: 'Quelle der Sturmdaten', en: 'Storm data source', fmt: 'text' },
      { key: 'url', de: 'GDACS-Bericht', en: 'GDACS report', fmt: 'url' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
  {
    id: 'gdacs-tc-zugbahn', cat: 'weather',
    title: { de: 'Wirbelstürme – bisherige Zugbahn (GDACS)', en: 'Cyclones – past track (GDACS)' },
    desc: {
      de: 'Bisher zurückgelegte Zugbahn laufender tropischer Wirbelstürme aus den analysierten Positionen der Lagemeldungen (über GDACS). Beobachtungsnah, aber mit Verzug; Prognoseteil siehe eigene Ebene.',
      en: 'Past track of current tropical cyclones from the analysed positions of the advisories (via GDACS). Close to observation but delayed; the forecast part is a separate layer.',
    },
    kind: 'lines', dataset: 'gdacs-geo.track.observed',
    style: { color: { field: 'level', map: ALERT_COL, default: '#c9d1d9' }, width: 2.4, opacity: 0.95 },
    legend: { type: 'classes', title: { de: 'Bisherige Zugbahn nach GDACS-Warnstufe', en: 'Past track by GDACS alert level' },
      items: [{ color: ALERT_COL[1], de: 'Grün', en: 'Green' }, { color: ALERT_COL[2], de: 'Orange', en: 'Orange' }, { color: ALERT_COL[3], de: 'Rot', en: 'Red' }] },
    fields: [
      { key: 'maxWind', de: 'Höchste Windgeschwindigkeit', en: 'Maximum wind speed', unit: 'km/h', fmt: 'int' },
      { key: 'segments', de: 'Bahnabschnitte', en: 'Track segments', fmt: 'int' },
      { key: 'from', de: 'Beginn', en: 'Start', fmt: 'datetime' },
      ...F_COMMON,
    ],
    titleField: 'title', linkField: 'url', timeField: 'issued', defaultOn: false,
  },
  {
    id: 'gdacs-tc-prognosebahn', cat: 'weather',
    title: { de: 'Wirbelstürme – prognostizierte Zugbahn (GDACS)', en: 'Cyclones – forecast track (GDACS)' },
    desc: {
      de: 'Vorhergesagte Zugbahn laufender tropischer Wirbelstürme laut letzter Lagemeldung der Warnzentren (über GDACS). Prognose, keine Beobachtung – die Unsicherheit zeigt die Ebene „Unsicherheitskegel“.',
      en: 'Forecast track of current tropical cyclones according to the latest advisory of the warning centres (via GDACS). Forecast, not observation – the uncertainty is shown by the “uncertainty cone” layer.',
    },
    kind: 'lines', dataset: 'gdacs-geo.track.forecast',
    style: { color: '#f0f6fc', width: 2, dash: true, opacity: 0.9 },
    legend: { type: 'classes', items: [{ color: '#f0f6fc', de: 'Prognostizierte Zugbahn (gestrichelt)', en: 'Forecast track (dashed)' }] },
    fields: [{ key: 'segments', de: 'Bahnabschnitte', en: 'Track segments', fmt: 'int' }, ...F_COMMON],
    titleField: 'title', linkField: 'url', timeField: 'issued', defaultOn: false,
  },
  {
    id: 'gdacs-tc-bahnpunkte', cat: 'weather',
    title: { de: 'Wirbelstürme – Positionen mit Zeitangabe (GDACS)', en: 'Cyclones – timed positions (GDACS)' },
    desc: {
      de: 'Positionen laufender tropischer Wirbelstürme im Abstand der Lagemeldungen mit Zeitangabe (UTC). Zeitpunkte nach der letzten Lagemeldung sind Prognosen und entsprechend gekennzeichnet.',
      en: 'Positions of current tropical cyclones at advisory intervals with time (UTC). Times after the latest advisory are forecasts and marked as such.',
    },
    kind: 'points', dataset: 'gdacs-geo.trackpoints',
    style: { shape: 'circle', size: 5, color: { field: 'forecast', map: { 0: '#58a6ff', 1: '#f0f6fc' }, default: '#8b949e' } },
    legend: { type: 'classes', items: [{ color: '#58a6ff', de: 'Analysierte Position', en: 'Analysed position' }, { color: '#f0f6fc', de: 'Prognostizierte Position', en: 'Forecast position' }] },
    fields: [
      { key: 't', de: 'Zeitpunkt', en: 'Time', fmt: 'datetime' },
      { key: 'forecast', de: 'Prognose', en: 'Forecast', fmt: 'bool' },
      ...F_COMMON,
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
  {
    id: 'gdacs-tc-kegel', cat: 'weather',
    title: { de: 'Wirbelstürme – Unsicherheitskegel (GDACS)', en: 'Cyclones – uncertainty cone (GDACS)' },
    desc: {
      de: 'Unsicherheitsbereich der Zugbahnprognose laufender tropischer Wirbelstürme. Der Kegel zeigt, wo das Sturmzentrum voraussichtlich ziehen kann – nicht die Ausdehnung des Sturms. Prognose, keine Beobachtung.',
      en: 'Uncertainty area of the track forecast of current tropical cyclones. The cone shows where the storm centre may move – not the size of the storm. Forecast, not observation.',
    },
    kind: 'polygons', dataset: 'gdacs-geo.areas', params: { kind: 'cone' },
    style: { fill: '#f0f6fc', fillOpacity: 0.14, stroke: '#f0f6fc', strokeWidth: 1.2 },
    legend: { type: 'classes', items: [{ color: '#f0f6fc', de: 'Unsicherheitskegel (Prognose)', en: 'Uncertainty cone (forecast)' }] },
    fields: F_COMMON,
    titleField: 'title', linkField: 'url', timeField: 'issued', defaultOn: false,
  },
  {
    id: 'gdacs-tc-windfelder', cat: 'weather',
    title: { de: 'Wirbelstürme – Windfelder (GDACS)', en: 'Cyclones – wind fields (GDACS)' },
    desc: {
      de: 'Von GDACS berechnete Gebiete, in denen laufende tropische Wirbelstürme Windgeschwindigkeiten ab 60, 90 und 120 km/h erreichen: wahlweise entlang der gesamten Zugbahn (zurückliegend und prognostiziert) oder als Windradien zu einzelnen Zeitpunkten. Modellrechnung, keine Messung.',
      en: 'Areas computed by GDACS where current tropical cyclones reach wind speeds of at least 60, 90 and 120 km/h: either along the whole track (past and forecast) or as wind radii at single times. Model computation, not measurement.',
    },
    kind: 'polygons', dataset: 'gdacs-geo.areas', params: { kind: 'wind' },
    options: [{ key: 'kind', de: 'Darstellung', en: 'View', type: 'select', param: true, default: 'wind', choices: [{ v: 'wind', de: 'Entlang der gesamten Zugbahn', en: 'Along the whole track' }, { v: 'radii', de: 'Windradien zu einzelnen Zeitpunkten', en: 'Wind radii at single times' }] }],
    style: { fill: { field: 'cls', map: ALERT_COL, default: '#8b949e' }, fillOpacity: 0.22, stroke: '#30363d', strokeWidth: 1 },
    legend: { type: 'classes', title: { de: 'Windgeschwindigkeit mindestens', en: 'Wind speed at least' },
      items: [{ color: ALERT_COL[1], de: '60 km/h', en: '60 km/h' }, { color: ALERT_COL[2], de: '90 km/h', en: '90 km/h' }, { color: ALERT_COL[3], de: '120 km/h', en: '120 km/h' }] },
    fields: [
      { key: 'kmh', de: 'Windschwelle', en: 'Wind threshold', unit: 'km/h', fmt: 'int' },
      { key: 't', de: 'Zeitpunkt (nur Windradien)', en: 'Time (wind radii only)', fmt: 'datetime' },
      { key: 'forecast', de: 'Prognosezeitpunkt', en: 'Forecast time', fmt: 'bool' },
      ...F_COMMON,
    ],
    titleField: 'title', linkField: 'url', timeField: 'issued', defaultOn: false,
  },
];
