// ORION intents: each one answers a kind of question from the datasets ATLAS already integrates. An answer is built
// from templates around values of a dataset envelope – with that envelope's source, status, data time and unit.
// Nothing is estimated, filled in or generated; when a source does not answer, the answer says so.
import { getData, getJson, ApiError } from '../app/api';
import type { Envelope, Feature, LayerSpec, Meta } from '../app/types';
import { useStore } from '../app/store';
import { countryAt, countryByIso, loadPlaces, type Place } from '../globe/reference';
import * as Astronomy from 'astronomy-engine';
import { engineOrNull } from '../globe/engine';
import { loadAnomalies, useAnomalies, type Anomaly } from '../app/events';
import { num, si, utcDate, utcDateTime, utcTime, age, coord, statusLabel } from '../app/format';
import { vocab } from '../app/vocab';
import { ANOM_COLOR } from '../ui/Anomalies';
import { loadIndicators, loadSeries, latestOf, rankIn, medianAt, fmtInd, yearStats, lastObsYear, ABSOLUTE, type Ind } from '../features/indicators';
import { km, nkey, norm, restWords, type CI, type Parsed } from './parse';
import { seriesFeature, seriesLatest, type CountrySeriesData, type SeriesCountry } from '../layers/renderers/choropleth';

// ---- answer model -----------------------------------------------------------------------------------------------
export interface Src { name: string; url?: string | null; status?: string | null; fetchedAt?: number | null; dataTime?: number | null; license?: string | null; stale?: boolean; error?: string | null;
  /** set for a reference source, e.g. "Vergleichszeitraum" with its period: not current data, so it does not decide how current an answer is */
  role?: string | null; period?: string | null }
/** label of a reference role as the event engine records it (German) in the current language */
export const roleLabel = (r: string) => ({ Vergleichszeitraum: ['Vergleichszeitraum', 'reference period'], Vergleichsreihe: ['Vergleichsreihe', 'reference series'], Vorauswahl: ['Vorauswahl', 'pre-selection'] } as Record<string, [string, string]>)[r]?.[de() ? 0 : 1] ?? r;
export interface Row { key: string; n?: number; title: string; sub?: string; value?: string; color?: string; lon?: number | null; lat?: number | null; url?: string | null; ask?: string; pick?: () => void }
export interface Act { label: string; run: () => void }
export interface Mark { lon: number; lat: number; label: string; color: string; pick?: () => void }
export type Focus = { lon: number; lat: number; height: number } | { bounds: [number, number, number, number] };
export interface Answer {
  intent: string; title: string; lines: string[]; rows?: Row[]; more?: number; acts?: Act[];
  sources: Src[]; method: string; caveat?: string; error?: boolean;
  marks?: Mark[]; focus?: Focus | null; layers?: { id: string; opts?: Record<string, any> }[];
}
export interface Intent { id: string; desc: string; kw: [RegExp, number][]; bonus?: (p: Parsed) => number; run: (p: Parsed) => Promise<Answer> }

// ---- helpers ----------------------------------------------------------------------------------------------------
const de = () => useStore.getState().lang === 'de';
const T = (d: string, e: string) => (de() ? d : e);
const st = () => useStore.getState();
export const srcOf = (m: Meta): Src => ({ name: m.sourceName, url: m.sourceUrl, status: m.status, fetchedAt: m.fetchedAt, dataTime: m.dataTime, license: m.license, stale: m.stale, error: m.error });
const when = (t: number | null | undefined) => (t ? `${utcDateTime(t)} (${age(t)})` : '–');
const fly = (lon: number, lat: number, height: number) => engineOrNull()?.flyTo({ lon, lat, height, duration: 1.8 });
const pickFeature = (layerId: string, f: Feature, meta: Meta | undefined, height: number) => () => {
  if (Number.isFinite(f.lon) && Number.isFinite(f.lat)) fly(f.lon!, f.lat!, height);
  if (st().catalog.some((c) => c.id === layerId)) st().select({ kind: 'feature', layerId, feature: f, meta });
};
const errText = (e: any) => (e instanceof ApiError ? e.message : String(e?.message ?? e));
const fail = (intent: string, title: string, what: string, e: any): Answer => ({
  intent, title, error: true, lines: [T(`${what} antwortet derzeit nicht – ohne diese Daten gibt ORION keine Antwort.`, `${what} is not answering at the moment – without these data ORION gives no answer.`)],
  sources: [{ name: what, status: 'UNAVAILABLE', error: errText(e) }], method: T('Abfrage des Datensatzes über den lokalen ATLAS-Server', 'Query of the dataset through the local ATLAS server'),
});
const PALETTE = ['#39c5cf', '#ffb547', '#ff6b5a', '#8fd18a', '#b99cff', '#6fb7ff', '#ffd166', '#f78fb3'];
function number(rows: Row[], max = 10): Mark[] {
  const marks: Mark[] = [];
  let n = 0;
  for (const r of rows) {
    if (n >= max || !Number.isFinite(r.lon) || !Number.isFinite(r.lat)) continue;
    r.n = ++n;
    marks.push({ lon: r.lon!, lat: r.lat!, label: String(n), color: r.color ?? PALETTE[0], pick: r.pick });
  }
  return marks;
}
/** camera target for a set of marks: their bounds, or one point */
function focusOn(marks: { lon: number; lat: number }[], single = 2_500_000): Focus | null {
  if (!marks.length) return null;
  if (marks.length === 1) return { lon: marks[0].lon, lat: marks[0].lat, height: single };
  let w = 180, s = 90, e = -180, n = -90;
  for (const m of marks) { w = Math.min(w, m.lon); e = Math.max(e, m.lon); s = Math.min(s, m.lat); n = Math.max(n, m.lat); }
  if (e - w > 160 || n - s > 110) return { lon: marks[0].lon, lat: marks[0].lat, height: 1.6e7 };
  const pad = Math.max(1.5, (e - w) * 0.15, (n - s) * 0.15);
  return { bounds: [Math.max(-180, w - pad), Math.max(-85, s - pad), Math.min(180, e + pad), Math.min(85, n + pad)] };
}
function inCountry(c: CI, lon: number, lat: number): boolean {
  const [w, s, e, n] = c.bbox;
  if (lon < w - 0.01 || lon > e + 0.01 || lat < s - 0.01 || lat > n + 0.01) return false;
  return countryAt(lon, lat)?.iso3 === c.props.iso3;
}
const cname = (c: CI) => (de() ? c.props.nameDe : c.props.name);
const pname = (p: Place) => (de() && p.nameDe ? p.nameDe : p.name);
const placeHeight = (p: Place) => (p.pop > 3e6 ? 90_000 : p.pop > 5e5 ? 60_000 : 35_000);
/** region filter from the parsed question: a place with radius, a country, or nothing (world) */
interface Region { label: string; test: (lon: number, lat: number, f?: any) => boolean; center?: { lon: number; lat: number }; method: string }
function region(p: Parsed, defRadius: number, titleField?: string): Region | null {
  if (p.place) {
    const r = p.radius ?? defRadius, pl = p.place;
    return { label: T(`im Umkreis von ${num(r)} km um ${pname(pl)}`, `within ${num(r)} km of ${pname(pl)}`), center: { lon: pl.lon, lat: pl.lat }, test: (lon, lat) => km(pl.lat, pl.lon, lat, lon) <= r, method: T(`Großkreisabstand ≤ ${num(r)} km vom Ortsmittelpunkt (Natural Earth)`, `great-circle distance ≤ ${num(r)} km from the place centre (Natural Earth)`) };
  }
  const c = p.countries[0];
  if (c) {
    const names = [c.props.name, c.props.nameLong].filter(Boolean).map((s) => (s as string).toLowerCase());
    return {
      label: T(`in ${cname(c)}`, `in ${cname(c)}`),
      center: { lon: c.props.lx, lat: c.props.ly },
      test: (lon, lat, f) => inCountry(c, lon, lat) || (!!titleField && typeof f?.[titleField] === 'string' && names.some((n) => f[titleField].toLowerCase().includes(n))),
      method: titleField ? T('Ort im Staatsgebiet (Natural Earth 1:50 Mio.) oder Ortsangabe der Quelle nennt den Staat', 'location inside the country (Natural Earth 1:50m) or the source\'s place text names the country') : T('Ort im Staatsgebiet (Natural Earth 1:50 Mio., an Küsten ungenau)', 'location inside the country (Natural Earth 1:50m, imprecise at coasts)'),
    };
  }
  return null;
}

// ---- earthquakes --------------------------------------------------------------------------------------------------
const MAG_COLOR = (m: number) => (m >= 7 ? '#ff4d3d' : m >= 6 ? '#ff8a5c' : m >= 5 ? '#ffb547' : '#ffd166');
async function quakes(p: Parsed): Promise<Answer> {
  const reg = region(p, 300, 'title');
  const lim = p.limit ?? 8;
  let env: Envelope<any>, label: string, feedMin: string | null = null, win = p.win;
  try {
    if (win === 'year' || p.year) {
      const y = p.year ?? new Date().getUTCFullYear(), minmag = Math.max(5, p.minmag ?? 6);
      env = await getData('usgs.quakes.query', { start: `${y}-01-01`, end: y === new Date().getUTCFullYear() ? utcDate(Date.now() + 86400e3) : `${y + 1}-01-01`, minmag: String(minmag) });
      label = T(`im Jahr ${y} ab M ${num(minmag, 1)}`, `in ${y}, M ${num(minmag, 1)}+`);
      win = 'year';
    } else {
      win = win ?? (reg ? 'month' : 'week');
      const want = p.minmag ?? (reg ? 2.5 : win === 'hour' ? 1 : win === 'day' ? 2.5 : 4.5);
      feedMin = want >= 4.5 ? '4.5' : want >= 2.5 || win === 'month' ? '2.5' : want >= 1 ? '1.0' : 'all';
      env = await getData('usgs.quakes', { window: win, minmag: feedMin });
      const span = { hour: T('in der letzten Stunde', 'in the last hour'), day: T('in den letzten 24 Stunden', 'in the last 24 hours'), week: T('in den letzten 7 Tagen', 'in the last 7 days'), month: T('in den letzten 30 Tagen', 'in the last 30 days') }[win];
      label = `${span} ${T('ab', 'from')} M ${num(Math.max(want, +feedMin || 0), 1)}`;
    }
  } catch (e) { return fail('quakes', T('Erdbeben', 'Earthquakes'), 'USGS', e); }
  const minmag = p.minmag ?? 0;
  let list: any[] = env.data.features.filter((f: any) => Number.isFinite(f.mag) && f.mag >= minmag && (!reg || reg.test(f.lon, f.lat, f)));
  list = p.newest ? list.sort((a, b) => b.t - a.t) : list.sort((a, b) => b.mag - a.mag || b.t - a.t);
  const where = reg ? reg.label : T('weltweit', 'worldwide');
  const top = list[0];
  const lines = [list.length
    ? T(`Der USGS-Katalog verzeichnet ${where} ${label} ${num(list.length)} Erdbeben. Das stärkste: M ${num(top.mag, 1)} ${top.title ? `(${top.title})` : ''} am ${utcDateTime(top.t)}, Herdtiefe ${num(top.depth, 0)} km.`,
      `The USGS catalogue lists ${num(list.length)} earthquakes ${where} ${label}. The strongest: M ${num(top.mag, 1)} ${top.title ? `(${top.title})` : ''} on ${utcDateTime(top.t)}, depth ${num(top.depth, 0)} km.`)
    : T(`Im USGS-Katalog gibt es ${where} ${label} kein Erdbeben${minmag ? ` ab M ${num(minmag, 1)}` : ''}.`, `The USGS catalogue has no earthquake ${where} ${label}${minmag ? ` of M ${num(minmag, 1)} or more` : ''}.`)];
  if (p.newest && list.length) lines.push(T('Sortiert nach Zeit, das jüngste zuerst.', 'Sorted by time, most recent first.'));
  const rows: Row[] = list.slice(0, lim).map((f) => ({
    key: f.id, title: `M ${num(f.mag, 1)} · ${f.title ?? '–'}`, color: MAG_COLOR(f.mag), lon: f.lon, lat: f.lat, url: f.url,
    sub: [`${T('Tiefe', 'depth')} ${num(f.depth, 0)} km`, when(f.t), f.alert ? `PAGER ${vocab(f.alert[0].toUpperCase() + f.alert.slice(1), de() ? 'de' : 'en')}` : '', f.tsunami ? T('Tsunami-Hinweis der USGS', 'USGS tsunami flag') : ''].filter(Boolean).join(' · '),
    pick: pickFeature('earthquakes', f, env.meta, 900_000),
  }));
  const marks = number(rows);
  return {
    intent: 'quakes', title: T(`Erdbeben ${where}`, `Earthquakes ${where}`), lines, rows, more: Math.max(0, list.length - rows.length),
    sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 1_800_000) ?? (reg?.center ? { ...reg.center, height: 2_500_000 } : null),
    layers: win !== 'year' && feedMin ? [{ id: 'earthquakes', opts: { window: win, minmag: feedMin } }] : [],
    method: T(`USGS-Echtzeitkatalog (${win === 'year' ? 'FDSN-Abfrage' : `Feed ${win}/${feedMin}`}), gefiltert ${reg ? `nach Region – ${reg.method}` : 'weltweit'}${minmag ? `, ab M ${num(minmag, 1)}` : ''}; sortiert nach ${p.newest ? 'Zeit' : 'Magnitude'}`,
      `USGS real-time catalogue (${win === 'year' ? 'FDSN query' : `feed ${win}/${feedMin}`}), filtered ${reg ? `by region – ${reg.method}` : 'worldwide'}${minmag ? `, M ${num(minmag, 1)}+` : ''}; sorted by ${p.newest ? 'time' : 'magnitude'}`),
    caveat: T('Außerhalb der USA ist der Katalog meist erst ab M 4,5 vollständig; Magnituden und Orte können nachträglich revidiert werden.', 'Outside the USA the catalogue is usually complete only from M 4.5; magnitudes and locations may be revised.'),
  };
}

