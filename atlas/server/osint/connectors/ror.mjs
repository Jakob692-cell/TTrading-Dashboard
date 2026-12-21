// ROR – Research Organization Registry, REST API v2 (https://api.ror.org/v2). Universities, research institutes,
// hospitals, funders, companies and public bodies that occur as affiliations in research, with their ROR ID, names,
// location, type, founding year, website, identifiers in other registers and the hierarchy ROR records.
//
// Licence: "All ROR IDs and metadata … are provided under the Creative Commons CC0 1.0 Universal Public Domain
// Dedication" (https://ror.readme.io/docs/data-dump; the API serves the same data, https://ror.readme.io/docs/basics).
// Access (https://ror.readme.io/docs/rest-api, read 2026-12-21): no registration, at most 2,000 requests per 5 minutes
// per address. ROR's planned client IDs are paused ("No rate limits are currently enforced based on the presence or
// absence of a client ID", https://ror.readme.io/docs/client-id) – none is sent. ATLAS sends one request a second, one
// page (20 records) per search, no crawling. The web pages on ror.org sit behind a bot check and are only linked.
//
// Identity: scheme `ror` holds the 9-character ID without the URL ("00g30e956", lower case) – the form Wikidata stores
// in P6782, so ROR and Wikidata records of the same organisation meet. External identifiers become xrefs only when
// ROR marks one as preferred or lists exactly one of its kind: wikidata (QID), isni (16 characters without spaces),
// crossref-funder ("10.13039/" + Funder Registry number), grid. Further listed identifiers stay facts – ROR documents
// them as "associated with" the organisation, which is not the same as identifying it.
//
// Relations: ROR's `parent`/`child` become GEHOERT_ZU (the child belongs to the parent), its location a SITZ_IN to
// the GeoNames place. `related`, `successor` and `predecessor` have no relation type of their own and stay facts.
// ROR curates the records from public information (not a statutory register), so relations are "berichtet".
import { rorId, qid, isni, funderId } from './_ids.mjs';
import { namesMatch } from './_match.mjs';

const API = 'https://api.ror.org/v2/organizations';
const page = (id) => `https://ror.org/${id}`;
const apiUrl = (id) => `${API}/${id}`;
const MAX_TREE = 100; // parent/child counterparts per record (the Centre National de la Recherche Scientifique has 1,206 children)

