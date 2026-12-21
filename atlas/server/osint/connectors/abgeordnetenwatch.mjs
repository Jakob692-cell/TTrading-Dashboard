// abgeordnetenwatch.de – API v2 (licence CC0 1.0, stated on https://www.abgeordnetenwatch.de/api and in every response
// under meta.abgeordnetenwatch_api.licence). Members of the Bundestag, the Landtage and the European Parliament as public
// office-holders: mandates per parliament period, parliamentary group (Fraktion), committee memberships and the side
// activities that the Bundestag administration publishes (§ 45 AbgG). Parliaments, parties, groups and committees as
// entities of their own.
//
// A secondary source (a civil-society platform that compiles official data): relations are stored as "berichtet".
// Persons: only the public function. The record also carries sex, year of birth, birth name, place of residence and
// education – none of these is ever read or stored. Persons without a mandate are not imported.
//
// API rules (https://www.abgeordnetenwatch.de/api, "API Grundlagen"): at most 30 requests a minute and one a second per
// address, mass queries only between 22:00 and 06:00 – hence one request every 2.1 s and no crawling.
//
// Identifiers: the API numbers each entity type separately (politician 5 and party 5 are unrelated), so every type has
// its own scheme: aw-politician, aw-party (both listed in OSINT_SPEC), aw-parliament, aw-committee, aw-fraction, and
// abgeordnetenwatch-ref for side-job organisations (value "sidejob-organization/<id>"). Persons also get the Wikidata
// QID and the Bundestag administration's member id (scheme bundestag-mdb) where the API supplies them.
const API = 'https://api.abgeordnetenwatch.de/api/v2';
const WWW = 'https://www.abgeordnetenwatch.de';
const SOURCE = 'abgeordnetenwatch.de';

const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim());
/** the API hands out profile links on its own host, where they do not resolve; the same path works on www */
const www = (u) => (typeof u === 'string' && /^https:\/\/api\.abgeordnetenwatch\.de\/(?!api\/)/.test(u) ? u.replace('https://api.abgeordnetenwatch.de/', `${WWW}/`) : null);
const api = (path) => `${API}/${path}`;
const today = () => new Date().toISOString().slice(0, 10);
const qs = (params) => Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
const inList = (ids) => `[${[...new Set(ids.map(Number).filter(Number.isFinite))].join(',')}]`;
const stripPeriod = (s) => clean(s).replace(/\s*\([^()]*\d{4}\s*-\s*\d{4}\)\s*$/, '');
const pct = (n) => (Number.isFinite(Number(n)) && n !== null ? `${String(n).replace('.', ',')} %` : null);
const eur = (n) => (Number.isFinite(Number(n)) ? `${Number(n).toLocaleString('de-DE', { maximumFractionDigits: 2 })} €` : null);

/** wording of the API documentation (entity CommitteeMembership, field committee_role) */
const ROLE = {
  chairperson: 'Vorsitz', vice_chairperson: 'stellv. Vorsitz', foreperson: 'Obmann/Obfrau', spokesperson: 'Sprecher:in', alternate_spokesperson: 'stellv. Sprecher:in',
  secretary: 'Schriftführer:in', alternate_secretary: 'stellv. Schriftführer:in', advisory_member: 'beratendes Mitglied', eligible_member: 'mitwirkungsberechtigtes Mitglied',
  member: 'Mitglied', alternate_member: 'stellv. Mitglied', rapporteur: 'Berichterstatter:in',
};
/** categories of the Bundestag administration (entity Sidejob, field category) */
const CATEGORY = {
  29231: 'Beteiligung an Kapital- oder Personengesellschaften', 29647: 'Entgeltliche Tätigkeit neben dem Mandat',
  29229: 'Funktion in Körperschaften und Anstalten des öffentlichen Rechts', 29228: 'Funktion in Unternehmen',
  29230: 'Funktion in Vereinen, Verbänden und Stiftungen', 29232: 'Spenden/Zuwendungen für politische Tätigkeit',
  29233: 'Vereinbarung über künftige Tätigkeiten oder Vermögensvorteile', 29234: 'Berufliche Tätigkeit vor der Mitgliedschaft im Bundestag',
};
/** only functions in an organisation become a relation; shareholdings, paid work, donations etc. stay facts of the person */
const ORG_TYPE = { 29228: 'company', 29229: 'authority', 29230: 'organisation' };
const LEVEL = ['1 € bis 1.000 €', '1.000 € bis 3.500 €', '3.500 € bis 7.000 €', '7.000 € bis 15.000 €', '15.000 € bis 30.000 €', '30.000 € bis 50.000 €',
  '50.000 € bis 75.000 €', '75.000 € bis 100.000 €', '100.000 € bis 150.000 €', '150.000 € bis 250.000 €', 'ab 250.000 €'];