// ---- event engine findings ----------------------------------------------------------------------------------------
const CAT_RX: [RegExp, string][] = [[/schiff|meerenge|shipping|maritim|hafen|kanal|chokepoint|strait/, 'maritime'], [/erdbeben|beben|quake|natur|seism/, 'natural'], [/weltraum|kp|geomagnet|space|sonne|solar/, 'space'], [/luft|umwelt|pegel|wasser|air|water|environment/, 'environment'], [/wirtschaft|econom|markt|market|handel|trade/, 'economy'], [/wetter|weather|sturm|storm/, 'weather']];
async function anomalies(p: Parsed): Promise<Answer> {
  await loadAnomalies();
  const { list, detectors, error } = useAnomalies.getState();
  if (error) return fail('anomalies', T('Auffälligkeiten', 'Findings'), 'ATLAS Event Engine', error);
  const cat = CAT_RX.find(([rx]) => rx.test(p.n))?.[1] ?? null;
  const all = /\b(alle|beendet|abgeschlossen|all|ended|closed)\b/.test(p.n);
  const reg = region(p, 500);
  let l = list.filter((a) => (all || a.active) && (!cat || a.category === cat));
  if (reg) l = l.filter((a) => (a.lat !== null && a.lon !== null && reg.test(a.lon, a.lat)) || (!!p.countries[0] && a.iso3 === p.countries[0].props.iso3));
  l.sort((a, b) => b.relevance - a.relevance || b.lastSeen - a.lastSeen);
  const lim = p.limit ?? 8;
  const t = (a: Anomaly) => (de() ? a.title : a.titleEn ?? a.title);
  const byCat = new Map<string, number>();
  for (const a of l) byCat.set(a.category, (byCat.get(a.category) ?? 0) + 1);
  const CAT: Record<string, [string, string]> = { natural: ['Naturereignis', 'natural event'], maritime: ['Schifffahrt', 'shipping'], space: ['Weltraumwetter', 'space weather'], environment: ['Umwelt', 'environment'], economy: ['Wirtschaft', 'economy'], weather: ['Wetter', 'weather'] };
  const lines = [l.length
    ? T(`Die Event Engine führt ${reg ? reg.label + ' ' : ''}${num(l.length)} ${all ? '' : 'offene '}Befunde der letzten 14 Tage (${[...byCat].map(([k, v]) => `${CAT[k]?.[0] ?? k}: ${v}`).join(', ')}).`,
      `The event engine lists ${num(l.length)} ${all ? '' : 'open '}findings of the last 14 days${reg ? ' ' + reg.label : ''} (${[...byCat].map(([k, v]) => `${CAT[k]?.[1] ?? k}: ${v}`).join(', ')}).`)
    : T(`Keine ${all ? '' : 'offenen '}Befunde${cat ? ` der Kategorie „${CAT[cat][0]}“` : ''}${reg ? ' ' + reg.label : ''} in den letzten 14 Tagen.`, `No ${all ? '' : 'open '}findings${cat ? ` in the category "${CAT[cat][1]}"` : ''}${reg ? ' ' + reg.label : ''} in the last 14 days.`)];
  if (l[0]) { const a = l[0]; lines.push(T(`Höchste Relevanz: ${t(a)}${a.deviation ? ` – ${a.deviation.de}` : ''}.`, `Highest relevance: ${t(a)}${a.deviation ? ` – ${a.deviation.en}` : ''}.`)); }
  const rows: Row[] = l.slice(0, lim).map((a) => ({
    key: a.id, title: t(a), color: ANOM_COLOR[a.category] ?? '#ffb547', lon: a.lon, lat: a.lat,
    sub: [de() ? a.region : a.regionEn ?? a.region, a.deviation ? (de() ? a.deviation.de : a.deviation.en) : '', a.quality ? `${T('Datenqualität', 'data quality')}: ${de() ? a.quality.de : a.quality.en}` : '', `${T('zuletzt', 'last seen')} ${age(a.lastSeen)}`].filter(Boolean).join(' · '),
    pick: () => { if (a.lon !== null && a.lat !== null) fly(a.lon, a.lat, 1_200_000); st().openWin('events'); },
  }));
  const marks = number(rows);
  const seen = new Set<string>(), sources: Src[] = [{ name: 'ATLAS Event Engine', status: detectors.every((d) => d.ok !== false) ? 'LIVE' : 'DELAYED', fetchedAt: Math.max(0, ...detectors.map((d) => d.lastRun ?? 0)) || null }];
  // a comparison-period source (role set, e.g. "Vergleichszeitraum") is historical data by definition; findings stored
  // before its status was recorded carry none
  for (const a of l.slice(0, lim)) for (const s of a.sources ?? []) if (s.name && !seen.has(s.name)) { seen.add(s.name); sources.push({ name: s.name, url: s.url, status: s.status ?? ((s as any).role ? 'HISTORICAL' : undefined), fetchedAt: s.fetchedAt, dataTime: s.dataTime, license: s.license, role: (s as any).role ?? null, period: (s as any).period ?? null }); }
  return {
    intent: 'anomalies', title: T('Auffälligkeiten (Event Engine)', 'Findings (event engine)'), lines, rows, more: Math.max(0, l.length - rows.length), sources, marks, focus: focusOn(marks, 2_000_000),
    layers: [{ id: 'atlas-auffaelligkeiten' }],
    method: T(`${detectors.length} Prüfregeln vergleichen Live-Daten mit dokumentierter Vergleichsbasis; Sortierung nach Relevanz${cat ? `, Kategorie ${CAT[cat][0]}` : ''}${reg ? `, Region: ${reg.method}` : ''}`, `${detectors.length} detectors compare live data with a documented baseline; sorted by relevance${cat ? `, category ${CAT[cat][1]}` : ''}${reg ? `, region: ${reg.method}` : ''}`),
    caveat: T('Ein Befund ist eine statistische Abweichung, keine Bewertung und kein Hinweis auf Ursachen.', 'A finding is a statistical departure, not an assessment and no statement about causes.'),
  };
}

// ---- GDACS alerts -------------------------------------------------------------------------------------------------
const GD_TYPE: [RegExp, string][] = [[/wirbelsturm|zyklon|hurrikan|taifun|cyclone|hurricane|typhoon|tropisch/, 'TC'], [/flut|uberschwemm|hochwasser|flood/, 'FL'], [/durre|trocken|drought/, 'DR'], [/vulkan|volcan/, 'VO'], [/waldbrand|wildfire|buschfeuer|bushfire/, 'WF'], [/erdbeben|beben|quake/, 'EQ'], [/tsunami/, 'TS']];
const ALERT_COLOR: Record<string, string> = { Red: '#ff4d3d', Orange: '#ff9f1c', Green: '#3ddc97' };
async function alerts(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('gdacs.events'); } catch (e) { return fail('alerts', T('Katastrophenwarnungen', 'Disaster alerts'), 'GDACS', e); }
  const type = GD_TYPE.find(([rx]) => rx.test(p.n))?.[1] ?? null;
  const minSev = /\b(rot|rote|red)\b/.test(p.n) ? 3 : /\b(orange|ernst|schwer|serious|severe)\b/.test(p.n) ? 2 : 1;
  const all = /\b(alle|beendet|vergangen|all|ended|past)\b/.test(p.n);
  const reg = region(p, 500, 'country');
  let l: any[] = env.data.features.filter((g: any) => (all || g.current) && (!type || g.type === type) && g.sev >= minSev && (!reg || reg.test(g.lon, g.lat, g) || (!!p.countries[0] && g.iso3 === p.countries[0].props.iso3)));
  l.sort((a, b) => b.sev - a.sev || (b.tMod ?? b.t) - (a.tMod ?? a.t));
  const cnt = (s: number) => l.filter((g) => g.sev === s).length;
  const lines = [l.length
    ? T(`GDACS meldet ${reg ? reg.label + ' ' : ''}${num(l.length)} ${all ? '' : 'laufende '}Ereignisse${type ? ` (${l[0].typeTitle})` : ''}: rot ${cnt(3)}, orange ${cnt(2)}, grün ${cnt(1)}.`, `GDACS reports ${num(l.length)} ${all ? '' : 'current '}events${reg ? ' ' + reg.label : ''}${type ? ` (${type})` : ''}: red ${cnt(3)}, orange ${cnt(2)}, green ${cnt(1)}.`)
    : T(`GDACS meldet derzeit ${reg ? reg.label + ' ' : ''}kein ${all ? '' : 'laufendes '}Ereignis${minSev > 1 ? ` ab Stufe ${minSev === 3 ? 'Rot' : 'Orange'}` : ''}${type ? ' dieser Art' : ''}.`, `GDACS currently reports no ${all ? '' : 'current '}event${minSev > 1 ? ` at level ${minSev === 3 ? 'red' : 'orange'} or above` : ''}${type ? ' of this type' : ''}${reg ? ' ' + reg.label : ''}.`),
    T('Die Warnstufe schätzt die zu erwartenden humanitären Folgen (Modell aus Stärke, Bevölkerung, Verwundbarkeit), nicht die Stärke des Ereignisses selbst.', 'The alert level estimates the expected humanitarian impact (model of magnitude, population, vulnerability), not the strength of the event itself.')];
  const rows: Row[] = l.slice(0, p.limit ?? 8).map((g) => ({
    key: g.id, title: g.title, color: ALERT_COLOR[g.alert] ?? '#ffd166', lon: g.lon, lat: g.lat, url: g.url,
    sub: [g.typeTitle, `${T('Stufe', 'level')} ${vocab(g.alert, de() ? 'de' : 'en')}`, g.country, g.severity, `${T('seit', 'since')} ${utcDate(g.t)}`, `${T('Meldung', 'update')} ${age(g.tMod ?? g.t)}`].filter(Boolean).join(' · '),
    pick: pickFeature('gdacs-alerts', g, env.meta, 1_500_000),
  }));
  const marks = number(rows);
  return {
    intent: 'alerts', title: T('Katastrophenwarnungen (GDACS)', 'Disaster alerts (GDACS)'), lines, rows, more: Math.max(0, l.length - rows.length), sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 2_000_000),
    layers: [{ id: 'gdacs-alerts', opts: { current: !all } }],
    method: T(`GDACS-Ereignisliste${type ? `, Art ${type}` : ''}${minSev > 1 ? `, ab Stufe ${minSev === 3 ? 'Rot' : 'Orange'}` : ''}${all ? '' : ', nur laufende'}${reg ? `, Region: ${reg.method}` : ''}; sortiert nach Stufe und letzter Meldung`, `GDACS event list${type ? `, type ${type}` : ''}${minSev > 1 ? `, level ${minSev === 3 ? 'red' : 'orange'}+` : ''}${all ? '' : ', current only'}${reg ? `, region: ${reg.method}` : ''}; sorted by level and last update`),
  };
}

// ---- DWD warnings (Germany) ----------------------------------------------------------------------------------------
function inFlatRing(x: number, y: number, r: number[]): boolean {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside; }
  return inside;
}
const inWarn = (w: any, lon: number, lat: number) => (w.polygons ?? []).some((poly: number[][]) => poly[0] && inFlatRing(lon, lat, poly[0]) && !poly.slice(1).some((h) => inFlatRing(lon, lat, h)));
const LVL_COLOR = ['#8b98a7', '#ffeb3b', '#fb8c00', '#e53935', '#880e4f'];
async function dwd(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('dwd.warnings', { level: 'gemeinden' }); } catch (e) { return fail('dwd', T('Wetterwarnungen Deutschland', 'Weather warnings Germany'), 'DWD', e); }
  const pl = p.place && countryAt(p.place.lon, p.place.lat)?.iso3 === 'DEU' ? p.place : null;
  let l: any[] = env.data.features;
  if (pl) l = l.filter((w) => inWarn(w, pl.lon, pl.lat));
  const now = Date.now();
  const active = l.filter((w) => !w.expires || w.expires > now);
  const groups = new Map<string, { ev: string; level: number; n: number; w: any; from: number; to: number }>();
  for (const w of active) {
    const k = `${w.event}|${w.level}`, g = groups.get(k);
    if (g) { g.n++; g.from = Math.min(g.from, w.t); g.to = Math.max(g.to, w.expires ?? 0); } else groups.set(k, { ev: w.event, level: w.level, n: 1, w, from: w.t, to: w.expires ?? 0 });
  }
  const gl = [...groups.values()].sort((a, b) => b.level - a.level || b.n - a.n);
  const where = pl ? T(`für ${pname(pl)}`, `for ${pname(pl)}`) : T('in Deutschland', 'in Germany');
  const lines = [gl.length
    ? T(`Der Deutsche Wetterdienst hat ${where} ${num(active.length)} gültige Warnungen ausgegeben (höchste Stufe ${gl[0].level} von 4: ${gl[0].ev.toLowerCase()}).`, `The German weather service (DWD) has ${num(active.length)} valid warnings ${where} (highest level ${gl[0].level} of 4: ${gl[0].ev.toLowerCase()}).`)
    : T(`Für ${pl ? pname(pl) : 'Deutschland'} liegt derzeit keine gültige amtliche Warnung des DWD vor.`, `There is currently no valid official DWD warning for ${pl ? pname(pl) : 'Germany'}.`)];
  if (pl && active[0]?.instruction) lines.push(String(active[0].instruction).split('\n').filter(Boolean).slice(0, 2).join(' '));
  const rows: Row[] = gl.slice(0, p.limit ?? 8).map((g) => ({
    key: g.ev + g.level, title: `${g.ev} · ${T('Stufe', 'level')} ${g.level}`, color: LVL_COLOR[g.level] ?? '#ffd166',
    value: pl ? undefined : `${num(g.n)} ${T(g.n === 1 ? 'Gebiet' : 'Gebiete', g.n === 1 ? 'area' : 'areas')}`,
    sub: `${T('gültig', 'valid')} ${utcDateTime(g.from)} – ${g.to ? utcDateTime(g.to) : T('offen', 'open')}${g.w.altMin ? ` · ${T('oberhalb', 'above')} ${num(g.w.altMin)} m` : ''}`,
  }));
  return {
    intent: 'dwd', title: T('Amtliche Wetterwarnungen (DWD)', 'Official weather warnings (DWD)'), lines, rows, more: Math.max(0, gl.length - rows.length), sources: [srcOf(env.meta)],
    focus: pl ? { lon: pl.lon, lat: pl.lat, height: 400_000 } : { lon: 10.4, lat: 51.2, height: 1_600_000 }, layers: [{ id: 'dwd-warnungen' }],
    method: T(`DWD-Warnungen auf Gemeindeebene${pl ? ', Ortsmittelpunkt im Warngebiet (Punkt-in-Polygon)' : ', zusammengefasst nach Ereignis und Stufe'}; abgelaufene Warnungen ausgelassen`, `DWD warnings at municipality level${pl ? ', place centre inside the warning area (point in polygon)' : ', grouped by event and level'}; expired warnings left out`),
    caveat: pl ? T('Geprüft wird der Ortsmittelpunkt; Warnungen für andere Ortsteile sind möglich.', 'Only the place centre is checked; other parts of the place may be warned.') : undefined,
  };
}

// ---- water levels (PEGELONLINE) ---------------------------------------------------------------------------------
async function gauges(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('pegelonline.levels'); } catch (e) { return fail('gauges', T('Wasserstände', 'Water levels'), 'PEGELONLINE', e); }
  const all: any[] = env.data.features;
  const waters = new Map<string, string>(), stations = new Map<string, any>();
  for (const g of all) { if (g.water) waters.set(nkey(g.water), g.water); if (g.title) stations.set(nkey(g.title), g); }
  const toks = p.ktoks;
  let water: string | null = null, station: any = null;
  for (let len = 3; len >= 1 && !water; len--) for (let i = 0; i + len <= toks.length; i++) { const k = toks.slice(i, i + len).join(' '); if (waters.has(k)) { water = waters.get(k)!; break; } }
  for (let len = 3; len >= 1 && !station; len--) for (let i = 0; i + len <= toks.length; i++) { const k = toks.slice(i, i + len).join(' '); const s = stations.get(k); if (s && (!water || s.water === water) && nkey(s.water) !== k) { station = s; break; } }
  const high = /\b(hochwasser|hoch|hochste|high|highest|flood)\b/.test(p.n), low = /\b(niedrigwasser|niedrig|niedrigste|low|lowest|trocken)\b/.test(p.n);
  const rel = (g: any) => (g.w == null ? null : g.mhw != null && g.mw != null && g.mhw > g.mw ? (g.w - g.mw) / (g.mhw - g.mw) : null);
  const relLow = (g: any) => (g.w == null ? null : g.mnw != null && g.mw != null && g.mw > g.mnw ? (g.w - g.mnw) / (g.mw - g.mnw) : null);
  const reg = !station && p.place ? region(p, 50) : null;
  let l = all.filter((g) => g.w != null && (!water || g.water === water) && (!station || g.id === station.id) && (!reg || reg.test(g.lon, g.lat)));
  let order: string;
  if (high) { l = l.filter((g) => rel(g) !== null).sort((a, b) => rel(b)! - rel(a)!); order = T('Wasserstand relativ zwischen MW (0) und MHW (1), höchste zuerst', 'level relative between MW (0) and MHW (1), highest first'); }
  else if (low) { l = l.filter((g) => relLow(g) !== null).sort((a, b) => relLow(a)! - relLow(b)!); order = T('Wasserstand relativ zwischen MNW (0) und MW (1), niedrigste zuerst', 'level relative between MNW (0) and MW (1), lowest first'); }
  else if (reg && p.place) { const pl = p.place; l.sort((a, b) => km(pl.lat, pl.lon, a.lat, a.lon) - km(pl.lat, pl.lon, b.lat, b.lon)); order = T('nach Entfernung', 'by distance'); }
  else if (water) { l.sort((a, b) => (a.km ?? 0) - (b.km ?? 0)); order = T('nach Flusskilometer', 'by river kilometre'); }
  else { l = l.filter((g) => rel(g) !== null).sort((a, b) => rel(b)! - rel(a)!); order = T('Wasserstand relativ zu MW/MHW, höchste zuerst', 'level relative to MW/MHW, highest first'); }
  const above = l.filter((g) => g.mhw != null && g.w >= g.mhw).length, below = l.filter((g) => g.mnw != null && g.w <= g.mnw).length;
  const scope = station ? `${station.title} (${station.water})` : water ? T(`an der ${water}`, `on the ${water}`) : reg ? reg.label : T('an den Bundeswasserstraßen', 'on the federal waterways');
  const lines = [l.length
    ? T(`${num(l.length)} Pegel ${scope}: ${num(above)} liegen auf oder über dem mittleren Hochwasser (MHW), ${num(below)} auf oder unter dem mittleren Niedrigwasser (MNW).`, `${num(l.length)} gauges ${scope}: ${num(above)} at or above mean high water (MHW), ${num(below)} at or below mean low water (MNW).`)
    : T(`Kein Pegel mit aktuellem Wert ${scope}${p.place && !reg ? '' : ''}. PEGELONLINE umfasst die Bundeswasserstraßen in Deutschland.`, `No gauge with a current value ${scope}. PEGELONLINE covers the German federal waterways.`)];
  if (station && l[0]) { const g = l[0]; lines.push(T(`Aktuell ${num(g.w)} cm (${age(g.t)}); MW ${num(g.mw)} cm, MHW ${num(g.mhw)} cm, MNW ${num(g.mnw)} cm – Einstufung: ${g.clsDe ?? '–'}.`, `Now ${num(g.w)} cm (${age(g.t)}); MW ${num(g.mw)} cm, MHW ${num(g.mhw)} cm, MNW ${num(g.mnw)} cm.`)); }
  const CLS = ['#8b98a7', '#ffb547', '#39c5cf', '#ff6b5a'];
  const rows: Row[] = l.slice(0, p.limit ?? 10).map((g) => ({
    key: g.id, title: `${g.title} · ${g.water}${g.km != null ? ` km ${num(g.km, 1)}` : ''}`, value: `${num(g.w)} cm`, color: CLS[g.cls ?? 0] ?? CLS[0], lon: g.lon, lat: g.lat,
    sub: [de() ? g.clsDe ?? T('ohne Einstufung', 'not classified') : ['not classified', 'low', 'normal', 'high'][g.cls ?? 0], g.mw != null ? `MW ${num(g.mw)} cm (${g.w - g.mw >= 0 ? '+' : '−'}${num(Math.abs(g.w - g.mw))})` : '', g.mhw != null ? `MHW ${num(g.mhw)}` : '', age(g.t)].filter(Boolean).join(' · '),
    pick: pickFeature('pegelonline-wasserstand', g, env.meta, 40_000),
  }));
  const marks = number(rows);
  return {
    intent: 'gauges', title: T(`Wasserstände ${scope}`, `Water levels ${scope}`), lines, rows, more: Math.max(0, l.length - rows.length), sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 60_000),
    layers: [{ id: 'pegelonline-wasserstand' }],
    method: T(`PEGELONLINE (WSV), aktueller Messwert je Pegel${water ? `, Gewässer ${water}` : ''}${reg ? `, ${reg.method}` : ''}; Reihenfolge: ${order}`, `PEGELONLINE (WSV), current reading per gauge${water ? `, water ${water}` : ''}${reg ? `, ${reg.method}` : ''}; order: ${order}`),
    caveat: T('Ungeprüfte Rohdaten. MW/MHW/MNW sind langjährige Kennwerte des Pegels; an Tidepegeln fehlen sie meist.', 'Unverified raw data. MW/MHW/MNW are long-term statistics of the gauge; tidal gauges usually lack them.'),
  };
}

