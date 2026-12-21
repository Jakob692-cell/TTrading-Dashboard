// Cinematic live mode for a second screen: slow rotation, automatic camera flights that circle current findings of the
// event engine, GDACS alerts and strong earthquakes, a UTC clock, global key figures, a seven-day event timeline and a
// headline ticker. Everything shown comes from the integrated sources with source, status and time; nothing is simulated,
// and a source that fails is shown as failed. Started from the top bar, the command palette or with ?live=1; Esc ends it.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward, Settings2, Volume2, VolumeX, Megaphone, Maximize, X, MonitorUp } from 'lucide-react';
import { useStore, type Bookmark, type CameraView } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { getData } from '../app/api';
import type { Envelope } from '../app/types';
import { useAnomalies, type Anomaly, type Detector } from '../app/events';
import { age, coord, dist, num, statusLabel, utcDate, utcDateTime, utcTime } from '../app/format';
import { ANOM_COLOR } from '../ui/Anomalies';
import { BrandMark } from '../ui/chrome';
import { openLiveWindow } from './open';
import '../styles/live.css';

type Lang = 'de' | 'en';
type Topic = 'anomaly' | 'alert' | 'quake' | 'view' | 'overview';
interface Fact { k: string; v: string }
interface Src { name: string; status?: string; t?: number | null; url?: string }
export interface Story {
  key: string; topic: Topic; color: string; kicker: string; title: string; place?: string | null; label?: string;
  lon?: number; lat?: number; range?: number; view?: CameraView;
  t: number | null; tLabel: string; facts: Fact[]; body?: string; sources: Src[]; speech: string;
}
interface Quake { id: string; lon: number; lat: number; depth: number; t: number; mag: number; magType: string; title: string; felt: number | null; alert: string | null; status: string; url: string }
interface Gdacs { id: string; lon: number; lat: number; t: number; tMod?: number; type: string; typeTitle: string; title: string; alert: string; sev: number; country?: string | null; severity?: string | null; current?: boolean; url?: string }
interface KpRow { t: number; kp: number; kind: string; scale: string | null }
interface News { id: string; t: number; title: string; url: string; source: string }
interface Feeds {
  quakes?: Envelope<{ features: Quake[] }>; gdacs?: Envelope<{ features: Gdacs[] }>; kp?: Envelope<{ rows: KpRow[] }>; news?: Envelope<{ features: News[] }>;
  failed: string[]; loaded: boolean;
}

// ---- configuration (kept in this browser only) ---------------------------------------------------------------
interface LiveCfg { dwell: number; anomalies: boolean; alerts: boolean; quakes: boolean; views: boolean; overview: boolean; layers: boolean; sound: boolean; voice: boolean }
const CFG_KEY = 'atlas-live-v1';
const DEFAULT_CFG: LiveCfg = { dwell: 25, anomalies: true, alerts: true, quakes: true, views: false, overview: true, layers: true, sound: false, voice: false };
const loadCfg = (): LiveCfg => { try { return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; } catch { return DEFAULT_CFG; } };
const LIVE_LAYERS = ['atlas-auffaelligkeiten', 'earthquakes', 'gdacs-alerts'];
const HOLD_MS = 20_000; // pause after the last pointer or wheel input on the globe

// ---- vocabulary ------------------------------------------------------------------------------------------------
const CAT: Record<string, [string, string]> = {
  natural: ['Naturgefahren', 'Natural hazards'], maritime: ['Schifffahrt', 'Shipping'], space: ['Weltraumwetter', 'Space weather'],
  environment: ['Umwelt', 'Environment'], economy: ['Wirtschaft', 'Economy'], weather: ['Wetter', 'Weather'],
};
const RANGE: Record<string, number> = { 'chokepoint-traffic': 1.0e6, 'quake-cluster': 1.8e6, 'quake-rate': 2.6e6, 'water-level': 0.55e6, 'air-quality': 0.6e6 };
const GDACS_RANGE: Record<string, number> = { TC: 2.6e6, FL: 1.4e6, DR: 2.8e6, VO: 1.0e6, WF: 1.3e6, EQ: 1.6e6, TS: 2.0e6 };
const ALERT: Record<string, { de: string; en: string; c: string }> = {
  red: { de: 'Rot', en: 'Red', c: '#ff4d3d' }, orange: { de: 'Orange', en: 'Orange', c: '#ff9f1c' },
  yellow: { de: 'Gelb', en: 'Yellow', c: '#ffd166' }, green: { de: 'Grün', en: 'Green', c: '#3ddc97' },
};
const alertOf = (a: string | null | undefined) => (a ? ALERT[a.toLowerCase()] : undefined);
const NOMINAL = new Set(['LIVE', 'DELAYED', 'PERIODIC', 'HISTORICAL', 'ESTIMATED', 'FORECAST']);

const fmtVal = (v: number) => (Number.isInteger(v) || Math.abs(v) >= 100 ? num(v, 0) : Math.abs(v) >= 10 ? num(v, 1) : num(v, 2));
const ordEn = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const hashDeg = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 360; };
function km(a: { lon: number; lat: number }, b: { lon: number; lat: number }) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
const flightSec = (from: { lon: number; lat: number }, to: { lon: number; lat: number }) => Math.max(3.5, Math.min(8, 2.5 + km(from, to) / 2500));
/** longitude where the sun stands at its highest right now (equation of time ignored, about ±4°) – used to frame the overview */
function subsolarLon(t = Date.now()) { const d = new Date(t); const h = d.getUTCHours() + d.getUTCMinutes() / 60; return ((((12 - h) * 15) + 540) % 360) - 180; }

