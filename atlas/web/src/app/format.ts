// Number, unit and time formatting (German/English). Measurements are shown in monospace by the UI.
import { useStore } from './store';

export const lang = () => useStore.getState().lang;
const loc = () => (lang() === 'de' ? 'de-DE' : 'en-GB');

export function num(v: number | null | undefined, digits = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '–';
  return v.toLocaleString(loc(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
/** compact number with sensible precision (1 234 567 → 1,23 Mio.) */
export function si(v: number | null | undefined, digits = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '–';
  const a = Math.abs(v), de = lang() === 'de';
  const u = a >= 1e12 ? [1e12, de ? ' Bio.' : ' tn'] : a >= 1e9 ? [1e9, de ? ' Mrd.' : ' bn'] : a >= 1e6 ? [1e6, de ? ' Mio.' : ' M'] : a >= 1e4 ? [1e3, de ? ' Tsd.' : ' k'] : null;
  if (!u) return num(v, a >= 100 || Number.isInteger(v) ? 0 : a >= 10 ? 1 : 2);
  return num(v / (u[0] as number), digits) + u[1];
}
export function auto(v: number): string {
  const a = Math.abs(v);
  if (a === 0) return '0';
  if (a >= 1e4) return si(v);
  if (Number.isInteger(v)) return num(v, 0);
  return num(v, a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : a >= 0.01 ? 3 : 5);
}
const pad = (n: number, w = 2) => String(n).padStart(w, '0');
export function utcTime(t: number, sec = true): string { const d = new Date(t); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${sec ? ':' + pad(d.getUTCSeconds()) : ''}`; }
export function utcDate(t: number): string { const d = new Date(t); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; }
export function utcDateTime(t: number | null | undefined): string { return t ? `${utcDate(t)} ${utcTime(t, false)} UTC` : '–'; }
export function localDateTime(t: number): string { return new Date(t).toLocaleString(loc(), { dateStyle: 'medium', timeStyle: 'short' }); }
export function age(t: number | null | undefined, now = Date.now()): string {
  if (!t) return '–';
  const s = Math.round((now - t) / 1000), de = lang() === 'de', a = Math.abs(s);
  const txt = a < 60 ? `${a} s` : a < 3600 ? `${Math.round(a / 60)} min` : a < 86400 ? `${Math.round(a / 3600)} h` : a < 86400 * 60 ? `${Math.round(a / 86400)} ${de ? 'T' : 'd'}` : a < 86400 * 730 ? `${Math.round(a / 86400 / 30.44)} ${de ? 'Mon.' : 'mo'}` : `${Math.round(a / 86400 / 365.25)} ${de ? 'J.' : 'y'}`;
  return s >= 0 ? (de ? `vor ${txt}` : `${txt} ago`) : (de ? `in ${txt}` : `in ${txt}`);
}
export function duration(ms: number): string {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60} s` : s < 86400 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : `${Math.floor(s / 86400)} d ${Math.floor((s % 86400) / 3600)} h`;
}
export function coord(lat: number, lon: number, digits = 3): string {
  return `${Math.abs(lat).toFixed(digits)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(digits)}°${lon >= 0 ? (lang() === 'de' ? 'O' : 'E') : 'W'}`;
}
export function dist(m: number): string { return m >= 1e6 ? `${num(m / 1000, 0)} km` : m >= 1e4 ? `${num(m / 1000, 1)} km` : m >= 1000 ? `${num(m / 1000, 2)} km` : `${num(m, 0)} m`; }
export function area(m2: number): string { return m2 >= 1e6 ? `${auto(m2 / 1e6)} km²` : m2 >= 1e4 ? `${num(m2 / 1e4, 2)} ha` : `${num(m2, 0)} m²`; }

/** format a feature field according to the layer's field spec */
export function fmtField(v: any, fmt?: string): string {
  if (v === null || v === undefined || v === '') return '–';
  switch (fmt) {
    case 'int': return num(+v, 0);
    case '0.0': return num(+v, 1);
    case '0.00': return num(+v, 2);
    case '0.000': return num(+v, 3);
    // as delivered: every digit the source gives (an official rate like 1,0704 must not be shown as 1,07)
    case 'exact': return Number.isFinite(+v) ? (+v).toLocaleString(loc(), { maximumFractionDigits: 10 }) : String(v);
    case 'si': return si(+v);
    case 'pct': return num(+v, 1) + ' %';
    case 'datetime': return utcDateTime(+v);
    case 'date': return typeof v === 'number' ? utcDate(v) : String(v);
    case 'age': return age(+v);
    case 'bool': return v && v !== '0' ? (lang() === 'de' ? 'ja' : 'yes') : (lang() === 'de' ? 'nein' : 'no');
    case 'deg': return num(+v, 0) + '°';
    case 'duration': return duration(+v);
    default: return typeof v === 'number' ? auto(v) : Array.isArray(v) ? v.join(', ') : String(v);
  }
}
const STATUS_DE: Record<string, string> = { LIVE: 'LIVE', DELAYED: 'VERZÖGERT', PERIODIC: 'PERIODISCH', HISTORICAL: 'HISTORISCH', ESTIMATED: 'GESCHÄTZT', FORECAST: 'PROGNOSE', OFFLINE: 'OFFLINE', UNAVAILABLE: 'NICHT VERFÜGBAR', LOADING: 'LÄDT', COMPUTED: 'BERECHNET', USER: 'EIGENE DATEI' };
const STATUS_EN: Record<string, string> = { LIVE: 'LIVE', DELAYED: 'DELAYED', PERIODIC: 'PERIODIC', HISTORICAL: 'HISTORICAL', ESTIMATED: 'ESTIMATED', FORECAST: 'FORECAST', OFFLINE: 'OFFLINE', UNAVAILABLE: 'UNAVAILABLE', LOADING: 'LOADING', COMPUTED: 'COMPUTED', USER: 'OWN FILE' };
export const statusLabel = (s: string) => (lang() === 'de' ? STATUS_DE : STATUS_EN)[s] ?? s;