// ---- weather (model) ---------------------------------------------------------------------------------------------
async function target(p: Parsed): Promise<{ lon: number; lat: number; label: string; place?: Place } | null> {
  if (p.place) return { lon: p.place.lon, lat: p.place.lat, label: pname(p.place), place: p.place };
  const c = p.countries[0];
  if (c) {
    const cap = (await loadPlaces()).filter((x) => (x.adm0 === c.props.adm0 || x.adm0 === c.props.iso3) && x.capital === 1).sort((a, b) => b.pop - a.pop)[0];
    if (cap) return { lon: cap.lon, lat: cap.lat, label: T(`${pname(cap)} (Hauptstadt von ${cname(c)})`, `${pname(cap)} (capital of ${cname(c)})`), place: cap };
    return { lon: c.props.lx, lat: c.props.ly, label: cname(c) };
  }
  const v = useStore.getState().camera;
  return v && v.height < 3e6 ? { lon: v.lon, lat: v.lat, label: T('Bildmitte', 'view centre') } : null;
}
const askPlace = (intent: string, title: string, ex: string): Answer => ({ intent, title, lines: [T(`Für welchen Ort? Beispiel: „${ex}“. Alternativ näher an einen Ort heranzoomen – dann gilt die Bildmitte.`, `For which place? Example: "${ex}". Or zoom in closer to a place – the view centre is then used.`)], sources: [], method: T('kein Ort erkannt', 'no place recognised') });
async function weather(p: Parsed): Promise<Answer> {
  const tg = await target(p);
  if (!tg) return askPlace('weather', T('Wetter', 'Weather'), T('Wetter in Hamburg', 'weather in Hamburg'));
  let env: Envelope<any>;
  try { env = await getData('openmeteo.point', { lat: +tg.lat.toFixed(2), lon: +tg.lon.toFixed(2) }); }
  catch (e) {
    const a = fail('weather', T(`Wetter ${tg.label}`, `Weather ${tg.label}`), 'Open-Meteo', e);
    if (countryAt(tg.lon, tg.lat)?.iso3 === 'DEU') {
      // the place is named in the question when it has a name; the view centre has none, so all of Germany is asked for
      const named = tg.label !== T('Bildmitte', 'view centre');
      const q = named ? T(`Unwetterwarnungen ${tg.label}`, `severe weather warnings ${tg.label}`) : T('Unwetterwarnungen', 'severe weather warnings');
      a.acts = [{ label: named ? T('Amtliche DWD-Warnungen für diesen Ort', 'Official DWD warnings for this place') : T('Amtliche DWD-Warnungen in Deutschland', 'Official DWD warnings in Germany'), run: () => { void import('./state').then((m) => m.ask(q)); } }];
    }
    a.lines.push(T('Es werden keine Ersatzwerte gezeigt.', 'No substitute values are shown.'));
    return a;
  }
  const d = env.data, c = d.current;
  const lines: string[] = [];
  if (c) lines.push(T(`${tg.label}: ${num(c.temp, 1)} °C (gefühlt ${num(c.feels, 1)} °C), ${c.wxDe ?? '–'}, Wind ${num(c.wind, 1)} m/s aus ${num(c.windDir)}°, Böen ${num(c.gust, 1)} m/s, Luftfeuchte ${num(c.rh)} %, Luftdruck ${num(c.pmsl, 1)} hPa – Modellwert für ${utcDateTime(c.t)}.`,
    `${tg.label}: ${num(c.temp, 1)} °C (feels like ${num(c.feels, 1)} °C), ${c.wxEn ?? '–'}, wind ${num(c.wind, 1)} m/s from ${num(c.windDir)}°, gusts ${num(c.gust, 1)} m/s, humidity ${num(c.rh)} %, pressure ${num(c.pmsl, 1)} hPa – model value for ${utcDateTime(c.t)}.`));
  const rows: Row[] = (d.daily ?? []).slice(0, 7).map((x: any) => ({
    key: x.date, title: `${new Date(x.t ?? x.date).toLocaleDateString(de() ? 'de-DE' : 'en-GB', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' })} · ${de() ? x.wxDe ?? '' : x.wxEn ?? x.wxDe ?? ''}`,
    value: `${num(x.tmin, 0)} … ${num(x.tmax, 0)} °C`, sub: `${T('Niederschlag', 'precipitation')} ${num(x.precip, 1)} mm (${num(x.pop)} %) · ${T('Wind max.', 'max wind')} ${num(x.windMax, 1)} m/s · ${T('Böen', 'gusts')} ${num(x.gustMax, 1)} m/s`,
  }));
  return {
    intent: 'weather', title: T(`Wetter ${tg.label}`, `Weather ${tg.label}`), lines, rows, sources: [srcOf(env.meta)], marks: [{ lon: tg.lon, lat: tg.lat, label: '●', color: '#6fb7ff' }],
    focus: { lon: tg.lon, lat: tg.lat, height: tg.place ? placeHeight(tg.place) * 4 : 400_000 },
    method: T(`Open-Meteo-Modellabfrage für ${coord(tg.lat, tg.lon, 2)} (Gitterpunkt des Modells, nicht Stationsmessung)`, `Open-Meteo model query for ${coord(tg.lat, tg.lon, 2)} (model grid point, not a station measurement)`),
    caveat: T('Vorhersagen sind Modellwerte (PROGNOSE) und können deutlich abweichen.', 'Forecasts are model values (FORECAST) and may differ considerably.'),
  };
}

// ---- air quality --------------------------------------------------------------------------------------------------
async function air(p: Parsed): Promise<Answer> {
  const tg = await target(p);
  if (!tg) return askPlace('air', T('Luftqualität', 'Air quality'), T('Luftqualität Berlin', 'air quality Berlin'));
  const inDe = countryAt(tg.lon, tg.lat)?.iso3 === 'DEU';
  if (inDe) {
    let env: Envelope<any>;
    try { env = await getData('uba-air.stations', { component: 'index' }); } catch (e) { return fail('air', T(`Luftqualität ${tg.label}`, `Air quality ${tg.label}`), 'Umweltbundesamt', e); }
    const near = env.data.features.map((s: any) => ({ ...s, d: km(tg.lat, tg.lon, s.lat, s.lon) })).filter((s: any) => s.d <= (p.radius ?? 30)).sort((a: any, b: any) => a.d - b.d).slice(0, p.limit ?? 5);
    const v = (x: any) => (x == null ? '–' : num(x));
    const rows: Row[] = near.map((s: any) => ({
      key: s.id, title: `${s.title} · ${num(s.d, 1)} km`, value: de() ? s.lqiDe ?? '–' : s.lqiEn ?? '–', color: '#7fd88f', lon: s.lon, lat: s.lat,
      sub: `PM2,5 ${v(s.pm25)} · PM10 ${v(s.pm10)} · NO₂ ${v(s.no2)} · O₃ ${v(s.o3)} µg/m³ · ${age(s.t ?? env.meta.dataTime)}`, pick: pickFeature('uba-luftmessnetz', s, env.meta, 30_000),
    }));
    const marks = number(rows);
    return {
      intent: 'air', title: T(`Luftqualität ${tg.label}`, `Air quality ${tg.label}`), rows, sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 80_000) ?? { lon: tg.lon, lat: tg.lat, height: 120_000 }, layers: [{ id: 'uba-luftmessnetz', opts: { component: 'index' } }],
      lines: [near.length ? T(`${num(near.length)} amtliche Messstationen im Umkreis von ${num(p.radius ?? 30)} km; nächste: ${near[0].title} mit Luftqualitätsindex „${near[0].lqiDe ?? '–'}“.`, `${num(near.length)} official stations within ${num(p.radius ?? 30)} km; nearest: ${near[0].title}, air quality index "${near[0].lqiEn ?? near[0].lqiDe ?? '–'}".`)
        : T(`Keine UBA-Messstation im Umkreis von ${num(p.radius ?? 30)} km.`, `No UBA station within ${num(p.radius ?? 30)} km.`)],
      method: T('Umweltbundesamt, vorläufige Stundenmittel je Station; Index nach UBA-Schema', 'German Environment Agency, provisional hourly means per station; index per UBA scheme'),
      caveat: T('Vorläufige, ungeprüfte Messwerte.', 'Provisional, unverified measurements.'),
    };
  }
  let env: Envelope<any>;
  try { env = await getData('openmeteo.air.point', { lat: +tg.lat.toFixed(2), lon: +tg.lon.toFixed(2) }); } catch (e) { return fail('air', T(`Luftqualität ${tg.label}`, `Air quality ${tg.label}`), 'Open-Meteo (CAMS)', e); }
  const c = env.data?.current ?? {};
  const keys: [string, string][] = [['pm2_5', 'PM2,5'], ['pm25', 'PM2,5'], ['pm10', 'PM10'], ['no2', 'NO₂'], ['nitrogen_dioxide', 'NO₂'], ['o3', 'O₃'], ['ozone', 'O₃'], ['aqi', 'EAQI'], ['eaqi', 'EAQI'], ['european_aqi', 'EAQI'], ['us_aqi', 'US AQI']];
  const seen = new Set<string>();
  const vals = keys.filter(([k, l]) => typeof c[k] === 'number' && !seen.has(l) && (seen.add(l), true))
    .map(([k, l]) => `${l} ${num(c[k], k.includes('aqi') ? 0 : 1)}${k.includes('aqi') ? (k === 'aqi' && (c.aqiDe || c.aqiEn) ? ` (${de() ? c.aqiDe ?? c.aqiEn : c.aqiEn ?? c.aqiDe})` : '') : ' µg/m³'}`);
  return {
    intent: 'air', title: T(`Luftqualität ${tg.label}`, `Air quality ${tg.label}`), sources: [srcOf(env.meta)], marks: [{ lon: tg.lon, lat: tg.lat, label: '●', color: '#7fd88f' }], focus: { lon: tg.lon, lat: tg.lat, height: 600_000 },
    lines: [vals.length ? T(`${tg.label} (Modell CAMS): ${vals.join(', ')} – Stand ${utcDateTime(c.t ?? env.meta.dataTime)}.`, `${tg.label} (CAMS model): ${vals.join(', ')} – as of ${utcDateTime(c.t ?? env.meta.dataTime)}.`) : T('Die Quelle lieferte für diesen Punkt keine Werte.', 'The source returned no values for this point.')],
    method: T('Copernicus-Atmosphärenmodell (CAMS) über Open-Meteo, Gitterpunkt nahe dem Ort; außerhalb Deutschlands keine amtlichen Stationsdaten in ATLAS', 'Copernicus atmosphere model (CAMS) via Open-Meteo, grid point near the place; outside Germany ATLAS has no official station data'),
    caveat: T('Modellwerte, keine Messung.', 'Model values, not measurements.'),
  };
}

// ---- space weather -------------------------------------------------------------------------------------------------
async function space(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('swpc.kp'); } catch (e) { return fail('space', T('Weltraumwetter', 'Space weather'), 'NOAA SWPC', e); }
  const rows0: any[] = Array.isArray(env.data) ? env.data : env.data?.rows ?? env.data?.features ?? [];
  const obs = rows0.filter((r) => r.kind !== 'predicted' && Number.isFinite(r.kp));
  const pred = rows0.filter((r) => r.kind === 'predicted' && Number.isFinite(r.kp) && r.t > Date.now() - 3 * 3600e3);
  const last = obs[obs.length - 1];
  if (!last) return fail('space', T('Weltraumwetter', 'Space weather'), 'NOAA SWPC', 'no Kp values');
  const day = obs.filter((r) => r.t >= last.t - 21 * 3600e3);
  const max24 = day.reduce((m, r) => (r.kp > m.kp ? r : m), day[0]);
  const pmax = pred.reduce<any>((m, r) => (!m || r.kp > m.kp ? r : m), null);
  const G = (kp: number) => (kp >= 9 ? 'G5' : kp >= 8 ? 'G4' : kp >= 7 ? 'G3' : kp >= 6 ? 'G2' : kp >= 5 ? 'G1' : null);
  const lines = [
    T(`Planetarer Kp-Index zuletzt ${num(last.kp, 2)} (3-Stunden-Intervall ab ${utcTime(last.t, false)} UTC${last.kind === 'estimated' ? ', vorläufig geschätzt' : ''})${G(last.kp) ? ` – geomagnetischer Sturm der NOAA-Stufe ${G(last.kp)}` : ' – kein geomagnetischer Sturm (Sturm ab Kp 5)'}.`,
      `Planetary Kp index last ${num(last.kp, 2)} (3-hour interval from ${utcTime(last.t, false)} UTC${last.kind === 'estimated' ? ', preliminary estimate' : ''})${G(last.kp) ? ` – NOAA geomagnetic storm level ${G(last.kp)}` : ' – no geomagnetic storm (storm from Kp 5)'}.`),
    T(`Höchster Wert der letzten 24 Stunden: Kp ${num(max24.kp, 2)} (${utcDateTime(max24.t)}).`, `Highest value in the last 24 hours: Kp ${num(max24.kp, 2)} (${utcDateTime(max24.t)}).`),
  ];
  if (pmax) lines.push(T(`Vorhersage der NOAA für die nächsten Tage: höchstens Kp ${num(pmax.kp, 2)} (Intervall ab ${utcDateTime(pmax.t)})${G(pmax.kp) ? `, Stufe ${G(pmax.kp)}` : ''}.`, `NOAA forecast for the coming days: at most Kp ${num(pmax.kp, 2)} (interval from ${utcDateTime(pmax.t)})${G(pmax.kp) ? `, level ${G(pmax.kp)}` : ''}.`));
  const aurora = /polarlicht|nordlicht|aurora/.test(p.n);
  if (aurora) lines.push(T('Polarlichter sind in Mitteleuropa meist erst ab etwa Kp 6–7 sichtbar; die Ebene „Polarlicht-Wahrscheinlichkeit“ zeigt die Kurzfristvorhersage der NOAA (OVATION).', 'In central Europe aurorae usually become visible only from about Kp 6–7; the layer "aurora probability" shows the NOAA short-term forecast (OVATION).'));
  const rows: Row[] = [...obs.slice(-8)].reverse().map((r) => ({ key: String(r.t), title: `${utcDateTime(r.t)}`, value: `Kp ${num(r.kp, 2)}`, color: r.kp >= 5 ? '#ff6b5a' : r.kp >= 4 ? '#ffb547' : '#b99cff', sub: [r.kind === 'estimated' ? T('vorläufig', 'preliminary') : T('beobachtet', 'observed'), G(r.kp)].filter(Boolean).join(' · ') }));
  return {
    intent: 'space', title: T('Weltraumwetter', 'Space weather'), lines, rows, sources: [srcOf(env.meta)], layers: aurora ? [{ id: 'aurora' }] : [],
    focus: aurora ? { lon: 10, lat: 62, height: 9_000_000 } : null,
    method: T('NOAA SWPC, planetarer Kp-Index (3-Stunden-Werte, beobachtet/vorläufig/vorhergesagt); Sturmstufen nach NOAA-Skala G1–G5', 'NOAA SWPC, planetary Kp index (3-hour values, observed/preliminary/predicted); storm levels per NOAA scale G1–G5'),
  };
}

