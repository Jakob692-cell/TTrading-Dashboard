// TED – Tenders Electronic Daily, the Supplement to the Official Journal of the EU (public procurement notices).
// Search API v3: POST https://api.ted.europa.eu/v3/notices/search, "does not require authentication, making it openly
// accessible to any system or user" (https://docs.ted.europa.eu/api/latest/search.html). Reuse: "Unless otherwise noted,
// the procurement notices published in the Supplement to the Official Journal of the European Union can be freely
// reused, for commercial or non-commercial purposes" (https://ted.europa.eu/en/legal-notice, Commission Decision
// 2011/833/EU). No rate limit is documented: one request a second, one page per action, no crawling.
//
// Model: every notice is a "contract" entity (scheme ted-notice = publication number). The contracting authority
// –VEROEFFENTLICHTE→ the notice; on award notices each winner –ERHIELT_AUFTRAG→ the notice, and the organisation views
// (fetch/expand of an organisation) add contracting authority –BEAUFTRAGTE→ winner. Value + currency, CPV codes,
// dates, place of performance (NUTS code, town) and the notice link are facts of the notice.
//
// Identity of organisations: TED's identifier fields are free text (seen: VAT numbers with and without labels, Leitweg
// IDs, register numbers without court, UUIDs, phone numbers). Scheme ted-org is used only when the text has the exact
// form of an EU VAT number whose country prefix matches the organisation's country ("VAT:DE123456789") or of a German
// Leitweg-ID of a German organisation ("LEITWEG:09162000-ZRE1000000-09"); with several winners in one notice an
// identifier is used only if it can be paired unambiguously. Everything else is a stub keyed by the notice
// (ted-ref "<notice>:<role>:<name>") – never merged by name. Contact fields (e-mail, phone, contact persons) are never
// requested.
const API = 'https://api.ted.europa.eu/v3/notices/search';
const FIELDS = ['publication-number', 'notice-type', 'notice-subtype', 'publication-date', 'dispatch-date', 'notice-title', 'buyer-name', 'buyer-identifier', 'buyer-country',
  'buyer-city', 'winner-name', 'winner-identifier', 'winner-country', 'winner-city', 'winner-size', 'total-value', 'total-value-cur', 'result-value-notice', 'result-value-cur-notice',
  'estimated-value-proc', 'estimated-value-cur-proc', 'classification-cpv', 'main-classification-proc', 'place-of-performance', 'place-of-performance-country-proc',
  'place-of-performance-city-proc', 'contract-conclusion-date', 'winner-decision-date', 'procedure-type'];

const ISO2 = { DEU: 'DE', AUT: 'AT', BEL: 'BE', BGR: 'BG', CYP: 'CY', CZE: 'CZ', DNK: 'DK', EST: 'EE', ESP: 'ES', FIN: 'FI', FRA: 'FR', GRC: 'GR', HRV: 'HR', HUN: 'HU', IRL: 'IE', ITA: 'IT',
  LTU: 'LT', LUX: 'LU', LVA: 'LV', MLT: 'MT', NLD: 'NL', POL: 'PL', PRT: 'PT', ROU: 'RO', SWE: 'SE', SVN: 'SI', SVK: 'SK', NOR: 'NO', ISL: 'IS', LIE: 'LI', CHE: 'CH', GBR: 'GB', USA: 'US' };
/** EU VAT number formats (VIES); the prefix of Greece is EL */
const VAT = { AT: /^ATU\d{8}$/, BE: /^BE[01]\d{9}$/, BG: /^BG\d{9,10}$/, CY: /^CY\d{8}[A-Z]$/, CZ: /^CZ\d{8,10}$/, DE: /^DE\d{9}$/, DK: /^DK\d{8}$/, EE: /^EE\d{9}$/, GR: /^EL\d{9}$/,
  ES: /^ES[0-9A-Z]\d{7}[0-9A-Z]$/, FI: /^FI\d{8}$/, FR: /^FR[0-9A-Z]{2}\d{9}$/, HR: /^HR\d{11}$/, HU: /^HU\d{8}$/, IE: /^IE\d[0-9A-Z+*]\d{5}[A-W][A-I]?$/, IT: /^IT\d{11}$/,
  LT: /^LT(\d{9}|\d{12})$/, LU: /^LU\d{8}$/, LV: /^LV\d{11}$/, MT: /^MT\d{8}$/, NL: /^NL\d{9}B\d{2}$/, PL: /^PL\d{10}$/, PT: /^PT\d{9}$/, RO: /^RO\d{2,10}$/, SE: /^SE\d{12}$/,
  SI: /^SI\d{8}$/, SK: /^SK\d{10}$/ };
