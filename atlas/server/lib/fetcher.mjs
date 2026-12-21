// Upstream HTTP access for all data-source adapters.
// - polite per-host rate limiting and concurrency caps
// - timeouts, bounded retries with backoff, Retry-After support
// - response size cap
// Adapters must never bypass this module, so that source etiquette is enforced in one place.

export const USER_AGENT =
  'ATLAS-GlobalIntelligenceSystem/0.1 (personal local dashboard; respects rate limits; no bulk harvesting)';

/** Per-host politeness policies. minIntervalMs = minimum spacing between request starts. */
const POLICIES = {
  'celestrak.org': { minIntervalMs: 1500, concurrency: 1 },
  'api.gdeltproject.org': { minIntervalMs: 5500, concurrency: 1 },
  'nominatim.openstreetmap.org': { minIntervalMs: 1100, concurrency: 1 },
  'photon.komoot.io': { minIntervalMs: 250, concurrency: 2 },
  'overpass-api.de': { minIntervalMs: 1500, concurrency: 1 },
  'query.wikidata.org': { minIntervalMs: 300, concurrency: 2 },
  'www.wikidata.org': { minIntervalMs: 120, concurrency: 3 },
  'data.sec.gov': { minIntervalMs: 150, concurrency: 2 },
  'www.sec.gov': { minIntervalMs: 150, concurrency: 2 },
  'efts.sec.gov': { minIntervalMs: 200, concurrency: 1 },
  'opensky-network.org': { minIntervalMs: 5000, concurrency: 1 },
  'api.adsb.lol': { minIntervalMs: 1100, concurrency: 1 },
  'll.thespacedevs.com': { minIntervalMs: 5000, concurrency: 1 },
  'api.worldbank.org': { minIntervalMs: 150, concurrency: 3 },
  'api.open-meteo.com': { minIntervalMs: 150, concurrency: 2 },
  'archive-api.open-meteo.com': { minIntervalMs: 400, concurrency: 1 },
  'api.openalex.org': { minIntervalMs: 150, concurrency: 2 },
  'api.crossref.org': { minIntervalMs: 250, concurrency: 2 },
  'www.peeringdb.com': { minIntervalMs: 3000, concurrency: 1 },
  'api.gleif.org': { minIntervalMs: 1100, concurrency: 1 },
  'www.abgeordnetenwatch.de': { minIntervalMs: 300, concurrency: 2 },
  default: { minIntervalMs: 0, concurrency: 4 },
};

/** Source adapters may declare politeness policies for their hosts (source.hosts = {host: {minIntervalMs, concurrency}}). */
export function setHostPolicy(host, policy) {
  POLICIES[host] = { ...(POLICIES[host] ?? {}), ...policy };
  const l = limiters.get(host);
  if (l) { if (policy.minIntervalMs != null) l.minIntervalMs = policy.minIntervalMs; if (policy.concurrency != null) l.concurrency = policy.concurrency; }
}

