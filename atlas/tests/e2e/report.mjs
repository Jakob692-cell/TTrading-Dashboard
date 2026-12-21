// End-to-end test of the printable country report and of the cache management, against the real sources:
//  - "Bericht (PDF)" in the country dossier opens a window with one row per headline indicator whose value and year are
//    exactly those of the server's indicator series (latest year without projections, the dossier's rule), with unit,
//    kind and a link to the provider; rank and median match the series; the time series are drawn as SVG; the open
//    findings are those the app holds for the country; every watchlist source has its block with exactly the entries
//    the source reports for the country (or "keine Einträge" / the error); the source table names every provider. The
//    window prints to an A4 PDF (tests/e2e/out/report-<ISO>.pdf).
//  - The settings window lists the cache per dataset like /api/cache; deleting one dataset removes its stored answers
//    and the next request stores a fresh copy.
//  - With --clear-url: "Alles löschen" on a SECOND, throw-away server (started with --data-dir on a copy of var/), so the
//    working server keeps its fallback copies.
//
//   node tests/e2e/report.mjs [--url http://localhost:8484/] [--iso DEU] [--clear-url http://localhost:8485/] [--shots]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out');
mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const url = opt('url', 'http://localhost:8484/'), iso = opt('iso', 'DEU'), clearUrl = opt('clear-url', null), shots = args.includes('--shots');
const api = async (base, path, init) => { const r = await fetch(new URL(path, base), init); if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`); return r.json(); };

// the dossier's rules (web/src/features/indicators.ts): latest value without projected years; rank 1 = highest value;
// no median for totals (ABSOLUTE there – of the headline indicators: population, gdp)
const TOTALS = new Set(['population', 'gdp']);
function latestOf(d, iso) {
  const max = Math.min(new Date().getUTCFullYear(), d.fc ? d.fc - 1 : Infinity), arr = d.series[iso];
  if (!arr) return null;
  for (let k = d.years.length - 1; k >= 0; k--) { if (d.years[k] > max) continue; const v = arr[k]; if (v !== null && v !== undefined) return { v, y: d.years[k] }; }
  return null;
}
/** median shown? (yearStats: at least 60 % of the best-covered year's countries, at least 20) */
function medianInfo(d, y) {
  const n = d.years.map((_, j) => Object.values(d.series).filter((a) => a[j] !== null && a[j] !== undefined).length);
  const maxN = Math.max(0, ...n), minShown = Math.max(20, Math.ceil(maxN * 0.6)), k = y - d.years[0];
  return { n: n[k], ok: n[k] >= minShown };
}
function rankIn(d, iso, y) {
  const k = y - d.years[0], mine = d.series[iso]?.[k];
  let higher = 0, n = 0;
  for (const arr of Object.values(d.series)) { const v = arr[k]; if (v === null || v === undefined) continue; n++; if (v > mine) higher++; }
  return `${higher + 1}/${n}`;
}

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE' });
const page = await ctx.newPage();
const errs = [];
const watchErrors = (p, tag) => {
  p.on('pageerror', (e) => errs.push(`${tag} pageerror: ` + String(e).slice(0, 300)));
  p.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|WebGL-|Failed to load resource|net::ERR_|CORS policy/.test(m.text())) errs.push(`${tag} console: ` + m.text().slice(0, 300)); });
};
watchErrors(page, 'app');
const dialogs = [];
page.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 500) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 500)}`); }
};
const store = (p, fn, arg) => p.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);
const boot = async (p) => {
  await p.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true && !!window.__atlasWatch, null, { timeout: 90000 });
  await p.waitForTimeout(1500);
};

await page.goto(url, { waitUntil: 'domcontentloaded' });
await boot(page);

let pop = null;
await step(`Länderbericht öffnen (${iso})`, async () => {
  await store(page, (s, iso) => s.select({ kind: 'country', iso3: iso }), iso);
  const btn = page.locator('[data-report]');
  await btn.waitFor({ timeout: 30000 });
  [pop] = await Promise.all([page.waitForEvent('popup', { timeout: 15000 }), btn.click()]);
  watchErrors(pop, 'report');
  await pop.waitForSelector(`body[data-report="${iso}"]`, { timeout: 300000 });
  const n = await pop.evaluate(() => ({ ind: document.querySelectorAll('tr[data-ind]').length, charts: document.querySelectorAll('.chart svg').length, src: document.querySelectorAll('section[data-src]').length, title: document.title }));
  if (!n.ind) throw new Error('keine Kennzahlenzeilen');
  return `${n.title} · ${n.ind} Kennzahlen · ${n.charts} Diagramme · ${n.src} Quellenblöcke`;
});

