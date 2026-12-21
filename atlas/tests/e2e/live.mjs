// Functional test of the cinematic live mode: start via ?live=1, key figures, topic change, pause, exit and clean-up.
//
//   node tests/e2e/live.mjs [--url http://localhost:8484/] [--shots dir]
//
// The test needs the local server with network access; it only checks behaviour, not the content of the data.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const base = opt('url', 'http://localhost:8484/');
const shots = opt('shots', null);
if (shots) mkdirSync(shots, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' – ' + detail : ''}`); };
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
const text = (sel) => page.evaluate((s) => document.querySelector(s)?.textContent?.replace(/\s+/g, ' ').trim() ?? null, sel);
const waitFor = async (fn, ms, step = 1000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await fn(); if (v) return v; await page.waitForTimeout(step); } return null; };

try {
  // layers that the live mode switches on must be off before, so that their restoration can be checked
  await page.goto(base, { waitUntil: 'load', timeout: 60000 });
  await waitFor(() => page.evaluate(() => document.querySelector('.boot')?.classList.contains('done')), 60000);
  await page.evaluate(() => { const st = window.__atlas.store.getState(); for (const id of ['atlas-auffaelligkeiten', 'earthquakes', 'gdacs-alerts']) st.toggleLayer(id, false); });
  await page.goto(base.replace(/\/?$/, '/') + '?live=1', { waitUntil: 'load', timeout: 60000 });
  const card = await waitFor(() => text('.live-card .live-title'), 60000);
  check('live mode starts with ?live=1 and shows a topic card', card, card ?? '');
  check('normal chrome is hidden', await page.evaluate(() => getComputedStyle(document.querySelector('.topbar')).display === 'none'));
  const kpis = await waitFor(async () => { const v = await page.evaluate(() => [...document.querySelectorAll('.live-kpi .v')].map((e) => e.textContent)); return v.length >= 4 && v.some((x) => x !== '–') ? v : null; }, 60000);
  check('key figures are filled', kpis, (kpis ?? []).join(' | '));
  check('every key figure names its source', await page.evaluate(() => [...document.querySelectorAll('.live-kpi .s.src')].every((e) => e.textContent.trim().length > 2)));
  check('UTC clock runs', /\d\d:\d\d:\d\d/.test((await text('.live-clock .t')) ?? ''));
  const layers = await page.evaluate(() => ['atlas-auffaelligkeiten', 'earthquakes', 'gdacs-alerts'].map((id) => !!window.__atlas.store.getState().layers[id]?.on));
  check('matching layers are switched on during the live mode', layers.every(Boolean), layers.join(','));
  if (shots) await page.screenshot({ path: join(shots, 'live-1.png') });

  // next topic with the arrow key
  const before = await text('.live-card .live-title');
  await page.keyboard.press('ArrowRight');
  const after = await waitFor(async () => { const t = await text('.live-card .live-title'); return t && t !== before ? t : null; }, 20000, 500);
  check('→ switches to the next topic', after, `${before} → ${after}`);
  await page.waitForTimeout(9000);
  if (shots) await page.screenshot({ path: join(shots, 'live-2.png') });

  // pause with space; the time machine must not start
  await page.keyboard.press(' ');
  await page.waitForTimeout(800);
  const st1 = await page.evaluate(() => ({ state: document.querySelector('.live-state')?.textContent ?? '', playing: window.__atlas.store.getState().playing, live: window.__atlas.store.getState().live }));
  check('space pauses the programme (and not the time machine)', /angehalten|paused/.test(st1.state) && !st1.playing && st1.live, JSON.stringify(st1));
  await page.keyboard.press(' ');

  // settings menu
  // (the controls fade out while the pointer rests, so the button is pressed through the DOM)
  await page.evaluate(() => document.querySelector('.live-ctl button[title*="Einstellungen"], .live-ctl button[title*="settings"]')?.click());
  check('settings menu opens', await waitFor(() => page.evaluate(() => !!document.querySelector('.live-menu')), 5000, 300));

  // leave with Esc: chrome back, layers restored
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1200);
  const end = await page.evaluate(() => ({ live: !!document.querySelector('.live'), cinematic: window.__atlas.store.getState().cinematic, topbar: getComputedStyle(document.querySelector('.topbar')).display !== 'none', layers: ['atlas-auffaelligkeiten', 'earthquakes', 'gdacs-alerts'].map((id) => !!window.__atlas.store.getState().layers[id]?.on) }));
  check('Esc leaves the live mode and restores the interface', !end.live && !end.cinematic && end.topbar, JSON.stringify(end));
  check('layers switched on by the live mode are switched off again', end.layers.every((x) => !x), end.layers.join(','));
  check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
} catch (e) {
  check('test run', false, String(e));
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
