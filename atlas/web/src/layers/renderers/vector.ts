// Line, polygon and arc features, batched into few GPU primitives with per-feature colours.
import {
  Primitive, GeometryInstance, PolylineGeometry, PolylineColorAppearance, PolygonGeometry, PolygonHierarchy, PerInstanceColorAppearance,
  ColorGeometryInstanceAttribute, ArcType, Cartesian3, Cartographic, EllipsoidGeodesic, Math as CMath,
} from 'cesium';
import type { Feature } from '../../app/types';
import { buildFilter, eventTimeRef, timeSpanOf, toColor, type PickId, type RCtx, type Renderer } from '../base';
import { compileColor, compileNum, toTable, type Table } from '../expr';

function ring(flat: number[], h = 0): Cartesian3[] {
  const out: Cartesian3[] = [];
  let pl = NaN, pa = NaN;
  for (let k = 0; k + 1 < flat.length; k += 2) {
    const lo = flat[k], la = flat[k + 1];
    if (!Number.isFinite(lo) || !Number.isFinite(la) || (lo === pl && la === pa)) continue;
    out.push(Cartesian3.fromDegrees(lo, Math.max(-89.999, Math.min(89.999, la)), h));
    pl = lo; pa = la;
  }
  return out;
}
/** positions of a ring without the closing duplicate; null if degenerate */
function polyRing(flat: number[]): Cartesian3[] | null {
  const r = ring(flat);
  if (r.length > 1 && Cartesian3.equalsEpsilon(r[0], r[r.length - 1], 1e-9)) r.pop();
  return r.length >= 3 ? r : null;
}

abstract class Batched implements Renderer {
  protected prims: Primitive[] = [];
  protected t: Table = toTable(null);
  private gen = 0;
  private span: [number, number] | null = null;
  constructor(protected c: RCtx) {}
  setData(data: any) { this.t = toTable(data); this.span = timeSpanOf(this.t, this.c.spec.timeField); this.rebuild(); }
  apply() { this.rebuild(); }
  setTime() { if (this.c.spec.timeField) this.rebuild(); }
  protected abstract make(i: number, opacity: number, out: { fills: GeometryInstance[]; lines: GeometryInstance[] }): void;
  protected rebuild() {
    const old = this.prims; this.prims = [];
    const scene = this.c.eng.scene;
    const { spec } = this.c, t = this.t;
    const filter = buildFilter(spec, this.c.opt);
    const op = (spec.style?.opacity ?? 1) * this.c.user().opacity;
    const sel = this.c.time(), tf = spec.timeField;
    const out = { fills: [] as GeometryInstance[], lines: [] as GeometryInstance[] };
    let shown = 0, newest = -Infinity;
    for (let i = 0; i < t.n; i++) {
      if (filter && !filter(t.get, i)) continue;
      const tv = tf ? +t.get(i, tf) : NaN;
      if (tf && sel !== null && tv > sel) continue;
      const before = out.fills.length + out.lines.length;
      try { this.make(i, op, out); } catch { /* skip malformed feature */ }
      if (out.fills.length + out.lines.length > before) { shown++; if (tv > newest) newest = tv; }
    }
    const big = out.fills.length + out.lines.length > 300;
    if (out.fills.length) this.prims.push(scene.primitives.add(new Primitive({ geometryInstances: out.fills, appearance: new PerInstanceColorAppearance({ flat: true, translucent: true, closed: false }), asynchronous: big })));
    if (out.lines.length) this.prims.push(scene.primitives.add(new Primitive({ geometryInstances: out.lines, appearance: new PolylineColorAppearance({ translucent: true }), asynchronous: big })));
    // keep the previous geometry visible until the new one is ready (no flicker on refresh)
    const g = ++this.gen;
    const drop = () => { for (const p of old) scene.primitives.remove(p); };
    if (!big || !old.length) drop();
    else {
      const t0 = performance.now();
      const wait = () => { if (g !== this.gen || this.prims.every((p) => (p as any).ready) || performance.now() - t0 > 8000) drop(); else requestAnimationFrame(wait); };
      wait();
    }
    this.c.report({ shown, ...(tf ? { time: eventTimeRef(this.span, newest) } : {}) });
  }
  resolve(id: PickId): Feature | null { return id.i < this.t.n ? this.t.row(id.i) : null; }
  destroy() { this.gen++; for (const p of this.prims) this.c.eng.scene.primitives.remove(p); this.prims = []; }
}

