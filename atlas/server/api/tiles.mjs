// Tile access for raster layers through the local server.
//
//   GET /api/tiles/:layer/probe?z&x&y[&time][&ft][&p.<param>=…]     → {ok, status, type}: does this tile exist upstream?
//   GET /api/tiles/:layer/:z/:x/:y[?time][&ft]                        → the tile itself          (style.proxy = true only)
//   GET /api/tiles/:layer/wms?bbox&width&height&srs|crs[&time][&ft]   → a WMS GetMap image       (style.proxy = true only)
//
// The upstream address is always rebuilt from the layer specification of a registered raster layer. The caller can
// only choose tile numbers, a date and one of the frame times that the source itself published – never a host or a
// path. This is therefore not an open proxy. The probe exists so that the interface can step back to the latest
// image that really loads instead of showing an empty layer.
import { fetchUp } from '../lib/fetcher.mjs';
import { sendJson, HttpError } from '../lib/http.mjs';

const TIME_RE = /^\d{4}(-\d{2}(-\d{2}(T\d{2}:\d{2}(:\d{2})?Z)?)?)?$/;
const SRS_RE = /^(EPSG:\d{4,6}|CRS:84)$/i;
const R = 6378137, HALF = Math.PI * R;
const CACHE_BYTES = 128 * 1024 * 1024;

const int = (v, lo, hi, name) => { const n = Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw new HttpError(400, `invalid ${name}`); return n; };

