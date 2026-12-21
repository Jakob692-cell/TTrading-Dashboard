// End-to-end test of the research module against the real public sources (no fixtures):
// search → import → dossier → load subsidiaries → relationship graph → project with note → report → watch.
//
//   node tests/e2e/intel.mjs [--url http://localhost:8484/] [--q "Hapag-Lloyd"] [--shots]
//
// A step counts as passed only if the real source answered. Results: tests/e2e/out/intel.json (+ screenshots).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out');
mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const url = opt('url', 'http://localhost:8484/'), term = opt('q', 'Hapag-Lloyd'), shots = args.includes('--shots');

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|WebGL-|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 300)); });
page.on('dialog', (d) => d.accept());

const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 300) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 300)}`); }
  if (shots) await page.screenshot({ path: join(outDir, `intel-${String(steps.length).padStart(2, '0')}.png`) }).catch(() => {});
};
const intel = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlasIntel.getState(), a), [fn.toString(), arg]);
const win = page.locator('[data-win="workspace"]');

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });

await step('Fenster öffnen', async () => {
  await page.locator('.rail-btn[aria-label^="Recherche"], .rail-btn[aria-label^="Research"]').click();
  await win.waitFor({ timeout: 20000 });
  await page.waitForFunction(() => window.__atlasIntel?.getState().connectors.length > 0, null, { timeout: 20000 });
  return `${await intel((s) => s.connectors.length)} Quellen angebunden`;
});

await step(`Suche „${term}"`, async () => {
  await win.locator('input.inp').first().fill(term);
  await win.locator('input.inp').first().press('Enter');
  // results arrive per source; the step waits until every source has answered or timed out (Wikidata: up to 45 s)
  await page.waitForFunction(() => { const s = window.__atlasIntel.getState(); return s.result && s.busy !== 'search'; }, null, { timeout: 75000 });
  const r = await intel((s) => s.result.remote.map((g) => `${g.source}: ${g.error ? 'Fehler ' + g.error : g.hits.length + ' Treffer'}`).join(', '));
  const n = await intel((s) => s.result.remote.reduce((a, g) => a + g.hits.length, 0));
  if (!n) throw new Error('keine Quelle lieferte einen Treffer (' + r + ')');
  return r;
});

await step('Treffer übernehmen → Dossier', async () => {
  // prefer the parent company (stock corporation with an LEI, from GLEIF) so that the subsidiaries step has something
  // to load; the hit list also holds publications that name the company in their title (Crossref, OpenAlex)
  const rows = win.locator('.evt:has(button:has-text("Übernehmen")), .evt:has(button:has-text("Öffnen"))');
  const lei = rows.filter({ hasText: /\bLEI [0-9A-Z]{20}\b/ });
  const parent = lei.filter({ hasText: /Aktiengesellschaft|\bAG\b/ }).first();
  const pick = (await parent.count()) ? parent : (await lei.count()) ? lei.first() : rows.first();
  await pick.locator('button:has-text("Übernehmen"), button:has-text("Öffnen")').click();
  await page.waitForFunction(() => { const s = window.__atlasIntel.getState(); return s.dossier && s.tab === 'dossier' && !s.busy; }, null, { timeout: 60000 });
  const d = await intel((s) => ({ name: s.dossier.entity.name, facts: s.dossier.facts.length, rel: s.dossier.relations.length, x: s.dossier.xrefs.map((x) => x.scheme + ':' + x.value).join(' ') }));
  if (!d.facts) throw new Error('Dossier ohne Angaben');
  const noSource = await intel((s) => s.dossier.facts.filter((f) => !f.source || !f.retrievedAt).length);
  if (noSource) throw new Error(`${noSource} Angaben ohne Quelle oder Abrufzeit`);
  return `${d.name} · ${d.facts} Angaben · ${d.rel} Beziehungen · ${d.x}`;
});

await step('Tochtergesellschaften laden', async () => {
  const btn = win.locator('button:has-text("Tochtergesellschaften")').first();
  if (!(await btn.count())) throw new Error('keine Quelle bietet diese Erweiterung für den Eintrag');
  const before = await intel((s) => s.dossier.relations.length);
  await btn.click();
  await page.waitForFunction(() => window.__atlasIntel.getState().busy === null, null, { timeout: 90000 });
  const after = await intel((s) => s.dossier.relations.length);
  const bad = await intel((s) => s.dossier.relations.filter((r) => !r.source || !r.verification).length);
  if (bad) throw new Error(`${bad} Beziehungen ohne Quelle oder Nachweisstufe`);
  return `${before} → ${after} Beziehungen`;
});