// ---- stories -----------------------------------------------------------------------------------------------------
function anomalyStory(a: Anomaly, L: boolean): Story {
  const T = (de: string, en: string) => (L ? de : en);
  const facts: Fact[] = [];
  if (a.metric) {
    const unit = a.metric.unit && !['Anzahl', 'count'].includes(a.metric.unit) ? ' ' + a.metric.unit : '';
    facts.push({ k: L ? a.metric.de : a.metric.en, v: `${fmtVal(a.metric.value)}${unit}` });
  }
  if (a.deviation) facts.push({ k: T('Abweichung', 'Deviation'), v: L ? a.deviation.de : a.deviation.en });
  if (a.baseline) facts.push({ k: T('Vergleichsbasis', 'Reference'), v: L ? a.baseline.de : a.baseline.en });
  if (a.quality) facts.push({ k: T('Datenqualität', 'Data quality'), v: L ? a.quality.de : a.quality.en });
  if (a.uncertainty) facts.push({ k: T('Unsicherheit', 'Uncertainty'), v: L ? a.uncertainty.de : a.uncertainty.en });
  const cat = CAT[a.category], title = (L ? a.title : a.titleEn) || a.title, place = (L ? a.region : a.regionEn) || a.region;
  const dev = a.deviation ? (L ? a.deviation.de : a.deviation.en) : '';
  return {
    key: 'a:' + a.id, topic: 'anomaly', color: ANOM_COLOR[a.category] ?? '#39c5cf',
    kicker: `${T('Auffälligkeit', 'Anomaly')} · ${cat ? cat[L ? 0 : 1] : a.category}`,
    title, place: place && !title.includes(place) ? place : null, label: place || title,
    lon: a.lon!, lat: a.lat!, range: RANGE[a.detector] ?? 1.5e6, t: a.firstSeen, tLabel: T('Erkannt', 'Detected'),
    facts, body: (L ? a.body : a.bodyEn) || a.body,
    sources: (a.sources ?? []).map((s) => ({ name: s.name ?? s.dataset ?? '?', status: s.status, t: s.dataTime ?? s.fetchedAt ?? null, url: s.url })),
    speech: [title, dev].filter(Boolean).join('. ') + '.',
  };
}

function quakeStories(env: Envelope<{ features: Quake[] }>, L: boolean, now: number): Story[] {
  const T = (de: string, en: string) => (L ? de : en);
  const all = env.data.features.filter((q) => Number.isFinite(q.lon) && Number.isFinite(q.lat) && Number.isFinite(q.mag));
  const n = all.length;
  return all.filter((q) => now - q.t < 72 * 3600e3 && q.mag >= 5).sort((a, b) => b.mag - a.mag).slice(0, 4).map((q) => {
    const rank = all.filter((x) => x.mag > q.mag).length + 1;
    const al = alertOf(q.alert);
    const facts: Fact[] = [
      { k: T('Magnitude', 'Magnitude'), v: `${num(q.mag, 1)} (${q.magType})` },
      { k: T('Herdtiefe', 'Depth'), v: `${num(q.depth, 0)} km` },
      { k: T('Einordnung', 'Context'), v: T(`${rank}. stärkstes von ${n} Beben ab M 4,5 weltweit in den letzten 7 Tagen`, `${ordEn(rank)} strongest of ${n} M4.5+ earthquakes worldwide in the last 7 days`) },
    ];
    if (al) facts.push({ k: T('PAGER-Warnstufe', 'PAGER alert level'), v: L ? al.de : al.en });
    if (q.felt) facts.push({ k: T('Spürmeldungen', 'Felt reports'), v: num(q.felt) });
    facts.push({ k: T('Bearbeitung', 'Review'), v: q.status === 'reviewed' ? T('von Seismologen geprüft', 'reviewed by a seismologist') : T('automatische Lösung', 'automatic solution') });
    return {
      key: 'q:' + q.id, topic: 'quake' as const, color: q.mag >= 6.5 ? '#ff4d3d' : q.mag >= 5.5 ? '#ff8a5c' : '#ffb020',
      kicker: `${T('Erdbeben', 'Earthquake')} · USGS`, title: `M ${num(q.mag, 1)} · ${q.title}`, place: null, label: `M ${num(q.mag, 1)}`,
      lon: q.lon, lat: q.lat, range: q.mag >= 6.5 ? 2.0e6 : 1.5e6, t: q.t, tLabel: T('Herdzeit', 'Origin time'), facts,
      body: T('Ortsangabe im Wortlaut der Quelle (USGS).', 'Location as worded by the source (USGS).'),
      sources: [{ name: 'USGS Earthquake Hazards Program', status: env.meta.status, t: env.meta.fetchedAt, url: q.url }],
      speech: T(`Erdbeben der Magnitude ${num(q.mag, 1)}. ${q.title}.`, `Magnitude ${num(q.mag, 1)} earthquake. ${q.title}.`),
    };
  });
}