const INTERVAL = { 0: 'einmalig', 1: 'monatlich', 2: 'jährlich' };
const WON = { constituency: 'Direktmandat', list: 'über die Liste', moved_up: 'nachgerückt' };

async function get(ctx, path, params) {
  const r = await ctx.fetchUp(`${API}/${path}${params ? `?${qs(params)}` : ''}`, { as: 'json', okStatuses: [200, 404], timeoutMs: 25_000 });
  return r.status === 404 ? null : r.data;
}
const one = async (ctx, path, params) => { const j = await get(ctx, path, params); return j?.data && !Array.isArray(j.data) ? j.data : null; };
const many = async (ctx, path, params) => { const j = await get(ctx, path, params); return Array.isArray(j?.data) ? j.data : []; };

/** the 18 parliaments, read once a day (their long names are needed for every mandate) */
let parlCache = null;
async function parliaments(ctx) {
  if (parlCache && Date.now() - parlCache.at < 24 * 3600e3) return parlCache.map;
  const map = new Map((await many(ctx, 'parliaments', { range_end: 100 })).map((p) => [Number(p.id), p]));
  parlCache = { at: Date.now(), map };
  return map;
}
async function periods(ctx, ids) {
  const list = [...new Set(ids.map(Number).filter(Number.isFinite))];
  if (!list.length) return new Map();
  return new Map((await many(ctx, 'parliament-periods', { 'id[in]': inList(list), range_end: 1000 })).map((p) => [Number(p.id), p]));
}
const parlName = (p) => clean(p?.label_external_long || p?.label) || null;

// ---- counterpart stubs ---------------------------------------------------------------------------------------------
const personStub = (pol) => ({ type: 'person', name: clean(pol.label), xrefs: [{ scheme: 'aw-politician', value: String(pol.id) }] });
const partyStub = (p) => ({ type: 'organisation', name: clean(p.label), descr: 'Partei', xrefs: [{ scheme: 'aw-party', value: String(p.id) }] });
const parliamentStub = (id, parls) => { const p = parls.get(Number(id)); return { type: 'authority', name: parlName(p) ?? `Parlament ${id}`, ...(Number(id) === 1 ? {} : { country: 'DE' }), xrefs: [{ scheme: 'aw-parliament', value: String(id) }] }; };
const fractionStub = (f) => ({ type: 'organisation', name: clean(f.label), descr: 'Fraktion', xrefs: [{ scheme: 'aw-fraction', value: String(f.id) }] });
const committeeName = (label, periodLabel) => `${clean(label)}${periodLabel ? ` (${clean(periodLabel)})` : ''}`;
const committeeStub = (c, periodLabel) => ({ type: 'authority', name: committeeName(c.label, periodLabel), descr: 'Ausschuss/Gremium', xrefs: [{ scheme: 'aw-committee', value: String(c.id) }] });
const orgStub = (o, category) => ({ type: ORG_TYPE[category] ?? 'organisation', name: clean(o.label), xrefs: [{ scheme: 'abgeordnetenwatch-ref', value: `sidejob-organization/${o.id}` }] });

/**
 * validity of a mandate or a group membership. The API documents that its own start/end dates are empty when they
 * equal the period's and set only when they differ within it (moved up, resigned). A date outside the period (some
 * older records carry 1993-11-30 as start of a 2005–2009 mandate) contradicts that definition, so the period's date is
 * used for the time span and the raw value stays visible in the mandate fact ("Beginn laut Quelle …").
 */
