// End-to-end test of the electricity layers "Strom: …" (server/sources/energycharts.mjs, choropleth mode 'series')
// against the real Energy-Charts API through the local server:
//  - the layer loads, is marked VERZÖGERT, colours the countries that have a value of the last 12 hours and nothing
//    else, and reports a measured time reference in minutes;
//  - a click on a country opens the inspector with the values of that country's latest interval, each with its unit,
//    the interval's timestamp and the source; the values equal what the server delivered;
//  - the trade balance layer replaces the share layer (one country map at a time), has a legend symmetric around zero
//    and keeps the sign of the source (positive = net import);
//  - the time line selects an earlier interval of the last 24 hours, and an instant before the loaded window shows
//    nothing instead of carrying values back;
//  - the CSV export writes every loaded interval with units and provenance;
//  - while the layer is shown, the data hub continues the round of countries in the background (the map fills).
//
//   node tests/e2e/power.mjs [--url http://localhost:8484/] [--shots] [--fill-wait 300]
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
const url = opt('url', 'http://localhost:8484/'), shots = args.includes('--shots');
const fillWait = Number(opt('fill-wait', '300')) * 1000;
const base = url.replace(/\/$/, '');
const L = { share: 'strom-ee-anteil-erzeugung', load: 'strom-ee-anteil-last', trade: 'strom-handel-saldo' };

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE', acceptDownloads: true });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 500) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 500)}`); }
};
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);
const shot = async (name) => { if (shots) await page.screenshot({ path: join(outDir, `power-${name}.png`) }); };
const rt = (id) => store((s, id) => { const r = s.runtime[id]; return r ? { state: r.state, status: r.status, shown: r.shown, note: r.note, legend: r.legend, time: r.time, dataTime: r.dataTime, error: r.error } : null; }, id);
const waitOk = (id, timeout = 120000) => page.waitForFunction((lid) => { const r = window.__atlas.store.getState().runtime[lid]; return r && (r.state === 'ok' || r.state === 'error') && typeof r.shown === 'number'; }, id, { timeout, polling: 500 });
const server = async () => (await (await fetch(`${base}/api/data/power.europe`)).json()).data;
const setCursor = (t) => page.evaluate((t) => { window.__atlas.store.setState(t === null ? { live: true, playing: false, time: Date.now() } : { live: false, playing: false, time: t }); window.__atlas.engine.setTime(t); }, t);
const num = (s) => Number(String(s).replace(/\./g, '').replace(',', '.').replace(/[^\d.+−-]/g, '').replace('−', '-'));
/** what the renderer should show for one country at instant ref: latest interval ≤ ref with a value, at most maxAge old */
const expectAt = (d, iso, field, ref) => {
  const c = d.countries[iso]; const a = c?.s?.[field];
  if (!a) return null;
  for (let i = c.t.length - 1; i >= 0; i--) if (c.t[i] <= ref && typeof a[i] === 'number') return ref - c.t[i] <= d.maxAgeMs ? { t: c.t[i], v: a[i] } : null;
  return null;
};
const countAt = (d, field, ref) => Object.keys(d.countries).filter((iso) => expectAt(d, iso, field, ref)).length;
/** page position of a geographic point on the globe canvas */
const screenOf = (lon, lat) => page.evaluate(([lon, lat]) => {
  const e = window.__atlas.engine;
  const c3 = e.globe.ellipsoid.cartographicToCartesian({ longitude: lon * Math.PI / 180, latitude: lat * Math.PI / 180, height: 0 });
  const p = e.scene.cartesianToCanvasCoordinates(c3);
  const r = e.canvas.getBoundingClientRect();
  return p ? { x: r.left + p.x, y: r.top + p.y } : null;
}, [lon, lat]);
const inspector = () => page.evaluate(() => {
  const w = document.querySelector('.win[data-win="inspector"]'); if (!w) return null;
  const cells = [...w.querySelectorAll('.kvt > div')].map((d) => d.textContent.trim());
  const rows = {}; for (let i = 0; i + 1 < cells.length; i += 2) rows[cells[i]] = cells[i + 1];
  return { title: w.querySelector('.h1')?.textContent ?? '', time: w.querySelector('.mono.dim')?.textContent ?? '', rows, src: w.querySelector('.src-box')?.textContent ?? '', link: w.querySelector('a.btn[href*="energy-charts"]')?.getAttribute('href') ?? null };
});

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
await page.waitForTimeout(1200);
await store((s) => { for (const id of Object.keys(s.wins)) if (s.wins[id].open) s.closeWin(id); s.setSetting('autoRotate', false); for (const l of s.catalog) if (s.layers[l.id]?.on) s.toggleLayer(l.id, false); });
let D = null;

