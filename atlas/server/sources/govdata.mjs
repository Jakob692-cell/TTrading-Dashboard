// GovData (Datenportal für Deutschland) and data.europa.eu — catalogue search only: which open datasets exist, who publishes
// them, under which licence and in which formats. The data of the listed datasets are not fetched here.
//
// govdata.search    — CKAN API of GovData, https://www.govdata.de/ckan/api/3/action/package_search (no key, no registration).
//   The catalogue's own metadata are published under "Datenlizenz Deutschland – Zero – Version 2.0" (catalogue record
//   "govdata-metadatenkatalog", checked 2026-12-20). Filters that were checked against the live API on that day:
//   organization:<portal id>, groups:<theme id>, and the file type as EU vocabulary URI (res_format:"…/file-type/CSV").
// dataeuropa.search — hub search API of data.europa.eu, https://data.europa.eu/api/hub/search/search (no key).
//   Written from the published API description of the portal software (openapi.yaml of gitlab.com/piveau/hub/piveau-hub-search,
//   read 2026-12-20): parameters q, filter (document type), facets (JSON text), page, limit, aggregation; dataset fields id,
//   title/description (one text per language), catalog, country, publisher.name, keywords[].label, issued, modified,
//   distributions[].format/.license. The envelope { result: { count, results } } is not spelled out in that description.
//   From the cloud development environment the portal's CDN refused every request (HTTP 403 "Request blocked"), so this
//   dataset HAS NOT RUN LIVE YET. The loader checks the shape of the answer and fails with a clear message instead of
//   returning half-read rows.
//
// Only catalogue facts leave this module (title, publishing organisation, licence, formats, dates, link); contact fields of
// the metadata records (names of contact persons, e-mail addresses) are never passed on.
import { ckanSearch, ckanRow, licenseLabel, formatLabel } from '../lib/ckan.mjs';
import { keepLoopAlive } from '../lib/geo-util.mjs';

export const source = {
  id: 'govdata',
  name: 'GovData und data.europa.eu (Katalogsuche offener Daten)',
  homepage: 'https://www.govdata.de/',
  license: 'Katalogdaten von GovData: Datenlizenz Deutschland – Zero – Version 2.0; Lizenz der nachgewiesenen Daten je Eintrag laut Feld „license“',
  attribution: 'GovData – Datenportal für Deutschland (www.govdata.de)',
  categories: ['osint', 'realestate'],
  auth: 'none',
  spatial: 'Deutschland (GovData: Bund, Länder, Kommunen) und Europa (data.europa.eu); Nachweis von Datensätzen, keine Geometrien',
  temporal: 'Stand der Kataloge zum Abrufzeitpunkt',
  update: 'Kataloge werden laufend aus den angeschlossenen Portalen aktualisiert',
  history: 'keine',
  limits: 'faire Nutzung: eine Anfrage zur Zeit, ≥ 1 s Abstand, höchstens 20 Treffer je Suche, Ergebnis-Cache 6 Stunden',
  reliability: 'hoch (amtliche Portale); Vollständigkeit der Angaben je Eintrag unterschiedlich',
  hosts: {
    'www.govdata.de': { minIntervalMs: 1000, concurrency: 1 },
    'data.europa.eu': { minIntervalMs: 1000, concurrency: 1 },
  },
};

const HOUR = 3600e3, DAY = 24 * HOUR;
const GOVDATA = 'https://www.govdata.de/ckan';
const EU_SEARCH = 'https://data.europa.eu/api/hub/search/search';
const FILE_TYPE = 'http://publications.europa.eu/resource/authority/file-type/';
const SERVICE_TYPES = { WMS: 'WMS_SRVC', WFS: 'WFS_SRVC', WMTS: 'WMTS_SRVC', WCS: 'WCS_SRVC' };

const COLUMNS = [
  { key: 'title', de: 'Titel', en: 'Title' },
  { key: 'publisher', de: 'Herausgeber', en: 'Publisher' },
  { key: 'portal', de: 'Portal', en: 'Portal' },
  { key: 'license', de: 'Lizenz', en: 'Licence' },
  { key: 'formats', de: 'Formate', en: 'Formats' },
  { key: 'modified', de: 'Geändert am', en: 'Modified' },
  { key: 'url', de: 'Katalogseite', en: 'Catalogue page' },
];

const QUERY = { pattern: /^[^\u0000-\u001f]{2,200}$/ };
const ROWS = { default: '10', enum: ['5', '10', '20'] };

/** "organization:x;groups:envi;format:CSV" -> Solr filter query for the GovData CKAN */
function govdataFilter(text) {
  if (!text) return '';
  return text.split(';').map((part) => {
    const i = part.indexOf(':'), key = part.slice(0, i), value = part.slice(i + 1);
    if (key === 'format') {
      const code = value.toUpperCase();
      return `+res_format:"${FILE_TYPE}${SERVICE_TYPES[code] ?? code}"`;
    }
    return `+${key}:${value.toLowerCase()}`;
  }).join(' ');
}