function span(start, end, per) {
  const ps = per?.start_date_period || null, pe = per?.end_date_period || null;
  const from = start && (!ps || start >= ps) && (!pe || start <= pe) ? start : ps;
  const ended = pe && pe <= today();
  const to = end && (!ps || end >= ps) && (!pe || end <= pe) ? end : ended ? pe : null;
  return { ...(from ? { validFrom: from } : {}), ...(to ? { validTo: to } : {}) };
}

// ---- relations shared by fetch() and expand(), built identically so that both store the same relation --------------
const mandateRel = (m, per, dir, other) => ({
  type: 'GEHOERT_ZU', dir, other, ...span(m.start_date, m.end_date, per), verification: 'berichtet',
  sourceUrl: api(`candidacies-mandates/${m.id}`), sourceRef: `candidacy-mandate/${m.id}`,
  note: `Mandat ${clean(m.parliament_period?.label)}${WON[m.electoral_data?.mandate_won] ? ` (${WON[m.electoral_data.mandate_won]})` : ''} laut abgeordnetenwatch.de`,
});
const fractionRel = (m, fm, per, dir, other) => ({
  type: 'GEHOERT_ZU', dir, other, ...span(fm.valid_from, fm.valid_until, per), verification: 'berichtet',
  sourceUrl: api(`candidacies-mandates/${m.id}`), sourceRef: `fraction-membership/${fm.id}`,
  note: `Fraktionsmitgliedschaft (${clean(m.parliament_period?.label)}) laut abgeordnetenwatch.de`,
});
const roleText = (cm) => [cm.committee_role, ...(Array.isArray(cm.committee_roles_additional) ? cm.committee_roles_additional : [])].filter(Boolean).map((r) => ROLE[r] ?? r).join(', ');
const committeeRel = (cm, dir, other) => ({
  type: cm.committee_role === 'chairperson' ? 'LEITET' : 'GEHOERT_ZU', dir, other, verification: 'berichtet',
  sourceUrl: api(`committee-memberships/${cm.id}`), sourceRef: `committee-membership/${cm.id}`,
  note: `Ausschussmitgliedschaft (${roleText(cm) || 'Mitglied'}) laut abgeordnetenwatch.de`,
});
const sidejobRel = (s, dir, other) => ({
  type: 'GEHOERT_ZU', dir, other, verification: 'berichtet', statedOn: s.data_change_date || undefined,
  sourceUrl: api(`sidejobs/${s.id}`), sourceRef: `sidejob/${s.id}`,
  note: `veröffentlichte Nebentätigkeit: ${clean(s.label)}${s.job_title_extra ? ` (${clean(s.job_title_extra)})` : ''} – ${CATEGORY[s.category] ?? 'Kategorie ' + s.category} (Angaben der Bundestagsverwaltung, über abgeordnetenwatch.de)`.slice(0, 390),
});
function income(s) {
  const iv = INTERVAL[s.interval];
  if (s.income !== null && s.income !== undefined && s.income !== '' && eur(s.income)) return `Einkünfte laut Veröffentlichung ${eur(s.income)}${iv ? ` (${iv})` : ''}`;
  const lv = s.income_level === null || s.income_level === undefined || s.income_level === '' ? null : LEVEL[Number(s.income_level)];
  if (lv) return `Einkünfte laut Veröffentlichung Stufe ${s.income_level} (${lv})${iv ? `, ${iv}` : ''}`;
  return null;
}
const sidejobText = (s) => [
  `${clean(s.label)}${s.job_title_extra ? ` (${clean(s.job_title_extra)})` : ''}`,
  s.sidejob_organization?.label ? clean(s.sidejob_organization.label) : null,
  CATEGORY[s.category] ?? (s.category ? `Kategorie ${s.category}` : null),
  income(s),
].filter(Boolean).join(' – ');

const hitOfPolitician = (m) => ({
  ref: { scheme: 'aw-politician', value: String(m.politician.id) }, type: 'person', name: clean(m.politician.label),
  subtitle: [clean(m.parliament_period?.label), ...(m.fraction_membership ?? []).map((f) => clean(f.label)).slice(0, 1)].filter(Boolean).join(' · ') || undefined,
  url: www(m.politician.abgeordnetenwatch_url) ?? api(`politicians/${m.politician.id}`),
});