function alertStories(env: Envelope<{ features: Gdacs[] }>, L: boolean, now: number): Story[] {
  const T = (de: string, en: string) => (L ? de : en);
  return env.data.features
    .filter((g) => g.current !== false && Number.isFinite(g.lon) && Number.isFinite(g.lat) && (g.type !== 'EQ' || g.sev >= 2) && now - (g.tMod ?? g.t) < 14 * 86400e3)
    .sort((a, b) => b.sev - a.sev || (b.tMod ?? b.t) - (a.tMod ?? a.t)).slice(0, 6)
    .map((g) => {
      const al = alertOf(g.alert);
      const facts: Fact[] = [{ k: T('Art', 'Type'), v: g.typeTitle }, { k: T('Warnstufe', 'Alert level'), v: al ? (L ? al.de : al.en) : g.alert }];
      if (g.severity) facts.push({ k: T('Ausprägung (GDACS)', 'Severity (GDACS)'), v: g.severity });
      if (g.country) facts.push({ k: T('Gebiet', 'Area'), v: g.country });
      facts.push({ k: T('Beginn', 'Start'), v: utcDateTime(g.t) });
      if (g.tMod && g.tMod !== g.t) facts.push({ k: T('Letzte Meldung', 'Last update'), v: utcDateTime(g.tMod) });
      return {
        key: 'g:' + g.id, topic: 'alert' as const, color: al?.c ?? '#ffb020', kicker: `${T('Katastrophenwarnung', 'Disaster alert')} · GDACS`,
        title: g.title, place: null, label: g.country ? `${g.typeTitle} · ${g.country}` : g.title, lon: g.lon, lat: g.lat, range: GDACS_RANGE[g.type] ?? 1.6e6, t: g.t, tLabel: T('Beginn', 'Start'), facts,
        body: T('Warnstufen nach GDACS: grün = geringe, orange = mittlere, rot = hohe zu erwartende humanitäre Auswirkung.', 'GDACS alert levels: green = low, orange = medium, red = high expected humanitarian impact.'),
        sources: [{ name: 'GDACS (EC-JRC, UN OCHA)', status: env.meta.status, t: env.meta.fetchedAt, url: g.url }],
        speech: T(`${g.typeTitle}, Warnstufe ${al?.de ?? g.alert}${g.country ? ', ' + g.country : ''}.`, `${g.typeTitle}, alert level ${al?.en ?? g.alert}${g.country ? ', ' + g.country : ''}.`),
      };
    });
}

function viewStory(b: Bookmark, L: boolean): Story {
  return {
    key: 'v:' + b.id, topic: 'view', color: '#39c5cf', kicker: L ? 'Gespeicherte Ansicht' : 'Saved view', title: b.name, view: b.view,
    t: b.created, tLabel: L ? 'Gespeichert' : 'Saved',
    facts: [{ k: L ? 'Position' : 'Position', v: coord(b.view.lat, b.view.lon, 2) }, { k: L ? 'Kamerahöhe' : 'Eye altitude', v: dist(b.view.height) }],
    sources: [], speech: b.name,
  };
}

function overviewStory(cycle: number, k: number, L: boolean): Story {
  return { key: `o:${cycle}:${k}`, topic: 'overview', color: '#39c5cf', kicker: L ? 'Globale Lage' : 'Global situation', title: L ? 'Weltweiter Überblick' : 'Worldwide overview', t: null, tLabel: '', facts: [], sources: [], speech: '' };
}

function interleave(groups: Story[][]): Story[] {
  const out: Story[] = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) for (const g of groups) if (i < g.length) out.push(g[i]);
  return out;
}

function buildStories(feeds: Feeds, anomalies: Anomaly[], bookmarks: Bookmark[], cfg: LiveCfg, lang: Lang) {
  const L = lang === 'de', now = Date.now();
  const anomalyList = cfg.anomalies ? anomalies.filter((a) => a.active && a.lat != null && a.lon != null).sort((a, b) => b.relevance - a.relevance).slice(0, 8).map((a) => anomalyStory(a, L)) : [];
  const alerts = cfg.alerts && feeds.gdacs ? alertStories(feeds.gdacs, L, now) : [];
  let quakes = cfg.quakes && feeds.quakes ? quakeStories(feeds.quakes, L, now) : [];
  // an earthquake already shown as a GDACS alert is not shown twice
  const eqAlerts = alerts.filter((s) => s.key.startsWith('g:EQ'));
  quakes = quakes.filter((q) => !eqAlerts.some((a) => km(a as any, q as any) < 150 && Math.abs((a.t ?? 0) - (q.t ?? 0)) < 6 * 3600e3));
  const views = cfg.views ? bookmarks.slice(0, 12).map((b) => viewStory(b, L)) : [];
  const stories = interleave([anomalyList, alerts, quakes, views].filter((g) => g.length));
  const global = anomalies.filter((a) => a.active && (a.lat == null || a.lon == null));
  return { stories, global };
}

// ---- data the live mode reads itself (same requests as elsewhere, answered from the server cache) ----------------
function useFeeds(lang: Lang): Feeds {
  const [feeds, setFeeds] = useState<Feeds>({ failed: [], loaded: false });
  useEffect(() => {
    let dead = false;
    const load = async () => {
      const req: [keyof Feeds, Promise<Envelope<any>>][] = [
        ['quakes', getData('usgs.quakes', { window: 'week', minmag: '4.5' })],
        ['gdacs', getData('gdacs.events')],
        ['kp', getData('swpc.kp')],
        ['news', getData('rss.items', { topic: 'all', lang })],
      ];
      const res = await Promise.allSettled(req.map(([, p]) => p));
      if (dead) return;
      const next: Feeds = { failed: [], loaded: true };
      res.forEach((r, i) => { const k = req[i][0] as 'quakes'; if (r.status === 'fulfilled') next[k] = r.value; else next.failed.push(k); });
      setFeeds(next);
    };
    load();
    const iv = setInterval(() => { if (document.visibilityState === 'visible') load(); }, 120_000);
    return () => { dead = true; clearInterval(iv); };
  }, [lang]);
  return feeds;
}

