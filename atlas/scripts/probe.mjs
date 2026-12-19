// Calls the running ATLAS server for a dataset and prints a compact summary (for adapter verification).
// usage: node scripts/probe.mjs <datasetId> [k=v ...]
const [id, ...kv] = process.argv.slice(2);
const base = process.env.ATLAS_URL ?? 'http://127.0.0.1:8484';
const qs = kv.join('&');
const t0 = Date.now();
const r = await fetch(`${base}/api/data/${id}${qs ? '?' + qs : ''}`);
const txt = await r.text();
let j; try { j = JSON.parse(txt); } catch { j = null; }
const ms = Date.now() - t0;
if (!r.ok || !j) { console.log(`FAIL ${id} ${qs} → HTTP ${r.status} ${txt.slice(0, 300)}`); process.exit(1); }
const m = j.meta;
const brief = (v, d = 0) => {
  if (v === null || typeof v !== 'object') return JSON.stringify(v)?.slice(0, 80);
  if (Array.isArray(v)) return `[${v.length}] ` + (v.length && d < 2 ? brief(v[0], d + 1) : '');
  const keys = Object.keys(v);
  return '{' + keys.slice(0, 14).map((k) => `${k}: ${d < 2 ? brief(v[k], d + 1) : '…'}`).join(', ') + (keys.length > 14 ? ', …' : '') + '}';
};
console.log(`OK   ${id} ${qs} · ${ms} ms · ${(txt.length / 1024).toFixed(0)} KB · status=${m.status} count=${m.count} dataTime=${m.dataTime ? new Date(m.dataTime).toISOString() : null}${m.error ? ' error=' + m.error : ''}${m.note ? ' note=' + m.note : ''}`);
console.log('     ' + brief(j.data).slice(0, 900));
