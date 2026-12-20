// Runs event-engine detectors once against live data (no HTTP server) and prints what they find.
//   NODE_USE_ENV_PROXY=1 node scripts/try-events.mjs [detectorId …] [--data-dir <dir>] [--json]
// Without --data-dir a throw-away directory is used (historical baselines are then downloaded again each run).
const _emit = process.emit;
process.emit = function (name, data, ...rest) {
  if (name === 'warning' && data && (data.name === 'ExperimentalWarning' || data.code === 'UNDICI-EHPA')) return false;
  return _emit.call(this, name, data, ...rest);
};
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : null; };
const ids = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1] === '--data-dir'));
const { openDb } = await import('../server/lib/db.mjs');
const { DataHub } = await import('../server/core/hub.mjs');
const { SOURCE_MODULES } = await import('../server/sources/index.mjs');
const { loadConfig } = await import('../server/core/config.mjs');
const { EventEngine } = await import('../server/events/engine.mjs');

const tmp = opt('data-dir') ? null : mkdtempSync(path.join(os.tmpdir(), 'atlas-ev-'));
const dataDir = opt('data-dir') ?? tmp;
const log = { info() {}, debug() {}, warn: (m) => console.error('WARN', m), error: (m) => console.error('ERROR', m) };
const db = openDb(dataDir);
const hub = new DataHub({ db, log, config: loadConfig(dataDir) });
for (const mod of SOURCE_MODULES) { try { hub.registerSource(mod); } catch (e) { console.error(`REGISTER ERROR ${mod.source?.id}: ${e.message}`); } }
const engine = new EventEngine({ db, hub, log, sse: null });
const keep = setInterval(() => {}, 1000);   // the fetch limiter's timers are unref'd
const run = ids.length ? ids : engine.detectors.map((d) => d.id);
for (const id of run) {
  const t0 = Date.now();
  const st = await engine.run(id);
  console.log(`${st.ok ? 'OK  ' : 'FAIL'} ${id.padEnd(20)} ${String(Date.now() - t0).padStart(6)} ms  found=${st.found}${st.error ? `  ERR ${st.error}` : ''}`);
  for (const n of st.notes) console.log(`     · ${n}`);
}
const evs = engine.list({ days: 2, limit: 100 }).filter((e) => run.includes(e.kind));
if (args.includes('--json')) console.log(JSON.stringify(evs, null, 1));
else for (const e of evs) console.log(`  [${e.relevance.toFixed(2)}]${e.active ? '' : ' (beendet)'} ${e.title}\n      ${e.deviation?.de ?? ''} | Basis: ${e.baseline?.de ?? ''} ${e.baseline?.period ?? ''} | Qualität: ${e.quality?.status}\n      ${e.body.slice(0, 420)}`);
clearInterval(keep);
db.close?.();
if (tmp) rmSync(tmp, { recursive: true, force: true });
