// GDELT Project – weltweite, maschinell ausgewertete Nachrichtenberichterstattung.
//  • DOC 2.0 API (Artikelliste, Zeitreihe der Berichtsmenge): schlüssellos, höchstens 1 Anfrage alle 5 Sekunden
//    (sonst HTTP 429 als Klartext); Fehlermeldungen kommen als Klartext, ein leeres Ergebnis als "{}".
//  • Ereignisdatenbank 2.0: alle 15 Minuten eine neue Datei (lastupdate.txt → <Zeitstempel>.export.CSV.zip, 61 Spalten,
//    tabulatorgetrennt, ohne Kopfzeile). Abruf über den HTTPS-Spiegel storage.googleapis.com/data.gdeltproject.org.
// Lizenz (https://www.gdeltproject.org/about.html, gelesen 20.12.2026): "available for unlimited and unrestricted use for
// any academic, commercial, or governmental use of any kind without fee"; Bedingung: Nennung des GDELT Project mit Link.
// Wichtig: Ereignisse, Orte und Tonalität werden von GDELT AUTOMATISCH aus Nachrichtentexten kodiert – nicht redaktionell
// geprüft, Fehlzuordnungen sind häufig. Akteursnamen werden hier bewusst nicht ausgegeben.
import { unzip } from '../lib/parse.mjs';
import { countryInfo, countryByName } from './news-rss.mjs';

export const source = {
  id: 'gdelt',
  name: 'GDELT Project',
  homepage: 'https://www.gdeltproject.org/',
  license: 'frei nutzbar ohne Gebühr für jeden Zweck; Bedingung: Nennung „GDELT Project“ mit Link auf gdeltproject.org',
  attribution: 'The GDELT Project (https://www.gdeltproject.org/)',
  categories: ['news'],
  auth: 'none',
  spatial: 'global; Orte automatisch aus Nachrichtentexten abgeleitet (Land, Region oder Ort)',
  temporal: '15 Minuten',
  update: 'alle 15 Minuten',
  history: 'Ereignisdatei: jeweils nur die neueste 15-Minuten-Datei; DOC-API: letzte 24 Stunden bis 7 Tage',
  limits: 'DOC-API: höchstens 1 Anfrage alle 5 Sekunden (HTTP 429 bei Überschreitung); Antworten werden 15 Minuten zwischengespeichert',
  reliability: 'gering bis mittel: vollautomatische Kodierung, nicht redaktionell geprüft; Verortung und Zuordnung fehleranfällig',
  hosts: { 'api.gdeltproject.org': { minIntervalMs: 5500, concurrency: 1 } },
};

export const NOTE_AUTO = 'automatisch aus Nachrichtentexten kodiert (GDELT), nicht redaktionell geprüft; Verortung und Zuordnung fehleranfällig';