// ---- shipping chokepoints ----------------------------------------------------------------------------------------
const CHOKE_ALIAS: [RegExp, RegExp][] = [[/suez/, /suez/i], [/panama/, /panama/i], [/hormus|hormuz/, /hormuz/i], [/malakka|malacca/, /malacca/i], [/bosporus|bosphorus/, /bosporus|bosphorus/i], [/gibraltar/, /gibraltar/i], [/bab|mandeb|rotes meer|red sea/, /mandeb/i], [/dover|armelkanal|english channel/, /dover/i], [/taiwan/, /taiwan/i], [/korea/, /korea/i], [/dardanellen|dardanelles/, /dardanelles/i], [/kap der guten|good hope/, /good hope/i], [/lombok/, /lombok/i], [/sunda/, /sunda/i], [/makassar/, /makassar/i], [/bering/, /bering/i], [/magellan/, /magellan/i], [/oresund|danische|danish|kattegat/, /oresund|danish|kattegat/i], [/torres/, /torres/i], [/yucatan/, /yucatan/i], [/florida/, /florida/i], [/windward/, /windward/i], [/mona/, /mona/i], [/ombai/, /ombai/i]];
async function chokepoints(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('portwatch.chokepoints'); } catch (e) { return fail('chokepoints', T('Meerengen', 'Chokepoints'), 'IMF PortWatch', e); }
  const all: any[] = env.data.features;
  const want = CHOKE_ALIAS.filter(([q]) => q.test(p.n)).map(([, t]) => t);
  let l = want.length ? all.filter((c) => want.some((rx) => rx.test(c.title))) : [...all];
  if (!want.length) l.sort((a, b) => Math.abs(b.devPct ?? 0) - Math.abs(a.devPct ?? 0));
  const pct = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? '–' : `${v >= 0 ? '+' : '−'}${num(Math.abs(v), 0)} %`);
  const lines = [want.length && l[0]
    ? T(`${l[0].title}: ${num(l[0].n)} Durchfahrten am ${utcDate(l[0].t)} (Tankschiffe ${num(l[0].nTanker)}, Containerschiffe ${num(l[0].nContainer)}); 7-Tage-Mittel ${num(l[0].avg7, 1)}, 90-Tage-Mittel ${num(l[0].avg90, 1)} – Abweichung ${pct(l[0].devPct)}; gegenüber dem Vorjahreszeitraum ${pct(l[0].yoyPct)}.`,
      `${l[0].title}: ${num(l[0].n)} transits on ${utcDate(l[0].t)} (tankers ${num(l[0].nTanker)}, container ships ${num(l[0].nContainer)}); 7-day mean ${num(l[0].avg7, 1)}, 90-day mean ${num(l[0].avg90, 1)} – departure ${pct(l[0].devPct)}; versus the same period last year ${pct(l[0].yoyPct)}.`)
    : T(`IMF PortWatch zählt die täglichen Durchfahrten an ${num(all.length)} Meerengen und Kanälen. Größte Abweichungen des 7-Tage-Mittels vom 90-Tage-Mittel:`, `IMF PortWatch counts daily transits at ${num(all.length)} straits and canals. Largest departures of the 7-day mean from the 90-day mean:`)];
  const rows: Row[] = l.slice(0, p.limit ?? 8).map((c) => ({
    key: c.id, title: c.title, value: `${num(c.avg7, 1)} / ${T('Tag', 'day')}`, color: Math.abs(c.devPct ?? 0) >= 20 ? '#ff9f1c' : '#4cc3ff', lon: c.lon, lat: c.lat, url: c.url,
    sub: `${T('7-Tage-Mittel', '7-day mean')} ${num(c.avg7, 1)} · ${T('90 Tage', '90 days')} ${num(c.avg90, 1)} · ${pct(c.devPct)} · ${T('Vorjahr', 'last year')} ${pct(c.yoyPct)}`,
    pick: pickFeature('portwatch-meerengen', c, env.meta, 600_000),
  }));
  const marks = number(rows);
  return {
    intent: 'chokepoints', title: T('Schiffsverkehr an Meerengen', 'Shipping at chokepoints'), lines, rows, more: Math.max(0, l.length - rows.length), sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 900_000), layers: [{ id: 'portwatch-meerengen' }],
    method: T('IMF PortWatch (Schiffspositionen aus AIS-Satellitendaten), tägliche Zahl der Durchfahrten; Vergleich 7-Tage- mit 90-Tage-Mittel und Vorjahreszeitraum', 'IMF PortWatch (vessel positions from satellite AIS), daily number of transits; 7-day versus 90-day mean and same period last year'),
    caveat: T('Die jüngsten Tage werden von der Quelle oft nachträglich ergänzt; Stand ist der letzte gemeldete Tag.', 'The source often revises the most recent days; the data time is the last reported day.'),
  };
}

// ---- volcanoes ------------------------------------------------------------------------------------------------------
async function volcanoes(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('gvp.weekly'); } catch (e) { return fail('volcanoes', T('Vulkanaktivität', 'Volcanic activity'), 'Smithsonian GVP', e); }
  const reg = region(p, 800, 'country');
  const l: any[] = env.data.features.filter((v: any) => !reg || reg.test(v.lon, v.lat, v)).sort((a: any, b: any) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  const fresh = l.filter((v) => v.isNew).length;
  const rows: Row[] = l.slice(0, p.limit ?? 10).map((v) => ({
    key: v.id, title: `${v.title}${v.country ? ` · ${v.country}` : ''}`, color: v.isNew ? '#ff6b5a' : '#ff9f1c', lon: v.lon, lat: v.lat, value: v.isNew ? T('neu aktiv', 'new activity') : T('fortdauernd', 'ongoing'),
    sub: v.summary ? String(v.summary).slice(0, 220) + (String(v.summary).length > 220 ? ' …' : '') : '', pick: pickFeature('gvp-wochenbericht', v, env.meta, 250_000),
  }));
  const marks = number(rows);
  return {
    intent: 'volcanoes', title: T('Vulkanaktivität (Wochenbericht)', 'Volcanic activity (weekly report)'), rows, more: Math.max(0, l.length - rows.length), sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 1_200_000), layers: [{ id: 'gvp-wochenbericht' }],
    lines: [l.length ? T(`Der Wochenbericht des Smithsonian Global Volcanism Program${env.data.period ? ` (${env.data.period})` : ''} nennt ${reg ? reg.label + ' ' : ''}${num(l.length)} Vulkane, davon ${num(fresh)} mit neuer Aktivität.`, `The Smithsonian Global Volcanism Program weekly report${env.data.period ? ` (${env.data.period})` : ''} lists ${num(l.length)} volcanoes${reg ? ' ' + reg.label : ''}, ${num(fresh)} with new activity.`)
      : T(`Der aktuelle Wochenbericht nennt${reg ? ' ' + reg.label : ''} keinen Vulkan.`, `The current weekly report lists no volcano${reg ? ' ' + reg.label : ''}.`)],
    method: T(`GVP-Wochenbericht (Smithsonian/USGS)${reg ? `, Region: ${reg.method}` : ''}; Zusammenfassungen im englischen Wortlaut der Quelle`, `GVP weekly report (Smithsonian/USGS)${reg ? `, region: ${reg.method}` : ''}; summaries in the source's wording`),
    caveat: T('Der Bericht fasst Meldungen der Woche zusammen; er ist keine Echtzeitwarnung.', 'The report summarises the week\'s reports; it is not a real-time warning.'),
  };
}

// ---- fires --------------------------------------------------------------------------------------------------------
async function fires(p: Parsed): Promise<Answer> {
  const lay = st().layers['fires'];
  const sensor = lay?.opts?.sensor ?? 'auto', window = p.win === 'week' || p.win === 'month' ? '7d' : p.win === 'day' || p.win === 'hour' ? '24h' : lay?.opts?.window ?? '24h';
  let env: Envelope<any>;
  try { env = await getData('firms.fires', { sensor, window }); } catch (e) { return fail('fires', T('Aktive Feuer', 'Active fires'), 'NASA FIRMS', e); }
  const d = env.data, n: number = d.n ?? d.lat?.length ?? 0;
  const reg = region(p, 150);
  const span = window === '7d' ? T('in 7 Tagen', 'in 7 days') : window === '48h' ? T('in 48 Stunden', 'in 48 hours') : T('in 24 Stunden', 'in 24 hours');
  const SENS: Record<string, string> = { 'viirs-noaa20': 'VIIRS NOAA-20', 'viirs-noaa21': 'VIIRS NOAA-21', 'viirs-snpp': 'VIIRS S-NPP', modis: 'MODIS' };
  // the sensor actually used (with "auto" the server picks the first satellite whose file currently holds detections)
  const used: string = d.sensor && d.sensor !== 'auto' ? d.sensor : sensor;
  const sLabel = (SENS[used] ?? (used === 'auto' ? T('automatisch', 'automatic') : used)) + (d.auto && used !== 'auto' ? T(', automatisch gewählt', ', chosen automatically') : '');
  let rows: Row[] = [], lines: string[], marks: Mark[] = [];
  if (reg) {
    const idx: number[] = [];
    for (let i = 0; i < n; i++) if (reg.test(d.lon[i], d.lat[i])) idx.push(i);
    idx.sort((a, b) => (d.frp[b] ?? 0) - (d.frp[a] ?? 0));
    const sum = idx.reduce((s, i) => s + (d.frp[i] ?? 0), 0);
    lines = [idx.length ? T(`NASA FIRMS (${sLabel}) meldet ${reg.label} ${num(idx.length)} Feuerdetektionen ${span}; Summe der Strahlungsleistung ${num(sum, 0)} MW.`, `NASA FIRMS (${sLabel}) reports ${num(idx.length)} fire detections ${reg.label} ${span}; total radiative power ${num(sum, 0)} MW.`)
      : T(`NASA FIRMS (${sLabel}) meldet ${reg.label} ${span} keine Feuerdetektion.`, `NASA FIRMS (${sLabel}) reports no fire detection ${reg.label} ${span}.`)];
    rows = idx.slice(0, p.limit ?? 8).map((i) => ({ key: String(i), title: `${coord(d.lat[i], d.lon[i], 2)}`, value: `${num(d.frp[i], 1)} MW`, color: '#ff6b5a', lon: d.lon[i], lat: d.lat[i], sub: `${T('Konfidenz', 'confidence')} ${num(d.conf[i])} % · ${d.day?.[i] ? T('Tag', 'day') : T('Nacht', 'night')} · ${when(d.t[i])}`, pick: () => fly(d.lon[i], d.lat[i], 60_000) }));
    marks = number(rows);
  } else {
    const by = new Map<string, { n: number; frp: number; c: string }>();
    let sea = 0;
    for (let i = 0; i < n; i++) { const c = countryAt(d.lon[i], d.lat[i]); if (!c) { sea++; continue; } const g = by.get(c.iso3) ?? { n: 0, frp: 0, c: de() ? c.nameDe : c.name }; g.n++; g.frp += d.frp[i] ?? 0; by.set(c.iso3, g); }
    const top = [...by].sort((a, b) => b[1].n - a[1].n);
    lines = [T(`NASA FIRMS (${sLabel}) meldet ${span} weltweit ${num(n)} Feuerdetektionen in ${num(by.size)} Staaten${sea ? ` (${num(sea)} außerhalb von Staatsgebieten, z. B. Gasfackeln auf See)` : ''}. Die meisten:`, `NASA FIRMS (${sLabel}) reports ${num(n)} fire detections ${span} worldwide in ${num(by.size)} countries${sea ? ` (${num(sea)} outside national territory, e.g. gas flares at sea)` : ''}. Most:`)];
    rows = top.slice(0, p.limit ?? 10).map(([iso, g]) => ({ key: iso, title: g.c, value: num(g.n), sub: `${T('Strahlungsleistung', 'radiative power')} ${num(g.frp, 0)} MW`, ask: T(`Brände in ${g.c}`, `fires in ${g.c}`) }));
    if (!n) lines = [T(`NASA FIRMS (${sLabel}) liefert ${span} keine Feuerdetektion.`, `NASA FIRMS (${sLabel}) returns no fire detection ${span}.`)];
  }
  if (!n && env.meta.note) lines.push(T(`Hinweis der Quelle: ${env.meta.note}`, `Source note: ${env.meta.note}`));
  return {
    intent: 'fires', title: reg ? T(`Aktive Feuer ${reg.label}`, `Active fires ${reg.label}`) : T('Aktive Feuer weltweit', 'Active fires worldwide'), lines, rows, sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 400_000) ?? (reg?.center ? { ...reg.center, height: 2_000_000 } : null),
    layers: [{ id: 'fires', opts: { sensor, window } }],
    method: T(`NASA FIRMS, Sensor ${sLabel}, Zeitraum ${window}${reg ? `, ${reg.method}` : ', Zuordnung zu Staaten per Punkt-in-Polygon (Natural Earth)'}`, `NASA FIRMS, sensor ${sLabel}, window ${window}${reg ? `, ${reg.method}` : ', assigned to countries by point in polygon (Natural Earth)'}`),
    caveat: T('Eine Detektion ist ein Pixel mit Wärmesignal (375 m bzw. 1 km), keine gezählte Brandstelle; Industrieanlagen und Gasfackeln sind enthalten, Wolken verdecken Feuer.', 'A detection is a pixel with a heat signal (375 m or 1 km), not a counted fire; industrial sites and gas flares are included, clouds hide fires.'),
  };
}

// ---- rocket launches ---------------------------------------------------------------------------------------------
async function launches(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('ll2.upcoming'); } catch (e) { return fail('launches', T('Raketenstarts', 'Rocket launches'), 'Launch Library 2', e); }
  const l: any[] = env.data.features.filter((x: any) => x.t > Date.now() - 2 * 3600e3).sort((a: any, b: any) => a.t - b.t);
  const rows: Row[] = l.slice(0, p.limit ?? 8).map((x) => ({
    key: x.id, title: x.title, color: x.statusId === 1 ? '#3ddc97' : '#ffd166', lon: x.lon, lat: x.lat,
    sub: [x.provider, de() ? x.statusDe : x.statusEn, `${utcDateTime(x.t)} (${age(x.t)})`, x.netPrecision ? `${T('Genauigkeit', 'precision')}: ${x.netPrecision}` : ''].filter(Boolean).join(' · '),
    pick: pickFeature('ll2-starts-bevorstehend', x, env.meta, 400_000),
  }));
  const marks = number(rows);
  return {
    intent: 'launches', title: T('Bevorstehende Raketenstarts', 'Upcoming rocket launches'), rows, more: Math.max(0, l.length - rows.length), sources: [srcOf(env.meta)], marks, focus: focusOn(marks, 1_500_000), layers: [{ id: 'll2-starts-bevorstehend' }],
    lines: [l.length ? T(`Nächster Start: ${l[0].title} (${l[0].provider}) am ${utcDateTime(l[0].t)}, Status „${l[0].statusDe}“.`, `Next launch: ${l[0].title} (${l[0].provider}) on ${utcDateTime(l[0].t)}, status "${l[0].statusEn}".`) : T('Keine bevorstehenden Starts in der Liste.', 'No upcoming launches listed.')],
    method: T('Launch Library 2 (The Space Devs), Liste der nächsten Starts mit Startfenster', 'Launch Library 2 (The Space Devs), list of the next launches with launch window'),
    caveat: T('Startzeiten verschieben sich häufig; die Genauigkeitsangabe der Quelle beachten.', 'Launch times often slip; note the precision given by the source.'),
  };
}

