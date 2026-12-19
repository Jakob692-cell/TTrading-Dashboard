// Runs dataset loaders in-process (no HTTP server needed) and prints a compact summary.
// Each invocation uses its own throw-away data directory unless --data-dir is given, so several
// developers/agents can test adapters in parallel without touching the real cache.
//   node scripts/try.mjs <datasetId> [k=v ...] [--data-dir <dir>] [--full] [--json] [--twice]
//   node scripts/try.mjs --list [sourceId]
// In sandboxes with an HTTPS proxy start Node with NODE_USE_ENV_PROXY=1.
const _emit = process.emit;
process.emit = function (name, data, ...rest) {
  if (name === 'warning' && data && (data.name === 'ExperimentalWarning' || data.code === 'UNDICI-EHPA')) return false;
  return _emit.call(this, name, data, ...rest);
};
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';

const argv = process.argv.slice(2);
const flag = (n) => argv.includes('--' + n);
const opt = (n) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : undefined; };
const positional = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--data-dir');

const { log } = await import('../server/lib/log.mjs');
const { openDb } = await import('../server/lib/db.mjs');
const { DataHub } = await import('../server/core/hub.mjs');
const { SOURCE_MODULES, SOURCE_LOAD_ERRORS } = await import('../server/sources/index.mjs');
const { loadConfig } = await import('../server/core/config.mjs');

const tmp = opt('data-dir') ? null : mkdtempSync(path.join(os.tmpdir(), 'atlas-try-'));
const dataDir = opt('data-dir') ?? tmp;
const db = openDb(dataDir);
const hub = new DataHub({ db, log, config: loadConfig(dataDir) });
for (const e of SOURCE_LOAD_ERRORS) console.error(`LOAD ERROR ${e.file}: ${e.error}`);
for (const mod of SOURCE_MODULES) { try { hub.registerSource(mod); } catch (e) { console.error(`REGISTER ERROR ${mod.source?.id}: ${e.message}`); } }

const brief = (v, d = 0) => {
  if (v === null || typeof v !== 'object') return JSON.stringify(v)?.slice(0, 90);
  if (Array.isArray(v)) return `[${v.length}] ` + (v.length && d < 3 ? brief(v[0], d + 1) : '');
  const keys = Object.keys(v);
  return '{' + keys.slice(0, 18).map((k) => `${k}: ${d < 3 ? brief(v[k], d + 1) : '…'}`).join(', ') + (keys.length > 18 ? ', …' : '') + '}';
};

let code = 0;
try {
  if (flag('layers')) {
    const { validateLayer } = await import('../server/core/layerspec.mjs');
    const only = positional[0]; let bad = 0, n = 0;
    for (const mod of SOURCE_MODULES) {
      if (only && mod.source.id !== only) continue;
      for (const l of mod.layers ?? []) {
        n++;
        const errs = validateLayer(l, hub.datasets);
        if (errs.length) { bad++; console.log(`INVALID ${mod.source.id}/${l?.id}: ${errs.join('; ')}`); }
        else console.log(`ok      ${mod.source.id.padEnd(14)} ${l.id.padEnd(34)} ${l.kind.padEnd(9)} ${l.cat.padEnd(12)} ${l.title.de}`);
      }
    }
    console.log(`${n} layer specs, ${bad} invalid`);
    if (bad) code = 1;
  } else if (flag('list')) {
    const only = positional[0];
    for (const d of hub.describe()) if (!only || d.source === only) console.log(`${d.source.padEnd(16)} ${d.id.padEnd(34)} ${d.nominal.padEnd(10)} ttl=${Math.round(d.ttlMs / 1000)}s params=${JSON.stringify(d.params)}`);
  } else {
    const [id, ...kv] = positional;
    if (!id) throw new Error('usage: node scripts/try.mjs <datasetId> [k=v ...]');
    const params = Object.fromEntries(kv.map((s) => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)]; }));
    for (let run = 0; run < (flag('twice') ? 2 : 1); run++) {
      const t0 = Date.now();
      const { entry, meta } = await hub.get(id, params);
      const ms = Date.now() - t0;
      const iso = (t) => (t ? new Date(t).toISOString() : null);
      console.log(`OK   ${meta.key} · ${ms} ms · ${(entry.buf.length / 1024).toFixed(1)} KB${entry.binary ? ' (binary)' : ''} · status=${meta.status} count=${meta.count} dataTime=${iso(meta.dataTime)} fetchedAt=${iso(meta.fetchedAt)}`);
      console.log(`     source="${meta.sourceName}" license="${meta.license}" unit=${meta.unit}${meta.note ? ' note=' + meta.note : ''}${meta.error ? ' error=' + meta.error : ''}`);
      if (!entry.binary) {
        const val = JSON.parse(entry.buf.toString('utf8'));
        if (flag('json')) console.log(JSON.stringify(val, null, 1).slice(0, flag('full') ? 2e6 : 6000));
        else console.log('     ' + brief(val).slice(0, flag('full') ? 20000 : 1400));
      }
      if (meta.dataTime && meta.dataTime > Date.now() + 36 * 3600e3 && meta.nominal !== 'FORECAST') console.log('WARN dataTime lies in the future for a non-forecast dataset');
      if (meta.count === null) console.log('WARN loader did not report "count"');
      if (meta.dataTime === null) console.log('WARN loader did not report "dataTime" (when was the data measured/published?)');
    }
  }
} catch (e) {
  code = 1;
  console.log(`FAIL ${e.status ?? ''} ${e.message}`);
  if (process.env.ATLAS_TRACE) console.log(e.stack);
} finally {
  hub.stop?.(); try { db.close(); } catch {}
  if (tmp) rmSync(tmp, { recursive: true, force: true });
}
process.exit(code);