await step('Ebene lädt: VERZÖGERT, gefärbt sind genau die Länder mit Wert der letzten 12 Stunden', async () => {
  const spec = await store((s, ids) => ids.map((id) => s.catalog.find((c) => c.id === id)?.id ?? null), Object.values(L));
  if (spec.includes(null)) throw new Error(`Ebenen fehlen im Katalog: ${spec}`);
  await store((s, id) => s.toggleLayer(id, true), L.share);
  await waitOk(L.share);
  const r = await rt(L.share);
  if (r.state !== 'ok') throw new Error(`Zustand ${r.state}: ${r.error}`);
  D = await server();
  if (D.kind !== 'country-series') throw new Error(`Datenform ${D.kind}`);
  const want = countAt(D, 'renewable_share_of_generation', Date.now());
  if (r.status !== 'DELAYED') throw new Error(`Status ${r.status}`);
  if (r.shown !== want) throw new Error(`eingefärbt ${r.shown}, erwartet ${want}`);
  if (!r.legend || r.legend.type !== 'ramp' || r.legend.unit !== '%' || r.legend.stops[0][0] !== 0 || r.legend.stops[4][0] !== 100) throw new Error(`Legende ${JSON.stringify(r.legend)}`);
  if (r.time?.follows !== 'time' || r.time.kind !== 'MEASURED' || r.time.unit !== 'minute' || !r.time.spans?.length) throw new Error(`Zeitbezug ${JSON.stringify(r.time)}`);
  if (!/^Je Land das letzte Intervall mit Wert/.test(r.note)) throw new Error(`Hinweis ${r.note}`);
  await shot('1-anteil');
  return `${r.shown} Länder eingefärbt (Server: ${Object.keys(D.countries).length} abgerufen), Datenstand ${new Date(r.dataTime).toISOString().slice(11, 16)} UTC · ${r.note.slice(0, 120)}`;
});

