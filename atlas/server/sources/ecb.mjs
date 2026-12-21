// Europäische Zentralbank – Euro-Referenzkurse (ECB Data Portal, SDMX-REST, ohne Schlüssel).
//
// ecb.fx         the daily reference rates of every currency the ECB quotes against the euro (units of the currency per
//                euro), for the last 26 to 27 months – the Event Engine's detector "fx-move" compares the latest daily
//                change of each rate with that currency's own daily changes of the two years before
// ecb.fx.latest  one point per currency at the label point of the issuing country: latest rate and its change against
//                the previous rate, 30 days and one year earlier (map layer "Euro-Referenzkurse")
//
// Terms (checked 21.12.2026): "All publicly available ESCB statistics may be reused free of charge on the condition that
// the source is quoted" (ESCB statistics usage policy, URL in `terms` below). The ECB publishes the rates "for
// information purposes only"; they are not trading rates.
// Timing: the rates are set at the daily concertation at 14:15 CET/CEST on TARGET business days and published around
// 16:00; no rates on weekends and TARGET holidays.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCsvRows } from '../lib/parse.mjs';

const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web/public/data');
const API = 'https://data-api.ecb.europa.eu/service/data/EXR';
const PAGE = 'https://data.ecb.europa.eu/data/datasets/EXR';
const DAY = 864e5;

export const source = {
  id: 'ecb',
  name: 'Europäische Zentralbank – Euro-Referenzkurse',
  homepage: PAGE,
  license: 'frei mit Quellenangabe (Nutzungsrichtlinie für ESZB-Statistiken: „may be reused free of charge on the condition that the source is quoted“)',
  attribution: 'Quelle: Europäische Zentralbank (EZB), Euro-Referenzkurse',
  terms: 'https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html',
  categories: ['economy'],
  auth: 'none',
  spatial: 'rund 30 Währungen gegenüber dem Euro (je Währung das ausgebende Land)',
  temporal: 'täglich an TARGET-Geschäftstagen (Kurse von 14:15 MEZ/MESZ)',
  update: 'an Geschäftstagen gegen 16:00 MEZ/MESZ',
  history: 'ab 4. Januar 1999; geladen werden die letzten 26 bis 27 Monate',
  limits: 'keine Schlüssel; eine Abfrage für alle Währungen (rund 1,3 MB CSV); eine neue Abfrage dauerte bis knapp 3 Minuten, eine wiederholte unter 1 s',
  reliability: 'hoch (amtliche Referenzkurse; laut EZB nur zur Information, keine Handelskurse)',
  hosts: { 'data-api.ecb.europa.eu': { minIntervalMs: 2000, concurrency: 1 } },
};

