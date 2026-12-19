// Minimal HTTP layer on node:http — router, JSON helpers, static file serving, SSE.
import { createReadStream, promises as fsp } from 'node:fs';
import path from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.geojson': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.wasm': 'application/wasm', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream',
  '.ktx2': 'image/ktx2', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.csv': 'text/csv; charset=utf-8',
  '.map': 'application/json', '.traineddata': 'application/octet-stream', '.gz': 'application/gzip', '.pdf': 'application/pdf',
  '.topojson': 'application/json; charset=utf-8',
};

export class HttpError extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}

export class Router {
  constructor() { this.routes = []; }
  /** pattern segments: literal, :param, or trailing * (rest) */
  add(method, pattern, handler) {
    const segs = pattern.split('/').filter(Boolean);
    this.routes.push({ method, segs, handler });
    return this;
  }
  get(p, h) { return this.add('GET', p, h); }
  post(p, h) { return this.add('POST', p, h); }
  put(p, h) { return this.add('PUT', p, h); }
  delete(p, h) { return this.add('DELETE', p, h); }
  match(method, pathname) {
    const parts = pathname.split('/').filter(Boolean);
    for (const r of this.routes) {
      if (r.method !== method) continue;
      const params = {};
      let ok = true;
      for (let i = 0; i < r.segs.length; i++) {
        const s = r.segs[i];
        if (s === '*') { params.rest = parts.slice(i).map(safeDecode).join('/'); return { handler: r.handler, params }; }
        if (i >= parts.length) { ok = false; break; }
        if (s[0] === ':') params[s.slice(1)] = safeDecode(parts[i]);
        else if (s !== parts[i]) { ok = false; break; }
      }
      if (ok && parts.length === r.segs.length) return { handler: r.handler, params };
    }
    return null;
  }
}

function safeDecode(s) { try { return decodeURIComponent(s); } catch { return s; } }

export function sendJson(res, status, obj, headers = {}) {
  const body = typeof obj === 'string' || Buffer.isBuffer(obj) ? obj : JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

/** Send `{"meta":…,"data":<pre-serialised json>}` without re-serialising the (possibly large) data buffer. */
export function sendEnvelope(res, meta, dataBuf) {
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.write('{"meta":' + JSON.stringify(meta) + ',"data":');
  res.write(dataBuf);
  res.end('}');
}

export async function readBody(req, maxBytes = 64 * 1024 * 1024) {
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > maxBytes) throw new HttpError(413, 'request body too large');
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

export async function readJson(req, maxBytes) {
  const buf = await readBody(req, maxBytes);
  if (!buf.length) return {};
  try { return JSON.parse(buf.toString('utf8')); } catch { throw new HttpError(400, 'invalid JSON body'); }
}

/** Serve a file below `root`. Falls back to index.html for unknown paths without extension (SPA). */
export async function serveStatic(req, res, root, pathname) {
  let rel = safeDecode(pathname).replace(/^\/+/, '');
  if (rel === '') rel = 'index.html';
  let file = path.resolve(root, rel);
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end('forbidden'); return; }
  let st = await fsp.stat(file).catch(() => null);
  if (st?.isDirectory()) { file = path.join(file, 'index.html'); st = await fsp.stat(file).catch(() => null); }
  if (!st) {
    if (path.extname(rel)) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('not found'); return; }
    file = path.join(root, 'index.html');
    st = await fsp.stat(file).catch(() => null);
    if (!st) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('ATLAS frontend build missing (dist/). Run: npm run build'); return; }
  }
  const ext = path.extname(file).toLowerCase();
  const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const immutable = /[\\/]assets[\\/]/.test(file) || /[\\/]cesium[\\/]/.test(file);
  const headers = {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Content-Length': st.size,
    ETag: etag,
    'Cache-Control': ext === '.html' ? 'no-cache' : immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  };
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers).end(); return; }
  if (req.method === 'HEAD') { res.writeHead(200, headers).end(); return; }
  res.writeHead(200, headers);
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
}

/** Server-sent events channel set. */
export class SseHub {
  constructor() { this.clients = new Set(); }
  attach(req, res) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write(': atlas stream\n\n');
    this.clients.add(res);
    const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch {} }, 25_000);
    req.on('close', () => { clearInterval(ping); this.clients.delete(res); });
  }
  send(type, data) {
    const msg = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const c of this.clients) { try { c.write(msg); } catch {} }
  }
}