// ---------------------------------------------------------------------------------------------------------------
// FIPS 10-4 (von GDELT für ActionGeo_CountryCode verwendet) → ISO 3166-1 alpha-3. Gebiete ohne eigenen ISO-Code fehlen
// bewusst (Paracel-/Spratly-Inseln, Ozeane, britische Basen auf Zypern …) und werden als „ohne Zuordnung“ gezählt.
// Gegengeprüft mit den Länderkennungen des US-Außenministeriums (FIPS-Tag ↔ ISO-Code im Link), siehe usgov-travel.mjs.
// ---------------------------------------------------------------------------------------------------------------
export const FIPS_TO_ISO3 = Object.freeze({
  AF: 'AFG', AL: 'ALB', AG: 'DZA', AQ: 'ASM', AN: 'AND', AO: 'AGO', AV: 'AIA', AY: 'ATA', AC: 'ATG', AR: 'ARG', AM: 'ARM', AA: 'ABW', AS: 'AUS', AU: 'AUT', AJ: 'AZE',
  BF: 'BHS', BA: 'BHR', BG: 'BGD', BB: 'BRB', BO: 'BLR', BE: 'BEL', BH: 'BLZ', BN: 'BEN', BD: 'BMU', BT: 'BTN', BL: 'BOL', BK: 'BIH', BC: 'BWA', BV: 'BVT', BR: 'BRA',
  IO: 'IOT', VI: 'VGB', BX: 'BRN', BU: 'BGR', UV: 'BFA', BM: 'MMR', BY: 'BDI', CB: 'KHM', CM: 'CMR', CA: 'CAN', CV: 'CPV', CJ: 'CYM', CT: 'CAF', CD: 'TCD', CI: 'CHL',
  CH: 'CHN', KT: 'CXR', CK: 'CCK', CO: 'COL', CN: 'COM', CF: 'COG', CG: 'COD', CW: 'COK', CS: 'CRI', IV: 'CIV', HR: 'HRV', CU: 'CUB', UC: 'CUW', CY: 'CYP', EZ: 'CZE',
  DA: 'DNK', DJ: 'DJI', DO: 'DMA', DR: 'DOM', EC: 'ECU', EG: 'EGY', ES: 'SLV', EK: 'GNQ', ER: 'ERI', EN: 'EST', ET: 'ETH', FK: 'FLK', FO: 'FRO', FJ: 'FJI', FI: 'FIN',
  FR: 'FRA', FG: 'GUF', FP: 'PYF', FS: 'ATF', GB: 'GAB', GA: 'GMB', GZ: 'PSE', GG: 'GEO', GM: 'DEU', GH: 'GHA', GI: 'GIB', GR: 'GRC', GL: 'GRL', GJ: 'GRD', GP: 'GLP',
  GQ: 'GUM', GT: 'GTM', GK: 'GGY', GV: 'GIN', PU: 'GNB', GY: 'GUY', HA: 'HTI', HM: 'HMD', VT: 'VAT', HO: 'HND', HK: 'HKG', HU: 'HUN', IC: 'ISL', IN: 'IND', ID: 'IDN',
  IR: 'IRN', IZ: 'IRQ', EI: 'IRL', IM: 'IMN', IS: 'ISR', IT: 'ITA', JM: 'JAM', JA: 'JPN', JE: 'JEY', JO: 'JOR', KZ: 'KAZ', KE: 'KEN', KR: 'KIR', KN: 'PRK', KS: 'KOR',
  KV: 'XKX', KU: 'KWT', KG: 'KGZ', LA: 'LAO', LG: 'LVA', LE: 'LBN', LT: 'LSO', LI: 'LBR', LY: 'LBY', LS: 'LIE', LH: 'LTU', LU: 'LUX', MC: 'MAC', MK: 'MKD', MA: 'MDG',
  MI: 'MWI', MY: 'MYS', MV: 'MDV', ML: 'MLI', MT: 'MLT', RM: 'MHL', MB: 'MTQ', MR: 'MRT', MP: 'MUS', MF: 'MYT', MX: 'MEX', FM: 'FSM', MD: 'MDA', MN: 'MCO', MG: 'MNG',
  MJ: 'MNE', MH: 'MSR', MO: 'MAR', MZ: 'MOZ', WA: 'NAM', NR: 'NRU', NP: 'NPL', NL: 'NLD', NC: 'NCL', NZ: 'NZL', NU: 'NIC', NG: 'NER', NI: 'NGA', NE: 'NIU', NF: 'NFK',
  CQ: 'MNP', NO: 'NOR', MU: 'OMN', PK: 'PAK', PS: 'PLW', PM: 'PAN', PP: 'PNG', PA: 'PRY', PE: 'PER', RP: 'PHL', PC: 'PCN', PL: 'POL', PO: 'PRT', RQ: 'PRI', QA: 'QAT',
  RE: 'REU', RO: 'ROU', RS: 'RUS', RW: 'RWA', TB: 'BLM', SH: 'SHN', SC: 'KNA', ST: 'LCA', RN: 'MAF', SB: 'SPM', VC: 'VCT', WS: 'WSM', SM: 'SMR', TP: 'STP', SA: 'SAU',
  SG: 'SEN', RI: 'SRB', SE: 'SYC', SL: 'SLE', SN: 'SGP', NN: 'SXM', LO: 'SVK', SI: 'SVN', BP: 'SLB', SO: 'SOM', SF: 'ZAF', SX: 'SGS', OD: 'SSD', SP: 'ESP', CE: 'LKA',
  SU: 'SDN', NS: 'SUR', SV: 'SJM', JN: 'SJM', WZ: 'SWZ', SW: 'SWE', SZ: 'CHE', SY: 'SYR', TW: 'TWN', TI: 'TJK', TZ: 'TZA', TH: 'THA', TT: 'TLS', TO: 'TGO', TL: 'TKL',
  TN: 'TON', TD: 'TTO', TS: 'TUN', TU: 'TUR', TX: 'TKM', TK: 'TCA', TV: 'TUV', UG: 'UGA', UP: 'UKR', AE: 'ARE', UK: 'GBR', US: 'USA', UY: 'URY', UZ: 'UZB', NH: 'VUT',
  VE: 'VEN', VM: 'VNM', VQ: 'VIR', WF: 'WLF', WE: 'PSE', WI: 'ESH', YM: 'YEM', ZA: 'ZMB', ZI: 'ZWE',
});

