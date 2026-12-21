// Document Intelligence API (Vorgabe B §7, Recherche-Modul): import public documents from a file or a URL, keep the
// original unchanged, store the text per page (PDF) or section (other formats) with a full-text index, and the
// statements extracted from it – each with page and character position, so it can be checked in the original.
//
// PDF text and OCR are produced in the browser (pdf.js, tesseract.js) and sent here as pages; HTML, CSV, XML, JSON
// and plain text are read here. Nothing leaves the machine except the retrieval of a URL the user asked for and,
// on first use of OCR, the Tesseract language data from the official repository.
import { createHash, randomBytes } from 'node:crypto';
import { promises as fsp, existsSync } from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import net from 'node:net';
import { fetchUp } from '../lib/fetcher.mjs';
import { sendJson, readBody, readJson, HttpError } from '../lib/http.mjs';
import { htmlToText, parseCsvRows, parseXml, decodeEntities } from '../lib/parse.mjs';
import { tx } from '../lib/db.mjs';
import { analyse, tablesFromHtml } from '../osint/docintel.mjs';

const MAX_BYTES = 60 * 1024 * 1024;
const MAX_TEXT = 8 * 1024 * 1024;
const MAX_PAGES = 2000;
const KINDS = ['pdf', 'html', 'csv', 'xml', 'json', 'txt'];
const MIME = { pdf: 'application/pdf', html: 'text/html; charset=utf-8', csv: 'text/csv; charset=utf-8', xml: 'application/xml', json: 'application/json', txt: 'text/plain; charset=utf-8' };
const OCR_LANGS = { deu: 'Deutsch', eng: 'Englisch' };
const OCR_SOURCE = (l) => `https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/${l}.traineddata`;
const newId = () => 'd_' + randomBytes(6).toString('hex');

