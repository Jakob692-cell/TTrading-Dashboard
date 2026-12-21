// Lobbyregister für die Interessenvertretung gegenüber dem Deutschen Bundestag und der Bundesregierung – the official
// REST API v2 (https://api.lobbyregister.bundestag.de/rest/v2, OpenAPI: …/rest/v2/current-de.yaml). The open-data page
// https://www.lobbyregister.bundestag.de/informationen-und-hilfe/open-data-1049716 (the API's "termsOfService") states
// that all public register contents can be retrieved through this API and publishes the currently valid API key for
// general use; a personal key can be requested there. The key rotates: it is a setting (lobbyregister.apiKey) with the
// published key as default. The keyless JSON routes of the website (/sucheJson, /sucheDetailJson) are excluded by
// www.lobbyregister.bundestag.de/robots.txt and are never used; api.lobbyregister.bundestag.de/robots.txt allows all.
//
// A primary source (the register kept by the Bundestag administration): relations are "belegt".
// Delivered: registered organisations and companies (register number = scheme lobbyregister-de), legal form, activity,
// fields of interest, lobbying expenditure range and staff (with the fiscal year they refer to), funding, public
// allowances, regulatory projects, clients and commissioned contractors (with the declared range of funds), and the
// legal representatives as declared – persons only as stubs keyed by register number and name (scheme
// lobbyregister-de-ref), never merged by name. Not read or stored: phone numbers and e-mail addresses (of the
// organisation or of persons), entrusted persons, natural persons as clients, contractors or contributors, donor names,
// the texts of statements (they may be protected by copyright – only the register's PDF link is kept).
// Registrants that are natural persons are not imported.
//
// Payloads are large (one entry up to several MB, a search returns up to 50 full entries); one request per action.
const API = 'https://api.lobbyregister.bundestag.de/rest/v2';
const OPEN_DATA = 'https://www.lobbyregister.bundestag.de/informationen-und-hilfe/open-data-1049716';
/** the key published on the open-data page "for general use" (read 2026-12-20); it is replaced from time to time */
const PUBLISHED_KEY = 'E5iRlV3ra5KhrOpWpSx59YaOKJ749Wxz';
const SITE = 'https://www.lobbyregister.bundestag.de';