const rowsOf = () => pop.evaluate(() => [...document.querySelectorAll('tr[data-ind]')].map((tr) => ({
  id: tr.dataset.ind, v: tr.dataset.v, y: tr.dataset.y, cells: [...tr.children].map((td) => td.textContent.trim()), href: tr.querySelector('td:last-child a')?.getAttribute('href') ?? null,
  unit: tr.querySelector('[data-unit]')?.textContent.trim() ?? '',
})));

await step('Kennzahlen wie in der Quelle (Wert, Jahr, Rang, Median, Quelle)', async () => {
  if (!pop) throw new Error('kein Bericht');
  const rows = await rowsOf();
  const bad = [];
  let withValue = 0;
  for (const r of rows) {
    const env = await api(url, `api/data/indicator.series?id=${encodeURIComponent(r.id)}`);
    const d = env.data, exp = latestOf(d, iso);
    const [, value, year, kind, median, rank] = r.cells, unit = r.unit;   // the unit stands under the indicator's name
    if (!unit) bad.push(`${r.id}: Einheit fehlt`);
    if (!exp) { if (r.v !== '' || year !== '' || kind !== 'kein Wert') bad.push(`${r.id}: Quelle ohne Wert, Bericht zeigt „${value}“ ${year} (${kind})`); continue; }
    withValue++;
    if (Number(r.v) !== exp.v) bad.push(`${r.id}: Wert ${r.v} ≠ Quelle ${exp.v}`);
    if (Number(r.y) !== exp.y || year !== String(exp.y)) bad.push(`${r.id}: Jahr ${year} ≠ Quelle ${exp.y}`);
    if (!value || value === '–') bad.push(`${r.id}: Wert nicht angezeigt`);
    const expKind = d.est ? 'Schätzung (modelliert)' : 'gemessen';
    if (kind !== expKind) bad.push(`${r.id}: Art „${kind}“ statt „${expKind}“`);
    if (rank !== rankIn(d, iso, exp.y)) bad.push(`${r.id}: Rang ${rank} ≠ ${rankIn(d, iso, exp.y)}`);
    const mi = medianInfo(d, exp.y);
    if (TOTALS.has(r.id) ? !median.includes('Gesamtgröße') : mi.ok ? !median.includes(`n=${mi.n}`) : !median.includes(`nicht berechnet: ${mi.n} Länder`)) bad.push(`${r.id}: Median „${median}“ (erwartet ${TOTALS.has(r.id) ? 'Gesamtgröße' : mi.ok ? `n=${mi.n}` : `nicht berechnet, ${mi.n} Länder`})`);
    if (r.href !== d.provider.url) bad.push(`${r.id}: Quellenlink ${r.href} ≠ ${d.provider.url}`);
  }
  if (bad.length) throw new Error(bad.slice(0, 8).join(' | ') + (bad.length > 8 ? ` | … ${bad.length - 8} weitere` : ''));
  return `${rows.length} Zeilen geprüft, ${withValue} mit Wert, ${rows.length - withValue} ohne Wert (leer gelassen)`;
});

await step('Zeitreihen als SVG (Land, Median, Prognose gestrichelt)', async () => {
  if (!pop) throw new Error('kein Bericht');
  const rows = await rowsOf();
  const withValue = rows.filter((r) => r.v !== '').map((r) => r.id);
  const charts = await pop.evaluate(() => [...document.querySelectorAll('.chart')].map((c) => {
    const svg = c.querySelector('svg');
    const paths = svg ? [...svg.querySelectorAll('path')] : [];
    return { id: c.dataset.chart, svg: !!svg, accent: paths.some((p) => (p.getAttribute('stroke') ?? '').toLowerCase() === '#0b5f8a'), dashed: paths.some((p) => p.getAttribute('stroke-dasharray')), sub: c.querySelector('.meta')?.textContent ?? '', err: !!c.querySelector('.err') };
  }));
  const missing = withValue.filter((id) => !charts.some((c) => c.id === id));
  const broken = charts.filter((c) => !c.svg || !c.accent || c.err).map((c) => c.id);
  // a dashed line must exist exactly where the caption announces a projection
  const projMismatch = charts.filter((c) => /Prognose/.test(c.sub) !== c.dashed).map((c) => c.id);
  if (missing.length || broken.length || projMismatch.length) throw new Error(`fehlend: ${missing.join(', ') || '–'} · ohne Linie/Fehler: ${broken.join(', ') || '–'} · Prognose/Strichelung uneinheitlich: ${projMismatch.join(', ') || '–'}`);
  return `${charts.length} Diagramme, davon ${charts.filter((c) => c.dashed).length} mit Prognose`;
});

