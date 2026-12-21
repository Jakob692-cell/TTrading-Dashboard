// End-to-end test of workspaces, favourite layers and the data export of layers:
//  - a layer is starred in the layer window and appears in the "Favoriten" group (also after a reload);
//  - templates and own workspaces switch windows, layers (with opacity), time and camera; "back" restores the state
//    before the switch; own workspaces survive a reload and travel as a JSON file (unknown windows, settings and layers
//    in a file are not taken over or are reported);
//  - CSV and GeoJSON exports of a source layer (USGS earthquakes), of an own file (point, line, area with a hole) and
//    of a country indicator carry every row's source, licence, status and time, units in the column names, and
//    reproduce the coordinates exactly (6 decimals); image layers offer no export.
//
//   node tests/e2e/workspaces.mjs [--url http://localhost:8484/] [--shots]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out'), fixDir = join(outDir, 'workspaces');
mkdirSync(fixDir, { recursive: true });
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const url = opt('url', 'http://localhost:8484/'), shots = args.includes('--shots');

// ---------------------------------------------------------------- test files (fixtures, not data shown as real)
const fx = {};
const put = (name, content) => { const p = join(fixDir, name); writeFileSync(p, content); fx[name] = p; return p; };
const POLY = [[[9.98, 53.54], [10.01, 53.54], [10.01, 53.56], [9.98, 53.56], [9.98, 53.54]], [[9.99, 53.545], [10.0, 53.545], [10.0, 53.55], [9.99, 53.55], [9.99, 53.545]]];
const LINE = [[9.993123, 53.550341], [10.149412, 54.332611], [10.2, 54.4]];
put('exporttest.geojson', JSON.stringify({
  type: 'FeatureCollection', features: [
    { type: 'Feature', properties: { name: 'Punkt A', wert: 1.5, notiz: 'Komma, "Anführung" und Zeilen\numbruch' }, geometry: { type: 'Point', coordinates: [9.992081, 53.550342] } },
    { type: 'Feature', properties: { name: 'Linie B', wert: 2 }, geometry: { type: 'LineString', coordinates: LINE } },
    { type: 'Feature', properties: { name: 'Fläche C mit Loch', wert: -3 }, geometry: { type: 'Polygon', coordinates: POLY } },
  ],
}));
put('mit-unbekanntem.json', JSON.stringify({
  atlas: 'workspaces', version: 1, workspaces: [{
    id: 'ws-import-test', name: 'Import mit Lücke', created: 1766300000000,
    wins: { layers: { open: true, x: 10, y: 10, w: 336, h: 500, z: 4 }, boese: { open: true }, legend: { open: true } },
    layers: { 'gibt-es-nicht': { on: true, opacity: 1, opts: {} }, earthquakes: { on: true, opacity: 7, opts: { minmag: '4.5', evil: { x: 1 } } } },
    camera: { lon: 139.7, lat: 35.7, height: 3e6, heading: 0, pitch: -90 },
    settings: { sound: true, fpsLimit: 5, base: 'nichtvorhanden', graticule: true, borders: 'ja' },
    live: true, time: null,
  }],
}));

