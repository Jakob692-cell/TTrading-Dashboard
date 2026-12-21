// End-to-end test of the time reference on the time line (Time Machine, spec §7: measured, reconstructed, estimated
// and forecast data visibly separated) against real layers:
//  - every active layer is listed with the kind of data it shows at the chosen instant; the kind agrees with what the
//    layer declares (timeKind / status) and with the indicator data (IMF projections from the provider's first
//    forecast year on);
//  - layers that do not follow the time line are marked "aktueller Stand" and, away from the present, flagged;
//  - the bands under the axis show where the layers have data, by kind (forecast band of the IMF layer starts at the
//    first forecast year of the data);
//  - a dated image layer names the image date really shown, also when the chosen instant lies before its archive;
//  - event layers show entries up to the chosen instant only.
//
//   node tests/e2e/timeref.mjs [--url http://localhost:8484/] [--shots]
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

// layers of every kind (ids from the catalogue; the test fails if one disappears)
const L = {
  image: 'gibs-viirs-noaa20-truecolor',     // satellite image, measured, daily
  recon: 'gibs-meerestemperatur',           // GHRSST Level-4 analysis: reconstructed
  model: 'gibs-bodenfeuchte-modell',        // SMAP Level-4 model analysis: estimated
  imf: 'ind-imf-gdp-growth',                // country map with IMF projections
  quakes: 'earthquakes',                    // events with a time field
  sun: 'astro-terminator',                  // computed for the chosen instant
  fx: 'ecb-referenzkurse',                  // does not follow the time line
};
const EXPECT_LIVE = { image: 'MEASURED', recon: 'RECONSTRUCTED', model: 'ESTIMATED', quakes: 'MEASURED', sun: 'COMPUTED', fx: 'CURRENT' };

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'de-DE' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)));
const steps = [];
const step = async (name, fn) => {
  const t0 = Date.now();
  try { const info = await fn(); steps.push({ name, ok: true, ms: Date.now() - t0, info: info ?? null }); console.log(`OK    ${name}${info ? ' · ' + info : ''}`); }
  catch (e) { steps.push({ name, ok: false, ms: Date.now() - t0, error: String(e?.message ?? e).slice(0, 500) }); console.log(`FAIL  ${name} · ${String(e?.message ?? e).slice(0, 500)}`); }
};
const store = (fn, arg) => page.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__atlas.store.getState(), a), [fn.toString(), arg]);
const shot = async (name) => { if (shots) await page.screenshot({ path: join(outDir, `timeref-${name}.png`) }); };
/** rows of the panel: layer id → {kind, text, warn} */
const panel = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-testid="timeref-panel"] .tl-pop-row')].map((r) => [r.dataset.layer, { kind: r.dataset.tk, text: r.querySelector('.tl-pop-d')?.textContent ?? '', warn: !!r.querySelector('.tl-pop-d.warn') }])));
const bands = () => page.evaluate(() => [...document.querySelectorAll('.tl-band')].map((b) => ({ k: b.dataset.tk, segs: [...b.querySelectorAll('.tl-seg')].map((s) => ({ left: parseFloat(s.style.left), width: parseFloat(s.style.width), title: s.title })) })));
const setCursor = async (t) => {
  await page.evaluate((t) => { window.__atlas.store.setState(t === null ? { live: true, playing: false, time: Date.now() } : { live: false, playing: false, time: t }); window.__atlas.engine.setTime(t); }, t);
};
/** wait until every listed layer has reported and the reported time references stopped changing (image lookups for a
 *  new instant run in the background); `until` (page function over the runtime) must hold as well */
const settle = async (ids, ms = 120000, until = null) => {
  await page.waitForFunction((ids) => ids.every((id) => { const r = window.__atlas.store.getState().runtime[id]; return r && (r.state === 'ok' || r.state === 'error'); }), ids, { timeout: ms, polling: 500 });
  let last = '', same = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const cur = await page.evaluate(([ids, until]) => {
      const rt = window.__atlas.store.getState().runtime;
      if (until && !new Function('rt', `return (${until})(rt)`)(rt)) return 'waiting';
      return JSON.stringify(ids.map((id) => [rt[id]?.state, rt[id]?.time?.at ?? null, rt[id]?.time?.kind ?? null, rt[id]?.status ?? null]));
    }, [ids, until]);
    if (cur !== 'waiting' && cur === last) { if (++same >= 6) return; } else { same = 0; last = cur; }
    await page.waitForTimeout(1000);
  }
  throw new Error('Ebenen kommen nicht zur Ruhe: ' + last);
};
// with software rendering one animation frame takes about 0.7 s: wait by plain polling, not per frame
const present = (sel, yes = true, timeout = 20000) => page.waitForFunction(([sel, yes]) => !!document.querySelector(sel) === yes, [sel, yes], { timeout, polling: 250 });
const openPanel = async () => {
  if (!(await page.$('[data-testid="timeref-panel"]'))) await page.click('[data-testid="timeref-btn"]');
  await present('[data-testid="timeref-panel"]');
};
const pad = (n) => String(n).padStart(2, '0');
const ymd = (t) => { const d = new Date(t); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };

await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__atlas?.store?.getState().catalogLoaded === true, null, { timeout: 90000 });
await page.waitForTimeout(1500);
const ids = Object.values(L);

let imfFc = null, imfYears = null;
await step('Ebenen aller Arten einschalten (Katalog enthält alle Testebenen)', async () => {
  const missing = await store((s, ids) => ids.filter((id) => !s.catalog.some((l) => l.id === id)), ids);
  if (missing.length) throw new Error('nicht im Katalog: ' + missing.join(', '));
  await store((s, ids) => { for (const l of s.catalog) if (s.layers[l.id]?.on) s.toggleLayer(l.id, false); for (const id of ids) s.toggleLayer(id, true); }, ids);
  await page.evaluate(() => window.__atlas.engine.flyTo({ lon: 10, lat: 20, height: 16000000, duration: 0.2 }));
  await setCursor(null);
  await settle(ids, 150000);
  // the IMF data as the provider delivers them: first forecast year and the years with values
  const spec = await store((s, id) => s.catalog.find((l) => l.id === id), L.imf);
  const q = Object.entries(spec.params ?? {}).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  const env = await page.evaluate(async (u) => (await fetch(u)).json(), `/api/data/${spec.dataset}${q ? '?' + q : ''}`);
  imfFc = env.data?.fc ?? null;
  imfYears = (env.data?.years ?? []).filter((y, k) => Object.values(env.data.series).some((arr) => arr[k] !== null && arr[k] !== undefined));
  const states = await store((s, ids) => ids.map((id) => `${id}:${s.runtime[id]?.state}`), ids);
  return `${states.join(' ')} · IWF erstes Prognosejahr ${imfFc}, Jahre mit Werten ${imfYears[0]}–${imfYears[imfYears.length - 1]}`;
});

await step('Gegenwart: jede Ebene mit der erwarteten Art, Wechselkurse als „aktueller Stand“ ohne Warnung', async () => {
  await openPanel();
  const p = await panel();
  const bad = [];
  for (const [key, kind] of Object.entries(EXPECT_LIVE)) {
    const r = p[L[key]];
    if (!r) { bad.push(`${L[key]} fehlt`); continue; }
    if (r.kind !== kind) bad.push(`${L[key]}: ${r.kind} statt ${kind}`);
  }
  // the country map shows the latest measured or estimated value per country
  const imf = p[L.imf];
  if (!imf || !['MEASURED', 'ESTIMATED'].includes(imf.kind)) bad.push(`${L.imf}: ${imf?.kind}`);
  if (p[L.fx]?.warn) bad.push('Wechselkurse in der Gegenwart als Warnung markiert');
  if (!/Datenstand/.test(p[L.fx]?.text ?? '')) bad.push('Wechselkurse ohne Datenstand: ' + p[L.fx]?.text);
  if (bad.length) throw new Error(bad.join('; '));
  const btn = await page.textContent('[data-testid="timeref-btn"]');
  if (await page.$('[data-testid="timeref-fixed"]')) throw new Error('Hinweis „ohne Zeitbezug“ in der Gegenwart');
  await shot('1-gegenwart');
  return `${Object.keys(p).length} Zeilen · Knopf „${btn}“ · ${p[L.image].text.slice(0, 60)}`;
});

await step('Bänder unter der Zeitachse (30 Tage): gemessen, rekonstruiert, geschätzt, berechnet', async () => {
  await page.click('.tl .seg button:has-text("30 Tage")');
  await page.waitForTimeout(1500);
  const b = await bands();
  const kinds = b.map((x) => x.k);
  const need = ['MEASURED', 'RECONSTRUCTED', 'ESTIMATED', 'COMPUTED'];
  const miss = need.filter((k) => !kinds.includes(k));
  if (miss.length) throw new Error('fehlende Bänder: ' + miss.join(', ') + ' (vorhanden: ' + kinds.join(', ') + ')');
  if (kinds.includes('CURRENT')) throw new Error('Band für „aktueller Stand“ darf es nicht geben');
  const comp = b.find((x) => x.k === 'COMPUTED');
  if (!(comp.segs.length === 1 && comp.segs[0].left <= 0.01 && comp.segs[0].width >= 99.5)) throw new Error('Berechnet-Band deckt nicht den ganzen Bereich: ' + JSON.stringify(comp.segs));
  return b.map((x) => `${x.k}:${x.segs.length}`).join(' ');
});

