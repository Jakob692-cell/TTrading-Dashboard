// GlobeEngine — the rendering core of ATLAS. Wraps CesiumJS (no Cesium ion, no tokens):
// astronomically lit globe, atmosphere, night lights, stars/sun/moon, camera control, picking, quality tiers.
import {
  CesiumWidget, Ion, Color, Cartesian2, Cartesian3, Cartographic, Math as CMath, JulianDate, ImageryLayer,
  UrlTemplateImageryProvider, TileMapServiceImageryProvider, GeographicTilingScheme, WebMercatorTilingScheme,
  buildModuleUrl, ScreenSpaceEventHandler, ScreenSpaceEventType, SceneMode as CSceneMode, Rectangle, ClockStep,
  EasingFunction, Scene, Camera, Globe, EllipsoidTerrainProvider, KeyboardEventModifier, Ellipsoid,
  BoundingSphere, HeadingPitchRange, Matrix4, EllipsoidalOccluder,
} from 'cesium';
import { createTerrain, TERRAIN_CREDIT } from './terrain';
import { useStore, type BaseStyle, type CameraView, type Quality, type SceneMode } from '../app/store';

Ion.defaultAccessToken = '';

export interface PickEvent { x: number; y: number; picked: any; lon: number | null; lat: number | null; shift?: boolean }
type Listener<T> = (e: T) => void;

const TIERS: Record<Exclude<Quality, 'auto'>, { px: number; sse: number; msaa: number; fxaa: boolean; fog: boolean; cache: number }> = {
  low: { px: 0.85, sse: 2.6, msaa: 1, fxaa: false, fog: false, cache: 80 },
  medium: { px: 1.0, sse: 2.2, msaa: 1, fxaa: true, fog: true, cache: 120 },
  high: { px: 1.5, sse: 1.6, msaa: 4, fxaa: false, fog: true, cache: 220 },
  ultra: { px: 2.0, sse: 1.25, msaa: 4, fxaa: false, fog: true, cache: 400 },
};
const TIER_ORDER: Exclude<Quality, 'auto'>[] = ['low', 'medium', 'high', 'ultra'];

const GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best';
// NASA GIBS EPSG:4326 pyramids start with 512 px tiles of 288° (0.5625°/px) anchored at 180°W/90°N — not the usual
// 180° tiles. Declaring the tiling scheme over that extended rectangle makes Cesium address exactly GIBS' tiles.
export const gibsScheme = () => new GeographicTilingScheme({ numberOfLevelZeroTilesX: 2, numberOfLevelZeroTilesY: 1, rectangle: Rectangle.fromDegrees(-180, -198, 396, 90) });
export const WORLD = () => Rectangle.fromDegrees(-180, -90, 180, 90);

export const BASE_CREDITS: Record<string, string> = {
  offline: 'Natural Earth II (public domain)',
  bluemarble: 'NASA Blue Marble / GIBS',
  sentinel: 'Sentinel-2 cloudless – s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025), CC BY-NC-SA 4.0',
  live: 'NASA EOSDIS GIBS – VIIRS NOAA-20 Corrected Reflectance',
  dark: '© OpenStreetMap contributors © CARTO',
  streets: '© OpenStreetMap-Mitwirkende (ODbL)',
  night: 'NASA Earth Observatory – Black Marble 2016',
};

export class GlobeEngine {
  widget: CesiumWidget; scene: Scene; camera: Camera; globe: Globe; canvas: HTMLCanvasElement;
  tier: Exclude<Quality, 'auto'> = 'high';
  software = false;
  private handler: ScreenSpaceEventHandler;
  private tickers = new Set<(dt: number, now: number) => void>();
  private clickL = new Set<Listener<PickEvent>>();
  private hoverL = new Set<Listener<PickEvent | null>>();
  private ctxL = new Set<Listener<PickEvent>>();
  private base: Record<string, ImageryLayer | undefined> = {};
  private baseStyle: BaseStyle = 'auto';
  private lastInteract = 0;
  /** time (performance.now) of the last pointer/wheel input by the user – programmatic flights do not count */
  lastUserInput = 0;
  private dragging = false;
  private orbitState: { center: Cartesian3; heading: number; pitch: number; range: number; rate: number } | null = null;
  private lastHover = 0;
  private lastCursor = 0;
  private lastCam = 0;
  private frames = 0; private fpsT0 = performance.now(); private lowStreak = 0; private highStreak = 0; private tierChanges = 0;
  private lastFrame = performance.now();
  private liveDay = '';
  dataBaseIndex = 0; // imagery index where data rasters start

