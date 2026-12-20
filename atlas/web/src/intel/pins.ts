// Entries of the research module that carry a coordinate from a source (headquarters, buildings, places) are
// marked on the globe. Only the open dossier, its documented counterparts and the nodes of the open graph are shown.
import { BillboardCollection, LabelCollection, LabelStyle, Cartesian2, Cartesian3, Color, HorizontalOrigin, VerticalOrigin, NearFarScalar, DistanceDisplayCondition } from 'cesium';
import type { GlobeEngine } from '../globe/engine';
import { useIntel, openEntity, type Brief } from './state';
import { TYPE_COLOR } from './vocab';

const sprites = new Map<string, string>();
function pinSprite(color: string, strong: boolean): string {
  const key = color + (strong ? '!' : '');
  let u = sprites.get(key);
  if (u) return u;
  const S = 48, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!, m = S / 2;
  g.lineWidth = strong ? 4 : 3; g.strokeStyle = color; g.fillStyle = 'rgba(5,8,12,0.85)';
  g.beginPath(); g.moveTo(m, 5); g.lineTo(S - 5, m); g.lineTo(m, S - 5); g.lineTo(5, m); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = color; g.beginPath(); g.arc(m, m, strong ? 6 : 4, 0, Math.PI * 2); g.fill();
  u = c.toDataURL(); sprites.set(key, u);
  return u;
}

export class EntityPins {
  private bb: BillboardCollection | null = null; private lb: LabelCollection | null = null; private unsub: (() => void)[] = [];
  constructor(private eng: GlobeEngine) {
    this.unsub.push(useIntel.subscribe((s, p) => { if (s.dossier !== p.dossier || s.graph !== p.graph || s.showPins !== p.showPins) this.sync(); }));
    this.unsub.push(eng.onClick((e) => { const id = e.picked?.id?.intel; if (typeof id === 'string') openEntity(id); }));
    this.sync();
  }
  private clear() { const p = this.eng.scene.primitives; if (this.bb) p.remove(this.bb); if (this.lb) p.remove(this.lb); this.bb = this.lb = null; }
  private sync() {
    this.clear();
    const s = useIntel.getState();
    if (!s.showPins) { s.set({ pinCount: 0 }); return; }
    const list = new Map<string, Brief & { main?: boolean }>();
    const add = (b: Brief | null | undefined, main = false) => { if (b && typeof b.lat === 'number' && typeof b.lon === 'number' && Number.isFinite(b.lat) && Number.isFinite(b.lon) && (main || !list.has(b.id))) list.set(b.id, { ...b, main }); };
    for (const n of s.graph?.nodes ?? []) add(n);
    for (const r of s.dossier?.relations ?? []) add(r.other);
    add(s.dossier?.entity, true);
    if (s.pinCount !== list.size) s.set({ pinCount: list.size });
    if (!list.size) return;
    const prim = this.eng.scene.primitives;
    this.bb = prim.add(new BillboardCollection({ scene: this.eng.scene })); this.lb = prim.add(new LabelCollection({ scene: this.eng.scene }));
    for (const e of list.values()) {
      const position = Cartesian3.fromDegrees(e.lon!, e.lat!, 0), color = TYPE_COLOR[e.type] ?? '#8b98a7';
      this.bb!.add({ position, image: pinSprite(color, !!e.main), width: e.main ? 22 : 16, height: e.main ? 22 : 16, id: { intel: e.id }, disableDepthTestDistance: 1.2e6, scaleByDistance: new NearFarScalar(2e5, 1.15, 2.5e7, 0.7) });
      this.lb!.add({
        position, text: e.name.length > 38 ? e.name.slice(0, 36) + '…' : e.name, font: '500 12px "IBM Plex Sans"', fillColor: Color.fromCssColorString('#e6ebf1'), outlineColor: Color.fromCssColorString('#05080c'), outlineWidth: 3, style: LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cartesian2(14, 0), horizontalOrigin: HorizontalOrigin.LEFT, verticalOrigin: VerticalOrigin.CENTER, id: { intel: e.id }, disableDepthTestDistance: 1.2e6,
        distanceDisplayCondition: new DistanceDisplayCondition(0, e.main ? 3e7 : list.size > 25 ? 1.5e6 : 6e6), scale: 0.92,
      });
    }
    this.eng.scene.requestRender?.();
  }
  destroy() { for (const u of this.unsub) u(); this.clear(); }
}

let pins: EntityPins | null = null;
/** create the pins once the research module is in use */
export function ensurePins(eng: GlobeEngine | null) { if (eng && !pins) pins = new EntityPins(eng); }
