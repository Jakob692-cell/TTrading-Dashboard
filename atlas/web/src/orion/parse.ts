// ORION question parsing: normalisation, time windows, magnitudes, counts, radii, and the countries and places a
// question names. Matching is deterministic and local; names come from the reference data ATLAS already ships
// (Natural Earth countries and populated places), so a place is never guessed.
import { countryIndex, loadPlaces, type Place } from '../globe/reference';

export type CI = Awaited<ReturnType<typeof countryIndex>>[number];
export type Win = 'hour' | 'day' | 'week' | 'month' | 'year';

/** lower case, ß → ss, accents removed, punctuation reduced to spaces */
export const norm = (s: string) => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.,+\-/% ]+/g, ' ').replace(/\s+/g, ' ').trim();
/** key for name matching: additionally folds the ASCII spellings of umlauts (Tuerkei = Türkei) and hyphens */
export const nkey = (s: string) => norm(s).replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').replace(/[.,]/g, '').replace(/[-/]/g, ' ').replace(/\s+/g, ' ').trim();

export interface Parsed {
  raw: string; n: string; toks: string[];
  win: Win | null; year: number | null; minmag: number | null; limit: number | null; radius: number | null; newest: boolean;
  countries: CI[]; place: Place | null; placeLabel: string | null;
  /** tokens (of nkey(raw)) that name a country or place */
  used: Set<number>; ktoks: string[];
}

// words that never start a place or country match
const STOP = new Set(('der die das den dem des ein eine einen einer und oder in im am an auf aus bei mit nach von vor zu zum zur fur uber unter um wie was wo wer wann welche welcher welches ist sind war gibt es gab heute gestern morgen jetzt '
  + 'aktuell aktuelle aktuellen neueste neuesten letzte letzten starkste starksten grosste grossten zeige zeig mir bitte alle alles mal noch '
  + 'the a an of in on at to for from with what where when which who is are was show me latest current strongest biggest largest today yesterday now all '
  + 'woche monat stunde tag tage tagen days week month hour year jahr km magnitude ab over above near nahe neben gibt welt world weltweit global '
  + 'ebene layer land country stadt city ort place region gebiet nord sud ost west north south east').split(' '));

const ALIAS: [string, string][] = [
  ['usa', 'USA'], ['vereinigte staaten', 'USA'], ['vereinigten staaten', 'USA'], ['amerika', 'USA'], ['america', 'USA'], ['united states', 'USA'],
  ['uk', 'GBR'], ['grossbritannien', 'GBR'], ['great britain', 'GBR'], ['britain', 'GBR'], ['england', 'GBR'], ['vereinigtes konigreich', 'GBR'],
  ['russland', 'RUS'], ['russia', 'RUS'], ['sudkorea', 'KOR'], ['south korea', 'KOR'], ['nordkorea', 'PRK'], ['north korea', 'PRK'],
  ['turkei', 'TUR'], ['turkiye', 'TUR'], ['turkey', 'TUR'], ['niederlande', 'NLD'], ['holland', 'NLD'], ['tschechien', 'CZE'], ['czechia', 'CZE'],
  ['vae', 'ARE'], ['uae', 'ARE'], ['emirate', 'ARE'], ['elfenbeinkuste', 'CIV'], ['ivory coast', 'CIV'], ['kongo', 'COD'], ['dr kongo', 'COD'],
  ['iran', 'IRN'], ['syrien', 'SYR'], ['syria', 'SYR'], ['vietnam', 'VNM'], ['laos', 'LAO'], ['bolivien', 'BOL'], ['venezuela', 'VEN'], ['tansania', 'TZA'],
];

