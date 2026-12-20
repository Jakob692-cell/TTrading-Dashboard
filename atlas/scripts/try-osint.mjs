// Try one research connector against its real source, without the server:
//
//   NODE_USE_ENV_PROXY=1 node scripts/try-osint.mjs                         list connectors
//   NODE_USE_ENV_PROXY=1 node scripts/try-osint.mjs <id> search "Siemens"   search hits
//   NODE_USE_ENV_PROXY=1 node scripts/try-osint.mjs <id> fetch lei <LEI>    one full record ("bundle")
//   NODE_USE_ENV_PROXY=1 node scripts/try-osint.mjs <id> expand lei <LEI> children
//   NODE_USE_ENV_PROXY=1 node scripts/try-osint.mjs <id> links "Siemens"    direct links (link-only sources)
//   … add --store to also write the bundle into a throw-away database and print the stored dossier
//   … add --json for the raw result
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fetchUp, fetchJson, fetchText, setHostPolicy } from '../server/lib/fetcher.mjs';
import { loadConnectors, checkHits, checkBundle } from '../server/osint/index.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flag = (n) => process.argv.includes('--' + n);
const log = { info: () => {}, warn: (m) => console.log('WARN', m), error: (m) => console.log('ERROR', m) };
const settings = {};
for (const a of process.argv.slice(2)) { const m = /^--set=([^=]+)=(.*)$/.exec(a); if (m) settings[m[1]] = m[2]; }
const config = { get: (k) => settings[k] ?? process.env['ATLAS_' + k.replace(/\W/g, '_').toUpperCase()] ?? '' };
const ctx = { fetchUp, fetchJson, fetchText, config, log };

const connectors = await loadConnectors(log);
const [cid, cmd, ...rest] = args;
if (!cid) {
  for (const c of connectors) console.log(`${c.id.padEnd(22)} ${c.access.padEnd(10)} ${c.types.join(',').padEnd(34)} ${c.name}`);
  console.log(`\n${connectors.length} Konnektoren`);
  process.exit(0);
}
const c = connectors.find((x) => x.id === cid);
if (!c) { console.error(`unbekannter Konnektor "${cid}"`); process.exit(2); }
for (const [h, pol] of Object.entries(c.hosts ?? {})) setHostPolicy(h, pol);
const t0 = Date.now();
setInterval(() => {}, 1000); // the rate limiter's timers do not keep the process alive on their own
try {
  if (cmd === 'search') {
    const hits = await c.search(ctx, rest[0] ?? '', { limit: Number(rest[1]) || 10 });
    const { ok, problems } = checkHits(c, hits);
    if (flag('json')) console.log(JSON.stringify(hits, null, 1));
    else for (const h of ok) console.log(`${h.type.padEnd(13)} ${String(h.ref.scheme + ':' + h.ref.value).padEnd(34)} ${h.name}${h.subtitle ? '  — ' + h.subtitle : ''}`);
    for (const p of problems) console.log('PROBLEM', p);
    console.log(`\n${ok.length} Treffer, ${problems.length} verworfen · ${Date.now() - t0} ms`);
    process.exit(problems.length ? 1 : 0);
  } else if (cmd === 'fetch' || cmd === 'expand') {
    const ref = { scheme: rest[0], value: rest[1] };
    const b = cmd === 'fetch' ? await c.fetch(ctx, ref) : await c.expand(ctx, ref, rest[2] ?? 'children');
    if (!b) { console.log('kein Eintrag'); process.exit(1); }
    b.source ??= c.id;
    const problems = checkBundle(b);
    if (flag('json')) console.log(JSON.stringify(b, null, 1));
    else {
      console.log(`${b.entity.type}: ${b.entity.name}${b.entity.country ? ' [' + b.entity.country + ']' : ''}${Number.isFinite(b.entity.lat) ? ` @ ${b.entity.lat.toFixed(4)}, ${b.entity.lon.toFixed(4)}` : ''}`);
      if (b.entity.descr) console.log(`  ${b.entity.descr}`);
      console.log(`  Kennungen: ${b.entity.xrefs.map((x) => `${x.scheme}:${x.value}`).join(', ')}`);
      if (b.entity.aliases?.length) console.log(`  Namen: ${b.entity.aliases.slice(0, 8).map((a) => a.alias).join(' | ')}${b.entity.aliases.length > 8 ? ' …' : ''}`);
      console.log(`  Quelle: ${b.sourceUrl}`);
      console.log(`\nFakten (${b.facts?.length ?? 0}):`);
      for (const f of b.facts ?? []) console.log(`  ${String(f.prop).padEnd(20)} ${String(typeof f.value === 'string' ? f.value : JSON.stringify(f.value)).slice(0, 110)}${f.unit ? ' ' + f.unit : ''}${f.statedOn ? '  [Stand ' + f.statedOn + ']' : ''}${f.validFrom || f.validTo ? `  [${f.validFrom ?? '…'} – ${f.validTo ?? '…'}]` : ''}`);
      console.log(`\nBeziehungen (${b.relations?.length ?? 0}):`);
      for (const r of (b.relations ?? []).slice(0, 40)) console.log(`  ${r.dir === 'out' ? '→' : '←'} ${r.type.padEnd(18)} ${r.other?.type?.padEnd(13)} ${String(r.other?.name).slice(0, 60).padEnd(60)} ${r.verification}${r.validFrom || r.validTo ? ` [${r.validFrom ?? '…'} – ${r.validTo ?? '…'}]` : ''}  ${(r.other?.xrefs ?? []).map((x) => x.scheme + ':' + x.value).join(',').slice(0, 50)}`);
      if ((b.relations?.length ?? 0) > 40) console.log(`  … ${b.relations.length - 40} weitere`);
      if (b.documents?.length) { console.log(`\nDokumente (${b.documents.length}):`); for (const d of b.documents.slice(0, 10)) console.log(`  ${d.date ?? '          '} ${d.kind ?? ''} ${d.title.slice(0, 90)}  ${d.url}`); }
      if (b.links?.length) { console.log('\nLinks:'); for (const l of b.links) console.log(`  ${l.label}: ${l.url}`); }
    }
    for (const p of problems) console.log('PROBLEM', p);
    if (flag('store')) {
      const dir = mkdtempSync(path.join(tmpdir(), 'atlas-osint-'));
      try {
        const { openDb } = await import('../server/lib/db.mjs');
        const { EntityStore } = await import('../server/osint/store.mjs');
        const db = openDb(dir), store = new EntityStore(db, log);
        const r = store.upsertBundle(b), d = store.get(r.id);
        console.log(`\nGespeichert: ${r.id} · ${d.facts.length} Fakten · ${d.relations.length} Beziehungen · ${d.xrefs.length} Kennungen (Personenfilter und Typprüfung angewandt)`);
        db.close();
      } finally { rmSync(dir, { recursive: true, force: true }); }
    }
    console.log(`\n${problems.length ? problems.length + ' Formfehler' : 'Form in Ordnung'} · ${Date.now() - t0} ms`);
    process.exit(problems.length ? 1 : 0);
  } else if (cmd === 'links') {
    for (const l of c.links?.(rest[0] ?? '') ?? []) console.log(`${l.label}: ${l.url}`);
    process.exit(0);
  } else { console.error('Befehl: search | fetch | expand | links'); process.exit(2); }
} catch (e) {
  console.error(`FEHLER ${e?.message ?? e}`);
  process.exit(1);
}
