// End-to-end test of the country watchlist (web/src/features/Watchlist.tsx) against the real sources:
//  - the dossier button "Beobachten" puts a country on the list and takes it off again;
//  - per watched country every source block lists exactly the entries the source reports for that country (the same
//    rule applied in the page to a fresh copy of the same dataset) and names the source with status and data time;
//    open findings of the Event Engine appear for their country;
//  - "neu" counts entries that appeared or changed after "gesehen"; the button clears it; list and marks survive a reload;
//  - a country without entries lists the quiet sources; an unreachable source is shown as unreachable (outage simulated
//    in the browser for this one request – the test never feeds made-up data to the app).
// Countries are picked from what the sources report right now, so the test does not depend on a fixed situation.
//
//   node tests/e2e/watchlist.mjs [--url http://localhost:8484/] [--shots]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out');
mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const url = opt('url', 'http://localhost:8484/'), shots = args.includes('--shots');

// ---------------------------------------------------------------- countries from the current data
const api = async (path) => { const r = await fetch(new URL(path, url)); if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`); return r.json(); };
const rows = (env) => (Array.isArray(env?.data) ? env.data : env?.data?.features ?? []);
const most = (list) => { const n = new Map(); for (const x of list) if (x) n.set(x, (n.get(x) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] ?? null; };
const [gd, tv, who, gvp] = await Promise.all([api('api/data/gdacs.events'), api('api/data/usgov-travel.advisories'), api('api/data/who.don?days=90'), api('api/data/gvp.weekly')]);
const DAY = 86400e3;
const pick = {
  gdacs: most(rows(gd).filter((r) => r.iso3 && (r.current || (r.tEnd ?? r.t) > Date.now() - 7 * DAY)).map((r) => r.iso3)),
  who: most(rows(who).map((r) => r.iso3)),
  travel: rows(tv).filter((r) => r.iso3 && r.level === 4).map((r) => r.iso3).sort()[0] ?? null,
  gvp: most(rows(gvp).map((r) => r.iso3)),
};
console.log(`Länder aus den aktuellen Daten: ${JSON.stringify(pick)}`);

// ---------------------------------------------------------------- browser
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 400) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 400)}`); }
};
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);
const boot = async () => {
  await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true && !!window.__atlasWatch, null, { timeout: 60000 });
  await page.waitForTimeout(1200);
};
const W = '.win[data-win="watch"]';
const card = (iso) => `${W} .wl-card[data-watch="${iso}"]`;
/** what the watchlist should show for a country: entries per source from a fresh copy of each dataset, open findings */
const expected = (iso) => page.evaluate(async (iso) => {
  const X = window.__atlasWatch, out = { items: {}, times: [], findings: 0 };
  for (const s of X.WATCH_SOURCES) {
    const q = new URLSearchParams(s.params ?? {}).toString();
    const r = await fetch(`/api/data/${s.ds}${q ? '?' + q : ''}`);
    if (!r.ok) { out.items[s.key] = null; continue; }
    const its = X.itemsFor(s.key, await r.json(), iso, 'de');
    out.items[s.key] = its.length;
    for (const i of its) out.times.push(i.tNew);
  }
  const ev = await (await fetch('/api/events?days=14')).json();
  const f = X.findingsFor(ev.events ?? [], iso).filter((f) => f.a.active);
  out.findings = f.length;
  for (const x of f) out.times.push(x.a.firstSeen);
  return out;
}, iso);
/** what the card shows: entries per source block, findings, the quiet line */
const shown = (iso) => page.$eval(card(iso), (el) => {
  const blocks = {};
  for (const b of el.querySelectorAll('.wl-blk[data-src]')) blocks[b.dataset.src] = { n: b.querySelectorAll('.wl-it').length, src: b.querySelector('.wl-src')?.textContent ?? '', more: b.querySelector('.wl-more')?.textContent ?? '' };
  const fb = [...el.querySelectorAll('.wl-blk:not([data-src])')].find((b) => /Event Engine/.test(b.textContent));
  return { blocks, findings: fb ? fb.querySelectorAll('.wl-it').length : 0, quiet: el.querySelector('.wl-quiet:not(.err)')?.textContent ?? '', errs: [...el.querySelectorAll('.wl-quiet.err')].map((e) => e.textContent), name: el.querySelector('.wl-name')?.textContent ?? '', fresh: el.querySelector('.wl-head .wl-new')?.textContent ?? '' };
}, iso);
/** waits until every source line of the window has its status (no "lädt …" left) */
const loaded = () => page.waitForFunction((w) => { const f = document.querySelector(`${w} .wl-foot`); return f && !/lädt …/.test(f.textContent); }, W, { timeout: 120000 });
/** compares a card with the expectation; one retry after a refresh, in case a source updated in between */
async function check(iso, keys) {
  let last = '';
  for (let a = 0; a < 2; a++) {
    const [e, s] = [await expected(iso), await shown(iso)];
    const bad = [];
    for (const k of keys) {
      const want = e.items[k];
      if (want === null) { bad.push(`${k}: Quelle für den Test nicht erreichbar`); continue; }
      const got = s.blocks[k]?.n ?? 0;
      if (got !== Math.min(8, want)) bad.push(`${k}: ${got} gezeigt, ${want} laut Quelle`);
      if (want > 0 && !/(LIVE|PERIODISCH|VERZÖGERT|OFFLINE|HISTORISCH)/.test(s.blocks[k]?.src ?? '')) bad.push(`${k}: Status fehlt in „${s.blocks[k]?.src}“`);
      if (want > 0 && !/Stand/.test(s.blocks[k]?.src ?? '')) bad.push(`${k}: Datenstand fehlt`);
      if (want > 8 && !/\+ \d+ weitere/.test(s.blocks[k]?.more ?? '')) bad.push(`${k}: Hinweis auf weitere Einträge fehlt`);
    }
    if (s.findings !== e.findings) bad.push(`Auffälligkeiten: ${s.findings} gezeigt, ${e.findings} offen`);
    if (!bad.length) return { e, s };
    last = bad.join('; ');
    await store((st) => { st.closeWin('watch'); }); await page.waitForTimeout(400); await store((st) => { st.openWin('watch'); });
    await loaded(); await page.waitForTimeout(800);
  }
  throw new Error(`${iso}: ${last}`);
}

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await boot();
await store((s) => { for (const id of Object.keys(s.wins)) if (s.wins[id].open) s.closeWin(id); s.setSetting('autoRotate', false); for (const l of s.catalog) if (s.layers[l.id]?.on) s.toggleLayer(l.id, false); s.set({ watch: [], watchSeen: {} }); });

