// Visual QA tour: one browser session, a list of scripted views, one screenshot each.
//
//   node tests/e2e/tour.mjs [--url http://localhost:8484/] [--only a,b] [--w 1600] [--h 900] [--out dir]
//
// Each step: { name, layers?: string[], view?: {lon,lat,height,pitch?,heading?}, js?: string, wait?: ms }
// `layers` replaces the set of active layers; `js` runs in the page after that.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const url = opt('url', 'http://localhost:8484/');
const only = opt('only', '').split(',').filter(Boolean);
const W = Number(opt('w', 1600)), H = Number(opt('h', 900));
const outDir = opt('out', join(here, 'out'));
mkdirSync(outDir, { recursive: true });

const S = 'window.__atlas.store.getState()';
export const STEPS = [
  { name: 'home', layers: ['earthquakes', 'gdacs-alerts'], view: { lon: 12, lat: 30, height: 2.1e7 } },
  { name: 'satellites', layers: ['satellites', 'astro-terminator'], view: { lon: -30, lat: 25, height: 3.2e7 }, wait: 9000 },
  { name: 'fires-africa', layers: ['fires'], view: { lon: 22, lat: 2, height: 9e6 }, wait: 7000 },
  { name: 'choropleth-gdp', layers: ['ind-gdp'], view: { lon: 15, lat: 25, height: 2.2e7 }, wait: 7000 },
  { name: 'aurora', layers: ['aurora'], view: { lon: -40, lat: 72, height: 1.3e7 }, wait: 6000 },
  { name: 'radar-europe', layers: ['rainviewer-radar', 'dwd-warnungen'], view: { lon: 10, lat: 50, height: 3.2e6 }, wait: 9000 },
  { name: 'air-traffic', layers: ['adsbfi-flugverkehr', 'ourairports-grossflughaefen'], view: { lon: 9.5, lat: 50.5, height: 1.1e6 }, wait: 9000 },
  { name: 'ships-baltic', layers: ['digitraffic-ais-schiffe', 'emodnet-windparks'], view: { lon: 22, lat: 59.6, height: 9e5 }, wait: 8000 },
  { name: 'infrastructure-northsea', layers: ['emodnet-pipelines', 'emodnet-seekabel-strom', 'emodnet-seekabel-telekom', 'emodnet-windpark-flaechen'], view: { lon: 4, lat: 56, height: 2.6e6 }, wait: 8000 },
  { name: 'storms', layers: ['gdacs-tc-stuerme', 'gdacs-tc-zugbahn', 'gdacs-tc-prognosebahn', 'gdacs-tc-kegel', 'gdacs-tc-windfelder', 'nhc-stuerme'], view: { lon: 120, lat: 10, height: 1.5e7 }, wait: 7000 },
  { name: 'inspector', layers: ['earthquakes'], view: { lon: 140, lat: 36, height: 6e6 }, wait: 4000, jsDelay: 5000,
    js: `(() => { const m = window.__atlasManager; const st = ${S}; st.openWin('inspector'); return m ? m.selectIndex('earthquakes', 0) : 'no manager'; })()` },
  { name: 'dossier', layers: [], view: { lon: 10, lat: 51, height: 5e6 }, wait: 6000,
    js: `(() => { const st = ${S}; st.select({ kind: 'country', iso3: 'DEU' }); st.openWin('dossier'); })()` },
  { name: 'palette', layers: ['earthquakes'], view: { lon: 12, lat: 30, height: 2.1e7 }, wait: 2500, js: `${S}.set({ palette: true })`, after: `${S}.set({ palette: false })` },
  { name: 'sources', layers: [], wait: 2500, js: `${S}.openWin('sources')`, after: `${S}.closeWin('sources')` },
  { name: 'mode-2d', layers: ['earthquakes', 'gdacs-alerts'], wait: 7000, js: `${S}.set({ mode: '2d' })`, after: `${S}.set({ mode: '3d' })` },
  { name: 'mode-columbus', layers: ['earthquakes'], wait: 7000, js: `${S}.set({ mode: 'columbus' })`, after: `${S}.set({ mode: '3d' })` },
  { name: 'theme-orbital', layers: ['earthquakes', 'gdacs-alerts'], view: { lon: 12, lat: 30, height: 2.1e7 }, wait: 4000, js: `${S}.set({ theme: 'orbital' })` },
  { name: 'theme-terminal', layers: ['earthquakes', 'gdacs-alerts'], view: { lon: 12, lat: 30, height: 2.1e7 }, wait: 4000, js: `${S}.set({ theme: 'terminal' })`, after: `${S}.set({ theme: 'orbital' })` },
  { name: 'theme-observatory', layers: ['earthquakes', 'gdacs-alerts'], view: { lon: 12, lat: 30, height: 2.1e7 }, wait: 4000, js: `${S}.set({ theme: 'observatory' })`, after: `${S}.set({ theme: 'orbital' })` },
  { name: 'street-level', layers: [], view: { lon: 9.9937, lat: 53.5511, height: 2200, pitch: -55 }, wait: 12000 },
];

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  let errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|WebGL-|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 300)); });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
  await page.waitForTimeout(6000);

  const steps = only.length ? STEPS.filter((s) => only.includes(s.name)) : STEPS;
  for (const s of steps) {
    errs = [];
    if (s.layers) {
      await page.evaluate((want) => {
        const st = window.__atlas.store.getState();
        for (const [id, u] of Object.entries(st.layers)) if (u.on && !want.includes(id)) st.toggleLayer(id, false);
        for (const id of want) if (!st.layers[id]?.on) st.toggleLayer(id, true);
      }, s.layers);
    }
    if (s.view) await page.evaluate((v) => window.__atlas.engine.setView({ heading: 0, pitch: -90, ...v }), s.view);
    let jsResult;
    if (s.jsDelay) await page.waitForTimeout(s.jsDelay);
    if (s.js) { try { jsResult = await page.evaluate(s.js); } catch (e) { jsResult = 'js error: ' + String(e).slice(0, 200); } }
    await page.waitForTimeout(s.wait ?? 5000);
    const rt = await page.evaluate((ids) => {
      const st = window.__atlas.store.getState();
      return Object.fromEntries(ids.map((id) => { const r = st.runtime[id] ?? {}; return [id, `${r.state ?? '-'}/${r.status ?? '-'}/${r.count ?? '-'}/${r.shown ?? '-'}${r.error ? ' ERR ' + r.error.slice(0, 80) : ''}`]; }));
    }, s.layers ?? []);
    const fps = await page.evaluate(() => window.__atlas.store.getState().fps);
    await page.screenshot({ path: join(outDir, `tour-${s.name}.png`) });
    console.log(`${s.name.padEnd(26)} fps=${fps} ${JSON.stringify(rt)}${jsResult !== undefined ? ' js=' + JSON.stringify(jsResult).slice(0, 200) : ''}${errs.length ? '\n   ' + [...new Set(errs)].slice(0, 4).join('\n   ') : ''}`);
    if (s.after) { try { await page.evaluate(s.after); } catch { /* ignore */ } await page.waitForTimeout(400); }
  }
  await browser.close();
}
