// End-to-end test of own files as layers: GeoJSON, CSV (Windows-1252, semicolons, decimal comma, degrees-minutes-
// seconds), GeoJSON in UTM (EPSG:25832), KMZ and GPX are loaded through the file dialog or dropped on the window and
// checked as layers (counts, status EIGENE DATEI, inspector, footer of the picture export); wrong files must be refused
// with a message; the files survive a reload (IndexedDB) and can be removed. The coordinate conversion is compared with
// reference values computed with PROJ (pyproj 3.7, always_xy).
//
//   node tests/e2e/userfiles.mjs [--url http://localhost:8484/] [--shots]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out'), fixDir = join(outDir, 'userfiles');
mkdirSync(fixDir, { recursive: true });
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const url = opt('url', 'http://localhost:8484/'), shots = args.includes('--shots');

// ---------------------------------------------------------------- test files (fixtures, not data shown as real)
const fx = {};
const put = (name, content) => { const p = join(fixDir, name); writeFileSync(p, content); fx[name] = p; return p; };
put('stadtpunkte.geojson', JSON.stringify({
  type: 'FeatureCollection', features: [
    { type: 'Feature', id: 'p1', properties: { name: 'Rathaus Hamburg', typ: 'Verwaltung', lat: 'Attribut mit reserviertem Namen' }, geometry: { type: 'Point', coordinates: [9.99208, 53.55034] } },
    { type: 'Feature', properties: { name: 'Landeshaus Kiel', typ: 'Verwaltung' }, geometry: { type: 'Point', coordinates: [10.1494, 54.3326] } },
    { type: 'Feature', properties: { name: 'Strecke Hamburg–Kiel', laenge_km: 96 }, geometry: { type: 'LineString', coordinates: [[9.99208, 53.55034], [10.1494, 54.3326]] } },
    { type: 'Feature', properties: { name: 'Fläche an der Binnenalster', details: { a: 1 } }, geometry: { type: 'Polygon', coordinates: [[[9.99, 53.552], [9.997, 53.552], [9.997, 53.557], [9.99, 53.557], [9.99, 53.552]]] } },
    { type: 'Feature', properties: { name: 'ohne Geometrie' }, geometry: null },
  ],
}));
// Windows-1252, semicolons, decimal comma, a quoted field with delimiter and line break, DMS, one unusable row
put('messstellen.csv', Buffer.from('Name;Breite;Länge;Bemerkung;Wert\r\nLübeck;53,8655;10,6866;"Hansestadt; Altstadt";12,5\r\nKiel;54°19\'24"N;10°8\'26"O;"zwei\r\nZeilen";7\r\nUngültig;abc;;fehlt;0\r\nFlensburg;54,7836;9,4321;;3\r\n', 'latin1'));
put('utm32.geojson', JSON.stringify({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:EPSG::25832' } }, features: [{ type: 'Feature', properties: { name: 'Rathaus (UTM 32N)' }, geometry: { type: 'Point', coordinates: [565728.217, 5933951.907] } }] }));
put('route.gpx', `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="ATLAS-Test" xmlns="http://www.topografix.com/GPX/1/1">
  <wpt lat="53.5413" lon="9.9841"><name>Landungsbrücken</name><ele>5</ele><time>2026-05-01T10:00:00Z</time></wpt>
  <trk><name>Elbweg</name>
    <trkseg><trkpt lat="53.5413" lon="9.9841"><time>2026-05-01T10:00:00Z</time></trkpt><trkpt lat="53.5450" lon="9.9700"><time>2026-05-01T10:10:00Z</time></trkpt></trkseg>
    <trkseg><trkpt lat="53.5460" lon="9.9600"/><trkpt lat="53.5480" lon="9.9500"/></trkseg>
  </trk>
</gpx>`);
const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Test</name>
<Folder><name>Häfen</name>
<Placemark><name>Hafen Kiel</name><description><![CDATA[<b>Fährterminal</b> &amp; Kreuzfahrt]]></description>
<ExtendedData><Data name="Betreiber"><value>Port of Kiel</value></Data></ExtendedData>
<Point><coordinates>10.1427,54.3168,0</coordinates></Point></Placemark>
<Placemark><name>Hafenbecken</name><Polygon><outerBoundaryIs><LinearRing><coordinates>10.13,54.31 10.15,54.31 10.15,54.33 10.13,54.33 10.13,54.31</coordinates></LinearRing></outerBoundaryIs><innerBoundaryIs><LinearRing><coordinates>10.135,54.315 10.14,54.315 10.14,54.32 10.135,54.32 10.135,54.315</coordinates></LinearRing></innerBoundaryIs></Polygon></Placemark>
</Folder>
<Placemark><name>Kanal</name><MultiGeometry><LineString><coordinates>9.9,54.3 10.0,54.35 10.1,54.36</coordinates></LineString><Point><coordinates>9.9,54.3</coordinates></Point></MultiGeometry></Placemark>
</Document></kml>`;
function zip(name, text) {
  const data = Buffer.from(text, 'utf8'), comp = deflateRawSync(data), nm = Buffer.from(name), crc = crc32(data);
  const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(8, 8); lh.writeUInt16LE(0x5a21, 12);
  lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(nm.length, 26);
  const cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt16LE(8, 10); cd.writeUInt16LE(0x5a21, 14);
  cd.writeUInt32LE(crc, 16); cd.writeUInt32LE(comp.length, 20); cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(nm.length, 28); cd.writeUInt32LE(0, 42);
  const off = lh.length + nm.length + comp.length, size = cd.length + nm.length;
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(size, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([lh, nm, comp, cd, nm, end]);
}
put('haefen.kmz', zip('doc.kml', kml));
put('projiziert-ohne-angabe.geojson', JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [565728.217, 5933951.907] } }] }));
put('gauss-krueger.geojson', JSON.stringify({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'EPSG:31467' } }, features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [3565000, 5935000] } }] }));
put('nur-kopfzeile.csv', 'Name;lat;lon\n');

// reference values: pyproj Transformer.from_crs(4326, code, always_xy=True).transform(lon, lat)
const REF = [
  { crs: 'EPSG:25832', lon: 9.99208, lat: 53.55034, x: 565728.217, y: 5933951.907 },
  { crs: 'EPSG:25833', lon: 13.3777, lat: 52.51627, x: 389917.758, y: 5819698.582 },
  { crs: 'EPSG:3857', lon: 9.99208, lat: 53.55034, x: 1112313.258, y: 7085451.871 },
  { crs: 'urn:ogc:def:crs:EPSG::4647', lon: 10.1349, lat: 54.3233, x: 32573813.023, y: 6020087.015 },
  { crs: 'EPSG:32618', lon: -74.0445, lat: 40.6892, x: 580735.871, y: 4504695.165 },
  { crs: 'EPSG:32756', lon: 151.2153, lat: -33.8568, x: 334900.57, y: 6252288.753 },
];

// ---------------------------------------------------------------- browser
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE' });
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
const fileLayers = () => store((s) => s.catalog.filter((l) => l.file).map((l) => ({ id: l.id, name: l.file.name, counts: l.file.counts, crs: l.file.crs, persisted: l.file.persisted, on: !!s.layers[l.id]?.on, rt: s.runtime[l.id] ? { state: s.runtime[l.id].state, status: s.runtime[l.id].status, shown: s.runtime[l.id].shown, count: s.runtime[l.id].count, note: s.runtime[l.id].note } : null })));
const byName = async (n) => (await fileLayers()).find((l) => l.name === n);
const rows = (id) => page.evaluate((lid) => { const r = window.__atlasManager.renderer(lid); return r ? r.rows.map((f) => ({ ...f, paths: f.paths?.length, polygons: f.polygons?.map((p) => p.length) })) : null; }, id);
// toasts disappear after a few seconds: a subscription logs every one
const toasts = () => page.evaluate(() => window.__toastLog ?? []);
const logToasts = () => page.evaluate(() => { window.__toastLog = []; let prev = []; window.__atlas.store.subscribe((s) => { if (s.toasts !== prev) { for (const t of s.toasts) if (!prev.includes(t)) window.__toastLog.push({ text: t.text, kind: t.kind }); prev = s.toasts; } }); });
const boot = async () => {
  await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 60000 });
  await page.waitForTimeout(1200);
};

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await boot();
await store((s) => { for (const id of Object.keys(s.wins)) if (s.wins[id].open) s.closeWin(id); s.setSetting('autoRotate', false); });
await logToasts();

await step('Umrechnung UTM/Web-Mercator stimmt mit PROJ überein (< 1 cm)', async () => {
  const res = await page.evaluate((ref) => ref.map((r) => { const [lon, lat] = window.__atlasUserFiles.crsTransform(r.crs).tf(r.x, r.y); return { crs: r.crs, dLon: lon - r.lon, dLat: lat - r.lat }; }), REF);
  const worst = Math.max(...res.map((r) => Math.max(Math.abs(r.dLon), Math.abs(r.dLat))));
  // 1e-7° ≈ 1 cm
  const bad = res.filter((r) => Math.abs(r.dLon) > 1e-7 || Math.abs(r.dLat) > 1e-7);
  if (bad.length) throw new Error(bad.map((b) => `${b.crs}: Δlon ${b.dLon.toExponential(2)}, Δlat ${b.dLat.toExponential(2)}`).join('; '));
  return `${res.length} Referenzpunkte (25832, 25833, 3857, 4647, 32618, 32756), größte Abweichung ${(worst * 111320 * 1000).toFixed(2)} mm`;
});

await step('„Datei laden …“ im Ebenenfenster: GeoJSON wird eigene Ebene mit Status EIGENE DATEI', async () => {
  await store((s) => s.openWin('layers'));
  await page.evaluate(() => window.__atlas.store.setState((s) => ({ openCats: { ...s.openCats, user: true } })));
  await page.waitForSelector('.uf-add .btn', { timeout: 10000 });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), page.click('.uf-add .btn')]);
  await chooser.setFiles(fx['stadtpunkte.geojson']);
  await page.waitForFunction(() => window.__atlas.store.getState().catalog.some((l) => l.file?.name === 'stadtpunkte.geojson'), null, { timeout: 20000 });
  await page.waitForFunction(() => { const s = window.__atlas.store.getState(); const l = s.catalog.find((x) => x.file?.name === 'stadtpunkte.geojson'); return s.runtime[l.id]?.shown === 4; }, null, { timeout: 20000 });
  const l = await byName('stadtpunkte.geojson');
  if (JSON.stringify(l.counts) !== JSON.stringify({ points: 2, lines: 1, polygons: 1 })) throw new Error(`Anzahl ${JSON.stringify(l.counts)}`);
  if (l.rt.status !== 'USER' || !l.on || !l.persisted) throw new Error(`Zustand ${JSON.stringify(l)}`);
  if (!/1 Objekt ohne gültige Geometrie/.test(l.rt.note ?? '')) throw new Error(`Hinweis fehlt: ${l.rt.note}`);
  const chip = await page.locator('.uf .lay .chip.USER').first().textContent();
  if (chip?.trim() !== 'EIGENE DATEI') throw new Error(`Statusfeld „${chip}“`);
  const r = await rows(l.id);
  const p1 = r[0];
  if (p1.ID !== 'p1' || p1['lat (Attribut)'] !== 'Attribut mit reserviertem Namen' || p1.lat !== 53.55034) throw new Error(`Eigenschaften ${JSON.stringify(p1)}`);
  if (r[3].details !== '{"a":1}' || r[3]._c !== 1 || r[3].polygons?.[0] !== 1) throw new Error(`Fläche ${JSON.stringify(r[3])}`);
  const t = (await toasts()).map((x) => x.text).join(' | ');
  if (!/„stadtpunkte\.geojson“ geladen: 2 Punkte, 1 Linie, 1 Fläche\./.test(t)) throw new Error(`Meldung: ${t}`);
  return `2 Punkte, 1 Linie, 1 Fläche gezeichnet (4 Objekte), 1 Objekt ohne Geometrie gemeldet; Feature-ID → „ID“, reservierter Name → „lat (Attribut)“`;
});

await step('Inspektor zeigt Datei als Quelle, Mitte des Begrenzungsrahmens und alle Attribute', async () => {
  const l = await byName('stadtpunkte.geojson');
  await page.evaluate((id) => { window.__atlasManager.selectIndex(id, 3); window.__atlas.store.getState().openWin('inspector'); }, l.id);
  await page.waitForFunction(() => /Eigene Datei: stadtpunkte\.geojson/.test(document.querySelector('.src-box')?.textContent ?? ''), null, { timeout: 10000 });
  const txt = await page.evaluate(() => [...document.querySelectorAll('.kvt, .src-box')].map((e) => e.textContent).join(' | '));
  for (const want of ['Mitte (Begrenzungsrahmen)', 'details', '{"a":1}', 'GeoJSON', 'Inhalt von ATLAS nicht geprüft']) if (!txt.includes(want)) throw new Error(`fehlt „${want}“: ${txt.slice(0, 400)}`);
  if (shots) await page.screenshot({ path: join(outDir, 'userfiles-01-inspektor.png') });
  return 'Quelle „Eigene Datei: stadtpunkte.geojson“, Format, Hinweis auf ungeprüften Inhalt, Mitte des Begrenzungsrahmens';
});

await step('CSV per Drag & Drop: Windows-1252, Semikolon, Dezimalkomma, Grad-Minuten-Sekunden', async () => {
  const b64 = (await import('node:fs')).readFileSync(fx['messstellen.csv']).toString('base64');
  await page.evaluate((b) => {
    const bin = Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
    window.__dt = new DataTransfer();
    window.__dt.items.add(new File([bin], 'messstellen.csv', { type: 'text/csv', lastModified: Date.UTC(2026, 10, 30, 8) }));
    window.dispatchEvent(new DragEvent('dragenter', { dataTransfer: window.__dt, bubbles: true, cancelable: true }));
  }, b64);
  await page.waitForSelector('.drop-ov', { timeout: 5000 });
  if (shots) await page.screenshot({ path: join(outDir, 'userfiles-02-ablegen.png') });
  await page.evaluate(() => window.dispatchEvent(new DragEvent('drop', { dataTransfer: window.__dt, bubbles: true, cancelable: true })));
  await page.waitForFunction(() => window.__atlas.store.getState().catalog.some((l) => l.file?.name === 'messstellen.csv'), null, { timeout: 20000 });
  if (await page.locator('.drop-ov').count()) throw new Error('Ablagehinweis bleibt stehen');
  const l = await byName('messstellen.csv');
  if (l.counts.points !== 3) throw new Error(`Punkte ${l.counts.points}`);
  const r = await rows(l.id);
  const by = Object.fromEntries(r.map((x) => [x.Name, x]));
  if (!by['Lübeck'] || Math.abs(by['Lübeck'].lat - 53.8655) > 1e-9 || Math.abs(by['Lübeck'].lon - 10.6866) > 1e-9) throw new Error(`Lübeck ${JSON.stringify(by['Lübeck'])}`);
  if (by['Lübeck'].Bemerkung !== 'Hansestadt; Altstadt' || by['Lübeck'].Wert !== '12,5') throw new Error(`Felder ${JSON.stringify(by['Lübeck'])}`);
  if (!by.Kiel || Math.abs(by.Kiel.lat - (54 + 19 / 60 + 24 / 3600)) > 1e-9 || Math.abs(by.Kiel.lon - (10 + 8 / 60 + 26 / 3600)) > 1e-9 || by.Kiel.Bemerkung !== 'zwei\r\nZeilen') throw new Error(`Kiel ${JSON.stringify(by.Kiel)}`);
  if (!/1 Objekt ohne gültige Geometrie/.test(l.rt?.note ?? '')) throw new Error(`Hinweis ${l.rt?.note}`);
  return `3 Punkte, „Lübeck“ korrekt dekodiert, 53,8655 → 53.8655, 54°19'24"N → ${by.Kiel.lat.toFixed(5)}, Feld mit Semikolon und Zeilenumbruch erhalten, 1 Zeile ohne Koordinaten gemeldet`;
});

await step('GeoJSON in EPSG:25832 wird nach WGS84 umgerechnet', async () => {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), page.click('.uf-add .btn')]);
  await chooser.setFiles(fx['utm32.geojson']);
  await page.waitForFunction(() => window.__atlas.store.getState().catalog.some((l) => l.file?.name === 'utm32.geojson'), null, { timeout: 20000 });
  const l = await byName('utm32.geojson');
  const [p] = await rows(l.id);
  if (Math.abs(p.lon - 9.99208) > 1e-7 || Math.abs(p.lat - 53.55034) > 1e-7) throw new Error(`Lage ${p.lon}, ${p.lat}`);
  if (!/25832/.test(l.crs ?? '') || !/umgerechnet/.test(l.rt?.note ?? '')) throw new Error(`Hinweis ${l.crs} / ${l.rt?.note}`);
  return `565728,217 / 5933951,907 → ${p.lon.toFixed(6)}°, ${p.lat.toFixed(6)}° (PROJ: 9.992080°, 53.550340°); Hinweis „${l.rt.note}“`;
});