await step('Klick auf Deutschland: Inspektor mit Werten des letzten Intervalls, Einheiten, Zeitstempel und Quelle', async () => {
  await page.evaluate(() => window.__atlas.engine.flyTo({ lon: 10.4, lat: 51.1, height: 4500000, duration: 0 }));
  await page.waitForTimeout(2500);
  const p = await screenOf(10.4, 51.1);
  if (!p) throw new Error('Deutschland nicht im Bild');
  await page.mouse.click(p.x, p.y);
  await page.waitForFunction(() => document.querySelector('.win[data-win="inspector"] .h1')?.textContent === 'Deutschland', null, { timeout: 15000 });
  const ins = await inspector();
  const e = expectAt(D, 'DEU', 'renewable_share_of_generation', Date.now());
  const share = ins.rows['Anteil Erneuerbarer an der Erzeugung'];
  if (!e) throw new Error('Server ohne aktuellen Wert für Deutschland');
  if (!share || !share.endsWith('%') || Math.abs(num(share) - e.v) > 0.051) throw new Error(`Anteil „${share}“, Server ${e.v}`);
  const load = ins.rows['Last (Netzlast)'];
  const eLoad = expectAt(D, 'DEU', 'load', Date.now());
  if (!load || !load.endsWith('MW') || Math.abs(num(load) - eLoad.v) > 0.051) throw new Error(`Last „${load}“, Server ${eLoad?.v}`);
  const stamp = new Date(e.t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  if (!ins.time.startsWith(stamp)) throw new Error(`Zeit „${ins.time}“, erwartet ${stamp}`);
  if (!/Energy-Charts/.test(ins.src) || !/CC BY 4\.0/.test(ins.src)) throw new Error(`Quelle „${ins.src.slice(0, 160)}“`);
  if (!ins.link || !/c=DE\b/.test(ins.link)) throw new Error(`Verweis ${ins.link}`);
  if (!ins.rows['Intervall (Beginn, Länge)']?.startsWith('15 Minuten ab')) throw new Error(`Intervall ${ins.rows['Intervall (Beginn, Länge)']}`);
  await shot('2-inspektor');
  return `${share} · Last ${load} · ${ins.time.slice(0, 40)} · ${Object.keys(ins.rows).length} Zeilen`;
});

await step('Handelssaldo ersetzt die Anteilskarte, Legende symmetrisch um 0, Vorzeichen wie geliefert', async () => {
  await store((s, id) => s.toggleLayer(id, true), L.trade);
  await waitOk(L.trade);
  const on = await store((s, L) => ({ share: !!s.layers[L.share]?.on, trade: !!s.layers[L.trade]?.on }), L);
  if (on.share || !on.trade) throw new Error(`zugleich an: ${JSON.stringify(on)}`);
  const r = await rt(L.trade);
  const st = r.legend.stops.map((x) => x[0]);
  if (!(st[0] < 0 && st[4] > 0 && Math.abs(st[0] + st[4]) < 1e-6 && st[2] === 0)) throw new Error(`Legende ${st}`);
  const want = countAt(D, 'cross_border_electricity_trading', Date.now());
  if (r.shown !== want) throw new Error(`eingefärbt ${r.shown}, erwartet ${want}`);
  const p = await screenOf(10.4, 51.1);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(800);
  const ins = await inspector();
  const t = ins.rows['Stromhandel mit dem Ausland, Saldo (+ Import, − Export)'];
  const e = expectAt(D, 'DEU', 'cross_border_electricity_trading', Date.now());
  if (!t || Math.sign(num(t)) !== Math.sign(e.v) || Math.abs(num(t) - e.v) > 0.051) throw new Error(`Saldo „${t}“, Server ${e.v}`);
  const fr = expectAt(D, 'FRA', 'cross_border_electricity_trading', Date.now());
  await shot('3-saldo');
  return `Legende ${st.map((v) => Math.round(v)).join(' / ')} MW · Deutschland ${t}${fr ? ` · Frankreich (Server) ${fr.v} MW` : ''}`;
});

await step('Zeitleiste: früheres Intervall der letzten 24 h; vor dem geladenen Zeitraum nichts', async () => {
  const c = D.countries.DEU, field = 'cross_border_electricity_trading';
  const ref = c.t[Math.max(0, c.t.length - 25)] + 5 * 60e3; // about six hours before the newest interval, inside an interval
  await setCursor(ref);
  await page.waitForFunction(([id, ref]) => { const r = window.__atlas.store.getState().runtime[id]; return r?.note?.startsWith('Stand') && r.time?.at <= ref; }, [L.trade, ref], { timeout: 20000 });
  const r = await rt(L.trade);
  const want = countAt(D, field, ref);
  if (r.shown !== want) throw new Error(`eingefärbt ${r.shown}, erwartet ${want}`);
  const p = await screenOf(10.4, 51.1);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(800);
  const ins = await inspector();
  const e = expectAt(D, 'DEU', field, ref);
  const t = ins.rows['Stromhandel mit dem Ausland, Saldo (+ Import, − Export)'];
  if (Math.abs(num(t) - e.v) > 0.051) throw new Error(`Saldo zum Zeitpunkt „${t}“, Server ${e.v}`);
  const stamp = new Date(e.t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  if (!ins.time.startsWith(stamp)) throw new Error(`Zeit „${ins.time}“, erwartet ${stamp}`);
  await setCursor(Date.now() - 3 * 864e5);
  await page.waitForFunction((id) => window.__atlas.store.getState().runtime[id]?.shown === 0, L.trade, { timeout: 20000 });
  const r2 = await rt(L.trade);
  if (!/ohne Wert für diesen Zeitpunkt/.test(r2.note)) throw new Error(`Hinweis ${r2.note}`);
  await setCursor(null);
  await page.waitForFunction((id) => window.__atlas.store.getState().runtime[id]?.note?.startsWith('Je Land'), L.trade, { timeout: 20000 });
  return `Stand ${stamp}: ${r.shown} Länder, Deutschland ${t} · vor drei Tagen: 0 Länder („${r2.note.slice(0, 70)}…“)`;
});

await step('CSV-Export: alle geladenen Intervalle je Land mit Einheiten und Herkunft', async () => {
  await store((s, id) => { s.toggleLayer(id, true); s.openWin('layers'); s.set({ openCats: { ...s.openCats, energy: true } }); }, L.share);
  await waitOk(L.share);
  const row = `.win[data-win="layers"] .lay[data-layer="${L.share}"]`;
  await page.waitForSelector(row, { timeout: 15000 });
  if (!(await page.$(`${row} .lay-desc`))) await page.click(`${row} .lay-row button[title^="Details"]`);
  await page.waitForSelector(`${row} [data-export="csv"]`, { timeout: 15000 });
  if (await page.$(`${row} [data-export="geojson"]`)) throw new Error('GeoJSON angeboten');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click(`${row} [data-export="csv"]`)]);
  const file = join(outDir, dl.suggestedFilename());
  await dl.saveAs(file);
  const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const lines = text.trim().split(/\r?\n/);
  const head = lines[0].split(',');
  const need = ['iso3', 'name', 'start', 'minutes [min]', 'renewable_share_of_generation [%]', 'load [MW]'];
  for (const h of need) if (!head.includes(h)) throw new Error(`Spalte ${h} fehlt: ${head.slice(0, 12).join('|')}`);
  const d = await server();
  let want = 0;
  for (const c of Object.values(d.countries)) for (let i = 0; i < c.t.length; i++) if (Object.values(c.s).some((a) => typeof a[i] === 'number')) want++;
  if (lines.length - 1 !== want) throw new Error(`${lines.length - 1} Zeilen, erwartet ${want}`);
  const iStart = head.indexOf('start'), iShare = head.indexOf('renewable_share_of_generation [%]');
  const c = d.countries.DEU, k = c.t.length - 1;
  const last = lines.find((l) => l.startsWith('DEU,') && l.split(',')[iStart] === new Date(c.t[k]).toISOString().replace('.000Z', 'Z'));
  if (!last) throw new Error('Zeile Deutschland/letztes Intervall fehlt');
  if (Number(last.split(',')[iShare]) !== c.s.renewable_share_of_generation[k]) throw new Error(`Wert ${last.split(',')[iShare]} statt ${c.s.renewable_share_of_generation[k]}`);
  const prov = head.filter((h) => /quelle|lizenz|status/i.test(h));
  if (prov.length < 3) throw new Error(`Herkunftsspalten ${prov}`);
  return `${lines.length - 1} Zeilen, ${head.length} Spalten, Herkunft: ${prov.join(', ')}`;
});

