// 3D buildings (custom renderer 'buildings'): footprints extruded from the ground, coloured by use, all buildings of a
// layer in one GPU batch (one Primitive, one GeometryInstance per footprint part).
//
// Ground: with the elevation model on, the ground height under every footprint is sampled from the same terrain
// provider the globe draws (lowest corner, level 15). The block is drawn from a few metres below that ground up to
// ground + height; the fragment shader cuts away everything that lies behind the globe's depth, so the base meets the
// visible terrain exactly (no floating or sunken buildings, also where the terrain tile in view is coarser) and
// buildings behind a hill stay hidden. Without the elevation model the ellipsoid (height 0) is the ground.
//
// Lighting is a fixed light from the south-west (not the sun of the clock): building shapes stay readable at any time
// of day and the colours stay comparable with the legend.
import {
  Appearance, ArcType, BlendingState, Cartesian3, Cartographic, ColorGeometryInstanceAttribute, CullFace, EllipsoidTerrainProvider,
  GeometryInstance, PolygonGeometry, PolygonHierarchy, Primitive, ShowGeometryInstanceAttribute, VertexFormat, sampleTerrain,
  type TerrainProvider,
} from 'cesium';
import type { Feature } from '../../app/types';
import { useStore } from '../../app/store';
import { buildFilter, toColor, type PickId, type RCtx, type Renderer } from '../base';
import { compileColor, compileNum, toTable, type RGBA, type Table } from '../expr';

/** terrain level used for ground sampling (custom terrain: Terrarium zoom 15, about 6–10 m between samples) */
const GROUND_LEVEL = 15;
/** the block starts this far below the sampled ground; the part under the visible terrain is cut away in the shader */
const SINK_M = 12;
/** corners per footprint part used for the ground height */
const GROUND_SAMPLES = 12;
const MIN_HEIGHT_M = 1;

const VS = /* glsl */ `
in vec3 position3DHigh;
in vec3 position3DLow;
in vec3 normal;
in vec4 color;
in float batchId;

out vec3 v_positionEC;
out vec4 v_color;
out float v_light;

void main()
{
    vec4 p = czm_computePosition();
    vec3 up = normalize(position3DHigh + position3DLow);
    vec3 e = vec3(-up.y, up.x, 0.0);
    vec3 east = length(e) > 1.0e-6 ? normalize(e) : vec3(1.0, 0.0, 0.0);
    vec3 north = cross(up, east);
    vec3 n = normalize(normal);
    // fixed light from the south-west, high above the horizon; roofs are lit evenly
    vec3 lightDir = normalize(-0.55 * east - 0.65 * north + 0.9 * up);
    float wall = 0.52 + 0.38 * max(dot(n, lightDir), 0.0);
    float roof = smoothstep(0.55, 0.85, dot(n, up));
    v_light = mix(wall, 0.96, roof);
    v_color = color;
    v_positionEC = (czm_modelViewRelativeToEye * p).xyz;
    gl_Position = czm_modelViewProjectionRelativeToEye * p;
}
`;

const FS = /* glsl */ `
in vec3 v_positionEC;
in vec4 v_color;
in float v_light;

void main()
{
    if (czm_sceneMode == czm_sceneMode3D)
    {
        // manual depth test against the globe only (the scene does not test primitives against terrain)
        vec2 st = gl_FragCoord.xy / czm_viewport.zw;
        float d = czm_unpackDepth(texture(czm_globeDepthTexture, st));
        if (d != 0.0)
        {
            vec4 ec = czm_windowToEyeCoordinates(gl_FragCoord.xy, d);
            float globeZ = ec.z / ec.w;
            if (v_positionEC.z < globeZ - (0.3 + 0.001 * abs(globeZ))) discard;
        }
    }
    vec4 c = czm_gammaCorrect(v_color);
    out_FragColor = vec4(c.rgb * v_light, c.a);
}
`;

/** Appearance with depth writes also when translucent (buildings must hide each other) and back faces culled. */
class BuildingAppearance extends Appearance {
  constructor(translucent: boolean) { super({ translucent, closed: false, vertexShaderSource: VS, fragmentShaderSource: FS }); }
  getRenderState() {
    const rs: any = { depthTest: { enabled: true }, depthMask: true, cull: { enabled: true, face: CullFace.BACK } };
    if (this.isTranslucent()) rs.blending = BlendingState.ALPHA_BLEND;
    return rs;
  }
}