/** currency → issuing country (ISO 3166 alpha-3) and names; codes the ECB quotes that are missing here show their code */
const CUR = {
  AUD: ['AUS', 'Australischer Dollar', 'Australian dollar'], BGN: ['BGR', 'Bulgarischer Lew', 'Bulgarian lev'],
  BRL: ['BRA', 'Brasilianischer Real', 'Brazilian real'], CAD: ['CAN', 'Kanadischer Dollar', 'Canadian dollar'],
  CHF: ['CHE', 'Schweizer Franken', 'Swiss franc'], CNY: ['CHN', 'Renminbi Yuan', 'Chinese yuan renminbi'],
  CZK: ['CZE', 'Tschechische Krone', 'Czech koruna'], DKK: ['DNK', 'Dänische Krone', 'Danish krone'],
  GBP: ['GBR', 'Pfund Sterling', 'Pound sterling'], HKD: ['HKG', 'Hongkong-Dollar', 'Hong Kong dollar'],
  HUF: ['HUN', 'Forint', 'Hungarian forint'], IDR: ['IDN', 'Rupiah', 'Indonesian rupiah'],
  ILS: ['ISR', 'Neuer Schekel', 'Israeli shekel'], INR: ['IND', 'Indische Rupie', 'Indian rupee'],
  ISK: ['ISL', 'Isländische Krone', 'Icelandic krona'], JPY: ['JPN', 'Yen', 'Japanese yen'],
  KRW: ['KOR', 'Won', 'South Korean won'], MXN: ['MEX', 'Mexikanischer Peso', 'Mexican peso'],
  MYR: ['MYS', 'Ringgit', 'Malaysian ringgit'], NOK: ['NOR', 'Norwegische Krone', 'Norwegian krone'],
  NZD: ['NZL', 'Neuseeland-Dollar', 'New Zealand dollar'], PHP: ['PHL', 'Philippinischer Peso', 'Philippine peso'],
  PLN: ['POL', 'Złoty', 'Polish zloty'], RON: ['ROU', 'Rumänischer Leu', 'Romanian leu'],
  RUB: ['RUS', 'Russischer Rubel', 'Russian rouble'], SEK: ['SWE', 'Schwedische Krone', 'Swedish krona'],
  SGD: ['SGP', 'Singapur-Dollar', 'Singapore dollar'], THB: ['THA', 'Baht', 'Thai baht'],
  TRY: ['TUR', 'Türkische Lira', 'Turkish lira'], USD: ['USA', 'US-Dollar', 'US dollar'],
  ZAR: ['ZAF', 'Rand', 'South African rand'],
};
export const currencyInfo = (code) => {
  const c = CUR[code];
  return { code, iso3: c?.[0] ?? null, de: c?.[1] ?? code, en: c?.[2] ?? code };
};

/** epoch ms of a local Europe/Berlin wall-clock time on a date (handles CET/CEST) */
export function berlinTime(date, hh = 14, mm = 15) {
  const guess = Date.parse(`${date}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00Z`);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(guess)).map((x) => [x.type, x.value]));
  const shown = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return guess - (shown - guess);
}

let LABEL = null;
/** label point and names of a country (Natural Earth, web/public/data/countries.json) */
function country(iso3) {
  if (!LABEL) {
    LABEL = new Map();
    for (const f of JSON.parse(readFileSync(path.join(DATA_DIR, 'countries.json'), 'utf8')).features) {
      const q = f.properties;
      // several features can share a code (Australia and the Ashmore and Cartier Islands are both AUS): the most populous wins
      if (!q.iso3 || !Number.isFinite(q.lx) || !Number.isFinite(q.ly)) continue;
      const had = LABEL.get(q.iso3);
      if (!had || (q.pop ?? 0) > had.pop) LABEL.set(q.iso3, { lon: q.lx, lat: q.ly, de: q.nameDe || q.name, en: q.name, pop: q.pop ?? 0 });
    }
  }
  return LABEL.get(iso3) ?? null;
}

const pct = (a, b) => (a != null && b != null && b > 0 ? Math.round((a / b - 1) * 1e4) / 100 : null);

/** value of a series at the last date ≤ day (index search on the sorted date list); null when none within maxBack days */
function valueAtOrBefore(dates, vals, day, maxBack = 7) {
  for (let i = dates.length - 1; i >= 0; i--) {
    if (dates[i] > day) continue;
    if ((Date.parse(day) - Date.parse(dates[i])) / DAY > maxBack) return null;
    if (vals[i] != null) return { v: vals[i], date: dates[i] };
  }
  return null;
}

