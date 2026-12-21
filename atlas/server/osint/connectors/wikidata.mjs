// Wikidata (CC0) – the open knowledge base of the Wikimedia projects: companies, organisations, authorities,
// institutions, buildings, places and persons in public roles, with identifiers that link to other registers
// (LEI, ROR, SEC CIK, ISIN, GND …). A secondary source: statements with a reference count as "berichtet",
// statements without one as "unbestaetigt".
//
// Persons: only the public function is read (positions held, party, occupation, official website). Dates of birth,
// family relations, residences and images are never requested from the record and never stored.
import { setHostPolicy } from '../../lib/fetcher.mjs';

const API = 'https://www.wikidata.org/w/api.php';
/**
 * Wikimedia API rules (2026): clients that do not identify themselves get 10 requests a minute per network address,
 * clients whose User-Agent names a contact get 200. ATLAS never sends personal data on its own, so the contact is an
 * optional setting the owner fills in; without it the connector simply works slowly (one request every 6.5 s).
 */
let fast = false;
function opts(ctx, extra = {}) {
  const contact = String(ctx.config?.get?.('wikimedia.contact') ?? '').trim();
  if (contact && !fast) { setHostPolicy('www.wikidata.org', { minIntervalMs: 400, concurrency: 1 }); fast = true; }
  if (!contact && fast) { setHostPolicy('www.wikidata.org', { minIntervalMs: 6500, concurrency: 1 }); fast = false; }
  return contact ? { ...extra, headers: { 'User-Agent': `ATLAS/0.1 (local personal dashboard; ${contact})` } } : extra;
}
const page = (q) => `https://www.wikidata.org/wiki/${q}`;

/**
 * instance-of classes → entity type. Every identifier below was checked against the label Wikidata returned for it
 * on 2026-12-20 (the English label stands in the comment of each group); identifiers are never taken from memory
 * without that check. Records whose classes are not listed are typed by the properties they carry (typeOf below).
 */
