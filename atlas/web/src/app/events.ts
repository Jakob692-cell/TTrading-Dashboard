// Shared live event feed (USGS, GDACS, EONET): raw source events, newest first — used by the event window and the ticker.
import { create } from 'zustand';
import { getData, getJson, sendJson, openStream } from './api';
import { num } from './format';
import { tr, useStore } from './store';
import { vocab } from './vocab';

export interface Ev { id: string; t: number; title: string; sub: string; sev: 1 | 2 | 3; lon: number; lat: number; url?: string; src: string }
export const useEvents = create<{ events: Ev[]; state: Record<string, string>; loaded: boolean }>(() => ({ events: [], state: {}, loaded: false }));

async function run() {
  const out: Ev[] = [], st: Record<string, string> = {};
  await Promise.all([
    getData('usgs.quakes', { window: 'week', minmag: '4.5' }).then((e) => { st.USGS = e.meta.status; for (const q of e.data.features) out.push({ id: 'q' + q.id, t: q.t, title: `M ${num(q.mag, 1)} · ${q.title}`, sub: `${tr('Erdbeben', 'Earthquake')} · ${tr('Tiefe', 'depth')} ${num(q.depth, 0)} km`, sev: q.mag >= 6.5 || q.alert === 'red' || q.alert === 'orange' ? 3 : q.mag >= 5.5 ? 2 : 1, lon: q.lon, lat: q.lat, url: q.url ?? undefined, src: 'USGS' }); }).catch(() => { st.USGS = 'UNAVAILABLE'; }),
    getData('gdacs.events').then((e) => { st.GDACS = e.meta.status; for (const g of e.data.features) out.push({ id: 'g' + g.id, t: g.tMod ?? g.t, title: g.title, sub: `${g.typeTitle} · ${tr('Stufe', 'level')} ${vocab(g.alert, useStore.getState().lang)}${g.country ? ' · ' + g.country : ''}`, sev: g.sev, lon: g.lon, lat: g.lat, url: g.url ?? undefined, src: 'GDACS' }); }).catch(() => { st.GDACS = 'UNAVAILABLE'; }),
    getData('eonet.events', { days: '30' }).then((e) => { st.EONET = e.meta.status; for (const n of e.data.features) out.push({ id: 'e' + n.id, t: n.t, title: n.title, sub: n.catTitle, sev: 1, lon: n.lon, lat: n.lat, url: n.url ?? undefined, src: 'EONET' }); }).catch(() => { st.EONET = 'UNAVAILABLE'; }),
  ]);
  out.sort((a, b) => b.t - a.t);
  useEvents.setState({ events: out.slice(0, 500), state: st, loaded: true });
}

// ---- findings of the server's event engine (statistical anomalies, see server/events/) --------------------------
export interface AnomalySource { dataset?: string; name?: string; url?: string; license?: string; status?: string; fetchedAt?: number; dataTime?: number | null; role?: string }
export interface Anomaly {
  id: string; ts: number; category: string; kind: string; title: string; titleEn?: string; body: string; bodyEn?: string;
  lat: number | null; lon: number | null; region: string | null; regionEn?: string; iso3?: string | null; relevance: number;
  firstSeen: number; lastSeen: number; active: boolean; endedAt?: number; subject: string; detector: string;
  metric?: { de: string; en: string; unit: string; value: number };
  baseline?: { de: string; en: string; period?: string; n?: number; median?: number; max?: number; value?: number; unit?: string; [k: string]: any };
  deviation?: { de: string; en: string; [k: string]: any };
  quality?: { status: string; de: string; en: string }; uncertainty?: { de: string; en: string };
  sources?: AnomalySource[]; window?: { from: number; to: number };
  items?: { t: number; value: number | null; unit: string; title: string; lon?: number; lat?: number; url?: string }[];
}
export interface Detector {
  id: string; category: string; name: { de: string; en: string }; method: { de: string; en: string }; datasets: string[]; everyMs: number;
  lastRun: number | null; lastOk: number | null; ok: boolean | null; error: string | null; ms: number | null; found: number; notes: string[]; running: boolean;
}
export const useAnomalies = create<{ list: Anomaly[]; detectors: Detector[]; loaded: boolean; error: string | null; busy: string | null }>(() => ({ list: [], detectors: [], loaded: false, error: null, busy: null }));
export async function loadAnomalies() {
  try {
    const r = await getJson<{ events: Anomaly[]; detectors: Detector[] }>('/api/events', { days: 14 });
    useAnomalies.setState({ list: r.events, detectors: r.detectors, loaded: true, error: null });
  } catch (e: any) { useAnomalies.setState({ loaded: true, error: String(e?.message ?? e) }); }
}
export async function runDetectors(id?: string) {
  useAnomalies.setState({ busy: id ?? '*' });
  try { await sendJson('POST', '/api/events/run', id ? { detector: id } : {}); } catch (e: any) { useStore.getState().toast(String(e?.message ?? e), 'err'); }
  useAnomalies.setState({ busy: null });
  await loadAnomalies();
}

let timer: any = null, unsub: (() => void) | null = null;
export function startEvents() {
  if (timer) return;
  run(); loadAnomalies();
  timer = setInterval(() => { if (document.visibilityState === 'visible') { run(); loadAnomalies(); } }, 120_000);
  unsub = openStream((type, d) => {
    if (type !== 'anomaly') return;
    loadAnomalies();
    const s = useStore.getState();
    s.toast(tr('Neue Auffälligkeit: ', 'New anomaly: ') + (s.lang === 'de' ? d.title : d.titleEn ?? d.title));
  });
}
export function stopEvents() { clearInterval(timer); timer = null; unsub?.(); unsub = null; }