export class LinesRenderer extends Batched {
  private colorF = compileColor(this.c.spec.style?.color, '#39c5cf');
  private widthF = compileNum(this.c.spec.style?.width, 1.5);
  protected make(i: number, op: number, out: { lines: GeometryInstance[] }) {
    const paths: number[][] = this.t.get(i, 'paths') ?? (this.t.get(i, 'path') ? [this.t.get(i, 'path')] : []);
    const col = ColorGeometryInstanceAttribute.fromColor(toColor(this.colorF(this.t.get, i), op));
    const w = this.widthF(this.t.get, i);
    const id: PickId = { L: this.c.spec.id, i };
    for (const p of paths) {
      const positions = ring(p, this.c.spec.style?.altitude ?? 0);
      if (positions.length < 2) continue;
      out.lines.push(new GeometryInstance({ geometry: new PolylineGeometry({ positions, width: w, vertexFormat: PolylineColorAppearance.VERTEX_FORMAT, arcType: ArcType.GEODESIC }), attributes: { color: col }, id }));
    }
  }
}

export class PolygonsRenderer extends Batched {
  private st = this.c.spec.style ?? {};
  private fillF = this.st.fill !== undefined ? compileColor(this.st.fill) : null;
  private heightF = this.st.height !== undefined ? compileNum(this.st.height, 0) : null;
  protected make(i: number, op: number, out: { fills: GeometryInstance[]; lines: GeometryInstance[] }) {
    const polys: number[][][] = this.t.get(i, 'polygons') ?? [];
    const st = this.st;
    const id: PickId = { L: this.c.spec.id, i };
    const fill = this.fillF ? ColorGeometryInstanceAttribute.fromColor(toColor(this.fillF(this.t.get, i), op * (st.fillOpacity ?? 0.35))) : null;
    const strokeCol = st.stroke ? ColorGeometryInstanceAttribute.fromColor(toColor(compileColor(st.stroke)(this.t.get, i), op)) : null;
    const h = this.heightF ? this.heightF(this.t.get, i) : 0;
    for (const poly of polys) {
      if (!poly?.length) continue;
      const outer = polyRing(poly[0]);
      if (!outer) continue;
      if (fill) {
        const holes = poly.slice(1).map(polyRing).filter((r): r is Cartesian3[] => !!r).map((r) => new PolygonHierarchy(r));
        out.fills.push(new GeometryInstance({
          geometry: new PolygonGeometry({ polygonHierarchy: new PolygonHierarchy(outer, holes), height: 0, extrudedHeight: h > 0 ? h : undefined, vertexFormat: PerInstanceColorAppearance.FLAT_VERTEX_FORMAT, arcType: ArcType.GEODESIC, granularity: CMath.toRadians(2) }),
          attributes: { color: fill }, id,
        }));
      }
      if (strokeCol) for (const r of poly) {
        const positions = ring(r); if (positions.length < 2) continue;
        out.lines.push(new GeometryInstance({ geometry: new PolylineGeometry({ positions, width: st.strokeWidth ?? 1.2, vertexFormat: PolylineColorAppearance.VERTEX_FORMAT, arcType: ArcType.GEODESIC }), attributes: { color: strokeCol }, id }));
      }
    }
  }
}

const geod = new EllipsoidGeodesic();
export class ArcsRenderer extends Batched {
  private colorF = compileColor(this.c.spec.style?.color, '#ffb020');
  private widthF = compileNum(this.c.spec.style?.width, 1.5);
  protected make(i: number, op: number, out: { lines: GeometryInstance[] }) {
    const a = this.t.get(i, 'from'), b = this.t.get(i, 'to');
    if (!a || !b || !Number.isFinite(a[0]) || !Number.isFinite(b[0]) || (a[0] === b[0] && a[1] === b[1])) return;
    geod.setEndPoints(Cartographic.fromDegrees(a[0], a[1]), Cartographic.fromDegrees(b[0], b[1]));
    const d = geod.surfaceDistance;
    if (!Number.isFinite(d) || d < 1) return;
    const n = Math.max(12, Math.min(72, Math.round(d / 150000)));
    const top = Math.min(1.6e6, d * 0.16) * (this.c.spec.style?.lift ?? 1);
    const positions: Cartesian3[] = [];
    for (let k = 0; k <= n; k++) {
      const f = k / n, c = geod.interpolateUsingFraction(f);
      positions.push(Cartesian3.fromRadians(c.longitude, c.latitude, Math.sin(Math.PI * f) * top));
    }
    out.lines.push(new GeometryInstance({
      geometry: new PolylineGeometry({ positions, width: this.widthF(this.t.get, i), vertexFormat: PolylineColorAppearance.VERTEX_FORMAT, arcType: ArcType.NONE }),
      attributes: { color: ColorGeometryInstanceAttribute.fromColor(toColor(this.colorF(this.t.get, i), op)) }, id: { L: this.c.spec.id, i } as PickId,
    }));
  }
}
