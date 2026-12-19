// Dependency-free parsers used by source adapters: CSV, XML (RSS/Atom/CAP/GML), ZIP.
import zlib from 'node:zlib';

/** RFC-4180 CSV parser. Returns array of rows (arrays of strings). */
export function parseCsvRows(text, delimiter = ',') {
  const rows = [];
  let row = [], field = '', inQ = false, i = 0;
  const n = text.length;
  if (text.charCodeAt(0) === 0xfeff) i = 1;
  for (; i < n; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === delimiter) { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c === '\r') { /* skip */ }
    else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/** CSV → array of objects keyed by header row. */
export function parseCsv(text, delimiter = ',') {
  const rows = parseCsvRows(text, delimiter);
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim());
  const out = new Array(rows.length - 1);
  for (let r = 1; r < rows.length; r++) {
    const o = {};
    const row = rows[r];
    for (let c = 0; c < head.length; c++) o[head[c]] = row[c] ?? '';
    out[r - 1] = o;
  }
  return out;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
export function decodeEntities(s) {
  if (s.indexOf('&') < 0) return s;
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    return ENT[e] ?? m;
  });
}

/**
 * Small non-validating XML parser. Node: { name, attrs, children: Node[], text }.
 * `text` is the concatenated direct text content (entities decoded, CDATA included).
 */
export function parseXml(xml) {
  const root = { name: '#document', attrs: {}, children: [], text: '' };
  const stack = [root];
  let i = 0;
  const n = xml.length;
  while (i < n) {
    const lt = xml.indexOf('<', i);
    if (lt < 0) { stack[stack.length - 1].text += decodeEntities(xml.slice(i)); break; }
    if (lt > i) stack[stack.length - 1].text += decodeEntities(xml.slice(i, lt));
    if (xml.startsWith('<!--', lt)) { const e = xml.indexOf('-->', lt + 4); i = e < 0 ? n : e + 3; continue; }
    if (xml.startsWith('<![CDATA[', lt)) {
      const e = xml.indexOf(']]>', lt + 9);
      stack[stack.length - 1].text += xml.slice(lt + 9, e < 0 ? n : e);
      i = e < 0 ? n : e + 3; continue;
    }
    if (xml[lt + 1] === '?' ) { const e = xml.indexOf('?>', lt + 2); i = e < 0 ? n : e + 2; continue; }
    if (xml[lt + 1] === '!') { // doctype etc.
      let depth = 0, j = lt + 2;
      for (; j < n; j++) { const c = xml[j]; if (c === '[') depth++; else if (c === ']') depth--; else if (c === '>' && depth <= 0) break; }
      i = j + 1; continue;
    }
    // find tag end, respecting quotes
    let j = lt + 1, q = null;
    for (; j < n; j++) { const c = xml[j]; if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if (c === '>') break; }
    const raw = xml.slice(lt + 1, j);
    i = j + 1;
    if (raw[0] === '/') {
      const name = raw.slice(1).trim();
      for (let k = stack.length - 1; k > 0; k--) { if (stack[k].name === name) { stack.length = k; break; } }
      continue;
    }
    const selfClose = raw.endsWith('/');
    const body = selfClose ? raw.slice(0, -1) : raw;
    const m = /^([^\s/>]+)/.exec(body);
    if (!m) continue;
    const node = { name: m[1], attrs: {}, children: [], text: '' };
    const attrRe = /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let a;
    const rest = body.slice(m[1].length);
    while ((a = attrRe.exec(rest))) node.attrs[a[1]] = decodeEntities(a[2] ?? a[3] ?? '');
    stack[stack.length - 1].children.push(node);
    if (!selfClose) stack.push(node);
  }
  return root;
}

/** first descendant (depth-first) with the given tag name (prefix-insensitive when name has no colon) */
export function xmlFind(node, name) {
  for (const c of node.children) {
    if (xmlNameEq(c.name, name)) return c;
    const r = xmlFind(c, name);
    if (r) return r;
  }
  return null;
}
export function xmlFindAll(node, name, out = []) {
  for (const c of node.children) {
    if (xmlNameEq(c.name, name)) out.push(c);
    xmlFindAll(c, name, out);
  }
  return out;
}
/** direct child */
export function xmlChild(node, name) { return node?.children.find((c) => xmlNameEq(c.name, name)) ?? null; }
export function xmlChildren(node, name) { return node?.children.filter((c) => xmlNameEq(c.name, name)) ?? []; }
export function xmlText(node, name) { const c = name ? xmlChild(node, name) : node; return c ? c.text.trim() : ''; }
function xmlNameEq(actual, wanted) {
  if (actual === wanted) return true;
  if (wanted.includes(':')) return false;
  const k = actual.indexOf(':');
  return k >= 0 && actual.slice(k + 1) === wanted;
}