  constructor(container: HTMLElement) {
    const s = useStore.getState();
    this.widget = new CesiumWidget(container, {
      baseLayer: false as any,
      terrainProvider: new EllipsoidTerrainProvider(),
      scene3DOnly: false,
      shadows: false,
      msaaSamples: 4,
      orderIndependentTranslucency: false,
      contextOptions: { webgl: { alpha: false, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false } },
      creditContainer: document.createElement('div'),
      useBrowserRecommendedResolution: false,
    } as any);
    this.scene = this.widget.scene; this.camera = this.scene.camera; this.globe = this.scene.globe; this.canvas = this.widget.canvas;

    const gl: any = (this.scene as any).context?._gl;
    try {
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      this.software = /swiftshader|llvmpipe|software|basic render/i.test(r);
      useStore.setState({ tier: r.replace(/ANGLE \(|\)$/g, '').slice(0, 80) });
    } catch { /* ignore */ }

    // --- look & feel -------------------------------------------------------------------------------
    this.scene.backgroundColor = Color.BLACK;
    this.globe.baseColor = Color.fromCssColorString('#04070b');
    this.globe.enableLighting = s.settings.lighting;
    this.globe.dynamicAtmosphereLighting = true;
    this.globe.dynamicAtmosphereLightingFromSun = true;
    this.globe.showGroundAtmosphere = s.settings.atmosphere;
    this.globe.atmosphereLightIntensity = 12.0;
    this.globe.nightFadeOutDistance = 1.2e7;
    this.globe.nightFadeInDistance = 6.0e7;
    this.globe.lightingFadeOutDistance = 1.0e7;
    this.globe.lightingFadeInDistance = 2.0e7;
    this.globe.showWaterEffect = true;
    this.globe.tileCacheSize = 220;
    if (this.scene.skyAtmosphere) this.scene.skyAtmosphere.show = s.settings.atmosphere;
    if (this.scene.skyBox) this.scene.skyBox.show = s.settings.stars;
    if (this.scene.sun) this.scene.sun.show = true;
    if (this.scene.moon) this.scene.moon.show = true;
    this.scene.fog.enabled = true;
    this.scene.fog.density = 1.2e-4;
    this.scene.highDynamicRange = false;
    (this.scene as any).postProcessStages.fxaa.enabled = false;

    // --- clock: real time by default ------------------------------------------------------------------
    const clock = this.widget.clock;
    clock.clockStep = ClockStep.SYSTEM_CLOCK;
    clock.shouldAnimate = true;
    clock.currentTime = JulianDate.now();

    // --- camera control -----------------------------------------------------------------------------
    const ssc = this.scene.screenSpaceCameraController;
    ssc.minimumZoomDistance = 40;
    ssc.maximumZoomDistance = 1.4e8;
    ssc.inertiaSpin = 0.92; ssc.inertiaTranslate = 0.92; ssc.inertiaZoom = 0.82;
    this.camera.percentageChanged = 0.005;
    this.setView({ lon: s.camera.lon, lat: s.camera.lat, height: Math.max(s.camera.height, 2.0e7), heading: 0, pitch: -90 });

    // --- imagery --------------------------------------------------------------------------------------
    this.initBase();
    this.setBase(s.settings.base);

    // --- input -----------------------------------------------------------------------------------------
    this.handler = new ScreenSpaceEventHandler(this.canvas);
    const mark = () => { this.lastInteract = performance.now(); this.lastUserInput = this.lastInteract; };
    this.canvas.addEventListener('pointerdown', () => { this.dragging = true; this.stopOrbit(); mark(); });
    window.addEventListener('pointerup', () => { this.dragging = false; mark(); });
    this.canvas.addEventListener('wheel', () => { this.stopOrbit(); mark(); }, { passive: true });
    this.handler.setInputAction((e: any) => this.emitClick(e.position, false), ScreenSpaceEventType.LEFT_CLICK);
    this.handler.setInputAction((e: any) => this.emitClick(e.position, true), ScreenSpaceEventType.LEFT_CLICK, KeyboardEventModifier.SHIFT);
    this.handler.setInputAction((e: any) => { const ev = this.pickAt(e.position, false); if (this.capture?.context?.(ev)) return; for (const l of this.ctxL) l(ev); }, ScreenSpaceEventType.RIGHT_CLICK);
    this.handler.setInputAction((e: any) => this.onMove(e.endPosition), ScreenSpaceEventType.MOUSE_MOVE);
    this.canvas.addEventListener('pointerleave', () => { useStore.setState({ cursor: null }); for (const l of this.hoverL) l(null); });

    // --- resilience: one broken primitive must never stop the globe -----------------------------------
    (this.widget as any).showRenderLoopErrors = false;
    let recoveries = 0;
    this.scene.renderError.addEventListener((_s: any, err: any) => {
      console.error('[globe] render error', err);
      const prims: any = this.scene.primitives;
      for (let i = prims.length - 1; i >= 0; i--) { const p = prims.get(i); if (p && (p._state === 3 || p._error)) prims.remove(p); }
      if (recoveries++ < 12) setTimeout(() => { this.widget.useDefaultRenderLoop = true; }, 50);
      useStore.getState().toast(useStore.getState().lang === 'de' ? 'Ein Darstellungsfehler wurde abgefangen (fehlerhafte Geometrie entfernt).' : 'A rendering error was caught (broken geometry removed).', 'err');
    });

    // --- frame loop hooks ---------------------------------------------------------------------------
    this.scene.preUpdate.addEventListener(() => this.frame());
    this.applyQuality(s.quality);
  }

