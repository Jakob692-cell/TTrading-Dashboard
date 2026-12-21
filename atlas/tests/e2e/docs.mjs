// End-to-end test of Document Intelligence (Vorgabe B §7, §8) with real public documents:
//  - two printed papers of the German Bundestag – Drucksachen 20/6815 and 20/11298, the announcements of the members'
//    allowance for 2023 and 2024 (official works, § 5 UrhG) – imported by address: text layer, statements with their
//    exact place, the table, full-text search, the original page with the marked place (checked by reading the
//    marked area of the drawn page with text recognition), comparison of both papers, CSV export of a table,
//    research project (document and quoted location, opened again from the project);
//  - text recognition: an image-only PDF is made in the browser from the page images of Drucksache 20/6815 – what a
//    scanner produces – and imported as a file; the recognised text is compared with the paper's own text layer;
//  - HTML (Bundestag press notice), CSV and JSON (USGS earthquake feed, public domain), XML (ECB reference rates)
//    by address; only public addresses are fetched; deleting removes document, file and project references.
// Documents the test imported are deleted at the end; documents that were already present are left alone.
//
//   node tests/e2e/docs.mjs [--url http://localhost:8484/] [--shots]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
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

const SRC = {
  a: 'https://dserver.bundestag.de/btd/20/068/2006815.pdf',
  b: 'https://dserver.bundestag.de/btd/20/112/2011298.pdf',
  html: 'https://www.bundestag.de/presse/hib/kurzmeldungen-1002344',
  csv: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.csv',
  json: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson',
  xml: 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml',
};
const SCAN_NAME = 'atlas-e2e-scan-drucksache-20-6815.pdf';

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1, locale: 'de-DE', acceptDownloads: true });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
page.on('dialog', (d) => d.accept());
const steps = [], made = [], info = {};
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const r = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: r ?? null }); console.log(`OK    ${name}${r ? ' · ' + r : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 600) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 600)}`); }
};
const shot = async (name) => { if (shots) await page.screenshot({ path: join(outDir, `docs-${name}.png`) }); };
const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout, polling: 300 });
const api = (path, init) => page.evaluate(async ([p, i]) => { const r = await fetch(p, i ? { method: i.method, headers: { 'Content-Type': 'application/json' }, body: i.body ? JSON.stringify(i.body) : undefined } : undefined); let j = null; try { j = await r.json(); } catch { /* not json */ } return { status: r.status, body: j }; }, [base + path, init ?? null]);
const win = page.locator('[data-win="workspace"]');
const docTab = (label) => win.locator('.win-tabs button', { hasText: label }).last();
/** words of four or more letters, for comparing texts */
const words = (s) => new Set((s.toLowerCase().match(/[a-zäöüß]{4,}/g) ?? []));

/** import by address through the form; waits until the document is read (PDF: in the browser) */
async function importUrl(u, timeout = 180000) {
  const before = await api('/api/docs');
  const had = before.body.docs.find((d) => d.url === u);
  await win.locator('input[placeholder^="https://"]').fill(u);
  await win.locator('button', { hasText: 'Abrufen' }).click();
  const id = await (await until((x) => { const s = window.__atlasDocs?.getState(); const d = s?.list?.find((y) => y.url === x); return d && d.status !== 'pending' && !s.work[d.id] && !s.work.import && s.detail?.doc.id === d.id && s.detail.doc.status === d.status ? d.id : false; }, u, timeout)).jsonValue();
  if (!had) made.push(id);
  return { id, duplicate: !!had };
}
const detail = async (id) => (await api(`/api/docs/${id}`)).body;
/** the original page of the open document is drawn and the marked place is on it */
const pageDrawn = () => { const img = document.querySelector('.doc-img'); return !!img && !!img.querySelector('canvas') && !!img.querySelector('.doc-hl') && !img.parentElement.querySelector('.spin'); };
/**
 * the marked place on the drawn original page, read back with text recognition: the position of the highlight on the
 * page (as fractions of the drawn page) is cut out of the same page drawn again at 300 dpi – the page in the window is
 * too small for reliable recognition – and read
 */