export const datasets = [{
  id: 'ecb.fx',
  title: 'Euro-Referenzkurse (Tagesreihen)',
  nominal: 'PERIODIC',
  ttlMs: 2 * 3600e3,
  staleOkMs: 30 * DAY,
  unit: 'Währungseinheiten je Euro',
  sourceUrl: PAGE,
  async load(ctx) {
    // from the first day of the month 26 months back: two years of daily changes as the detector's baseline plus the
    // latest weeks. The start stays the same for a whole month: the API answers a repeated query within a second, a new
    // one can take minutes.
    const s0 = new Date();
    s0.setUTCDate(1); s0.setUTCMonth(s0.getUTCMonth() - 26);
    const start = s0.toISOString().slice(0, 10);
    const text = await ctx.fetchText(`${API}/D..EUR.SP00.A?format=csvdata&detail=dataonly&startPeriod=${start}`, { timeoutMs: 300_000 });
    const rows = parseCsvRows(text);
    const head = rows.shift() ?? [];
    const ix = Object.fromEntries(head.map((h, i) => [h.trim(), i]));
    for (const k of ['CURRENCY', 'TIME_PERIOD', 'OBS_VALUE']) if (ix[k] === undefined) throw new Error(`EZB-Antwort ohne Spalte ${k}`);
    const by = new Map();      // currency → Map(date → value)
    const dateSet = new Set();
    for (const r of rows) {
      const cur = r[ix.CURRENCY], date = r[ix.TIME_PERIOD], v = parseFloat(r[ix.OBS_VALUE]);
      if (!cur || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !Number.isFinite(v) || v <= 0) continue;
      if (!by.has(cur)) by.set(cur, new Map());
      by.get(cur).set(date, v);
      dateSet.add(date);
    }
    const dates = [...dateSet].sort();
    if (dates.length < 100 || by.size < 10) throw new Error(`EZB-Antwort unvollständig (${by.size} Währungen, ${dates.length} Tage)`);
    const series = {}, currencies = [];
    for (const [cur, m] of [...by].sort((a, b) => a[0].localeCompare(b[0]))) {
      series[cur] = dates.map((d) => m.get(d) ?? null);
      const days = [...m.keys()].sort(), info = currencyInfo(cur), geo = info.iso3 ? country(info.iso3) : null;
      currencies.push({ ...info, first: days[0], last: days[days.length - 1], url: `${PAGE}/EXR.D.${cur}.EUR.SP00.A`,
        countryDe: geo?.de ?? null, countryEn: geo?.en ?? null, lon: geo?.lon ?? null, lat: geo?.lat ?? null });
    }
    const lastDate = dates[dates.length - 1];
    const quoted = currencies.filter((c) => c.last === lastDate).length;
    return {
      data: { dates, series, currencies, lastDate, unit: 'Währungseinheiten je Euro', time: '14:15 MEZ/MESZ' },
      dataTime: berlinTime(lastDate), count: quoted,
      note: `${quoted} Währungen am ${lastDate}; ${currencies.length - quoted} nicht mehr notiert (z. B. seit dem Euro-Beitritt des Landes)`,
    };
  },
}, {
  id: 'ecb.fx.latest',
  title: 'Euro-Referenzkurse (jüngster Stand je Währung)',
  nominal: 'PERIODIC',
  ttlMs: 2 * 3600e3,
  staleOkMs: 30 * DAY,
  unit: 'Währungseinheiten je Euro; Veränderungen in %',
  sourceUrl: PAGE,
  async load(ctx) {
    const { value: d, meta } = await ctx.dataset('ecb.fx');
    // a failed refresh of the series must not look like a fresh state here: fail, so this dataset shows OFFLINE too
    if (meta.stale && meta.error) throw new Error(`EZB-Kursreihen derzeit nicht abrufbar (${meta.error})`);
    const features = [];
    for (const c of d.currencies) {
      if (c.last !== d.lastDate) continue;            // no longer quoted
      const vals = d.series[c.code], i = d.dates.length - 1, v = vals[i];
      let j = i - 1;
      while (j >= 0 && vals[j] == null) j--;
      const prev = j >= 0 ? { v: vals[j], date: d.dates[j] } : null;
      const back = (days) => valueAtOrBefore(d.dates, vals, new Date(Date.parse(d.lastDate) - days * DAY).toISOString().slice(0, 10));
      const m30 = back(30), y1 = back(365);
      if (c.lon == null || c.lat == null) continue;   // no place on the map (none of the current currencies)
      const chg1d = pct(v, prev?.v);
      features.push({
        id: c.code, code: c.code, lon: c.lon, lat: c.lat, iso3: c.iso3, country: c.countryDe,
        title: `${c.code} · ${c.de}`, t: berlinTime(d.lastDate), date: d.lastDate,
        rate: v, prevRate: prev?.v ?? null, prevDate: prev?.date ?? null,
        chg1d, chg30d: pct(v, m30?.v), chg1y: pct(v, y1?.v),
        euro: chg1d == null || chg1d === 0 ? 'unverändert' : chg1d > 0 ? 'Euro teurer (Währung schwächer zum Euro)' : 'Euro billiger (Währung stärker zum Euro)',
        url: c.url,
      });
    }
    if (!features.length) throw new Error('keine aktuell notierte Währung');
    return { data: { features }, dataTime: meta.dataTime ?? berlinTime(d.lastDate), count: features.length, note: `Stand ${d.lastDate}, Kurse von 14:15 MEZ/MESZ` };
  },
}];

