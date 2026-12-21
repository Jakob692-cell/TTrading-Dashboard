// OpenAlex (https://openalex.org): open index of scholarly works, their authors, the institutions in the authors'
// affiliations and the funders named for the works. REST API https://api.openalex.org.
//
// Licence: "Every record is released under a CC0 public-domain license" (https://help.openalex.org/access/pricing/);
// the service itself is governed by the terms of service (https://openalex.org/OpenAlex_termsofservice.pdf).
// Access (https://help.openalex.org/api/authentication/, read 2026-12-21): no key needed. Without a key every network
// has US$ 0.10 a day and at most 10 requests a second; a record by ID is free, a filtered list costs US$ 0.0001, a
// full-text search US$ 0.001 (https://help.openalex.org/access/example-costs/); the autocomplete endpoint reports cost 0.
// The former "polite pool" (mailto parameter) was replaced by API keys in February 2026: "mailto no longer raises your
// limits", and a real address in mailto puts the request on a second, shared budget
// (https://help.openalex.org/api/deprecations/). So no mailto is sent. The optional setting openalex.apiKey (a free
// personal key, US$ 1 a day) goes out only if the owner entered one, as "Authorization: Bearer" header – never in a URL
// or in a stored source link. ATLAS sends one request a second and reads one page (at most 25 records) per action; a
// search is one autocomplete request plus at most one filtered list (the types of the organisations found).
//
// Identity: openalex-institution (I…), openalex-funder (F…), openalex-author (A…), openalex-work (W…) – the OpenAlex key
// without URL, upper-case letter. Further xrefs: ror, wikidata, grid, crossref-funder and the generic `openalex` (the
// form of Wikidata P10283) for organisations, doi (lower case) for works, the primary ORCID for authors. OpenAlex keeps
// an organisation's roles (institution, funder) in separate records; both are read, so every ID of the organisation
// yields the same bundle.
//
// Persons: author profiles are assembled by OpenAlex from publications (algorithmic disambiguation; its documentation:
// a profile can mix works of different people or be split). Stored are only name, OpenAlex ID, ORCID, profile links,
// affiliations and works – no name variants (OpenAlex's variants contain birth years and text fragments), no metrics.
// Profiles that OpenAlex types as organisation or software are not imported as persons.
//
// Relations, all "berichtet" – OpenAlex derives them from publication metadata and the texts ("funders are inferred
// and matched, they can be wrong", https://help.openalex.org/data/funders/): author VEROEFFENTLICHTE work; author
// GEHOERT_ZU institution for affiliations named in works of at least two different years or among the latest ones (an
// author's list holds every institution any linked work carries, often more than a hundred); the first and last year
// become validFrom/validTo, with an open end when the last year is this or the previous one; funder FINANZIERTE work
// with the award numbers OpenAlex names. Abstracts are neither read nor stored.
import { rorId, doi as doiOf, orcid as orcidOf, funderId, openalexId, qid } from './_ids.mjs';
import { namesMatch } from './_match.mjs';

const API = 'https://api.openalex.org';
const WEB = 'https://openalex.org';
const page = (k) => `${WEB}/${k}`;
const PER_PAGE = 25;
const MAX_AUTHORS = 50, MAX_FUNDERS = 25, MAX_AFFILIATIONS = 25;
const TYPES = ['institution', 'organisation', 'company', 'authority', 'person', 'publication'];
const ORG_TYPES = ['institution', 'organisation', 'company', 'authority'];
const SCHEME = { I: 'openalex-institution', F: 'openalex-funder', A: 'openalex-author', W: 'openalex-work' };
const NOT_A_PERSON = new Set(['organization', 'software-agent']); // https://help.openalex.org/data/author-types/
const AUTHORED = 'Autorenschaft laut OpenAlex';
const WORK_SELECT = 'id,doi,display_name,publication_date,publication_year,type,primary_location';

const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());
/** titles carry markup such as <i>, <sub> or <scp>; "a < b" stays */
const plain = (s) => clean(String(s ?? '').replace(/<\/?[a-z][a-z0-9:-]*(?:\s[^<>]*)?\/?>/gi, ' '));
const day = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : undefined);
const today = () => new Date().toISOString().slice(0, 10);
const keyOf = (s, letter) => openalexId(s, letter);
const grid = (v) => (/^grid\.\d+\.[0-9a-f]{1,2}$/i.test(clean(v)) ? clean(v).toLowerCase() : null);
const regionDe = (() => { try { return new Intl.DisplayNames(['de'], { type: 'region' }); } catch { return null; } })();
const langDe = (() => { try { return new Intl.DisplayNames(['de'], { type: 'language' }); } catch { return null; } })();
const countryDe = (cc) => { try { return (cc && regionDe?.of(String(cc).toUpperCase())) || clean(cc); } catch { return clean(cc); } };
const languageDe = (code) => { try { return (code && langDe?.of(code)) || clean(code); } catch { return clean(code); } };
const cc = (s) => clean(s).toUpperCase() || undefined;
/** for comparing names only (never for merging): lower case, letters and digits */
const norm = (s) => clean(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '');
/** a byline that carries the name of its own institution is a corporate author, not a person ("Deutsche Forschungsgemeinschaft") */
const corporateName = (name, institutions) => { const n = norm(name); return !!n && (institutions ?? []).some((i) => norm(i?.display_name) === n); };