// ---- fetch per entity type -----------------------------------------------------------------------------------------
async function fetchPolitician(ctx, id) {
  const p = await one(ctx, `politicians/${id}`, { related_data: 'mandates' });
  if (!p) return null;
  const mandates = (p.related_data?.mandates ?? []).filter((m) => m.type === 'mandate');
  if (!mandates.length) throw new Error(`abgeordnetenwatch ${id}: kein Mandat verzeichnet (nur Kandidatur) – nicht übernommen`);
  const [parls, pers, cms, jobs] = await Promise.all([
    parliaments(ctx),
    periods(ctx, mandates.map((m) => m.parliament_period?.id)),
    many(ctx, 'committee-memberships', { 'candidacy_mandate[in]': inList(mandates.map((m) => m.id)), range_end: 1000 }),
    many(ctx, 'sidejobs', { 'mandates[in]': inList(mandates.map((m) => m.id)), range_end: 1000 }),
  ]);
  const profile = www(p.abgeordnetenwatch_url) ?? api(`politicians/${id}`);
  const facts = [], relations = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, sourceUrl: profile, ...extra }); };

  add('occupation', clean(p.occupation));
  if (p.party?.id) {
    add('party', clean(p.party.label));
    relations.push({ type: 'GEHOERT_ZU', dir: 'out', other: partyStub(p.party), verification: 'berichtet', sourceUrl: api(`politicians/${id}`), sourceRef: `politician/${id}/party`, note: 'Parteizugehörigkeit laut abgeordnetenwatch.de' });
  }
  const byMandate = new Map();
  for (const m of mandates) {
    const per = pers.get(Number(m.parliament_period?.id));
    byMandate.set(Number(m.id), m);
    const ed = m.electoral_data ?? {};
    const parlId = per?.parliament?.id;
    add('mandate', [
      `${parlName(parls.get(Number(parlId))) ?? clean(per?.parliament?.label)}: ${clean(m.parliament_period?.label)}`,
      WON[ed.mandate_won] ?? null,
      ed.constituency?.label ? `Wahlkreis ${stripPeriod(ed.constituency.label)}${pct(ed.constituency_result) ? ` (Ergebnis im Wahlkreis ${pct(ed.constituency_result)})` : ''}` : null,
      ed.electoral_list?.label ? `${stripPeriod(ed.electoral_list.label)}${ed.list_position ? `, Platz ${ed.list_position}` : ''}` : null,
      m.start_date ? `Beginn laut Quelle ${m.start_date}` : null, m.end_date ? `Ende laut Quelle ${m.end_date}` : null,
    ].filter(Boolean).join(' · '), { sourceUrl: api(`candidacies-mandates/${m.id}`), ...span(m.start_date, m.end_date, per) });
    if (parlId) relations.push(mandateRel(m, per, 'out', parliamentStub(parlId, parls)));
    for (const fm of m.fraction_membership ?? []) {
      if (!fm.fraction?.id) continue;
      add('fraction', `${clean(fm.label)} (${clean(m.parliament_period?.label)})`, { sourceUrl: api(`candidacies-mandates/${m.id}`), ...span(fm.valid_from, fm.valid_until, per) });
      relations.push(fractionRel(m, fm, per, 'out', fractionStub(fm.fraction)));
    }
  }
  for (const cm of cms) {
    if (!cm.committee?.id) continue;
    const m = byMandate.get(Number(cm.candidacy_mandate?.id));
    const periodLabel = m?.parliament_period?.label ?? null;
    const cname = committeeName(cm.committee.label, periodLabel);
    add('committee', `${cname}: ${roleText(cm) || 'Mitglied'}`, { sourceUrl: www(cm.committee.abgeordnetenwatch_url) ?? api(`committee-memberships/${cm.id}`) });
    relations.push(committeeRel(cm, 'out', committeeStub(cm.committee, periodLabel)));
  }
  for (const s of jobs) {
    add('sidejob', sidejobText(s), { statedOn: s.data_change_date || undefined, sourceUrl: api(`sidejobs/${s.id}`) });
    if (ORG_TYPE[s.category] && s.sidejob_organization?.id) relations.push(sidejobRel(s, 'out', orgStub(s.sidejob_organization, s.category)));
  }

  const latest = [...mandates].sort((a, b) => String(pers.get(Number(b.parliament_period?.id))?.start_date_period ?? '').localeCompare(String(pers.get(Number(a.parliament_period?.id))?.start_date_period ?? '')))[0];
  const lp = pers.get(Number(latest.parliament_period?.id));
  const current = !latest.end_date && !(lp?.end_date_period && lp.end_date_period < today());
  const xrefs = [{ scheme: 'aw-politician', value: String(p.id) }];
  if (/^Q\d+$/.test(String(p.qid_wikidata ?? ''))) xrefs.push({ scheme: 'wikidata', value: p.qid_wikidata });
  if (/^\d{6,10}$/.test(String(p.ext_id_bundestagsverwaltung ?? ''))) xrefs.push({ scheme: 'bundestag-mdb', value: String(p.ext_id_bundestagsverwaltung) });
  return {
    source: 'abgeordnetenwatch', sourceUrl: profile, retrievedAt: Date.now(),
    entity: {
      type: 'person', name: clean(p.label),
      descr: `${current ? 'Mandat' : 'zuletzt Mandat'}: ${clean(latest.parliament_period?.label)}${p.party?.label ? ` · ${clean(p.party.label)}` : ''}`,
      xrefs,
    },
    facts, relations,
    links: [{ label: 'Profil bei abgeordnetenwatch.de', url: profile }, { label: 'Datensatz (API, CC0)', url: api(`politicians/${id}`) }],
  };
}

