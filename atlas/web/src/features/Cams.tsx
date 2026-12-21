// Live cameras of public authorities: the current picture of a camera with its capture time (inspector), live
// video where the authority offers a stream, and the camera wall – a grid of pinned cameras that refresh
// themselves. Pictures come from the local server (/api/cams/<layer>/<id>, server/api/cams.mjs), which fetches them
// on demand and stores nothing; video streams are played by the browser directly from the authority's server.
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Pin, PinOff, Video, VideoOff, ExternalLink, Crosshair, X, LocateFixed, Trash2, Info } from 'lucide-react';
import { useStore, useT } from '../app/store';
import type { CamPin, Feature, LayerSpec } from '../app/types';
import { age, utcDateTime } from '../app/format';
import { getJson } from '../app/api';
import { engineOrNull } from '../globe/engine';
import { manager } from '../layers/manager';
import { Win } from '../ui/Win';

export const MAX_PINS = 12;
const FRESH_MS = 15 * 60e3, OLD_MS = 2 * 3600e3;
type Basis = 'list' | 'last-modified' | 'none';
interface Pic { url: string | null; captured: number | null; basis: Basis; fetched: number | null; error: string | null; loading: boolean }
type View = { v: string; label?: string | null; t?: number | null; img?: string };

const ageClass = (t: number | null, now = Date.now()) => (!t ? 'unknown' : now - t <= FRESH_MS ? 'fresh' : now - t <= OLD_MS ? 'old' : 'stale');

/** current picture of one camera view; fetched again every refreshMs while the page is visible */
export function useCamPicture(layer: string, id: string, v: string | undefined, refreshMs: number) {
  const [pic, setPic] = useState<Pic>({ url: null, captured: null, basis: 'none', fetched: null, error: null, loading: true });
  const [tick, setTick] = useState(0);
  const urlRef = useRef<string | null>(null);
  // a different camera or view: forget the previous picture at once (never show one camera's picture under another's name)
  useEffect(() => {
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null; }
    setPic({ url: null, captured: null, basis: 'none', fetched: null, error: null, loading: true });
  }, [layer, id, v]);
  useEffect(() => {
    let dead = false, waiting: (() => void) | null = null;
    const ctl = new AbortController();
    setPic((p) => ({ ...p, loading: true }));
    (async () => {
      try {
        const r = await fetch(`/api/cams/${encodeURIComponent(layer)}/${encodeURIComponent(id)}${v ? `?v=${encodeURIComponent(v)}` : ''}`, { signal: ctl.signal, cache: 'no-store' });
        if (!r.ok) { let msg = `HTTP ${r.status}`; try { msg = (await r.json()).error ?? msg; } catch { /* not JSON */ } throw new Error(msg); }
        const blob = await r.blob();
        if (dead) return;
        const url = URL.createObjectURL(blob);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        const cap = Number(r.headers.get('X-Atlas-Captured') || NaN), fet = Number(r.headers.get('X-Atlas-Fetched') || NaN);
        const basis = (['list', 'last-modified'].includes(r.headers.get('X-Atlas-Captured-Basis') ?? '') ? r.headers.get('X-Atlas-Captured-Basis') : 'none') as Basis;
        setPic({ url, captured: Number.isFinite(cap) && cap > 0 ? cap : null, basis, fetched: Number.isFinite(fet) && fet > 0 ? fet : null, error: null, loading: false });
      } catch (e: any) {
        if (dead || e?.name === 'AbortError') return;
        setPic((p) => ({ ...p, error: String(e?.message ?? e), loading: false }));
      }
    })();
    const timer = window.setTimeout(() => {
      if (document.visibilityState === 'visible') { setTick((x) => x + 1); return; }
      waiting = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', waiting!); waiting = null; setTick((x) => x + 1); } };
      document.addEventListener('visibilitychange', waiting);
    }, Math.max(20_000, refreshMs));
    return () => { dead = true; ctl.abort(); clearTimeout(timer); if (waiting) document.removeEventListener('visibilitychange', waiting); };
  }, [layer, id, v, refreshMs, tick]);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  const reload = useCallback(() => setTick((x) => x + 1), []);
  return { pic, reload };
}

function AgeBadge({ t: ts }: { t: number | null }) {
  const t = useT();
  const cls = ageClass(ts);
  const txt = { fresh: t('aktuell', 'current'), old: t('älter', 'older'), stale: t('veraltet', 'outdated'), unknown: t('Zeit unbekannt', 'time unknown') }[cls];
  return <span className={`cam-age ${cls}`}>{txt}</span>;
}

