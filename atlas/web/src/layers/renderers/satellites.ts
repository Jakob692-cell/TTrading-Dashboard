// Satellites: positions are COMPUTED in the browser (SGP4) from orbital elements published by CelesTrak.
// The elements are real and dated (epoch); the positions between element updates are a physical model, labelled as such.
import { PointPrimitiveCollection, Color, Cartesian3, Primitive, GeometryInstance, PolylineGeometry, PolylineColorAppearance, ColorGeometryInstanceAttribute, ArcType, type PointPrimitive } from 'cesium';
import type { Feature, Meta } from '../../app/types';
import { useStore } from '../../app/store';
import type { PickId, RCtx, Renderer } from '../base';

const REGIME = [
  { max: 2000, c: Color.fromCssColorString('#39c5cf') },      // LEO
  { max: 30000, c: Color.fromCssColorString('#ffb020') },     // MEO
  { max: 40000, c: Color.fromCssColorString('#ff6b5a') },     // GEO belt
  { max: Infinity, c: Color.fromCssColorString('#b48cff') },  // HEO / beyond
];
/** positions are computed for the chosen instant from orbital elements (follows the time line, kind COMPUTED) */
const SAT_TIME = { follows: 'computed', unit: 'minute' } as const;
export class SatellitesRenderer implements Renderer {
  private pts: PointPrimitiveCollection; private items: PointPrimitive[] = [];
  private w: Worker; private rows: any[][] = []; private gen = 0; private ready = false;
  private buf: Float32Array | null = null; private t0 = 0; private dt = 1000; private busy = false; private lastReq = 0;
  private track: Primitive | null = null; private selected = -1; private detailReq = 0;
  private details = new Map<number, any>(); private unsub: () => void;
  private scratch = new Cartesian3();
  constructor(private c: RCtx) {
    this.pts = c.eng.scene.primitives.add(new PointPrimitiveCollection());
    this.w = new Worker(new URL('../sat.worker.ts', import.meta.url), { type: 'module' });
    this.w.onmessage = (e) => this.onMsg(e.data);
    this.unsub = useStore.subscribe((s, p) => { if (s.selection !== p.selection) this.onSelection(); });
  }
  setData(data: any, _m: Meta | null) {
    this.rows = data?.rows ?? []; this.ready = false; this.buf = null; this.details.clear();
    this.pts.removeAll(); this.items = [];
    const op = this.c.user().opacity;
    const size = this.rows.length > 4000 ? 2.2 : this.rows.length > 800 ? 3 : 4.5;
    for (let i = 0; i < this.rows.length; i++) this.items.push(this.pts.add({ position: Cartesian3.ZERO, show: false, pixelSize: size, color: REGIME[0].c.withAlpha(op), outlineColor: new Color(0, 0, 0, 0.6), outlineWidth: size > 3 ? 1 : 0, id: { L: this.c.spec.id, i } as PickId }));
    this.w.postMessage({ type: 'load', rows: this.rows, gen: ++this.gen });
    this.clearTrack();
  }
  apply() { const op = this.c.user().opacity; for (const p of this.items) { const c = p.color; c.alpha = op; p.color = c; } }
  private now() { return this.c.time() ?? Date.now(); }
  private request() {
    if (this.busy || !this.ready) return;
    this.busy = true; this.lastReq = performance.now();
    this.dt = this.rows.length > 5000 ? 3000 : this.rows.length > 1500 ? 2000 : 1000;
    this.w.postMessage({ type: 'prop', t: this.now(), dt: this.dt, gen: this.gen });
  }
  private onMsg(m: any) {
    if (m.type === 'loaded') { if (m.gen !== this.gen) return; this.ready = true; this.busy = false; this.request(); }
    else if (m.type === 'pos') {
      this.busy = false;
      if (m.gen !== this.gen) return;
      const first = !this.buf;
      this.buf = m.buf; this.t0 = m.t; this.dt = m.dt;
      const b = this.buf!, op = this.c.user().opacity;
      let shown = 0;
      for (let i = 0; i < this.items.length; i++) {
        const o = i * 7, ok = !Number.isNaN(b[o]);
        const p = this.items[i];
        if (p.show !== ok) p.show = ok;
        if (ok) { shown++; if (first) { const alt = b[o + 6]; p.color = REGIME.find((r) => alt < r.max)!.c.withAlpha(op); } }
      }
      this.c.report({ shown, status: 'COMPUTED', time: SAT_TIME });
    } else if (m.type === 'detail') {
      if (m.ok) { this.details.set(m.i, m); if (m.i === this.selected && m.req === this.detailReq) this.drawTrack(m.track); }
    }
  }
  tick() {
    const b = this.buf; if (!b) { this.request(); return; }
    const now = this.now();
    const f = Math.max(0, Math.min(1.6, (now - this.t0) / this.dt));
    const s = this.scratch;
    for (let i = 0; i < this.items.length; i++) {
      const o = i * 7;
      if (Number.isNaN(b[o])) continue;
      s.x = b[o] + (b[o + 3] - b[o]) * f; s.y = b[o + 1] + (b[o + 4] - b[o + 1]) * f; s.z = b[o + 2] + (b[o + 5] - b[o + 2]) * f;
      this.items[i].position = s;
    }
    if ((now - this.t0 >= this.dt * 0.9 || now < this.t0) && performance.now() - this.lastReq > 250) this.request();
  }
  setTime() { this.buf = null; this.request(); if (this.selected >= 0) this.requestDetail(this.selected); }
  private requestDetail(i: number) { this.w.postMessage({ type: 'detail', i, t: this.now(), req: ++this.detailReq }); }
  private onSelection() {
    const sel = useStore.getState().selection;
    const i = sel?.kind === 'feature' && sel.layerId === this.c.spec.id ? (sel.feature as any)._i ?? -1 : -1;
    if (i === this.selected) return;
    this.selected = i; this.clearTrack();
    if (i >= 0) this.requestDetail(i);
  }
  private clearTrack() { if (this.track) { this.c.eng.scene.primitives.remove(this.track); this.track = null; } }
  private drawTrack(tr: Float32Array) {
    this.clearTrack();
    const segs: Cartesian3[][] = [[]];
    for (let k = 0; k < tr.length; k += 3) { if (Number.isNaN(tr[k])) { if (segs[segs.length - 1].length) segs.push([]); continue; } segs[segs.length - 1].push(new Cartesian3(tr[k], tr[k + 1], tr[k + 2])); }
    const inst = segs.filter((s) => s.length > 1).map((positions) => new GeometryInstance({ geometry: new PolylineGeometry({ positions, width: 1.6, vertexFormat: PolylineColorAppearance.VERTEX_FORMAT, arcType: ArcType.NONE }), attributes: { color: ColorGeometryInstanceAttribute.fromColor(Color.fromCssColorString('#7fe3ea').withAlpha(0.85)) } }));
    if (inst.length) this.track = this.c.eng.scene.primitives.add(new Primitive({ geometryInstances: inst, appearance: new PolylineColorAppearance({ translucent: true }), asynchronous: false, allowPicking: false }));
  }
  resolve(id: PickId): Feature | null {
    const r = this.rows[id.i]; if (!r) return null;
    const b = this.buf, o = id.i * 7;
    const n = +r[4];
    const f: Feature = {
      id: r[1], _i: id.i, title: String(r[0]).trim(), norad: r[1], intl: r[2], epoch: Date.parse(r[3] + (String(r[3]).endsWith('Z') ? '' : 'Z')),
      periodMin: n ? 1440 / n : null, inclination: r[6], eccentricity: r[5], revsPerDay: n,
      altKm: b && !Number.isNaN(b[o]) ? b[o + 6] : null,
      url: `https://celestrak.org/satcat/table-satcat.php?CATNR=${r[1]}`,
    };
    if (b && !Number.isNaN(b[o])) {
      const c = this.c.eng.scene.globe.ellipsoid.cartesianToCartographic(new Cartesian3(b[o], b[o + 1], b[o + 2]));
      if (c) { f.lon = (c.longitude * 180) / Math.PI; f.lat = (c.latitude * 180) / Math.PI; f.altKm = c.height / 1000; }
      f.speedKms = Math.hypot(b[o + 3] - b[o], b[o + 4] - b[o + 1], b[o + 5] - b[o + 2]) / this.dt; // earth-fixed, km/s
    }
    return f;
  }
  destroy() { this.unsub(); this.w.terminate(); this.c.eng.scene.primitives.remove(this.pts); this.clearTrack(); }
}
