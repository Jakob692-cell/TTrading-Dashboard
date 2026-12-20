// ReliefWeb (UN OCHA) – Katastrophenregister und neueste Lageberichte, ausschließlich über die öffentlichen RSS-Feeds.
// Die ReliefWeb-API (api.reliefweb.int/v2) verlangt einen vorab genehmigten "appname" (ohne: HTTP 400/403) und ist
// deshalb NICHT eingebunden. Aus den Feeds werden nur Titel, Datum, Link, betroffene Länder, GLIDE-Nummer und die
// meldende Organisation übernommen – keine Berichtstexte.
// Nutzungsbedingungen (https://reliefweb.int/terms-conditions): Inhalte für "personal, non-commercial use"; Quelle nennen.
//
// ACHTUNG (Stand 20.12.2026): Die Firewall von reliefweb.int beantwortet Anfragen, deren User-Agent das Wort "harvesting"
// enthält, mit HTTP 403 – das trifft die zentrale ATLAS-Kennung ("… no bulk harvesting"). Mit einer Kennung ohne dieses
// Wort liefern beide Feeds HTTP 200. Der Adapter verwendet bewusst die zentrale Kennung und meldet den Fehler ehrlich;
// behoben wird das durch eine Umformulierung der zentralen Kennung in server/lib/fetcher.mjs.
import { parseFeed, xmlText } from '../lib/parse.mjs';
import { countryInfo, countryByName } from './news-rss.mjs';

export const source = {
  id: 'reliefweb',
  name: 'ReliefWeb (UN OCHA)',
  homepage: 'https://reliefweb.int/',
  license: 'ReliefWeb-Nutzungsbedingungen: persönliche, nicht-kommerzielle Nutzung mit Quellenangabe; Rechte an Berichten bei den jeweiligen Organisationen. Übernommen werden nur Titel, Datum, Link und Länderzuordnung',
  attribution: 'ReliefWeb (https://reliefweb.int/), UN OCHA',
  categories: ['natural', 'news'],
  auth: 'none',
  spatial: 'global; Zuordnung auf Länderebene (betroffene Länder laut ReliefWeb)',
  temporal: 'Katastrophen: Ereignisbeginn (Tag); Berichte: Veröffentlichungszeit',
  update: 'Katastrophenregister unregelmäßig (Tage bis Wochen); Berichte laufend',
  history: 'jeweils die 20 neuesten Einträge des Feeds',
  limits: 'keine dokumentierten Kontingente für RSS; hier höchstens ein Abruf je Feed pro 30–60 Minuten',
  reliability: 'hoch (redaktionell gepflegtes Register der Vereinten Nationen); Länderzuordnung laut ReliefWeb, Punkt nur am Landesmittelpunkt',
  hosts: { 'reliefweb.int': { minIntervalMs: 2000, concurrency: 1 } },
};

/** GLIDE-Ereignisarten (https://glidenumber.net) */
const GLIDE = {
  FL: { de: 'Überschwemmung', en: 'Flood', kind: 'hydro' }, FF: { de: 'Sturzflut', en: 'Flash flood', kind: 'hydro' }, SS: { de: 'Sturmflut', en: 'Storm surge', kind: 'hydro' },
  TS: { de: 'Tsunami', en: 'Tsunami', kind: 'geo' }, EQ: { de: 'Erdbeben', en: 'Earthquake', kind: 'geo' }, VO: { de: 'Vulkanausbruch', en: 'Volcanic eruption', kind: 'geo' },
  LS: { de: 'Erdrutsch', en: 'Landslide', kind: 'geo' }, MS: { de: 'Schlammlawine', en: 'Mudslide', kind: 'geo' }, AV: { de: 'Lawine', en: 'Avalanche', kind: 'geo' },
  TC: { de: 'Tropischer Wirbelsturm', en: 'Tropical cyclone', kind: 'storm' }, EC: { de: 'Außertropischer Sturm', en: 'Extratropical cyclone', kind: 'storm' },
  ST: { de: 'Schweres Unwetter', en: 'Severe local storm', kind: 'storm' }, TO: { de: 'Tornado', en: 'Tornado', kind: 'storm' }, VW: { de: 'Sturm', en: 'Violent wind', kind: 'storm' },
  DR: { de: 'Dürre', en: 'Drought', kind: 'climate' }, HT: { de: 'Hitzewelle', en: 'Heat wave', kind: 'climate' }, CW: { de: 'Kältewelle', en: 'Cold wave', kind: 'climate' },
  ET: { de: 'Extremtemperatur', en: 'Extreme temperature', kind: 'climate' }, WF: { de: 'Wald-/Flächenbrand', en: 'Wildfire', kind: 'climate' }, FR: { de: 'Brand', en: 'Fire', kind: 'other' },
  EP: { de: 'Epidemie', en: 'Epidemic', kind: 'bio' }, IN: { de: 'Insektenplage', en: 'Insect infestation', kind: 'bio' },
  CE: { de: 'Komplexe Notlage', en: 'Complex emergency', kind: 'other' }, AC: { de: 'Technisches Unglück', en: 'Technological disaster', kind: 'other' }, OT: { de: 'Sonstiges', en: 'Other', kind: 'other' },
};
const KIND_COLOR = { hydro: '#4c8dff', geo: '#ff4d3d', storm: '#39c5cf', climate: '#ffb020', bio: '#b07cff', other: '#c9d1d9' };
const GLIDE_RE = /^([A-Z]{2})-\d{4}-\d{6}-([A-Z]{3})$/;

