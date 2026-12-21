// Unit tests of the rule-based document analysis (server/osint/docintel.mjs).
// The sentences below are invented test input for the rules only; they appear nowhere in the application. The layouts
// of Bundestag printed paper 20/6815 come from the public document: positions as pdf.js read them (simplified), and the
// words as tesseract.js read a scan of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyse, sentences, findCompanies, findFunctions, findFigures, findDates, parseNumber, summarize, tablesFromLayout, tableFigures } from '../../server/osint/docintel.mjs';

const DE = `Lagebericht
Die Beispielwerke Nord GmbH & Co. KG hat im Geschäftsjahr 2025 einen Umsatz von 12,3 Mio. EUR erzielt (Vorjahr: 10,1 Mio. EUR). Das entspricht einem Anstieg um 21,8 %.
Vorstandsvorsitzender Dr. Hans-Peter Muster erklärte am 3. März 2026, die Zahl der Mitarbeiter sei auf 1.250 Mitarbeiter gestiegen.
Anna Beispiel, Finanzvorständin der Testbau AG, nannte für das 1. Halbjahr 2026 Investitionen von 4,5 Mrd. Euro.
Laut Amtsgericht AG München HRB 12345. Gewicht 500 KG. Die Firma Meyer & Söhne GmbH lieferte am 12.01.2026.`;

test('positions point exactly at the text that was found', () => {
  const r = analyse([{ page: 1, text: DE }]);
  assert.ok(r.claims.length > 10);
  for (const c of r.claims) {
    assert.equal(c.page, 1);
    const at = DE.slice(c.start, c.end).replace(/\s+/g, ' ');
    assert.equal(at, c.text, `${c.kind}: "${at}" ≠ "${c.text}"`);
  }
});

test('companies by legal form, without courts, weights or the words before an article', () => {
  const names = findCompanies(DE).map((c) => c.text);
  assert.deepEqual(names, ['Beispielwerke Nord GmbH & Co. KG', 'Testbau AG', 'Meyer & Söhne GmbH']);
  assert.deepEqual(findCompanies('The company Example Holdings Ltd. reported revenue.').map((c) => c.norm), [{ name: 'Example Holdings', form: 'Ltd.' }]);
});

test('persons only together with a function', () => {
  const f = findFunctions(DE).map((x) => [x.norm.role, x.norm.name]);
  assert.deepEqual(f, [['Vorstandsvorsitzender', 'Dr. Hans-Peter Muster'], ['Finanzvorständin', 'Anna Beispiel']]);
  assert.equal(findFunctions('Geschäftsführer Vertrieb Nord berichtete.').length, 0);
  assert.equal(findFunctions('Hans Muster wohnt in der Beispielstraße 3.').length, 0);
});

test('figures with label, unit, scale and period', () => {
  const f = findFigures(DE, 'de');
  const umsatz = f.find((x) => x.text === '12,3 Mio. EUR');
  assert.deepEqual(umsatz.norm, { label: 'Umsatz', value: 12_300_000, unit: 'EUR', scale: 'Mio.', period: 'GJ 2025', change: false });
  assert.equal(f.find((x) => x.text === '10,1 Mio. EUR').norm.period, 'Vorjahr');
  assert.equal(f.find((x) => x.text === '21,8 %').norm.change, true);
  // the year of the date on which something was said is not the period of the figure
  assert.equal(f.find((x) => x.text === '1.250 Mitarbeiter').norm.period, null);
  assert.equal(f.find((x) => x.text === '4,5 Mrd. Euro').norm.value, 4.5e9);
  const en = findFigures('Revenue was USD 3.2 billion in fiscal year 2025, up 4.1 percent.', 'en');
  assert.deepEqual(en.map((x) => [x.norm.label, x.norm.value, x.norm.unit]), [['Umsatz', 3.2e9, 'USD'], ['Umsatz', 4.1, '%']]);
  // plain numbers without unit are not figures; years are not figures
  assert.equal(findFigures('Seite 12 von 40, im Jahr 2025.', 'de').length, 0);
});