const LEITWEG = /^\d{2,12}(-[0-9A-Z]{1,30})?-\d{2}$/;
const NOTICE = { pin: 'Vorinformation', cn: 'Auftragsbekanntmachung', can: 'Bekanntmachung über vergebene Aufträge', veat: 'Freiwillige Ex-ante-Transparenzbekanntmachung', corr: 'Berichtigung', mod: 'Änderungsbekanntmachung', compl: 'Bekanntmachung über den Abschluss', subco: 'Unterauftragsbekanntmachung', pmc: 'Vorankündigung' };
const PROCEDURE = { open: 'offenes Verfahren', restricted: 'nicht offenes Verfahren', 'neg-w-call': 'Verhandlungsverfahren mit Teilnahmewettbewerb', 'neg-wo-call': 'Verhandlungsverfahren ohne vorherige Bekanntmachung', 'comp-dial': 'wettbewerblicher Dialog', innovation: 'Innovationspartnerschaft', 'oth-single': 'sonstiges einstufiges Verfahren', 'oth-mult': 'sonstiges mehrstufiges Verfahren', 'comp-tend': 'Wettbewerb im Rahmen einer Rahmenvereinbarung' };
const COMPANY_FORM = /\b(GmbH|gGmbH|AG|SE|KG|KGaA|OHG|UG|eG|mbH|B\.?V\.?|N\.?V\.?|A\/S|ApS|AB|Oy|S\.?A\.?|S\.?p\.?A\.?|S\.?r\.?l\.?|s\.?r\.?o\.?|Sp\. z o\.o\.|Ltd\.?|Limited|LLC|LLP|Inc\.?|Corp\.?|plc|SAS|SARL|GesmbH)\b/i;

