// Gridded fields (model output, probabilities) and point-density heat maps, drawn into an unlit overlay texture.
import type { Feature, Meta } from '../../app/types';
import { buildFilter, type RCtx, type Renderer } from '../base';
import { lut, toTable } from '../expr';
import { OverlaySurface } from '../overlay';

export interface Grid { nx: number; ny: number; lon0: number; lat0: number; dx: number; dy: number; values: ArrayLike<number | null>; unit?: string; validTime?: number | null }

export function normalizeGrid(data: any, meta: Meta | null, component = 0): Grid | null {
  if (!data) return null;
  if (data instanceof ArrayBuffer) {
    const x = meta?.extra;
    if (!x?.nx || !x?.ny) return null;
    const n = x.nx * x.ny;
    return { nx: x.nx, ny: x.ny, lon0: x.lon0, lat0: x.lat0, dx: x.dx, dy: x.dy, values: new Float32Array(data, component * n * 4, n), unit: x.unit ?? meta?.unit ?? undefined, validTime: x.validTime ?? null };
  }
  const nx = data.nx ?? data.width, ny = data.ny ?? data.height;
  if (!nx || !ny || !data.values) return null;
  return { nx, ny, lon0: data.lon0 ?? 0, lat0: data.lat0 ?? -90, dx: data.dx ?? data.step ?? 1, dy: data.dy ?? data.step ?? 1, values: data.values, unit: data.unit ?? meta?.unit ?? undefined, validTime: data.validTime ?? null };
}
export function sampleGrid(g: Grid, lon: number, lat: number): number | null {
  const fx0 = (lon - g.lon0) / g.dx, fy = (lat - g.lat0) / g.dy;
  const span = Math.abs(g.nx * g.dx);
  const fx = span >= 359.5 ? ((fx0 % g.nx) + g.nx) % g.nx : fx0;
  if (fy < -0.5 || fy > g.ny - 0.5 || fx < -0.5 || fx > g.nx - 0.5) return null;
  const i0 = Math.floor(fx), j0 = Math.max(0, Math.min(g.ny - 1, Math.floor(fy)));
  const i1 = span >= 359.5 ? (i0 + 1) % g.nx : Math.min(g.nx - 1, i0 + 1), j1 = Math.min(g.ny - 1, j0 + 1);
  const ii = Math.max(0, Math.min(g.nx - 1, i0));
  const tx = fx - i0, ty = Math.max(0, Math.min(1, fy - j0));
  const v = (i: number, j: number) => g.values[j * g.nx + i];
  const a = v(ii, j0), b = v(i1, j0), c = v(ii, j1), d = v(i1, j1);
  const ok = (x: any) => x !== null && x !== undefined && !Number.isNaN(x);
  if (!ok(a) || !ok(b) || !ok(c) || !ok(d)) return ok(a) ? (a as number) : null;
  return ((a as number) * (1 - tx) + (b as number) * tx) * (1 - ty) + ((c as number) * (1 - tx) + (d as number) * tx) * ty;
}

