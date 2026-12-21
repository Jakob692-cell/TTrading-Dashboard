// Crossref – DOI registration agency; REST API https://api.crossref.org (works and the Open Funder Registry).
//
// Terms (https://www.crossref.org/documentation/retrieve-metadata/rest-api/, read 2026-12-21): "No sign-up is required
// to use the REST API, and almost none of the metadata is subject to copyright, and you may use it for any purpose.
// Some abstracts contained in the metadata may be subject to copyright by publishers or authors." → abstracts are
// never read or stored.
// Access (https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/): public pool
// without identification: DOI lookups 5 requests/s, filters and queries 1 request/s, one request at a time each;
// 429 when exceeded. ATLAS sends one request a second, one at a time, one page per action. The "polite" pool asks for
// an e-mail address in the mailto parameter: sent only if the owner configured `crossref.mailto` (never a built-in one).
//
// Model: a work is a "publication" (scheme doi), a funder of the Open Funder Registry an "organisation" (scheme
// crossref-funder, 10.13039/…). Funder –FINANZIERTE→ work as deposited by the publisher ("belegt") or matched by
// Crossref ("berichtet"); authors with an ORCID iD –VEROEFFENTLICHTE→ work ("belegt" only for ORCID iDs the author
// authenticated). Authors without ORCID iD are named in a fact of the work, never made into persons (no merging by
// name); persons get nothing but name and ORCID iD. Funders without a Funder ID are a fact as well.
import { doi as doiOf, orcid as orcidOf, funderId, rorId } from './_ids.mjs';
import { namesMatch } from './_match.mjs';

const API = 'https://api.crossref.org';
const MAX_PERSONS = 50, MAX_NAMES = 20, SHOWN = 25;
const doiUrl = (d) => `https://doi.org/${d}`;
const doiPath = (d) => encodeURIComponent(d).replace(/%2F/gi, '/');
const funderUrl = (f) => `https://doi.org/${f}`;
const funderKey = (f) => f.slice('10.13039/'.length);
const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());
/** titles carry JATS/HTML markup (<i>, <sub> …): text only */
const plain = (s) => clean(String(s ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+([,.;:)])/g, '$1');
const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const today = () => new Date().toISOString().slice(0, 10);
const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
/** Crossref date-parts [[2013, 7, 31]] → "2013-07-31" (or "2013-07", "2013") */
const dateOf = (d) => {
  const p = d?.['date-parts']?.[0];
  if (!Array.isArray(p) || !Number.isInteger(p[0])) return undefined;
  return [String(p[0]).padStart(4, '0'), ...p.slice(1, 3).filter(Number.isInteger).map((x) => String(x).padStart(2, '0'))].join('-');
};

const TYPE_DE = {
  'journal-article': 'Zeitschriftenartikel', 'book-chapter': 'Buchkapitel', 'proceedings-article': 'Konferenzbeitrag', 'posted-content': 'Vorabveröffentlichung (z. B. Preprint)',
  dataset: 'Datensatz', book: 'Buch', monograph: 'Monografie', 'edited-book': 'Sammelband', 'reference-book': 'Nachschlagewerk', 'reference-entry': 'Nachschlage-Eintrag',
  report: 'Bericht', 'report-component': 'Teil eines Berichts', dissertation: 'Dissertation', 'peer-review': 'Gutachten (Peer Review)', component: 'Bestandteil',
  'book-section': 'Buchabschnitt', 'book-part': 'Buchteil', 'book-track': 'Buchreihe', 'book-set': 'Buchreihe', 'book-series': 'Buchreihe', standard: 'Norm',
  'journal-issue': 'Zeitschriftenheft', journal: 'Zeitschrift', proceedings: 'Tagungsband', 'proceedings-series': 'Tagungsreihe', other: 'sonstige Veröffentlichung',
};