// ---------------------------------------------------------------- browser
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE', acceptDownloads: true });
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
const toasts = () => page.evaluate(() => window.__toastLog ?? []);
const logToasts = () => page.evaluate(() => { window.__toastLog = []; let prev = []; window.__atlas.store.subscribe((s) => { if (s.toasts !== prev) { for (const t of s.toasts) if (!prev.includes(t)) window.__toastLog.push({ text: t.text, kind: t.kind }); prev = s.toasts; } }); });
const boot = async () => {
  await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
  await page.waitForTimeout(1200);
};
const on = (ids) => store((s, ids) => Object.fromEntries(ids.map((id) => [id, !!s.layers[id]?.on])), ids);
const openWins = () => store((s) => Object.entries(s.wins).filter(([, w]) => w.open).map(([id]) => id).sort());
const settle = async (ms = 3500) => { await page.waitForTimeout(ms); };
const download = async (click) => {
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), click()]);
  const file = join(fixDir, dl.suggestedFilename());
  await dl.saveAs(file);
  return { name: dl.suggestedFilename(), text: readFileSync(file, 'utf8'), file };
};
// RFC 4180 reader (quotes, doubled quotes, line breaks inside quotes)
function parseCsv(text) {
  const s = text.replace(/^\uFEFF/, ''), rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
    if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return { head, rows: body.map((r) => Object.fromEntries(head.map((h, k) => [h, r[k]]))) };
}
const layerRow = (id) => `.win[data-win="layers"] .lay[data-layer="${id}"]`;
const openDetails = async (id) => {
  await page.waitForSelector(layerRow(id), { timeout: 15000 });
  if (!(await page.$(`${layerRow(id)} .lay-desc`))) await page.click(`${layerRow(id)} .lay-row button[title^="Details"]`);
  await page.waitForSelector(`${layerRow(id)} .lay-desc`, { timeout: 20000 });
};
const waitOk = (id, timeout = 90000) => page.waitForFunction((lid) => { const r = window.__atlas.store.getState().runtime[lid]; return r && (r.state === 'ok' || r.state === 'error'); }, id, { timeout, polling: 500 });

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await boot();
await store((s) => { for (const id of Object.keys(s.wins)) if (s.wins[id].open) s.closeWin(id); s.setSetting('autoRotate', false); for (const l of s.catalog) if (s.layers[l.id]?.on) s.toggleLayer(l.id, false); s.set({ workspaces: [], favorites: [] }); });
await logToasts();

await step('Stern im Ebenenfenster: Ebene wird Favorit und steht oben in „Favoriten“ (auch nach dem Neuladen)', async () => {
  await store((s) => { s.openWin('layers'); s.set({ openCats: { ...s.openCats, natural: true } }); });
  await page.waitForSelector(layerRow('earthquakes'), { timeout: 15000 });
  await page.hover(`${layerRow('earthquakes')} .lay-row`);
  await page.click(`${layerRow('earthquakes')} .lay-row .fav`);
  const fav = await store((s) => s.favorites);
  if (JSON.stringify(fav) !== '["earthquakes"]') throw new Error(`Favoriten: ${JSON.stringify(fav)}`);
  await page.waitForSelector('.win[data-win="layers"] .fav-grp .lay[data-layer="earthquakes"]', { timeout: 5000 });
  if (shots) await page.screenshot({ path: join(outDir, 'workspaces-01-favoriten.png'), clip: { x: 40, y: 40, width: 400, height: 420 } });
  await page.reload({ waitUntil: 'load' });
  await boot(); await logToasts();
  await page.waitForSelector('.win[data-win="layers"] .fav-grp .lay[data-layer="earthquakes"]', { timeout: 10000 });
  const grp = await page.$eval('.win[data-win="layers"] .fav-grp .cat-h', (e) => e.textContent);
  return `Gruppe „${grp.replace(/\s+/g, ' ').trim()}“ nach dem Neuladen vorhanden`;
});

