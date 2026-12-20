// WHO Disease Outbreak News (DON) – amtliche Ausbruchsmeldungen der Weltgesundheitsorganisation.
// Öffentliche OData-Schnittstelle der WHO-Website (schlüssellos). Mit $select werden nur Titel, Datum und Kennung
// abgerufen (ohne $select liefert die Schnittstelle die vollständigen Berichtstexte – die werden hier nicht geladen).
// Lizenz: WHO-Veröffentlichungen stehen unter CC BY-NC-SA 3.0 IGO (https://www.who.int/about/policies/publishing/copyright);
// übernommen werden nur Titel, Veröffentlichungsdatum und Link zum Original.
// Die Länderzuordnung wird konservativ aus dem Titel gelesen ("<Krankheit> - <Land>[, <Land> and <Land>]"); regionale
// und weltweite Meldungen ("Global", "WHO African Region", "Multi-country") bleiben ohne Kartenpunkt.
import { countryInfo, countryByName } from './news-rss.mjs';

export const source = {
  id: 'who',
  name: 'WHO – Disease Outbreak News',
  homepage: 'https://www.who.int/emergencies/disease-outbreak-news',
  license: 'CC BY-NC-SA 3.0 IGO (WHO-Veröffentlichungen; nicht-kommerziell, Namensnennung); übernommen werden nur Titel, Datum und Link',
  attribution: 'World Health Organization (WHO), Disease Outbreak News',
  categories: ['news'],
  auth: 'none',
  spatial: 'global; Zuordnung auf Länderebene aus dem Titel der Meldung',
  temporal: 'einzelne Meldungen (etwa 1–2 pro Woche)',
  update: 'unregelmäßig, bei neuen Ausbruchsmeldungen',
  history: 'die 60 neuesten Meldungen (über ein Jahr)',
  limits: 'keine dokumentierten Kontingente; hier höchstens ein Abruf pro Stunde',
  reliability: 'hoch (amtliche Meldungen der WHO); Länderzuordnung hier automatisch aus dem Titel, Punkt nur am Landesmittelpunkt',
  hosts: { 'www.who.int': { minIntervalMs: 2000, concurrency: 1 } },
};

const API = 'https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDate%20desc&$top=60&$select=Title,OverrideTitle,UseOverrideTitle,PublicationDate,LastModified,UrlName,DonId';
const ITEM_URL = 'https://www.who.int/emergencies/disease-outbreak-news/item/';
let MEMO = null;   // {t, promise} – alle Zeitfenster (days) teilen sich einen Abruf

/**
 * Länder aus dem Titel: erster Trenner (Bindestrich, Gedankenstrich oder Komma), hinter dem ALLE Teile
 * ("A, B and C", "A & B") exakt als Ländernamen bekannt sind. Sonst keine Zuordnung.
 * @returns {{iso3s: string[], region: string|null}}
 */
export function countriesFromTitle(title) {
  const seps = [...title.matchAll(/\s*[-–—]\s*|,\s+/g)];
  for (const m of seps) {
    const tail = title.slice(m.index + m[0].length).trim();
    if (!tail || tail.length > 160) continue;
    const iso3s = resolveList(tail);
    if (iso3s) return { iso3s: [...new Set(iso3s)], region: null };
  }
  // ohne Land: Bezeichnung hinter dem letzten abgesetzten Trenner als Regionsangabe ("Global", "WHO African Region", "Multi-country")
  const last = [...title.matchAll(/\s[-–—]\s|[-–—]\s|,\s/g)].at(-1);
  const region = last ? title.slice(last.index + last[0].length).trim() : null;
  return { iso3s: [], region: region && region.length <= 80 && !/^\d+$/.test(region) ? region : null };
}
const oneCountry = (s) => { const x = countryByName(s.replace(/^(?:and|&)\s+/i, '').replace(/^the\s+/i, '').trim()); return x && countryInfo(x) ? x : null; };
/** "A", "A and B", "A, B and C", "A & B" → ISO-Codes, wenn JEDER Teil ein bekannter Ländername ist; sonst null */
function resolveList(tail) {
  const whole = oneCountry(tail);
  if (whole) return [whole];
  const out = [];
  for (const part of tail.split(/\s*,\s*/)) {
    if (!part) return null;
    const a = oneCountry(part);
    if (a) { out.push(a); continue; }
    const subs = part.split(/\s+(?:&|and)\s+/);
    if (subs.length < 2) return null;
    for (const x of subs) { const b = oneCountry(x); if (!b) return null; out.push(b); }
  }
  return out.length && out.length <= 10 ? out : null;
}

function loadAll(ctx) {
  const now = Date.now();
  if (MEMO && now - MEMO.t < 20 * 60e3) return MEMO.promise;
  const promise = (async () => {
    const j = await ctx.fetchJson(API, { timeoutMs: 30_000, headers: { Accept: 'application/json' } });
    if (!Array.isArray(j?.value)) throw new Error('WHO-Schnittstelle: unerwartete Antwort (kein "value"-Feld)');
    const items = [];
    for (const v of j.value) {
      const title = String((v.UseOverrideTitle && v.OverrideTitle) || v.Title || '').replace(/\s+/g, ' ').trim();
      const t = Date.parse(v.PublicationDate);
      if (!title || !Number.isFinite(t) || !v.UrlName) continue;
      const modified = Date.parse(v.LastModified);
      items.push({ don: v.DonId || v.UrlName, title, t, modified: Number.isFinite(modified) ? modified : null, url: ITEM_URL + encodeURIComponent(v.UrlName), ...countriesFromTitle(title) });
    }
    if (!items.length) throw new Error('WHO-Schnittstelle: keine auswertbaren Meldungen');
    items.sort((a, b) => b.t - a.t);
    return items;
  })();
  MEMO = { t: now, promise };
  promise.catch(() => { if (MEMO?.promise === promise) MEMO = null; });
  return promise;
}