/** CAMEO-Wurzelcodes (EventRootCode 01–20) im Klartext */
export const CAMEO_ROOT = Object.freeze({
  '01': { de: 'Öffentliche Erklärung', en: 'Public statement' },
  '02': { de: 'Appell', en: 'Appeal' },
  '03': { de: 'Bekundete Kooperationsabsicht', en: 'Expressed intent to cooperate' },
  '04': { de: 'Konsultation / Gespräche', en: 'Consultation / talks' },
  '05': { de: 'Diplomatische Zusammenarbeit', en: 'Diplomatic cooperation' },
  '06': { de: 'Materielle Zusammenarbeit', en: 'Material cooperation' },
  '07': { de: 'Hilfeleistung', en: 'Provision of aid' },
  '08': { de: 'Einlenken / Zugeständnis', en: 'Yielding / concession' },
  '09': { de: 'Untersuchung / Ermittlung', en: 'Investigation' },
  '10': { de: 'Forderung', en: 'Demand' },
  '11': { de: 'Missbilligung / Kritik', en: 'Disapproval / criticism' },
  '12': { de: 'Ablehnung / Zurückweisung', en: 'Rejection' },
  '13': { de: 'Drohung', en: 'Threat' },
  '14': { de: 'Protest', en: 'Protest' },
  '15': { de: 'Militärische Machtdemonstration', en: 'Exhibition of military posture' },
  '16': { de: 'Einschränkung der Beziehungen', en: 'Reduction of relations' },
  '17': { de: 'Zwangsmaßnahme', en: 'Coercion' },
  '18': { de: 'Angriff / Gewalttat', en: 'Assault' },
  '19': { de: 'Kampfhandlung', en: 'Fighting' },
  '20': { de: 'Unkonventionelle Massengewalt', en: 'Unconventional mass violence' },
});
const QUAD = {
  1: { key: 'coop-verbal', de: 'Verbale Kooperation', en: 'Verbal cooperation' },
  2: { key: 'coop-material', de: 'Materielle Kooperation', en: 'Material cooperation' },
  3: { key: 'conflict-verbal', de: 'Verbaler Konflikt', en: 'Verbal conflict' },
  4: { key: 'conflict-material', de: 'Materieller Konflikt', en: 'Material conflict' },
};
const GEO_TYPE = { 2: 'region', 3: 'place', 4: 'place', 5: 'region' };   // 1 = nur Land (kein Punkt), 2/5 = Bundesstaat/Provinz (Mittelpunkt), 3/4 = Ort

const round = (v, d = 2) => (Number.isFinite(v) ? +v.toFixed(d) : null);
/** "20261220121500" oder "20261220T121500Z" → Epoch-ms (UTC) */
function parseStamp(s) {
  const m = /^(\d{4})(\d{2})(\d{2})T?(\d{2})(\d{2})(\d{2})Z?$/.exec(String(s ?? '').trim());
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : NaN;
}
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return null; } };

// ---------------------------------------------------------------------------------------------------------------
// DOC 2.0 API
// ---------------------------------------------------------------------------------------------------------------
const DOC = 'https://api.gdeltproject.org/api/v2/doc/doc';
const Q_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} "'.\-]{2,79}$/u;       // Wörter und "Phrasen"; keine Operatoren
const LANGS = { all: null, de: 'german', en: 'english', fr: 'french', es: 'spanish' };