// ---- ORION: questions about the current electricity mix --------------------------------------------------------------
const orion = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlasOrion.getState(), a), [fn.toString(), arg]);
async function ask(q) {
  await store((s) => s.openWin('orion'));
  const input = page.locator('[data-win="orion"] .or-in input');
  await input.waitFor({ timeout: 10000 });
  const before = await orion((s) => s.turns[s.turns.length - 1]?.id ?? 0);
  await input.fill(q);
  await input.press('Enter');
  await page.waitForFunction((n) => { const t = window.__atlasOrion.getState().turns, l = t[t.length - 1]; return !!l && l.id > n && !l.busy; }, before, { timeout: 60000 });
  return orion((s) => { const a = s.turns[s.turns.length - 1].answer; return { intent: a.intent, error: !!a.error, lines: a.lines, rows: (a.rows ?? []).map((r) => ({ key: r.key, value: r.value, sub: r.sub ?? '' })), layers: (a.layers ?? []).map((l) => l.id), marks: a.marks?.length ?? 0, sources: a.sources.map((x) => ({ name: x.name, dataTime: x.dataTime ?? null, status: x.status ?? null, license: x.license ?? null })) }; });
}
/** what ORION should use for one country: latest interval of `field` within maxAge, else latest with any value */
const latestFor = (d, iso, field, any, ref = Date.now()) => {
  const c = d.countries[iso]; if (!c) return null;
  const idx = (f) => { for (let i = c.t.length - 1; i >= 0; i--) if (c.t[i] <= ref && (f ? typeof c.s[f]?.[i] === 'number' : Object.values(c.s).some((a) => typeof a[i] === 'number'))) return i; return -1; };
  for (const k of any ? [idx(field), idx(null)] : [idx(field)]) if (k >= 0 && ref - c.t[k] <= d.maxAgeMs) return k;
  return null;
};
const hhmm = (t) => new Date(t).toISOString().slice(11, 16);

