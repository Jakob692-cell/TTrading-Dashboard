// Application chrome: top bar, tool rail, bottom bar (HUD + timeline), hover tooltip, toasts, credits.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Layers, Search, Settings, Database, ListTree, Home, Compass, Maximize, Camera, Bookmark, Play, Pause, Radio, Plus, Minus, RotateCw, Info, Ruler, Activity,
  Globe2, Map as MapIcon, Box, MonitorPlay, SquareSplitHorizontal, Newspaper, Video, Square, LayoutDashboard,
} from 'lucide-react';
import { useStore, useT, type SceneMode } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { saveScreenshot, toggleRecording, onRecording, recordingSince, canRecord } from '../features/capture';
import { manager } from '../layers/manager';
import { coord, dist, num, utcDate, utcTime, fmtField } from '../app/format';
import { countryAt } from '../globe/reference';
import { useEvents } from '../app/events';
import { startLiveMode } from '../live/open';
import { useTimeRefs } from '../features/timeRef';
import { TimeBands, TimeRefButton, TimeRefPanel } from '../features/TimeRefUI';

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="var(--accent)" strokeWidth="1.4" />
      <ellipse cx="16" cy="16" rx="4.6" ry="10.5" fill="none" stroke="var(--accent)" strokeWidth="0.9" />
      <path d="M5.5 16h21M7.4 10.5h17.2M7.4 21.5h17.2" stroke="var(--accent)" strokeWidth="0.9" />
      <path d="M16 2v4.5M16 25.5V30M2 16h3.5M26.5 16H30" stroke="var(--text)" strokeWidth="1.3" />
    </svg>
  );
}

function Clock() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  return (<div className="tb-clock" title="Koordinierte Weltzeit"><span className="t">{utcTime(now)}<span className="dim2" style={{ fontSize: 10, marginLeft: 6 }}>UTC</span></span><span className="d">{utcDate(now)} · {new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} lokal</span></div>);
}

/** video recording of the globe; hidden where the browser cannot record (no control without effect) */
function RecButton() {
  const t = useT();
  const [since, setSince] = useState<number | null>(recordingSince());
  const [, tick] = useState(0);
  useEffect(() => onRecording(() => setSince(recordingSince())), []);
  useEffect(() => { if (!since) return; const i = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(i); }, [since]);
  if (!canRecord()) return null;
  const secs = since ? Math.max(0, Math.floor((Date.now() - since) / 1000)) : 0;
  return since
    ? <button className="btn ghost rec-on" title={t('Videoaufnahme beenden und speichern', 'Stop and save the recording')} onClick={toggleRecording}><Square size={11} /><span className="mono">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span></button>
    : <button className="btn ghost icon" title={t('Videoaufnahme starten (Globus mit Zeitpunkt, Ebenen und Quellenangaben, höchstens 10 Minuten)', 'Start recording (globe with time, layers and source credits, at most 10 minutes)')} onClick={toggleRecording}><Video size={14} /></button>;
}