async function docQuery(ctx, p, mode, extra = '') {
  const q = String(p.q).replace(/\s+/g, ' ').trim();
  if ((q.match(/"/g) ?? []).length % 2) throw new Error('Suchbegriff: Anführungszeichen müssen paarweise stehen');
  const lang = LANGS[p.lang ?? 'all'];
  const url = `${DOC}?query=${encodeURIComponent(q + (lang ? ` sourcelang:${lang}` : ''))}&mode=${mode}&format=json&timespan=${p.timespan}${extra}`;
  const r = await ctx.fetchUp(url, { as: 'text', timeoutMs: 30_000, retries: 1 });
  const text = String(r.data ?? '').trim();
  if (!text.startsWith('{')) throw new Error(`GDELT DOC-API: ${text.replace(/\s+/g, ' ').slice(0, 200) || 'leere Antwort'}`);   // Fehlermeldungen kommen als Klartext
  try { return JSON.parse(text); } catch (e) { throw new Error(`GDELT DOC-API: Antwort nicht lesbar (${e.message})`); }
}

// ---------------------------------------------------------------------------------------------------------------
// Ereignisdatei (15 Minuten)
// ---------------------------------------------------------------------------------------------------------------
const LASTUPDATE = 'https://storage.googleapis.com/data.gdeltproject.org/gdeltv2/lastupdate.txt';
const MAX_EVENTS = 300;
const MAX_EVENT_AGE_DAYS = 2;      // SQLDATE älter: Rückblicke/Jahrestage, keine aktuellen Ereignisse
let LATEST = null;                 // {t, promise} – alle Sichten (view) teilen sich einen Abruf

function parseExport(buf, stamp, published) {
  const fileT = parseStamp(stamp);
  // Die Kennung im Dateinamen liegt bis zu 15 Minuten NACH der tatsächlichen Veröffentlichung (live beobachtet) – als Stand gilt die Veröffentlichungszeit.
  const dataT = Math.min(fileT, Number.isFinite(published) ? published : Date.now());
  const lines = buf.toString('utf8').split('\n');
  const by = new Map();            // iso3 -> Aggregat
  const cand = new Map();          // Schlüssel -> verortetes Ereignis (höchste Erwähnungszahl je Ort/Art/Artikel)
  let rows = 0, old = 0, noGeo = 0, unmapped = 0;
  const unmappedCodes = new Map();
  for (const line of lines) {
    if (!line) continue;
    const c = line.split('\t');
    if (c.length < 61) continue;
    rows++;
    const dayT = Date.UTC(+c[1].slice(0, 4), +c[1].slice(4, 6) - 1, +c[1].slice(6, 8));
    if (!Number.isFinite(dayT) || fileT - dayT > (MAX_EVENT_AGE_DAYS + 1) * 86400e3) { old++; continue; }
    const root = c[28], quad = +c[29], gold = +c[30], mentions = +c[31] || 0, tone = +c[34];
    const fips = c[53];
    if (!fips) { noGeo++; continue; }
    const iso3 = FIPS_TO_ISO3[fips];
    if (!iso3) { unmapped++; unmappedCodes.set(fips, (unmappedCodes.get(fips) ?? 0) + 1); continue; }
    const a = by.get(iso3) ?? by.set(iso3, { n: 0, mentions: 0, gold: 0, goldN: 0, tone: 0, toneN: 0, q: [0, 0, 0, 0, 0], roots: new Map() }).get(iso3);
    a.n++; a.mentions += mentions;
    if (Number.isFinite(gold)) { a.gold += gold; a.goldN++; }
    if (Number.isFinite(tone)) { a.tone += tone; a.toneN++; }
    if (quad >= 1 && quad <= 4) a.q[quad]++;
    a.roots.set(root, (a.roots.get(root) ?? 0) + 1);

    const gt = GEO_TYPE[+c[51]];
    const lat = +c[56], lon = +c[57];
    if (!gt || c[56] === '' || c[57] === '' || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
    const url = /^https?:\/\//.test(c[60]) ? c[60] : null;
    const key = `${root}|${lat.toFixed(3)}|${lon.toFixed(3)}|${url ?? c[0]}`;
    const prev = cand.get(key);
    if (prev && prev.mentions >= mentions) continue;
    const label = CAMEO_ROOT[root] ?? { de: `CAMEO-Code ${root}`, en: `CAMEO code ${root}` };
    const qd = QUAD[quad];
    cand.set(key, {
      id: `gdelt:${c[0]}`, lon: round(lon, 4), lat: round(lat, 4), t: Math.min(parseStamp(c[59]) || dataT, dataT),
      title: `${label.de}: ${c[52]}`, event: label.de, eventEn: label.en, cameo: c[26],
      quad: qd?.key ?? null, quadDe: qd?.de ?? null,
      goldstein: round(gold, 1), tone: round(tone, 2), mentions, sources: +c[32] || 0, articles: +c[33] || 0,
      place: c[52], geoPrecision: gt, iso3, day: `${c[1].slice(0, 4)}-${c[1].slice(4, 6)}-${c[1].slice(6, 8)}`,
      url, domain: url ? hostOf(url) : null,
    });
  }
  const countries = [];
  for (const [iso3, a] of by) {
    const ci = countryInfo(iso3);
    const top = [...a.roots.entries()].sort((x, y) => y[1] - x[1])[0];
    countries.push({
      id: iso3, iso3, name: ci?.name ?? iso3, nameDe: ci?.nameDe ?? iso3, lon: ci ? round(ci.lon, 4) : null, lat: ci ? round(ci.lat, 4) : null, t: dataT,
      events: a.n, mentions: a.mentions, goldstein: a.goldN ? round(a.gold / a.goldN, 2) : null, tone: a.toneN ? round(a.tone / a.toneN, 2) : null,
      conflictShare: round(100 * (a.q[3] + a.q[4]) / a.n, 1), coopShare: round(100 * (a.q[1] + a.q[2]) / a.n, 1), materialConflict: a.q[4],
      topEvent: CAMEO_ROOT[top[0]]?.de ?? top[0], topEventEn: CAMEO_ROOT[top[0]]?.en ?? top[0], topEventShare: round(100 * top[1] / a.n, 0),
      url: 'https://www.gdeltproject.org/',
    });
  }
  countries.sort((x, y) => y.events - x.events);
  const events = [...cand.values()].sort((x, y) => y.mentions - x.mentions || y.articles - x.articles).slice(0, MAX_EVENTS);
  return {
    fileT, dataT, countries, events,
    stats: { rows, used: rows - old - noGeo - unmapped, excludedOlderThanDays: MAX_EVENT_AGE_DAYS, excludedOld: old, withoutLocation: noGeo, withoutIsoCode: unmapped,
      unmappedFips: Object.fromEntries(unmappedCodes), locatedCandidates: cand.size },
  };
}

function loadLatest(ctx) {
  const now = Date.now();
  if (LATEST && now - LATEST.t < 4 * 60e3) return LATEST.promise;
  const promise = (async () => {
    const head = await ctx.fetchUp(LASTUPDATE, { as: 'text', timeoutMs: 20_000 });
    const published = Date.parse(head.headers?.get?.('last-modified') ?? '');
    const m = /\/(\d{14})\.export\.CSV\.zip/i.exec(String(head.data));
    if (!m) throw new Error('GDELT lastupdate.txt: kein Verweis auf eine Ereignisdatei gefunden');
    if (LATEST?.stamp === m[1] && LATEST.result) return LATEST.result;                  // Datei unverändert: nicht erneut laden
    const zipUrl = `https://storage.googleapis.com/data.gdeltproject.org/gdeltv2/${m[1]}.export.CSV.zip`;
    const buf = await ctx.fetchBuffer(zipUrl, { timeoutMs: 40_000, maxBytes: 40e6 });
    const file = unzip(buf).find((f) => /\.csv$/i.test(f.name));
    if (!file) throw new Error('GDELT-Ereignisdatei: ZIP ohne CSV');
    const result = { ...parseExport(file.data(), m[1], published), stamp: m[1], zipUrl };
    if (LATEST?.promise === promise) { LATEST.stamp = m[1]; LATEST.result = result; }
    return result;
  })();
  LATEST = { t: now, promise, stamp: LATEST?.stamp, result: LATEST?.result };
  promise.catch(() => { if (LATEST?.promise === promise) LATEST.t = 0; });
  return promise;
}

export const datasets = [
  {
    id: 'gdelt.articles',
    title: 'GDELT: Artikel zu einem Suchbegriff',
    nominal: 'LIVE',
    ttlMs: 15 * 60e3,
    staleOkMs: 6 * 3600e3,
    sourceUrl: 'https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/',
    params: {
      q: { pattern: Q_PATTERN },
      timespan: { default: '24h', enum: ['24h', '3d', '7d'] },
      lang: { default: 'all', enum: Object.keys(LANGS) },
    },
    async load(ctx, p) {
      const j = await docQuery(ctx, p, 'artlist', '&maxrecords=75&sort=datedesc');
      const seen = new Set(), rows = [];
      for (const a of j.articles ?? []) {
        const url = typeof a.url === 'string' && /^https?:\/\//.test(a.url) ? a.url : null;
        const title = String(a.title ?? '').replace(/\s+/g, ' ').trim();
        const t = parseStamp(a.seendate);
        if (!url || !title || !Number.isFinite(t) || seen.has(url)) continue;
        seen.add(url);
        rows.push({ title, url, domain: a.domain || hostOf(url), t, language: a.language || null, sourcecountry: a.sourcecountry || null, iso3: a.sourcecountry ? countryByName(a.sourcecountry) : null });
      }
      rows.sort((x, y) => y.t - x.t);
      return {
        data: { rows, columns: [
          { key: 't', de: 'Erfasst (GDELT)', en: 'Seen (GDELT)' }, { key: 'title', de: 'Überschrift', en: 'Headline' }, { key: 'domain', de: 'Quelle (Domain)', en: 'Source (domain)' },
          { key: 'language', de: 'Sprache', en: 'Language' }, { key: 'sourcecountry', de: 'Land der Quelle', en: 'Source country' }, { key: 'url', de: 'Link', en: 'Link' },
        ] },
        dataTime: rows.length ? rows[0].t : Date.now(), count: rows.length,
        note: `Online-Artikel, die GDELT zum Suchbegriff erfasst hat (höchstens 75, neueste zuerst); Überschriften und Quellenländer automatisch erfasst, ungeprüft${rows.length ? '' : ' – keine Treffer im Zeitraum'}`,
      };
    },
  },
  {
    id: 'gdelt.timeline',
    title: 'GDELT: Berichtsmenge zu einem Suchbegriff (Zeitreihe)',
    nominal: 'LIVE',
    ttlMs: 15 * 60e3,
    staleOkMs: 6 * 3600e3,
    unit: '% der von GDELT erfassten Artikel',
    sourceUrl: 'https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/',
    params: {
      q: { pattern: Q_PATTERN },
      timespan: { default: '7d', enum: ['24h', '3d', '7d'] },
    },
    async load(ctx, p) {
      const j = await docQuery(ctx, p, 'timelinevol');
      const data = j.timeline?.[0]?.data ?? [];
      const points = [];
      for (const d of data) { const t = parseStamp(d.date), v = Number(d.value); if (Number.isFinite(t) && Number.isFinite(v)) points.push([t, +v.toFixed(5)]); }
      points.sort((a, b) => a[0] - b[0]);
      // Spitzen: Werte deutlich über dem Median der Reihe (robust: Median + 3 × MAD und mindestens das Doppelte des Medians)
      const vals = points.map((x) => x[1]).sort((a, b) => a - b);
      const med = vals.length ? vals[Math.floor(vals.length / 2)] : null;
      const devs = vals.map((v) => Math.abs(v - med)).sort((a, b) => a - b);
      const mad = devs.length ? devs[Math.floor(devs.length / 2)] : null;
      const thr = med === null ? null : Math.max(med * 2, med + 3 * 1.4826 * mad);
      const spikes = thr === null || med <= 0 ? [] : points.filter((x) => x[1] > thr).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, v]) => ({ t, value: v, factor: +(v / med).toFixed(1) }));
      const last = points.at(-1);
      return {
        data: { series: [{ id: 'volume', title: `Berichtsmenge „${p.q}“`, titleEn: `Coverage volume "${p.q}"`, unit: '% der erfassten Artikel', points }] },
        dataTime: last ? last[0] : Date.now(), count: points.length,
        note: `Anteil der Artikel mit dem Suchbegriff an allen von GDELT im Zeitschritt erfassten Artikeln (automatisch erfasst)${points.length ? '' : ' – keine Treffer im Zeitraum'}`,
        extra: { query: p.q, median: med, spikeThreshold: thr === null ? null : +thr.toFixed(5), spikes, lastFactor: last && med > 0 ? +(last[1] / med).toFixed(1) : null,
          method: 'Spitze = Wert > max(2 × Median, Median + 3 × 1,4826 × MAD) der Reihe' },
      };
    },
  },
  {
    id: 'gdelt.events.latest',
    title: 'GDELT: neueste 15-Minuten-Ereignisdatei (je Land und verortete Ereignisse)',
    nominal: 'ESTIMATED',
    ttlMs: 10 * 60e3,
    refreshMs: 15 * 60e3,
    staleOkMs: 3 * 3600e3,
    sourceUrl: LASTUPDATE,
    params: { view: { default: 'countries', enum: ['countries', 'events', 'all'] } },
    async load(ctx, p) {
      const r = await loadLatest(ctx);
      const countries = r.countries.filter((c) => c.lon !== null);
      const data = p.view === 'events' ? { features: r.events } : p.view === 'all' ? { countries: r.countries, events: r.events } : { features: countries };
      return {
        data, dataTime: r.dataT,
        count: p.view === 'events' ? r.events.length : p.view === 'all' ? r.countries.length + r.events.length : countries.length,
        note: `${NOTE_AUTO}. Datei ${r.stamp}: ${r.stats.used} von ${r.stats.rows} kodierten Ereignissen ausgewertet (ohne Rückblicke älter als ${MAX_EVENT_AGE_DAYS} Tage, ohne Ereignisse ohne Länderzuordnung); Mittelwerte ungewichtet je Ereignis`,
        extra: { file: r.zipUrl, ...r.stats, countries: r.countries.length, events: r.events.length },
      };
    },
  },
];

const TONE_STOPS = [[-8, '#a11d14'], [-5, '#ff4d3d'], [-2.5, '#ffb020'], [0, '#c9d1d9'], [2.5, '#5fbf6b'], [6, '#2e9e4f']];
const QUAD_COLORS = { 'coop-verbal': '#4c8dff', 'coop-material': '#5fbf6b', 'conflict-verbal': '#ffb020', 'conflict-material': '#ff4d3d' };
const AUTO_DE = 'Automatisch aus Nachrichtentexten kodiert (GDELT), nicht redaktionell geprüft; Verortung und Zuordnung sind fehleranfällig.';
const AUTO_EN = 'Coded automatically from news texts (GDELT), not editorially verified; locations and attributions are error-prone.';

export const layers = [
  {
    id: 'gdelt-nachrichtenlage',
    cat: 'news',
    title: { de: 'Nachrichtenlage je Land (GDELT, 15 min)', en: 'News situation by country (GDELT, 15 min)' },
    desc: {
      de: `Je Land die Zahl der in der neuesten 15-Minuten-Datei der GDELT-Ereignisdatenbank kodierten Ereignisse (Kreisgröße) und die mittlere Tonalität der Berichte (Farbe). Punkt am Landesmittelpunkt. ${AUTO_DE} Die Werte beschreiben die Berichterstattung, nicht die tatsächliche Lage; Länder mit vielen englischsprachigen Medien sind überrepräsentiert.`,
      en: `Per country, the number of events coded in the latest 15-minute file of the GDELT event database (circle size) and the mean tone of the coverage (colour). Point at the country centre. ${AUTO_EN} The values describe media coverage, not the actual situation; countries with many English-language outlets are over-represented.`,
    },
    kind: 'points',
    dataset: 'gdelt.events.latest',
    params: { view: 'countries' },
    style: {
      shape: 'circle', opacity: 0.8,
      color: { field: 'tone', stops: TONE_STOPS },
      size: { field: 'events', stops: [[1, 3], [5, 5], [20, 8], [60, 12], [150, 17], [400, 24]] },
      label: { field: 'nameDe', max: 22, maxKm: 9000 },
    },
    legend: [
      { type: 'ramp', title: { de: 'Mittlere Tonalität der Berichte (GDELT AvgTone)', en: 'Mean tone of coverage (GDELT AvgTone)' }, stops: TONE_STOPS },
      { type: 'sizes', title: { de: 'Kodierte Ereignisse in 15 Minuten', en: 'Coded events in 15 minutes' }, items: [{ size: 5, de: '5', en: '5' }, { size: 12, de: '60', en: '60' }, { size: 24, de: '400+', en: '400+' }] },
    ],
    fields: [
      { key: 'events', de: 'Kodierte Ereignisse (15 min)', en: 'Coded events (15 min)', fmt: 'int' },
      { key: 'mentions', de: 'Erwähnungen', en: 'Mentions', fmt: 'int' },
      { key: 'tone', de: 'Mittlere Tonalität (−100 … +100, meist −10 … +10)', en: 'Mean tone (−100 … +100, mostly −10 … +10)', fmt: '0.00' },
      { key: 'goldstein', de: 'Mittlerer Goldstein-Wert (−10 Konflikt … +10 Kooperation)', en: 'Mean Goldstein score (−10 conflict … +10 cooperation)', fmt: '0.00' },
      { key: 'conflictShare', de: 'Anteil Konfliktereignisse', en: 'Share of conflict events', unit: '%', fmt: 'pct' },
      { key: 'coopShare', de: 'Anteil Kooperationsereignisse', en: 'Share of cooperation events', unit: '%', fmt: 'pct' },
      { key: 'materialConflict', de: 'Materielle Konfliktereignisse', en: 'Material conflict events', fmt: 'int' },
      { key: 'topEvent', de: 'Häufigste Ereignisart', en: 'Most frequent event type (German label)', fmt: 'text' },
      { key: 't', de: 'Stand der Datei', en: 'File time', fmt: 'datetime' },
      { key: 'url', de: 'Quelle: GDELT Project', en: 'Source: GDELT Project', fmt: 'url' },
    ],
    titleField: 'nameDe', linkField: 'url', timeField: 't',
    defaultOn: false,
  },
  {
    id: 'gdelt-ereignisse',
    cat: 'news',
    title: { de: 'Verortete Ereignismeldungen (GDELT)', en: 'Located event reports (GDELT)' },
    desc: {
      de: `Die bis zu ${MAX_EVENTS} meistgenannten Ereignisse der neuesten 15-Minuten-Datei, die GDELT einem Ort oder einer Region zugeordnet hat (Farbe = Konflikt/Kooperation, Größe = Erwähnungen). ${AUTO_DE} Der Punkt zeigt den von GDELT aus dem Text abgeleiteten Ort (bei „Region“ deren Mittelpunkt); der verlinkte Artikel ist die Quelle der Kodierung.`,
      en: `Up to ${MAX_EVENTS} most-mentioned events of the latest 15-minute file that GDELT assigned to a place or region (colour = conflict/cooperation, size = mentions). ${AUTO_EN} The point shows the location GDELT derived from the text (for "region": its centre); the linked article is the source of the coding.`,
    },
    kind: 'points',
    dataset: 'gdelt.events.latest',
    params: { view: 'events' },
    style: {
      shape: 'diamond', opacity: 0.85,
      color: { field: 'quad', map: QUAD_COLORS, default: '#c9d1d9' },
      size: { field: 'mentions', stops: [[1, 3.5], [5, 5], [10, 6.5], [30, 9], [100, 13]] },
    },
    legend: [
      { type: 'classes', title: { de: 'Ereignisklasse (CAMEO QuadClass)', en: 'Event class (CAMEO QuadClass)' }, items: [
        { color: QUAD_COLORS['conflict-material'], de: 'Materieller Konflikt', en: 'Material conflict' }, { color: QUAD_COLORS['conflict-verbal'], de: 'Verbaler Konflikt', en: 'Verbal conflict' },
        { color: QUAD_COLORS['coop-verbal'], de: 'Verbale Kooperation', en: 'Verbal cooperation' }, { color: QUAD_COLORS['coop-material'], de: 'Materielle Kooperation', en: 'Material cooperation' }] },
      { type: 'sizes', title: { de: 'Erwähnungen', en: 'Mentions' }, items: [{ size: 3.5, de: '1', en: '1' }, { size: 6.5, de: '10', en: '10' }, { size: 13, de: '100+', en: '100+' }] },
    ],
    fields: [
      { key: 'event', de: 'Ereignisart (CAMEO)', en: 'Event type (CAMEO, German label)', fmt: 'text' },
      { key: 'eventEn', de: 'Ereignisart (englisch)', en: 'Event type', fmt: 'text' },
      { key: 'quadDe', de: 'Ereignisklasse', en: 'Event class (German label)', fmt: 'text' },
      { key: 'place', de: 'Ort laut GDELT', en: 'Place according to GDELT', fmt: 'text' },
      { key: 'geoPrecision', de: 'Genauigkeit (place = Ort, region = Regionsmittelpunkt)', en: 'Precision (place / region centre)', fmt: 'text' },
      { key: 'day', de: 'Ereignistag laut GDELT', en: 'Event day according to GDELT', fmt: 'text' },
      { key: 't', de: 'Erfasst', en: 'Recorded', fmt: 'datetime' },
      { key: 'mentions', de: 'Erwähnungen', en: 'Mentions', fmt: 'int' },
      { key: 'articles', de: 'Artikel', en: 'Articles', fmt: 'int' },
      { key: 'goldstein', de: 'Goldstein-Wert (−10 … +10)', en: 'Goldstein score (−10 … +10)', fmt: '0.0' },
      { key: 'tone', de: 'Tonalität', en: 'Tone', fmt: '0.00' },
      { key: 'domain', de: 'Quelle (Domain)', en: 'Source (domain)', fmt: 'text' },
      { key: 'url', de: 'Artikel (Quelle der Kodierung)', en: 'Article (source of the coding)', fmt: 'url' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't',
    defaultOn: false,
  },
];