/** picture with capture time, its basis and age; a failed refresh keeps the last picture with its own time */
export function CamPicture({ layer, id, v, refreshMs, compact, onOpen }: { layer: string; id: string; v?: string; refreshMs: number; compact?: boolean; onOpen?: () => void }) {
  const t = useT();
  const { pic, reload } = useCamPicture(layer, id, v, refreshMs);
  const [, setNow] = useState(0);
  useEffect(() => { const i = window.setInterval(() => setNow((x) => x + 1), 30_000); return () => clearInterval(i); }, []);
  const basis = { list: t('Aufnahmezeit laut Kameraliste der Behörde', 'capture time according to the authority\'s camera list'), 'last-modified': t('Zeitpunkt, zu dem der Bildserver der Behörde das Bild zuletzt erneuert hat', 'time at which the authority\'s picture server last renewed the picture'), none: t('Aufnahmezeit von der Quelle nicht angegeben', 'capture time not stated by the source') }[pic.basis];
  return (
    <div className={`cam ${compact ? 'compact' : ''}`} data-cam={`${layer}/${id}${v ? `/${v}` : ''}`}>
      <div className={`cam-frame ${onOpen ? 'click' : ''}`} onClick={onOpen} title={onOpen ? t('Im Inspektor öffnen', 'Open in the inspector') : undefined}>
        {pic.url ? <img src={pic.url} alt={t('Kamerabild', 'Camera picture')} draggable={false} /> : <div className="cam-empty">{pic.error ? t('Bild nicht verfügbar', 'Picture not available') : t('lade Bild …', 'loading picture …')}</div>}
        {pic.url && <AgeBadge t={pic.captured} />}
        {pic.loading && pic.url && <span className="cam-busy" />}
      </div>
      <div className="cam-cap">
        <span className="mono" data-captured={pic.captured ?? ''}>{pic.captured ? `${utcDateTime(pic.captured)} · ${age(pic.captured)}` : pic.url ? t('Aufnahmezeit unbekannt', 'capture time unknown') : '–'}</span>
        <span className="grow" />
        <button className="btn ghost sm icon" onClick={reload} title={t('Bild neu laden', 'Reload picture')} disabled={pic.loading}><RefreshCw size={11} /></button>
      </div>
      {!compact && pic.url && <div className="cam-basis">{basis}</div>}
      {pic.error && <div className="err cam-errline">{pic.url ? t('Neues Bild nicht abrufbar – gezeigt wird das letzte mit seiner Aufnahmezeit', 'New picture not available – the last one is shown with its capture time') : t('Bild nicht abrufbar', 'Picture not available')}: {pic.error}</div>}
    </div>
  );
}