// ---- space stations ----------------------------------------------------------------------------------------------
async function iss(p: Parsed): Promise<Answer> {
  let env: Envelope<any>;
  try { env = await getData('celestrak.gp', { group: 'stations' }); } catch (e) { return fail('iss', T('Raumstation', 'Space station'), 'CelesTrak', e); }
  const css = /tiangong|css|chinesische|chinese/.test(p.n);
  const r = (env.data.rows as any[]).find((x) => (css ? x[1] === 48274 : x[1] === 25544));
  if (!r) return fail('iss', T('Raumstation', 'Space station'), 'CelesTrak', 'element set missing');
  const sl = await import('../layers/satlib');
  const rec = sl.json2satrec({ OBJECT_NAME: r[0], NORAD_CAT_ID: r[1], OBJECT_ID: r[2], EPOCH: r[3], MEAN_MOTION: r[4], ECCENTRICITY: r[5], INCLINATION: r[6], RA_OF_ASC_NODE: r[7], ARG_OF_PERICENTER: r[8], MEAN_ANOMALY: r[9], BSTAR: r[10], MEAN_MOTION_DOT: r[11], MEAN_MOTION_DDOT: r[12], REV_AT_EPOCH: r[13], EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', ELEMENT_SET_NO: 999 } as any);
  const now = new Date(), pv: any = sl.propagate(rec, now);
  if (!pv?.position) return fail('iss', T('Raumstation', 'Space station'), 'SGP4', 'propagation failed');
  const g: any = sl.eciToGeodetic(pv.position, sl.gstime(now));
  const lat = (g.latitude * 180) / Math.PI, lon = ((((g.longitude * 180) / Math.PI) + 540) % 360) - 180, h = g.height;
  const v = Math.hypot(pv.velocity.x, pv.velocity.y, pv.velocity.z);
  const c = countryAt(lon, lat);
  const name = css ? T('Die chinesische Raumstation Tiangong', 'The Chinese space station Tiangong') : T('Die Internationale Raumstation ISS', 'The International Space Station');
  const epoch = Date.parse(r[3] + 'Z');
  return {
    intent: 'iss', title: css ? 'Tiangong (CSS)' : 'ISS',
    lines: [T(`${name} befindet sich jetzt (${utcTime(now.getTime())} UTC) ${c ? `über ${c.nameDe}` : 'über dem Meer bzw. keinem Staatsgebiet'} bei ${coord(lat, lon, 2)} in ${num(h, 0)} km Höhe; Bahngeschwindigkeit ${num(v, 2)} km/s.`, `${name} is now (${utcTime(now.getTime())} UTC) ${c ? `over ${c.name}` : 'over the sea or no national territory'} at ${coord(lat, lon, 2)}, altitude ${num(h, 0)} km; orbital speed ${num(v, 2)} km/s.`)],
    sources: [{ ...srcOf(env.meta), dataTime: epoch }], marks: [{ lon, lat, label: css ? 'CSS' : 'ISS', color: '#ffffff' }], focus: { lon, lat, height: 5_000_000 }, layers: [{ id: 'satellites', opts: { group: 'stations' } }],
    method: T(`Position mit SGP4 aus den Bahnelementen von CelesTrak berechnet (Epoche ${utcDateTime(epoch)}, Alter ${age(epoch).replace('vor ', '')})`, `position computed with SGP4 from CelesTrak element set (epoch ${utcDateTime(epoch)}, age ${age(epoch).replace(' ago', '')})`),
    caveat: T('Berechnete, keine gemessene Position; die Genauigkeit sinkt mit dem Alter der Bahnelemente (typisch wenige Kilometer).', 'Computed, not measured position; accuracy decreases with the age of the element set (typically a few kilometres).'),
  };
}

// ---- news ----------------------------------------------------------------------------------------------------------
const NEWS_WORDS = /^(nachricht|nachrichten|meldung|meldungen|news|schlagzeile|schlagzeilen|headline|headlines|bericht|berichte|neues|neuigkeiten|aktuell|aktuelles|zu|zum|zur|uber|about|on|regarding|gibt|was|lage|deutsch|deutsche|englisch|english|german|wirtschaft|economy|wissenschaft|science|welt|world|politik)$/;
async function news(p: Parsed): Promise<Answer> {
  const topic = /wirtschaft|econom|finanz|borse|markt/.test(p.n) ? 'economy' : /wissenschaft|science|forschung|research/.test(p.n) ? 'science' : /\bdeutschland|germany\b/.test(p.n) && !p.countries.length ? 'germany' : /behorde|institution|ministerium|regierung|government|eu\b/.test(p.n) ? 'institutions' : 'all';
  const lang = /\b(deutsch|deutsche|german)\b/.test(p.n) ? 'de' : /\b(englisch|english)\b/.test(p.n) ? 'en' : 'all';
  let env: Envelope<any>;
  try { env = await getData('rss.items', { topic, lang }); } catch (e) { return fail('news', T('Meldungen', 'Headlines'), T('Nachrichtenquellen', 'news sources'), e); }
  const words = restWords(p, NEWS_WORDS);
  const c = p.countries[0];
  let l: any[] = env.data.features.filter((f: any) => {
    if (c && !(f.countries ?? []).includes(c.props.iso3)) return false;
    if (p.place && !(Number.isFinite(f.lat) && km(p.place.lat, p.place.lon, f.lat, f.lon) <= (p.radius ?? 150)) && !nkey(`${f.title} ${f.summary ?? ''}`).includes(nkey(p.place.name))) return false;
    if (words.length) { const hay = nkey(`${f.title} ${f.summary ?? ''}`); return words.every((w) => hay.includes(w)); }
    return true;
  });
  l.sort((a, b) => b.t - a.t);
  const scope = [c ? cname(c) : '', p.place ? pname(p.place) : '', words.length ? `„${words.join(' ')}“` : ''].filter(Boolean).join(', ');
  const rows: Row[] = l.slice(0, p.limit ?? 10).map((f) => ({ key: f.id, title: f.title, url: f.url, lon: f.geoPrecision && f.geoPrecision !== 'country' ? f.lon : null, lat: f.geoPrecision && f.geoPrecision !== 'country' ? f.lat : null, color: '#8fb8de', sub: `${f.source} · ${utcTime(f.t, false)} UTC (${age(f.t)})${f.geoLabel ? ` · ${T('verortet', 'located')}: ${f.geoLabel}` : ''}` }));
  const feeds = env.meta.extra?.feeds;
  return {
    intent: 'news', title: T(`Meldungen${scope ? ' – ' + scope : ''}`, `Headlines${scope ? ' – ' + scope : ''}`), rows, more: Math.max(0, l.length - rows.length), sources: [srcOf(env.meta)], layers: [{ id: 'rss-meldungen', opts: { topic, lang } }],
    lines: [l.length ? T(`${num(l.length)} Meldungen${scope ? ` zu ${scope}` : ''} aus ${feeds ? num(feeds) + ' ' : ''}Nachrichtenquellen; die jüngste ${age(l[0].t)}.`, `${num(l.length)} headlines${scope ? ` on ${scope}` : ''} from ${feeds ? num(feeds) + ' ' : ''}news sources; the latest ${age(l[0].t)}.`)
      : T(`Keine Meldung${scope ? ` zu ${scope}` : ''} in den abonnierten Quellen der letzten Tage.`, `No headline${scope ? ` on ${scope}` : ''} in the subscribed sources of the last days.`)],
    method: T(`Abonnierte RSS-Quellen (Thema ${topic}, Sprache ${lang})${words.length ? `; Volltextabgleich in Titel und Anrisstext: ${words.join(', ')}` : ''}${c ? '; Länderzuordnung über Ortsnamen im Text (automatisch, kann irren)' : ''}`, `Subscribed RSS sources (topic ${topic}, language ${lang})${words.length ? `; full-text match in title and teaser: ${words.join(', ')}` : ''}${c ? '; country assignment from place names in the text (automatic, may err)' : ''}`),
    caveat: T('Schlagzeilen im Wortlaut der Quellen; ATLAS bewertet die Inhalte nicht.', 'Headlines in the sources\' wording; ATLAS does not assess their content.'),
  };
}

// ---- countries, indicators, comparison ---------------------------------------------------------------------------
async function country(p: Parsed): Promise<Answer> {
  const c = p.countries[0];
  if (!c) return askPlace('country', T('Länderdossier', 'Country dossier'), T('Dossier Japan', 'dossier Japan'));
  const pr = c.props, [w, s, e, n] = c.bbox;
  st().select({ kind: 'country', iso3: pr.iso3 });
  return {
    intent: 'country', title: cname(c),
    lines: [T(`${pr.nameLong || pr.nameDe} (${pr.iso3}) – ${pr.continent}, ${pr.subregion}; Einwohner ${si(pr.pop)} (Natural Earth, Stand ${pr.popYear}); Einkommensgruppe laut Weltbank: ${pr.income}.`, `${pr.nameLong || pr.name} (${pr.iso3}) – ${pr.continent}, ${pr.subregion}; population ${si(pr.pop)} (Natural Earth, ${pr.popYear}); World Bank income group: ${pr.income}.`),
      T('Das Länderdossier ist geöffnet: Kennzahlen mit Jahr und Quelle, Zeitreihen, Befunde der Event Engine.', 'The country dossier is open: indicators with year and source, time series, event-engine findings.')],
    sources: [{ name: 'Natural Earth', url: 'https://www.naturalearthdata.com/', status: 'PERIODIC', license: T('gemeinfrei', 'public domain') }],
    acts: [{ label: T('Zum Ländervergleich hinzufügen', 'Add to the country comparison'), run: () => { const s0 = st(); if (!s0.compare.includes(pr.iso3) && s0.compare.length < 6) s0.set({ compare: [...s0.compare, pr.iso3] }); s0.openWin('compare'); } }],
    focus: e - w < 300 ? { bounds: [w, s, e, n] } : { lon: pr.lx, lat: pr.ly, height: 9e6 },
    method: T('Länderdaten aus Natural Earth; das Dossier zeigt Reihen von Weltbank, IWF und Our World in Data', 'country data from Natural Earth; the dossier shows series of the World Bank, IMF and Our World in Data'),
    rows: [
      { key: 'q', title: T(`Erdbeben in ${cname(c)}`, `Earthquakes in ${cname(c)}`), ask: T(`Erdbeben in ${cname(c)}`, `earthquakes in ${cname(c)}`) },
      { key: 'n', title: T(`Meldungen zu ${cname(c)}`, `Headlines on ${cname(c)}`), ask: T(`Nachrichten zu ${cname(c)}`, `news about ${cname(c)}`) },
      { key: 'a', title: T(`Auffälligkeiten in ${cname(c)}`, `Findings in ${cname(c)}`), ask: T(`Auffälligkeiten in ${cname(c)}`, `findings in ${cname(c)}`) },
      { key: 'w', title: T(`Wetter in ${cname(c)}`, `Weather in ${cname(c)}`), ask: T(`Wetter in ${cname(c)}`, `weather in ${cname(c)}`) },
    ],
  };
}

// question words → indicator id of the catalogue (first match wins, so specific phrases come first)
const IND_SYN: [RegExp, string][] = [
  [/(bip|gdp|bruttoinlandsprodukt|wirtschaftsleistung|einkommen|income)\w* .*(pro kopf|per capita|je einwohner)|(pro kopf|per capita|je einwohner).*(bip|gdp|einkommen|income)/, 'gdp_pc'],
  [/(co2|kohlendioxid)\w* .*(pro kopf|per capita|je einwohner)/, 'co2_per_capita'],
  [/bevolkerungswachstum|population growth/, 'pop_growth'],
  [/bevolkerungsdichte|population density|einwohner je (km|quadrat)/, 'pop_density'],
  [/wachstum|growth|konjunktur/, 'gdp_growth'],
  [/inflation|teuerung|verbraucherpreis|consumer prices/, 'inflation'],
  [/jugendarbeitslos|youth unemploy/, 'youth_unemployment'],
  [/arbeitslos|unemploy/, 'unemployment'],
  [/lebenserwartung|life expectancy/, 'life_expectancy'],
  [/sauglingssterblich|kindersterblich|infant mortality|child mortality/, 'infant_mortality'],
  [/medianalter|durchschnittsalter|median age/, 'median_age'],
  [/fertilitat|kinder je frau|fertility/, 'fertility'],
  [/geburtenrate|birth rate/, 'birth_rate'],
  [/nettomigration|net migration|zuwanderung|einwanderung|migration/, 'net_migration'],
  [/fluchtling|refugee/, 'refugees_by_origin'],
  [/treibhausgas|greenhouse/, 'ghg_total'],
  [/co2|kohlendioxid|emission/, 'co2_total'],
  [/staatsverschuldung|staatsschulden|schulden|verschuldung|government debt|\bdebt\b/, 'imf_gov_debt'],
  [/\bexport\w* .*(bip|gdp|prozent|anteil)|exportquote/, 'exports_gdp'],
  [/\bimport\w* .*(bip|gdp|prozent|anteil)|importquote/, 'imports_gdp'],
  [/\bexport(e|en|s)?\b/, 'exports_usd'],
  [/\bimport(e|en|s)?\b/, 'imports_usd'],
  [/leistungsbilanz|current account/, 'current_account'],
  [/wechselkurs|exchange rate/, 'exchange_rate'],
  [/wahrungsreserve|devisenreserve|foreign reserves/, 'reserves'],
  [/direktinvestition|foreign direct|\bfdi\b/, 'fdi_inflow'],
  [/realzins|leitzins|zinsen|zinssatz|interest rate/, 'real_interest'],
  [/steuereinnahmen|steuerquote|tax revenue/, 'tax_revenue'],
  [/militarausgaben|rustungsausgaben|verteidigungsausgaben|military spending|defen[cs]e spending/, 'military_spending'],
  [/streitkrafte|soldaten|armed forces/, 'armed_forces'],
  [/gini|ungleichheit|inequality/, 'gini'],
  [/armut|poverty/, 'poverty'],
  [/forschungsausgaben|forschung und entwicklung|research and development/, 'rd_spending'],
  [/patent/, 'patent_applications'],
  [/touris/, 'tourism_arrivals'],
  [/erneuerbar\w* .*strom|okostrom|renewable electricity/, 'elec_renewables'],
  [/erneuerbar|renewable/, 'renewables_share'],
  [/atomstrom|kernenergie|atomkraft|nuclear/, 'elec_nuclear'],
  [/kohlestrom|kohlekraft|coal power/, 'elec_coal'],
  [/solarstrom|solarenergie|photovoltaik|solar/, 'elec_solar'],
  [/windstrom|windkraft|windenergie|wind power/, 'elec_wind'],
  [/stromerzeugung|electricity generation/, 'elec_generation'],
  [/stromverbrauch|electricity (use|consumption)/, 'electricity_use_pc'],
  [/energieverbrauch|primarenergie|energy (use|consumption)/, 'primary_energy'],
  [/erdolforderung|olforderung|oil production/, 'oil_production'],
  [/erdgasforderung|gasforderung|gas production/, 'gas_production'],
  [/internet/, 'internet_users'],
  [/mobilfunk|mobile (phone|subscriptions)/, 'mobile_subs'],
  [/alphabetisierung|literacy/, 'literacy'],
  [/bildungsausgaben|education spending/, 'education_spending'],
  [/gesundheitsausgaben|health spending/, 'health_spending'],
  [/arztedichte|arzte je|physicians|doctors/, 'physicians'],
  [/totungsdelikt|mordrate|homicide/, 'homicide_rate'],
  [/frauenanteil|women in parliament/, 'women_parliament'],
  [/demokratie|democracy/, 'democracy_index'],
  [/\bhdi\b|menschliche entwicklung|human development/, 'human_development'],
  [/korruption|corruption/, 'corruption_control'],
  [/rechtsstaat|rule of law/, 'rule_of_law'],
  [/waldflache|bewaldung|forest area/, 'forest_area'],
  [/entwaldung|deforestation/, 'deforestation'],
  [/temperaturabweichung|erwarmung|warming|temperature anomaly/, 'temp_anomaly'],
  [/containerumschlag|container traffic/, 'container_traffic'],
  [/flugpassagiere|air passengers/, 'air_passengers'],
  [/stadtbevolkerung|urbanisierung|urban population/, 'urban_population'],
  [/einwohner|bevolkerung|population/, 'population'],
  [/\b(bip|gdp|bruttoinlandsprodukt|wirtschaftsleistung)\b/, 'gdp'],
];
const IMF_VARIANT: Record<string, string> = { inflation: 'imf_inflation', gdp_growth: 'imf_gdp_growth', unemployment: 'imf_unemployment', current_account: 'imf_current_account' };
export const IND_RX = new RegExp(IND_SYN.map(([rx]) => rx.source).join('|'));
function matchIndicator(p: Parsed, inds: Ind[]): Ind | null {
  const byId = new Map(inds.map((i) => [i.id, i]));
  const hit = IND_SYN.find(([rx]) => rx.test(p.n))?.[1];
  if (hit) {
    const imf = /\b(iwf|imf|prognose|forecast|projection)\b/.test(p.n) ? IMF_VARIANT[hit] : undefined;
    const i = byId.get(imf ?? hit) ?? byId.get(hit);
    if (i) return i;
  }
  // otherwise: the indicator whose title shares the most words with the question
  const words = new Set(p.n.split(' ').filter((w) => w.length >= 4));
  let best: Ind | null = null, bs = 0;
  for (const i of inds) {
    const s = norm(`${i.de} ${i.en}`).split(' ').filter((w) => w.length >= 4 && words.has(w)).length;
    if (s > bs) { bs = s; best = i; }
  }
  return bs >= 2 ? best : null;
}
async function indicator(p: Parsed): Promise<Answer> {
  let inds: Ind[];
  try { inds = await loadIndicators(); } catch (e) { return fail('indicator', T('Kennzahl', 'Indicator'), T('Kennzahlenkatalog', 'indicator catalogue'), e); }
  const ind = matchIndicator(p, inds);
  if (!ind) return { intent: 'indicator', title: T('Kennzahl', 'Indicator'), lines: [T('Diese Kennzahl kenne ich nicht. Beispiele: „BIP pro Kopf Deutschland“, „Inflation Türkei“, „Lebenserwartung Japan“.', 'I do not know this indicator. Examples: "GDP per capita Germany", "inflation Turkey", "life expectancy Japan".')], sources: [], method: T('Abgleich mit dem Kennzahlenkatalog (131 Reihen)', 'match against the indicator catalogue (131 series)') };
  let env: Envelope<any>;
  try { env = await loadSeries(ind.id); } catch (e) { return fail('indicator', T(ind.de, ind.en), T(ind.de, ind.en), e); }
  const d = env.data, title = de() ? ind.de : ind.en;
  const prov = d.provider;
  const src: Src = { name: prov?.name ?? env.meta.sourceName, url: prov?.url ?? env.meta.sourceUrl, status: env.meta.status, fetchedAt: env.meta.fetchedAt, dataTime: env.meta.dataTime, license: prov?.license ?? env.meta.license };
  const cs = p.countries.slice(0, 6);
  if (!cs.length && p.place && ind.id === 'population') return flyto(p);
  const rows: Row[] = [];
  const lines: string[] = [];
  if (cs.length) {
    for (const c of cs) {
      const l = latestOf(d, c.props.iso3);
      if (!l) { rows.push({ key: c.props.iso3, title: cname(c), value: '–', sub: T('kein Wert in der Reihe', 'no value in the series') }); continue; }
      const rk = rankIn(d, c.props.iso3, l.y), med = ABSOLUTE.has(ind.id) ? null : medianAt(d, l.y);
      rows.push({ key: c.props.iso3, title: cname(c), value: `${fmtInd(l.v, ind)} ${ind.unit}`, sub: [`${T('Jahr', 'year')} ${l.y}`, rk ? `${T('Rang', 'rank')} ${rk.rank} ${T('von', 'of')} ${rk.n}` : '', med?.v != null ? `${T('Median aller Staaten', 'median of all countries')} ${fmtInd(med.v, ind)}` : ''].filter(Boolean).join(' · '), pick: () => st().select({ kind: 'country', iso3: c.props.iso3 }) });
    }
    const first = rows[0];
    lines.push(T(`${title}: ${cs.length === 1 ? `${first.title} ${first.value} (${first.sub})` : `${cs.length} Länder, jeweils letzter beobachteter Wert`}.`, `${title}: ${cs.length === 1 ? `${first.title} ${first.value} (${first.sub})` : `${cs.length} countries, latest observed value each`}.`));
    if (cs.length > 1) { const ys = new Set(rows.map((r) => /\d{4}/.exec(r.sub ?? '')?.[0]).filter(Boolean)); if (ys.size > 1) lines.push(T('Achtung: Die Werte stammen aus unterschiedlichen Jahren.', 'Note: the values are from different years.')); }
  } else {
    const ys = yearStats(d), ly = lastObsYear(d), asc = /\b(niedrigst\w*|geringst\w*|wenigst\w*|kleinst\w*|lowest|least|smallest)\b/.test(p.n);
    let k = -1;
    for (let j = d.years.length - 1; j >= 0; j--) if (d.years[j] <= ly && ys.n[j] >= ys.minShown) { k = j; break; }
    if (k >= 0) {
      const by = d.years[k];
      const list = (Object.entries(d.series) as [string, (number | null)[]][]).filter(([, a]) => a[k] != null).sort((a, b) => (asc ? 1 : -1) * ((a[1][k] as number) - (b[1][k] as number)));
      const nm = (iso: string) => { const c = countryByIso(iso); return c ? (de() ? c.props.nameDe : c.props.name) : iso; };
      for (const [iso, a] of list.slice(0, p.limit ?? 10)) rows.push({ key: iso, title: nm(iso), value: `${fmtInd(a[k], ind)} ${ind.unit}`, sub: `${T('Jahr', 'year')} ${by}`, pick: () => st().select({ kind: 'country', iso3: iso }) });
      lines.push(asc ? T(`${title} – niedrigste Werte ${by} (${num(list.length)} Staaten mit Wert):`, `${title} – lowest values ${by} (${num(list.length)} countries with a value):`) : T(`${title} – höchste Werte ${by} (${num(list.length)} Staaten mit Wert):`, `${title} – highest values ${by} (${num(list.length)} countries with a value):`));
    } else lines.push(T('Die Reihe hat kein Jahr mit ausreichender Abdeckung.', 'The series has no year with sufficient coverage.'));
  }
  return {
    intent: 'indicator', title, lines, rows, sources: [src],
    acts: cs.length > 1 ? [{ label: T('Im Ländervergleich öffnen', 'Open in the country comparison'), run: () => { st().set({ compare: cs.map((c) => c.props.iso3) }); st().openWin('compare'); } }] : cs.length ? [{ label: T('Länderdossier öffnen', 'Open country dossier'), run: () => st().select({ kind: 'country', iso3: cs[0].props.iso3 }) }] : [],
    method: T(`Reihe „${ind.de}“ (${ind.unit}) aus ${prov?.name ?? env.meta.sourceName}; jeweils letzter beobachteter Wert (keine Prognose), Rang unter allen Staaten mit Wert im selben Jahr`, `Series "${ind.en}" (${ind.unit}) from ${prov?.name ?? env.meta.sourceName}; latest observed value (no projection), rank among all countries with a value in the same year`),
    caveat: d.est ? T('Teilweise modellierte Schätzwerte der Quelle.', 'Partly modelled estimates of the source.') : undefined,
  };
}
async function compare(p: Parsed): Promise<Answer> {
  const cs = p.countries.slice(0, 6);
  if (cs.length < 2) return { intent: 'compare', title: T('Ländervergleich', 'Country comparison'), lines: [T('Bitte mindestens zwei Länder nennen, z. B. „Vergleiche Deutschland, Frankreich und Italien“.', 'Please name at least two countries, e.g. "compare Germany, France and Italy".')], sources: [], method: T('Länder aus der Frage erkannt: ', 'countries recognised: ') + (cs.map(cname).join(', ') || '–') };
  st().set({ compare: cs.map((c) => c.props.iso3) }); st().openWin('compare');
  const extra = /\b(bip|gdp|inflation|arbeitslos|einwohner|lebenserwartung|co2|schulden|export|import)\w*/.test(p.n) ? await indicator(p) : null;
  return {
    intent: 'compare', title: T('Ländervergleich', 'Country comparison'),
    lines: [T(`Vergleich geöffnet: ${cs.map(cname).join(', ')}. Kennzahlen lassen sich im Fenster wählen; jeder Wert trägt sein Jahr.`, `Comparison opened: ${cs.map(cname).join(', ')}. Choose indicators in the window; every value carries its year.`), ...(extra?.lines ?? [])],
    rows: extra?.rows, sources: extra?.sources ?? [], method: extra?.method ?? T('Länder aus der Frage erkannt (Natural Earth)', 'countries recognised from the question (Natural Earth)'),
    focus: focusOn(cs.map((c) => ({ lon: c.props.lx, lat: c.props.ly })), 4e6),
  };
}

// ---- electricity in Europe (Energy-Charts, about two hours delayed) ---------------------------------------------------
const POWER_LAYER = 'strom-ee-anteil-erzeugung', TRADE_LAYER = 'strom-handel-saldo';
/** series that are generation (MW, ≥ 0); load, trading and storage charging are not */
const POWER_GEN = ['nuclear', 'fossil_brown_coal_lignite', 'fossil_hard_coal', 'fossil_gas', 'fossil_oil', 'fossil_coal_derived_gas', 'fossil_peat', 'fossil_oil_shale',
  'wind_onshore', 'wind_offshore', 'solar', 'hydro_run_of_river', 'hydro_water_reservoir', 'hydro_pumped_storage', 'battery', 'biomass', 'geothermal', 'marine', 'other_renewables', 'waste', 'others'];
const TRADE_RX = /\b(stromhandel\w*|stromimport\w*|stromexport\w*|stromsaldo|importiert|exportiert|importe?|exporte?|nettoimport\w*|nettoexport\w*|imports?|exports?|electricity trade)\b/;
const mw = (v: number) => (Math.abs(v) >= 1000 ? `${num(v / 1000, 1)} GW` : `${num(v, 0)} MW`);
const pct = (v: number) => `${num(v, 0)} %`;
async function power(p: Parsed): Promise<Answer> {
  const title = T('Strom in Europa', 'Electricity in Europe');
  let env: Envelope<CountrySeriesData>;
  try { env = await getData<CountrySeriesData>('power.europe'); } catch (e) { return fail('power', title, 'Energy-Charts (Fraunhofer ISE)', e); }
  const d = env.data, meta = env.meta, now = Date.now(), maxAge = d.maxAgeMs || 12 * 3600e3;
  const spec = st().catalog.find((l) => l.id === POWER_LAYER);
  const declared = new Set((spec?.fields ?? []).map((f) => f.key));
  const label = (key: string) => { const f = spec?.fields?.find((x) => x.key === key); return f ? (de() ? f.de : f.en) : d.series?.[key]?.name ?? key; };
  const covered = d.covered ?? Object.keys(d.countries);
  const fetched = covered.filter((iso) => d.countries[iso]).length;
  const val = (c: SeriesCountry, key: string, k: number) => { const v = c.s[key]?.[k]; return typeof v === 'number' && Number.isFinite(v) ? v : null; };
  const trade = TRADE_RX.test(p.n), key = trade ? 'cross_border_electricity_trading' : 'renewable_share_of_generation';
  /** a country's latest interval from the last maxAge with a value in `key` (as the map colours it), or with any value when `any` */
  const latest = (iso: string, any: boolean) => {
    const c = d.countries[iso]; if (!c) return null;
    for (const k of any ? [seriesLatest(c, now, key), seriesLatest(c, now)] : [seriesLatest(c, now, key)]) if (k >= 0 && now - c.t[k] <= maxAge) return { c, k, t: c.t[k] };
    return null;
  };
  const pick = (iso: string, k: number) => { const f = seriesFeature(d, iso, now, declared, k); return f ? pickFeature(trade ? TRADE_LAYER : POWER_LAYER, f, meta, 3_000_000) : undefined; };
  const nm = (iso: string) => { const c = countryByIso(iso); return c ? (de() ? c.props.nameDe : c.props.name) : iso; };
  const tradeText = (v: number) => (v >= 0 ? T(`Nettoimport ${mw(v)}`, `net import ${mw(v)}`) : T(`Nettoexport ${mw(-v)}`, `net export ${mw(-v)}`));
  const base = srcOf(meta);
  const lines: string[] = [], rows: Row[] = [], sources: Src[] = [];
  const cs = p.countries.slice(0, 4);
  if (cs.length) {
    for (const cn of cs) {
      const iso = cn.props.iso3, name = cname(cn), c = d.countries[iso];
      if (!covered.includes(iso)) { lines.push(T(`${name}: von Energy-Charts nicht abgedeckt (die Quelle liefert ${covered.length} europäische Länder).`, `${name}: not covered by Energy-Charts (the source covers ${covered.length} European countries).`)); continue; }
      if (!c) { lines.push(T(`${name}: noch nicht abgerufen – ATLAS fragt die ${covered.length} Länder nacheinander ab (die Quelle erlaubt 2 Abrufe pro Minute). Bitte in einigen Minuten erneut fragen.`, `${name}: not fetched yet – ATLAS asks for the ${covered.length} countries one after another (the source allows 2 requests per minute). Please ask again in a few minutes.`)); continue; }
      const l = latest(iso, true);
      if (!l) {
        lines.push(c.err ? T(`${name}: kein Wert aus den letzten ${Math.round(maxAge / 3600e3)} Stunden; letzter Abruf ${when(c.fetched)}: ${c.err}.`, `${name}: no value from the last ${Math.round(maxAge / 3600e3)} hours; last request ${when(c.fetched)}: ${c.err}.`)
          : T(`${name}: Energy-Charts hat für die letzten ${Math.round(maxAge / 3600e3)} Stunden keinen Wert.`, `${name}: Energy-Charts has no value for the last ${Math.round(maxAge / 3600e3)} hours.`));
        continue;
      }
      const { k, t } = l, step = c.step ?? 15;
      const shareG = val(c, 'renewable_share_of_generation', k), shareL = val(c, 'renewable_share_of_load', k), load = val(c, 'load', k), tr = val(c, 'cross_border_electricity_trading', k);
      const gens = POWER_GEN.map((key) => [key, val(c, key, k)] as [string, number | null]).filter((x): x is [string, number] => x[1] != null && x[1] > 0).sort((a, b) => b[1] - a[1]);
      const parts: string[] = [];
      if (shareG != null) parts.push(T(`Anteil Erneuerbarer an der Erzeugung ${pct(shareG)}`, `renewable share of generation ${pct(shareG)}`) + (shareL != null ? T(` (an der Last ${pct(shareL)})`, ` (of load ${pct(shareL)})`) : ''));
      if (load != null) parts.push(T(`Last ${mw(load)}`, `load ${mw(load)}`));
      if (gens.length) parts.push(T('größte Erzeuger: ', 'largest sources: ') + gens.slice(0, 3).map(([key, v]) => `${label(key)} ${mw(v)}`).join(', '));
      if (tr != null) parts.push(T('Außenhandel: ', 'cross-border trade: ') + tradeText(tr));
      lines.push(`${name}, ${utcDate(t)} ${utcTime(t, false)}–${utcTime(t + step * 60e3, false)} UTC (${age(t)}): ${parts.join('; ') || T('keine Angaben', 'no figures')}.`);
      const head = trade ? (tr != null ? tradeText(tr) : '–') : shareG != null ? pct(shareG) : load != null ? mw(load) : '–';
      rows.push({
        key: iso, title: name, value: head, lon: cn.props.lx, lat: cn.props.ly, pick: pick(iso, k),
        sub: [trade || shareG == null ? '' : T('erneuerbar an der Erzeugung', 'renewable share of generation'), load != null ? T(`Last ${mw(load)}`, `load ${mw(load)}`) : '', !trade && tr != null ? tradeText(tr) : '', `${T('Beginn', 'start')} ${utcTime(t, false)} UTC`].filter(Boolean).join(' · '),
      });
      sources.push({ ...base, name: `${base.name} – ${name}`, dataTime: t });
    }
  } else {
    const asc = /\b(niedrigst\w*|geringst\w*|wenigst\w*|kleinst\w*|lowest|least|smallest)\b/.test(p.n);
    const exp = trade && /\b(export\w*|stromexport\w*|nettoexport\w*|exportiert)\b/.test(p.n);
    const list = covered.map((iso) => { const l = latest(iso, false); const v = l ? val(l.c, key, l.k) : null; return l && v != null ? { iso, v, k: l.k, t: l.t, load: val(l.c, 'load', l.k) } : null; })
      .filter((x): x is { iso: string; v: number; k: number; t: number; load: number | null } => !!x)
      .sort((a, b) => (trade ? (exp ? a.v - b.v : b.v - a.v) : (asc ? a.v - b.v : b.v - a.v)));
    for (const x of list.slice(0, p.limit ?? 10)) {
      const c = countryByIso(x.iso);
      rows.push({ key: x.iso, title: nm(x.iso), value: trade ? tradeText(x.v) : pct(x.v), lon: c?.props.lx ?? null, lat: c?.props.ly ?? null, pick: pick(x.iso, x.k),
        sub: [x.load != null ? T(`Last ${mw(x.load)}`, `load ${mw(x.load)}`) : '', `${T('Beginn', 'start')} ${utcTime(x.t, false)} UTC (${age(x.t)})`].filter(Boolean).join(' · ') });
    }
    lines.push(!list.length ? T('Für kein Land liegt ein Wert aus den letzten 12 Stunden vor.', 'No country has a value from the last 12 hours.')
      : trade ? (exp ? T(`Größte Netto-Stromexporteure, je Land letztes Intervall (${list.length} Länder mit Wert):`, `Largest net electricity exporters, latest interval per country (${list.length} countries with a value):`)
        : T(`Größte Netto-Stromimporteure, je Land letztes Intervall (${list.length} Länder mit Wert; negative Salden = Export):`, `Largest net electricity importers, latest interval per country (${list.length} countries with a value; negative balance = export):`))
        : asc ? T(`Niedrigster Anteil Erneuerbarer an der Stromerzeugung, je Land letztes Intervall (${list.length} Länder mit Wert):`, `Lowest renewable share of electricity generation, latest interval per country (${list.length} countries with a value):`)
          : T(`Höchster Anteil Erneuerbarer an der Stromerzeugung, je Land letztes Intervall (${list.length} Länder mit Wert):`, `Highest renewable share of electricity generation, latest interval per country (${list.length} countries with a value):`));
    sources.push(base);
  }
  if (fetched < covered.length) lines.push(T(`${covered.length - fetched} von ${covered.length} Ländern sind noch nicht abgerufen; die Karte füllt sich nach dem ersten Einschalten über rund 20 Minuten.`, `${covered.length - fetched} of ${covered.length} countries are not fetched yet; after first switching on, the map fills over about 20 minutes.`));
  const marks = number(rows);
  return {
    intent: 'power', title, lines, rows, sources, marks,
    focus: focusOn(marks, 3_000_000) ?? { bounds: [-12, 34, 42, 71] },
    layers: [{ id: trade ? TRADE_LAYER : POWER_LAYER }],
    acts: cs.length === 1 && covered.includes(cs[0].props.iso3) ? [{ label: T('Diagramm bei Energy-Charts öffnen', 'Open chart at Energy-Charts'), run: () => { const c = d.countries[cs[0].props.iso3]; if (c && d.link) window.open(d.link.replace('{lang}', de() ? 'de' : 'en').replace('{CC}', c.cc.toUpperCase()), '_blank', 'noopener'); } }] : [],
    method: T('Energy-Charts (Fraunhofer ISE, CC BY 4.0), öffentliche Netto-Stromerzeugung je Land: je Land das letzte Intervall mit Wert (Zeitstempel = Beginn des Intervalls). Erneuerbaren-Anteile und Außenhandelssaldo (+ Import, − Export) berechnet die Quelle; „größte Erzeuger“ sind die drei größten Erzeugungsreihen dieses Intervalls.',
      'Energy-Charts (Fraunhofer ISE, CC BY 4.0), public net electricity generation per country: the latest interval with a value per country (timestamp = start of the interval). Renewable shares and the cross-border balance (+ import, − export) are calculated by the source; "largest sources" are the three largest generation series of that interval.'),
    caveat: T('Keine Echtzeit: Die Werte kommen meist rund zwei Stunden verzögert und zeigen die öffentliche Nettoerzeugung ohne industrielle Eigenerzeugung. Jahreswerte liefert ORION mit Jahreszahl, z. B. „Anteil erneuerbarer Strom Deutschland 2023“.',
      'Not real time: values usually arrive about two hours late and show public net generation without industrial self-supply. For yearly values ask with a year, e.g. "renewable electricity share Germany 2023".'),
  };
}

// ---- layers, places, time ----------------------------------------------------------------------------------------
const LAYER_WORDS = /^(ebene|ebenen|layer|layers|einblenden|ausblenden|einschalten|ausschalten|zeige|zeig|show|hide|toggle|schalte|schalt|aus|ein|an|on|off|bitte|die|der|das|mir|alle|enable|disable|aktiviere|deaktiviere)$/;
async function layer(p: Parsed): Promise<Answer> {
  const off = /\b(ausblenden|ausschalten|verstecke|verbergen|hide|disable|deaktiviere|off)\b/.test(p.n) || /\baus$/.test(p.n);
  const words = restWords(p, LAYER_WORDS);
  const cat: LayerSpec[] = st().catalog;
  const scored = cat.map((l) => {
    const t = nkey(`${l.title.de} ${l.title.en}`), tw = new Set(t.split(' '));
    let s = 0;
    for (const w of words) { if (tw.has(w)) s += 3; else if (t.includes(w)) s += 1.5; }
    return { l, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.l.title.de.length - b.l.title.de.length);
  if (!scored.length) return { intent: 'layer', title: T('Ebenen', 'Layers'), lines: [T(`Keine Ebene passt zu „${words.join(' ')}“. Der Ebenen-Katalog (Taste E) listet alle ${cat.length} Ebenen.`, `No layer matches "${words.join(' ')}". The layer catalogue (key E) lists all ${cat.length} layers.`)], sources: [], method: T('Abgleich mit den Ebenentiteln', 'match against layer titles'), acts: [{ label: T('Ebenen-Katalog öffnen', 'Open layer catalogue'), run: () => st().openWin('layers') }] };
  const top = scored[0], ties = scored.filter((x) => x.s === top.s);
  const name = (l: LayerSpec) => (de() ? l.title.de : l.title.en);
  if (ties.length > 1 && ties.length <= 8) {
    return { intent: 'layer', title: T('Welche Ebene?', 'Which layer?'), lines: [T(`${ties.length} Ebenen passen gleich gut – bitte wählen:`, `${ties.length} layers match equally well – please choose:`)], sources: [], method: T('Abgleich mit den Ebenentiteln', 'match against layer titles'), rows: ties.map(({ l }) => ({ key: l.id, title: name(l), sub: l.nominal ? statusLabel(l.nominal) : '', pick: () => st().toggleLayer(l.id, !off) })) };
  }
  st().toggleLayer(top.l.id, !off);
  const src = top.l.source ? st().sources[top.l.source] : undefined;
  return {
    intent: 'layer', title: name(top.l),
    lines: [T(`Ebene „${name(top.l)}“ ${off ? 'ausgeschaltet' : 'eingeschaltet'}.`, `Layer "${name(top.l)}" switched ${off ? 'off' : 'on'}.`), de() ? top.l.desc.de : top.l.desc.en].filter(Boolean),
    sources: src ? [{ name: src.name, url: src.homepage, license: src.license, status: top.l.nominal }] : [], method: T('Abgleich mit den Ebenentiteln', 'match against layer titles'),
    rows: scored.slice(1, 5).map(({ l }) => ({ key: l.id, title: name(l), sub: T('weitere passende Ebene', 'other matching layer'), pick: () => st().toggleLayer(l.id, !off) })),
  };
}
async function flyto(p: Parsed): Promise<Answer> {
  if (p.place) {
    const pl = p.place, c = countryAt(pl.lon, pl.lat);
    st().select({ kind: 'place', name: pname(pl), lon: pl.lon, lat: pl.lat, data: pl });
    return {
      intent: 'flyto', title: pname(pl), focus: { lon: pl.lon, lat: pl.lat, height: placeHeight(pl) }, marks: [{ lon: pl.lon, lat: pl.lat, label: '●', color: '#39c5cf' }],
      lines: [T(`${pname(pl)} liegt ${c ? `in ${c.nameDe}` : ''} bei ${coord(pl.lat, pl.lon, 3)}${pl.pop ? `; Einwohner laut Natural Earth ${si(pl.pop)} (ohne Bezugsjahr)` : ''}${pl.tz ? `; Zeitzone ${pl.tz}` : ''}.`, `${pname(pl)} is located ${c ? `in ${c.name}` : ''} at ${coord(pl.lat, pl.lon, 3)}${pl.pop ? `; population per Natural Earth ${si(pl.pop)} (no reference year)` : ''}${pl.tz ? `; time zone ${pl.tz}` : ''}.`),
        T('Das Ortsdossier im Inspektor zeigt Ortszeit, Sonne, Wetter, Messstationen und Ereignisse in der Nähe.', 'The place dossier in the inspector shows local time, sun, weather, stations and events nearby.')],
      sources: [{ name: 'Natural Earth', url: 'https://www.naturalearthdata.com/', status: 'PERIODIC', license: T('gemeinfrei', 'public domain') }], method: T('Ortsname aus dem Ortsverzeichnis (Natural Earth, rund 7 300 Orte)', 'place name from the gazetteer (Natural Earth, about 7,300 places)'),
    };
  }
  if (p.countries[0]) return country(p);
  return askPlace('flyto', T('Ort', 'Place'), T('Fliege nach Kapstadt', 'fly to Cape Town'));
}
async function time(p: Parsed): Promise<Answer> {
  const tg = await target(p);
  if (!tg) return askPlace('time', T('Ortszeit', 'Local time'), T('Wie spät ist es in Tokio?', 'What time is it in Tokyo?'));
  const tz = tg.place?.tz || null;
  const now = new Date(), loc = de() ? 'de-DE' : 'en-GB';
  const obs = new Astronomy.Observer(tg.lat, tg.lon, 0), off = (tg.lon / 15) * 3600e3;
  const s0 = new Date(Math.floor((now.getTime() + off) / 86400e3) * 86400e3 - off);
  const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, s0, 1), set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, s0, 1);
  const hm = (d: Date) => d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', timeZone: tz ?? 'UTC' });
  const offTxt = tz ? new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(now).find((x) => x.type === 'timeZoneName')?.value ?? '' : 'UTC';
  return {
    intent: 'time', title: T(`Ortszeit ${tg.label}`, `Local time ${tg.label}`), marks: [{ lon: tg.lon, lat: tg.lat, label: '●', color: '#ffd166' }], focus: { lon: tg.lon, lat: tg.lat, height: 3_000_000 },
    lines: [tz ? T(`In ${tg.label} ist es ${hm(now)} Uhr (${now.toLocaleDateString(loc, { timeZone: tz, weekday: 'long', day: '2-digit', month: '2-digit' })}; ${tz}, ${offTxt}).`, `In ${tg.label} it is ${hm(now)} (${now.toLocaleDateString(loc, { timeZone: tz, weekday: 'long', day: '2-digit', month: '2-digit' })}; ${tz}, ${offTxt}).`) : T(`Für ${tg.label} ist keine Zeitzone hinterlegt; UTC ist ${utcTime(now.getTime(), false)}.`, `No time zone is stored for ${tg.label}; UTC is ${utcTime(now.getTime(), false)}.`),
      rise || set ? T(`Sonnenaufgang ${rise ? hm(rise.date) : '–'}, Sonnenuntergang ${set ? hm(set.date) : '–'}${tz ? '' : ' (UTC)'}.`, `Sunrise ${rise ? hm(rise.date) : '–'}, sunset ${set ? hm(set.date) : '–'}${tz ? '' : ' (UTC)'}.`) : T('Heute weder Sonnenauf- noch -untergang (Polartag oder Polarnacht).', 'Neither sunrise nor sunset today (polar day or polar night).')],
    sources: [{ name: 'Natural Earth / IANA', url: 'https://www.iana.org/time-zones', status: 'PERIODIC' }], method: T('Zeitzone des Ortes (Natural Earth) mit der Zeitzonendatenbank des Browsers; Sonnenzeiten astronomisch berechnet (astronomy-engine), Horizont ohne Gelände', 'time zone of the place (Natural Earth) with the browser\'s time zone database; sun times computed astronomically (astronomy-engine), horizon without terrain'),
  };
}

// ---- research ------------------------------------------------------------------------------------------------------
const RESEARCH_WORDS = /^(unternehmen|firma|firmen|konzern|company|companies|organisation|organization|behorde|authority|lobby|lobbyregister|abgeordnete[rn]?|politiker|politician|ausschreibung|ausschreibungen|tender|recherche|recherchiere|research|suche|search|wer|ist|who|is|nach|zu|uber|about|informationen|info|infos|daten|zeige|find|finde|im|register|handelsregister)$/;
async function research(p: Parsed): Promise<Answer> {
  const words = p.raw.split(/\s+/).filter((w) => !RESEARCH_WORDS.test(nkey(w)) && w.length > 1);
  const q = words.join(' ').replace(/[?!.]+$/, '').trim();
  if (q.length < 2) return askPlace('research', T('Recherche', 'Research'), T('Recherche Hapag-Lloyd', 'research Hapag-Lloyd'));
  let local: any[] = [];
  try { local = (await getJson<any>('/api/osint/search', { q, local: '1', limit: 8 })).local ?? []; } catch { /* the window shows the error */ }
  // the sources the research window will query: connectors with a search that are ready (no key missing)
  let names: string[] = [];
  try { names = ((await getJson<any>('/api/osint/connectors')).connectors ?? []).filter((c: any) => c.access === 'api' && c.search && c.ready).map((c: any) => String(c.name).split(/ – | \(/)[0].trim()); } catch { /* the window lists them */ }
  const via = names.length ? names.join(', ') : T('die angebundenen öffentlichen Quellen', 'the connected public sources');
  st().openWin('workspace');
  import('../intel/state').then((m) => m.useIntel.getState().search(q)).catch(() => {});
  return {
    intent: 'research', title: T(`Recherche „${q}“`, `Research "${q}"`),
    lines: [T(`Das Recherche-Fenster fragt jetzt ${via} nach „${q}“ ab; Treffer erscheinen je Quelle, sobald sie antwortet. ${local.length ? `Im eigenen Bestand: ${local.length} Einträge.` : 'Im eigenen Bestand gibt es noch keinen passenden Eintrag.'}`, `The research window now queries ${via} for "${q}"; hits appear per source as soon as it answers. ${local.length ? `In the local store: ${local.length} entries.` : 'No matching entry in the local store yet.'}`),
      T('Personen erscheinen nur in ihrer öffentlichen beruflichen oder institutionellen Funktion; gleichnamige Einträge werden nie automatisch zusammengeführt.', 'Persons appear only in their public professional or institutional role; entries that merely share a name are never merged.')],
    rows: local.map((e) => ({ key: e.id, title: e.name, sub: [e.type, e.country, e.descr].filter(Boolean).join(' · '), pick: () => import('../intel/state').then((m) => m.openEntity(e.id)) })),
    sources: [], method: T('Suche im Recherche-Modul (eigener Bestand und angebundene öffentliche Register)', 'search in the research module (local store and connected public registers)'),
  };
}

// ---- briefing ------------------------------------------------------------------------------------------------------
async function briefing(p: Parsed): Promise<Answer> {
  const [q, g, k, nw] = await Promise.allSettled([getData('usgs.quakes', { window: 'day', minmag: '4.5' }), getData('gdacs.events'), getData('swpc.kp'), getData('rss.items', { topic: 'all', lang: de() ? 'de' : 'all' }), loadAnomalies()]);
  const { list, error: aerr } = useAnomalies.getState();
  const lines: string[] = [], rows: Row[] = [], sources: Src[] = [];
  const open = list.filter((a) => a.active).sort((a, b) => b.relevance - a.relevance);
  if (!aerr) { sources.push({ name: 'ATLAS Event Engine', status: 'LIVE' }); lines.push(T(`Event Engine: ${num(open.length)} offene Befunde in 14 Tagen${open[0] ? `; höchste Relevanz: ${open[0].title}` : ''}.`, `Event engine: ${num(open.length)} open findings in 14 days${open[0] ? `; highest relevance: ${open[0].titleEn ?? open[0].title}` : ''}.`)); for (const a of open.slice(0, 3)) rows.push({ key: 'a' + a.id, title: de() ? a.title : a.titleEn ?? a.title, sub: [de() ? a.region : a.regionEn ?? a.region, T('Befund', 'finding')].filter(Boolean).join(' · '), color: ANOM_COLOR[a.category], lon: a.lon, lat: a.lat, pick: () => { if (a.lon !== null && a.lat !== null) fly(a.lon, a.lat, 1_200_000); st().openWin('events'); } }); }
  else lines.push(T('Event Engine: nicht erreichbar.', 'Event engine: not reachable.'));
  if (q.status === 'fulfilled') {
    const f = [...q.value.data.features].sort((a: any, b: any) => b.mag - a.mag); sources.push(srcOf(q.value.meta));
    lines.push(f.length ? T(`Erdbeben ab M 4,5 in 24 Stunden: ${num(f.length)}; das stärkste M ${num(f[0].mag, 1)} – ${f[0].title} (${age(f[0].t)}).`, `Earthquakes M4.5+ in 24 hours: ${num(f.length)}; strongest M ${num(f[0].mag, 1)} – ${f[0].title} (${age(f[0].t)}).`) : T('Keine Erdbeben ab M 4,5 in den letzten 24 Stunden.', 'No earthquakes of M4.5+ in the last 24 hours.'));
    if (f[0]) rows.push({ key: 'q' + f[0].id, title: `M ${num(f[0].mag, 1)} · ${f[0].title}`, sub: T('stärkstes Beben (24 h)', 'strongest quake (24 h)'), color: MAG_COLOR(f[0].mag), lon: f[0].lon, lat: f[0].lat, pick: pickFeature('earthquakes', f[0], q.value.meta, 900_000) });
  } else { sources.push({ name: 'USGS', status: 'UNAVAILABLE', error: errText(q.reason) }); lines.push(T('Erdbeben: USGS nicht erreichbar.', 'Earthquakes: USGS not reachable.')); }
  if (g.status === 'fulfilled') {
    const cur = g.value.data.features.filter((x: any) => x.current), hi = cur.filter((x: any) => x.sev >= 2).sort((a: any, b: any) => b.sev - a.sev); sources.push(srcOf(g.value.meta));
    lines.push(T(`GDACS: ${num(cur.length)} laufende Ereignisse, davon ${num(hi.length)} mit Stufe Orange oder Rot.`, `GDACS: ${num(cur.length)} current events, ${num(hi.length)} of them at level orange or red.`));
    for (const x of hi.slice(0, 3)) rows.push({ key: 'g' + x.id, title: x.title, sub: `${x.typeTitle} · ${T('Stufe', 'level')} ${vocab(x.alert, de() ? 'de' : 'en')}`, color: ALERT_COLOR[x.alert], lon: x.lon, lat: x.lat, pick: pickFeature('gdacs-alerts', x, g.value.meta, 1_500_000) });
  } else { sources.push({ name: 'GDACS', status: 'UNAVAILABLE', error: errText(g.reason) }); lines.push(T('GDACS: nicht erreichbar.', 'GDACS: not reachable.')); }
  if (k.status === 'fulfilled') {
    const r: any[] = (Array.isArray(k.value.data) ? k.value.data : k.value.data?.rows ?? []).filter((x: any) => x.kind !== 'predicted' && Number.isFinite(x.kp)); const last = r[r.length - 1]; sources.push(srcOf(k.value.meta));
    if (last) lines.push(T(`Geomagnetik: Kp ${num(last.kp, 2)} (ab ${utcTime(last.t, false)} UTC)${last.kp >= 5 ? ' – geomagnetischer Sturm' : ' – ruhig bis unruhig'}.`, `Geomagnetism: Kp ${num(last.kp, 2)} (from ${utcTime(last.t, false)} UTC)${last.kp >= 5 ? ' – geomagnetic storm' : ' – quiet to unsettled'}.`));
  } else sources.push({ name: 'NOAA SWPC', status: 'UNAVAILABLE', error: errText(k.reason) });
  if (nw.status === 'fulfilled') {
    const f = [...nw.value.data.features].sort((a: any, b: any) => b.t - a.t).slice(0, 4); sources.push(srcOf(nw.value.meta));
    for (const x of f) rows.push({ key: 'n' + x.id, title: x.title, url: x.url, sub: `${x.source} · ${age(x.t)}`, color: '#8fb8de' });
  }
  const marks = number(rows, 7);
  return {
    intent: 'briefing', title: T(`Lagebild ${utcDateTime(Date.now())}`, `Situation ${utcDateTime(Date.now())}`), lines, rows, sources, marks, focus: marks.length > 1 ? { lon: 20, lat: 20, height: 2.0e7 } : focusOn(marks),
    layers: [{ id: 'atlas-auffaelligkeiten' }, { id: 'gdacs-alerts' }, { id: 'earthquakes', opts: { window: 'day', minmag: '4.5' } }],
    acts: [{ label: T('Ausführliches Tagesbriefing öffnen (T)', 'Open the full daily briefing (T)'), run: () => st().openWin('briefing') }],
    method: T('Zusammenstellung aus Event Engine, USGS, GDACS, NOAA SWPC und den Nachrichtenquellen in fester Reihenfolge; keine Gewichtung über Themen hinweg', 'compilation from the event engine, USGS, GDACS, NOAA SWPC and the news sources in fixed order; no weighting across topics'),
  };
}

// ---- help ----------------------------------------------------------------------------------------------------------
export const EXAMPLES: [string, string][] = [
  ['Lagebild', 'situation overview'], ['Stärkste Erdbeben diese Woche', 'strongest earthquakes this week'], ['Erdbeben in Japan', 'earthquakes in Japan'],
  ['Auffälligkeiten Schifffahrt', 'shipping findings'], ['Pegel Elbe', 'water levels Elbe'], ['Wetter in Hamburg', 'weather in Hamburg'],
  ['Unwetterwarnungen', 'severe weather warnings Germany'], ['Luftqualität Berlin', 'air quality Berlin'], ['Kp-Index und Polarlicht', 'Kp index and aurora'],
  ['Verkehr im Suezkanal', 'traffic in the Suez Canal'], ['Wo ist die ISS?', 'where is the ISS?'], ['Brände in Australien', 'fires in Australia'],
  ['Nachrichten zu Japan', 'news about Japan'], ['BIP pro Kopf Deutschland', 'GDP per capita Germany'], ['Vergleiche Deutschland, Frankreich und Italien', 'compare Germany, France and Italy'],
  ['Strommix Frankreich jetzt', 'electricity mix France now'], ['Raketenstarts', 'rocket launches'], ['Vulkane', 'volcanoes'], ['Wie spät ist es in Tokio?', 'what time is it in Tokyo?'], ['Zeige Ebene Satelliten', 'show layer satellites'], ['Recherche Hapag-Lloyd', 'research Hapag-Lloyd'],
];
async function help(): Promise<Answer> {
  return {
    intent: 'help', title: T('Was ORION beantwortet', 'What ORION answers'),
    lines: [T('ORION beantwortet Fragen aus den in ATLAS eingebundenen Daten – regelbasiert und lokal, ohne kostenpflichtigen KI-Dienst. Jede Zahl stammt aus einem Datensatz, dessen Quelle, Status und Stand unter der Antwort stehen. Fällt eine Quelle aus, steht das dort; Ersatzwerte gibt es nicht.', 'ORION answers questions from the data integrated in ATLAS – rule-based and local, without a paid AI service. Every number comes from a dataset whose source, status and data time are listed below the answer. If a source fails, that is shown; there are no substitute values.'),
      T('Antworten schalten passende Ebenen ein, markieren Ergebnisse nummeriert auf dem Globus und fliegen die Kamera hin (abschaltbar). Ein Klick auf eine Zeile öffnet den Datensatz im Inspektor.', 'Answers switch on matching layers, mark results with numbers on the globe and fly the camera there (can be switched off). Clicking a row opens the record in the inspector.')],
    rows: EXAMPLES.map(([d, e]) => ({ key: d, title: de() ? d : e, ask: de() ? d : e })), sources: [], method: T('feste Regeln', 'fixed rules'),
  };
}

// ---- registry ------------------------------------------------------------------------------------------------------
const hasLoc = (p: Parsed) => (p.place || p.countries.length ? 1 : 0);
export const INTENTS: Intent[] = [
  { id: 'help', desc: 'what ORION can do, examples', kw: [[/\b(hilfe|help|was kannst du|what can you|beispiele?|examples?|befehle|commands)\b/, 5]], run: help },
  { id: 'briefing', desc: 'overall current world situation / daily briefing', kw: [[/\b(lage|lagebild|weltlage|uberblick|ueberblick|zusammenfassung|briefing|tagesbriefing|was ist los|was gibt es neues|situation|overview|summary|what'?s (going on|happening|new))\b/, 4]], run: briefing },
  { id: 'quakes', desc: 'earthquakes: strongest/latest, time window, magnitude, region', kw: [[/\b(erdbeben|beben|quakes?|earthquakes?|seism\w*)\b/, 5], [/\bmagnitude\b/, 1]], run: quakes },
  { id: 'anomalies', desc: 'findings of the ATLAS event engine (statistical anomalies)', kw: [[/\b(auffalligkeit\w*|auffaelligkeit\w*|befund\w*|anomal\w*|abweichung\w*|unusual|findings?)\b/, 6]], run: anomalies },
  { id: 'alerts', desc: 'GDACS disaster alerts: cyclones, floods, droughts, wildfires, volcanoes', kw: [[/\b(gdacs|katastroph\w*|disasters?|alerts?|warnstufe)\b/, 5], [/\b(wirbelsturm\w*|zyklon\w*|hurrikan\w*|taifun\w*|cyclones?|hurricanes?|typhoons?|tropensturm|uberschwemmung\w*|flut\w*|floods?|durre\w*|droughts?)\b/, 4], [/\bwarnung(en)?\b/, 1]], run: alerts },
  { id: 'dwd', desc: 'official severe weather warnings for Germany (DWD)', kw: [[/\b(unwetter\w*|wetterwarnung\w*|dwd|glatte\w*|sturmwarnung\w*|severe weather)\b/, 6], [/\bwarnung(en)? (in|fur|for) deutschland\b/, 3]], run: dwd },
  { id: 'gauges', desc: 'water levels of German rivers (PEGELONLINE), floods/low water', kw: [[/\b(pegel\w*|wasserstand\w*|water ?levels?|gauges?|niedrigwasser|tidepegel)\b/, 6], [/\bhochwasser\b/, 3], [/\b(elbe|rhein|donau|weser|mosel|oder|neckar|saale|ems|havel|spree|fulda|werra|lahn|saar|main|ruhr|lippe|kiel kanal|nord ostsee)\b/, 3]], run: gauges },
  { id: 'weather', desc: 'weather and forecast for a place (model)', kw: [[/\b(wetter|weather|vorhersage|forecast|temperatur\w*|temperature|regnet|regen|rain|schnee|snow|wie warm|wie kalt)\b/, 5]], bonus: hasLoc, run: weather },
  { id: 'air', desc: 'air quality at a place', kw: [[/\b(luftqualitat|luftqualitaet|luftgute|luft|feinstaub|pm10|pm2|pm25|stickstoffdioxid|no2|ozon|ozone|air quality|smog|aqi)\b/, 6]], run: air },
  { id: 'space', desc: 'space weather: Kp index, geomagnetic storms, aurora', kw: [[/\b(weltraumwetter|space weather|kp|kp index|geomagnet\w*|sonnensturm|solar storm|polarlicht\w*|nordlicht\w*|aurora|sonnenwind)\b/, 6]], run: space },
  { id: 'chokepoints', desc: 'shipping traffic at straits and canals (Suez, Panama, Hormuz …)', kw: [[/\b(meerenge\w*|suez\w*|panama ?kanal|panamakanal|hormus|hormuz|malakka|malacca|bosporus|gibraltar|mandeb|chokepoints?|straits?|schiffsverkehr|durchfahrt\w*|transits?)\b/, 6], [/\b(kanal|canal|shipping)\b/, 2]], run: chokepoints },
  { id: 'volcanoes', desc: 'volcanic activity (weekly report)', kw: [[/\b(vulkan\w*|volcan\w*|eruption\w*|ausbruch|ausbruche)\b/, 6]], run: volcanoes },
  { id: 'fires', desc: 'active fires from satellites (NASA FIRMS)', kw: [[/\b(feuer|brande?|braende|brandherd\w*|fires?|waldbrand\w*|wildfires?|buschfeuer|hotspots?|firms)\b/, 5]], run: fires },
  { id: 'launches', desc: 'upcoming rocket launches', kw: [[/\b(raketenstart\w*|rakete\w*|rocket\w*|launch\w*|spacex|weltraumstart\w*)\b/, 6], [/\bstarts?\b/, 1]], run: launches },
  { id: 'iss', desc: 'current position of the ISS or Tiangong', kw: [[/\b(iss|raumstation|space station|tiangong)\b/, 7]], run: iss },
  { id: 'news', desc: 'headlines from the subscribed news sources, by country or keyword', kw: [[/\b(nachricht\w*|meldung\w*|news|schlagzeile\w*|headlines?|berichte|neuigkeit\w*)\b/, 5]], run: news },
  { id: 'indicator', desc: 'country indicator value (GDP, inflation, population, life expectancy …)', kw: [[IND_RX, 4], [/\b(kennzahl\w*|indikator\w*|indicators?|statistik\w*|quote|rate|anteil|rangliste|ranking)\b/, 1]], bonus: (p) => (p.countries.length ? 1 : 0), run: indicator },
  { id: 'power', desc: 'current electricity mix, load and cross-border trade per European country (Energy-Charts, ~2 h delayed)',
    kw: [[/\b(strommix|netzlast|residuallast|stromhandel\w*|stromimport\w*|stromexport\w*|stromsaldo|power mix|electricity mix|generation mix|grid load|residual load|electricity trade)\b/, 7],
      [/\b(stromerzeugung|stromproduktion|electricity generation|power generation)\b/, 4], [/\b(strom|stroms|electricity)\b/, 3],
      [/\b(okostrom|windstrom|solarstrom|atomstrom|kohlestrom)\b/, 3], [/\b(strom|electricity)\b.*\b(import|export)\w*|\b(import|export)\w*\b.*\b(strom|electricity)\b/, 3], [/\b(erneuerbar\w*|renewables?|kernkraft\w*|importiert|exportiert|nettoimport\w*|nettoexport\w*)\b/, 2]],
    bonus: (p) => (p.year ? -5 : 0) + (/\b(jetzt|gerade|aktuell\w*|derzeit|momentan|heute|now|current\w*|currently|today|live)\b/.test(p.n) ? 3 : 0), run: power },
  { id: 'compare', desc: 'compare several countries', kw: [[/\b(vergleich\w*|compare|comparison|versus|vs)\b/, 5]], bonus: (p) => (p.countries.length >= 2 ? 2 : -3), run: compare },
  { id: 'layer', desc: 'switch a map layer on or off', kw: [[/\b(ebene|ebenen|layers?)\b/, 5], [/\b(einblenden|ausblenden|einschalten|ausschalten|toggle)\b/, 3]], run: layer },
  { id: 'time', desc: 'local time, sunrise and sunset at a place', kw: [[/\b(uhrzeit|wie spat|wie spaet|ortszeit|local time|what time|sonnenaufgang|sonnenuntergang|sunrise|sunset)\b/, 6]], run: time },
  { id: 'flyto', desc: 'fly the camera to a place or country, where is …', kw: [[/\b(fliege?|fly|gehe? zu|go to|navigier\w*|wo liegt|where is|zeig mir|zoom)\b/, 4]], bonus: (p) => (hasLoc(p) ? 1 : -4), run: flyto },
  { id: 'country', desc: 'country profile / dossier', kw: [[/\b(dossier|landerprofil|landerdossier|country profile|steckbrief|profil)\b/, 5]], bonus: (p) => (p.countries.length ? 1 : -4), run: country },
  { id: 'research', desc: 'research companies, organisations, public office-holders, tenders in public registers', kw: [[/\b(recherche\w*|unternehmen|firma|konzern|lobby\w*|abgeordnete\w*|ausschreibung\w*|handelsregister|tender\w*|company|organisation|wer ist|who is)\b/, 4]], run: research },
];

/** pick the intent for a parsed question; null when no rule applies */
export function route(p: Parsed): { intent: Intent; score: number } | null {
  let best: { intent: Intent; score: number } | null = null;
  for (const it of INTENTS) {
    let s = 0;
    for (const [rx, w] of it.kw) if (rx.test(p.n)) s += w;
    if (!s) continue;
    s += it.bonus?.(p) ?? 0;
    if (!best || s > best.score) best = { intent: it, score: s };
  }
  if (best && best.score >= 3) return best;
  // a bare country or place: dossier or fly-to
  if (p.countries.length >= 2 && !p.place) return { intent: INTENTS.find((i) => i.id === 'compare')!, score: 2 };
  if (p.place) return { intent: INTENTS.find((i) => i.id === 'flyto')!, score: 2 };
  if (p.countries.length) return { intent: INTENTS.find((i) => i.id === 'country')!, score: 2 };
  return null;
}
export const byId = (id: string) => INTENTS.find((i) => i.id === id) ?? null;