// ---- key figures ------------------------------------------------------------------------------------------------
interface Kpi { id: string; label: string; value: string; sub?: string; src: string; t: number | null; status?: string; tone?: 'warn' | 'danger' }
function computeKpis(feeds: Feeds, anomalies: Anomaly[], detectors: Detector[], anomErr: string | null, L: boolean): Kpi[] {
  const T = (de: string, en: string) => (L ? de : en), now = Date.now(), out: Kpi[] = [];
  const open = anomalies.filter((a) => a.active);
  const lastRun = detectors.reduce((m, d) => Math.max(m, d.lastRun ?? 0), 0) || null;
  out.push({ id: 'anom', label: T('Offene Auffälligkeiten', 'Open anomalies'), value: anomErr ? '–' : String(open.length), sub: T(`${detectors.length} Prüfregeln`, `${detectors.length} detectors`), src: 'ATLAS Event Engine', t: lastRun, status: anomErr ? 'UNAVAILABLE' : undefined, tone: open.length ? 'warn' : undefined });
  const q = feeds.quakes;
  if (q) {
    const f = q.data.features, n24 = f.filter((x) => now - x.t < 864e5).length;
    const max = f.reduce<Quake | null>((m, x) => (!m || x.mag > m.mag ? x : m), null);
    out.push({ id: 'quake', label: T('Erdbeben ab M 4,5 · 24 h', 'Earthquakes M4.5+ · 24 h'), value: String(n24), sub: max ? T(`7 Tage: ${f.length}, stärkstes M ${num(max.mag, 1)}`, `7 days: ${f.length}, max M ${num(max.mag, 1)}`) : undefined, src: 'USGS', t: q.meta.fetchedAt, status: q.meta.status });
  } else out.push({ id: 'quake', label: T('Erdbeben ab M 4,5 · 24 h', 'Earthquakes M4.5+ · 24 h'), value: '–', src: 'USGS', t: null, status: feeds.loaded ? 'UNAVAILABLE' : undefined });
  const g = feeds.gdacs;
  if (g) {
    const cur = g.data.features.filter((x) => x.current !== false), high = cur.filter((x) => x.sev >= 2).length;
    out.push({ id: 'gdacs', label: T('GDACS orange/rot', 'GDACS orange/red'), value: String(high), sub: T(`${cur.length} laufende Ereignisse`, `${cur.length} ongoing events`), src: 'GDACS', t: g.meta.fetchedAt, status: g.meta.status, tone: high ? 'danger' : undefined });
  } else out.push({ id: 'gdacs', label: T('GDACS orange/rot', 'GDACS orange/red'), value: '–', src: 'GDACS', t: null, status: feeds.loaded ? 'UNAVAILABLE' : undefined });
  const k = feeds.kp;
  if (k) {
    const rows = k.data.rows.filter((r) => r.kind !== 'predicted' && r.t <= now), last = rows[rows.length - 1];
    out.push({ id: 'kp', label: T('Kp-Index (geomagnetisch)', 'Kp index (geomagnetic)'), value: last ? num(last.kp, 1) : '–', sub: last ? `${T('3 h ab', '3 h from')} ${utcTime(last.t, false)} UTC${last.kind === 'estimated' ? T(' · geschätzt', ' · estimated') : ''}${last.scale ? ' · ' + last.scale : ''}` : undefined, src: 'NOAA SWPC', t: last?.t ?? null, status: k.meta.status, tone: last && last.kp >= 5 ? 'warn' : undefined });
  } else out.push({ id: 'kp', label: T('Kp-Index (geomagnetisch)', 'Kp index (geomagnetic)'), value: '–', src: 'NOAA SWPC', t: null, status: feeds.loaded ? 'UNAVAILABLE' : undefined });
  return out;
}