await step('KMZ (ZIP mit doc.kml): Ordner, Beschreibung als Text, erweiterte Daten, Fläche mit Loch, Mehrfachgeometrie', async () => {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), page.click('.uf-add .btn')]);
  await chooser.setFiles(fx['haefen.kmz']);
  await page.waitForFunction(() => window.__atlas.store.getState().catalog.some((l) => l.file?.name === 'haefen.kmz'), null, { timeout: 20000 });
  const l = await byName('haefen.kmz');
  if (JSON.stringify(l.counts) !== JSON.stringify({ points: 2, lines: 1, polygons: 1 })) throw new Error(`Anzahl ${JSON.stringify(l.counts)}`);
  const r = await rows(l.id);
  const hafen = r.find((x) => x.name === 'Hafen Kiel'), becken = r.find((x) => x.name === 'Hafenbecken');
  if (hafen?.folder !== 'Häfen' || hafen?.Betreiber !== 'Port of Kiel' || hafen?.description !== 'Fährterminal & Kreuzfahrt') throw new Error(`Hafen ${JSON.stringify(hafen)}`);
  if (becken?.polygons?.[0] !== 2) throw new Error(`Hafenbecken ${JSON.stringify(becken)}`);
  return 'KMZ entpackt; 2 Punkte, 1 Linie, 1 Fläche (Außen- und Innenring); Ordner „Häfen“, Beschreibung ohne HTML, Datenfeld „Betreiber“';
});