async function fetchParty(ctx, id) {
  const p = await one(ctx, `parties/${id}`);
  if (!p) return null;
  const url = api(`parties/${id}`);
  const names = [p.full_name, p.short_name].map(clean).filter((n) => n && n !== clean(p.label));
  return {
    source: 'abgeordnetenwatch', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'organisation', name: clean(p.label), descr: 'Partei', country: 'DE', aliases: [...new Set(names)].map((alias) => ({ alias })), xrefs: [{ scheme: 'aw-party', value: String(p.id) }] },
    facts: [{ prop: 'category', value: 'Partei', sourceUrl: url }, ...(clean(p.full_name) ? [{ prop: 'legalName', value: clean(p.full_name), sourceUrl: url }] : [])],
    relations: [], links: [{ label: 'Datensatz (API, CC0)', url }],
  };
}

async function fetchParliament(ctx, id) {
  const parls = await parliaments(ctx);
  const p = parls.get(Number(id)) ?? await one(ctx, `parliaments/${id}`);
  if (!p) return null;
  const per = p.current_project?.id ? (await periods(ctx, [p.current_project.id])).get(Number(p.current_project.id)) : null;
  const url = www(p.abgeordnetenwatch_url) ?? api(`parliaments/${id}`);
  const facts = [];
  if (per) facts.push({ prop: 'currentPeriod', value: `${clean(per.label)}${per.start_date_period ? ` (${per.start_date_period} – ${per.end_date_period ?? 'offen'})` : ''}`, validFrom: per.start_date_period || undefined, sourceUrl: api(`parliament-periods/${per.id}`) });
  return {
    source: 'abgeordnetenwatch', sourceUrl: url, retrievedAt: Date.now(),
    entity: { ...parliamentStub(id, new Map([[Number(id), p]])), descr: 'Parlament', aliases: clean(p.label) !== parlName(p) ? [{ alias: clean(p.label) }] : [] },
    facts, relations: [],
    links: [{ label: 'Parlament bei abgeordnetenwatch.de', url }, { label: 'Datensatz (API, CC0)', url: api(`parliaments/${id}`) }],
  };
}