await step('Offene Auffälligkeiten wie in der App', async () => {
  if (!pop) throw new Error('kein Bericht');
  const exp = await page.evaluate((iso) => window.__atlasWatch.findingsFor(window.__atlasWatch.anomalies(), iso).filter((f) => f.a.active).map((f) => f.a.title), iso);
  const got = await pop.evaluate(() => [...document.querySelectorAll('tr[data-finding] td:first-child')].map((td) => td.childNodes[0]?.textContent?.trim() ?? ''));
  const none = await pop.evaluate(() => /Keine offenen Auffälligkeiten/.test(document.querySelector('section[data-sec="find"]')?.textContent ?? ''));
  const a = [...exp].sort().join('\n'), b = [...got].sort().join('\n');
  if (a !== b) throw new Error(`App ${exp.length}: ${exp.slice(0, 3).join(' | ')} · Bericht ${got.length}: ${got.slice(0, 3).join(' | ')}`);
  if (!exp.length && !none) throw new Error('ohne Befunde fehlt der Hinweis „Keine offenen Auffälligkeiten“');
  return exp.length ? `${exp.length} Befunde (${exp.slice(0, 2).join(' | ')})` : 'keine offenen Befunde – Hinweis steht da';
});

await step('Aktuelle Meldungen je Quelle wie in der Quelle', async () => {
  if (!pop) throw new Error('kein Bericht');
  // what each source reports for the country now (same rule as the app, applied to a fresh copy of the dataset)
  const exp = await page.evaluate(async (iso) => {
    const W = window.__atlasWatch, out = {};
    for (const s of W.WATCH_SOURCES) {
      const q = new URLSearchParams(s.params ?? {}).toString();
      const r = await fetch(`/api/data/${s.ds}${q ? '?' + q : ''}`);
      if (!r.ok) { out[s.key] = { err: r.status }; continue; }
      const env = await r.json();
      out[s.key] = { n: W.itemsFor(s.key, env, iso, 'de').length, status: env.meta.status };
    }
    return out;
  }, iso);
  const got = await pop.evaluate(() => Object.fromEntries([...document.querySelectorAll('section[data-src]')].map((sec) => [sec.dataset.src, {
    rows: sec.querySelectorAll('tr').length, more: Number(/\+ (\d+) weitere/.exec(sec.textContent)?.[1] ?? 0), none: /Keine Einträge/.test(sec.textContent), err: !!sec.querySelector('.err'), stand: /Stand \d{4}-\d\d-\d\d/.test(sec.textContent),
  }])));
  const bad = [], info = [];
  for (const [k, e] of Object.entries(exp)) {
    const g = got[k];
    if (!g) { bad.push(`${k}: Block fehlt`); continue; }
    if (e.err) { if (!g.err) bad.push(`${k}: Quelle antwortet HTTP ${e.err}, Bericht zeigt keinen Fehler`); info.push(`${k} Fehler`); continue; }
    if (!g.stand) bad.push(`${k}: Stand fehlt`);
    if (e.n === 0 ? !g.none : g.rows + g.more !== e.n) bad.push(`${k}: Quelle ${e.n} Einträge, Bericht ${g.rows} Zeilen + ${g.more} weitere`);
    info.push(`${k} ${e.n}`);
  }
  if (bad.length) throw new Error(bad.join(' | '));
  return info.join(' · ');
});