/** ring of [lon,lat,…] without duplicate and closing points; null if degenerate */
function ringPositions(flat: any): Cartesian3[] | null {
  if (!Array.isArray(flat)) return null;
  const out: Cartesian3[] = [];
  let pl = NaN, pa = NaN;
  for (let k = 0; k + 1 < flat.length; k += 2) {
    const lo = flat[k], la = flat[k + 1];
    if (!Number.isFinite(lo) || !Number.isFinite(la) || Math.abs(la) > 89.9 || (lo === pl && la === pa)) continue;
    out.push(Cartesian3.fromDegrees(lo, la));
    pl = lo; pa = la;
  }
  if (out.length > 1 && Cartesian3.equalsEpsilon(out[0], out[out.length - 1], 0, 1e-3)) out.pop();
  return out.length >= 3 ? out : null;
}
/** approximate area of a flat ring in m² (equirectangular, enough to drop slivers) */
function ringArea(flat: number[]): number {
  const n = Math.floor(flat.length / 2);
  if (n < 3) return 0;
  const k = Math.cos((flat[1] * Math.PI) / 180) * 111_320, m = 111_320;
  let a = 0;
  for (let i = 0, j = n - 1; i < n; j = i++) a += (flat[j * 2] * k) * (flat[i * 2 + 1] * m) - (flat[i * 2] * k) * (flat[j * 2 + 1] * m);
  return Math.abs(a / 2);
}
const lighten = (c: RGBA, f: number): RGBA => [c[0] + (1 - c[0]) * f, c[1] + (1 - c[1]) * f, c[2] + (1 - c[2]) * f, c[3]];

export class BuildingsRenderer implements Renderer {
  private t: Table = toTable(null);
  private st: any;
  private fillF: (g: any, i: number) => RGBA;
  private heightF: (g: any, i: number) => number;
  private prim: Primitive | null = null;
  private pending: { prim: Primitive; ids: PickId[][]; t0: number } | null = null;
  /** instance ids per feature index of the primitive on screen */
  private ids: PickId[][] = [];
  private ap: BuildingAppearance;
  private gen = 0;
  private sig = '';
  private sel = -1;
  private ground = new Map<string, number>();
  private terrain: TerrainProvider | null = null;
  private builtFor: { terrain: TerrainProvider | null; exag: number } = { terrain: null, exag: 1 };
  private rebuildT: any = null;
  private far = false;
  private dead = false;
  private unsub: () => void;

  constructor(private c: RCtx) {
    this.st = c.spec.style ?? {};
    this.fillF = compileColor(this.st.fill, '#6e7681');
    this.heightF = compileNum(this.st.height ?? { field: 'height', stops: [[0, 0], [1000, 1000]] }, 0);
    this.ap = new BuildingAppearance(this.alpha() < 0.999);
    this.unsub = useStore.subscribe((s, p) => { if (s.selection !== p.selection) this.syncSelection(); });
  }

  private alpha() { return (this.st.fillOpacity ?? 1) * (this.st.opacity ?? 1) * this.c.user().opacity; }
  private key(i: number) { const id = this.t.get(i, 'id'); return id === undefined || id === null ? `#${i}` : String(id); }

  setData(data: any) {
    const t = toTable(data);
    let sig = String(t.n);
    for (let i = 0; i < t.n; i++) sig += `|${t.get(i, 'id')}:${t.get(i, 'height')}:${t.get(i, 'cls')}`;
    if (sig === this.sig && (this.prim || this.pending)) { this.t = t; return; } // the same buildings again (refresh)
    this.t = t; this.sig = sig;
    this.build();
  }

  /** opacity and filter options change attributes of the existing batch, no new geometry */
  apply() {
    const translucent = this.alpha() < 0.999;
    if (this.ap.translucent !== translucent) this.ap.translucent = translucent;
    this.paint();
  }