await step('Taste W öffnet die Arbeitsbereiche; Vorlage „Wetter und Pegel Deutschland“ schaltet Ebenen, Fenster und Kamera', async () => {
  await store((s) => { s.toggleLayer('earthquakes', true); s.openWin('events'); });
  await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {});
  await page.keyboard.press('w');
  await page.waitForSelector('.win[data-win="layouts"] [data-ws="wetter-de"]', { timeout: 5000 });
  await page.click('.win[data-win="layouts"] [data-ws="wetter-de"]');
  await settle();
  const l = await on(['dwd-warnungen', 'rainviewer-radar', 'pegelonline-wasserstand', 'earthquakes']);
  if (!l['dwd-warnungen'] || !l['rainviewer-radar'] || !l['pegelonline-wasserstand']) throw new Error(`Ebenen ${JSON.stringify(l)}`);
  if (l.earthquakes) throw new Error('Erdbeben nicht ausgeschaltet');
  const w = await openWins();
  for (const id of ['layers', 'legend', 'inspector', 'layouts']) if (!w.includes(id)) throw new Error(`Fenster ${id} fehlt: ${w}`);
  if (w.includes('events')) throw new Error('Ereignisfenster nicht geschlossen');
  const cam = await store((s) => s.camera);
  if (cam.height > 3e6 || Math.abs(cam.lat - 51.2) > 3 || Math.abs(cam.lon - 10.4) > 3) throw new Error(`Kamera ${JSON.stringify(cam)}`);
  const msg = (await toasts()).map((t) => t.text).find((t) => t.startsWith('Arbeitsbereich „Wetter'));
  if (!msg) throw new Error('keine Meldung');
  if (shots) await page.screenshot({ path: join(outDir, 'workspaces-02-vorlage.png') });
  return `${msg} · Fenster: ${w.join(', ')} · Kamera ${cam.lat.toFixed(1)}° N ${cam.lon.toFixed(1)}° O, ${Math.round(cam.height / 1000)} km`;
});

const T = Date.UTC(2026, 11, 14, 6, 0, 0);
let wsId = '';
await step('Eigener Arbeitsbereich speichert Ebenen mit Deckkraft, Fenster, Zeitpunkt und Kamera', async () => {
  await store((s, t) => { s.toggleLayer('earthquakes', true); s.setLayer('earthquakes', { opacity: 0.6 }); s.openWin('measure'); window.__atlas.store.setState({ live: false, playing: false, time: t }); window.__atlas.engine.setTime(t); }, T);
  await page.evaluate(() => window.__atlas.engine.flyTo({ lon: 10.14, lat: 54.32, height: 400000, duration: 0.5 }));
  await page.waitForTimeout(1500);
  await page.fill('.win[data-win="layouts"] input.inp', 'Test Kiel');
  await page.click('.win[data-win="layouts"] .btn.primary');
  const ws = await store((s) => s.workspaces);
  if (ws.length !== 1 || ws[0].name !== 'Test Kiel') throw new Error(JSON.stringify(ws.map((w) => w.name)));
  const w = ws[0]; wsId = w.id;
  if (w.layers.earthquakes?.opacity !== 0.6) throw new Error(`Deckkraft ${JSON.stringify(w.layers.earthquakes)}`);
  if (!w.layers['dwd-warnungen']) throw new Error('DWD fehlt');
  if (w.live || w.time !== T) throw new Error(`Zeit ${w.live} ${w.time}`);
  if (!w.wins.measure?.open || w.wins.layouts) throw new Error(`Fenster ${Object.keys(w.wins)}`);
  if (Math.abs(w.camera.lat - 54.32) > 0.3) throw new Error(`Kamera ${JSON.stringify(w.camera)}`);
  return `${Object.keys(w.layers).length} Ebenen, Fenster ${Object.keys(w.wins).sort().join(', ')}, Zeitpunkt ${new Date(w.time).toISOString()}`;
});

