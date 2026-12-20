// Unit tests of the event engine: statistics helpers and the open/update/close lifecycle of findings.
// Synthetic inputs exist only inside these tests; the running app only ever sees detector output from real data.
//   node --test tests/server/
import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';
import { openDb } from '../../server/lib/db.mjs';
import { quantile, median, mad, shareAtLeast } from '../../server/events/detectors.mjs';
import { EventEngine } from '../../server/events/engine.mjs';

test('quantile, median, MAD', () => {
  const a = [1, 2, 3, 4, 100];
  assert.equal(quantile(a, 0), 1);
  assert.equal(quantile(a, 1), 100);
  assert.equal(median(a), 3);
  assert.equal(mad(a), 1);                        // |x − 3| = 2,1,0,1,97 → median 1
  assert.equal(quantile([0, 10], 0.25), 2.5);
});

test('shareAtLeast over a sparse histogram', () => {
  const hist = [[1, 10], [2, 5], [5, 1]];          // 84 weeks with zero events are implied by the total
  assert.equal(shareAtLeast(hist, 100, 2), 0.06);
  assert.equal(shareAtLeast(hist, 100, 6), 0);
  assert.equal(shareAtLeast(hist, 100, 1), 0.16);
});

function setup(findingsRef, meta = { status: 'LIVE' }) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'atlas-evtest-'));
  const db = openDb(dir);
  const sent = [];
  const hub = { value: async () => ({ value: {}, meta }) };
  const det = {
    id: 'test-det', category: 'natural', everyMs: 1e9, name: { de: 't', en: 't' }, method: { de: 't', en: 't' }, datasets: ['x'],
    async run(x) { await x.data('x'); return findingsRef.current; },
  };
  const engine = new EventEngine({ db, hub, log: null, sse: { send: (type, d) => sent.push([type, d]) } }, [det]);
  return { engine, sent, done: () => { db.close?.(); rmSync(dir, { recursive: true, force: true }); } };
}
const finding = (subject, value) => ({ subject, ts: Date.now(), title: `T ${subject}`, titleEn: `T ${subject}`, body: 'b', bodyEn: 'b', lat: 1, lon: 2, region: 'R', relevance: 0.5, metric: { de: 'm', en: 'm', unit: 'x', value } });

test('engine opens, updates and closes findings; announces only new ones', async () => {
  const ref = { current: [finding('a', 1)] };
  const { engine, sent, done } = setup(ref);
  try {
    await engine.run('test-det');
    let list = engine.list();
    assert.equal(list.length, 1);
    assert.equal(list[0].active, true);
    assert.equal(sent.length, 1);
    const id = list[0].id;
    ref.current = [finding('a', 2)];
    await engine.run('test-det');
    list = engine.list();
    assert.equal(list.length, 1, 'same subject updates the open event');
    assert.equal(list[0].id, id);
    assert.equal(list[0].metric.value, 2);
    assert.equal(sent.length, 1, 'no second announcement for an update');
    ref.current = [];
    await engine.run('test-det');
    list = engine.list();
    assert.equal(list[0].active, false, 'no longer detected → closed');
    assert.ok(list[0].endedAt > 0);
    assert.equal(engine.list({ active: true }).length, 0);
  } finally { done(); }
});

test('stale source data never confirm or close findings', async () => {
  const ref = { current: [finding('a', 1)] };
  const meta = { status: 'LIVE' };
  const { engine, done } = setup(ref, meta);
  try {
    await engine.run('test-det');
    const before = engine.list()[0];
    meta.status = 'OFFLINE';                       // hub serves only an old cached copy
    ref.current = [];
    const st = await engine.run('test-det');
    assert.equal(st.ok, false);
    assert.match(st.error, /nicht aktuell verfügbar/);
    const after = engine.list()[0];
    assert.equal(after.active, true, 'still open – not closed on stale data');
    assert.equal(after.lastSeen, before.lastSeen, 'not confirmed on stale data');
  } finally { done(); }
});
