// Event engine: runs the detectors on their schedule, keeps one open event per (detector, subject), closes events
// that are no longer detected and announces new ones over SSE. Events live in the `event` table (migration 2 + 6).
// A detector whose current data are unavailable or only stale fails its run: its open events stay as they were
// (their last confirmation time shows the age) — stale data never create or confirm an event.
import { kvGet, kvSet } from '../lib/db.mjs';
import { DETECTORS } from './detectors.mjs';

const STALE = new Set(['OFFLINE', 'UNAVAILABLE']);

export class EventEngine {
  constructor(app, detectors = DETECTORS) {
    this.app = app;
    this.detectors = detectors;
    this.state = new Map(detectors.map((d) => [d.id, { lastRun: null, lastOk: null, ok: null, error: null, ms: null, found: 0, notes: [], running: false }]));
    this.timers = [];
    const db = app.db;
    this.sql = {
      open: db.prepare(`SELECT id, data, first_seen FROM event WHERE kind = ? AND json_extract(data, '$.active') = 1`),
      insert: db.prepare('INSERT INTO event(id, ts, category, kind, title, body, lat, lon, region, relevance, first_seen, last_seen, data) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)'),
      update: db.prepare('UPDATE event SET ts=?, title=?, body=?, lat=?, lon=?, region=?, relevance=?, last_seen=?, data=? WHERE id=?'),
      close: db.prepare(`UPDATE event SET data = json_set(data, '$.active', 0, '$.endedAt', ?) WHERE id = ?`),
      list: db.prepare('SELECT * FROM event WHERE last_seen >= ? ORDER BY last_seen DESC LIMIT ?'),
      get: db.prepare('SELECT * FROM event WHERE id = ?'),
    };
  }

  start({ firstDelayMs = 20_000, staggerMs = 15_000 } = {}) {
    this.detectors.forEach((d, i) => {
      const t0 = setTimeout(() => {
        this.run(d.id);
        const t = setInterval(() => this.run(d.id), d.everyMs);
        t.unref?.(); this.timers.push(t);
      }, firstDelayMs + i * staggerMs);
      t0.unref?.(); this.timers.push(t0);
    });
  }

  stop() { for (const t of this.timers) { clearTimeout(t); clearInterval(t); } this.timers = []; }

  /** context handed to a detector run */
  #ctx(d, notes) {
    const { hub, db } = this.app;
    const now = Date.now();
    return {
      now,
      note: (s) => notes.push(String(s)),
      async data(id, params = {}, { stale = false } = {}) {
        const r = await hub.value(id, params);
        if (!stale && STALE.has(r.meta?.status)) {
          const err = new Error(`Quelle ${id} derzeit nicht aktuell verfügbar (${r.meta.status}${r.meta.error ? `: ${r.meta.error}` : ''})`);
          err.stale = true; throw err;
        }
        return r;
      },
      async baseline(key, maxAgeMs, compute) {
        const k = `events:baseline:${key}`;
        const b = kvGet(db, k);
        if (b && now - b.at < maxAgeMs) return b.v;
        try {
          const v = await compute();
          kvSet(db, k, { at: now, v });
          return v;
        } catch (e) {
          if (b) { notes.push(`Vergleichsbasis nicht erneuert (${e.message}); verwendet wird die vom ${new Date(b.at).toISOString().slice(0, 10)}`); return b.v; }
          throw e;
        }
      },
    };
  }

  async run(id) {
    const d = this.detectors.find((q) => q.id === id);
    if (!d) throw new Error(`unknown detector ${id}`);
    const st = this.state.get(id);
    if (st.running) return st;
    st.running = true;
    const t0 = Date.now(), notes = [];
    try {
      const findings = await d.run(this.#ctx(d, notes));
      this.#apply(d, findings, Date.now());
      Object.assign(st, { ok: true, error: null, lastOk: Date.now(), found: findings.length });
    } catch (e) {
      Object.assign(st, { ok: false, error: e.message });
      this.app.log?.warn?.(`Ereignisdetektor ${id}: ${e.message}`);
    } finally {
      Object.assign(st, { running: false, lastRun: t0, ms: Date.now() - t0, notes });
    }
    return st;
  }

  async runAll() { for (const d of this.detectors) await this.run(d.id); }

  #apply(d, findings, now) {
    const open = new Map(this.sql.open.all(d.id).map((r) => [JSON.parse(r.data).subject, r]));
    const seen = new Set();
    for (const f of findings) {
      seen.add(f.subject);
      const { subject, ts, title, body, lat, lon, region, relevance, ...rest } = f;
      const prev = open.get(subject);
      const data = JSON.stringify({ ...rest, subject, detector: d.id, active: 1 });
      const rel = Math.round(Math.max(0, Math.min(1, relevance ?? 0)) * 100) / 100;
      if (prev) {
        this.sql.update.run(ts ?? now, title, body, lat ?? null, lon ?? null, region ?? null, rel, now, data, prev.id);
      } else {
        const eid = `${d.id}:${subject}:${new Date(now).toISOString().slice(0, 16).replace(/[-:T]/g, '')}`;
        this.sql.insert.run(eid, ts ?? now, d.category, d.id, title, body, lat ?? null, lon ?? null, region ?? null, rel, now, now, data);
        this.app.sse?.send('anomaly', { id: eid, title, titleEn: rest.titleEn, category: d.category, relevance: rel, lat: lat ?? null, lon: lon ?? null });
      }
    }
    for (const [subject, r] of open) if (!seen.has(subject)) this.sql.close.run(now, r.id);
  }

  static row(r) {
    let d = {};
    try { d = JSON.parse(r.data || '{}'); } catch {}
    return { id: r.id, ts: r.ts, category: r.category, kind: r.kind, title: r.title, body: r.body, lat: r.lat, lon: r.lon, region: r.region,
      relevance: r.relevance, firstSeen: r.first_seen, lastSeen: r.last_seen, ...d, active: !!d.active };
  }

  list({ days = 14, limit = 300, active = false } = {}) {
    const rows = this.sql.list.all(Date.now() - days * 864e5, limit * 2).map(EventEngine.row);
    return (active ? rows.filter((e) => e.active) : rows)
      .sort((a, b) => (b.active - a.active) || (b.relevance - a.relevance) || (b.lastSeen - a.lastSeen)).slice(0, limit);
  }

  get(id) { const r = this.sql.get.get(id); return r ? EventEngine.row(r) : null; }

  describe() {
    return this.detectors.map((d) => {
      const s = this.state.get(d.id);
      return { id: d.id, category: d.category, name: d.name, method: d.method, datasets: d.datasets, everyMs: d.everyMs,
        lastRun: s.lastRun, lastOk: s.lastOk, ok: s.ok, error: s.error, ms: s.ms, found: s.found, notes: s.notes, running: s.running };
    });
  }
}
