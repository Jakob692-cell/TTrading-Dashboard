// Functional test of the globe tools: measuring (distance and area), tour and orbit of saved views, and the settings
// section "Dienste und Zugangsdaten". Expected values are computed independently here (Vincenty on WGS84; the area as a
// plane triangle from the Vincenty sides, exact enough at a few kilometres), not taken from the application.
//
//   node tests/e2e/tools.mjs [--url http://localhost:8484/] [--shots]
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

// ---- independent reference: Vincenty inverse on WGS84 -------------------------------------------------------------
function vincenty(lat1, lon1, lat2, lon2) {
  const a = 6378137, f = 1 / 298.257223563, b = a * (1 - f), r = Math.PI / 180;
  const L = (lon2 - lon1) * r, U1 = Math.atan((1 - f) * Math.tan(lat1 * r)), U2 = Math.atan((1 - f) * Math.tan(lat2 * r));
  const sU1 = Math.sin(U1), cU1 = Math.cos(U1), sU2 = Math.sin(U2), cU2 = Math.cos(U2);
  let l = L, lp, it = 0, sS, cS, S, sA, c2A, c2M;
  do {
    const sl = Math.sin(l), cl = Math.cos(l);
    sS = Math.sqrt((cU2 * sl) ** 2 + (cU1 * sU2 - sU1 * cU2 * cl) ** 2);
    if (sS === 0) return 0;
    cS = sU1 * sU2 + cU1 * cU2 * cl; S = Math.atan2(sS, cS);
    sA = cU1 * cU2 * sl / sS; c2A = 1 - sA * sA; c2M = c2A ? cS - 2 * sU1 * sU2 / c2A : 0;
    const C = f / 16 * c2A * (4 + f * (4 - 3 * c2A));
    lp = l; l = L + (1 - C) * f * sA * (S + C * sS * (c2M + C * cS * (-1 + 2 * c2M * c2M)));
  } while (Math.abs(l - lp) > 1e-12 && ++it < 200);
  const u2 = c2A * (a * a - b * b) / (b * b), A = 1 + u2 / 16384 * (4096 + u2 * (-768 + u2 * (320 - 175 * u2))), B = u2 / 1024 * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
  const dS = B * sS * (c2M + B / 4 * (cS * (-1 + 2 * c2M * c2M) - B / 6 * c2M * (-3 + 4 * sS * sS) * (-3 + 4 * c2M * c2M)));
  return b * A * (S - dS);
}
/** German number text "12,34 km" / "1.234 km" / "567 m" → metres */
const metres = (s) => { const m = /([\d.]+(?:,\d+)?)\s*(km|m)\b/.exec(s ?? ''); if (!m) return null; const v = +m[1].replace(/\./g, '').replace(',', '.'); return m[2] === 'km' ? v * 1000 : v; };
const sqm = (s) => { const m = /([\d.]+(?:,\d+)?)\s*(km²|ha|m²)/.exec(s ?? ''); if (!m) return null; const v = +m[1].replace(/\./g, '').replace(',', '.'); return m[2] === 'km²' ? v * 1e6 : m[2] === 'ha' ? v * 1e4 : v; };

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
const steps = [];
let shotN = 0;
const shot = async (name) => { if (shots) await page.screenshot({ path: join(outDir, `tools-${String(++shotN).padStart(2, '0')}-${name}.png`) }).catch(() => {}); };
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 400) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 400)}`); }
};
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);
const project = (lon, lat) => page.evaluate(([x, y]) => window.__atlas.engine.project(x, y, 0), [lon, lat]);
const settle = async (ms = 2500) => page.waitForTimeout(ms);

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
await page.waitForTimeout(1500);
// a calm, top-down view over Hamburg without the default point layers, so that clicks land on the ground
await store((s) => { for (const id of Object.keys(s.layers)) if (s.layers[id].on) s.toggleLayer(id, false); s.select(null); for (const id of Object.keys(s.wins)) if (s.wins[id].open) s.closeWin(id); s.setSetting('autoRotate', false); });
// the points lie right of the centre, away from the measuring window at the lower left
await page.evaluate(() => window.__atlas.engine.setView({ lon: 9.92, lat: 53.55, height: 60000, heading: 0, pitch: -90 }));
await settle(4000);

const A = { lon: 9.93, lat: 53.53 }, B = { lon: 10.07, lat: 53.58 }, C = { lon: 10.07, lat: 53.53 };
const win = page.locator('[data-win="measure"]');

await step('Taste M öffnet das Messwerkzeug', async () => {
  await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {});
  await page.keyboard.press('m');
  await win.waitFor({ timeout: 8000 });
  return (await win.locator('.empty').innerText()).slice(0, 80);
});

await step('Strecke aus zwei Klicks: Ergebnis wie Vincenty (±1 %), Klicks wählen nichts aus', async () => {
  for (const p of [A, B]) { const s = await project(p.lon, p.lat); if (!s) throw new Error('Punkt nicht im Bild'); await page.mouse.click(s.x, s.y); await page.waitForTimeout(700); }
  await page.waitForTimeout(800);
  const shown = await win.locator('.measure-big b').innerText();
  const want = vincenty(A.lat, A.lon, B.lat, B.lon), got = metres(shown);
  const sel = await store((s) => s.selection);
  if (sel) throw new Error(`Klick hat etwas ausgewählt: ${JSON.stringify(sel).slice(0, 120)}`);
  if (got === null || Math.abs(got - want) / want > 0.01) throw new Error(`angezeigt ${shown}, erwartet ${(want / 1000).toFixed(2)} km`);
  const labels = await page.locator('.measure-ov .measure-lbl').count();
  await shot('strecke');
  return `${shown} (Vincenty ${(want / 1000).toFixed(3)} km), ${labels} Beschriftung(en) am Globus`;
});

await step('Rechtsklick nimmt den letzten Punkt zurück', async () => {
  const s = await project(C.lon, C.lat);
  await page.mouse.click(s.x, s.y); await page.waitForTimeout(700);
  const n1 = await win.locator('.measure-tab tr').count();
  await page.mouse.click(s.x + 40, s.y + 40, { button: 'right' }); await page.waitForTimeout(700);
  const n2 = await win.locator('.measure-tab tr').count();
  if (n2 !== n1 - 1) throw new Error(`Segmente vorher ${n1}, nachher ${n2}`);
  return `${n1} → ${n2} Segmente`;
});

await step('Fläche: Dreieck A–B–C wie Referenz (±2 %)', async () => {
  await win.locator('.seg button', { hasText: 'Fläche' }).click();
  const s = await project(C.lon, C.lat);
  await page.mouse.click(s.x, s.y); await page.waitForTimeout(900);
  const shown = await win.locator('.measure-big b').innerText();
  // reference: planar triangle in a local metric frame (sides from Vincenty; Heron) – good to far below 1 % at this size
  const ab = vincenty(A.lat, A.lon, B.lat, B.lon), bc = vincenty(B.lat, B.lon, C.lat, C.lon), ca = vincenty(C.lat, C.lon, A.lat, A.lon);
  const sp = (ab + bc + ca) / 2, want = Math.sqrt(sp * (sp - ab) * (sp - bc) * (sp - ca)), got = sqm(shown);
  if (got === null || Math.abs(got - want) / want > 0.02) throw new Error(`angezeigt ${shown}, erwartet ${(want / 1e6).toFixed(2)} km²`);
  await shot('flaeche');
  return `${shown} (Referenz ${(want / 1e6).toFixed(3)} km²)`;
});

await step('Schließen gibt die Klicks wieder frei', async () => {
  await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {});
  await page.keyboard.press('m');
  await page.waitForTimeout(600);
  if (await win.count()) throw new Error('Fenster noch offen');
  if (await page.locator('.measure-ov').count()) throw new Error('Beschriftungen nicht entfernt');
  const s = await project(A.lon, A.lat);
  await page.mouse.click(s.x, s.y); await page.waitForTimeout(900);
  const sel = await store((x) => x.selection && x.selection.kind);
  if (!sel) throw new Error('Klick wählt nach dem Schließen nichts aus');
  await store((x) => { x.select(null); x.closeWin('inspector'); x.closeWin('dossier'); });
  return `Klick wählt wieder aus (${sel})`;
});

// ---- saved views: tour and orbit ----------------------------------------------------------------------------------
const vwin = page.locator('[data-win="views"]');
await step('Tour fliegt gespeicherte Ansichten nacheinander an', async () => {
  await store((s) => s.set({ bookmarks: [
    { id: 't1', name: 'Test Hamburg', view: { lon: 9.99, lat: 53.55, height: 40000, heading: 0, pitch: -90 }, created: Date.now() },
    { id: 't2', name: 'Test Kiel', view: { lon: 10.14, lat: 54.32, height: 40000, heading: 0, pitch: -90 }, created: Date.now() },
  ] }));
  await store((s) => s.openWin('views'));
  await vwin.waitFor({ timeout: 5000 });
  await vwin.locator('.seg button', { hasText: '4 s' }).click();
  await vwin.locator('button[title^="Tour:"]').click();
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 45000 && seen.size < 2) {
    await page.waitForTimeout(1000);
    const cam = await store((s) => s.camera);
    if (Math.abs(cam.lat - 53.55) < 0.05 && cam.height < 60000) seen.add('Hamburg');
    if (Math.abs(cam.lat - 54.32) < 0.05 && cam.height < 60000) seen.add('Kiel');
  }
  await shot('tour');
  await vwin.locator('button[title="Tour anhalten"]').click();
  if (seen.size < 2) throw new Error(`nur erreicht: ${[...seen].join(', ') || 'nichts'}`);
  return `erreicht: ${[...seen].join(' → ')} in ${Math.round((Date.now() - t0) / 1000)} s`;
});

await step('Orbit kreist um die Bildmitte, Mausrad beendet ihn', async () => {
  await vwin.locator('button[title^="Orbit:"]').click();
  const on = await page.waitForFunction(() => window.__atlas.engine.orbiting, null, { timeout: 15000 }).then(() => true, () => false);
  if (!on) throw new Error('Orbit nicht gestartet');
  const h0 = await store((s) => s.camera.heading); await page.waitForTimeout(3000); const h1 = await store((s) => s.camera.heading);
  await page.mouse.move(800, 450); await page.mouse.wheel(0, 120); await page.waitForTimeout(500);
  const still = await page.evaluate(() => window.__atlas.engine.orbiting);
  if (still) throw new Error('Mausrad beendet den Orbit nicht');
  return `Kurs ${Math.round(h0)}° → ${Math.round(h1)}°, beendet durch Mausrad`;
});
await store((s) => { s.set({ bookmarks: s.bookmarks.filter((b) => b.id !== 't1' && b.id !== 't2') }); s.closeWin('views'); });

// ---- Time Machine: the same image product at two times, left and right of a divider ---------------------------------
// Checked from outside the application: which image times the browser really requests from the provider (Hamburg WMS
// TIME parameter, GIBS date in the tile path) and which imagery layers Cesium draws on which side of the split.
const twin = page.locator('[data-win="timecmp"]');
let tiles = [];
page.on('request', (r) => {
  const u = r.url();
  if (/dop_zeitreihe/i.test(u)) { const m = /[?&]time=(\d{4})/i.exec(u); if (m) tiles.push('hh:' + m[1]); }
  else if (/gibs\.earthdata\.nasa\.gov/.test(u)) { const m = /\/(\d{4}-\d{2}-\d{2})\//.exec(u); if (m) tiles.push('gibs:' + m[1]); }
});
const split = () => page.evaluate(() => {
  const L = window.__atlas.engine.scene.imageryLayers, dirs = [];
  for (let i = 0; i < L.length; i++) { const d = L.get(i).splitDirection; if (d) dirs.push(d); }
  return { dirs, pos: window.__atlas.engine.scene.splitPosition };
});
const sideVals = () => twin.locator('.tc-side select, .tc-side input').evaluateAll((els) => els.map((e) => e.value));
const waitSides = async (re, ok = () => true, ms = 120000) => {
  const t0 = Date.now(); let st = [];
  while (Date.now() - t0 < ms) {
    st = (await twin.locator('.tc-st').allInnerTexts()).map((x) => x.trim());
    if (st.length === 2 && st.every((x) => re.test(x)) && ok(st)) return st;
    await page.waitForTimeout(1000);
  }
  throw new Error(`Seitenstatus nach ${ms / 1000} s: ${st.join(' | ') || '–'}`);
};
const pressV = async () => { await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {}); await page.keyboard.press('v'); };

await step('Zeitvergleich über Hamburg: Taste V, Hamburger Luftbilder, zwei Jahrgänge links und rechts', async () => {
  await page.evaluate(() => window.__atlas.engine.setView({ lon: 9.99, lat: 53.55, height: 9000, heading: 0, pitch: -90 }));
  await settle(2500);
  tiles = [];
  await pressV();
  await twin.waitFor({ timeout: 8000 });
  const id = await twin.locator('select').first().inputValue();
  if (id !== 'hamburg-luftbild') throw new Error(`gewählte Ebene: ${id}`);
  const st = await waitSides(/Bildstand Jahrgang \d{4}/);
  const yrs = st.map((x) => +/Jahrgang (\d{4})/.exec(x)[1]);
  if (!(yrs[0] < yrs[1])) throw new Error(`links ${yrs[0]}, rechts ${yrs[1]}`);
  const s = await split();
  if (!s.dirs.includes(-1) || !s.dirs.includes(1)) throw new Error(`Teilung der Bildebenen: ${JSON.stringify(s)}`);
  await settle(6000);
  const seen = [...new Set(tiles.filter((x) => x.startsWith('hh:')))].sort();
  for (const y of yrs) if (!seen.includes('hh:' + y)) throw new Error(`keine Kachel für ${y} abgerufen (gesehen: ${seen.join(', ') || 'nichts'})`);
  await shot('zeitvergleich-hamburg');
  return `gewählt ${(await sideVals()).join(' / ')}; gezeigt ${st.join(' | ')}; Kachelabrufe ${seen.join(', ')}`;
});

await step('Zeitvergleich: Seiten tauschen, Trenner ziehen (Linie und Teilung decken sich)', async () => {
  const before = await sideVals();
  await twin.locator('button[title="Seiten tauschen"]').click();
  await page.waitForTimeout(800);
  const after = await sideVals();
  if (after[0] !== before[1] || after[1] !== before[0]) throw new Error(`vorher ${before.join('/')}, nachher ${after.join('/')}`);
  // each side first says that it looks up the new vintage, then names the one it shows
  const yr = (x) => +/Jahrgang (\d{4})/.exec(x)[1];
  const st = await waitSides(/Bildstand Jahrgang \d{4}/, (v) => yr(v[0]) > yr(v[1]));
  const yrs = st.map(yr);
  const h = await page.locator('.tc-handle').boundingBox();
  const W = page.viewportSize().width;
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down(); await page.mouse.move(W * 0.3, h.y + h.height / 2, { steps: 10 }); await page.mouse.up();
  await page.waitForTimeout(600);
  const s = await split();
  if (Math.abs(s.pos - 0.3) > 0.02) throw new Error(`Teilung bei ${s.pos}`);
  const line = await page.locator('.tc-line').boundingBox();
  const cx = line.x + line.width / 2;
  if (Math.abs(cx - W * s.pos) > 3) throw new Error(`Linie bei ${cx.toFixed(1)} px, Teilung bei ${(W * s.pos).toFixed(1)} px`);
  const tags = (await page.locator('.tc-tag').allInnerTexts()).map((x) => x.trim());
  if (tags[0] !== String(yrs[0]) || tags[1] !== String(yrs[1])) throw new Error(`Beschriftung am Trenner ${tags.join(' / ')}, gezeigt ${yrs.join(' / ')}`);
  await shot('zeitvergleich-getauscht');
  return `${before.join('/')} → ${after.join('/')}; Trenner bei ${Math.round(s.pos * 100)} %, Beschriftung ${tags.join(' | ')}`;
});

await step('Zeitvergleich schließen: keine geteilten Ebenen bleiben zurück', async () => {
  await pressV();
  await page.waitForTimeout(800);
  if (await twin.count()) throw new Error('Fenster noch offen');
  if (await page.locator('.tc-split').count()) throw new Error('Trenner noch sichtbar');
  const s = await split();
  if (s.dirs.length) throw new Error(`noch geteilte Ebenen: ${s.dirs.join(',')}`);
  return 'Trenner und beide Seiten entfernt';
});

await step('Zeitvergleich mit aktiver Satellitenebene (Tagesbilder): Ebene pausiert und kehrt zurück', async () => {
  const id = 'gibs-modis-terra-truecolor';
  await store((s, a) => s.toggleLayer(a, true), id);
  await page.evaluate(() => window.__atlas.engine.setView({ lon: 10, lat: 51, height: 2500000, heading: 0, pitch: -90 }));
  await settle(3000);
  tiles = [];
  await pressV();
  await twin.waitFor({ timeout: 8000 });
  const chosen = await twin.locator('select').first().inputValue();
  if (chosen !== id) throw new Error(`gewählte Ebene: ${chosen}`);
  if (await store((s, a) => !!s.layers[a]?.on, id)) throw new Error('die normale Ebene bleibt während des Vergleichs an');
  const st = await waitSides(/Bildstand \d{4}-\d{2}-\d{2}/);
  const days = st.map((x) => /(\d{4}-\d{2}-\d{2})/.exec(x)[1]);
  if (!(days[0] < days[1])) throw new Error(`links ${days[0]}, rechts ${days[1]}`);
  await settle(6000);
  const seen = [...new Set(tiles.filter((x) => x.startsWith('gibs:')))].sort();
  // the right side shows the same day as the normal layer did a moment ago, its tiles may come from the browser cache
  if (!seen.includes('gibs:' + days[0])) throw new Error(`keine Kachel für ${days[0]} abgerufen (gesehen: ${seen.join(', ') || 'nichts'})`);
  await shot('zeitvergleich-modis');
  const vals = await sideVals();
  await pressV();
  await page.waitForTimeout(1000);
  if (!(await store((s, a) => !!s.layers[a]?.on, id))) throw new Error('Ebene nach dem Schließen nicht wieder an');
  if ((await split()).dirs.length) throw new Error('geteilte Ebenen bleiben zurück');
  await store((s, a) => s.toggleLayer(a, false), id);
  return `gewählt ${vals.join(' / ')}; gezeigt ${st.join(' | ')}; Ebene danach wieder an`;
});

// ---- settings: services and credentials (a harmless non-personal value, removed again) ------------------------------
await step('Einstellungen: „Dienste und Zugangsdaten“ speichert und entfernt einen Eintrag', async () => {
  await store((s) => s.openWin('settings'));
  const sw = page.locator('[data-win="settings"]');
  await sw.locator('.svc').first().waitFor({ timeout: 8000 });
  const n = await sw.locator('.svc').count();
  const row = sw.locator('.svc', { hasText: 'osm.overpassUrl' });
  try {
    await row.locator('input').fill('https://overpass.example.invalid/api/interpreter');
    await row.locator('button[title="Speichern"]').click();
    await page.waitForFunction(() => fetch('/api/settings').then((r) => r.json()).then((j) => j.settings['osm.overpassUrl'].set), null, { timeout: 8000, polling: 500 });
    const shown = await row.locator('.svc-s').innerText();
    if (!/eingetragen/.test(shown)) throw new Error(`Anzeige nach dem Speichern: ${shown}`);
    await shot('einstellungen');
    await row.locator('button[title="Eintrag entfernen"]').click();
    await page.waitForFunction(() => fetch('/api/settings').then((r) => r.json()).then((j) => !j.settings['osm.overpassUrl'].set), null, { timeout: 8000, polling: 500 });
    const keys = await sw.locator('.svc .svc-s .dim2').allInnerTexts();
    if (keys.some((k) => /orion\./.test(k))) throw new Error('ORION-Einträge gehören ins ORION-Fenster');
    return `${n} Einträge; Speichern und Entfernen über /api/settings bestätigt`;
  } finally {
    await page.evaluate(() => fetch('/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 'osm.overpassUrl': null }) }));
  }
});

const ok = steps.filter((s) => s.ok).length;
console.log(`\n${ok}/${steps.length} Schritte bestanden${errs.length ? ` · ${errs.length} Seitenfehler` : ''}`);
for (const e of [...new Set(errs)].slice(0, 10)) console.log('  ' + e);
writeFileSync(join(outDir, 'tools.json'), JSON.stringify({ at: new Date().toISOString(), url, steps, pageErrors: [...new Set(errs)] }, null, 2));
await browser.close();
process.exit(ok === steps.length ? 0 : 1);