test('number formats', () => {
  assert.equal(parseNumber('1.250', 'de'), 1250);
  assert.equal(parseNumber('1.234,5', 'de'), 1234.5);
  assert.equal(parseNumber('12,3', 'de'), 12.3);
  assert.equal(parseNumber('3.2', 'en'), 3.2);
  assert.equal(parseNumber('1,234,567', 'en'), 1234567);
  assert.equal(parseNumber('−4,5', 'de'), -4.5);
});

test('dates and periods, normalised', () => {
  const d = findDates(DE).map((x) => x.norm.value);
  assert.deepEqual(d, ['GJ 2025', '2026-03-03', '2026-H1', '2026-01-12']);
  assert.deepEqual(findDates('Im Q3 2025 und vom 1. Januar 2024 bis 31.12.2024; 2019–2023.').map((x) => x.norm.value), ['2025-Q3', '2024-01-01', '2024-12-31', '2019/2023']);
  assert.equal(findDates('am 31.02.2025').length, 0); // not a valid day – and the year inside it is not taken on its own
  assert.deepEqual(findDates('im Jahr 2024 und am 29.02.2024').map((x) => x.norm.value), ['2024', '2024-02-29']);
});

test('sentences: abbreviations and ordinals do not end a sentence, headings do', () => {
  const t = 'Bilanz\nDer Umsatz stieg um ca. 5 Mio. Euro auf 20 Mio. Euro. Am 1. Januar 2025 trat Dr. Muster an. Ende.';
  assert.deepEqual(sentences(t).map((s) => t.slice(s.start, s.end)), ['Bilanz', 'Der Umsatz stieg um ca. 5 Mio. Euro auf 20 Mio. Euro.', 'Am 1. Januar 2025 trat Dr. Muster an.', 'Ende.']);
});