// ---- sound and voice (both off by default) -------------------------------------------------------------------------
let audio: AudioContext | null = null;
function chime() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const t = audio.currentTime;
    [[660, 0], [990, 0.14]].forEach(([f, d]) => {
      const o = audio!.createOscillator(), g = audio!.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.045, t + d + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.4);
      o.connect(g).connect(audio!.destination); o.start(t + d); o.stop(t + d + 1.5);
    });
  } catch { /* no audio output */ }
}
/** only voices that run on this computer are used, so no text leaves the machine */
function localVoice(lang: Lang) {
  const ss = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  return ss?.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(lang)) ?? null;
}
function speak(text: string, lang: Lang) {
  const v = localVoice(lang); if (!v || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.97; u.volume = 0.9;
  window.speechSynthesis.speak(u);
}

// ---- component ----------------------------------------------------------------------------------------------------
function Clock({ L }: { L: boolean }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const local = new Date(now).toLocaleTimeString(L ? 'de-DE' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="live-clock">
      <div className="t">{utcTime(now)}<small>UTC</small></div>
      <div className="d">{utcDate(now)} · {L ? 'Ortszeit' : 'local'} {local}</div>
    </div>
  );
}

export default function LiveMode() {
  const lang = useStore((s) => s.lang) as Lang, L = lang === 'de';
  const T = (de: string, en: string) => (L ? de : en);
  const bookmarks = useStore((s) => s.bookmarks);
  const anomalies = useAnomalies((s) => s.list), detectors = useAnomalies((s) => s.detectors), anomErr = useAnomalies((s) => s.error);
  const [cfg, setCfgState] = useState<LiveCfg>(loadCfg);
  const setCfg = (p: Partial<LiveCfg>) => setCfgState((c) => { const n = { ...c, ...p }; try { localStorage.setItem(CFG_KEY, JSON.stringify(n)); } catch { /* private mode */ } return n; });
  const feeds = useFeeds(lang);
  const built = useMemo(() => buildStories(feeds, anomalies, bookmarks, cfg, lang), [feeds, anomalies, bookmarks, cfg, lang]);
  const kpis = useMemo(() => computeKpis(feeds, anomalies, detectors, anomErr, L), [feeds, anomalies, detectors, anomErr, L]);

  const builtRef = useRef(built); builtRef.current = built;
  const cfgRef = useRef(cfg); cfgRef.current = cfg;
  const curRef = useRef<{ story: Story; phase: 'flying' | 'dwell'; elapsed: number; token: number } | null>(null);
  const [cur, setCur] = useState<{ story: Story; phase: 'flying' | 'dwell'; n: number } | null>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const setProgress = (f: number) => { if (progRef.current) progRef.current.style.width = `${Math.round(f * 1000) / 10}%`; };
  const [paused, setPaused] = useState(false); const pausedRef = useRef(false);
  const [hold, setHold] = useState(false);
  const [menu, setMenu] = useState(false);
  const [idle, setIdle] = useState(false);
  const [voiceOk, setVoiceOk] = useState(() => !!localVoice(lang));
  const shown = useRef(new Set<string>()), hist = useRef<Story[]>([]), cycle = useRef(0), token = useRef(0), seq = useRef(0), wasHold = useRef(false);
  const markRef = useRef<HTMLDivElement>(null);

  const queue = (): Story[] => {
    const { stories } = builtRef.current, c = cfgRef.current, l = useStore.getState().lang === 'de';
    if (!stories.length) return [overviewStory(cycle.current, 0, l)];
    if (!c.overview) return stories;
    const out: Story[] = [overviewStory(cycle.current, 0, l)];
    stories.forEach((s, i) => { out.push(s); if ((i + 1) % 6 === 0 && i + 1 < stories.length) out.push(overviewStory(cycle.current, (i + 1) / 6, l)); });
    return out;
  };
  const play = (s: Story) => {
    const eng = engineOrNull(); if (!eng) return;
    const tk = ++token.current, prev = curRef.current?.story;
    curRef.current = { story: s, phase: 'flying', elapsed: 0, token: tk };
    seq.current++;
    setCur({ story: s, phase: 'flying', n: seq.current }); setProgress(0);
    window.speechSynthesis?.cancel();
    const v = eng.getView();
    let p: Promise<void>;
    if (s.topic === 'overview') p = prev?.topic === 'overview' ? Promise.resolve() : eng.flyTo({ lon: ((subsolarLon() + 70 + 540) % 360) - 180, lat: 22, height: 2.05e7, duration: 6 });
    else if (s.view) p = eng.flyTo({ ...s.view, duration: flightSec(v, s.view) });
    else p = eng.flyOrbit({ lon: s.lon!, lat: s.lat!, range: s.range ?? 1.5e6, pitch: -50, heading: hashDeg(s.key), duration: flightSec(v, { lon: s.lon!, lat: s.lat! }), rateDeg: 1.6 });
    p.then(() => {
      const c = curRef.current; if (!c || c.token !== tk) return;
      c.phase = 'dwell'; setCur({ story: s, phase: 'dwell', n: seq.current });
      const cf = cfgRef.current;
      if (cf.sound) chime();
      if (cf.voice) speak(s.topic === 'overview' ? '' : s.speech, useStore.getState().lang as Lang);
    });
  };
  const advance = (dir: 1 | -1) => {
    let next: Story | undefined;
    if (dir < 0 && hist.current.length >= 2) { hist.current.pop(); next = hist.current.pop(); }
    if (!next) {
      next = queue().find((s) => !shown.current.has(s.key));
      if (!next) { shown.current.clear(); cycle.current++; next = queue()[0]; }
    }
    if (!next) return;
    shown.current.add(next.key);
    hist.current.push(next); if (hist.current.length > 40) hist.current.shift();
    play(next);
  };
  const advanceRef = useRef(advance); advanceRef.current = advance;
  const togglePause = () => { pausedRef.current = !pausedRef.current; setPaused(pausedRef.current); };

  // enter: live time, no stale selection, layers that show what the tour talks about; leave: restore
  useEffect(() => {
    const st = useStore.getState(), prevSel = st.selection;
    if (!st.live || st.playing) { st.set({ live: true, playing: false, time: Date.now() }); engineOrNull()?.setTime(null); }
    st.set({ selection: null, hover: null });
    return () => {
      engineOrNull()?.stopOrbit();
      window.speechSynthesis?.cancel();
      document.documentElement.classList.remove('live-idle');
      if (prevSel && !useStore.getState().selection) useStore.setState({ selection: prevSel });
    };
  }, []);
  useEffect(() => {
    if (!cfg.layers) return;
    const st = useStore.getState();
    const turned = LIVE_LAYERS.filter((id) => st.catalog.some((c) => c.id === id) && !st.layers[id]?.on);
    for (const id of turned) st.toggleLayer(id, true);
    const restore = () => { const s2 = useStore.getState(); for (const id of turned) if (s2.layers[id]?.on) s2.toggleLayer(id, false); };
    window.addEventListener('pagehide', restore);
    return () => { window.removeEventListener('pagehide', restore); restore(); };
  }, [cfg.layers]);

  // programme clock: dwell time runs only while nothing holds it
  useEffect(() => {
    let last = performance.now();
    const iv = setInterval(() => {
      const eng = engineOrNull(); if (!eng) return;
      const nowP = performance.now(), dt = nowP - last; last = nowP;
      const userHold = eng.lastUserInput > 0 && nowP - eng.lastUserInput < HOLD_MS;
      if (userHold !== wasHold.current) {
        setHold(userHold);
        const ended = wasHold.current && !userHold; wasHold.current = userHold;
        if (ended && !pausedRef.current) { advanceRef.current(1); return; } // the camera was moved away: continue with the next topic
      }
      const c = curRef.current;
      if (!c) { advanceRef.current(1); return; }
      if (c.phase !== 'dwell' || pausedRef.current || userHold) return;
      c.elapsed += dt;
      const dwell = cfgRef.current.dwell * 1000;
      setProgress(Math.min(1, c.elapsed / dwell));
      if (c.elapsed >= dwell) advanceRef.current(1);
    }, 250);
    return () => clearInterval(iv);
  }, []);

  // keyboard: space pauses, arrows step; Esc (leave) and F (fullscreen) stay with the application
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape' || e.key === 'f' || e.key === 'F') return;
      e.stopPropagation();
      if (e.key === ' ') { e.preventDefault(); togglePause(); }
      else if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') advanceRef.current(1);
      else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') advanceRef.current(-1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // controls and pointer disappear when the mouse rests
  useEffect(() => {
    let tm: any;
    const wake = () => { setIdle(false); document.documentElement.classList.remove('live-idle'); clearTimeout(tm); tm = setTimeout(() => { setIdle(true); document.documentElement.classList.add('live-idle'); }, 3500); };
    wake();
    window.addEventListener('pointermove', wake); window.addEventListener('pointerdown', wake);
    return () => { clearTimeout(tm); window.removeEventListener('pointermove', wake); window.removeEventListener('pointerdown', wake); };
  }, []);
  useEffect(() => {
    const upd = () => setVoiceOk(!!localVoice(lang));
    upd(); window.speechSynthesis?.addEventListener?.('voiceschanged', upd);
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', upd);
  }, [lang]);

  // marker that follows the current location on screen
  const story = cur?.story;
  useEffect(() => {
    const eng = engineOrNull(), el = markRef.current;
    if (!eng || !el || !story || story.lon == null || story.lat == null) { if (el) el.style.display = 'none'; return; }
    const off = eng.onTick(() => {
      const p = eng.project(story.lon!, story.lat!);
      if (!p) { el.style.display = 'none'; return; }
      el.style.display = ''; el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    });
    return () => { off(); el.style.display = 'none'; };
  }, [story?.key]);

  const news = useMemo(() => {
    const now = Date.now();
    return (feeds.news?.data.features ?? []).filter((n) => n.title && now - n.t < 12 * 3600e3).sort((a, b) => b.t - a.t).slice(0, 36);
  }, [feeds.news]);
  const upcoming = useMemo(() => {
    const q = queue().filter((s) => s.topic !== 'overview');
    const i = story ? q.findIndex((s) => s.key === story.key) : -1;
    return [...q.slice(i + 1), ...q.slice(0, Math.max(0, i))].slice(0, 5);
  }, [built, story?.key, cfg]);
  const stats = useMemo(() => {
    const st = built.stories;
    return { total: st.length, pos: story ? st.findIndex((s) => s.key === story.key) + 1 : 0 };
  }, [built, story?.key]);

  // seven-day timeline
  const tl = useMemo(() => {
    const now = Date.now(), from = now - 7 * 86400e3, x = (t: number) => ((t - from) / (now - from)) * 100;
    const dots: { k: string; x: number; lane: number; c: string; cur: boolean; title: string; r?: number }[] = [];
    for (const a of anomalies) if (a.active && a.firstSeen >= from) dots.push({ k: 'a' + a.id, x: x(a.firstSeen), lane: 0, c: ANOM_COLOR[a.category] ?? '#39c5cf', cur: story?.key === 'a:' + a.id, title: (L ? a.title : a.titleEn) || a.title });
    for (const g of feeds.gdacs?.data.features ?? []) if (g.current !== false && g.t >= from) dots.push({ k: 'g' + g.id, x: x(g.t), lane: 1, c: alertOf(g.alert)?.c ?? '#ffb020', cur: story?.key === 'g:' + g.id, title: g.title });
    for (const q of feeds.quakes?.data.features ?? []) if (q.t >= from) dots.push({ k: 'q' + q.id, x: x(q.t), lane: 2, c: q.mag >= 6.5 ? '#ff4d3d' : q.mag >= 5.5 ? '#ff8a5c' : '#ffb020', cur: story?.key === 'q:' + q.id, title: `M ${num(q.mag, 1)} · ${q.title}`, r: Math.max(3, Math.min(9, (q.mag - 4) * 2.6)) });
    const ticks: { x: number; label: string }[] = [];
    const d0 = new Date(from); d0.setUTCHours(0, 0, 0, 0);
    for (let t = d0.getTime() + 86400e3; t < now; t += 86400e3) ticks.push({ x: x(t), label: utcDate(t).slice(5).replace('-', '.') });
    return { dots, ticks };
  }, [anomalies, feeds.gdacs, feeds.quakes, story?.key, L]);

  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
  const exit = () => useStore.setState({ cinematic: false });
  const held = paused || hold;
  const srcLine = (s: Src, i: number) => (
    <span key={i}>{i > 0 && ' · '}<b>{s.name}</b>{s.status && !NOMINAL.has(s.status) ? <span className="bad"> {statusLabel(s.status)}</span> : null}{s.t ? ` · ${T('Stand', 'as of')} ${utcDateTime(s.t)} (${age(s.t)})` : ''}</span>
  );

  return (
    <div className={`live ${idle && !menu ? 'idle' : ''}`}>
      <div className="live-top">
        <div>
          <div className="live-brand"><BrandMark /><div><div className="nm">ATLAS</div><div className="sb">Global Intelligence System</div></div></div>
          <div className="live-state">
            <span className="live-dot" />{T('Live-Lage', 'Live situation')}
            {story?.topic === 'overview' ? <span>· {T('Überblick', 'overview')}{stats.total ? ` · ${stats.total} ${T('Themen', 'topics')}` : ''}</span> : stats.total > 0 && <span>· {T('Thema', 'topic')} {stats.pos || '–'}/{stats.total}</span>}
            {held && <span className="hold">· {paused ? T('angehalten', 'paused') : T('Bedienung erkannt – Programm wartet', 'user input – programme waits')}</span>}
          </div>
        </div>
        <div className="live-kpis">
          {kpis.map((k) => (
            <div key={k.id} className={`live-kpi ${k.tone ?? ''}`} title={`${k.src}${k.t ? ' · ' + utcDateTime(k.t) : ''}`}>
              <div className="l">{k.label}</div>
              <div className="v">{k.value}</div>
              <div className="s">{k.sub ?? ''}</div>
              <div className="s src">{k.src}{k.status && !NOMINAL.has(k.status) ? <span className="bad"> · {statusLabel(k.status)}</span> : k.t ? ` · ${age(k.t)}` : ''}</div>
            </div>
          ))}
        </div>
        <Clock L={L} />
      </div>

      <div className="live-target" ref={markRef} style={{ display: 'none', ['--c' as any]: story?.color }}>
        <i className="r" /><i className="r r2" /><i />
        <span>{story?.label || story?.place || story?.title || ''}</span>
      </div>

      {story && (
        <div className="live-card" key={story.key + ':' + cur?.n} style={{ ['--c' as any]: story.color }}>
          <div className="live-kick">{story.kicker}</div>
          <div className="live-title">{story.title}</div>
          {story.place && <div className="live-place">{story.place}</div>}
          {story.t && <div className="live-time">{story.tLabel} {utcDateTime(story.t)} · {age(story.t)}</div>}
          {story.topic === 'overview' ? (
            <div className="live-ov">
              {kpis.map((k) => (<div className="it" key={k.id}><i style={{ ['--c' as any]: k.tone === 'danger' ? '#ff4d3d' : k.tone === 'warn' ? '#ffb020' : '#39c5cf' }} /><span>{k.label}: <b>{k.value}</b>{k.sub ? <span className="dim"> · {k.sub}</span> : null}</span></div>))}
              {built.global.length > 0 && <h5>{T('Ohne Ortsbezug', 'Without a location')}</h5>}
              {built.global.slice(0, 3).map((a) => (<div className="it" key={a.id}><i style={{ ['--c' as any]: ANOM_COLOR[a.category] ?? '#39c5cf' }} /><span>{(L ? a.title : a.titleEn) || a.title}{a.deviation ? <span className="dim"> · {L ? a.deviation.de : a.deviation.en}</span> : null}</span></div>))}
              <h5>{T('Im Programm', 'Coming up')}</h5>
              {upcoming.length ? upcoming.map((s) => (<div className="it" key={s.key}><i style={{ ['--c' as any]: s.color }} /><span>{s.title}</span></div>))
                : <div className="it"><i /><span className="dim">{feeds.loaded && !anomErr ? T('Derzeit keine Befunde oder Warnungen über den Schwellen. Der Globus dreht langsam weiter.', 'No findings or alerts above the thresholds right now. The globe keeps turning slowly.') : T('Daten werden geladen …', 'Loading data …')}</span></div>}
            </div>
          ) : (
            <>
              {story.facts.length > 0 && <dl className="live-facts">{story.facts.map((f, i) => (<div key={i} style={{ display: 'contents' }}><dt>{f.k}</dt><dd>{f.v}</dd></div>))}</dl>}
              {story.body && <div className="live-body">{story.body}</div>}
              {story.sources.length > 0 && <div className="live-src">{T('Quelle', 'Source')}: {story.sources.slice(0, 3).map(srcLine)}</div>}
              {story.topic === 'view' && <div className="live-src">{T('Eigene gespeicherte Kameraposition – keine Messdaten.', 'Your saved camera position – no measured data.')}</div>}
            </>
          )}
          {upcoming[0] && story.topic !== 'overview' && <div className="live-next">{T('Als Nächstes', 'Next')}: {upcoming[0].title}</div>}
          <div className="live-prog" ref={progRef} style={{ width: 0 }} />
        </div>
      )}

      <div className="live-bottom">
        <div className="live-tl">
          {[T('Befunde', 'Findings'), 'GDACS', T('Beben', 'Quakes')].map((l, i) => (<div key={l} style={{ display: 'contents' }}><div className="ln" style={{ top: 4 + i * 12 }}>{l}</div><div className="lane" style={{ top: 8 + i * 12 }} /></div>))}
          <div className="plot">
            {tl.ticks.map((t) => <div key={t.label} className="tick" style={{ left: `${t.x}%` }}><b>{t.label}</b></div>)}
            {tl.dots.map((d) => <div key={d.k} className={`dot ${d.cur ? 'cur' : ''}`} title={d.title} style={{ left: `${d.x}%`, top: 8 + d.lane * 12, ['--c' as any]: d.c, ...(d.r && !d.cur ? { width: d.r, height: d.r, margin: `-${d.r / 2}px 0 0 -${d.r / 2}px` } : {}) }} />)}
            <div className="now" style={{ left: '100%' }}><b>{T('jetzt', 'now')}</b></div>
          </div>
        </div>
        <div className="live-tick">
          <div className="tag">{T('Meldungen', 'Headlines')}</div>
          {news.length ? (
            <div className="tick-win"><div className="run" style={{ animationDuration: `${Math.max(90, news.length * 11)}s` }}>
              {[0, 1].map((rep) => news.map((n) => (<a key={rep + n.id} href={n.url} target="_blank" rel="noopener noreferrer"><i>{utcTime(n.t, false)}Z · {n.source}</i>{n.title}</a>)))}
            </div></div>
          ) : <div className="dim">{feeds.failed.includes('news') ? T('Nachrichten-Feeds derzeit nicht erreichbar.', 'News feeds currently unreachable.') : T('Keine Meldungen der letzten 12 Stunden geladen.', 'No headlines from the last 12 hours loaded.')}</div>}
        </div>
      </div>

      {menu && (
        <div className="live-menu" onPointerDown={(e) => e.stopPropagation()}>
          <h4>{T('Live-Modus', 'Live mode')}</h4>
          <label>{T('Verweildauer je Thema', 'Time per topic')}
            <select value={cfg.dwell} onChange={(e) => setCfg({ dwell: +e.target.value })}>{[15, 25, 40, 60, 90].map((s) => <option key={s} value={s}>{s} s</option>)}</select>
          </label>
          <h5>{T('Themen', 'Topics')}</h5>
          <label><input type="checkbox" checked={cfg.anomalies} onChange={(e) => setCfg({ anomalies: e.target.checked })} />{T('Auffälligkeiten der Event Engine', 'Event engine anomalies')}</label>
          <label><input type="checkbox" checked={cfg.alerts} onChange={(e) => setCfg({ alerts: e.target.checked })} />{T('Katastrophenwarnungen (GDACS)', 'Disaster alerts (GDACS)')}</label>
          <label><input type="checkbox" checked={cfg.quakes} onChange={(e) => setCfg({ quakes: e.target.checked })} />{T('Erdbeben ab M 5 der letzten 72 h (USGS)', 'Earthquakes M5+ of the last 72 h (USGS)')}</label>
          <label><input type="checkbox" checked={cfg.views} onChange={(e) => setCfg({ views: e.target.checked })} />{T(`Gespeicherte Ansichten (${bookmarks.length})`, `Saved views (${bookmarks.length})`)}</label>
          <label><input type="checkbox" checked={cfg.overview} onChange={(e) => setCfg({ overview: e.target.checked })} />{T('Globale Übersicht zwischendurch', 'Global overview in between')}</label>
          <h5>{T('Darstellung', 'Display')}</h5>
          <label><input type="checkbox" checked={cfg.layers} onChange={(e) => setCfg({ layers: e.target.checked })} />{T('Passende Ebenen einblenden (Auffälligkeiten, Erdbeben, GDACS)', 'Show matching layers (anomalies, quakes, GDACS)')}</label>
          <label><input type="checkbox" checked={cfg.sound} onChange={(e) => { setCfg({ sound: e.target.checked }); if (e.target.checked) chime(); }} />{T('Leiser Signalton bei Themenwechsel', 'Soft chime on topic change')}</label>
          <label className={voiceOk ? '' : 'off'}><input type="checkbox" disabled={!voiceOk} checked={cfg.voice && voiceOk} onChange={(e) => setCfg({ voice: e.target.checked })} />{T('Sprachansage', 'Voice briefing')}
            <span className="dim">{voiceOk ? T(' (lokale Stimme des Systems)', ' (local system voice)') : T(' – keine lokale Stimme installiert', ' – no local voice installed')}</span></label>
          <button className="btn sm" style={{ marginTop: 8 }} onClick={() => openLiveWindow()}><MonitorUp size={13} /> {T('In eigenem Fenster für zweiten Bildschirm', 'In its own window for a second screen')}</button>
          <div className="keys">{T('Leertaste Pause · → weiter · ← zurück · F Vollbild · Esc beenden', 'Space pause · → next · ← back · F fullscreen · Esc exit')}</div>
        </div>
      )}
      <div className="live-ctl">
        <button onClick={() => advance(-1)} title={T('Vorheriges Thema (←)', 'Previous topic (←)')}><SkipBack size={15} /></button>
        <button onClick={togglePause} className={paused ? 'on' : ''} title={paused ? T('Fortsetzen (Leertaste)', 'Resume (space)') : T('Anhalten (Leertaste)', 'Pause (space)')}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
        <button onClick={() => advance(1)} title={T('Nächstes Thema (→)', 'Next topic (→)')}><SkipForward size={15} /></button>
        <button onClick={() => { setCfg({ sound: !cfg.sound }); if (!cfg.sound) chime(); }} className={cfg.sound ? 'on' : ''} title={T('Signalton', 'Chime')}>{cfg.sound ? <Volume2 size={15} /> : <VolumeX size={15} />}</button>
        <button onClick={() => voiceOk && setCfg({ voice: !cfg.voice })} className={cfg.voice && voiceOk ? 'on' : ''} disabled={!voiceOk} title={voiceOk ? T('Sprachansage', 'Voice briefing') : T('Keine lokale Stimme installiert', 'No local voice installed')}><Megaphone size={15} /></button>
        <button onClick={() => setMenu(!menu)} className={menu ? 'on' : ''} title={T('Einstellungen des Live-Modus', 'Live mode settings')}><Settings2 size={15} /></button>
        <button onClick={full} title={T('Vollbild (F)', 'Fullscreen (F)')}><Maximize size={15} /></button>
        <button onClick={exit} title={T('Live-Modus beenden (Esc)', 'Leave live mode (Esc)')}><X size={15} /></button>
      </div>
    </div>
  );
}
