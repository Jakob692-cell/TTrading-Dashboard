// End-to-end test of ORION against the real sources (no fixtures): each question is typed into the ORION window. An
// answer passes when ORION chose the expected kind of question and the answer carries its sources with status – or,
// for sources known to be blocked from cloud addresses, when it says honestly that the source did not answer.
//
//   node tests/e2e/orion.mjs [--url http://localhost:8484/] [--shots] [--no-mock]
//
// The last part checks the optional local language model path with a STAND-IN for Ollama on 127.0.0.1:11434: a fixed
// reply, not a language model. It tests the server route, the settings panel and the client path for questions no
// rule recognises. The ORION settings are restored afterwards. Results: tests/e2e/out/orion.json (+ screenshots).
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out');
mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const url = opt('url', 'http://localhost:8484/'), shots = args.includes('--shots'), mock = !args.includes('--no-mock');

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|WebGL-|Failed to load resource|CORS policy/.test(m.text())) errs.push('console: ' + m.text().slice(0, 300)); });
// requests still open after some seconds are named when a question times out (the browser allows six connections per host)
const openReq = new Map();
page.on('request', (r) => openReq.set(r, Date.now()));
page.on('requestfinished', (r) => openReq.delete(r));
page.on('requestfailed', (r) => openReq.delete(r));
const slowReq = () => [...openReq.entries()].filter(([, t]) => Date.now() - t > 5000).map(([r, t]) => `${r.url().replace(/^https?:\/\/[^/]+/, '').slice(0, 80)} (${Math.round((Date.now() - t) / 1000)} s)`);

