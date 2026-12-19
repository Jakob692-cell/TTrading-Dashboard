// Verifies every catalogue indicator against its live provider API. Prints one line per indicator.
import { INDICATORS } from '../server/core/indicators.mjs';
import { fetchUp } from '../server/lib/fetcher.mjs';

const only = process.argv[2];
const list = INDICATORS.filter((i) => !only || i.p === only || i.id === only);
let bad = 0;
async function check(ind) {
  try {
    if (ind.p === 'wb') {
      const r = await fetchUp(`https://api.worldbank.org/v2/country/all/indicator/${ind.code}?format=json&per_page=20000&date=2015:2026`, { timeoutMs: 60000 });
      const [meta, rows] = r.data;
      if (!rows) throw new Error(JSON.stringify(r.data).slice(0, 120));
      const nn = rows.filter((x) => x.value != null);
      const years = nn.map((x) => +x.date);
      return `OK   ${ind.id.padEnd(24)} wb   ${ind.code.padEnd(22)} nonnull=${nn.length} latest=${Math.max(...years)} upd=${meta.lastupdated} "${rows[0]?.indicator?.value?.slice(0, 50)}"`;
    }
    if (ind.p === 'imf') {
      const r = await fetchUp(`https://www.imf.org/external/datamapper/api/v1/${ind.code}`, { timeoutMs: 60000 });
      const v = r.data.values?.[ind.code];
      const keys = Object.keys(v ?? {});
      const yrs = Object.keys(v?.DEU ?? {});
      return `OK   ${ind.id.padEnd(24)} imf  ${ind.code.padEnd(22)} entities=${keys.length} DEU years ${yrs[0]}..${yrs[yrs.length - 1]}`;
    }
    if (ind.p === 'owid') {
      const r = await fetchUp(`https://ourworldindata.org/grapher/${ind.code}.csv?v=1&csvType=full&useColumnShortNames=true`, { as: 'text', timeoutMs: 90000 });
      const lines = r.data.split('\n');
      const m = await fetchUp(`https://ourworldindata.org/grapher/${ind.code}.metadata.json?v=1&csvType=full&useColumnShortNames=true`, { timeoutMs: 60000 }).catch(() => null);
      const cols = m ? Object.entries(m.data.columns ?? {}).map(([k, c]) => `${k}{unit=${c.unit ?? c.shortUnit ?? ''};upd=${c.lastUpdated ?? ''}}`).join(' | ').slice(0, 260) : 'no-meta';
      return `OK   ${ind.id.padEnd(24)} owid ${ind.code.padEnd(34)} rows=${lines.length} head=${lines[0].trim().slice(0, 150)} last=${lines[lines.length - 2]?.slice(0, 60)}\n       cols: ${cols}`;
    }
  } catch (e) { bad++; return `FAIL ${ind.id.padEnd(24)} ${ind.p} ${ind.code} → ${e.message.slice(0, 140)}`; }
}
const queue = [...list];
const out = [];
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) { const i = queue.shift(); out.push(await check(i)); } }));
out.sort();
console.log(out.join('\n'));
console.log(`\n${list.length} indicators checked, ${bad} failed`);
