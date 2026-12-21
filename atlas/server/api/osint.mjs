// HTTP interface of the public-intelligence extension (docs/dev/OSINT_SPEC.md §5).
import { randomBytes } from 'node:crypto';
import { fetchUp, fetchJson, fetchText, setHostPolicy } from '../lib/fetcher.mjs';
import { sendJson, readJson, HttpError } from '../lib/http.mjs';
import { declareConfig } from '../core/config.mjs';
import { tx } from '../lib/db.mjs';
import { EntityStore, ENTITY_TYPES, RELATION_TYPES, VERIFICATION } from '../osint/store.mjs';
import { loadConnectors, checkHits, checkBundle } from '../osint/index.mjs';

const WATCH_EVERY = 24 * 3600e3;
const id = (p) => p + randomBytes(6).toString('hex');
const list = (v) => (typeof v === 'string' && v ? v.split(',').map((s) => s.trim()).filter(Boolean) : null);
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what}: keine Antwort nach ${Math.round(ms / 1000)} s`)), ms).unref?.())]);

export async function register(app) {
  const { router, db, log, config } = app;
  const store = new EntityStore(db, log);
  const connectors = await loadConnectors(log);
  const byId = new Map(connectors.map((c) => [c.id, c]));
  for (const c of connectors) { for (const [h, pol] of Object.entries(c.hosts ?? {})) setHostPolicy(h, pol); declareConfig(c.config); }
  const ctx = { fetchUp, fetchJson, fetchText, config, log };
  app.osint = { store, connectors };
  const need = (cid) => { const c = byId.get(cid); if (!c) throw new HttpError(404, `unknown connector "${cid}"`); return c; };
  const entity = (eid) => { const e = store.get(eid); if (!e) throw new HttpError(404, 'unknown entity'); return e; };
  const health = new Map(); // connector id → {lastOk, lastFail, error}
  const mark = (cid, err) => { const h = health.get(cid) ?? {}; if (err) { h.lastFail = Date.now(); h.error = String(err.message ?? err).slice(0, 200); } else { h.lastOk = Date.now(); h.error = null; } health.set(cid, h); };

  router.get('/api/osint/connectors', ({ res }) => sendJson(res, 200, {
    types: ENTITY_TYPES, relationTypes: RELATION_TYPES, verification: VERIFICATION,
    connectors: connectors.map((c) => ({
      id: c.id, name: c.name, homepage: c.homepage, license: c.license, attribution: c.attribution ?? c.name, access: c.access, types: c.types, schemes: c.schemes ?? [],
      personal: !!c.personal, note: c.note ?? null, search: typeof c.search === 'function', expand: c.expands ?? [], needs: c.needs ?? null,
      ready: typeof c.ready === 'function' ? !!c.ready(ctx) : true, ...(health.get(c.id) ?? {}),
    })),
  }));

  // ---- search over the local store and all live sources ----------------------------------------------------------
  const searchCache = new Map();
  router.get('/api/osint/search', async ({ res, query }) => {
    const q = String(query.q ?? '').trim();
    if (q.length < 2) throw new HttpError(400, 'q: at least two characters');
    const types = list(query.types), sources = list(query.sources), limit = Math.max(1, Math.min(25, Number(query.limit) || 10));
    const local = store.search(q, { types, limit: 20 });
    const live = connectors.filter((c) => c.access === 'api' && typeof c.search === 'function' && (!sources || sources.includes(c.id))
      && (!types || c.types.some((t) => types.includes(t))) && (typeof c.ready !== 'function' || c.ready(ctx)));
    const remote = query.local === '1' ? [] : await Promise.all(live.map(async (c) => {
      const key = `${c.id}|${q.toLowerCase()}|${types?.join(',') ?? ''}|${limit}`;
      const hit = searchCache.get(key);
      if (hit && Date.now() - hit.at < 10 * 60e3) return hit.v;
      try {
        const { ok, problems } = checkHits(c, await withTimeout(c.search(ctx, q, { limit, types }), c.searchTimeoutMs ?? 20_000, c.name));
        if (problems.length) log.warn(`Recherche ${c.id}: ${problems.length} Treffer verworfen (${problems[0]})`);
        const v = { source: c.id, hits: ok.map((h) => ({ ...h, id: store.byXref(h.ref.scheme, h.ref.value) })) };
        mark(c.id, null);
        if (searchCache.size > 500) searchCache.clear();
        searchCache.set(key, { at: Date.now(), v });
        return v;
      } catch (e) { mark(c.id, e); return { source: c.id, hits: [], error: String(e?.message ?? e).slice(0, 200) }; }
    }));
    const links = [];
    for (const c of connectors) {
      if (typeof c.links !== 'function' || (sources && !sources.includes(c.id))) continue;
      try { for (const l of c.links(q) ?? []) if (l?.url && l.label) links.push({ source: c.id, label: l.label, url: l.url, note: l.note ?? null }); } catch { /* a link builder must never break the search */ }
    }
    sendJson(res, 200, { q, local, remote, links });
  });

  async function importRef(c, ref, what) {
    if (!ref?.scheme || ref.value === undefined) throw new HttpError(400, 'ref: {scheme, value}');
    const fn = what ? c.expand : c.fetch;
    if (typeof fn !== 'function') throw new HttpError(400, `${c.id}: ${what ? 'expand' : 'fetch'} not supported`);
    let b;
    try { b = await withTimeout(what ? c.expand(ctx, ref, what) : c.fetch(ctx, ref), 45_000, c.name); mark(c.id, null); }
    catch (e) { mark(c.id, e); throw new HttpError(502, `${c.name}: ${String(e?.message ?? e).slice(0, 240)}`); }
    if (!b) throw new HttpError(404, `${c.name}: kein Eintrag zu ${ref.scheme} ${ref.value}`);
    b.source = c.id; b.retrievedAt ??= Date.now(); if (what) b.scope = `expand:${what}`;
    const problems = checkBundle(b);
    if (problems.length) log.warn(`Recherche ${c.id}: Bündel mit Mängeln (${problems.slice(0, 3).join(' | ')})`);
    return store.upsertBundle(b);
  }

  router.post('/api/osint/import', async ({ req, res }) => {
    const body = await readJson(req, 64 * 1024);
    const r = await importRef(need(body.source), body.ref);
    sendJson(res, 200, r);
  });

  router.get('/api/osint/entity/:id', ({ res, params }) => sendJson(res, 200, entity(params.id)));

  /** re-read an entity from every connector that knows one of its identifiers */
  async function refresh(eid) {
    const e = entity(eid), done = [], errors = [];
    for (const x of e.xrefs) {
      for (const c of connectors) {
        if (c.access !== 'api' || typeof c.fetch !== 'function' || !c.schemes?.includes(x.scheme)) continue;
        if (typeof c.ready === 'function' && !c.ready(ctx)) continue;
        try { await importRef(c, x); done.push(c.id); } catch (err) { errors.push(`${c.id}: ${err.message}`); }
      }
    }
    return { done, errors };
  }
  router.post('/api/osint/entity/:id/refresh', async ({ res, params }) => { const r = await refresh(params.id); sendJson(res, 200, { ...r, entity: entity(params.id) }); });

  router.post('/api/osint/entity/:id/expand', async ({ req, res, params }) => {
    const body = await readJson(req, 64 * 1024);
    const e = entity(params.id), c = need(body.source);
    const x = e.xrefs.find((r) => c.schemes?.includes(r.scheme));
    if (!x) throw new HttpError(400, `${c.name} kennt keine Kennung dieses Eintrags`);
    await importRef(c, x, String(body.what ?? 'children'));
    sendJson(res, 200, entity(params.id));
  });

  router.post('/api/osint/entity/:id/note', async ({ req, res, params }) => {
    const body = await readJson(req, 64 * 1024);
    try { store.note(params.id, body.text); } catch (e) { throw new HttpError(400, e.message); }
    sendJson(res, 200, entity(params.id));
  });
  router.delete('/api/osint/entity/:id/fact/:fact', ({ res, params }) => sendJson(res, 200, { removed: store.removeFact(params.id, params.fact) }));
  router.delete('/api/osint/entity/:id', ({ res, params }) => sendJson(res, 200, { removed: store.remove(params.id) }));

  router.get('/api/osint/graph', ({ res, query }) => {
    const ids = list(query.ids) ?? [];
    if (!ids.length) throw new HttpError(400, 'ids required');
    sendJson(res, 200, store.graph(ids, { depth: Number(query.depth ?? 1), types: list(query.types), at: /^\d{4}-\d{2}-\d{2}$/.test(query.at ?? '') ? query.at : null, verification: list(query.verification) }));
  });
  router.get('/api/osint/path', ({ res, query }) => sendJson(res, 200, store.path(String(query.from ?? ''), String(query.to ?? ''), Number(query.max ?? 4))));

  router.get('/api/osint/matches', ({ res, query }) => sendJson(res, 200, { matches: store.candidates(query.status === 'rejected' ? 'rejected' : 'open') }));
  router.post('/api/osint/matches', async ({ req, res }) => {
    const body = await readJson(req, 16 * 1024);
    try { sendJson(res, 200, store.decide(String(body.a), String(body.b), body.decision)); } catch (e) { throw new HttpError(400, e.message); }
  });

  router.get('/api/osint/stats', ({ res }) => sendJson(res, 200, store.stats()));

  // ---- investigation workspace -------------------------------------------------------------------------------------
  const q = (sql) => db.prepare(sql);
  const project = (pid) => { const p = q('SELECT * FROM project WHERE id = ?').get(pid); if (!p) throw new HttpError(404, 'unknown project'); return p; };
  const docBrief = (id) => { const d = q('SELECT id, title, kind, url, pages FROM doc WHERE id = ?').get(id); return d ? { id: d.id, title: d.title, kind: d.kind, url: d.url, pages: d.pages } : null; };
  const item = (r) => ({ id: r.id, kind: r.kind, ref: r.ref, title: r.title, body: r.body, data: JSON.parse(r.data || '{}'), createdAt: r.created_at, updatedAt: r.updated_at, ...(r.kind === 'entity' ? { entity: store.brief(r.ref) } : r.kind === 'document' ? { doc: docBrief(r.ref) } : {}) });
  const ITEM_KINDS = ['entity', 'note', 'source', 'view', 'graph', 'document'];

  router.get('/api/osint/projects', ({ res }) => sendJson(res, 200, {
    projects: q('SELECT p.*, (SELECT COUNT(*) FROM project_item i WHERE i.project_id = p.id) n FROM project p ORDER BY p.updated_at DESC').all()
      .map((p) => ({ id: p.id, name: p.name, descr: p.descr, createdAt: p.created_at, updatedAt: p.updated_at, items: p.n })),
  }));
  router.post('/api/osint/projects', async ({ req, res }) => {
    const b = await readJson(req, 16 * 1024), name = String(b.name ?? '').trim().slice(0, 160);
    if (!name) throw new HttpError(400, 'name required');
    const pid = id('p_'), now = Date.now();
    q('INSERT INTO project(id, name, descr, created_at, updated_at) VALUES(?,?,?,?,?)').run(pid, name, b.descr ? String(b.descr).slice(0, 2000) : null, now, now);
    sendJson(res, 200, { id: pid });
  });
  router.get('/api/osint/projects/:id', ({ res, params }) => {
    const p = project(params.id);
    sendJson(res, 200, { id: p.id, name: p.name, descr: p.descr, createdAt: p.created_at, updatedAt: p.updated_at, items: q('SELECT * FROM project_item WHERE project_id = ? ORDER BY created_at').all(p.id).map(item) });
  });
  router.put('/api/osint/projects/:id', async ({ req, res, params }) => {
    const p = project(params.id), b = await readJson(req, 16 * 1024);
    q('UPDATE project SET name = ?, descr = ?, updated_at = ? WHERE id = ?').run(String(b.name ?? p.name).trim().slice(0, 160) || p.name, b.descr === undefined ? p.descr : String(b.descr ?? '').slice(0, 2000), Date.now(), p.id);
    sendJson(res, 200, { ok: true });
  });
  router.delete('/api/osint/projects/:id', ({ res, params }) => sendJson(res, 200, { removed: q('DELETE FROM project WHERE id = ?').run(params.id).changes }));
  router.post('/api/osint/projects/:id/items', async ({ req, res, params }) => {
    const p = project(params.id), b = await readJson(req, 256 * 1024);
    if (!ITEM_KINDS.includes(b.kind)) throw new HttpError(400, `kind: ${ITEM_KINDS.join(' | ')}`);
    if (b.kind === 'entity' && !store.exists(String(b.ref))) throw new HttpError(400, 'unknown entity');
    if (b.kind === 'source' && !/^https?:\/\//.test(String(b.ref ?? ''))) throw new HttpError(400, 'source: ref must be a URL');
    if (b.kind === 'document' && !docBrief(String(b.ref ?? ''))) throw new HttpError(400, 'unknown document');
    if ((b.kind === 'entity' || b.kind === 'document') && q('SELECT 1 FROM project_item WHERE project_id = ? AND kind = ? AND ref = ?').get(p.id, b.kind, String(b.ref))) return sendJson(res, 200, { ok: true, duplicate: true });
    const iid = id('i_'), now = Date.now();
    const title = String(b.title ?? (b.kind === 'entity' ? store.brief(String(b.ref))?.name : b.kind === 'document' ? docBrief(String(b.ref))?.title : b.kind === 'source' ? b.ref : '') ?? '').trim().slice(0, 300) || b.kind;
    q('INSERT INTO project_item(id, project_id, kind, ref, title, body, data, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?,?)').run(iid, p.id, b.kind, b.ref ? String(b.ref).slice(0, 2000) : null, title, b.body ? String(b.body).slice(0, 20000) : null, JSON.stringify(b.data ?? {}).slice(0, 200000), now, now);
    q('UPDATE project SET updated_at = ? WHERE id = ?').run(now, p.id);
    sendJson(res, 200, { id: iid });
  });
  router.put('/api/osint/projects/:id/items/:item', async ({ req, res, params }) => {
    project(params.id); const b = await readJson(req, 256 * 1024);
    const r = q('SELECT * FROM project_item WHERE id = ? AND project_id = ?').get(params.item, params.id); if (!r) throw new HttpError(404, 'unknown item');
    q('UPDATE project_item SET title = ?, body = ?, updated_at = ? WHERE id = ?').run(String(b.title ?? r.title).slice(0, 300), b.body === undefined ? r.body : String(b.body ?? '').slice(0, 20000), Date.now(), r.id);
    sendJson(res, 200, { ok: true });
  });
  router.delete('/api/osint/projects/:id/items/:item', ({ res, params }) => sendJson(res, 200, { removed: q('DELETE FROM project_item WHERE id = ? AND project_id = ?').run(params.item, params.id).changes }));
  /** everything a printable research report needs, with full provenance */
  router.get('/api/osint/projects/:id/report', ({ res, params }) => {
    const p = project(params.id);
    const items = q('SELECT * FROM project_item WHERE project_id = ? ORDER BY created_at').all(p.id).map(item);
    const ents = items.filter((i) => i.kind === 'entity' && i.entity).map((i) => store.get(i.ref)).filter(Boolean);
    const ids = ents.map((e) => e.entity.id);
    sendJson(res, 200, {
      project: { id: p.id, name: p.name, descr: p.descr, createdAt: p.created_at, updatedAt: p.updated_at }, generatedAt: Date.now(), items, entities: ents,
      graph: ids.length ? store.graph(ids, { depth: 1, maxNodes: 150 }) : { nodes: [], edges: [] },
      sources: connectors.map((c) => ({ id: c.id, name: c.name, homepage: c.homepage, license: c.license })),
      notice: 'Alle Angaben stammen aus den genannten öffentlichen Quellen zum angegebenen Abrufzeitpunkt. Eine dargestellte Verbindung ist eine dokumentierte Tatsache und kein Hinweis auf ein Fehlverhalten.',
    });
  });

  // ---- watch list and change log -----------------------------------------------------------------------------------
  const diff = (before, after) => {
    const out = [];
    for (const k of new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])) {
      const a = (before?.[k]?.values ?? []).join(' | '), b = (after?.[k]?.values ?? []).join(' | ');
      if (a !== b) out.push({ field: k, before: a || null, after: b || null, source: (after?.[k] ?? before?.[k])?.source ?? null, url: (after?.[k] ?? before?.[k])?.url ?? null });
    }
    return out;
  };
  async function checkWatch(w) {
    if (w.kind !== 'entity' || !store.exists(w.ref)) return { changes: 0, errors: ['Eintrag nicht mehr vorhanden'] };
    const before = w.snapshot ? JSON.parse(w.snapshot) : store.snapshot(w.ref);
    const r = await refresh(w.ref);
    // nothing could be read: keep the old snapshot, do not report "no change"
    if (!r.done.length) { q('UPDATE watch SET last_checked = ? WHERE id = ?').run(Date.now(), w.id); return { changes: 0, errors: r.errors.length ? r.errors : ['keine Quelle erreichbar'] }; }
    const after = store.snapshot(w.ref), changes = diff(before, after), now = Date.now();
    tx(db, () => {
      for (const c of changes) q('INSERT INTO change_log(watch_id, ts, field, before, after, source, source_url) VALUES(?,?,?,?,?,?,?)').run(w.id, now, c.field, c.before, c.after, c.source, c.url);
      q('UPDATE watch SET last_checked = ?, snapshot = ? WHERE id = ?').run(now, JSON.stringify(after), w.id);
    });
    if (changes.length) app.sse?.send('osint.change', { watch: w.id, label: w.label, changes: changes.length, ts: now });
    return { changes: changes.length, errors: r.errors };
  }
  router.get('/api/osint/watches', ({ res }) => sendJson(res, 200, {
    watches: q('SELECT w.*, (SELECT COUNT(*) FROM change_log c WHERE c.watch_id = w.id) n FROM watch w ORDER BY w.created_at DESC').all()
      .map((w) => ({ id: w.id, kind: w.kind, ref: w.ref, label: w.label, createdAt: w.created_at, lastChecked: w.last_checked, changes: w.n, entity: w.kind === 'entity' ? store.brief(w.ref) : null })),
  }));
  router.post('/api/osint/watches', async ({ req, res }) => {
    const b = await readJson(req, 16 * 1024), e = entity(String(b.ref ?? ''));
    const old = q('SELECT id FROM watch WHERE kind = ? AND ref = ?').get('entity', e.entity.id);
    if (old) return sendJson(res, 200, { id: old.id, duplicate: true });
    const wid = id('w_');
    q('INSERT INTO watch(id, kind, ref, label, created_at, last_checked, snapshot) VALUES(?,?,?,?,?,?,?)').run(wid, 'entity', e.entity.id, e.entity.name, Date.now(), null, JSON.stringify(store.snapshot(e.entity.id)));
    sendJson(res, 200, { id: wid });
  });
  router.post('/api/osint/watches/:id/check', async ({ res, params }) => {
    const w = q('SELECT * FROM watch WHERE id = ?').get(params.id); if (!w) throw new HttpError(404, 'unknown watch');
    sendJson(res, 200, await checkWatch(w));
  });
  router.delete('/api/osint/watches/:id', ({ res, params }) => sendJson(res, 200, { removed: q('DELETE FROM watch WHERE id = ?').run(params.id).changes }));
  router.get('/api/osint/changes', ({ res, query }) => sendJson(res, 200, {
    changes: q('SELECT c.*, w.label, w.ref FROM change_log c JOIN watch w ON w.id = c.watch_id ORDER BY c.ts DESC LIMIT ?').all(Math.max(1, Math.min(500, Number(query.limit) || 100)))
      .map((c) => ({ id: c.id, watch: c.watch_id, label: c.label, ref: c.ref, ts: c.ts, field: c.field, before: c.before, after: c.after, source: c.source, sourceUrl: c.source_url })),
  }));

  // watched entries are re-read once a day while the server runs
  let timer = null, busy = false;
  const sweep = async () => {
    if (busy) return; busy = true;
    try {
      for (const w of q('SELECT * FROM watch WHERE last_checked IS NULL OR last_checked < ? ORDER BY COALESCE(last_checked, 0) LIMIT 20').all(Date.now() - WATCH_EVERY)) {
        try { await checkWatch(w); } catch (e) { log.warn(`Beobachtung ${w.label}: ${e.message}`); }
      }
    } finally { busy = false; }
  };
  app.onStart.push(() => { timer = setInterval(sweep, 30 * 60e3); timer.unref?.(); setTimeout(sweep, 90_000).unref?.(); });
  app.onStop.push(() => clearInterval(timer));
}
