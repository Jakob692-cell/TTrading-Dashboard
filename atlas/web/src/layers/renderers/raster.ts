// Tiled imagery layers (satellite products, radar, map services). Tiles are fetched by the browser from the provider
// or — when the provider sends no CORS header — through the local ATLAS tile proxy.
import { ImageryLayer, UrlTemplateImageryProvider, WebMapServiceImageryProvider, GeographicTilingScheme, WebMercatorTilingScheme, Rectangle, type ImageryProvider } from 'cesium';
import { getData } from '../../app/api';
import type { Meta } from '../../app/types';
import { styleVal, type RCtx, type Renderer } from '../base';
import { gibsScheme, WORLD } from '../../globe/engine';

const DAY = 86400e3;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

export class RasterRenderer implements Renderer {
  private layer: ImageryLayer | null = null; private key = '';
  private frames: { t: number; url: string }[] = [];
  private info: { start?: string; end?: string; period?: string } | null = null;
  private dead = false; private shownTime: number | null = null;
  constructor(private c: RCtx) {
    const ti = c.spec.style?.timeInfo;
    if (ti) getData(ti.dataset).then((e) => { if (this.dead) return; this.info = e.data?.layers?.[ti.key] ?? null; this.sync(); }).catch(() => { /* fall back to the default lag */ });
    if (!c.spec.dataset) queueMicrotask(() => this.sync());
  }
  setData(data: any, _meta: Meta | null) { if (Array.isArray(data?.frames)) this.frames = data.frames.filter((f: any) => f && typeof f.url === 'string'); this.sync(); }
  apply() { if (this.layer) { this.layer.alpha = this.alpha(); this.styleLayer(this.layer); } this.sync(); }
  setTime() { this.sync(); }
  private alpha() { return (this.c.spec.style?.opacity ?? 1) * this.c.user().opacity; }
  private styleLayer(l: ImageryLayer) {
    const st = this.c.spec.style ?? {};
    if (st.brightness !== undefined) l.brightness = st.brightness;
    if (st.contrast !== undefined) l.contrast = st.contrast;
    if (st.saturation !== undefined) l.saturation = st.saturation;
    if (st.gamma !== undefined) l.gamma = st.gamma;
    if (st.nightOnly) { l.dayAlpha = 0; l.nightAlpha = this.alpha(); }
  }
  /** the product time actually requested, honouring provider availability */
  private timeFor(): { str: string; t: number } | null {
    const st = this.c.spec.style ?? {};
    const mode = st.timeMode;
    if (!mode || mode === 'none') return null;
    const sel = this.c.time();
    let t = (sel ?? Date.now()) - (sel === null ? (st.timeLagDays ?? 1) * DAY : 0);
    const off = +styleVal(this.c, 'dayOffset', 0); if (off) t -= off * DAY;
    if (this.info?.end) t = Math.min(t, Date.parse(this.info.end + 'T00:00:00Z'));
    if (this.info?.start) t = Math.max(t, Date.parse(this.info.start + 'T00:00:00Z'));
    const d = new Date(t);
    if (mode === 'year') return { str: `${d.getUTCFullYear()}-01-01`, t: Date.UTC(d.getUTCFullYear(), 0, 1) };
    if (mode === 'month') return { str: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-01`, t: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) };
    return { str: iso(t), t: Date.parse(iso(t) + 'T00:00:00Z') };
  }
  private sync() {
    if (this.dead) return;
    const { spec, eng } = this.c, st = spec.style ?? {};
    let url: string | undefined = st.url, tShown: number | null = null, timeStr = '';
    if (st.frames) {
      if (!this.frames.length) return;
      const sel = this.c.time();
      let f = this.frames[this.frames.length - 1];
      const pick = styleVal<string>(this.c, 'frame', 'latest');
      if (sel !== null) { for (const x of this.frames) if (x.t <= sel) f = x; else break; if (this.frames[0].t > sel) f = this.frames[0]; }
      else if (pick === 'latest-observed') { const now = Date.now(); for (const x of this.frames) if (x.t <= now) f = x; }
      url = f.url; tShown = f.t;
    } else {
      const tm = this.timeFor();
      if (tm) { timeStr = tm.str; tShown = tm.t; }
    }
    if (!url) return;
    const key = `${url}|${timeStr}`;
    if (key === this.key) return;
    this.key = key;
    const full = url.replace(/\{time\}/gi, timeStr);
    const gibs = st.scheme === 'wmts-gibs' && st.tiling === 'geographic';
    const tiling = gibs ? gibsScheme() : st.tiling === 'geographic' ? new GeographicTilingScheme() : new WebMercatorTilingScheme();
    const rectangle = Array.isArray(st.bounds) ? Rectangle.fromDegrees(st.bounds[0], st.bounds[1], st.bounds[2], st.bounds[3]) : gibs ? WORLD() : undefined;
    let provider: ImageryProvider;
    const tile = st.tileSize ?? (st.scheme === 'wmts-gibs' ? 512 : 256);
    const viaProxy = st.proxy === true;
    if (st.scheme === 'wms') {
      provider = new WebMapServiceImageryProvider({
        url: viaProxy ? `/api/tiles/${spec.id}/wms` : full.split('?')[0], layers: st.wmsLayers ?? '', tilingScheme: tiling, rectangle, maximumLevel: st.maxLevel, minimumLevel: st.minLevel ?? 0, credit: st.credit,
        parameters: { transparent: true, format: st.format === 'jpg' ? 'image/jpeg' : 'image/png', ...(st.wmsParams ?? {}), ...(timeStr ? { time: timeStr } : {}) }, tileWidth: tile, tileHeight: tile, enablePickFeatures: false,
      });
    } else {
      let tpl = full;
      if (viaProxy) { const q = [timeStr ? `time=${timeStr}` : '', st.frames ? `ft=${tShown}` : ''].filter(Boolean).join('&'); tpl = `/api/tiles/${spec.id}/{z}/{x}/{y}${q ? '?' + q : ''}`; }
      else if (st.scheme === 'tms') tpl = tpl.replace('{y}', '{reverseY}');
      provider = new UrlTemplateImageryProvider({
        url: tpl, tilingScheme: tiling, rectangle, maximumLevel: st.maxLevel, minimumLevel: st.minLevel ?? 0, credit: st.credit, tileWidth: tile, tileHeight: tile,
        subdomains: typeof st.subdomains === 'string' ? st.subdomains.split('') : st.subdomains, enablePickFeatures: false,
      });
    }
    const next = new ImageryLayer(provider, { alpha: this.alpha() });
    this.styleLayer(next);
    eng.addRaster(next, spec.z ?? 0);
    const prev = this.layer;
    this.layer = next;
    // remove the previous frame a moment later so that the swap does not flash
    if (prev) setTimeout(() => eng.removeRaster(prev), st.frames ? 900 : 1500);
    this.shownTime = tShown;
    this.c.report({ dataTime: tShown ?? undefined, note: timeStr ? `${timeStr}` : undefined });
  }
  credit() { return this.c.spec.style?.credit ?? null; }
  destroy() { this.dead = true; if (this.layer) this.c.eng.removeRaster(this.layer); this.layer = null; }
}
