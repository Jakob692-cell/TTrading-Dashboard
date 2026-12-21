// DataHub — the single gateway between upstream sources and the rest of ATLAS.
// Responsibilities: dataset registry, caching (memory + SQLite), stale-while-revalidate,
// honest status reporting (LIVE / DELAYED / ... / OFFLINE / UNAVAILABLE), health history, background refresh.
import zlib from 'node:zlib';
import { fetchUp, fetchJson, fetchText, fetchBuffer, UpstreamError, setHostPolicy } from '../lib/fetcher.mjs';
import { declareConfig } from './config.mjs';

/** Nominal data status of a dataset when everything works. */
export const NOMINAL = ['LIVE', 'DELAYED', 'PERIODIC', 'HISTORICAL', 'ESTIMATED', 'FORECAST'];

const MEM_MAX_ENTRIES = 400;
const MEM_MAX_BYTES = 700 * 1024 * 1024;

export class DataHub {
  /** @param {{db: import('node:sqlite').DatabaseSync, log: any, config: any}} deps */
  constructor({ db, log, config }) {
    this.db = db; this.log = log; this.config = config;
    this.sources = new Map();
    this.datasets = new Map();
    this.mem = new Map(); // key -> entry
    this.memBytes = 0;
    this.inflight = new Map();
    this.state = new Map(); // key -> {lastOk, lastFail, lastError, lastMs, hot}
    this.listeners = new Set();
    this.stmt = {
      get: db.prepare('SELECT fetched_at, encoding, body, meta FROM cache WHERE key = ?'),
      put: db.prepare('INSERT INTO cache(key, fetched_at, encoding, body, meta) VALUES(?,?,?,?,?) ON CONFLICT(key) DO UPDATE SET fetched_at=excluded.fetched_at, encoding=excluded.encoding, body=excluded.body, meta=excluded.meta'),
      health: db.prepare('INSERT INTO source_health(dataset, ts, ok, ms, bytes, error) VALUES(?,?,?,?,?,?)'),
    };
    this.ctx = {
      fetchUp, fetchJson, fetchText, fetchBuffer, db, log, config,
      hub: this,
      /** read another dataset's parsed value from inside a loader */
      dataset: (id, params) => this.value(id, params),
    };
  }

  registerSource(mod) {
    const s = mod.source;
    if (!s?.id) throw new Error('source module without source.id');
    if (this.sources.has(s.id)) throw new Error(`duplicate source id ${s.id}`);
    this.sources.set(s.id, s);
    for (const [host, policy] of Object.entries(s.hosts ?? {})) setHostPolicy(host, policy);
    declareConfig(s.config);
    for (const d of mod.datasets ?? []) {
      if (this.datasets.has(d.id)) throw new Error(`duplicate dataset id ${d.id}`);
      if (!NOMINAL.includes(d.nominal)) throw new Error(`dataset ${d.id}: invalid nominal status ${d.nominal}`);
      this.datasets.set(d.id, { staleOkMs: 30 * 24 * 3600e3, softWaitMs: 4000, persist: true, ...d, source: s.id });
    }
  }

  /** canonical cache key for a dataset + params */
  key(ds, params) {
    const names = Object.keys(ds.params ?? {}).sort();
    const parts = names.map((n) => `${n}=${params[n]}`);
    return parts.length ? `${ds.id}?${parts.join('&')}` : ds.id;
  }