const isNr = (s) => /^R\d{6}$/.test(s);
const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());
const day = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null);
const num = (x) => Number(x).toLocaleString('de-DE', { maximumFractionDigits: 2 });
const range = (r) => (r && Number.isFinite(Number(r.from)) ? (r.to !== undefined && r.to !== null && Number(r.to) !== Number(r.from) ? `${num(r.from)}–${num(r.to)}` : num(r.from)) : null);
const fy = (o) => (o?.relatedFiscalYearStart ? { validFrom: day(o.relatedFiscalYearStart), validTo: day(o.relatedFiscalYearEnd) ?? undefined } : {});
/** the fiscal year is carried by validFrom/validTo; only an unfinished year is said in the value */
const fyText = (o) => (o?.relatedFiscalYearFinished === false ? ' (Geschäftsjahr noch nicht abgeschlossen)' : '');
const www = (u) => { const s = clean(u); if (!s) return null; const v = /^https?:\/\//i.test(s) ? s : `https://${s}`; return /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v) ? v : null; };

function key(ctx) { return String(ctx.config?.get?.('lobbyregister.apiKey') ?? '').trim() || PUBLISHED_KEY; }
async function call(ctx, path, timeoutMs = 40_000) {
  const r = await ctx.fetchUp(`${API}/${path}`, { as: 'json', okStatuses: [200, 401, 403, 404], timeoutMs, headers: { Authorization: `ApiKey ${key(ctx)}` } });
  if (r.status === 401 || r.status === 403) throw new Error(`Lobbyregister: API-Schlüssel abgelehnt (HTTP ${r.status}) – den aktuell gültigen Schlüssel von ${OPEN_DATA} unter „lobbyregister.apiKey" eintragen`);
  return r.status === 404 ? null : r.data;
}
const entry = (ctx, nr) => call(ctx, `registerentries/${nr}?format=json`);

/** entity type from the register's activity category (the legal form alone does not tell a non-profit GmbH from a company) */
function typeOf(e) {
  const act = String(e.activitiesAndInterests?.activity?.code ?? '');
  if (/RESEARCH/.test(act)) return 'institution';
  if (/^ACT_LEGAL_ENTITY/.test(act)) return 'authority';
  if (/^ACT_(ORGANIZATION|CONSULTING|LAWYER)/.test(act)) return 'company';
  return 'organisation';
}
const pageOf = (e) => e.registerEntryDetails?.detailsPageUrl || `${SITE}/suche/${e.registerNumber}`;
const nameOf = (e) => clean(e.lobbyistIdentity?.name) || e.registerNumber;

/** person stub key: register number and the name exactly as declared – recognised only through this register entry */
const personName = (p) => [p.academicDegreeBefore, clean(p.firstName) || clean(p.commonFirstName), clean(p.lastName), p.academicDegreeAfter].map(clean).filter(Boolean).join(' ');
const personRef = (nr, p) => `${nr}:${clean(p.lastName)}, ${clean(p.firstName) || clean(p.commonFirstName)}`;
/** declared government function of the last years ("Drehtür" disclosure, § 3 LobbyRG) as plain text */
function govFunction(g) {
  if (!g) return null;
  const parts = [];
  const walk = (o) => { for (const [k, v] of Object.entries(o ?? {})) { if (k === 'en' || k === 'code' || k === 'ended' || k === 'endDate' || /ElectionPeriod|Short$/.test(k)) continue; if (typeof v === 'string' && clean(v)) parts.push(clean(v)); else if (v && typeof v === 'object') walk(v); } };
  walk(g);
  if (!parts.length) return null;
  return `${[...new Set(parts)].join(' – ')}${g.ended ? `, beendet${g.endDate ? ' ' + g.endDate : ''}` : g.ended === false ? ', nicht beendet' : ''}`;
}

/** a counterpart organisation named in a contract: the register number when it is referenced, else a stub keyed by this entry */
function orgOther(nr, o, role) {
  const refNr = clean(o.referenceRegisterNumber);
  const name = clean(o.referenceName) || clean(o.name) || clean(o.companyName);
  if (!name) return null;
  if (isNr(refNr)) return { type: 'organisation', name, xrefs: [{ scheme: 'lobbyregister-de', value: refNr }] };
  return { type: 'organisation', name, xrefs: [{ scheme: 'lobbyregister-de-ref', value: `${nr}:${role}:${name}`.slice(0, 200) }] };
}
const funds = (f) => { const r = range(f); return r ? `; erhaltene Finanzmittel ${r} €${f.lastFiscalYearStart ? ` (Geschäftsjahr ${f.lastFiscalYearStart}–${f.lastFiscalYearEnd ?? '…'})` : ''}` : ''; };

/** everything one register entry says, as a bundle for the registrant */
function bundleOf(e) {
  const nr = e.registerNumber, d = e.registerEntryDetails ?? {}, acc = e.accountDetails ?? {}, li = e.lobbyistIdentity ?? {}, ai = e.activitiesAndInterests ?? {};
  if (li.identity !== 'ORGANIZATION') throw new Error(`Lobbyregister ${nr}: Interessenvertretung durch eine natürliche Person – nicht übernommen`);
  const url = pageOf(e), stated = day(d.validFromDate) ?? undefined;
  const facts = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };

  add('registerEntry', `Lobbyregister ${nr} (Version ${d.version ?? '?'}${stated ? `, gültig ab ${stated}` : ''})`);
  add('status', acc.activeLobbyist ? 'aktiv im Lobbyregister' : 'nicht mehr als aktiv geführt');
  for (const r of (acc.activeDateRanges ?? []).slice(0, 5)) add('activePeriod', `aktiv ${day(r.fromDate) ?? '…'} bis ${day(r.toDate) ?? 'heute'}`, { validFrom: day(r.fromDate) ?? undefined, validTo: day(r.toDate) ?? undefined });
  add('registeredSince', day(acc.firstPublicationDate));
  add('legalForm', clean(li.legalForm?.de) || clean(li.legalFormType?.de));
  // business address of a legal person only (networks without legal form may give a private address)
  if (li.legalFormType?.code === 'JURISTIC_PERSON' && li.address) {
    const a = li.address;
    add('registeredAddress', [clean(`${clean(a.street)} ${clean(a.streetNumber)}`), clean(`${clean(a.zipCode)} ${clean(a.city)}`), clean(a.country?.de)].filter(Boolean).join(', '));
  }
  for (const w of (li.contactDetails?.websites ?? []).slice(0, 2)) add('website', www(w.website));
  add('category', clean(ai.activity?.de));
  add('lobbyMode', (ai.typesOfExercisingLobbyWork ?? []).map((t) => clean(t.de)).filter(Boolean).join('; '));
  add('fieldsOfInterest', (ai.fieldsOfInterest ?? []).map((f) => clean(f.de) || clean(f.fieldOfInterestText)).filter(Boolean).join(', '));
  add('description', clean(ai.activityDescription).slice(0, 1500));
  const fe = e.financialExpenses;
  if (range(fe?.financialExpensesEuro)) add('lobbyBudget', `${range(fe.financialExpensesEuro)}${fyText(fe)}`, { unit: 'EUR', ...fy(fe) });
  const emp = e.employeesInvolvedInLobbying;
  if (Number.isFinite(Number(emp?.employeeFTE))) add('lobbyStaff', `${num(emp.employeeFTE)}${fyText(emp)}`, { unit: 'Vollzeitäquivalente', ...fy(emp) });
  if (li.entrustedPersonsPresent && Array.isArray(li.entrustedPersons)) add('entrustedPersons', li.entrustedPersons.length, { unit: 'Personen (mit der Interessenvertretung betraut; Namen nicht übernommen)' });
  const mf = e.mainFundingSources;
  const sources = (mf?.mainFundingSources ?? []).map((x) => clean(x.de)).filter(Boolean).join(', ');
  if (sources) add('fundingSources', `${sources}${mf?.relatedFiscalYearStart ? ` (Geschäftsjahr ${day(mf.relatedFiscalYearStart)} bis ${day(mf.relatedFiscalYearEnd) ?? '…'})` : ''}`, fy(mf));
  for (const p of (e.publicAllowances?.publicAllowances ?? []).slice(0, 20)) {
    const pa = e.publicAllowances;
    add('publicAllowance', [clean(p.name), clean(p.type?.de), range(p.publicAllowanceEuro) ? `${range(p.publicAllowanceEuro)} €` : null, pa?.relatedFiscalYearStart ? `Geschäftsjahr ${day(pa.relatedFiscalYearStart)} bis ${day(pa.relatedFiscalYearEnd) ?? '…'}` : null].filter(Boolean).join(' – ') + fyText(pa), fy(pa));
  }
  if (range(e.donators?.totalDonationsEuro)) add('donationsTotal', `${range(e.donators.totalDonationsEuro)}${fyText(e.donators)}`, { unit: 'EUR', ...fy(e.donators) });
  const fees = e.membershipFees;
  if (range(fees?.totalMembershipFees)) add('membershipFeesTotal', `${range(fees.totalMembershipFees)}${fyText(fees)}`, { unit: 'EUR', ...fy(fees) });
  if (fees?.individualContributorsPresent) add('membershipFeesContributors', (fees.individualContributors ?? []).length, { unit: 'einzeln ausgewiesene Beitragszahlende (Namen nur im Register)', ...fy(fees) });
  if (li.membersPresent && Number.isFinite(Number(li.membersCount?.totalCount))) add('members', li.membersCount.totalCount, { unit: 'Mitglieder', statedOn: day(li.membersCount.dateCount) ?? stated });
  if (li.membershipsPresent) add('memberships', (li.memberships ?? []).map((m) => clean(m.membership)).filter(Boolean).join('; ').slice(0, 3500));
  const rp = e.regulatoryProjects;
  if (rp?.regulatoryProjectsPresent) {
    add('regulatoryProjectsCount', rp.regulatoryProjectsCount ?? (rp.regulatoryProjects ?? []).length, { unit: 'Regelungsvorhaben' });
    for (const p of (rp.regulatoryProjects ?? []).slice(0, 40)) {
      const laws = (p.affectedLaws ?? []).map((l) => clean(l.shortTitle) || clean(l.title)).filter(Boolean);
      add('regulatoryProject', `${p.regulatoryProjectNumber}: ${clean(p.title)}${laws.length ? ` (betroffen: ${laws.slice(0, 6).join(', ')})` : ''}`);
    }
  }
  if (e.statements?.statementsPresent) add('statementsCount', e.statements.statementsCount ?? (e.statements.statements ?? []).length, { unit: 'Stellungnahmen/Gutachten (Texte nur im Register)' });
  if (e.contracts?.contractsPresent) add('contractsCount', e.contracts.contractsCount ?? (e.contracts.contracts ?? []).length, { unit: 'Aufträge zur Interessenvertretung' });

  const relations = [];
  const reps = li.legalRepresentatives ?? [];
  for (const p of reps) {
    if (clean(p.lastName)) {
      relations.push({
        type: 'VERTRITT', dir: 'in', other: { type: 'person', name: personName(p), descr: clean(p.function) || undefined, xrefs: [{ scheme: 'lobbyregister-de-ref', value: personRef(nr, p) }] },
        verification: 'belegt', statedOn: stated, sourceUrl: url, sourceRef: `${nr}/legalRepresentative`, note: `gesetzliche Vertretung laut Lobbyregister${clean(p.function) ? `: ${clean(p.function)}` : ''}`,
      });
    } else if (clean(p.companyName)) {
      relations.push({
        type: 'VERTRITT', dir: 'in', other: { type: 'company', name: clean(p.companyName), xrefs: [{ scheme: 'lobbyregister-de-ref', value: `${nr}:vertretung:${clean(p.companyName)}`.slice(0, 200) }] },
        verification: 'belegt', statedOn: stated, sourceUrl: url, sourceRef: `${nr}/legalRepresentative`, note: 'gesetzliche Vertretung (Gesellschaft) laut Lobbyregister',
      });
    }
  }
  (e.contracts?.contracts ?? []).forEach((c, i) => {
    const what = clean(c.description).slice(0, 160);
    for (const o of c.clients?.clientOrganizations ?? []) {
      const other = orgOther(nr, o, 'auftraggeber'); if (!other) continue;
      relations.push({ type: 'VERTRITT', dir: 'out', other, verification: 'belegt', statedOn: stated, sourceUrl: url, sourceRef: `${nr}/contract/${i + 1}`, note: `Interessenvertretung im Auftrag laut Lobbyregister${what ? `: ${what}` : ''}${funds(o.financialResourcesReceived)}`.slice(0, 390) });
    }
    for (const o of c.contractors?.contractorOrganizations ?? []) {
      const other = orgOther(nr, o, 'auftragnehmer'); if (!other) continue;
      relations.push({ type: 'BEAUFTRAGTE', dir: 'out', other, verification: 'belegt', statedOn: stated, sourceUrl: url, sourceRef: `${nr}/contract/${i + 1}`, note: `Auftragnehmer der Interessenvertretung laut Lobbyregister${what ? `: ${what}` : ''}`.slice(0, 390) });
    }
  });

  const documents = [];
  if (d.pdfUrl) documents.push({ title: `Registereintrag ${nr} (PDF, Version ${d.version ?? '?'})`, url: d.pdfUrl, kind: 'register', date: stated });
  if (e.annualReports?.annualReportPdfUrl) documents.push({ title: `Jahresabschluss/Rechenschaftsbericht${e.annualReports.lastFiscalYearStart ? ` ${day(e.annualReports.lastFiscalYearStart)} bis ${day(e.annualReports.lastFiscalYearEnd)}` : ''}`, url: e.annualReports.annualReportPdfUrl, kind: 'report' });
  const seen = new Set();
  for (const p of rp?.regulatoryProjects ?? []) for (const pm of p.printedMatters ?? []) {
    if (!pm.documentUrl || seen.has(pm.documentUrl) || seen.size >= 30) continue;
    seen.add(pm.documentUrl);
    documents.push({ title: `${pm.issuer ?? ''} Drucksache ${pm.printingNumber ?? ''}: ${clean(pm.title)}`.trim(), url: pm.documentUrl, kind: 'drucksache' });
  }
  for (const s of (e.statements?.statements ?? []).slice(0, 20)) if (s.pdfUrl) documents.push({ title: `Stellungnahme/Gutachten ${s.statementNumber ?? ''}: ${clean(s.regulatoryProjectTitle)}`.trim(), url: s.pdfUrl, kind: 'statement' });

  return {
    source: 'lobbyregister-de', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: typeOf(e), name: nameOf(e), descr: clean(ai.activity?.de) || undefined, country: clean(li.address?.country?.code) || undefined, xrefs: [{ scheme: 'lobbyregister-de', value: nr }] },
    facts, relations, documents,
    links: [{ label: `Lobbyregister ${nr}`, url }, { label: 'Datensatz (API)', url: `${API}/registerentries/${nr}?format=json` }],
  };
}