  /** ground height (m above the ellipsoid, without exaggeration) of every feature */
  private async groundHeights(t: Table): Promise<Float64Array> {
    const out = new Float64Array(t.n);
    const scene = this.c.eng.scene, tp = scene.terrainProvider;
    if (tp !== this.terrain) { this.terrain = tp; this.ground.clear(); }
    if (!tp || tp instanceof EllipsoidTerrainProvider) return out;
    if (this.ground.size > 40_000) this.ground.clear();
    const need: number[] = [], start: number[] = [], cartos: Cartographic[] = [];
    for (let i = 0; i < t.n; i++) {
      const g = this.ground.get(this.key(i));
      if (g !== undefined) { out[i] = g; continue; }
      const polys: any[] = t.get(i, 'polygons') ?? [];
      const s = cartos.length;
      for (const poly of polys) {
        const r = poly?.[0]; if (!Array.isArray(r)) continue;
        const n = Math.floor(r.length / 2), step = Math.max(1, Math.ceil(n / GROUND_SAMPLES));
        for (let k = 0; k < n; k += step) if (Number.isFinite(r[k * 2]) && Number.isFinite(r[k * 2 + 1])) cartos.push(Cartographic.fromDegrees(r[k * 2], r[k * 2 + 1]));
      }
      if (cartos.length > s) { need.push(i); start.push(s); }
    }
    if (!cartos.length) return out;
    try { await sampleTerrain(tp, GROUND_LEVEL, cartos); } catch { /* heights stay undefined → fallback below */ }
    start.push(cartos.length);
    for (let j = 0; j < need.length; j++) {
      let m = Infinity;
      for (let k = start[j]; k < start[j + 1]; k++) { const h = cartos[k].height; if (Number.isFinite(h) && h < m) m = h; }
      if (Number.isFinite(m)) { out[need[j]] = m; this.ground.set(this.key(need[j]), m); }
      else {
        // terrain tile not available: the globe's currently drawn surface, or the ellipsoid (not cached, sampled again next time)
        const h = scene.globe.getHeight(cartos[start[j]]);
        out[need[j]] = Number.isFinite(h) ? (h as number) / (scene.verticalExaggeration || 1) : 0;
      }
    }
    return out;
  }

  private async build() {
    const g = ++this.gen;
    const t = this.t, spec = this.c.spec, scene = this.c.eng.scene;
    const ground = await this.groundHeights(t);
    if (g !== this.gen || this.dead) return;
    const exag = scene.verticalExaggeration || 1;
    this.builtFor = { terrain: this.terrain, exag };
    const filter = buildFilter(spec, this.c.opt);
    const alpha = this.alpha();
    const instances: GeometryInstance[] = [];
    const ids: PickId[][] = new Array(t.n);
    let shown = 0;
    for (let i = 0; i < t.n; i++) {
      ids[i] = [];
      const polys: any[] = t.get(i, 'polygons') ?? [];
      if (!polys.length) continue;
      let h = this.heightF(t.get, i);
      if (!Number.isFinite(h) || h < MIN_HEIGHT_M) h = MIN_HEIGHT_M;
      const g0 = ground[i] * exag, top = g0 + h, bottom = (ground[i] - SINK_M) * exag;
      const col = ColorGeometryInstanceAttribute.fromColor(toColor(this.fillF(t.get, i), alpha));
      const visible = !filter || filter(t.get, i);
      for (const poly of polys) {
        if (!Array.isArray(poly) || ringArea(poly[0]) < 0.5) continue;
        const outer = ringPositions(poly[0]); if (!outer) continue;
        const holes: PolygonHierarchy[] = [];
        for (let k = 1; k < poly.length; k++) { const r = ringPositions(poly[k]); if (r) holes.push(new PolygonHierarchy(r)); }
        const id: PickId = ids[i].length ? { L: spec.id, i, k: String(ids[i].length) } : { L: spec.id, i };
        try {
          instances.push(new GeometryInstance({
            geometry: new PolygonGeometry({
              polygonHierarchy: new PolygonHierarchy(outer, holes), height: top, extrudedHeight: bottom,
              vertexFormat: VertexFormat.POSITION_AND_NORMAL, closeTop: true, closeBottom: false, arcType: ArcType.GEODESIC,
            }),
            id, attributes: { color: col, show: new ShowGeometryInstanceAttribute(visible) },
          }));
          ids[i].push(id);
        } catch { /* malformed footprint: skipped */ }
      }
      if (ids[i].length && visible) shown++;
    }
    // the buildings on screen stay until the new batch is ready (no flicker when the camera moves on)
    if (this.pending) { scene.primitives.remove(this.pending.prim); this.pending = null; }
    if (instances.length) {
      const prim = scene.primitives.add(new Primitive({ geometryInstances: instances, appearance: this.ap, asynchronous: true, allowPicking: true }));
      this.pending = { prim, ids, t0: performance.now() };
    } else {
      this.drop();
      this.ids = ids;
    }
    this.c.report({ shown });
  }

