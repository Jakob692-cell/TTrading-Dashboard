// Amtliche Reise- und Sicherheitshinweise je Land.
//
// GEPRÜFT (20.12.2026):
//  • Auswärtiges Amt, Open-Data-Schnittstelle (https://www.auswaertiges-amt.de/opendata/travelwarning): aus dieser Umgebung
//    NICHT erreichbar – die Website leitet auf eine JavaScript-Prüfung um ("Enodia Verification", HTTP 400); auch die Seite
//    mit den Nutzungsbedingungen war so nicht lesbar. Eine Bot-Prüfung zu umgehen ist nicht zulässig, daher wurde KEIN
//    Datensatz aa.travelwarnings angelegt (nichts, was nicht live gelaufen ist, wird als funktionierend ausgegeben).
//  • U.S. Department of State, Travel Advisories: offizieller RSS-Feed, mit der zentralen ATLAS-Kennung erreichbar (HTTP 200).
//    Je Ziel: Stufe 1–4, Datum, Link. Werke der US-Bundesregierung sind gemeinfrei (17 U.S.C. § 105); die Copyright-Seite
//    und robots.txt von travel.state.gov ließen sich nicht abrufen (HTTP 403 der Cloudflare-Schutzschicht) – der
//    Lizenzhinweis ist deshalb nicht live gegengelesen.
// Übernommen werden nur Ziel, Stufe, Datum und Link – KEINE Hinweistexte. Die Stufen sind die Einschätzung der US-Regierung
// für US-Bürger, keine Bewertung von ATLAS.
import { parseFeed, xmlText, xmlChildren } from '../lib/parse.mjs';
import { countryInfo, countryByName } from './news-rss.mjs';

export const source = {
  id: 'usgov-travel',
  name: 'U.S. Department of State – Travel Advisories',
  homepage: 'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html',
  license: 'Werk der US-Bundesregierung, gemeinfrei (17 U.S.C. § 105); Quellenangabe erbeten. Lizenzseite nicht live abrufbar (HTTP 403) – nicht gegengelesen',
  attribution: 'U.S. Department of State, Bureau of Consular Affairs (travel.state.gov)',
  categories: ['geopolitics'],
  auth: 'none',
  spatial: 'global, je Land/Gebiet (eine Stufe je Ziel; Teilgebiete mit abweichender Stufe stehen nur im Originaltext)',
  temporal: 'Stand je Hinweis (Tagesdatum)',
  update: 'unregelmäßig, bei Neubewertung; hier alle 6 Stunden geprüft',
  history: 'nur der jeweils aktuelle Hinweis je Ziel',
  limits: 'keine dokumentierten Kontingente; ein Abruf (ca. 0,6 MB) alle 6 Stunden',
  reliability: 'amtliche Einschätzung einer Regierung (USA) für ihre Staatsangehörigen – politisch geprägt, nicht neutral; Zuordnung zum Land über den ISO-Code im Link',
  hosts: { 'travel.state.gov': { minIntervalMs: 5000, concurrency: 1 } },
};

const FEED = 'https://travel.state.gov/_res/rss/TAsTWs.xml';
const LEVEL_DE = { 1: 'Übliche Vorsicht', 2: 'Erhöhte Vorsicht', 3: 'Reise überdenken', 4: 'Nicht reisen' };
const LEVEL_EN = { 1: 'Exercise normal precautions', 2: 'Exercise increased caution', 3: 'Reconsider travel', 4: 'Do not travel' };
/** Sonderkennungen im Link, die kein ISO-Code sind */
const LINK_CODES = { XGZ: 'PSE', XWB: 'PSE', XKS: 'XKX' };
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

/** "Fri, 18 Dec 2026" (ohne Uhrzeit) → 00:00 UTC dieses Tages */
function parseDay(s) {
  const m = /(\d{1,2})\s+([A-Z][a-z]{2})\s+(\d{4})/.exec(String(s ?? ''));
  return m && MONTHS[m[2]] !== undefined ? Date.UTC(+m[3], MONTHS[m[2]], +m[1]) : NaN;
}