const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());
const arr = (v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);
const uniq = (a) => [...new Set(a.map(clean).filter(Boolean))];
const day = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null);
const first = (v) => arr(v)[0];
/** multilingual field {deu: [...], eng: [...], mul: [...]} → German, else English, else the first language */
function lang(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return arr(v);
  for (const k of ['deu', 'mul', 'eng']) if (v[k]) return arr(v[k]);
  const k = Object.keys(v)[0];
  return k ? arr(v[k]) : [];
}
const short = (s, n = 250) => { const t = clean(s); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const money = (v, cur) => (Number.isFinite(Number(v)) ? `${Number(v).toLocaleString('de-DE', { maximumFractionDigits: 2 })} ${clean(cur) || ''}`.trim() : null);
const noticeKind = (t) => { const k = String(t ?? '').split('-')[0]; return NOTICE[k] ?? (t ? String(t) : 'Bekanntmachung'); };
const isAward = (t) => /^(can|veat)-/.test(String(t ?? ''));
const pageOf = (n) => n.links?.html?.DEU ?? n.links?.html?.ENG ?? `https://ted.europa.eu/de/notice/-/detail/${n['publication-number']}`;

/** an identifier only if it has the exact form of an official one (see the header) */
function orgId(raw, iso2) {
  let s = clean(raw).toUpperCase();
  if (!s) return null;
  if (s.includes(':')) s = s.slice(s.lastIndexOf(':') + 1);
  s = s.replace(/^(LEITWEG-?ID|UST-?ID(NR)?\.?|VAT( NO\.?| NUMBER)?)\s*/, '').replace(/[.,;]+$/, '').trim();
  const compact = s.replace(/[\s.]/g, '');
  const vat = iso2 && VAT[iso2];
  if (vat && vat.test(compact)) return `VAT:${compact}`;
  if (iso2 === 'DE' && LEITWEG.test(s.replace(/\s/g, ''))) return `LEITWEG:${s.replace(/\s/g, '')}`;
  return null;
}
const queryValue = (id) => id.replace(/^(VAT|LEITWEG):/, '');

/** contracting authorities and winners of one notice, each with the key it is stored under */
function parties(n) {
  const pub = n['publication-number'];
  const bCountry = ISO2[first(n['buyer-country'])] ?? null;
  const bNames = uniq(lang(n['buyer-name']));
  const bIds = uniq(arr(n['buyer-identifier']).map((x) => orgId(x, bCountry)));
  const buyers = bNames.map((name) => {
    const id = bNames.length === 1 && bIds.length === 1 ? bIds[0] : null;
    return { role: 'buyer', name, country: bCountry, city: bNames.length === 1 ? clean(first(lang(n['buyer-city']))) || null : null, id,
      stub: { type: COMPANY_FORM.test(name) ? 'company' : 'authority', name, country: bCountry ?? undefined, xrefs: [id ? { scheme: 'ted-org', value: id } : { scheme: 'ted-ref', value: short(`${pub}:buyer:${name}`, 200) }] } };
  });
  const wCountries = uniq(arr(n['winner-country']));
  const wCountry = wCountries.length === 1 ? ISO2[wCountries[0]] ?? null : null;
  const wNames = uniq(lang(n['winner-name']));
  const wIds = uniq(arr(n['winner-identifier']).map((x) => orgId(x, wCountry)));
  const winners = wNames.map((name, i) => {
    const id = wNames.length === 1 && wIds.length === 1 && arr(n['winner-identifier']).length >= 1 ? wIds[0] : null;
    return { role: 'winner', index: i, name, country: wCountry, city: wNames.length === 1 ? clean(first(arr(n['winner-city']))) || null : null, size: wNames.length === 1 ? clean(first(arr(n['winner-size']))) || null : null, id,
      stub: { type: 'company', name, country: wCountry ?? undefined, xrefs: [id ? { scheme: 'ted-org', value: id } : { scheme: 'ted-ref', value: short(`${pub}:winner:${name}`, 200) }] } };
  });
  return { buyers, winners };
}

const titleOf = (n) => short(clean(first(lang(n['notice-title']))) || `TED-Bekanntmachung ${n['publication-number']}`, 280);
const valueOf = (n) => {
  if (Number.isFinite(Number(n['total-value'])) && n['total-value'] !== null) return { v: Number(n['total-value']), cur: clean(first(n['total-value-cur'])), what: 'Gesamtwert laut Bekanntmachung' };
  if (n['result-value-notice'] !== undefined && n['result-value-notice'] !== null && Number.isFinite(Number(n['result-value-notice']))) return { v: Number(n['result-value-notice']), cur: clean(first(n['result-value-cur-notice'])), what: 'Wert der vergebenen Aufträge laut Bekanntmachung' };
  const est = first(n['estimated-value-proc']);
  if (est !== undefined && est !== null && Number.isFinite(Number(est))) return { v: Number(est), cur: clean(first(n['estimated-value-cur-proc'])), what: 'geschätzter Wert laut Bekanntmachung' };
  return null;
};
const contractStub = (n) => ({ type: 'contract', name: titleOf(n), country: ISO2[first(n['buyer-country'])] ?? undefined, xrefs: [{ scheme: 'ted-notice', value: n['publication-number'] }] });

// ---- relations, built identically in the notice view and in the organisation views ---------------------------------
const pubRel = (n, b, dir, other) => ({ type: 'VEROEFFENTLICHTE', dir, other, verification: 'belegt', statedOn: day(n['publication-date']) ?? undefined, sourceUrl: pageOf(n), sourceRef: `notice/${n['publication-number']}/buyer`, note: `Auftraggeber laut TED (${noticeKind(n['notice-type'])})` });
const wonRel = (n, w, dir, other) => {
  const val = valueOf(n);
  return { type: 'ERHIELT_AUFTRAG', dir, other, verification: 'belegt', statedOn: day(n['publication-date']) ?? undefined, validFrom: day(first(n['contract-conclusion-date'])) ?? undefined, sourceUrl: pageOf(n), sourceRef: `notice/${n['publication-number']}/winner/${w.index}`, note: `Zuschlag laut TED-Bekanntmachung${val ? `; ${val.what}: ${money(val.v, val.cur)}` : ''}` };
};
const awardRel = (n, w, dir, other) => {
  const val = valueOf(n);
  return { type: 'BEAUFTRAGTE', dir, other, verification: 'belegt', statedOn: day(n['publication-date']) ?? undefined, validFrom: day(first(n['contract-conclusion-date'])) ?? undefined, sourceUrl: pageOf(n), sourceRef: `notice/${n['publication-number']}/award/${w.index}`, note: short(`Auftrag laut TED ${n['publication-number']}: ${titleOf(n)}${val ? `; ${val.what}: ${money(val.v, val.cur)}` : ''}`, 390) };
};

async function search(ctx, query, limit = 25, page = 1) {
  const r = await ctx.fetchUp(API, { method: 'POST', as: 'json', timeoutMs: 30_000, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, fields: FIELDS, page, limit, scope: 'ALL', paginationMode: 'PAGE_NUMBER' }) });
  return r.data ?? {};
}
const safe = (q) => clean(q).replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim();
const isPub = (s) => /^\d{1,8}-\d{4}$/.test(s);

