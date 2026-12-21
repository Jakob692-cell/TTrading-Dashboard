// Pictures of public cameras (camera layers, see server/sources/cams.mjs), fetched on demand.
//
//   GET /api/cams/:layer/:id[?v=<view>]          → the current picture of one camera view (JPEG/PNG/GIF/WebP)
//       X-Atlas-Captured        capture time in ms since 1970 ('' = unknown)
//       X-Atlas-Captured-Basis  'list' (time stated in the authority's camera list for exactly this picture)
//                               | 'last-modified' (time at which the authority's picture server renewed the file)
//                               | 'none'
//       X-Atlas-Fetched         when ATLAS fetched the picture from the authority (ms)
//   GET /api/cams/near?lon&lat[&n][&km]          → the nearest cameras of all camera layers (for the camera wall)
//
// Not an open proxy: the picture address is taken from the current camera list of a registered camera layer, and
// only hosts that the layer declares (layer.camera.hosts) are contacted. Pictures stay in memory for at most 30 s
// and are never written to disk – ATLAS keeps no picture archive and does not analyse picture content.
import { fetchUp } from '../lib/fetcher.mjs';
import { sendJson, HttpError } from '../lib/http.mjs';

const CACHE_MS = 30_000, CACHE_BYTES = 48 * 1024 * 1024, MAX_BYTES = 8 * 1024 * 1024;
const ID_RE = /^[A-Za-z0-9._:-]{1,64}$/;

/** picture type from the first bytes (some servers answer with application/octet-stream) */
export function sniffImage(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.toString('latin1', 0, 4) === 'GIF8') return 'image/gif';
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** capture time to report: the list's time for list-based layers, else the picture server's Last-Modified */
export function capturedAt(camera, view, modified) {
  if (camera.time === 'list' && Number.isFinite(view?.t)) return { t: view.t, basis: 'list' };
  if (Number.isFinite(modified)) return { t: modified, basis: 'last-modified' };
  if (Number.isFinite(view?.t)) return { t: view.t, basis: 'list' };
  return { t: null, basis: 'none' };
}

const R = 6371;
const km = (a, b) => {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
};

export function register(app) {
  const { router, hub, log } = app;
  const cams = new Map((app.layers ?? []).filter((l) => l.camera).map((l) => [l.id, l]));
  const need = (id) => { const l = cams.get(id); if (!l) throw new HttpError(404, `unknown camera layer "${id}"`); return l; };

  // camera list value → Map(id → feature); rebuilt whenever the hub delivers a new list object
  const indexes = new WeakMap();
  const byId = (value) => {
    let m = indexes.get(value);
    if (!m) { m = new Map((value?.features ?? []).map((f) => [String(f.id), f])); indexes.set(value, m); }
    return m;
  };

  // ---- short-lived picture cache (memory only, bounded by bytes) ---------------------------------------------------
  const cache = new Map(); let bytes = 0;
  const inflight = new Map();
  const put = (url, e) => {
    const old = cache.get(url); if (old) { bytes -= old.buf.length; cache.delete(url); }
    cache.set(url, e); bytes += e.buf.length;
    for (const [k, v] of cache) { if (bytes <= CACHE_BYTES) break; cache.delete(k); bytes -= v.buf.length; }
  };
  // drop expired pictures so that nothing lingers in memory longer than necessary
  const sweep = setInterval(() => { const now = Date.now(); for (const [k, v] of cache) if (now - v.at > CACHE_MS) { cache.delete(k); bytes -= v.buf.length; } }, CACHE_MS);
  sweep.unref?.();
  app.onStop?.push(() => clearInterval(sweep));

  async function load(url) {
    const hit = cache.get(url);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit;
    let p = inflight.get(url);
    if (!p) {
      p = (async () => {
        const r = await fetchUp(url, { as: 'buffer', retries: 0, timeoutMs: 20_000, maxBytes: MAX_BYTES, headers: { Accept: 'image/*,*/*;q=0.5' } });
        const type = sniffImage(r.data);
        if (!type) throw new HttpError(502, 'the camera server did not answer with a picture');
        let modified = Date.parse(r.headers.get('last-modified') ?? '');
        if (!Number.isFinite(modified) || modified > Date.now() + 10 * 60e3) modified = null;   // missing or implausible
        const e = { buf: r.data, type, modified, at: Date.now() };
        put(url, e);
        return e;
      })().finally(() => inflight.delete(url));
      inflight.set(url, p);
    }
    return p;
  }

  router.get('/api/cams/near', async ({ res, query }) => {
    const lon = Number(query.lon), lat = Number(query.lat);
    if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new HttpError(400, 'lon/lat required');
    const n = Math.min(24, Math.max(1, Math.round(Number(query.n) || 6))), maxKm = Math.min(20_000, Math.max(1, Number(query.km) || 400));
    const out = [], errors = [];
    await Promise.all([...cams.values()].map(async (l) => {
      try {
        const { value } = await hub.value(l.dataset, l.params ?? {});
        for (const f of value?.features ?? []) {
          const d = km({ lon, lat }, f);
          if (d <= maxKm) out.push({ layer: l.id, id: String(f.id), title: f.title ?? String(f.id), lon: f.lon, lat: f.lat, km: Math.round(d * 10) / 10, video: !!f.video, hls: f.video && typeof f.hls === 'string' ? f.hls : null, views: (f.views ?? []).map((v) => ({ v: v.v, label: v.label ?? null })) });
        }
      } catch (e) { errors.push({ layer: l.id, error: String(e?.message ?? e).slice(0, 200) }); }
    }));
    out.sort((a, b) => a.km - b.km);
    sendJson(res, 200, { cams: out.slice(0, n), errors, layers: [...cams.keys()] });
  });

  router.get('/api/cams/:layer/:id', async ({ res, params, query }) => {
    const layer = need(params.layer);
    const id = String(params.id ?? '');
    if (!ID_RE.test(id)) throw new HttpError(400, 'invalid camera id');
    const { value } = await hub.value(layer.dataset, layer.params ?? {});
    const f = byId(value).get(id);
    if (!f) throw new HttpError(404, 'camera not in the current camera list');
    const views = Array.isArray(f.views) ? f.views : [];
    const view = query.v === undefined || query.v === '' ? views[0] : views.find((x) => x.v === String(query.v));
    if (!view) throw new HttpError(404, 'unknown camera view');
    let u;
    try { u = new URL(view.img); } catch { throw new HttpError(502, 'camera list without a valid picture address'); }
    if (u.protocol !== 'https:' || !layer.camera.hosts.includes(u.hostname)) throw new HttpError(502, 'picture host not declared for this camera layer');
    let e;
    try { e = await load(u.href); }
    catch (err) {
      if (err instanceof HttpError) throw err;
      const status = err?.status === 404 ? 404 : /timeout/i.test(String(err?.message)) ? 504 : 502;
      log.warn?.(`Kamera ${layer.id}/${id}: ${String(err?.message ?? err).slice(0, 160)}`);
      throw new HttpError(status, `picture not available: ${String(err?.message ?? err).slice(0, 160)}`);
    }
    const cap = capturedAt(layer.camera, view, e.modified);
    res.writeHead(200, {
      'Content-Type': e.type, 'Content-Length': e.buf.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      'X-Atlas-Captured': cap.t ?? '', 'X-Atlas-Captured-Basis': cap.basis, 'X-Atlas-Fetched': e.at,
    });
    res.end(e.buf);
  });
}