export const datasets = [{
  id: 'usgov-travel.advisories',
  title: 'Reisehinweise der US-Regierung je Land (Stufe 1–4)',
  nominal: 'PERIODIC',
  ttlMs: 6 * 3600e3,
  staleOkMs: 14 * 24 * 3600e3,
  sourceUrl: FEED,
  async load(ctx) {
    const xml = await ctx.fetchText(FEED, { timeoutMs: 40_000, maxBytes: 8e6, headers: { Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.5' } });
    const feed = parseFeed(xml);
    const features = [];
    let total = 0, mismatch = 0, newest = 0;
    for (const it of feed.items) {
      const m = /^(.*?)\s+-\s+Level\s+([1-4])\s*:\s*(.*)$/.exec(it.title.replace(/\s+/g, ' ').trim());
      const url = /^https:\/\/travel\.state\.gov\//.test(it.link) ? it.link : null;
      const t = parseDay(xmlText(it.node, 'pubDate'));
      if (!m || !url || !Number.isFinite(t)) continue;
      const destination = m[1].replace(/\s+Travel Advisory$/i, '').trim(), level = +m[2];
      // Stufe zusätzlich gegen das maschinenlesbare Feld prüfen
      const cat = xmlChildren(it.node, 'category').find((c) => c.attrs?.domain === 'Threat-Level')?.text ?? '';
      const catLevel = /Level\s+([1-4])/.exec(cat)?.[1];
      if (catLevel && +catLevel !== level) { mismatch++; continue; }
      total++; newest = Math.max(newest, t);
      // Land: ISO-Code im Link ("destination.tto.html"), gegengeprüft mit dem Namen im Titel
      const code = /destination\.([a-z]{3})\.html/.exec(url)?.[1]?.toUpperCase() ?? null;
      const byLink = code ? (LINK_CODES[code] ?? (countryInfo(code) ? code : null)) : null;
      const byName = countryByName(destination);
      let iso3 = byLink ?? byName;
      if (byLink && byName && byLink !== byName && !LINK_CODES[code]) { iso3 = null; mismatch++; }
      const c = iso3 ? countryInfo(iso3) : null;
      features.push({
        id: `usgov:${code ?? destination}`, t, title: `${destination}: Stufe ${level} – ${LEVEL_DE[level]}`, titleEn: `${destination}: Level ${level} – ${LEVEL_EN[level]}`,
        destination, level, levelDe: LEVEL_DE[level], levelEn: LEVEL_EN[level], iso3: c ? iso3 : null, country: c ? c.nameDe : null,
        lon: c ? +c.lon.toFixed(4) : null, lat: c ? +c.lat.toFixed(4) : null, url, source: 'U.S. Department of State',
      });
    }
    if (!total) throw new Error('travel.state.gov: Feed ohne auswertbare Reisehinweise');
    // dasselbe Ziel doppelt im Feed (alte und neue Adresse): nur den neuesten Hinweis behalten
    const latest = new Map();
    for (const f of features) { const k = f.destination.toLowerCase(), o = latest.get(k); if (!o || f.t > o.t || (f.t === o.t && /destination\.[a-z]{3}\.html/.test(f.url))) latest.set(k, f); }
    const dropped = features.length - latest.size;
    features.length = 0; features.push(...latest.values());
    features.sort((a, b) => b.level - a.level || b.t - a.t);
    const lv = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const f of features) lv[f.level]++;
    const unlocated = features.filter((f) => f.lon === null).length;
    return {
      data: { features }, dataTime: newest, count: features.length,
      note: `Einschätzung der US-Regierung für US-Bürger: ${lv[4]} Ziele Stufe 4 (nicht reisen), ${lv[3]} Stufe 3, ${lv[2]} Stufe 2, ${lv[1]} Stufe 1; ${unlocated} ohne Länderzuordnung. Nur Stufe, Datum und Link – Teilgebiete mit anderer Stufe stehen im Original. Stand = neuester Hinweis`,
      extra: { levels: lv, unlocated, inconsistent: mismatch, duplicatesDropped: dropped },
    };
  },
}];

const LEVEL_STOPS = [[1, '#5fbf6b'], [2, '#ffb020'], [3, '#ff7a1a'], [4, '#ff4d3d']];
export const layers = [{
  id: 'usgov-reisehinweise',
  cat: 'geopolitics',
  title: { de: 'Reisehinweise der US-Regierung (Stufe 1–4)', en: 'U.S. government travel advisories (level 1–4)' },
  desc: {
    de: 'Stufe des aktuellen Reisehinweises des US-Außenministeriums je Land (1 = übliche Vorsicht … 4 = nicht reisen), Punkt am Landesmittelpunkt. Das ist die Einschätzung der US-Regierung für ihre Staatsangehörigen – politisch geprägt und keine neutrale Lagebewertung; innerhalb eines Landes können Teilgebiete eine andere Stufe haben (siehe Originaltext über den Link). Angezeigt werden nur Stufe, Datum und Link. Reisewarnungen des Auswärtigen Amts sind nicht eingebunden (Schnittstelle aus dieser Umgebung nicht prüfbar).',
    en: 'Level of the current U.S. Department of State travel advisory per country (1 = normal precautions … 4 = do not travel), point at the country centre. This is the U.S. government\'s assessment for its own citizens – politically shaped, not a neutral situation assessment; parts of a country may carry a different level (see the original via the link). Only level, date and link are shown. German Federal Foreign Office travel warnings are not included (interface could not be verified from this environment).',
  },
  kind: 'points',
  dataset: 'usgov-travel.advisories',
  options: [
    { key: 'minLevel', de: 'Mindeststufe', en: 'Minimum level', type: 'range', min: 1, max: 4, step: 1, default: 2, filter: { field: 'level', op: '>=' } },
  ],
  style: { shape: 'hex', opacity: 0.85, color: { field: 'level', stops: LEVEL_STOPS }, size: { field: 'level', stops: [[1, 4], [2, 5.5], [3, 7.5], [4, 10]] }, label: { field: 'destination', max: 22, maxKm: 6000 } },
  legend: { type: 'classes', title: { de: 'Stufe laut US-Außenministerium', en: 'Level according to the U.S. Department of State' }, items: [
    { color: '#ff4d3d', de: '4 – Nicht reisen', en: '4 – Do not travel' }, { color: '#ff7a1a', de: '3 – Reise überdenken', en: '3 – Reconsider travel' },
    { color: '#ffb020', de: '2 – Erhöhte Vorsicht', en: '2 – Exercise increased caution' }, { color: '#5fbf6b', de: '1 – Übliche Vorsicht', en: '1 – Exercise normal precautions' }] },
  fields: [
    { key: 'level', de: 'Stufe (1–4)', en: 'Level (1–4)', fmt: 'int' },
    { key: 'levelDe', de: 'Bedeutung', en: 'Meaning (German)', fmt: 'text' },
    { key: 'levelEn', de: 'Bedeutung (englisch, Original)', en: 'Meaning (original)', fmt: 'text' },
    { key: 't', de: 'Stand des Hinweises', en: 'Advisory date', fmt: 'date' },
    { key: 'source', de: 'Quelle', en: 'Source', fmt: 'text' },
    { key: 'url', de: 'Originalhinweis (travel.state.gov)', en: 'Original advisory (travel.state.gov)', fmt: 'url' },
  ],
  titleField: 'title', linkField: 'url', timeField: 't',
  defaultOn: false,
}];
