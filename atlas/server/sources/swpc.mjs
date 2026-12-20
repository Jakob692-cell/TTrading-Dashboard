// NOAA Space Weather Prediction Center — real-time space weather products.
export const source = {
  id: 'swpc',
  name: 'NOAA Space Weather Prediction Center (SWPC)',
  homepage: 'https://www.swpc.noaa.gov/products-and-data',
  license: 'Public domain (NOAA)',
  categories: ['space'],
  auth: 'none',
  spatial: 'global / planetar; Aurora-Raster 1°',
  temporal: '1 Minute bis 3 Stunden',
  update: 'laufend (1–30 Minuten)',
  history: 'Sonnenfleckenrelativzahl ab 1749; Echtzeitprodukte 1–7 Tage',
  limits: 'keine dokumentierten',
  reliability: 'hoch (amtliche Primärquelle)',
};

const B = 'https://services.swpc.noaa.gov';
const ts = (s) => (s ? Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(s) ? s : s.replace(' ', 'T') + 'Z') : null);

export const datasets = [
  {
    id: 'swpc.summary',
    title: 'Weltraumwetter – Lage',
    nominal: 'LIVE',
    ttlMs: 60_000,
    refreshMs: 120_000,
    always: true,
    async load(ctx) {
      const [scales, kp1m, wind, mag, flare, f107] = await Promise.all([
        ctx.fetchJson(`${B}/products/noaa-scales.json`),
        ctx.fetchJson(`${B}/json/planetary_k_index_1m.json`),
        ctx.fetchJson(`${B}/products/summary/solar-wind-speed.json`).catch(() => null),
        ctx.fetchJson(`${B}/products/summary/solar-wind-mag-field.json`).catch(() => null),
        ctx.fetchJson(`${B}/json/goes/primary/xray-flares-latest.json`).catch(() => null),
        ctx.fetchJson(`${B}/json/f107_cm_flux.json`).catch(() => null),
      ]);
      const cur = scales['0'] ?? {};
      const lastKp = Array.isArray(kp1m) && kp1m.length ? kp1m[kp1m.length - 1] : null;
      const w = Array.isArray(wind) ? wind[0] : wind, m = Array.isArray(mag) ? mag[0] : mag, fl = Array.isArray(flare) ? flare[0] : flare;
      const data = {
        time: ts(`${cur.DateStamp}T${cur.TimeStamp}`),
        scales: {
          R: { now: num(cur.R?.Scale), text: cur.R?.Text ?? null },
          S: { now: num(cur.S?.Scale), text: cur.S?.Text ?? null },
          G: { now: num(cur.G?.Scale), text: cur.G?.Text ?? null },
          forecast: ['1', '2', '3'].map((k) => scales[k]).filter(Boolean).map((d) => ({
            date: d.DateStamp, G: num(d.G?.Scale), R_minor: num(d.R?.MinorProb), R_major: num(d.R?.MajorProb), S_prob: num(d.S?.Prob),
          })),
        },
        kp: lastKp ? { value: lastKp.estimated_kp ?? lastKp.kp_index ?? null, index: lastKp.kp_index ?? null, time: ts(lastKp.time_tag) } : null,
        solarWind: w ? { speed: num(w.proton_speed ?? w.WindSpeed), time: ts(w.time_tag ?? w.TimeStamp) } : null,
        imf: m ? { bt: num(m.bt ?? m.Bt), bz: num(m.bz_gsm ?? m.Bz), time: ts(m.time_tag ?? m.TimeStamp) } : null,
        xray: fl ? { current: fl.current_class ?? null, time: ts(fl.time_tag), lastFlare: fl.max_class ? { cls: fl.max_class, max: ts(fl.max_time), begin: ts(fl.begin_time), end: ts(fl.end_time) } : null } : null,
        f107: Array.isArray(f107) && f107.length ? { flux: num(f107[0].flux), mean90: num(f107[0].ninety_day_mean), time: ts(f107[0].time_tag) } : null,
      };
      return { data, dataTime: data.time ?? Date.now() };
    },
  },
  {
    id: 'swpc.kp',
    title: 'Planetarer Kp-Index (7 Tage + Vorhersage)',
    nominal: 'LIVE',
    ttlMs: 10 * 60e3,
    unit: 'Kp',
    async load(ctx) {
      const j = await ctx.fetchJson(`${B}/products/noaa-planetary-k-index-forecast.json`);
      const rows = (Array.isArray(j) ? j : []).filter((r) => r && r.time_tag && r.time_tag !== 'time_tag').map((r) => ({
        t: ts(r.time_tag), kp: num(r.kp ?? r.Kp), kind: r.observed ?? 'observed', scale: r.noaa_scale ?? null,
      })).filter((r) => r.t && r.kp != null);
      return { data: { rows }, dataTime: Date.now(), count: rows.length };
    },
  },
  {
    id: 'swpc.aurora',
    title: 'Polarlicht-Wahrscheinlichkeit (OVATION)',
    nominal: 'FORECAST',
    ttlMs: 5 * 60e3,
    refreshMs: 10 * 60e3,
    unit: '%',
    note: 'OVATION-Prime-Modell, 30–90 Minuten Kurzfristvorhersage aus Sonnenwind-Messungen (L1).',
    async load(ctx) {
      const j = await ctx.fetchJson(`${B}/json/ovation_aurora_latest.json`, { timeoutMs: 40_000 });
      // grid: lon 0..359, lat -90..90 → Uint8 [lat index (0=-90)] [lon index]
      const grid = new Array(181 * 360).fill(0);
      let max = 0;
      for (const [lon, lat, v] of j.coordinates ?? []) {
        const li = Math.round(lat) + 90, lo = ((Math.round(lon) % 360) + 360) % 360;
        if (li < 0 || li > 180) continue;
        grid[li * 360 + lo] = v; if (v > max) max = v;
      }
      return {
        data: { nx: 360, ny: 181, lon0: 0, lat0: -90, dx: 1, dy: 1, values: grid, unit: '%', validTime: ts(j['Forecast Time']), max, observed: ts(j['Observation Time']), forecast: ts(j['Forecast Time']) },
        dataTime: ts(j['Forecast Time']) ?? Date.now(),
      };
    },
  },
  {
    id: 'swpc.xray',
    title: 'GOES Röntgenfluss (24 h)',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    unit: 'W/m²',
    async load(ctx) {
      const j = await ctx.fetchJson(`${B}/json/goes/primary/xrays-1-day.json`, { timeoutMs: 40_000 });
      const rows = [];
      for (const r of j) { if (r.energy === '0.1-0.8nm') rows.push([ts(r.time_tag), r.flux]); }
      const step = Math.max(1, Math.floor(rows.length / 480));
      const out = rows.filter((_, i) => i % step === 0 || i === rows.length - 1);
      return { data: { rows: out }, dataTime: out.length ? out[out.length - 1][0] : Date.now(), count: out.length };
    },
  },
  {
    id: 'swpc.solarwind',
    title: 'Sonnenwind in Echtzeit (L1)',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    unit: 'km/s, nT',
    async load(ctx) {
      const [wind, mag] = await Promise.all([
        ctx.fetchJson(`${B}/json/rtsw/rtsw_wind_1m.json`, { timeoutMs: 60_000 }),
        ctx.fetchJson(`${B}/json/rtsw/rtsw_mag_1m.json`, { timeoutMs: 60_000 }),
      ]);
      const cutoff = Date.now() - 24 * 3600e3;
      const pick = (arr, map) => {
        const seen = new Map();
        for (const r of arr) {
          const t = ts(r.time_tag);
          if (!t || t < cutoff) continue;
          const bucket = Math.floor(t / 300e3) * 300e3;
          if (!seen.has(bucket) || r.active) { const v = map(r); if (v) seen.set(bucket, [bucket, ...v]); }
        }
        return [...seen.values()].sort((a, b) => a[0] - b[0]);
      };
      const w = pick(wind, (r) => (r.proton_speed != null ? [r.proton_speed, r.proton_density, r.proton_temperature] : null));
      const m = pick(mag, (r) => (r.bt != null ? [r.bt, r.bz_gsm] : null));
      return { data: { wind: w, mag: m, windFields: ['t', 'speed', 'density', 'temperature'], magFields: ['t', 'bt', 'bz'] }, dataTime: w.length ? w[w.length - 1][0] : Date.now(), count: w.length };
    },
  },
  {
    id: 'swpc.alerts',
    title: 'Weltraumwetter-Warnungen',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    always: true,
    async load(ctx) {
      const j = await ctx.fetchJson(`${B}/products/alerts.json`);
      const alerts = (Array.isArray(j) ? j : []).slice(0, 40).map((a) => {
        const msg = String(a.message ?? '').replace(/\r/g, '');
        const lines = msg.split('\n').map((s) => s.trim()).filter(Boolean);
        const headline = lines.find((l) => /^(ALERT|WARNING|WATCH|SUMMARY|EXTENDED WARNING|CONTINUED ALERT|CANCEL)/i.test(l)) ?? lines[3] ?? lines[0] ?? '';
        const code = /Space Weather Message Code:\s*(\S+)/.exec(msg)?.[1] ?? null;
        return { id: `${a.product_id}-${a.issue_datetime}`, code, t: ts(a.issue_datetime), headline, text: msg.slice(0, 1200) };
      });
      return { data: { alerts }, dataTime: alerts[0]?.t ?? Date.now(), count: alerts.length };
    },
  },
  {
    id: 'swpc.sunspots',
    title: 'Sonnenfleckenrelativzahl (monatlich, ab 1749)',
    nominal: 'HISTORICAL',
    ttlMs: 24 * 3600e3,
    unit: 'SSN',
    async load(ctx) {
      const [obs, pred] = await Promise.all([
        ctx.fetchJson(`${B}/json/solar-cycle/observed-solar-cycle-indices.json`, { timeoutMs: 40_000 }),
        ctx.fetchJson(`${B}/json/solar-cycle/predicted-solar-cycle.json`, { timeoutMs: 40_000 }).catch(() => []),
      ]);
      const observed = obs.map((r) => [r['time-tag'], r.ssn, r.smoothed_ssn >= 0 ? r.smoothed_ssn : null, r['f10.7'] >= 0 ? r['f10.7'] : null]);
      const predicted = (pred ?? []).map((r) => [r['time-tag'], r.predicted_ssn, r.high_ssn ?? null, r.low_ssn ?? null]);
      return { data: { observed, predicted, fields: ['month', 'ssn', 'smoothed', 'f107'], predFields: ['month', 'ssn', 'high', 'low'] }, dataTime: Date.now(), count: observed.length };
    },
  },
];

