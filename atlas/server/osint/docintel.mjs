// Document Intelligence (Vorgabe B §7): rule-based extraction from the text of public documents.
//
// Every result carries its exact position – page (or section) plus start and end offset in that page's text – so a
// statement can always be traced back to the document. Nothing is generated or paraphrased: the "summary" consists of
// sentences copied from the document. Persons are only extracted together with a professional or institutional
// function; contact data (addresses, phone numbers, e-mail addresses) is never extracted. A person found here is never
// linked to an entity by name alone.

const MONTHS_DE = { januar: 1, jänner: 1, februar: 2, märz: 3, maerz: 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };
const MONTHS_EN = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
const MONTH_RE = Object.keys({ ...MONTHS_DE, ...MONTHS_EN }).sort((a, b) => b.length - a.length).join('|');
const monthNo = (s) => MONTHS_DE[s.toLowerCase()] ?? MONTHS_EN[s.toLowerCase()] ?? null;
const pad = (n) => String(n).padStart(2, '0');

const SW_DE = new Set('der die das und ist nicht mit von für auf den dem des ein eine einer eines im zu zum zur sich auch wird wurde werden sind war bei aus nach durch über unter als wie oder aber noch nur schon sowie gegenüber hat haben'.split(' '));
const SW_EN = new Set('the and of to in is are was were for with on by from that this which as at be has have had not or an its their it will would been'.split(' '));

/** 'de' | 'en' | null – by counting frequent function words */
export function detectLang(text) {
  let de = 0, en = 0;
  for (const w of String(text).slice(0, 30000).toLowerCase().match(/[a-zäöüß]+/g) ?? []) { if (SW_DE.has(w)) de++; else if (SW_EN.has(w)) en++; }
  return de + en < 5 ? null : de >= en ? 'de' : 'en';
}

// ---- sentences ---------------------------------------------------------------------------------------------------
const ABBR = new Set(['bzw', 'ca', 'mio', 'mrd', 'tsd', 'nr', 'dr', 'prof', 'abs', 'art', 'vgl', 'ggf', 'inkl', 'zzgl', 'evtl', 'etc', 'co',
  'inc', 'ltd', 'corp', 'st', 'jan', 'feb', 'mär', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'okt', 'oct', 'nov', 'dez', 'dec', 'hrsg', 'bd',
  'jh', 'mr', 'mrs', 'ms', 'no', 'vs', 'gem', 'lt', 'sog', 'usw', 'rd', 'ggü', 'gegr', 'geb', 'str', 'kap', 'ziff', 'bspw', 'insb', 'mind',
  'dipl', 'ing', 'mag', 'jur', 'rer', 'pol', 'nat', 'med', 'phil', 'oec', 'zb', 'ua', 'dh', 'idr', 'bzgl', 'z.b', 'u.a', 'd.h', 'i.d.r', 'z.t',
  'u.u', 'v.a', 'e.v', 'h.c', 'o.ä', 'u.ä', 'm.e', 'resp', 'approx', 'fig', 'ff', 'anm', 'aufl', 'verf', 'kfm', 'techn', 'allg',
  // laws, gazettes and parliamentary papers: „BGBl. I S. 326“, „Drs. 20/6815“, „Rn. 12“, „i. V. m.“
  'bgbl', 'gvbl', 'abl', 'drs', 'drucks', 'rn', 'rdnr', 'rz', 'buchst', 'unterabs', 'lfd', 'nrn', 'i.v.m', 'i.s.d', 'i.s.v', 'a.a.o',
  'a.f', 'n.f', 'vorbem']);
const ORDINAL_NEXT = new RegExp(`^(?:${MONTH_RE}|Quartal|Halbjahr|Jahrhundert|Jahrestag|Lesung|Sitzung|Kalenderwoche|KW)\\b`, 'iu');