async function fetchRss(ctx, url) {
  let xml;
  try {
    xml = await ctx.fetchText(url, { timeoutMs: 25_000, headers: { Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.5' } });
  } catch (e) {
    if (e?.status === 403) {
      const err = new Error('ReliefWeb lehnt die Anfrage ab (HTTP 403). Bekannte Ursache: die Firewall von reliefweb.int sperrt User-Agent-Kennungen mit dem Wort „harvesting“ (zentrale ATLAS-Kennung) – siehe Kommentar in reliefweb.mjs');
      err.status = 403;
      throw err;
    }
    throw e;
  }
  const feed = parseFeed(xml);
  if (!feed.items.length) throw new Error('ReliefWeb-Feed ohne Einträge oder nicht lesbar');
  return feed;
}

/** Länder aus den <category>-Elementen, die im Feld "(Affected) country/countries" der Beschreibung genannt sind */
function countriesOf(it) {
  const html = xmlText(it.node, 'description');
  const tag = /<div class="tag country">\s*[^:<]*:\s*([^<]*)<\/div>/i.exec(html)?.[1] ?? '';
  const out = [], unknown = [];
  for (const c of it.categories) {
    if (GLIDE_RE.test(c) || !tag.includes(c)) continue;
    const iso3 = countryByName(c);
    if (iso3 && countryInfo(iso3)) { if (!out.includes(iso3)) out.push(iso3); } else unknown.push(c);
  }
  const sourceOrg = /<div class="tag source">\s*[^:<]*:\s*([^<]*)<\/div>/i.exec(html)?.[1]?.replace(/\s+/g, ' ').trim() || null;
  return { iso3s: out, unknown, sourceOrg };
}

export const datasets = [
  {
    id: 'reliefweb.disasters',
    title: 'ReliefWeb: Katastrophenregister (neueste Einträge)',
    nominal: 'PERIODIC',
    ttlMs: 60 * 60e3,
    staleOkMs: 7 * 24 * 3600e3,
    sourceUrl: 'https://reliefweb.int/disasters/rss.xml',
    async load(ctx) {
      const feed = await fetchRss(ctx, 'https://reliefweb.int/disasters/rss.xml');
      const features = [];
      let disasters = 0, noCountry = 0, newest = 0;
      for (const it of feed.items) {
        const title = it.title.replace(/\s+/g, ' ').trim();
        const url = /^https:\/\/reliefweb\.int\//.test(it.link) ? it.link : null;
        if (!title || !url || !Number.isFinite(it.time)) continue;
        disasters++;
        newest = Math.max(newest, it.time);
        const glide = it.categories.find((c) => GLIDE_RE.test(c)) ?? null;
        const g = glide ? GLIDE[GLIDE_RE.exec(glide)[1]] : null;
        const m = /^(.*?):\s*(.*?)\s+-\s+[A-Z][a-z]{2} \d{4}$/.exec(title);          // "Iraq: Flash Floods - Nov 2026"
        const { iso3s, unknown } = countriesOf(it);
        const common = {
          t: it.time, title, type: m?.[2] ?? null, typeDe: g?.de ?? null, kind: g?.kind ?? 'other', glide, countries: iso3s.length, url,
          source: 'ReliefWeb (UN OCHA)', geoPrecision: 'country',
        };
        if (!iso3s.length) { noCountry++; features.push({ id: glide ?? url, ...common, iso3: null, country: unknown.join(', ') || null, lon: null, lat: null, geoPrecision: null }); continue; }
        for (const iso3 of iso3s) {
          const c = countryInfo(iso3);
          features.push({ id: `${glide ?? url}:${iso3}`, ...common, iso3, country: c.nameDe, countryEn: c.name, lon: +c.lon.toFixed(4), lat: +c.lat.toFixed(4) });
        }
      }
      if (!disasters) throw new Error('ReliefWeb-Katastrophenfeed: keine auswertbaren Einträge');
      return {
        data: { features }, dataTime: newest, count: features.length,
        note: `${disasters} neueste Katastrophen laut ReliefWeb (ein Punkt je betroffenem Land am Landesmittelpunkt, nicht am Ort des Ereignisses); Datum = Ereignisbeginn laut Register${noCountry ? `; ${noCountry} ohne Länderzuordnung` : ''}`,
        extra: { disasters, withoutCountry: noCountry },
      };
    },
  },
  {
    id: 'reliefweb.updates',
    title: 'ReliefWeb: neueste Lageberichte und Meldungen',
    nominal: 'LIVE',
    ttlMs: 30 * 60e3,
    staleOkMs: 24 * 3600e3,
    sourceUrl: 'https://reliefweb.int/updates/rss.xml',
    async load(ctx) {
      const feed = await fetchRss(ctx, 'https://reliefweb.int/updates/rss.xml');
      const features = [];
      let reports = 0, located = 0, newest = 0;
      for (const it of feed.items) {
        const title = it.title.replace(/\s+/g, ' ').trim();
        const url = /^https:\/\/reliefweb\.int\//.test(it.link) ? it.link : null;
        if (!title || !url || !Number.isFinite(it.time)) continue;
        reports++;
        newest = Math.max(newest, it.time);
        const { iso3s, unknown, sourceOrg } = countriesOf(it);
        const c = iso3s.length ? countryInfo(iso3s[0]) : null;       // ReliefWeb nennt das Hauptland zuerst
        if (c) located++;
        features.push({
          id: url, t: it.time, title, org: sourceOrg, source: 'ReliefWeb (UN OCHA)', url,
          iso3: c ? iso3s[0] : null, countries: iso3s, country: c ? c.nameDe : unknown.join(', ') || null, countryEn: c ? c.name : null,
          lon: c ? +c.lon.toFixed(4) : null, lat: c ? +c.lat.toFixed(4) : null, geoPrecision: c ? 'country' : null,
        });
      }
      if (!reports) throw new Error('ReliefWeb-Berichtsfeed: keine auswertbaren Einträge');
      features.sort((a, b) => b.t - a.t);
      return {
        data: { features }, dataTime: newest, count: features.length,
        note: `${reports} neueste Berichte auf ReliefWeb, ${located} mit Länderzuordnung laut ReliefWeb (Punkt am Landesmittelpunkt); nur Titel, Organisation, Zeit und Link`,
        extra: { reports, located },
      };
    },
  },
];

export const layers = [
  {
    id: 'reliefweb-katastrophen',
    cat: 'natural',
    title: { de: 'Katastrophenregister (ReliefWeb)', en: 'Disaster register (ReliefWeb)' },
    desc: {
      de: 'Die 20 neuesten Einträge im Katastrophenregister von ReliefWeb (UN OCHA): Überschwemmungen, Erdbeben, Dürren, Epidemien u. a. Ein Punkt je betroffenem Land am Landesmittelpunkt – nicht am Ort des Ereignisses. Das Register wird redaktionell gepflegt und oft erst Tage bis Wochen nach Ereignisbeginn ergänzt; das Datum ist der Ereignisbeginn.',
      en: 'The 20 most recent entries in the ReliefWeb (UN OCHA) disaster register: floods, earthquakes, droughts, epidemics etc. One point per affected country at the country centre – not at the scene of the event. The register is editorially maintained and often updated days to weeks after onset; the date is the onset of the event.',
    },
    kind: 'points',
    dataset: 'reliefweb.disasters',
    style: { shape: 'triangle', size: 7, opacity: 0.9, color: { field: 'kind', map: KIND_COLOR, default: '#c9d1d9' }, label: { field: 'title', max: 30, maxKm: 7000 } },
    legend: { type: 'classes', title: { de: 'Art der Katastrophe (GLIDE)', en: 'Disaster type (GLIDE)' }, items: [
      { color: KIND_COLOR.hydro, de: 'Überschwemmung, Sturzflut', en: 'Flood, flash flood' }, { color: KIND_COLOR.geo, de: 'Erdbeben, Vulkan, Erdrutsch, Tsunami', en: 'Earthquake, volcano, landslide, tsunami' },
      { color: KIND_COLOR.storm, de: 'Sturm, Wirbelsturm', en: 'Storm, cyclone' }, { color: KIND_COLOR.climate, de: 'Dürre, Hitze, Kälte, Brand', en: 'Drought, heat, cold, wildfire' },
      { color: KIND_COLOR.bio, de: 'Epidemie, Insektenplage', en: 'Epidemic, insect infestation' }, { color: KIND_COLOR.other, de: 'Sonstiges', en: 'Other' }] },
    fields: [
      { key: 'typeDe', de: 'Art', en: 'Type (German label)', fmt: 'text' },
      { key: 'type', de: 'Art laut ReliefWeb', en: 'Type according to ReliefWeb', fmt: 'text' },
      { key: 'country', de: 'Betroffenes Land', en: 'Affected country (German name)', fmt: 'text' },
      { key: 'countries', de: 'Betroffene Länder insgesamt', en: 'Affected countries in total', fmt: 'int' },
      { key: 't', de: 'Ereignisbeginn laut Register', en: 'Onset according to the register', fmt: 'date' },
      { key: 'glide', de: 'GLIDE-Nummer', en: 'GLIDE number', fmt: 'text' },
      { key: 'geoPrecision', de: 'Genauigkeit der Verortung', en: 'Location precision', fmt: 'text' },
      { key: 'source', de: 'Quelle', en: 'Source', fmt: 'text' },
      { key: 'url', de: 'Eintrag bei ReliefWeb', en: 'Entry on ReliefWeb', fmt: 'url' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't',
    defaultOn: false,
  },
  {
    id: 'reliefweb-berichte',
    cat: 'news',
    title: { de: 'Humanitäre Lageberichte (ReliefWeb)', en: 'Humanitarian situation reports (ReliefWeb)' },
    desc: {
      de: 'Die 20 neuesten Berichte und Meldungen humanitärer Organisationen auf ReliefWeb (UN OCHA). Punkt am Mittelpunkt des Landes, dem ReliefWeb den Bericht zuordnet – nicht am Ort des Geschehens. Angezeigt werden nur Titel, Organisation, Zeit und Link zum Original.',
      en: 'The 20 most recent reports and updates by humanitarian organisations on ReliefWeb (UN OCHA). Point at the centre of the country ReliefWeb assigns the report to – not at the scene. Only title, organisation, time and link to the original are shown.',
    },
    kind: 'points',
    dataset: 'reliefweb.updates',
    style: { shape: 'square', size: 5, opacity: 0.9, color: '#39c5cf', label: { field: 'title', max: 30, maxKm: 5000 }, fade: { field: 't', overMs: 3 * 24 * 3600e3, min: 0.4 } },
    legend: { type: 'classes', title: { de: 'ReliefWeb', en: 'ReliefWeb' }, items: [{ color: '#39c5cf', de: 'Bericht (Punkt am Landesmittelpunkt)', en: 'Report (point at country centre)' }] },
    fields: [
      { key: 'org', de: 'Organisation', en: 'Organisation', fmt: 'text' },
      { key: 'country', de: 'Land laut ReliefWeb', en: 'Country according to ReliefWeb (German name)', fmt: 'text' },
      { key: 't', de: 'Veröffentlicht', en: 'Published', fmt: 'datetime' },
      { key: 'geoPrecision', de: 'Genauigkeit der Verortung', en: 'Location precision', fmt: 'text' },
      { key: 'source', de: 'Quelle', en: 'Source', fmt: 'text' },
      { key: 'url', de: 'Bericht bei ReliefWeb', en: 'Report on ReliefWeb', fmt: 'url' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't',
    defaultOn: false,
  },
];