  /** validate & default request params against the dataset's declaration */
  normalizeParams(ds, raw = {}) {
    const out = {};
    for (const [name, spec] of Object.entries(ds.params ?? {})) {
      let v = raw[name];
      if (v === undefined || v === null || v === '') v = spec.default;
      if (v === undefined) throw new HubError(400, `missing parameter "${name}"`);
      v = String(v);
      if (spec.enum && !spec.enum.includes(v)) throw new HubError(400, `parameter "${name}" must be one of ${spec.enum.join(', ')}`);
      if (spec.pattern && !spec.pattern.test(v)) throw new HubError(400, `parameter "${name}" has an invalid format`);
      if (spec.type === 'number') {
        const n = Number(v);
        if (!Number.isFinite(n)) throw new HubError(400, `parameter "${name}" must be a number`);
        if (spec.min !== undefined && n < spec.min) throw new HubError(400, `parameter "${name}" below minimum ${spec.min}`);
        if (spec.max !== undefined && n > spec.max) throw new HubError(400, `parameter "${name}" above maximum ${spec.max}`);
        v = spec.round ? String(Math.round(n / spec.round) * spec.round) : String(n);
      }
      if (v.length > 400) throw new HubError(400, `parameter "${name}" too long`);
      out[name] = v;
    }
    return out;
  }

