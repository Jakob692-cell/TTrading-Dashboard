// USAspending.gov – official spending data of the US federal government under the DATA Act; API v2
// https://api.usaspending.gov (operated by the Department of the Treasury).
//
// Terms: "Endpoints do not currently require any authorization" (https://api.usaspending.gov/docs/endpoints, read
// 2026-12-21); no rate limit is documented. The data are works of the US federal government and as such not subject
// to copyright in the US (17 U.S.C. § 105); the API's code is published under CC0
// (https://github.com/fedspendingtransparency/usaspending-api/blob/master/LICENSE). No separate data licence was
// found on api.usaspending.gov. ATLAS sends one request a second and reads one page per action, no crawling.
//
// Model (as in the TED connector): every procurement award is a "contract" entity (scheme usaspending-award =
// USAspending's generated_unique_award_id, e.g. CONT_AWD_W31P4Q24C0022_9700_-NONE-_-NONE-). The recipient
// –ERHIELT_AUFTRAG→ the award, the awarding agency –BEAUFTRAGTE→ the award, a different funding agency –FINANZIERTE→
// it. The recipient view adds agency –BEAUFTRAGTE→ recipient (one relation per agency over the awards shown) and the
// parent entities USAspending names for the recipient (–IST_TOCHTER_VON→, without dates; the "children" expansion
// gives the same relation from the parent's side). Amounts are facts in USD with their dates. Only procurement
// (contracts and IDVs) is read; grants, loans and direct payments are not. Official data: relations are "belegt".
// Speed: the recipient search and the list of top-tier agencies sometimes take 20–30 s to answer (measured
// 2026-12-21); the agency list is kept in memory for a day and only loaded for a search that asks for authorities.
//
// Identity: recipients by their SAM.gov Unique Entity ID (scheme uei, 12 characters as USAspending gives it); the
// legacy DUNS number is only a fact. Recipients without UEI and agencies are keyed by USAspending's own IDs
// (usaspending-ref "recipient:<hash>-<level>", "agency:<slug>"). Never merged by name.
// Privacy: individuals are not imported; for sole proprietorships no street address is kept; business categories that
// describe the owners (woman-, veteran-, minority-owned and the like) are not stored; the officers' names and pay
// (executive_details) are never read.
import { namesMatch } from './_match.mjs';

const API = 'https://api.usaspending.gov/api/v2';
const WEB = 'https://www.usaspending.gov';
const awardPage = (id) => `${WEB}/award/${encodeURIComponent(id)}`;
const recipientPage = (hash) => `${WEB}/recipient/${hash}/latest`;
const agencyPage = (slug) => `${WEB}/agency/${slug}`;
const CONTRACTS = ['A', 'B', 'C', 'D']; // BPA call, purchase order, delivery order, definitive contract
const SHOWN = 25, MAX_CHILDREN = 50;
const TYPES = ['company', 'organisation', 'institution', 'authority', 'contract'];
const RECEIVED = 'Auftragnehmer laut USAspending';
const PARENT = 'übergeordnete Einheit laut USAspending (Zeitraum nicht angegeben)';
const MAX_PARENTS = 10;