const CLASS = {
  person: ['Q5'], // human
  // business, enterprise, public company, company, multinational corporation, technology company, privately held company, bank,
  // commercial bank, joint-stock company, holding company, subsidiary company, video game developer, architectural firm, airline,
  // state-owned enterprise, software company, publishing house, media company, conglomerate, private company, film production company,
  // partnership, energy company, law firm, Societas Europaea, book publisher, S.A., transport company, railway undertaking,
  // telecommunications company, record label, automotive supplier, public limited company, dot-com company, commercial company,
  // comics publishing company, oil company, limited company, professional services firm, brewery
  company: ['Q4830453', 'Q6881511', 'Q891723', 'Q783794', 'Q161726', 'Q18388277', 'Q1589009', 'Q22687', 'Q848507', 'Q134161', 'Q219577', 'Q658255', 'Q210167', 'Q4387609', 'Q46970',
    'Q270791', 'Q1058914', 'Q2085381', 'Q1331793', 'Q778575', 'Q5621421', 'Q1762059', 'Q728646', 'Q1341478', 'Q613142', 'Q279014', 'Q1320047', 'Q166280', 'Q740752', 'Q17377208',
    'Q2401749', 'Q18127', 'Q3477381', 'Q5225895', 'Q1194970', 'Q567521', 'Q1114515', 'Q14941854', 'Q33685', 'Q23670565', 'Q131734'],
  // university, public university, private university, research institute, higher education institution, private not-for-profit educational
  // institution, institute, educational institution, college, research university, university of technology, school, library, museum,
  // engineering school, university college, academic department, public research university, history museum, national university,
  // collegiate university, university of applied sciences, hospital
  institution: ['Q3918', 'Q875538', 'Q902104', 'Q31855', 'Q38723', 'Q23002054', 'Q1664720', 'Q2385804', 'Q189004', 'Q15936437', 'Q1371037', 'Q3914', 'Q7075', 'Q33506', 'Q1663017',
    'Q15407956', 'Q2467461', 'Q62078547', 'Q16735822', 'Q265662', 'Q3354859', 'Q1365560', 'Q16917'],
  // government agency, ministry, government organization, parliament, legislature, government, foreign affairs ministry, council,
  // state government, regulatory agency, upper house, space agency, court, supreme court, navy, intelligence agency, executive branch
  authority: ['Q327333', 'Q192350', 'Q2659904', 'Q35749', 'Q11204', 'Q7188', 'Q20901295', 'Q4358176', 'Q1802419', 'Q1639780', 'Q637846', 'Q17505024', 'Q41487', 'Q190752', 'Q4508', 'Q47913', 'Q35798'],
  // organization, nonprofit organization, foundation, political party, voluntary association, association, non-governmental organization,
  // international organization, intergovernmental organization, supranational union, charitable organization, labor union,
  // sports organization, établissement public, military alliance, advocacy group, political organization, political coalition,
  // umbrella organization, professional sports team, sports club, association football club, think tank, 501(c)(3) organization,
  // armed organization, international sport governing body, political movement, professional association, specialized agency of the
  // United Nations, stock exchange, religious order, theatre company, television station
  organisation: ['Q43229', 'Q163740', 'Q157031', 'Q7278', 'Q48204', 'Q15911314', 'Q79913', 'Q484652', 'Q245065', 'Q1335818', 'Q708676', 'Q178790', 'Q4438121', 'Q15343039', 'Q1127126',
    'Q431603', 'Q7210356', 'Q6138528', 'Q1156831', 'Q20639856', 'Q847017', 'Q476028', 'Q155271', 'Q18325436', 'Q17149090', 'Q11422536', 'Q2738074', 'Q829080', 'Q15925165', 'Q11691',
    'Q2061186', 'Q11812394', 'Q1616075'],
  // building, skyscraper, suspension bridge, church building, school building, palace, castle, monastery, stadium, airport,
  // railway station, fire station, event venue, hotel, apartment building, university building, built structure, office building,
  // monument, theatre building, tower, port, house, single-family detached home, cathedral, Catholic church building, almshouse,
  // bell tower, ruins, mansion, fixed construction, parking garage
  building: ['Q41176', 'Q11303', 'Q12570', 'Q16970', 'Q1244442', 'Q16560', 'Q23413', 'Q44613', 'Q483110', 'Q1248784', 'Q55488', 'Q1195942', 'Q18674739', 'Q27686', 'Q13402009', 'Q19844914',
    'Q811979', 'Q1021645', 'Q4989906', 'Q24354', 'Q12518', 'Q44782', 'Q3947', 'Q1307276', 'Q2977', 'Q1088552', 'Q15548045', 'Q200334', 'Q109607', 'Q1802963', 'Q811430', 'Q13218805'],
  // city, country, sovereign state, big city, capital city, city in the United States, independent city of Germany, urban municipality in
  // Germany, municipality in Germany, federated state of Germany, human settlement, town, village, municipality, million city, metropolis,
  // major regional center, municipality without town privileges in Germany, comune of Italy, region, U.S. state, federated state,
  // first-level administrative division, metropolitan area, territory, neighborhood, continent, island, county of China
  place: ['Q515', 'Q6256', 'Q3624078', 'Q1549591', 'Q5119', 'Q1093829', 'Q22865', 'Q42744322', 'Q262166', 'Q1221156', 'Q486972', 'Q3957', 'Q532', 'Q15284', 'Q1637706', 'Q200250', 'Q253030',
    'Q116457956', 'Q747074', 'Q82794', 'Q35657', 'Q107390', 'Q10864048', 'Q1907114', 'Q4835091', 'Q123705', 'Q5107', 'Q23442', 'Q1289426'],
  project: ['Q170584'], // project
  patent: ['Q253623'], // patent
  // scholarly article, book, article, literary work, scientific journal, magazine, newspaper, daily newspaper, periodical
  publication: ['Q13442814', 'Q571', 'Q191067', 'Q7725634', 'Q5633421', 'Q41298', 'Q11032', 'Q1110794', 'Q1002697'],
};
const TYPE_OF = new Map();
for (const [type, list] of Object.entries(CLASS)) for (const q of list) if (!TYPE_OF.has(q)) TYPE_OF.set(q, type);

