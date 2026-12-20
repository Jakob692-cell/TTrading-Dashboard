// GFZ Helmholtz Centre for Geosciences — geomagnetic Kp index since 1932 (definitive values + nowcast).
// Used as the long-term reference for space-weather comparisons (event engine) and as a yearly time series.
// File format: https://kp.gfz.de/app/files/Kp_ap_Ap_SN_F107_format.txt (40 header lines, fixed columns).
// Only Kp/ap/Ap are taken over (CC BY 4.0); the sunspot numbers in the same file (CC BY-NC 4.0) are ignored.
export const source = {
  id: 'gfz',
  name: 'GFZ Helmholtz-Zentrum für Geoforschung – geomagnetischer Kp-Index seit 1932',
  homepage: 'https://kp.gfz.de/',
  license: 'CC BY 4.0 (Kp, ap, Ap laut Dateikopf; die ebenfalls enthaltenen Sonnenfleckenzahlen, CC BY-NC 4.0, werden nicht übernommen)',
  attribution: 'Matzka, J., Bronkalla, O., Tornow, K., Elger, K. und Stolle, C. (2021): Geomagnetic Kp index. GFZ Data Services, doi:10.5880/Kp.0001',
  categories: ['space'],
  auth: 'none',
  spatial: 'planetar (ein globaler Index)',
  temporal: '3 Stunden (8 Werte je UT-Tag)',
  update: 'Nowcast laufend; endgültige Werte werden nachgereicht',
  history: 'ab 1. Januar 1932',
  limits: 'keine dokumentierten; hier höchstens ein Abruf der Gesamtdatei je Tag',
  reliability: 'hoch (Herausgeber des Kp-Index: Geomagnetisches Observatorium Niemegk, GFZ)',
  hosts: { 'kp.gfz.de': { minIntervalMs: 5000, concurrency: 1 } },
};

const URL_ALL = 'https://kp.gfz.de/app/files/Kp_ap_Ap_SN_F107_since_1932.txt';
// thresholds in Kp thirds: 5− = 4.667 … 9− = 8.667
export const KP_LEVELS = [
  { kp: 4.667, label: '5−' }, { kp: 5.667, label: '6−' }, { kp: 6.667, label: '7−' }, { kp: 7.667, label: '8−' }, { kp: 8.667, label: '9−' },
];
const r4 = (x) => Math.round(x * 1e4) / 1e4;

export function parseKpFile(text) {
  const days = [];
  for (const line of text.split('\n')) {
    if (!line || line[0] === '#') continue;
    const c = line.trim().split(/\s+/);
    if (c.length < 28) continue;
    const y = +c[0], m = +c[1], d = +c[2];
    const kp = c.slice(7, 15).map(Number);
    const ap = +c[23];
    days.push({ t: Date.UTC(y, m - 1, d), y, kp, ap, def: +c[27] });
  }
  return days;
}

export const datasets = [
  {
    id: 'gfz.kp.history',
    title: 'Kp-Index seit 1932 – Jahresstatistik und Überschreitungshäufigkeiten',
    nominal: 'PERIODIC',
    ttlMs: 24 * 3600e3,
    unit: 'Kp',
    note: 'Kp ist dimensionslos (0 bis 9 in Dritteln). Jahreswerte aus den 3-Stunden-Werten der GFZ-Datei; jüngste Werte sind vorläufig (Nowcast) und werden später durch endgültige ersetzt.',
    async load(ctx) {
      const text = await ctx.fetchText(URL_ALL, { timeoutMs: 90_000 });
      const days = parseKpFile(text);
      if (days.length < 30000) throw new Error(`Kp-Datei unvollständig (${days.length} Tage)`);
      const lastFullYear = new Date().getUTCFullYear() - 1;
      // yearly table
      const years = new Map();
      for (const d of days) {
        const valid = d.kp.filter((k) => k >= 0);
        if (!valid.length) continue;
        let Y = years.get(d.y);
        if (!Y) years.set(d.y, Y = { year: d.y, days: 0, stormDays: 0, strongDays: 0, severeDays: 0, maxKp: 0, apSum: 0, apN: 0, prelim: 0 });
        const mx = Math.max(...valid);
        Y.days++; Y.maxKp = Math.max(Y.maxKp, mx);
        if (mx >= 4.667) Y.stormDays++;
        if (mx >= 6.667) Y.strongDays++;
        if (mx >= 7.667) Y.severeDays++;
        if (d.ap >= 0) { Y.apSum += d.ap; Y.apN++; }
        if (d.def === 0) Y.prelim++;
      }
      const yearly = [...years.values()].map((Y) => ({ year: Y.year, days: Y.days, stormDays: Y.stormDays, strongDays: Y.strongDays, severeDays: Y.severeDays,
        maxKp: r4(Y.maxKp), meanAp: Y.apN ? Math.round((Y.apSum / Y.apN) * 10) / 10 : null, preliminaryDays: Y.prelim }));
      // exceedance shares of 3-hour intervals: whole record and the last 30 complete years
      const share = (fromYear) => {
        let n = 0; const c = KP_LEVELS.map(() => 0);
        for (const d of days) {
          if (d.y < fromYear || d.y > lastFullYear) continue;
          for (const k of d.kp) { if (k < 0) continue; n++; KP_LEVELS.forEach((L, i) => { if (k >= L.kp - 1e-6) c[i]++; }); }
        }
        return { from: fromYear, to: lastFullYear, intervals: n, levels: KP_LEVELS.map((L, i) => ({ ...L, share: n ? c[i] / n : null, count: c[i] })) };
      };
      const recent = [];
      for (const d of days.slice(-45)) d.kp.forEach((k, i) => { if (k >= 0) recent.push({ t: d.t + i * 3 * 3600e3, kp: k, definitive: d.def > 0 }); });
      const last = days[days.length - 1];
      return {
        data: { yearly, exceed: { all: share(1932), last30: share(lastFullYear - 29) }, recent, lastDay: new Date(last.t).toISOString().slice(0, 10) },
        dataTime: last.t, count: yearly.length,
      };
    },
  },
];