async function fetchCommittee(ctx, id) {
  const c = await one(ctx, `committees/${id}`);
  if (!c) return null;
  const perId = c.field_legislature?.id;
  const [parls, pers] = await Promise.all([parliaments(ctx), periods(ctx, perId ? [perId] : [])]);
  const per = pers.get(Number(perId));
  const url = www(c.abgeordnetenwatch_url) ?? api(`committees/${id}`);
  const topics = (c.field_topics ?? []).map((t) => clean(t.label)).filter(Boolean);
  const relations = [];
  if (per?.parliament?.id) relations.push({ type: 'GEHOERT_ZU', dir: 'out', other: parliamentStub(per.parliament.id, parls), ...span(null, null, per), verification: 'berichtet', sourceUrl: api(`committees/${id}`), sourceRef: `committee/${id}`, note: `Ausschuss/Gremium der Wahlperiode ${clean(per.label)} laut abgeordnetenwatch.de` });
  return {
    source: 'abgeordnetenwatch', sourceUrl: url, retrievedAt: Date.now(),
    entity: { ...committeeStub(c, c.field_legislature?.label), country: per?.parliament?.id === 1 ? undefined : 'DE' },
    facts: topics.length ? [{ prop: 'fieldsOfInterest', value: topics.join(', '), sourceUrl: api(`committees/${id}`) }] : [],
    relations,
    links: [{ label: 'Ausschuss bei abgeordnetenwatch.de', url }, { label: 'Datensatz (API, CC0)', url: api(`committees/${id}`) }],
  };
}

async function fetchFraction(ctx, id) {
  const f = await one(ctx, `fractions/${id}`);
  if (!f) return null;
  const perId = f.legislature?.id;
  const [parls, pers] = await Promise.all([parliaments(ctx), periods(ctx, perId ? [perId] : [])]);
  const per = pers.get(Number(perId));
  const url = api(`fractions/${id}`);
  const names = [f.full_name, f.short_name].map(clean).filter((n) => n && n !== clean(f.label));
  return {
    source: 'abgeordnetenwatch', sourceUrl: url, retrievedAt: Date.now(),
    entity: { ...fractionStub(f), aliases: [...new Set(names)].map((alias) => ({ alias })) },
    facts: [{ prop: 'category', value: 'Fraktion', sourceUrl: url }],
    relations: per?.parliament?.id ? [{ type: 'GEHOERT_ZU', dir: 'out', other: parliamentStub(per.parliament.id, parls), ...span(null, null, per), verification: 'berichtet', sourceUrl: url, sourceRef: `fraction/${id}`, note: `Fraktion der Wahlperiode ${clean(per.label)} laut abgeordnetenwatch.de` }] : [],
    links: [{ label: 'Datensatz (API, CC0)', url }],
  };
}

async function fetchSidejobOrganization(ctx, id) {
  const o = await one(ctx, `sidejob-organizations/${id}`);
  if (!o) return null;
  const jobs = await many(ctx, 'sidejobs', { sidejob_organization: id, range_end: 500 });
  const mids = jobs.flatMap((s) => (s.mandates ?? []).map((m) => m.id));
  const ms = mids.length ? await many(ctx, 'candidacies-mandates', { 'id[in]': inList(mids), current_on: 'all', range_end: 1000 }) : [];
  const pol = new Map(ms.map((m) => [Number(m.id), m.politician]));
  const counts = {};
  for (const s of jobs) if (ORG_TYPE[s.category]) counts[s.category] = (counts[s.category] ?? 0) + 1;
  const cat = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const url = api(`sidejob-organizations/${id}`);
  const relations = [];
  for (const s of jobs) {
    if (!ORG_TYPE[s.category]) continue;
    const seen = new Set();
    for (const m of s.mandates ?? []) {
      const p = pol.get(Number(m.id));
      if (!p?.id || seen.has(p.id)) continue;
      seen.add(p.id);
      relations.push(sidejobRel(s, 'in', personStub(p)));
    }
  }
  const topics = (o.field_topics ?? []).map((t) => clean(t.label)).filter(Boolean);
  return {
    source: 'abgeordnetenwatch', sourceUrl: url, retrievedAt: Date.now(),
    entity: { ...orgStub(o, cat), ...(clean(o.field_country?.label) === 'Deutschland' ? { country: 'DE' } : {}) },
    facts: [
      ...(topics.length ? [{ prop: 'fieldsOfInterest', value: topics.join(', '), sourceUrl: url }] : []),
      { prop: 'note', value: `${jobs.length} veröffentlichte Nebentätigkeit(en) von Abgeordneten bei dieser Organisation verzeichnet (abgeordnetenwatch.de)`, sourceUrl: url },
    ],
    relations,
    links: [{ label: 'Datensatz (API, CC0)', url }],
  };
}

