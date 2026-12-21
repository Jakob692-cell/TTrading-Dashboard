// Country indicator series (server dataset "indicator.series", catalogue in server/core/indicators.mjs) and the
// statistics the dossier and the comparison window derive from them. Everything here is computed from the same
// envelope the server delivered — nothing is filled in: missing years stay null, projections stay marked.
import { getData, getJson } from '../app/api';
import type { Envelope } from '../app/types';
import { fmtField } from '../app/format';

export interface Ind { id: string; p: string; code: string; cat: string; de: string; en: string; unit: string; fmt: string; scale: string; pal: string; dir: number; kindAll?: string; projFrom?: number }
export interface IndProvider { id: string; name: string; license: string; url: string; title: string | null; citation: string | null; updated: string | null }
export interface IndData { id: string; years: number[]; series: Record<string, (number | null)[]>; world: (number | null)[] | null; fc: number | null; est: boolean; provider: IndProvider }
export type Range = '1990' | '1960' | 'all';

export const IND_CATS: Record<string, [string, string]> = {
  population: ['Bevölkerung', 'Population'], economy: ['Wirtschaft', 'Economy'], energy: ['Energie & Klima', 'Energy & climate'], digital: ['Digitales', 'Digital'],
  geopolitics: ['Politik & Entwicklung', 'Politics & development'], environment: ['Umwelt', 'Environment'], aviation: ['Verkehr', 'Transport'], maritime: ['Schifffahrt & Handel', 'Shipping & trade'],
};

let indP: Promise<Ind[]> | null = null;
export function loadIndicators(): Promise<Ind[]> {
  if (!indP) indP = getJson<{ indicators: Ind[] }>('/api/indicators').then((r) => r.indicators).catch((e) => { indP = null; throw e; });
  return indP;
}

// one envelope per indicator, shared by dossier and comparison; refetched after TTL (the server caches for days)
const TTL = 20 * 60e3;
const cache = new Map<string, { at: number; p: Promise<Envelope<IndData>> }>();
export function loadSeries(id: string): Promise<Envelope<IndData>> {
  const c = cache.get(id);
  if (c && Date.now() - c.at < TTL) return c.p;
  const p = getData<IndData>('indicator.series', { id });
  cache.set(id, { at: Date.now(), p });
  p.catch(() => { if (cache.get(id)?.p === p) cache.delete(id); });
  return p;
}

export const FMT: Record<string, string> = { usd: 'si', pct: '0.0', num: '0.00', int: 'si' };
export const fmtInd = (v: number | null | undefined, ind: Pick<Ind, 'fmt'>) => (v === null || v === undefined || !Number.isFinite(v) ? '–' : fmtField(v, FMT[ind.fmt] ?? '0.00'));

/** totals (not rates): a median of countries says little about them — the share of the provider's world value does */
export const ABSOLUTE = new Set(['population', 'gdp', 'gdp_ppp', 'exports_usd', 'imports_usd', 'reserves', 'fdi_inflow_usd', 'military_spending_usd', 'armed_forces', 'co2_total', 'co2_cumulative', 'ghg_total', 'elec_generation', 'primary_energy', 'oil_production', 'gas_production', 'coal_production', 'oil_reserves', 'gas_reserves', 'air_passengers', 'air_departures', 'air_freight', 'container_traffic', 'rail_lines', 'tourism_arrivals', 'patent_applications', 'refugees_by_origin', 'refugees_by_asylum', 'net_migration', 'deforestation', 'tree_cover_loss']);

/** last year that is an observation (later years are projections: IMF WEO, UN WPP via OWID) */
export function lastObsYear(d: IndData): number { return Math.min(new Date().getUTCFullYear(), d.fc ? d.fc - 1 : Infinity); }
export const isProj = (d: IndData, y: number) => d.fc !== null && y >= d.fc;

export function valueAt(d: IndData, iso: string, year: number): number | null {
  const k = year - d.years[0];
  const v = d.series[iso]?.[k];
  return v === undefined ? null : v;
}
/** most recent observed (non-projected) value */
export function latestOf(d: IndData, iso: string, maxYear = lastObsYear(d)): { v: number; y: number } | null {
  const arr = d.series[iso];
  if (!arr) return null;
  for (let k = d.years.length - 1; k >= 0; k--) {
    if (d.years[k] > maxYear) continue;
    const v = arr[k];
    if (v !== null && v !== undefined) return { v, y: d.years[k] };
  }
  return null;
}

