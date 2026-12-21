// Numbered marks of the current ORION answer on the globe. Number n belongs to row n of the answer; clicking a
// mark does what clicking that row does (fly there, open the record in the inspector).
import { BillboardCollection, Cartesian3, NearFarScalar } from 'cesium';
import type { GlobeEngine } from '../globe/engine';
import type { Mark } from './intents';

const sprites = new Map<string, string>();
function sprite(label: string, color: string): string {
  const key = `${label}|${color}`;
  let u = sprites.get(key);
  if (u) return u;
  const S = 44, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!, m = S / 2;
  g.fillStyle = 'rgba(5,8,12,0.88)'; g.strokeStyle = color; g.lineWidth = 3;
  g.beginPath(); g.arc(m, m, m - 3, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = label.length > 2 ? color : '#f2f5f8';
  g.font = `600 ${label.length > 2 ? 12 : 18}px "IBM Plex Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, m, m + 1);
  u = c.toDataURL(); sprites.set(key, u);
  return u;
}

export class MarkLayer {
  private bb: BillboardCollection | null = null;
  private marks: Mark[] = [];
  private off: () => void;
  constructor(private eng: GlobeEngine) {
    this.off = eng.onClick((e) => { const i = e.picked?.id?.orion; if (typeof i === 'number') this.marks[i]?.pick?.(); });
  }
  set(marks: Mark[]) {
    this.marks = marks;
    const prim = this.eng.scene.primitives;
    if (this.bb) { prim.remove(this.bb); this.bb = null; }
    if (marks.length) {
      this.bb = prim.add(new BillboardCollection({ scene: this.eng.scene }));
      marks.forEach((k, i) => {
        if (!Number.isFinite(k.lon) || !Number.isFinite(k.lat)) return;
        this.bb!.add({ position: Cartesian3.fromDegrees(k.lon, k.lat, 0), image: sprite(k.label, k.color), width: 24, height: 24, id: { orion: i }, disableDepthTestDistance: 1.5e6, scaleByDistance: new NearFarScalar(2e5, 1.1, 2.5e7, 0.8) });
      });
    }
    this.eng.scene.requestRender?.();
  }
  destroy() { this.off(); this.set([]); }
}