export function TopBar() {
  const t = useT();
  const mode = useStore((s) => s.mode);
  const fps = useStore((s) => s.fps);
  const server = useStore((s) => s.server);
  const nActive = useStore((s) => Object.values(s.layers).filter((l) => l.on).length);
  const nTotal = useStore((s) => s.catalog.length);
  const issues = useStore((s) => Object.entries(s.runtime).filter(([id, r]) => s.layers[id]?.on && r.state === 'error').length);
  const setMode = (m: SceneMode) => { useStore.setState({ mode: m }); engineOrNull()?.setMode(m); };
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  return (
    <div className="topbar">
      <div className="brand"><BrandMark /><div><div className="brand-name">ATLAS</div><div className="brand-sub">Global Intelligence System</div></div></div>
      <div className="tb-search" onClick={() => useStore.setState({ palette: true })} role="button">
        <Search size={14} /><span className="grow ell">{t('Suchen: Orte, Länder, Ebenen, Befehle …', 'Search: places, countries, layers, commands …')}</span><kbd>Ctrl K</kbd>
      </div>
      <div className="tb-sec">
        <div className="seg" title={t('Darstellung', 'View mode')}>
          <button className={mode === '3d' ? 'on' : ''} onClick={() => setMode('3d')} title={t('3D-Globus', '3D globe')}><Globe2 size={13} /></button>
          <button className={mode === '2d' ? 'on' : ''} onClick={() => setMode('2d')} title={t('2D-Karte', '2D map')}><MapIcon size={13} /></button>
          <button className={mode === 'columbus' ? 'on' : ''} onClick={() => setMode('columbus')} title={t('2,5D-Ansicht', '2.5D view')}><Box size={13} /></button>
        </div>
      </div>
      <div className="tb-sec">
        <button className="btn ghost icon" title={t('Gesamtansicht (H)', 'Home view (H)')} onClick={() => engineOrNull()?.home()}><Home size={14} /></button>
        <button className="btn ghost icon" title={t('Nach Norden ausrichten (N)', 'Face north (N)')} onClick={() => engineOrNull()?.north()}><Compass size={14} /></button>
        <button className="btn ghost icon" title={t('Bildschirmfoto mit Zeitpunkt, Ebenen und Quellenangaben (P)', 'Screenshot with time, layers and source credits (P)')} onClick={() => { void saveScreenshot(); }}><Camera size={14} /></button>
        <RecButton />
        <button className="btn ghost icon" title={t('Vollbild (F)', 'Fullscreen (F)')} onClick={full}><Maximize size={14} /></button>
        <button className="btn ghost icon" title={t('Live-Modus: automatischer Lageüberblick, z. B. für einen zweiten Bildschirm', 'Live mode: automatic situation overview, e.g. for a second screen')} onClick={startLiveMode}><MonitorPlay size={14} /></button>
      </div>
      <span className="grow" />
      <div className="tb-stat">
        <div className="kv"><span className="lbl">{t('Ebenen', 'Layers')}</span><b>{nActive}<span className="dim2"> / {nTotal}</span></b></div>
        <div className="kv"><span className="lbl">{t('Störungen', 'Issues')}</span><b style={{ color: issues ? 'var(--danger)' : undefined }}>{issues}</b></div>
        <div className="kv"><span className="lbl">FPS</span><b>{fps || '–'}</b></div>
        <div className="kv" title={server.ok ? `ATLAS-Server ${server.version ?? ''} · ${server.sources ?? 0} Quellen · ${server.datasets ?? 0} Datensätze` : t('Lokaler Server nicht erreichbar', 'Local server unreachable')}>
          <span className="lbl">{t('Server', 'Server')}</span><b style={{ color: server.ok ? 'var(--ok)' : 'var(--danger)' }}>{server.ok ? 'OK' : 'OFF'}</b>
        </div>
      </div>
      <Clock />
    </div>
  );
}

const RAIL_ITEMS: { id: string; icon: any; de: string; en: string; sep?: boolean }[] = [
  { id: 'layers', icon: Layers, de: 'Ebenen', en: 'Layers' },
  { id: 'legend', icon: ListTree, de: 'Legende', en: 'Legend' },
  { id: 'inspector', icon: Info, de: 'Inspektor', en: 'Inspector' },
  { id: 'events', icon: Activity, de: 'Ereignisse', en: 'Events' },
  { id: 'briefing', icon: Newspaper, de: 'Tagesbriefing (T)', en: 'Daily briefing (T)', sep: true },
  { id: 'layouts', icon: LayoutDashboard, de: 'Arbeitsbereiche (W)', en: 'Workspaces (W)' },
  { id: 'views', icon: Bookmark, de: 'Gespeicherte Ansichten', en: 'Saved views' },
  { id: 'measure', icon: Ruler, de: 'Messen: Strecke und Fläche (M)', en: 'Measure: distance and area (M)' },
  { id: 'sources', icon: Database, de: 'Datenquellen-Register', en: 'Data source registry', sep: true },
  { id: 'settings', icon: Settings, de: 'Einstellungen', en: 'Settings' },
];
export function Rail({ available, extra }: { available: Set<string>; extra?: { id: string; icon: any; de: string; en: string; sep?: boolean }[] }) {
  const t = useT();
  const wins = useStore((s) => s.wins);
  const items = [...RAIL_ITEMS.slice(0, 4), ...(extra ?? []), ...RAIL_ITEMS.slice(4)].filter((i) => available.has(i.id));
  return (
    <div className="rail">
      {items.map((it) => (
        <div key={it.id} style={{ display: 'contents' }}>
          <button className={`rail-btn ${wins[it.id]?.open ? 'on' : ''}`} onClick={() => useStore.getState().toggleWin(it.id)} aria-label={t(it.de, it.en)}>
            <it.icon size={17} strokeWidth={1.6} /><span className="rail-tip">{t(it.de, it.en)}</span>
          </button>
          {it.sep && <div className="rail-sep" />}
        </div>
      ))}
      <span className="grow" />
      <button className="rail-btn" onClick={() => engineOrNull()?.zoom(0.55)} aria-label="Zoom in"><Plus size={16} /><span className="rail-tip">{t('Hineinzoomen (+)', 'Zoom in (+)')}</span></button>
      <button className="rail-btn" onClick={() => engineOrNull()?.zoom(1.8)} aria-label="Zoom out"><Minus size={16} /><span className="rail-tip">{t('Herauszoomen (−)', 'Zoom out (−)')}</span></button>
    </div>
  );
}