const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());
const day = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : undefined);
const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const usd = (v) => `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(v)} USD`;
const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
/** SAM.gov Unique Entity ID: 12 letters and digits (DUNS numbers have 9 digits) */
const ueiOf = (s) => { const t = clean(s).toUpperCase(); return /^[A-Z0-9]{12}$/.test(t) && /[A-Z]/.test(t) ? t : null; };
/** generated_unique_award_id of a procurement award (contract or IDV) */
const awardIdOf = (s) => { const t = clean(s).toUpperCase(); return /^CONT_(AWD|IDV)_[^\s/?#]{3,200}$/.test(t) ? t : null; };
const hashOf = (s) => { const t = clean(s).toLowerCase(); return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[pcr]$/.test(t) ? t.slice(0, -1) + t.slice(-1).toUpperCase() : null; };
const slugOf = (s) => { const t = clean(s).toLowerCase(); return /^[a-z0-9-]{2,120}$/.test(t) ? t : null; };

/** ISO 3166 alpha-3 (as USAspending gives countries) → alpha-2 */
const ISO2 = Object.fromEntries(('USA:US DEU:DE GBR:GB FRA:FR ITA:IT ESP:ES NLD:NL BEL:BE LUX:LU AUT:AT CHE:CH LIE:LI DNK:DK SWE:SE NOR:NO FIN:FI ISL:IS IRL:IE PRT:PT POL:PL CZE:CZ SVK:SK HUN:HU '
  + 'SVN:SI HRV:HR ROU:RO BGR:BG GRC:GR CYP:CY MLT:MT EST:EE LVA:LV LTU:LT UKR:UA TUR:TR ISR:IL CAN:CA MEX:MX BRA:BR ARG:AR CHL:CL COL:CO PER:PE AUS:AU NZL:NZ JPN:JP KOR:KR CHN:CN '
  + 'TWN:TW HKG:HK SGP:SG IND:IN PAK:PK THA:TH VNM:VN PHL:PH IDN:ID MYS:MY ARE:AE SAU:SA QAT:QA KWT:KW BHR:BH OMN:OM JOR:JO EGY:EG ZAF:ZA NGA:NG KEN:KE ETH:ET GHA:GH MAR:MA '
  + 'AFG:AF IRQ:IQ RUS:RU GEO:GE ARM:AM AZE:AZ KAZ:KZ SRB:RS BIH:BA MKD:MK ALB:AL MNE:ME XKS:XK MDA:MD PRI:PR GUM:GU VIR:VI ASM:AS MNP:MP').split(' ').map((p) => p.split(':')));
const country = (iso3) => ISO2[clean(iso3).toUpperCase()] ?? undefined;

// ---- business categories: only legal form, size and sector are stored (_key: lower case, words joined by _) -----
const catKey = (s) => clean(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const CAT_DE = {
  small_business: 'Kleinunternehmen (laut SBA-Größenstandard)', other_than_small_business: 'kein Kleinunternehmen', not_designated_a_small_business: 'kein Kleinunternehmen',
  corporate_entity_tax_exempt: 'Körperschaft, steuerbefreit', corporate_entity_not_tax_exempt: 'Körperschaft, steuerpflichtig', partnership_or_limited_liability_partnership: 'Personengesellschaft bzw. LLP',
  sole_proprietorship: 'Einzelunternehmen', subchapter_s_corporation: 'S-Corporation', limited_liability_corporation: 'Limited Liability Company', manufacturer_of_goods: 'Hersteller von Waren',
  us_owned_business: 'in US-Besitz', u_s_owned_business: 'in US-Besitz', foreign_owned_and_located: 'in ausländischem Besitz, im Ausland ansässig', foreign_owned: 'in ausländischem Besitz', foreign_owned_and_u_s_located: 'in ausländischem Besitz, in den USA ansässig', foreign_owned_and_us_located: 'in ausländischem Besitz, in den USA ansässig',
  nonprofit: 'gemeinnützig', higher_education: 'Hochschule', public_institution_of_higher_education: 'staatliche Hochschule', private_institution_of_higher_education: 'private Hochschule',
  government: 'staatliche Stelle', national_government: 'Bundesbehörde', regional_and_state_government: 'Bundesstaat bzw. Region', local_government: 'Kommune', us_territory_or_possession: 'US-Außengebiet',
  u_s_territory_or_possession: 'US-Außengebiet', indian_native_american_tribal_government: 'Stammesregierung', authorities_and_commissions: 'Behörde bzw. Kommission', interstate_entity: 'zwischenstaatliche Einrichtung',
};
const GOV = /^(government|national_government|regional_and_state_government|local_government|u_?s_territory_or_possession|indian_native_american_tribal_government|authorities_and_commissions|interstate_entity|regional_organization)$/;
function typeOfCats(cats) {
  const k = (cats ?? []).map(catKey);
  if (k.some((c) => GOV.test(c))) return 'authority';
  if (k.some((c) => c.includes('higher_education'))) return 'institution';
  if (k.some((c) => c === 'nonprofit' || c === 'corporate_entity_tax_exempt')) return 'organisation';
  return 'company';
}
const isIndividual = (cats) => (cats ?? []).map(catKey).some((c) => c === 'individual' || c === 'individuals');
const isSoleProp = (cats) => (cats ?? []).map(catKey).includes('sole_proprietorship');
const catsDe = (cats) => [...new Set((cats ?? []).map((c) => CAT_DE[catKey(c)]).filter(Boolean))].join('; ');
const LEVEL_DE = { P: 'Konzernmutter (Ebene P)', C: 'Teil eines Konzerns (Ebene C)', R: 'eigenständiger Empfänger (Ebene R)' };

// ---- requests ----------------------------------------------------------------------------------------------------
async function get(ctx, path) {
  const r = await ctx.fetchUp(`${API}${path}`, { as: 'json', okStatuses: [200, 404], timeoutMs: 40_000 });
  return r.status === 404 ? null : r.data;
}
async function post(ctx, path, body) {
  const r = await ctx.fetchUp(`${API}${path}`, { method: 'POST', as: 'json', timeoutMs: 40_000, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return r.data;
}
/** the list of top-tier agencies (about 110 entries), kept for a day */
let agencyCache = null;
async function agencies(ctx) {
  if (agencyCache && Date.now() - agencyCache.at < 24 * 3600e3) return agencyCache.list;
  const list = ((await get(ctx, '/references/toptier_agencies/'))?.results ?? []).filter((a) => slugOf(a.agency_slug) && clean(a.agency_name) && clean(a.toptier_code));
  if (list.length) agencyCache = { at: Date.now(), list };
  return list;
}
/** recipient profiles whose name, UEI or DUNS contains the keyword, largest amount (latest 12 months) first */
const recipients = async (ctx, keyword, limit) => (await post(ctx, '/recipient/', { keyword, award_type: 'all', page: 1, limit, sort: 'amount', order: 'desc' }))?.results ?? [];
const AWARD_FIELDS = ['Award ID', 'Recipient Name', 'Recipient UEI', 'Start Date', 'End Date', 'Award Amount', 'Description', 'Awarding Agency', 'Awarding Sub Agency', 'Contract Award Type', 'Last Modified Date', 'Base Obligation Date'];
/** one page of contract awards for a search text (UEI or DUNS), filtered to the recipient itself */
async function awardsOf(ctx, text, mine, sort) {
  const j = await post(ctx, '/search/spending_by_award/', { filters: { recipient_search_text: [text], award_type_codes: CONTRACTS }, fields: AWARD_FIELDS, sort, order: 'desc', limit: 100, page: 1 });
  // the text search also returns the awards of child entities (other UEIs): only the recipient's own are kept
  return (j?.results ?? []).filter((r) => awardIdOf(r.generated_internal_id) && mine(r)).slice(0, SHOWN);
}

// ---- stubs and relations (built identically in the award view and the recipient view) -----------------------------
const awardName = (piid, descr) => short(`${clean(piid) || 'Auftrag'}: ${clean(descr) || 'ohne Beschreibung'}`, 200);
const awardStub = (r) => ({ type: 'contract', name: awardName(r['Award ID'], r.Description), country: 'US', descr: [clean(r['Contract Award Type']), clean(r['Awarding Sub Agency']) || clean(r['Awarding Agency'])].filter(Boolean).join(' · ') || undefined, xrefs: [{ scheme: 'usaspending-award', value: awardIdOf(r.generated_internal_id) }] });
const agencyStub = (name, slug) => ({ type: 'authority', name: clean(name), country: 'US', xrefs: [{ scheme: 'usaspending-ref', value: `agency:${slug}` }] });
const recipientXref = (u, hash) => (u ? { scheme: 'uei', value: u } : { scheme: 'usaspending-ref', value: `recipient:${hash}` });
const receivedRel = (id, dir, other, start, end, stated) => ({ type: 'ERHIELT_AUFTRAG', dir, other, verification: 'belegt', statedOn: stated, validFrom: day(start), validTo: day(end), sourceUrl: awardPage(id), sourceRef: `usaspending:${id}>recipient`, note: RECEIVED });
const parentRel = (childKey, parentUei, dir, other, url) => ({ type: 'IST_TOCHTER_VON', dir, other, verification: 'belegt', sourceUrl: url, sourceRef: `usaspending:${childKey}>parent>${parentUei}`, note: PARENT });

// ---- bundles -----------------------------------------------------------------------------------------------------
async function awardBundle(ctx, id) {
  const a = await get(ctx, `/awards/${encodeURIComponent(id)}/`);
  if (!a?.generated_unique_award_id) return null;
  if (!['contract', 'idv'].includes(a.category)) throw new Error(`USAspending: ${id} ist keine Beschaffung (Kategorie „${a.category}“) – ATLAS liest nur Aufträge und Rahmenverträge`);
  const gid = a.generated_unique_award_id, url = awardPage(gid), pop = a.period_of_performance ?? {}, stated = day(pop.last_modified_date);
  const facts = [], relations = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };
  const ltc = a.latest_transaction_contract_data ?? {};
  add('awardType', `${clean(a.type_description) || a.type} (${a.category === 'idv' ? 'Rahmenvertrag/IDV' : 'Auftrag'}, Typ ${a.type})`);
  add('piid', clean(a.piid));
  add('description', short(clean(a.description), 2000));
  if (num(a.total_obligation) !== null) add('obligatedAmount', num(a.total_obligation), { unit: 'USD' });
  if (num(a.base_exercised_options) !== null) add('exercisedValue', num(a.base_exercised_options), { unit: 'USD' });
  if (num(a.base_and_all_options) !== null) add('potentialValue', num(a.base_and_all_options), { unit: 'USD' });
  add('dateSigned', day(a.date_signed));
  if (pop.start_date || pop.end_date) add('performancePeriod', `${day(pop.start_date) ?? '…'} – ${day(pop.end_date) ?? '…'}${day(pop.potential_end_date) && day(pop.potential_end_date) !== day(pop.end_date) ? ` (mit Optionen bis ${day(pop.potential_end_date)})` : ''}`, { validFrom: day(pop.start_date), validTo: day(pop.end_date) });
  const agencyText = (g) => [clean(g?.toptier_agency?.name), clean(g?.subtier_agency?.name) !== clean(g?.toptier_agency?.name) ? clean(g?.subtier_agency?.name) : null, clean(g?.office_agency_name)].filter(Boolean).join(' / ');
  add('awardingAgency', agencyText(a.awarding_agency));
  add('fundingAgency', agencyText(a.funding_agency));
  const n = a.naics_hierarchy?.base_code, p = a.psc_hierarchy?.base_code;
  add('naics', n?.code ? `${n.code} ${clean(n.description)}` : clean(ltc.naics) ? `${ltc.naics} ${clean(ltc.naics_description)}` : null);
  add('psc', p?.code ? `${p.code} ${clean(p.description)}` : clean(ltc.product_or_service_code) ? `${ltc.product_or_service_code} ${clean(ltc.product_or_service_description)}` : null);
  add('competition', [clean(ltc.extent_competed_description), clean(ltc.solicitation_procedures_description), clean(ltc.other_than_full_and_open_description), num(ltc.number_of_offers_received) !== null ? `${num(ltc.number_of_offers_received)} Angebot(e)` : null].filter(Boolean).join(' · '));
  add('contractPricing', clean(ltc.type_of_contract_pricing_description));
  const pp = a.place_of_performance ?? {};
  add('placeOfPerformance', [clean(pp.city_name), clean(pp.state_name), clean(pp.country_name)].filter(Boolean).join(', '));
  if (num(a.subaward_count)) add('subawards', num(a.subaward_count), { unit: 'Unteraufträge' });
  if (num(a.total_subaward_amount)) add('subawardAmount', num(a.total_subaward_amount), { unit: 'USD' });
  if (a.parent_award?.generated_unique_award_id) add('parentAward', `${clean(a.parent_award.piid) || ''} (${a.parent_award.generated_unique_award_id})`.trim());

  // recipient (not for individuals: privacy)
  const rc = a.recipient ?? {}, cats = rc.business_categories ?? [];
  const u = ueiOf(rc.recipient_uei), hash = hashOf(rc.recipient_hash);
  if (isIndividual(cats)) add('recipientNote', 'Empfänger ist laut USAspending eine Einzelperson – nicht verknüpft');
  else if (clean(rc.recipient_name) && (u || hash)) {
    relations.push(receivedRel(gid, 'in', { type: typeOfCats(cats), name: clean(rc.recipient_name), country: country(rc.location?.location_country_code), xrefs: [recipientXref(u, hash)] }, pop.start_date, pop.end_date, stated));
  }
  // awarding agency (toptier), funding agency if it is another one
  const aw = a.awarding_agency?.toptier_agency, fu = a.funding_agency?.toptier_agency;
  const awSlug = slugOf(aw?.slug), fuSlug = slugOf(fu?.slug);
  if (awSlug && clean(aw.name)) relations.push({ type: 'BEAUFTRAGTE', dir: 'in', other: agencyStub(aw.name, awSlug), verification: 'belegt', statedOn: stated, sourceUrl: url, sourceRef: `usaspending:${gid}>awarding`, note: `vergebende Stelle laut USAspending: ${agencyText(a.awarding_agency)}` });
  if (fuSlug && fuSlug !== awSlug && clean(fu.name)) relations.push({ type: 'FINANZIERTE', dir: 'in', other: agencyStub(fu.name, fuSlug), verification: 'belegt', statedOn: stated, sourceUrl: url, sourceRef: `usaspending:${gid}>funding`, note: `finanzierende Stelle laut USAspending: ${agencyText(a.funding_agency)}` });

  const links = [{ label: 'USAspending – Auftrag', url }, { label: 'Datensatz (USAspending-API)', url: `${API}/awards/${encodeURIComponent(gid)}/` }];
  if (hash && !isIndividual(cats)) links.push({ label: `USAspending – Empfänger ${clean(rc.recipient_name)}`, url: recipientPage(hash) });
  if (a.parent_award?.generated_unique_award_id) links.push({ label: 'USAspending – übergeordneter Rahmenvertrag', url: awardPage(a.parent_award.generated_unique_award_id) });
  return {
    source: 'usaspending', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'contract', name: awardName(a.piid, a.description), country: 'US', descr: short([clean(a.type_description), agencyText(a.awarding_agency), clean(rc.recipient_name) && !isIndividual(cats) ? `→ ${clean(rc.recipient_name)}` : null].filter(Boolean).join(' · '), 300), xrefs: [{ scheme: 'usaspending-award', value: gid }] },
    facts, relations, documents: [], links,
  };
}

/** the recipient profile behind a UEI or a USAspending recipient hash: its own record (level C or R) before the parent view (P) */
async function profileFor(ctx, ref) {
  if (ref.scheme === 'uei') {
    const u = ueiOf(ref.value);
    if (!u) return null;
    const rows = (await recipients(ctx, u, 10)).filter((r) => ueiOf(r.uei) === u);
    const pick = rows.find((r) => /-[CR]$/.test(r.id)) ?? rows.find((r) => /-P$/.test(r.id));
    return pick ? { hash: hashOf(pick.id), u } : null;
  }
  const m = /^recipient:(.+)$/.exec(clean(ref.value));
  const hash = m ? hashOf(m[1]) : null;
  return hash ? { hash, u: null } : null;
}

async function recipientBundle(ctx, ref) {
  const who = await profileFor(ctx, ref);
  if (!who) return null;
  const p = await get(ctx, `/recipient/${who.hash}/?year=all`);
  if (!clean(p?.name)) return null;
  const cats = p.business_types ?? [];
  if (isIndividual(cats)) throw new Error('USAspending: Empfänger ist laut USAspending eine Einzelperson – nicht übernommen');
  const u = ueiOf(p.uei) ?? who.u, level = clean(p.recipient_level).toUpperCase(), key = u ?? who.hash;
  const url = recipientPage(who.hash), type = typeOfCats(cats), name = clean(p.name);
  const facts = [], relations = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, sourceUrl: url, ...extra }); };
  add('recipientLevel', LEVEL_DE[level] ?? level);
  add('category', catsDe(cats));
  const l = p.location ?? {};
  // business address of a legal entity; a sole proprietor's address may be private: town, state and country only
  const town = [[clean(l.zip), clean(l.city_name)].filter(Boolean).join(' '), clean(l.state_code), clean(l.foreign_province), clean(l.country_name)].filter(Boolean).join(', ');
  if (isSoleProp(cats)) add('location', [clean(l.city_name), clean(l.state_code), clean(l.country_name)].filter(Boolean).join(', '));
  else add('registeredAddress', [clean(l.address_line1), clean(l.address_line2), town].filter(Boolean).join(', '));
  if (clean(p.duns)) add('identifier', `DUNS ${clean(p.duns)} (frühere Kennung, nicht zur Zuordnung verwendet)`);
  if (num(p.total_transaction_amount) !== null) add(level === 'P' ? 'federalAwardsGroup' : 'federalAwards', num(p.total_transaction_amount), { unit: 'USD' });
  if (num(p.total_transactions) !== null) add('federalTransactions', num(p.total_transactions), { unit: 'Transaktionen' });

  // parent entities USAspending names for the recipient (the current one and those of earlier transactions; no dates)
  const parents = new Map();
  for (const x of [{ parent_uei: p.parent_uei, parent_name: p.parent_name }, ...(p.parents ?? [])]) {
    const pu = ueiOf(x?.parent_uei);
    if (pu && pu !== u && clean(x.parent_name) && !parents.has(pu)) parents.set(pu, clean(x.parent_name));
  }
  for (const [pu, pn] of [...parents].slice(0, MAX_PARENTS)) relations.push(parentRel(key, pu, 'out', { type, name: pn, xrefs: [{ scheme: 'uei', value: pu }] }, url));

  // the largest contract awards of the recipient itself, and the agencies behind them
  const rows = u || clean(p.duns) ? await awardsOf(ctx, u ?? clean(p.duns), (r) => (u ? ueiOf(r['Recipient UEI']) === u : hashOf(r.recipient_id) === who.hash), 'Award Amount') : [];
  for (const r of rows) relations.push(receivedRel(awardIdOf(r.generated_internal_id), 'out', awardStub(r), r['Start Date'], r['End Date'], day(r['Last Modified Date'])));
  const byAgency = new Map();
  for (const r of rows) {
    const slug = slugOf(r.agency_slug), nm = clean(r['Awarding Agency']);
    if (!slug || !nm) continue;
    const g = byAgency.get(slug) ?? { name: nm, n: 0, sum: 0 };
    g.n++; g.sum += num(r['Award Amount']) ?? 0; byAgency.set(slug, g);
  }
  for (const [slug, g] of byAgency) {
    relations.push({ type: 'BEAUFTRAGTE', dir: 'in', other: agencyStub(g.name, slug), verification: 'belegt', sourceUrl: url, sourceRef: `usaspending:agency:${slug}>awarded>${key}`, note: `laut USAspending ${g.n} der ${rows.length} größten Aufträge dieses Empfängers (zusammen ${usd(g.sum)} Verpflichtungen)` });
  }
  if (rows.length) add('contractsShown', `Als Beziehung übernommen: die ${rows.length} größten Aufträge (Beschaffung) dieses Empfängers laut USAspending; Erweiterung „Öffentliche Aufträge“: die neuesten`);
  else if (level === 'P') add('contractsShown', 'Konzernmutter-Ansicht: Aufträge stehen bei den Tochtereinheiten (Erweiterung „Tochtergesellschaften“)');

  const aliases = level === 'P' ? [] : [...new Set((p.alternate_names ?? []).map(clean))].filter((a) => a && a !== name).slice(0, 20).map((alias) => ({ alias }));
  return {
    source: 'usaspending', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type, name, country: country(l.country_code), descr: [`Empfänger von Bundesmitteln (USAspending)`, LEVEL_DE[level] ?? null, [clean(l.city_name), clean(l.state_code), clean(l.country_name)].filter(Boolean).join(', ') || null].filter(Boolean).join(' · '), aliases,
      // fetched through its USAspending ID although it has a UEI: both, so that a stub under either one is found
      xrefs: u && ref.scheme === 'usaspending-ref' ? [recipientXref(u, who.hash), recipientXref(null, who.hash)] : [recipientXref(u, who.hash)] },
    facts, relations, documents: [], links: [{ label: 'USAspending – Empfängerprofil', url }, { label: 'Datensatz (USAspending-API)', url: `${API}/recipient/${who.hash}/?year=all` }],
  };
}