await step('ORION: „Strommix Deutschland jetzt“ nennt Anteil, Last, Erzeuger und Saldo des letzten Intervalls mit Zeitstempel und Quelle', async () => {
  const d = await server();
  const a = await ask('Strommix Deutschland jetzt');
  if (a.intent !== 'power' || a.error) throw new Error(`Frageart ${a.intent}${a.error ? ' (Fehler)' : ''}: ${a.lines.join(' | ')}`);
  const k = latestFor(d, 'DEU', 'renewable_share_of_generation', true);
  if (k === null) throw new Error('Server: Deutschland ohne Wert');
  const c = d.countries.DEU, t = c.t[k], share = c.s.renewable_share_of_generation?.[k];
  const row = a.rows.find((r) => r.key === 'DEU');
  if (!row) throw new Error(`keine Zeile DEU: ${JSON.stringify(a.rows)}`);
  if (typeof share === 'number' && num(row.value) !== Math.round(share)) throw new Error(`Anteil ${row.value}, Server ${share}`);
  const line = a.lines[0];
  if (!line.includes(`${hhmm(t)}–`) || !line.includes('UTC')) throw new Error(`Zeitangabe fehlt (erwartet ${hhmm(t)}): ${line}`);
  if (!/größte Erzeuger: /.test(line)) throw new Error(`Erzeuger fehlen: ${line}`);
  const tr = c.s.cross_border_electricity_trading?.[k];
  if (typeof tr === 'number' && !line.includes(tr >= 0 ? 'Nettoimport' : 'Nettoexport')) throw new Error(`Saldo-Richtung fehlt (${tr}): ${line}`);
  const src = a.sources[0];
  if (src?.dataTime !== t || src.status !== 'DELAYED' || src.license !== 'CC BY 4.0') throw new Error(`Quelle ${JSON.stringify(src)}`);
  if (!a.layers.includes(L.share)) throw new Error(`Ebenen ${a.layers}`);
  await shot('orion-de');
  return line.slice(0, 220);
});

await step('ORION: „Wer exportiert gerade am meisten Strom?“ ordnet nach dem Saldo und schaltet die Handelskarte ein', async () => {
  const d = await server();
  const a = await ask('Wer exportiert gerade am meisten Strom?');
  if (a.intent !== 'power' || a.error) throw new Error(`Frageart ${a.intent}: ${a.lines.join(' | ')}`);
  const want = Object.keys(d.countries).map((iso) => { const k = latestFor(d, iso, 'cross_border_electricity_trading', false); return k === null ? null : { iso, v: d.countries[iso].s.cross_border_electricity_trading[k] }; }).filter(Boolean).sort((x, y) => x.v - y.v);
  if (!want.length) throw new Error('Server: kein Land mit Saldo');
  if (a.rows[0]?.key !== want[0].iso) throw new Error(`erster ${a.rows[0]?.key}, erwartet ${want[0].iso} (${want[0].v} MW)`);
  if (!a.lines[0].startsWith('Größte Netto-Stromexporteure')) throw new Error(`Einleitung ${a.lines[0]}`);
  if (!a.layers.includes(L.trade)) throw new Error(`Ebenen ${a.layers}`);
  if (a.marks < Math.min(want.length, 10)) throw new Error(`${a.marks} Markierungen`);
  return `${a.rows.slice(0, 3).map((r) => `${r.key} ${r.value}`).join(', ')} · ${want.length} Länder mit Saldo`;
});

await step('ORION: Jahreswerte bleiben bei der Kennzahl („Anteil erneuerbarer Strom Deutschland“), Island ist nicht abgedeckt', async () => {
  const a = await ask('Anteil erneuerbarer Strom Deutschland');
  if (a.intent !== 'indicator') throw new Error(`Frageart ${a.intent}`);
  const b = await ask('Strommix Island jetzt');
  if (b.intent !== 'power' || !/nicht abgedeckt/.test(b.lines[0] ?? '')) throw new Error(`${b.intent}: ${b.lines.join(' | ')}`);
  await store((s) => s.closeWin?.('orion'));
  return `${a.intent} · „${b.lines[0].slice(0, 90)}“`;
});

await step('Karte füllt sich im Hintergrund Land für Land (Abruf je 31 s, solange die Ebene gezeigt wird)', async () => {
  const before = Object.keys((await server()).countries).length;
  const total = D.total;
  if (before >= total) return `alle ${total} Länder bereits abgerufen – nichts zu warten`;
  await page.waitForFunction(([id, n]) => { const r = window.__atlas.store.getState().runtime[id]; return r && /(\d+) Länder noch nicht abgerufen/.test(r.note ?? '') ? Number(r.note.match(/(\d+) Länder noch nicht abgerufen/)[1]) < n : true; }, [L.share, total - before], { timeout: fillWait, polling: 2000 });
  const after = Object.keys((await server()).countries).length;
  if (after <= before) throw new Error(`Server: ${before} → ${after}`);
  return `abgerufen ${before} → ${after} von ${total}`;
});

const ok = steps.filter((s) => s.ok).length;
console.log(`\n${ok}/${steps.length} Schritte OK, ${errs.length} Seitenfehler`);
for (const e of errs) console.log('  ' + e);
writeFileSync(join(outDir, 'power-result.json'), JSON.stringify({ at: new Date().toISOString(), steps, errs }, null, 1));
await browser.close();
process.exit(ok === steps.length && !errs.length ? 0 : 1);
