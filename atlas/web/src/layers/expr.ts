// Style expressions (colour / number by feature field) and colour maps shared by all renderers.
import type { Expr } from '../app/types';

export type RGBA = [number, number, number, number]; // 0..1

export function hex(c: string): RGBA {
  const h = c.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h.slice(0, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a];
}
export const css = (c: RGBA, a = c[3]) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${+a.toFixed(3)})`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: RGBA, b: RGBA, t: number): RGBA => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];

export type Getter = (i: number, field: string) => any;

/** table abstraction over row features and columnar datasets */
export interface Table { n: number; get: Getter; row: (i: number) => any; lon: (i: number) => number; lat: (i: number) => number }
export function toTable(data: any): Table {
  if (data && Array.isArray(data.features)) {
    const f = data.features;
    return { n: f.length, get: (i, k) => f[i][k], row: (i) => f[i], lon: (i) => f[i].lon, lat: (i) => f[i].lat };
  }
  if (data && typeof data.n === 'number' && Array.isArray(data.lon)) {
    const cols = Object.keys(data).filter((k) => Array.isArray(data[k]) && data[k].length === data.n);
    return {
      n: data.n, get: (i, k) => data[k]?.[i],
      row: (i) => { const o: any = { id: i }; for (const k of cols) o[k] = data[k][i]; return o; },
      lon: (i) => data.lon[i], lat: (i) => data.lat[i],
    };
  }
  if (Array.isArray(data)) return { n: data.length, get: (i, k) => data[i][k], row: (i) => data[i], lon: (i) => data[i].lon, lat: (i) => data[i].lat };
  return { n: 0, get: () => undefined, row: () => null, lon: () => 0, lat: () => 0 };
}

export function compileColor(e: Expr<string> | undefined, fallback = '#c9d1d9'): (g: Getter, i: number) => RGBA {
  if (e === undefined || e === null) { const c = hex(fallback); return () => c; }
  if (typeof e === 'string') { const c = hex(e); return () => c; }
  if ('stops' in e) {
    const xs = e.stops.map((s) => s[0]), cs = e.stops.map((s) => hex(s[1]));
    const f = e.field;
    return (g, i) => {
      const v = +g(i, f);
      if (!Number.isFinite(v)) return cs[0];
      if (v <= xs[0]) return cs[0];
      for (let k = 1; k < xs.length; k++) if (v <= xs[k]) return mix(cs[k - 1], cs[k], (v - xs[k - 1]) / (xs[k] - xs[k - 1]));
      return cs[cs.length - 1];
    };
  }
  const m: Record<string, RGBA> = {}; for (const [k, v] of Object.entries(e.map)) m[k] = hex(v);
  const d = hex(e.default ?? fallback), f = e.field;
  return (g, i) => m[String(g(i, f))] ?? d;
}
export function compileNum(e: Expr<number> | undefined, fallback: number): (g: Getter, i: number) => number {
  if (e === undefined || e === null) return () => fallback;
  if (typeof e === 'number') return () => e;
  if ('stops' in e) {
    const xs = e.stops.map((s) => s[0]), ys = e.stops.map((s) => s[1]), f = e.field;
    return (g, i) => {
      const v = +g(i, f);
      if (!Number.isFinite(v)) return ys[0];
      if (v <= xs[0]) return ys[0];
      for (let k = 1; k < xs.length; k++) if (v <= xs[k]) return lerp(ys[k - 1], ys[k], (v - xs[k - 1]) / (xs[k] - xs[k - 1]));
      return ys[ys.length - 1];
    };
  }
  const m = e.map, d = e.default ?? fallback, f = e.field;
  return (g, i) => m[String(g(i, f))] ?? d;
}

// ---- colour maps: [position 0..1, hex(+alpha)] -------------------------------------------------------
const MAPS: Record<string, [number, string][]> = {
  turbo: [[0, '#30123b'], [0.13, '#4669e0'], [0.26, '#26b7ee'], [0.4, '#2ee6a0'], [0.53, '#a4fc3c'], [0.66, '#f0cb30'], [0.8, '#fb7e21'], [0.92, '#d23105'], [1, '#7a0403']],
  viridis: [[0, '#440154'], [0.25, '#3b528b'], [0.5, '#21918c'], [0.75, '#5ec962'], [1, '#fde725']],
  inferno: [[0, '#000004'], [0.25, '#57106e'], [0.5, '#bc3754'], [0.75, '#f98e09'], [1, '#fcffa4']],
  magma: [[0, '#000004'], [0.25, '#51127c'], [0.5, '#b73779'], [0.75, '#fc8961'], [1, '#fcfdbf']],
  plasma: [[0, '#0d0887'], [0.25, '#7e03a8'], [0.5, '#cc4778'], [0.75, '#f89540'], [1, '#f0f921']],
  blues: [[0, '#0b1d33'], [0.35, '#1d4f8f'], [0.7, '#4c9be8'], [1, '#d6ecff']],
  greens: [[0, '#0d2014'], [0.35, '#1f6a3a'], [0.7, '#52b96a'], [1, '#d8f5c8']],
  ylorrd: [[0, '#ffffcc'], [0.25, '#fed976'], [0.5, '#fd8d3c'], [0.75, '#e31a1c'], [1, '#800026']],
  rdbu: [[0, '#2166ac'], [0.25, '#67a9cf'], [0.5, '#f1f1f1'], [0.75, '#ef8a62'], [1, '#b2182b']],
  temp: [[0, '#7a1fa2'], [0.14, '#3b3fc4'], [0.3, '#2f8fd8'], [0.44, '#59d0c8'], [0.52, '#d9efd0'], [0.62, '#f6e27a'], [0.75, '#f59a3a'], [0.88, '#dd3a2a'], [1, '#7d0a2c']],
  cloud: [[0, '#ffffff00'], [0.25, '#ffffff22'], [0.6, '#ffffff99'], [1, '#ffffffee']],
  aurora: [[0, '#39ff8800'], [0.08, '#39ff8833'], [0.3, '#4dffa0aa'], [0.6, '#c8ff5fd0'], [0.85, '#ffb347e6'], [1, '#ff5a4df2']],
  rain: [[0, '#4c8dff00'], [0.04, '#6fb6ff66'], [0.2, '#3b82f6cc'], [0.45, '#22c55ee0'], [0.65, '#facc15ee'], [0.85, '#f97316f2'], [1, '#dc2626ff']],
};
export const COLORMAP_NAMES = Object.keys(MAPS);
const lutCache = new Map<string, Uint8ClampedArray>();
/** 256-entry RGBA lookup table */
export function lut(name: string): Uint8ClampedArray {
  let l = lutCache.get(name);
  if (l) return l;
  const stops = (MAPS[name] ?? MAPS.viridis).map(([p, c]) => [p, hex(c)] as [number, RGBA]);
  l = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let k = 1; while (k < stops.length - 1 && t > stops[k][0]) k++;
    const [p0, c0] = stops[k - 1], [p1, c1] = stops[k];
    const c = mix(c0, c1, Math.min(1, Math.max(0, (t - p0) / (p1 - p0 || 1))));
    l[i * 4] = c[0] * 255; l[i * 4 + 1] = c[1] * 255; l[i * 4 + 2] = c[2] * 255; l[i * 4 + 3] = c[3] * 255;
  }
  lutCache.set(name, l);
  return l;
}
export function rampCss(name: string): string {
  return `linear-gradient(90deg, ${(MAPS[name] ?? MAPS.viridis).map(([p, c]) => `${css(hex(c))} ${p * 100}%`).join(', ')})`;
}
export function stopsCss(stops: [number, string][]): string {
  const a = stops[0][0], b = stops[stops.length - 1][0];
  return `linear-gradient(90deg, ${stops.map(([v, c]) => `${c} ${((v - a) / (b - a || 1)) * 100}%`).join(', ')})`;
}
export function sampleStops(stops: [number, string][], v: number): RGBA {
  if (v <= stops[0][0]) return hex(stops[0][1]);
  for (let k = 1; k < stops.length; k++) if (v <= stops[k][0]) return mix(hex(stops[k - 1][1]), hex(stops[k][1]), (v - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]));
  return hex(stops[stops.length - 1][1]);
}

// ---- sprites: white shapes tinted per feature ----------------------------------------------------------
const SPR = 64;
const sprites = new Map<string, HTMLCanvasElement>();
export const SPRITE_PX = SPR;
export function sprite(shape: string): HTMLCanvasElement {
  let c = sprites.get(shape);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = SPR;
  const g = c.getContext('2d')!;
  const m = SPR / 2, r = SPR / 2 - 5;
  g.lineJoin = 'round';
  const fillStroke = () => { g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); };
  g.beginPath();
  switch (shape) {
    case 'ring': g.arc(m, m, r - 3, 0, Math.PI * 2); g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,0.45)'; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); break;
    case 'pulse': g.arc(m, m, r - 1, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); break;
    case 'square': g.rect(m - r * 0.78, m - r * 0.78, r * 1.56, r * 1.56); fillStroke(); break;
    case 'diamond': g.moveTo(m, m - r); g.lineTo(m + r, m); g.lineTo(m, m + r); g.lineTo(m - r, m); g.closePath(); fillStroke(); break;
    case 'triangle': g.moveTo(m, m - r); g.lineTo(m + r * 0.92, m + r * 0.78); g.lineTo(m - r * 0.92, m + r * 0.78); g.closePath(); fillStroke(); break;
    case 'cross': { const w = r * 0.34; g.moveTo(m - w, m - r); g.lineTo(m + w, m - r); g.lineTo(m + w, m - w); g.lineTo(m + r, m - w); g.lineTo(m + r, m + w); g.lineTo(m + w, m + w); g.lineTo(m + w, m + r); g.lineTo(m - w, m + r); g.lineTo(m - w, m + w); g.lineTo(m - r, m + w); g.lineTo(m - r, m - w); g.lineTo(m - w, m - w); g.closePath(); fillStroke(); break; }
    case 'star': { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(m + Math.cos(a) * rr, m + Math.sin(a) * rr); } g.closePath(); fillStroke(); break; }
    case 'hex': { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6; g.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); } g.closePath(); fillStroke(); break; }
    case 'plane': { g.translate(m, m); const s = r / 12; g.moveTo(0, -12 * s); g.lineTo(1.7 * s, -5 * s); g.lineTo(11 * s, 2.5 * s); g.lineTo(11 * s, 5 * s); g.lineTo(1.7 * s, 2 * s); g.lineTo(1.2 * s, 8 * s); g.lineTo(4.5 * s, 10.5 * s); g.lineTo(4.5 * s, 12 * s); g.lineTo(0, 10.8 * s); g.lineTo(-4.5 * s, 12 * s); g.lineTo(-4.5 * s, 10.5 * s); g.lineTo(-1.2 * s, 8 * s); g.lineTo(-1.7 * s, 2 * s); g.lineTo(-11 * s, 5 * s); g.lineTo(-11 * s, 2.5 * s); g.lineTo(-1.7 * s, -5 * s); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.stroke(); break; }
    case 'ship': { g.translate(m, m); const s = r / 12; g.moveTo(0, -12 * s); g.lineTo(4.6 * s, -4 * s); g.lineTo(4.6 * s, 10 * s); g.lineTo(-4.6 * s, 10 * s); g.lineTo(-4.6 * s, -4 * s); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.stroke(); break; }
    case 'arrow': { g.translate(m, m); const s = r / 12; g.moveTo(0, -12 * s); g.lineTo(7.5 * s, 10 * s); g.lineTo(0, 5.5 * s); g.lineTo(-7.5 * s, 10 * s); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.stroke(); break; }
    default: g.arc(m, m, r - 2, 0, Math.PI * 2); fillStroke();
  }
  sprites.set(shape, c);
  return c;
}