await step('GPX: Wegpunkt und Spur mit zwei Abschnitten, Zeitangaben der Punkte nicht übernommen', async () => {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), page.click('.uf-add .btn')]);
  await chooser.setFiles(fx['route.gpx']);
  await page.waitForFunction(() => window.__atlas.store.getState().catalog.some((l) => l.file?.name === 'route.gpx'), null, { timeout: 20000 });
  const l = await byName('route.gpx');
  const r = await rows(l.id);
  if (l.counts.points !== 1 || l.counts.lines !== 1) throw new Error(`Anzahl ${JSON.stringify(l.counts)}`);
  const trk = r.find((x) => x.name === 'Elbweg');
  if (trk?.paths !== 2) throw new Error(`Spur ${JSON.stringify(trk)}`);
  if (r.some((x) => Object.keys(x).some((k) => /time/i.test(k)))) throw new Error('Zeitangaben übernommen');
  if (!/Zeitangaben einzelner GPX-Punkte/.test(l.rt?.note ?? '')) throw new Error(`Hinweis ${l.rt?.note}`);
  return `Wegpunkt „Landungsbrücken“, Spur „Elbweg“ mit 2 Abschnitten, keine Zeitfelder, Hinweis „${l.rt.note}“`;
});

await step('Falsche Dateien werden mit Begründung abgelehnt und erzeugen keine Ebene', async () => {
  const before = (await fileLayers()).length;
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }), page.click('.uf-add .btn')]);
  await chooser.setFiles([fx['projiziert-ohne-angabe.geojson'], fx['gauss-krueger.geojson'], fx['nur-kopfzeile.csv']]);
  await page.waitForFunction(() => (window.__toastLog ?? []).filter((t) => t.kind === 'err').length >= 3, null, { timeout: 20000 });
  const errsT = (await toasts()).filter((t) => t.kind === 'err').map((t) => t.text);
  const want = [['projiziert-ohne-angabe.geojson', /vermutlich projiziert/], ['gauss-krueger.geojson', /Gauß-Krüger/], ['nur-kopfzeile.csv', /keine Datenzeilen/]];
  for (const [f, re] of want) if (!errsT.some((t) => t.startsWith(f) && re.test(t))) throw new Error(`keine passende Meldung für ${f}: ${errsT.join(' | ').slice(0, 500)}`);
  const after = (await fileLayers()).length;
  if (after !== before) throw new Error(`${after - before} Ebene(n) trotz Fehler angelegt`);
  return errsT.map((t) => t.slice(0, 90)).join(' | ');
});

