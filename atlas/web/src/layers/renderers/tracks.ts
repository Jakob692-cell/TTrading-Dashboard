// Moving objects (aircraft, vessels): heading-rotated icons at their reported position. No positions are invented:
// icons stay where the source last reported them until the next real update arrives.
import { BillboardCollection, LabelCollection, LabelStyle, Color, Cartesian2, Cartesian3, Math as CMath, DistanceDisplayCondition, HorizontalOrigin, VerticalOrigin, type Billboard, type Label } from 'cesium';
import type { Feature } from '../../app/types';
import { buildFilter, pos, spriteUrl, styleVal, toColor, type PickId, type RCtx, type Renderer } from '../base';
import { compileColor, compileNum, sprite, toTable, type Table } from '../expr';

export class TracksRenderer implements Renderer {
  private bb: BillboardCollection; private lb: LabelCollection | null = null;
  private t: Table = toTable(null);
  private items = new Map<string, { b: Billboard; l?: Label; id: PickId }>();
  constructor(private c: RCtx) { this.bb = c.eng.scene.primitives.add(new BillboardCollection({ scene: c.eng.scene })); }
  setData(data: any) { this.t = toTable(data); this.build(); }
  apply() { this.build(); }
  private build() {
    const { spec, eng } = this.c, st = spec.style ?? {}, t = this.t;
    const colorF = compileColor(st.color, '#e6edf3'), sizeF = compileNum(st.size, 14);
    const filter = buildFilter(spec, this.c.opt);
    const op = (st.opacity ?? 1) * this.c.user().opacity;
    const icon = st.icon === 'dot' ? 'circle' : st.icon ?? 'arrow';
    const img = spriteUrl(icon, sprite);
    const hf = st.headingField ?? 'track';
    const wantLabels = !!st.label && !!styleVal(this.c, 'labels', true) && t.n <= 2500;
    if (wantLabels && !this.lb) this.lb = eng.scene.primitives.add(new LabelCollection({ scene: eng.scene }));
    if (!wantLabels && this.lb) { eng.scene.primitives.remove(this.lb); this.lb = null; for (const it of this.items.values()) it.l = undefined; }
    const cssFont = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() || 'monospace';
    const seen = new Set<string>();
    let shown = 0;
    for (let i = 0; i < t.n; i++) {
      if (filter && !filter(t.get, i)) continue;
      const lon = t.lon(i), lat = t.lat(i);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      const key = String(t.get(i, 'id') ?? i);
      if (seen.has(key)) continue;
      seen.add(key);
      const alt = Math.max(0, +(t.get(i, 'alt') ?? 0) || 0);
      const p = pos(lon, lat, alt);
      const col = toColor(colorF(t.get, i), op);
      const size = sizeF(t.get, i);
      const hd = +t.get(i, hf);
      const rot = Number.isFinite(hd) ? -CMath.toRadians(hd) : 0;
      let it = this.items.get(key);
      if (!it) {
        const id: PickId = { L: spec.id, i };
        it = { b: this.bb.add({ position: p, image: img, color: col, scale: size / 54, rotation: rot, alignedAxis: Cartesian3.UNIT_Z, id }), id };
        this.items.set(key, it);
      } else { it.b.position = p; it.b.color = col; it.b.rotation = rot; it.b.scale = size / 54; it.id.i = i; }
      if (this.lb) {
        const text = String(t.get(i, st.label?.field ?? 'title') ?? '').slice(0, 14);
        if (!it.l) it.l = this.lb.add({ position: p, text, font: `500 10px ${cssFont}`, fillColor: new Color(0.86, 0.9, 0.94, 0.9), outlineColor: new Color(0, 0, 0, 0.9), outlineWidth: 3, style: LabelStyle.FILL_AND_OUTLINE, pixelOffset: new Cartesian2(size * 0.6 + 4, 0), horizontalOrigin: HorizontalOrigin.LEFT, verticalOrigin: VerticalOrigin.CENTER, distanceDisplayCondition: new DistanceDisplayCondition(0, (st.label?.maxKm ?? 900) * 1000) });
        else { it.l.position = p; if (it.l.text !== text) it.l.text = text; }
      }
      shown++;
    }
    for (const [k, it] of this.items) if (!seen.has(k)) { this.bb.remove(it.b); if (it.l && this.lb) this.lb.remove(it.l); this.items.delete(k); }
    this.c.report({ shown });
  }
  resolve(id: PickId): Feature | null { return id.i < this.t.n ? this.t.row(id.i) : null; }
  destroy() { const p = this.c.eng.scene.primitives; p.remove(this.bb); if (this.lb) p.remove(this.lb); this.items.clear(); }
}