export function register(app) {
  const { router, hub, log } = app;
  const rasters = new Map((app.layers ?? []).filter((l) => l.kind === 'raster').map((l) => [l.id, l]));
  const need = (id) => { const l = rasters.get(id); if (!l) throw new HttpError(404, `unknown raster layer "${id}"`); return l; };

  // ---- small in-memory tile cache (least recently used, bounded by bytes) ----------------------------------------
  const cache = new Map(); let bytes = 0;
  const inflight = new Map();
  const put = (url, e) => {
    const old = cache.get(url); if (old) { bytes -= old.buf.length; cache.delete(url); }
    cache.set(url, e); bytes += e.buf.length;
    for (const [k, v] of cache) { if (bytes <= CACHE_BYTES) break; cache.delete(k); bytes -= v.buf.length; }
  };
  const ttl = (st) => (st.frames || (st.timeMode && st.timeMode !== 'none') ? 30 * 60e3 : 6 * 3600e3);

  /** fetch one image from the provider; throws HttpError(502/504) when it is not an image */
  async function load(url, st) {
    const hit = cache.get(url);
    if (hit && Date.now() - hit.at < ttl(st)) { cache.delete(url); cache.set(url, hit); return hit; }
    let p = inflight.get(url);
    if (!p) {
      p = (async () => {
        const r = await fetchUp(url, { as: 'buffer', retries: 0, timeoutMs: 20_000, maxBytes: 16 * 1024 * 1024, headers: { Accept: 'image/*,*/*;q=0.5' } });
        const type = (r.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
        if (!type.startsWith('image/')) throw new HttpError(502, `provider answered with ${type || 'no content type'} instead of an image`);
        const e = { buf: r.data, type, at: Date.now() };
        put(url, e);
        return e;
      })().finally(() => inflight.delete(url));
      inflight.set(url, p);
    }
    return p;
  }

  /** URL template of the layer (or of one of its published frames) with the time filled in */
  async function template(layer, query) {
    const st = layer.style ?? {};
    let url = typeof st.url === 'string' ? st.url : null;
    if (query.ft !== undefined && st.frames) {
      const ft = Number(query.ft);
      if (!Number.isFinite(ft)) throw new HttpError(400, 'invalid ft');
      const params = { ...(layer.params ?? {}) };
      for (const [k, v] of Object.entries(query)) if (k.startsWith('p.')) params[k.slice(2)] = v;
      const { entry } = await hub.get(st.frames, params);
      let data; try { data = JSON.parse(entry.buf.toString('utf8')); } catch { throw new HttpError(502, 'frame list unreadable'); }
      const f = [...(Array.isArray(data?.frames) ? data.frames : []), ...(Array.isArray(data?.nowcast) ? data.nowcast : [])].find((x) => x && x.t === ft);
      if (!f || typeof f.url !== 'string' || !/^https:\/\//.test(f.url)) throw new HttpError(404, 'unknown frame');
      url = f.url;
    }
    if (!url) throw new HttpError(404, 'layer has no tile address');
    const time = query.time === undefined ? '' : String(query.time);
    if (time && !TIME_RE.test(time)) throw new HttpError(400, 'invalid time');
    return { tpl: url.replace(/\{time\}/gi, time), time };
  }

  function tileUrl(tpl, st, z, x, y) {
    const rows = 2 ** z;
    const subs = typeof st.subdomains === 'string' ? st.subdomains.split('') : Array.isArray(st.subdomains) ? st.subdomains : [];
    return tpl
      .replace(/\{z\}/g, String(z)).replace(/\{x\}/g, String(x))
      .replace(/\{y\}/g, String(st.scheme === 'tms' ? rows - 1 - y : y)).replace(/\{reverseY\}/g, String(rows - 1 - y))
      .replace(/\{s\}/g, subs.length ? subs[(x + y) % subs.length] : '');
  }

  function wmsUrl(tpl, st, time, { bbox, width, height, srsKey, srs }) {
    const [base, q0 = ''] = tpl.split('?');
    const q = new URLSearchParams();
    for (const [k, v] of new URLSearchParams(q0)) if (v !== '') q.set(k.toUpperCase(), v); // e.g. TIME=… carried by the template
    const fixed = { SERVICE: 'WMS', REQUEST: 'GetMap', VERSION: '1.1.1', STYLES: '', FORMAT: st.format === 'jpg' ? 'image/jpeg' : 'image/png', TRANSPARENT: 'true' };
    for (const [k, v] of Object.entries(st.wmsParams ?? {})) fixed[k.toUpperCase()] = String(v);
    for (const [k, v] of Object.entries(fixed)) q.set(k, v);
    q.set('LAYERS', String(st.wmsLayers ?? ''));
    if (time && !q.has('TIME')) q.set('TIME', time);
    q.set(srsKey.toUpperCase(), srs); q.set('BBOX', bbox.join(',')); q.set('WIDTH', String(width)); q.set('HEIGHT', String(height));
    return `${base}?${q}`;
  }
  /** WMS request box of a Web-Mercator tile, as the interface would ask for it */
  const mercatorTile = (z, x, y) => {
    const span = (2 * HALF) / 2 ** z;
    return { bbox: [-HALF + x * span, HALF - (y + 1) * span, -HALF + (x + 1) * span, HALF - y * span].map((v) => +v.toFixed(4)), width: 256, height: 256, srsKey: 'srs', srs: 'EPSG:3857' };
  };
  const geographicTile = (z, x, y) => {
    const span = 180 / 2 ** z;
    return { bbox: [-180 + x * span, 90 - (y + 1) * span, -180 + (x + 1) * span, 90 - y * span], width: 256, height: 256, srsKey: 'srs', srs: 'EPSG:4326' };
  };

  // ---- availability probe ------------------------------------------------------------------------------------------
  const probes = new Map();
  router.get('/api/tiles/:layer/probe', async ({ res, params, query }) => {
    const layer = need(params.layer), st = layer.style ?? {};
    const z = int(query.z, 0, 24, 'z'), x = int(query.x, 0, 2 ** (z + 1), 'x'), y = int(query.y, 0, 2 ** (z + 1), 'y');
    const { tpl, time } = await template(layer, query);
    const url = st.scheme === 'wms' ? wmsUrl(tpl, st, time, st.tiling === 'geographic' ? geographicTile(z, x, y) : mercatorTile(z, x, y)) : tileUrl(tpl, st, z, x, y);
    const known = probes.get(url);
    if (known && Date.now() - known.at < (known.ok ? 30 * 60e3 : 3 * 60e3)) return sendJson(res, 200, known);
    let out;
    try { const e = await load(url, st); out = { ok: true, status: 200, type: e.type, bytes: e.buf.length, at: Date.now() }; }
    catch (e) { out = { ok: false, status: e?.status ?? 0, error: String(e?.message ?? e).slice(0, 200), at: Date.now() }; }
    if (probes.size > 4000) probes.clear();
    probes.set(url, out);
    sendJson(res, 200, out);
  });

  // ---- tiles and WMS images for providers that do not allow cross-origin reading ---------------------------------
  const send = (res, e) => {
    res.writeHead(200, { 'Content-Type': e.type, 'Content-Length': e.buf.length, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.end(e.buf);
  };
  const proxied = (id) => { const l = need(id); if (l.style?.proxy !== true) throw new HttpError(403, 'this layer is loaded directly from its provider'); return l; };
  const upstream = async (res, layer, url) => {
    try { send(res, await load(url, layer.style ?? {})); }
    catch (e) {
      if (e instanceof HttpError) throw e;
      const status = e?.status === 404 ? 404 : /timeout/i.test(String(e?.message)) ? 504 : 502;
      log.warn?.(`Kachel ${layer.id}: ${String(e?.message ?? e).slice(0, 160)}`);
      throw new HttpError(status, `tile not available: ${String(e?.message ?? e).slice(0, 160)}`);
    }
  };

  router.get('/api/tiles/:layer/wms', async ({ res, params, query }) => {
    const layer = proxied(params.layer), st = layer.style ?? {};
    if (st.scheme !== 'wms') throw new HttpError(400, 'not a WMS layer');
    const q = Object.fromEntries(Object.entries(query).map(([k, v]) => [k.toLowerCase(), v]));
    const bbox = String(q.bbox ?? '').split(',').map(Number);
    if (bbox.length !== 4 || !bbox.every(Number.isFinite)) throw new HttpError(400, 'invalid bbox');
    const width = int(q.width, 16, 2048, 'width'), height = int(q.height, 16, 2048, 'height');
    const srsKey = q.crs !== undefined ? 'crs' : 'srs', srs = String(q[srsKey] ?? '');
    if (!SRS_RE.test(srs)) throw new HttpError(400, 'invalid srs');
    const { tpl, time } = await template(layer, { time: q.time, ft: q.ft });
    await upstream(res, layer, wmsUrl(tpl, st, time, { bbox, width, height, srsKey, srs }));
  });

  router.get('/api/tiles/:layer/:z/:x/:y', async ({ res, params, query }) => {
    const layer = proxied(params.layer), st = layer.style ?? {};
    if (st.scheme === 'wms') throw new HttpError(400, 'WMS layer: use …/wms');
    const z = int(params.z, 0, 24, 'z'), x = int(params.x, 0, 2 ** (z + 1), 'x'), y = int(String(params.y).replace(/\.[a-z0-9]+$/i, ''), 0, 2 ** (z + 1), 'y');
    const { tpl } = await template(layer, query);
    await upstream(res, layer, tileUrl(tpl, st, z, x, y));
  });
}
