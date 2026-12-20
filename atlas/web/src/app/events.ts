// Shared live event feed (USGS, GDACS, EONET): raw source events, newest first — used by the event window and the ticker.
import { create } from 'zustand';
import { getData } from './api';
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
let timer: any = null;
export function startEvents() { if (timer) return; run(); timer = setInterval(() => { if (document.visibilityState === 'visible') run(); }, 120_000); }
export function stopEvents() { clearInterval(timer); timer = null; }
