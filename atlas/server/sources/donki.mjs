// NASA DONKI (Space Weather Database Of Notifications, Knowledge, Information) — CCMC web service, keyless.
// Host: ccmc.gsfc.nasa.gov (kauai.ccmc.gsfc.nasa.gov was retired on 30 Sep 2026). A query may span at most
// 60 days ("Date range cannot exceed 60 days"), longer periods are fetched in consecutive windows.
// DONKI entries are preliminary research products of NASA's Moon to Mars Space Weather Analysis Office;
// the official U.S. forecasts come from NOAA SWPC. Tables/time series only: no globe geometry.
export const source = {
  id: 'donki',
  name: 'NASA DONKI – Weltraumwetter-Ereignisse (CCMC)',
  homepage: 'https://ccmc.gsfc.nasa.gov/tools/DONKI/',
  license: 'Public domain (NASA, Werk der US-Regierung; Quellenangabe erbeten)',
  attribution: 'NASA CCMC DONKI / Moon to Mars Space Weather Analysis Office',
  categories: ['space'],
  auth: 'none',
  spatial: 'keine Kartengeometrie (Ereignisse auf der Sonne bzw. im erdnahen Raum)',
  temporal: 'Einzelereignisse (Minute)',
  update: 'laufend durch diensthabende Analysten, meist innerhalb weniger Stunden nach dem Ereignis',
  history: 'ab 2010; je Abfrage höchstens 60 Tage',
  limits: 'höchstens 60 Tage je Abfrage; keine veröffentlichten Ratenlimits',
  reliability: 'hoch für Ereigniskatalog; ausdrücklich vorläufige Forschungsprodukte, amtliche Vorhersagen stammen von NOAA SWPC',
};

const WS = 'https://ccmc.gsfc.nasa.gov/DONKI/WS/get';
const DAY = 86400e3;
const day = (ms) => new Date(ms).toISOString().slice(0, 10);
const time = (s) => { const t = Date.parse(s ?? ''); return Number.isFinite(t) ? t : null; };
const cut = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return !t ? null : t.length > n ? t.slice(0, n - 1) + '…' : t; };
const names = (list, key) => (Array.isArray(list) ? list.map((x) => x?.[key]).filter(Boolean) : []);

/** fetch one DONKI list over the last `days` days in windows of ≤ 60 days (newest window first) */
async function fetchList(ctx, kind, days, extra = '') {
  const out = [];
  let end = Date.now();
  for (let left = days; left > 0; left -= 60) {
    const start = end - Math.min(left, 60) * DAY;
    const j = await ctx.fetchJson(`${WS}/${kind}?startDate=${day(start)}&endDate=${day(end)}${extra}`, { timeoutMs: 60_000 });
    if (!Array.isArray(j)) throw new Error(`DONKI ${kind}: unerwartete Antwort`);
    out.push(...j);
    end = start - DAY;
  }
  return out;
}
const result = (data, rows, newest, emptyText) => ({
  data, count: rows.length,
  dataTime: rows.length ? newest : Date.now(),
  note: rows.length ? 'Stand = jüngste Eintragung im Katalog. Vorläufige Forschungsprodukte der NASA; amtliche Vorhersagen: NOAA SWPC.' : `${emptyText} Stand = Abrufzeit.`,
});
const FLUX = { A: 1e-8, B: 1e-7, C: 1e-6, M: 1e-5, X: 1e-4 };
const DAYS = { default: '30', enum: ['7', '30', '60'] };