/** OpenAlex institution types (the ROR types, https://help.openalex.org/data/institution-types/) */
const TYPE_DE = { education: 'Bildung', healthcare: 'Gesundheitswesen', company: 'Unternehmen', archive: 'Archiv', nonprofit: 'gemeinnützige Organisation', government: 'staatlich betrieben', facility: 'Forschungseinrichtung', funder: 'Forschungsförderer', other: 'sonstige' };
const ROLE_DE = { institution: 'Einrichtung', funder: 'Förderer', publisher: 'Verlag' };
const WORK_DE = { article: 'Artikel', 'book-chapter': 'Buchkapitel', book: 'Buch', dataset: 'Datensatz', preprint: 'Preprint', dissertation: 'Dissertation', review: 'Übersichtsarbeit', letter: 'Leserbrief', editorial: 'Editorial', erratum: 'Korrektur', report: 'Bericht', 'peer-review': 'Gutachten (Peer Review)', 'reference-entry': 'Nachschlageeintrag', standard: 'Norm', paratext: 'Begleittext', 'supplementary-materials': 'Ergänzungsmaterial', retraction: 'Rückzugsmitteilung', grant: 'Förderung', libguides: 'Bibliotheksleitfaden', other: 'sonstige' };
const OA_DE = { gold: 'Gold', green: 'Grün (Repositorium)', hybrid: 'Hybrid', bronze: 'Bronze (frei lesbar ohne Lizenz)', diamond: 'Diamant', closed: 'geschlossen' };

/** entity type as in the ROR connector: teaching, research and care units are institutions; companies; public bodies */
function typeOf(t) {
  if (t === 'education' || t === 'facility' || t === 'healthcare' || t === 'archive') return 'institution';
  if (t === 'company') return 'company';
  if (t === 'government') return 'authority';
  return 'organisation'; // nonprofit, funder, other, unknown
}
const place = (g) => (g ? [clean(g.city), g.region && g.region !== g.city ? clean(g.region) : null, countryDe(g.country_code) || clean(g.country)].filter(Boolean).join(', ') : '');

const apiKey = (ctx) => String(ctx.config?.get?.('openalex.apiKey') ?? '').trim();
async function get(ctx, path, params) {
  const k = apiKey(ctx);
  const url = `${API}${path}${params ? `?${new URLSearchParams(params)}` : ''}`;
  const r = await ctx.fetchUp(url, { as: 'json', okStatuses: [200, 401, 403, 404], timeoutMs: 25_000, ...(k ? { headers: { Authorization: `Bearer ${k}` } } : {}) });
  if (r.status === 404) return null;
  if (r.status === 401 || r.status === 403) throw new Error(`OpenAlex: Zugriff abgelehnt (HTTP ${r.status})${k ? ' – den eingetragenen Schlüssel „openalex.apiKey“ prüfen (ein neuer Schlüssel gilt erst, wenn seine E-Mail-Adresse bestätigt ist)' : ''}`);
  return r.data;
}
/** DOIs may contain characters that must be escaped in a path; the slash stays */
const doiPath = (d) => `/works/doi:${encodeURIComponent(d).replace(/%2F/gi, '/')}`;

// ---- records ---------------------------------------------------------------------------------------------------------
/** an organisation with all its OpenAlex roles: the institution and the funder record (either may be missing) */
async function org(ctx, path, role) {
  const first = await get(ctx, path);
  if (!first?.id) return null;
  const other = (rec, r, letter) => keyOf((rec.roles ?? []).find((x) => x.role === r)?.id, letter);
  let inst = role === 'institution' ? first : null, fund = role === 'funder' ? first : null;
  if (inst) { const f = other(inst, 'funder', 'F'); if (f) fund = await get(ctx, `/funders/${f}`); }
  else { const i = other(fund, 'institution', 'I'); if (i) inst = await get(ctx, `/institutions/${i}`); }
  return { kind: 'org', inst: inst?.id ? inst : null, fund: fund?.id ? fund : null };
}
const record = (kind) => async (ctx, path) => { const r = await get(ctx, path); return r?.id ? { kind, rec: r } : null; };
const author = record('author'), work = record('work');

