// Selection feedback on the globe: a screen-space reticle for points and an outline for selected countries.
import { Primitive, GeometryInstance, PolylineGeometry, PolylineColorAppearance, ColorGeometryInstanceAttribute, Color, Cartesian3, ArcType, EllipsoidalOccluder, Ellipsoid, SceneMode } from 'cesium';
import type { GlobeEngine } from './engine';
import { countryByIso } from './reference';
import { useStore } from '../app/store';

export class Highlight {
  private outline: Primitive | null = null; private el: HTMLDivElement; private target: Cartesian3 | null = null; private unsub: (() => void)[] = [];
  private occ = new EllipsoidalOccluder(Ellipsoid.WGS84, Cartesian3.UNIT_X);
  constructor(private eng: GlobeEngine, host: HTMLElement) {
    this.el = document.createElement('div'); this.el.className = 'reticle'; this.el.style.display = 'none';
    host.appendChild(this.el);
    this.unsub.push(useStore.subscribe((s, p) => { if (s.selection !== p.selection || s.theme !== p.theme) this.sync(); }));
    this.unsub.push(eng.onTick(() => this.place()));
  }
  private sync() {
    const sel = useStore.getState().selection;
    const prim = this.eng.scene.primitives;
    if (this.outline) { prim.remove(this.outline); this.outline = null; }
    this.target = null;
    if (!sel) { this.el.style.display = 'none'; return; }
    if (sel.kind === 'country') {
      const c = countryByIso(sel.iso3); if (!c) return;
      const accent = Color.fromCssColorString(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#39c5cf');
      const inst: GeometryInstance[] = [];
      for (const poly of c.polys) for (const ring of poly) {
        if (ring.length < 4) continue;
        const positions = ring.map(([x, y]) => Cartesian3.fromDegrees(x, Math.max(-89.99, Math.min(89.99, y)), 300));
        inst.push(new GeometryInstance({ geometry: new PolylineGeometry({ positions, width: 2.2, vertexFormat: PolylineColorAppearance.VERTEX_FORMAT, arcType: ArcType.GEODESIC }), attributes: { color: ColorGeometryInstanceAttribute.fromColor(accent.withAlpha(0.95)) } }));
      }
      if (inst.length) this.outline = prim.add(new Primitive({ geometryInstances: inst, appearance: new PolylineColorAppearance({ translucent: true }), asynchronous: true, allowPicking: false }));
      this.el.style.display = 'none';
      return;
    }
    let lon: number | undefined, lat: number | undefined, h = 0;
    if (sel.kind === 'feature') { lon = sel.feature.lon; lat = sel.feature.lat; h = (Number(sel.feature.altKm) || 0) * 1000 || Number(sel.feature.alt) || 0; }
    else if (sel.kind === 'point' || sel.kind === 'place') { lon = sel.lon; lat = sel.lat; }
    if (typeof lon === 'number' && typeof lat === 'number' && Number.isFinite(lon) && Number.isFinite(lat)) this.target = Cartesian3.fromDegrees(lon, lat, h);
    else this.el.style.display = 'none';
  }
  private place() {
    if (!this.target) return;
    let vis = true;
    if (this.eng.scene.mode === SceneMode.SCENE3D) { this.occ.cameraPosition = this.eng.camera.positionWC; vis = this.occ.isPointVisible(this.target); }
    const p = vis ? this.eng.scene.cartesianToCanvasCoordinates(this.target) : undefined;
    if (!p) { this.el.style.display = 'none'; return; }
    this.el.style.display = '';
    this.el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
  }
  destroy() { for (const u of this.unsub) u(); this.el.remove(); if (this.outline) this.eng.scene.primitives.remove(this.outline); }
}
