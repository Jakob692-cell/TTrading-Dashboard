// Own files (GeoJSON, CSV, KML/KMZ, GPX): one layer may hold points, lines and areas at once. The rows of the file are
// shared by the ordinary point, line and polygon renderers; each draws only its own geometry type, and a pick {L, i}
// resolves to row i of the file.
import type { Feature } from '../../app/types';
import { tr } from '../../app/store';
import type { PickId, RCtx, Renderer, RendererCtor } from '../base';
import { USER_DATA } from '../userdata';
import { PointsRenderer } from './points';
import { LinesRenderer, PolygonsRenderer } from './vector';

const EMPTY: Feature = {};
const isPoly = (f: Feature) => Array.isArray(f.polygons);
const isLine = (f: Feature) => !isPoly(f) && Array.isArray(f.paths);
const isPoint = (f: Feature) => !isPoly(f) && !isLine(f) && Number.isFinite(f.lon) && Number.isFinite(f.lat);

export class UserFileRenderer implements Renderer {
  private parts: { r: Renderer; shown: number }[] = [];
  private rows: Feature[];
  constructor(private c: RCtx) {
    const d = USER_DATA.get(c.spec.id);
    this.rows = d?.rows ?? [];
    const col = d?.color ?? c.spec.style?.color ?? '#5ad1e6';
    const label = d?.titleField ? { field: d.titleField, max: 200, maxKm: 2500 } : undefined;
    const add = (Ctor: RendererCtor, style: Record<string, any>, keep: (f: Feature) => boolean) => {
      const rows = this.rows.map((f) => (keep(f) ? f : EMPTY));
      if (!rows.some((f) => f !== EMPTY)) return;
      const part = { r: null as unknown as Renderer, shown: 0 };
      this.parts.push(part);
      part.r = new Ctor({
        ...c, spec: { ...c.spec, style },
        report: (p) => {
          if (p.shown === undefined) { c.report(p); return; }
          part.shown = p.shown;
          c.report({ ...p, shown: this.parts.reduce((s, x) => s + x.shown, 0) });
        },
      });
      part.r.setData({ features: rows }, null);
    };
    add(PolygonsRenderer, { fill: col, fillOpacity: 0.25, stroke: col, strokeWidth: 1.6 }, isPoly);
    add(LinesRenderer, { color: col, width: 2.4 }, isLine);
    add(PointsRenderer, { color: col, size: 5.5, shape: 'circle', label }, isPoint);
    if (!this.parts.length) c.report({ shown: 0 });
    c.report({ count: d?.total ?? this.rows.length, note: d?.notes.length ? d.notes.join(' ') : null });
  }
  /** the rows come from the file (constructor), not from a dataset */
  setData() {}
  apply() { for (const p of this.parts) p.r.apply(); }
  setTime(t: number | null) { for (const p of this.parts) p.r.setTime?.(t); }
  tick(dt: number, now: number) { for (const p of this.parts) p.r.tick?.(dt, now); }
  resolve(id: PickId): Feature | null { return this.rows[id.i] ?? null; }
  credit() { const f = this.c.spec.file; return f ? `${tr('Eigene Datei', 'Own file')}: ${f.name}` : null; }
  destroy() { for (const p of this.parts) p.r.destroy(); this.parts = []; }
}
