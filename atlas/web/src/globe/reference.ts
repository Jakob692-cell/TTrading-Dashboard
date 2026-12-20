// Reference geometry drawn from bundled Natural Earth data (public domain): coastlines, borders,
// graticule and place labels. Works fully offline.
import {
  Primitive, GeometryInstance, PolylineGeometry, PolylineColorAppearance, ColorGeometryInstanceAttribute, Color, Cartesian3,
  ArcType, LabelCollection, LabelStyle, DistanceDisplayCondition, NearFarScalar, VerticalOrigin, HorizontalOrigin, Cartesian2,
  PointPrimitiveCollection, DistanceDisplayConditionGeometryInstanceAttribute, EllipsoidalOccluder, Ellipsoid, SceneTransforms, SceneMode,
  type Label, type PointPrimitive,
} from 'cesium';
import type { GlobeEngine } from './engine';
import { getStatic } from '../app/api';
import { useStore } from '../app/store';
import type { CountryProps } from '../app/types';

interface Borders { land: number[][]; coast: number[][]; admin1: number[][]; disputed: number[][] }
export interface Place { name: string; nameDe: string | 0; lon: number; lat: number; pop: number; capital: 0 | 1 | 2; adm0: string; rank: number; tz: string | 0; wikidata: string | 0; adm1: string | 0; geonameid: number }

let countriesCache: any = null;
export async function loadCountries(): Promise<{ type: string; features: { properties: CountryProps; geometry: any }[] }> {
  if (!countriesCache) countriesCache = await getStatic('countries.json');
  return countriesCache;
}
let placesCache: Place[] | null = null;
export async function loadPlaces(): Promise<Place[]> {
  if (!placesCache) {
    const raw = await getStatic<{ fields: string[]; rows: any[][] }>('places.json');
    placesCache = raw.rows.map((r) => ({ name: r[0], nameDe: r[1], lon: r[2], lat: r[3], pop: r[4], capital: r[5], adm0: r[6], rank: r[7], tz: r[8], wikidata: r[9], adm1: r[10], geonameid: r[11] }));
  }
  return placesCache;
}

const spaced = (s: string) => s.toUpperCase().split('').join('\u200A');
interface LItem { l: Label; dot?: PointPrimitive; pos: Cartesian3; near: number; far: number; w: number; h: number; left: boolean; prio: number }
const scratchWin = new Cartesian2();

export class Reference {
  private lines: Primitive | null = null;
  private grat: Primitive | null = null;
  private countryLabels: LabelCollection | null = null;
  private cityLabels: LabelCollection | null = null;
  private cityDots: PointPrimitiveCollection | null = null;
  private seaLabels: LabelCollection | null = null;
  private lang = '';
  /** label placement candidates, most important first (see declutter) */
  private items: LItem[] = [];
  private itemsDirty = false;
  private camSig = '';
  private nextPass = 0;
  private settle = 0;
  constructor(private eng: GlobeEngine) { eng.onTick((_dt, now) => this.tick(now)); }