await step('Beziehungsgraph', async () => {
  await win.locator('button:has-text("Beziehungen zeigen")').click();
  await page.waitForFunction(() => { const s = window.__atlasIntel.getState(); return s.tab === 'graph' && s.graph && !s.busy; }, null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const g = await intel((s) => ({ n: s.graph.nodes.length, e: s.graph.edges.length }));
  const canvases = await win.locator('canvas').count();
  if (!canvases) throw new Error('Graph wurde nicht gezeichnet');
  return `${g.n} Knoten · ${g.e} Kanten`;
});

await step('Projekt mit Eintrag und Notiz', async () => {
  await win.locator('.win-tabs button').nth(1).click();
  await win.locator('button:has-text("Zum Projekt")').click();
  await win.locator('input[placeholder^="Neues Projekt"]').fill('E2E-Prüfung ' + new Date().toISOString().slice(0, 16));
  await win.locator('input[placeholder^="Neues Projekt"]').press('Enter');
  await page.waitForFunction(() => !!window.__atlasIntel.getState().projectId, null, { timeout: 15000 });
  await win.locator('.win-tabs button').nth(3).click();
  await win.locator('input[placeholder^="Titel der Notiz"]').fill('Prüfnotiz');
  await win.locator('textarea[placeholder^="Text"]').fill('Automatischer Durchlauf des Recherche-Moduls.');
  await win.locator('button:has-text("Notiz hinzufügen")').click();
  await win.locator('text=Prüfnotiz').first().waitFor({ timeout: 10000 });
  const pid = await intel((s) => s.projectId);
  const p = await page.evaluate((id) => fetch(`/api/osint/projects/${id}`).then((r) => r.json()), pid);
  return `${p.items.length} Elemente (${p.items.map((i) => i.kind).join(', ')})`;
});

await step('Bericht', async () => {
  const [popup] = await Promise.all([ctx.waitForEvent('page', { timeout: 15000 }), win.locator('button:has-text("Bericht")').click()]);
  await popup.waitForSelector('h1', { timeout: 20000 });
  const info = await popup.evaluate(() => ({ title: document.querySelector('h1').textContent, rows: document.querySelectorAll('table tbody tr').length, links: document.querySelectorAll('table a[href^="http"]').length }));
  if (shots) await popup.screenshot({ path: join(outDir, 'intel-report.png'), fullPage: true }).catch(() => {});
  await popup.close();
  if (!info.rows) throw new Error('Bericht ohne Tabellenzeilen');
  return `„${info.title}" · ${info.rows} Zeilen · ${info.links} Quellenverweise`;
});

await step('Beobachten und prüfen', async () => {
  await win.locator('.win-tabs button').nth(1).click();
  await win.locator('button:has-text("Beobachten")').click();
  await page.waitForTimeout(600);
  await win.locator('.win-tabs button').nth(4).click();
  await win.locator('button:has-text("Jetzt prüfen")').first().click();
  await page.waitForFunction(() => !document.querySelector('[data-win="workspace"] .evt .spin'), null, { timeout: 90000 });
  const w = await page.evaluate(() => fetch('/api/osint/watches').then((r) => r.json()));
  if (!w.watches.length || !w.watches[0].lastChecked) throw new Error('Beobachtung wurde nicht geprüft');
  return `${w.watches.length} Beobachtung(en), zuletzt geprüft ${new Date(w.watches[0].lastChecked).toISOString().slice(11, 19)} UTC, ${w.watches[0].changes} Änderungen`;
});

await step('Quellenregister', async () => {
  await win.locator('.win-tabs button').nth(5).click();
  await win.locator('table.t tbody tr').first().waitFor({ timeout: 10000 });
  return `${await win.locator('table.t tbody tr').count()} Quellen gelistet`;
});

await step('Befehlspalette findet Einträge des Recherche-Bestands', async () => {
  const hit = await page.evaluate(async (q) => (await fetch(`/api/osint/search?q=${encodeURIComponent(q)}&local=1`).then((r) => r.json())).local?.[0] ?? null, term);
  if (!hit) throw new Error(`kein Eintrag zu „${term}“ im Bestand`);
  await page.keyboard.press('Control+k');
  const pal = page.locator('.palette input');
  await pal.waitFor({ timeout: 5000 });
  await pal.fill(term);
  const it = page.locator('.palette-it', { hasText: hit.name }).first();
  await it.waitFor({ timeout: 10000 });
  const label = (await it.innerText()).replace(/\s+/g, ' ').trim();
  const others = await page.locator('.palette-it', { hasText: 'In öffentlichen Registern recherchieren' }).count();
  await it.click();
  await page.waitForFunction((id) => { const s = window.__atlasIntel.getState(); return s.dossier?.entity?.id === id && s.tab === 'dossier' && !s.busy; }, hit.id, { timeout: 30000 });
  if (!others) throw new Error('Eintrag „In öffentlichen Registern recherchieren“ fehlt');
  return `„${label}“ → Dossier geöffnet; Übergabe an die Quellen angeboten`;
});

const failed = steps.filter((s) => !s.ok).length;
writeFileSync(join(outDir, 'intel.json'), JSON.stringify({ at: new Date().toISOString(), term, steps, pageErrors: errs }, null, 1));
console.log(`\n${steps.length - failed}/${steps.length} Schritte in Ordnung · ${errs.length} Seitenfehler`);
for (const e of errs.slice(0, 10)) console.log('  ' + e);
await browser.close();
process.exit(failed || errs.length ? 1 : 0);