// ---- timeline ----------------------------------------------------------------------------------------
const H = 3600e3, D = 86400e3;
const RANGES: { id: string; de: string; en: string; span: () => [number, number]; step: number; fmt: (t: number) => string; ticks: (a: number, b: number) => { t: number; major: boolean; label?: string }[] }[] = [
  {
    id: '48h', de: '48 Std.', en: '48 h', step: 10 * 60e3, span: () => { const n = Date.now(); return [n - 48 * H, n + 6 * H]; }, fmt: (t) => `${utcDate(t)} ${utcTime(t, false)} UTC`,
    ticks: (a, b) => { const out = []; for (let t = Math.ceil(a / (3 * H)) * 3 * H; t <= b; t += 3 * H) { const h = new Date(t).getUTCHours(); out.push({ t, major: h === 0, label: h === 0 ? utcDate(t).slice(5) : h % 12 === 0 ? '12:00' : undefined }); } return out; },
  },
  {
    id: '30d', de: '30 Tage', en: '30 days', step: H, span: () => { const n = Date.now(); return [n - 30 * D, n + 2 * D]; }, fmt: (t) => `${utcDate(t)} ${utcTime(t, false)} UTC`,
    ticks: (a, b) => { const out = []; for (let t = Math.ceil(a / D) * D; t <= b; t += D) { const d = new Date(t); const major = d.getUTCDay() === 1; out.push({ t, major, label: major ? utcDate(t).slice(5) : undefined }); } return out; },
  },
  {
    id: '2y', de: '2 Jahre', en: '2 years', step: D, span: () => { const n = Date.now(); return [n - 730 * D, n + 10 * D]; }, fmt: (t) => utcDate(t),
    ticks: (a, b) => { const out = []; const d = new Date(a); d.setUTCDate(1); d.setUTCHours(0, 0, 0, 0); while (d.getTime() <= b) { if (d.getTime() >= a) { const m = d.getUTCMonth(); out.push({ t: d.getTime(), major: m === 0, label: m === 0 ? String(d.getUTCFullYear()) : m % 3 === 0 ? String(m + 1).padStart(2, '0') : undefined }); } d.setUTCMonth(d.getUTCMonth() + 1); } return out; },
  },
  {
    id: '75y', de: '1960 – 2031', en: '1960 – 2031', step: 365.25 * D, span: () => [Date.UTC(1960, 0, 1), Date.UTC(2031, 11, 31)], fmt: (t) => String(new Date(t).getUTCFullYear()),
    ticks: (a, b) => { const out = []; for (let y = 1960; y <= 2031; y++) { const t = Date.UTC(y, 0, 1); if (t < a || t > b) continue; out.push({ t, major: y % 10 === 0, label: y % 10 === 0 ? String(y) : undefined }); } return out; },
  },
];
function Timeline() {
  const t = useT();
  const live = useStore((s) => s.live), time = useStore((s) => s.time), playing = useStore((s) => s.playing), speed = useStore((s) => s.speed);
  const [rid, setRid] = useState('48h');
  const [, force] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const range = RANGES.find((r) => r.id === rid)!;
  const [a, b] = range.span();
  const now = Date.now();
  const cur = live ? now : time;
  useEffect(() => { const i = setInterval(() => force((x) => x + 1), 30000); return () => clearInterval(i); }, []);
  // playback: advance the selected instant
  useEffect(() => {
    if (!playing) return;
    const perSec = rid === '75y' ? 365.25 * D : rid === '2y' ? 14 * D : rid === '30d' ? 6 * H : 20 * 60e3;
    const tickMs = rid === '75y' ? 900 : 250;
    const i = setInterval(() => {
      const s = useStore.getState();
      let nt = (s.live ? Date.now() : s.time) + (perSec * s.speed * tickMs) / 1000;
      const [ra, rb] = RANGES.find((r) => r.id === rid)!.span();
      if (nt > rb) nt = ra;
      if (rid === '75y') nt = Date.UTC(new Date(nt).getUTCFullYear(), 6, 1);
      useStore.setState({ live: false, time: nt });
      engineOrNull()?.setTime(nt);
    }, tickMs);
    return () => clearInterval(i);
  }, [playing, rid]);
  const setFromX = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    let v = a + ((clientX - r.left) / r.width) * (b - a);
    v = Math.max(a, Math.min(b, v));
    v = rid === '75y' ? Date.UTC(new Date(v).getUTCFullYear(), 6, 1) : Math.round(v / range.step) * range.step;
    useStore.setState({ live: false, time: v });
    engineOrNull()?.setTime(v);
  };
  const tcOpen = useStore((s) => !!s.wins.timecmp?.open);
  const refs = useTimeRefs();
  const [refOpen, setRefOpen] = useState(false);
  const goLive = () => { useStore.setState({ live: true, playing: false, time: Date.now() }); engineOrNull()?.setTime(null); };
  const x = (v: number) => `${((v - a) / (b - a)) * 100}%`;
  const ticks = useMemo(() => range.ticks(a, b), [rid, Math.round(a / 60000)]);
  return (
    <>
      <div className="bt-sec" style={{ gap: 6 }}>
        <button className={`btn icon ${playing ? 'on' : ''}`} title={t('Zeitraffer abspielen / anhalten (Leertaste)', 'Play / pause time-lapse (space)')} onClick={() => useStore.setState({ playing: !playing })}>{playing ? <Pause size={13} /> : <Play size={13} />}</button>
        <select className="inp" style={{ width: 62, height: 24 }} value={speed} title={t('Geschwindigkeit', 'Speed')} onChange={(e) => useStore.setState({ speed: +e.target.value })}>
          {[0.25, 0.5, 1, 2, 4, 8].map((s) => <option key={s} value={s}>{s}×</option>)}
        </select>
        <button className={`btn ${live ? 'on' : ''}`} onClick={goLive} title={t('Zur Gegenwart zurückkehren (L)', 'Return to the present (L)')}><Radio size={12} />{live ? 'LIVE' : t('JETZT', 'NOW')}</button>
        <button className={`btn icon ${tcOpen ? 'on' : ''}`} onClick={() => useStore.getState().toggleWin('timecmp')} title={t('Zeitvergleich: eine Bildebene zu zwei Zeitpunkten nebeneinander (V)', 'Time comparison: one image layer at two times side by side (V)')}><SquareSplitHorizontal size={13} /></button>
      </div>
      <div className="tl">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 2 }}>
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <span className="tl-read" style={{ color: live ? 'var(--ok)' : 'var(--accent)' }}>{range.fmt(cur)}{!live && <span className="dim2" style={{ fontSize: 10, marginLeft: 8 }}>{cur > now ? t('ZUKUNFT', 'FUTURE') : t('VERGANGENHEIT', 'PAST')}</span>}</span>
            <TimeRefButton rows={refs} live={live} open={refOpen} onToggle={() => setRefOpen((v) => !v)} />
          </div>
          <div className="seg">{RANGES.map((r) => <button key={r.id} className={r.id === rid ? 'on' : ''} onClick={() => setRid(r.id)}>{t(r.de, r.en)}</button>)}</div>
        </div>
        <div className="tl-track" ref={ref}
          onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); setFromX(e.clientX); }}
          onPointerMove={(e) => { if (e.buttons & 1) setFromX(e.clientX); }}>
          <div className="tl-axis" />
          {ticks.map((k) => <div key={k.t} className={`tl-tick ${k.major ? 'major' : ''}`} style={{ left: x(k.t) }} />)}
          {ticks.filter((k) => k.label).map((k) => <div key={'l' + k.t} className="tl-tick-l" style={{ left: x(k.t) }}>{k.label}</div>)}
          <TimeBands rows={refs} a={a} b={b} />
          {now >= a && now <= b && <div className="tl-now" style={{ left: x(now) }} title={t('Gegenwart', 'Present')} />}
          {cur >= a && cur <= b && <div className="tl-knob" style={{ left: x(cur) }} />}
        </div>
        {refOpen && <TimeRefPanel rows={refs} cur={cur} live={live} onClose={() => setRefOpen(false)} />}
      </div>
    </>
  );
}