/** a stub keyed by lobbyregister-de-ref: rebuilt from the registrant's current entry (the only place that names it) */
async function fetchRef(ctx, value) {
  const m = /^(R\d{6}):(.+)$/.exec(String(value));
  if (!m) return null;
  const e = await entry(ctx, m[1]);
  if (!e) return null;
  const reg = bundleOf(e);
  const regStub = { type: reg.entity.type, name: reg.entity.name, country: reg.entity.country, xrefs: reg.entity.xrefs };
  const mine = reg.relations.filter((r) => r.other.xrefs.some((x) => x.scheme === 'lobbyregister-de-ref' && x.value === String(value)));
  if (!mine.length) throw new Error(`Lobbyregister ${m[1]}: Eintrag nennt „${m[2]}" nicht mehr`);
  const other = mine[0].other, person = other.type === 'person';
  const facts = [];
  if (person) {
    const p = (e.lobbyistIdentity?.legalRepresentatives ?? []).find((x) => personRef(m[1], x) === String(value));
    if (p) {
      facts.push({ prop: 'role', value: `${clean(p.function) || 'gesetzliche Vertretung'} – ${reg.entity.name} (gesetzliche Vertretung laut Lobbyregister ${m[1]})`, statedOn: mine[0].statedOn, sourceUrl: reg.sourceUrl });
      const g = p.recentGovernmentFunctionPresent ? govFunction(p.recentGovernmentFunction) : null;
      if (g) facts.push({ prop: 'publicOffice', value: `frühere bzw. laufende Funktion laut Angabe im Lobbyregister: ${g}`, statedOn: mine[0].statedOn, sourceUrl: reg.sourceUrl });
    }
  } else {
    facts.push({ prop: 'note', value: `genannt im Lobbyregister-Eintrag ${m[1]} (${reg.entity.name}); kein eigener Registereintrag verknüpft`, statedOn: mine[0].statedOn, sourceUrl: reg.sourceUrl });
  }
  return {
    source: 'lobbyregister-de', sourceUrl: reg.sourceUrl, retrievedAt: Date.now(),
    entity: { type: other.type, name: other.name, xrefs: other.xrefs },
    facts,
    relations: mine.map((r) => ({ ...r, dir: r.dir === 'out' ? 'in' : 'out', other: regStub })),
    links: [{ label: `Lobbyregister ${m[1]}`, url: reg.sourceUrl }],
  };
}