await step('Länderdossier: „Beobachten“ setzt das Land auf die Beobachtungsliste und nimmt es wieder herunter', async () => {
  const iso = pick.gdacs ?? 'DEU';
  await store((s, iso) => s.select({ kind: 'country', iso3: iso }), iso);
  await page.waitForSelector('.win[data-win="dossier"] [data-watch-toggle]', { timeout: 20000 });
  await page.click('.win[data-win="dossier"] [data-watch-toggle]');
  const a = await store((s) => ({ watch: s.watch, seen: s.watchSeen }));
  if (!a.watch.includes(iso) || !(a.seen[iso] > Date.now() - 60000)) throw new Error(JSON.stringify(a));
  const label = await page.$eval('.win[data-win="dossier"] [data-watch-toggle]', (e) => e.textContent);
  if (!/Beobachtet/.test(label)) throw new Error(`Knopf: ${label}`);
  await page.click('.win[data-win="dossier"] [data-watch-toggle]');
  if ((await store((s) => s.watch.length)) !== 0) throw new Error('nicht entfernt');
  await page.click('.win[data-win="dossier"] [data-watch-toggle]');
  return `${iso}: „Beobachten“ → „Beobachtet“ → entfernt → wieder aufgenommen`;
});

await step('GDACS: Karte des Landes zeigt die Warnungen der Quelle mit Status und Datenstand', async () => {
  if (!pick.gdacs) return 'derzeit keine GDACS-Warnung mit Länderzuordnung – Schritt ohne Prüfung';
  await store((s) => { s.closeWin('dossier'); s.openWin('watch'); });
  await page.waitForSelector(card(pick.gdacs), { timeout: 20000 });
  await loaded();
  const { e, s } = await check(pick.gdacs, ['gdacs', 'travel', 'who', 'gvp', 'quakes']);
  if (shots) await page.screenshot({ path: join(outDir, 'watchlist-01-gdacs.png') });
  return `${s.name}: GDACS ${e.items.gdacs}, Reisehinweis ${e.items.travel}, WHO ${e.items.who}, Vulkane ${e.items.gvp}, Erdbeben ${e.items.quakes}, offene Auffälligkeiten ${e.findings}`;
});