export class GridRenderer implements Renderer {
  private surf: OverlaySurface | null = null; private g: Grid | null = null; private sig = '';
  constructor(private c: RCtx) {}
  setData(data: any, meta: Meta | null) { this.g = normalizeGrid(data, meta); this.draw(); }
  apply() { this.draw(); }
  private draw() {
    const g = this.g, st = this.c.spec.style ?? {};
    if (!g) return;
    const global = Math.abs(g.nx * g.dx) >= 359.5;
    const latA = g.lat0, latB = g.lat0 + (g.ny - 1) * g.dy;
    const half = Math.abs(g.dy) / 2;
    const south = Math.max(-90, Math.min(latA, latB) - half), north = Math.min(90, Math.max(latA, latB) + half);
    const west = global ? -180 : g.lon0 - Math.abs(g.dx) / 2, east = global ? 180 : g.lon0 + (g.nx - 1) * g.dx + Math.abs(g.dx) / 2;
    const sig = `${g.nx}x${g.ny}|${west}|${south}|${east}|${north}`;
    if (!this.surf || sig !== this.sig) {
      this.surf?.destroy();
      this.surf = new OverlaySurface(this.c.eng, { width: g.nx, height: g.ny, bounds: [west, south, east, north], altitude: st.altitude ?? 0 });
      this.sig = sig;
    }
    const [d0, d1] = st.domain as [number, number];
    const table = lut(st.colormap);
    const img = new ImageData(g.nx, g.ny);
    const px = img.data, vals = g.values, nx = g.nx, ny = g.ny;
    const k = 255 / (d1 - d0 || 1);
    const flip = g.dy > 0; // row 0 of the image is north
    for (let j = 0; j < ny; j++) {
      const row = flip ? ny - 1 - j : j;
      let o = row * nx * 4;
      const base = j * nx;
      for (let i = 0; i < nx; i++, o += 4) {
        const v = vals[base + i];
        if (v === null || v === undefined || Number.isNaN(v)) continue;
        let q = Math.round((v - d0) * k); q = q < 0 ? 0 : q > 255 ? 255 : q;
        const s = q * 4;
        px[o] = table[s]; px[o + 1] = table[s + 1]; px[o + 2] = table[s + 2]; px[o + 3] = table[s + 3];
      }
    }
    const surf = this.surf, ctx = surf.ctx;
    ctx.clearRect(0, 0, nx, ny);
    if (global) {
      // rotate so that column 0 is at 180°W
      const tmp = document.createElement('canvas'); tmp.width = nx; tmp.height = ny;
      tmp.getContext('2d')!.putImageData(img, 0, 0);
      const shift = Math.round((((g.lon0 - Math.abs(g.dx) / 2 + 180) / Math.abs(g.dx)) % nx + nx) % nx);
      if (g.dx < 0) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(tmp, -nx, 0); ctx.restore(); }
      else { ctx.drawImage(tmp, shift, 0); if (shift) ctx.drawImage(tmp, shift - nx, 0); }
    } else ctx.putImageData(img, 0, 0);
    surf.alpha = (st.opacity ?? 0.8) * this.c.user().opacity;
    surf.update();
    this.c.report({ shown: nx * ny, dataTime: g.validTime ?? undefined });
  }
  sample(lon: number, lat: number) {
    if (!this.g) return null;
    const v = sampleGrid(this.g, lon, lat);
    return v === null ? null : { value: v, unit: this.g.unit };
  }
  destroy() { this.surf?.destroy(); this.surf = null; }
}

const HW = 2048, HH = 1024;
export class HeatRenderer implements Renderer {
  private surf: OverlaySurface; private data: any = null; private work: HTMLCanvasElement;
  constructor(private c: RCtx) {
    this.surf = new OverlaySurface(c.eng, { width: HW, height: HH });
    this.work = document.createElement('canvas'); this.work.width = HW; this.work.height = HH;
  }
  setData(data: any) { this.data = data; this.draw(); }
  apply() { this.draw(); }
  private draw() {
    const st = this.c.spec.style ?? {}, t = toTable(this.data);
    const filter = buildFilter(this.c.spec, this.c.opt);
    const w = this.work.getContext('2d', { willReadFrequently: true })!;
    w.clearRect(0, 0, HW, HH);
    w.globalCompositeOperation = 'lighter';
    const rKm = st.radiusKm ?? 60, rPx = Math.max(1.5, rKm / (40075 / HW));
    const wf = st.weightField as string | undefined;
    let maxW = 1;
    if (wf) { maxW = 0; for (let i = 0; i < t.n; i++) { const v = +t.get(i, wf); if (v > maxW) maxW = v; } maxW = maxW || 1; }
    const per = st.intensity ?? Math.min(0.5, Math.max(0.02, 40 / Math.sqrt(t.n + 1) / 10));
    let shown = 0;
    for (let i = 0; i < t.n; i++) {
      if (filter && !filter(t.get, i)) continue;
      const lon = t.lon(i), lat = t.lat(i);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      const x = ((lon + 180) / 360) * HW, y = ((90 - lat) / 180) * HH;
      const sx = Math.min(6, 1 / Math.max(0.17, Math.cos((lat * Math.PI) / 180)));
      const a = per * (wf ? Math.max(0.08, Math.sqrt(Math.max(0, +t.get(i, wf)) / maxW)) : 1);
      w.save(); w.translate(x, y); w.scale(sx, 1);
      const gr = w.createRadialGradient(0, 0, 0, 0, 0, rPx);
      gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      w.fillStyle = gr; w.beginPath(); w.arc(0, 0, rPx, 0, 6.2832); w.fill(); w.restore();
      shown++;
    }
    const img = w.getImageData(0, 0, HW, HH), px = img.data, table = lut(st.colormap);
    for (let o = 0; o < px.length; o += 4) {
      const al = px[o + 3];
      if (!al) continue;
      const s = al * 4;
      px[o] = table[s]; px[o + 1] = table[s + 1]; px[o + 2] = table[s + 2]; px[o + 3] = Math.min(255, Math.round(table[s + 3] * Math.min(1, al / 40)));
    }
    this.surf.ctx.putImageData(img, 0, 0);
    this.surf.alpha = (st.opacity ?? 0.85) * this.c.user().opacity;
    this.surf.update();
    this.c.report({ shown });
  }
  resolve(): Feature | null { return null; }
  destroy() { this.surf.destroy(); }
}
