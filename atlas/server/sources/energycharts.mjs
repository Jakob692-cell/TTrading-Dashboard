// Energy-Charts (Fraunhofer ISE) – öffentliche Netto-Stromerzeugung je Energieträger in 36 europäischen Ländern.
//
// power.europe   die letzten 24 Stunden je Land in der Auflösung der Quelle (15 oder 60 Minuten): Erzeugung je
//                Energieträger, Last, Residuallast, Saldo des grenzüberschreitenden Stromhandels und die von
//                Energy-Charts berechneten Anteile erneuerbarer Energien an Erzeugung und Last. Grundlage der drei
//                Länderflächen-Ebenen „Strom: …“ (Darstellung: web/src/layers/renderers/choropleth.ts, style.mode 'series').
//
// Terms (checked 21.12.2026 in the API's OpenAPI document, https://api.energy-charts.info/openapi.json): "Unless stated
// otherwise … CC BY 4.0 … attribution to Energy-Charts.info"; every answer carries
// `license: "CC BY 4.0 (creativecommons.org/licenses/by/4.0), attribution: energy-charts.info"`. Exchange prices have
// other terms for most bidding zones – they are not loaded here.
// Limits (same document): per client IP and endpoint 2 requests per minute with a burst of 4, adjusted to the server
// load; HTTP 429 with Retry-After, which clients should honour (the fetcher does); responses should be cached.
// ATLAS therefore starts at most one request every 31 s on this host, asks for one country per request and asks for a
// country again after an hour at the earliest. The first request answers at once (one country); while the layer is
// shown the data hub continues the round in the background, up to four countries per step, so a complete first round
// takes about 20 minutes (measured: 19 min for 37 countries on 21.12.2026) and the map fills country by country. The result is kept in the cache (also across
// restarts). Every country keeps its own data time; nothing is interpolated or carried forward.
// Timing: the values arrive with a delay of about two hours (21.12.2026: generated 18:30 CET, available until
// 16:30 CET); timestamps mark the start of an interval.
import { UpstreamError } from '../lib/fetcher.mjs';

const API = 'https://api.energy-charts.info/v2/public_power';
const HOUR = 3600e3;
const WINDOW_MS = 24 * HOUR;
/** a country with values is asked again after an hour at the earliest; one that failed or had nothing after six */
const REFETCH_MS = HOUR, RETRY_MS = 6 * HOUR;
/** one background step stops starting requests after this long (with 31 s spacing: up to four countries) */
const STEP_MS = 95_000;
/** the renderer shows a country's latest interval as its current state only if it is at most this old */
export const MAX_AGE_MS = 12 * HOUR;

/** Energy-Charts country code → ISO 3166-1 alpha-3, in the order a first round asks for them (largest systems first).
 *  Not included: the aggregates "eu" and "all", and "uk": on 21.12.2026 the API delivered for the United Kingdom only six
 *  series in 30-minute steps whose generation values cover a small part of the British system (natural gas at most
 *  287 MW, onshore wind at most 702 MW within 24 hours), so a renewable share computed from them would misrepresent it. */
export const COUNTRIES = [
  ['de', 'DEU'], ['fr', 'FRA'], ['it', 'ITA'], ['es', 'ESP'], ['pl', 'POL'], ['se', 'SWE'], ['no', 'NOR'],
  ['nl', 'NLD'], ['be', 'BEL'], ['at', 'AUT'], ['ch', 'CHE'], ['cz', 'CZE'], ['fi', 'FIN'], ['pt', 'PRT'], ['gr', 'GRC'],
  ['ro', 'ROU'], ['dk', 'DNK'], ['hu', 'HUN'], ['ie', 'IRL'], ['sk', 'SVK'], ['bg', 'BGR'], ['rs', 'SRB'], ['ua', 'UKR'],
  ['hr', 'HRV'], ['si', 'SVN'], ['ba', 'BIH'], ['lt', 'LTU'], ['ee', 'EST'], ['lv', 'LVA'], ['lu', 'LUX'], ['me', 'MNE'],
  ['mk', 'MKD'], ['xk', 'XKX'], ['md', 'MDA'], ['cy', 'CYP'], ['ge', 'GEO'],
];