/** strip HTML tags → plain text */
export function htmlToText(html) {
  return decodeEntities(
    String(html)
      .replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>(?!\n)/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6]|tr|section|article)>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  ).replace(/[ \t\u00a0]+/g, ' ').replace(/\n\s*\n\s*/g, '\n\n').trim();
}

/** Parse RSS 2.0 / Atom / RDF feeds into a common item shape. */
export function parseFeed(xml) {
  const doc = parseXml(xml);
  const items = [];
  const channel = xmlFind(doc, 'channel');
  const feedTitle = xmlText(channel ?? xmlFind(doc, 'feed') ?? doc, 'title');
  for (const it of xmlFindAll(doc, 'item')) {
    const geo = geoOf(it);
    items.push({
      title: htmlToText(xmlText(it, 'title')),
      link: xmlText(it, 'link') || xmlChild(it, 'link')?.attrs.href || '',
      summary: htmlToText(xmlText(it, 'description') || xmlText(it, 'encoded')).slice(0, 600),
      time: Date.parse(xmlText(it, 'pubDate') || xmlText(it, 'date') || xmlText(it, 'updated')) || null,
      id: xmlText(it, 'guid') || xmlText(it, 'link'),
      categories: xmlChildren(it, 'category').map((c) => c.text.trim()).filter(Boolean),
      ...geo, node: it,
    });
  }
  for (const it of xmlFindAll(doc, 'entry')) {
    const links = xmlChildren(it, 'link');
    const link = (links.find((l) => !l.attrs.rel || l.attrs.rel === 'alternate') ?? links[0])?.attrs.href ?? '';
    const geo = geoOf(it);
    items.push({
      title: htmlToText(xmlText(it, 'title')),
      link,
      summary: htmlToText(xmlText(it, 'summary') || xmlText(it, 'content')).slice(0, 600),
      time: Date.parse(xmlText(it, 'updated') || xmlText(it, 'published')) || null,
      id: xmlText(it, 'id') || link,
      categories: xmlChildren(it, 'category').map((c) => c.attrs.term || c.text.trim()).filter(Boolean),
      ...geo, node: it,
    });
  }
  return { title: feedTitle, items };
}

function geoOf(node) {
  const pt = xmlText(node, 'point'); // georss:point "lat lon"
  if (pt) { const [lat, lon] = pt.split(/[\s,]+/).map(Number); if (Number.isFinite(lat) && Number.isFinite(lon)) return { lat, lon }; }
  const lat = Number(xmlText(node, 'lat')), lon = Number(xmlText(node, 'long') || xmlText(node, 'lon'));
  if (xmlChild(node, 'lat') && Number.isFinite(lat) && Number.isFinite(lon)) return { lat, lon };
  return {};
}

/** Read a ZIP archive from a Buffer. Returns [{name, data():Buffer, size}] (store + deflate only). */
export function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('not a zip archive');
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const files = [];
  for (let k = 0; k < count; k++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) break;
    const method = buf.readUInt16LE(off + 10);
    const csize = buf.readUInt32LE(off + 20);
    const usize = buf.readUInt32LE(off + 24);
    const nlen = buf.readUInt16LE(off + 28), elen = buf.readUInt16LE(off + 30), clen = buf.readUInt16LE(off + 32);
    const lho = buf.readUInt32LE(off + 42);
    const name = buf.toString('utf8', off + 46, off + 46 + nlen);
    files.push({
      name, size: usize,
      data() {
        const ln = buf.readUInt16LE(lho + 26), le = buf.readUInt16LE(lho + 28);
        const start = lho + 30 + ln + le;
        const raw = buf.subarray(start, start + csize);
        if (method === 0) return Buffer.from(raw);
        if (method === 8) return zlib.inflateRawSync(raw);
        throw new Error(`unsupported zip compression method ${method}`);
      },
    });
    off += 46 + nlen + elen + clen;
  }
  return files;
}
