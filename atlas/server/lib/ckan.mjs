// CKAN catalogue search (DCAT-AP.de flavour) shared by the open-data search adapters (GovData, Hamburg, Schleswig-Holstein).
// Only catalogue facts leave this module: title, publishing organisation, licence, formats, dates, links.
// Contact fields of the metadata records (author/maintainer names, e-mail addresses, contact_* extras) are never passed on.

const LICENSE_LABELS = {
  'dl-by-de/2.0': 'Datenlizenz Deutschland – Namensnennung 2.0',
  'dl-zero-de/2.0': 'Datenlizenz Deutschland – Zero 2.0',
  'dl-by-de/1.0': 'Datenlizenz Deutschland – Namensnennung 1.0',
  'dl-by-nc-de/1.0': 'Datenlizenz Deutschland – Namensnennung – nicht kommerziell 1.0',
  'cc-by/4.0': 'CC BY 4.0', 'cc-by-de/3.0': 'CC BY 3.0 DE', 'cc-by': 'CC BY', 'cc-by/3.0': 'CC BY 3.0',
  'cc-by-sa/4.0': 'CC BY-SA 4.0', 'cc-by-sa-de/3.0': 'CC BY-SA 3.0 DE', 'cc-by-sa': 'CC BY-SA',
  'cc-by-nc/4.0': 'CC BY-NC 4.0', 'cc-by-nd/4.0': 'CC BY-ND 4.0', 'cc-by-nc-sa/4.0': 'CC BY-NC-SA 4.0',
  'cc-zero': 'CC0 1.0', 'cc-pdm/1.0': 'Public Domain Mark 1.0',
  'odc-odbl': 'ODbL 1.0', 'odbl': 'ODbL 1.0', 'odc-by': 'ODC-BY 1.0', 'odc-pddl': 'ODC PDDL 1.0',
  'geoNutz/20130319': 'GeoNutzV', 'geonutz/20130319': 'GeoNutzV', 'geonutzv-de-2013-03-19': 'GeoNutzV',
  'officialWork': 'Amtliches Werk (§ 5 UrhG)', 'other-open': 'andere offene Lizenz', 'other-closed': 'andere geschlossene Lizenz',
  'other-freeware': 'andere freie Lizenz', 'other-opensource': 'andere Open-Source-Lizenz', 'other-commercial': 'andere kommerzielle Lizenz',
};

/** licence URI / id of a DCAT-AP.de record -> short readable label (unknown ids are returned unchanged) */
export function licenseLabel(v) {
  if (!v) return null;
  const s = String(v).trim();
  const tail = s.replace(/^https?:\/\/dcat-ap\.de\/def\/licenses\//i, '').replace(/^https?:\/\/www\.govdata\.de\//i, '')
    .replace(/\/(\d+)_(\d+)$/, '/$1.$2');   // some records write ".../dl-zero-de/2_0"
  return LICENSE_LABELS[tail] ?? LICENSE_LABELS[tail.replace('dl-de/by-2-0', 'dl-by-de/2.0').replace('dl-de/zero-2-0', 'dl-zero-de/2.0')] ?? tail.slice(0, 80);
}

/** "http://publications.europa.eu/resource/authority/file-type/WMS_SRVC" -> "WMS" */
export function formatLabel(v) {
  if (!v) return null;
  const s = String(v).trim();
  const tail = s.includes('/') && /^https?:/i.test(s) ? s.slice(s.lastIndexOf('/') + 1) : s;
  return tail.replace(/_SRVC$/i, '').toUpperCase().slice(0, 20) || null;
}

/** extras array [{key, value}] -> plain object */
export function ckanExtras(pkg) {
  const o = {};
  for (const e of pkg?.extras ?? []) if (e && typeof e.key === 'string') o[e.key] = e.value;
  return o;
}

const day = (v) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v ?? '')); return m ? m[1] : null; };
const clean = (v, n) => { const s = String(v ?? '').replace(/\s+/g, ' ').trim(); return s ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : null; };

/**
 * one CKAN package -> compact table row. pageUrl(pkg) builds the link to the catalogue page.
 * publisher: publishing organisation as named in the record (extras.publisher_name, else the CKAN organisation).
 */
export function ckanRow(pkg, pageUrl) {
  const x = ckanExtras(pkg);
  const res = Array.isArray(pkg.resources) ? pkg.resources : [];
  const formats = [...new Set(res.map((r) => formatLabel(r.format)).filter(Boolean))].slice(0, 12);
  const licRaw = pkg.license_id || res.map((r) => r.license).find(Boolean) || pkg.license_title || null;
  const row = {
    id: String(pkg.name ?? pkg.id ?? ''),
    title: clean(pkg.title, 200) ?? String(pkg.name ?? ''),
    publisher: clean(x.publisher_name, 120) ?? clean(pkg.organization?.title, 120),
    portal: clean(pkg.organization?.title, 120),
    license: licenseLabel(licRaw),
    attributionText: clean(x.licenseAttributionByText ?? res.map((r) => r.licenseAttributionByText).find(Boolean), 200),
    formats: formats.join(', ') || null,
    resources: res.length,
    type: clean(pkg.type, 40),
    issued: day(x.issued) ?? day(pkg.metadata_created),
    modified: day(x.modified) ?? day(pkg.metadata_modified),
    from: day(x.temporal_start), to: day(x.temporal_end),
    notes: clean(pkg.notes, 320),
    tags: (pkg.tags ?? []).map((t) => t?.display_name ?? t?.name).filter(Boolean).slice(0, 8).join(', ') || null,
    url: pageUrl ? pageUrl(pkg) : null,
  };
  for (const k of Object.keys(row)) if (row[k] === null || row[k] === undefined || row[k] === '') delete row[k];
  return row;
}

/**
 * package_search on a CKAN portal. base = portal root (e.g. "https://www.govdata.de/ckan").
 * Returns { count, packages } (raw packages; map them with ckanRow).
 */
export async function ckanSearch(ctx, base, { q = '', rows = 10, start = 0, fq = '', sort = '', retries = 1, timeoutMs = 30_000 } = {}) {
  const qs = [`q=${encodeURIComponent(q)}`, `rows=${rows}`];
  if (start) qs.push(`start=${start}`);
  if (fq) qs.push(`fq=${encodeURIComponent(fq)}`);
  if (sort) qs.push(`sort=${encodeURIComponent(sort)}`);
  const j = await ctx.fetchJson(`${base}/api/3/action/package_search?${qs.join('&')}`, { timeoutMs, retries });
  if (!j || j.success !== true || !Array.isArray(j.result?.results)) throw new Error('CKAN: unerwartete Antwort (success/result.results fehlt)');
  return { count: Number(j.result.count) || 0, packages: j.result.results };
}