function noticeBundle(n) {
  const pub = n['publication-number'], url = pageOf(n), stated = day(n['publication-date']) ?? undefined;
  const { buyers, winners } = parties(n);
  const facts = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };
  add('noticeType', `${noticeKind(n['notice-type'])} (${n['notice-type']}${n['notice-subtype'] ? `, Formular ${n['notice-subtype']}` : ''})`);
  add('publicationDate', stated);
  add('dispatchDate', day(n['dispatch-date']));
  add('procedureType', n['procedure-type'] ? `${PROCEDURE[n['procedure-type']] ?? n['procedure-type']}` : null);
  const val = valueOf(n);
  if (val) add('contractValue', val.v, { unit: val.cur || undefined, lang: undefined });
  if (val) add('valueBasis', val.what);
  add('mainCpv', uniq(arr(n['main-classification-proc'])).join(', '));
  add('cpv', uniq(arr(n['classification-cpv'])).join(', '));
  const nuts = uniq(arr(n['place-of-performance'])).filter((c) => !/^[A-Z]{3}$/.test(c));
  const ppl = [nuts.length ? `NUTS ${nuts.join(', ')}` : null, uniq(lang(n['place-of-performance-city-proc'])).join(', ') || null, uniq(arr(n['place-of-performance-country-proc'])).join(', ') || null].filter(Boolean).join(' · ');
  add('placeOfPerformance', ppl);
  for (const d of uniq(arr(n['contract-conclusion-date']).map(day))) add('contractConclusionDate', d);
  for (const d of uniq(arr(n['winner-decision-date']).map(day))) add('awardDecisionDate', d);
  for (const b of buyers) add('buyer', [b.name, b.city, b.country].filter(Boolean).join(', ') + (b.id ? ` (${b.id.replace(':', ' ')})` : ''));
  for (const w of winners) add('winner', [w.name, w.city, w.country, w.size ? `Größe: ${w.size}` : null].filter(Boolean).join(', ') + (w.id ? ` (${w.id.replace(':', ' ')})` : ''));
  const relations = [...buyers.map((b) => pubRel(n, b, 'in', b.stub)), ...(isAward(n['notice-type']) ? winners.map((w) => wonRel(n, w, 'in', w.stub)) : [])];
  const documents = [];
  if (n.links?.pdf?.DEU || n.links?.pdf?.ENG) documents.push({ title: `TED ${pub} (PDF)`, url: n.links.pdf.DEU ?? n.links.pdf.ENG, kind: 'notice', date: stated });
  return {
    source: 'ted', sourceUrl: url, retrievedAt: Date.now(),
    entity: { ...contractStub(n), descr: short([noticeKind(n['notice-type']), buyers.map((b) => b.name).join(', '), winners.length ? `→ ${winners.map((w) => w.name).join(', ')}` : null].filter(Boolean).join(' · '), 300) },
    facts, relations, documents, links: [{ label: `TED-Bekanntmachung ${pub}`, url }],
  };
}