/** the record behind an identifier, or null */
async function lookup(ctx, scheme, value) {
  const v = clean(value);
  switch (scheme) {
    case SCHEME.I: { const k = keyOf(v, 'I'); return k ? org(ctx, `/institutions/${k}`, 'institution') : null; }
    case SCHEME.F: { const k = keyOf(v, 'F'); return k ? org(ctx, `/funders/${k}`, 'funder') : null; }
    case SCHEME.A: { const k = keyOf(v, 'A'); return k ? author(ctx, `/authors/${k}`) : null; }
    case SCHEME.W: { const k = keyOf(v, 'W'); return k ? work(ctx, `/works/${k}`) : null; }
    case 'openalex': { // generic form (Wikidata P10283): the letter says the kind
      const l = /^(?:https?:\/\/(?:api\.)?openalex\.org\/(?:[a-z]+\/)?)?([IFAW])\d/i.exec(v)?.[1]?.toUpperCase();
      return l ? lookup(ctx, SCHEME[l], v) : null;
    }
    case 'ror': { const id = rorId(v); if (!id) return null; return (await org(ctx, `/institutions/ror:${id}`, 'institution')) ?? org(ctx, `/funders/ror:${id}`, 'funder'); }
    case 'crossref-funder': { const id = funderId(v); return id ? org(ctx, `/funders/doi:${id}`, 'funder') : null; }
    case 'orcid': { const id = orcidOf(v); return id ? author(ctx, `/authors/orcid:${id}`) : null; }
    case 'doi': { const id = doiOf(v); return id ? work(ctx, doiPath(id)) : null; }
    default: return null;
  }
}
/** an identifier typed into the search box */
function idOf(term) {
  if (/10\.13039\//.test(term) && funderId(term)) return { scheme: 'crossref-funder', value: term }; // Funder IDs are DOIs too
  if (rorId(term)) return { scheme: 'ror', value: term };
  if (orcidOf(term)) return { scheme: 'orcid', value: term };
  if (doiOf(term)) return { scheme: 'doi', value: term };
  if (/^(?:https?:\/\/(?:api\.)?openalex\.org\/(?:[a-z]+\/)?)?[IFAW]\d{4,12}$/i.test(term)) return { scheme: 'openalex', value: term };
  return null;
}

/** entity types, countries and all names of organisations by ROR ID (one filtered list, at most 25 IDs) */
async function orgTypes(ctx, rors) {
  const out = new Map();
  if (!rors.length) return out;
  try {
    const j = await get(ctx, '/institutions', { filter: `ror:${rors.slice(0, PER_PAGE).join('|')}`, select: 'id,ror,type,country_code,display_name,display_name_alternatives,display_name_acronyms,international', per_page: String(PER_PAGE) });
    for (const i of j?.results ?? []) {
      const r = rorId(i.ror);
      const names = [i.display_name, ...(i.display_name_alternatives ?? []), ...(i.display_name_acronyms ?? []), ...Object.values(i.international?.display_name ?? {})].map(clean).filter(Boolean);
      if (r) out.set(r, { type: typeOf(i.type), label: TYPE_DE[i.type] ?? null, country: cc(i.country_code), names });
    }
  } catch (e) { ctx.log?.warn?.(`OpenAlex: Typen verbundener Organisationen nicht abrufbar (${e.message})`); }
  return out;
}

// ---- entities and stubs ----------------------------------------------------------------------------------------------
function orgEntity(inst, fund) {
  const iKey = inst ? keyOf(inst.id, 'I') : null, fKey = fund ? keyOf(fund.id, 'F') : null;
  const name = clean(inst?.display_name) || clean(fund?.display_name);
  const xrefs = [];
  const push = (scheme, value) => { if (value && !xrefs.some((x) => x.scheme === scheme && x.value === value)) xrefs.push({ scheme, value }); };
  if (iKey) { push(SCHEME.I, iKey); push('openalex', iKey); }
  if (fKey) { push(SCHEME.F, fKey); push('openalex', fKey); }
  push('ror', rorId(inst?.ror) ?? rorId(fund?.ids?.ror));
  push('wikidata', qid(inst?.ids?.wikidata) ?? qid(fund?.ids?.wikidata));
  push('grid', grid(inst?.ids?.grid));
  push('crossref-funder', funderId(fund?.ids?.doi) ?? funderId(fund?.ids?.crossref));
  const aliases = new Map();
  const alias = (a, lang = null) => { const s = clean(a); if (s && s !== name && !aliases.has(s)) aliases.set(s, { alias: s, lang }); };
  for (const a of inst?.display_name_alternatives ?? []) alias(a);
  for (const a of inst?.display_name_acronyms ?? []) alias(a);
  for (const [lang, a] of Object.entries(inst?.international?.display_name ?? {})) alias(a, lang);
  if (fund) { alias(fund.display_name); for (const a of fund.alternate_titles ?? []) alias(a); }
  return {
    type: inst ? typeOf(inst.type) : 'organisation', name, country: cc(inst?.country_code) ?? cc(fund?.country_code),
    descr: [inst ? TYPE_DE[inst.type] ?? clean(inst.type) : null, inst ? place(inst.geo) : null, fund ? 'Forschungsförderer laut OpenAlex' : null].filter(Boolean).join(' · ') || undefined,
    aliases: [...aliases.values()].slice(0, 30), xrefs,
  };
}
function authorEntity(a) {
  const A = keyOf(a.id, 'A'), oc = orcidOf(a.orcid);
  const latest = (a.last_known_institutions ?? []).map((i) => clean(i.display_name)).filter(Boolean);
  return {
    type: 'person', name: clean(a.display_name),
    descr: ['Autorenprofil laut OpenAlex', latest.length ? `zuletzt angegeben: ${latest.slice(0, 3).join(', ')}${latest.length > 3 ? ' u. a.' : ''}` : null].filter(Boolean).join(' · '),
    xrefs: [{ scheme: SCHEME.A, value: A }, ...(oc ? [{ scheme: 'orcid', value: oc }] : [])],
  };
}
function workEntity(w) {
  const W = keyOf(w.id, 'W'), d = doiOf(w.doi);
  return {
    type: 'publication', name: plain(w.title) || plain(w.display_name) || (d ? `DOI ${d}` : W),
    descr: [WORK_DE[w.type] ?? clean(w.type), clean(w.primary_location?.source?.display_name), w.publication_year].filter(Boolean).join(' · ') || undefined,
    xrefs: [{ scheme: SCHEME.W, value: W }, ...(d ? [{ scheme: 'doi', value: d }] : [])],
  };
}
const workStub = (w) => {
  const W = keyOf(w.id, 'W'), d = doiOf(w.doi);
  return { type: 'publication', name: plain(w.display_name) || (d ? `DOI ${d}` : W), descr: [w.publication_year, clean(w.primary_location?.source?.display_name)].filter(Boolean).join(' · ') || undefined, xrefs: [{ scheme: SCHEME.W, value: W }, ...(d ? [{ scheme: 'doi', value: d }] : [])] };
};
const instStub = (i) => {
  const I = keyOf(i.id, 'I'), ror = rorId(i.ror);
  return { type: typeOf(i.type), name: clean(i.display_name), ...(cc(i.country_code) ? { country: cc(i.country_code) } : {}), xrefs: [{ scheme: SCHEME.I, value: I }, ...(ror ? [{ scheme: 'ror', value: ror }] : [])] };
};

// the same relation, whichever side of it is opened (identical sourceRef and note → one stored relation)
const authored = (A, w, dir, other) => ({ type: 'VEROEFFENTLICHTE', dir, other, verification: 'berichtet', sourceUrl: page(keyOf(w.id, 'W')), sourceRef: `openalex:${A}>authored>${keyOf(w.id, 'W')}`, note: AUTHORED });
function funded(F, w, dir, other) {
  const W = keyOf(w.id, 'W');
  const ids = [...new Set((w.awards ?? []).filter((a) => keyOf(a.funder_id, 'F') === F).map((a) => clean(a.funder_award_id)).filter(Boolean))].sort();
  return {
    type: 'FINANZIERTE', dir, other, verification: 'berichtet', sourceUrl: page(W), sourceRef: `openalex:${F}>funded>${W}`,
    note: `Förderung laut OpenAlex (aus den Metadaten oder dem Förderhinweis der Veröffentlichung abgeleitet)${ids.length ? `; Förderkennzeichen ${ids.slice(0, 5).join(', ')}${ids.length > 5 ? ' u. a.' : ''}` : ''}`,
  };
}

// ---- bundles ---------------------------------------------------------------------------------------------------------
function orgBundle({ inst, fund }) {
  const iKey = inst ? keyOf(inst.id, 'I') : null, fKey = fund ? keyOf(fund.id, 'F') : null;
  const url = page(iKey ?? fKey), facts = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, sourceUrl: url, ...extra }); };
  if (inst) {
    const st = day(inst.updated_date);
    const roles = (inst.roles ?? []).map((r) => ROLE_DE[r.role] ?? r.role);
    add('category', `${TYPE_DE[inst.type] ?? inst.type} (OpenAlex-Typ: ${inst.type})${roles.length > 1 ? `; Rollen laut OpenAlex: ${roles.join(', ')}` : ''}`, { statedOn: st });
    if (inst.geo) add('location', `${place(inst.geo)}${inst.geo.geonames_city_id ? ` (GeoNames ${inst.geo.geonames_city_id})` : ''}`, { statedOn: st });
    add('website', clean(inst.homepage_url), { statedOn: st });
    if (Number.isFinite(inst.works_count)) add('worksCount', inst.works_count, { unit: 'Veröffentlichungen', statedOn: st });
  }
  if (fund) {
    const st = day(fund.updated_date), furl = page(fKey);
    if (!inst) { add('category', 'Forschungsförderer (OpenAlex)', { statedOn: st, sourceUrl: furl }); add('website', clean(fund.homepage_url), { statedOn: st, sourceUrl: furl }); }
    add('description', clean(fund.description), { lang: 'en', statedOn: st, sourceUrl: furl });
    if (Number.isFinite(fund.works_count)) add('fundedWorks', fund.works_count, { unit: 'geförderte Veröffentlichungen', statedOn: st, sourceUrl: furl });
    if (Number.isFinite(fund.awards_count) && fund.awards_count > 0) add('awardsCount', fund.awards_count, { unit: 'Förderungen (Awards)', statedOn: st, sourceUrl: furl });
  }
  const links = [];
  if (iKey) links.push({ label: 'OpenAlex – Einrichtung', url: page(iKey) }, { label: 'Datensatz Einrichtung (OpenAlex-API, CC0)', url: `${API}/institutions/${iKey}` });
  if (fKey) links.push({ label: 'OpenAlex – Förderer', url: page(fKey) }, { label: 'Datensatz Förderer (OpenAlex-API, CC0)', url: `${API}/funders/${fKey}` });
  const wp = clean(inst?.ids?.wikipedia);
  if (/^https?:\/\/[a-z-]+\.wikipedia\.org\//.test(wp)) links.push({ label: 'Wikipedia (laut OpenAlex)', url: wp.replace(/^http:/, 'https:') });
  return { source: 'openalex', sourceUrl: url, retrievedAt: Date.now(), entity: orgEntity(inst, fund), facts, relations: [], documents: [], links };
}

