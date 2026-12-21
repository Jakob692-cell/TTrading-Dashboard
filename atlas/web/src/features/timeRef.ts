// Time Machine (spec §7): what every active layer shows relative to the time line. Measured, reconstructed, estimated
// and forecast data are kept apart; layers that do not follow the time line are named as such, so that the current
// state is never mistaken for the state at the chosen instant (and old data never for current data).
//
// Renderers that follow the time line report `runtime.time` (see LayerRuntime.time); every other layer shows the last
// fetched state. The kind comes from the layer's own declaration (spec.timeKind) or else from its data status.
import type { LayerRuntime, LayerSpec, TimeKind, TimeRef, TimeSpan } from '../app/types';
import { useStore } from '../app/store';

export const KIND_ORDER: TimeKind[] = ['MEASURED', 'RECONSTRUCTED', 'ESTIMATED', 'FORECAST', 'COMPUTED', 'CURRENT', 'USER'];
/** kinds that can appear as bands on the time line (CURRENT and USER layers have no position on it) */
export const BAND_KINDS: TimeKind[] = ['MEASURED', 'RECONSTRUCTED', 'ESTIMATED', 'FORECAST', 'COMPUTED'];

export const KIND_LABEL: Record<TimeKind, [string, string]> = {
  MEASURED: ['gemessen', 'measured'],
  RECONSTRUCTED: ['rekonstruiert', 'reconstructed'],
  ESTIMATED: ['geschätzt', 'estimated'],
  FORECAST: ['Prognose', 'forecast'],
  COMPUTED: ['berechnet', 'computed'],
  CURRENT: ['aktueller Stand', 'current state'],
  USER: ['eigene Datei', 'own file'],
};
export const KIND_DEF: Record<TimeKind, [string, string]> = {
  MEASURED: ['beobachtet oder gemessen: Sensoren, Satellitenaufnahmen, gemeldete Ereignisse, amtlich erhobene Werte', 'observed or measured: sensors, satellite images, reported events, officially collected values'],
  RECONSTRUCTED: ['nachträglich aus Beobachtungen zu einem lückenlosen Bild zusammengesetzt (Analyse, Reanalyse) – zwischen den Messpunkten gerechnet', 'assembled afterwards from observations into a gap-free picture (analysis, reanalysis) – computed between the measuring points'],
  ESTIMATED: ['Modellwerte oder Schätzungen, keine direkte Messung', 'model values or estimates, no direct measurement'],
  FORECAST: ['Vorhersage für einen späteren Zeitpunkt', 'prediction for a later time'],
  COMPUTED: ['für den gewählten Zeitpunkt berechnet (Sonnenstand, Bahnen aus Bahnelementen)', 'computed for the chosen instant (sun position, orbits from orbital elements)'],
  CURRENT: ['folgt der Zeitleiste nicht: zeigt den zuletzt abgerufenen Stand', 'does not follow the time line: shows the last fetched state'],
  USER: ['vom Nutzer geladene Datei, Zeitbezug laut Datei', 'file loaded by the user, time reference as in the file'],
};

export function kindOfStatus(s: string | null | undefined): TimeKind | null {
  switch (s) {
    case 'LIVE': case 'DELAYED': case 'PERIODIC': case 'HISTORICAL': return 'MEASURED';
    case 'ESTIMATED': return 'ESTIMATED';
    case 'FORECAST': return 'FORECAST';
    case 'COMPUTED': return 'COMPUTED';
    case 'USER': return 'USER';
    default: return null;
  }
}

export interface RefRow { spec: LayerSpec; rt: LayerRuntime | undefined; ref: TimeRef; kind: TimeKind }

/** the layer's relation to the time line as shown now */
export function refOf(spec: LayerSpec, rt: LayerRuntime | undefined): RefRow {
  const ref: TimeRef = rt?.time ?? { follows: 'no' };
  let kind: TimeKind;
  if (spec.file) kind = 'USER';
  else if (ref.follows === 'no') kind = 'CURRENT';
  else if (ref.follows === 'computed') kind = 'COMPUTED';
  else kind = ref.kind ?? spec.timeKind ?? kindOfStatus(rt?.status) ?? kindOfStatus(rt?.meta?.status) ?? kindOfStatus(spec.nominal) ?? 'MEASURED';
  return { spec, rt, ref, kind };
}

/** active layers in catalogue order with their time reference */
export function useTimeRefs(): RefRow[] {
  const catalog = useStore((s) => s.catalog);
  const layers = useStore((s) => s.layers);
  const runtime = useStore((s) => s.runtime);
  return catalog.filter((l) => layers[l.id]?.on).map((l) => refOf(l, runtime[l.id]));
}

/** union of the spans of one kind, clipped to [a, b] and merged where they touch */
export function bandSegments(rows: RefRow[], kind: TimeKind, a: number, b: number): { a: number; b: number; layers: string[] }[] {
  const raw: { a: number; b: number; id: string }[] = [];
  for (const r of rows) {
    if (r.kind === 'CURRENT' || r.kind === 'USER') continue;
    const spans: TimeSpan[] = r.ref.spans?.length ? r.ref.spans : r.ref.follows === 'computed' ? [{ a, b }] : [];
    for (const s of spans) {
      const k = s.k ?? r.kind;
      if (k !== kind) continue;
      const lo = Math.max(a, s.a), hi = Math.min(b, s.b);
      if (hi > lo) raw.push({ a: lo, b: hi, id: r.spec.id });
    }
  }
  raw.sort((x, y) => x.a - y.a);
  const out: { a: number; b: number; layers: string[] }[] = [];
  const gap = (b - a) * 0.002;
  for (const s of raw) {
    const last = out[out.length - 1];
    if (last && s.a <= last.b + gap) { last.b = Math.max(last.b, s.b); if (!last.layers.includes(s.id)) last.layers.push(s.id); }
    else out.push({ a: s.a, b: s.b, layers: [s.id] });
  }
  return out;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** the time of the shown data in the precision the layer works with */
export function atLabel(t: number, unit: TimeRef['unit']): string {
  const d = new Date(t);
  const ymd = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  if (unit === 'year') return String(d.getUTCFullYear());
  if (unit === 'month') return ymd.slice(0, 7);
  if (unit === 'day') return ymd;
  return `${ymd} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

/** does the shown data belong to the chosen instant (within the precision of the layer)? */
export function matchesCursor(ref: TimeRef, cursor: number): boolean {
  if (ref.at === null || ref.at === undefined) return false;
  const d = new Date(cursor), x = new Date(ref.at);
  switch (ref.unit) {
    case 'year': return d.getUTCFullYear() === x.getUTCFullYear();
    case 'month': return d.getUTCFullYear() === x.getUTCFullYear() && d.getUTCMonth() === x.getUTCMonth();
    case 'day': return Math.abs(cursor - ref.at) < 1.5 * 86400e3;
    default: return Math.abs(cursor - ref.at) < 3 * 3600e3;
  }
}