const hitOf = (e) => {
  const li = e.lobbyistIdentity ?? {};
  return {
    ref: { scheme: 'lobbyregister-de', value: e.registerNumber }, type: typeOf(e), name: nameOf(e),
    subtitle: [e.registerNumber, clean(e.activitiesAndInterests?.activity?.de), e.accountDetails?.activeLobbyist ? 'aktiv' : 'nicht mehr aktiv'].filter(Boolean).join(' · '),
    country: clean(li.address?.country?.code) || undefined, url: pageOf(e),
  };
};

export const connector = {
  id: 'lobbyregister-de',
  name: 'Lobbyregister des Deutschen Bundestages (Interessenvertretungen)',
  homepage: 'https://www.lobbyregister.bundestag.de/',
  license: 'Öffentliche Registerinhalte, maschinenlesbar bereitgestellt (§ 4 Abs. 2 LobbyRG); Nutzung der API laut Open-Data-Seite; Stellungnahmen ggf. urheberrechtlich geschützt (nur verlinkt)',
  attribution: 'Deutscher Bundestag, Lobbyregister',
  access: 'api',
  types: ['company', 'organisation', 'institution', 'authority', 'person'],
  schemes: ['lobbyregister-de', 'lobbyregister-de-ref'],
  personal: true,
  note: 'Primärquelle (Register des Bundestages): Angaben gelten als „belegt". Personen nur als gesetzliche Vertretung laut Register (nie über den Namen zusammengeführt); keine Telefonnummern, E-Mail-Adressen, betrauten Personen oder Spendernamen. Große Antworten (bis mehrere MB je Eintrag). Der öffentliche API-Schlüssel wechselt gelegentlich – dann den aktuellen von der Open-Data-Seite eintragen.',
  hosts: { 'api.lobbyregister.bundestag.de': { minIntervalMs: 1100, concurrency: 1 } },
  config: [{ key: 'lobbyregister.apiKey', secret: false, de: `API-Schlüssel des Lobbyregisters (optional; ohne Eintrag wird der auf ${OPEN_DATA} veröffentlichte Schlüssel verwendet, Stand 2026-12-20)`, en: `API key of the German lobby register (optional; without one the key published on ${OPEN_DATA} is used, as of 2026-12-20)`, url: OPEN_DATA }],
  searchTimeoutMs: 45_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = clean(q);
    if (term.length < 2) return [];
    let list;
    if (isNr(term.toUpperCase())) { const e = await entry(ctx, term.toUpperCase()); list = e ? [e] : []; }
    else list = (await call(ctx, `registerentries?q=${encodeURIComponent(term)}&format=json`, 45_000))?.results ?? [];
    return list.filter((e) => e?.registerNumber && e.lobbyistIdentity?.identity === 'ORGANIZATION').map(hitOf)
      .filter((h) => !types || types.includes(h.type)).slice(0, Math.max(1, limit));
  },

  async fetch(ctx, ref) {
    const v = String(ref.value ?? '').trim();
    if (ref.scheme === 'lobbyregister-de-ref') return fetchRef(ctx, v);
    if (ref.scheme !== 'lobbyregister-de' || !isNr(v.toUpperCase())) return null;
    const e = await entry(ctx, v.toUpperCase());
    return e ? bundleOf(e) : null;
  },

  links(q) { return [{ label: 'Lobbyregister – Suche', url: `${SITE}/suche?q=${encodeURIComponent(q)}` }]; },
};