const readHighlight = (id) => page.evaluate(async (docId) => {
  const img = document.querySelector('.doc-img'), c = img?.querySelector('canvas'), hl = img?.querySelector('.doc-hl');
  if (!c || !hl) throw new Error('keine Originalseite oder keine Markierung');
  const r = c.getBoundingClientRect(), h = hl.getBoundingClientRect();
  const f = { x: (h.left - r.left) / r.width, y: (h.top - r.top) / r.height, w: h.width / r.width, h: h.height / r.height };
  const P = window.__atlasDocproc;
  const pdf = await P.openPdf(await (await fetch(`/api/docs/${docId}/file`)).arrayBuffer());
  const big = await P.renderPage(await pdf.getPage(window.__atlasDocs.getState().page), 300 / 72);
  await pdf.loadingTask.destroy();
  const pad = 0.004, x = Math.max(0, (f.x - pad) * big.width), y = Math.max(0, (f.y - pad) * big.height);
  const crop = document.createElement('canvas');
  crop.width = Math.round((f.w + 2 * pad) * big.width); crop.height = Math.round((f.h + 2 * pad) * big.height);
  const g = crop.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, crop.width, crop.height);
  g.drawImage(big, x, y, crop.width, crop.height, 0, 0, crop.width, crop.height);
  const wk = await P.createOcr(['deu']);
  try { const res = await P.ocrCanvas(wk, crop); return { text: res.text.replace(/\s+/g, ' ').trim(), box: [f.x, f.y, f.w, f.h].map((v) => +v.toFixed(4)), drawn: [Math.round(r.width), Math.round(r.height)] }; }
  finally { await wk.terminate(); }
}, id);

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 90000 });

await step('Recherche-Fenster, Reiter „Dokumente"', async () => {
  await page.locator('.rail-btn[aria-label^="Recherche"], .rail-btn[aria-label^="Research"]').click();
  await win.waitFor({ timeout: 20000 });
  await win.locator('.win-tabs button', { hasText: 'Dokumente' }).first().click();
  await until(() => Array.isArray(window.__atlasDocs?.getState().list), null, 20000);
  return `${await page.evaluate(() => window.__atlasDocs.getState().list.length)} Dokumente vorhanden`;
});

let A = null, B = null, S = null;
await step('Drucksache 20/6815 per Adresse: Textebene gelesen, Angaben mit Fundstelle', async () => {
  const r = await importUrl(SRC.a);
  A = r.id;
  const d = await detail(A);
  if (d.doc.kind !== 'pdf' || d.doc.status !== 'ready' || d.doc.pages !== 2) throw new Error(JSON.stringify(d.doc));
  if (!/20\/6815/.test(d.doc.title)) throw new Error('Titel: ' + d.doc.title);
  const fig = d.claims.find((c) => c.kind === 'figure' && Math.abs(c.norm.value - 10591.7) < 0.01);
  if (!fig) throw new Error('Kennzahl 10.591,70 Euro fehlt');
  // a figure in a table cell: label of its row, head of its column, period from the column head
  if (fig.norm.label !== 'Entschädigung nach § 11 Absatz 1 AbgG' || fig.norm.column !== 'Neuer Betrag ab 1. Juli 2023' || fig.norm.period !== '2023-07-01') throw new Error('Zeile/Spalte der Kennzahl: ' + JSON.stringify(fig.norm));
  // every statement points exactly at its wording in the stored page text
  const bad = d.claims.filter((c) => c.kind !== 'summary' && d.pages[c.page - 1].text.slice(c.start, c.end).replace(/\s+/g, ' ') !== c.text.replace(/\s+/g, ' '));
  if (bad.length) throw new Error(`${bad.length} Fundstellen weichen ab, z. B. ${JSON.stringify(bad[0])}`);
  const comp = d.claims.filter((c) => c.kind === 'company').map((c) => `${c.norm.name} ${c.norm.form}`);
  const date = d.claims.find((c) => c.kind === 'date' && c.norm.value === '2023-07-01');
  if (!date) throw new Error('Datum 1. Juli 2023 fehlt');
  info.a = { claims: d.claims.length, counts: d.doc.counts, tables: d.tables.length, companies: [...new Set(comp)] };
  await shot('1-ueberblick');
  return `${r.duplicate ? 'bereits vorhanden · ' : ''}${d.pages.length} Seiten · ${d.claims.length} Angaben (${Object.entries(d.doc.counts).map(([k, n]) => `${k} ${n}`).join(', ')}) · Unternehmen: ${[...new Set(comp)].join('; ')}`;
});