/** sentence spans [{start, end}] over `text`, without changing it */
export function sentences(text) {
  const out = [];
  // typical line length of this text: a line clearly shorter than that ends a heading or paragraph
  const lens = text.split('\n').map((l) => l.trim().length).filter((n) => n >= 20).sort((a, b) => a - b);
  const shortLine = Math.min(48, lens.length >= 5 ? lens[Math.floor(lens.length / 2)] * 0.6 : 48);
  const push = (s, e) => {
    while (s < e && /\s/.test(text[s])) s++;
    while (e > s && /\s/.test(text[e - 1])) e--;
    if (e - s >= 2) out.push({ start: s, end: e });
  };
  let start = 0;
  const re = /([.!?…])(["'»«“”‚‘’)\]]*)(\s+)|\n[ \t]*\n|\n/g;
  let m;
  while ((m = re.exec(text))) {
    const at = m.index;
    if (!m[1]) {
      if (m[0] !== '\n') { push(start, at); start = at + m[0].length; continue; }
      // single line break: a boundary only after a short line without closing punctuation followed by a capital
      // (headings, list items) – ordinary wrapped lines continue the sentence
      const ls = text.lastIndexOf('\n', at - 1) + 1, line = text.slice(ls, at).trim(), next = text[at + 1] ?? '';
      if (line && line.length < shortLine && !/[,;:\-–(]$/u.test(line) && !/\b(?:und|oder|der|die|das|des|dem|den|von|für|mit|and|or|of|the|to|in)$/i.test(line) && /\p{Lu}|\d/u.test(next)) { push(start, at); start = at + 1; }
      continue;
    }
    const next = text.slice(at + m[0].length, at + m[0].length + 24);
    if (m[1] === '.') {
      const before = /([\p{L}\d][\p{L}\d.-]*)$/u.exec(text.slice(Math.max(0, at - 30), at))?.[1] ?? '';
      const tok = before.toLowerCase();
      if (/^\p{L}$/u.test(tok) || ABBR.has(tok) || ABBR.has(tok.replace(/\.$/, ''))) continue;
      if (/^\d{1,2}$/.test(tok) && (ORDINAL_NEXT.test(next) || /^\p{Ll}/u.test(next))) continue;
    }
    if (/^\p{Ll}/u.test(next)) continue;
    const end = at + 1 + (m[2]?.length ?? 0);
    push(start, end); start = end;
  }
  push(start, text.length);
  // very long spans (tables, lists without punctuation) are cut at line breaks
  const res = [];
  for (const s of out) {
    if (s.end - s.start <= 600) { res.push(s); continue; }
    let a = s.start;
    for (let i = s.start; i < s.end; i++) if (text[i] === '\n' && i - a > 40) { res.push({ start: a, end: i }); a = i + 1; }
    if (s.end - a >= 2) res.push({ start: a, end: s.end });
  }
  return res;
}

// ---- companies ---------------------------------------------------------------------------------------------------
const FORMS = [
  'GmbH & Co\\. KGaA', 'GmbH & Co\\. KG', 'GmbH & Co\\. OHG', 'AG & Co\\. KGaA', 'AG & Co\\. KG', 'SE & Co\\. KGaA', 'SE & Co\\. KG',
  'UG \\(haftungsbeschränkt\\)', 'gGmbH', 'GmbH', 'mbH', 'KGaA', 'AG', 'SE', 'KG', 'OHG', 'eG', 'e\\. ?V\\.', 'PartG mbB', 'PartGmbB',
  'Aktiengesellschaft', 'Gesellschaft mit beschränkter Haftung', 'Kommanditgesellschaft auf Aktien', 'Kommanditgesellschaft',
  'Co\\., Ltd\\.', 'Pty\\.? Ltd\\.?', 'Pte\\.? Ltd\\.?', 'Ltd\\.', 'Ltd', 'Limited', 'PLC', 'plc', 'LLC', 'L\\.L\\.C\\.', 'LLP', 'Inc\\.', 'Inc',
  'Corp\\.', 'Corporation', 'S\\.A\\.S\\.', 'SAS', 'S\\.A\\.', 'SA', 'S\\.p\\.A\\.', 'SpA', 'S\\.r\\.l\\.', 'Srl', 'S\\.L\\.', 'N\\.V\\.', 'NV',
  'B\\.V\\.', 'BV', 'SARL', 'S\\.à r\\.l\\.', 'Oyj', 'Oy', 'AB', 'ASA', 'A/S', 'ApS', 'Sp\\. z o\\.o\\.', 's\\.r\\.o\\.', 'a\\.s\\.', 'Kft\\.',
  'Zrt\\.', 'Nyrt\\.', 'd\\.o\\.o\\.',
];
const FORM_RE = new RegExp(`(?<![\\p{L}\\d&])(${FORMS.join('|')})(?![\\p{L}\\d])`, 'gu');
// short forms that also occur as ordinary words or abbreviations: only with a clear name before them
const AMBIGUOUS = new Set(['AG', 'SE', 'KG', 'SA', 'NV', 'BV', 'AB', 'Oy', 'eG', 'Inc', 'Ltd', 'SAS', 'Srl', 'SpA', 'Limited', 'Corporation']);
const CONNECT = new Set(['&', '+', 'und', 'and', 'of', 'de', 'der', 'des', 'für', 'von', 'van', 'du', 'la', 'le', 'di', 'del', 'y', 'e', '-', 'am', 'an', 'im', 'zu']);
const LEAD_DROP = new Set(['die', 'der', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einer', 'eines', 'einem', 'the', 'a', 'an', 'bei', 'mit', 'von', 'für',
  'durch', 'laut', 'nach', 'gegen', 'unter', 'über', 'auch', 'zur', 'zum', 'im', 'in', 'am', 'auf', 'aus', 'seit', 'wie', 'und', 'oder', 'als', 'ihre',
  'seine', 'unsere', 'unser', 'unserer', 'diese', 'dieser', 'dieses', 'jede', 'jeder', 'alle', 'sowie', 'sofern', 'wenn', 'da', 'so', 'dass', 'daher',
  'damit', 'hierzu', 'hierbei', 'dabei', 'zudem', 'ferner', 'außerdem', 'gesellschafterin', 'gesellschafter', 'tochtergesellschaft', 'tochter',
  'muttergesellschaft', 'mutter', 'konzernmutter', 'beteiligung', 'firma', 'unternehmen', 'auftragnehmer', 'auftragnehmerin', 'auftraggeber',
  'auftraggeberin', 'käufer', 'verkäufer', 'bieter', 'bieterin', 'bewerber', 'lieferant', 'kunde', 'partner', 'vertragspartner', 'vertragspartnerin',
  'from', 'to', 'for', 'with', 'by', 'at', 'on', 'of', 'and', 'its', 'their', 'our', 'this', 'that', 'these', 'those', 'herr', 'frau', 'sowohl',
  'zwischen', 'between', 'including', 'einschließlich', 'namens', 'named', 'gegründete', 'gegründeten', 'neue', 'neuen', 'neu', 'new', 'former', 'ehemalige',
  'ehemaligen', 'heutige', 'heutigen', 'bisherige', 'bisherigen', 'amtsgericht', 'registergericht', 'landgericht', 'handelsregister', 'gericht']);
// "Finanzvorständin der Testbau AG", "Tochter der X GmbH": the words before the article belong to the sentence, not the name
const REL_HEAD = /^(?:Tochter(?:gesellschaft|unternehmen)?|Mutter(?:gesellschaft|konzern)?|Beteiligung|Anteile?|Aktien|Aktionär(?:in|e)?|Mitglied(?:er)?|Kunden?|Partner(?:in)?|Mitarbeiter(?:in|innen)?|Umsatz|Gewinn|Verlust|Übernahme|Kauf|Verkauf|Gründung|Insolvenz|Sitz|Werk|Standort|Vorstand|Aufsichtsrat|Geschäftsführung|Chef(?:in)?|Leiter(?:in)?|Sprecher(?:in)?|Präsident(?:in)?|Vorsitzende[rn]?|Gesellschafter(?:in)?|Eigentümer(?:in)?|subsidiary|parent|shareholder|member|customer|unit|division|chief|head)$/iu;
const ARTICLE = new Set(['der', 'des', 'dem', 'den', 'the', 'bei', 'at', 'of', 'von']);
const isNameTok = (t) => /^[„"'(«]*[\p{Lu}\d][\p{L}\d'’.&+\-/]*[)"“»]*$/u.test(t) || CONNECT.has(t.toLowerCase());
const stripTok = (t) => t.replace(/^[„"'(«]+|[)"“»,;:]+$/g, '');

/** companies and other organisations recognised by their legal form */
export function findCompanies(text) {
  const out = [];
  FORM_RE.lastIndex = 0;
  let m;
  while ((m = FORM_RE.exec(text))) {
    const form = m[1], formStart = m.index;
    // walk back over name tokens on the same line
    const ls = Math.max(text.lastIndexOf('\n', formStart - 1) + 1, formStart - 140);
    const head = text.slice(ls, formStart);
    const toks = [];
    const tokRe = /\S+/g;
    let t;
    while ((t = tokRe.exec(head))) toks.push({ s: ls + t.index, e: ls + t.index + t[0].length, v: t[0] });
    const name = [];
    for (let i = toks.length - 1; i >= 0 && name.length < 7; i--) {
      const v = toks[i].v;
      if (/[,;:!?]$/.test(v)) break;                                   // a list separator ends the name
      if (/\.$/.test(v) && !(ABBR.has(stripTok(v).toLowerCase().replace(/\.$/, '')) || /^\p{Lu}\.$/u.test(stripTok(v)) || /\.\p{L}/u.test(v))) break;
      if (!isNameTok(v)) break;
      name.unshift(toks[i]);
    }
    for (let again = true; again;) {
      again = false;
      while (name.length && (LEAD_DROP.has(stripTok(name[0].v).toLowerCase()) || CONNECT.has(name[0].v.toLowerCase()) || !/^[„"'(«]*[\p{Lu}\d]/u.test(name[0].v))) { name.shift(); again = true; }
      if (name.length > 2 && (REL_HEAD.test(stripTok(name[0].v)) || ROLE_RE.test(stripTok(name[0].v))) && ARTICLE.has(name[1].v.toLowerCase())) { name.splice(0, 2); again = true; }
    }
    while (name.length && CONNECT.has(name[name.length - 1].v.toLowerCase())) name.pop();
    if (!name.length || !name.some((x) => /\p{L}{2}/u.test(x.v))) continue;
    // a name of digits and single capitals before a short form is too weak ("500 KG", "S. 12 AG")
    if (AMBIGUOUS.has(form) && (!name.some((x) => /\p{L}{3}/u.test(stripTok(x.v))) || /^[\d.,]+$/.test(stripTok(name[name.length - 1].v)))) continue;
    // "AG München HRB 12345" is the local court (Amtsgericht), not a company
    if (form === 'AG' && /^\s+[\p{Lu}][\p{L}-]+(?:\s+[\p{Lu}][\p{L}-]+)?\s*,?\s+(?:HRB|HRA|VR|GnR|PR)\b/u.test(text.slice(formStart + 2, formStart + 60))) continue;
    const start = name[0].s + (name[0].v.length - name[0].v.replace(/^[„"'(«]+/, '').length);
    const end = formStart + form.length;
    const raw = text.slice(start, end).replace(/\s+/g, ' ');
    if (raw.length > 120) continue;
    const nm = raw.slice(0, raw.length - form.length).trim().replace(/[„"“»]+$/, '');
    out.push({ kind: 'company', start, end, text: raw, norm: { name: nm, form: form.replace(/\s+/g, ' ') }, confidence: AMBIGUOUS.has(form) ? 0.7 : 0.9 });
  }
  return out;
}

// ---- professional functions --------------------------------------------------------------------------------------
const ROLES = [
  'Vorstandsvorsitzende[rn]?', 'Vorsitzende[rn]? des Vorstand(?:e)?s', 'Vorstandssprecher(?:in)?', 'Sprecher(?:in)? des Vorstand(?:e)?s',
  'Vorstandsmitglied', 'Mitglied des Vorstand(?:e)?s', '(?:Finanz|Personal|Technik|Vertriebs|Produktions|Digital|Rechts)vorst(?:and|ändin)',
  'Aufsichtsratsvorsitzende[rn]?', '(?:stellvertretende[rn]? )?Vorsitzende[rn]? des Aufsichtsrat(?:e)?s', 'Aufsichtsratsmitglied', 'Mitglied des Aufsichtsrat(?:e)?s',
  'Vorsitzende[rn]? der Geschäftsführung', 'Sprecher(?:in)? der Geschäftsführung', 'Geschäftsführende[rn]? Gesellschafter(?:in)?', 'Geschäftsführer(?:in)?',
  'Prokurist(?:in)?', 'Gründer(?:in)?', 'Mitgründer(?:in)?',
  'Bundeskanzler(?:in)?', 'Bundespräsident(?:in)?', 'Bundesminister(?:in)?', 'Ministerpräsident(?:in)?', 'Landesminister(?:in)?', 'Staatsminister(?:in)?',
  'Minister(?:in)?', 'Staatssekretär(?:in)?', 'Senator(?:in)?', 'Erste[rn]? Bürgermeister(?:in)?', 'Oberbürgermeister(?:in)?', 'Bürgermeister(?:in)?',
  'Landrat', 'Landrätin', 'Regierungspräsident(?:in)?', 'Präsident(?:in)?', 'Vizepräsident(?:in)?', 'Generaldirektor(?:in)?', 'Direktor(?:in)?',
  'Generalsekretär(?:in)?', 'Botschafter(?:in)?', 'Fraktionsvorsitzende[rn]?', 'Parteivorsitzende[rn]?', 'Rektor(?:in)?', 'Dekan(?:in)?',
  'Pressesprecher(?:in)?', 'Behördenleiter(?:in)?', 'Amtsleiter(?:in)?',
  'Chief [A-Z][a-z]+ Officer', 'CEO', 'CFO', 'COO', 'CTO', 'CIO', 'Chairman', 'Chairwoman', 'Chairperson', 'Vice[- ]President', 'President',
  'Managing Director', 'Executive Director', 'Non-Executive Director', 'Board Member', 'Secretary of State', 'Governor', 'Mayor', 'Ambassador',
  'Spokesperson', 'Spokesman', 'Spokeswoman', 'Founder', 'Co-[Ff]ounder',
];
const ROLE = `(?:${ROLES.join('|')})`;
const ROLE_RE = new RegExp(`^${ROLE}$`, 'u');
const TITLE = '(?:(?:Prof\\.|Dr\\.(?:-Ing\\.)?|Dipl\\.-[\\p{Lu}][\\p{Ll}]+\\.|Mag\\.|Sir|Dame|Mr\\.|Mrs\\.|Ms\\.)\\s+){0,3}';
const GIVEN = "[\\p{Lu}][\\p{Ll}'’]+(?:-[\\p{Lu}][\\p{Ll}]+)?";
const PARTICLE = '(?:von der|van der|van den|de la|von|van|de|del|della|di|da|du|le|zu)';
const NAME = `${TITLE}(?:${GIVEN}|[\\p{Lu}]\\.)(?:\\s+(?:${GIVEN}|[\\p{Lu}]\\.)){0,2}(?:\\s+${PARTICLE})?\\s+${GIVEN}`;
const FN_PATTERNS = [
  { re: new RegExp(`(?<![\\p{L}-])(${ROLE})(?:\\s+(?:der|des|von|of)\\s+[\\p{Lu}][\\p{L}-]+(?:\\s+[\\p{Lu}][\\p{L}-]+){0,3})?\\s*,?\\s+(${NAME})(?![\\p{L}])`, 'gu'), role: 1, name: 2 },
  { re: new RegExp(`(?<![\\p{L}-])(${NAME})\\s*,\\s+(?:die |der |the )?(${ROLE})(?![\\p{L}])`, 'gu'), role: 2, name: 1 },
  { re: new RegExp(`(?<![\\p{L}-])(${NAME})\\s*\\((${ROLE})[^)\\n]{0,60}\\)`, 'gu'), role: 2, name: 1 },
];
// capitalised words that follow a role but are not names (German nouns are capitalised)
const NOT_NAME = new Set(['bericht', 'lage', 'jahr', 'jahres', 'unternehmen', 'gesellschaft', 'konzern', 'gruppe', 'vorstand', 'aufsichtsrat', 'geschäftsjahr',
  'bank', 'stadt', 'land', 'bund', 'behörde', 'amt', 'haus', 'rat', 'ausschuss', 'fraktion', 'partei', 'mitglied', 'ministerium', 'regierung', 'verwaltung',
  'finanzen', 'strategie', 'umsatz', 'ergebnis', 'euro', 'prozent', 'millionen', 'milliarden', 'vertrieb', 'einkauf', 'personal', 'technik', 'produktion',
  'marketing', 'recht', 'compliance', 'controlling', 'nord', 'süd', 'ost', 'west', 'deutschland', 'europa', 'bayern', 'berlin', 'hamburg', 'germany', 'europe',
  'board', 'company', 'group', 'annual', 'report', 'states', 'united', 'office', 'department', 'national', 'federal', 'general', 'executive', 'chief',
  'officer', 'directors', 'director', 'management', 'committee', 'council', 'state', 'city', 'county', 'sitzung', 'beschluss', 'antrag', 'anlage',
  'herr', 'frau', 'die', 'der', 'das', 'dem', 'den', 'des', 'und', 'sowie', 'the', 'and', ...Object.keys(MONTHS_DE), ...Object.keys(MONTHS_EN)]);
const nameOk = (n) => {
  const toks = n.replace(/(?:Prof\.|Dr\.(?:-Ing\.)?|Dipl\.-\p{L}+\.|Mag\.|Sir|Dame|Mr\.|Mrs\.|Ms\.)\s+/gu, '').split(/\s+/).filter((t) => !/^(?:von|van|der|den|de|la|del|della|di|da|du|le|zu)$/.test(t));
  return toks.length >= 2 && toks.every((t) => !NOT_NAME.has(t.toLowerCase().replace(/[.,]/g, ''))) && toks.some((t) => /\p{Ll}{2}/u.test(t));
};

/** persons named together with a professional or institutional function (role + name), nothing else */
export function findFunctions(text) {
  const out = [];
  for (const p of FN_PATTERNS) {
    p.re.lastIndex = 0;
    let m;
    while ((m = p.re.exec(text))) {
      const role = m[p.role].replace(/\s+/g, ' '), name = m[p.name].replace(/\s+/g, ' ').trim();
      if (!nameOk(name)) continue;
      out.push({ kind: 'function', start: m.index, end: m.index + m[0].length, text: m[0].replace(/\s+/g, ' '), norm: { role, name }, confidence: /Prof\.|Dr\./.test(name) ? 0.8 : 0.7 });
    }
  }
  return dropOverlaps(out);
}

// ---- figures -----------------------------------------------------------------------------------------------------
const NUM = "[-+−–]?\\d{1,3}(?:[.\\u202f\\u00a0 ']\\d{3})+(?:[.,]\\d+)?|[-+−–]?\\d+(?:[.,]\\d+)?";
const SCALE = '(?:Tsd\\.?|Tausend|thousand|Mio\\.?|Millionen|Million|millions?|mn|Mrd\\.?|Milliarden|Milliarde|billions?|bn|Bio\\.?|Billionen|Billion|trillions?)';
const CUR = '(?:EUR|Euro|euros?|€|USD|US-Dollar|US\\$|\\$|Dollar|dollars?|GBP|£|Pfund|CHF|Franken|JPY|Yen|¥|CNY|Yuan|RMB)';
const PCT = '(?:%|Prozentpunkte|Prozent|percentage points|percent|per cent|Basispunkte|basis points)';
const HEAD = '(?:Mitarbeiter(?:innen)?|Mitarbeitende[n]?|Beschäftigte[n]?|Angestellte[n]?|employees|Vollzeitstellen|Vollzeitäquivalente|FTE)';
const FIG_RE = new RegExp(`(?<![\\p{L}\\d.,])(?:(${CUR})\\s?)?(${NUM})(?:\\s?(${SCALE})(?![\\p{L}]))?(?:\\s?(${CUR}|${PCT}|${HEAD})(?![\\p{L}]))?`, 'gu');
/** factor of a scale word; the German "Billion(en)" is 10^12, the English "billion" 10^9 */
const SCALE_V = (s, lang = 'de') => {
  if (!s) return 1;
  const k = s.toLowerCase().replace(/\.$/, '');
  if (/^(?:k|tsd|tausend|thousands?)$/.test(k)) return 1e3;
  if (/^(?:m|mio|million|millionen|millions|mn)$/.test(k)) return 1e6;
  if (k === 'billion' && lang === 'de') return 1e12;
  if (/^(?:b|bn|mrd|milliarde|milliarden|billion|billions)$/.test(k)) return 1e9;
  if (/^(?:tn|bio|billionen|trillions?)$/.test(k)) return 1e12;
  return 1;
};
/**
 * after "$ 11": the number is the number of a section whose "§" text recognition read as "$" – "$ 11 Absatz 1",
 * "$ 11 des Gesetzes", "$ 11 AbgG" (a law's abbreviation: two capitals or more, ending in G, B, O or V)
 */
const SECTION_NEXT = /^\s*(?:Abs(?:atz|ätze|\.)|Satz|Sätze|S\.\s?\d|Nrn?\.|Nummer|Ziff(?:er|\.)|Buchst(?:abe|\.)|lit\.|Halbsatz|Hs\.|Unterabs(?:atz|\.)|UAbs\.|Alt(?:ernative|\.)|ff?\.|des\s|der\s)/u;
const sectionAfter = (tail) => {
  if (SECTION_NEXT.test(tail)) return true;
  const a = /^\s*([A-ZÄÖÜ][A-Za-zÄÖÜäöü]{1,7})(?![\p{L}\d])/u.exec(tail);
  return !!a && /[GBOV]$/.test(a[1]) && (a[1].match(/[A-ZÄÖÜ]/g) ?? []).length >= 2;
};
const CUR_CODE = (s) => {
  if (!s) return null;
  if (/^(EUR|Euros?|€)$/i.test(s)) return 'EUR';
  if (/^(USD|US-Dollar|US\$|\$|Dollars?)$/i.test(s)) return 'USD';
  if (/^(GBP|£|Pfund)$/i.test(s)) return 'GBP';
  if (/^(CHF|Franken)$/i.test(s)) return 'CHF';
  if (/^(JPY|Yen|¥)$/i.test(s)) return 'JPY';
  if (/^(CNY|Yuan|RMB)$/i.test(s)) return 'CNY';
  return null;
};
const LABELS = [
  ['Umsatz', /Umsatzerl[öo]se|Umsatz(?:volumen)?|Erl[öo]se|Gesamtleistung|revenues?|net sales|sales/i],
  ['Auftragseingang', /Auftragseingang|Auftragsbestand|order intake|backlog/i],
  ['EBITDA', /EBITDA/],
  ['EBIT', /EBIT(?!DA)|operatives Ergebnis|Betriebsergebnis|operating (?:profit|income|result)/i],
  ['Ergebnis vor Steuern', /Ergebnis vor (?:Ertrag)?steuern|EBT\b|profit before tax|pre-tax profit/i],
  ['Jahresergebnis', /Jahres(?:überschuss|fehlbetrag|ergebnis)|Konzern(?:ergebnis|jahresüberschuss)|Periodenergebnis|Nettogewinn|Nettoverlust|net (?:income|profit|loss)/i],
  ['Bilanzsumme', /Bilanzsumme|total assets/i],
  ['Eigenkapital', /Eigenkapital(?:quote)?|equity(?: ratio)?/i],
  ['Verschuldung', /Netto(?:finanz)?verschuldung|Verbindlichkeiten|Schulden|net debt|liabilities/i],
  ['Cashflow', /(?:Free )?Cash[- ]?[Ff]low|Mittelzufluss/i],
  ['Investitionen', /Investitionen|Investitionsvolumen|capital expenditure|capex/i],
  ['Dividende', /Dividende|dividend/i],
  ['Ergebnis je Aktie', /Ergebnis je Aktie|earnings per share|EPS\b/i],
  ['Marge', /(?:EBIT|EBITDA|Umsatz|operative )?[Mm]arge|Rendite|margin/i],
  ['Beschäftigte', /Mitarbeiter(?:innen|zahl)?|Mitarbeitende|Beschäftigte|employees|headcount|workforce/i],
  ['Haushalt', /Haushalt(?:svolumen|smittel)?|Etat|budget/i],
  ['Fördermittel', /Förder(?:mittel|summe|volumen|betrag)|Zuwendung|Zuschuss|grant|subsid(?:y|ies)/i],
  ['Auftragswert', /Auftrags(?:wert|volumen|summe)|Vertrags(?:wert|volumen|summe)|contract value|award amount/i],
  ['Kosten', /(?:Gesamt|Bau|Projekt)?[Kk]osten|Ausgaben|Aufwendungen|costs?|expenditures?|spending/i],
  ['Einnahmen', /Einnahmen|Erträge|income|receipts/i],
  ['Kaufpreis', /Kaufpreis|Übernahmepreis|Transaktionsvolumen|purchase price|deal value/i],
  ['Inflation', /Inflation(?:srate)?|Teuerung(?:srate)?|inflation/i],
  ['Wachstum', /Wachstum|Zuwachs|growth/i],
];
const PERIOD_RE = /\b(?:(?:Geschäftsjahr(?:es)?|GJ|FY|fiscal year|financial year)\s?(\d{4})(?:\s?\/\s?(\d{2,4}))?|(Q[1-4]|[1-4]\.\s?Quartal|H[12]|[12]\.\s?Halbjahr)\s(\d{4})|(Vorjahr(?:es)?|prior year|previous year)|((?:19|20)\d{2}))\b/giu;
const changeBefore = /(?:\bum\b|\bby\b|\bplus\b|\bminus\b|Anstieg|Rückgang|Zuwachs|Wachstum|gestiegen|gesunken|erhöht|verringert|increase[ds]?|decrease[ds]?|growth|decline[ds]?|up|down)\s*(?:von\s+)?$/i;

/** parse a number written in German or English style */
export function parseNumber(raw, lang = 'de') {
  let s = String(raw).replace(/[−–]/g, '-').replace(/[\u202f\u00a0 ']/g, '');
  const lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
  if (lastDot >= 0 && lastComma >= 0) s = lastComma > lastDot ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (lastComma >= 0) { const p = s.split(','); s = p.length > 2 || (lang === 'en' && p[1].length === 3) ? s.replace(/,/g, '') : s.replace(',', '.'); }
  else if (lastDot >= 0) { const p = s.split('.'); if (p.length > 2 || (lang !== 'en' && p[1].length === 3)) s = s.replace(/\./g, ''); }
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

/** amounts of money, percentages and head counts, with the label and period named in the same sentence */
export function findFigures(text, lang = 'de', sents = sentences(text)) {
  const out = [];
  FIG_RE.lastIndex = 0;
  let m;
  while ((m = FIG_RE.exec(text))) {
    const [all, curA, num, scale, after] = m;
    if (!all.trim()) { FIG_RE.lastIndex++; continue; }
    const curB = after && CUR_CODE(after) ? after : null;
    const pct = after && new RegExp(`^${PCT}$`, 'u').test(after) ? after : null;
    const head = after && new RegExp(`^${HEAD}$`, 'u').test(after) ? after : null;
    const cur = CUR_CODE(curA) ?? CUR_CODE(curB);
    if (!cur && !pct && !head) continue;
    // a currency sign in front and a letter right after the number: in English texts a short scale written without
    // space ("$35m"; "€2bn" is matched above) – otherwise no amount at all: "$ 35a", "$ 35b", "$ 108e", "$ 11 Absatz 1"
    // are sections whose "§" text recognition read as "$"
    let sc = scale ?? null, endAt = m.index + all.trimEnd().length;
    if (curA && !scale && !after) {
      const tail = text.slice(m.index + all.length);
      const tight = !/^\s/.test(all.slice(curA.length));
      const short = lang === 'en' && tight ? /^(?:k|m|b|tn)(?![\p{L}\d])/iu.exec(tail) : null;
      if (short && !sectionAfter(tail.slice(short[0].length))) { sc = short[0]; endAt += short[0].length; }
      else if (/^\p{L}/u.test(tail)) continue;
      else if (curA === '$' && /^\d+$/.test(num) && (sectionAfter(tail) || text[m.index - 1] === '$')) continue;
    }
    const value0 = parseNumber(num, lang);
    if (value0 === null) continue;
    const start = m.index, end = endAt;
    const sent = sents.find((s) => s.start <= start && s.end >= end) ?? { start: Math.max(0, start - 120), end: Math.min(text.length, end + 60) };
    const before = text.slice(sent.start, start), afterTxt = text.slice(end, sent.end);
    // label: the nearest keyword before (within 100 characters) or right after the number
    let label = null, best = Infinity;
    for (const [lab, re] of LABELS) {
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      let x;
      const near = before.slice(-100);
      while ((x = g.exec(near))) { const d = near.length - (x.index + x[0].length); if (d < best) { best = d; label = lab; } }
      const y = new RegExp(re.source, re.flags.replace('g', '')).exec(afterTxt.slice(0, 40));
      if (y && y.index + 1000 < best) { best = y.index + 1000; label = lab; }
    }
    if (!label && head) label = 'Beschäftigte';
    // period: "(2024: …)" around the number, else the nearest period mention in the sentence
    let period = null;
    const paren = /\((?:(\d{4})|(Vorjahr(?:es)?|prior year))\s*:\s*[^()]*$/iu.exec(before);
    if (paren) period = paren[1] ?? 'Vorjahr';
    else {
      let pd = Infinity;
      PERIOD_RE.lastIndex = 0;
      const sentTxt = text.slice(sent.start, sent.end);
      let p;
      while ((p = PERIOD_RE.exec(sentTxt))) {
        const ps = sent.start + p.index;
        if (ps >= start && ps < end) continue; // the number itself
        if (p[6] && /^\d{4}$/.test(num.replace(/[^\d]/g, '')) && Number(num) === Number(p[6])) continue;
        if (p[6] && new RegExp(`(?:\\d{1,2}\\.\\s?\\d{1,2}\\.\\s?|(?:${MONTH_RE})\\s(?:\\d{1,2},?\\s)?)$`, 'iu').test(text.slice(Math.max(0, ps - 16), ps))) continue;
        const d = ps < start ? start - ps : (ps - end) + 40;
        const val = p[1] ? (p[2] ? `GJ ${p[1]}/${p[2]}` : `GJ ${p[1]}`) : p[3] ? `${p[3].replace(/\.\s?Quartal/, '. Quartal').replace(/\.\s?Halbjahr/, '. Halbjahr')} ${p[4]}` : p[5] ? 'Vorjahr' : p[6];
        if (d < pd) { pd = d; period = val; }
      }
    }
    const change = /^[+\-−–]/.test(num) || changeBefore.test(before.slice(-30));
    const unit = cur ?? (pct ? (/punkt|points/i.test(pct) ? 'Prozentpunkte' : /basis|Basis/.test(pct) ? 'Basispunkte' : '%') : 'Personen');
    const value = pct ? value0 : value0 * SCALE_V(sc, lang);
    out.push({ kind: 'figure', start, end, text: text.slice(start, end).trim(), norm: { label, value, unit, scale: sc, period, change }, confidence: label ? 0.85 : 0.6 });
  }
  return out;
}

// ---- dates and periods -------------------------------------------------------------------------------------------
const DATE_PATTERNS = [
  { re: /\b(\d{1,2})\.\s?(\d{1,2})\.\s?((?:19|20)\d{2})\b/g, f: (m) => iso(m[3], m[2], m[1]) },
  { re: new RegExp(`\\b(\\d{1,2})\\.\\s?(${MONTH_RE})\\s((?:19|20)\\d{2})\\b`, 'giu'), f: (m) => iso(m[3], monthNo(m[2]), m[1]) },
  { re: new RegExp(`\\b(${MONTH_RE})\\s(\\d{1,2}),?\\s((?:19|20)\\d{2})\\b`, 'giu'), f: (m) => iso(m[3], monthNo(m[1]), m[2]) },
  { re: new RegExp(`\\b(\\d{1,2})\\s(${MONTH_RE})\\s((?:19|20)\\d{2})\\b`, 'giu'), f: (m) => iso(m[3], monthNo(m[2]), m[1]) },
  { re: /\b((?:19|20)\d{2})-(\d{2})-(\d{2})\b/g, f: (m) => iso(m[1], m[2], m[3]) },
  { re: new RegExp(`\\b(${MONTH_RE})\\s((?:19|20)\\d{2})\\b`, 'giu'), f: (m) => (monthNo(m[1]) ? { value: `${m[2]}-${pad(monthNo(m[1]))}`, type: 'month' } : null) },
  { re: /\b(?:Q([1-4])|([1-4])\.\s?Quartal|(erste|zweite|dritte|vierte)[sn]? Quartal)\s((?:19|20)\d{2})\b/giu, f: (m) => ({ value: `${m[4]}-Q${m[1] ?? m[2] ?? ({ erste: 1, zweite: 2, dritte: 3, vierte: 4 })[m[3].toLowerCase()]}`, type: 'quarter' }) },
  { re: /\b(first|second|third|fourth) quarter(?: of)? ((?:19|20)\d{2})\b/giu, f: (m) => ({ value: `${m[2]}-Q${({ first: 1, second: 2, third: 3, fourth: 4 })[m[1].toLowerCase()]}`, type: 'quarter' }) },
  { re: /\b(?:H([12])|([12])\.\s?Halbjahr(?:es)?|(erste|zweite)[sn]? Halbjahr(?:es)?)\s((?:19|20)\d{2})\b/giu, f: (m) => ({ value: `${m[4]}-H${m[1] ?? m[2] ?? (m[3].toLowerCase() === 'erste' ? 1 : 2)}`, type: 'half' }) },
  { re: /\b(?:Geschäftsjahr(?:es)?|GJ|FY|fiscal year|financial year)\s?((?:19|20)\d{2})(?:\s?\/\s?(\d{2,4}))?\b/giu, f: (m) => ({ value: m[2] ? `GJ ${m[1]}/${m[2]}` : `GJ ${m[1]}`, type: 'fiscal' }) },
  { re: /\b((?:19|20)\d{2})\s?[–-]\s?((?:19|20)\d{2})\b/g, f: (m) => (+m[2] > +m[1] ? { value: `${m[1]}/${m[2]}`, type: 'range' } : null) },
  { re: /\b((?:19|20)\d{2})\b/g, f: (m) => ({ value: m[1], type: 'year' }), weak: true },
];
function iso(y, mo, d) {
  y = +y; mo = +mo; d = +d;
  if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return null;
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCMonth() !== mo - 1) return null;
  return { value: `${y}-${pad(mo)}-${pad(d)}`, type: 'date' };
}

/** dates and periods, normalised (YYYY-MM-DD, YYYY-MM, YYYY-Qn, YYYY-Hn, GJ YYYY, YYYY/YYYY, YYYY) */
export function findDates(text) {
  const out = [];
  for (const p of DATE_PATTERNS) {
    p.re.lastIndex = 0;
    let m;
    while ((m = p.re.exec(text))) {
      const v = p.f(m);
      if (!v) continue;
      // a bare year inside a larger number ("12.2025", "2025,5") is not a year
      if (p.weak && (/[\d.,]$/.test(text.slice(Math.max(0, m.index - 1), m.index)) && /\d[.,]$/.test(text.slice(Math.max(0, m.index - 2), m.index)) || /^[.,]\d/.test(text.slice(m.index + 4, m.index + 6)))) continue;
      out.push({ kind: 'date', start: m.index, end: m.index + m[0].length, text: m[0], norm: v, confidence: p.weak ? 0.5 : 0.9 });
    }
  }
  return dropOverlaps(out);
}

/** keep the longest of overlapping matches (stable: earlier first) */
export function dropOverlaps(list) {
  const sorted = [...list].sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const kept = [];
  for (const x of sorted) if (!kept.some((k) => x.start < k.end && k.start < x.end)) kept.push(x);
  return kept.sort((a, b) => a.start - b.start);
}

// ---- extractive summary ------------------------------------------------------------------------------------------
const STOP = new Set([...SW_DE, ...SW_EN, 'dass', 'diese', 'dieser', 'dieses', 'einem', 'einen', 'ihre', 'ihrer', 'seine', 'seiner', 'wurden', 'worden',
  'kann', 'können', 'soll', 'sollen', 'muss', 'müssen', 'sowie', 'bzw', 'etwa', 'rund', 'mehr', 'weniger', 'sehr', 'bereits', 'insbesondere', 'jedoch',
  'damit', 'dabei', 'hierzu', 'zudem', 'also', 'such', 'these', 'those', 'into', 'more', 'than', 'other', 'were', 'they', 'there', 'about', 'which', 'their',
  'seit', 'ohne', 'sein', 'alle', 'einer', 'eines', 'unter', 'zwischen', 'sich', 'wird', 'werden', 'wurde', 'hatte', 'haben', 'habe', 'ihr', 'ihm', 'ihn']);
const words = (s) => (s.toLowerCase().match(/[\p{L}][\p{L}\d-]{2,}/gu) ?? []).filter((w) => !STOP.has(w));

/** pick up to `k` informative sentences, in document order – copied verbatim, with their location */
export function summarize(pages, { k } = {}) {
  const cand = [];
  for (const p of pages) {
    for (const s of p.sentences ?? sentences(p.text)) {
      const txt = p.text.slice(s.start, s.end).replace(/\s+/g, ' ');
      if (txt.length < 50 || txt.length > 420) continue;
      const ws = words(txt);
      if (ws.length < 6) continue;
      const digits = (txt.match(/\d/g) ?? []).length;
      if (digits / txt.length > 0.25 || txt === txt.toUpperCase() || !/[.!?]["”“)]?$/.test(txt)) continue;
      cand.push({ page: p.page, start: s.start, end: s.end, txt, ws });
    }
  }
  if (!cand.length) return [];
  const df = new Map();
  for (const c of cand) for (const w of new Set(c.ws)) df.set(w, (df.get(w) ?? 0) + 1);
  const tf = new Map();
  for (const c of cand) for (const w of c.ws) tf.set(w, (tf.get(w) ?? 0) + 1);
  const N = cand.length;
  for (const c of cand) {
    let sc = 0;
    for (const w of new Set(c.ws)) { const d = df.get(w); if (d > 1) sc += Math.log(1 + tf.get(w)) * Math.log(1 + N / d); }
    c.score = sc / Math.sqrt(c.ws.length) + (/\d/.test(c.txt) ? 0.15 : 0) + (c.page <= 2 ? 0.2 : 0);
  }
  const want = k ?? Math.max(3, Math.min(7, Math.round(N / 35)));
  const chosen = [];
  for (const c of [...cand].sort((a, b) => b.score - a.score)) {
    const set = new Set(c.ws);
    if (chosen.some((x) => { const o = x.ws.filter((w) => set.has(w)).length; return o / Math.min(set.size, new Set(x.ws).size) > 0.5; })) continue;
    chosen.push(c);
    if (chosen.length >= want) break;
  }
  return chosen.sort((a, b) => a.page - b.page || a.start - b.start)
    .map((c) => ({ kind: 'summary', page: c.page, start: c.start, end: c.end, text: c.txt, norm: { score: Math.round(c.score * 100) / 100 }, confidence: 1 }));
}

// ---- tables ------------------------------------------------------------------------------------------------------
/** a cell that holds a number – with an optional currency or unit, as tables print them ("10.591,70 Euro", "€ 12,3", "2,6 %") */
const CELL_UNIT = String.raw`(?:(?:Mio\.?|Mrd\.?|Tsd\.?|Millionen|Milliarden|Tausend|T)\s*)?(?:€|EUR|Euro|USD|US-?\$|\$|Dollar|CHF|GBP|£|%|Prozent(?:punkte)?|Basispunkte|Punkte|Pkt\.?|Personen|Stück)?`;
const NUMERIC_CELL = new RegExp(String.raw`^(?:(?:€|EUR|USD|US-?\$|\$|CHF|GBP|£)\s*)?[(\-+−–]?[\d.,\s'’]*\d[\d.,\s'’]*%?\)?\s*${CELL_UNIT}$`, 'u');
/** a column head that names a year or period ("2025", "GJ 2024", "2024/25", "Q3 2025") */
const YEAR_HEAD = /^(?:(?:GJ|FY|Q[1-4]|H[12])\s*)?(?:19|20)\d{2}(?:\s*[/–-]\s*(?:19|20)?\d{2})?$/i;
/** a row whose numbers are all years: the head row of a table with one column per year */
const isYearRow = (r) => r.cells.length >= 2 && r.cells.some((c) => YEAR_HEAD.test(c.s)) && r.cells.every((c) => !NUMERIC_CELL.test(c.s) || YEAR_HEAD.test(c.s));

/**
 * tables from a page layout. `lines`: [{ text, y, h, items: [{ x, w, s }] }] – x and w as fractions of the page width,
 * y (baseline or bottom of the line box) and h as fractions of the page height.
 * Rows come from the height on the page, not from the order of the lines – many PDF files store a table cell by cell,
 * and a cell of two lines next to a number centred between them is one row. Cells are text pieces split at wide gaps;
 * the cells of one row that lie above each other are joined. A table: at least three successive rows with three or
 * more cells, two of them numbers; its columns come from the horizontal overlap of the cells. Without positions
 * (layouts stored by older versions) every line is a row in reading order.
 */
export function tablesFromLayout(lines, page) {
  const lineStart = [];
  let off = 0;
  for (const l of lines) { lineStart.push(off); off += (l.text ?? '').length + 1; }
  // cells: pieces of a line split at wide gaps, each with its place in the page text (the pieces of a line stand in
  // its text in their order)
  const cellsOf = (l, i) => {
    const text = l.text ?? '';
    let pos = 0;
    const items = [];
    for (const it of l.items ?? []) {
      const raw = String(it.s ?? ''), k = raw ? text.indexOf(raw, pos) : -1;
      if (k >= 0) pos = k + raw.length;
      const t = raw.trim();
      if (t) items.push({ x: it.x, w: it.w, s: t, span: k >= 0 ? [lineStart[i] + k + (raw.length - raw.trimStart().length), lineStart[i] + k + raw.trimEnd().length] : null });
    }
    items.sort((a, b) => a.x - b.x);
    const cells = [];
    for (const it of items) {
      const last = cells[cells.length - 1];
      if (last && it.x - (last.x1) < 0.012) {
        last.s += (it.x - last.x1 > 0.002 ? ' ' : '') + it.s; last.x1 = Math.max(last.x1, it.x + it.w);
        // the next word of the cell right after the previous one (only white space between, as text recognition gives
        // every word as an item): one place, so that "10.591,70 Euro" lies in one
        const ls = last.spans[last.spans.length - 1];
        if (it.span && ls && it.span[0] >= ls[1] && !text.slice(ls[1] - lineStart[i], it.span[0] - lineStart[i]).trim()) ls[1] = it.span[1];
        else if (it.span) last.spans.push(it.span);
      }
      else cells.push({ x: it.x, x1: it.x + it.w, s: it.s, spans: it.span ? [it.span] : [] });
    }
    return cells;
  };
  const L = lines.map((l, i) => ({ i, y: Number(l.y), h: Number(l.h) || 0, cells: cellsOf(l, i) })).filter((l) => l.cells.length);
  if (!L.length) return [];
  const geo = L.every((l) => Number.isFinite(l.y));
  const hs = L.map((l) => l.h).filter((h) => h > 0).sort((a, b) => a - b);
  const hMed = hs.length ? hs[hs.length >> 1] : 0.012;
  const hOf = (l) => Math.min(l.h || hMed, 3 * hMed);

  // rows: lines less than three quarters of a line height apart (chained) are one row
  const rows = [];
  for (const l of geo ? [...L].sort((a, b) => a.y - b.y || a.i - b.i) : L) {
    const r = rows[rows.length - 1], last = r?.lines[r.lines.length - 1];
    if (geo && r && l.y - last.y <= 0.75 * Math.min(hOf(l), hOf(last))) r.lines.push(l);
    else rows.push({ lines: [l] });
  }
  const shape = (r) => {
    // cells of the row that overlap horizontally (the lines of one cell) are joined from top to bottom
    const parts = r.lines.flatMap((l) => l.cells.map((c) => ({ ...c, y: l.y, i: l.i }))).sort((a, b) => a.x - b.x);
    const groups = [];
    for (const c of parts) {
      const g = groups[groups.length - 1];
      if (g && c.x <= g.x1 + 0.004) { g.parts.push(c); g.x1 = Math.max(g.x1, c.x1); } else groups.push({ x: c.x, x1: c.x1, parts: [c] });
    }
    r.cells = groups.map((g) => { const ps = g.parts.sort((a, b) => a.y - b.y || a.x - b.x); return { x: g.x, x1: g.x1, s: ps.map((c) => c.s).join(' '), spans: ps.flatMap((c) => c.spans) }; });
    r.num = r.cells.filter((c) => NUMERIC_CELL.test(c.s)).length;
    r.top = Math.min(...r.lines.map((l) => l.y)); r.bottom = Math.max(...r.lines.map((l) => l.y));
    r.first = Math.min(...r.lines.map((l) => l.i)); r.last = Math.max(...r.lines.map((l) => l.i));
  };
  rows.forEach(shape);
  // the other line of a label of two lines that came as a row of its own – text recognition gives the numbers the line
  // of one label line and the other line a line of its own: a row of one text cell, no number, left of the numbers of a
  // table row at most 1.6 line heights away joins that row (the next one, unless the previous is clearly nearer; the
  // previous only when another table row follows, so that a note under a table stays out). Repeated, for labels of
  // three lines.
  if (geo) {
    const tableRow = (r) => !!r && r.cells.length >= 3 && r.num >= 1;
    const lim = 1.6 * hMed;
    const fits = (r, t) => Math.abs(r.cells[0].x - t.cells[0].x) <= 0.015 && r.cells[0].x1 <= t.cells[1].x + 0.004;
    for (let changed = true; changed;) {
      changed = false;
      for (let k = 0; k < rows.length; k++) {
        const r = rows[k];
        if (r.num || r.cells.length !== 1) continue;
        const prev = rows[k - 1], next = rows[k + 1];
        const gn = tableRow(next) && fits(r, next) ? next.top - r.bottom : Infinity;
        const gp = tableRow(prev) && tableRow(next) && fits(r, prev) ? r.top - prev.bottom : Infinity;
        const to = gp < 0.8 * gn && gp <= lim ? prev : gn <= lim ? next : null;
        if (!to) continue;
        to.lines.push(...r.lines); shape(to);
        rows.splice(k, 1); k--; changed = true;
      }
    }
  }

  const out = [];
  const build = (run) => {
    // head: up to three rows directly above with two or more cells and at most one number, or – in tables with one
    // column per year – the first row of the run when its numbers are all years and the next row's are not
    let k = rows.indexOf(run[0]), head = [];
    while (head.length < 3 && k > 0) {
      const p = rows[k - 1], below = rows[k];
      if (p.cells.length < 2 || p.num > 1 || (geo && below.top - p.bottom > 3 * hMed)) break;
      head.unshift(p); k--;
    }
    let body = run;
    if (!head.length && isYearRow(run[0]) && !isYearRow(run[1])) { head = [run[0]]; body = run.slice(1); }
    // columns: overlapping cells of the rows with the most cells
    const most = Math.max(...run.map((r) => r.cells.length));
    const spans = run.filter((r) => r.cells.length === most).flatMap((r) => r.cells.map((c) => [c.x, c.x1])).sort((a, b) => a[0] - b[0]);
    const cols = [];
    for (const [x, x1] of spans) { const c = cols[cols.length - 1]; if (c && x <= c[1] + 0.004) c[1] = Math.max(c[1], x1); else cols.push([x, x1]); }
    if (cols.length < 3 || cols.length > 24) return;
    const colOf = (c) => {
      let best = -1, ov = 0;
      cols.forEach(([a, b], j) => { const o = Math.min(b, c.x1) - Math.max(a, c.x); if (o > ov) { ov = o; best = j; } });
      if (best >= 0) return best;
      const m = (c.x + c.x1) / 2;
      return cols.reduce((bi, [a, b], j) => (Math.abs((a + b) / 2 - m) < Math.abs((cols[bi][0] + cols[bi][1]) / 2 - m) ? j : bi), 0);
    };
    const grid = (r) => { const row = Array(cols.length).fill(''); for (const c of r.cells) { const j = colOf(c); row[j] = row[j] ? `${row[j]} ${c.s}` : c.s; } return row; };
    const places = (r) => { const row = cols.map(() => []); for (const c of r.cells) row[colOf(c)].push(...c.spans); return row; };
    const header = head.length ? head.map(grid).reduce((acc, row) => acc.map((v, j) => [v, row[j]].filter(Boolean).join(' '))) : null;
    const all = [...head, ...body];
    const first = Math.min(...all.map((r) => r.first)), lastI = Math.max(...all.map((r) => r.last));
    // `cells`: the places of the body cells in the page text (row × column), for the statements read from them; not stored
    out.push({ page, start: lineStart[first], end: lineStart[lastI] + (lines[lastI].text ?? '').length, header, rows: body.map(grid), method: 'layout', cells: body.map(places) });
  };
  let run = [];
  const flush = () => { if (run.length >= 3) build(run); run = []; };
  for (const r of rows) {
    if (r.cells.length >= 3 && r.num >= 2) run.push(r);
    else if (run.length && r.cells.length >= 3 && r.num >= 1) run.push(r);
    else flush();
  }
  flush();
  return out;
}

/** tables of an HTML document: [{ header, rows }] (cells as plain text) */
export function tablesFromHtml(html, toText) {
  const out = [];
  const tableRe = /<table\b[\s\S]*?<\/table>/gi;
  let t;
  while ((t = tableRe.exec(html)) && out.length < 50) {
    const rows = [];
    let header = null;
    for (const tr of t[0].match(/<tr\b[\s\S]*?<\/tr>/gi) ?? []) {
      const cells = [...tr.matchAll(/<(t[hd])\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => ({ th: c[1].toLowerCase() === 'th', s: toText(c[2]).replace(/\s+/g, ' ').trim() }));
      if (!cells.length) continue;
      if (!rows.length && !header && cells.every((c) => c.th)) header = cells.map((c) => c.s);
      else rows.push(cells.map((c) => c.s).slice(0, 40));
      if (rows.length >= 500) break;
    }
    if (rows.length >= 1 && (rows[0].length >= 2 || header)) out.push({ header, rows, method: 'html' });
  }
  return out;
}

/** a column head that describes a change, not a level */
const CHANGE_HEAD = /veränder|erhöh|anstieg|rückgang|zuwachs|zunahme|abnahme|minderung|differenz|abweichung|delta|change|increase|decrease|growth|\+\/[-–]|±/i;
/**
 * figures read from a table cell: the label of their row and the head of their column, as the document prints them,
 * and the period named in the column head. In a table these replace what the rules for running text found around
 * the number, which there stands for the neighbouring cells.
 */
export function tableFigures(tb, figs) {
  if (!tb.cells) return;
  tb.rows.forEach((row, ri) => {
    row.forEach((cell, ci) => {
      const spans = tb.cells[ri]?.[ci] ?? [];
      if (!spans.length) return;
      for (const f of figs) {
        if (!spans.some(([a, b]) => f.start >= a && f.end <= b)) continue;
        const label = row.find((c, j) => j !== ci && c && !NUMERIC_CELL.test(c) && /\p{L}/u.test(c));
        const head = tb.header?.[ci] || null;
        f.norm.label = label ? label.slice(0, 160) : null;
        f.norm.column = head ? head.slice(0, 160) : null;
        f.norm.period = head ? (findDates(head)[0]?.norm.value ?? null) : null;
        f.norm.change = f.norm.change || (head ? CHANGE_HEAD.test(head) : false);
        f.norm.table = true;
        f.confidence = label ? 0.8 : 0.6;
      }
    });
  });
}

// ---- whole document ----------------------------------------------------------------------------------------------
/**
 * Analyse all pages of a document. pages: [{ page, text, layout? }]. Returns claims (company, function, figure, date,
 * summary) with page and offsets, tables, and the detected language.
 */
export function analyse(pages, { lang: forced } = {}) {
  const lang = forced ?? detectLang(pages.map((p) => p.text).join('\n').slice(0, 30000)) ?? 'de';
  const claims = [];
  const tables = [];
  const prepared = pages.map((p) => ({ ...p, sentences: sentences(p.text) }));
  for (const p of prepared) {
    const add = (list) => { for (const c of list) claims.push({ ...c, page: p.page }); };
    add(findCompanies(p.text));
    add(findFunctions(p.text));
    const figs = findFigures(p.text, lang, p.sentences);
    if (p.layout?.lines?.length) for (const tb of tablesFromLayout(p.layout.lines, p.page)) { tables.push(tb); tableFigures(tb, figs); }
    add(figs);
    add(findDates(p.text));
  }
  for (const s of summarize(prepared)) claims.push(s);
  return { lang, claims, tables };
}