export const source = {
  id: 'energycharts',
  name: 'Energy-Charts (Fraunhofer ISE)',
  homepage: 'https://www.energy-charts.info/',
  license: 'CC BY 4.0',
  attribution: 'Energy-Charts.info (Fraunhofer ISE), CC BY 4.0',
  terms: 'https://api.energy-charts.info/',
  categories: ['energy'],
  auth: 'none',
  spatial: '36 europäische Länder (öffentliche Netto-Stromerzeugung, ohne industrielle Eigenerzeugung); das Vereinigte Königreich fehlt, weil die Quelle dafür nur Teilwerte liefert',
  temporal: '15 oder 60 Minuten je Land; Verzögerung meist rund 2 Stunden',
  update: 'laufend; ATLAS fragt jedes Land höchstens einmal je Stunde ab, solange eine Strom-Ebene gezeigt wird',
  history: 'Quelle ab 2015 (je Land verschieden); ATLAS lädt die letzten 24 Stunden',
  limits: 'je Client-IP und Endpunkt 2 Abrufe pro Minute (kurzzeitig 4), bei HTTP 429 gilt Retry-After; ATLAS startet höchstens einen Abruf je 31 s (ein Land je Abruf) – eine vollständige erste Runde dauert rund 20 Minuten (gemessen 21.12.2026: 19 min)',
  reliability: 'hoch (Fraunhofer ISE; Grundlage sind Daten der Übertragungsnetzbetreiber, der ENTSO-E-Transparenzplattform und der Strombörsen; Nachkorrekturen möglich). Das jeweils letzte Intervall kann noch unvollständig sein; eine Last von genau 0 MW (so füllt die Quelle ein noch offenes Intervall) wertet ATLAS samt Residuallast und Anteil an der Last als fehlend',
  hosts: { 'api.energy-charts.info': { minIntervalMs: 31_000, concurrency: 1 } },
};

const q = (ms) => new Date(ms).toISOString().slice(0, 16) + 'Z';
const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** one country, last 24 hours: rows up to the source's `available_until`, series without any value dropped */
export function parseCountry(j, cc) {
  if (!j || typeof j !== 'object' || !Array.isArray(j.data) || !Array.isArray(j.series)) throw new Error('unerwartete Antwort von Energy-Charts (kein data/series)');
  const until = Date.parse(j.available_until ?? '');
  const rows = j.data
    .map((r) => ({ t: Date.parse(r?.timestamp ?? ''), v: r?.values ?? {} }))
    .filter((r) => Number.isFinite(r.t) && (!Number.isFinite(until) || r.t <= until))
    .sort((a, b) => a.t - b.t);
  const s = {}, series = {};
  for (const se of j.series) {
    if (!se?.id || typeof se.id !== 'string') continue;
    const arr = rows.map((r) => fin(r.v[se.id]));
    if (!arr.some((v) => v !== null)) continue;
    s[se.id] = arr;
    series[se.id] = { name: String(se.name ?? se.id), unit: String(se.unit ?? j.unit ?? '') };
  }
  // a country's load of exactly 0 MW is impossible: the source fills a not yet complete last interval with 0 (seen for
  // Slovenia, 21.12.2026, with a residual load of −17 MW). That value and what is derived from it count as missing.
  if (s.load) for (let i = 0; i < s.load.length; i++) {
    if (s.load[i] !== 0) continue;
    for (const k of ['load', 'residual_load', 'renewable_share_of_load']) if (s[k]) s[k][i] = null;
  }
  for (const k of ['load', 'residual_load', 'renewable_share_of_load']) if (s[k] && !s[k].some((v) => v !== null)) { delete s[k]; delete series[k]; }
  // trailing rows without any value are no data (the window ends after the source's last interval)
  let n = rows.length;
  while (n > 0 && !Object.values(s).some((a) => a[n - 1] !== null)) n--;
  for (const k of Object.keys(s)) s[k] = s[k].slice(0, n);
  return {
    rec: {
      cc, t: rows.slice(0, n).map((r) => r.t), s,
      step: Number.isFinite(+j.interval_minutes) ? +j.interval_minutes : null,
      tz: typeof j.timezone === 'string' ? j.timezone : null,
      until: Number.isFinite(until) ? until : null,
      license: typeof j.license === 'string' ? j.license.slice(0, 200) : null,
    },
    series,
  };
}

/** newest interval of a country (ms) or null */
const newest = (c) => (c?.t?.length ? c.t[c.t.length - 1] : null);