await step('Unternehmen aus dem Dokument in der Recherche suchen (nur Suche, keine Zuordnung)', async () => {
  await docTab('Überblick').click();
  await win.locator('.sec', { hasText: 'Unternehmen und Organisationen' }).locator('span.row', { hasText: 'Bundesanzeiger Verlag' }).locator('button[title="In der Recherche suchen"]').click();
  await until(() => window.__atlasIntel.getState().tab === 'search' && /^Bundesanzeiger Verlag GmbH$/.test(window.__atlasIntel.getState().q), null, 10000);
  const q = await page.evaluate(() => window.__atlasIntel.getState().q);
  await win.locator('.win-tabs button', { hasText: 'Dokumente' }).first().click();
  await until((id) => !!document.querySelector('[data-doc-drop]') && window.__atlasDocs.getState().detail?.doc.id === id, A, 10000);
  return `Recherche-Suche „${q}" geöffnet, zurück im Dokument`;
});

await step('Angabe anklicken → Seitentext mit genau markierter Stelle', async () => {
  await docTab('Angaben').click();
  const row = win.locator('table.t tbody tr', { hasText: '10.591,70' }).first();
  await row.waitFor({ timeout: 10000 });
  await row.click();
  await until(() => !!document.querySelector('.doc-text mark'), null, 10000);
  const m = await page.evaluate(() => document.querySelector('.doc-text mark').textContent);
  if (!/10\.591,70/.test(m)) throw new Error('markiert: ' + m);
  await shot('2-fundstelle');
  return `markiert: „${m}"`;
});

await step('Originalseite: markierte Stelle auf der gezeichneten Seite (per Texterkennung nachgelesen)', async () => {
  await win.locator('button', { hasText: 'Originalseite' }).click();
  await until(pageDrawn, null, 60000);
  const half = await page.evaluate(() => document.querySelector('.doc-img canvas').clientWidth);
  // full width: the page is drawn again in the wider column, the text column is hidden, the mark stays in place
  await win.locator('button', { hasText: 'Volle Breite' }).click();
  await until((w) => { const c = document.querySelector('.doc-img canvas'); return !!c && c.clientWidth > 1.5 * w && getComputedStyle(document.querySelector('.doc-text')).display === 'none' && !!document.querySelector('.doc-img .doc-hl') && !document.querySelector('.doc-img').parentElement.querySelector('.spin'); }, half, 60000);
  const r = await readHighlight(A);
  info.highlightA = r;
  await shot('3-originalseite');
  await win.locator('button', { hasText: 'Volle Breite' }).click();
  await until(pageDrawn, null, 60000);
  if (!/10[.,]?591/.test(r.text.replace(/\s/g, ''))) throw new Error(`unter der Markierung gelesen: „${r.text}"`);
  return `unter der Markierung gelesen: „${r.text}" · Kasten x/y/b/h ${r.box.join('/')} der Seite · Seite ${half} px, in voller Breite ${r.drawn.join('×')} px`;
});