await step('Vorlage „Lagezentrum“, dann eigener Arbeitsbereich: alles kehrt zurück; „Zurück“ stellt den Zustand davor her', async () => {
  await page.click('.win[data-win="layouts"] [data-ws="lage"]');
  await settle(2500);
  const a = await on(['atlas-auffaelligkeiten', 'gdacs-alerts', 'earthquakes', 'rss-meldungen', 'dwd-warnungen']);
  if (!a['atlas-auffaelligkeiten'] || !a.earthquakes || a['dwd-warnungen']) throw new Error(`Lagezentrum: ${JSON.stringify(a)}`);
  if (!(await store((s) => s.live))) throw new Error('Lagezentrum nicht LIVE');
  await page.click(`.win[data-win="layouts"] [data-ws="${wsId}"]`);
  await settle();
  const b = await store((s) => ({ dwd: !!s.layers['dwd-warnungen']?.on, eq: s.layers.earthquakes, gdacs: !!s.layers['gdacs-alerts']?.on, live: s.live, time: s.time, measure: !!s.wins.measure?.open, events: !!s.wins.events?.open, cam: s.camera }));
  if (!b.dwd || b.gdacs || b.eq?.opacity !== 0.6 || !b.eq.on) throw new Error(`Ebenen ${JSON.stringify(b)}`);
  if (b.live || b.time !== T) throw new Error(`Zeit ${b.live} ${b.time}`);
  if (!b.measure || b.events) throw new Error('Fenster');
  if (Math.abs(b.cam.lat - 54.32) > 0.6) throw new Error(`Kamera ${b.cam.lat}`);
  await page.click('.win[data-win="layouts"] [data-ws-back]');
  await settle(2500);
  const c = await store((s) => ({ gdacs: !!s.layers['gdacs-alerts']?.on, dwd: !!s.layers['dwd-warnungen']?.on, live: s.live }));
  if (!c.gdacs || c.dwd || !c.live) throw new Error(`Zurück: ${JSON.stringify(c)}`);
  return 'Lagezentrum → „Test Kiel“ (Zeitpunkt, Deckkraft 60 %, Messfenster) → zurück zum Lagezentrum (LIVE)';
});

await step('Arbeitsbereiche als JSON-Datei: speichern, löschen, wieder laden; Unbekanntes wird nicht übernommen', async () => {
  const { text, file } = await download(() => page.click('.win[data-win="layouts"] button[title^="Alle eigenen"]'));
  const j = JSON.parse(text);
  if (j.atlas !== 'workspaces' || j.workspaces?.length !== 1 || j.workspaces[0].name !== 'Test Kiel') throw new Error(text.slice(0, 200));
  await page.click(`.win[data-win="layouts"] [data-ws="${wsId}"] button[title="Arbeitsbereich löschen"]`);
  if ((await store((s) => s.workspaces.length)) !== 0) throw new Error('nicht gelöscht');
  for (const f of [file, fx['mit-unbekanntem.json']]) {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), page.click('.win[data-win="layouts"] button[title^="Arbeitsbereiche aus"]')]);
    const before = await store((s) => s.workspaces.length);
    await chooser.setFiles(f);
    await page.waitForFunction((n) => window.__atlas.store.getState().workspaces.length > n, before, { timeout: 15000 }).catch(() => {});
  }
  const ws = await store((s) => s.workspaces);
  if (ws.length !== 2) throw new Error(`${ws.length} Arbeitsbereiche`);
  const back = ws.find((w) => w.id === wsId);
  if (!back || back.time !== T || back.layers.earthquakes?.opacity !== 0.6) throw new Error('Rundreise verändert');
  const imp = ws.find((w) => w.id === 'ws-import-test');
  if (imp.wins.boese) throw new Error('unbekanntes Fenster übernommen');
  if ('sound' in imp.settings || 'fpsLimit' in imp.settings || 'base' in imp.settings || 'borders' in imp.settings) throw new Error(`Einstellungen ${JSON.stringify(imp.settings)}`);
  if (imp.settings.graticule !== true) throw new Error('Gradnetz fehlt');
  if (imp.layers.earthquakes.opacity !== 1 || 'evil' in imp.layers.earthquakes.opts || imp.layers.earthquakes.opts.minmag !== '4.5') throw new Error(`Ebene ${JSON.stringify(imp.layers.earthquakes)}`);
  await page.waitForSelector('.win[data-win="layouts"] [data-ws="ws-import-test"] .me', { timeout: 5000 });
  const warn = await page.$eval('.win[data-win="layouts"] [data-ws="ws-import-test"]', (e) => e.textContent);
  if (!/1 Ebene nicht mehr vorhanden: gibt-es-nicht/.test(warn)) throw new Error(`Hinweis fehlt: ${warn}`);
  await page.click('.win[data-win="layouts"] [data-ws="ws-import-test"]');
  await settle(2500);
  const t = (await toasts()).filter((x) => x.kind === 'err').map((x) => x.text).find((x) => x.includes('Import mit Lücke'));
  if (!t || !t.includes('Nicht mehr vorhanden: gibt-es-nicht')) throw new Error(`Meldung: ${t}`);
  const s = await store((s) => ({ eq: s.layers.earthquakes, grat: s.settings.graticule, sound: s.settings.sound }));
  if (!s.eq?.on || s.eq.opts.minmag !== '4.5' || !s.grat || s.sound) throw new Error(JSON.stringify(s));
  if (shots) await page.screenshot({ path: join(outDir, 'workspaces-03-fenster.png') });
  await page.reload({ waitUntil: 'load' });
  await boot(); await logToasts();
  const n = await store((s) => s.workspaces.map((w) => w.name));
  if (n.length !== 2) throw new Error(`nach dem Neuladen: ${n}`);
  return `Datei mit 1 Arbeitsbereich zurückgeladen; Fremddatei: Fenster „boese“, Ton, Bildrate, ungültige Grundkarte und Deckkraft 7 verworfen; fehlende Ebene gemeldet; nach Neuladen ${n.length} Arbeitsbereiche`;
});

