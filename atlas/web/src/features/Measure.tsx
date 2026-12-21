// Distance and area measurement on the globe. While the window is open, clicks on the globe set points (right click or
// Backspace removes the last one). Distances run along geodesics on the WGS84 ellipsoid (Cesium EllipsoidGeodesic);
// areas are spherical excess on the authalic sphere with authalic latitudes, so they match the ellipsoid closely
// (a 1° × 1° cell at the equator: 12 308.8 km²). Nothing here is fetched: all values are computed from the points.
import { useEffect, useMemo, useState } from 'react';
import {
  ArcType, Cartesian3, Cartographic, Color, ColorGeometryInstanceAttribute, Ellipsoid, EllipsoidGeodesic, EllipsoidalOccluder, GeometryInstance, Material,
  Math as CMath, PerInstanceColorAppearance, PointPrimitiveCollection, PolygonGeometry, PolygonHierarchy, PolylineCollection, Primitive, SceneMode,
} from 'cesium';
import { Copy, Eraser, Ruler, Shapes, Undo2 } from 'lucide-react';
import { Win } from '../ui/Win';
import { useStore, useT } from '../app/store';
import { engineOrNull, type GlobeEngine, type PickEvent } from '../globe/engine';
import { coord, num } from '../app/format';

export interface Pt { lon: number; lat: number }
type Mode = 'line' | 'area';

// ---- geodesy ---------------------------------------------------------------------------------------------------------
const WGS = Ellipsoid.WGS84;
const D2R = Math.PI / 180;
const A = 6378137, F = 1 / 298.257223563, E2 = F * (2 - F), E = Math.sqrt(E2);
const qf = (s: number) => (1 - E2) * (s / (1 - E2 * s * s) - (1 / (2 * E)) * Math.log((1 - E * s) / (1 + E * s)));
const QP = qf(1), RQ = A * Math.sqrt(QP / 2); // authalic radius 6 371 007.2 m
const authalic = (latDeg: number) => Math.asin(Math.max(-1, Math.min(1, qf(Math.sin(latDeg * D2R)) / QP)));

function geodesic(a: Pt, b: Pt): EllipsoidGeodesic | null {
  if (Math.abs(a.lon - b.lon) < 1e-9 && Math.abs(a.lat - b.lat) < 1e-9) return null;
  try { return new EllipsoidGeodesic(Cartographic.fromDegrees(a.lon, a.lat), Cartographic.fromDegrees(b.lon, b.lat), WGS); } catch { return null; }
}
/** length in metres and initial bearing (degrees from north) of the geodesic a → b */
export function segment(a: Pt, b: Pt): { m: number; az: number } {
  const g = geodesic(a, b);
  if (g) return { m: g.surfaceDistance, az: (CMath.toDegrees(g.startHeading) + 360) % 360 };
  // identical or (nearly) antipodal points: great circle on the mean sphere
  const p1 = a.lat * D2R, p2 = b.lat * D2R, dl = (b.lon - a.lon) * D2R;
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return { m: 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h))), az: 0 };
}
/** area in m² of the polygon through the points (the smaller of the two regions it divides the globe into) */
export function areaM2(pts: Pt[]): number {
  if (pts.length < 3) return 0;
  let sum = 0;
  const last = pts[pts.length - 1];
  let l0 = last.lon * D2R, p = authalic(last.lat) / 2 + Math.PI / 4, c0 = Math.cos(p), s0 = Math.sin(p);
  for (const pt of pts) {
    const l = pt.lon * D2R; p = authalic(pt.lat) / 2 + Math.PI / 4;
    const dl = l - l0, sd = dl >= 0 ? 1 : -1, ad = sd * dl, c = Math.cos(p), s = Math.sin(p), k = s0 * s;
    sum += Math.atan2(k * sd * Math.sin(ad), c0 * c + k * Math.cos(ad)); // spherical excess of the triangle with the south pole
    l0 = l; c0 = c; s0 = s;
  }
  let ex = Math.abs(2 * sum);
  if (ex > 2 * Math.PI) ex = 4 * Math.PI - ex;
  return ex * RQ * RQ;
}
/** points along the geodesic a → b for drawing (about every 25 km) */
function densify(a: Pt, b: Pt, h: number): Cartesian3[] {
  const g = geodesic(a, b);
  if (!g) return [Cartesian3.fromDegrees(a.lon, a.lat, h)];
  const n = Math.max(1, Math.min(400, Math.ceil(g.surfaceDistance / 25_000)));
  const out: Cartesian3[] = [];
  for (let i = 0; i < n; i++) { const c = g.interpolateUsingFraction(i / n); out.push(Cartesian3.fromRadians(c.longitude, c.latitude, h)); }
  return out;
}
function midpoint(a: Pt, b: Pt): Pt {
  const g = geodesic(a, b);
  if (!g) return a;
  const c = g.interpolateUsingFraction(0.5);
  return { lon: CMath.toDegrees(c.longitude), lat: CMath.toDegrees(c.latitude) };
}
function centroid(pts: Pt[]): Pt {
  const s = new Cartesian3();
  for (const p of pts) Cartesian3.add(s, Cartesian3.normalize(Cartesian3.fromDegrees(p.lon, p.lat), new Cartesian3()), s);
  const c = Cartographic.fromCartesian(Cartesian3.multiplyByScalar(Cartesian3.normalize(s, s), 6.4e6, s));
  return c ? { lon: CMath.toDegrees(c.longitude), lat: CMath.toDegrees(c.latitude) } : pts[0];
}