function authorBundle(a, works) {
  const A = keyOf(a.id, 'A'), url = page(A), stated = day(a.updated_date), oc = orcidOf(a.orcid);
  const facts = [], relations = [];
  // persons: only role, profile links and description (the store drops everything else as well)
  const add = (prop, value) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url }); };
  if (Number.isFinite(a.works_count)) add('role', `Autorenschaft: ${a.works_count} Veröffentlichungen laut OpenAlex`);
  add('profileUrl', url);
  if (oc) add('profileUrl', `https://orcid.org/${oc}`);
  add('description', 'Autorenprofil von OpenAlex, algorithmisch aus Veröffentlichungen zusammengestellt (kann Werke verschiedener Personen enthalten oder die Werke einer Person auf mehrere Profile verteilen)');

  // affiliations: every institution any linked work carries – kept are those of at least two years or the latest ones
  const latest = new Set((a.last_known_institutions ?? []).map((i) => keyOf(i.id, 'I')).filter(Boolean));
  const all = (a.affiliations ?? []).map((x) => ({ inst: x.institution ?? {}, key: keyOf(x.institution?.id, 'I'), years: [...new Set((x.years ?? []).filter(Number.isInteger))].sort((p, q) => p - q) }))
    .filter((x) => x.key && x.years.length && clean(x.inst.display_name));
  const kept = all.filter((x) => x.years.length >= 2 || latest.has(x.key))
    .sort((p, q) => q.years.length - p.years.length || q.years.at(-1) - p.years.at(-1) || p.key.localeCompare(q.key)).slice(0, MAX_AFFILIATIONS);
  if (all.length > kept.length) add('description', `Affiliationsangaben zu ${all.length} Einrichtungen laut OpenAlex; als Zugehörigkeit übernommen sind ${kept.length} (in Veröffentlichungen aus mindestens zwei Jahren genannt oder zuletzt angegeben)`);
  const thisYear = new Date().getUTCFullYear();
  for (const x of kept) {
    const first = x.years[0], last = x.years.at(-1), n = x.years.length;
    relations.push({
      type: 'GEHOERT_ZU', dir: 'out', other: instStub(x.inst), verification: 'berichtet', statedOn: stated, sourceUrl: url, sourceRef: `openalex:${A}>affiliation>${x.key}`,
      validFrom: String(first), ...(last < thisYear - 1 ? { validTo: String(last) } : {}),
      note: `Affiliation in Veröffentlichungen aus ${n} ${n === 1 ? 'Jahr' : 'Jahren'} (${first === last ? first : `${first}–${last}`}) laut OpenAlex`,
    });
  }
  for (const w of works) if (keyOf(w.id, 'W')) relations.push({ ...authored(A, w, 'out', workStub(w)), statedOn: stated });
  if (Number.isFinite(a.works_count) && a.works_count > works.length && works.length) add('description', `Als Beziehung übernommen sind die ${works.length} neuesten Veröffentlichungen (Erweiterung „Veröffentlichungen“: die meistzitierten)`);
  const links = [{ label: 'OpenAlex – Autorenprofil', url }, { label: 'Datensatz (OpenAlex-API, CC0)', url: `${API}/authors/${A}` }];
  if (oc) links.push({ label: `ORCID ${oc}`, url: `https://orcid.org/${oc}` });
  return { source: 'openalex', sourceUrl: url, retrievedAt: Date.now(), entity: authorEntity(a), facts, relations, documents: [], links };
}