const TYPES = ['institution', 'organisation', 'company', 'authority'];
const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());
/** Elasticsearch reserved characters are escaped with a backslash (https://ror.readme.io/docs/api-query) */
const esc = (s) => s.replace(/[+\-=&|><!(){}[\]^"~*?:\\/]/g, (c) => `\\${c}`);
const regionDe = (() => { try { return new Intl.DisplayNames(['de'], { type: 'region' }); } catch { return null; } })();
const countryDe = (cc, fallback) => { try { return (cc && regionDe?.of(cc)) || fallback || cc || ''; } catch { return fallback || cc || ''; } };

/** ROR organisation types (https://ror.readme.io/docs/fields) in German */
const TYPE_DE = { education: 'Bildung', healthcare: 'Gesundheitswesen', company: 'Unternehmen', archive: 'Archiv', nonprofit: 'gemeinnützige Organisation', government: 'staatlich betrieben', facility: 'Forschungseinrichtung', funder: 'Forschungsförderer', other: 'sonstige' };
const STATUS_DE = { active: 'aktiv', inactive: 'inaktiv', withdrawn: 'zurückgezogen (Eintrag von ROR zurückgenommen)' };
const typesDe = (types) => (types ?? []).map((t) => TYPE_DE[t] ?? t).join(', ');

/** entity type from ROR's types: teaching, research and care units are institutions; then companies, public bodies */
function typeOf(types) {
  const t = new Set(types ?? []);
  if (t.has('education')) return 'institution';
  if (t.has('company')) return 'company';
  if (t.has('facility') || t.has('healthcare') || t.has('archive')) return 'institution';
  if (t.has('government')) return 'authority';
  return 'organisation'; // nonprofit, funder, other
}
const displayName = (r) => clean((r.names ?? []).find((n) => n.types?.includes('ror_display'))?.value) || clean((r.names ?? []).find((n) => n.types?.includes('label'))?.value) || rorId(r.id) || '';
const place = (l) => { const g = l?.geonames_details ?? {}; return [clean(g.name), g.country_subdivision_name && g.country_subdivision_name !== g.name ? clean(g.country_subdivision_name) : null, countryDe(g.country_code, g.country_name)].filter(Boolean).join(', '); };
const countryOf = (r) => clean(r.locations?.[0]?.geonames_details?.country_code).toUpperCase() || null;

/** identifiers in other registers in their canonical form (_ids.mjs) */
const CANON = { wikidata: qid, isni, fundref: funderId, grid: (v) => (/^grid\.\d+\.[0-9a-f]{1,2}$/i.test(clean(v)) ? clean(v).toLowerCase() : null) };
const SCHEME = { wikidata: 'wikidata', isni: 'isni', fundref: 'crossref-funder', grid: 'grid' };
const LABEL = { wikidata: 'Wikidata', isni: 'ISNI', fundref: 'Crossref Funder ID', grid: 'GRID' };
function externalIds(r) {
  const xrefs = [], other = [];
  for (const x of r.external_ids ?? []) {
    const canon = CANON[x.type];
    if (!canon) continue;
    const all = [...new Set((x.all ?? []).map(canon).filter(Boolean))];
    const pref = x.preferred ? canon(x.preferred) : null;
    const strong = pref ?? (all.length === 1 ? all[0] : null);
    if (strong) xrefs.push({ scheme: SCHEME[x.type], value: strong });
    const rest = all.filter((v) => v !== strong);
    if (rest.length) other.push(`${LABEL[x.type]} ${rest.join(', ')}`);
  }
  return { xrefs, other };
}

async function get(ctx, url) {
  const r = await ctx.fetchUp(url, { as: 'json', okStatuses: [200, 404], timeoutMs: 25_000 });
  return r.status === 404 ? null : r.data;
}

const hit = (r) => {
  const id = rorId(r.id), loc = r.locations?.[0]?.geonames_details;
  return {
    ref: { scheme: 'ror', value: id }, type: typeOf(r.types), name: displayName(r),
    subtitle: [typesDe(r.types), loc ? [clean(loc.name), countryDe(loc.country_code, loc.country_name)].filter(Boolean).join(', ') : null, r.status && r.status !== 'active' ? STATUS_DE[r.status] ?? r.status : null, r.established ? `gegr. ${r.established}` : null, `ROR ${id}`].filter(Boolean).join(' · '),
    country: countryOf(r) ?? undefined, url: page(id),
  };
};

/**
 * types and countries of the organisations a record links to, so that their stubs carry the right entity type (a
 * stub's type is kept when it is opened later). One request per 20 IDs; on failure the generic type "organisation".
 */
async function counterparts(ctx, ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 20) {
    const part = ids.slice(i, i + 20);
    const q = `id:(${part.map((x) => esc(page(x))).join(' OR ')})`;
    try {
      const j = await get(ctx, `${API}?query.advanced=${encodeURIComponent(q)}&all_status`);
      for (const r of j?.items ?? []) { const id = rorId(r.id); if (id) out.set(id, { type: typeOf(r.types), country: countryOf(r), name: displayName(r) }); }
    } catch (e) { ctx.log?.warn?.(`ROR: Typen verbundener Einträge nicht abrufbar (${e.message})`); break; }
  }
  return out;
}

/** the same relation, whichever side of it is opened (identical sourceRef and note → one stored relation) */
const treeRel = (childId, parentId, dir, other, url, stated) => ({
  type: 'GEHOERT_ZU', dir, other, verification: 'berichtet', statedOn: stated, sourceUrl: url, sourceRef: `ror:${childId}>parent>${parentId}`,
  note: 'untergeordnete Einrichtung laut ROR (Beziehung parent/child im ROR-Eintrag)',
});

export const connector = {
  id: 'ror',
  name: 'ROR – Research Organization Registry (Forschungseinrichtungen, Hochschulen, Förderer)',
  homepage: 'https://ror.org/',
  license: 'CC0 1.0 (ROR-Daten und -IDs, https://ror.readme.io/docs/data-dump)',
  attribution: 'Research Organization Registry (ROR)',
  access: 'api',
  types: TYPES,
  schemes: ['ror'],
  personal: false,
  note: 'Kuratiertes, offenes Register für Organisationen der Forschung (keine amtliche Stelle): Über- und Unterordnung laut ROR gelten als „berichtet“. Weitere Kennungen (Wikidata, ISNI, Crossref Funder ID, GRID) nur, wenn ROR eine davon als bevorzugt markiert oder genau eine nennt. Höchstens 2.000 Abfragen je 5 Minuten (API-Regel); ATLAS fragt einmal je Sekunde.',
  hosts: { 'api.ror.org': { minIntervalMs: 1000, concurrency: 1 } },
  config: [],
  searchTimeoutMs: 25_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = clean(q);
    if (term.length < 2 || (types && !TYPES.some((t) => types.includes(t)))) return [];
    const id = rorId(term);
    if (id) { const r = await get(ctx, apiUrl(id)); return r ? [hit(r)] : []; }
    // a Crossref Funder ID is stored in ROR without its DOI prefix
    const funder = /^10\.13039\/\d{9,12}$/.test(term);
    const j = await get(ctx, `${API}?query=${encodeURIComponent(funder ? term.slice(9) : esc(term))}`);
    // ROR's query matches single words ("Hapag-Lloyd" → "Alice Lloyd College"): keep records whose names (all
    // languages, aliases, acronyms) contain every significant word of the query (_match.mjs)
    const items = (j?.items ?? []).filter((r) => funder || namesMatch(term, (r.names ?? []).map((n) => n.value)));
    return items.map(hit).filter((h) => h.ref.value && h.name && (!types || types.includes(h.type))).slice(0, Math.max(1, Math.min(20, limit)));
  },

  async fetch(ctx, ref) {
    const id = rorId(ref.value);
    if (!id) return null;
    const r = await get(ctx, apiUrl(id));
    if (!r?.id) return null;
    const url = page(id), stated = r.admin?.last_modified?.date ?? undefined;
    const facts = [];
    const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };
    if (r.types?.length) add('category', `${typesDe(r.types)} (ROR-Typ: ${r.types.join(', ')})`);
    add('status', STATUS_DE[r.status] ?? r.status);
    if (Number.isFinite(Number(r.established)) && r.established) add('foundingDate', String(r.established));
    for (const l of r.locations ?? []) add('location', `${place(l)}${l.geonames_id ? ` (GeoNames ${l.geonames_id})` : ''}`);
    for (const l of (r.links ?? []).filter((x) => x.type === 'website')) add('website', clean(l.value));
    if (r.domains?.length) add('domain', r.domains.map(clean).join(', '));
    const ext = externalIds(r);
    for (const o of ext.other) add('identifier', `${o} (weitere Kennung laut ROR, nicht zur Zuordnung verwendet)`);

    // hierarchy: parents first, then children (capped), each with the type ROR gives the counterpart
    const rels = r.relationships ?? [];
    const tree = rels.filter((x) => (x.type === 'parent' || x.type === 'child') && rorId(x.id) && rorId(x.id) !== id);
    const parents = tree.filter((x) => x.type === 'parent'), children = tree.filter((x) => x.type === 'child');
    const used = [...parents, ...children].slice(0, MAX_TREE);
    if (children.length && parents.length + children.length > MAX_TREE) add('childCount', `${children.length} untergeordnete Einrichtungen laut ROR; die ersten ${Math.max(0, MAX_TREE - parents.length)} sind als Beziehung übernommen, alle stehen im ROR-Eintrag`);
    const info = await counterparts(ctx, [...new Set(used.map((x) => rorId(x.id)))]);
    const relations = [];
    for (const x of used) {
      const oid = rorId(x.id), o = info.get(oid);
      const other = { type: o?.type ?? 'organisation', name: o?.name || clean(x.label) || oid, ...(o?.country ? { country: o.country } : {}), xrefs: [{ scheme: 'ror', value: oid }] };
      relations.push(x.type === 'parent' ? treeRel(id, oid, 'out', other, url, stated) : treeRel(oid, id, 'in', other, url, stated));
    }
    // seat: the GeoNames place ROR gives as location (the place's own coordinates, not the organisation's address)
    for (const l of (r.locations ?? []).slice(0, 3)) {
      const g = l.geonames_details ?? {};
      if (!l.geonames_id || !clean(g.name)) continue;
      relations.push({
        type: 'SITZ_IN', dir: 'out', verification: 'berichtet', statedOn: stated, sourceUrl: url, sourceRef: `ror:${id}>location>${l.geonames_id}`, note: 'Standort laut ROR (Ort aus GeoNames)',
        other: { type: 'place', name: clean(g.name), ...(g.country_code ? { country: String(g.country_code).toUpperCase() } : {}), ...(Number.isFinite(g.lat) && Number.isFinite(g.lng) ? { lat: g.lat, lon: g.lng } : {}), xrefs: [{ scheme: 'geonames', value: String(l.geonames_id) }] },
      });
    }
    // lateral and historical links have no relation type: facts, plus links to successor and predecessor
    const links = [{ label: 'ROR-Eintrag', url }, { label: 'Datensatz (ROR-API, CC0)', url: apiUrl(id) }];
    const LATERAL = { related: 'relatedOrganisation', successor: 'successor', predecessor: 'predecessor' };
    for (const x of rels) {
      const prop = LATERAL[x.type], oid = rorId(x.id);
      if (!prop || !oid) continue;
      add(prop, `${clean(x.label) || oid} (ROR ${oid})`);
      if (x.type !== 'related') links.push({ label: `${x.type === 'successor' ? 'Nachfolgeorganisation' : 'Vorgängerorganisation'}: ${clean(x.label) || oid}`, url: page(oid) });
    }
    for (const l of (r.links ?? []).filter((x) => x.type === 'wikipedia')) if (/^https?:\/\//.test(clean(l.value))) links.push({ label: 'Wikipedia (laut ROR)', url: clean(l.value).replace(/^http:/, 'https:') });

    const name = displayName(r);
    const loc = r.locations?.[0];
    return {
      source: 'ror', sourceUrl: url, retrievedAt: Date.now(),
      entity: {
        type: typeOf(r.types), name, country: countryOf(r) ?? undefined,
        descr: [typesDe(r.types), loc ? place(loc) : null].filter(Boolean).join(' · ') || undefined,
        aliases: (r.names ?? []).filter((n) => clean(n.value) && clean(n.value) !== name).map((n) => ({ alias: clean(n.value), lang: n.lang ?? null })),
        xrefs: [{ scheme: 'ror', value: id }, ...ext.xrefs],
      },
      facts, relations, links,
    };
  },

  links() {
    // the web search is for people (ROR asks applications not to query it); it takes no search term by link
    return [{ label: 'ROR – Suche öffnen', url: 'https://ror.org/search', note: 'Begriff dort eingeben' }];
  },
};