const RAMP = [[-1.5, '#2f81f7'], [-0.4, '#79b8ff'], [0, '#8b949e'], [0.4, '#f0b45b'], [1.5, '#f2711c']];
export const layers = [{
  id: 'ecb-referenzkurse', cat: 'economy',
  title: { de: 'Euro-Referenzkurse (EZB)', en: 'Euro reference rates (ECB)' },
  desc: {
    de: 'Amtliche Referenzkurse der Europäischen Zentralbank für rund 30 Währungen, je Währung am Ländermittelpunkt des ausgebenden Landes. Farbe: Veränderung des Kurses (Währungseinheiten je Euro) gegenüber dem vorigen Geschäftstag – positiv heißt, der Euro wurde teurer. Kurse von 14:15 MEZ/MESZ, veröffentlicht an Geschäftstagen gegen 16:00; laut EZB nur zur Information, keine Handelskurse.',
    en: 'Official euro reference rates of the European Central Bank for about 30 currencies, each at the label point of the issuing country. Colour: change of the rate (currency units per euro) against the previous business day – positive means the euro became dearer. Rates of 14:15 CET/CEST, published on business days around 16:00; according to the ECB for information only, not trading rates.',
  },
  kind: 'points', dataset: 'ecb.fx.latest',
  style: { shape: 'circle', size: 8, color: { field: 'chg1d', stops: RAMP }, label: { field: 'code' } },
  legend: { type: 'ramp', title: { de: 'Kursänderung zum Vortag (Währung je Euro)', en: 'Change on the previous day (currency per euro)' }, unit: '%', stops: RAMP },
  fields: [
    { key: 'rate', de: 'Kurs (Währungseinheiten je Euro)', en: 'Rate (currency units per euro)', fmt: 'exact' },
    { key: 'date', de: 'Kurstag (14:15 MEZ/MESZ)', en: 'Rate date (14:15 CET/CEST)', fmt: 'text' },
    { key: 'chg1d', de: 'Veränderung zum vorigen Kurs', en: 'Change on the previous rate', unit: '%', fmt: '0.00' },
    { key: 'prevRate', de: 'Vorheriger Kurs (Währungseinheiten je Euro)', en: 'Previous rate (currency units per euro)', fmt: 'exact' },
    { key: 'prevDate', de: 'Vorheriger Kurstag', en: 'Previous rate date', fmt: 'text' },
    { key: 'euro', de: 'Richtung', en: 'Direction', fmt: 'text' },
    { key: 'chg30d', de: 'Veränderung in 30 Tagen', en: 'Change over 30 days', unit: '%', fmt: '0.00' },
    { key: 'chg1y', de: 'Veränderung in einem Jahr', en: 'Change over one year', unit: '%', fmt: '0.00' },
    { key: 'country', de: 'Land', en: 'Country', fmt: 'text' },
  ],
  titleField: 'title', linkField: 'url', defaultOn: false,
}];