/** English country names of the Funder Registry → ISO 3166 alpha-2 (built once from the runtime's region names) */
let countries = null;
function countryOf(name) {
  if (!countries) {
    countries = new Map();
    try {
      const dn = new Intl.DisplayNames(['en'], { type: 'region' });
      for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
        const code = String.fromCharCode(a, b), n = dn.of(code);
        if (n && n !== code) countries.set(n.toLowerCase(), code);
      }
    } catch { /* without Intl region names no country is set */ }
  }
  return countries.get(clean(name).toLowerCase()) ?? undefined;
}

// ---- requests ----------------------------------------------------------------------------------------------------
async function get(ctx, path, params = {}) {
  const u = new URL(`${API}${path}`);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
  // the polite pool only with an address the owner configured
  const mail = clean(ctx.config?.get?.('crossref.mailto'));
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) u.searchParams.set('mailto', mail);
  // a 404 comes as plain text ("Resource not found."): read as text, parse only answers with status 200
  const r = await ctx.fetchUp(u.toString(), { as: 'text', okStatuses: [200, 404], timeoutMs: 30_000 });
  if (r.status === 404) return null;
  try { return JSON.parse(r.data)?.message ?? null; } catch { throw new Error(`Crossref: ungültige Antwort (kein JSON) von ${u.pathname}`); }
}
const apiUrl = (path) => `${API}${path}`;

// ---- funders of a work (identical in the work view and in the funder's "works" expansion) ---------------------------
/** funder entries of a work grouped by Funder ID (or ROR ID); entries without an ID come back as `unnamed` */
function fundersOf(w) {
  const byId = new Map(), unnamed = [];
  for (const f of w.funder ?? []) {
    const ids = Array.isArray(f.id) ? f.id : [];
    const fid = funderId(f.DOI) ?? funderId(ids.find((x) => /doi/i.test(x?.['id-type'] ?? ''))?.id);
    const ror = rorId(ids.find((x) => /ror/i.test(x?.['id-type'] ?? ''))?.id);
    const awards = [...new Set([...(f.award ?? []), ...(f['award-info'] ?? []).flatMap((a) => a?.['award-number'] ?? [])].map(clean).filter(Boolean))];
    const name = clean(f.name);
    if (!fid && !ror) { if (name) unnamed.push({ name, awards }); continue; }
    const key = fid ?? `ror:${ror}`;
    const g = byId.get(key) ?? { key, fid, ror, name, awards: new Set(), publisher: false };
    if (!g.name && name) g.name = name;
    if (!g.ror && ror) g.ror = ror;
    for (const a of awards) g.awards.add(a);
    // "publisher": named by the publisher with its ID; "crossref": Crossref matched the name to the registry
    if (f['doi-asserted-by'] === 'publisher' || ids.some((x) => x?.['asserted-by'] === 'publisher')) g.publisher = true;
    byId.set(key, g);
  }
  return { funders: [...byId.values()].filter((g) => g.name), unnamed };
}
function fundedRel(g, d, dir, other) {
  const awards = [...g.awards].sort().slice(0, 5);
  return {
    type: 'FINANZIERTE', dir, other, verification: g.publisher ? 'belegt' : 'berichtet', sourceUrl: apiUrl(`/works/${doiPath(d)}`),
    sourceRef: `crossref:${g.key}>funded>${d}`,
    note: (g.publisher ? 'Förderangabe des Verlags in den Crossref-Metadaten' : 'Förderer von Crossref zugeordnet (aus dem Namen in der Verlagsangabe)')
      + (awards.length ? `; Förderkennzeichen ${awards.join(', ')}${g.awards.size > awards.length ? ' …' : ''}` : ''),
  };
}
const funderStub = (g) => ({ type: 'organisation', name: g.name, xrefs: [...(g.fid ? [{ scheme: 'crossref-funder', value: g.fid }] : []), ...(g.ror ? [{ scheme: 'ror', value: g.ror }] : [])] });
const workTitle = (w) => plain([w.title?.[0], w.subtitle?.[0]].filter(Boolean).join(': ')) || plain(w['original-title']?.[0]) || '';
const workStub = (w, d) => ({ type: 'publication', name: short(workTitle(w) || d, 300), descr: [TYPE_DE[w.type] ?? clean(w.type), plain(w['container-title']?.[0]), dateOf(w.issued)?.slice(0, 4)].filter(Boolean).join(' · ') || undefined, xrefs: [{ scheme: 'doi', value: d }] });
const personName = (a) => clean([a.given, a.family].filter(Boolean).join(' '));