/** which countries a step asks for: never asked first (in the order above), then the longest ago; a country with
 *  values after REFETCH_MS, one that failed or delivered nothing after RETRY_MS */
export function dueCountries(prev, now) {
  return COUNTRIES.map(([cc, iso], order) => ({ cc, iso, order, c: prev[iso] ?? null }))
    .filter(({ c }) => !c || now - (c.fetched ?? 0) >= (c.t?.length && !c.err ? REFETCH_MS : RETRY_MS))
    .sort((a, b) => (a.c ? a.c.fetched : -1) - (b.c ? b.c.fetched : -1) || a.order - b.order);
}

/** summary of the state for the hub: data time = oldest "current" country (conservative), count, note */
export function summarize(countries, now) {
  let withData = 0, pending = 0, failed = 0, oldestCur = Infinity, newestAll = -Infinity;
  for (const [, iso] of COUNTRIES) {
    const c = countries[iso];
    if (!c) { pending++; continue; }
    if (c.err) failed++;
    const t = newest(c);
    if (t === null) continue;
    withData++;
    if (now - t <= MAX_AGE_MS && t < oldestCur) oldestCur = t;
    if (t > newestAll) newestAll = t;
  }
  const dataTime = Number.isFinite(oldestCur) ? oldestCur : Number.isFinite(newestAll) ? newestAll : null;
  const parts = [`${withData} von ${COUNTRIES.length} Ländern mit Werten`];
  if (pending) parts.push(`${pending} noch nicht abgerufen (die Quelle erlaubt 2 Abrufe pro Minute; ATLAS fragt ein Land je 31 s ab, solange die Ebene gezeigt wird)`);
  if (failed) parts.push(`${failed} beim letzten Abruf ohne Werte oder gestört`);
  parts.push('Datenstand je Land im Inspektor; Datenstand der Ebene = ältester aktueller Länderwert');
  return { withData, pending, failed, dataTime, note: parts.join(' · ') };
}

/** client errors (404 & co.) concern one country; network trouble, 5xx and 429 concern the source */
const sourceFault = (e) => !(e instanceof UpstreamError) || !e.status || e.status === 429 || e.status >= 500;

export const datasets = [
  {
    id: 'power.europe',
    title: 'Strommix Europa: Erzeugung je Energieträger, Last und Anteil Erneuerbarer (letzte 24 h)',
    nominal: 'DELAYED',
    unit: 'MW; Anteile in %',
    ttlMs: 60_000,
    refreshMs: 60_000,
    staleOkMs: 7 * 24 * HOUR,
    sourceUrl: 'https://www.energy-charts.info/charts/power/chart.htm',
    async load(ctx, _p, previous) {
      const t0 = Date.now();
      const prevC = previous?.kind === 'country-series' && previous.countries && typeof previous.countries === 'object' ? previous.countries : {};
      const countries = { ...prevC };
      const series = { ...(previous?.kind === 'country-series' ? previous.series ?? {} : {}) };
      const due = dueCountries(prevC, t0);
      // the very first request answers the caller at once; later steps run in the background (data hub scheduler)
      const first = !Object.keys(prevC).length;
      let asked = 0, faults = 0, lastFault = null;
      for (const { cc, iso, c } of due) {
        if (asked >= (first ? 1 : 4) || (asked && Date.now() - t0 > STEP_MS)) break;
        asked++;
        try {
          const j = await ctx.fetchJson(`${API}?country=${cc}&start=${q(t0 - WINDOW_MS)}&end=${q(t0)}`, { timeoutMs: 40_000, retries: 1 });
          const { rec, series: ser } = parseCountry(j, cc);
          Object.assign(series, ser);
          countries[iso] = { ...rec, fetched: Date.now(), err: rec.t.length ? null : 'keine Werte in den letzten 24 Stunden' };
        } catch (e) {
          const msg = String(e?.message ?? e).slice(0, 240);
          // what was there stays (with its own timestamps); the error is shown with the country
          countries[iso] = { ...(c ?? { cc, t: [], s: {} }), fetched: Date.now(), err: msg };
          if (sourceFault(e)) { faults++; lastFault = e; if (e instanceof UpstreamError && e.status === 429) break; }
        }
      }
      // every request of this step failed at the source: report the source as disturbed (the hub keeps the cache)
      if (asked && faults === asked) throw lastFault instanceof UpstreamError ? lastFault : new UpstreamError(`Energy-Charts: ${lastFault?.message ?? 'Abruf fehlgeschlagen'}`, { host: 'api.energy-charts.info' });
      const sum = summarize(countries, Date.now());
      if (!sum.withData) throw new UpstreamError('Energy-Charts lieferte für kein Land Werte', { host: 'api.energy-charts.info' });
      return {
        data: {
          kind: 'country-series', total: COUNTRIES.length, maxAgeMs: MAX_AGE_MS, series, countries,
          // every country the source covers (ISO3), fetched or not: lets the client tell 'not yet fetched' from 'not covered'
          covered: COUNTRIES.map(([, iso]) => iso),
          provider: { name: 'Energy-Charts (Fraunhofer ISE)', license: 'CC BY 4.0', url: 'https://www.energy-charts.info/' },
          // the provider's own chart of one country ({lang}: de/en, {CC}: its country code in capitals)
          link: 'https://www.energy-charts.info/charts/power/chart.htm?l={lang}&c={CC}',
        },
        dataTime: sum.dataTime, count: sum.withData, note: sum.note,
        extra: { pending: sum.pending, failed: sum.failed, total: COUNTRIES.length },
      };
    },
  },
];