await step('Weitere Länder über die Auswahl: WHO-Meldungen, Reisehinweis Stufe 4, Vulkanaktivität, Erdbeben im Land', async () => {
  // the country with the most M4.5+ earthquakes of the week, assigned by its coordinates as in the window
  const quake = await page.evaluate(async () => {
    const env = await (await fetch('/api/data/usgs.quakes?window=week&minmag=4.5')).json();
    const n = new Map();
    for (const r of env.data.features ?? env.data) { const c = window.__atlasWatch.countryAt(r.lon, r.lat)?.iso3; if (c) n.set(c, (n.get(c) ?? 0) + 1); }
    return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  });
  const isos = [...new Set([pick.who, pick.travel, pick.gvp, quake].filter((x) => x && x !== pick.gdacs))];
  for (const iso of isos) {
    await page.selectOption(`${W} select.inp`, iso);
    await page.waitForSelector(card(iso), { timeout: 10000 });
  }
  await loaded();
  const out = [];
  for (const iso of isos) {
    const { e, s } = await check(iso, ['gdacs', 'travel', 'who', 'gvp', 'quakes']);
    out.push(`${s.name} (${Object.entries(e.items).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', ') || 'keine Einträge'})`);
  }
  if (pick.travel) {
    const t = await page.$eval(`${card(pick.travel)} .wl-blk[data-src="travel"]`, (e) => e.textContent);
    if (!/Stufe 4 – /.test(t) || !/Quelle/.test(t)) throw new Error(`Reisehinweis: ${t.slice(0, 160)}`);
  }
  const opts = await page.$$eval(`${W} select.inp option`, (o) => o.map((x) => x.value));
  const dup = isos.filter((i) => opts.includes(i));
  if (dup.length) throw new Error(`Auswahl bietet beobachtete Länder an: ${dup}`);
  return out.join(' · ');
});

await step('Land ohne Einträge nennt die stillen Quellen; „neu“ zählt nur, was nach „gesehen“ erschien', async () => {
  // a small country: pick the first of these with no entry in GDACS, WHO, GVP and the earthquakes of the week
  let quiet = null;
  for (const iso of ['LUX', 'LIE', 'AND', 'MLT', 'ISL', 'URY', 'EST']) {
    const e = await expected(iso);
    if (!e.items.gdacs && !e.items.who && !e.items.gvp && !e.items.quakes) { quiet = iso; break; }
  }
  if (!quiet) throw new Error('kein Land ohne Einträge gefunden');
  await page.selectOption(`${W} select.inp`, quiet);
  await page.waitForSelector(card(quiet), { timeout: 10000 });
  await page.waitForTimeout(800);
  const q = await shown(quiet);
  for (const n of ['GDACS-Warnungen', 'WHO-Ausbruchsmeldungen', 'Vulkanaktivität', 'Erdbeben ab M 4,5']) if (!q.quiet.includes(n)) throw new Error(`stille Quellen: ${q.quiet}`);
  if (q.fresh) throw new Error(`frisch aufgenommen und schon „${q.fresh}“`);
  // "new": everything since the epoch is new; "seen" clears it; a mark just before the newest entry leaves only that
  const iso = pick.gdacs ?? quiet;
  const e = await expected(iso);
  await store((s, iso) => s.set({ watchSeen: { ...s.watchSeen, [iso]: 1 } }), iso);
  await page.waitForTimeout(500);
  const all = await shown(iso);
  const nAll = parseInt(all.fresh, 10) || 0;
  const want = (seen) => e.times.filter((t) => t > seen).length;
  if (nAll !== want(1) || nAll !== e.times.length) throw new Error(`„${all.fresh}“, erwartet ${e.times.length} neu (${want(1)} mit Zeitangabe)`);
  await page.click(`${card(iso)} [data-seen]`);
  await page.waitForTimeout(400);
  const after = await shown(iso);
  if (after.fresh) throw new Error(`nach „gesehen“ noch „${after.fresh}“`);
  // a mark between the entries: only the later ones count
  const ts = [...new Set(e.times)].sort((a, b) => a - b), mid = ts[Math.floor(ts.length / 2)];
  await store((s, a) => s.set({ watchSeen: { ...s.watchSeen, [a.iso]: a.t } }), { iso, t: mid });
  await page.waitForTimeout(400);
  const one = parseInt((await shown(iso)).fresh, 10) || 0;
  if (one !== want(mid)) throw new Error(`Markierung ${new Date(mid).toISOString()}: „${one}“ neu, erwartet ${want(mid)}`);
  if (shots) await page.screenshot({ path: join(outDir, 'watchlist-02-liste.png') });
  return `${quiet}: „${q.quiet.slice(0, 140)}“ · ${iso}: ${nAll} neu → gesehen → 0 → Markierung ${new Date(mid).toISOString().slice(0, 16)}: ${one} neu`;
});