// ---- bundles -----------------------------------------------------------------------------------------------------
async function workBundle(ctx, d) {
  const w = await get(ctx, `/works/${doiPath(d)}`);
  if (!w?.DOI) return null;
  if (w.type === 'grant') throw new Error(`Crossref: ${d} ist der Datensatz einer Förderung (Grant), keine Veröffentlichung – nicht unterstützt`);
  const id = doiOf(w.DOI) ?? d, url = apiUrl(`/works/${doiPath(id)}`), stated = clean(w.indexed?.['date-time']).slice(0, 10) || undefined;
  const facts = [], relations = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, sourceUrl: url, ...extra }); };
  const issued = dateOf(w.issued), title = workTitle(w);
  add('publicationDate', issued);
  add('workType', TYPE_DE[w.type] ?? clean(w.type));
  const container = plain(w['container-title']?.[0]);
  const issn = (w['issn-type'] ?? []).map((x) => `${clean(x.value)} (${x.type === 'electronic' ? 'online' : x.type === 'print' ? 'Druck' : clean(x.type)})`).filter((x) => !x.startsWith(' '));
  if (container) add('journal', [container, issn.length ? `ISSN ${issn.join(', ')}` : null].filter(Boolean).join(' · '));
  const cite = [container, clean(w.volume) ? `${clean(w.volume)}${clean(w.issue) ? `(${clean(w.issue)})` : ''}` : null, clean(w.page) || clean(w['article-number']) || null].filter(Boolean);
  if (cite.length > 1) add('citation', cite.join(', '));
  add('publisher', clean(w.publisher));
  add('language', clean(w.language));
  if (num(w['is-referenced-by-count']) !== null) add('citedByCount', num(w['is-referenced-by-count']), { unit: 'Zitierungen (Crossref)', statedOn: stated });
  for (const l of (w.license ?? []).slice(0, 5)) if (/^https?:\/\//.test(clean(l.URL))) add('licence', `${clean(l.URL)}${l['content-version'] ? ` (${clean(l['content-version'])})` : ''}`, { validFrom: dateOf(l.start) });
  // corrections and retractions: notices about this work and what this work updates
  for (const u of (w['updated-by'] ?? []).slice(0, 10)) add('status', `${/retract/i.test(u.type ?? '') ? 'zurückgezogen' : clean(u.type) || 'aktualisiert'} laut Crossref (Mitteilung ${doiOf(u.DOI) ?? clean(u.DOI)}${u.source ? `, Quelle ${clean(u.source)}` : ''})`, { validFrom: dateOf(u.updated) });
  for (const u of (w['update-to'] ?? []).slice(0, 10)) add('updates', `${clean(u.type) || 'Aktualisierung'} zu ${doiOf(u.DOI) ?? clean(u.DOI)}`, { validFrom: dateOf(u.updated) });
  for (const [kind, list] of Object.entries(w.relation ?? {})) for (const r of (Array.isArray(list) ? list : []).slice(0, 5)) {
    if (r?.['id-type'] === 'doi' && doiOf(r.id)) add('relatedWork', `${kind}: ${doiOf(r.id)}`);
  }

  // authors: persons only with a valid ORCID iD; everybody is named in a fact of the work
  const authors = Array.isArray(w.author) ? w.author : [];
  if (authors.length) add('authorCount', authors.length, { unit: 'Autorinnen und Autoren' });
  const names = authors.map((a) => personName(a) || clean(a.name)).filter(Boolean);
  if (names.length) add('authors', `${names.slice(0, MAX_NAMES).join('; ')}${names.length > MAX_NAMES ? ` … und ${names.length - MAX_NAMES} weitere` : ''} (laut Crossref)`);
  const affs = [...new Set(authors.flatMap((a) => (a.affiliation ?? []).map((x) => plain(x.name))).filter(Boolean))];
  if (affs.length) add('affiliations', `${affs.slice(0, 15).join('; ')}${affs.length > 15 ? ` … und ${affs.length - 15} weitere` : ''}`);
  const seen = new Set();
  for (const a of authors) {
    const o = orcidOf(a.ORCID), name = personName(a);
    if (!o || !name || seen.has(o) || seen.size >= MAX_PERSONS) continue;
    seen.add(o);
    const auth = a['authenticated-orcid'] === true;
    relations.push({ type: 'VEROEFFENTLICHTE', dir: 'in', other: { type: 'person', name, xrefs: [{ scheme: 'orcid', value: o }] }, verification: auth ? 'belegt' : 'berichtet', sourceUrl: url, sourceRef: `crossref:${id}>author>${o}`, note: `Autorenschaft laut Crossref (Verlagsangabe; ORCID iD ${auth ? 'von der Person authentifiziert' : 'vom Verlag angegeben, nicht authentifiziert'})` });
  }
  // funders
  const { funders, unnamed } = fundersOf(w);
  for (const g of funders) relations.push(fundedRel(g, id, 'in', funderStub(g)));
  for (const f of unnamed.slice(0, 15)) add('grant', `${f.name} (ohne Funder-ID, nicht verknüpft)${f.awards.length ? ` – Förderkennzeichen ${f.awards.slice(0, 5).join(', ')}` : ''}`);

  const links = [{ label: 'DOI', url: doiUrl(id) }, { label: 'Datensatz (Crossref-API)', url }];
  const landing = clean(w.resource?.primary?.URL);
  if (/^https?:\/\//.test(landing)) links.push({ label: 'Seite des Verlags', url: landing });
  return {
    source: 'crossref', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'publication', name: short(title || id, 300), descr: [TYPE_DE[w.type] ?? clean(w.type), container, issued?.slice(0, 4), clean(w.publisher)].filter(Boolean).join(' · '), xrefs: [{ scheme: 'doi', value: id }] },
    facts, relations, documents: [], links,
  };
}