// ---- layers: three country maps from the same dataset ---------------------------------------------------------------
const MW = (key, de, en) => ({ key, de, en, unit: 'MW', fmt: '0.0' });
const FIELDS = [
  { key: 'renewable_share_of_generation', de: 'Anteil Erneuerbarer an der Erzeugung', en: 'Renewable share of generation', unit: '%', fmt: '0.0' },
  { key: 'renewable_share_of_load', de: 'Anteil Erneuerbarer an der Last', en: 'Renewable share of load', unit: '%', fmt: '0.0' },
  MW('load', 'Last (Netzlast)', 'Load'),
  MW('residual_load', 'Residuallast', 'Residual load'),
  MW('cross_border_electricity_trading', 'Stromhandel mit dem Ausland, Saldo (+ Import, − Export)', 'Cross-border trading, net (+ import, − export)'),
  MW('nuclear', 'Kernenergie', 'Nuclear'),
  MW('fossil_brown_coal_lignite', 'Braunkohle', 'Lignite'),
  MW('fossil_hard_coal', 'Steinkohle', 'Hard coal'),
  MW('fossil_gas', 'Erdgas', 'Natural gas'),
  MW('fossil_oil', 'Öl', 'Oil'),
  MW('fossil_coal_derived_gas', 'Kohlegas', 'Coal-derived gas'),
  MW('fossil_peat', 'Torf', 'Peat'),
  MW('fossil_oil_shale', 'Ölschiefer', 'Oil shale'),
  MW('wind_onshore', 'Wind an Land', 'Wind onshore'),
  MW('wind_offshore', 'Wind auf See', 'Wind offshore'),
  MW('solar', 'Solar', 'Solar'),
  MW('hydro_run_of_river', 'Laufwasser', 'Run-of-river hydro'),
  MW('hydro_water_reservoir', 'Speicherwasser', 'Reservoir hydro'),
  MW('hydro_pumped_storage', 'Pumpspeicher (Erzeugung)', 'Pumped storage (generation)'),
  MW('hydro_pumped_storage_consumption', 'Pumpspeicher (Verbrauch, negativ)', 'Pumped storage (consumption, negative)'),
  MW('battery', 'Batteriespeicher (Abgabe)', 'Battery storage (discharge)'),
  MW('battery_consumption', 'Batteriespeicher (Aufnahme, negativ)', 'Battery storage (charging, negative)'),
  MW('biomass', 'Biomasse', 'Biomass'),
  MW('geothermal', 'Geothermie', 'Geothermal'),
  MW('marine', 'Meeresenergie', 'Marine'),
  MW('other_renewables', 'Sonstige Erneuerbare', 'Other renewables'),
  MW('waste', 'Abfall', 'Waste'),
  MW('others', 'Sonstige', 'Others'),
  { key: 'other_series', de: 'Weitere Reihen der Quelle', en: 'Further series of the source', fmt: 'text' },
  { key: 'interval', de: 'Intervall (Beginn, Länge)', en: 'Interval (start, length)', fmt: 'text' },
  { key: 'fetched', de: 'Land zuletzt abgerufen', en: 'Country last fetched', fmt: 'datetime' },
  { key: 'error', de: 'Letzter Abruf für dieses Land', en: 'Last request for this country', fmt: 'text' },
];
export const SERIES_FIELDS = FIELDS.filter((f) => f.unit).map((f) => f.key);

