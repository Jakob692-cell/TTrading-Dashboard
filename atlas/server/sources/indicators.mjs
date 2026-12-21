// Country-level indicator time series from three statistical providers.
// One dataset ("indicator.series") serves the whole catalogue in server/core/indicators.mjs.
import { INDICATORS, INDICATOR_BY_ID } from '../core/indicators.mjs';
import { parseCsvRows } from '../lib/parse.mjs';

export const source = {
  id: 'worldbank',
  name: 'World Bank Open Data (WDI / WGI)',
  homepage: 'https://data.worldbank.org/',
  license: 'CC BY 4.0',
  categories: ['economy', 'population', 'energy', 'environment', 'digital', 'geopolitics'],
  auth: 'none',
  spatial: 'Staaten (ca. 217 Volkswirtschaften)',
  temporal: 'jährlich',
  update: 'mehrmals jährlich (WDI-Revisionen)',
  history: 'ab 1960 (je Indikator)',
  limits: 'keine Schlüssel; große Abfragen seitenweise (per_page ≤ 20.000)',
  reliability: 'hoch (amtliche Statistik, teils modellierte Schätzwerte – gekennzeichnet)',
};

const PROVIDERS = {
  wb: { name: 'World Bank Open Data', license: 'CC BY 4.0', url: (i) => `https://data.worldbank.org/indicator/${i.code}` },
  imf: { name: 'IMF World Economic Outlook (DataMapper)', license: 'IMF Terms (frei mit Quellenangabe)', url: (i) => `https://www.imf.org/external/datamapper/${i.code}@WEO` },
  owid: { name: 'Our World in Data', license: 'CC BY 4.0', url: (i) => `https://ourworldindata.org/grapher/${i.code}` },
};

const KOSOVO = new Set(['KOS', 'OWID_KOS', 'UVK', 'XKX', 'KSV']);
const normIso = (c) => (KOSOVO.has(c) ? 'XKX' : c);
const round = (v) => (Math.abs(v) >= 1e7 ? Math.round(v) : +v.toPrecision(7));

function toMatrix(points, world) {
  // points: Map iso3 -> Map year -> value
  let minY = Infinity, maxY = -Infinity;
  for (const m of points.values()) for (const y of m.keys()) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
  if (!Number.isFinite(minY)) return { years: [], series: {}, world: null };
  const years = [];
  for (let y = minY; y <= maxY; y++) years.push(y);
  const series = {};
  for (const [iso, m] of points) {
    const arr = new Array(years.length).fill(null);
    let any = false;
    for (const [y, v] of m) { arr[y - minY] = round(v); any = true; }
    if (any) series[iso] = arr;
  }
  let w = null;
  if (world?.size) { w = new Array(years.length).fill(null); for (const [y, v] of world) if (y >= minY && y <= maxY) w[y - minY] = round(v); }
  return { years, series, world: w };
}

async function loadWorldBank(ctx, ind, countries) {
  const thisYear = new Date().getUTCFullYear();
  const points = new Map(), world = new Map();
  let updated = null, title = null, page = 1, pages = 1;
  do {
    const url = `https://api.worldbank.org/v2/country/all/indicator/${ind.code}?format=json&per_page=20000&date=1960:${thisYear + 1}&page=${page}${ind.src ? `&source=${ind.src}` : ''}`;
    const j = await ctx.fetchJson(url, { timeoutMs: 90_000, retries: 2 });
    if (!Array.isArray(j) || !Array.isArray(j[1])) throw new Error(`World Bank: ${JSON.stringify(j?.[0]?.message ?? j).slice(0, 160)}`);
    pages = j[0].pages ?? 1; updated = j[0].lastupdated ?? updated;
    for (const r of j[1]) {
      if (r.value == null) continue;
      const iso = normIso(r.countryiso3code || '');
      const y = +r.date;
      if (!Number.isFinite(y)) continue;
      title ??= r.indicator?.value ?? null;
      if (iso === 'WLD') { world.set(y, r.value); continue; }
      if (!countries.has(iso)) continue;
      let m = points.get(iso); if (!m) { m = new Map(); points.set(iso, m); }
      m.set(y, r.value);
    }
    page++;
  } while (page <= pages);
  return { ...toMatrix(points, world), sourceUpdated: updated, providerTitle: title, fc: null };
}

