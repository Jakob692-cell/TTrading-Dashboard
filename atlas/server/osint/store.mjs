// Entity store of the public-intelligence extension: entities, identifiers, facts with provenance, relations,
// match suggestions, graph queries. Binding rules: docs/dev/OSINT_SPEC.md.
//
// Three things are enforced here, in one place, so that no connector can get them wrong:
//   1. Merging happens only through identical strong identifiers – never through names.
//   2. Persons carry only facts about their public professional or institutional function.
//   3. Every fact and every relation has a source, a source URL where there is one, and a retrieval time.
import { createHash, randomBytes } from 'node:crypto';
import { tx } from '../lib/db.mjs';

export const ENTITY_TYPES = ['company', 'organisation', 'authority', 'institution', 'person', 'building', 'project', 'place', 'patent', 'contract', 'publication', 'event'];
export const RELATION_TYPES = ['LEITET', 'GRUENDETE', 'IST_BETEILIGT_AN', 'IST_TOCHTER_VON', 'BESITZT', 'INVESTIERTE_IN', 'ENTWICKELTE', 'FINANZIERTE', 'BEAUFTRAGTE', 'ERHIELT_AUFTRAG', 'GEHOERT_ZU', 'VERTRITT', 'VEROEFFENTLICHTE', 'PATENTIERTE', 'SITZ_IN'];
export const VERIFICATION = ['belegt', 'berichtet', 'unbestaetigt'];

/** persons: only facts about the public function (data minimisation) */
export const PERSON_PROPS = new Set(['role', 'mandate', 'party', 'fraction', 'committee', 'publicOffice', 'sidejob', 'profileUrl', 'description', 'occupation', 'note']);
const PERSON_RELATIONS = new Set(['LEITET', 'GRUENDETE', 'GEHOERT_ZU', 'VERTRITT', 'VEROEFFENTLICHTE', 'PATENTIERTE', 'IST_BETEILIGT_AN']);

const LEGAL_FORMS = /\b(gmbh|mbh|ag|se|kg|kgaa|ohg|gbr|ug|e\.?\s?v\.?|e\.?\s?k\.?|co|cie|ltd|limited|inc|incorporated|corp|corporation|plc|llc|llp|lp|sa|sas|sarl|bv|nv|spa|srl|ab|as|asa|oy|oyj|a\/s|aps|sp\.? z o\.?o\.?|s\.?a\.?|holding|holdings|group|gruppe|konzern|company|the|und|and|&)\b/g;
const str = (v, max = 2000) => (v === null || v === undefined ? null : String(v).slice(0, max));
const isUrl = (u) => typeof u === 'string' && /^https?:\/\/[^\s]+$/i.test(u);
const day = (v) => (typeof v === 'string' && /^\d{4}(-\d{2}(-\d{2})?)?/.test(v) ? v.slice(0, 10) : null);

/** name normalised for comparison: lower case, no diacritics, no legal form, no punctuation */
export function normName(s) {
  return String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss')
    .replace(/[.,;:()"'`´’“”„/\\|+*_-]+/g, ' ').replace(LEGAL_FORMS, ' ').replace(/\s+/g, ' ').trim();
}
const grams = (s) => { const t = `  ${s} `, g = new Set(); for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3)); return g; };
/** trigram Dice similarity of two (already normalised) strings, 0–1 */
export function similarity(a, b) {
  if (!a || !b) return 0; if (a === b) return 1;
  const A = grams(a), B = grams(b); let n = 0; for (const g of A) if (B.has(g)) n++;
  return (2 * n) / (A.size + B.size);
}

export class EntityStore {
  constructor(db, log) { this.db = db; this.log = log; }
  newId() { return 'e_' + randomBytes(6).toString('hex'); }
  #q(sql) { return this.db.prepare(sql); }