await step('Liste und Markierungen bleiben nach dem Neuladen; Entfernen über den Papierkorb', async () => {
  const before = await store((s) => ({ watch: s.watch, seen: s.watchSeen }));
  await page.reload({ waitUntil: 'load' });
  await boot();
  const after = await store((s) => ({ watch: s.watch, seen: s.watchSeen, open: !!s.wins.watch?.open }));
  if (JSON.stringify(after.watch) !== JSON.stringify(before.watch) || JSON.stringify(after.seen) !== JSON.stringify(before.seen)) throw new Error(JSON.stringify({ before, after }));
  if (!after.open) await store((s) => s.openWin('watch'));
  const last = after.watch[after.watch.length - 1];
  await page.waitForSelector(card(last), { timeout: 20000 });
  await page.click(`${card(last)} button[title="Nicht mehr beobachten"]`);
  const w = await store((s) => ({ watch: s.watch, seen: s.watchSeen }));
  if (w.watch.includes(last) || last in w.seen) throw new Error(JSON.stringify(w));
  return `${before.watch.length} Länder nach dem Neuladen unverändert; ${last} entfernt (samt Markierung)`;
});

await step('Fällt eine Quelle aus, steht das in Karte und Quellenliste (Ausfall im Browser simuliert)', async () => {
  await page.route('**/api/data/gvp.weekly**', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Testausfall: Quelle antwortet nicht' }) }));
  await page.reload({ waitUntil: 'load' });
  await boot();
  await store((s) => s.openWin('watch'));
  const iso = (await store((s) => s.watch))[0];
  await page.waitForSelector(card(iso), { timeout: 20000 });
  await loaded();
  const s = await shown(iso);
  const foot = await page.$eval(`${W} .wl-foot`, (e) => e.textContent);
  await page.unroute('**/api/data/gvp.weekly**');
  if (!s.errs.some((x) => /Vulkanaktivität.*Quelle nicht erreichbar/.test(x))) throw new Error(`Karte: ${JSON.stringify(s.errs)}`);
  if (!/Vulkanaktivität \(GVP-Wochenbericht\) nicht erreichbar/.test(foot)) throw new Error(`Quellenliste: ${foot.slice(0, 300)}`);
  if (s.quiet.includes('Vulkanaktivität')) throw new Error('ausgefallene Quelle als „keine Einträge“ gezählt');
  if (shots) await page.screenshot({ path: join(outDir, 'watchlist-03-ausfall.png') });
  return `${iso}: „${s.errs[0].slice(0, 90)}“, Quellenliste nennt den Ausfall, nicht als „keine Einträge“ gezählt`;
});

await step('Befehlspalette und Leiste öffnen die Beobachtungsliste', async () => {
  await store((s) => s.closeWin('watch'));
  await page.keyboard.press('Control+k');
  await page.waitForSelector('.palette input', { timeout: 5000 });
  await page.keyboard.type('Beobachtungsliste');
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  if (!(await store((s) => !!s.wins.watch?.open))) throw new Error('Palette öffnet nicht');
  await store((s) => s.closeWin('watch'));
  await page.click('.rail-btn[aria-label="Beobachtungsliste: Länder im Blick"]');
  await page.waitForTimeout(300);
  if (!(await store((s) => !!s.wins.watch?.open))) throw new Error('Leiste öffnet nicht');
  return 'Palette „Beobachtungsliste“ + Enter, Symbol in der Leiste';
});

await browser.close();
const nOk = steps.filter((s) => s.ok).length;
writeFileSync(join(outDir, 'watchlist.json'), JSON.stringify({ when: new Date().toISOString(), url, pick, steps, pageErrors: errs }, null, 1));
if (errs.length) console.log(`Seitenfehler: ${errs.length}\n  ${errs.slice(0, 5).join('\n  ')}`);
console.log(`\n${nOk}/${steps.length} Schritte bestanden`);
process.exit(nOk === steps.length && !errs.length ? 0 : 1);