async function loadImf(ctx, ind, countries) {
  const j = await ctx.fetchJson(`https://www.imf.org/external/datamapper/api/v1/${ind.code}`, { timeoutMs: 90_000, retries: 2 });
  const v = j?.values?.[ind.code];
  if (!v) throw new Error('IMF DataMapper: no values in response');
  const points = new Map(), world = new Map();
  for (const [code, ys] of Object.entries(v)) {
    const iso = normIso(code);
    const target = code === 'WEOWORLD' ? world : countries.has(iso) ? (points.get(iso) ?? points.set(iso, new Map()).get(iso)) : null;
    if (!target) continue;
    for (const [y, val] of Object.entries(ys)) if (val != null && Number.isFinite(+val)) target.set(+y, +val);
  }
  const thisYear = new Date().getUTCFullYear();
  return { ...toMatrix(points, world), sourceUpdated: null, providerTitle: null, fc: thisYear };
}

async function loadOwid(ctx, ind, countries) {
  const q = '?v=1&csvType=full&useColumnShortNames=true';
  const [csv, meta] = await Promise.all([
    ctx.fetchText(`https://ourworldindata.org/grapher/${ind.code}.csv${q}`, { timeoutMs: 120_000, retries: 2 }),
    ctx.fetchJson(`https://ourworldindata.org/grapher/${ind.code}.metadata.json${q}`, { timeoutMs: 60_000 }).catch(() => null),
  ]);
  const rows = parseCsvRows(csv);
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const ci = head.indexOf('code'), yi = head.indexOf('year');
  if (ci < 0 || yi < 0) throw new Error('OWID: unexpected CSV header ' + head.join(','));
  // value columns: every column after year that is numeric; projection column detected by name
  const valueCols = [];
  for (let c = 0; c < head.length; c++) { if (c === ci || c === yi || head[c] === 'entity' || head[c].startsWith('owid_region')) continue; valueCols.push(c); }
  let mainCol = ind.col ? head.indexOf(ind.col) : valueCols[0];
  if (mainCol < 0) mainCol = valueCols[0];
  const projCol = valueCols.find((c) => c !== mainCol && /project|variant_medium|forecast/.test(head[c])) ?? -1;
  const points = new Map(), world = new Map();
  let fc = null;
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const code = row[ci]; if (!code) continue;
    const y = +row[yi]; if (!Number.isFinite(y) || y < 1750) continue;
    let val = row[mainCol] !== '' && row[mainCol] !== undefined ? +row[mainCol] : NaN;
    if (!Number.isFinite(val) && projCol >= 0 && row[projCol] !== '' && row[projCol] !== undefined) {
      val = +row[projCol];
      if (Number.isFinite(val) && (fc === null || y < fc)) fc = y;
    }
    if (!Number.isFinite(val)) continue;
    if (code === 'OWID_WRL') { world.set(y, val); continue; }
    const iso = normIso(code);
    if (!countries.has(iso)) continue;
    let m = points.get(iso); if (!m) { m = new Map(); points.set(iso, m); }
    m.set(y, val);
  }
  const colMeta = meta?.columns ? Object.values(meta.columns)[0] : null;
  return {
    ...toMatrix(points, world), fc,
    sourceUpdated: colMeta?.lastUpdated ?? null,
    providerTitle: colMeta?.titleShort ?? colMeta?.titleLong ?? meta?.chart?.title ?? null,
    citation: colMeta?.citationShort ?? null,
    owidUnit: colMeta?.unit ?? null,
  };
}