await step('CSV und GeoJSON der USGS-Erdbeben: Zeilenzahl, Einheiten, ISO-Zeiten, Quelle/Lizenz/Status je Zeile', async () => {
  await store((s) => { for (const l of s.catalog) if (s.layers[l.id]?.on) s.toggleLayer(l.id, false); s.setLayerOpt('earthquakes', 'minmag', '2.5'); s.toggleLayer('earthquakes', true); s.openWin('layers'); window.__atlas.store.setState({ live: true, playing: false }); window.__atlas.engine.setTime(null); });
  await waitOk('earthquakes');
  const rt = await store((s) => ({ state: s.runtime.earthquakes.state, shown: s.runtime.earthquakes.shown, count: s.runtime.earthquakes.count, status: s.runtime.earthquakes.status, err: s.runtime.earthquakes.error }));
  if (rt.state !== 'ok') throw new Error(`Ebene nicht geladen: ${rt.err}`);
  await openDetails('earthquakes');
  if (shots) await page.screenshot({ path: join(outDir, 'workspaces-04-export.png'), clip: { x: 40, y: 40, width: 400, height: 600 } });
  const csv = await download(() => page.click(`${layerRow('earthquakes')} [data-export="csv"]`));
  if (!csv.text.startsWith('\uFEFF')) throw new Error('kein BOM');
  const { head, rows } = parseCsv(csv.text);
  for (const h of ['mag', 'depth [km]', 't', 'lon', 'lat', 'quelle', 'quelle_url', 'lizenz', 'status', 'datenstand_utc', 'abgerufen_utc', 'hinweis']) if (!head.includes(h)) throw new Error(`Spalte ${h} fehlt: ${head.join('|')}`);
  if (rows.length !== rt.shown) throw new Error(`${rows.length} Zeilen, auf dem Globus ${rt.shown}`);
  const r0 = rows[0];
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(r0.t)) throw new Error(`Zeit ${r0.t}`);
  if (!/USGS/.test(r0.quelle) || !r0.lizenz || !r0.status || !r0.abgerufen_utc) throw new Error(JSON.stringify(r0));
  if (rows.some((r) => r.quelle !== r0.quelle || r.lizenz !== r0.lizenz)) throw new Error('Quelle nicht in jeder Zeile');
  const gj = await download(() => page.click(`${layerRow('earthquakes')} [data-export="geojson"]`));
  const j = JSON.parse(gj.text);
  if (j.type !== 'FeatureCollection' || j.features.length !== rows.length) throw new Error(`GeoJSON ${j.features?.length}`);
  if (j.features[0].geometry.type !== 'Point' || j.atlas.fields.depth.unit !== 'km' || !j.atlas.license || !j.atlas.status) throw new Error(JSON.stringify(j.atlas).slice(0, 300));
  const lonCsv = +rows[0].lon, lonGj = j.features[0].geometry.coordinates[0];
  if (lonCsv !== lonGj) throw new Error(`lon ${lonCsv} ≠ ${lonGj}`);
  return `${rows.length} Zeilen (= ${rt.shown} auf dem Globus, Status ${rt.status}) · ${csv.name} · Quelle „${r0.quelle}“, Lizenz „${r0.lizenz}“ · GeoJSON mit atlas.fields.depth.unit = km`;
});

