// Smithsonian Institution — Global Volcanism Program (GVP): Holocene volcano catalogue, continuing eruptions (WFS),
// and the Smithsonian/USGS Weekly Volcanic Activity Report (RSS with georss points).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFeed, htmlToText, xmlText } from '../lib/parse.mjs';

export const source = {
  id: 'gvp',
  name: 'Smithsonian Global Volcanism Program (GVP)',
  homepage: 'https://volcano.si.edu/',
  license: 'nicht geprüft – Nutzungsbedingungen der Smithsonian Institution (Seite war automatisiert nicht abrufbar, HTTP 403); GVP verlangt Zitierung „Global Volcanism Program, Smithsonian Institution"',
  attribution: 'Global Volcanism Program, Smithsonian Institution (Volcanoes of the World; Weekly Volcanic Activity Report: Smithsonian / USGS)',
  categories: ['natural'],
  auth: 'none',
  spatial: 'Punkte (Vulkane), global',
  temporal: 'Katalog: Holozän (letzte ca. 12.000 Jahre); Ausbrüche tagesgenau; Wochenbericht wöchentlich',
  update: 'Wochenbericht donnerstags; Ausbruchsliste und Katalog unregelmäßig (Wochen bis Monate)',
  history: 'Ausbrüche ab 1960 über den WFS-Dienst, Katalog Holozän',
  limits: 'keine dokumentierten; GeoServer-WFS maßvoll abfragen',
  reliability: 'hoch (wissenschaftliche Referenzdatenbank); Wochenbericht vorläufig und nicht vollständig',
  hosts: { 'webservices.volcano.si.edu': { minIntervalMs: 2000, concurrency: 1 }, 'volcano.si.edu': { minIntervalMs: 2000, concurrency: 1 } },
};

const WFS = 'https://webservices.volcano.si.edu/geoserver/GVP-VOTW/ows?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json';
const volcanoUrl = (n) => `https://volcano.si.edu/volcano.cfm?vn=${n}`;

// country name → ISO3 via the Natural Earth table shipped with ATLAS (+ GVP spellings that differ)
const ALIAS = { 'dr congo': 'COD', 'cabo verde': 'CPV', turkiye: 'TUR', 'burma (myanmar)': 'MMR' };
let ISO = null;
function iso3Of(country) {
  if (!country) return null;
  if (!ISO) {
    ISO = new Map(Object.entries(ALIAS));
    const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web/public/data/countries.json');
    for (const f of JSON.parse(readFileSync(file, 'utf8')).features) {
      for (const k of ['name', 'nameLong', 'formal']) if (f.properties[k]) ISO.set(String(f.properties[k]).toLowerCase(), f.properties.iso3);
    }
  }
  const first = String(country).split(/ - |-(?=[A-Z])/)[0].trim().toLowerCase(); // "Chile-Argentina", "Japan - administered by Russia"
  return ISO.get(first) ?? null;
}

const yearText = (y) => (y == null ? null : y < 0 ? `${-y} v. Chr.` : `${y} n. Chr.`);
/** recency class of the last known eruption: 4 = since 2000, 3 = 1900–1999, 2 = 1500–1899, 1 = earlier (dated), 0 = undated */
const recency = (y) => (y == null ? 0 : y >= 2000 ? 4 : y >= 1900 ? 3 : y >= 1500 ? 2 : 1);
const ymd = (y, m, d) => (Number.isFinite(y) && y > 0 ? Date.UTC(y, m > 0 ? m - 1 : 0, d > 0 ? d : 1) : null);
const ymdText = (y, m, d) => (Number.isFinite(y) && y !== 0 ? `${y}${m > 0 ? '-' + String(m).padStart(2, '0') + (d > 0 ? '-' + String(d).padStart(2, '0') : '') : ''}` : null);