/**
 * one name for an organisation that notices spell differently ("Landeshauptstadt München, Baureferat",
 * "Landeshauptstadt München"): the shortest name that begins at least half of them, else the most frequent one
 */
function pickName(list) {
  const names = list.map(clean).filter(Boolean);
  if (!names.length) return null;
  const norm = (x) => x.toLowerCase().replace(/\s+,/g, ',');
  for (const c of [...new Set(names)].sort((a, b) => a.length - b.length || a.localeCompare(b))) {
    if (names.filter((x) => norm(x).startsWith(norm(c))).length >= Math.max(2, Math.ceil(names.length / 2))) return c;
  }
  const freq = new Map();
  for (const x of names) freq.set(x, (freq.get(x) ?? 0) + 1);
  return [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0]))[0][0];
}

/** an organisation identified by ted-org: the notices that carry its identifier (newest first) */
async function orgBundle(ctx, id, limit) {
  const v = queryValue(id);
  const res = await search(ctx, `buyer-identifier = "${v}" OR winner-identifier = "${v}" SORT BY publication-date DESC`, limit);
  const notices = res.notices ?? [];
  if (!notices.length) return null;
  let type = null, country = null;
  const names = [], relations = [];
  for (const n of notices) {
    const { buyers, winners } = parties(n);
    const me = { buyer: buyers.find((b) => b.id === id), winners: winners.filter((w) => w.id === id) };
    if (me.buyer) {
      names.push(me.buyer.name); type ??= me.buyer.stub.type; country ??= me.buyer.country;
      relations.push(pubRel(n, me.buyer, 'out', contractStub(n)));
      if (isAward(n['notice-type'])) for (const w of winners) relations.push(awardRel(n, w, 'out', w.stub));
    }
    for (const w of me.winners) {
      names.push(w.name); type ??= 'company'; country ??= w.country;
      if (isAward(n['notice-type'])) {
        relations.push(wonRel(n, w, 'out', contractStub(n)));
        for (const b of buyers) relations.push(awardRel(n, w, 'in', b.stub));
      }
    }
  }
  const name = pickName(names);
  if (!name) return null; // the identifier occurs only in a form that cannot be paired with one organisation
  const aliases = new Set(names);
  const url = `https://ted.europa.eu/de/search/result?FT=${encodeURIComponent(queryValue(id))}`;
  return {
    source: 'ted', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type, name, country: country ?? undefined, aliases: [...aliases].filter((a) => a !== name).slice(0, 15).map((alias) => ({ alias })), xrefs: [{ scheme: 'ted-org', value: id }] },
    facts: [
      { prop: 'identifier', value: `${id.startsWith('VAT:') ? 'USt-IdNr.' : 'Leitweg-ID'} ${queryValue(id)} (laut TED-Bekanntmachungen)`, sourceUrl: url },
      { prop: 'tedNotices', value: Number(res.totalNoticeCount ?? notices.length), unit: `Bekanntmachungen mit dieser Kennung (die ${notices.length} neuesten ausgewertet)`, sourceUrl: url },
    ],
    relations, links: [{ label: 'TED – Bekanntmachungen mit dieser Kennung', url }],
  };
}

