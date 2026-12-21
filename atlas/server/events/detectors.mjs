// Detectors of the event engine. Each one compares current values of an integrated dataset with a documented
// reference — an empirical historical distribution or an official characteristic/limit value — and reports only
// what deviates from it. Owner rules: no invented data, no causal claims; every event carries the deviation, the
// reference it was measured against, data quality, uncertainty and its sources.
//
// Detector contract: { id, category, everyMs, name:{de,en}, method:{de,en}, datasets:[…], run(x) → Promise<Finding[]> }
// x = { now, data(id, params, {stale}), baseline(key, maxAgeMs, compute), note(text) }
// Finding = { subject, ts, title, titleEn, body, bodyEn, lat, lon, region, regionEn, relevance (0..1), metric,
//             baseline, deviation, quality, uncertainty:{de,en}, sources:[…], window:{from,to}, items? }
import { KP_LEVELS } from '../sources/gfz.mjs';
import { countryByName, countryInfo } from '../sources/news-rss.mjs';

const DAY = 864e5, HOUR = 3600e3;
const nf = (lang, x, d = 1) => (x == null || !Number.isFinite(+x) ? '–' : Number(x).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: d }));
const de = (x, d) => nf('de', x, d), en = (x, d) => nf('en', x, d);
const dDe = (t) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const dEn = (t) => new Date(t).toISOString().slice(0, 10);
const dtDe = (t) => `${dDe(t)}, ${new Date(t).toISOString().slice(11, 16)} UTC`;
const dtEn = (t) => `${dEn(t)} ${new Date(t).toISOString().slice(11, 16)} UTC`;
const shareDe = (f) => (f === 0 ? '0 %' : f < 0.001 ? 'weniger als 0,1 %' : `${de(f * 100, f < 0.01 ? 2 : 1)} %`);
const shareEn = (f) => (f === 0 ? '0%' : f < 0.001 ? 'less than 0.1%' : `${en(f * 100, f < 0.01 ? 2 : 1)}%`);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function quantile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
export const median = (a) => quantile([...a].sort((x, y) => x - y), 0.5);
export const mad = (a, m = median(a)) => median(a.map((x) => Math.abs(x - m)));
/** share of observations ≥ k in a histogram given as [[value, count], …] over `total` observations */
export function shareAtLeast(hist, total, k) {
  let n = 0;
  for (const [v, c] of hist) if (v >= k) n += c;
  return total ? n / total : null;
}
function histQuantile(hist, total, q) {   // hist sorted by value; zeros implied for the remainder
  const zeros = total - hist.reduce((s, [, c]) => s + c, 0);
  let acc = zeros, target = q * total;
  if (acc >= target && zeros > 0) return 0;
  for (const [v, c] of hist) { acc += c; if (acc >= target) return v; }
  return hist.length ? hist[hist.length - 1][0] : 0;
}
const src = (meta, extra = {}) => ({
  dataset: meta.dataset, name: meta.sourceName, url: meta.sourceUrl, license: meta.license,
  status: meta.status, fetchedAt: meta.fetchedAt, dataTime: meta.dataTime ?? null, ...extra,
});
const title = (s) => String(s ?? '').toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