await step('Bildexport nennt die eigene Datei mit Status und als Quelle', async () => {
  const lines = await page.evaluate(() => window.__atlasCapture.captureInfo());
  if (!/stadtpunkte\.geojson \[EIGENE DATEI\]/.test(lines[1])) throw new Error(`Ebenen: ${lines[1]}`);
  if (!/Eigene Datei: stadtpunkte\.geojson/.test(lines[2])) throw new Error(`Quellen: ${lines[2]}`);
  return lines[1].slice(0, 160);
});

if (shots) {
  await store((s) => s.closeWin('inspector'));
  await page.evaluate(() => window.__atlas.engine.flyTo({ lon: 10.07, lat: 53.95, height: 160000, duration: 0 }));
  await page.waitForFunction(() => window.__atlas.engine.globe.tilesLoaded === true, null, { timeout: 120000, polling: 1000 }).catch(() => {});
  await page.waitForTimeout(4000);
  await page.screenshot({ path: join(outDir, 'userfiles-03-globus.png') });
}

await step('Nach dem Neuladen sind die Dateien wieder da, ausgeschaltete bleiben aus', async () => {
  const gpx = await byName('route.gpx');
  await store((s, id) => s.toggleLayer(id, false), gpx.id);
  await page.waitForTimeout(500);
  const before = (await fileLayers()).map((l) => l.name).sort();
  await page.reload({ waitUntil: 'load' });
  await boot();
  await page.waitForFunction((n) => window.__atlas.store.getState().catalog.filter((l) => l.file).length === n, before.length, { timeout: 30000 });
  const after = await fileLayers();
  const names = after.map((l) => l.name).sort();
  if (JSON.stringify(names) !== JSON.stringify(before)) throw new Error(`${names.join(', ')} statt ${before.join(', ')}`);
  const g = after.find((l) => l.name === 'route.gpx');
  if (g.on) throw new Error('GPX-Ebene wieder eingeschaltet');
  const s = after.find((l) => l.name === 'stadtpunkte.geojson');
  if (!s.on || JSON.stringify(s.counts) !== JSON.stringify({ points: 2, lines: 1, polygons: 1 })) throw new Error(`stadtpunkte ${JSON.stringify(s)}`);
  return `${after.length} Dateien aus dem Browserspeicher geladen (${names.join(', ')}); route.gpx bleibt aus`;
});