test('summary: whole sentences copied from the document, in document order', () => {
  const pages = [{ page: 1, text: DE }, { page: 2, text: 'Die Beispielwerke Nord GmbH & Co. KG plant für 2026 weitere Investitionen in den Standort und rechnet mit steigendem Umsatz.' }];
  const s = summarize(pages);
  assert.ok(s.length >= 2);
  for (const x of s) assert.equal(pages[x.page - 1].text.slice(x.start, x.end).replace(/\s+/g, ' '), x.text);
  const order = s.map((x) => x.page * 1e6 + x.start);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test('tables from a page layout', () => {
  const line = (cells) => ({ text: cells.map((c) => c[1]).join(' '), items: cells.map(([x, s]) => ({ x, w: 0.06, s })) });
  const lines = [
    line([[0.05, 'Kennzahl'], [0.5, '2025'], [0.7, '2024']]),
    line([[0.05, 'Umsatz'], [0.5, '12,3'], [0.7, '10,1']]),
    line([[0.05, 'EBIT'], [0.5, '1,4'], [0.7, '0,9']]),
    line([[0.05, 'Mitarbeiter'], [0.5, '1.250'], [0.7, '1.180']]),
    { text: 'Fließtext danach.', items: [{ x: 0.05, w: 0.4, s: 'Fließtext danach.' }] },
  ];
  const t = tablesFromLayout(lines, 3);
  assert.equal(t.length, 1);
  assert.equal(t[0].page, 3);
  assert.deepEqual(t[0].header, ['Kennzahl', '2025', '2024']);
  assert.deepEqual(t[0].rows, [['Umsatz', '12,3', '10,1'], ['EBIT', '1,4', '0,9'], ['Mitarbeiter', '1.250', '1.180']]);
});

test('tables stored cell by cell: rows from the height on the page, cells of two lines, units in the cells', () => {
  // the layout of Bundestag printed paper 20/6815 as pdf.js reads it: header cells of two lines, row labels of two
  // lines with the numbers centred between them, every cell a line of its own in the order of the file
  const L = (y, x, s, w = 0.1) => ({ text: s, y, h: 0.0125, items: [{ x, w, s }] });
  const nums = (y, a, b, c) => ({ text: `${a} ${b} ${c}`, y, h: 0.0125, items: [{ x: 0.411, w: 0.109, s: a }, { x: 0.52, w: 0.087, s: ' ' }, { x: 0.607, w: 0.087, s: b }, { x: 0.694, w: 0.064, s: ' ' }, { x: 0.758, w: 0.11, s: c }] });
  const lines = [
    L(0.6185, 0.102, 'Hieraus ergeben sich mit Wirkung zum 1. Juli 2023 die folgenden Veränderungen:', 0.585),
    { text: '', y: 0.6185, h: 0, items: [] },
    L(0.648, 0.438, 'Betrag', 0.051), L(0.6624, 0.387, 'seit dem 1. Juli 2022', 0.153),
    L(0.648, 0.599, 'Erhöhung', 0.076), L(0.6624, 0.58, 'um 2,6 Prozent', 0.114),
    L(0.648, 0.76, 'Neuer Betrag', 0.102), L(0.6624, 0.756, 'ab 1. Juli 2023', 0.109),
    L(0.6889, 0.112, 'Entschädigung', 0.105), L(0.7032, 0.112, 'nach § 11 Absatz 1 AbgG', 0.183), nums(0.6962, '10.323,29 Euro', '268,41 Euro', '10.591,70 Euro'),
    L(0.7277, 0.112, 'Fiktiver Bemessungsbetrag', 0.192), L(0.7421, 0.112, 'nach § 35a Absatz 2 AbgG', 0.19), nums(0.735, '8.826,29 Euro', '229,48 Euro', '9.055,77 Euro'),
    L(0.7665, 0.112, 'Fiktiver Bemessungsbetrag', 0.192), L(0.7809, 0.112, 'nach § 35b Absatz 2 AbgG', 0.191), nums(0.7737, '9.876,57 Euro', '256,79 Euro', '10.133,36 Euro'),
    L(0.83, 0.102, 'Berlin, den 8. Mai 2023', 0.16),
  ];
  const t = tablesFromLayout(lines, 1);
  assert.equal(t.length, 1);
  assert.deepEqual(t[0].header, ['', 'Betrag seit dem 1. Juli 2022', 'Erhöhung um 2,6 Prozent', 'Neuer Betrag ab 1. Juli 2023']);
  assert.deepEqual(t[0].rows, [
    ['Entschädigung nach § 11 Absatz 1 AbgG', '10.323,29 Euro', '268,41 Euro', '10.591,70 Euro'],
    ['Fiktiver Bemessungsbetrag nach § 35a Absatz 2 AbgG', '8.826,29 Euro', '229,48 Euro', '9.055,77 Euro'],
    ['Fiktiver Bemessungsbetrag nach § 35b Absatz 2 AbgG', '9.876,57 Euro', '256,79 Euro', '10.133,36 Euro'],
  ]);
  // the place in the page text: from the first header cell to the last number, the sentence above not included
  const text = lines.map((l) => l.text).join('\n');
  assert.equal(text.slice(t[0].start, t[0].start + 6), 'Betrag');
  assert.equal(text.slice(t[0].end - 14, t[0].end), '10.133,36 Euro');
  // ordinary text lines one line height apart never become one row
  const prose = [0.1, 0.1143, 0.1286, 0.1429].map((y, k) => ({ text: `Zeile ${k} mit 12 und 3,5 und 2024`, y, h: 0.0125, items: [{ x: 0.1, w: 0.1, s: `Zeile ${k}` }, { x: 0.4, w: 0.05, s: '12' }, { x: 0.6, w: 0.05, s: '3,5' }] }));
  assert.equal(tablesFromLayout(prose, 1).length, 1, 'four aligned rows with numbers are a table');
  assert.equal(tablesFromLayout(prose, 1)[0].rows.length, 4, 'each line its own row');
});

test('tables from text recognition: a label line of its own joins its row, the words of a cell are one place', () => {
  // the table of Bundestag printed paper 20/6815 as tesseract.js read it from a 200 dpi scan of the paper (ATLAS e2e
  // test, real output): the first line of each label stands alone, the second shares its line with the numbers, every
  // word is an item, and "§" was partly read as "$"
  const O = (y, h, items) => ({ text: items.map((i) => i[2]).join(' '), y, h, items: items.map(([x, w, s]) => ({ x, w, s })) });
  const lines = [
    O(0.6206, 0.0112, [[0.1032, 0.0537, 'Hieraus'], [0.1627, 0.0547, 'ergeben'], [0.2231, 0.0269, 'sich'], [0.2553, 0.0226, 'mit'], [0.2836, 0.0614, 'Wirkung'], [0.3503, 0.0298, 'zum'], [0.3868, 0.0096, '1.'], [0.4026, 0.0245, 'Juli'], [0.4323, 0.0336, '2023'], [0.4722, 0.0206, 'die'], [0.4986, 0.0691, 'folgenden'], [0.5734, 0.1113, 'Veränderungen:']]),
    O(0.6502, 0.0112, [[0.4381, 0.0504, 'Betrag'], [0.5988, 0.0758, 'Erhöhung'], [0.7596, 0.0456, 'Neuer'], [0.8105, 0.0499, 'Betrag']]),
    O(0.6641, 0.0105, [[0.3872, 0.0245, 'seit'], [0.417, 0.0317, 'dem'], [0.4544, 0.0115, '1.'], [0.4707, 0.0283, 'Juli'], [0.5038, 0.0341, '2022'], [0.5801, 0.0235, 'um'], [0.6089, 0.0211, '2,6'], [0.6353, 0.0581, 'Prozent'], [0.7567, 0.0168, 'ab'], [0.7802, 0.011, '1.'], [0.7965, 0.0278, 'Juli'], [0.8297, 0.0341, '2023']]),
    O(0.6912, 0.0112, [[0.1123, 0.1041, 'Entschädigung']]),
    O(0.7055, 0.0183, [[0.1123, 0.0321, 'nach'], [0.1512, 0.0062, '§'], [0.1651, 0.0125, '11'], [0.1852, 0.0485, 'Absatz'], [0.2404, 0.0038, '1'], [0.2519, 0.0417, 'AbgG'], [0.4127, 0.0677, '10.323,29'], [0.487, 0.0321, 'Euro'], [0.6065, 0.0456, '268,41'], [0.6603, 0.0326, 'Euro'], [0.7601, 0.0677, '10.591,70'], [0.8335, 0.0331, 'Euro']]),
    O(0.7302, 0.0115, [[0.1128, 0.0547, 'Fiktiver'], [0.1727, 0.131, 'Bemessungsbetrag']]),
    O(0.7441, 0.018, [[0.1123, 0.0326, 'nach'], [0.1512, 0.0062, '$'], [0.1636, 0.0245, '35a'], [0.1929, 0.0485, 'Absatz'], [0.2466, 0.0072, '2'], [0.2596, 0.0417, 'AbgG'], [0.4203, 0.06, '8.826,29'], [0.4866, 0.0326, 'Euro'], [0.6065, 0.0475, '229,48'], [0.6598, 0.0331, 'Euro'], [0.7673, 0.06, '9.055,77'], [0.8335, 0.0331, 'Euro']]),
    O(0.7686, 0.0112, [[0.1123, 0.0552, 'Fiktiver'], [0.1723, 0.1315, 'Bemessungsbetrag']]),
    O(0.7832, 0.0187, [[0.1123, 0.0326, 'nach'], [0.1512, 0.0062, '$'], [0.1636, 0.025, '35b'], [0.1939, 0.0485, 'Absatz'], [0.2514, 0.0034, '2'], [0.2606, 0.0422, 'AbgG'], [0.4199, 0.0605, '9.876,57'], [0.487, 0.0321, 'Euro'], [0.6065, 0.0475, '256,79'], [0.6603, 0.0326, 'Euro'], [0.7601, 0.0677, '10.133,36'], [0.834, 0.0326, 'Euro']]),
    O(0.8256, 0.0098, [[0.1032, 0.0446, 'Berlin,'], [0.1531, 0.0235, 'den'], [0.1819, 0.011, '8.'], [0.1987, 0.0259, 'Mai'], [0.2298, 0.0317, '2023']]),
  ];
  const t = tablesFromLayout(lines, 1);
  assert.equal(t.length, 1);
  assert.deepEqual(t[0].header, ['', 'Betrag seit dem 1. Juli 2022', 'Erhöhung um 2,6 Prozent', 'Neuer Betrag ab 1. Juli 2023']);
  assert.deepEqual(t[0].rows, [
    ['Entschädigung nach § 11 Absatz 1 AbgG', '10.323,29 Euro', '268,41 Euro', '10.591,70 Euro'],
    ['Fiktiver Bemessungsbetrag nach $ 35a Absatz 2 AbgG', '8.826,29 Euro', '229,48 Euro', '9.055,77 Euro'],
    ['Fiktiver Bemessungsbetrag nach $ 35b Absatz 2 AbgG', '9.876,57 Euro', '256,79 Euro', '10.133,36 Euro'],
  ]);
  // the amounts read from the cells: label of the row, head of the column and its date; no dollars from "$ 35a"
  const text = lines.map((l) => l.text).join('\n');
  const figs = findFigures(text, 'de');
  assert.equal(figs.filter((f) => f.norm.unit === 'USD').length, 0);
  tableFigures(t[0], figs);
  assert.equal(figs.filter((f) => f.norm.table).length, 9);
  const f = figs.find((x) => x.norm.value === 10591.7);
  assert.deepEqual([f.norm.label, f.norm.column, f.norm.period], ['Entschädigung nach § 11 Absatz 1 AbgG', 'Neuer Betrag ab 1. Juli 2023', '2023-07-01']);
  // a short note right under the last row is not taken for a label line
  const note = [...lines.slice(0, -1), O(0.7975, 0.0112, [[0.1123, 0.06, 'Quelle:'], [0.18, 0.05, 'eigene'], [0.235, 0.08, 'Berechnung']]), lines.at(-1)];
  assert.deepEqual(tablesFromLayout(note, 1)[0].rows.at(-1)[0], 'Fiktiver Bemessungsbetrag nach $ 35b Absatz 2 AbgG');
});

test('figures: a section sign read as "$" is no amount; short scales only in English; the German "Billion"', () => {
  for (const s of ['($ 11 Absatz 1 des Abgeordnetengesetzes)', 'des $ 108e des Strafgesetzbuches', 'nach $ 35b Absatz 2 AbgG', 'nach $ 11 AbgG', 'gemäß $$ 12, 13 BGB', 'in $ 11 des Gesetzes']) {
    assert.deepEqual(findFigures(s, 'de'), [], s);
  }
  const v = (s, lang) => findFigures(s, lang).map((f) => [f.text, f.norm.value, f.norm.unit]);
  assert.deepEqual(v('Der Preis lag bei $ 11 je Stück.', 'de'), [['$ 11', 11, 'USD']]);
  assert.deepEqual(v('Revenue rose to $35m, costs to $3b.', 'en'), [['$35m', 35e6, 'USD'], ['$3b', 3e9, 'USD']]);
  assert.deepEqual(v('Der Umsatz lag bei $35m.', 'de'), []);
  assert.deepEqual(v('Die Schulden liegen bei 2,5 Billionen Euro, das Volumen bei 1 Billion Euro.', 'de'), [['2,5 Billionen Euro', 2.5e12, 'EUR'], ['1 Billion Euro', 1e12, 'EUR']]);
  assert.deepEqual(v('The budget is 1.2 billion euros.', 'en'), [['1.2 billion euros', 1.2e9, 'EUR']]);
});

test('sentences: abbreviations of laws and parliamentary papers do not end a sentence', () => {
  const t = 'Nach § 11 Absatz 4 des Abgeordnetengesetzes (BGBl. I S. 326), zuletzt geändert durch Artikel 1 (BGBl. I S. 4650), wird angepasst. Siehe Drs. 20/6815 und Rn. 12 i. V. m. Abs. 2. Danach folgt der dritte Satz.';
  const s = sentences(t).map((x) => t.slice(x.start, x.end));
  assert.deepEqual(s, [
    'Nach § 11 Absatz 4 des Abgeordnetengesetzes (BGBl. I S. 326), zuletzt geändert durch Artikel 1 (BGBl. I S. 4650), wird angepasst.',
    'Siehe Drs. 20/6815 und Rn. 12 i. V. m. Abs. 2.',
    'Danach folgt der dritte Satz.',
  ]);
});