await step('Tabelle aus der Anordnung erkannt, CSV mit Herkunft je Zeile', async () => {
  await docTab('Tabellen').click();
  const d = await detail(A);
  const tb = d.tables.find((t) => t.rows.some((r) => r.some((c) => /10\.591,70/.test(c))));
  if (!tb) throw new Error(`keine Tabelle mit 10.591,70 (${d.tables.length} Tabellen)`);
  const want = { header: ['', 'Betrag seit dem 1. Juli 2022', 'Erhöhung um 2,6 Prozent', 'Neuer Betrag ab 1. Juli 2023'], rows: [['Entschädigung nach § 11 Absatz 1 AbgG', '10.323,29 Euro', '268,41 Euro', '10.591,70 Euro'], ['Fiktiver Bemessungsbetrag nach § 35a Absatz 2 AbgG', '8.826,29 Euro', '229,48 Euro', '9.055,77 Euro'], ['Fiktiver Bemessungsbetrag nach § 35b Absatz 2 AbgG', '9.876,57 Euro', '256,79 Euro', '10.133,36 Euro']] };
  if (JSON.stringify({ header: tb.header, rows: tb.rows }) !== JSON.stringify(want)) throw new Error('Tabelle weicht ab: ' + JSON.stringify({ header: tb.header, rows: tb.rows }));
  const sec = win.locator('.sec', { has: page.locator('table.t', { hasText: '10.591,70' }) }).last();
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), sec.locator('button', { hasText: 'CSV' }).click()]);
  const csv = readFileSync(await dl.path(), 'utf8');
  if (csv.charCodeAt(0) !== 0xfeff || csv.charCodeAt(1) === 0xfeff) throw new Error('Byte-Order-Mark fehlt oder doppelt');
  if (!/dokument/.test(csv.split('\n')[0]) || !/Drucksache 20\/6815/.test(csv) || !/10\.591,70/.test(csv)) throw new Error(csv.slice(0, 300));
  return `${d.tables.length} Tabelle(n), ${tb.rows.length} Zeilen, Kopf: ${JSON.stringify(tb.header)} · CSV ${csv.length} Zeichen, Datei ${dl.suggestedFilename()}`;
});

await step('Volltextsuche „Nominallohnindex" → Treffer → Fundstelle', async () => {
  await win.locator('input[placeholder^="Volltextsuche"]').fill('Nominallohnindex');
  await win.locator('input[placeholder^="Volltextsuche"]').press('Enter');
  await until(() => (window.__atlasDocs.getState().hits?.length ?? 0) > 0, null, 15000);
  const hits = await page.evaluate(() => window.__atlasDocs.getState().hits.map((h) => ({ t: h.title, p: h.page, s: h.snippet })));
  await win.locator('.evt', { has: page.locator('.snip') }).first().click();
  await until(() => window.__atlasDocs.getState().view === 'text' && !!document.querySelector('.doc-text mark'), null, 15000);
  const m = await page.evaluate(() => document.querySelector('.doc-text mark').textContent);
  if (!/^nominallohnindex/i.test(m)) throw new Error('markiert: ' + m);
  await win.locator('button[title="Suche schließen"]').click();
  return `${hits.length} Treffer, z. B. ${hits[0].t} S. ${hits[0].p}: „${hits[0].s.slice(0, 80)}" · markiert „${m}"`;
});