export const datasets = [{
  id: 'who.don',
  title: 'WHO-Ausbruchsmeldungen (Disease Outbreak News)',
  nominal: 'PERIODIC',
  ttlMs: 60 * 60e3,
  staleOkMs: 7 * 24 * 3600e3,
  sourceUrl: 'https://www.who.int/emergencies/disease-outbreak-news',
  params: { days: { default: '90', enum: ['30', '90', '180', '365'] } },
  async load(ctx, p) {
    const items = await loadAll(ctx);
    const since = Date.now() - +p.days * 86400e3;
    const features = [];
    let reports = 0, located = 0;
    for (const it of items) {
      if (it.t < since) continue;
      reports++;
      const common = { t: it.t, title: it.title, don: it.don, url: it.url, source: 'WHO Disease Outbreak News', countries: it.iso3s };
      if (!it.iso3s.length) { features.push({ id: it.don, ...common, iso3: null, country: it.region, lon: null, lat: null, geoPrecision: null }); continue; }
      located++;
      for (const iso3 of it.iso3s) {
        const c = countryInfo(iso3);
        features.push({ id: `${it.don}:${iso3}`, ...common, iso3, country: c.nameDe, countryEn: c.name, lon: +c.lon.toFixed(4), lat: +c.lat.toFixed(4), geoPrecision: 'country' });
      }
    }
    return {
      data: { features }, dataTime: items[0].t, count: features.length,
      note: `${reports} WHO-Ausbruchsmeldungen der letzten ${p.days} Tage, davon ${located} mit Land im Titel (Punkt am Landesmittelpunkt, automatisch aus dem Titel zugeordnet); regionale/weltweite Meldungen ohne Kartenpunkt. Stand = neueste Meldung`,
      extra: { reports, located, withoutCountry: reports - located, newestTitle: items[0].title },
    };
  },
}];

export const layers = [{
  id: 'who-ausbrueche',
  cat: 'news',
  title: { de: 'WHO-Ausbruchsmeldungen', en: 'WHO disease outbreak news' },
  desc: {
    de: 'Amtliche Ausbruchsmeldungen der Weltgesundheitsorganisation (Disease Outbreak News). Ein Punkt je im Titel genanntem Land am Landesmittelpunkt – die Zuordnung erfolgt automatisch aus dem Titel und zeigt nicht den Ort des Ausbruchs. Regionale und weltweite Meldungen erscheinen nicht auf der Karte. Angezeigt werden nur Titel, Datum und Link zum Bericht der WHO.',
    en: 'Official outbreak notices of the World Health Organization (Disease Outbreak News). One point per country named in the title, placed at the country centre – assigned automatically from the title, not the location of the outbreak. Regional and global notices are not shown on the map. Only title, date and link to the WHO report are shown.',
  },
  kind: 'points',
  dataset: 'who.don',
  params: { days: '90' },
  options: [
    { key: 'days', de: 'Zeitraum', en: 'Period', type: 'select', param: true, default: '90',
      choices: [{ v: '30', de: '30 Tage', en: '30 days' }, { v: '90', de: '90 Tage', en: '90 days' }, { v: '180', de: '180 Tage', en: '180 days' }, { v: '365', de: '1 Jahr', en: '1 year' }] },
  ],
  style: { shape: 'cross', size: 7, opacity: 0.95, color: '#ff4d3d', label: { field: 'title', max: 32, maxKm: 7000 }, fade: { field: 't', overMs: 90 * 24 * 3600e3, min: 0.4 }, pulse: { field: 't', withinMs: 3 * 24 * 3600e3 } },
  legend: { type: 'classes', title: { de: 'WHO Disease Outbreak News', en: 'WHO Disease Outbreak News' }, items: [{ color: '#ff4d3d', de: 'Ausbruchsmeldung (Punkt am Landesmittelpunkt)', en: 'Outbreak notice (point at country centre)' }] },
  fields: [
    { key: 'country', de: 'Land (aus dem Titel)', en: 'Country (from the title, German name)', fmt: 'text' },
    { key: 't', de: 'Veröffentlicht', en: 'Published', fmt: 'datetime' },
    { key: 'don', de: 'Kennung', en: 'Identifier', fmt: 'text' },
    { key: 'geoPrecision', de: 'Genauigkeit der Verortung', en: 'Location precision', fmt: 'text' },
    { key: 'source', de: 'Quelle', en: 'Source', fmt: 'text' },
    { key: 'url', de: 'Bericht der WHO', en: 'WHO report', fmt: 'url' },
  ],
  titleField: 'title', linkField: 'url', timeField: 't',
  defaultOn: false,
}];