function Hud() {
  const t = useT();
  const cursor = useStore((s) => s.cursor), cam = useStore((s) => s.camera), tier = useStore((s) => s.tier);
  const lang = useStore((s) => s.lang);
  const samples = cursor ? manager()?.sampleAt(cursor.lon, cursor.lat) ?? [] : [];
  const country = cursor ? countryAt(cursor.lon, cursor.lat) : null;
  const catalog = useStore((s) => s.catalog);
  return (
    <div className="bt-sec end" title={tier}>
      <div className="hud">
        <span>{t('Zeiger', 'Cursor')}</span><b className="ell" style={{ fontWeight: 400 }}>{cursor ? coord(cursor.lat, cursor.lon) : '–'}{cursor && cursor.h !== undefined ? <span className="dim2" title={t('Geländehöhe laut Höhenmodell', 'Ground elevation from the terrain model')}> · {num(Math.max(0, cursor.h), 0)} m</span> : null}{country ? <span className="dim2"> · {lang === 'de' ? country.nameDe : country.name}</span> : null}</b>
        <span>{t('Kamerahöhe', 'Eye altitude')}</span><b style={{ fontWeight: 400 }}>{dist(cam.height)} · {num(((cam.heading % 360) + 360) % 360, 0)}° · {num(cam.pitch, 0)}°</b>
        {samples.slice(0, 1).map((s) => { const sp = catalog.find((c) => c.id === s.layerId); return (<span key={s.layerId} style={{ display: 'contents' }}><span className="ell" style={{ maxWidth: 110 }}>{sp ? sp.title[lang] : s.layerId}</span><b style={{ fontWeight: 400, color: 'var(--accent)' }}>{fmtField(s.value, '0.0')} {s.unit ?? ''}</b></span>); })}
      </div>
    </div>
  );
}
export function BottomBar() {
  return (<div className="bottom"><Timeline /><Hud /></div>);
}