await step('Drucksache 20/11298 per Adresse; Vergleich mit 20/6815', async () => {
  const r = await importUrl(SRC.b);
  B = r.id;
  await win.locator('.evt', { hasText: '20/6815' }).first().click();
  await until((id) => window.__atlasDocs.getState().detail?.doc.id === id, A, 15000);
  await docTab('Vergleich').click();
  await win.locator('select').last().selectOption(B);
  await until(() => document.querySelectorAll('.diff-del, .diff-add').length > 0, null, 30000);
  const r2 = await page.evaluate(() => {
    const kv = [...document.querySelectorAll('.kvt > div')].map((e) => e.textContent);
    const get = (k) => kv[kv.indexOf(k) + 1];
    return { same: get('Gleich'), onlyA: get('Nur in A'), onlyB: get('Nur in B'), agree: get('Übereinstimmung'), del: [...document.querySelectorAll('.diff-del')].map((e) => e.textContent), add: [...document.querySelectorAll('.diff-add')].map((e) => e.textContent), figs: [...document.querySelectorAll('table.t tbody tr')].map((tr) => [...tr.cells].map((td) => td.textContent.trim())) };
  });
  if (!r2.del.some((t) => /2,6 Prozent/.test(t)) || !r2.add.some((t) => /6,0 Prozent/.test(t))) throw new Error(JSON.stringify({ del: r2.del.slice(0, 3), add: r2.add.slice(0, 3) }));
  if (!(Number(r2.same) > 0)) throw new Error('keine gleichen Absätze: ' + r2.same);
  // the 2024 paper's „Betrag seit dem 1. Juli 2023“ is the 2023 paper's „Neuer Betrag ab 1. Juli 2023“
  const ent = r2.figs.find((c) => c[0] === 'Entschädigung nach § 11 Absatz 1 AbgG' && c[1] === '2023-07-01');
  if (!ent || ent[4] !== 'gleich' || r2.figs.length < 3) throw new Error('Kennzahlenvergleich: ' + JSON.stringify(r2.figs));
  info.compare = { same: r2.same, onlyA: r2.onlyA, onlyB: r2.onlyB, agree: r2.agree, figureRows: r2.figs };
  await shot('4-vergleich');
  return `Absätze gleich ${r2.same}, nur A ${r2.onlyA}, nur B ${r2.onlyB}, Übereinstimmung ${r2.agree}; „2,6 Prozent" → „6,0 Prozent" erkannt; ${r2.figs.length} Kennzahlen mit gleicher Bezeichnung und gleichem Zeitraum, z. B. ${ent.join(' | ')}`;
});

let P = null;
await step('Projekt: Dokument und zitierte Fundstelle; Fundstelle aus dem Projekt wieder öffnen', async () => {
  P = (await api('/api/osint/projects', { method: 'POST', body: { name: `E2E Dokumente ${new Date().toISOString().slice(0, 16)}` } })).body.id;
  await page.evaluate((pid) => window.__atlasIntel.getState().set({ projectId: pid }), P);
  await win.locator('.evt', { hasText: '20/6815' }).first().click();
  await until((id) => window.__atlasDocs.getState().detail?.doc.id === id, A, 15000);
  await win.locator('button', { hasText: 'Zum Projekt' }).click();
  await win.locator('.menu .row', { hasText: 'E2E Dokumente' }).first().click();
  await docTab('Angaben').click();
  const row = win.locator('table.t tbody tr', { hasText: '10.591,70' }).first();
  await row.locator('button[title^="Als Fundstelle"]').click();
  await page.waitForTimeout(800);
  const p = (await api(`/api/osint/projects/${P}`)).body;
  const doc = p.items.find((i) => i.kind === 'document' && i.ref === A), note = p.items.find((i) => i.kind === 'note' && i.data?.doc === A);
  if (!doc || !note) throw new Error(JSON.stringify(p.items.map((i) => i.kind)));
  if (!/10\.591,70/.test(note.body) || !/Drucksache 20\/6815/.test(note.body)) throw new Error(note.body);
  await win.locator('.win-tabs button', { hasText: 'Projekte' }).first().click();
  await win.locator('a', { hasText: 'Fundstelle öffnen' }).first().click();
  await until(() => window.__atlasIntel.getState().tab === 'docs' && window.__atlasDocs.getState().view === 'text' && !!document.querySelector('.doc-text mark'), null, 15000);
  const m = await page.evaluate(() => document.querySelector('.doc-text mark').textContent);
  return `Dokument und Fundstelle im Projekt; Notiz „${note.title}" · wieder geöffnet, markiert „${m}"`;
});

