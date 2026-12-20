// OverlaySurface — an unlit, translucent canvas texture draped over (part of) the globe.
// Used for gridded data (model fields, probabilities, heat maps): the texture can be redrawn every frame
// without rebuilding geometry, and its brightness does not depend on day/night shading.
import { Primitive, GeometryInstance, RectangleGeometry, Rectangle, EllipsoidSurfaceAppearance, Material, Color, Math as CMath } from 'cesium';
import type { GlobeEngine } from '../globe/engine';

export class OverlaySurface {
  canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  private primitive: Primitive; private material: Material; private first = true; private spare: HTMLCanvasElement | null = null;
  constructor(private eng: GlobeEngine, opts: { width: number; height: number; bounds?: [number, number, number, number]; altitude?: number; alpha?: number }) {
    this.canvas = document.createElement('canvas'); this.canvas.width = opts.width; this.canvas.height = opts.height;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: false })!;
    const [w, s, e, n] = opts.bounds ?? [-180, -90, 180, 90];
    this.material = new Material({ fabric: { type: 'Image', uniforms: { image: this.canvas, color: new Color(1, 1, 1, opts.alpha ?? 1) } }, translucent: true });
    const alt = opts.altitude ?? 0;
    this.primitive = eng.scene.primitives.add(new Primitive({
      geometryInstances: new GeometryInstance({ geometry: new RectangleGeometry({ rectangle: Rectangle.fromDegrees(w, s, e, n), height: alt, vertexFormat: EllipsoidSurfaceAppearance.VERTEX_FORMAT, granularity: CMath.toRadians(1.5) }) }),
      appearance: new EllipsoidSurfaceAppearance({ material: this.material, aboveGround: alt > 0, translucent: true, flat: true, faceForward: true } as any),
      asynchronous: false, allowPicking: false,
    }));
  }
  /** push the current canvas content to the GPU */
  update() {
    const m: any = this.material;
    const tex = m._textures?.image;
    if (!this.first && tex && tex.width === this.canvas.width && tex.height === this.canvas.height) {
      try { tex.copyFrom({ source: this.canvas }); return; } catch { /* fall through */ }
    }
    if (this.first) { this.first = false; m.uniforms.image = this.canvas; return; }
    // fallback: swap to a copy so that Cesium notices a new image object
    const c = this.spare ?? document.createElement('canvas');
    c.width = this.canvas.width; c.height = this.canvas.height;
    c.getContext('2d')!.drawImage(this.canvas, 0, 0);
    this.spare = m.uniforms.image === c ? null : c;
    m.uniforms.image = c;
  }
  set alpha(a: number) { (this.material.uniforms as any).color = new Color(1, 1, 1, a); }
  set show(v: boolean) { this.primitive.show = v; }
  get show() { return this.primitive.show; }
  destroy() { this.eng.scene.primitives.remove(this.primitive); }
}