  #loadEntry(key) {
    let e = this.mem.get(key);
    if (e) { this.mem.delete(key); this.mem.set(key, e); return e; } // LRU touch
    const row = this.stmt.get.get(key);
    if (!row) return null;
    let buf = Buffer.from(row.body);
    if (row.encoding.endsWith('.gz')) buf = zlib.gunzipSync(buf);
    e = { fetchedAt: row.fetched_at, binary: row.encoding.startsWith('bin'), buf, info: row.meta ? JSON.parse(row.meta) : {} };
    this.#memPut(key, e);
    return e;
  }

  #memPut(key, e) {
    const old = this.mem.get(key);
    if (old) { this.memBytes -= old.buf.length; this.mem.delete(key); }
    this.mem.set(key, e);
    this.memBytes += e.buf.length;
    while ((this.mem.size > MEM_MAX_ENTRIES || this.memBytes > MEM_MAX_BYTES) && this.mem.size > 1) {
      const [k, v] = this.mem.entries().next().value;
      this.mem.delete(k); this.memBytes -= v.buf.length;
    }
  }

  #store(ds, key, result) {
    const binary = Buffer.isBuffer(result.data);
    const buf = binary ? result.data : Buffer.from(JSON.stringify(result.data));
    const info = { dataTime: result.dataTime ?? null, count: result.count ?? null, note: result.note ?? null, extra: result.extra ?? null };
    const e = { fetchedAt: Date.now(), binary, buf, info, value: binary ? undefined : result.data };
    this.#memPut(key, e);
    if (ds.persist) {
      const gz = buf.length > 2048;
      this.stmt.put.run(key, e.fetchedAt, (binary ? 'bin' : 'json') + (gz ? '.gz' : ''), gz ? zlib.gzipSync(buf, { level: 4 }) : buf, JSON.stringify(info));
    }
    return e;
  }

  #refresh(ds, key, params, prev) {
    let p = this.inflight.get(key);
    if (p) return p;
    const st = this.#st(key);
    const t0 = Date.now();
    p = (async () => {
      try {
        // an entry read back from SQLite carries only its bytes: adapters that build on their previous result get it parsed
        if (prev && !prev.binary && prev.value === undefined) { try { prev.value = JSON.parse(prev.buf.toString('utf8')); } catch { prev.value = null; } }
        const result = await ds.load(this.ctx, params, prev?.value ?? null);
        if (!result || result.data === undefined) throw new Error('adapter returned no data');
        const e = this.#store(ds, key, result);
        st.lastOk = Date.now(); st.lastError = null; st.lastMs = Date.now() - t0; st.failStreak = 0;
        this.stmt.health.run(key, Date.now(), 1, st.lastMs, e.buf.length, null);
        this.#emit({ type: 'dataset', dataset: ds.id, key, fetchedAt: e.fetchedAt });
        return { ok: true, entry: e };
      } catch (err) {
        const msg = err instanceof UpstreamError || err instanceof HubError ? err.message : `adapter error: ${err?.message ?? err}`;
        st.lastFail = Date.now(); st.lastError = msg; st.lastMs = Date.now() - t0; st.failStreak = (st.failStreak ?? 0) + 1;
        try { this.stmt.health.run(key, Date.now(), 0, st.lastMs, 0, msg.slice(0, 300)); } catch {}
        if (!(err instanceof UpstreamError)) this.log.warn(`[hub] ${key}: ${msg}`);
        return { ok: false, error: msg };
      } finally {
        this.inflight.delete(key);
      }
    })();
    this.inflight.set(key, p);
    return p;
  }

  #st(key) {
    let s = this.state.get(key);
    if (!s) { s = { lastOk: 0, lastFail: 0, lastError: null, lastMs: 0, lastAccess: 0, failStreak: 0 }; this.state.set(key, s); }
    return s;
  }

  #emit(ev) { for (const l of this.listeners) { try { l(ev); } catch {} } }
  onEvent(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  /**
   * Get a dataset. Never fabricates data: on upstream failure returns cached data flagged stale/OFFLINE,
   * or throws HubError(503) when nothing was ever fetched.
   * @returns {Promise<{entry:any, meta:any}>}
   */
  async get(id, rawParams = {}, { background = false } = {}) {
    const ds = this.datasets.get(id);
    if (!ds) throw new HubError(404, `unknown dataset "${id}"`);
    const params = this.normalizeParams(ds, rawParams);
    const key = this.key(ds, params);
    const st = this.#st(key);
    if (!background) st.lastAccess = Date.now();
    st.params = params; st.dataset = id;
    const now = Date.now();
    let entry = this.#loadEntry(key);
    let stale = false, revalidating = false, error = null;
    const backoffMs = Math.min(15 * 60e3, 15e3 * 2 ** Math.min(6, (st.failStreak ?? 0)));
    const inBackoff = st.failStreak > 0 && now - st.lastFail < backoffMs;
    if (!entry || now - entry.fetchedAt > ds.ttlMs) {
      if (entry && inBackoff) {
        stale = true; error = st.lastError;
      } else {
        const p = this.#refresh(ds, key, params, entry);
        if (entry) {
          const r = await Promise.race([p, new Promise((res) => setTimeout(() => res(null), ds.softWaitMs))]);
          if (r === null) { stale = true; revalidating = true; }
          else if (r.ok) entry = r.entry;
          else { stale = true; error = r.error; }
        } else {
          const r = await p;
          if (!r.ok) throw new HubError(503, r.error, { dataset: id, status: 'UNAVAILABLE' });
          entry = r.entry;
        }
      }
    }
    const tooOld = now - entry.fetchedAt > ds.staleOkMs;
    if (stale && error && tooOld) throw new HubError(503, `${error} (cached copy older than allowed)`, { dataset: id, status: 'UNAVAILABLE' });
    return { entry, meta: this.#meta(ds, key, entry, { stale, revalidating, error }) };
  }

  #meta(ds, key, entry, { stale, revalidating, error }) {
    const src = this.sources.get(ds.source);
    const failed = stale && !!error;
    return {
      dataset: ds.id,
      key,
      source: ds.source,
      sourceName: src.name,
      sourceUrl: ds.sourceUrl ?? src.homepage,
      license: ds.license ?? src.license,
      attribution: ds.attribution ?? src.attribution ?? src.name,
      nominal: ds.nominal,
      status: failed ? 'OFFLINE' : ds.nominal,
      fetchedAt: entry.fetchedAt,
      dataTime: entry.info?.dataTime ?? null,
      count: entry.info?.count ?? null,
      note: entry.info?.note ?? ds.note ?? null,
      extra: entry.info?.extra ?? null,
      ttlMs: ds.ttlMs,
      stale, revalidating,
      error: error ?? null,
      unit: ds.unit ?? null,
    };
  }

  /** parsed JS value of a JSON dataset (for server-side consumers) */
  async value(id, params = {}, opts = {}) {
    const { entry, meta } = await this.get(id, params, { background: true, ...opts });
    if (entry.binary) return { value: entry.buf, meta };
    if (entry.value === undefined) entry.value = JSON.parse(entry.buf.toString('utf8'));
    return { value: entry.value, meta };
  }

  /** peek at cache without triggering a fetch */
  peek(id, rawParams = {}) {
    const ds = this.datasets.get(id);
    if (!ds) return null;
    const params = this.normalizeParams(ds, rawParams);
    const key = this.key(ds, params);
    const entry = this.#loadEntry(key);
    if (!entry) return null;
    if (!entry.binary && entry.value === undefined) entry.value = JSON.parse(entry.buf.toString('utf8'));
    const st = this.#st(key);
    return { value: entry.binary ? entry.buf : entry.value, meta: this.#meta(ds, key, entry, { stale: Date.now() - entry.fetchedAt > ds.ttlMs, revalidating: false, error: st.lastError }) };
  }

  /** dataset descriptors + live status for the registry UI */
  describe() {
    const out = [];
    for (const ds of this.datasets.values()) {
      const keys = [...this.state.entries()].filter(([, s]) => s.dataset === ds.id);
      let lastOk = 0, lastFail = 0, lastError = null, lastMs = 0;
      for (const [, s] of keys) {
        if (s.lastOk > lastOk) { lastOk = s.lastOk; lastMs = s.lastMs; }
        if (s.lastFail > lastFail) { lastFail = s.lastFail; lastError = s.lastError; }
      }
      const everOk = this.db.prepare('SELECT MAX(ts) AS t FROM source_health WHERE ok = 1 AND (dataset = ? OR dataset LIKE ?)').get(ds.id, ds.id + '?%')?.t ?? 0;
      lastOk = Math.max(lastOk, everOk);
      let status;
      if (!lastOk && !lastFail) status = 'UNTESTED';
      else if (lastFail > lastOk) status = lastOk ? 'OFFLINE' : 'UNAVAILABLE';
      else status = ds.nominal;
      out.push({
        id: ds.id, source: ds.source, title: ds.title ?? ds.id, nominal: ds.nominal, status,
        ttlMs: ds.ttlMs, lastOk: lastOk || null, lastFail: lastFail || null, lastError: lastFail > lastOk ? lastError : null, lastMs,
        params: Object.fromEntries(Object.entries(ds.params ?? {}).map(([k, v]) => [k, { default: v.default, enum: v.enum }])),
        unit: ds.unit ?? null, note: ds.note ?? null,
      });
    }
    return out;
  }

  /** Background refresh loop: keeps "always" datasets and recently requested ("hot") datasets fresh. */
  startScheduler() {
    const tick = async () => {
      const now = Date.now();
      for (const ds of this.datasets.values()) {
        if (ds.always) {
          const params = this.normalizeParams(ds, ds.alwaysParams ?? {});
          const key = this.key(ds, params);
          const e = this.mem.get(key) ?? this.#loadEntry(key);
          if (!e || now - e.fetchedAt > (ds.refreshMs ?? ds.ttlMs)) this.get(ds.id, params, { background: true }).catch(() => {});
        }
      }
      for (const [key, st] of this.state) {
        if (!st.dataset || !st.params) continue;
        const ds = this.datasets.get(st.dataset);
        if (!ds?.refreshMs || ds.always) continue;
        if (now - st.lastAccess > Math.max(3 * ds.refreshMs, 120e3)) continue; // nobody is watching
        const e = this.mem.get(key);
        if (!e || now - e.fetchedAt > ds.refreshMs) this.get(ds.id, st.params, { background: true }).catch(() => {});
      }
    };
    this.timer = setInterval(() => tick().catch((e) => this.log.warn('[hub] scheduler: ' + e.message)), 10_000);
    this.timer.unref?.();
    this.prune = setInterval(() => {
      try { this.db.prepare('DELETE FROM source_health WHERE ts < ?').run(Date.now() - 14 * 24 * 3600e3); } catch {}
    }, 3600e3);
    this.prune.unref?.();
    setTimeout(() => tick().catch(() => {}), 1500).unref?.();
  }

  stop() { clearInterval(this.timer); clearInterval(this.prune); }
}

export class HubError extends Error {
  constructor(status, message, extra = {}) { super(message); this.name = 'HubError'; this.status = status; this.extra = extra; }
}