async function agencyBundle(ctx, slug) {
  const t = (await agencies(ctx)).find((x) => slugOf(x.agency_slug) === slug);
  if (!t?.toptier_code) return null;
  const g = await get(ctx, `/agency/${encodeURIComponent(t.toptier_code)}/`);
  const url = agencyPage(slug), facts = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, sourceUrl: url, ...extra }); };
  add('abbreviation', clean(t.abbreviation));
  add('identifier', `Toptier-Code ${t.toptier_code} (USAspending)`);
  add('website', clean(g?.website));
  add('description', clean(g?.mission), { lang: 'en' });
  add('dataNote', clean(g?.about_agency_data), { lang: 'en' });
  // obligations of the fiscal year (October to September) up to the end of the last reported quarter
  const fy = Number(t.active_fy), fq = Number(t.active_fq);
  const qEnd = { 1: `${fy - 1}-12-31`, 2: `${fy}-03-31`, 3: `${fy}-06-30`, 4: `${fy}-09-30` }[fq];
  if (num(t.obligated_amount) !== null && fy && qEnd) add('fiscalYearObligations', num(t.obligated_amount), { unit: 'USD', validFrom: `${fy - 1}-10-01`, validTo: qEnd });
  return {
    source: 'usaspending', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'authority', name: clean(t.agency_name), country: 'US', descr: 'Bundesbehörde der USA (USAspending)', aliases: clean(t.abbreviation) ? [{ alias: clean(t.abbreviation) }] : [], xrefs: [{ scheme: 'usaspending-ref', value: `agency:${slug}` }] },
    facts, relations: [], documents: [], links: [{ label: 'USAspending – Behördenprofil', url }, ...(clean(t.congressional_justification_url).startsWith('http') ? [{ label: 'Haushaltsbegründung (Congressional Justification)', url: clean(t.congressional_justification_url) }] : [])],
  };
}