// ---- expansions: members of a committee, a parliamentary group or a parliament (current period) -------------------
async function members(ctx, ref) {
  const id = String(ref.value);
  if (ref.scheme === 'aw-committee') {
    const c = await one(ctx, `committees/${id}`);
    if (!c) return null;
    const cms = await many(ctx, 'committee-memberships', { committee: id, range_end: 1000 });
    const ms = cms.length ? await many(ctx, 'candidacies-mandates', { 'id[in]': inList(cms.map((x) => x.candidacy_mandate?.id)), current_on: 'all', range_end: 1000 }) : [];
    const pol = new Map(ms.map((m) => [Number(m.id), m.politician]));
    return {
      source: 'abgeordnetenwatch', sourceUrl: www(c.abgeordnetenwatch_url) ?? api(`committees/${id}`), retrievedAt: Date.now(),
      entity: committeeStub(c, c.field_legislature?.label),
      relations: cms.map((cm) => { const p = pol.get(Number(cm.candidacy_mandate?.id)); return p?.id ? committeeRel(cm, 'in', personStub(p)) : null; }).filter(Boolean),
    };
  }
  if (ref.scheme === 'aw-fraction') {
    const f = await one(ctx, `fractions/${id}`);
    if (!f) return null;
    const [pers, ms] = await Promise.all([periods(ctx, f.legislature?.id ? [f.legislature.id] : []), many(ctx, 'candidacies-mandates', { fraction: id, current_on: 'all', range_end: 1000 })]);
    const per = pers.get(Number(f.legislature?.id));
    const relations = [];
    for (const m of ms) for (const fm of m.fraction_membership ?? []) if (String(fm.fraction?.id) === id && m.politician?.id) relations.push(fractionRel(m, fm, per, 'in', personStub(m.politician)));
    return { source: 'abgeordnetenwatch', sourceUrl: api(`fractions/${id}`), retrievedAt: Date.now(), entity: fractionStub(f), relations };
  }
  if (ref.scheme === 'aw-parliament') {
    const parls = await parliaments(ctx);
    const p = parls.get(Number(id));
    if (!p?.current_project?.id) return null;
    const [pers, ms] = await Promise.all([periods(ctx, [p.current_project.id]), many(ctx, 'candidacies-mandates', { parliament_period: p.current_project.id, type: 'mandate', range_end: 1000 })]);
    const per = pers.get(Number(p.current_project.id));
    return {
      source: 'abgeordnetenwatch', sourceUrl: www(p.abgeordnetenwatch_url) ?? api(`parliaments/${id}`), retrievedAt: Date.now(),
      entity: parliamentStub(id, parls),
      relations: ms.filter((m) => m.politician?.id).map((m) => mandateRel(m, per, 'in', personStub(m.politician))),
      note: `aktuelle Mandate der Wahlperiode ${clean(per?.label ?? p.current_project.label)}`,
    };
  }
  throw new Error('abgeordnetenwatch: „Mitglieder" gibt es nur für Ausschüsse, Fraktionen und Parlamente');
}