  /** Re-run label placement a few times per second while the camera moves, and once more after it stops. */
  private tick(now: number) {
    if (now < this.nextPass || !this.items.length) return;
    const c = this.eng.scene.camera, p = c.positionWC, d = c.directionWC;
    // Reference lines lie at sea level. In a low, tilted view over real terrain they would cut through the relief,
    // so they are hidden there (they return as soon as the view is steeper or higher).
    if (this.lines) {
      const low = this.eng.terrainActive && (c.positionCartographic?.height ?? 1e9) < 250_000 && c.pitch > -0.96;
      const show = useStore.getState().settings.borders && !low;
      if (this.lines.show !== show) this.lines.show = show;
    }
    const sig = `${p.x.toFixed(0)},${p.y.toFixed(0)},${p.z.toFixed(0)},${d.x.toFixed(3)},${d.y.toFixed(3)},${d.z.toFixed(3)},${this.eng.scene.mode},${this.items.length}`;
    if (sig !== this.camSig) { this.camSig = sig; this.settle = 2; }
    else if (this.settle > 0) this.settle--;
    else if (!this.itemsDirty) return;
    this.nextPass = now + 280;
    this.declutter();
  }
  /** Greedy screen-space placement: important labels first, later ones only where they do not overlap. */
  private declutter() {
    const scene = this.eng.scene, cam = scene.camera, camPos = cam.positionWC;
    if (this.itemsDirty) { this.items.sort((a, b) => a.prio - b.prio); this.itemsDirty = false; }
    const is3d = scene.mode === SceneMode.SCENE3D;
    const occ = is3d ? new EllipsoidalOccluder(Ellipsoid.WGS84, camPos) : null;
    const h2d = cam.positionCartographic?.height ?? 1e7;
    const W = scene.canvas.clientWidth, H = scene.canvas.clientHeight;
    const CW = 96, CH = 28, cols = Math.ceil(W / CW) + 2;
    const grid = new Map<number, number[]>();
    const rects: number[] = [];
    const free = (x0: number, y0: number, x1: number, y1: number) => {
      for (let cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) for (let cx = Math.floor(x0 / CW); cx <= Math.floor(x1 / CW); cx++) {
        const cell = grid.get(cy * cols + cx); if (!cell) continue;
        for (const r of cell) if (x0 < rects[r + 2] && x1 > rects[r] && y0 < rects[r + 3] && y1 > rects[r + 1]) return false;
      }
      return true;
    };
    const occupy = (x0: number, y0: number, x1: number, y1: number) => {
      const r = rects.length; rects.push(x0, y0, x1, y1);
      for (let cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) for (let cx = Math.floor(x0 / CW); cx <= Math.floor(x1 / CW); cx++) {
        const k = cy * cols + cx; const cell = grid.get(k); if (cell) cell.push(r); else grid.set(k, [r]);
      }
    };
    for (const it of this.items) {
      let show = false;
      const d = is3d ? Cartesian3.distance(camPos, it.pos) : h2d;
      if (d >= it.near && d <= it.far && (!occ || occ.isPointVisible(it.pos))) {
        const w = SceneTransforms.worldToWindowCoordinates(scene, it.pos, scratchWin);
        if (w && w.x > -60 && w.x < W + 60 && w.y > -20 && w.y < H + 20) {
          const x0 = it.left ? w.x - 4 : w.x - it.w / 2, x1 = it.left ? w.x + 8 + it.w : w.x + it.w / 2;
          const y0 = w.y - it.h / 2, y1 = w.y + it.h / 2;
          if (free(x0, y0, x1, y1)) { occupy(x0, y0, x1, y1); show = true; }
        }
      }
      if (it.l.show !== show) it.l.show = show;
      if (it.dot && it.dot.show !== show) it.dot.show = show;
    }
  }

  async init() {
    const st = useStore.getState();
    await Promise.all([this.buildLines(), document.fonts?.load('500 13px "IBM Plex Sans"').catch(() => {}), document.fonts?.load('600 12px "IBM Plex Sans Condensed"').catch(() => {})]);
    await this.buildLabels(st.lang);
    this.apply();
  }

  apply() {
    const s = useStore.getState().settings;
    if (this.lines) this.lines.show = s.borders;
    if (s.graticule && !this.grat) this.buildGraticule();
    if (this.grat) this.grat.show = s.graticule;
    for (const c of [this.countryLabels, this.cityLabels, this.cityDots, this.seaLabels]) if (c) c.show = s.labels;
    const lang = useStore.getState().lang;
    if (this.lang && lang !== this.lang) this.buildLabels(lang).then(() => this.apply());
  }

  private async buildLines() {
    const b = await getStatic<Borders>('borders.json');
    const inst: GeometryInstance[] = [];
    const add = (flat: number[], color: Color, width: number, ddc?: [number, number]) => {
      if (flat.length < 4) return;
      inst.push(new GeometryInstance({
        geometry: new PolylineGeometry({ positions: Cartesian3.fromDegreesArray(flat), width, arcType: ArcType.NONE, vertexFormat: PolylineColorAppearance.VERTEX_FORMAT }),
        attributes: {
          color: ColorGeometryInstanceAttribute.fromColor(color),
          ...(ddc ? { distanceDisplayCondition: new DistanceDisplayConditionGeometryInstanceAttribute(ddc[0], ddc[1]) } : {}),
        },
      }));
    };
    const coast = Color.fromCssColorString('#9fd2e6').withAlpha(0.34);
    const land = Color.fromCssColorString('#e8f1f6').withAlpha(0.42);
    const adm1 = Color.fromCssColorString('#c9d6de').withAlpha(0.22);
    const disp = Color.fromCssColorString('#ffb020').withAlpha(0.5);
    for (const l of b.coast) add(l, coast, 1.0);
    for (const l of b.land) add(l, land, 1.1);
    for (const l of b.disputed) add(l, disp, 1.1);
    for (const l of b.admin1) add(l, adm1, 1.0, [0, 4.5e6]);
    this.lines = this.eng.scene.primitives.add(new Primitive({ geometryInstances: inst, appearance: new PolylineColorAppearance({ translucent: true }), asynchronous: true, allowPicking: false }));
  }