class HostLimiter {
  constructor({ minIntervalMs = 0, concurrency = 4 }) {
    this.minIntervalMs = minIntervalMs;
    this.concurrency = concurrency;
    this.active = 0;
    this.lastStart = 0;
    this.queue = [];
    this.blockedUntil = 0;
  }
  run(fn) {
    return new Promise((resolve, reject) => {
      this.queue.push({ fn, resolve, reject });
      this.#pump();
    });
  }
  #pump() {
    if (this.active >= this.concurrency || this.queue.length === 0) return;
    const now = Date.now();
    const earliest = Math.max(this.lastStart + this.minIntervalMs, this.blockedUntil);
    if (now < earliest) {
      if (!this.timer) {
        this.timer = setTimeout(() => { this.timer = null; this.#pump(); }, earliest - now + 1);
        this.timer.unref?.();
      }
      return;
    }
    const job = this.queue.shift();
    this.active++;
    this.lastStart = now;
    job.fn().then(job.resolve, job.reject).finally(() => { this.active--; this.#pump(); });
    this.#pump();
  }
}

const limiters = new Map();
function limiterFor(host) {
  let l = limiters.get(host);
  if (!l) { l = new HostLimiter(POLICIES[host] ?? POLICIES.default); limiters.set(host, l); }
  return l;
}

export class UpstreamError extends Error {
  constructor(message, { status = 0, host = '', url = '', code = '' } = {}) {
    super(message);
    this.name = 'UpstreamError';
    this.status = status; this.host = host; this.url = url; this.code = code;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Global counters for the source monitor. */
export const netStats = { requests: 0, failures: 0, bytes: 0, byHost: new Map() };

function note(host, ok, bytes, ms) {
  netStats.requests++; if (!ok) netStats.failures++; netStats.bytes += bytes;
  let h = netStats.byHost.get(host);
  if (!h) { h = { requests: 0, failures: 0, bytes: 0, lastMs: 0, lastOk: 0, lastFail: 0 }; netStats.byHost.set(host, h); }
  h.requests++; h.bytes += bytes; h.lastMs = ms;
  if (ok) h.lastOk = Date.now(); else { h.failures++; h.lastFail = Date.now(); }
}

/**
 * Fetch an upstream resource.
 * @param {string} url
 * @param {{method?:string, headers?:Record<string,string>, body?:any, timeoutMs?:number, retries?:number,
 *          as?:'json'|'text'|'buffer', maxBytes?:number, okStatuses?:number[], redirect?:'follow'|'manual'}} [opts]
 * `redirect: 'manual'` returns a redirect as it is (list its status in `okStatuses`; the target is in `headers.location`).
 * @returns {Promise<{status:number, headers:Headers, data:any, ms:number, bytes:number, url:string}>} (`url`: after redirects)
 */
export async function fetchUp(url, opts = {}) {
  const { method = 'GET', headers = {}, body, timeoutMs = 25_000, retries = 1, as = 'json', maxBytes = 96 * 1024 * 1024, okStatuses, redirect = 'follow' } = opts;
  const u = new URL(url);
  const host = u.host;
  const limiter = limiterFor(host);
  let attempt = 0;
  for (;;) {
    attempt++;
    const t0 = Date.now();
    try {
      const res = await limiter.run(() =>
        fetch(url, {
          method,
          headers: { 'User-Agent': USER_AGENT, Accept: as === 'json' ? 'application/json, */*;q=0.5' : '*/*', ...headers },
          body,
          redirect,
          signal: AbortSignal.timeout(timeoutMs),
        }),
      );
      if (res.status === 429 || res.status === 503) {
        const ra = Number(res.headers.get('retry-after'));
        const waitMs = Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 60_000) : 2500 * attempt;
        limiter.blockedUntil = Date.now() + waitMs;
        await res.arrayBuffer().catch(() => {});
        note(host, false, 0, Date.now() - t0);
        if (attempt <= retries) { await sleep(waitMs); continue; }
        throw new UpstreamError(`HTTP ${res.status} from ${host} (rate limited / unavailable)`, { status: res.status, host, url });
      }
      const ok = okStatuses ? okStatuses.includes(res.status) : res.ok;
      if (!ok) {
        const txt = await res.text().catch(() => '');
        note(host, false, txt.length, Date.now() - t0);
        if (res.status >= 500 && attempt <= retries) { await sleep(800 * attempt); continue; }
        throw new UpstreamError(`HTTP ${res.status} from ${host}${txt ? ': ' + txt.slice(0, 160).replace(/\s+/g, ' ') : ''}`, { status: res.status, host, url });
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > maxBytes) throw new UpstreamError(`response too large from ${host} (${buf.length} bytes)`, { host, url });
      const ms = Date.now() - t0;
      note(host, true, buf.length, ms);
      let data;
      if (as === 'buffer') data = buf;
      else if (as === 'text') data = buf.toString('utf8');
      else {
        try { data = JSON.parse(buf.toString('utf8')); }
        catch { throw new UpstreamError(`invalid JSON from ${host}`, { status: res.status, host, url, code: 'EJSON' }); }
      }
      return { status: res.status, headers: res.headers, data, ms, bytes: buf.length, url: res.url || url };
    } catch (err) {
      if (err instanceof UpstreamError) throw err;
      note(host, false, 0, Date.now() - t0);
      const code = err?.cause?.code || err?.code || err?.name || 'ENET';
      if (attempt <= retries && !/Abort|Timeout/i.test(String(code))) { await sleep(700 * attempt); continue; }
      const msg = /Timeout|Abort/i.test(String(code)) ? `timeout after ${timeoutMs} ms` : `network error (${code})`;
      throw new UpstreamError(`${msg} contacting ${host}`, { host, url, code: String(code) });
    }
  }
}

export const fetchJson = async (url, opts) => (await fetchUp(url, { ...opts, as: 'json' })).data;
export const fetchText = async (url, opts) => (await fetchUp(url, { ...opts, as: 'text' })).data;
export const fetchBuffer = async (url, opts) => (await fetchUp(url, { ...opts, as: 'buffer' })).data;