const past = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() - 4, 12, 0);
await step('Vergangenheit (vor 4 Tagen, 12:00 UTC): Bilder dieses Tages, Erdbeben nur bis dahin, Wechselkurse markiert', async () => {
  await setCursor(past);
  // the dated images must have moved from the newest image to the chosen day (or an earlier one)
  await settle(ids, 120000, `(rt) => ${JSON.stringify([L.image, L.recon, L.model])}.every((id) => (rt[id]?.time?.at ?? Infinity) <= ${past + 86400e3})`);
  await openPanel();
  const p = await panel(), rt = await store((s, ids) => Object.fromEntries(ids.map((id) => [id, s.runtime[id]?.time ?? null])), ids);
  const bad = [];
  for (const key of ['image', 'recon', 'model']) {
    const r = p[L[key]], at = rt[L[key]]?.at;
    if (!at) { bad.push(`${L[key]}: kein Bilddatum`); continue; }
    // the image of the chosen day – or, if the provider has none, an earlier one that is named as such
    if (ymd(at) === ymd(past)) { if (!r.text.includes(`Daten von ${ymd(past)}`)) bad.push(`${L[key]}: Text „${r.text}“`); }
    else if (!(at < past && r.warn && r.text.includes('nächster verfügbarer Stand'))) bad.push(`${L[key]}: Bild ${ymd(at)} ohne Hinweis („${r.text}“)`);
  }
  const q = rt[L.quakes];
  if (!q || q.at === null || q.at > past) bad.push(`Erdbeben: jüngster gezeigter Eintrag ${q?.at ? new Date(q.at).toISOString() : '–'} nicht vor dem gewählten Zeitpunkt`);
  if (!/Einträge bis zum gewählten Zeitpunkt/.test(p[L.quakes]?.text ?? '')) bad.push('Erdbeben-Text: ' + p[L.quakes]?.text);
  if (!(p[L.fx]?.kind === 'CURRENT' && p[L.fx].warn)) bad.push('Wechselkurse nicht als „folgt der Zeitleiste nicht“ markiert');
  if (!/berechnet für/.test(p[L.sun]?.text ?? '')) bad.push('Sonnenstand-Text: ' + p[L.sun]?.text);
  const fixed = await page.textContent('[data-testid="timeref-fixed"]').catch(() => null);
  if (!fixed || !/1 ohne Zeitbezug/.test(fixed)) bad.push('Knopf ohne „1 ohne Zeitbezug“: ' + fixed);
  if (bad.length) throw new Error(bad.join('; '));
  await shot('2-vergangenheit');
  return `Bild ${ymd(rt[L.image].at)} · Erdbeben bis ${new Date(q.at).toISOString().slice(0, 16)} · ${fixed}`;
});