export const connector = {
  id: 'ted',
  name: 'TED – öffentliche Aufträge in der EU (Amtsblatt S)',
  homepage: 'https://ted.europa.eu/',
  license: 'Bekanntmachungen frei weiterverwendbar (Beschluss 2011/833/EU, TED Legal Notice); Such-API v3 ohne Anmeldung',
  attribution: 'Amt für Veröffentlichungen der EU – TED',
  access: 'api',
  types: ['contract', 'company', 'authority'],
  schemes: ['ted-notice', 'ted-org', 'ted-ref'],
  personal: false,
  expands: ['contracts'],
  note: 'Primärquelle (Amtsblatt der EU): Bekanntmachungen gelten als „belegt". Organisationen werden nur über eine USt-IdNr. oder Leitweg-ID wiedererkannt, sonst je Bekanntmachung getrennt geführt (nie über den Namen). Kontaktfelder werden nicht abgefragt.',
  hosts: { 'api.ted.europa.eu': { minIntervalMs: 1000, concurrency: 1 } },
  searchTimeoutMs: 30_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = safe(q);
    if (term.length < 2 || (types && !types.includes('contract'))) return [];
    const query = isPub(term) ? `publication-number = ${term}` : `(buyer-name ~ "${term}" OR winner-name ~ "${term}" OR notice-title ~ "${term}") SORT BY publication-date DESC`;
    const res = await search(ctx, query, Math.min(25, Math.max(1, limit)));
    return (res.notices ?? []).map((n) => {
      const { buyers, winners } = parties(n), val = valueOf(n);
      return {
        ref: { scheme: 'ted-notice', value: n['publication-number'] }, type: 'contract', name: titleOf(n),
        subtitle: [day(n['publication-date']), noticeKind(n['notice-type']), buyers.map((b) => b.name).join(', '), winners.length ? `→ ${winners.slice(0, 2).map((w) => w.name).join(', ')}${winners.length > 2 ? ' …' : ''}` : null, val ? money(val.v, val.cur) : null].filter(Boolean).join(' · '),
        country: ISO2[first(n['buyer-country'])] ?? undefined, url: pageOf(n),
      };
    });
  },

  async fetch(ctx, ref) {
    const v = clean(ref.value);
    if (ref.scheme === 'ted-notice') {
      if (!isPub(v)) return null;
      const n = (await search(ctx, `publication-number = ${v}`, 1)).notices?.[0];
      return n ? noticeBundle(n) : null;
    }
    if (ref.scheme === 'ted-org') return /^(VAT|LEITWEG):[0-9A-Z-]{4,40}$/.test(v) ? orgBundle(ctx, v, 25) : null;
    if (ref.scheme === 'ted-ref') {
      // a stub named only in one notice: rebuilt from that notice
      const m = /^(\d{1,8}-\d{4}):(buyer|winner):(.+)$/.exec(v);
      if (!m) return null;
      const n = (await search(ctx, `publication-number = ${m[1]}`, 1)).notices?.[0];
      if (!n) return null;
      const { buyers, winners } = parties(n);
      const me = (m[2] === 'buyer' ? buyers : winners).find((p) => p.stub.xrefs[0].value === v);
      if (!me) throw new Error(`TED ${m[1]}: „${m[3]}" nicht (mehr) in der Bekanntmachung`);
      const relations = m[2] === 'buyer'
        ? [pubRel(n, me, 'out', contractStub(n)), ...(isAward(n['notice-type']) ? winners.map((w) => awardRel(n, w, 'out', w.stub)) : [])]
        : (isAward(n['notice-type']) ? [wonRel(n, me, 'out', contractStub(n)), ...buyers.map((b) => awardRel(n, me, 'in', b.stub))] : []);
      return {
        source: 'ted', sourceUrl: pageOf(n), retrievedAt: Date.now(),
        entity: me.stub,
        facts: [{ prop: 'note', value: `genannt in TED-Bekanntmachung ${m[1]} (ohne eindeutige Kennung; nur über diese Bekanntmachung wiedererkannt)`, sourceUrl: pageOf(n), statedOn: day(n['publication-date']) ?? undefined }],
        relations, links: [{ label: `TED-Bekanntmachung ${m[1]}`, url: pageOf(n) }],
      };
    }
    return null;
  },

  async expand(ctx, ref, what) {
    if (what !== 'contracts') return null;
    if (ref.scheme !== 'ted-org') throw new Error('TED: „Aufträge" gibt es nur für Organisationen mit USt-IdNr. oder Leitweg-ID (ted-org)');
    const v = clean(ref.value);
    return /^(VAT|LEITWEG):[0-9A-Z-]{4,40}$/.test(v) ? orgBundle(ctx, v, 100) : null;
  },

  links(q) { return [{ label: 'TED – Suche nach Bekanntmachungen', url: `https://ted.europa.eu/de/search/result?FT=${encodeURIComponent(q)}` }]; },
};