const steps = [];
let shotN = 0;
const shot = async (name) => { if (shots) await page.screenshot({ path: join(outDir, `orion-${String(++shotN).padStart(2, '0')}-${name}.png`) }).catch(() => {}); };
// results are written after every step, so that an aborted run still leaves what it found
const save = () => writeFileSync(join(outDir, 'orion.json'), JSON.stringify({ at: new Date().toISOString(), url, done: false, steps, answers, pageErrors: [...new Set(errs)] }, null, 2));
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 400) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 400)}`); }
  save();
};
const win = page.locator('[data-win="orion"]');
const input = win.locator('.or-in input');
const orion = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlasOrion.getState(), a), [fn.toString(), arg]);
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);

/** type a question, wait for the answer, return a plain summary of it */
async function askAndRead(q, timeout = 75000) {
  // ORION keeps the last 25 turns only: wait for a newer turn id, not for a longer list
  const before = await orion((s) => s.turns[s.turns.length - 1]?.id ?? 0);
  await input.fill(q);
  await input.press('Enter');
  try { await page.waitForFunction((n) => { const t = window.__atlasOrion.getState().turns, l = t[t.length - 1]; return !!l && l.id > n && !l.busy; }, before, { timeout }); }
  catch (e) { throw new Error(`${String(e?.message ?? e).split('\n')[0]} · offene Anfragen: ${slowReq().join(', ') || 'keine'}`); }
  return orion((s) => {
    const t = s.turns[s.turns.length - 1], a = t.answer;
    return { q: t.q, intent: a.intent, title: a.title, error: !!a.error, lines: a.lines, rows: a.rows?.length ?? 0, more: a.more ?? 0, marks: a.marks?.length ?? 0, focus: !!a.focus, layers: (a.layers ?? []).map((l) => l.id), sources: a.sources.map((x) => ({ name: x.name, status: x.status ?? null, dataTime: x.dataTime ?? null, error: x.error ?? null })), method: a.method, caveat: a.caveat ?? null, via: t.via, ms: t.ms };
  });
}
const answers = [];
// q, expected intent, options: err = a failing source is acceptable (blocked from the cloud), rows = minimum rows
const CASES = [
  ['Hilfe', 'help', { rows: 10, nosrc: true }],
  ['Lagebild', 'briefing', { rows: 3 }],
  ['Stärkste Erdbeben diese Woche', 'quakes', { rows: 3, marks: 3, layer: 'earthquakes', shot: 'erdbeben' }],
  ['Erdbeben in Japan', 'quakes', {}],
  ['earthquakes in Chile this month', 'quakes', {}],
  ['Erdbeben 2025 ab M 7', 'quakes', { rows: 5 }],
  ['Auffälligkeiten Schifffahrt', 'anomalies', {}],
  ['Pegel Elbe', 'gauges', { rows: 5, marks: 3, shot: 'pegel' }],
  ['Hochwasser an der Mosel', 'gauges', {}],
  ['Wetter in Hamburg', 'weather', { err: true }],
  ['Unwetterwarnungen', 'dwd', {}],
  ['Luftqualität Berlin', 'air', { rows: 1 }],
  ['Kp-Index und Polarlicht', 'space', { rows: 3 }],
  ['Verkehr im Suezkanal', 'chokepoints', { rows: 1 }],
  ['Wo ist die ISS?', 'iss', { marks: 1 }],
  ['Brände in Australien', 'fires', {}],
  ['Waldbrände weltweit', 'fires', { rows: 5 }],
  ['Nachrichten zu Japan', 'news', {}],
  ['GDACS Wirbelstürme', 'alerts', {}],
  ['BIP pro Kopf Deutschland', 'indicator', { rows: 1, shot: 'kennzahl' }],
  ['Inflation Türkei', 'indicator', { rows: 1 }],
  ['Strommix Frankreich jetzt', 'power', { layer: 'strom-ee-anteil-erzeugung' }],
  ['Anteil erneuerbarer Strom Deutschland', 'indicator', { rows: 1 }],
  ['höchste Lebenserwartung', 'indicator', { rows: 10 }],
  ['Wie viele Einwohner hat Hamburg?', 'flyto', {}],
  ['Vergleiche Deutschland, Frankreich und Italien', 'compare', { nosrc: true, win: 'compare' }],
  ['Raketenstarts', 'launches', { rows: 3 }],
  ['Vulkane', 'volcanoes', { rows: 3 }],
  ['Wie spät ist es in Tokio?', 'time', {}],
  ['Zeige Ebene Satelliten', 'layer', { nosrc: true }],
  ['Dossier Japan', 'country', { win: 'dossier' }],
  ['Recherche Hapag-Lloyd', 'research', { nosrc: true, win: 'workspace' }],
  ['Kapstadt', 'flyto', {}],
  ['blubb zack wobble', 'unknown', { nosrc: true, shot: 'unbekannt' }],
];

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
await page.waitForTimeout(1500);
// every answer switches its layer on ("Globus folgt"); with software rendering the frame rate falls to about one
// frame per second once many layers are on, so the test switches back to the starting set after each question
const startLayers = await store((s) => Object.keys(s.layers).filter((id) => s.layers[id].on));
const tidy = () => store((s, keep) => {
  for (const id of Object.keys(s.layers)) if (s.layers[id].on && !keep.includes(id)) s.toggleLayer(id, false);
  for (const id of ['compare', 'dossier', 'workspace', 'inspector']) s.closeWin(id);
  s.select(null);
}, startLayers);

await step('Fenster mit Taste O öffnen', async () => {
  await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {});
  await page.keyboard.press('o');
  await win.waitFor({ timeout: 10000 });
  await input.waitFor({ timeout: 5000 });
  return `${await win.locator('.or-ex .btn').count()} Beispielfragen`;
});
await shot('start');

for (const [q, want, o] of CASES) {
  await tidy().catch(() => {});
  await step(`„${q}“ → ${want}`, async () => {
    const a = await askAndRead(q);
    answers.push(a);
    if (a.intent !== want) throw new Error(`Frageart ${a.intent} statt ${want}: ${a.title}`);
    if (a.error && !o.err) throw new Error(`Fehlerantwort: ${a.lines.join(' ')} · Quellen ${JSON.stringify(a.sources)}`);
    if (!o.nosrc && !a.sources.length) throw new Error('keine Quelle angegeben');
    for (const s of a.sources) if (!s.status && !o.nosrc) throw new Error(`Quelle ohne Status: ${s.name}`);
    if (!a.error && o.rows && a.rows < o.rows) throw new Error(`nur ${a.rows} Zeilen (erwartet ≥ ${o.rows})`);
    if (!a.error && o.marks && a.marks < o.marks) throw new Error(`nur ${a.marks} Markierungen (erwartet ≥ ${o.marks})`);
    if (o.layer && !(await store((s, id) => !!s.layers[id]?.on, o.layer))) throw new Error(`Ebene ${o.layer} nicht eingeschaltet`);
    if (o.win && !(await store((s, id) => !!s.wins[id]?.open, o.win))) throw new Error(`Fenster ${o.win} nicht geöffnet`);
    if (o.shot) { await page.waitForTimeout(2500); await shot(o.shot); }
    await tidy();
    return `${a.title} · ${a.rows} Zeilen, ${a.marks} Markierungen · ${a.sources.map((s) => `${s.name} ${s.status ?? '–'}`).join(', ') || 'keine Datenquelle'}${a.error ? ' · FEHLER EHRLICH GEMELDET: ' + a.sources.map((s) => s.error).filter(Boolean).join('; ') : ''} · ${a.ms} ms\n        ${a.lines[0]?.slice(0, 230) ?? ''}`;
  });
}
// the windows opened by the answers are closed again so that later clicks reach the globe
await store((s) => { for (const id of ['compare', 'dossier', 'workspace', 'inspector']) s.closeWin(id); s.select(null); });

await step('Zeile anklicken öffnet den Datensatz im Inspektor', async () => {
  await askAndRead('Stärkste Erdbeben diese Woche');
  await win.locator('.or-turn').last().locator('.or-row.click').first().click();
  await page.waitForTimeout(600);
  const sel = await store((s) => s.selection && { kind: s.selection.kind, layerId: s.selection.layerId, title: s.selection.feature?.title, insp: !!s.wins.inspector?.open });
  if (sel?.kind !== 'feature' || sel.layerId !== 'earthquakes' || !sel.insp) throw new Error(JSON.stringify(sel));
  return `${sel.title}`;
});

await step('Markierung auf dem Globus anklicken', async () => {
  await store((s) => { s.select(null); s.closeWin('inspector'); });
  const a = await askAndRead('Erdbeben in Japan');
  if (!a.marks) return 'übersprungen: die Antwort hatte keine Markierung (keine Beben im Zeitraum)';
  await page.waitForTimeout(3500); // camera flight
  const p = await orion((s) => { const m = s.turns[s.turns.length - 1].answer.marks[0]; return window.__atlas.engine.project(m.lon, m.lat, 0); });
  if (!p) throw new Error('Markierung nicht im Bild');
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(800);
  const sel = await store((s) => s.selection && { kind: s.selection.kind, layerId: s.selection.layerId, dossier: !!s.wins.dossier?.open });
  if (sel?.kind !== 'feature' || sel.layerId !== 'earthquakes') throw new Error(`Auswahl nach Klick: ${JSON.stringify(sel)}`);
  if (sel.dossier) throw new Error('Klick öffnete zusätzlich ein Länderdossier');
  await shot('markierung');
  return `Klick bei ${Math.round(p.x)},${Math.round(p.y)} wählte das Beben aus`;
});

await step('„Globus folgt“ aus: Antwort schaltet keine Ebene ein', async () => {
  await store((s) => s.toggleLayer('gvp-wochenbericht', false));
  await win.locator('button[title^="Globus folgt den Antworten (Ebenen"]').click();
  const a = await askAndRead('Vulkane');
  const on = await store((s) => !!s.layers['gvp-wochenbericht']?.on);
  await win.locator('button[title^="Globus folgt den Antworten nicht"]').click();
  if (on) throw new Error('Ebene trotzdem eingeschaltet');
  return `${a.rows} Zeilen, Ebene blieb aus`;
});

await step('Befehlspalette leitet Fragen an ORION weiter', async () => {
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  const pal = page.locator('.palette input');
  await pal.waitFor({ timeout: 5000 });
  await pal.fill('Erdbeben in Chile?');
  await page.waitForTimeout(300);
  const first = (await page.locator('.palette-it').first().innerText()).trim();
  if (!/ORION/.test(first)) throw new Error(`erster Eintrag: ${first}`);
  const n = await orion((s) => s.turns[s.turns.length - 1]?.id ?? 0);
  await pal.press('Enter');
  await page.waitForFunction((k) => { const t = window.__atlasOrion.getState().turns, l = t[t.length - 1]; return !!l && l.id > k && !l.busy; }, n, { timeout: 60000 });
  const a = await orion((s) => s.turns[s.turns.length - 1].answer.intent);
  if (a !== 'quakes') throw new Error(`Frageart ${a}`);
  return `erster Eintrag „${first.split('\n')[0]}“ → quakes`;
});

await step('Taste O schließt und öffnet das Fenster', async () => {
  await input.blur();
  await page.keyboard.press('o');
  await page.waitForTimeout(300);
  if (await win.count()) throw new Error('nicht geschlossen');
  await page.keyboard.press('o');
  await win.waitFor({ timeout: 5000 });
  return 'ok';
});

await step('Ersatzantwort bei ausgefallener Wetterquelle führt zu den DWD-Warnungen', async () => {
  const a = await askAndRead('Wetter in Hamburg');
  if (!a.error) return 'übersprungen: Open-Meteo antwortete, es gab keine Ersatzantwort';
  const btn = win.locator('.or-turn').last().locator('.or-acts button', { hasText: 'DWD' });
  if (!(await btn.count())) throw new Error('Ersatzantwort ohne Knopf zu den DWD-Warnungen');
  const label = (await btn.first().innerText()).trim();
  const n = await orion((s) => s.turns[s.turns.length - 1]?.id ?? 0);
  await btn.first().click();
  await page.waitForFunction((k) => { const t = window.__atlasOrion.getState().turns, l = t[t.length - 1]; return !!l && l.id > k && !l.busy; }, n, { timeout: 90000 });
  const t = await orion((s) => { const x = s.turns[s.turns.length - 1]; return { q: x.q, intent: x.answer.intent }; });
  if (t.intent !== 'dwd') throw new Error(`Frageart ${t.intent} nach Klick auf „${label}“`);
  return `„${label}“ → „${t.q}“ → dwd`;
});

// ---- optional local model: stand-in for Ollama (fixed reply, not a model) ----------------------------------------
let seen = null;
if (mock) {
  const srv = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      res.setHeader('content-type', 'application/json');
      if (req.url === '/api/tags') return res.end(JSON.stringify({ models: [{ name: 'attrappe:0' }] }));
      if (req.url === '/api/chat') { seen = JSON.parse(body); return res.end(JSON.stringify({ model: 'attrappe:0', message: { role: 'assistant', content: JSON.stringify({ intent: 'quakes', query: 'Erdbeben in Japan' }) }, done: true })); }
      res.statusCode = 404; res.end('{}');
    });
  });
  const up = await new Promise((r) => { srv.once('error', () => r(false)); srv.listen(11434, '127.0.0.1', () => r(true)); });
  await step('Lokales Modell (Attrappe statt Ollama): Einstellungen, Zuordnung, Rückbau', async () => {
    if (!up) throw new Error('Port 11434 belegt – läuft ein echtes Ollama? Test übersprungen');
    try {
      await win.locator('button[title^="Lokales Sprachmodell"]').click();
      await win.locator('.or-setup').waitFor({ timeout: 5000 });
      await win.locator('.or-setup .seg button', { hasText: 'Ollama' }).click();
      await page.waitForFunction(() => (window.__atlasOrion.getState().status?.ollama?.models ?? []).length > 0, null, { timeout: 10000 });
      await win.locator('.or-setup select').selectOption('attrappe:0');
      await win.locator('.or-setup button', { hasText: 'Speichern' }).click();
      await page.waitForFunction(() => window.__atlasOrion.getState().status?.provider === 'ollama', null, { timeout: 10000 });
      await shot('einstellungen');
      const a = await askAndRead('Hat die Erde in Nippon gewackelt');
      const t = await orion((s) => { const x = s.turns[s.turns.length - 1]; return { via: x.via, model: x.model, rewrite: x.rewrite }; });
      if (t.via !== 'model' || a.intent !== 'quakes') throw new Error(`via ${t.via}, Frageart ${a.intent}`);
      const sys = seen?.messages?.[0]?.content ?? '';
      if (!/quakes:/.test(sys) || seen?.messages?.[1]?.content !== 'Hat die Erde in Nippon gewackelt' || seen?.options?.temperature !== 0) throw new Error('Anfrage an das Modell unvollständig');
      const direct = await page.evaluate(async () => (await fetch('/api/orion/route', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: 'x', intents: [{ id: 'news', desc: 'd' }] }) })).json());
      if (direct.intent !== null) throw new Error(`unbekannte Frageart des Modells nicht verworfen: ${JSON.stringify(direct)}`);
      return `Zuordnung über ${t.model}: ${a.title} („${t.rewrite}“); fremde Frageart verworfen`;
    } finally {
      await page.evaluate(async () => { await fetch('/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 'orion.provider': null, 'orion.ollamaModel': null }) }); });
      srv.close();
    }
  });
  await step('Ollama-Adresse außerhalb dieses Rechners wird abgelehnt', async () => {
    const r = await page.evaluate(async () => {
      await fetch('/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 'orion.provider': 'ollama', 'orion.ollamaUrl': 'http://example.com:11434', 'orion.ollamaModel': 'x' }) });
      const s = await (await fetch('/api/orion/status')).json();
      const q = await fetch('/api/orion/route', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: 'x', intents: [{ id: 'news', desc: 'd' }] }) });
      await fetch('/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 'orion.provider': null, 'orion.ollamaUrl': null, 'orion.ollamaModel': null }) });
      return { status: s.ollama, route: q.status };
    });
    if (r.status?.reachable || r.route !== 400) throw new Error(JSON.stringify(r));
    return `Status: ${r.status?.error}; Route: HTTP ${r.route}`;
  });
}

const ok = steps.filter((s) => s.ok).length;
console.log(`\n${ok}/${steps.length} Schritte bestanden${errs.length ? ` · ${errs.length} Seitenfehler` : ''}`);
for (const e of [...new Set(errs)].slice(0, 10)) console.log('  ' + e);
writeFileSync(join(outDir, 'orion.json'), JSON.stringify({ at: new Date().toISOString(), url, done: true, steps, answers, pageErrors: [...new Set(errs)] }, null, 2));
await browser.close();
process.exit(ok === steps.length ? 0 : 1);