let dicts: Promise<{ cmap: Map<string, CI>; pmap: Map<string, Place>; iso: Map<string, CI> }> | null = null;
export function loadDicts() {
  if (!dicts) dicts = Promise.all([countryIndex(), loadPlaces()]).then(([cs, ps]) => {
    const cmap = new Map<string, CI>(), iso = new Map<string, CI>(), pmap = new Map<string, Place>();
    const addC = (s: string | null | undefined, c: CI) => { if (!s) return; const k = nkey(s); if (k.length >= 3 && !cmap.has(k)) cmap.set(k, c); };
    for (const c of cs) { iso.set(c.props.iso3, c); addC(c.props.nameDe, c); addC(c.props.name, c); addC(c.props.nameLong, c); addC(c.props.formal, c); }
    for (const [k, i] of ALIAS) { const c = iso.get(i); if (c && !cmap.has(k)) cmap.set(k, c); }
    const addP = (s: string | 0 | null | undefined, p: Place) => {
      if (!s) return; const k = nkey(s); if (k.length < 3 || STOP.has(k)) return;
      const o = pmap.get(k); if (!o || p.pop > o.pop) pmap.set(k, p);
    };
    for (const p of ps) { addP(p.name, p); addP(p.nameDe, p); }
    return { cmap, pmap, iso };
  }).catch((e) => { dicts = null; throw e; });
  return dicts;
}
export async function countryByKey(s: string): Promise<CI | null> { const d = await loadDicts(); return d.cmap.get(nkey(s)) ?? d.iso.get(s.toUpperCase()) ?? null; }
export async function placeByKey(s: string): Promise<Place | null> { const d = await loadDicts(); return d.pmap.get(nkey(s)) ?? null; }

const num = (s: string) => Number(s.replace(',', '.'));
const LOC_PREP = new Set(['in', 'im', 'bei', 'um', 'nahe', 'near', 'around', 'at', 'fur', 'for', 'nach', 'von', 'aus', 'uber', 'about', 'an', 'am', 'vor']);