  private drop() { if (this.prim) { this.c.eng.scene.primitives.remove(this.prim); this.prim = null; } }

  /** colour, opacity, filter and selection of the batch on screen */
  private paint() {
    const prim = this.prim; if (!prim) return;
    const t = this.t, filter = buildFilter(this.c.spec, this.c.opt), alpha = this.alpha();
    let shown = 0;
    for (let i = 0; i < this.ids.length; i++) {
      const list = this.ids[i]; if (!list?.length) continue;
      const visible = !filter || filter(t.get, i);
      if (visible) shown++;
      const base = this.fillF(t.get, i);
      const c = i === this.sel ? toColor(lighten(base, 0.5), Math.max(alpha, 0.98)) : toColor(base, alpha);
      for (const id of list) {
        const a: any = prim.getGeometryInstanceAttributes(id);
        if (!a) continue;
        a.color = ColorGeometryInstanceAttribute.toValue(c, a.color);
        a.show = ShowGeometryInstanceAttribute.toValue(visible, a.show);
      }
    }
    this.c.report({ shown });
  }

  private selectedIndex(): number {
    const s = useStore.getState().selection;
    if (s?.kind !== 'feature' || s.layerId !== this.c.spec.id) return -1;
    const t = this.t;
    for (let i = 0; i < t.n; i++) if (t.row(i) === s.feature) return i;
    const id = s.feature.id;
    if (id === undefined || id === null) return -1;
    for (let i = 0; i < t.n; i++) if (String(t.get(i, 'id')) === String(id)) return i;
    return -1;
  }
  private syncSelection() {
    const i = this.selectedIndex();
    if (i === this.sel) return;
    const prev = this.sel; this.sel = i;
    const prim = this.prim; if (!prim) return;
    const alpha = this.alpha();
    for (const j of [prev, i]) {
      if (j < 0 || !this.ids[j]) continue;
      const base = this.fillF(this.t.get, j);
      const c = j === i ? toColor(lighten(base, 0.5), Math.max(alpha, 0.98)) : toColor(base, alpha);
      for (const id of this.ids[j]) { const a: any = prim.getGeometryInstanceAttributes(id); if (a) a.color = ColorGeometryInstanceAttribute.toValue(c, a.color); }
    }
  }

  tick() {
    const scene = this.c.eng.scene, spec = this.c.spec;
    // swap in a finished batch
    const p = this.pending;
    if (p && ((p.prim as any).ready || performance.now() - p.t0 > 20_000)) {
      this.pending = null;
      this.drop();
      if ((p.prim as any).ready) { this.prim = p.prim; this.ids = p.ids; this.sel = -2; this.syncSelection(); }
      else { scene.primitives.remove(p.prim); this.ids = []; }
    }
    // near-range layer: hidden while the camera is above maxZoomKm (or below minZoomKm)
    const h = this.c.eng.camera.positionCartographic.height;
    const far = (!!spec.maxZoomKm && h > spec.maxZoomKm * 1000) || (!!spec.minZoomKm && h < spec.minZoomKm * 1000);
    if (far !== this.far) this.far = far;
    if (this.prim) this.prim.show = !far;
    // elevation model switched or exaggeration changed: rebuild on the new ground
    if (this.t.n && !this.rebuildT && (scene.terrainProvider !== this.builtFor.terrain || (scene.verticalExaggeration || 1) !== this.builtFor.exag) && (this.prim || this.pending)) {
      this.rebuildT = setTimeout(() => { this.rebuildT = null; if (!this.dead) this.build(); }, 300);
    }
  }

  resolve(id: PickId): Feature | null { return id.i >= 0 && id.i < this.t.n ? this.t.row(id.i) : null; }

  destroy() {
    this.dead = true; this.gen++;
    clearTimeout(this.rebuildT);
    this.unsub();
    const prims = this.c.eng.scene.primitives;
    if (this.pending) prims.remove(this.pending.prim);
    if (this.prim) prims.remove(this.prim);
    this.pending = null; this.prim = null; this.ids = [];
  }
}