export const datasets = [
  {
    id: 'wb.countries',
    title: 'Staatenliste (World Bank)',
    nominal: 'PERIODIC',
    ttlMs: 30 * 24 * 3600e3,
    staleOkMs: 400 * 24 * 3600e3,
    async load(ctx) {
      const j = await ctx.fetchJson('https://api.worldbank.org/v2/country?format=json&per_page=400', { timeoutMs: 60_000, retries: 2 });
      const list = [];
      for (const c of j[1] ?? []) {
        if (c.region?.value === 'Aggregates' || !c.id) continue;
        list.push({
          iso3: normIso(c.id), iso2: c.iso2Code, name: c.name, region: c.region?.value?.trim() ?? null, regionId: c.region?.id ?? null,
          income: c.incomeLevel?.value ?? null, incomeId: c.incomeLevel?.id ?? null,
          capital: c.capitalCity || null, lat: c.latitude ? +c.latitude : null, lon: c.longitude ? +c.longitude : null,
        });
      }
      return { data: { countries: list }, dataTime: Date.now(), count: list.length };
    },
  },
  {
    id: 'indicator.series',
    title: 'Länderindikatoren (Zeitreihen)',
    nominal: 'PERIODIC',
    ttlMs: 7 * 24 * 3600e3,
    staleOkMs: 500 * 24 * 3600e3,
    softWaitMs: 1500,
    params: { id: { enum: INDICATORS.map((i) => i.id) } },
    async load(ctx, p) {
      const ind = INDICATOR_BY_ID.get(p.id);
      const { value: cl } = await ctx.dataset('wb.countries');
      const countries = new Set(cl.countries.map((c) => c.iso3));
      countries.add('TWN'); // not in the World Bank list but present in IMF / OWID data
      const m = ind.p === 'wb' ? await loadWorldBank(ctx, ind, countries) : ind.p === 'imf' ? await loadImf(ctx, ind, countries) : await loadOwid(ctx, ind, countries);
      if (!m.years.length) throw new Error(`no data returned for indicator ${ind.id}`);
      const prov = PROVIDERS[ind.p];
      const data = {
        id: ind.id, years: m.years, series: m.series, world: m.world,
        fc: m.fc ?? null,                      // first year that is a projection (PROGNOSE), or null
        est: ind.kindAll === 'e',              // all values are modelled estimates (GESCHÄTZT)
        provider: { id: ind.p, name: prov.name, license: prov.license, url: prov.url(ind), title: m.providerTitle ?? null, citation: m.citation ?? null, updated: m.sourceUpdated ?? null },
      };
      const lastYear = m.years[m.years.length - 1];
      return { data, dataTime: Date.UTC(Math.min(lastYear, new Date().getUTCFullYear()), 11, 31), count: Object.keys(m.series).length };
    },
  },
];

// ---- one choropleth layer per indicator (rendered by the client's country-surface renderer) -------------
const FMT = { usd: 'si', pct: '0.0', num: '0.00', int: 'si' };
export const layers = INDICATORS.map((ind) => ({
  id: `ind-${ind.id.replace(/_/g, '-')}`, cat: ind.cat,
  title: { de: ind.de, en: ind.en },
  desc: {
    de: `Länderkarte „${ind.de}" (${ind.unit}). Quelle: ${PROVIDERS[ind.p].name}${ind.kindAll === 'e' ? ' – modellierte Schätzwerte' : ''}. Gezeigt wird je Land der jüngste verfügbare Jahreswert; über die Zeitleiste lassen sich frühere Jahre${ind.p === 'imf' ? ' und IWF-Projektionen' : ''} wählen.${ind.p === 'imf' ? ' Ab dem laufenden Jahr sind die Werte Projektionen des IWF; das jüngste Ist-Jahr kann für einzelne Länder noch auf Schätzungen des IWF beruhen – die Schnittstelle kennzeichnet das nicht je Land.' : ''}`,
    en: `Country map "${ind.en}" (${ind.unit}). Source: ${PROVIDERS[ind.p].name}${ind.kindAll === 'e' ? ' – modelled estimates' : ''}. Shows each country's most recent annual value; earlier years${ind.p === 'imf' ? ' and IMF projections' : ''} can be selected on the timeline.${ind.p === 'imf' ? ' From the current year on the values are IMF projections; the latest actual year may still rest on IMF estimates for some countries – the interface does not flag this per country.' : ''}`,
  },
  kind: 'custom', custom: 'choropleth', dataset: 'indicator.series', params: { id: ind.id },
  style: { indicator: ind.id, scale: ind.scale, pal: ind.pal, dir: ind.dir, unit: ind.unit, fmt: FMT[ind.fmt] ?? '0.00' },
  fields: [
    { key: 'value', de: ind.de, en: ind.en, unit: ind.unit, fmt: FMT[ind.fmt] ?? '0.00' },
    { key: 'year', de: 'Bezugsjahr', en: 'Reference year', fmt: 'text' },
    { key: 'kind', de: 'Art des Werts', en: 'Kind of value', fmt: 'text' },
    { key: 'rank', de: 'Rang (absteigend)', en: 'Rank (descending)', fmt: 'text' },
    { key: 'world', de: 'Welt (gleiches Jahr)', en: 'World (same year)', unit: ind.unit, fmt: FMT[ind.fmt] ?? '0.00' },
    { key: 'provider', de: 'Datenanbieter', en: 'Data provider', fmt: 'text' },
  ],
  titleField: 'title', linkField: 'url',
}));
