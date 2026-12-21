// Cache management (window "Einstellungen" → "Zwischenspeicher"): what the local server keeps of each dataset, and
// clearing it. The cache holds the last good answer of every source request (SQLite table `cache`, plus a bounded copy
// in memory). It is what lets ATLAS show a source's last state, marked OFFLINE, while the source is down, and what
// avoids asking a source again within its update interval. Clearing removes stored copies only: the next request asks
// the source again, and until it answers, a cleared dataset has no fallback copy (the window says so before clearing).
// The table also holds the country indicator series (dataset indicator.series) and the historical queries the Event
// Engine compares against (e.g. usgs.quakes.query): clearing everything means fetching those again too. Not touched:
// the findings already detected (table event), research entries and documents, investigations, settings (table kv).
//
//   GET    /api/cache              → { datasets: [...], total: {...} }
//   DELETE /api/cache/:dataset     → { dataset, removed, bytes, memRemoved }   one dataset (all parameter variants)
//   DELETE /api/cache              → { removed, bytes, memRemoved, dbBytesBefore, dbBytesAfter }   everything, then VACUUM
import { statSync } from 'node:fs';
import path from 'node:path';
import { sendJson, HttpError } from '../lib/http.mjs';

const ID = /^[\w.-]{1,80}$/;
const datasetOf = (key) => key.split('?')[0];
const likeEscape = (s) => s.replace(/[\\%_]/g, (c) => '\\' + c);

export function register(app) {
  const { router, hub, db } = app;
  const dbFile = path.join(app.DATA_DIR, 'atlas.sqlite');
  const fileBytes = () => { let n = 0; for (const f of [dbFile, dbFile + '-wal']) { try { n += statSync(f).size; } catch {} } return n; };
  const rows = db.prepare('SELECT key, fetched_at AS t, length(body) AS bytes FROM cache');
  const delOne = db.prepare("DELETE FROM cache WHERE key = ? OR key LIKE ? ESCAPE '\\'");
  const sumOne = db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(length(body)), 0) AS bytes FROM cache WHERE key = ? OR key LIKE ? ESCAPE '\\'");

  /** drops the in-memory copies of one dataset (or all when id is null); returns how many */
  const dropMem = (id) => {
    let n = 0;
    for (const [k, e] of [...hub.mem]) {
      if (id && datasetOf(k) !== id) continue;
      hub.mem.delete(k); hub.memBytes -= e.buf?.length ?? 0; n++;
    }
    if (!id) hub.memBytes = 0;
    return n;
  };

  router.get('/api/cache', ({ res }) => {
    const by = new Map();
    const row = (id) => {
      let r = by.get(id);
      if (!r) {
        const ds = hub.datasets.get(id);
        const src = ds ? hub.sources.get(ds.source) : null;
        r = { dataset: id, title: ds?.title ?? null, source: ds?.source ?? null, sourceName: src?.name ?? null, known: !!ds,
          staleOkDays: ds ? Math.round(ds.staleOkMs / 86400e3) : null, persist: ds ? ds.persist !== false : null,
          entries: 0, bytes: 0, oldest: null, newest: null, memEntries: 0, memBytes: 0 };
        by.set(id, r);
      }
      return r;
    };
    for (const x of rows.all()) {
      const r = row(datasetOf(x.key));
      r.entries++; r.bytes += Number(x.bytes) || 0;
      r.oldest = r.oldest === null ? x.t : Math.min(r.oldest, x.t);
      r.newest = r.newest === null ? x.t : Math.max(r.newest, x.t);
    }
    for (const [k, e] of hub.mem) {
      const r = row(datasetOf(k));
      r.memEntries++; r.memBytes += e.buf?.length ?? 0;
      if (!r.entries) { r.oldest = r.oldest === null ? e.fetchedAt : Math.min(r.oldest, e.fetchedAt); r.newest = Math.max(r.newest ?? 0, e.fetchedAt); }
    }
    const datasets = [...by.values()].sort((a, b) => b.bytes + b.memBytes - (a.bytes + a.memBytes) || a.dataset.localeCompare(b.dataset));
    const total = datasets.reduce((t, r) => ({ entries: t.entries + r.entries, bytes: t.bytes + r.bytes, memEntries: t.memEntries + r.memEntries, memBytes: t.memBytes + r.memBytes }),
      { entries: 0, bytes: 0, memEntries: 0, memBytes: 0 });
    sendJson(res, 200, { datasets, total: { ...total, dbFileBytes: fileBytes(), datasetsDefined: hub.datasets.size }, now: Date.now() });
  });

  router.delete('/api/cache/:dataset', ({ res, params }) => {
    const id = String(params.dataset ?? '');
    if (!ID.test(id)) throw new HttpError(400, 'invalid dataset id');
    const like = likeEscape(id) + '?%';
    const before = sumOne.get(id, like);
    const memHas = [...hub.mem.keys()].some((k) => datasetOf(k) === id);
    if (!hub.datasets.has(id) && !Number(before.n) && !memHas) throw new HttpError(404, `nothing cached for "${id}"`);
    delOne.run(id, like);
    const memRemoved = dropMem(id);
    app.log.info(`[cache] ${id}: ${before.n} gespeicherte Antworten gelöscht (${before.bytes} Bytes), ${memRemoved} im Speicher`);
    sendJson(res, 200, { dataset: id, removed: Number(before.n), bytes: Number(before.bytes), memRemoved });
  });

  router.delete('/api/cache', ({ res }) => {
    const before = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(length(body)), 0) AS bytes FROM cache').get();
    const dbBytesBefore = fileBytes();
    db.exec('DELETE FROM cache');
    const memRemoved = dropMem(null);
    // give the space back to the file system (the database otherwise keeps its size). Order matters in WAL mode: VACUUM
    // writes the compacted database into the WAL; only the checkpoint after it copies that back and truncates the main
    // file. Checkpointing first (as before 21.12.2026) left the file at full size plus a WAL of the new size.
    try { db.exec('VACUUM; PRAGMA wal_checkpoint(TRUNCATE);'); } catch (e) { app.log.warn(`[cache] VACUUM: ${e?.message ?? e}`); }
    app.log.info(`[cache] alle ${before.n} gespeicherten Antworten gelöscht (${before.bytes} Bytes), ${memRemoved} im Speicher`);
    sendJson(res, 200, { removed: Number(before.n), bytes: Number(before.bytes), memRemoved, dbBytesBefore, dbBytesAfter: fileBytes() });
  });
}