await step('Quellenverzeichnis', async () => {
  if (!pop) throw new Error('kein Bericht');
  // every indicator's page at its provider is linked; one row per provider (not one per indicator); the five sources of
  // the current entries, the Event Engine and Natural Earth follow
  const rows = await rowsOf();
  const pages = new Set(rows.map((r) => r.href).filter(Boolean)), names = new Set(rows.filter((r) => r.href).map((r) => r.cells[r.cells.length - 1]));
  const src = await pop.evaluate(() => ({
    hrefs: [...document.querySelectorAll('section[data-sec="src"] a')].map((a) => a.getAttribute('href')),
    prov: [...document.querySelectorAll('section[data-sec="src"] tr[data-prov]')].map((tr) => tr.textContent),
    rows: document.querySelectorAll('section[data-sec="src"] tbody tr').length,
  }));
  const missing = [...pages].filter((h) => !src.hrefs.includes(h));
  if (missing.length) throw new Error(`Kennzahl-Seiten fehlen im Quellenverzeichnis: ${missing.join(', ')}`);
  if (src.prov.length !== names.size) throw new Error(`${src.prov.length} Anbieterzeilen für ${names.size} Anbieter (${[...names].join(', ')})`);
  const noName = [...names].filter((n) => !src.prov.some((t) => t.includes(n)));
  if (noName.length) throw new Error(`Anbieter ohne Zeile: ${noName.join(', ')}`);
  if (src.rows < names.size + 7) throw new Error(`nur ${src.rows} Zeilen`);
  const bodyText = await pop.evaluate(() => document.body.innerText);
  const junk = /\bNaN\b|\bundefined\b|\[object Object\]/.exec(bodyText);
  if (junk) throw new Error(`Platzhaltertext im Bericht: „${junk[0]}“`);
  return `${src.rows} Quellenzeilen · ${names.size} Kennzahl-Anbieter mit ${pages.size} verlinkten Kennzahl-Seiten`;
});

