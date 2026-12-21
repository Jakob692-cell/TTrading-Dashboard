// Renderer contract shared by all layer kinds.
import { Cartesian3, Color } from 'cesium';
import type { GlobeEngine } from '../globe/engine';
import type { Feature, LayerRuntime, LayerSpec, LayerUser, Meta, TimeRef } from '../app/types';
import type { Getter, RGBA, Table } from './expr';

export interface PickId { L: string; i: number; k?: string }
export interface RCtx {
  eng: GlobeEngine; spec: LayerSpec;
  user: () => LayerUser;
  /** option value (user choice or the option's default) */
  opt: (key: string) => any;
  /** selected instant in ms, or null when the globe shows "now" */
  time: () => number | null;
  report: (p: Partial<LayerRuntime>) => void;
  reload: () => void;
}
export interface Renderer {
  setData(data: any, meta: Meta | null): void;
  /** options / opacity changed */
  apply(): void;
  resolve?(id: PickId): Feature | null;
  tick?(dt: number, now: number): void;
  setTime?(t: number | null): void;
  sample?(lon: number, lat: number): { value: number; unit?: string; label?: string } | null;
  credit?(): string | null;
  destroy(): void;
}
export type RendererCtor = new (c: RCtx) => Renderer;

export const toColor = (c: RGBA, a = 1) => new Color(c[0], c[1], c[2], c[3] * a);
export const pos = (lon: number, lat: number, h = 0) => Cartesian3.fromDegrees(lon, lat, h);
export const finite = (v: any): v is number => typeof v === 'number' && Number.isFinite(v);

/** earliest and latest value of a time field (ms) over all features, or null */
export function timeSpanOf(t: Table, field: string | undefined): [number, number] | null {
  if (!field) return null;
  let a = Infinity, b = -Infinity;
  for (let i = 0; i < t.n; i++) { const v = +t.get(i, field); if (Number.isFinite(v)) { if (v < a) a = v; if (v > b) b = v; } }
  return a <= b ? [a, b] : null;
}
/** time reference of a layer whose features carry a time field: it shows what happened up to the chosen instant;
 *  `newest` is the latest feature time actually drawn (null: nothing up to that instant) */
export function eventTimeRef(span: [number, number] | null, newest: number): TimeRef {
  return { follows: 'time', at: Number.isFinite(newest) ? newest : null, unit: 'minute', spans: span ? [{ a: span[0], b: Math.max(span[1], span[0] + 60e3) }] : [] };
}

/** feature filter compiled from the layer's filter options */
export function buildFilter(spec: LayerSpec, opt: (k: string) => any): ((g: Getter, i: number) => boolean) | null {
  const tests: ((g: Getter, i: number) => boolean)[] = [];
  for (const o of spec.options ?? []) {
    if (!o.filter) continue;
    const v = opt(o.key);
    const { field, op } = o.filter;
    if (o.type === 'toggle') {
      if (!v) continue;
      tests.push(op === '!=' ? (g, i) => !g(i, field) : (g, i) => !!g(i, field));
      continue;
    }
    if (v === undefined || v === null || v === '' || v === 'all') continue;
    if (op === '>=') { const n = +v; tests.push((g, i) => +g(i, field) >= n); }
    else if (op === '<=') { const n = +v; tests.push((g, i) => +g(i, field) <= n); }
    else if (op === '==') { const s = String(v); tests.push((g, i) => String(g(i, field)) === s); }
    else if (op === '!=') { const s = String(v); tests.push((g, i) => String(g(i, field)) !== s); }
    else if (op === 'in') { const set = new Set(Array.isArray(v) ? v.map(String) : String(v).split(',')); tests.push((g, i) => set.has(String(g(i, field)))); }
  }
  if (!tests.length) return null;
  return (g, i) => { for (const t of tests) if (!t(g, i)) return false; return true; };
}
/** style value that may be overridden by an option with style:'<key>' */
export function styleVal<T>(c: RCtx, key: string, fallback: T): T {
  const o = (c.spec.options ?? []).find((x) => x.style === key);
  if (o) { const v = c.opt(o.key); if (v !== undefined && v !== null && v !== '') return v as T; }
  const v = c.spec.style?.[key];
  return v === undefined ? fallback : v;
}
const urls = new Map<string, string>();
export function spriteUrl(shape: string, make: (s: string) => HTMLCanvasElement): string {
  let u = urls.get(shape);
  if (!u) { u = make(shape).toDataURL(); urls.set(shape, u); }
  return u;
}