  private buildGraticule() {
    const inst: GeometryInstance[] = [];
    const c1 = Color.fromCssColorString('#39c5cf').withAlpha(0.16), c2 = Color.fromCssColorString('#39c5cf').withAlpha(0.32);
    const line = (pts: number[], major: boolean) => inst.push(new GeometryInstance({
      geometry: new PolylineGeometry({ positions: Cartesian3.fromDegreesArray(pts), width: 1, arcType: ArcType.NONE, vertexFormat: PolylineColorAppearance.VERTEX_FORMAT }),
      attributes: { color: ColorGeometryInstanceAttribute.fromColor(major ? c2 : c1) },
    }));
    for (let lon = -180; lon < 180; lon += 10) { const p: number[] = []; for (let lat = -85; lat <= 85; lat += 2.5) p.push(lon, lat); line(p, lon === 0); }
    for (let lat = -80; lat <= 80; lat += 10) { const p: number[] = []; for (let lon = -180; lon <= 180; lon += 2.5) p.push(lon, lat); line(p, lat === 0); }
    for (const lat of [23.4364, -23.4364, 66.5636, -66.5636]) { const p: number[] = []; for (let lon = -180; lon <= 180; lon += 2.5) p.push(lon, lat); line(p, false); }
    this.grat = this.eng.scene.primitives.add(new Primitive({ geometryInstances: inst, appearance: new PolylineColorAppearance({ translucent: true }), asynchronous: true, allowPicking: false }));
  }

  private async buildLabels(lang: string) {
    this.lang = lang;
    const prims = this.eng.scene.primitives;
    for (const k of ['countryLabels', 'cityLabels', 'cityDots', 'seaLabels'] as const) { const c = this[k]; if (c) { prims.remove(c); (this as any)[k] = null; } }
    this.items = [];
    const [countries, places, marine] = await Promise.all([loadCountries(), loadPlaces(), getStatic<{ rows: any[][] }>('marine.json').catch(() => ({ rows: [] }))]);
    const de = lang === 'de';
    const outline = Color.fromCssColorString('#02060a').withAlpha(0.85);

    const cl = new LabelCollection({ scene: this.eng.scene });
    for (const f of countries.features) {
      const p = f.properties;
      if (!p.lx && !p.ly) continue;
      const minL = p.minLabel ?? 3, maxL = p.maxLabel ?? 7;
      const cname = (de ? p.nameDe : p.name) || p.name, cpos = Cartesian3.fromDegrees(p.lx, p.ly, 0);
      const cnear = 4.2e7 / 2 ** (maxL + 1.6), cfar = 4.6e7 / 2 ** Math.max(0.4, minL - 0.5);
      const cLabel = cl.add({
        position: cpos, text: spaced(cname),
        font: '600 13px "IBM Plex Sans Condensed", sans-serif', fillColor: Color.fromCssColorString('#f2f6f9').withAlpha(0.92), outlineColor: outline, outlineWidth: 3, style: LabelStyle.FILL_AND_OUTLINE,
        horizontalOrigin: HorizontalOrigin.CENTER, verticalOrigin: VerticalOrigin.CENTER,
        distanceDisplayCondition: new DistanceDisplayCondition(4.2e7 / 2 ** (maxL + 1.6), 4.6e7 / 2 ** Math.max(0.4, minL - 0.5)),
        scaleByDistance: new NearFarScalar(8e5, 1.25, 2.4e7, 0.82),
      });
      this.items.push({ l: cLabel, pos: cpos, near: cnear, far: cfar, w: cname.length * 10.5 + 8, h: 18, left: false, prio: minL * 10 - Math.min(9, Math.log10(Math.max(1, p.pop)) ) });
    }
    this.countryLabels = prims.add(cl);

    const sl = new LabelCollection({ scene: this.eng.scene });
    for (const r of marine.rows) {
      const rank = r[4] ?? 5;
      const sname = (de && r[1]) || r[0], spos = Cartesian3.fromDegrees(r[2], r[3], 0);
      const snear = rank <= 1 ? 3e6 : 6e5, sfar = rank <= 0 ? 4e7 : rank <= 1 ? 2.2e7 : rank <= 2 ? 1.1e7 : rank <= 3 ? 6e6 : 3e6;
      const sLabel = sl.add({
        position: spos, text: spaced(sname),
        font: 'italic 400 12px "IBM Plex Sans", sans-serif', fillColor: Color.fromCssColorString('#8fc4dd').withAlpha(0.7), outlineColor: outline, outlineWidth: 2, style: LabelStyle.FILL_AND_OUTLINE,
        horizontalOrigin: HorizontalOrigin.CENTER, verticalOrigin: VerticalOrigin.CENTER,
        distanceDisplayCondition: new DistanceDisplayCondition(rank <= 1 ? 3e6 : 6e5, rank <= 0 ? 4e7 : rank <= 1 ? 2.2e7 : rank <= 2 ? 1.1e7 : rank <= 3 ? 6e6 : 3e6),
        scaleByDistance: new NearFarScalar(1e6, 1.2, 2.4e7, 0.85),
      });
      this.items.push({ l: sLabel, pos: spos, near: snear, far: sfar, w: String(sname).length * 9.5 + 8, h: 16, left: false, prio: 60 + rank * 6 });
    }
    this.seaLabels = prims.add(sl);
    this.itemsDirty = true;

    // cities: far distance by rank; added in slices so the first frame is not blocked
    const far = [1.5e7, 1.0e7, 6.5e6, 4.2e6, 2.6e6, 1.6e6, 1.0e6, 6.5e5, 4.2e5, 2.8e5, 2.0e5];
    const lc = new LabelCollection({ scene: this.eng.scene });
    const dots = new PointPrimitiveCollection();
    this.cityLabels = prims.add(lc); this.cityDots = prims.add(dots);
    const dotCol = Color.fromCssColorString('#f4f7fa'), dotOut = Color.fromCssColorString('#05080b');
    const capCol = Color.fromCssColorString('#ffcf70');
    const sorted = [...places].sort((a, b) => a.rank - b.rank || b.pop - a.pop);
    let i = 0;
    const slice = () => {
      if (this.cityLabels !== lc) return; // rebuilt meanwhile
      const end = Math.min(sorted.length, i + 450);
      for (; i < end; i++) {
        const p = sorted[i];
        const f = far[Math.min(10, Math.max(0, p.rank))] * (p.capital === 1 ? 1.5 : 1);
        const pos = Cartesian3.fromDegrees(p.lon, p.lat, 0);
        const ddc = new DistanceDisplayCondition(1500, f);
        const dot = dots.add({ position: pos, pixelSize: p.capital === 1 ? 5 : p.rank <= 2 ? 4.5 : 3.5, color: p.capital === 1 ? capCol : dotCol, outlineColor: dotOut, outlineWidth: 1.5, distanceDisplayCondition: ddc, show: false });
        const pname = String((de && p.nameDe) || p.name);
        const pl = lc.add({
          show: false,
          position: pos, text: pname,
          font: `${p.capital === 1 || p.rank <= 1 ? 500 : 400} ${p.rank <= 1 ? 13 : 12}px "IBM Plex Sans", sans-serif`,
          fillColor: Color.fromCssColorString(p.capital === 1 ? '#ffe2a6' : '#e6edf3').withAlpha(0.95), outlineColor: outline, outlineWidth: 3, style: LabelStyle.FILL_AND_OUTLINE,
          horizontalOrigin: HorizontalOrigin.LEFT, verticalOrigin: VerticalOrigin.CENTER, pixelOffset: new Cartesian2(7, 0),
          distanceDisplayCondition: ddc, scaleByDistance: new NearFarScalar(2e5, 1.1, 1.2e7, 0.85),
        });
        this.items.push({ l: pl, dot, pos, near: 1500, far: f, w: pname.length * 7.4 + 6, h: 16, left: true, prio: 24 + p.rank * 6 - (p.capital === 1 ? 9 : 0) - Math.min(5, Math.log10(Math.max(1, p.pop)) * 0.6) });
      }
      this.itemsDirty = true;
      if (i < sorted.length) setTimeout(slice, 30);
    };
    slice();
  }
}