export function Tooltip() {
  const h = useStore((s) => s.hover);
  const lang = useStore((s) => s.lang);
  const spec = useStore((s) => (h ? s.catalog.find((c) => c.id === h.layerId) : undefined));
  if (!h) return null;
  const vw = window.innerWidth;
  const left = Math.min(h.x + 14, vw - 330), top = h.y + 16;
  const f = h.feature;
  const first = (spec?.fields ?? []).filter((x) => f[x.key] !== null && f[x.key] !== undefined && f[x.key] !== '').slice(0, 2);
  return (
    <div className="tip" style={{ left, top }}>
      <div className="t1">{h.title || spec?.title[lang]}</div>
      <div className="t2">{spec?.title[lang]}{first.map((x) => ` · ${x[lang]}: ${fmtField(f[x.key], x.fmt)}${x.unit ? ' ' + x.unit : ''}`)}</div>
    </div>
  );
}
export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (<div className="toast-stack">{toasts.map((x) => <div key={x.id} className={`toast ${x.kind === 'err' ? 'err' : ''}`}>{x.text}</div>)}</div>);
}
export function Credits() {
  const layers = useStore((s) => s.layers), base = useStore((s) => s.settings.base), night = useStore((s) => s.settings.nightLights), rt = useStore((s) => s.runtime);
  const [txt, setTxt] = useState('');
  useEffect(() => {
    const id = setTimeout(() => { const e = engineOrNull(); setTxt([e?.baseCredit() ?? '', ...(manager()?.credits() ?? [])].filter(Boolean).join(' · ')); }, 300);
    return () => clearTimeout(id);
  }, [layers, base, night, rt]);
  return <div className="credit">{txt}</div>;
}
export function Ticker() {
  const on = useStore((s) => s.settings.ticker);
  const evs = useEvents((s) => s.events);
  const list = useMemo(() => evs.filter((e) => e.sev >= 2 || Date.now() - e.t < 36 * 3600e3).slice(0, 28), [evs]);
  if (!on || !list.length) return null;
  const run = (e: (typeof list)[number]) => { engineOrNull()?.flyTo({ lon: e.lon, lat: e.lat, height: 2_400_000, duration: 1.8 }); useStore.getState().set({ selection: { kind: 'point', lon: e.lon, lat: e.lat } }); };
  const items = list.map((e) => (<span key={e.id} onClick={() => run(e)} style={e.sev === 3 ? { color: 'var(--danger)' } : e.sev === 2 ? { color: 'var(--warn)' } : undefined}><i>{utcTime(e.t, false)}Z {e.src}</i>{e.title}</span>));
  return (<div className="ticker"><div className="ticker-tag">LIVE</div><div className="ticker-run" style={{ animationDuration: `${Math.max(60, list.length * 9)}s` }}>{items}{items.map((x, i) => <span key={'b' + i} {...x.props} />)}</div></div>);
}
