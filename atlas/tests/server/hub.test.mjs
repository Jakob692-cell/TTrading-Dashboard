// Data hub (server/core/hub.mjs): a loader that builds on its previous result (Energy-Charts' country round,
// CelesTrak's "unchanged since your last download", OpenSky) must get that result also after a restart, when the
// cached entry is read back from SQLite and exists only as bytes.
import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';
import { openDb } from '../../server/lib/db.mjs';
import { DataHub } from '../../server/core/hub.mjs';

const log = { warn() {}, info() {}, error() {}, debug() {} };
const tick = () => new Promise((r) => setTimeout(r, 5)); // ttl 0: an entry counts as old once a millisecond has passed
const mod = (seen) => ({
  source: { id: 'test-prev', name: 'Test source', homepage: 'https://example.org/', license: 'none' },
  datasets: [{
    id: 'test.prev', nominal: 'LIVE', ttlMs: 0,
    async load(_ctx, _p, previous) { seen.push(previous); return { data: { n: (previous?.n ?? 0) + 1 }, dataTime: 1, count: 1 }; },
  }],
});

test('hub: a loader gets its previous result, also after a restart (entry read back from SQLite)', async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'atlas-hub-'));
  const db = openDb(dir);
  try {
    const seen = [];
    const h1 = new DataHub({ db, log, config: {} });
    h1.registerSource(mod(seen));
    await h1.get('test.prev');
    await tick();
    await h1.get('test.prev');
    assert.deepEqual(seen, [null, { n: 1 }]);
    // a restart: same database, nothing in memory
    const seen2 = [];
    const h2 = new DataHub({ db, log, config: {} });
    h2.registerSource(mod(seen2));
    await tick();
    const { entry } = await h2.get('test.prev');
    assert.deepEqual(seen2, [{ n: 2 }]);
    assert.deepEqual(JSON.parse(entry.buf.toString('utf8')), { n: 3 });
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