const recipientHit = (r) => {
  const u = ueiOf(r.uei), hash = hashOf(r.id), level = String(r.id).slice(-1);
  return {
    ref: recipientXref(u, hash), type: 'company', name: clean(r.name),
    subtitle: ['Empfänger von Bundesmitteln', LEVEL_DE[level] ?? null, u ? `UEI ${u}` : null, num(r.amount) ? `${usd(num(r.amount))} (letzte 12 Monate)` : null].filter(Boolean).join(' · '),
    url: recipientPage(hash),
  };
};

export const connector = {
  id: 'usaspending',
  name: 'USAspending.gov – Aufträge und Zahlungen der US-Bundesregierung',
  homepage: 'https://www.usaspending.gov/',
  license: 'Daten der US-Bundesregierung (17 U.S.C. § 105, ohne Urheberrecht in den USA); API ohne Anmeldung (https://api.usaspending.gov/docs/endpoints)',
  attribution: 'USAspending.gov (U.S. Department of the Treasury)',
  access: 'api',
  types: TYPES,
  schemes: ['uei', 'usaspending-award', 'usaspending-ref'],
  personal: false,
  expands: ['contracts', 'children'],
  note: 'Amtliche Quelle (DATA Act, Finanzministerium der USA): Aufträge gelten als „belegt“. Nur Beschaffung (Aufträge, Rahmenverträge), keine Zuschüsse oder Kredite. Empfänger werden nur über die UEI aus SAM.gov wiedererkannt, nie über den Namen; Einzelpersonen werden nicht übernommen. Aufträge des US-Verteidigungsministeriums erscheinen laut USAspending erst 90 Tage nach dem Datum der Auftragsaktion.',
  hosts: { 'api.usaspending.gov': { minIntervalMs: 1000, concurrency: 1 } },
  config: [],
  searchTimeoutMs: 40_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = clean(q);
    if (term.length < 2 || (types && !TYPES.some((t) => types.includes(t)))) return [];
    const max = Math.max(1, Math.min(25, limit));
    const want = (t) => !types || types.includes(t);
    const id = awardIdOf(term);
    if (id) {
      const b = want('contract') ? await awardBundle(ctx, id).catch((e) => { if (/keine Beschaffung/.test(e.message)) return null; throw e; }) : null;
      return b ? [{ ref: { scheme: 'usaspending-award', value: id }, type: 'contract', name: b.entity.name, subtitle: b.entity.descr, country: 'US', url: awardPage(id) }] : [];
    }
    const hits = [];
    // federal agencies (top-tier list, by name or abbreviation): the list takes about 30 s to answer, so it is only
    // requested when authorities are asked for explicitly; once loaded (also by opening an agency) it is used always
    if (want('authority') && (types || (agencyCache && Date.now() - agencyCache.at < 24 * 3600e3))) {
      for (const a of await agencies(ctx)) {
        if (!namesMatch(term, [a.agency_name, a.abbreviation])) continue;
        hits.push({ ref: { scheme: 'usaspending-ref', value: `agency:${slugOf(a.agency_slug)}` }, type: 'authority', name: clean(a.agency_name), country: 'US',
          subtitle: ['Bundesbehörde der USA', clean(a.abbreviation) || null, num(a.obligated_amount) !== null && a.active_fy ? `${usd(num(a.obligated_amount))} Verpflichtungen im Haushaltsjahr ${a.active_fy}` : null].filter(Boolean).join(' · '), url: agencyPage(slugOf(a.agency_slug)) });
      }
    }
    // recipients (the type behind a recipient is only known after fetching it: hits are listed as companies)
    if (want('company')) {
      // a UEI has letters and digits ("WESTINGHOUSE" has twelve letters too, but is a name)
      const u = /\d/.test(term) ? ueiOf(term) : null;
      const rows = await recipients(ctx, u ?? term, Math.min(50, max * 3));
      // one hit per entity: the recipient's own profile (C or R) before its parent view (P)
      const best = new Map();
      for (const r of rows) {
        const k = ueiOf(r.uei) ?? hashOf(r.id);
        if (!k || !hashOf(r.id) || !clean(r.name) || (u && ueiOf(r.uei) !== u)) continue;
        if (!u && !namesMatch(term, [r.name])) continue;
        if (!best.has(k) || /-P$/.test(best.get(k).id)) best.set(k, r);
      }
      hits.push(...[...best.values()].map(recipientHit));
    }
    return hits.slice(0, max);
  },

  async fetch(ctx, ref) {
    const v = clean(ref.value);
    if (ref.scheme === 'usaspending-award') { const id = awardIdOf(v); return id ? awardBundle(ctx, id) : null; }
    if (ref.scheme === 'uei') return recipientBundle(ctx, ref);
    if (ref.scheme === 'usaspending-ref') {
      if (v.startsWith('recipient:')) return recipientBundle(ctx, ref);
      const m = /^agency:(.+)$/.exec(v);
      const slug = m ? slugOf(m[1]) : null;
      return slug ? agencyBundle(ctx, slug) : null;
    }
    return null;
  },

  /** contracts: the newest contract awards of a recipient; children: the entities SAM.gov lists under a parent UEI */
  async expand(ctx, ref, what) {
    const who = ref.scheme === 'uei' || (ref.scheme === 'usaspending-ref' && clean(ref.value).startsWith('recipient:')) ? await profileFor(ctx, ref) : null;
    if (!who) throw new Error('USAspending: Erweiterungen gibt es nur für Auftragnehmer (UEI oder Empfängerprofil)');
    const p = await get(ctx, `/recipient/${who.hash}/`);
    if (!clean(p?.name)) return null;
    const u = ueiOf(p.uei) ?? who.u, key = u ?? who.hash, url = recipientPage(who.hash), type = typeOfCats(p.business_types);
    if (isIndividual(p.business_types)) throw new Error('USAspending: Empfänger ist laut USAspending eine Einzelperson – nicht übernommen');
    const entity = { type, name: clean(p.name), country: country(p.location?.country_code), xrefs: [recipientXref(u, who.hash)] };
    const bundle = (relations) => ({ source: 'usaspending', sourceUrl: url, retrievedAt: Date.now(), entity, facts: [], relations, documents: [], links: [] });
    if (what === 'contracts') {
      const rows = u || clean(p.duns) ? await awardsOf(ctx, u ?? clean(p.duns), (r) => (u ? ueiOf(r['Recipient UEI']) === u : hashOf(r.recipient_id) === who.hash), 'Start Date') : [];
      return bundle(rows.map((r) => receivedRel(awardIdOf(r.generated_internal_id), 'out', awardStub(r), r['Start Date'], r['End Date'], day(r['Last Modified Date']))));
    }
    if (what === 'children') {
      if (!u) throw new Error('USAspending: Tochtereinheiten lassen sich nur über eine UEI abfragen');
      const kids = (await get(ctx, `/recipient/children/${u}/?year=all`)) ?? [];
      const list = (Array.isArray(kids) ? kids : []).filter((c) => ueiOf(c.uei) && ueiOf(c.uei) !== u && clean(c.name)).sort((x, y) => (num(y.amount) ?? 0) - (num(x.amount) ?? 0)).slice(0, MAX_CHILDREN);
      return bundle(list.map((c) => parentRel(ueiOf(c.uei), u, 'in', { type, name: clean(c.name), xrefs: [{ scheme: 'uei', value: ueiOf(c.uei) }] }, url)));
    }
    throw new Error(`USAspending: Erweiterung „${what}“ gibt es nicht (contracts, children)`);
  },

};
