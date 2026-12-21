// End-to-end smoke test: boots the real app in headless Chromium, switches every
// layer on in turn and records what the layer manager reports for it.
//
//   node tests/e2e/smoke.mjs [--url http://localhost:8484/] [--only <substring>] [--kind raster]
//                            [--ind 6] [--shots] [--timeout 25000] [--w 1600] [--h 900]
//
// Nothing here fakes data: a layer counts as OK only if its real source answered
// and the renderer drew without a page error. Results go to tests/e2e/out/.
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
const flag = (name) => args.includes('--' + name);
const url = opt('url', 'http://localhost:8484/');
const only = opt('only', '');
const kind = opt('kind', '');
// resume an interrupted run in the usual order: --from <id> starts at that layer, --after <id> right after it
const from = opt('from', ''), after = opt('after', '');
const indN = Number(opt('ind', 6));
const timeout = Number(opt('timeout', 25000));
const W = Number(opt('w', 1600)), H = Number(opt('h', 900));

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: W, height: H } });
let errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
page.on('console', (m) => {
  if (m.type() !== 'error') return;
  const t = m.text();
  if (/GPU stall|WebGL-|Failed to load resource/.test(t)) return;
  errs.push('console: ' + t.slice(0, 300));
});

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
await page.waitForTimeout(2500);

// start from a clean slate: every layer off
await page.evaluate(() => {
  const st = window.__atlas.store.getState();
  for (const [id, u] of Object.entries(st.layers)) if (u.on) st.toggleLayer(id, false);
});
await page.waitForTimeout(800);

const catalog = await page.evaluate(() => window.__atlas.store.getState().catalog.map((l) => ({
  id: l.id, kind: l.kind, custom: l.custom ?? null, mode: l.style?.mode ?? null, cat: l.cat, source: l.source, nominal: l.nominal, follow: l.follow ?? null, title: l.title,
  // near-range layers (followStep) are only queried below maxZoomKm: they are tested at their placeholder position
  near: l.followStep && l.maxZoomKm && Number.isFinite(+l.params?.lat) && Number.isFinite(+l.params?.lon)
    ? { lat: +l.params.lat, lon: +l.params.lon, height: Math.min(1500, l.maxZoomKm * 500) } : null,
})));
// the many yearly indicator maps are sampled; country maps of recent time series (style.mode 'series') are all tested
const indicators = catalog.filter((l) => l.custom === 'choropleth' && l.mode !== 'series');
const step = Math.max(1, Math.floor(indicators.length / Math.max(1, indN)));
const pickedInd = new Set(indicators.filter((_, i) => i % step === 0).slice(0, indN).map((l) => l.id));
let list = catalog.filter((l) => l.custom !== 'choropleth' || l.mode === 'series' || pickedInd.has(l.id));
if (only) list = catalog.filter((l) => l.id.includes(only));
if (kind) list = list.filter((l) => l.kind === kind || l.custom === kind);
for (const [id, skip] of [[from, 0], [after, 1]]) {
  if (!id) continue;
  const i = list.findIndex((l) => l.id === id);
  if (i < 0) throw new Error(`Ebene ${id} nicht in der Liste`);
  list = list.slice(i + skip);
}

const results = [];
for (const l of list) {
  errs = [];
  const t0 = Date.now();
  // near-range layer: camera to its placeholder position (looking down), restored afterwards
  const saved = l.near ? await page.evaluate((v) => {
    const { engine, store } = window.__atlas;
    const cam = { ...store.getState().camera };
    engine.setView({ lon: v.lon, lat: v.lat, height: v.height, heading: 0, pitch: -89 });
    return cam;
  }, l.near) : null;
  if (saved) await page.waitForTimeout(1500);
  await page.evaluate((id) => window.__atlas.store.getState().toggleLayer(id, true), l.id);
  let rt = null;
  try {
    await page.waitForFunction((id) => {
      const r = window.__atlas.store.getState().runtime[id];
      return r && (r.state === 'ok' || r.state === 'error');
    }, l.id, { timeout: l.near ? Math.max(timeout, 60000) : timeout });   // building WFS services answer in 5–30 s
  } catch { /* timeout: recorded below */ }
  // near-range batches are built after ground heights are sampled, the country surface of the first choropleth after
  // its polygons: wait until the renderer reports what it drew
  if (l.near || l.custom === 'choropleth') await page.waitForFunction((id) => { const r = window.__atlas.store.getState().runtime[id]; return !r || r.state !== 'ok' || r.shown !== undefined; }, l.id, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(l.kind === 'raster' ? 2500 : 900);
  rt = await page.evaluate((id) => {
    const r = window.__atlas.store.getState().runtime[id] ?? { state: 'idle' };
    return { state: r.state, status: r.status ?? null, count: r.count ?? null, shown: r.shown ?? null, error: r.error ?? null,
      dataTime: r.dataTime ?? null, note: r.note ?? null, stale: r.meta?.stale ?? null };
  }, l.id);
  if (flag('shots')) await page.screenshot({ path: join(outDir, `layer-${l.id}.png`) });
  await page.evaluate((id) => window.__atlas.store.getState().toggleLayer(id, false), l.id);
  if (saved) await page.evaluate((cam) => window.__atlas.engine.setView({ lon: cam.lon, lat: cam.lat, height: cam.height, heading: cam.heading ?? 0, pitch: cam.pitch ?? -90 }), saved);
  await page.waitForTimeout(250);
  const res = { ...l, ...rt, ms: Date.now() - t0, pageErrors: [...new Set(errs)] };
  results.push(res);
  const ok = rt.state === 'ok' && !res.pageErrors.length;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${l.id.padEnd(36)} ${String(l.kind + (l.custom ? ':' + l.custom : '')).padEnd(18)} ${String(rt.state).padEnd(8)} ${String(rt.status ?? '-').padEnd(12)} n=${String(rt.count ?? '-').padEnd(7)} shown=${String(rt.shown ?? '-').padEnd(6)} ${res.ms} ms${rt.error ? '  ERR ' + rt.error.slice(0, 140) : ''}${l.kind === 'raster' && rt.note ? '  · ' + rt.note.slice(0, 90) : ''}${res.pageErrors.length ? '  PAGE ' + res.pageErrors[0].slice(0, 160) : ''}`);
}

const okN = results.filter((r) => r.state === 'ok' && !r.pageErrors.length).length;
const summary = { url, at: new Date().toISOString(), viewport: [W, H], tested: results.length, ok: okN, failed: results.length - okN, catalogSize: catalog.length, results };
writeFileSync(join(outDir, 'smoke.json'), JSON.stringify(summary, null, 1));
console.log(`\n${okN}/${results.length} layers OK (catalogue: ${catalog.length}) → tests/e2e/out/smoke.json`);
await browser.close();
process.exit(okN === results.length ? 0 : 1);