const COMMON_DE = 'Quelle: Energy-Charts des Fraunhofer ISE (CC BY 4.0) – öffentliche Netto-Stromerzeugung ohne industrielle Eigenerzeugung; die Werte kommen meist rund zwei Stunden verzögert. Gezeigt wird je Land das letzte Intervall mit Wert (15 oder 60 Minuten; Zeitstempel = Beginn des Intervalls); Länder ohne Wert der letzten 12 Stunden bleiben ungefärbt. Über die Zeitleiste lässt sich jedes Intervall der letzten 24 Stunden wählen. ATLAS fragt jedes Land höchstens einmal je Stunde ab (die Quelle erlaubt 2 Abrufe pro Minute); beim ersten Einschalten füllt sich die Karte daher über rund 20 Minuten Land für Land.';
const COMMON_EN = 'Source: Energy-Charts by Fraunhofer ISE (CC BY 4.0) – public net electricity generation without industrial self-supply; values usually arrive about two hours late. Each country shows its latest interval with a value (15 or 60 minutes; timestamp = start of the interval); countries without a value from the last 12 hours stay uncoloured. The timeline selects any interval of the last 24 hours. ATLAS asks for each country at most once an hour (the source allows 2 requests per minute), so when first switched on the map fills country by country over about 25 minutes.';
const layer = (id, field, title, desc, style) => ({
  id, cat: 'energy', title,
  desc: { de: `${desc.de} ${COMMON_DE}`, en: `${desc.en} ${COMMON_EN}` },
  kind: 'custom', custom: 'choropleth', dataset: 'power.europe', params: {},
  style: { mode: 'series', field, ...style },
  fields: [FIELDS.find((f) => f.key === field), ...FIELDS.filter((f) => f.key !== field)],
  titleField: 'title', linkField: 'url', timeField: 't',
});

export const layers = [
  layer('strom-ee-anteil-erzeugung', 'renewable_share_of_generation',
    { de: 'Strom: Anteil Erneuerbarer an der Erzeugung (Europa)', en: 'Electricity: renewable share of generation (Europe)' },
    { de: 'Anteil erneuerbarer Energien an der öffentlichen Netto-Stromerzeugung je Land, wie Energy-Charts ihn berechnet (Prozent).', en: 'Share of renewable energy in public net electricity generation per country, as calculated by Energy-Charts (percent).' },
    { min: 0, max: 100, colormap: 'viridis', unit: '%', fmt: 'int' }),
  layer('strom-ee-anteil-last', 'renewable_share_of_load',
    { de: 'Strom: Anteil Erneuerbarer an der Last (Europa)', en: 'Electricity: renewable share of load (Europe)' },
    { de: 'Anteil erneuerbarer Erzeugung an der Netzlast je Land, wie Energy-Charts ihn berechnet (Prozent). Kann über 100 % liegen, wenn ein Land mehr erneuerbaren Strom erzeugt als es verbraucht.', en: 'Renewable generation as a share of grid load per country, as calculated by Energy-Charts (percent). Can exceed 100 % when a country generates more renewable power than it consumes.' },
    { min: 0, max: 100, colormap: 'viridis', unit: '%', fmt: 'int' }),
  layer('strom-handel-saldo', 'cross_border_electricity_trading',
    { de: 'Strom: Import und Export (Handelssaldo, Europa)', en: 'Electricity: imports and exports (trade balance, Europe)' },
    { de: 'Saldo des grenzüberschreitenden Stromhandels je Land in Megawatt, wie Energy-Charts ihn liefert: positiv = Nettoimport (rot), negativ = Nettoexport (blau). Es sind gehandelte, nicht physikalisch gemessene Flüsse.', en: 'Net cross-border electricity trading per country in megawatts as delivered by Energy-Charts: positive = net import (red), negative = net export (blue). These are traded, not physically measured flows.' },
    { colormap: 'rdbu', symmetric: true, scale: 'ssqrt', unit: 'MW', fmt: 'si' }),
];