  // ---------------------------------------------------------------------------------------------------
  private initBase() {
    const il = this.scene.imageryLayers;
    // 0: bundled offline base (works without any network)
    this.base.offline = ImageryLayer.fromProviderAsync(
      TileMapServiceImageryProvider.fromUrl(buildModuleUrl('Assets/Textures/NaturalEarthII'), { maximumLevel: 2, credit: BASE_CREDITS.offline }), {});
    il.add(this.base.offline);
    // 1: NASA Blue Marble (seasonal month), 500 m
    const month = String(new Date().getUTCMonth() + 1).padStart(2, '0');
    this.base.bluemarble = new ImageryLayer(new UrlTemplateImageryProvider({
      url: `${GIBS}/BlueMarble_ShadedRelief_Bathymetry/default/2004-${month}/500m/{z}/{y}/{x}.jpeg`,
      tilingScheme: gibsScheme(), rectangle: WORLD(), tileWidth: 512, tileHeight: 512, maximumLevel: 7, credit: BASE_CREDITS.bluemarble,
    }), {});
    il.add(this.base.bluemarble);
    // 2: Sentinel-2 cloudless (10 m) — fades in when closer
    this.base.sentinel = new ImageryLayer(new UrlTemplateImageryProvider({
      url: 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg',
      tilingScheme: new WebMercatorTilingScheme(), maximumLevel: 15, credit: BASE_CREDITS.sentinel,
    }), { minimumTerrainLevel: 4 });
    il.add(this.base.sentinel);
    // 3: alternative bases (created lazily in setBase)
    // 4: night lights — only visible on the night side
    this.base.night = new ImageryLayer(new UrlTemplateImageryProvider({
      url: `${GIBS}/VIIRS_Black_Marble/default/2016-01-01/500m/{z}/{y}/{x}.png`,
      tilingScheme: gibsScheme(), rectangle: WORLD(), tileWidth: 512, tileHeight: 512, maximumLevel: 7, credit: BASE_CREDITS.night,
    }), { dayAlpha: 0.0, nightAlpha: 1.0, brightness: 2.6, contrast: 1.15, gamma: 0.9 });
    il.add(this.base.night);
    this.dataBaseIndex = il.length;
  }

