// End-to-end test of the daily briefing against the real sources (no fixtures): the window compiles its sections, every
// section names its sources with status – or says that it failed –, rows lead to the globe, the printable page carries
// the same sections with their sources, and "open on the first start of a day" works across a reload.
//
//   node tests/e2e/briefing.mjs [--url http://localhost:8484/] [--shots]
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
const url = opt('url', 'http://localhost:8484/'), shots = args.includes('--shots');
const SECTIONS = 11;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
const steps = [];
let sections = [];
let shotN = 0;
const shot = async (p, name) => { if (shots) await p.screenshot({ path: join(outDir, `briefing-${String(++shotN).padStart(2, '0')}-${name}.png`) }).catch(() => {}); };
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 400) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 400)}`); }
};
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);
const boot = async () => {
  await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
  await page.waitForTimeout(1200);
};
const win = page.locator('[data-win="briefing"]');

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await boot();
// a clean start: the briefing does not open by itself unless asked to
await page.evaluate(() => { localStorage.removeItem('atlas.briefing.daily'); localStorage.removeItem('atlas.briefing.day'); });
await store((s) => { for (const id of Object.keys(s.wins)) if (s.wins[id].open) s.closeWin(id); s.setSetting('autoRotate', false); });

await step('Taste T öffnet das Tagesbriefing, alle Abschnitte werden fertig', async () => {
  await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {});
  await page.keyboard.press('t');
  await win.waitFor({ timeout: 8000 });
  await page.waitForFunction((n) => { const s = document.querySelectorAll('[data-win="briefing"] .bf-sec'); return s.length === n && !document.querySelector('[data-win="briefing"] .bf-wait'); }, SECTIONS, { timeout: 150000, polling: 1000 });
  sections = await win.locator('.bf-sec').evaluateAll((els) => els.map((el) => ({
    id: el.getAttribute('data-sec'),
    title: el.querySelector('.bf-t')?.textContent?.trim() ?? '',
    chip: el.querySelector('.bf-h .chip')?.textContent?.trim() ?? null,
    error: el.classList.contains('error'),
    lines: [...el.querySelectorAll('.bf-p')].map((p) => p.textContent.trim()),
    rows: el.querySelectorAll('.or-row').length,
    sources: [...el.querySelectorAll('.or-src-row')].map((r) => ({ name: r.querySelector('.ell')?.textContent?.trim(), status: r.querySelector('.chip')?.textContent?.trim() ?? null, time: r.querySelector('.mono')?.textContent?.trim() ?? '', error: r.querySelector('.or-src-err')?.textContent?.trim() ?? null })),
  })));
  const head = await win.locator('.bf-head .mono').first().innerText();
  await shot(page, 'fenster');
  return `${head}; ${sections.map((s) => `${s.id} ${s.chip ?? '–'}`).join(', ')}`;
});

await step('Jeder Abschnitt nennt Quellen mit Status oder sagt, dass er fehlschlug', async () => {
  const bad = sections.filter((s) => !s.lines.length || (!s.sources.length && !s.error) || s.sources.some((x) => !x.status));
  if (bad.length) throw new Error(`ohne Text/Quelle/Status: ${bad.map((s) => s.id).join(', ')}`);
  const failed = sections.filter((s) => s.error || s.sources.some((x) => x.error));
  return `${sections.length} Abschnitte, ${sections.reduce((n, s) => n + s.sources.length, 0)} Quellenangaben` + (failed.length ? `; ehrlich gemeldete Ausfälle: ${failed.map((s) => `${s.id} (${s.sources.find((x) => x.error)?.error ?? s.lines[0]})`).join('; ').slice(0, 300)}` : '');
});

await step('Erdbeben-Abschnitt: 24 Stunden ab M 4,5 aus der USGS-Quelle', async () => {
  const q = sections.find((s) => s.id === 'quakes');
  if (!q) throw new Error('Abschnitt fehlt');
  if (!q.sources.some((x) => /USGS/.test(x.name))) throw new Error(`Quellen: ${q.sources.map((x) => x.name).join(', ')}`);
  if (!q.error && !/24 Stunden/.test(q.lines.join(' '))) throw new Error(`Text: ${q.lines.join(' ')}`);
  return q.lines[0].slice(0, 160);
});

await step('Klick auf eine Zeile zeigt den Eintrag (Inspektor oder Kameraflug)', async () => {
  const sec = win.locator('.bf-sec[data-sec="quakes"] .or-row.click').first();
  if (!(await sec.count())) return 'keine anklickbare Zeile (keine Beben ab M 4,5 in 24 h) – übersprungen';
  const before = await store((s) => s.camera);
  await sec.click();
  await page.waitForTimeout(4000);
  const sel = await store((s) => s.selection && s.selection.kind);
  const after = await store((s) => s.camera);
  const moved = Math.abs(after.lat - before.lat) + Math.abs(after.lon - before.lon) > 0.5 || Math.abs(after.height - before.height) > 1e5;
  if (!sel && !moved) throw new Error('weder Auswahl noch Kameraflug');
  await store((s) => { s.select(null); s.closeWin('inspector'); });
  return `Auswahl ${sel ?? '–'}, Kamera ${moved ? 'bewegt' : 'unbewegt'}`;
});

await step('„Auf dem Globus zeigen“ schaltet die Ebene des Abschnitts ein', async () => {
  const btn = win.locator('.bf-sec[data-sec="quakes"] button[title^="Auf dem Globus zeigen"]');
  if (!(await btn.count())) throw new Error('Knopf fehlt');
  await btn.click();
  await page.waitForTimeout(1500);
  const on = await store((s) => !!s.layers['earthquakes']?.on);
  if (!on) throw new Error('Ebene „earthquakes“ nicht eingeschaltet');
  await shot(page, 'globus');
  await store((s) => s.toggleLayer('earthquakes', false));
  return 'Erdbeben-Ebene eingeschaltet';
});

await step('Druckansicht: eigenes Fenster mit allen Abschnitten und Quellentabellen', async () => {
  const [pop] = await Promise.all([page.waitForEvent('popup', { timeout: 15000 }), win.locator('button[title^="Drucken"]').click()]);
  await pop.waitForLoadState('load');
  const h1 = await pop.locator('h1').innerText();
  const h2 = await pop.locator('h2').count();
  const srcTables = await pop.locator('section table').evaluateAll((ts) => ts.filter((t) => /Quelle/.test(t.querySelector('th')?.textContent ?? '')).length);
  const box = await pop.locator('.box').innerText();
  await pop.setViewportSize({ width: 900, height: 1100 }).catch(() => {});
  await shot(pop, 'druck');
  await pop.close();
  if (!/^Tagesbriefing \d{4}-\d{2}-\d{2}$/.test(h1)) throw new Error(`Überschrift ${h1}`);
  if (h2 !== SECTIONS) throw new Error(`${h2} Abschnitte`);
  if (srcTables < SECTIONS - 2) throw new Error(`nur ${srcTables} Quellentabellen`);
  if (!/Ursachen werden nicht behauptet/.test(box)) throw new Error('Hinweis fehlt');
  return `${h1}, ${h2} Abschnitte, ${srcTables} Quellentabellen`;
});

await step('ORION „Lagebild“ bietet das ausführliche Tagesbriefing an', async () => {
  await store((s) => { s.closeWin('briefing'); s.openWin('orion'); });
  const ow = page.locator('[data-win="orion"]'), inp = ow.locator('.or-in input');
  await inp.waitFor({ timeout: 8000 });
  const n = await page.evaluate(() => { const t = window.__atlasOrion.getState().turns; return t[t.length - 1]?.id ?? 0; });
  await inp.fill('Lagebild');
  await inp.press('Enter');
  await page.waitForFunction((k) => { const t = window.__atlasOrion.getState().turns, l = t[t.length - 1]; return !!l && l.id > k && !l.busy; }, n, { timeout: 90000 });
  const btn = ow.locator('.or-turn').last().locator('.or-acts button', { hasText: 'Tagesbriefing' });
  if (!(await btn.count())) throw new Error('Knopf fehlt in der Antwort');
  const label = (await btn.first().innerText()).trim();
  await btn.first().click();
  await win.waitFor({ timeout: 8000 });
  await store((s) => s.closeWin('orion'));
  return `„${label}“ öffnet das Fenster`;
});

await step('„Beim ersten Start eines Tages öffnen“: öffnet nach dem Neuladen an einem neuen Tag, sonst nicht', async () => {
  await win.locator('.bf-daily input').check();
  // pretend the briefing was last opened yesterday
  await page.evaluate(() => localStorage.setItem('atlas.briefing.day', '2000-01-01'));
  await store((s) => s.closeWin('briefing'));
  await page.waitForTimeout(800);
  await page.reload({ waitUntil: 'load' });
  await boot();
  const opened = await win.count();
  if (!opened) throw new Error('nicht geöffnet');
  const day = await page.evaluate(() => localStorage.getItem('atlas.briefing.day'));
  await store((s) => s.closeWin('briefing'));
  await page.waitForTimeout(800);
  await page.reload({ waitUntil: 'load' });
  await boot();
  if (await win.count()) throw new Error('am selben Tag erneut geöffnet');
  await page.evaluate(() => { localStorage.removeItem('atlas.briefing.daily'); localStorage.removeItem('atlas.briefing.day'); });
  return `am neuen Tag geöffnet (vermerkt ${day}), am selben Tag nicht erneut`;
});

const ok = steps.filter((s) => s.ok).length;
console.log(`\n${ok}/${steps.length} Schritte bestanden${errs.length ? ` · ${errs.length} Seitenfehler` : ''}`);
for (const e of [...new Set(errs)].slice(0, 10)) console.log('  ' + e);
writeFileSync(join(outDir, 'briefing.json'), JSON.stringify({ at: new Date().toISOString(), url, steps, sections, pageErrors: [...new Set(errs)] }, null, 2));
await browser.close();
process.exit(ok === steps.length ? 0 : 1);