export const fmtDist = (m: number) => (m < 1000 ? `${num(m, 0)} m` : m < 100_000 ? `${num(m / 1000, 2)} km` : `${num(m / 1000, 0)} km`);
export const fmtNm = (m: number) => `${num(m / 1852, m < 185_200 ? 2 : 0)} sm`;
export const fmtArea = (m2: number) => (m2 < 1e4 ? `${num(m2, 0)} m²` : m2 < 1e6 ? `${num(m2 / 1e4, 2)} ha` : m2 < 1e8 ? `${num(m2 / 1e6, 2)} km²` : `${num(m2 / 1e6, 0)} km²`);

// ---- drawing on the globe ----------------------------------------------------------------------------------------------
const H = 15; // metres above the ellipsoid; lines are not depth-tested against the terrain, so they stay visible on hills
class MeasureLayer {
  private lines = new PolylineCollection();
  private dots = new PointPrimitiveCollection();
  private fill: Primitive | null = null;
  private ov: HTMLDivElement;
  private labels: { el: HTMLDivElement; at: Cartesian3 }[] = [];
  private occ = new EllipsoidalOccluder(Ellipsoid.WGS84, Cartesian3.UNIT_X);
  private offTick: () => void;
  private preview: any = null;
  constructor(private eng: GlobeEngine, private color: Color) {
    eng.scene.primitives.add(this.lines);
    eng.scene.primitives.add(this.dots);
    this.ov = document.createElement('div'); this.ov.className = 'measure-ov';
    (eng.widget.container.parentElement ?? document.body).appendChild(this.ov);
    this.offTick = eng.onTick(() => this.place());
  }
  draw(pts: Pt[], mode: Mode) {
    const scene = this.eng.scene;
    this.lines.removeAll(); this.dots.removeAll(); this.preview = null;
    if (this.fill) { scene.primitives.remove(this.fill); this.fill = null; }
    for (const l of this.labels) l.el.remove();
    this.labels = [];
    const mat = Material.fromType('Color', { color: this.color });
    const path = mode === 'area' && pts.length > 2 ? [...pts, pts[0]] : pts;
    if (path.length > 1) {
      const pos: Cartesian3[] = [];
      for (let i = 0; i < path.length - 1; i++) pos.push(...densify(path[i], path[i + 1], H));
      pos.push(Cartesian3.fromDegrees(path[path.length - 1].lon, path[path.length - 1].lat, H));
      this.lines.add({ positions: pos, width: 2.2, material: mat });
    }
    for (const p of pts) this.dots.add({ position: Cartesian3.fromDegrees(p.lon, p.lat, H), pixelSize: 7, color: Color.WHITE, outlineColor: this.color, outlineWidth: 2, disableDepthTestDistance: Number.POSITIVE_INFINITY });
    if (mode === 'area' && pts.length > 2) {
      try {
        this.fill = scene.primitives.add(new Primitive({
          geometryInstances: new GeometryInstance({ geometry: new PolygonGeometry({ polygonHierarchy: new PolygonHierarchy(pts.map((p) => Cartesian3.fromDegrees(p.lon, p.lat))), height: H, arcType: ArcType.GEODESIC, vertexFormat: PerInstanceColorAppearance.FLAT_VERTEX_FORMAT }), attributes: { color: ColorGeometryInstanceAttribute.fromColor(this.color.withAlpha(0.16)) } }),
          appearance: new PerInstanceColorAppearance({ flat: true, translucent: true }), asynchronous: false, allowPicking: false,
        }));
      } catch { this.fill = null; } // self-intersecting outlines cannot be triangulated; the outline and the number still stand
      const c = centroid(pts);
      this.label(c, fmtArea(areaM2(pts)), 'area');
    }
    // segment lengths at the middle of each segment
    for (let i = 0; i < path.length - 1; i++) {
      const sg = segment(path[i], path[i + 1]);
      if (sg.m > 0) this.label(midpoint(path[i], path[i + 1]), fmtDist(sg.m), 'seg');
    }
    this.place();
  }
  /** the dashed line from the last point to the mouse pointer */
  drawPreview(from: Pt | null, to: Pt | null) {
    if (this.preview) { this.lines.remove(this.preview); this.preview = null; }
    if (!from || !to) return;
    const pos = [...densify(from, to, H), Cartesian3.fromDegrees(to.lon, to.lat, H)];
    this.preview = this.lines.add({ positions: pos, width: 1.6, material: Material.fromType('PolylineDash', { color: this.color.withAlpha(0.85), dashLength: 12 }) });
  }
  private label(p: Pt, text: string, kind: string) {
    const el = document.createElement('div'); el.className = `measure-lbl ${kind}`; el.textContent = text;
    this.ov.appendChild(el);
    this.labels.push({ el, at: Cartesian3.fromDegrees(p.lon, p.lat, H) });
  }
  private place() {
    const scene = this.eng.scene;
    const in3d = scene.mode === SceneMode.SCENE3D;
    if (in3d) this.occ.cameraPosition = this.eng.camera.positionWC;
    for (const l of this.labels) {
      const p = !in3d || this.occ.isPointVisible(l.at) ? scene.cartesianToCanvasCoordinates(l.at) : undefined;
      if (!p) { l.el.style.display = 'none'; continue; }
      l.el.style.display = '';
      l.el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -135%)`;
    }
  }
  destroy() {
    this.offTick();
    const prims = this.eng.scene.primitives;
    prims.remove(this.lines); prims.remove(this.dots);
    if (this.fill) prims.remove(this.fill);
    this.ov.remove();
  }
}

// ---- window ------------------------------------------------------------------------------------------------------------
export function MeasureWin() {
  const t = useT();
  const open = useStore((s) => !!s.wins.measure?.open);
  const cursor = useStore((s) => (s.wins.measure?.open ? s.cursor : null)); // only follow the pointer while measuring
  const [mode, setMode] = useState<Mode>('line');
  const [pts, setPts] = useState<Pt[]>([]);
  const [layer, setLayer] = useState<MeasureLayer | null>(null);

  // while the window is open, the globe's clicks belong to the tool
  useEffect(() => {
    const eng = engineOrNull();
    if (!open || !eng) return;
    const accent = Color.fromCssColorString(getComputedStyle(document.documentElement).getPropertyValue('--warn').trim() || '#e8b04b');
    const ml = new MeasureLayer(eng, accent);
    setLayer(ml);
    const add = (e: PickEvent) => {
      if (e.lon === null || e.lat === null) return true; // a click into space sets no point but selects nothing either
      const p = { lon: e.lon, lat: e.lat };
      setPts((a) => (a.length && Math.abs(a[a.length - 1].lon - p.lon) < 1e-9 && Math.abs(a[a.length - 1].lat - p.lat) < 1e-9 ? a : [...a, p]));
      return true;
    };
    eng.captureInput({ click: add, context: () => { setPts((a) => a.slice(0, -1)); return true; } });
    document.body.classList.add('measuring');
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); setPts((a) => a.slice(0, -1)); }
    };
    window.addEventListener('keydown', onKey);
    return () => { eng.captureInput(null); document.body.classList.remove('measuring'); window.removeEventListener('keydown', onKey); ml.destroy(); setLayer(null); };
  }, [open]);

  useEffect(() => { layer?.draw(pts, mode); }, [layer, pts, mode]);
  const last = pts[pts.length - 1] ?? null;
  useEffect(() => { layer?.drawPreview(last, cursor ? { lon: cursor.lon, lat: cursor.lat } : null); }, [layer, last, cursor]);

  const res = useMemo(() => {
    const path = mode === 'area' && pts.length > 2 ? [...pts, pts[0]] : pts;
    const segs = path.slice(1).map((p, i) => ({ ...segment(path[i], p), closing: mode === 'area' && i === pts.length - 1 }));
    return { segs, total: segs.reduce((s, x) => s + x.m, 0), area: mode === 'area' ? areaM2(pts) : 0 };
  }, [pts, mode]);
  const toCursor = last && cursor ? segment(last, cursor) : null;

  const copy = () => {
    const lines = [
      `ATLAS ${mode === 'area' ? t('Flächenmessung', 'area measurement') : t('Streckenmessung', 'distance measurement')} · ${new Date().toISOString()}`,
      ...pts.map((p, i) => `${t('Punkt', 'Point')} ${i + 1}: ${p.lat.toFixed(6)}, ${p.lon.toFixed(6)}`),
      mode === 'area' ? `${t('Fläche', 'Area')}: ${fmtArea(res.area)} · ${t('Umfang', 'Perimeter')}: ${fmtDist(res.total)}` : `${t('Gesamtstrecke', 'Total distance')}: ${fmtDist(res.total)} (${fmtNm(res.total)})`,
      t('Methode: Geodäten auf dem WGS84-Ellipsoid; Fläche auf der flächentreuen Hilfskugel. Höhenunterschiede sind nicht berücksichtigt.', 'Method: geodesics on the WGS84 ellipsoid; area on the equal-area auxiliary sphere. Differences in elevation are not included.'),
    ];
    navigator.clipboard?.writeText(lines.join('\n')).then(() => useStore.getState().toast(t('Messung in die Zwischenablage kopiert', 'Measurement copied to the clipboard')), () => useStore.getState().toast(t('Zwischenablage nicht verfügbar', 'Clipboard not available'), 'err'));
  };

  return (
    <Win id="measure" title={t('Messen', 'Measure')} count={pts.length || undefined}
      tools={<>
        <button className="btn ghost icon sm" title={t('Letzten Punkt entfernen (Rücktaste, Rechtsklick)', 'Remove the last point (Backspace, right click)')} disabled={!pts.length} onClick={() => setPts((a) => a.slice(0, -1))}><Undo2 size={13} /></button>
        <button className="btn ghost icon sm" title={t('Neu beginnen', 'Start over')} disabled={!pts.length} onClick={() => setPts([])}><Eraser size={13} /></button>
        <button className="btn ghost icon sm" title={t('Punkte und Ergebnis kopieren', 'Copy points and result')} disabled={pts.length < 2} onClick={copy}><Copy size={13} /></button>
      </>}>
      <div className="sec row" style={{ gap: 6 }}>
        <div className="seg ic">
          <button className={mode === 'line' ? 'on' : ''} onClick={() => setMode('line')}><Ruler size={12} />{t('Strecke', 'Distance')}</button>
          <button className={mode === 'area' ? 'on' : ''} onClick={() => setMode('area')}><Shapes size={12} />{t('Fläche', 'Area')}</button>
        </div>
      </div>
      <div className="measure-res">
        {mode === 'line' ? (
          <div className="measure-big"><b>{pts.length > 1 ? fmtDist(res.total) : '–'}</b>{pts.length > 1 && <span>{fmtNm(res.total)}</span>}</div>
        ) : (
          <div className="measure-big"><b>{pts.length > 2 ? fmtArea(res.area) : '–'}</b>{pts.length > 2 && <span>{t('Umfang', 'perimeter')} {fmtDist(res.total)}</span>}</div>
        )}
        {!pts.length && <div className="empty" style={{ padding: '6px 2px' }}>{t('Punkte auf den Globus klicken. Rechtsklick oder Rücktaste nimmt den letzten zurück. Solange dieses Fenster offen ist, wählen Klicks nichts aus.', 'Click points on the globe. Right click or Backspace removes the last one. While this window is open, clicks select nothing.')}</div>}
        {res.segs.length > 0 && (
          <table className="measure-tab">
            <tbody>
              {res.segs.map((s, i) => (
                <tr key={i}><td>{s.closing ? `${i + 1}→1` : `${i + 1}→${i + 2}`}</td><td className="r">{fmtDist(s.m)}</td><td className="r dim">{num(s.az, 0)}°</td></tr>
              ))}
            </tbody>
          </table>
        )}
        {toCursor && <div className="measure-cur">{t('Letzter Punkt bis Mauszeiger', 'Last point to pointer')}: <b>{fmtDist(toCursor.m)}</b> · {num(toCursor.az, 0)}°{cursor && <span className="dim"> · {coord(cursor.lat, cursor.lon, 4)}</span>}</div>}
        <div className="measure-note">{t('Geodäten auf dem WGS84-Ellipsoid, Kurs = Anfangsrichtung von Nord; Fläche auf der flächentreuen Hilfskugel. Ohne Höhenunterschiede.', 'Geodesics on the WGS84 ellipsoid, bearing = initial direction from north; area on the equal-area auxiliary sphere. Elevation differences not included.')}</div>
      </div>
    </Win>
  );
}