/** relation statements: property → [type, direction as seen from the record, type guess of the other side, note] */
const REL = {
  P749: ['IST_TOCHTER_VON', 'out', 'company', 'Mutterorganisation'],
  P355: ['IST_TOCHTER_VON', 'in', 'company', 'Tochtergesellschaft'],
  P127: ['BESITZT', 'in', 'company', 'Eigentümer'],
  P1830: ['BESITZT', 'out', 'company', 'Eigentum'],
  P169: ['LEITET', 'in', 'person', 'Vorstandsvorsitz / Geschäftsführung (CEO)'],
  P488: ['LEITET', 'in', 'person', 'Vorsitz'],
  P1037: ['LEITET', 'in', 'person', 'Leitung'],
  P2828: ['LEITET', 'in', 'person', 'Leitung (Unternehmensfunktion)'],
  P6: ['LEITET', 'in', 'person', 'Regierungs- oder Verwaltungschef'],
  P112: ['GRUENDETE', 'in', 'person', 'Gründer'],
  P159: ['SITZ_IN', 'out', 'place', 'Hauptsitz'],
  P463: ['GEHOERT_ZU', 'out', 'organisation', 'Mitglied von'],
  P361: ['GEHOERT_ZU', 'out', 'organisation', 'Teil von'],
  P102: ['GEHOERT_ZU', 'out', 'organisation', 'Parteimitgliedschaft'],
  P108: ['GEHOERT_ZU', 'out', 'organisation', 'tätig für (Arbeitgeber laut Wikidata)'],
  P84: ['ENTWICKELTE', 'in', 'person', 'Architekt'],
  P193: ['ENTWICKELTE', 'in', 'company', 'Bauunternehmen (Hauptauftragnehmer)'],
  P88: ['BEAUFTRAGTE', 'in', 'organisation', 'Auftraggeber / Bauherr'],
  P1056: null, // products: not a relation between entities
};
/** which relation properties are read for which entity type */
const REL_FOR = {
  person: ['P102', 'P108', 'P463'],
  building: ['P127', 'P84', 'P193', 'P88', 'P159', 'P361'],
  place: ['P6'],
  default: ['P749', 'P355', 'P127', 'P1830', 'P169', 'P488', 'P1037', 'P2828', 'P112', 'P159', 'P463', 'P361'],
};
/** identifiers that connect to other registers */
const XREF = { P1278: 'lei', P6782: 'ror', P5531: 'sec-cik', P946: 'isin', P227: 'gnd', P1566: 'geonames', P10283: 'openalex', P2427: 'grid' };

const live = (claims, p) => (claims?.[p] ?? []).filter((c) => c.rank !== 'deprecated' && c.mainsnak?.snaktype === 'value');
const best = (claims, p) => { const l = live(claims, p); const pref = l.filter((c) => c.rank === 'preferred'); return pref.length ? pref : l; };
const val = (c) => c?.mainsnak?.datavalue?.value;
const qid = (c) => { const v = val(c); return v && typeof v === 'object' && typeof v.id === 'string' ? v.id : null; };
const timeOf = (v) => { if (!v?.time) return null; const m = /^([+-])(\d{4,})-(\d{2})-(\d{2})/.exec(v.time); if (!m || m[1] === '-') return null; const p = v.precision ?? 11; return p >= 11 ? `${m[2]}-${m[3]}-${m[4]}` : p === 10 ? `${m[2]}-${m[3]}` : m[2]; };
const qual = (c, p) => timeOf(c?.qualifiers?.[p]?.[0]?.datavalue?.value);
const referenced = (c) => (c.references ?? []).some((r) => Object.keys(r.snaks ?? {}).some((k) => k !== 'P143' && k !== 'P4656')); // "imported from Wikipedia" is not a reference
const label = (e, langs = ['de', 'en']) => { for (const l of langs) if (e?.labels?.[l]?.value) return e.labels[l].value; const any = Object.values(e?.labels ?? {})[0]; return any?.value ?? null; };
const descr = (e) => e?.descriptions?.de?.value ?? e?.descriptions?.en?.value ?? null;