/** direct parent and children of a funder in the registry's hierarchy (a nested object of IDs) */
function family(tree, key) {
  let parent = null, children = [];
  const walk = (node, up) => {
    for (const [k, sub] of Object.entries(node ?? {})) {
      if (k === 'more') continue;
      if (k === key) { parent = up; children = Object.keys(sub ?? {}).filter((x) => x !== 'more'); return true; }
      if (sub && typeof sub === 'object' && walk(sub, k)) return true;
    }
    return false;
  };
  walk(tree, null);
  return { parent, children };
}
const parentRel = (child, parent, dir, other) => ({ type: 'GEHOERT_ZU', dir, other, verification: 'berichtet', sourceUrl: apiUrl(`/funders/${funderKey(child)}`), sourceRef: `crossref:${child}>parent>${parent}`, note: 'übergeordneter Förderer laut Crossref Funder Registry' });

async function funderBundle(ctx, fid) {
  const f = await get(ctx, `/funders/${funderKey(fid)}`);
  if (!f?.id || !clean(f.name)) return null;
  const id = funderId(f.id) ?? fid, url = apiUrl(`/funders/${funderKey(id)}`);
  const facts = [], relations = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, sourceUrl: url, ...extra }); };
  add('category', 'Forschungsförderer (Crossref Funder Registry)');
  add('location', clean(f.location));
  if (num(f['work-count']) !== null) add('fundedWorks', num(f['work-count']), { unit: 'Veröffentlichungen' });
  if (num(f['descendant-work-count']) > num(f['work-count'])) add('fundedWorksGroup', num(f['descendant-work-count']), { unit: 'Veröffentlichungen' });
  for (const r of (f.replaces ?? []).slice(0, 10)) if (funderId(r)) add('predecessor', funderId(r));
  for (const r of (f['replaced-by'] ?? []).slice(0, 10)) if (funderId(r)) add('successor', funderId(r));
  const names = f['hierarchy-names'] ?? {};
  const { parent, children } = family(f.hierarchy, funderKey(id));
  const stub = (k) => ({ type: 'organisation', name: clean(names[k]), xrefs: [{ scheme: 'crossref-funder', value: funderId(k) }] });
  if (parent && funderId(parent) && clean(names[parent])) relations.push(parentRel(id, funderId(parent), 'out', stub(parent)));
  for (const c of children.slice(0, 50)) if (funderId(c) && clean(names[c])) relations.push(parentRel(funderId(c), id, 'in', stub(c)));
  if (children.length > 50) add('subunits', `${children.length} untergeordnete Förderer laut Crossref, davon 50 als Beziehung übernommen`);
  const name = clean(f.name);
  return {
    source: 'crossref', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'organisation', name, country: countryOf(f.location), descr: ['Forschungsförderer (Crossref Funder Registry)', clean(f.location)].filter(Boolean).join(' · '),
      aliases: [...new Set((f['alt-names'] ?? []).map(clean))].filter((a) => a && a !== name).slice(0, 30).map((alias) => ({ alias })), xrefs: [{ scheme: 'crossref-funder', value: id }] },
    facts, relations, documents: [], links: [{ label: 'Funder Registry (DOI)', url: funderUrl(id) }, { label: 'Datensatz (Crossref-API)', url }],
  };
}