async function workBundle(ctx, w) {
  const W = keyOf(w.id, 'W'), url = page(W), stated = day(w.updated_date), d = doiOf(w.doi);
  const facts = [], relations = [], documents = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };
  add('publicationDate', day(w.publication_date) ?? (w.publication_year ? String(w.publication_year) : null));
  if (w.type) add('workType', `${WORK_DE[w.type] ?? w.type} (OpenAlex-Typ: ${w.type})`);
  const src = w.primary_location?.source;
  if (clean(src?.display_name)) add('journal', `${clean(src.display_name)}${src.issn_l ? ` (ISSN ${src.issn_l})` : ''}`);
  add('publisher', clean(src?.host_organization_name));
  if (w.language) add('language', languageDe(w.language));
  if (w.open_access) add('openAccess', w.open_access.is_oa ? `ja${w.open_access.oa_status ? ` (${OA_DE[w.open_access.oa_status] ?? w.open_access.oa_status})` : ''}` : 'nein');
  if (Number.isFinite(w.cited_by_count)) add('citedByCount', w.cited_by_count, { unit: 'Zitierungen' });
  if (w.is_retracted) add('status', 'zurückgezogen (Retraction laut OpenAlex)');
  for (const a of (w.awards ?? []).slice(0, 20)) {
    if (!clean(a.funder_award_id)) continue;
    const title = clean(a.display_name);
    add('grant', `${clean(a.funder_award_id)}${a.funder_display_name ? ` (${clean(a.funder_display_name)})` : ''}${title ? `: ${title.length > 140 ? `${title.slice(0, 139)}…` : title}` : ''}`);
  }
  const ships = w.authorships ?? [];
  if (ships.length) add('authorCount', ships.length, { unit: 'Autorinnen und Autoren' });
  const insts = new Map();
  for (const s of ships) for (const i of s.institutions ?? []) if (i?.id && clean(i.display_name) && !insts.has(i.id)) insts.set(i.id, `${clean(i.display_name)}${i.country_code ? ` (${i.country_code})` : ''}`);
  if (insts.size) add('affiliations', `${[...insts.values()].slice(0, 15).join('; ')}${insts.size > 15 ? ` und ${insts.size - 15} weitere` : ''}`);

  // authors (persons only; corporate and software authors are counted, not linked)
  const notPerson = (s) => NOT_A_PERSON.has(s.author?.type) || corporateName(s.author?.display_name, s.institutions);
  const people = ships.filter((s) => keyOf(s.author?.id, 'A') && clean(s.author?.display_name) && !notPerson(s));
  for (const s of people.slice(0, MAX_AUTHORS)) {
    const A = keyOf(s.author.id, 'A'), oc = orcidOf(s.author.orcid);
    relations.push({ ...authored(A, w, 'in', { type: 'person', name: clean(s.author.display_name), xrefs: [{ scheme: SCHEME.A, value: A }, ...(oc ? [{ scheme: 'orcid', value: oc }] : [])] }), statedOn: stated });
  }
  if (people.length > MAX_AUTHORS) add('description', `${people.length} Autorinnen und Autoren laut OpenAlex; die ersten ${MAX_AUTHORS} sind als Beziehung übernommen`);
  // bylines OpenAlex could not assign to a profile: no stable ID, so no person entity – the printed names stay a fact
  const unassigned = ships.filter((s) => !keyOf(s.author?.id, 'A') && clean(s.author?.display_name) && !notPerson(s)).map((s) => clean(s.author.display_name));
  if (unassigned.length) add('otherAuthors', `${unassigned.slice(0, 20).join(', ')}${unassigned.length > 20 ? ` und ${unassigned.length - 20} weitere` : ''} (ohne OpenAlex-Autorenprofil, nicht verknüpft)`);
  const corporate = ships.filter(notPerson).length;
  if (corporate) add('description', `${corporate} Autorenangabe(n) laut OpenAlex keine Person (Organisation oder Software) – nicht als Beziehung übernommen`);

  // funders, with the entity type of the organisation behind them (one lookup by ROR ID)
  const funders = (w.funders ?? []).filter((f) => keyOf(f.id, 'F') && clean(f.display_name)).slice(0, MAX_FUNDERS);
  if ((w.funders ?? []).length > funders.length) add('description', `${w.funders.length} Förderer laut OpenAlex; die ersten ${funders.length} sind als Beziehung übernommen`);
  const info = await orgTypes(ctx, [...new Set(funders.map((f) => rorId(f.ror)).filter(Boolean))]);
  for (const f of funders) {
    const F = keyOf(f.id, 'F'), ror = rorId(f.ror), o = ror ? info.get(ror) : null;
    relations.push({ ...funded(F, w, 'in', { type: o?.type ?? 'organisation', name: clean(f.display_name), ...(o?.country ? { country: o.country } : {}), xrefs: [{ scheme: SCHEME.F, value: F }, ...(ror ? [{ scheme: 'ror', value: ror }] : [])] }), statedOn: stated });
  }

  const oa = clean(w.open_access?.oa_url);
  if (w.open_access?.is_oa && /^https:\/\//.test(oa)) documents.push({ title: `Volltext, frei zugänglich laut OpenAlex${w.open_access.oa_status ? ` (${OA_DE[w.open_access.oa_status] ?? w.open_access.oa_status})` : ''}`, url: oa, kind: 'volltext', date: day(w.publication_date) });
  const links = [{ label: 'OpenAlex – Veröffentlichung', url }, { label: 'Datensatz (OpenAlex-API, CC0)', url: `${API}/works/${W}` }];
  if (d) links.push({ label: `DOI ${d}`, url: `https://doi.org/${d.split('/').map(encodeURIComponent).join('/')}` });
  if (/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+$/.test(clean(w.ids?.pmid))) links.push({ label: 'PubMed', url: clean(w.ids.pmid) });
  if (/^https:\/\/www\.ncbi\.nlm\.nih\.gov\/pmc\/articles\/\w+$/.test(clean(w.ids?.pmcid))) links.push({ label: 'PubMed Central', url: clean(w.ids.pmcid) });
  return { source: 'openalex', sourceUrl: url, retrievedAt: Date.now(), entity: workEntity(w), facts, relations, documents, links };
}