/** live video (HLS), played directly from the authority's streaming server */
function LiveVideo({ src }: { src: string }) {
  const t = useT();
  const ref = useRef<HTMLVideoElement>(null);
  const [st, setSt] = useState<{ phase: 'connect' | 'live' | 'error'; msg?: string; behind?: number | null }>({ phase: 'connect' });
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let hls: any = null, dead = false, timer = 0;
    const fail = (msg: string) => { if (!dead) setSt({ phase: 'error', msg }); };
    const poll = () => { timer = window.setInterval(() => { if (dead) return; setSt((s) => (s.phase === 'error' ? s : { phase: video.readyState >= 2 && !video.paused ? 'live' : 'connect', behind: hls && Number.isFinite(hls.latency) && hls.latency > 0 ? hls.latency : null })); }, 1000); };
    setSt({ phase: 'connect' });
    (async () => {
      const { default: Hls } = await import('hls.js');
      if (dead) return;
      if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true, liveSyncDurationCount: 3, maxBufferLength: 30 });
        hls.on(Hls.Events.ERROR, (_e: any, d: any) => {
          if (!d?.fatal) return;
          const det = String(d.details ?? d.type ?? '');
          fail(/codec|incompatible/i.test(det) ? t('Dieser Browser kann das Videoformat des Stroms (H.264) nicht abspielen.', 'This browser cannot play the stream\'s video format (H.264).') : `${t('Videostrom nicht abspielbar', 'Stream cannot be played')}: ${det}`);
          hls?.destroy(); hls = null;
        });
        hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => { /* autoplay refused: the controls stay available */ }); });
        hls.loadSource(src);
        hls.attachMedia(video);
        poll();
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
        video.addEventListener('error', () => fail(t('Videostrom nicht abspielbar.', 'Stream cannot be played.')), { once: true });
        video.play().catch(() => {});
        poll();
      } else fail(t('Dieser Browser kann Videoströme im HLS-Format nicht abspielen.', 'This browser cannot play HLS video streams.'));
    })().catch((e) => fail(String(e?.message ?? e)));
    return () => { dead = true; clearInterval(timer); hls?.destroy(); video.removeAttribute('src'); video.load(); };
  }, [src]);
  let host = '';
  try { host = new URL(src).hostname; } catch { /* checked by the caller */ }
  return (
    <div className="cam" data-video={st.phase}>
      <div className="cam-frame"><video ref={ref} muted playsInline controls />{st.phase === 'live' && <span className="cam-age live">live</span>}</div>
      <div className="cam-cap"><span className="mono">
        {st.phase === 'error' ? <span className="err">{st.msg}</span>
          : st.phase === 'connect' ? t('verbinde mit dem Videostrom …', 'connecting to the stream …')
          : st.behind ? t(`läuft · ${st.behind.toFixed(0)} s hinter dem neuesten Abschnitt des Stroms`, `playing · ${st.behind.toFixed(0)} s behind the newest part of the stream`) : t('läuft', 'playing')}
      </span></div>
      <div className="cam-basis">{t(`Video direkt vom Server der Behörde (${host}); wie weit der Strom selbst hinter der Wirklichkeit liegt, gibt die Quelle nicht an.`, `Video directly from the authority's server (${host}); how far the stream itself lags behind reality is not stated by the source.`)}</div>
    </div>
  );
}

const okHost = (url: unknown, hosts: string[] | undefined) => { try { const u = new URL(String(url)); return u.protocol === 'https:' && !!hosts?.includes(u.hostname); } catch { return false; } };

export function pinOf(spec: LayerSpec, f: Feature, v?: string, label?: string | null): CamPin {
  return { layer: spec.id, id: String(f.id), v, label: label ?? null, title: String(f[spec.titleField ?? 'title'] ?? f.title ?? f.id), lon: f.lon!, lat: f.lat!, hls: okHost(f.hls, spec.camera?.video?.hosts) ? String(f.hls) : null };
}
const samePin = (a: CamPin, b: CamPin) => a.layer === b.layer && a.id === b.id && (a.v ?? '') === (b.v ?? '');

export function togglePin(p: CamPin): boolean {
  const st = useStore.getState(), t = (de: string, en: string) => (st.lang === 'de' ? de : en);
  if (st.camPins.some((x) => samePin(x, p))) { st.set({ camPins: st.camPins.filter((x) => !samePin(x, p)) }); return false; }
  if (st.camPins.length >= MAX_PINS) { st.toast(t(`Die Kamerawand fasst höchstens ${MAX_PINS} Kameras.`, `The camera wall holds at most ${MAX_PINS} cameras.`)); return false; }
  st.set({ camPins: [...st.camPins, p] });
  return true;
}