const workHit = (w) => {
  const d = doiOf(w.DOI);
  return d ? { ref: { scheme: 'doi', value: d }, type: 'publication', name: short(workTitle(w) || d, 300), subtitle: [TYPE_DE[w.type] ?? clean(w.type), plain(w['container-title']?.[0]), dateOf(w.issued)?.slice(0, 4), clean(w.publisher)].filter(Boolean).join(' · '), url: doiUrl(d) } : null;
};
const funderHit = (f) => {
  const id = funderId(f.id);
  return id && clean(f.name) ? { ref: { scheme: 'crossref-funder', value: id }, type: 'organisation', name: clean(f.name), country: countryOf(f.location),
    subtitle: ['Forschungsförderer (Crossref Funder Registry)', clean(f.location), num(f['work-count']) ? `${num(f['work-count'])} geförderte Veröffentlichungen` : null].filter(Boolean).join(' · '), url: funderUrl(id) } : null;
};
const WORK_SELECT = 'DOI,title,subtitle,original-title,type,issued,container-title,publisher,funder';

export const connector = {
  id: 'crossref',
  name: 'Crossref – DOI-Metadaten wissenschaftlicher Veröffentlichungen und Funder Registry',
  homepage: 'https://www.crossref.org/',
  license: 'Metadaten weitgehend ohne Urheberrecht, für jeden Zweck nutzbar; Abstracts können geschützt sein und werden nicht übernommen (https://www.crossref.org/documentation/retrieve-metadata/rest-api/)',
  attribution: 'Crossref',
  access: 'api',
  types: ['publication', 'organisation'],
  schemes: ['doi', 'crossref-funder'],
  personal: true,
  expands: ['works'],
  note: 'Angaben der Verlage zu ihren Veröffentlichungen (DOI-Registrierung). Förderangaben des Verlags gelten als „belegt“, von Crossref zugeordnete als „berichtet“. Personen nur mit ORCID iD und nur mit Name und Kennung; Autorinnen und Autoren ohne ORCID iD stehen nur als Namensliste bei der Veröffentlichung. Abstracts werden nicht übernommen.',
  hosts: { 'api.crossref.org': { minIntervalMs: 1000, concurrency: 1 } },
  config: [{
    key: 'crossref.mailto', secret: true,
    de: 'Crossref – Kontakt-E-Mail für den „Polite Pool“ (optional; wird nur an Crossref als Parameter mailto gesendet, damit Crossref bei Problemen Kontakt aufnehmen kann)',
    en: 'Crossref – contact e-mail for the "polite pool" (optional; only sent to Crossref as the mailto parameter so that Crossref can get in touch about problems)',
    url: 'https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/',
  }],
  searchTimeoutMs: 40_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = clean(q);
    if (term.length < 2) return [];
    const want = (t) => !types || types.includes(t);
    const max = Math.max(1, Math.min(25, limit));
    // identifiers: a Funder ID (only with its DOI prefix: a bare number may be anything), any other DOI
    if (/10\.13039\//.test(term) && funderId(term)) {
      const f = want('organisation') ? await get(ctx, `/funders/${funderKey(funderId(term))}`) : null;
      const h = f ? funderHit(f) : null;
      return h ? [h] : [];
    }
    const d = doiOf(term);
    if (d) {
      const w = want('publication') ? await get(ctx, `/works/${doiPath(d)}`) : null;
      const h = w && w.type !== 'grant' ? workHit(w) : null;
      return h ? [h] : [];
    }
    const hits = [];
    // both searches match single words: only records whose names contain every significant word are kept (_match.mjs)
    if (want('organisation')) {
      const r = await get(ctx, '/funders', { query: term, rows: 20 });
      for (const f of r?.items ?? []) if (namesMatch(term, [f.name, ...(f['alt-names'] ?? [])])) { const h = funderHit(f); if (h) hits.push(h); }
    }
    if (want('publication')) {
      const r = await get(ctx, '/works', { 'query.bibliographic': term, rows: 20, select: 'DOI,title,subtitle,original-title,type,issued,container-title,publisher' });
      for (const w of r?.items ?? []) if (w.type !== 'grant' && namesMatch(term, [workTitle(w)])) { const h = workHit(w); if (h) hits.push(h); }
    }
    return hits.slice(0, max);
  },

  async fetch(ctx, ref) {
    if (ref.scheme === 'doi') { const d = doiOf(ref.value); return d ? workBundle(ctx, d) : null; }
    if (ref.scheme === 'crossref-funder') { const f = funderId(ref.value); return f ? funderBundle(ctx, f) : null; }
    return null;
  },

  /** works: the newest publications (up to today) that name the funder with its Funder ID */
  async expand(ctx, ref, what) {
    if (what !== 'works') throw new Error(`Crossref: Erweiterung „${what}“ gibt es nicht (works)`);
    const fid = ref.scheme === 'crossref-funder' ? funderId(ref.value) : null;
    if (!fid) throw new Error('Crossref: „Veröffentlichungen“ gibt es nur für Förderer (Crossref Funder ID)');
    const f = await get(ctx, `/funders/${funderKey(fid)}`);
    if (!f?.id || !clean(f.name)) return null;
    const r = await get(ctx, `/funders/${funderKey(fid)}/works`, { filter: `until-pub-date:${today()}`, sort: 'published', order: 'desc', rows: SHOWN, select: WORK_SELECT });
    const relations = [];
    for (const w of r?.items ?? []) {
      const d = doiOf(w.DOI);
      if (!d || w.type === 'grant') continue;
      // only works that name this funder itself (the list also holds works of subordinate funders)
      const g = fundersOf(w).funders.find((x) => x.fid === fid);
      if (g) relations.push(fundedRel(g, d, 'out', workStub(w, d)));
    }
    return { source: 'crossref', sourceUrl: apiUrl(`/funders/${funderKey(fid)}/works`), retrievedAt: Date.now(), entity: { type: 'organisation', name: clean(f.name), country: countryOf(f.location), xrefs: [{ scheme: 'crossref-funder', value: fid }] }, facts: [], relations, documents: [], links: [] };
  },
};