/** works of an author, newest first or most cited first (one filtered list, at most 25, none dated in the future) */
const worksOf = async (ctx, filter, sort) => (await get(ctx, '/works', { filter: `${filter},to_publication_date:${today()}`, sort, per_page: String(PER_PAGE), select: `${WORK_SELECT},awards` }))?.results ?? [];

function checkPerson(a) {
  if (NOT_A_PERSON.has(a.type)) throw new Error(`OpenAlex: Profil ${keyOf(a.id, 'A')} ist laut OpenAlex keine Person (${a.type === 'organization' ? 'Organisation' : 'Software'}) – nicht übernommen`);
  if (corporateName(a.display_name, (a.affiliations ?? []).map((x) => x.institution))) throw new Error(`OpenAlex: Profil ${keyOf(a.id, 'A')} trägt den Namen einer seiner Einrichtungen – vermutlich eine körperschaftliche Autorenangabe, nicht als Person übernommen`);
}

// ---- search hits -----------------------------------------------------------------------------------------------------
function hitOf(x) {
  if (x.kind === 'org') {
    const { inst, fund } = x, k = inst ? keyOf(inst.id, 'I') : keyOf(fund.id, 'F'), e = orgEntity(inst, fund);
    return { ref: { scheme: inst ? SCHEME.I : SCHEME.F, value: k }, type: e.type, name: e.name, subtitle: [e.descr, `OpenAlex ${k}`].filter(Boolean).join(' · '), country: e.country, url: page(k) };
  }
  if (x.kind === 'author') {
    try { checkPerson(x.rec); } catch { return null; }
    const a = x.rec, A = keyOf(a.id, 'A'), oc = orcidOf(a.orcid), latest = clean(a.last_known_institutions?.[0]?.display_name);
    return { ref: { scheme: SCHEME.A, value: A }, type: 'person', name: clean(a.display_name), subtitle: ['Autorenprofil', latest ? `zuletzt angegeben laut OpenAlex: ${latest}` : null, Number.isFinite(a.works_count) ? `${a.works_count} Veröffentlichungen` : null, oc ? `ORCID ${oc}` : null].filter(Boolean).join(' · '), url: page(A) };
  }
  const w = x.rec, W = keyOf(w.id, 'W'), e = workEntity(w), d = doiOf(w.doi);
  return { ref: { scheme: SCHEME.W, value: W }, type: 'publication', name: e.name, subtitle: [e.descr, d ? `DOI ${d}` : null].filter(Boolean).join(' · '), url: page(W) };
}