// ---------------------------------------------------------------------------------------------------------------
// 1. global rate of strong earthquakes
const quakeRate = {
  id: 'quake-rate', category: 'natural', everyMs: 30 * 60e3,
  name: { de: 'Starke Erdbeben weltweit (30-Tage-Rate)', en: 'Strong earthquakes worldwide (30-day rate)' },
  method: {
    de: 'Zahl der Beben ab Magnitude 6 in den letzten 30 Tagen (USGS-Echtzeitkatalog) im Vergleich mit allen 30-Tage-Fenstern seit dem 1. 1. 2000 (USGS-Katalog). Gemeldet wird, was über dem 95. Perzentil liegt.',
    en: 'Number of magnitude 6+ earthquakes in the last 30 days (USGS real-time catalogue) compared with every 30-day window since 1 Jan 2000 (USGS catalogue). Reported above the 95th percentile.',
  },
  datasets: ['usgs.quakes', 'usgs.quakes.query'],
  async run(x) {
    const y1 = new Date(x.now).getUTCFullYear();
    const base = await x.baseline(`quake-rate:v1:${y1}`, 60 * DAY, async () => {
      const day0 = Date.UTC(2000, 0, 1), end = Date.UTC(y1, 0, 1), nDays = Math.round((end - day0) / DAY);
      const daily = new Int32Array(nDays);
      let n = 0;
      for (let y = 2000; y < y1; y += 5) {
        const { value } = await x.data('usgs.quakes.query', { start: `${y}-01-01`, end: `${Math.min(y + 5, y1)}-01-01`, minmag: 6 }, { stale: true });
        if (value.features.length >= 20000) throw new Error(`USGS-Abfrage ${y} abgeschnitten`);
        for (const f of value.features) { const d = Math.floor((f.t - day0) / DAY); if (d >= 0 && d < nDays && f.mag >= 6) { daily[d]++; n++; } }
      }
      const sums = [];
      let s = 0;
      for (let d = 0; d < nDays; d++) { s += daily[d]; if (d >= 30) s -= daily[d - 30]; if (d >= 29) sums.push(s); }
      sums.sort((a, b) => a - b);
      const hist = [];
      for (const v of sums) { const h = hist[hist.length - 1]; if (h && h[0] === v) h[1]++; else hist.push([v, 1]); }
      return { from: '2000-01-01', to: `${y1 - 1}-12-31`, quakes: n, windows: sums.length, hist,
        p50: quantile(sums, 0.5), p95: quantile(sums, 0.95), p99: quantile(sums, 0.99), max: sums[sums.length - 1] };
    });
    const { value, meta } = await x.data('usgs.quakes', { window: 'month', minmag: '4.5' });
    const since = x.now - 30 * DAY;
    const strong = value.features.filter((f) => f.mag >= 6 && f.t >= since).sort((a, b) => b.mag - a.mag || b.t - a.t);
    const k = strong.length, ge = shareAtLeast(base.hist, base.windows, k);
    x.note(`${k} Beben ab M 6 in 30 Tagen; Median der Vergleichsfenster ${base.p50}, 95. Perzentil ${base.p95}`);
    if (!(k > base.p95)) return [];
    const top = strong[0], latest = Math.max(...strong.map((f) => f.t));
    return [{
      subject: 'global', ts: latest,
      title: `Mehr starke Erdbeben als üblich: ${k} Beben ab M 6 in 30 Tagen`,
      titleEn: `More strong earthquakes than usual: ${k} of magnitude 6+ in 30 days`,
      body: `Der USGS-Echtzeitkatalog verzeichnet weltweit ${k} Erdbeben ab Magnitude 6 in den letzten 30 Tagen (stärkstes: M ${de(top.mag)}, ${top.title}, ${dDe(top.t)}). Von ${de(base.windows, 0)} 30-Tage-Zeiträumen zwischen ${dDe(Date.parse(base.from))} und ${dDe(Date.parse(base.to))} erreichten ${shareDe(ge)} diese Zahl oder mehr (Median ${de(base.p50, 0)}, 95. Perzentil ${de(base.p95, 0)}, Höchstwert ${de(base.max, 0)}). Die Zählung sagt nichts über Ursachen oder Zusammenhänge zwischen den Beben aus.`,
      bodyEn: `The USGS real-time catalogue lists ${k} earthquakes of magnitude 6 or more worldwide in the last 30 days (strongest: M ${en(top.mag)}, ${top.title}, ${dEn(top.t)}). Of ${en(base.windows, 0)} 30-day periods between ${base.from} and ${base.to}, ${shareEn(ge)} reached this number or more (median ${base.p50}, 95th percentile ${base.p95}, maximum ${base.max}). The count says nothing about causes of, or links between, the earthquakes.`,
      lat: null, lon: null, region: 'Welt', regionEn: 'World',
      relevance: ge <= 0.001 ? 0.9 : ge <= 0.01 ? 0.75 : 0.55,
      metric: { de: 'Beben ab M 6 in 30 Tagen', en: 'M 6+ earthquakes in 30 days', unit: 'Anzahl', value: k },
      baseline: { de: 'empirische Verteilung überlappender 30-Tage-Fenster', en: 'empirical distribution of overlapping 30-day windows', period: `${base.from} – ${base.to}`, n: base.windows, median: base.p50, p95: base.p95, p99: base.p99, max: base.max },
      deviation: { share: ge, de: `${shareDe(ge)} der Vergleichsfenster erreichten ${k} oder mehr`, en: `${shareEn(ge)} of reference windows reached ${k} or more` },
      quality: { status: meta.status, de: 'Echtzeitkatalog; Magnituden jüngster Beben können noch revidiert werden', en: 'real-time catalogue; magnitudes of recent events may still be revised' },
      uncertainty: { de: 'Annahme: der Katalog ist für M ≥ 6 seit 2000 vollständig. Überlappende Fenster sind nicht unabhängig – der Anteil ist eine beschreibende Häufigkeit, kein Signifikanztest.', en: 'Assumes the catalogue is complete for M ≥ 6 since 2000. Overlapping windows are not independent – the share is a descriptive frequency, not a significance test.' },
      sources: [src(meta), { dataset: 'usgs.quakes.query', name: 'USGS ComCat (FDSN Event Web Service)', url: 'https://earthquake.usgs.gov/fdsnws/event/1/', role: 'Vergleichszeitraum', status: 'HISTORICAL', period: `${base.from} – ${base.to}`, dataTime: Date.parse(`${base.to}T23:59:59Z`) }],
      window: { from: since, to: x.now },
      items: strong.slice(0, 10).map((f) => ({ t: f.t, value: f.mag, unit: 'M', title: f.title, lon: f.lon, lat: f.lat, url: f.url })),
    }];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 2. regional clusters of earthquakes (5° cells, weekly counts)
const CELL = 5;
const cellOf = (lat, lon) => Math.floor((clamp(lat, -90, 89.999) + 90) / CELL) * (360 / CELL) + Math.floor(((((lon + 180) % 360) + 360) % 360) / CELL);
function cellBounds(c, lang) {
  const row = Math.floor(c / (360 / CELL)), col = c % (360 / CELL);
  const la0 = row * CELL - 90, lo0 = col * CELL - 180;
  const lat = (a, b) => (b <= 0 ? `${-b}–${-a}° ${lang === 'de' ? 'S' : 'S'}` : a >= 0 ? `${a}–${b}° N` : `${-a}° S – ${b}° N`);
  const lon = (a, b) => (b <= 0 ? `${-b}–${-a}° ${lang === 'de' ? 'W' : 'W'}` : a >= 0 ? `${a}–${b}° ${lang === 'de' ? 'O' : 'E'}` : `${-a}° W – ${b}° ${lang === 'de' ? 'O' : 'E'}`);
  return `${lat(la0, la0 + CELL)}, ${lon(lo0, lo0 + CELL)}`;
}
/** "46 km ENE of Ossora, Russia" → { de: 'Ossora (Russland)', en: 'Ossora (Russia)', iso3: 'RUS' } */
function regionOf(t) {
  const s = String(t ?? '').trim().replace(/^\d+(\.\d+)?\s*km\s+[NSEW]{1,3}\s+of\s+/i, '');
  const i = s.lastIndexOf(', ');
  if (i < 0) return { de: s, en: s, iso3: null };
  const place = s.slice(0, i), land = s.slice(i + 2), iso3 = countryByName(land), c = iso3 ? countryInfo(iso3) : null;
  return { de: `${place} (${c?.nameDe ?? land})`, en: `${place} (${land})`, iso3 };
}

const quakeCluster = {
  id: 'quake-cluster', category: 'natural', everyMs: 20 * 60e3,
  name: { de: 'Erdbebenhäufungen (regional, 7 Tage)', en: 'Earthquake clusters (regional, 7 days)' },
  method: {
    de: `Beben ab Magnitude 4,5 der letzten 7 Tage je ${CELL}°-Feld (USGS-Echtzeitkatalog) im Vergleich mit den Wochenzahlen desselben Felds in den letzten fünf vollen Jahren. Gemeldet ab 4 Beben, wenn höchstens 1 % der Vergleichswochen so viele oder mehr hatten.`,
    en: `Magnitude 4.5+ earthquakes of the last 7 days per ${CELL}° cell (USGS real-time catalogue) compared with the weekly counts of the same cell over the last five full years. Reported from 4 events when at most 1% of reference weeks had as many or more.`,
  },
  datasets: ['usgs.quakes', 'usgs.quakes.query'],
  async run(x) {
    const y1 = new Date(x.now).getUTCFullYear(), y0 = y1 - 5;
    const base = await x.baseline(`quake-cluster:v1:${y1}`, 60 * DAY, async () => {
      const start = Date.UTC(y0, 0, 1), end = Date.UTC(y1, 0, 1), weeks = Math.floor((end - start) / (7 * DAY));
      const per = new Map();   // cell → Map(week → count)
      let n = 0;
      for (let y = y0; y < y1; y++) {
        const { value } = await x.data('usgs.quakes.query', { start: `${y}-01-01`, end: `${y + 1}-01-01`, minmag: 4.5 }, { stale: true });
        if (value.features.length >= 20000) throw new Error(`USGS-Abfrage ${y} abgeschnitten`);
        for (const f of value.features) {
          if (!(f.mag >= 4.5)) continue;
          const w = Math.floor((f.t - start) / (7 * DAY));
          if (w < 0 || w >= weeks) continue;
          const c = cellOf(f.lat, f.lon);
          let m = per.get(c); if (!m) per.set(c, m = new Map());
          m.set(w, (m.get(w) ?? 0) + 1); n++;
        }
      }
      const cells = {};
      for (const [c, m] of per) {
        const h = new Map();
        for (const v of m.values()) h.set(v, (h.get(v) ?? 0) + 1);
        cells[c] = [...h.entries()].sort((a, b) => a[0] - b[0]);
      }
      return { from: `${y0}-01-01`, to: `${y1 - 1}-12-31`, weeks, quakes: n, cells };
    });
    const { value, meta } = await x.data('usgs.quakes', { window: 'week', minmag: '4.5' });
    const since = x.now - 7 * DAY;
    const groups = new Map();
    for (const f of value.features) {
      if (!(f.mag >= 4.5) || f.t < since) continue;
      const c = cellOf(f.lat, f.lon);
      let g = groups.get(c); if (!g) groups.set(c, g = []);
      g.push(f);
    }
    const out = [];
    let checked = 0;
    for (const [c, list] of groups) {
      checked++;
      const k = list.length;
      if (k < 4) continue;
      const hist = base.cells[c] ?? [];
      const ge = shareAtLeast(hist, base.weeks, k);
      if (ge > 0.01) continue;
      list.sort((a, b) => b.mag - a.mag || b.t - a.t);
      const top = list[0], reg = regionOf(top.title), med = histQuantile(hist, base.weeks, 0.5), mx = hist.length ? hist[hist.length - 1][0] : 0;
      const none = ge === 0;
      out.push({
        subject: `cell:${c}`, ts: Math.max(...list.map((f) => f.t)),
        title: `Erdbebenhäufung nahe ${reg.de}: ${k} Beben ab M 4,5 in 7 Tagen`,
        titleEn: `Earthquake cluster near ${reg.en}: ${k} events of M 4.5+ in 7 days`,
        body: `Im ${CELL}°-Feld ${cellBounds(c, 'de')} verzeichnet der USGS-Echtzeitkatalog in den letzten 7 Tagen ${k} Beben ab Magnitude 4,5 (stärkstes: M ${de(top.mag)} am ${dtDe(top.t)}, ${top.title}). In den ${base.weeks} Wochen ${base.from.slice(0, 4)}–${base.to.slice(0, 4)} ${none ? 'gab es in diesem Feld keine Woche mit so vielen Beben' : `hatten nur ${shareDe(ge)} der Wochen in diesem Feld so viele oder mehr`} (Median ${de(med, 0)}, Höchstwert ${de(mx, 0)} je Woche). Solche Häufungen sind häufig Nachbebenserien eines stärkeren Bebens; die Zählung unterscheidet das nicht und erlaubt keine Aussage über künftige Beben.`,
        bodyEn: `In the ${CELL}° cell ${cellBounds(c, 'en')} the USGS real-time catalogue lists ${k} earthquakes of magnitude 4.5 or more in the last 7 days (strongest: M ${en(top.mag)} on ${dtEn(top.t)}, ${top.title}). In the ${base.weeks} weeks of ${base.from.slice(0, 4)}–${base.to.slice(0, 4)} ${none ? 'no week in this cell had as many' : `only ${shareEn(ge)} of weeks in this cell had as many or more`} (median ${med}, maximum ${mx} per week). Such clusters are often aftershock sequences of a larger event; the count does not distinguish this and says nothing about future earthquakes.`,
        lat: top.lat, lon: top.lon, region: reg.de, regionEn: reg.en, iso3: reg.iso3,
        relevance: clamp((none ? 0.8 : ge <= 0.002 ? 0.7 : 0.55) + (top.mag >= 6.5 ? 0.1 : 0), 0, 0.95),
        metric: { de: 'Beben ab M 4,5 in 7 Tagen im Feld', en: 'M 4.5+ earthquakes in 7 days in the cell', unit: 'Anzahl', value: k },
        baseline: { de: `Wochenzahlen desselben ${CELL}°-Felds`, en: `weekly counts of the same ${CELL}° cell`, period: `${base.from} – ${base.to}`, n: base.weeks, median: med, max: mx },
        deviation: { share: ge, de: none ? 'keine Vergleichswoche erreichte diese Zahl' : `${shareDe(ge)} der Vergleichswochen erreichten ${k} oder mehr`, en: none ? 'no reference week reached this number' : `${shareEn(ge)} of reference weeks reached ${k} or more` },
        quality: { status: meta.status, de: 'Echtzeitkatalog; Magnituden und Lagen jüngster Beben können noch revidiert werden', en: 'real-time catalogue; magnitudes and locations of recent events may still be revised' },
        uncertainty: { de: `Feste ${CELL}°-Felder: Häufungen an Feldgrenzen verteilen sich auf zwei Felder und können unentdeckt bleiben. Rollierende 7 Tage gegenüber Kalenderwochen.`, en: `Fixed ${CELL}° cells: clusters on cell borders split across two cells and may go undetected. Rolling 7 days compared with calendar weeks.` },
        sources: [src(meta), { dataset: 'usgs.quakes.query', name: 'USGS ComCat (FDSN Event Web Service)', url: 'https://earthquake.usgs.gov/fdsnws/event/1/', role: 'Vergleichszeitraum', status: 'HISTORICAL', period: `${base.from} – ${base.to}`, dataTime: Date.parse(`${base.to}T23:59:59Z`) }],
        window: { from: since, to: x.now },
        items: list.slice(0, 12).map((f) => ({ t: f.t, value: f.mag, unit: 'M', title: f.title, lon: f.lon, lat: f.lat, url: f.url })),
      });
    }
    x.note(`${checked} Felder mit Beben geprüft, ${out.length} auffällig`);
    return out;
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 3. ship transits through maritime chokepoints (IMF PortWatch)
const chokepoints = {
  id: 'chokepoint-traffic', category: 'maritime', everyMs: 6 * HOUR,
  name: { de: 'Schiffsverkehr an Meerengen', en: 'Ship traffic at maritime chokepoints' },
  method: {
    de: 'Vorauswahl mit der PortWatch-Übersicht (Abweichung ≥ 15 % vom 90-Tage-Mittel oder ≥ 30 % vom Vorjahr); für diese Meerengen wird die Tagesreihe geladen. Kurzfristig: 7-Tage-Mittel gegen die 7-Tage-Mittel der 12 Monate davor (Median, robuste Streuung aus MAD), gemeldet ab |z| ≥ 3,5 und ≥ 20 % Abstand. Vorjahr: 28-Tage-Mittel gegen dieselben 28 Tage des Vorjahrs, gemeldet ab ± 40 % (feste Schwelle).',
    en: 'Pre-selection from the PortWatch overview (≥ 15% from the 90-day mean or ≥ 30% from last year); for those chokepoints the daily series is loaded. Short term: 7-day mean against the 7-day means of the preceding 12 months (median, robust spread from MAD), reported from |z| ≥ 3.5 and ≥ 20% distance. Year on year: 28-day mean against the same 28 days a year earlier, reported from ±40% (fixed threshold).',
  },
  datasets: ['portwatch.chokepoints', 'portwatch.chokepoint.series'],
  async run(x) {
    const { value, meta } = await x.data('portwatch.chokepoints');
    const out = [];
    let flagged = 0;
    for (const f of value.features) {
      if (!(Math.abs(f.devPct ?? 0) >= 15 || Math.abs(f.yoyPct ?? 0) >= 30)) continue;
      if (!((f.avg90 ?? 0) >= 3 || (f.prev7 ?? 0) >= 3)) continue;
      flagged++;
      let s;
      try { s = await x.data('portwatch.chokepoint.series', { id: f.id }); } catch (e) { x.note(`${f.title}: Reihe nicht verfügbar (${e.message})`); continue; }
      const ser = (s.value.series ?? []).find((q) => q.id === 'n_total');
      if (!ser?.points?.length) continue;
      const byDay = new Map(ser.points.map(([t, v]) => [Math.round(t / DAY), v]));
      const lastDay = Math.max(...byDay.keys());
      const meanOf = (d1, len, minN) => { let s2 = 0, n = 0; for (let d = d1 - len + 1; d <= d1; d++) { const v = byDay.get(d); if (v != null) { s2 += v; n++; } } return n >= minN ? s2 / n : null; };
      const cur7 = meanOf(lastDay, 7, 5);
      const ref = [];
      for (let d = lastDay - 7 - 365; d <= lastDay - 7; d++) { const m = meanOf(d, 7, 5); if (m != null) ref.push(m); }
      if (cur7 == null || ref.length < 200) continue;
      const med = median(ref), sig = Math.max(1.4826 * mad(ref, med), 0.5), z = (cur7 - med) / sig, rel7 = med > 0 ? cur7 / med - 1 : null;
      const cur28 = meanOf(lastDay, 28, 20), prev28 = meanOf(lastDay - 365, 28, 20);
      const yoy = cur28 != null && prev28 != null && prev28 > 0 ? (cur28 / prev28 - 1) * 100 : null;
      const ruleA = Math.abs(z) >= 3.5 && rel7 != null && Math.abs(rel7) >= 0.2;
      const ruleB = yoy != null && Math.abs(yoy) >= 40 && Math.max(cur28, prev28) >= 5;
      if (!ruleA && !ruleB) continue;
      const tLast = lastDay * DAY, name = f.title, low = ruleA ? z < 0 : yoy < 0;
      const imp = clamp(Math.log10(Math.max(f.yearly ?? 1, 1)) / 4.5, 0.4, 1);
      const baseRel = ruleA ? clamp(0.45 + (Math.abs(z) - 3.5) * 0.07, 0.45, 0.85) : clamp(0.4 + (Math.abs(yoy) - 40) * 0.006, 0.4, 0.75);
      const tit = ruleA
        ? [`${name}: Schiffsverkehr ${low ? 'deutlich unter' : 'deutlich über'} dem Üblichen`, `${name}: ship traffic well ${low ? 'below' : 'above'} usual`]
        : [`${name}: Schiffsverkehr ${de(Math.abs(yoy), 0)} % ${low ? 'unter' : 'über'} Vorjahr`, `${name}: ship traffic ${en(Math.abs(yoy), 0)}% ${low ? 'below' : 'above'} last year`];
      out.push({
        subject: `cp:${f.id}`, ts: tLast,
        title: tit[0], titleEn: tit[1],
        body: `Laut IMF PortWatch (aus AIS-Schiffsmeldungen geschätzte Durchfahrten) passierten in den 7 Tagen bis ${dDe(tLast)} im Mittel ${de(cur7)} Schiffe pro Tag. In den 12 Monaten davor lag das 7-Tage-Mittel im Median bei ${de(med)} (robuste Streuung ${de(sig)}); Abstand: ${de(z)} robuste Standardabweichungen${rel7 != null ? `, ${de(rel7 * 100, 0)} %` : ''}. ${yoy != null ? `28-Tage-Mittel: ${de(cur28)} gegenüber ${de(prev28)} Schiffen pro Tag im selben Zeitraum des Vorjahrs (${yoy >= 0 ? '+' : ''}${de(yoy, 0)} %).` : 'Für das Vorjahr fehlen genügend Tageswerte.'} Die Daten nennen keine Ursachen.`,
        bodyEn: `According to IMF PortWatch (transits estimated from AIS vessel reports) an average of ${en(cur7)} ships per day passed in the 7 days to ${dEn(tLast)}. Over the preceding 12 months the median 7-day mean was ${en(med)} (robust spread ${en(sig)}); distance: ${en(z)} robust standard deviations${rel7 != null ? `, ${en(rel7 * 100, 0)}%` : ''}. ${yoy != null ? `28-day mean: ${en(cur28)} against ${en(prev28)} ships per day in the same period last year (${yoy >= 0 ? '+' : ''}${en(yoy, 0)}%).` : 'Not enough daily values for last year.'} The data do not state causes.`,
        lat: f.lat, lon: f.lon, region: name, regionEn: name,
        relevance: Math.round(baseRel * (0.7 + 0.3 * imp) * 100) / 100,
        metric: { de: 'Durchfahrten pro Tag (7-Tage-Mittel)', en: 'Transits per day (7-day mean)', unit: 'Schiffe/Tag', value: Math.round(cur7 * 10) / 10 },
        baseline: { de: '7-Tage-Mittel der 12 Monate davor; Vorjahreszeitraum', en: '7-day means of the preceding 12 months; same period last year', period: `${dEn(tLast - 372 * DAY)} – ${dEn(tLast - 7 * DAY)}`, n: ref.length, median: Math.round(med * 10) / 10, spread: Math.round(sig * 10) / 10, prev28: prev28 == null ? null : Math.round(prev28 * 10) / 10 },
        deviation: { z: Math.round(z * 10) / 10, pct7: rel7 == null ? null : Math.round(rel7 * 1000) / 10, yoyPct: yoy == null ? null : Math.round(yoy * 10) / 10, rules: [ruleA && 'kurzfristig', ruleB && 'Vorjahr'].filter(Boolean),
          de: ruleA ? `${de(z)} robuste Standardabweichungen vom Median` : `${yoy >= 0 ? '+' : ''}${de(yoy, 0)} % gegenüber Vorjahr`, en: ruleA ? `${en(z)} robust standard deviations from the median` : `${yoy >= 0 ? '+' : ''}${en(yoy, 0)}% year on year` },
        quality: { status: s.meta.status, de: `Schätzung aus AIS-Daten; letzter Tageswert ${dDe(tLast)} (PortWatch veröffentlicht mit etwa einer Woche Verzug)`, en: `estimate from AIS data; last daily value ${dEn(tLast)} (PortWatch publishes with about one week delay)` },
        uncertainty: { de: 'AIS-Erfassungslücken und Änderungen der Methodik der Quelle sind möglich. Saisonale Muster sind nur über den 12-Monats- und den Vorjahresvergleich berücksichtigt; die Vorjahresregel ist eine feste Schwelle, kein statistischer Test.', en: 'AIS coverage gaps and methodology changes at the source are possible. Seasonality is only covered through the 12-month and year-on-year comparisons; the year-on-year rule is a fixed threshold, not a statistical test.' },
        sources: [src(s.meta, { url: f.url || s.meta.sourceUrl }), src(meta, { role: 'Vorauswahl' })],
        window: { from: tLast - 6 * DAY, to: tLast + DAY - 1 },
      });
    }
    x.note(`${value.features.length} Meerengen, ${flagged} vorausgewählt, ${out.length} auffällig`);
    return out;
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 4. geomagnetic storms (NOAA SWPC now, GFZ Kp record since 1932 as reference)
const kpLabel = (k) => { const i = Math.round(k * 3), b = Math.floor((i + 1) / 3), r = i - b * 3; return `${b}${r === -1 ? '−' : r === 1 ? '+' : ''}`; };
const geomagnetic = {
  id: 'geomagnetic-storm', category: 'space', everyMs: 30 * 60e3,
  name: { de: 'Geomagnetische Stürme', en: 'Geomagnetic storms' },
  method: {
    de: 'Höchster beobachteter oder geschätzter planetarer Kp-Index der letzten 72 Stunden (NOAA SWPC). Gemeldet ab Kp 5− (Sturmniveau; NOAA-Skala G1 bei Kp 5). Vergleich: Anteil der Drei-Stunden-Intervalle seit 1932 und in den letzten 30 vollen Jahren mit mindestens diesem Wert (GFZ).',
    en: 'Highest observed or estimated planetary Kp index of the last 72 hours (NOAA SWPC). Reported from Kp 5− (storm level; NOAA scale G1 at Kp 5). Reference: share of three-hour intervals since 1932 and in the last 30 full years with at least this value (GFZ).',
  },
  datasets: ['swpc.kp', 'gfz.kp.history'],
  async run(x) {
    const { value, meta } = await x.data('swpc.kp');
    const rows = value.rows.filter((r) => r.kind !== 'predicted' && r.t >= x.now - 72 * HOUR && r.t <= x.now);
    if (!rows.length) { x.note('keine beobachteten Werte der letzten 72 h'); return []; }
    const peak = rows.reduce((a, b) => (b.kp > a.kp || (b.kp === a.kp && b.t > a.t) ? b : a));
    x.note(`höchster Kp der letzten 72 h: ${kpLabel(peak.kp)} (${dtDe(peak.t)})`);
    if (peak.kp < 4.667 - 0.01) return [];
    const { value: hist, meta: hmeta } = await x.data('gfz.kp.history', {}, { stale: true });
    const lvl = [...KP_LEVELS].reverse().find((L) => peak.kp >= L.kp - 0.01) ?? KP_LEVELS[0];
    const shAll = hist.exceed.all.levels.find((L) => L.label === lvl.label), sh30 = hist.exceed.last30.levels.find((L) => L.label === lvl.label);
    const scale = rows.filter((r) => r.scale).sort((a, b) => b.kp - a.kp)[0]?.scale ?? null;
    const lab = kpLabel(peak.kp);
    return [{
      subject: 'kp', ts: peak.t,
      title: `Geomagnetischer Sturm: Kp ${lab}${scale ? ` (${scale})` : ''}`,
      titleEn: `Geomagnetic storm: Kp ${lab}${scale ? ` (${scale})` : ''}`,
      body: `NOAA SWPC meldet für das Drei-Stunden-Intervall ab ${dtDe(peak.t)} einen planetaren Kp-Index von ${lab}${scale ? ` (NOAA-Skala ${scale})` : ''}. Kp ${lvl.label} oder mehr erreichten seit 1932 ${shareDe(shAll.share)} aller Drei-Stunden-Intervalle, in den Jahren ${hist.exceed.last30.from}–${hist.exceed.last30.to} ${shareDe(sh30.share)} (Referenz: GFZ-Kp-Reihe). Kp ist ein planetarer Index; regionale Auswirkungen lassen sich daraus nicht ableiten.`,
      bodyEn: `NOAA SWPC reports a planetary Kp index of ${lab}${scale ? ` (NOAA scale ${scale})` : ''} for the three-hour interval starting ${dtEn(peak.t)}. Kp ${lvl.label} or more occurred in ${shareEn(shAll.share)} of all three-hour intervals since 1932 and in ${shareEn(sh30.share)} in ${hist.exceed.last30.from}–${hist.exceed.last30.to} (reference: GFZ Kp record). Kp is a planetary index; regional effects cannot be derived from it.`,
      lat: null, lon: null, region: 'Erde (planetar)', regionEn: 'Earth (planetary)',
      relevance: clamp(0.45 + (peak.kp - 4.667) * 0.12, 0.45, 0.95),
      metric: { de: 'planetarer Kp-Index (Höchstwert 72 h)', en: 'planetary Kp index (72 h maximum)', unit: 'Kp', value: Math.round(peak.kp * 1000) / 1000 },
      baseline: { de: `Anteil der Drei-Stunden-Intervalle mit Kp ≥ ${lvl.label}`, en: `share of three-hour intervals with Kp ≥ ${lvl.label}`, period: `1932 – ${hist.exceed.all.to}`, n: hist.exceed.all.intervals, shareAll: shAll.share, share30: sh30.share },
      deviation: { share: shAll.share, de: `${shareDe(shAll.share)} der Intervalle seit 1932 erreichten Kp ${lvl.label} oder mehr`, en: `${shareEn(shAll.share)} of intervals since 1932 reached Kp ${lvl.label} or more` },
      quality: { status: meta.status, de: 'Echtzeit-Kp von NOAA SWPC (vorläufig); der endgültige Kp wird vom GFZ veröffentlicht und kann abweichen', en: 'real-time Kp from NOAA SWPC (provisional); the definitive Kp is published by GFZ and may differ' },
      uncertainty: { de: 'SWPC-Echtzeitwerte und GFZ-Referenzreihe sind verschiedene Ableitungen desselben Index; Abweichungen um ein Drittel sind möglich.', en: 'SWPC real-time values and the GFZ reference record are different derivations of the same index; differences of one third are possible.' },
      sources: [src(meta), src(hmeta, { role: 'Vergleichsreihe' })],
      window: { from: x.now - 72 * HOUR, to: x.now },
      items: rows.filter((r) => r.kp >= 4.667 - 0.01).sort((a, b) => b.t - a.t).slice(0, 12).map((r) => ({ t: r.t, value: r.kp, unit: 'Kp', title: `${kpLabel(r.kp)}${r.scale ? ` (${r.scale})` : ''} · ${r.kind}` })),
    }];
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 5. water levels against the gauges' official characteristic values (PEGELONLINE, WSV)
const waterLevels = {
  id: 'water-level', category: 'natural', everyMs: 30 * 60e3,
  name: { de: 'Wasserstände an Bundeswasserstraßen', en: 'Water levels on federal waterways' },
  method: {
    de: 'Aktueller Wasserstand je Pegel gegen die amtlichen Kennwerte der WSV: über dem mittleren Hochwasser (MHW) = Hochwasser, mindestens 5 cm (und mindestens 10 % des Abstands MW–MNW) unter dem mittleren Niedrigwasser (MNW) = Niedrigwasser; zusammengefasst je Gewässer. Zusätzlich angegeben: höchster Schifffahrtswasserstand (HSW) und höchster bekannter Wasserstand (HHW).',
    en: 'Current water level per gauge against the official WSV characteristic values: above mean high water (MHW) = high water, at least 5 cm (and at least 10% of the MW–MNW gap) below mean low water (MNW) = low water; grouped per waterway. Also shown: highest navigable water level (HSW) and highest known water level (HHW).',
  },
  datasets: ['pegelonline.levels'],
  async run(x) {
    const { value, meta } = await x.data('pegelonline.levels');
    const groups = new Map();
    let n = 0;
    for (const f of value.features) {
      if (f.w == null || !(f.t >= x.now - 24 * HOUR)) continue;
      n++;
      let kind = null;
      if (f.mhw != null && f.w > f.mhw) kind = 'high';
      else if (f.mnw != null && f.mnw - f.w >= Math.max(5, 0.1 * ((f.mw ?? f.mnw) - f.mnw))) kind = 'low';   // trivial shortfalls (a few cm) are not reported
      if (!kind) continue;
      const key = `${kind}:${f.water}`;
      let g = groups.get(key); if (!g) groups.set(key, g = { kind, water: f.water, list: [] });
      g.list.push(f);
    }
    const out = [];
    for (const g of groups.values()) {
      const high = g.kind === 'high';
      g.list.sort((a, b) => (high ? (b.w - b.mhw) - (a.w - a.mhw) : (a.w - a.mnw) - (b.w - b.mnw)));
      const top = g.list[0], water = title(g.water), k = g.list.length;
      const overHsw = g.list.filter((f) => f.hsw != null && f.w > f.hsw).length;
      const overHhw = g.list.filter((f) => f.hhw != null && f.w > f.hhw).length;
      const diff = high ? top.w - top.mhw : top.mnw - top.w;
      const span = high ? (top.hhw != null && top.hhw > top.mhw ? top.hhw - top.mhw : null) : (top.mnw != null && top.mw != null ? top.mw - top.mnw : null);
      const r = span ? clamp(diff / span, 0, 1.5) : 0.2;
      const rel = clamp((high ? 0.4 : 0.3) + r * 0.35 + (overHsw ? 0.1 : 0) + (overHhw ? 0.15 : 0) + Math.min(k - 1, 5) * 0.02, 0.3, 0.95);
      const stn = title(top.title);
      const pg = (f) => `${title(f.title)} ${de(f.w, 0)} cm`;
      out.push({
        subject: `${g.kind}:${g.water}`, ts: Math.max(...g.list.map((f) => f.t)),
        title: high ? `Hochwasser ${water}: ${k} Pegel über MHW` : `Niedrigwasser ${water}: ${k} Pegel unter MNW`,
        titleEn: high ? `High water ${water}: ${k} gauge(s) above MHW` : `Low water ${water}: ${k} gauge(s) below MNW`,
        body: high
          ? `${k} Pegel ${k === 1 ? 'liegt' : 'liegen'} über dem mittleren Hochwasser (MHW). Größte Überschreitung: ${stn} mit ${de(top.w, 0)} cm, ${de(diff, 0)} cm über MHW (${de(top.mhw, 0)} cm)${top.hhw != null ? `; höchster bekannter Wasserstand HHW ${de(top.hhw, 0)} cm` : ''}${top.hsw != null ? `; höchster Schifffahrtswasserstand HSW ${de(top.hsw, 0)} cm` : ''}. ${overHsw ? `${overHsw} Pegel über HSW. ` : ''}${overHhw ? `${overHhw} Pegel über dem bisher höchsten bekannten Stand. ` : ''}Messzeit ${dtDe(top.t)}. ${k > 1 ? `Weitere: ${g.list.slice(1, 5).map(pg).join(', ')}.` : ''}`
          : `${k} Pegel ${k === 1 ? 'liegt' : 'liegen'} unter dem mittleren Niedrigwasser (MNW). Größte Unterschreitung: ${stn} mit ${de(top.w, 0)} cm, ${de(diff, 0)} cm unter MNW (${de(top.mnw, 0)} cm; Mittelwasser MW ${de(top.mw, 0)} cm). Messzeit ${dtDe(top.t)}. ${k > 1 ? `Weitere: ${g.list.slice(1, 5).map(pg).join(', ')}.` : ''}`,
        bodyEn: high
          ? `${k} gauge(s) above mean high water (MHW). Largest exceedance: ${stn} at ${en(top.w, 0)} cm, ${en(diff, 0)} cm above MHW (${en(top.mhw, 0)} cm)${top.hhw != null ? `; highest known level HHW ${en(top.hhw, 0)} cm` : ''}${top.hsw != null ? `; highest navigable level HSW ${en(top.hsw, 0)} cm` : ''}. ${overHsw ? `${overHsw} gauge(s) above HSW. ` : ''}${overHhw ? `${overHhw} gauge(s) above the highest known level. ` : ''}Measured ${dtEn(top.t)}.`
          : `${k} gauge(s) below mean low water (MNW). Largest shortfall: ${stn} at ${en(top.w, 0)} cm, ${en(diff, 0)} cm below MNW (${en(top.mnw, 0)} cm; mean water MW ${en(top.mw, 0)} cm). Measured ${dtEn(top.t)}.`,
        lat: top.lat, lon: top.lon, region: `${water} (Deutschland)`, regionEn: `${water} (Germany)`,
        relevance: Math.round(rel * 100) / 100,
        metric: { de: `Wasserstand ${stn}`, en: `Water level ${stn}`, unit: 'cm', value: top.w },
        baseline: { de: high ? 'mittleres Hochwasser (MHW) des Pegels' : 'mittleres Niedrigwasser (MNW) des Pegels', en: high ? 'mean high water (MHW) of the gauge' : 'mean low water (MNW) of the gauge', value: high ? top.mhw : top.mnw, unit: 'cm', mw: top.mw, hhw: top.hhw, hsw: top.hsw },
        deviation: { cm: high ? diff : -diff, gauges: k, overHsw, overHhw, de: `${de(diff, 0)} cm ${high ? 'über MHW' : 'unter MNW'}`, en: `${en(diff, 0)} cm ${high ? 'above MHW' : 'below MNW'}` },
        quality: { status: meta.status, de: 'ungeprüfte Rohdaten der Pegel; Kennwerte laut WSV-Stammdaten (Bezugszeitraum je Pegel unterschiedlich)', en: 'unchecked raw gauge data; characteristic values from WSV master data (reference period differs per gauge)' },
        uncertainty: { de: 'Einzelne Messwerte können fehlerhaft sein; MHW/MNW sind langjährige Mittelwerte, keine Warnschwellen. Amtliche Hochwasserwarnungen geben die Länder heraus.', en: 'Single readings may be faulty; MHW/MNW are long-term means, not warning thresholds. Official flood warnings are issued by the federal states.' },
        sources: [src(meta, { url: top.url || meta.sourceUrl })],
        window: { from: x.now - 24 * HOUR, to: x.now },
        items: g.list.slice(0, 12).map((f) => ({ t: f.t, value: f.w, unit: 'cm', title: `${title(f.title)} (km ${f.km ?? '–'}) – ${high ? 'MHW' : 'MNW'} ${high ? f.mhw : f.mnw} cm`, lon: f.lon, lat: f.lat, url: f.url })),
      });
    }
    x.note(`${n} aktuelle Pegel geprüft, ${out.length} Gewässer auffällig`);
    return out;
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 6. air quality against legal hourly thresholds and the UBA air quality index (Germany)
const AIR = [
  { c: 'no2', v: 200, de: 'NO₂ über 200 µg/m³ (Stundengrenzwert)', en: 'NO₂ above 200 µg/m³ (hourly limit value)', law: { de: 'Ein-Stunden-Grenzwert für Stickstoffdioxid nach 39. BImSchV (18 Überschreitungen je Kalenderjahr zulässig)', en: 'one-hour limit value for nitrogen dioxide under the 39th BImSchV (18 exceedances allowed per calendar year)' } },
  { c: 'o3', v: 240, de: 'Ozon über 240 µg/m³ (Alarmschwelle)', en: 'Ozone above 240 µg/m³ (alert threshold)', law: { de: 'Alarmschwelle für Ozon nach 39. BImSchV (Stundenmittel)', en: 'alert threshold for ozone under the 39th BImSchV (hourly mean)' } },
  { c: 'o3', v: 180, de: 'Ozon über 180 µg/m³ (Informationsschwelle)', en: 'Ozone above 180 µg/m³ (information threshold)', law: { de: 'Informationsschwelle für Ozon nach 39. BImSchV (Stundenmittel)', en: 'information threshold for ozone under the 39th BImSchV (hourly mean)' } },
  { c: 'so2', v: 350, de: 'SO₂ über 350 µg/m³ (Stundengrenzwert)', en: 'SO₂ above 350 µg/m³ (hourly limit value)', law: { de: 'Ein-Stunden-Grenzwert für Schwefeldioxid nach 39. BImSchV (24 Überschreitungen je Kalenderjahr zulässig)', en: 'one-hour limit value for sulphur dioxide under the 39th BImSchV (24 exceedances allowed per calendar year)' } },
];
const airQuality = {
  id: 'air-quality', category: 'environment', everyMs: 60 * 60e3,
  name: { de: 'Luftqualität Deutschland (Schwellenwerte)', en: 'Air quality Germany (thresholds)' },
  method: {
    de: 'Vorläufige Stundenmittel der Messstationen (Umweltbundesamt) gegen die Stundenschwellen der 39. BImSchV (NO₂ 200, SO₂ 350, Ozon 180/240 µg/m³) sowie die UBA-Indexstufe „sehr schlecht“; zusammengefasst je Bundesland. Werte älter als 3 Stunden werden nicht bewertet.',
    en: 'Provisional hourly means of the monitoring stations (German Environment Agency) against the hourly thresholds of the 39th BImSchV (NO₂ 200, SO₂ 350, ozone 180/240 µg/m³) and the UBA index class "very poor"; grouped per federal state. Values older than 3 hours are not assessed.',
  },
  datasets: ['uba-air.stations'],
  async run(x) {
    const { value, meta } = await x.data('uba-air.stations', { component: 'index' });
    const fresh = value.features.filter((f) => f.t >= x.now - 3 * HOUR);
    const groups = new Map();
    for (const f of fresh) {
      const hit = AIR.find((L) => f[L.c] != null && f[L.c] > L.v);
      const rule = hit ? hit : f.lqi === 4 ? { c: 'lqi', v: 4, de: 'Luftqualität „sehr schlecht“ (UBA-Index)', en: 'Air quality "very poor" (UBA index)', law: { de: 'höchste Stufe des Luftqualitätsindex des Umweltbundesamtes', en: 'highest class of the German Environment Agency air quality index' } } : null;
      if (!rule) continue;
      const state = f.state || 'Deutschland';
      const key = `${rule.c}:${rule.v}:${state}`;
      let g = groups.get(key); if (!g) groups.set(key, g = { rule, state, list: [] });
      g.list.push(f);
    }
    const out = [];
    for (const g of groups.values()) {
      const { rule } = g, isLqi = rule.c === 'lqi';
      g.list.sort((a, b) => (isLqi ? (b.pm10 ?? 0) - (a.pm10 ?? 0) : b[rule.c] - a[rule.c]));
      const top = g.list[0], k = g.list.length;
      const line = (f, lang) => `${f.title}${f.city && !String(f.title).includes(f.city) ? ` (${f.city})` : ''}: ${isLqi ? `${lang === 'de' ? 'Index' : 'index'} ${lang === 'de' ? f.lqiDe : f.lqiEn}${f.pm10 != null ? `, PM10 ${f.pm10} µg/m³` : ''}${f.no2 != null ? `, NO₂ ${f.no2} µg/m³` : ''}` : `${f[rule.c]} µg/m³`}`;
      out.push({
        subject: `${rule.c}:${rule.v}:${g.state}`, ts: Math.max(...g.list.map((f) => f.t)),
        title: `${rule.de}: ${k} Station${k === 1 ? '' : 'en'} in ${g.state}`,
        titleEn: `${rule.en}: ${k} station(s) in ${g.state}`,
        body: `Vorläufige Stundenmittel des Umweltbundesamtes (Stand ${dtDe(top.t)}): ${g.list.slice(0, 5).map((f) => line(f, 'de')).join('; ')}. Bezug: ${rule.law.de}. Die Werte sind ungeprüft und können nachträglich korrigiert werden; über Ursachen sagen sie nichts aus.`,
        bodyEn: `Provisional hourly means of the German Environment Agency (as of ${dtEn(top.t)}): ${g.list.slice(0, 5).map((f) => line(f, 'en')).join('; ')}. Reference: ${rule.law.en}. The values are unchecked and may be corrected later; they say nothing about causes.`,
        lat: top.lat, lon: top.lon, region: `${g.state} (Deutschland)`, regionEn: `${g.state} (Germany)`,
        relevance: Math.round(clamp(isLqi ? 0.4 + Math.min(k - 1, 6) * 0.03 : 0.5 + clamp(top[rule.c] / rule.v - 1, 0, 1) * 0.3 + (rule.c === 'o3' && rule.v === 240 ? 0.15 : 0), 0.35, 0.95) * 100) / 100,
        metric: { de: isLqi ? 'UBA-Luftqualitätsindex' : `${rule.c.toUpperCase()} Stundenmittel (höchster Wert)`, en: isLqi ? 'UBA air quality index' : `${rule.c.toUpperCase()} hourly mean (highest value)`, unit: isLqi ? 'Stufe 0–4' : 'µg/m³', value: isLqi ? 4 : top[rule.c] },
        baseline: { de: rule.law.de, en: rule.law.en, value: rule.v, unit: isLqi ? 'Stufe' : 'µg/m³' },
        deviation: { stations: k, de: isLqi ? `${k} Station${k === 1 ? '' : 'en'} mit Indexstufe „sehr schlecht“` : `höchster Wert ${top[rule.c]} µg/m³ (${de((top[rule.c] / rule.v - 1) * 100, 0)} % über der Schwelle)`, en: isLqi ? `${k} station(s) with index class "very poor"` : `highest value ${top[rule.c]} µg/m³ (${en((top[rule.c] / rule.v - 1) * 100, 0)}% above the threshold)` },
        quality: { status: meta.status, de: 'vorläufige, ungeprüfte Messwerte', en: 'provisional, unchecked measurements' },
        uncertainty: { de: 'Einzelne Stundenwerte können Messfehler enthalten. Eine Überschreitung eines Stundenwerts ist für sich noch kein Verstoß gegen einen Grenzwert, der eine Zahl zulässiger Überschreitungen je Jahr vorsieht.', en: 'Single hourly values may contain measurement errors. One exceedance of an hourly value is not in itself a breach of a limit value that allows a number of exceedances per year.' },
        sources: [src(meta)],
        window: { from: x.now - 3 * HOUR, to: x.now },
        items: g.list.slice(0, 12).map((f) => ({ t: f.t, value: isLqi ? f.pm10 : f[rule.c], unit: 'µg/m³', title: `${f.title}${f.city ? ` (${f.city})` : ''}`, lon: f.lon, lat: f.lat })),
      });
    }
    x.note(`${fresh.length} aktuelle Stationen geprüft, ${out.length} Gruppen auffällig`);
    return out;
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 7. exchange rates: the latest daily change of every ECB euro reference rate against that currency's own daily
//    changes over the two years before (no fixed thresholds per currency: a pegged currency and a floating one are each
//    measured against themselves)
const FX_Q = 0.99, FX_MIN = 0.5, FX_DAYS = 730;
const fxPct = (r) => (Math.exp(r) - 1) * 100;
const fxMove = {
  id: 'fx-move', category: 'economy', everyMs: 3 * HOUR,
  name: { de: 'Ungewöhnliche Wechselkursbewegungen (EZB-Referenzkurse)', en: 'Unusual exchange-rate moves (ECB reference rates)' },
  method: {
    de: `Für jede Währung, die die EZB gegenüber dem Euro notiert: Veränderung des jüngsten Referenzkurses gegenüber dem vorigen Kurs (logarithmisch), verglichen mit den Tagesveränderungen derselben Währung in den ${FX_DAYS} Tagen davor (rund 500 Werte). Gemeldet, wenn der Betrag über dem ${FX_Q * 100}-%-Quantil dieser Beträge liegt und mindestens ${FX_MIN} % ausmacht. Liegen am selben Tag mindestens ein Drittel der Währungen (und mindestens 5) in dieselbe Richtung über ihrer Schwelle, fasst ein gemeinsamer Befund sie zusammen.`,
    en: `For every currency the ECB quotes against the euro: change of the latest reference rate against the previous rate (logarithmic), compared with the daily changes of the same currency over the ${FX_DAYS} days before (about 500 values). Reported when its size is above the ${FX_Q * 100}% quantile of those sizes and at least ${FX_MIN}%. When at least a third of the currencies (and at least 5) are beyond their threshold in the same direction on the same day, one joint finding groups them.`,
  },
  datasets: ['ecb.fx'],
  async run(x) {
    const { value: d, meta } = await x.data('ecb.fx');
    const n = d.dates.length, last = n - 1, tLast = Date.parse(d.lastDate);
    const ts = meta.dataTime ?? tLast;
    const cand = [];
    let compared = 0;
    for (const c of d.currencies) {
      if (c.last !== d.lastDate) continue;                       // no longer quoted
      const vals = d.series[c.code];
      const rets = [];                                            // changes between consecutive quoted days
      for (let i = 0, p = -1; i < n; i++) { if (vals[i] == null) continue; if (p >= 0) rets.push({ i, p, r: Math.log(vals[i] / vals[p]) }); p = i; }
      const cur = rets[rets.length - 1];
      if (!cur || cur.i !== last) continue;
      const base = rets.slice(0, -1).filter((q) => tLast - Date.parse(d.dates[q.i]) <= FX_DAYS * DAY);
      if (base.length < 300) { x.note(`${c.code}: nur ${base.length} Vergleichswerte`); continue; }
      compared++;
      const abs = base.map((q) => Math.abs(q.r)).sort((a, b) => a - b);
      const q99 = quantile(abs, FX_Q), a = Math.abs(cur.r);
      let since = null;                                           // last earlier change at least as large (loaded period)
      for (let k = rets.length - 2; k >= 0; k--) if (Math.abs(rets[k].r) >= a) { since = d.dates[rets[k].i]; break; }
      cand.push({ c, cur, a, q99, n: base.length, share: abs.filter((v) => v >= a).length / abs.length, since,
        from: d.dates[base[0].i], to: d.dates[base[base.length - 1].i], prevDate: d.dates[cur.p], v: vals[cur.i], pv: vals[cur.p],
        hit: a > q99 && fxPct(a) >= FX_MIN });
    }
    if (compared < 10) throw new Error(`nur ${compared} Währungen mit genügend Vergleichswerten`);
    const hits = cand.filter((q) => q.hit);
    const up = hits.filter((q) => q.cur.r > 0), down = hits.filter((q) => q.cur.r < 0);
    const broad = [up, down].find((g) => g.length >= 5 && g.length >= compared / 3) ?? null;
    const sources = (list) => [src(meta, { url: list.length === 1 ? list[0].c.url : meta.sourceUrl })];
    const quality = { status: meta.status, de: `amtliche Referenzkurse der EZB vom ${dDe(tLast)} (14:15 MEZ/MESZ, veröffentlicht gegen 16:00); laut EZB nur zur Information, keine Handelskurse`, en: `official ECB reference rates of ${dEn(tLast)} (14:15 CET/CEST, published around 16:00); according to the ECB for information only, not trading rates` };
    const uncertainty = { de: 'Ein Kurs zum Euro sagt nicht, von welcher der beiden Währungen eine Bewegung ausgeht. Zwischen zwei Referenzkursen können Wochenenden oder Feiertage liegen. Die Schwelle ist ein Quantil der eigenen Vergangenheit der Währung; über Ursachen sagt der Befund nichts.', en: 'A rate against the euro does not tell which of the two currencies moved. Weekends or holidays can lie between two reference rates. The threshold is a quantile of the currency\'s own past; the finding says nothing about causes.' };
    const pc = (v, lang) => `${(lang === 'de' ? de : en)(v, 2)}${lang === 'de' ? ' %' : '%'}`;
    const line = (q, lang) => `${q.c.code} ${fxPct(q.cur.r) > 0 ? '+' : ''}${pc(fxPct(q.cur.r), lang)} (${lang === 'de' ? 'Schwelle' : 'threshold'} ${pc(fxPct(q.q99), lang)})`;
    const out = [];
    if (broad) {
      const dir = broad === up;      // rates up: more currency units per euro – the euro became dearer
      const list = [...broad].sort((a, b) => b.a / b.q99 - a.a / a.q99);
      out.push({
        subject: `eur:${d.lastDate}`, ts,
        title: `Euro gegenüber ${list.length} von ${compared} Währungen ungewöhnlich stark ${dir ? 'gestiegen' : 'gefallen'}`,
        titleEn: `Euro unusually ${dir ? 'stronger' : 'weaker'} against ${list.length} of ${compared} currencies`,
        body: `Die Euro-Referenzkurse der EZB vom ${dDe(tLast)} liegen bei ${list.length} von ${compared} Währungen über der ${FX_Q * 100}-%-Schwelle ihrer eigenen Tagesveränderungen der ${FX_DAYS} Tage davor, alle in dieselbe Richtung (${dir ? 'mehr' : 'weniger'} Währungseinheiten je Euro): ${list.slice(0, 8).map((q) => line(q, 'de')).join(', ')}${list.length > 8 ? ` und ${list.length - 8} weitere` : ''}. Ob die Bewegung vom Euro oder von diesen Währungen ausgeht (etwa von einer Leitwährung, an der sich andere ausrichten), lässt sich aus Kursen zum Euro allein nicht ablesen; die Daten nennen keine Ursache.`,
        bodyEn: `The ECB euro reference rates of ${dEn(tLast)} are beyond the ${FX_Q * 100}% threshold of their own daily changes over the preceding ${FX_DAYS} days for ${list.length} of ${compared} currencies, all in the same direction (${dir ? 'more' : 'fewer'} currency units per euro): ${list.slice(0, 8).map((q) => line(q, 'en')).join(', ')}${list.length > 8 ? ` and ${list.length - 8} more` : ''}. Whether the move comes from the euro or from these currencies (for instance from an anchor currency others follow) cannot be read from rates against the euro alone; the data state no cause.`,
        lat: null, lon: null, region: 'Euroraum', regionEn: 'Euro area',
        relevance: Math.round(clamp(0.5 + 0.35 * (list.length / compared), 0.5, 0.85) * 100) / 100,
        metric: { de: 'Währungen über ihrer Schwelle (gleiche Richtung)', en: 'Currencies beyond their threshold (same direction)', unit: 'Währungen', value: list.length },
        baseline: { de: `je Währung das ${FX_Q * 100}-%-Quantil der Beträge ihrer Tagesveränderungen der ${FX_DAYS} Tage davor`, en: `per currency the ${FX_Q * 100}% quantile of the sizes of its daily changes over the preceding ${FX_DAYS} days`, period: `${list[0].from} – ${list[0].to}`, compared },
        deviation: { de: `${list.length} von ${compared} Währungen über ihrer Schwelle, Euro ${dir ? 'teurer' : 'billiger'}`, en: `${list.length} of ${compared} currencies beyond their threshold, euro ${dir ? 'dearer' : 'cheaper'}`, currencies: list.map((q) => ({ code: q.c.code, pct: Math.round(fxPct(q.cur.r) * 100) / 100, threshold: Math.round(fxPct(q.q99) * 100) / 100 })) },
        quality, uncertainty: { de: uncertainty.de.replace('Ein Kurs zum Euro sagt nicht, von welcher der beiden Währungen eine Bewegung ausgeht. ', ''), en: uncertainty.en.replace('A rate against the euro does not tell which of the two currencies moved. ', '') },
        sources: sources(list),
        window: { from: Date.parse(list[0].prevDate), to: ts },
        items: list.slice(0, 12).map((q) => ({ t: ts, value: Math.round(fxPct(q.cur.r) * 100) / 100, unit: '%', title: `${q.c.code} · ${q.c.de}`, lon: q.c.lon, lat: q.c.lat })),
      });
    }
    for (const q of hits) {
      if (broad && broad.includes(q)) continue;
      const pctMove = fxPct(q.cur.r), dearer = pctMove > 0, ratio = q.a / q.q99;
      const sinceDe = q.since ? `größte Tagesveränderung seit dem ${dDe(Date.parse(q.since))}` : `größte Tagesveränderung im geladenen Zeitraum seit ${dDe(Date.parse(d.dates[0]))}`;
      const sinceEn = q.since ? `largest daily change since ${dEn(Date.parse(q.since))}` : `largest daily change in the loaded period since ${dEn(Date.parse(d.dates[0]))}`;
      out.push({
        subject: `${q.c.code}:${d.lastDate}`, ts,
        title: `${q.c.de}: ungewöhnlich große Kursbewegung zum Euro (${dearer ? '+' : ''}${de(pctMove, 2)} %)`,
        titleEn: `${q.c.en}: unusually large move against the euro (${dearer ? '+' : ''}${en(pctMove, 2)}%)`,
        body: `Der EZB-Referenzkurs ${q.c.code} je Euro lag am ${dDe(tLast)} bei ${de(q.v, 4)} nach ${de(q.pv, 4)} am ${dDe(Date.parse(q.prevDate))}: ${dearer ? '+' : ''}${de(pctMove, 2)} % (${dearer ? 'der Euro wurde gegenüber dieser Währung teurer' : 'der Euro wurde gegenüber dieser Währung billiger'}). Die ${FX_Q * 100}-%-Schwelle der Tagesveränderungen dieser Währung in den ${FX_DAYS} Tagen davor (${q.n} Werte) liegt bei ${de(fxPct(q.q99), 2)} %; ${q.share > 0 ? `nur ${shareDe(q.share)} der Tagesveränderungen waren mindestens so groß` : 'keine Tagesveränderung war so groß'} – ${sinceDe}. Die Daten nennen keine Ursache.`,
        bodyEn: `The ECB reference rate ${q.c.code} per euro was ${en(q.v, 4)} on ${dEn(tLast)} after ${en(q.pv, 4)} on ${dEn(Date.parse(q.prevDate))}: ${dearer ? '+' : ''}${en(pctMove, 2)}% (${dearer ? 'the euro became dearer against this currency' : 'the euro became cheaper against this currency'}). The ${FX_Q * 100}% threshold of this currency's daily changes over the preceding ${FX_DAYS} days (${q.n} values) is ${en(fxPct(q.q99), 2)}%; ${q.share > 0 ? `only ${shareEn(q.share)} of the daily changes were at least as large` : 'no daily change was as large'} – ${sinceEn}. The data state no cause.`,
        lat: q.c.lat, lon: q.c.lon, region: q.c.countryDe ?? q.c.de, regionEn: q.c.countryEn ?? q.c.en, iso3: q.c.iso3,
        relevance: Math.round(clamp(0.4 + 0.15 * (ratio - 1), 0.4, 0.85) * 100) / 100,
        metric: { de: `Veränderung des Referenzkurses ${q.c.code} je Euro`, en: `Change of the reference rate ${q.c.code} per euro`, unit: '%', value: Math.round(pctMove * 100) / 100 },
        baseline: { de: `${FX_Q * 100}-%-Quantil der Beträge der Tagesveränderungen dieser Währung`, en: `${FX_Q * 100}% quantile of the sizes of this currency's daily changes`, period: `${q.from} – ${q.to}`, n: q.n, threshold: Math.round(fxPct(q.q99) * 100) / 100, unit: '%' },
        deviation: { ratio: Math.round(ratio * 100) / 100, share: q.share, since: q.since, de: `${ratio < 1.05 ? 'knapp über der Schwelle' : `${de(ratio, 2)}-fache Schwelle`}; ${sinceDe}`, en: `${ratio < 1.05 ? 'just above the threshold' : `${en(ratio, 2)} times the threshold`}; ${sinceEn}` },
        quality, uncertainty,
        sources: sources([q]),
        window: { from: Date.parse(q.prevDate), to: ts },
      });
    }
    x.note(`${compared} Währungen verglichen (Kurse vom ${d.lastDate}), ${hits.length} über ihrer Schwelle${broad ? `, davon ${broad.length} gemeinsam als Euro-Bewegung` : ''}`);
    return out;
  },
};

export const DETECTORS = [quakeRate, quakeCluster, chokepoints, geomagnetic, waterLevels, airQuality, fxMove];