await step('Export einer eigenen Datei: WKT für Linie und Fläche mit Loch, Koordinaten unverändert, Sonderzeichen sicher', async () => {
  await store((s) => s.set({ openCats: { ...s.openCats, user: true } }));
  await page.waitForSelector('.uf-add .btn', { timeout: 10000 });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), page.click('.uf-add .btn')]);
  await chooser.setFiles(fx['exporttest.geojson']);
  await page.waitForFunction(() => { const s = window.__atlas.store.getState(); const l = s.catalog.find((x) => x.file?.name === 'exporttest.geojson'); return l && s.runtime[l.id]?.shown === 3; }, null, { timeout: 20000 });
  const id = await store((s) => s.catalog.find((x) => x.file?.name === 'exporttest.geojson').id);
  await openDetails(id);
  const csv = await download(() => page.click(`${layerRow(id)} [data-export="csv"]`));
  const { head, rows } = parseCsv(csv.text);
  if (rows.length !== 3 || !head.includes('wkt')) throw new Error(`${rows.length} Zeilen, ${head}`);
  const [p, l, a] = ['Punkt A', 'Linie B', 'Fläche C mit Loch'].map((n) => rows.find((r) => r.name === n));
  if (p.lon !== '9.992081' || p.lat !== '53.550342' || p.wkt) throw new Error(`Punkt ${JSON.stringify(p)}`);
  if (p.notiz !== 'Komma, "Anführung" und Zeilen\numbruch') throw new Error(`Text ${JSON.stringify(p.notiz)}`);
  if (l.lon || l.wkt !== 'LINESTRING (9.993123 53.550341, 10.149412 54.332611, 10.2 54.4)') throw new Error(`Linie ${l.lon} ${l.wkt}`);
  if (a.wkt !== 'POLYGON ((9.98 53.54, 10.01 53.54, 10.01 53.56, 9.98 53.56, 9.98 53.54), (9.99 53.545, 10 53.545, 10 53.55, 9.99 53.55, 9.99 53.545))') throw new Error(`Fläche ${a.wkt}`);
  if (!/^Eigene Datei: exporttest\.geojson$/.test(p.quelle) || p.status !== 'EIGENE DATEI') throw new Error(`${p.quelle} ${p.status}`);
  const gj = JSON.parse((await download(() => page.click(`${layerRow(id)} [data-export="geojson"]`))).text);
  const g = Object.fromEntries(gj.features.map((f) => [f.properties.name, f.geometry]));
  if (JSON.stringify(g['Linie B'].coordinates) !== JSON.stringify(LINE)) throw new Error('Linie verändert');
  if (JSON.stringify(g['Fläche C mit Loch'].coordinates) !== JSON.stringify(POLY)) throw new Error(`Fläche verändert ${JSON.stringify(g['Fläche C mit Loch'].coordinates)}`);
  if (gj.atlas.file?.name !== 'exporttest.geojson' || gj.atlas.status !== 'USER') throw new Error(JSON.stringify(gj.atlas));
  return `CSV mit WKT (LINESTRING, POLYGON mit Loch), GeoJSON-Koordinaten identisch mit der Eingabe, Zeilenumbruch/Komma/Anführung erhalten`;
});