function num(v) { if (v === null || v === undefined || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; }

export const layers = [{
  id: 'aurora', cat: 'space',
  title: { de: 'Polarlicht-Wahrscheinlichkeit', en: 'Aurora probability' },
  desc: {
    de: 'Wahrscheinlichkeit, Polarlicht im Zenit zu sehen (NOAA-SWPC-Modell OVATION Prime). Kurzfristvorhersage für die nächsten 30–90 Minuten, gespeist aus Sonnenwind-Messungen am Lagrange-Punkt L1 – eine Modellprognose, keine Beobachtung.',
    en: 'Probability of visible aurora at zenith (NOAA SWPC OVATION Prime model). Nowcast for the next 30–90 minutes driven by solar-wind measurements at L1 – a model forecast, not an observation.',
  },
  kind: 'grid', dataset: 'swpc.aurora', defaultOn: false, z: 30,
  style: { colormap: 'aurora', domain: [0, 100], opacity: 0.9, altitude: 110000 },
  legend: { type: 'ramp', title: { de: 'Sichtwahrscheinlichkeit', en: 'Viewing probability' }, unit: '%', stops: [[5, '#39ff88'], [30, '#4dffa0'], [60, '#c8ff5f'], [85, '#ffb347'], [100, '#ff5a4d']] },
  fields: [],
}];