// ---- country lookup (point in polygon) ---------------------------------------------------------------
interface CIndex { props: CountryProps; bbox: [number, number, number, number]; polys: number[][][][] }
let cindex: CIndex[] | null = null;
function inRing(x: number, y: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export async function countryIndex(): Promise<CIndex[]> {
  if (cindex) return cindex;
  const fc = await loadCountries();
  cindex = fc.features.map((f) => {
    const polys: number[][][][] = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    let w = 180, s = 90, e = -180, n = -90;
    for (const p of polys) for (const [x, y] of p[0]) { if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y; }
    return { props: f.properties, bbox: [w, s, e, n] as [number, number, number, number], polys };
  });
  return cindex;
}
/** synchronous lookup once the index is loaded (returns null before) */
export function countryAt(lon: number, lat: number): CountryProps | null {
  if (!cindex) return null;
  for (const c of cindex) {
    const [w, s, e, n] = c.bbox;
    if (lon < w || lon > e || lat < s || lat > n) continue;
    for (const p of c.polys) {
      if (!inRing(lon, lat, p[0])) continue;
      let hole = false;
      for (let h = 1; h < p.length; h++) if (inRing(lon, lat, p[h])) { hole = true; break; }
      if (!hole) return c.props;
    }
  }
  return null;
}
export function countryByIso(iso3: string): CIndex | null { return cindex?.find((c) => c.props.iso3 === iso3) ?? null; }