await step('CSV eines Länderindikators (BIP pro Kopf, KKP): Langformat mit Jahr, Einheit und Art des Werts', async () => {
  await store((s) => s.toggleLayer('ind-gdp-pc-ppp', true));
  // first request after a server start fetches from the World Bank (minutes at times); later ones come from the cache
  await waitOk('ind-gdp-pc-ppp', 300000);
  const st = await store((s) => s.runtime['ind-gdp-pc-ppp']);
  if (st.state !== 'ok') throw new Error(`nicht geladen: ${st.error}`);
  await store((s) => s.set({ openCats: { ...s.openCats, economy: true } }));
  await openDetails('ind-gdp-pc-ppp');
  if (await page.$(`${layerRow('ind-gdp-pc-ppp')} [data-export="geojson"]`)) throw new Error('GeoJSON angeboten');
  const { head, rows } = parseCsv((await download(() => page.click(`${layerRow('ind-gdp-pc-ppp')} [data-export="csv"]`))).text);
  const vh = head.find((h) => h.startsWith('value'));
  if (!head.includes('iso3') || !head.includes('year') || !head.includes('kind') || !vh) throw new Error(head.join('|'));
  const deu = rows.filter((r) => r.iso3 === 'DEU');
  if (deu.length < 10 || deu[0].name !== 'Deutschland') throw new Error(`DEU: ${deu.length} ${deu[0]?.name}`);
  const kinds = [...new Set(rows.map((r) => r.kind))];
  if (kinds.some((k) => !['gemessen', 'Schätzung', 'Prognose'].includes(k))) throw new Error(`Arten ${kinds}`);
  return `${rows.length} Zeilen, Spalte „${vh}“, Arten: ${kinds.join(', ')}, Quelle „${rows[0].quelle}“`;
});

await step('Bildebenen bieten keinen Datenexport an', async () => {
  await store((s) => { s.toggleLayer('ind-gdp-pc-ppp', false); s.toggleLayer('osm-standard', true); s.set({ openCats: { ...s.openCats, base: true } }); });
  await waitOk('osm-standard', 30000);
  await openDetails('osm-standard');
  const n = await page.$$eval(`${layerRow('osm-standard')} [data-export]`, (e) => e.length);
  if (n) throw new Error(`${n} Exportknöpfe`);
  await store((s) => s.toggleLayer('osm-standard', false));
  return 'OpenStreetMap-Kacheln: keine Exportknöpfe';
});

await step('Befehlspalette: „Lagezentrum“ findet die Vorlage unter „Arbeitsbereiche“', async () => {
  await page.locator('body').click({ position: { x: 800, y: 20 } }).catch(() => {});
  await page.keyboard.press('/');
  await page.waitForSelector('.palette input', { timeout: 5000 });
  await page.fill('.palette input', 'Lagezentrum');
  await page.waitForTimeout(400);
  const grp = await page.$$eval('.palette-grp', (e) => e.map((x) => x.textContent));
  if (!grp.some((g) => /Arbeitsbereiche/i.test(g))) throw new Error(`Gruppen: ${grp}`);
  await page.keyboard.press('Enter');
  await settle(2500);
  const a = await on(['atlas-auffaelligkeiten', 'gdacs-alerts']);
  if (!a['atlas-auffaelligkeiten'] || !a['gdacs-alerts']) throw new Error(JSON.stringify(a));
  return `Gruppen ${grp.join(', ')}; Enter öffnet das Lagezentrum`;
});

await store((s) => { s.set({ workspaces: [], favorites: [] }); for (const l of s.catalog) if (s.layers[l.id]?.on) s.toggleLayer(l.id, false); });
const failed = steps.filter((s) => !s.ok).length;
writeFileSync(join(outDir, 'workspaces.json'), JSON.stringify({ when: new Date().toISOString(), steps, errs }, null, 1));
console.log(`\n${steps.length - failed}/${steps.length} Schritte bestanden${errs.length ? ` · ${errs.length} Seitenfehler: ${errs.join(' | ').slice(0, 300)}` : ''}`);
await browser.close();
process.exit(failed || errs.length ? 1 : 0);