await step('Texterkennung: Bild-PDF aus den Seitenbildern von 20/6815, als Datei eingelesen', async () => {
  // a scan: every page drawn at 200 dpi, stored as JPEG in a PDF without any text layer
  const b64 = await page.evaluate(async (id) => {
    const Pr = window.__atlasDocproc;
    const pdf = await Pr.openPdf(await (await fetch(`/api/docs/${id}/file`)).arrayBuffer());
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const p = await pdf.getPage(i), vp = p.getViewport({ scale: 1 });
      const c = await Pr.renderPage(p, 200 / 72);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
      pages.push({ w: c.width, h: c.height, pw: vp.width, ph: vp.height, jpg: new Uint8Array(await blob.arrayBuffer()) });
    }
    await pdf.loadingTask.destroy();
    const enc = new TextEncoder(), parts = [], off = [];
    let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { off[n] = len; push(`${n} 0 obj\n`); push(body); push('\nendobj\n'); };
    push('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] /Count ${pages.length} >>`);
    pages.forEach((p, i) => {
      const pid = 3 + i * 3, iid = pid + 1, cid = pid + 2, content = `q ${p.pw} 0 0 ${p.ph} 0 0 cm /Im0 Do Q`;
      obj(pid, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.pw} ${p.ph}] /Resources << /XObject << /Im0 ${iid} 0 R >> >> /Contents ${cid} 0 R >>`);
      off[iid] = len;
      push(`${iid} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);
      push(p.jpg); push('\nendstream\nendobj\n');
      obj(cid, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    });
    const xref = len, n = 3 + pages.length * 3;
    push(`xref\n0 ${n}\n0000000000 65535 f \n${Array.from({ length: n - 1 }, (_, i) => `${String(off[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    const all = new Uint8Array(len);
    let k = 0;
    for (const b of parts) { all.set(b, k); k += b.length; }
    let s = '';
    for (let i = 0; i < all.length; i += 0x8000) s += String.fromCharCode(...all.subarray(i, i + 0x8000));
    return btoa(s);
  }, A);
  const buf = Buffer.from(b64, 'base64');
  writeFileSync(join(outDir, SCAN_NAME), buf);
  const t0 = Date.now();
  await win.locator('input[type="file"]').setInputFiles({ name: SCAN_NAME, mimeType: 'application/pdf', buffer: buf });
  S = await (await until((n) => { const s = window.__atlasDocs?.getState(); const d = s?.list?.find((y) => y.fileName === n); return d && d.status !== 'pending' && !s.work[d.id] && !s.work.import && s.detail?.doc.id === d.id && s.detail.doc.status === d.status ? d.id : false; }, SCAN_NAME, 600000)).jsonValue();
  made.push(S);
  const ms = Date.now() - t0;
  const [ds, da] = [await detail(S), await detail(A)];
  if (ds.pages.some((p) => !p.ocr)) throw new Error('nicht alle Seiten per Texterkennung: ' + JSON.stringify(ds.pages.map((p) => p.ocr)));
  const wa = words(da.pages.map((p) => p.text).join(' ')), ws = words(ds.pages.map((p) => p.text).join(' '));
  const recall = [...wa].filter((w) => ws.has(w)).length / wa.size;
  const fig = ds.claims.find((c) => c.kind === 'figure' && Math.abs(c.norm.value - 10591.7) < 0.01);
  // the table of the paper in the scan too: the same amounts in the same cells as in the text layer (the labels as
  // text recognition read them); no dollar amounts from a "§" read as "$"
  const amounts = (d) => d.tables.filter((t) => t.method === 'layout').map((t) => [(t.header ?? []).slice(1), ...t.rows.map((r) => r.slice(1))]);
  const usd = ds.claims.filter((c) => c.kind === 'figure' && c.norm.unit === 'USD').map((c) => c.text);
  info.ocr = { ms, bytes: buf.length, conf: ds.pages.map((p) => p.conf), recall: Math.round(recall * 1000) / 1000, claims: ds.claims.length, counts: ds.doc.counts, figure: !!fig, figureLabel: fig?.norm.label ?? null, tables: ds.tables.length, usd };
  if (recall < 0.85) throw new Error(`nur ${Math.round(recall * 100)} % der Wörter der Textebene erkannt`);
  if (!fig) throw new Error('Kennzahl 10.591,70 Euro im erkannten Text nicht gefunden');
  if (JSON.stringify(amounts(ds)) !== JSON.stringify(amounts(da))) throw new Error('Tabelle im Scan weicht ab: ' + JSON.stringify(amounts(ds)));
  if (fig.norm.column !== 'Neuer Betrag ab 1. Juli 2023' || !/^Entschädigung nach/.test(fig.norm.label ?? '')) throw new Error('Kennzahl ohne Zeile/Spalte: ' + JSON.stringify(fig.norm));
  if (usd.length) throw new Error('Dollar-Beträge aus dem Scan: ' + usd.join(', '));
  return `${(buf.length / 1024).toFixed(0)} KB Bild-PDF, ${ds.pages.length} Seiten per Texterkennung in ${(ms / 1000).toFixed(1)} s · Konfidenz ${ds.pages.map((p) => Math.round(p.conf)).join('/')} % · ${Math.round(recall * 100)} % der Wörter der Textebene wiedergefunden · ${ds.claims.length} Angaben (${Object.entries(ds.doc.counts).map(([k, n]) => `${k} ${n}`).join(', ')}), Tabelle wie in der Textebene, 10.591,70 Euro als „${fig.norm.label}“ / „${fig.norm.column}“`;
});

await step('Fundstelle im erkannten Dokument: Markierung auf dem Seitenbild (nachgelesen)', async () => {
  const d = await detail(S);
  const c = d.claims.find((x) => x.kind === 'figure' && Math.abs(x.norm.value - 10591.7) < 0.01);
  await page.evaluate(([id, cl]) => window.__atlasDocs.getState().open(id, { page: cl.page, start: cl.start, end: cl.end }), [S, c]);
  await until((id) => window.__atlasDocs.getState().detail?.doc.id === id && !!document.querySelector('.doc-text mark'), S, 15000);
  await until(pageDrawn, null, 60000);
  const r = await readHighlight(S);
  info.highlightScan = r;
  if (!/10[.,]?591/.test(r.text.replace(/\s/g, ''))) throw new Error(`unter der Markierung gelesen: „${r.text}"`);
  const head = await win.locator('.sec').filter({ hasText: 'per Texterkennung' }).first().textContent();
  await shot('5-texterkennung');
  return `unter der Markierung gelesen: „${r.text}" · Kopf: ${/\d+ per Texterkennung/.exec(head)?.[0]}`;
});

await step('Weitere Formate per Adresse: HTML, CSV, JSON, XML', async () => {
  const out = [];
  for (const k of ['html', 'csv', 'json', 'xml']) {
    const before = (await api('/api/docs')).body.docs.find((d) => d.url === SRC[k]);
    const r = await api('/api/docs/fetch', { method: 'POST', body: { url: SRC[k] } });
    if (r.status !== 200) throw new Error(`${k}: HTTP ${r.status} ${JSON.stringify(r.body)}`);
    if (!before) made.push(r.body.doc.id);
    const d = await detail(r.body.doc.id);
    if (d.doc.kind !== k || d.doc.status !== 'ready') throw new Error(`${k}: ${JSON.stringify(d.doc)}`);
    const tb = d.tables[0];
    if (k === 'csv' && !(tb?.header?.includes('mag') && tb.total >= 1)) throw new Error('csv: ' + JSON.stringify(tb?.header));
    if (k === 'json' && !(tb?.header?.includes('properties') && tb.total >= 1)) throw new Error('json: ' + JSON.stringify(tb?.header));
    if (k === 'xml' && !(tb?.header?.includes('@currency') && tb?.header?.includes('@rate') && tb.total >= 20 && /currency=USD/.test(d.pages[0].text))) throw new Error('xml: ' + JSON.stringify(tb?.header) + ' ' + tb?.total);
    if (k === 'html' && !(d.pages.length >= 1 && d.doc.title && d.claims.length > 0)) throw new Error('html: ' + JSON.stringify({ t: d.doc.title, p: d.pages.length, c: d.claims.length }));
    out.push(`${k.toUpperCase()} „${d.doc.title.slice(0, 50)}" ${d.pages.length} Abschn., ${d.claims.length} Angaben, ${d.tables.length} Tab.${tb ? ` (${tb.total} Zeilen, Spalten ${tb.header?.slice(0, 4).join('/')})` : ''}`);
  }
  info.formats = out;
  return out.join(' · ');
});

await step('Nur öffentliche Adressen; unbekannte Dokumente abgewiesen', async () => {
  const q = async (u) => (await api('/api/docs/fetch', { method: 'POST', body: { url: u } })).status;
  const codes = { local: await q('http://127.0.0.1:8484/api/docs'), localhost: await q('http://localhost:8484/'), file: await q('file:///etc/passwd'), meta: await q('http://169.254.169.254/latest/meta-data/'), unknown: (await api('/api/docs/d_000000000000')).status, unknownFile: (await api('/api/docs/d_000000000000/file')).status };
  const want = { local: 400, localhost: 400, file: 400, meta: 400, unknown: 404, unknownFile: 404 };
  const bad = Object.entries(want).filter(([k, v]) => codes[k] !== v);
  if (bad.length) throw new Error(JSON.stringify(codes));
  return JSON.stringify(codes);
});

await step('Löschen: Dokument, Datei und Projektverweis entfernt', async () => {
  const pBefore = (await api(`/api/osint/projects/${P}`)).body.items.filter((i) => i.kind === 'document').length;
  await win.locator('.evt', { hasText: '20/6815' }).first().click();
  await until((id) => window.__atlasDocs.getState().detail?.doc.id === id, A, 15000);
  if (!made.includes(A)) return 'übersprungen: Drucksache 20/6815 war schon vorher vorhanden';
  await win.locator('button[title="Dokument löschen"]').click();
  await until((id) => !window.__atlasDocs.getState().list.some((d) => d.id === id), A, 15000);
  const st = { doc: (await api(`/api/docs/${A}`)).status, file: (await api(`/api/docs/${A}/file`)).status, projectDocs: (await api(`/api/osint/projects/${P}`)).body.items.filter((i) => i.kind === 'document').length };
  if (st.doc !== 404 || st.file !== 404 || st.projectDocs !== pBefore - 1) throw new Error(JSON.stringify(st));
  made.splice(made.indexOf(A), 1);
  return `Dokument ${st.doc}, Datei ${st.file}, Dokumente im Projekt ${pBefore} → ${st.projectDocs}`;
});

// clean up: what this test imported, and its project
for (const id of made) await api(`/api/docs/${id}`, { method: 'DELETE' });
if (P) await api(`/api/osint/projects/${P}`, { method: 'DELETE' });

await browser.close();
const nOk = steps.filter((s) => s.ok).length;
writeFileSync(join(outDir, 'docs.json'), JSON.stringify({ when: new Date().toISOString(), url, sources: SRC, info, steps, pageErrors: errs }, null, 1));
if (errs.length) console.log(`Seitenfehler: ${errs.length}\n  ${errs.slice(0, 5).join('\n  ')}`);
console.log(`\n${nOk}/${steps.length} Schritte bestanden`);
process.exit(nOk === steps.length && !errs.length ? 0 : 1);