await step('Zeitraum 1960–2031, Jahr 2029: IWF-Karte als Prognose, Prognose-Band ab dem ersten Prognosejahr der Daten', async () => {
  if (!imfFc) throw new Error('Datensatz nennt kein Prognosejahr');
  await page.click('.tl .seg button:has-text("1960 – 2031")');
  await setCursor(Date.UTC(2029, 6, 1));
  await settle(ids);
  await openPanel();
  const p = await panel();
  const imf = p[L.imf];
  if (imf?.kind !== 'FORECAST') throw new Error(`IWF-Karte 2029: ${imf?.kind} („${imf?.text}“)`);
  if (!imf.text.includes('Daten von 2029')) throw new Error('IWF-Text: ' + imf.text);
  // event layer: every entry lies before the chosen year – said so, not shown as if it were 2029
  const q = p[L.quakes];
  if (!q?.warn || !q.text.includes('danach keine Daten')) throw new Error(`Erdbeben 2029 ohne Hinweis: ${q?.warn ? 'warn' : 'ohne warn'} „${q?.text}“`);
  // seven rows must fit without scrolling at 1600×900
  const fit = await page.evaluate(() => { const l = document.querySelector('[data-testid="timeref-panel"] .tl-pop-list'); return l ? [l.scrollHeight, l.clientHeight] : null; });
  if (!fit || fit[0] > fit[1] + 1) throw new Error(`Liste rollt: ${fit?.join(' > ')} px`);
  const b = await bands();
  const fc = b.find((x) => x.k === 'FORECAST');
  if (!fc) throw new Error('kein Prognose-Band; vorhanden: ' + b.map((x) => x.k).join(', '));
  // position of the first forecast year on the 1960–2031 axis
  const a0 = Date.UTC(1960, 0, 1), b0 = Date.UTC(2031, 11, 31), want = ((Date.UTC(imfFc, 0, 1) - a0) / (b0 - a0)) * 100;
  const seg = fc.segs.find((s) => s.title.includes('Wirtschaftswachstum'));
  if (!seg) throw new Error('Prognose-Band ohne die IWF-Ebene: ' + JSON.stringify(fc.segs.map((s) => s.title)));
  if (Math.abs(seg.left - want) > 0.3) throw new Error(`Prognose-Band beginnt bei ${seg.left.toFixed(2)} % statt ${want.toFixed(2)} % (Jahr ${imfFc})`);
  const meas = b.find((x) => x.k === 'MEASURED' || x.k === 'ESTIMATED');
  if (!meas) throw new Error('kein Band für die beobachteten Jahre');
  await shot('3-prognose');
  return `IWF ${imf.kind}, Band ab ${seg.left.toFixed(2)} % (= ${imfFc}), Bänder ${b.map((x) => x.k).join(' ')} · Erdbeben: ${q.text.split(' · ')[0]} · Liste ${fit[0]}/${fit[1]} px`;
});

await step('Jahr 1990: Satellitenbild vor Beginn des Archivs → frühestes Bild, ausdrücklich als abweichend genannt', async () => {
  await setCursor(Date.UTC(1990, 6, 1));
  await settle(ids, 120000, `(rt) => (rt['${L.image}']?.time?.at ?? Infinity) < Date.UTC(2019, 0, 1)`);
  await openPanel();
  const p = await panel(), at = await store((s, id) => s.runtime[id]?.time?.at ?? null, L.image);
  const r = p[L.image];
  if (at && at > Date.UTC(1990, 11, 31)) {
    if (!(r.warn && r.text.includes('nächster verfügbarer Stand') && r.text.includes('gewählt 1990-07-01'))) throw new Error(`Bild ${ymd(at)} ohne Hinweis: „${r.text}“`);
  } else if (at) throw new Error('Bild aus 1990 gemeldet: ' + ymd(at));
  else if (!(r.warn && /keine Daten/.test(r.text))) throw new Error('ohne Bild, aber ohne Hinweis: ' + r.text);
  const imf = p[L.imf];
  if (!['MEASURED', 'ESTIMATED'].includes(imf?.kind)) throw new Error('IWF 1990: ' + imf?.kind);
  await shot('4-1990');
  return `${L.image}: ${r.text.slice(0, 90)} · IWF 1990 ${imf.kind}`;
});

await step('Bedienung: Knopf öffnet und schließt, Schließen-Kreuz, zurück zur Gegenwart', async () => {
  await page.click('[data-testid="timeref-panel"] .tl-pop-h button');
  await present('[data-testid="timeref-panel"]', false, 10000).catch(() => { throw new Error('Kreuz schließt nicht'); });
  await page.click('[data-testid="timeref-btn"]');
  await present('[data-testid="timeref-panel"]', true, 10000).catch(() => { throw new Error('Knopf öffnet nicht'); });
  await page.click('[data-testid="timeref-btn"]');
  await present('[data-testid="timeref-panel"]', false, 10000).catch(() => { throw new Error('Knopf schließt nicht'); });
  await page.click('.bt-sec button:has-text("JETZT")');
  await page.waitForFunction(() => window.__atlas.store.getState().live === true, null, { timeout: 10000, polling: 250 }).catch(() => { throw new Error('JETZT kehrt nicht zur Gegenwart zurück'); });
  await present('[data-testid="timeref-fixed"]', false, 10000).catch(() => { throw new Error('Hinweis „ohne Zeitbezug“ bleibt in der Gegenwart'); });
  return 'ok';
});

await browser.close();
const nOk = steps.filter((s) => s.ok).length;
writeFileSync(join(outDir, 'timeref.json'), JSON.stringify({ when: new Date().toISOString(), url, layers: L, steps, pageErrors: errs }, null, 1));
if (errs.length) console.log(`Seitenfehler: ${errs.length}\n  ${errs.slice(0, 5).join('\n  ')}`);
console.log(`\n${nOk}/${steps.length} Schritte bestanden`);
process.exit(nOk === steps.length && !errs.length ? 0 : 1);