function typeOf(e) {
  const classes = live(e.claims, 'P31').map(qid).filter(Boolean);
  for (const c of classes) { const t = TYPE_OF.get(c); if (t) return t; }
  const has = (p) => live(e.claims, p).length > 0;
  if (has('P1278') || has('P946') || has('P1454') || has('P414')) return 'company';
  if (has('P6782')) return 'institution';
  if (has('P749') || has('P355') || has('P159') || has('P112') || has('P488') || has('P169')) return 'organisation';
  if (has('P84') || has('P1101') || has('P2048')) return 'building';
  if (has('P625') && (has('P1082') || has('P131'))) return 'place';
  return null;
}
/** persons are listed only when the record documents a public function */
const publicPerson = (e) => live(e.claims, 'P39').length > 0 || live(e.claims, 'P106').length > 0 || live(e.claims, 'P102').length > 0;

async function entities(ctx, ids, props = 'labels|descriptions|claims|aliases|sitelinks') {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const j = await ctx.fetchJson(`${API}?action=wbgetentities&format=json&ids=${ids.slice(i, i + 50).join('|')}&props=${encodeURIComponent(props)}&languages=de|en&sitefilter=dewiki|enwiki`, opts(ctx, { timeoutMs: 30_000 }));
    for (const [k, v] of Object.entries(j.entities ?? {})) if (!v.missing) out[k] = v;
  }
  return out;
}
const iso2 = (countryEntity) => { const v = val(best(countryEntity?.claims, 'P297')[0]); return typeof v === 'string' ? v : null; };