export interface YearStats { med: (number | null)[]; n: number[]; maxN: number; minShown: number }
const statsCache = new WeakMap<IndData, YearStats>();
/** median of all countries with a value in the same year. Years in which fewer than 60 % of the best-covered
 *  year's countries (or fewer than 20) reported are left out: early reporters are not a representative sample. */
export function yearStats(d: IndData): YearStats {
  let s = statsCache.get(d);
  if (s) return s;
  const ny = d.years.length;
  const cols: number[][] = Array.from({ length: ny }, () => []);
  for (const arr of Object.values(d.series)) for (let k = 0; k < ny; k++) { const v = arr[k]; if (v !== null && v !== undefined) cols[k].push(v); }
  const n = cols.map((c) => c.length), maxN = Math.max(0, ...n), minShown = Math.max(20, Math.ceil(maxN * 0.6));
  const med = cols.map((c) => {
    if (c.length < minShown) return null;
    c.sort((a, b) => a - b);
    const m = c.length % 2 ? c[(c.length - 1) / 2] : (c[c.length / 2 - 1] + c[c.length / 2]) / 2;
    return +m.toPrecision(7);
  });
  s = { med, n, maxN, minShown };
  statsCache.set(d, s);
  return s;
}
export function medianAt(d: IndData, year: number): { v: number | null; n: number } {
  const st = yearStats(d), k = year - d.years[0];
  return k < 0 || k >= d.years.length ? { v: null, n: 0 } : { v: st.med[k], n: st.n[k] };
}
/** rank (1 = highest value) among all countries with a value in that year */
export function rankIn(d: IndData, iso: string, year: number): { rank: number; n: number } | null {
  const k = year - d.years[0], mine = d.series[iso]?.[k];
  if (mine === null || mine === undefined) return null;
  let higher = 0, n = 0;
  for (const arr of Object.values(d.series)) { const v = arr[k]; if (v === null || v === undefined) continue; n++; if (v > mine) higher++; }
  return { rank: higher + 1, n };
}
/** share of the provider's own world aggregate (World Bank "World", IMF "WEOWORLD", OWID "World") in the same year */
export function worldShare(d: IndData, iso: string, year: number): number | null {
  const k = year - d.years[0], w = d.world?.[k], v = d.series[iso]?.[k];
  return w && v !== null && v !== undefined && Number.isFinite(w) && w !== 0 ? v / w : null;
}

/** index window [i0, i1] (inclusive) into d.years for a chart of the given countries */
export function chartWindow(d: IndData, isos: string[], range: Range, withMedian: boolean): { i0: number; i1: number } | null {
  const thisYear = new Date().getUTCFullYear();
  const cap = range === 'all' ? Infinity : thisYear + 10; // projections beyond ten years only in "all years"
  const from = range === '1990' ? 1990 : range === '1960' ? 1960 : -Infinity;
  let i0 = Infinity, i1 = -Infinity;
  for (const iso of isos) {
    const arr = d.series[iso]; if (!arr) continue;
    for (let k = 0; k < arr.length; k++) { const y = d.years[k]; if (y < from || y > cap || arr[k] === null || arr[k] === undefined) continue; if (k < i0) i0 = k; if (k > i1) i1 = k; }
  }
  if (!Number.isFinite(i0)) return null;
  if (withMedian) { const med = yearStats(d).med; for (let k = med.length - 1; k > i1; k--) if (med[k] !== null && d.years[k] <= cap) { i1 = k; break; } }
  return { i0, i1 };
}
/** first/last year with a value and the number of years without one in between */
export function coverage(years: number[], vals: (number | null)[]): { first: number; last: number; gaps: number; n: number } | null {
  let a = -1, b = -1, n = 0;
  vals.forEach((v, i) => { if (v !== null && v !== undefined) { if (a < 0) a = i; b = i; n++; } });
  return a < 0 ? null : { first: years[a], last: years[b], gaps: b - a + 1 - n, n };
}

// ---- CSV ------------------------------------------------------------------------------------------------
type Cell = string | number | boolean | null | undefined;
export function toCsv(rows: Cell[][]): string {
  const esc = (x: Cell) => {
    if (x === null || x === undefined) return '';
    if (typeof x === 'number') return Number.isFinite(x) ? String(x) : '';
    let s = String(x);
    if (/^[=+@\t\r]/.test(s)) s = "'" + s; // keep spreadsheet programs from evaluating text cells
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n';
}
export function downloadCsv(name: string, rows: Cell[][]) {
  const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export const isoStamp = (t: number | null | undefined) => (t ? new Date(t).toISOString().replace(/\.\d{3}Z$/, 'Z') : '');
export const fileStamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
