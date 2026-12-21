// End-to-end test of the picture and video export: key P saves a PNG of the globe with a footer (time, camera,
// layers with status, source credits) below the picture; the record button saves a WebM video with the same footer.
// The files are checked as files: PNG signature and size, picture not blank, footer present, credits of the switched-on
// OpenStreetMap layer in the footer text; WebM signature and size.
//
//   node tests/e2e/capture.mjs [--url http://localhost:8484/] [--shots]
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

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true, locale: 'de-DE' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 400) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 400)}`); }
};
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
await page.waitForTimeout(1500);
await store((s) => { for (const id of Object.keys(s.wins)) if (s.wins[id].open) s.closeWin(id); s.setSetting('autoRotate', false); });
// a layer with a credit the footer must carry: the OpenStreetMap standard map over Hamburg
await store((s) => s.toggleLayer('osm-standard', true));
await page.evaluate(() => window.__atlas.engine.flyTo({ lon: 9.99, lat: 53.55, height: 30000, duration: 0 }));
await page.waitForFunction(() => window.__atlas.store.getState().runtime['osm-standard']?.state === 'ok', null, { timeout: 60000 }).catch(() => {});
// software rendering draws about one frame a second: wait until the globe has loaded the map tiles in view
await page.waitForFunction(() => window.__atlas.engine.globe.tilesLoaded === true, null, { timeout: 120000, polling: 1000 }).catch(() => {});
await page.waitForTimeout(3000);

const png = { w: 0, h: 0 };
await step('Taste P speichert ein PNG: Globus oben, Fußzeile darunter', async () => {
  const canvas = await page.evaluate(() => ({ w: window.__atlas.engine.canvas.width, h: window.__atlas.engine.canvas.height }));
  await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {});
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.keyboard.press('p')]);
  const file = join(outDir, 'capture-bild.png');
  await dl.saveAs(file);
  const b = readFileSync(file);
  if (b.readUInt32BE(0) !== 0x89504e47) throw new Error('keine PNG-Datei');
  png.w = b.readUInt32BE(16); png.h = b.readUInt32BE(20);
  if (png.w !== canvas.w) throw new Error(`Breite ${png.w} statt ${canvas.w}`);
  if (png.h <= canvas.h + 20) throw new Error(`Höhe ${png.h}: keine Fußzeile unter dem Globus (${canvas.h})`);
  // pixels: the globe part is not blank, the footer has text on a dark ground
  const stats = await page.evaluate(async ({ b64, h }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const top = g.getImageData(0, 0, img.width, h).data, foot = g.getImageData(0, h, img.width, img.height - h).data;
    const lum = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    let s = 0, s2 = 0, n = 0;
    for (let i = 0; i < top.length; i += 4 * 97) { const l = lum(top, i); s += l; s2 += l * l; n++; }
    let bright = 0, m = 0;
    for (let i = 0; i < foot.length; i += 4) { if (lum(foot, i) > 120) bright++; m++; }
    return { mean: s / n, sd: Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)), text: bright / m };
  }, { b64: b.toString('base64'), h: canvas.h });
  if (stats.sd < 8) throw new Error(`Globusbild nahezu einfarbig (Streuung ${stats.sd.toFixed(1)})`);
  if (stats.text < 0.003) throw new Error('Fußzeile ohne Schrift');
  return `${png.w}×${png.h} px (Globus ${canvas.w}×${canvas.h}), Bild-Streuung ${stats.sd.toFixed(0)}, Schriftanteil Fußzeile ${(stats.text * 100).toFixed(1)} %`;
});

await step('Fußzeile nennt Zeitpunkt, Kamera, Ebene mit Status und die Quellenangabe von OpenStreetMap', async () => {
  const lines = await page.evaluate(() => window.__atlasCapture.captureInfo());
  const all = lines.join('\n');
  if (!/^ATLAS · Stand \d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC \(LIVE\) · Kamera 53\.\d{3}°N 9\.\d{3}°O/.test(lines[0])) throw new Error(`Kopfzeile: ${lines[0]}`);
  if (!/OpenStreetMap \(Standardkarte\) \[PERIODISCH/.test(lines[1])) throw new Error(`Ebenen: ${lines[1]}`);
  if (!/© OpenStreetMap contributors/.test(lines[2])) throw new Error(`Quellen: ${lines[2]}`);
  return all.replace(/\n/g, ' | ').slice(0, 300);
});

await step('Videoaufnahme: Knopf startet, zeigt die Laufzeit, speichert WebM', async () => {
  const start = page.locator('.topbar button[title^="Videoaufnahme starten"]');
  if (!(await start.count())) throw new Error('Aufnahmeknopf fehlt (Browser ohne MediaRecorder?)');
  await start.click();
  const stop = page.locator('.topbar button.rec-on');
  await stop.waitFor({ timeout: 5000 });
  // something to film: a short camera flight
  await page.evaluate(() => window.__atlas.engine.flyTo({ lon: 10.6, lat: 53.9, height: 120000, duration: 3 }));
  await page.waitForTimeout(5000);
  const shown = (await stop.innerText()).trim();
  if (shots) await page.screenshot({ path: join(outDir, 'capture-aufnahme.png') });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), stop.click()]);
  const file = join(outDir, 'capture-video.webm');
  await dl.saveAs(file);
  const b = readFileSync(file);
  if (b.readUInt32BE(0) !== 0x1a45dfa3) throw new Error('keine WebM/Matroska-Datei');
  if (b.length < 20_000) throw new Error(`nur ${b.length} Byte`);
  if (await page.locator('.topbar button.rec-on').count()) throw new Error('Aufnahmeanzeige bleibt nach dem Beenden');
  return `Laufzeitanzeige „${shown}“, ${(b.length / 1024).toFixed(0)} KB WebM (${dl.suggestedFilename()})`;
});

await store((s) => s.toggleLayer('osm-standard', false));
const ok = steps.filter((s) => s.ok).length;
console.log(`\n${ok}/${steps.length} Schritte bestanden${errs.length ? ` · ${errs.length} Seitenfehler` : ''}`);
for (const e of [...new Set(errs)].slice(0, 10)) console.log('  ' + e);
writeFileSync(join(outDir, 'capture.json'), JSON.stringify({ at: new Date().toISOString(), url, steps, pageErrors: [...new Set(errs)] }, null, 2));
await browser.close();
process.exit(ok === steps.length && !errs.length ? 0 : 1);