export const datasets = [
  {
    id: 'gvp.volcanoes',
    title: 'Vulkane des Holozäns (GVP Volcanoes of the World)',
    nominal: 'PERIODIC',
    ttlMs: 7 * 24 * 3600e3,
    unit: 'Jahr der letzten Eruption',
    sourceUrl: 'https://volcano.si.edu/volcanolist_holocene.cfm',
    async load(ctx) {
      const props = 'Volcano_Number,Volcano_Name,Primary_Volcano_Type,Last_Eruption_Year,Country,Region,Subregion,Latitude,Longitude,Elevation,Tectonic_Setting,Evidence_Category,Major_Rock_Type';
      const j = await ctx.fetchJson(`${WFS}&typeName=GVP-VOTW:Smithsonian_VOTW_Holocene_Volcanoes&propertyName=${props}`, { timeoutMs: 90_000 });
      const features = [];
      for (const f of j.features ?? []) {
        const p = f.properties ?? {};
        const lon = Number(p.Longitude ?? f.geometry?.coordinates?.[0]), lat = Number(p.Latitude ?? f.geometry?.coordinates?.[1]);
        if (!p.Volcano_Number || !Number.isFinite(lon) || !Number.isFinite(lat)) continue;
        const y = Number.isFinite(p.Last_Eruption_Year) ? p.Last_Eruption_Year : null;
        features.push({
          id: `v${p.Volcano_Number}`, lon: +lon.toFixed(4), lat: +lat.toFixed(4), title: p.Volcano_Name,
          type: p.Primary_Volcano_Type ?? null, lastEruption: y, lastEruptionText: yearText(y), recency: recency(y),
          evidence: p.Evidence_Category ?? null, country: p.Country ?? null, iso3: iso3Of(p.Country),
          region: p.Region ?? null, subregion: p.Subregion ?? null, elev: Number.isFinite(p.Elevation) ? p.Elevation : null,
          tectonic: p.Tectonic_Setting ?? null, rock: p.Major_Rock_Type ?? null, url: volcanoUrl(p.Volcano_Number),
        });
      }
      if (features.length < 500) throw new Error(`GVP-WFS lieferte nur ${features.length} Vulkane (erwartet > 1.000)`);
      return {
        data: { features }, dataTime: Date.parse(j.timeStamp) || Date.now(), count: features.length,
        note: 'Referenzkatalog; der Dienst weist keinen Katalogstand aus (dataTime = Abfragezeit des WFS). Jahr der letzten Eruption negativ = v. Chr.; ohne Angabe = undatiert.',
      };
    },
  },
  {
    id: 'gvp.eruptions',
    title: 'Laufende Vulkanausbrüche (GVP, „continuing eruptions")',
    nominal: 'PERIODIC',
    ttlMs: 12 * 3600e3,
    unit: 'VEI',
    sourceUrl: 'https://volcano.si.edu/gvp_currenteruptions.cfm',
    async load(ctx) {
      const j = await ctx.fetchJson(`${WFS}&typeName=GVP-VOTW:E3WebApp_Eruptions1960&CQL_FILTER=${encodeURIComponent("ContinuingEruption='True'")}`, { timeoutMs: 90_000 });
      const features = [];
      let confirmed = 0;
      for (const f of j.features ?? []) {
        const p = f.properties ?? {};
        const lon = Number(p.LongitudeDecimal ?? f.geometry?.coordinates?.[0]), lat = Number(p.LatitudeDecimal ?? f.geometry?.coordinates?.[1]);
        if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
        const start = ymd(p.StartDateYear, p.StartDateMonth, p.StartDateDay), last = ymd(p.EndDateYear, p.EndDateMonth, p.EndDateDay);
        if (last && last > confirmed) confirmed = last;
        features.push({
          id: `e${p.Activity_ID ?? p.VolcanoNumber}`, lon: +lon.toFixed(4), lat: +lat.toFixed(4), title: p.VolcanoName,
          t: start, startText: ymdText(p.StartDateYear, p.StartDateMonth, p.StartDateDay), confirmed: last,
          years: start && last ? +((last - start) / (365.25 * 86400e3)).toFixed(1) : null,
          vei: Number.isFinite(p.ExplosivityIndexMax) ? p.ExplosivityIndexMax : null, volcano: p.VolcanoNumber ?? null,
          url: p.VolcanoNumber ? volcanoUrl(p.VolcanoNumber) : null,
        });
      }
      features.sort((a, b) => (b.t ?? 0) - (a.t ?? 0));
      return {
        data: { features }, dataTime: confirmed || Date.parse(j.timeStamp) || Date.now(), count: features.length,
        note: `Ausbrüche, die GVP als andauernd führt; „confirmed" = Datum, bis zu dem die Aktivität bestätigt ist (Stand der Liste: ${confirmed ? new Date(confirmed).toISOString().slice(0, 10) : 'unbekannt'}). Kein Echtzeit-Monitoring.`,
      };
    },
  },
  {
    id: 'gvp.weekly',
    title: 'Wöchentlicher Vulkanaktivitätsbericht (Smithsonian / USGS)',
    nominal: 'PERIODIC',
    ttlMs: 6 * 3600e3,
    sourceUrl: 'https://volcano.si.edu/reports_weekly.cfm',
    async load(ctx) {
      const buf = await ctx.fetchBuffer('https://volcano.si.edu/news/WeeklyVolcanoRSS.xml', { timeoutMs: 60_000 });
      const head = buf.subarray(0, 200).toString('latin1');
      const enc = /encoding=["']([\w-]+)["']/i.exec(head)?.[1]?.toLowerCase() ?? 'utf-8';
      const feed = parseFeed(new TextDecoder(enc === 'iso-8859-1' ? 'latin1' : enc).decode(buf));
      const features = [];
      let newest = 0;
      for (const it of feed.items) {
        if (!Number.isFinite(it.lat) || !Number.isFinite(it.lon)) continue;
        // "Aira (Japan) - Report for 26 November-2 December 2026 - Continuing Eruptive Activity"
        const m = /^(.*?)\s*\((.*)\)\s+-\s+Report for\s+(.*)\s+-\s+(.*)$/.exec(it.title);
        const vn = /vn_(\d+)/.exec(it.id || it.link)?.[1] ?? null;
        if (it.time && it.time > newest) newest = it.time;
        const text = htmlToText(xmlText(it.node, 'description'));
        features.push({
          id: `w${vn ?? features.length}`, lon: +it.lon.toFixed(4), lat: +it.lat.toFixed(4), t: it.time,
          title: m?.[1] ?? it.title, country: m?.[2] ?? null, iso3: iso3Of(m?.[2]), period: m?.[3] ?? null,
          activity: m?.[4] ?? null, isNew: /new/i.test(m?.[4] ?? '') ? 1 : 0,
          summary: text.length > 1500 ? text.slice(0, 1500) + ' …' : text,
          url: vn ? `https://volcano.si.edu/reports_weekly.cfm#vn_${vn}` : it.link || null,
        });
      }
      if (!features.length) throw new Error('GVP-Wochenbericht enthält keine verorteten Einträge');
      return {
        data: { features, period: features[0].period }, dataTime: newest || Date.now(), count: features.length,
        note: `Berichtszeitraum: ${features[0].period ?? 'unbekannt'}. Vorläufige Meldungen ausgewählter Vulkane, keine vollständige Liste aller Ausbrüche.`,
      };
    },
  },
];

const REC = [['#6e7681', 'undatiert / nur Hinweise', 'undated / evidence only'], ['#8b949e', 'vor 1500', 'before 1500'], ['#ffd166', '1500–1899', '1500–1899'], ['#ffb020', '1900–1999', '1900–1999'], ['#ff4d3d', 'seit 2000', 'since 2000']];

export const layers = [
  {
    id: 'gvp-vulkane', cat: 'natural',
    title: { de: 'Vulkane des Holozäns', en: 'Holocene volcanoes' },
    desc: {
      de: 'Alle rund 1.200 Vulkane mit bekannter oder vermuteter Aktivität in den letzten ca. 12.000 Jahren (Katalog „Volcanoes of the World" des Smithsonian GVP), eingefärbt nach dem Zeitraum der letzten bekannten Eruption. Referenzdaten, kein Aktivitätsmonitoring.',
      en: 'All about 1,200 volcanoes with known or suspected activity in the last c. 12,000 years (Smithsonian GVP catalogue "Volcanoes of the World"), coloured by the period of the last known eruption. Reference data, not activity monitoring.',
    },
    kind: 'points', dataset: 'gvp.volcanoes',
    options: [{ key: 'minRecency', de: 'Letzte Eruption mindestens', en: 'Last eruption at least', type: 'select', default: 0, filter: { field: 'recency', op: '>=' },
      choices: [{ v: 0, de: 'alle', en: 'all' }, { v: 1, de: 'datiert', en: 'dated' }, { v: 2, de: 'seit 1500', en: 'since 1500' }, { v: 3, de: 'seit 1900', en: 'since 1900' }, { v: 4, de: 'seit 2000', en: 'since 2000' }] }],
    style: { shape: 'triangle', size: { field: 'recency', stops: [[0, 4], [4, 7]] }, color: { field: 'recency', map: Object.fromEntries(REC.map((c, i) => [i, c[0]])), default: '#6e7681' } },
    legend: { type: 'classes', title: { de: 'Letzte bekannte Eruption', en: 'Last known eruption' }, items: REC.map((c) => ({ color: c[0], de: c[1], en: c[2] })).reverse() },
    fields: [
      { key: 'type', de: 'Vulkantyp', en: 'Volcano type', fmt: 'text' },
      { key: 'lastEruptionText', de: 'Letzte Eruption', en: 'Last eruption', fmt: 'text' },
      { key: 'evidence', de: 'Nachweis', en: 'Evidence', fmt: 'text' },
      { key: 'country', de: 'Land', en: 'Country', fmt: 'text' },
      { key: 'subregion', de: 'Vulkanregion', en: 'Volcanic region', fmt: 'text' },
      { key: 'elev', de: 'Höhe', en: 'Elevation', unit: 'm', fmt: 'int' },
      { key: 'tectonic', de: 'Tektonisches Umfeld', en: 'Tectonic setting', fmt: 'text' },
      { key: 'rock', de: 'Hauptgestein', en: 'Major rock type', fmt: 'text' },
    ],
    titleField: 'title', linkField: 'url', defaultOn: false,
  },
  {
    id: 'gvp-eruptionen', cat: 'natural',
    title: { de: 'Laufende Vulkanausbrüche', en: 'Continuing volcanic eruptions' },
    desc: {
      de: 'Vulkane, deren Ausbruch das Smithsonian GVP als andauernd führt (Beginn, bestätigt bis, maximaler Vulkanexplosivitätsindex). Die Liste wird in größeren Abständen gepflegt – Stand siehe Datenzeit; kein Echtzeit-Monitoring.',
      en: 'Volcanoes whose eruption the Smithsonian GVP lists as continuing (start, confirmed until, maximum Volcanic Explosivity Index). The list is maintained at longer intervals – see data time; not real-time monitoring.',
    },
    kind: 'points', dataset: 'gvp.eruptions',
    style: { shape: 'star', size: { field: 'vei', stops: [[0, 7], [2, 9], [4, 13]] }, color: '#ff4d3d', label: { field: 'title' } },
    legend: { type: 'sizes', title: { de: 'Maximaler Explosivitätsindex (VEI)', en: 'Maximum explosivity index (VEI)' }, unit: 'VEI',
      items: [{ size: 7, de: 'VEI 0–1', en: 'VEI 0–1' }, { size: 9, de: 'VEI 2', en: 'VEI 2' }, { size: 13, de: 'VEI ≥ 4', en: 'VEI ≥ 4' }] },
    fields: [
      { key: 'startText', de: 'Beginn des Ausbruchs', en: 'Eruption start', fmt: 'text' },
      { key: 'confirmed', de: 'Aktivität bestätigt bis', en: 'Activity confirmed until', fmt: 'date' },
      { key: 'years', de: 'Dauer', en: 'Duration', unit: 'Jahre', fmt: '0.0' },
      { key: 'vei', de: 'Maximaler VEI', en: 'Maximum VEI', fmt: 'int' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
  {
    id: 'gvp-wochenbericht', cat: 'natural',
    title: { de: 'Vulkanaktivität – Wochenbericht', en: 'Volcanic activity – weekly report' },
    desc: {
      de: 'Vulkane aus dem aktuellen Weekly Volcanic Activity Report (Smithsonian GVP / USGS) mit Kurzbericht; neue Aktivität rot, andauernde bernsteinfarben. Vorläufige Meldungen ausgewählter Vulkane, keine vollständige Liste; erscheint donnerstags.',
      en: 'Volcanoes from the latest Weekly Volcanic Activity Report (Smithsonian GVP / USGS) with a short report; new activity red, continuing activity amber. Preliminary notices for selected volcanoes, not a complete list; published on Thursdays.',
    },
    kind: 'points', dataset: 'gvp.weekly',
    style: { shape: 'triangle', size: 9, color: { field: 'isNew', map: { 1: '#ff4d3d', 0: '#ffb020' }, default: '#ffb020' }, label: { field: 'title' } },
    legend: { type: 'classes', title: { de: 'Aktivität laut Wochenbericht', en: 'Activity per weekly report' },
      items: [{ color: '#ff4d3d', de: 'neue Aktivität', en: 'new activity' }, { color: '#ffb020', de: 'andauernde Aktivität', en: 'continuing activity' }] },
    fields: [
      { key: 'country', de: 'Land', en: 'Country', fmt: 'text' },
      { key: 'activity', de: 'Einstufung', en: 'Classification', fmt: 'text' },
      { key: 'period', de: 'Berichtszeitraum', en: 'Report period', fmt: 'text' },
      { key: 'summary', de: 'Bericht (englisch)', en: 'Report', fmt: 'text' },
      { key: 't', de: 'Veröffentlicht', en: 'Published', fmt: 'datetime' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
];