await step('Als PDF drucken (A4)', async () => {
  if (!pop) throw new Error('kein Bericht');
  const file = join(outDir, `report-${iso}.pdf`);
  await pop.emulateMedia({ media: 'print' });
  await pop.pdf({ path: file, format: 'A4', printBackground: true });
  if (shots) { await pop.emulateMedia({ media: 'screen' }); await pop.setViewportSize({ width: 900, height: 1200 }); await pop.screenshot({ path: join(outDir, `report-${iso}.png`), fullPage: true }); }
  const buf = readFileSync(file), pages = (buf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
  if (buf.length < 30000 || pages < 2) throw new Error(`PDF zu klein: ${buf.length} Bytes, ${pages} Seiten`);
  return `${file.split('/').slice(-3).join('/')} · ${pages} Seiten · ${Math.round(buf.length / 1024)} kB`;
});
if (pop) await pop.close().catch(() => {});

// ---------------------------------------------------------------- cache management
const openSettings = async (p) => {
  await store(p, (s) => { s.openWin('settings'); s.focusWin('settings'); });
  await p.locator('[data-cache-total]').waitFor({ timeout: 30000 });
  await p.locator('.cache-sec').scrollIntoViewIfNeeded();
};
await step('Zwischenspeicher: Liste wie /api/cache', async () => {
  await openSettings(page);
  const c = await api(url, 'api/cache');
  const txt = await page.locator('[data-cache-total]').textContent();
  const n = Number(/^([\d.]+) Datensätze/.exec(txt)?.[1]?.replace(/\./g, '') ?? NaN);
  if (!(Math.abs(n - c.datasets.length) <= 2)) throw new Error(`Fenster ${n} Datensätze, Server ${c.datasets.length}`);
  const shown = await page.locator('.cache-row').count();
  if (shown !== Math.min(12, n)) throw new Error(`${shown} Zeilen gezeigt (erwartet ${Math.min(12, n)})`);
  if (shots) await page.locator('.cache-sec').screenshot({ path: join(outDir, 'report-cache.png') });
  return txt.trim();
});

await step('Zwischenspeicher: einen Datensatz löschen und neu abrufen', async () => {
  const before = await api(url, 'api/cache');
  // a small dataset the next request fetches again quickly (not the indicator series: those take minutes)
  const pick = ['eonet.events', 'gdacs.events', 'usgs.quakes'].map((id) => before.datasets.find((d) => d.dataset === id && d.entries > 0)).find(Boolean);
  if (!pick) throw new Error('keiner der Testdatensätze (eonet.events, gdacs.events, usgs.quakes) ist gespeichert');
  const id = pick.dataset;
  const all = page.locator('button', { hasText: /^Alle \d+ zeigen$/ });
  if (await all.count()) await all.click();
  const row = page.locator(`.cache-row[data-cache="${id}"]`);
  await row.waitFor({ timeout: 10000 });
  const t0 = Date.now();
  const [resp] = await Promise.all([page.waitForResponse((r) => r.url().includes(`/api/cache/${id}`) && r.request().method() === 'DELETE', { timeout: 20000 }), row.locator('button').click()]);
  const res = await resp.json();
  if (res.removed < 1) throw new Error(`gelöscht ${res.removed}, vorher ${pick.entries}`);
  if (!dialogs.some((m) => m.includes('keinen letzten Stand'))) throw new Error('keine Rückfrage mit Hinweis auf die Folgen');
  const after = (await api(url, 'api/cache')).datasets.find((d) => d.dataset === id);
  // either gone, or already fetched again by a layer of the page after the deletion
  if (after && after.entries && after.oldest < t0) throw new Error(`alte Kopien noch da (älteste ${new Date(after.oldest).toISOString()})`);
  await page.waitForFunction((id) => !document.querySelector(`.cache-row[data-cache="${id}"]`) || document.querySelector(`.cache-row[data-cache="${id}"]`).textContent.includes('neueste'), id, { timeout: 10000 });
  const env = await api(url, `api/data/${id}`);
  const again = (await api(url, 'api/cache')).datasets.find((d) => d.dataset === id);
  if (!again || !again.entries || again.newest < t0) throw new Error(`nach neuem Abruf keine frische Kopie (Status ${env.meta.status})`);
  return `${id}: ${res.removed} Antworten (${Math.round(res.bytes / 1024)} kB) gelöscht; neuer Abruf ${env.meta.status}, wieder gespeichert`;
});

if (clearUrl) {
  const p2 = await ctx.newPage();
  watchErrors(p2, 'clear');
  p2.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
  await step('Alles löschen (Wegwerf-Server mit Kopie der Daten)', async () => {
    await p2.goto(clearUrl, { waitUntil: 'domcontentloaded' });
    await boot(p2);
    const before = await api(clearUrl, 'api/cache');
    if (!before.total.entries) throw new Error('Wegwerf-Server hat nichts gespeichert');
    await openSettings(p2);
    const t0 = Date.now();
    const [resp] = await Promise.all([p2.waitForResponse((r) => new URL(r.url()).pathname === '/api/cache' && r.request().method() === 'DELETE', { timeout: 60000 }), p2.locator('[data-cache-clear-all]').click()]);
    const res = await resp.json();
    if (!dialogs.some((m) => m.includes('Erhalten bleiben'))) throw new Error('keine Rückfrage mit Hinweis auf die Folgen');
    if (res.removed < before.total.entries * 0.9) throw new Error(`nur ${res.removed} von ${before.total.entries} gelöscht`);
    const after = await api(clearUrl, 'api/cache');
    const old = after.datasets.filter((d) => d.entries && d.oldest < t0);
    if (old.length) throw new Error(`noch alte Kopien: ${old.map((d) => d.dataset).join(', ')}`);
    await p2.waitForFunction((n) => { const t = document.querySelector('[data-cache-total]')?.textContent ?? ''; const m = /· ([\d.]+) gespeicherte/.exec(t); return m && Number(m[1].replace(/\./g, '')) < n; }, before.total.entries, { timeout: 15000 });
    const mb = (b) => (b / 1e6).toFixed(1).replace('.', ',');
    // the file (database + WAL) has to give the space back: at least half of the deleted answer bytes
    if (res.bytes > 1e6 && res.dbBytesBefore - res.dbBytesAfter < res.bytes / 2) throw new Error(`Datenbankdatei nicht verkleinert: ${mb(res.dbBytesBefore)} → ${mb(res.dbBytesAfter)} MB nach ${mb(res.bytes)} MB gelöschten Antworten`);
    return `${res.removed} Antworten (${mb(res.bytes)} MB) gelöscht; Datei ${mb(res.dbBytesBefore)} → ${mb(res.dbBytesAfter)} MB; danach ${after.total.entries} frisch abgerufene`;
  });
}

await browser.close();
const ok = steps.filter((s) => s.ok).length;
console.log(`\n${ok}/${steps.length} Schritte in Ordnung · ${errs.length} Seitenfehler`);
for (const e of errs.slice(0, 10)) console.log('  ' + e);
writeFileSync(join(outDir, 'report.json'), JSON.stringify({ at: new Date().toISOString(), url, iso, clearUrl, steps, errors: errs }, null, 2));
process.exit(ok === steps.length && !errs.length ? 0 : 1);