export const datasets = [
  {
    id: 'donki.flares',
    title: 'Sonneneruptionen (Flares)',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    staleOkMs: 14 * 24 * 3600e3,
    unit: 'W/m² (Röntgenfluss 0,1–0,8 nm im Maximum)',
    params: { days: DAYS },
    async load(ctx, p) {
      const list = await fetchList(ctx, 'FLR', +p.days);
      const rows = [];
      let newest = 0;
      for (const f of list) {
        const peak = time(f.peakTime), begin = time(f.beginTime);
        if (!f.flrID || (peak === null && begin === null)) continue;
        const m = /^([ABCMX])(\d+(?:\.\d+)?)/.exec(f.classType ?? '');
        newest = Math.max(newest, time(f.submissionTime) ?? peak ?? begin);
        rows.push({
          id: f.flrID, t: peak ?? begin, begin, peak, end: time(f.endTime),
          class: f.classType ?? null, flux: m ? +(FLUX[m[1]] * +m[2]).toPrecision(3) : null,
          location: f.sourceLocation || null, region: f.activeRegionNum ?? null,
          instruments: names(f.instruments, 'displayName').join(', ') || null,
          linked: names(f.linkedEvents, 'activityID'), note: cut(f.note, 300), url: f.link ?? null,
        });
      }
      rows.sort((a, b) => b.t - a.t);
      return result({
        rows,
        columns: [
          { key: 'peak', de: 'Maximum (UTC)', en: 'Peak (UTC)' }, { key: 'class', de: 'Klasse (GOES)', en: 'Class (GOES)' },
          { key: 'flux', de: 'Röntgenfluss im Maximum', en: 'Peak X-ray flux', unit: 'W/m²' }, { key: 'begin', de: 'Beginn (UTC)', en: 'Start (UTC)' },
          { key: 'end', de: 'Ende (UTC)', en: 'End (UTC)' }, { key: 'location', de: 'Ort auf der Sonne', en: 'Location on the Sun' },
          { key: 'region', de: 'Aktive Region (NOAA-Nr.)', en: 'Active region (NOAA no.)' }, { key: 'instruments', de: 'Instrument', en: 'Instrument' },
        ],
        series: [{ id: 'flare-peak-flux', title: 'Röntgenfluss der Eruptionen im Maximum', titleEn: 'Peak X-ray flux of flares', unit: 'W/m²', points: rows.filter((r) => r.flux !== null && r.peak !== null).map((r) => [r.peak, r.flux]).reverse() }],
      }, rows, newest, 'Keine Sonneneruption im Zeitraum eingetragen.');
    },
  },
  {
    id: 'donki.cme',
    title: 'Koronale Massenauswürfe (CME) mit Analyse',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    staleOkMs: 14 * 24 * 3600e3,
    unit: 'km/s',
    params: { days: DAYS },
    async load(ctx, p) {
      const list = await fetchList(ctx, 'CME', +p.days);
      const rows = [];
      let newest = 0;
      for (const c of list) {
        const t = time(c.startTime);
        if (!c.activityID || t === null) continue;
        const analyses = Array.isArray(c.cmeAnalyses) ? c.cmeAnalyses : [];
        const a = analyses.find((x) => x.isMostAccurate) ?? analyses.at(-1) ?? null;
        const runs = (a?.enlilList ?? []).slice().sort((x, y) => (time(y.modelCompletionTime) ?? 0) - (time(x.modelCompletionTime) ?? 0));
        const run = runs[0] ?? null;
        const kp = run ? [run.kp_18, run.kp_90, run.kp_135, run.kp_180].filter((v) => typeof v === 'number') : [];
        newest = Math.max(newest, time(c.submissionTime) ?? t, time(a?.submissionTime) ?? 0);
        rows.push({
          id: c.activityID, t,
          location: c.sourceLocation || null, region: c.activeRegionNum ?? null,
          instruments: names(c.instruments, 'displayName').join(', ') || null,
          speed: a?.speed ?? null, halfAngle: a?.halfAngle ?? null, lat: a?.latitude ?? null, lon: a?.longitude ?? null,
          type: a?.type ?? null, time21_5: time(a?.time21_5), technique: a?.measurementTechnique ?? null, analyses: analyses.length,
          earthShock: time(run?.estimatedShockArrivalTime), earthGlancing: run ? !!run.isEarthGB : null,
          kpMin: kp.length ? Math.min(...kp) : null, kpMax: kp.length ? Math.max(...kp) : null,
          modelUrl: run?.link ?? null, linked: names(c.linkedEvents, 'activityID'), note: cut(c.note, 300), url: c.link ?? null,
        });
      }
      rows.sort((a, b) => b.t - a.t);
      return result({
        rows,
        columns: [
          { key: 't', de: 'Beginn (UTC)', en: 'Start (UTC)' }, { key: 'speed', de: 'Geschwindigkeit (Analyse)', en: 'Speed (analysis)', unit: 'km/s' },
          { key: 'type', de: 'Geschwindigkeitsklasse (S < 500, C, O, R, ER > 3000 km/s)', en: 'Speed class (S < 500, C, O, R, ER > 3000 km/s)' },
          { key: 'halfAngle', de: 'Halber Öffnungswinkel', en: 'Half opening angle', unit: '°' },
          { key: 'lat', de: 'Richtung: Breite (HEEQ)', en: 'Direction: latitude (HEEQ)', unit: '°' }, { key: 'lon', de: 'Richtung: Länge (HEEQ)', en: 'Direction: longitude (HEEQ)', unit: '°' },
          { key: 'location', de: 'Quellort auf der Sonne', en: 'Source location on the Sun' },
          { key: 'earthShock', de: 'Ankunft der Stoßfront an der Erde (WSA-ENLIL-Modell)', en: 'Shock arrival at Earth (WSA-ENLIL model)' },
          { key: 'earthGlancing', de: 'Streifschuss Erde (Modell)', en: 'Glancing blow at Earth (model)' },
          { key: 'kpMax', de: 'Kp-Schätzung, obere Grenze (Modell)', en: 'Kp estimate, upper bound (model)' },
          { key: 'instruments', de: 'Instrumente', en: 'Instruments' }, { key: 'note', de: 'Anmerkung (englisch, gekürzt)', en: 'Note (shortened)' },
        ],
        series: [{ id: 'cme-speed', title: 'CME-Geschwindigkeit (genaueste Analyse)', titleEn: 'CME speed (most accurate analysis)', unit: 'km/s', points: rows.filter((r) => typeof r.speed === 'number').map((r) => [r.t, r.speed]).reverse() }],
      }, rows, newest, 'Kein koronaler Massenauswurf im Zeitraum eingetragen.');
    },
  },
  {
    id: 'donki.gst',
    title: 'Geomagnetische Stürme (DONKI-Katalog)',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    staleOkMs: 14 * 24 * 3600e3,
    unit: 'Kp-Index',
    params: { days: { default: '60', enum: ['30', '60', '180'] } },
    async load(ctx, p) {
      const list = await fetchList(ctx, 'GST', +p.days);
      const rows = [], points = [];
      let newest = 0;
      for (const g of list) {
        const t = time(g.startTime);
        if (!g.gstID || t === null) continue;
        const kp = (g.allKpIndex ?? []).map((k) => [time(k.observedTime), k.kpIndex, k.source ?? null]).filter((k) => k[0] !== null && typeof k[1] === 'number');
        for (const k of kp) points.push([k[0], k[1]]);
        newest = Math.max(newest, time(g.submissionTime) ?? t, ...kp.map((k) => k[0]));
        rows.push({
          id: g.gstID, t, kpMax: kp.length ? Math.max(...kp.map((k) => k[1])) : null,
          kp: kp.map((k) => [k[0], k[1]]), kpSource: [...new Set(kp.map((k) => k[2]).filter(Boolean))].join(', ') || null,
          linked: names(g.linkedEvents, 'activityID'), url: g.link ?? null,
        });
      }
      rows.sort((a, b) => b.t - a.t);
      points.sort((a, b) => a[0] - b[0]);
      return result({
        rows,
        columns: [
          { key: 't', de: 'Beginn (UTC)', en: 'Start (UTC)' }, { key: 'kpMax', de: 'Höchster Kp-Index', en: 'Maximum Kp index' },
          { key: 'kpSource', de: 'Quelle des Kp-Index', en: 'Kp source' }, { key: 'linked', de: 'Verknüpfte Ereignisse', en: 'Linked events' },
        ],
        series: [{ id: 'gst-kp', title: 'Kp-Index während der Stürme (3-Stunden-Werte)', titleEn: 'Kp index during storms (3-hour values)', unit: 'Kp', points }],
      }, rows, newest, 'Kein geomagnetischer Sturm im Zeitraum eingetragen.');
    },
  },
  {
    id: 'donki.notifications',
    title: 'Weltraumwetter-Benachrichtigungen (DONKI)',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    staleOkMs: 14 * 24 * 3600e3,
    params: { days: { default: '30', enum: ['7', '30'] } },
    async load(ctx, p) {
      const list = await fetchList(ctx, 'notifications', +p.days, '&type=all');
      const rows = [];
      let newest = 0;
      for (const n of list) {
        const t = time(n.messageIssueTime);
        if (!n.messageID || t === null) continue;
        const body = String(n.messageBody ?? '');
        const head = /^## Message Type:\s*(.+)$/m.exec(body)?.[1]?.trim() ?? null;
        const i = body.indexOf('## Summary:');
        const text = (i >= 0 ? body.slice(i + 11) : body.split('\n').filter((l) => !l.startsWith('##')).join('\n'));
        newest = Math.max(newest, t);
        rows.push({ id: n.messageID, t, type: n.messageType ?? null, title: head ?? n.messageType ?? n.messageID, summary: cut(text.replace(/^##\s*/gm, ''), 800), url: n.messageURL ?? null });
      }
      rows.sort((a, b) => b.t - a.t);
      return result({
        rows,
        columns: [
          { key: 't', de: 'Ausgegeben (UTC)', en: 'Issued (UTC)' }, { key: 'type', de: 'Art', en: 'Type' },
          { key: 'title', de: 'Titel (englisch)', en: 'Title' }, { key: 'summary', de: 'Zusammenfassung (englisch, gekürzt)', en: 'Summary (shortened)' },
          { key: 'url', de: 'Volltext', en: 'Full text' },
        ],
      }, rows, newest, 'Keine Benachrichtigung im Zeitraum.');
    },
  },
];

export const layers = [];
