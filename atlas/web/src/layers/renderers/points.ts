// Point features: events, stations, places. Small sets are drawn as tinted sprites (shapes, pulse rings, labels),
// very large sets as GPU point primitives.
import { BillboardCollection, PointPrimitiveCollection, LabelCollection, LabelStyle, Color, Cartesian2, DistanceDisplayCondition, NearFarScalar, HorizontalOrigin, VerticalOrigin, type Billboard } from 'cesium';
import type { Feature } from '../../app/types';
import { buildFilter, eventTimeRef, pos, spriteUrl, styleVal, timeSpanOf, toColor, type PickId, type RCtx, type Renderer } from '../base';
import { compileColor, compileNum, sprite, toTable, type Table } from '../expr';

const SPRITE_D = 54;
const BIG = 6000;
interface Pulse { b: Billboard; base: number; phase: number; a: number }

export class PointsRenderer implements Renderer {
  private bb: BillboardCollection | null = null; private pp: PointPrimitiveCollection | null = null;
  private lb: LabelCollection | null = null; private ring: BillboardCollection | null = null;
  private t: Table = toTable(null); private pulses: Pulse[] = [];
  private span: [number, number] | null = null;
  constructor(private c: RCtx) {}
  setData(data: any) { this.t = toTable(data); this.span = timeSpanOf(this.t, this.c.spec.timeField); this.build(); }
  apply() { this.build(); }
  setTime() { if (this.c.spec.timeField) this.build(); }
  private clear() {
    const p = this.c.eng.scene.primitives;
    for (const x of [this.bb, this.pp, this.lb, this.ring]) if (x) p.remove(x);
    this.bb = this.pp = this.lb = this.ring = null; this.pulses = [];
  }
  private build() {
    this.clear();
    const { spec, eng } = this.c, st = spec.style ?? {}, t = this.t;
    if (!t.n) { this.c.report({ shown: 0, ...(spec.timeField ? { time: eventTimeRef(null, NaN) } : {}) }); return; }
    const colorF = compileColor(st.color), sizeF = compileNum(st.size, 5);
    const filter = buildFilter(spec, this.c.opt);
    const op = (st.opacity ?? 1) * this.c.user().opacity;
    const sizeK = +styleVal(this.c, 'sizeScale', 1);
    const sel = this.c.time(), now = sel ?? Date.now();
    const tf = spec.timeField;
    const big = t.n > BIG || st.gpu === true;
    const shape = st.shape ?? 'circle';
    const prim = eng.scene.primitives;
    const L = spec.id;
    let shown = 0, newest = -Infinity;
    const labelCand: { i: number; s: number }[] = [];
    const pulseCand: { i: number; t: number; s: number; col: Color }[] = [];
    if (big) this.pp = prim.add(new PointPrimitiveCollection({ blendOption: 2 } as any));
    else this.bb = prim.add(new BillboardCollection({ scene: eng.scene }));
    const img = big ? '' : spriteUrl(shape, sprite);
    const outline = st.stroke ? Color.fromCssColorString(st.stroke) : new Color(0, 0, 0, 0.55);
    for (let i = 0; i < t.n; i++) {
      if (filter && !filter(t.get, i)) continue;
      const lon = t.lon(i), lat = t.lat(i);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      let a = op;
      if (tf) {
        const tv = +t.get(i, tf);
        if (sel !== null && tv > sel) continue;
        if (tv > newest) newest = tv;
        if (st.fade && Number.isFinite(tv)) a *= Math.max(st.fade.min ?? 0.3, 1 - (now - tv) / st.fade.overMs);
      }
      const col = toColor(colorF(t.get, i), a);
      const size = Math.max(1, sizeF(t.get, i) * sizeK);
      const id: PickId = { L, i };
      const p = pos(lon, lat, +(t.get(i, 'altM') ?? 0) || 0);
      if (big) this.pp!.add({ position: p, color: col, pixelSize: size * 2, outlineColor: outline, outlineWidth: size >= 3 ? 1 : 0, id });
      else this.bb!.add({ position: p, image: img, color: col, scale: (size * 2) / SPRITE_D, id });
      shown++;
      if (!big) {
        if (st.label && shown <= 4000) labelCand.push({ i, s: size });
        if (st.pulse && tf) { const tv = +t.get(i, st.pulse.field ?? tf); if (now - tv < st.pulse.withinMs && now - tv >= 0) pulseCand.push({ i, t: tv, s: size, col }); }
      }
    }
    if (pulseCand.length) {
      this.ring = prim.add(new BillboardCollection({ scene: eng.scene }));
      const im = spriteUrl('pulse', sprite);
      pulseCand.sort((x, y) => y.t - x.t);
      for (const pc of pulseCand.slice(0, 40)) {
        const base = (pc.s * 2) / SPRITE_D;
        const b = this.ring!.add({ position: pos(t.lon(pc.i), t.lat(pc.i)), image: im, color: pc.col.clone(), scale: base });
        this.pulses.push({ b, base, phase: Math.random() * 2.4, a: pc.col.alpha });
      }
    }
    if (labelCand.length && st.label) {
      const max = st.label.max ?? 140, f = st.label.field ?? spec.titleField ?? 'title';
      labelCand.sort((x, y) => y.s - x.s);
      this.lb = prim.add(new LabelCollection({ scene: eng.scene }));
      const far = (st.label.maxKm ?? 5000) * 1000;
      const cssFont = getComputedStyle(document.documentElement).getPropertyValue('--font-ui').trim() || 'sans-serif';
      for (const lc of labelCand.slice(0, max)) {
        const text = String(t.get(lc.i, f) ?? '').slice(0, 42);
        if (!text) continue;
        this.lb!.add({
          position: pos(t.lon(lc.i), t.lat(lc.i)), text, font: `500 12px ${cssFont}`, fillColor: new Color(0.9, 0.93, 0.96, 0.95 * op), outlineColor: new Color(0, 0, 0, 0.85 * op), outlineWidth: 3,
          style: LabelStyle.FILL_AND_OUTLINE, pixelOffset: new Cartesian2(lc.s + 6, 0), horizontalOrigin: HorizontalOrigin.LEFT, verticalOrigin: VerticalOrigin.CENTER,
          distanceDisplayCondition: new DistanceDisplayCondition(0, far), translucencyByDistance: new NearFarScalar(far * 0.6, 1, far, 0),
        });
      }
    }
    this.c.report({ shown, ...(tf ? { time: eventTimeRef(this.span, newest) } : {}) });
  }
  tick(dt: number) {
    if (!this.pulses.length) return;
    for (const p of this.pulses) {
      p.phase = (p.phase + dt) % 2.4;
      const k = p.phase / 2.4;
      p.b.scale = p.base * (1 + k * 2.6);
      const c = p.b.color; c.alpha = p.a * (1 - k) * 0.9; p.b.color = c;
    }
  }
  resolve(id: PickId): Feature | null { return id.i < this.t.n ? this.t.row(id.i) : null; }
  destroy() { this.clear(); }
}
