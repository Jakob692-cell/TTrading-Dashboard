// Global 3D terrain without any account or key.
//
// Source: "Terrain Tiles" on AWS Open Data (Mapzen/Tilezen; SRTM, GMTED2010, NED, ETOPO1 and national models),
// Terrarium encoding: height [m] = R·256 + G + B/256 − 32768, Web-Mercator XYZ tiles up to zoom 15.
// The tiles are served with CORS, so the browser loads them directly.
//
// Cesium wants a tiling that covers the poles, so the provider uses the geographic tiling scheme and resamples the
// Mercator tiles into each requested tile (65 × 65 samples). Sea floor (negative heights) is flattened to sea level:
// ATLAS draws the ocean surface, not bathymetry.
import { CustomHeightmapTerrainProvider, GeographicTilingScheme, Credit } from 'cesium';

const URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium';
export const TERRAIN_CREDIT = 'Höhenmodell: Mapzen/Tilezen Terrain Tiles (AWS Open Data; SRTM, GMTED2010, ETOPO1 u. a.)';
const N = 65, PX = 256, MAX_Z = 15, MAX_LAT = 85.0511;
const CACHE_MAX = 220, PARALLEL = 10;

type Tile = Int16Array | null; // decoded heights (metres, sea floor already flattened); null = not available
const cache = new Map<string, Promise<Tile>>();
let running = 0;
const queue: (() => void)[] = [];
const slot = () => new Promise<void>((res) => { if (running < PARALLEL) { running++; res(); } else queue.push(() => { running++; res(); }); });
const done = () => { running--; queue.shift()?.(); };

let canvas: OffscreenCanvas | HTMLCanvasElement | null = null;
let ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null = null;
function context() {
  if (!ctx) {
    canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(PX, PX) : Object.assign(document.createElement('canvas'), { width: PX, height: PX });
    ctx = (canvas as any).getContext('2d', { willReadFrequently: true });
  }
  return ctx!;
}

async function load(z: number, x: number, y: number): Promise<Tile> {
  await slot();
  try {
    const r = await fetch(`${URL}/${z}/${x}/${y}.png`);
    if (!r.ok) return null;
    const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = context();
    c.clearRect(0, 0, PX, PX);
    c.drawImage(bmp, 0, 0, PX, PX);
    bmp.close?.();
    const d = c.getImageData(0, 0, PX, PX).data;
    const out = new Int16Array(PX * PX);
    for (let i = 0, p = 0; i < out.length; i++, p += 4) {
      const h = d[p] * 256 + d[p + 1] + d[p + 2] / 256 - 32768;
      out[i] = h > 0 ? (h > 32000 ? 32000 : Math.round(h)) : 0;
    }
    return out;
  } catch { return null; } finally { done(); }
}
function tile(z: number, x: number, y: number): Promise<Tile> {
  const k = `${z}/${x}/${y}`;
  let p = cache.get(k);
  if (p) { cache.delete(k); cache.set(k, p); return p; }
  p = load(z, x, y);
  cache.set(k, p);
  p.then((t) => { if (!t) cache.delete(k); }); // failures are retried later
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string);
  return p;
}

const mercY = (latDeg: number) => { const phi = (Math.max(-MAX_LAT, Math.min(MAX_LAT, latDeg)) * Math.PI) / 180; return (1 - Math.log(Math.tan(Math.PI / 4 + phi / 2)) / Math.PI) / 2; };

async function heights(x: number, y: number, level: number): Promise<Float32Array> {
  const out = new Float32Array(N * N);
  const span = 180 / 2 ** level;
  const west = -180 + x * span, north = 90 - y * span, south = north - span;
  // Mercator zoom with about the same longitudinal resolution; coarser near the poles where a geographic tile
  // would otherwise span many Mercator rows.
  let z = Math.min(MAX_Z, level + 1);
  while (z > 0 && (mercY(south) - mercY(north)) * 2 ** z > 2.5) z--;
  const n = 2 ** z;
  const fx0 = ((west + 180) / 360) * n, fx1 = ((west + span + 180) / 360) * n;
  const fy0 = mercY(north) * n, fy1 = mercY(south) * n;
  const tx0 = Math.floor(fx0), tx1 = Math.min(n - 1, Math.floor(fx1 - 1e-9));
  const ty0 = Math.max(0, Math.floor(fy0)), ty1 = Math.min(n - 1, Math.floor(fy1 - 1e-9));
  const tiles = new Map<string, Tile>();
  const jobs: Promise<void>[] = [];
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) jobs.push(tile(z, ((tx % n) + n) % n, ty).then((t) => { tiles.set(`${tx}/${ty}`, t); }));
  await Promise.all(jobs);
  const sample = (fx: number, fy: number): number => {
    const tx = Math.min(tx1, Math.max(tx0, Math.floor(fx))), ty = Math.min(ty1, Math.max(ty0, Math.floor(fy)));
    const t = tiles.get(`${tx}/${ty}`); if (!t) return 0;
    const px = Math.max(0, Math.min(PX - 1.001, (fx - tx) * PX - 0.5)), py = Math.max(0, Math.min(PX - 1.001, (fy - ty) * PX - 0.5));
    const x0 = Math.floor(px), y0 = Math.floor(py), ax = px - x0, ay = py - y0, i = y0 * PX + x0;
    return (t[i] * (1 - ax) + t[i + 1] * ax) * (1 - ay) + (t[i + PX] * (1 - ax) + t[i + PX + 1] * ax) * ay;
  };
  for (let j = 0; j < N; j++) {
    const lat = north - (j / (N - 1)) * span;
    const fy = mercY(lat) * n;
    for (let i = 0; i < N; i++) out[j * N + i] = sample(fx0 + (i / (N - 1)) * (fx1 - fx0), fy);
  }
  return out;
}

export function createTerrain(): CustomHeightmapTerrainProvider {
  return new CustomHeightmapTerrainProvider({
    width: N, height: N, tilingScheme: new GeographicTilingScheme(), credit: new Credit(TERRAIN_CREDIT),
    callback: (x: number, y: number, level: number) => heights(x, y, level),
  });
}