// ---- format detection and reading --------------------------------------------------------------------------------
export function sniff(buf, name = '', ctype = '') {
  const head = buf.subarray(0, 4096).toString('latin1');
  if (head.startsWith('%PDF-')) return 'pdf';
  if (head.startsWith('PK\x03\x04') || head.startsWith('\xD0\xCF\x11\xE0')) return null; // Office/ZIP: not read
  const ext = path.extname(name).toLowerCase(), ct = ctype.toLowerCase();
  if (ct.includes('pdf') || ext === '.pdf') return null; // claims to be PDF but is not
  const txt = head.replace(/^\uFEFF|^\xEF\xBB\xBF/, '').trimStart();
  if (ct.includes('html') || ext === '.html' || ext === '.htm' || /^<!doctype html|^<html|^<head|^<body/i.test(txt)) return 'html';
  if (ct.includes('json') || ext === '.json' || ext === '.geojson' || /^[[{]/.test(txt)) {
    try { JSON.parse(decodeText(buf)); return 'json'; } catch { if (ct.includes('json') || ext === '.json') return null; }
  }
  if (ct.includes('xml') || ext === '.xml' || /^<\?xml|^<[A-Za-z][\w:-]*[\s>]/.test(txt)) return 'xml';
  if (ct.includes('csv') || ext === '.csv' || ext === '.tsv' || ct.includes('tab-separated')) return 'csv';
  if (ct.startsWith('text/') || ext === '.txt' || ext === '.md') return 'txt';
  // unknown: plain text only if it decodes and has hardly any control characters
  const s = decodeText(buf.subarray(0, 65536));
  return (s.match(/[\x00-\x08\x0e-\x1f]/g) ?? []).length < s.length / 200 ? 'txt' : null;
}

function decodeText(buf, ctype = '') {
  const head = buf.subarray(0, 4096).toString('latin1');
  const cs = /charset=["']?([\w-]+)/i.exec(ctype)?.[1] ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1] ?? /^<\?xml[^>]+encoding=["']([\w-]+)/i.exec(head)?.[1] ?? 'utf-8';
  try { return new TextDecoder(cs, { fatal: true }).decode(buf).replace(/^\uFEFF/, ''); }
  catch { return new TextDecoder('windows-1252').decode(buf).replace(/^\uFEFF/, ''); }
}

/** split long text into sections of about `size` characters at paragraph or line boundaries */
function chunk(text, size = 4000) {
  const out = [];
  let rest = text;
  while (rest.length > size) {
    let cut = rest.lastIndexOf('\n\n', size);
    if (cut < size / 3) cut = rest.lastIndexOf('\n', size);
    if (cut < size / 3) cut = size;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut);
  }
  if (rest.trim()) out.push(rest.trim());
  return out.filter(Boolean);
}

export function readHtml(html) {
  const meta = {};
  const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  if (t) meta.title = decodeEntities(t[1]).replace(/\s+/g, ' ').trim();
  const m = (re) => { const x = re.exec(html); return x ? decodeEntities(x[1]).trim() : null; };
  meta.published = m(/<meta[^>]+(?:property|name)=["'](?:article:published_time|date|dc\.date|dcterms\.date|DC\.date\.issued)["'][^>]+content=["']([^"']+)/i)
    ?? m(/<time[^>]+datetime=["']([^"']+)/i);
  meta.canonical = m(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i);
  const body = html.replace(/<(script|style|noscript|svg|head|template)[\s\S]*?<\/\1>/gi, ' ');
  // sections start at headings h1–h3; small sections are merged so that a page of the result is readable
  const parts = body.split(/(?=<h[1-3][\s>])/i).map((p) => htmlToText(p)).filter((p) => p.trim());
  const pages = [];
  for (const p of parts) { if (pages.length && pages[pages.length - 1].length < 600) pages[pages.length - 1] += '\n\n' + p; else pages.push(p); }
  return { meta, pages: pages.flatMap((p) => chunk(p, 6000)), tables: tablesFromHtml(body, htmlToText) };
}

export function readCsv(text, name) {
  const first = text.split('\n', 5).join('\n');
  const delim = name.toLowerCase().endsWith('.tsv') || (first.match(/\t/g) ?? []).length > (first.match(/[;,]/g) ?? []).length ? '\t'
    : (first.match(/;/g) ?? []).length > (first.match(/,/g) ?? []).length ? ';' : ',';
  const rows = parseCsvRows(text, delim);
  const lines = text.split(/\r?\n/);
  const pages = [];
  for (let i = 0; i < lines.length; i += 100) pages.push(lines.slice(i, i + 100).join('\n'));
  const header = rows[0] ?? null;
  return { pages: pages.filter((p) => p.trim()), tables: rows.length > 1 ? [{ page: 1, header, rows: rows.slice(1, 1001), method: 'csv', total: rows.length - 1 }] : [], meta: { delimiter: delim, rows: Math.max(0, rows.length - 1) } };
}

export function readJsonDoc(text) {
  const obj = JSON.parse(text);
  const pretty = JSON.stringify(obj, null, 1);
  // the first array of objects (the data records of most open-data JSON files)
  const findRecords = (v, depth = 0) => {
    if (Array.isArray(v) && v.length && v.every((x) => x && typeof x === 'object' && !Array.isArray(x))) return v;
    if (depth > 4 || !v || typeof v !== 'object') return null;
    for (const k of Object.keys(v)) { const r = findRecords(v[k], depth + 1); if (r) return r; }
    return null;
  };
  const recs = findRecords(obj);
  const tables = [];
  if (recs) {
    const cols = [...new Set(recs.slice(0, 200).flatMap((r) => Object.keys(r)))].slice(0, 30);
    const cell = (v) => (v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v).slice(0, 200) : String(v));
    tables.push({ page: 1, header: cols, rows: recs.slice(0, 1000).map((r) => cols.map((c) => cell(r[c]))), method: 'json', total: recs.length });
  }
  return { pages: chunk(pretty, 6000), tables, meta: { records: recs?.length ?? null } };
}

export function readXmlDoc(text) {
  const root = parseXml(text);
  // attributes carry the values in many official XML files (ECB, SDMX): they are part of the text and of the records
  const attrsOf = (n) => Object.entries(n.attrs ?? {}).filter(([k]) => k !== 'xmlns' && !k.startsWith('xmlns:') && !k.startsWith('xsi:'));
  const isRec = (n) => n.children.every((c) => !c.children.length) && n.children.length + attrsOf(n).length >= 2;
  const lines = [];
  const counts = new Map();
  const walk = (n, depth) => {
    if (lines.length > 200000) return;
    if (n.name !== '#document') {
      const own = n.text.replace(/\s+/g, ' ').trim();
      const at = attrsOf(n).map(([k, v]) => `${k}=${String(v).replace(/\s+/g, ' ').trim()}`).join(', ');
      lines.push(`${'  '.repeat(Math.max(0, depth - 1))}${n.name}${at ? ` [${at}]` : ''}${own ? `: ${own}` : ''}`);
      if (isRec(n)) counts.set(n.name, (counts.get(n.name) ?? 0) + 1);
    }
    for (const c of n.children) walk(c, depth + 1);
  };
  walk(root, 0);
  // records: the most frequent element whose children are all leaves (or that carries the values as attributes)
  const tables = [];
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (best && best[1] >= 3) {
    const recs = [];
    const find = (n) => { if (n.name === best[0] && isRec(n) && !n.children.some((c) => c.name === n.name)) recs.push(n); for (const c of n.children) find(c); };
    find(root);
    const freq = new Map();
    for (const r of recs.slice(0, 500)) for (const k of [...attrsOf(r).map(([a]) => '@' + a), ...r.children.map((c) => c.name)]) freq.set(k, (freq.get(k) ?? 0) + 1);
    const cols = [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 30);
    const cell = (r, c) => (c.startsWith('@') ? String(r.attrs?.[c.slice(1)] ?? '') : r.children.find((x) => x.name === c)?.text.trim() ?? '');
    tables.push({ page: 1, header: cols, rows: recs.slice(0, 1000).map((r) => cols.map((c) => cell(r, c))), method: 'xml', total: recs.length });
  }
  return { pages: chunk(lines.join('\n'), 6000), tables, meta: { records: tables[0]?.total ?? null } };
}

// ---- URL safety: only public hosts -------------------------------------------------------------------------------
export function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') || v.startsWith('::ffff:') && privateIp(v.slice(7));
}
export async function checkPublicUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { throw new HttpError(400, 'Keine gültige Adresse'); }
  if (!/^https?:$/.test(u.protocol)) throw new HttpError(400, 'Nur http- und https-Adressen');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (/^(localhost|.*\.localhost|.*\.local|.*\.internal)$/i.test(host)) throw new HttpError(400, 'Nur öffentliche Adressen');
  if (net.isIP(host)) { if (privateIp(host)) throw new HttpError(400, 'Nur öffentliche Adressen'); return u; }
  const addrs = await dns.lookup(host, { all: true }).catch(() => null);
  if (addrs && addrs.some((a) => privateIp(a.address))) throw new HttpError(400, 'Nur öffentliche Adressen');
  return u;
}

/**
 * fetch a public document: redirects are followed one by one (at most five), and every target must be a public
 * address as well – a public address cannot hand the request on to this computer or the local network.
 * `deps` only for tests.
 */
export async function fetchPublic(u, deps = { fetchUp, checkPublicUrl }) {
  let r, at = u;
  for (let hop = 0; ; hop++) {
    try { r = await deps.fetchUp(at.href, { as: 'buffer', redirect: 'manual', okStatuses: [200, 203, 301, 302, 303, 307, 308], timeoutMs: 90_000, retries: 1, maxBytes: MAX_BYTES, headers: { Accept: 'application/pdf,text/html,application/xhtml+xml,text/csv,application/json,application/xml,text/plain;q=0.9,*/*;q=0.5' } }); }
    catch (e) { throw new HttpError(502, `Abruf fehlgeschlagen: ${String(e.message ?? e).slice(0, 240)}`); }
    if (r.status < 300 || r.status >= 400) return { r, at };
    let next = null;
    try { next = new URL(r.headers.get('location') ?? '', at); } catch { /* no valid target */ }
    if (!next || !r.headers.get('location') || hop >= 5) throw new HttpError(502, 'Abruf fehlgeschlagen: zu viele oder ungültige Weiterleitungen');
    try { at = await deps.checkPublicUrl(next.href); }
    catch { throw new HttpError(400, `Weiterleitung auf eine nicht öffentliche Adresse abgelehnt (${next.host || next.protocol})`); }
  }
}

export async function register(app) {
  const { router, db, log, DATA_DIR } = app;
  const fileDir = path.join(DATA_DIR, 'docs'), ocrDir = path.join(DATA_DIR, 'ocr');
  await fsp.mkdir(fileDir, { recursive: true });
  const q = (sql) => db.prepare(sql);
  const docRow = (id) => { const d = q('SELECT * FROM doc WHERE id = ?').get(id); if (!d) throw new HttpError(404, 'Dokument unbekannt'); return d; };
  const metaOf = (d) => { try { return JSON.parse(d.meta || '{}'); } catch { return {}; } };
  const brief = (d) => {
    const meta = metaOf(d);
    const counts = Object.fromEntries(q('SELECT kind, COUNT(*) n FROM doc_claim WHERE doc_id = ? GROUP BY kind').all(d.id).map((r) => [r.kind, r.n]));
    counts.table = q('SELECT COUNT(*) n FROM doc_table WHERE doc_id = ?').get(d.id).n;
    const ocr = q('SELECT COUNT(*) n FROM doc_page WHERE doc_id = ? AND ocr = 1').get(d.id).n;
    return { id: d.id, title: d.title, kind: d.kind, url: d.url, sha256: d.sha256, bytes: d.bytes, pages: d.pages, lang: d.lang, addedAt: d.added_at, status: meta.status ?? 'ready', unit: d.kind === 'pdf' ? 'page' : 'section', fileName: meta.fileName ?? null, retrievedAt: meta.retrievedAt ?? null, finalUrl: meta.finalUrl ?? null, published: meta.published ?? null, created: meta.pdf?.created ?? null, modified: meta.pdf?.modified ?? null, lastModified: meta.lastModified ?? null, ocrPages: ocr, ocrSkipped: meta.pdf?.ocrSkipped ?? 0, counts, truncated: !!meta.truncated, note: meta.note ?? null };
  };

  /** replace the pages of a document and everything derived from them */
  function storePages(d, pages, extraTables = [], metaPatch = {}) {
    let total = 0;
    const kept = [];
    for (const p of pages) {
      if (kept.length >= MAX_PAGES) break;
      const text = String(p.text ?? '').replace(/\u0000/g, '');
      total += text.length;
      kept.push({ page: kept.length + 1, text: total > MAX_TEXT ? '' : text, ocr: p.ocr ? 1 : 0, conf: Number.isFinite(p.conf) ? p.conf : null, layout: p.layout?.lines?.length ? p.layout : null });
    }
    const truncated = total > MAX_TEXT || pages.length > MAX_PAGES;
    const res = analyse(kept.filter((p) => p.text).map((p) => ({ page: p.page, text: p.text, layout: p.layout })));
    const meta = { ...metaOf(d), ...metaPatch, status: 'ready', truncated, analysedAt: Date.now() };
    tx(db, () => {
      q('DELETE FROM doc_page WHERE doc_id = ?').run(d.id);
      q('DELETE FROM doc_fts WHERE doc_id = ?').run(d.id);
      q('DELETE FROM doc_claim WHERE doc_id = ?').run(d.id);
      q('DELETE FROM doc_table WHERE doc_id = ?').run(d.id);
      const ip = q('INSERT INTO doc_page(doc_id, page, text, ocr, layout, conf) VALUES(?,?,?,?,?,?)');
      const fi = q('INSERT INTO doc_fts(doc_id, page, text) VALUES(?,?,?)');
      for (const p of kept) { ip.run(d.id, p.page, p.text, p.ocr, p.layout ? JSON.stringify(p.layout) : null, p.conf); if (p.text) fi.run(d.id, p.page, p.text); }
      const ic = q('INSERT INTO doc_claim(doc_id, page, start, end, kind, text, norm, confidence) VALUES(?,?,?,?,?,?,?,?)');
      for (const c of res.claims.slice(0, 20000)) ic.run(d.id, c.page, c.start, c.end, c.kind, String(c.text).slice(0, 600), JSON.stringify(c.norm ?? null), c.confidence);
      const it = q('INSERT INTO doc_table(doc_id, page, start, end, header, rows, method) VALUES(?,?,?,?,?,?,?)');
      for (const t of [...extraTables, ...res.tables].slice(0, 300)) it.run(d.id, t.page ?? 1, t.start ?? null, t.end ?? null, t.header ? JSON.stringify(t.header) : null, JSON.stringify({ rows: t.rows, total: t.total ?? t.rows.length }), t.method);
      q('UPDATE doc SET pages = ?, lang = ?, meta = ? WHERE id = ?').run(kept.length, res.lang, JSON.stringify(meta), d.id);
    });
    return docRow(d.id);
  }

  /** create a document from bytes (file upload or retrieved URL) */
  async function importBytes(buf, { name, ctype, url, finalUrl, lastModified }) {
    if (!buf.length) throw new HttpError(400, 'Leere Datei');
    const kind = sniff(buf, name ?? url ?? '', ctype ?? '');
    if (!kind) throw new HttpError(415, 'Format nicht unterstützt. Lesbar sind PDF, HTML, CSV, XML, JSON und Text.');
    const sha = createHash('sha256').update(buf).digest('hex');
    const dup = q('SELECT * FROM doc WHERE sha256 = ?').get(sha);
    if (dup) return { doc: brief(dup), duplicate: true };
    await fsp.writeFile(path.join(fileDir, sha), buf);
    const id = newId(), now = Date.now();
    const base = (name || (url ? decodeURIComponent(new URL(url).pathname.split('/').pop() || new URL(url).hostname) : 'Dokument')).slice(0, 200);
    const meta = { fileName: name ?? null, contentType: ctype ?? null, retrievedAt: url ? now : null, finalUrl: finalUrl && finalUrl !== url ? finalUrl : null, lastModified: lastModified ?? null, status: kind === 'pdf' ? 'pending' : 'ready' };
    q('INSERT INTO doc(id, title, url, kind, sha256, bytes, pages, lang, added_at, meta) VALUES(?,?,?,?,?,?,?,?,?,?)').run(id, base, url ?? null, kind, sha, buf.length, null, null, now, JSON.stringify(meta));
    let d = docRow(id);
    if (kind !== 'pdf') {
      try {
        const text = decodeText(buf, ctype ?? '');
        const r = kind === 'html' ? readHtml(text) : kind === 'csv' ? readCsv(text, base) : kind === 'json' ? readJsonDoc(text) : kind === 'xml' ? readXmlDoc(text) : { pages: chunk(text), tables: [], meta: {} };
        if (r.meta?.title) q('UPDATE doc SET title = ? WHERE id = ?').run(r.meta.title.slice(0, 300), id);
        // HTML tables: the section whose text contains the table's first longer cell
        if (kind === 'html') for (const t of r.tables) {
          const probe = [...(t.header ?? []), ...(t.rows[0] ?? [])].find((c) => c && c.length >= 4);
          const k = probe ? r.pages.findIndex((p) => p.includes(probe)) : -1;
          t.page = k >= 0 ? k + 1 : 1;
          if (k >= 0) { t.start = r.pages[k].indexOf(probe); t.end = t.start + probe.length; }
        }
        d = storePages(docRow(id), r.pages.map((t) => ({ text: t })), r.tables ?? [], { ...(r.meta ?? {}), title: undefined });
      } catch (e) {
        q('UPDATE doc SET meta = ? WHERE id = ?').run(JSON.stringify({ ...meta, status: 'error', note: String(e.message ?? e).slice(0, 300) }), id);
        d = docRow(id);
      }
    }
    return { doc: brief(d), duplicate: false };
  }

  // ---- routes ----------------------------------------------------------------------------------------------------
  router.get('/api/docs', ({ res }) => sendJson(res, 200, {
    docs: q('SELECT * FROM doc ORDER BY added_at DESC').all().map(brief),
    formats: KINDS, maxBytes: MAX_BYTES, ocrLangs: Object.entries(OCR_LANGS).map(([id, name]) => ({ id, name, cached: existsSync(path.join(ocrDir, `${id}.traineddata`)) })),
  }));

  router.post('/api/docs/upload', async ({ req, res }) => {
    const buf = await readBody(req, MAX_BYTES);
    let name = String(req.headers['x-file-name'] ?? '');
    try { name = decodeURIComponent(name); } catch { /* keep raw */ }
    sendJson(res, 200, await importBytes(buf, { name: name.replace(/[\\/]/g, '_').slice(0, 200) || null, ctype: String(req.headers['content-type'] ?? '') }));
  });

  router.post('/api/docs/fetch', async ({ req, res }) => {
    const b = await readJson(req, 8 * 1024);
    const u = await checkPublicUrl(String(b.url ?? '').trim());
    const { r, at } = await fetchPublic(u);
    sendJson(res, 200, await importBytes(r.data, { url: u.href, finalUrl: at.href, ctype: r.headers.get('content-type') ?? '', lastModified: r.headers.get('last-modified') ?? null }));
  });

  router.get('/api/docs/search', ({ res, query }) => {
    const terms = String(query.q ?? '').match(/[\p{L}\d][\p{L}\d\-'’.]*/gu) ?? [];
    if (!terms.length) throw new HttpError(400, 'q: Suchbegriff fehlt');
    // every term quoted (no FTS syntax from the user), prefix match on the last one
    const match = terms.slice(0, 12).map((t, i, a) => `"${t.replace(/"/g, '')}"${i === a.length - 1 && t.length >= 3 ? '*' : ''}`).join(' ');
    const where = query.doc ? 'AND doc_id = ?' : '';
    const args = query.doc ? [match, String(query.doc)] : [match];
    let rows;
    try { rows = q(`SELECT doc_id, page, snippet(doc_fts, 2, '[[', ']]', ' … ', 14) snip, bm25(doc_fts) r FROM doc_fts WHERE doc_fts MATCH ? ${where} ORDER BY r LIMIT 80`).all(...args); }
    catch (e) { throw new HttpError(400, `Suche nicht möglich: ${e.message}`); }
    const titles = new Map(q('SELECT id, title, kind FROM doc').all().map((d) => [d.id, d]));
    sendJson(res, 200, { q: String(query.q), terms, hits: rows.map((r) => ({ docId: r.doc_id, title: titles.get(r.doc_id)?.title ?? '?', kind: titles.get(r.doc_id)?.kind ?? null, page: r.page, snippet: r.snip })) });
  });

  router.get('/api/docs/ocr/:file', async ({ res, params }) => {
    const m = /^([a-z]{3})\.traineddata$/.exec(params.file);
    if (!m || !OCR_LANGS[m[1]]) throw new HttpError(404, 'Sprachdaten unbekannt');
    const file = path.join(ocrDir, params.file);
    if (!existsSync(file)) {
      await fsp.mkdir(ocrDir, { recursive: true });
      let r;
      try { r = await fetchUp(OCR_SOURCE(m[1]), { as: 'buffer', timeoutMs: 120_000, retries: 1, maxBytes: 40 * 1024 * 1024 }); }
      catch (e) { throw new HttpError(502, `Sprachdaten für die Texterkennung nicht abrufbar: ${String(e.message ?? e).slice(0, 200)}`); }
      if (r.data.length < 100_000) throw new HttpError(502, 'Sprachdaten unvollständig');
      await fsp.writeFile(file + '.part', r.data);
      await fsp.rename(file + '.part', file);
      log.info(`Texterkennung: Sprachdaten ${m[1]} geladen (${Math.round(r.data.length / 1024)} KB, tessdata_fast)`);
    }
    const buf = await fsp.readFile(file);
    res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length, 'Cache-Control': 'max-age=31536000' });
    res.end(buf);
  });

  router.get('/api/docs/:id', ({ res, params }) => {
    const d = docRow(params.id);
    const pages = q('SELECT page, text, ocr, conf, layout IS NOT NULL hasLayout FROM doc_page WHERE doc_id = ? ORDER BY page').all(d.id)
      .map((p) => ({ page: p.page, text: p.text, ocr: !!p.ocr, conf: p.conf, hasLayout: !!p.hasLayout }));
    const claims = q('SELECT id, page, start, end, kind, text, norm, confidence FROM doc_claim WHERE doc_id = ? ORDER BY page, start').all(d.id)
      .map((c) => ({ ...c, norm: c.norm ? JSON.parse(c.norm) : null }));
    const tables = q('SELECT id, page, start, end, header, rows, method FROM doc_table WHERE doc_id = ? ORDER BY page, id').all(d.id)
      .map((t) => { const r = JSON.parse(t.rows); return { id: t.id, page: t.page, start: t.start, end: t.end, header: t.header ? JSON.parse(t.header) : null, rows: r.rows, total: r.total, method: t.method }; });
    sendJson(res, 200, { doc: brief(d), pages, claims, tables });
  });

  router.get('/api/docs/:id/layout/:page', ({ res, params }) => {
    const r = q('SELECT layout FROM doc_page WHERE doc_id = ? AND page = ?').get(params.id, Number(params.page));
    if (!r) throw new HttpError(404, 'Seite unbekannt');
    sendJson(res, 200, r.layout ? JSON.parse(r.layout) : { lines: [] });
  });

  router.get('/api/docs/:id/file', async ({ res, params }) => {
    const d = docRow(params.id);
    const file = path.join(fileDir, d.sha256);
    if (!existsSync(file)) throw new HttpError(404, 'Originaldatei fehlt');
    const buf = await fsp.readFile(file);
    const name = (metaOf(d).fileName ?? `${d.title}.${d.kind}`).replace(/["\r\n]/g, '');
    // the original is never rendered in ATLAS' own origin: downloaded, sandboxed, no type guessing
    res.writeHead(200, { 'Content-Type': MIME[d.kind] ?? 'application/octet-stream', 'Content-Length': buf.length, 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(name)}`, 'Content-Security-Policy': 'sandbox', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
    res.end(buf);
  });

  router.put('/api/docs/:id/pages', async ({ req, res, params }) => {
    const d = docRow(params.id);
    const b = await readJson(req, 48 * 1024 * 1024);
    if (!Array.isArray(b.pages) || !b.pages.length) throw new HttpError(400, 'pages: Liste der Seiten fehlt');
    const info = b.info && typeof b.info === 'object' ? b.info : {};
    // PDF metadata: title and dates only (the author field can name private persons – not kept)
    const patch = { pdf: { title: info.title ? String(info.title).slice(0, 300) : null, created: info.created ? String(info.created).slice(0, 40) : null, modified: info.modified ? String(info.modified).slice(0, 40) : null, pages: Number(info.pages) || b.pages.length, textPages: Number(info.textPages) || null, ocrPages: Number(info.ocrPages) || 0, ocrSkipped: Number(info.ocrSkipped) || 0 } };
    if (patch.pdf.title && /^[\p{L}\d]/u.test(patch.pdf.title) && !/^(untitled|microsoft word|dokument\d*|document\d*)/i.test(patch.pdf.title)) q('UPDATE doc SET title = ? WHERE id = ?').run(patch.pdf.title, d.id);
    const pages = b.pages.map((p) => ({ text: String(p.text ?? ''), ocr: !!p.ocr, conf: Number(p.conf), layout: p.layout && Array.isArray(p.layout.lines) ? { lines: p.layout.lines.slice(0, 3000) } : null }));
    sendJson(res, 200, { doc: brief(storePages(docRow(d.id), pages, [], patch)) });
  });

  router.put('/api/docs/:id', async ({ req, res, params }) => {
    const d = docRow(params.id), b = await readJson(req, 16 * 1024);
    if (b.title !== undefined) q('UPDATE doc SET title = ? WHERE id = ?').run(String(b.title).trim().slice(0, 300) || d.title, d.id);
    sendJson(res, 200, { doc: brief(docRow(d.id)) });
  });

  router.delete('/api/docs/:id', async ({ res, params }) => {
    const d = docRow(params.id);
    tx(db, () => {
      q('DELETE FROM doc_fts WHERE doc_id = ?').run(d.id);
      q('DELETE FROM doc WHERE id = ?').run(d.id);
      q("DELETE FROM project_item WHERE kind = 'document' AND ref = ?").run(d.id);
    });
    if (d.sha256 && !q('SELECT 1 FROM doc WHERE sha256 = ?').get(d.sha256)) await fsp.rm(path.join(fileDir, d.sha256), { force: true });
    sendJson(res, 200, { removed: 1 });
  });
}