  private altLayer(kind: 'live' | 'dark' | 'streets'): ImageryLayer {
    const il = this.scene.imageryLayers;
    if (this.base.alt) { il.remove(this.base.alt, true); this.base.alt = undefined; this.dataBaseIndex--; }
    let provider: UrlTemplateImageryProvider;
    if (kind === 'live') {
      const d = new Date(Date.now() - 26 * 3600e3); // yesterday's complete global mosaic
      this.liveDay = d.toISOString().slice(0, 10);
      provider = new UrlTemplateImageryProvider({ url: `${GIBS}/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${this.liveDay}/250m/{z}/{y}/{x}.jpg`, tilingScheme: gibsScheme(), rectangle: WORLD(), tileWidth: 512, tileHeight: 512, maximumLevel: 8, credit: BASE_CREDITS.live });
    } else if (kind === 'dark') {
      provider = new UrlTemplateImageryProvider({ url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png', subdomains: ['a', 'b', 'c', 'd'], maximumLevel: 19, credit: BASE_CREDITS.dark });
    } else {
      provider = new UrlTemplateImageryProvider({ url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', maximumLevel: 19, credit: BASE_CREDITS.streets });
    }
    const layer = new ImageryLayer(provider, {});
    const idx = il.indexOf(this.base.sentinel!) + 1;
    il.add(layer, idx);
    this.base.alt = layer; this.dataBaseIndex++;
    return layer;
  }

  /** day of the "live" daily satellite mosaic currently shown (YYYY-MM-DD) or '' */
  get liveImageryDay() { return this.baseStyle === 'live' ? this.liveDay : ''; }

  setBase(style: BaseStyle) {
    this.baseStyle = style;
    const b = this.base;
    const il = this.scene.imageryLayers;
    if (b.alt && (style === 'auto' || style === 'bluemarble' || style === 'sentinel' || style === 'offline')) { il.remove(b.alt, true); b.alt = undefined; this.dataBaseIndex--; }
    b.bluemarble!.show = style === 'auto' || style === 'bluemarble' || style === 'live';
    b.sentinel!.show = style === 'auto' || style === 'sentinel';
    (b.sentinel as any).minimumTerrainLevel = style === 'sentinel' ? undefined : 4;
    if (style === 'live' || style === 'dark' || style === 'streets') this.altLayer(style);
    this.syncNight();
  }
  baseCredit(): string {
    const s = this.baseStyle;
    const parts = s === 'auto' ? [BASE_CREDITS.bluemarble, BASE_CREDITS.sentinel] : s === 'offline' ? [BASE_CREDITS.offline] : s === 'live' ? [BASE_CREDITS.live] : [BASE_CREDITS[s]];
    if (this.base.night?.show) parts.push(BASE_CREDITS.night);
    if (this.terrainOn) parts.push(TERRAIN_CREDIT);
    return parts.join(' · ');
  }
  private analytic = 0;
  /** Analytic surface layers (choropleths) need uniform colours: day/night shading is suspended while one is shown. */
  setAnalytic(on: boolean) { this.analytic = Math.max(0, this.analytic + (on ? 1 : -1)); this.syncNight(); }
  private syncNight() {
    const st = useStore.getState().settings;
    const flat = this.baseStyle === 'dark' || this.baseStyle === 'streets' || this.analytic > 0;
    this.globe.enableLighting = st.lighting && !flat;
    if (this.base.night) this.base.night.show = st.lighting && st.nightLights && !flat;
  }
  private terrainOn: boolean | null = null;
  /** real elevation (open terrain tiles) or the smooth ellipsoid */
  private syncTerrain() {
    const st = useStore.getState().settings;
    const want = !!st.terrain;
    if (want !== this.terrainOn) {
      this.terrainOn = want;
      this.scene.terrainProvider = want ? createTerrain() : new EllipsoidTerrainProvider();
    }
    this.scene.verticalExaggeration = want ? Math.max(1, st.exaggeration || 1) : 1;
  }
  applySettings() {
    const st = useStore.getState().settings;
    this.syncNight();
    this.syncTerrain();
    this.globe.showGroundAtmosphere = st.atmosphere;
    if (this.scene.skyAtmosphere) this.scene.skyAtmosphere.show = st.atmosphere;
    if (this.scene.skyBox) this.scene.skyBox.show = st.stars;
    if (this.baseStyle !== st.base) this.setBase(st.base);
    (this.widget as any).targetFrameRate = st.fpsLimit && st.fpsLimit < 60 ? st.fpsLimit : undefined;
  }

  // ---------------------------------------------------------------------------------------------------
  applyQuality(q: Quality) {
    const tier = q === 'auto' ? (this.software ? 'low' : this.tier) : q;
    this.setTier(tier);
  }
  private setTier(tier: Exclude<Quality, 'auto'>) {
    this.tier = tier;
    const t = TIERS[tier];
    const dpr = window.devicePixelRatio || 1;
    this.widget.resolutionScale = Math.min(dpr, t.px) / dpr;
    this.globe.maximumScreenSpaceError = t.sse;
    this.globe.tileCacheSize = t.cache;
    try { (this.scene as any).msaaSamples = t.msaa; } catch { /* WebGL1 */ }
    (this.scene as any).postProcessStages.fxaa.enabled = t.fxaa;
    this.scene.fog.enabled = t.fog;
  }

  private frame() {
    const now = performance.now();
    const dt = Math.min(0.25, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.frames++;
    if (now - this.fpsT0 >= 1000) {
      const fps = Math.round((this.frames * 1000) / (now - this.fpsT0));
      this.frames = 0; this.fpsT0 = now;
      const st = useStore.getState();
      if (st.fps !== fps) useStore.setState({ fps });
      if (st.quality === 'auto' && !this.software && document.visibilityState === 'visible' && this.tierChanges < 6) {
        const i = TIER_ORDER.indexOf(this.tier);
        if (fps < 27) { this.lowStreak++; this.highStreak = 0; } else if (fps > 56) { this.highStreak++; this.lowStreak = 0; } else { this.lowStreak = 0; this.highStreak = 0; }
        if (this.lowStreak >= 4 && i > 0) { this.setTier(TIER_ORDER[i - 1]); this.lowStreak = 0; this.tierChanges++; }
        else if (this.highStreak >= 25 && i < 2) { this.setTier(TIER_ORDER[i + 1]); this.highStreak = 0; this.tierChanges++; }
      }
    }
    // gentle auto-rotation when idle
    const st = useStore.getState();
    const o = this.orbitState;
    if (o && !this.flying && !this.dragging) {
      o.heading += o.rate * dt;
      this.camera.lookAt(o.center, new HeadingPitchRange(o.heading, o.pitch, o.range));
    } else if (!o && (st.settings.autoRotate || st.cinematic) && this.scene.mode === CSceneMode.SCENE3D && !this.dragging && now - this.lastInteract > 5000 && !this.flying) {
      const h = this.camera.positionCartographic.height;
      const rate = CMath.toRadians(1.1) * Math.min(1, h / 1.5e7);
      this.camera.rotate(Cartesian3.UNIT_Z, rate * dt);
    }
    if (now - this.lastCam > 200) { this.lastCam = now; this.pushCamera(); }
    for (const t of this.tickers) { try { t(dt, now); } catch (e) { console.error('ticker', e); } }
  }
  private pushCamera() {
    const c = this.camera.positionCartographic;
    if (!c) return;
    const v: CameraView = { lon: CMath.toDegrees(c.longitude), lat: CMath.toDegrees(c.latitude), height: c.height, heading: CMath.toDegrees(this.camera.heading), pitch: CMath.toDegrees(this.camera.pitch) };
    const o = useStore.getState().camera;
    if (Math.abs(o.lon - v.lon) > 1e-4 || Math.abs(o.lat - v.lat) > 1e-4 || Math.abs(o.height - v.height) > Math.max(1, o.height * 1e-3) || Math.abs(o.heading - v.heading) > 0.1 || Math.abs(o.pitch - v.pitch) > 0.1) useStore.setState({ camera: v });
  }
  onTick(fn: (dt: number, now: number) => void): () => void { this.tickers.add(fn); return () => this.tickers.delete(fn); }

  // ---------------------------------------------------------------------------------------------------
  private scratch2 = new Cartesian2();
  /** surface coordinate under a window position (degrees) or null */
  get terrainActive() { return this.terrainOn === true && this.scene.mode === CSceneMode.SCENE3D; }
  pickGlobe(pos: Cartesian2): { lon: number; lat: number; h?: number } | null {
    let cart: Cartesian3 | undefined;
    if (this.scene.mode === CSceneMode.SCENE3D) {
      const ray = this.camera.getPickRay(pos);
      cart = ray ? this.globe.pick(ray, this.scene) : undefined;
      if (!cart) cart = this.camera.pickEllipsoid(pos, Ellipsoid.WGS84);
    } else cart = this.camera.pickEllipsoid(pos, Ellipsoid.WGS84);
    if (!cart) return null;
    const c = Cartographic.fromCartesian(cart);
    // with the elevation model on, the pick hits the terrain surface: its height is the ground elevation (exaggeration removed)
    const h = this.terrainActive ? c.height / (this.scene.verticalExaggeration || 1) : undefined;
    return { lon: CMath.toDegrees(c.longitude), lat: CMath.toDegrees(c.latitude), ...(h !== undefined && Number.isFinite(h) ? { h } : {}) };
  }
  private pickAt(pos: Cartesian2, shift: boolean): PickEvent {
    let picked: any = null;
    try {
      picked = this.scene.pick(pos, 7, 7);
      // a base-map label or symbol carries no id: look beneath it for an ATLAS feature (e.g. the country surface of a
      // choropleth under the country's name label), otherwise a click on the name would miss the country's value
      if (picked && picked.id == null) picked = (this.scene.drillPick(pos, 4, 7, 7) as any[]).find((p) => p?.id != null) ?? picked;
    } catch { picked = null; }
    const g = this.pickGlobe(pos);
    return { x: pos.x, y: pos.y, picked, lon: g?.lon ?? null, lat: g?.lat ?? null, shift };
  }
  /** a tool (e.g. measuring) that takes all clicks on the globe while active; returns true when it used the click */
  private capture: { click: (e: PickEvent) => boolean; context?: (e: PickEvent) => boolean } | null = null;
  captureInput(c: { click: (e: PickEvent) => boolean; context?: (e: PickEvent) => boolean } | null) { this.capture = c; }
  private emitClick(pos: Cartesian2, shift: boolean) { const ev = this.pickAt(pos, shift); if (this.capture?.click(ev)) return; for (const l of this.clickL) l(ev); }
  private onMove(pos: Cartesian2) {
    const now = performance.now();
    if (now - this.lastCursor > 60) {
      this.lastCursor = now;
      const g = this.pickGlobe(pos);
      useStore.setState({ cursor: g });
    }
    if (this.dragging || !this.hoverL.size || now - this.lastHover < 110) return;
    this.lastHover = now;
    const ev = this.pickAt(pos, false);
    for (const l of this.hoverL) l(ev);
  }
  onClick(fn: Listener<PickEvent>) { this.clickL.add(fn); return () => this.clickL.delete(fn); }
  onHover(fn: Listener<PickEvent | null>) { this.hoverL.add(fn); return () => this.hoverL.delete(fn); }
  onContext(fn: Listener<PickEvent>) { this.ctxL.add(fn); return () => this.ctxL.delete(fn); }

  // ---------------------------------------------------------------------------------------------------
  private flying = false;
  private flightId = 0; // a newer flight cancels an older one; only the newest may clear the flying flag
  getView(): CameraView { this.pushCamera(); return useStore.getState().camera; }
  setView(v: Partial<CameraView> & { lon: number; lat: number; height: number }) {
    this.stopOrbit();
    this.camera.setView({ destination: Cartesian3.fromDegrees(v.lon, v.lat, v.height), orientation: { heading: CMath.toRadians(v.heading ?? 0), pitch: CMath.toRadians(v.pitch ?? -90), roll: 0 } });
  }
  flyTo(v: { lon: number; lat: number; height: number; heading?: number; pitch?: number; duration?: number }): Promise<void> {
    this.stopOrbit();
    this.lastInteract = performance.now();
    this.flying = true;
    const id = ++this.flightId;
    return new Promise((resolve) => {
      const done = () => { if (id === this.flightId) this.flying = false; resolve(); };
      this.camera.flyTo({
        destination: Cartesian3.fromDegrees(v.lon, v.lat, v.height),
        orientation: { heading: CMath.toRadians(v.heading ?? 0), pitch: CMath.toRadians(v.pitch ?? -90), roll: 0 },
        duration: v.duration, easingFunction: EasingFunction.CUBIC_IN_OUT, complete: done, cancel: done,
      });
    });
  }
  flyToBounds(w: number, s: number, e: number, n: number, duration?: number): Promise<void> {
    this.stopOrbit();
    this.flying = true;
    const id = ++this.flightId;
    return new Promise((resolve) => {
      const done = () => { if (id === this.flightId) this.flying = false; resolve(); };
      const pad = 0.25, dw = (e - w) * pad, dh = (n - s) * pad;
      this.camera.flyTo({ destination: Rectangle.fromDegrees(Math.max(-180, w - dw), Math.max(-89, s - dh), Math.min(180, e + dw), Math.min(89, n + dh)), duration, easingFunction: EasingFunction.CUBIC_IN_OUT, complete: done, cancel: done });
    });
  }
  /** Flies to a view looking at (lon, lat) from the given range and then circles it slowly (orbit mode).
   *  Any pointer or wheel input, setView, flyTo or stopOrbit ends the orbit. Outside the 3D view it only flies there. */
  flyOrbit(v: { lon: number; lat: number; range: number; pitch?: number; heading?: number; duration?: number; rateDeg?: number }): Promise<void> {
    this.stopOrbit();
    const center = Cartesian3.fromDegrees(v.lon, v.lat, 0);
    const heading = CMath.toRadians(v.heading ?? 0), pitch = CMath.toRadians(v.pitch ?? -50);
    if (this.scene.mode !== CSceneMode.SCENE3D) return this.flyTo({ lon: v.lon, lat: v.lat, height: v.range, duration: v.duration });
    this.lastInteract = performance.now();
    this.flying = true;
    const id = ++this.flightId;
    return new Promise((resolve) => {
      const done = (ok: boolean) => {
        if (id !== this.flightId) { resolve(); return; }
        this.flying = false;
        if (ok) this.orbitState = { center, heading, pitch, range: v.range, rate: CMath.toRadians(v.rateDeg ?? 2.2) };
        resolve();
      };
      this.camera.flyToBoundingSphere(new BoundingSphere(center, 0), {
        offset: new HeadingPitchRange(heading, pitch, v.range), duration: v.duration, easingFunction: EasingFunction.CUBIC_IN_OUT,
        complete: () => done(true), cancel: () => done(false),
      });
    });
  }
  get orbiting() { return !!this.orbitState; }
  private occluder = new EllipsoidalOccluder(Ellipsoid.WGS84, Cartesian3.UNIT_X);
  /** canvas coordinates of a point, or null when it lies behind the globe or cannot be projected */
  project(lon: number, lat: number, h = 0): { x: number; y: number } | null {
    const p = Cartesian3.fromDegrees(lon, lat, h);
    if (this.scene.mode === CSceneMode.SCENE3D) { this.occluder.cameraPosition = this.camera.positionWC; if (!this.occluder.isPointVisible(p)) return null; }
    const c = this.scene.cartesianToCanvasCoordinates(p);
    return c ? { x: c.x, y: c.y } : null;
  }
  stopOrbit() {
    if (!this.orbitState) return;
    this.orbitState = null;
    this.camera.lookAtTransform(Matrix4.IDENTITY);
  }
  home() { return this.flyTo({ lon: 10, lat: 32, height: 2.1e7, duration: 1.6 }); }
  zoom(factor: number) {
    const h = this.camera.positionCartographic.height;
    this.lastInteract = performance.now();
    if (factor < 1) this.camera.zoomIn(h * (1 - factor)); else this.camera.zoomOut(h * (factor - 1));
  }
  north() { const v = this.getView(); this.flyTo({ lon: v.lon, lat: v.lat, height: v.height, heading: 0, pitch: -90, duration: 0.8 }); }
  setMode(m: SceneMode) {
    const cur = this.scene.mode;
    if (m === '2d' && cur !== CSceneMode.SCENE2D) this.scene.morphTo2D(0.9);
    else if (m === 'columbus' && cur !== CSceneMode.COLUMBUS_VIEW) this.scene.morphToColumbusView(0.9);
    else if (m === '3d' && cur !== CSceneMode.SCENE3D) this.scene.morphTo3D(0.9);
  }

  /** null = live (system clock); otherwise the instant to show (affects sun position / day-night) */
  setTime(ms: number | null) {
    const clock = this.widget.clock;
    if (ms === null) { clock.clockStep = ClockStep.SYSTEM_CLOCK; clock.shouldAnimate = true; clock.currentTime = JulianDate.now(); }
    else { clock.shouldAnimate = false; clock.currentTime = JulianDate.fromDate(new Date(ms)); }
  }

  /** PNG snapshot of the current frame */
  /** insert a data raster above the base stack; z orders data rasters among themselves */
  private rasters: { layer: ImageryLayer; z: number }[] = [];
  addRaster(layer: ImageryLayer, z = 0) {
    const before = this.rasters.filter((r) => r.z <= z).length;
    this.scene.imageryLayers.add(layer, this.dataBaseIndex + before);
    this.rasters.splice(before, 0, { layer, z });
  }
  removeRaster(layer: ImageryLayer) {
    const i = this.rasters.findIndex((r) => r.layer === layer);
    if (i >= 0) this.rasters.splice(i, 1);
    this.scene.imageryLayers.remove(layer, true);
  }
  /** ground coordinate at the centre of the view (falls back to the point below the camera) */
  viewCenter(): { lon: number; lat: number } | null {
    const g = this.pickGlobe(new Cartesian2(this.canvas.clientWidth / 2, this.canvas.clientHeight / 2));
    if (g) return g;
    const c = this.camera.positionCartographic;
    return c ? { lon: CMath.toDegrees(c.longitude), lat: CMath.toDegrees(c.latitude) } : null;
  }
  toWindow(lon: number, lat: number, h = 0): { x: number; y: number } | null {
    const p = this.scene.cartesianToCanvasCoordinates(Cartesian3.fromDegrees(lon, lat, h), this.scratch2);
    return p ? { x: p.x, y: p.y } : null;
  }
  destroy() { this.handler.destroy(); this.widget.destroy(); }
}

let _engine: GlobeEngine | null = null;
export const setEngine = (e: GlobeEngine | null) => { _engine = e; (window as any).__atlas = { engine: e, store: useStore }; };
export const engine = () => { if (!_engine) throw new Error('globe not ready'); return _engine; };
export const engineOrNull = () => _engine;