  byXref(scheme, value) { return this.#q('SELECT entity_id FROM entity_xref WHERE scheme = ? AND value = ?').get(String(scheme), String(value))?.entity_id ?? null; }
  exists(id) { return !!this.#q('SELECT 1 FROM entity WHERE id = ?').get(id); }

  // ---- writing ---------------------------------------------------------------------------------------------------
  #cleanEntity(e) {
    if (!e || !ENTITY_TYPES.includes(e.type)) throw new Error(`unknown entity type "${e?.type}"`);
    const name = str(e.name, 300)?.trim();
    if (!name) throw new Error('entity without name');
    const person = e.type === 'person';
    const xrefs = (Array.isArray(e.xrefs) ? e.xrefs : []).filter((x) => x && x.scheme && x.value !== undefined && x.value !== null && String(x.value).trim())
      .map((x) => ({ scheme: String(x.scheme).toLowerCase().slice(0, 40), value: String(x.value).trim().slice(0, 200) }));
    return {
      type: e.type, name, descr: str(e.descr, 600), country: e.country ? String(e.country).toUpperCase().slice(0, 3) : null,
      lat: !person && Number.isFinite(e.lat) ? e.lat : null, lon: !person && Number.isFinite(e.lon) ? e.lon : null,
      aliases: (Array.isArray(e.aliases) ? e.aliases : []).filter((a) => a?.alias).map((a) => ({ alias: String(a.alias).trim().slice(0, 300), lang: a.lang ? String(a.lang).slice(0, 8) : null })).filter((a) => a.alias && a.alias !== name).slice(0, 40),
      xrefs,
    };
  }
  /** find or create; merging only via identical strong identifier. Returns {id, created, conflict} */
  #resolve(e, { stub, now }) {
    const hits = [...new Set(e.xrefs.map((x) => this.byXref(x.scheme, x.value)).filter(Boolean))];
    let id = hits[0] ?? null, created = false;
    if (!id) {
      id = this.newId(); created = true;
      this.#q('INSERT INTO entity(id, type, name, descr, country, lat, lon, data, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)')
        .run(id, e.type, e.name, e.descr, e.country, e.lat, e.lon, JSON.stringify(stub ? { stub: true } : {}), now, now);
    } else {
      const cur = this.#q('SELECT * FROM entity WHERE id = ?').get(id);
      const data = JSON.parse(cur.data || '{}');
      if (!stub) {
        // a full record replaces what a stub knew; an existing full record keeps its name unless it was a stub
        if (data.stub) delete data.stub;
        this.#q('UPDATE entity SET name = ?, descr = COALESCE(?, descr), country = COALESCE(?, country), lat = COALESCE(?, lat), lon = COALESCE(?, lon), data = ?, updated_at = ? WHERE id = ?')
          .run(data.fetched ? cur.name : e.name, e.descr, e.country, e.lat, e.lon, JSON.stringify(data), now, id);
        if (cur.name !== e.name) this.#q('INSERT OR IGNORE INTO entity_alias(entity_id, alias, lang) VALUES(?,?,NULL)').run(id, data.fetched ? e.name : cur.name);
      } else if (!cur.country && e.country) this.#q('UPDATE entity SET country = ? WHERE id = ?').run(e.country, id);
    }
    for (const x of e.xrefs) {
      const owner = this.byXref(x.scheme, x.value);
      if (!owner) this.#q('INSERT INTO entity_xref(scheme, value, entity_id) VALUES(?,?,?)').run(x.scheme, x.value, id);
      else if (owner !== id) this.#candidate(id, owner, 1, `Kennungen verweisen auf zwei Einträge (${x.scheme})`);
    }
    for (const a of e.aliases) this.#q('INSERT OR IGNORE INTO entity_alias(entity_id, alias, lang) VALUES(?,?,?)').run(id, a.alias, a.lang);
    return { id, created };
  }
  #candidate(a, b, score, reason) {
    if (a === b) return;
    const [x, y] = a < b ? [a, b] : [b, a];
    this.#q('INSERT OR IGNORE INTO match_candidate(a, b, score, reason, status, created_at) VALUES(?,?,?,?,?,?)').run(x, y, score, reason, 'open', Date.now());
  }
  #index(id) {
    const e = this.#q('SELECT name FROM entity WHERE id = ?').get(id); if (!e) return;
    const al = this.#q('SELECT alias FROM entity_alias WHERE entity_id = ?').all(id).map((r) => r.alias);
    const xr = this.#q('SELECT value FROM entity_xref WHERE entity_id = ?').all(id).map((r) => r.value);
    this.#q('DELETE FROM entity_fts WHERE entity_id = ?').run(id);
    this.#q('INSERT INTO entity_fts(entity_id, text) VALUES(?,?)').run(id, [e.name, ...al, ...xr].join(' · ').toLowerCase());
  }
  /** suggestions "possibly the same entity" – by similar name, never merged automatically */
  #suggest(id) {
    const e = this.#q('SELECT * FROM entity WHERE id = ?').get(id); if (!e) return 0;
    const n = normName(e.name); if (n.length < 4) return 0;
    let made = 0;
    for (const o of this.search(e.name, { types: [e.type], limit: 12, raw: true })) {
      if (o.id === id) continue;
      if (e.country && o.country && e.country !== o.country) continue;
      const s = similarity(n, normName(o.name));
      if (s < 0.9) continue;
      // equal names of persons are common: flagged as an open question with low weight, never as a likely match
      this.#candidate(id, o.id, e.type === 'person' ? Math.min(0.5, s) : s, e.type === 'person' ? 'gleicher Name – Identität nicht belegt' : 'sehr ähnlicher Name');
      made++;
    }
    return made;
  }

  /** store one connector bundle (docs/dev/OSINT_SPEC.md §4) */
  upsertBundle(b) {
    if (!b || typeof b.source !== 'string' || !b.source) throw new Error('bundle without source');
    const now = Number.isFinite(b.retrievedAt) ? b.retrievedAt : Date.now();
    const ent = this.#cleanEntity(b.entity);
    const person = ent.type === 'person';
    const scope = typeof b.scope === 'string' && b.scope ? b.scope.slice(0, 40) : 'base';
    const touched = new Set();
    const res = tx(this.db, () => {
      const { id, created } = this.#resolve(ent, { stub: false, now });
      touched.add(id);
      const data = JSON.parse(this.#q('SELECT data FROM entity WHERE id = ?').get(id).data || '{}');
      data.fetched = { ...(data.fetched ?? {}), [b.source]: now };
      if (Array.isArray(b.links)) {
        const links = new Map((data.links ?? []).map((l) => [l.url, l]));
        for (const l of b.links) if (isUrl(l?.url) && l.label) links.set(l.url, { label: String(l.label).slice(0, 160), url: l.url, source: b.source });
        data.links = [...links.values()].slice(0, 60);
      }
      this.#q('UPDATE entity SET data = ?, updated_at = ? WHERE id = ?').run(JSON.stringify(data), now, id);

      // facts of this source are replaced as a set, so that withdrawn statements disappear (change detection sees it);
      // a partial bundle (scope other than 'base', e.g. an expansion) only adds
      if (scope === 'base') this.#q('DELETE FROM entity_fact WHERE entity_id = ? AND source = ?').run(id, b.source);
      for (const f of Array.isArray(b.facts) ? b.facts : []) {
        if (!f || !f.prop || f.value === undefined || f.value === null || f.value === '') continue;
        if (person && !PERSON_PROPS.has(f.prop)) continue;
        const value = typeof f.value === 'string' ? f.value.slice(0, 4000) : JSON.stringify(f.value).slice(0, 4000);
        const url = isUrl(f.sourceUrl) ? f.sourceUrl : isUrl(b.sourceUrl) ? b.sourceUrl : null;
        this.#q('INSERT OR IGNORE INTO entity_fact(entity_id, prop, value, unit, lang, source, source_url, stated_on, valid_from, valid_to, retrieved_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
          .run(id, String(f.prop).slice(0, 60), value, str(f.unit, 30), str(f.lang, 8), b.source, url, day(f.statedOn), day(f.validFrom), day(f.validTo), now);
      }
      this.#q('DELETE FROM relation WHERE source = ? AND (src = ? OR dst = ?) AND json_extract(data, \'$.owner\') = ? AND json_extract(data, \'$.scope\') = ?').run(b.source, id, id, id, scope);
      for (const r of Array.isArray(b.relations) ? b.relations : []) {
        if (!r || !RELATION_TYPES.includes(r.type) || !VERIFICATION.includes(r.verification) || !r.other) continue;
        let other; try { other = this.#cleanEntity(r.other); } catch { continue; }
        if ((person || other.type === 'person') && !PERSON_RELATIONS.has(r.type)) continue;
        if ((person || other.type === 'person') && r.type === 'IST_BETEILIGT_AN' && r.verification !== 'belegt') continue;
        if (!other.xrefs.length) continue; // an unidentified counterpart cannot be recognised again
        const oid = this.#resolve(other, { stub: true, now }).id;
        if (oid === id) continue;
        touched.add(oid);
        const [src, dst] = r.dir === 'in' ? [oid, id] : [id, oid];
        const rid = 'r_' + createHash('sha1').update([r.type, src, dst, b.source, r.sourceRef ?? '', r.validFrom ?? '', r.note ?? ''].join('|')).digest('hex').slice(0, 16);
        this.#q('INSERT OR REPLACE INTO relation(id, type, src, dst, source, source_url, source_ref, stated_on, valid_from, valid_to, verification, confidence, note, data, retrieved_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
          .run(rid, r.type, src, dst, b.source, isUrl(r.sourceUrl) ? r.sourceUrl : isUrl(b.sourceUrl) ? b.sourceUrl : null, str(r.sourceRef, 200), day(r.statedOn), day(r.validFrom), day(r.validTo),
            r.verification, Number.isFinite(r.confidence) ? Math.max(0, Math.min(1, r.confidence)) : r.verification === 'belegt' ? 1 : r.verification === 'berichtet' ? 0.8 : 0.4, str(r.note, 400), JSON.stringify({ owner: id, scope }), now);
      }
      for (const d of Array.isArray(b.documents) ? b.documents : []) {
        if (!isUrl(d?.url) || !d.title) continue;
        this.#q('INSERT OR REPLACE INTO entity_doc(entity_id, url, title, kind, date, source, retrieved_at) VALUES(?,?,?,?,?,?,?)').run(id, d.url, String(d.title).slice(0, 300), str(d.kind, 40), day(d.date), b.source, now);
      }
      for (const t of touched) this.#index(t);
      return { id, created };
    });
    let candidates = 0;
    try { candidates = this.#suggest(res.id); } catch (e) { this.log?.warn?.('osint suggest: ' + e.message); }
    return { ...res, candidates };
  }

  /** the user's own annotation or correction; kept apart from sourced facts */
  note(id, text) {
    if (!this.exists(id)) throw new Error('unknown entity');
    const t = String(text ?? '').trim().slice(0, 4000); if (!t) throw new Error('empty note');
    this.#q('INSERT OR IGNORE INTO entity_fact(entity_id, prop, value, source, retrieved_at) VALUES(?,?,?,?,?)').run(id, 'note', t, 'user', Date.now());
  }
  removeFact(id, factId) { return this.#q('DELETE FROM entity_fact WHERE id = ? AND entity_id = ?').run(Number(factId), id).changes; }
  remove(id) {
    return tx(this.db, () => {
      this.#q('DELETE FROM entity_fts WHERE entity_id = ?').run(id);
      this.#q('DELETE FROM match_candidate WHERE a = ? OR b = ?').run(id, id);
      return this.#q('DELETE FROM entity WHERE id = ?').run(id).changes;
    });
  }

  // ---- match suggestions -------------------------------------------------------------------------------------------
  candidates(status = 'open') {
    return this.#q('SELECT m.*, ea.name an, ea.type at, ea.country ac, eb.name bn, eb.type bt, eb.country bc FROM match_candidate m JOIN entity ea ON ea.id = m.a JOIN entity eb ON eb.id = m.b WHERE m.status = ? ORDER BY m.score DESC, m.created_at DESC LIMIT 200').all(status)
      .map((m) => ({ a: { id: m.a, name: m.an, type: m.at, country: m.ac }, b: { id: m.b, name: m.bn, type: m.bt, country: m.bc }, score: m.score, reason: m.reason, status: m.status, createdAt: m.created_at }));
  }
  /** decision of the user on a suggestion: 'merge' (b goes into a) or 'reject' */
  decide(a, b, decision) {
    const [x, y] = a < b ? [a, b] : [b, a];
    if (decision === 'reject') { this.#q('UPDATE match_candidate SET status = ? WHERE a = ? AND b = ?').run('rejected', x, y); return { ok: true }; }
    if (decision !== 'merge') throw new Error('decision must be merge or reject');
    if (!this.exists(a) || !this.exists(b)) throw new Error('unknown entity');
    tx(this.db, () => {
      const eb = this.#q('SELECT * FROM entity WHERE id = ?').get(b);
      this.#q('UPDATE OR IGNORE entity_xref SET entity_id = ? WHERE entity_id = ?').run(a, b);
      this.#q('INSERT OR IGNORE INTO entity_alias(entity_id, alias, lang) SELECT ?, alias, lang FROM entity_alias WHERE entity_id = ?').run(a, b);
      this.#q('INSERT OR IGNORE INTO entity_alias(entity_id, alias, lang) VALUES(?,?,NULL)').run(a, eb.name);
      this.#q('UPDATE OR IGNORE entity_fact SET entity_id = ? WHERE entity_id = ?').run(a, b);
      this.#q('UPDATE OR IGNORE entity_doc SET entity_id = ? WHERE entity_id = ?').run(a, b);
      this.#q('UPDATE relation SET src = ? WHERE src = ?').run(a, b);
      this.#q('UPDATE relation SET dst = ? WHERE dst = ?').run(a, b);
      this.#q('DELETE FROM relation WHERE src = dst').run();
      this.#q('UPDATE project_item SET ref = ? WHERE kind = ? AND ref = ?').run(a, 'entity', b);
      this.#q('UPDATE watch SET ref = ? WHERE kind = ? AND ref = ?').run(a, 'entity', b);
      this.#q('DELETE FROM match_candidate WHERE a = ? OR b = ?').run(b, b);
      this.#q('DELETE FROM entity_fts WHERE entity_id = ?').run(b);
      this.#q('DELETE FROM entity WHERE id = ?').run(b);
      this.#q('INSERT INTO entity_fact(entity_id, prop, value, source, retrieved_at) VALUES(?,?,?,?,?)').run(a, 'note', `Zusammengeführt mit „${eb.name}" (Entscheidung des Nutzers)`, 'user', Date.now());
      this.#index(a);
    });
    return { ok: true, id: a };
  }

  // ---- reading -----------------------------------------------------------------------------------------------------
  #brief(r) { const d = JSON.parse(r.data || '{}'); return { id: r.id, type: r.type, name: r.name, descr: r.descr, country: r.country, lat: r.lat, lon: r.lon, stub: !!d.stub }; }
  brief(id) { const r = this.#q('SELECT * FROM entity WHERE id = ?').get(id); return r ? this.#brief(r) : null; }

  get(id) {
    const r = this.#q('SELECT * FROM entity WHERE id = ?').get(id); if (!r) return null;
    const data = JSON.parse(r.data || '{}');
    const rel = this.#q('SELECT * FROM relation WHERE src = ? OR dst = ? ORDER BY type, COALESCE(valid_from, stated_on, \'\') DESC').all(id, id);
    const others = new Map();
    for (const x of rel) { const o = x.src === id ? x.dst : x.src; if (!others.has(o)) others.set(o, this.brief(o)); }
    const cand = this.#q('SELECT * FROM match_candidate WHERE (a = ? OR b = ?) AND status = ?').all(id, id, 'open');
    return {
      entity: { ...this.#brief(r), createdAt: r.created_at, updatedAt: r.updated_at, fetched: data.fetched ?? {}, links: data.links ?? [] },
      aliases: this.#q('SELECT alias, lang FROM entity_alias WHERE entity_id = ? ORDER BY alias').all(id),
      xrefs: this.#q('SELECT scheme, value FROM entity_xref WHERE entity_id = ? ORDER BY scheme').all(id),
      facts: this.#q('SELECT * FROM entity_fact WHERE entity_id = ? ORDER BY prop, COALESCE(valid_from, stated_on, \'\') DESC, id').all(id).map((f) => ({
        id: f.id, prop: f.prop, value: f.value, unit: f.unit, lang: f.lang, source: f.source, sourceUrl: f.source_url, statedOn: f.stated_on, validFrom: f.valid_from, validTo: f.valid_to, retrievedAt: f.retrieved_at })),
      relations: rel.map((x) => ({
        id: x.id, type: x.type, dir: x.src === id ? 'out' : 'in', other: others.get(x.src === id ? x.dst : x.src), source: x.source, sourceUrl: x.source_url, sourceRef: x.source_ref,
        statedOn: x.stated_on, validFrom: x.valid_from, validTo: x.valid_to, verification: x.verification, confidence: x.confidence, note: x.note, retrievedAt: x.retrieved_at })).filter((x) => x.other),
      documents: this.#q('SELECT url, title, kind, date, source, retrieved_at AS retrievedAt FROM entity_doc WHERE entity_id = ? ORDER BY COALESCE(date, \'\') DESC').all(id),
      candidates: cand.map((m) => ({ other: this.brief(m.a === id ? m.b : m.a), score: m.score, reason: m.reason })).filter((m) => m.other),
    };
  }

  /** local search: exact identifier first, then fuzzy name search (trigram index) */
  search(q, { types = null, limit = 20, raw = false } = {}) {
    const term = String(q ?? '').trim(); if (!term) return [];
    const out = new Map();
    const add = (row, score, via) => { if (!row || (types && !types.includes(row.type))) return; const p = out.get(row.id); if (!p || p.score < score) out.set(row.id, { ...this.#brief(row), score, via }); };
    for (const x of this.#q('SELECT e.*, x.scheme FROM entity_xref x JOIN entity e ON e.id = x.entity_id WHERE x.value = ? COLLATE NOCASE LIMIT 10').all(term)) add(x, 2, `Kennung ${x.scheme}`);
    const low = term.toLowerCase(), n = normName(term);
    let rows = [];
    if (low.length >= 3) {
      try { rows = this.#q('SELECT e.* FROM entity_fts f JOIN entity e ON e.id = f.entity_id WHERE f.text MATCH ? LIMIT 200').all('"' + low.replace(/"/g, '""') + '"'); } catch { rows = []; }
      if (rows.length < 8) {
        // tolerant pass: any shared trigram, ranked below by similarity (typing errors, other spellings)
        const g = [...new Set([...grams(low)].map((x) => x.trim()).filter((x) => x.length === 3))].slice(0, 24);
        if (g.length) { try { rows = rows.concat(this.#q('SELECT e.* FROM entity_fts f JOIN entity e ON e.id = f.entity_id WHERE f.text MATCH ? LIMIT 300').all(g.map((x) => '"' + x.replace(/"/g, '""') + '"').join(' OR '))); } catch { /* keep the exact hits */ } }
      }
    } else rows = this.#q('SELECT * FROM entity WHERE name LIKE ? LIMIT 100').all(low + '%');
    for (const r of rows) {
      let s = similarity(n, normName(r.name));
      if (s < 0.999) for (const a of this.#q('SELECT alias FROM entity_alias WHERE entity_id = ?').all(r.id)) s = Math.max(s, similarity(n, normName(a.alias)) * 0.98);
      if (normName(r.name).includes(n) && n.length >= 3) s = Math.max(s, 0.6 + 0.4 * (n.length / Math.max(n.length, normName(r.name).length)));
      if (s >= (raw ? 0.5 : 0.34)) add(r, s, 'Name');
    }
    return [...out.values()].sort((a, b) => b.score - a.score || Number(a.stub) - Number(b.stub)).slice(0, limit);
  }

  /** neighbourhood graph around the given entities */
  graph(ids, { depth = 1, types = null, at = null, verification = null, maxNodes = 300 } = {}) {
    const nodes = new Map(), edges = new Map();
    let frontier = ids.filter((id) => this.exists(id));
    for (const id of frontier) nodes.set(id, { ...this.brief(id), root: true });
    const okEdge = (x) => (!types || types.includes(x.type)) && (!verification || verification.includes(x.verification))
      && (!at || ((!x.valid_from || x.valid_from <= at) && (!x.valid_to || x.valid_to >= at)));
    for (let d = 0; d < Math.max(0, Math.min(3, depth)) && frontier.length; d++) {
      const next = [];
      for (const id of frontier) {
        for (const x of this.#q('SELECT * FROM relation WHERE src = ? OR dst = ?').all(id, id)) {
          if (!okEdge(x)) continue;
          const o = x.src === id ? x.dst : x.src;
          if (!nodes.has(o)) { if (nodes.size >= maxNodes) continue; const b = this.brief(o); if (!b) continue; nodes.set(o, b); next.push(o); }
          edges.set(x.id, { id: x.id, type: x.type, src: x.src, dst: x.dst, source: x.source, sourceUrl: x.source_url, verification: x.verification, confidence: x.confidence, validFrom: x.valid_from, validTo: x.valid_to, statedOn: x.stated_on, note: x.note });
        }
      }
      frontier = next;
    }
    for (const n of nodes.values()) n.degree = this.#q('SELECT COUNT(*) c FROM relation WHERE src = ? OR dst = ?').get(n.id, n.id).c;
    return { nodes: [...nodes.values()], edges: [...edges.values()].filter((e) => nodes.has(e.src) && nodes.has(e.dst)), truncated: nodes.size >= maxNodes };
  }

  /** shortest chains of documented relations between two entities (breadth-first, undirected) */
  path(from, to, max = 4) {
    if (!this.exists(from) || !this.exists(to)) return { paths: [] };
    if (from === to) return { paths: [] };
    const prev = new Map([[from, []]]); let frontier = [from], found = false;
    for (let d = 0; d < Math.max(1, Math.min(6, max)) && frontier.length && !found; d++) {
      const next = [];
      for (const id of frontier) {
        for (const x of this.#q('SELECT id, src, dst FROM relation WHERE src = ? OR dst = ?').all(id, id)) {
          const o = x.src === id ? x.dst : x.src;
          if (!prev.has(o)) { prev.set(o, [{ via: id, edge: x.id }]); next.push(o); }
          else if (next.includes(o)) prev.get(o).push({ via: id, edge: x.id });
          if (o === to) found = true;
        }
      }
      frontier = next;
      if (prev.size > 20000) break;
    }
    if (!found) return { paths: [] };
    const paths = [];
    const walk = (id, nodes, edges) => {
      if (paths.length >= 5) return;
      if (id === from) { paths.push({ nodes: [id, ...nodes], edges }); return; }
      for (const p of prev.get(id) ?? []) walk(p.via, [id, ...nodes], [p.edge, ...edges]);
    };
    walk(to, [], []);
    const ids = new Set(paths.flatMap((p) => p.nodes)), eids = new Set(paths.flatMap((p) => p.edges));
    return {
      paths,
      nodes: [...ids].map((id) => this.brief(id)),
      edges: [...eids].map((id) => this.#q('SELECT * FROM relation WHERE id = ?').get(id)).filter(Boolean).map((x) => ({ id: x.id, type: x.type, src: x.src, dst: x.dst, source: x.source, sourceUrl: x.source_url, verification: x.verification, confidence: x.confidence, validFrom: x.valid_from, validTo: x.valid_to })),
    };
  }

  /** comparable snapshot of what the sources say about an entity (for change detection) */
  snapshot(id) {
    const facts = this.#q('SELECT prop, value, source, source_url FROM entity_fact WHERE entity_id = ? AND source != ? ORDER BY prop, value').all(id, 'user');
    const rel = this.#q('SELECT r.type, r.src, r.dst, r.source, r.source_url, r.valid_to, e.name AS other FROM relation r JOIN entity e ON e.id = CASE WHEN r.src = ? THEN r.dst ELSE r.src END WHERE r.src = ? OR r.dst = ? ORDER BY r.type, other').all(id, id, id);
    const map = {};
    for (const f of facts) (map[f.prop] ??= { values: [], source: f.source, url: f.source_url }).values.push(f.value);
    for (const r of rel) (map[`Beziehung ${r.type} ${r.src === id ? '→' : '←'}`] ??= { values: [], source: r.source, url: r.source_url }).values.push(r.other + (r.valid_to ? ` (bis ${r.valid_to})` : ''));
    return map;
  }

  stats() {
    const one = (sql) => this.#q(sql).get().c;
    return {
      entities: one('SELECT COUNT(*) c FROM entity'), byType: Object.fromEntries(this.#q('SELECT type, COUNT(*) c FROM entity GROUP BY type').all().map((r) => [r.type, r.c])),
      facts: one('SELECT COUNT(*) c FROM entity_fact'), relations: one('SELECT COUNT(*) c FROM relation'),
      openCandidates: one("SELECT COUNT(*) c FROM match_candidate WHERE status = 'open'"), projects: one('SELECT COUNT(*) c FROM project'), watches: one('SELECT COUNT(*) c FROM watch'),
    };
  }
}