export async function parse(raw: string): Promise<Parsed> {
  const n = norm(raw);
  const p: Parsed = { raw, n, toks: n.split(' '), win: null, year: null, minmag: null, limit: null, radius: null, newest: false, countries: [], place: null, placeLabel: null, used: new Set(), ktoks: [] };
  // time window
  if (/\b(letzte[nr]? stunde|last hour|past hour|vergangene[nr]? stunde|stundlich)\b/.test(n)) p.win = 'hour';
  else if (/\b(heute|today|24 ?h|24 stunden|24 hours|letzten tag|gestern|yesterday|seit gestern|last day|past day)\b/.test(n)) p.win = 'day';
  else if (/\b(diese[rn]? woche|letzte[nr]? woche|woche|wochen|week|7 tage|7 days|sieben tage|seven days)\b/.test(n)) p.win = 'week';
  else if (/\b(monat|month|30 tage|30 days|4 wochen)\b/.test(n)) p.win = 'month';
  else if (/\b(jahr|year|12 monate)\b/.test(n)) p.win = 'year';
  const y = n.match(/\b(19[0-9]{2}|20[0-9]{2})\b/);
  if (y) { const v = +y[1]; if (v >= 1900 && v <= new Date().getUTCFullYear()) { p.year = v; if (!p.win) p.win = 'year'; } }
  // magnitude
  const m = n.match(/\b(?:m|mag|magnitude|starke)\s*(?:>=?|ab|uber|mindestens|grosser als|over|above|at least|of)?\s*(\d(?:[.,]\d)?)\b/) ?? n.match(/\b(?:ab|uber|mindestens|over|above|at least|>=?)\s*(?:m|magnitude|starke)\s*(\d(?:[.,]\d)?)\b/) ?? n.match(/\bm\s?(\d(?:[.,]\d)?)\s?\+/);
  if (m) { const v = num(m[1]); if (v >= 1 && v <= 9.5) p.minmag = v; }
  // count
  const c = n.match(/\b(?:top|die|the)?\s*(\d{1,2})\s+(?:starkste[n]?|grosste[n]?|neueste[n]?|letzte[n]?|hochste[n]?|wichtigste[n]?|strongest|largest|biggest|latest|newest|most recent|highest|top)\b/) ?? n.match(/\btop\s*(\d{1,2})\b/);
  if (c) { const v = +c[1]; if (v >= 1 && v <= 25) p.limit = v; }
  // radius
  const r = n.match(/\b(?:umkreis von|im umkreis|umkreis|within|radius(?: von| of)?)\s*(\d{1,4})\s*km\b/) ?? n.match(/\b(\d{1,4})\s*km\s*(?:umkreis|radius|um|around)\b/);
  if (r) { const v = +r[1]; if (v >= 1 && v <= 5000) p.radius = v; }
  p.newest = /\b(neueste[n]?|jungste[n]?|aktuellste[n]?|latest|newest|most recent|zuletzt)\b/.test(n);
  // countries and places
  const { cmap, pmap, iso } = await loadDicts();
  const kt = nkey(raw).split(' ').filter(Boolean);
  p.ktoks = kt;
  const preps = new Set<number>();
  kt.forEach((w, i) => { if (LOC_PREP.has(w)) preps.add(i + 1); });
  type Cand = { kind: 'c' | 'p'; i: number; len: number; c?: CI; pl?: Place; label: string };
  const cands: Cand[] = [];
  for (let len = 4; len >= 1; len--) {
    for (let i = 0; i + len <= kt.length; i++) {
      if (STOP.has(kt[i])) continue;
      const k = kt.slice(i, i + len).join(' ');
      if (len === 1 && STOP.has(k)) continue;
      const cc = cmap.get(k);
      if (cc) cands.push({ kind: 'c', i, len, c: cc, label: kt.slice(i, i + len).join(' ') });
      const pl = pmap.get(k);
      // a place needs a preposition before it ("in Hamburg") unless it is a large city or capital
      if (pl && (preps.has(i) || pl.pop >= 250_000 || pl.capital)) cands.push({ kind: 'p', i, len, pl, label: kt.slice(i, i + len).join(' ') });
    }
  }
  // ISO codes are accepted only when typed in capitals ("DEU", "FRA") – in lower case they are ordinary words
  for (const t of raw.match(/\b[A-Z]{3}\b/g) ?? []) { const cc = iso.get(t); if (cc && !p.countries.includes(cc)) cands.push({ kind: 'c', i: kt.indexOf(t.toLowerCase()), len: 1, c: cc, label: t }); }
  cands.sort((a, b) => b.len - a.len || (a.kind === b.kind ? 0 : a.kind === 'c' ? -1 : 1));
  for (const cd of cands) {
    if (cd.i >= 0) { let free = true; for (let j = cd.i; j < cd.i + cd.len; j++) if (p.used.has(j)) free = false; if (!free) continue; for (let j = cd.i; j < cd.i + cd.len; j++) p.used.add(j); }
    if (cd.kind === 'c' && cd.c && !p.countries.includes(cd.c)) p.countries.push(cd.c);
    else if (cd.kind === 'p' && cd.pl && !p.place) { p.place = cd.pl; p.placeLabel = cd.label; }
  }
  // keep the countries in the order they were named
  p.countries.sort((a, b) => firstIdx(kt, a) - firstIdx(kt, b));
  return p;
}
function firstIdx(kt: string[], c: CI): number {
  const names = [c.props.nameDe, c.props.name].filter(Boolean).map((s) => nkey(s as string).split(' ')[0]);
  const i = kt.findIndex((w) => names.includes(w));
  return i < 0 ? 99 : i;
}

/** the words of the question that are neither entities nor in the given ignore list – used for free-text filters */
export function restWords(p: Parsed, ignore: RegExp): string[] {
  return p.ktoks.filter((w, i) => !p.used.has(i) && !STOP.has(w) && w.length >= 3 && !ignore.test(w) && !/^\d+$/.test(w));
}

export function km(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(a)));
}