export const connector = {
  id: 'openalex',
  name: 'OpenAlex – offener Index wissenschaftlicher Veröffentlichungen (Werke, Autorenprofile, Einrichtungen, Förderer)',
  homepage: 'https://openalex.org/',
  license: 'CC0 1.0 (alle Datensätze, https://help.openalex.org/access/pricing/); Nutzung des Dienstes nach den OpenAlex-Nutzungsbedingungen',
  attribution: 'OpenAlex (OurResearch)',
  access: 'api',
  types: TYPES,
  schemes: [SCHEME.I, SCHEME.F, SCHEME.A, SCHEME.W, 'ror', 'orcid', 'doi'],
  personal: true,
  expands: ['works'],
  note: 'Offener Index (CC0) aus Verlags- und Bibliotheksdaten. Autorenprofile, Zugehörigkeiten und Förderangaben leitet OpenAlex aus den Veröffentlichungen ab (laut eigener Dokumentation teils fehlerhaft) – Beziehungen gelten daher als „berichtet“. Von Personen nur Name, OpenAlex-ID, ORCID, Zugehörigkeiten und Werke. Ohne Schlüssel teilen sich alle Nutzer eines Netzes 0,10 US-Dollar Abfragebudget je Tag (Einzelabrufe kostenlos, Listen 0,0001 US-Dollar); ATLAS fragt einmal je Sekunde.',
  hosts: { 'api.openalex.org': { minIntervalMs: 1000, concurrency: 1 } },
  config: [{ key: 'openalex.apiKey', secret: true, de: 'OpenAlex – API-Schlüssel (optional, kostenlos bei openalex.org: eigenes Abfragebudget von 1 US-Dollar je Tag statt der 0,10 US-Dollar, die sich ohne Schlüssel alle Nutzer eines Netzes teilen)', en: 'OpenAlex API key (optional, free at openalex.org: own query budget of US$ 1 a day instead of the US$ 0.10 shared by everyone on a network without a key)', url: 'https://help.openalex.org/api/authentication/' }],

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = clean(q);
    if (term.length < 2 || (types && !TYPES.some((t) => types.includes(t)))) return [];
    const want = (t) => !types || types.includes(t);
    const max = Math.max(1, Math.min(10, limit));
    const id = idOf(term);
    if (id) { const x = await lookup(ctx, id.scheme, id.value); const h = x ? hitOf(x) : null; return h?.name && want(h.type) ? [h] : []; }
    // one free autocomplete request (at most 10 suggestions, all kinds mixed); typed when only one kind is wanted.
    // The autocomplete also lists authors by their institution and works by their acknowledgements: a suggestion is
    // kept only if its names contain every significant word of the query (_match.mjs; organisations: all names).
    const orgs = ORG_TYPES.some(want), persons = want('person'), pubs = want('publication');
    const path = !orgs && persons && !pubs ? '/autocomplete/authors' : !orgs && !persons && pubs ? '/autocomplete/works' : '/autocomplete';
    const kindOf = (r) => r.entity_type ?? (path === '/autocomplete/authors' ? 'author' : path === '/autocomplete/works' ? 'work' : null);
    const isOrg = (r) => kindOf(r) === 'institution' || kindOf(r) === 'funder';
    const rows = ((await get(ctx, path, { q: term }))?.results ?? []).filter((r) => ['institution', 'funder', 'author', 'work'].includes(kindOf(r)));
    const info = orgs ? await orgTypes(ctx, [...new Set(rows.filter(isOrg).map((r) => rorId(r.external_id)).filter(Boolean))]) : new Map();
    const seen = new Set(), hits = [];
    const orgNames = new Set(rows.filter(isOrg).map((r) => norm(r.display_name)).filter(Boolean));
    for (const r of rows) {
      const kind = kindOf(r), hint = clean(r.hint);
      let h = null;
      if (isOrg(r)) {
        // an organisation's institution and funder records share the ROR ID: one hit (either ID yields the same bundle)
        const letter = kind === 'institution' ? 'I' : 'F', k = keyOf(r.id, letter), ror = rorId(r.external_id), o = ror ? info.get(ror) : null;
        if (!k || (ror && seen.has(ror)) || !namesMatch(term, [r.display_name, ...(o?.names ?? [])])) continue;
        if (ror) seen.add(ror);
        h = { ref: { scheme: SCHEME[letter], value: k }, type: o?.type ?? (letter === 'I' ? 'institution' : 'organisation'), name: clean(r.display_name), subtitle: [o?.label ?? (letter === 'F' ? 'Forschungsförderer' : 'Einrichtung'), hint, `OpenAlex ${k}`].filter(Boolean).join(' · '), ...(o?.country ? { country: o.country } : {}), url: page(k) };
      } else if (kind === 'author') {
        const k = keyOf(r.id, 'A'), oc = orcidOf(r.external_id);
        // a byline named like an organisation in the same answer or like its own institution (the hint) is no person
        if (!k || !namesMatch(term, [r.display_name]) || orgNames.has(norm(r.display_name)) || norm(hint.replace(/,[^,]*$/, '')) === norm(r.display_name)) continue;
        h = { ref: { scheme: SCHEME.A, value: k }, type: 'person', name: clean(r.display_name), subtitle: ['Autorenprofil', hint ? `zuletzt angegeben laut OpenAlex: ${hint}` : null, Number.isFinite(r.works_count) ? `${r.works_count} Veröffentlichungen` : null, oc ? `ORCID ${oc}` : null].filter(Boolean).join(' · '), url: page(k) };
      } else {
        const k = keyOf(r.id, 'W'), d = doiOf(r.external_id);
        if (!k || !namesMatch(term, [plain(r.display_name)])) continue;
        h = { ref: { scheme: SCHEME.W, value: k }, type: 'publication', name: plain(r.display_name), subtitle: ['Veröffentlichung', hint, d ? `DOI ${d}` : null].filter(Boolean).join(' · '), url: page(k) };
      }
      if (h.name && want(h.type)) hits.push(h);
    }
    return hits.slice(0, max);
  },

  async fetch(ctx, ref) {
    const x = await lookup(ctx, ref.scheme, ref.value);
    if (!x) return null;
    if (x.kind === 'org') return orgBundle(x);
    if (x.kind === 'work') return workBundle(ctx, x.rec);
    checkPerson(x.rec);
    const works = await worksOf(ctx, `author.id:${keyOf(x.rec.id, 'A')}`, 'publication_date:desc');
    return authorBundle(x.rec, works);
  },

  /** what = 'works': an author's 25 most cited works, or the 25 newest works a funder is named for */
  async expand(ctx, ref, what) {
    if (what !== 'works') throw new Error(`OpenAlex: Erweiterung „${what}“ gibt es nicht (nur „works“: Veröffentlichungen)`);
    const x = await lookup(ctx, ref.scheme, ref.value);
    if (!x) return null;
    const bundle = (url, entity, relations, facts = []) => ({ source: 'openalex', sourceUrl: url, retrievedAt: Date.now(), entity, facts, relations, documents: [], links: [] });
    if (x.kind === 'author') {
      checkPerson(x.rec);
      const A = keyOf(x.rec.id, 'A'), stated = day(x.rec.updated_date);
      const works = await worksOf(ctx, `author.id:${A}`, 'cited_by_count:desc');
      return bundle(page(A), authorEntity(x.rec), works.filter((w) => keyOf(w.id, 'W')).map((w) => ({ ...authored(A, w, 'out', workStub(w)), statedOn: stated })));
    }
    if (x.kind === 'org' && x.fund) {
      const F = keyOf(x.fund.id, 'F'), stated = day(x.fund.updated_date);
      const works = await worksOf(ctx, `funders.id:${F}`, 'publication_date:desc');
      return bundle(page(F), orgEntity(x.inst, x.fund), works.filter((w) => keyOf(w.id, 'W')).map((w) => ({ ...funded(F, w, 'out', workStub(w)), statedOn: stated })));
    }
    throw new Error('OpenAlex: Veröffentlichungen lassen sich nur für Autorenprofile und für Förderer laden (für Einrichtungen ohne Förderrolle nicht)');
  },
};