const day = (v) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v ?? '')); return m ? m[1] : null; };
const clean = (v, n) => {
  if (v === null || v === undefined || typeof v === 'object') return null;
  const s = String(v).replace(/\s+/g, ' ').trim();
  return s ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : null;
};
/** multilingual value of data.europa.eu ({de: "…", en: "…"} or plain text) -> text in the wanted language */
function euText(v, lang) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'string') return v;
  if (typeof v !== 'object' || Array.isArray(v)) return null;
  return [v[lang], v.de, v.en, ...Object.values(v)].find((s) => typeof s === 'string' && s.trim()) ?? null;
}
/** one dataset of the data.europa.eu search answer -> table row (same keys as the GovData rows) */
function euRow(d, lang) {
  const dist = Array.isArray(d.distributions) ? d.distributions : [];
  const formats = [...new Set(dist.map((x) => formatLabel(x?.format?.id ?? x?.format?.label ?? (typeof x?.format === 'string' ? x.format : null))).filter(Boolean))].slice(0, 12);
  const lic = dist.map((x) => x?.license).find(Boolean);
  const license = typeof lic === 'string' ? licenseLabel(lic) : lic ? clean(euText(lic.label, lang) ?? lic.id ?? lic.resource, 80) : null;
  const id = String(d.id ?? '');
  const row = {
    id,
    title: clean(euText(d.title, lang), 200) ?? id,
    publisher: clean(typeof d.publisher === 'string' ? d.publisher : d.publisher?.name, 120),
    portal: clean(euText(d.catalog?.title, lang) ?? d.catalog?.id, 120),
    country: clean(d.country?.id ?? d.catalog?.country?.id, 4)?.toUpperCase() ?? null,
    license,
    formats: formats.join(', ') || null,
    resources: dist.length,
    issued: day(d.issued), modified: day(d.modified),
    notes: clean(euText(d.description, lang), 320),
    tags: (Array.isArray(d.keywords) ? d.keywords : []).map((k) => (typeof k === 'string' ? k : euText(k?.label, lang))).filter(Boolean).slice(0, 8).join(', ') || null,
    url: id ? `https://data.europa.eu/data/datasets/${encodeURIComponent(id)}?locale=${lang}` : null,
  };
  for (const k of Object.keys(row)) if (row[k] === null || row[k] === undefined || row[k] === '') delete row[k];
  return row;
}

export const datasets = keepLoopAlive([
  {
    id: 'govdata.search',
    title: 'GovData: Suche nach offenen Datensätzen in Deutschland',
    nominal: 'PERIODIC',
    ttlMs: 6 * HOUR, staleOkMs: 30 * DAY, persist: false,
    sourceUrl: 'https://www.govdata.de/suche',
    params: {
      q: QUERY,
      rows: ROWS,
      // optional, up to three parts joined with ";": organization:<portal id> | groups:<theme id, e.g. envi, tran, regi> | format:<CSV, GEOJSON, WMS, WFS …>
      filter: { default: '', pattern: /^$|^(?:organization|groups|format):[A-Za-z0-9_.-]{2,80}(?:;(?:organization|groups|format):[A-Za-z0-9_.-]{2,80}){0,2}$/ },
      sort: { default: 'relevance', enum: ['relevance', 'modified'] },
    },
    async load(ctx, p) {
      const q = p.q.trim();
      const res = await ckanSearch(ctx, GOVDATA, { q, rows: Number(p.rows), fq: govdataFilter(p.filter), sort: p.sort === 'modified' ? 'metadata_modified desc' : '' });
      const rows = res.packages.map((pkg) => ckanRow(pkg, (x) => `https://www.govdata.de/suche/daten/${encodeURIComponent(x.name ?? x.id)}`));
      return {
        data: { rows, columns: COLUMNS, total: res.count, q, filter: p.filter || null },
        dataTime: Date.now(), count: rows.length,
        note: `${res.count} Treffer im Katalog, Stand des Katalogs zum Abrufzeitpunkt`,
      };
    },
  },
  {
    id: 'dataeuropa.search',
    title: 'data.europa.eu: Suche nach offenen Datensätzen in Europa',
    nominal: 'PERIODIC',
    ttlMs: 6 * HOUR, staleOkMs: 30 * DAY, persist: false,
    sourceUrl: 'https://data.europa.eu/data/datasets',
    license: 'Katalogdaten von data.europa.eu; Lizenz der nachgewiesenen Daten je Eintrag laut Feld „license“',
    attribution: 'data.europa.eu – Amt für Veröffentlichungen der Europäischen Union',
    params: {
      q: QUERY,
      rows: ROWS,
      country: { default: '', pattern: /^$|^[A-Za-z]{2}$/ },          // optional: only catalogues of one country (e.g. de)
      lang: { default: 'de', enum: ['de', 'en', 'fr'] },               // language of titles and descriptions where available
    },
    async load(ctx, p) {
      const q = p.q.trim();
      const qs = [`q=${encodeURIComponent(q)}`, 'filter=dataset', `limit=${Number(p.rows)}`, 'page=0', 'aggregation=false'];
      if (p.country) qs.push(`facets=${encodeURIComponent(JSON.stringify({ country: [p.country.toLowerCase()] }))}`);
      const j = await ctx.fetchJson(`${EU_SEARCH}?${qs.join('&')}`, { timeoutMs: 30_000, retries: 0 });
      if (!j || !Array.isArray(j.result?.results)) throw new Error('data.europa.eu: unerwartete Antwort (result.results fehlt)');
      const rows = j.result.results.filter((d) => d && typeof d === 'object').map((d) => euRow(d, p.lang));
      const total = Number(j.result.count);
      return {
        data: { rows, columns: [...COLUMNS.slice(0, 3), { key: 'country', de: 'Land', en: 'Country' }, ...COLUMNS.slice(3)], total: Number.isFinite(total) ? total : null, q, country: p.country ? p.country.toLowerCase() : null },
        dataTime: Date.now(), count: rows.length,
        note: `${Number.isFinite(total) ? total : 'unbekannt viele'} Treffer im Katalog, Stand des Katalogs zum Abrufzeitpunkt`,
      };
    },
  },
]);

// No layers: catalogue rows have no geometry (table form { rows, columns }).
export const layers = [];
