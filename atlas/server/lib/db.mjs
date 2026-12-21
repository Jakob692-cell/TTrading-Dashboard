// SQLite storage (Node built-in node:sqlite, no native npm dependency).
// One database file under var/ holds: response cache, source health history, indicator time series,
// event log, entity graph, documents, workspace. Schema changes are append-only migrations.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const MIGRATIONS = [
  // 1 — core
  `
  CREATE TABLE cache (
    key TEXT PRIMARY KEY,
    fetched_at INTEGER NOT NULL,
    encoding TEXT NOT NULL DEFAULT 'json',
    body BLOB NOT NULL,
    meta TEXT
  ) WITHOUT ROWID;
  CREATE TABLE source_health (
    id INTEGER PRIMARY KEY,
    dataset TEXT NOT NULL,
    ts INTEGER NOT NULL,
    ok INTEGER NOT NULL,
    ms INTEGER,
    bytes INTEGER,
    error TEXT
  );
  CREATE INDEX source_health_ds ON source_health(dataset, ts);
  CREATE TABLE kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL) WITHOUT ROWID;
  CREATE TABLE indicator_meta (
    id TEXT PRIMARY KEY, fetched_at INTEGER, source_updated TEXT, note TEXT
  ) WITHOUT ROWID;
  CREATE TABLE indicator_value (
    indicator TEXT NOT NULL, iso3 TEXT NOT NULL, year INTEGER NOT NULL, value REAL NOT NULL,
    kind TEXT NOT NULL DEFAULT 'm',
    PRIMARY KEY (indicator, iso3, year)
  ) WITHOUT ROWID;
  CREATE TABLE metric_obs (
    metric TEXT NOT NULL, k TEXT NOT NULL, ts INTEGER NOT NULL, value REAL NOT NULL,
    PRIMARY KEY (metric, k, ts)
  ) WITHOUT ROWID;
  `,
  // 2 — event engine
  `
  CREATE TABLE event (
    id TEXT PRIMARY KEY,
    ts INTEGER NOT NULL,
    category TEXT NOT NULL,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    lat REAL, lon REAL,
    region TEXT,
    relevance REAL NOT NULL DEFAULT 0,
    first_seen INTEGER NOT NULL,
    last_seen INTEGER NOT NULL
  ) WITHOUT ROWID;
  CREATE INDEX event_ts ON event(ts);
  `,
  // 3 — entity graph
  `
  CREATE TABLE entity (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    descr TEXT,
    country TEXT,
    lat REAL, lon REAL,
    data TEXT NOT NULL DEFAULT '{}',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  ) WITHOUT ROWID;
  CREATE INDEX entity_type ON entity(type);
  CREATE TABLE entity_alias (
    entity_id TEXT NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
    alias TEXT NOT NULL, lang TEXT,
    PRIMARY KEY (entity_id, alias)
  ) WITHOUT ROWID;
  CREATE TABLE entity_xref (
    scheme TEXT NOT NULL, value TEXT NOT NULL,
    entity_id TEXT NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
    PRIMARY KEY (scheme, value)
  ) WITHOUT ROWID;
  CREATE INDEX entity_xref_e ON entity_xref(entity_id);
  CREATE TABLE relation (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    src TEXT NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
    dst TEXT NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
    source TEXT NOT NULL,
    source_url TEXT,
    source_ref TEXT,
    stated_on TEXT,
    valid_from TEXT,
    valid_to TEXT,
    verification TEXT NOT NULL,
    confidence REAL NOT NULL DEFAULT 1,
    note TEXT,
    data TEXT,
    retrieved_at INTEGER NOT NULL
  ) WITHOUT ROWID;
  CREATE INDEX relation_src ON relation(src);
  CREATE INDEX relation_dst ON relation(dst);
  CREATE VIRTUAL TABLE entity_fts USING fts5(entity_id UNINDEXED, text, tokenize='trigram');
  CREATE TABLE match_candidate (
    a TEXT NOT NULL, b TEXT NOT NULL, score REAL NOT NULL, reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL,
    PRIMARY KEY (a, b)
  ) WITHOUT ROWID;
  `,
  // 4 — documents
  `
  CREATE TABLE doc (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT,
    kind TEXT NOT NULL,
    sha256 TEXT,
    bytes INTEGER,
    pages INTEGER,
    lang TEXT,
    added_at INTEGER NOT NULL,
    meta TEXT NOT NULL DEFAULT '{}'
  ) WITHOUT ROWID;
  CREATE TABLE doc_page (
    doc_id TEXT NOT NULL REFERENCES doc(id) ON DELETE CASCADE,
    page INTEGER NOT NULL,
    text TEXT NOT NULL,
    ocr INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (doc_id, page)
  ) WITHOUT ROWID;
  CREATE VIRTUAL TABLE doc_fts USING fts5(doc_id UNINDEXED, page UNINDEXED, text, tokenize='unicode61 remove_diacritics 2');
  CREATE TABLE doc_claim (
    id INTEGER PRIMARY KEY,
    doc_id TEXT NOT NULL REFERENCES doc(id) ON DELETE CASCADE,
    page INTEGER NOT NULL,
    start INTEGER NOT NULL,
    end INTEGER NOT NULL,
    kind TEXT NOT NULL,
    text TEXT NOT NULL,
    norm TEXT,
    confidence REAL NOT NULL
  );
  CREATE INDEX doc_claim_doc ON doc_claim(doc_id, kind);
  `,
  // 5 — investigation workspace + change detection
  `
  CREATE TABLE project (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, descr TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
  ) WITHOUT ROWID;
  CREATE TABLE project_item (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    ref TEXT,
    title TEXT NOT NULL,
    body TEXT,
    data TEXT NOT NULL DEFAULT '{}',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  ) WITHOUT ROWID;
  CREATE INDEX project_item_p ON project_item(project_id);
  CREATE TABLE watch (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    ref TEXT NOT NULL,
    label TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    last_checked INTEGER,
    snapshot TEXT
  ) WITHOUT ROWID;
  CREATE TABLE change_log (
    id INTEGER PRIMARY KEY,
    watch_id TEXT NOT NULL REFERENCES watch(id) ON DELETE CASCADE,
    ts INTEGER NOT NULL,
    field TEXT NOT NULL,
    before TEXT,
    after TEXT,
    source TEXT,
    source_url TEXT
  );
  CREATE INDEX change_log_w ON change_log(watch_id, ts);
  `,
  // 6 — richer event payload
  `
  ALTER TABLE event ADD COLUMN data TEXT NOT NULL DEFAULT '{}';
  `,
  // 7 — facts with provenance and document references per entity
  `
  CREATE TABLE entity_fact (
    id INTEGER PRIMARY KEY,
    entity_id TEXT NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
    prop TEXT NOT NULL,
    value TEXT NOT NULL,
    unit TEXT, lang TEXT,
    source TEXT NOT NULL,
    source_url TEXT,
    stated_on TEXT, valid_from TEXT, valid_to TEXT,
    retrieved_at INTEGER NOT NULL,
    UNIQUE (entity_id, prop, value, source)
  );
  CREATE INDEX entity_fact_e ON entity_fact(entity_id);
  CREATE TABLE entity_doc (
    entity_id TEXT NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
    url TEXT NOT NULL, title TEXT NOT NULL, kind TEXT, date TEXT,
    source TEXT NOT NULL, retrieved_at INTEGER NOT NULL,
    PRIMARY KEY (entity_id, url)
  ) WITHOUT ROWID;
  `,
  // 8 — document intelligence: page layout (line boxes for highlights), OCR confidence, extracted tables
  `
  ALTER TABLE doc_page ADD COLUMN layout TEXT;
  ALTER TABLE doc_page ADD COLUMN conf REAL;
  CREATE TABLE doc_table (
    id INTEGER PRIMARY KEY,
    doc_id TEXT NOT NULL REFERENCES doc(id) ON DELETE CASCADE,
    page INTEGER NOT NULL,
    start INTEGER, end INTEGER,
    header TEXT,
    rows TEXT NOT NULL,
    method TEXT NOT NULL
  );
  CREATE INDEX doc_table_doc ON doc_table(doc_id);
  `,
];

export function openDb(dataDir) {
  mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, 'atlas.sqlite');
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA temp_store=MEMORY;');
  const cur = db.prepare('PRAGMA user_version').get().user_version;
  for (let v = cur; v < MIGRATIONS.length; v++) {
    db.exec('BEGIN');
    try {
      db.exec(MIGRATIONS[v]);
      db.exec(`PRAGMA user_version = ${v + 1}`);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw new Error(`database migration ${v + 1} failed: ${e.message}`);
    }
  }
  return db;
}

/** Run fn inside a transaction. */
export function tx(db, fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { try { db.exec('ROLLBACK'); } catch {} throw e; }
}

export function kvGet(db, key, def = null) {
  const row = db.prepare('SELECT value FROM kv WHERE key = ?').get(key);
  if (!row) return def;
  try { return JSON.parse(row.value); } catch { return def; }
}
export function kvSet(db, key, value) {
  db.prepare('INSERT INTO kv(key, value, updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at')
    .run(key, JSON.stringify(value), Date.now());
}