export const connector = {
  id: 'abgeordnetenwatch',
  name: 'abgeordnetenwatch.de – Abgeordnete, Mandate, Ausschüsse, Nebentätigkeiten',
  homepage: 'https://www.abgeordnetenwatch.de/api',
  license: 'CC0 1.0 (abgeordnetenwatch.de API v2)',
  attribution: 'abgeordnetenwatch.de',
  access: 'api',
  types: ['person', 'authority', 'organisation', 'company'],
  schemes: ['aw-politician', 'aw-party', 'aw-parliament', 'aw-committee', 'aw-fraction', 'abgeordnetenwatch-ref'],
  personal: true,
  expands: ['members'],
  note: 'Sekundärquelle (zivilgesellschaftliche Plattform, stellt amtliche Angaben zusammen): Beziehungen gelten als „berichtet". Von Personen nur Mandat, Partei, Fraktion, Ausschüsse und veröffentlichte Nebentätigkeiten; keine Wohnorte, Geburtsjahre oder Kontaktdaten. Höchstens 30 Abfragen je Minute (API-Regel).',
  hosts: { 'api.abgeordnetenwatch.de': { minIntervalMs: 2100, concurrency: 1 } },
  searchTimeoutMs: 30_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = clean(q);
    if (term.length < 2) return [];
    const want = (...t) => !types || t.some((x) => types.includes(x));
    const [mandates, parties, committees, orgs, parls] = await Promise.all([
      want('person') ? many(ctx, 'candidacies-mandates', { type: 'mandate', current_on: 'all', 'politician[entity.label][cn]': term, range_end: 60, sort_by: 'id', sort_direction: 'desc' }) : [],
      want('organisation') ? many(ctx, 'parties', { 'label[cn]': term, range_end: 10 }) : [],
      // committees cannot be sorted by id (HTTP 500); their default order is already the newest period first
      want('authority') ? many(ctx, 'committees', { 'label[cn]': term, range_end: 10 }) : [],
      want('organisation', 'company') ? many(ctx, 'sidejob-organizations', { 'label[cn]': term, range_end: 10 }) : [],
      want('authority') ? parliaments(ctx) : new Map(),
    ]);
    const hits = [], seen = new Set();
    for (const m of mandates) {
      if (!m.politician?.id || seen.has(m.politician.id)) continue;
      seen.add(m.politician.id);
      hits.push(hitOfPolitician(m));
    }
    const low = term.toLowerCase();
    for (const p of parls.values()) if ([p.label, p.label_external_long].some((s) => clean(s).toLowerCase().includes(low))) hits.push({ ref: { scheme: 'aw-parliament', value: String(p.id) }, type: 'authority', name: parlName(p), subtitle: `Parlament · ${clean(p.current_project?.label)}`, country: Number(p.id) === 1 ? undefined : 'DE', url: www(p.abgeordnetenwatch_url) ?? api(`parliaments/${p.id}`) });
    for (const p of parties) hits.push({ ref: { scheme: 'aw-party', value: String(p.id) }, type: 'organisation', name: clean(p.label), subtitle: `Partei${clean(p.full_name) && clean(p.full_name) !== clean(p.label) ? ' · ' + clean(p.full_name) : ''}`, country: 'DE', url: api(`parties/${p.id}`) });
    for (const c of committees) hits.push({ ref: { scheme: 'aw-committee', value: String(c.id) }, type: 'authority', name: committeeName(c.label, c.field_legislature?.label), subtitle: 'Ausschuss/Gremium', url: www(c.abgeordnetenwatch_url) ?? api(`committees/${c.id}`) });
    for (const o of orgs) hits.push({ ref: { scheme: 'abgeordnetenwatch-ref', value: `sidejob-organization/${o.id}` }, type: 'organisation', name: clean(o.label), subtitle: 'Organisation (veröffentlichte Nebentätigkeiten von Abgeordneten)', url: api(`sidejob-organizations/${o.id}`) });
    return hits.filter((h) => h.name).slice(0, Math.max(limit, 1) * 2);
  },

  async fetch(ctx, ref) {
    const v = String(ref.value ?? '').trim();
    if (ref.scheme === 'abgeordnetenwatch-ref') { const m = /^sidejob-organization\/(\d+)$/.exec(v); return m ? fetchSidejobOrganization(ctx, m[1]) : null; }
    if (!/^\d+$/.test(v)) return null;
    switch (ref.scheme) {
      case 'aw-politician': return fetchPolitician(ctx, v);
      case 'aw-party': return fetchParty(ctx, v);
      case 'aw-parliament': return fetchParliament(ctx, v);
      case 'aw-committee': return fetchCommittee(ctx, v);
      case 'aw-fraction': return fetchFraction(ctx, v);
      default: return null;
    }
  },

  async expand(ctx, ref, what) {
    if (what !== 'members') return null;
    if (!/^\d+$/.test(String(ref.value ?? ''))) return null;
    return members(ctx, ref);
  },

  links(q) { return [{ label: 'abgeordnetenwatch.de – Suche', url: `${WWW}/suche?search_keys=${encodeURIComponent(q)}` }]; },
};
