// Computed astronomy layer: sub-solar and sub-lunar point, day/night terminator and twilight zones.
// Everything here is CALCULATED (astronomy-engine, VSOP87/ELP based), not measured — labelled BERECHNET in the UI.
import * as Astronomy from 'astronomy-engine';
import { Primitive, GeometryInstance, PolylineGeometry, PolylineColorAppearance, ColorGeometryInstanceAttribute, Color, Cartesian3, ArcType, BillboardCollection, LabelCollection, LabelStyle, Cartesian2, HorizontalOrigin, VerticalOrigin } from 'cesium';
import type { Feature } from '../../app/types';
import { spriteUrl, type PickId, type RCtx, type Renderer } from '../base';
import { sprite } from '../expr';

const R2D = 180 / Math.PI, D2R = Math.PI / 180;
export function subPoint(body: Astronomy.Body, date: Date): { lon: number; lat: number; distKm: number } {
  const v = Astronomy.GeoVector(body, date, true);
  const vd = Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(date), v);
  const eq = Astronomy.EquatorFromVector(vd);
  const gast = Astronomy.SiderealTime(date);
  let lon = (eq.ra - gast) * 15;
  lon = ((((lon + 180) % 360) + 360) % 360) - 180;
  return { lon, lat: eq.dec, distKm: eq.dist * 149597870.7 };
}
/** small circle of angular radius `ang` (deg) around a centre → flat [lon,lat,…] */
export function smallCircle(lon0: number, lat0: number, ang: number, n = 180): number[] {
  const out: number[] = [], la0 = lat0 * D2R, lo0 = lon0 * D2R, d = ang * D2R;
  for (let k = 0; k <= n; k++) {
    const br = (k / n) * 2 * Math.PI;
    const la = Math.asin(Math.sin(la0) * Math.cos(d) + Math.cos(la0) * Math.sin(d) * Math.cos(br));
    const lo = lo0 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(la0), Math.cos(d) - Math.sin(la0) * Math.sin(la));
    out.push(((((lo * R2D + 180) % 360) + 360) % 360) - 180, la * R2D);
  }
  return out;
}

export class AstroRenderer implements Renderer {
  private lines: Primitive | null = null; private bb: BillboardCollection; private lb: LabelCollection; private last = 0;
  private sun = { lon: 0, lat: 0, distKm: 0 }; private moon = { lon: 0, lat: 0, distKm: 0 }; private phase = 0; private illum = 0;
  constructor(private c: RCtx) {
    const p = c.eng.scene.primitives;
    this.bb = p.add(new BillboardCollection({ scene: c.eng.scene })); this.lb = p.add(new LabelCollection({ scene: c.eng.scene }));
    this.build();
  }
  setData() { /* no dataset */ }
  apply() { this.build(); }
  setTime() { this.build(); }
  tick(_dt: number, now: number) { if (now - this.last > 30000) this.build(); }
  private build() {
    this.last = performance.now();
    const t = this.c.time() ?? Date.now(), date = new Date(t);
    const prim = this.c.eng.scene.primitives, op = this.c.user().opacity;
    this.sun = subPoint(Astronomy.Body.Sun, date); this.moon = subPoint(Astronomy.Body.Moon, date);
    this.phase = Astronomy.MoonPhase(date); this.illum = Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction;
    if (this.lines) prim.remove(this.lines);
    const mk = (ang: number, color: string, a: number, w: number) => {
      const flat = smallCircle(this.sun.lon, this.sun.lat, ang), positions: Cartesian3[] = [];
      for (let k = 0; k < flat.length; k += 2) positions.push(Cartesian3.fromDegrees(flat[k], flat[k + 1], 2000));
      return new GeometryInstance({ geometry: new PolylineGeometry({ positions, width: w, vertexFormat: PolylineColorAppearance.VERTEX_FORMAT, arcType: ArcType.GEODESIC }), attributes: { color: ColorGeometryInstanceAttribute.fromColor(Color.fromCssColorString(color).withAlpha(a * op)) } });
    };
    const inst = [mk(90, '#ffb020', 0.85, 1.6)];
    if (this.c.opt('twilight')) inst.push(mk(96, '#ffb020', 0.45, 1), mk(102, '#ffb020', 0.3, 1), mk(108, '#ffb020', 0.18, 1));
    this.lines = prim.add(new Primitive({ geometryInstances: inst, appearance: new PolylineColorAppearance({ translucent: true }), asynchronous: false, allowPicking: false }));
    this.bb.removeAll(); this.lb.removeAll();
    const font = `500 11px ${getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() || 'monospace'}`;
    const de = document.documentElement.lang !== 'en';
    const add = (i: number, p: { lon: number; lat: number }, shape: string, color: string, text: string) => {
      const position = Cartesian3.fromDegrees(p.lon, p.lat, 3000);
      this.bb.add({ position, image: spriteUrl(shape, sprite), color: Color.fromCssColorString(color).withAlpha(op), scale: 0.3, id: { L: this.c.spec.id, i } as PickId });
      this.lb.add({ position, text, font, fillColor: Color.fromCssColorString(color).withAlpha(0.95 * op), outlineColor: new Color(0, 0, 0, 0.9), outlineWidth: 3, style: LabelStyle.FILL_AND_OUTLINE, pixelOffset: new Cartesian2(12, 0), horizontalOrigin: HorizontalOrigin.LEFT, verticalOrigin: VerticalOrigin.CENTER });
    };
    add(0, this.sun, 'star', '#ffcc55', de ? 'SONNE IM ZENIT' : 'SUBSOLAR POINT');
    add(1, this.moon, 'circle', '#cfd6dd', de ? 'MOND IM ZENIT' : 'SUBLUNAR POINT');
    this.c.report({ status: 'COMPUTED', shown: 2, dataTime: t, time: { follows: 'computed', at: t, unit: 'minute' } });
  }
  resolve(id: PickId): Feature | null {
    const de = document.documentElement.lang !== 'en';
    if (id.i === 0) return { id: 'sun', title: de ? 'Subsolarer Punkt (Sonne im Zenit)' : 'Subsolar point', lon: this.sun.lon, lat: this.sun.lat, distKm: this.sun.distKm, declination: this.sun.lat };
    return { id: 'moon', title: de ? 'Sublunarer Punkt (Mond im Zenit)' : 'Sublunar point', lon: this.moon.lon, lat: this.moon.lat, distKm: this.moon.distKm, phaseDeg: this.phase, illuminated: this.illum * 100 };
  }
  destroy() { const p = this.c.eng.scene.primitives; if (this.lines) p.remove(this.lines); p.remove(this.bb); p.remove(this.lb); }
}