await step('Entfernen löscht Ebene und gespeicherte Datei', async () => {
  await store((s) => { s.openWin('layers'); });
  await page.evaluate(() => window.__atlas.store.setState((s) => ({ openCats: { ...s.openCats, user: true } })));
  const row = page.locator('.uf .lay', { hasText: 'messstellen.csv' });
  await row.locator('button[title^="Datei entfernen"]').click();
  await page.waitForFunction(() => !window.__atlas.store.getState().catalog.some((l) => l.file?.name === 'messstellen.csv'), null, { timeout: 10000 });
  if (shots) await page.screenshot({ path: join(outDir, 'userfiles-04-ebenen.png') });
  await page.reload({ waitUntil: 'load' });
  await boot();
  await page.waitForTimeout(2500);
  const names = (await fileLayers()).map((l) => l.name);
  if (names.includes('messstellen.csv')) throw new Error('nach dem Neuladen wieder da');
  const stale = await store((s) => Object.keys(s.layers).filter((k) => k.startsWith('file:') && !s.catalog.some((l) => l.id === k)));
  if (stale.length) throw new Error(`verwaiste Schaltzustände: ${stale.join(', ')}`);
  return `entfernt; nach dem Neuladen ${names.length} Dateien (${names.join(', ')})`;
});

const failed = steps.filter((s) => !s.ok).length;
writeFileSync(join(outDir, 'userfiles.json'), JSON.stringify({ when: new Date().toISOString(), steps, errs }, null, 1));
console.log(`\n${steps.length - failed}/${steps.length} Schritte bestanden${errs.length ? ` · ${errs.length} Seitenfehler: ${errs.join(' | ').slice(0, 300)}` : ''}`);
await browser.close();
process.exit(failed || errs.length ? 1 : 0);