/** camera part of the inspector for a feature of a camera layer */
export function CamView({ spec, f }: { spec: LayerSpec; f: Feature }) {
  const t = useT();
  const live = useStore((s) => s.live), time = useStore((s) => s.time);
  const pins = useStore((s) => s.camPins);
  const views: View[] = Array.isArray(f.views) ? f.views : [];
  const [v, setV] = useState<string | undefined>(views[0]?.v);
  const [video, setVideo] = useState(false);
  useEffect(() => { setV(views[0]?.v); setVideo(false); }, [spec.id, f.id]);
  const cam = spec.camera!;
  const view = views.find((x) => x.v === v) ?? views[0];
  const hls = okHost(f.hls, cam.video?.hosts) ? String(f.hls) : null;
  const pin = pinOf(spec, f, views.length > 1 ? view?.v : undefined, views.length > 1 ? view?.label ?? view?.v : null);
  const pinned = pins.some((x) => samePin(x, pin));
  if (!view) return <div className="sec empty">{t('Für diese Kamera nennt die Quelle kein Bild.', 'The source names no picture for this camera.')}</div>;
  return (
    <div className="sec cam-sec">
      {!live && <div className="cam-note"><Info size={11} />{t(`Die Zeitleiste steht auf ${utcDateTime(time)}. Kameras zeigen immer das neueste Bild – ATLAS speichert keine älteren.`, `The time line is set to ${utcDateTime(time)}. Cameras always show the newest picture – ATLAS stores no older ones.`)}</div>}
      {views.length > 1 && (
        <div className="seg cam-views" style={{ marginBottom: 6, flexWrap: 'wrap' }}>
          {views.map((x) => <button key={x.v} className={x.v === view.v && !video ? 'on' : ''} onClick={() => { setV(x.v); setVideo(false); }} title={x.v}>{x.label ?? x.v}</button>)}
        </div>
      )}
      {video && hls ? <LiveVideo src={hls} /> : <CamPicture layer={spec.id} id={String(f.id)} v={views.length > 1 ? view.v : undefined} refreshMs={cam.refreshMs} />}
      <div className="row" style={{ flexWrap: 'wrap', marginTop: 7, gap: 6 }}>
        {hls && <button className={`btn sm ${video ? 'on' : ''}`} data-cam-video onClick={() => setVideo(!video)}>{video ? <VideoOff size={11} /> : <Video size={11} />}{video ? t('Standbild', 'Still picture') : t('Live-Video', 'Live video')}</button>}
        <button className={`btn sm ${pinned ? 'on' : ''}`} data-cam-pin onClick={() => { if (togglePin(pin)) useStore.getState().toast(t('An die Kamerawand geheftet (Taste K).', 'Pinned to the camera wall (key K).')); }}>{pinned ? <PinOff size={11} /> : <Pin size={11} />}{pinned ? t('Von der Kamerawand lösen', 'Unpin from the camera wall') : t('An die Kamerawand', 'Pin to the camera wall')}</button>
        {view.img && /^https:\/\//.test(view.img) && <a className="btn sm" href={view.img} target="_blank" rel="noreferrer"><ExternalLink size={11} />{t('Bild bei der Behörde', 'Picture at the authority')}</a>}
      </div>
    </div>
  );
}

/** the full feature of a pinned camera if its layer is loaded, else what the pin itself knows */
function featureOf(p: CamPin): Feature {
  const data = manager()?.exportData(p.layer)?.data;
  const f = Array.isArray(data?.features) ? data.features.find((x: any) => String(x.id) === p.id) : null;
  return f ?? { id: p.id, lon: p.lon, lat: p.lat, title: p.title, hls: p.hls ?? null, views: [{ v: p.v ?? 'main', label: p.label ?? null }] };
}
export function openCam(p: CamPin) {
  const st = useStore.getState();
  st.select({ kind: 'feature', layerId: p.layer, feature: featureOf(p) });
  st.openWin('inspector');
  engineOrNull()?.flyTo({ lon: p.lon, lat: p.lat, height: Math.min(st.camera.height, 60_000), duration: 1.6 });
}

function CamTile({ p, spec }: { p: CamPin; spec?: LayerSpec }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  return (
    <div className="cam-tile">
      <div className="cam-tile-h">
        <span className="ell grow" title={p.title}>{p.title}{p.label ? <span className="dim2"> · {p.label}</span> : null}</span>
        <button className="btn ghost sm icon" onClick={() => engineOrNull()?.flyTo({ lon: p.lon, lat: p.lat, height: Math.min(useStore.getState().camera.height, 60_000), duration: 1.6 })} title={t('Anfliegen', 'Fly to')}><Crosshair size={11} /></button>
        <button className="btn ghost sm icon" onClick={() => togglePin(p)} title={t('Von der Kamerawand lösen', 'Unpin')}><X size={11} /></button>
      </div>
      {spec?.camera
        ? <CamPicture layer={p.layer} id={p.id} v={p.v} refreshMs={spec.camera.refreshMs} compact onOpen={() => openCam(p)} />
        : <div className="empty">{t('Diese Kameraebene gibt es nicht mehr.', 'This camera layer no longer exists.')}</div>}
      <div className="cam-tile-src dim2 ell">{spec ? spec.title[lang] : p.layer}</div>
    </div>
  );
}

export function CamWallWin() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const pins = useStore((s) => s.camPins);
  const catalog = useStore((s) => s.catalog);
  const sources = useStore((s) => s.sources);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const near = async () => {
    const st = useStore.getState();
    const c = engineOrNull()?.viewCenter() ?? { lon: st.camera.lon, lat: st.camera.lat };
    setBusy(true); setMsg(null);
    try {
      const r = await getJson<{ cams: { layer: string; id: string; title: string; lon: number; lat: number; km: number; views: { v: string; label: string | null }[]; hls?: string | null }[]; errors: { layer: string; error: string }[] }>('/api/cams/near', { lon: c.lon.toFixed(4), lat: c.lat.toFixed(4), n: MAX_PINS, km: 400 });
      const cur = useStore.getState().camPins;
      const add: CamPin[] = [];
      for (const x of r.cams) {
        const p: CamPin = { layer: x.layer, id: x.id, title: x.title, lon: x.lon, lat: x.lat, v: x.views.length > 1 ? x.views[0].v : undefined, label: x.views.length > 1 ? x.views[0].label : null, hls: x.hls ?? null };
        if (cur.length + add.length >= MAX_PINS) break;
        if (!cur.some((y) => samePin(y, p))) add.push(p);
      }
      if (add.length) useStore.getState().set({ camPins: [...cur, ...add] });
      const far = r.cams.length ? Math.max(...r.cams.map((x) => x.km)) : 0;
      setMsg(!r.cams.length
        ? t('Keine Kamera der eingebundenen Behörden im Umkreis von 400 km um die Ansichtsmitte.', 'No camera of the connected authorities within 400 km of the view centre.')
        : add.length ? t(`${add.length} Kameras hinzugefügt (bis ${far.toFixed(0)} km von der Ansichtsmitte).`, `${add.length} cameras added (up to ${far.toFixed(0)} km from the view centre).`)
        : cur.length >= MAX_PINS ? t(`Die Kamerawand ist voll (${MAX_PINS}).`, `The camera wall is full (${MAX_PINS}).`) : t('Die nächsten Kameras hängen schon an der Wand.', 'The nearest cameras are already on the wall.'));
      if (r.errors.length) setMsg((m) => `${m ?? ''} ${t('Nicht abrufbar', 'Not available')}: ${r.errors.map((e) => e.layer).join(', ')}.`);
    } catch (e: any) { setMsg(`${t('Suche fehlgeschlagen', 'Search failed')}: ${String(e?.message ?? e)}`); }
    finally { setBusy(false); }
  };
  const used = [...new Set(pins.map((p) => p.layer))].map((id) => catalog.find((l) => l.id === id)).filter(Boolean) as LayerSpec[];
  return (
    <Win id="camwall" title={t('Kamerawand', 'Camera wall')} count={pins.length || undefined} minW={300} minH={160}>
      <div className="sec" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn sm" data-cam-near onClick={near} disabled={busy}><LocateFixed size={11} />{busy ? t('suche …', 'searching …') : t('Kameras nahe der Ansichtsmitte', 'Cameras near the view centre')}</button>
        {pins.length > 0 && <button className="btn ghost sm" onClick={() => useStore.getState().set({ camPins: [] })}><Trash2 size={11} />{t('Alle lösen', 'Unpin all')}</button>}
        <span className="grow" />
        <span className="dim2 mono" style={{ fontSize: 10.5 }}>{pins.length}/{MAX_PINS}</span>
        {msg && <div className="dim" style={{ flexBasis: '100%', fontSize: 11.5 }} data-cam-msg>{msg}</div>}
      </div>
      {!pins.length
        ? <div className="empty">{t('Noch keine Kamera angeheftet. Eine Kameraebene einschalten (Katalog „Live-Kameras“), eine Kamera anklicken und „An die Kamerawand“ wählen – oder „Kameras nahe der Ansichtsmitte“.', 'No camera pinned yet. Switch on a camera layer (catalogue "Live cameras"), click a camera and choose "Pin to the camera wall" – or "Cameras near the view centre".')}</div>
        : <div className="cam-wall">{pins.map((p) => <CamTile key={`${p.layer}/${p.id}/${p.v ?? ''}`} p={p} spec={catalog.find((l) => l.id === p.layer)} />)}</div>}
      <div className="src-box">
        {used.map((l) => { const s = l.source ? sources[l.source] : undefined; return s ? <div key={l.id}><b>{s.name}</b> · {t('Lizenz', 'Licence')}: {s.license}</div> : null; })}
        <div style={{ marginTop: used.length ? 4 : 0 }}>{t('Standbilder werden alle 1–2 Minuten neu abgerufen, nur solange die Seite sichtbar ist. ATLAS speichert keine Bilder und wertet keine Bildinhalte aus.', 'Pictures are fetched again every 1–2 minutes, only while the page is visible. ATLAS stores no pictures and does not analyse picture content.')}</div>
      </div>
    </Win>
  );
}
