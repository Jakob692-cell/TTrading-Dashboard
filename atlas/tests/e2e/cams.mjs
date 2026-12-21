// End-to-end test of the live cameras (layers of category "cams", server/api/cams.mjs, web/src/features/Cams.tsx)
// against the real camera servers of the authorities:
//  - the four camera layers load and show cameras;
//  - opening a camera shows its current picture with capture time and the basis of that time (camera list or the
//    picture server's Last-Modified); several views of one camera can be switched;
//  - a Caltrans camera with a stream offers live video (playback depends on the browser's H.264 support, which the
//    test records);
//  - cameras can be pinned to the camera wall; "cameras near the view centre" fills it from all camera layers;
//  - away from the present the inspector says that cameras only show the newest picture;
//  - the server refuses unknown layers, cameras and views (not an open proxy).
//
//   node tests/e2e/cams.mjs [--url http://localhost:8484/] [--shots]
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
const base = url.replace(/\/$/, '');

const L = { sg: 'kameras-singapur', fi: 'kameras-finnland', hk: 'kameras-hongkong', ca: 'kameras-kalifornien' };
const ids = Object.values(L);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
const net = [];
page.on('response', (r) => { if (/wzmedia\.dot\.ca\.gov/.test(r.url())) net.push(`${r.status()} ${r.url().split('/').pop()}`); });
const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 500) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 500)}`); }
};
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);
const shot = async (name) => { if (shots) await page.screenshot({ path: join(outDir, `cams-${name}.png`) }); };
// with software rendering one animation frame takes about 0.7 s: wait by plain polling, not per frame
const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout, polling: 250 });
const features = (layer) => page.evaluate((l) => window.__atlasManager?.exportData(l)?.data?.features ?? [], layer);
const select = (layer, f) => store((s, a) => { s.select({ kind: 'feature', layerId: a.layer, feature: a.f }); s.openWin('inspector'); }, { layer, f });
/** wait until the inspector shows a loaded picture of this camera (view); returns what the caption says */
const picture = async (key, timeout = 45000) => {
  await until((k) => { const el = document.querySelector(`.cam[data-cam="${k}"]`); const img = el?.querySelector('img'); return !!(img && img.complete && img.naturalWidth > 0) || !!el?.querySelector('.cam-errline'); }, key, timeout);
  return page.evaluate((k) => {
    const el = document.querySelector(`.cam[data-cam="${k}"]`), img = el.querySelector('img');
    return { w: img?.naturalWidth ?? 0, h: img?.naturalHeight ?? 0, captured: Number(el.querySelector('[data-captured]')?.dataset.captured || 0) || null, cap: el.querySelector('.cam-cap')?.textContent ?? '', basis: el.querySelector('.cam-basis')?.textContent ?? '', badge: el.querySelector('.cam-age')?.textContent ?? '', err: el.querySelector('.cam-errline')?.textContent ?? '' };
  }, key);
};
const hhmm = (t) => new Date(t).toISOString().slice(11, 16);

await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 90000 });
await page.waitForTimeout(1500);

await step('Katalog: Kategorie „Live-Kameras“ mit vier Kameraebenen', async () => {
  const r = await store((s, ids) => ({ cat: s.categories.find((c) => c.id === 'cams') ?? null, layers: ids.map((id) => { const l = s.catalog.find((x) => x.id === id); return l ? { id, cat: l.cat, camera: !!l.camera, video: !!l.camera?.video } : { id, missing: true }; }) }), ids);
  if (!r.cat) throw new Error('Kategorie cams fehlt');
  const bad = r.layers.filter((l) => l.missing || l.cat !== 'cams' || !l.camera);
  if (bad.length) throw new Error('fehlerhaft: ' + JSON.stringify(bad));
  if (!r.layers.find((l) => l.id === L.ca).video) throw new Error('Caltrans ohne Videoangabe');
  return `${r.cat.de}: ${ids.join(', ')}`;
});

const counts = {};
await step('Alle vier Ebenen einschalten: Kameras werden gezeichnet, Status je Ebene', async () => {
  await store((s, ids) => { for (const l of s.catalog) if (s.layers[l.id]?.on) s.toggleLayer(l.id, false); for (const id of ids) s.toggleLayer(id, true); s.set({ camPins: [] }); }, ids);
  await until((ids) => ids.every((id) => { const r = window.__atlas.store.getState().runtime[id]; return r && (r.state === 'ok' || r.state === 'error'); }), ids, 120000);
  const rt = await store((s, ids) => ids.map((id) => ({ id, state: s.runtime[id]?.state, status: s.runtime[id]?.status, count: s.runtime[id]?.count, shown: s.runtime[id]?.shown, err: s.runtime[id]?.error ?? null })), ids);
  const bad = rt.filter((r) => r.state !== 'ok' || !(r.count > 0));
  for (const r of rt) counts[r.id] = r.count;
  if (bad.length) throw new Error(JSON.stringify(bad));
  return rt.map((r) => `${r.id} ${r.status} ${r.count}`).join(' · ');
});

let fiCam = null;
await step('Finnland: Kamera mit mehreren Ansichten öffnen – Bild, Aufnahmezeit, Grundlage; Ansicht wechseln', async () => {
  const fs = await features(L.fi);
  fiCam = fs.filter((f) => f.views?.length >= 3 && f.age === 'fresh' && f.views.every((v) => v.t)).sort((a, b) => b.t - a.t)[0] ?? fs.find((f) => f.views?.length >= 2);
  if (!fiCam) throw new Error('keine Kamera mit mehreren Ansichten');
  await page.evaluate((c) => window.__atlas.engine.flyTo({ lon: c.lon, lat: c.lat, height: 40000, duration: 0.2 }), fiCam);
  await select(L.fi, fiCam);
  const v0 = fiCam.views[0];
  const p0 = await picture(`${L.fi}/${fiCam.id}/${v0.v}`);
  if (!(p0.w > 0)) throw new Error('kein Bild: ' + p0.err);
  if (!p0.captured) throw new Error('keine Aufnahmezeit');
  if (!/Bildserver/.test(p0.basis)) throw new Error('Grundlage fehlt: ' + p0.basis);
  if (v0.t && p0.captured < v0.t - 60e3) throw new Error(`Bild älter als die Kameraliste (${hhmm(p0.captured)} < ${hhmm(v0.t)})`);
  if (Date.now() - p0.captured > 3 * 3600e3) throw new Error('Bild älter als 3 h: ' + p0.cap);
  await shot('1-finnland');
  const v1 = fiCam.views[1];
  await page.click(`.cam-views button[title="${v1.v}"]`);
  const p1 = await picture(`${L.fi}/${fiCam.id}/${v1.v}`);
  if (!(p1.w > 0)) throw new Error('zweite Ansicht ohne Bild: ' + p1.err);
  return `${fiCam.title}: ${v0.label} ${p0.w}×${p0.h}, Aufnahme ${hhmm(p0.captured)} UTC (Liste ${v0.t ? hhmm(v0.t) : '–'}), „${p0.badge}“; ${v1.label} ${p1.w}×${p1.h}, ${hhmm(p1.captured)} UTC`;
});

await step('Singapur: Aufnahmezeit genau wie in der Kameraliste der Behörde', async () => {
  const fs = await features(L.sg);
  const c = fs.filter((f) => f.t).sort((a, b) => b.t - a.t)[0];
  if (!c) throw new Error('keine Kamera mit Zeit');
  await select(L.sg, c);
  const p = await picture(`${L.sg}/${c.id}`);
  if (!(p.w > 0)) throw new Error('kein Bild: ' + p.err);
  if (!/Kameraliste/.test(p.basis)) throw new Error('Grundlage: ' + p.basis);
  // the list may have been renewed between the layer's load and the picture request: then the server's newer list time counts
  if (!(p.captured >= c.t)) throw new Error(`Aufnahmezeit ${p.captured} vor Listenzeit ${c.t}`);
  return `${c.title}: ${p.w}×${p.h}, Aufnahme ${hhmm(p.captured)} UTC (Liste beim Laden ${hhmm(c.t)} UTC)`;
});

await step('Hongkong: Bild mit Zeit des Bildservers', async () => {
  const fs = await features(L.hk);
  const c = fs.find((f) => /Tunnel/i.test(f.title)) ?? fs[0];
  await select(L.hk, c);
  const p = await picture(`${L.hk}/${c.id}`);
  if (!(p.w > 0)) throw new Error('kein Bild: ' + p.err);
  if (!p.captured || !/Bildserver/.test(p.basis)) throw new Error('Zeit/Grundlage fehlt: ' + p.cap + ' | ' + p.basis);
  return `${c.title}: ${p.w}×${p.h}, ${p.cap.trim()}`;
});

let videoInfo = '';
await step('Kalifornien: Live-Video einer Caltrans-Kamera', async () => {
  const fs = await features(L.ca);
  const c = fs.find((f) => f.video && /^7-/.test(String(f.id))) ?? fs.find((f) => f.video);
  if (!c) throw new Error('keine Kamera mit Videostrom');
  await select(L.ca, c);
  const p = await picture(`${L.ca}/${c.id}`);
  if (!(p.w > 0)) throw new Error('kein Standbild: ' + p.err);
  const h264 = await page.evaluate(() => (window.MediaSource?.isTypeSupported?.('video/mp4; codecs="avc1.4d001f"') ? 'ja' : 'nein'));
  await page.click('[data-cam-video]');
  await until(() => ['live', 'error'].includes(document.querySelector('.cam[data-video]')?.dataset.video ?? ''), null, 60000);
  const r = await page.evaluate(() => { const el = document.querySelector('.cam[data-video]'), v = el.querySelector('video'); return { phase: el.dataset.video, t: v?.currentTime ?? 0, cap: el.querySelector('.cam-cap')?.textContent ?? '' }; });
  await shot('2-video');
  videoInfo = `H.264 im Testbrowser: ${h264}; Strom-Abrufe: ${net.slice(0, 4).join(', ') || 'keine'}`;
  const manifestOk = net.some((x) => /^200 .*\.m3u8/.test(x));
  if (!manifestOk) throw new Error('Wiedergabeliste nicht geladen · ' + videoInfo);
  if (r.phase === 'live' && !(r.t > 0)) throw new Error('„live“ ohne Wiedergabe');
  if (r.phase === 'error' && !(h264 === 'nein' && /H\.264/.test(r.cap))) throw new Error('Fehler: ' + r.cap + ' · ' + videoInfo);
  // back to the still picture
  await page.click('[data-cam-video]');
  await until((k) => !!document.querySelector(`.cam[data-cam="${k}"]`), `${L.ca}/${c.id}`, 15000);
  return `${c.title}: ${r.phase === 'live' ? `Video läuft (${r.t.toFixed(1)} s abgespielt)` : `Hinweis gezeigt: „${r.cap.trim()}“`} · ${videoInfo}`;
});

await step('An die Kamerawand heften (Inspektor-Knopf), Wand mit Taste K öffnen', async () => {
  if (!fiCam) throw new Error('keine Finnland-Kamera aus dem Schritt davor');
  await select(L.fi, fiCam);
  await until(() => !!document.querySelector('[data-cam-pin]'), null, 15000);
  await page.click('[data-cam-pin]');
  const n = await store((s) => s.camPins.length);
  if (n !== 1) throw new Error('angeheftet: ' + n);
  await page.mouse.click(800, 500); // focus the page (keyboard shortcuts ignore text inputs)
  await page.keyboard.press('k');
  await until(() => !!document.querySelector('.cam-wall .cam-tile img'), null, 45000);
  return `${n} Kamera an der Wand`;
});

await step('„Kameras nahe der Ansichtsmitte“ (Helsinki): Wand füllt sich, Bilder laden', async () => {
  await page.evaluate(() => window.__atlas.engine.flyTo({ lon: 24.94, lat: 60.17, height: 150000, duration: 0.2 }));
  await page.waitForTimeout(1500);
  await page.click('[data-cam-near]');
  await until(() => !!document.querySelector('[data-cam-msg]'), null, 60000);
  const msg = await page.textContent('[data-cam-msg]');
  const n = await store((s) => s.camPins.length);
  if (n < 4) throw new Error(`nur ${n} Kameras: ${msg}`);
  await until(() => [...document.querySelectorAll('.cam-wall .cam-tile img')].filter((i) => i.complete && i.naturalWidth > 0).length >= 4, null, 90000);
  const r = await page.evaluate(() => ({ tiles: document.querySelectorAll('.cam-wall .cam-tile').length, loaded: [...document.querySelectorAll('.cam-wall .cam-tile img')].filter((i) => i.complete && i.naturalWidth > 0).length, badges: [...document.querySelectorAll('.cam-wall .cam-age')].map((b) => b.className.split(' ').pop()) }));
  await page.waitForTimeout(3000);
  await shot('3-wand');
  return `${msg.trim()} · ${r.loaded}/${r.tiles} Bilder geladen · Alter: ${Object.entries(r.badges.reduce((a, b) => ({ ...a, [b]: (a[b] ?? 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(', ')}`;
});

await step('Kachel anklicken öffnet die Kamera im Inspektor', async () => {
  const first = await store((s) => s.camPins[1] ?? s.camPins[0]);
  await page.click(`.cam-wall .cam[data-cam^="${first.layer}/${first.id}"] .cam-frame`);
  await until((p) => { const s = window.__atlas.store.getState().selection; return s?.kind === 'feature' && s.layerId === p.layer && String(s.feature.id) === p.id; }, first, 15000);
  return `${first.layer}/${first.id}`;
});

await step('Zeitleiste in der Vergangenheit: Hinweis im Inspektor, Ebenen als „aktueller Stand“', async () => {
  const t = Date.now() - 2 * 86400e3;
  await page.evaluate((t) => { window.__atlas.store.setState({ live: false, playing: false, time: t }); window.__atlas.engine.setTime(t); }, t);
  await select(L.fi, fiCam);
  await until(() => !!document.querySelector('.cam-note'), null, 15000);
  const note = await page.textContent('.cam-note');
  if (!/neueste Bild/.test(note)) throw new Error('Hinweis: ' + note);
  if (!(await page.$('[data-testid="timeref-panel"]'))) await page.click('[data-testid="timeref-btn"]');
  await until(() => !!document.querySelector('[data-testid="timeref-panel"]'), null, 15000);
  const rows = await page.evaluate((ids) => ids.map((id) => { const r = document.querySelector(`[data-testid="timeref-panel"] .tl-pop-row[data-layer="${id}"]`); return { id, tk: r?.dataset.tk ?? null, warn: !!r?.querySelector('.tl-pop-d.warn') }; }), ids);
  const bad = rows.filter((r) => r.tk !== 'CURRENT' || !r.warn);
  await page.evaluate(() => { window.__atlas.store.setState({ live: true, playing: false, time: Date.now() }); window.__atlas.engine.setTime(null); });
  if (bad.length) throw new Error(JSON.stringify(bad));
  return `„${note.trim().slice(0, 90)}…“ · Zeitbezug: ${rows.map((r) => `${r.id} ${r.tk}`).join(', ')}`;
});

await step('Server: unbekannte Ebene, Kamera und Ansicht werden abgewiesen', async () => {
  const codes = await page.evaluate(async (b) => {
    const q = async (p) => (await fetch(b + p)).status;
    return { layer: await q('/api/cams/unbekannt/1'), cam: await q('/api/cams/kameras-hongkong/GIBTESNICHT'), view: await q('/api/cams/kameras-finnland/C01503?v=C9999999'), bad: await q('/api/cams/kameras-hongkong/a%20b'), nonCam: await q('/api/cams/earthquakes/1') };
  }, base);
  const want = { layer: 404, cam: 404, view: 404, bad: 400, nonCam: 404 };
  const bad = Object.entries(want).filter(([k, v]) => codes[k] !== v);
  if (bad.length) throw new Error(JSON.stringify(codes));
  return JSON.stringify(codes);
});

await browser.close();
const nOk = steps.filter((s) => s.ok).length;
writeFileSync(join(outDir, 'cams.json'), JSON.stringify({ when: new Date().toISOString(), url, layers: L, counts, video: videoInfo, steps, pageErrors: errs }, null, 1));
if (errs.length) console.log(`Seitenfehler: ${errs.length}\n  ${errs.slice(0, 5).join('\n  ')}`);
console.log(`\n${nOk}/${steps.length} Schritte bestanden`);
process.exit(nOk === steps.length && !errs.length ? 0 : 1);