export const connector = {
  id: 'wikidata',
  name: 'Wikidata (offene Wissensdatenbank der Wikimedia-Projekte)',
  homepage: 'https://www.wikidata.org/',
  license: 'CC0 1.0',
  attribution: 'Wikidata',
  access: 'api',
  types: ['company', 'organisation', 'authority', 'institution', 'person', 'building', 'place', 'project'],
  schemes: ['wikidata'],
  personal: true,
  note: 'Sekundärquelle, von Freiwilligen gepflegt: Angaben mit Einzelnachweis gelten als „berichtet", ohne Nachweis als „unbestätigt". Von Personen werden nur öffentliche Funktionen gelesen.',
  hosts: { 'www.wikidata.org': { minIntervalMs: 6500, concurrency: 1 } },
  config: [{ key: 'wikimedia.contact', secret: false, de: 'Kontaktangabe für die Wikimedia-Schnittstellen (E-Mail oder Webseite, optional): mit Kontakt erlaubt Wikimedia 200 statt 10 Abfragen je Minute', en: 'Contact for the Wikimedia APIs (e-mail or website, optional): with a contact Wikimedia allows 200 instead of 10 requests per minute', url: 'https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy' }],
  searchTimeoutMs: 45_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = q.trim();
    let ids;
    if (/^Q\d+$/i.test(term)) ids = [term.toUpperCase()];
    else {
      const got = new Map();
      // one request as a rule: the German search also matches labels of the fallback languages; English only if nothing was found
      for (const lang of ['de', 'en']) {
        const j = await ctx.fetchJson(`${API}?action=wbsearchentities&format=json&type=item&limit=${Math.min(20, limit + 6)}&language=${lang}&uselang=de&search=${encodeURIComponent(term)}`, opts(ctx, { timeoutMs: 20_000 }));
        for (const s of j.search ?? []) if (!got.has(s.id)) got.set(s.id, s);
        if (got.size) break;
      }
      ids = [...got.keys()].slice(0, 24);
    }
    if (!ids.length) return [];
    const ents = await entities(ctx, ids, 'labels|descriptions|claims');
    const hits = [];
    for (const id of ids) {
      const e = ents[id]; if (!e) continue;
      const type = typeOf(e); if (!type || (types && !types.includes(type))) continue;
      if (type === 'person' && !publicPerson(e)) continue;
      const name = label(e); if (!name) continue;
      const c = val(best(e.claims, 'P625')[0]);
      hits.push({
        ref: { scheme: 'wikidata', value: id }, type, name, subtitle: descr(e) ?? undefined, url: page(id),
        ...(type !== 'person' && c && Number.isFinite(c.latitude) ? { lat: c.latitude, lon: c.longitude } : {}),
      });
      if (hits.length >= limit) break;
    }
    return hits;
  },

  async fetch(ctx, ref) {
    const id = String(ref.value).toUpperCase();
    if (!/^Q\d+$/.test(id)) return null;
    const e = (await entities(ctx, [id]))[id];
    if (!e) return null;
    const type = typeOf(e);
    if (!type) throw new Error(`Wikidata ${id}: Art des Eintrags nicht zuordenbar – nicht übernommen`);
    if (type === 'person' && !publicPerson(e)) throw new Error(`Wikidata ${id}: Person ohne dokumentierte öffentliche Funktion – nicht übernommen`);
    const person = type === 'person', url = page(id), claims = e.claims ?? {};

    // items referenced by the statements that are read (labels, type and country code are needed for them)
    const relProps = REL_FOR[type] ?? REL_FOR.default;
    const refIds = new Set();
    for (const p of [...relProps, 'P17', 'P1454', 'P452', 'P39', 'P106', 'P1435', 'P366', 'P149', 'P131']) for (const c of best(claims, p).slice(0, 40)) { const q = qid(c); if (q) refIds.add(q); }
    for (const c of live(claims, 'P39')) { const of = c.qualifiers?.P642?.[0]?.datavalue?.value?.id ?? c.qualifiers?.P108?.[0]?.datavalue?.value?.id; if (of) refIds.add(of); }
    const others = refIds.size ? await entities(ctx, [...refIds].slice(0, 200), 'labels|descriptions|claims') : {};
    const name = (q) => label(others[q]) ?? q;

    const facts = [];
    const add = (prop, value, c, extra = {}) => { if (value === null || value === undefined || value === '') return; facts.push({ prop, value, sourceUrl: url, statedOn: qual(c, 'P585') ?? undefined, validFrom: qual(c, 'P580') ?? undefined, validTo: qual(c, 'P582') ?? undefined, ...extra }); };
    if (descr(e)) add('description', descr(e), null, { lang: e.descriptions?.de ? 'de' : 'en' });
    for (const c of best(claims, 'P856').slice(0, 2)) add(person ? 'profileUrl' : 'website', val(c), c);
    if (person) {
      for (const c of live(claims, 'P39').slice(0, 40)) {
        const pos = qid(c); if (!pos) continue;
        const of = c.qualifiers?.P642?.[0]?.datavalue?.value?.id ?? c.qualifiers?.P108?.[0]?.datavalue?.value?.id;
        add('role', name(pos) + (of ? ` (${name(of)})` : ''), c);
      }
      for (const c of best(claims, 'P106').slice(0, 6)) { const q = qid(c); if (q) add('occupation', name(q), c); }
    } else {
      for (const c of best(claims, 'P571').slice(0, 1)) add('foundingDate', timeOf(val(c)), c);
      for (const c of best(claims, 'P576').slice(0, 1)) add('status', `aufgelöst ${timeOf(val(c)) ?? ''}`.trim(), c);
      for (const c of best(claims, 'P1454').slice(0, 2)) { const q = qid(c); if (q) add('legalForm', name(q), c); }
      for (const c of best(claims, 'P452').slice(0, 6)) { const q = qid(c); if (q) add('industry', name(q), c); }
      const amount = (p, prop, unit) => { const l = live(claims, p).filter((c) => val(c)?.amount).sort((a, b) => String(qual(b, 'P585') ?? '').localeCompare(String(qual(a, 'P585') ?? ''))); const c = l[0]; if (!c) return; const u = /Q(\d+)$/.exec(val(c).unit ?? ''); add(prop, Number(val(c).amount), c, { unit: unit ?? (u ? CURRENCY[`Q${u[1]}`] ?? `Einheit Q${u[1]}` : undefined) }); };
      amount('P1128', 'employees', 'Beschäftigte'); amount('P2139', 'revenue'); amount('P2403', 'totalAssets'); amount('P2295', 'netIncome');
      if (type === 'building') {
        amount('P2048', 'height', 'm'); amount('P1101', 'floors', 'Geschosse');
        for (const c of best(claims, 'P1435').slice(0, 3)) { const q = qid(c); if (q) add('heritage', name(q), c); }
        for (const c of best(claims, 'P366').slice(0, 4)) { const q = qid(c); if (q) add('use', name(q), c); }
        for (const c of best(claims, 'P149').slice(0, 3)) { const q = qid(c); if (q) add('architecturalStyle', name(q), c); }
        for (const c of best(claims, 'P1619').slice(0, 1)) add('opened', timeOf(val(c)), c);
      }
      if (type === 'place') amount('P1082', 'population', 'Einwohner');
    }

    const relations = [];
    for (const p of relProps) {
      const spec = REL[p]; if (!spec) continue;
      const [rtype, dir, guess, note] = spec;
      for (const c of live(claims, p).slice(0, 60)) {
        const q = qid(c), o = q ? others[q] : null; if (!o) continue;
        const otype = typeOf(o) ?? guess;
        if (otype === 'person' && !publicPerson(o)) continue;
        const oname = label(o); if (!oname) continue;
        const cc = iso2(others[qid(best(o.claims, 'P17')[0])]);
        relations.push({
          type: rtype, dir, other: { type: otype, name: oname, descr: descr(o) ?? undefined, country: cc ?? undefined, xrefs: [{ scheme: 'wikidata', value: q }] },
          verification: referenced(c) ? 'berichtet' : 'unbestaetigt', validFrom: qual(c, 'P580') ?? undefined, validTo: qual(c, 'P582') ?? undefined, statedOn: qual(c, 'P585') ?? undefined,
          sourceUrl: `${url}#${p}`, sourceRef: `${p}:${q}:${qual(c, 'P580') ?? ''}`, note: `${note} laut Wikidata${referenced(c) ? ' (mit Einzelnachweis)' : ' (ohne Einzelnachweis)'}`,
        });
      }
    }

    const xrefs = [{ scheme: 'wikidata', value: id }];
    if (!person) for (const [p, scheme] of Object.entries(XREF)) for (const c of best(claims, p).slice(0, scheme === 'isin' ? 3 : 1)) { const v = val(c); if (typeof v === 'string' && v) xrefs.push({ scheme, value: scheme === 'sec-cik' ? v.replace(/^0+/, '') : v }); }
    const country = iso2(others[qid(best(claims, 'P17')[0])]);
    const coord = !person ? val(best(claims, 'P625')[0]) : null;
    const links = [{ label: 'Wikidata-Eintrag', url }];
    for (const [site, lbl] of [['dewiki', 'Wikipedia (deutsch)'], ['enwiki', 'Wikipedia (englisch)']]) { const t = e.sitelinks?.[site]?.title; if (t) links.push({ label: lbl, url: `https://${site.slice(0, 2)}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}` }); }
    if (!person) for (const c of best(claims, 'P1320').slice(0, 1)) if (typeof val(c) === 'string') links.push({ label: 'OpenCorporates', url: `https://opencorporates.com/companies/${val(c)}` });

    return {
      source: 'wikidata', sourceUrl: url, retrievedAt: Date.now(),
      entity: {
        type, name: label(e) ?? id, descr: descr(e) ?? undefined, country: country ?? undefined,
        ...(coord && Number.isFinite(coord.latitude) ? { lat: coord.latitude, lon: coord.longitude } : {}),
        aliases: [...(e.aliases?.de ?? []), ...(e.aliases?.en ?? [])].slice(0, 20).map((a) => ({ alias: a.value, lang: a.language })).concat(e.labels?.en && e.labels?.de && e.labels.en.value !== e.labels.de.value ? [{ alias: e.labels.en.value, lang: 'en' }] : []),
        xrefs,
      },
      facts, relations, links,
    };
  },

  links(q) { return [{ label: 'Wikidata-Suche', url: `https://www.wikidata.org/w/index.php?search=${encodeURIComponent(q)}` }]; },
};

/** units of monetary amounts that occur in company statements */
const CURRENCY = { Q4916: 'EUR', Q4917: 'USD', Q25224: 'GBP', Q8146: 'JPY', Q25344: 'CHF', Q39099: 'CNY', Q80524: 'INR', Q25417: 'DKK', Q122922: 'SEK', Q132643: 'NOK', Q1104069: 'CAD', Q259502: 'AUD', Q202040: 'KRW', Q41044: 'RUB', Q173117: 'BRL', Q123213: 'PLN', Q131016: 'CZK', Q47190: 'HUF', Q31015: 'HKD', Q190951: 'SGD', Q172872: 'TRY', Q181907: 'ZAR', Q4730: 'MXN', Q199: 'Anzahl' };
