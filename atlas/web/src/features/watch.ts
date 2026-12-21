// Country watchlist: the watched countries (ISO 3166-1 alpha-3, persisted in the UI store), per country when its entries
// were last marked as seen, and the sources with the rule that picks a country's entries from them. Kept apart from the
// window (Watchlist.tsx) so that the dossier and the country report can use it without loading the window.
import { tr, useStore } from '../app/store';
import type { Envelope } from '../app/types';
import { num, utcDate } from '../app/format';
import { countryAt, countryByIso } from '../globe/reference';

export const WATCH_MAX = 20;

export function toggleWatch(iso3: string) {
  const st = useStore.getState();
  const c = countryByIso(iso3);
  const name = c ? tr(c.props.nameDe || c.props.name, c.props.name) : iso3;
  if (st.watch.includes(iso3)) {
    const seen = { ...st.watchSeen }; delete seen[iso3];
    st.set({ watch: st.watch.filter((x) => x !== iso3), watchSeen: seen });
    st.toast(tr(`${name} wird nicht mehr beobachtet.`, `${name} is no longer watched.`));
    return;
  }
  if (st.watch.length >= WATCH_MAX) { st.toast(tr(`Die Beobachtungsliste ist voll (${WATCH_MAX} Länder).`, `The watchlist is full (${WATCH_MAX} countries).`), 'err'); return; }
  // what the sources already report counts as seen: "new" are only entries that appear afterwards
  st.set({ watch: [...st.watch, iso3], watchSeen: { ...st.watchSeen, [iso3]: Date.now() } });
  st.toast(tr(`${name} wird beobachtet (Beobachtungsliste).`, `${name} is being watched (watchlist).`));
}

export function markSeen(iso3: string, t = Date.now()) {
  const st = useStore.getState();
  st.set({ watchSeen: { ...st.watchSeen, [iso3]: t } });
}

export interface Src { key: string; ds: string; params?: Record<string, string>; de: string; en: string; layer: string }
/** the sources of the watchlist (datasets of the local server, the same the layers use) */
export const WATCH_SOURCES: Src[] = [
  { key: 'gdacs', ds: 'gdacs.events', de: 'GDACS-Warnungen', en: 'GDACS alerts', layer: 'gdacs-alerts' },
  { key: 'travel', ds: 'usgov-travel.advisories', de: 'Reisehinweis des US-Außenministeriums', en: 'US State Department travel advisory', layer: 'usgov-reisehinweise' },
  { key: 'who', ds: 'who.don', params: { days: '90' }, de: 'WHO-Ausbruchsmeldungen (90 Tage)', en: 'WHO outbreak news (90 days)', layer: 'who-ausbrueche' },
  { key: 'gvp', ds: 'gvp.weekly', de: 'Vulkanaktivität (GVP-Wochenbericht)', en: 'Volcanic activity (GVP weekly report)', layer: 'gvp-wochenbericht' },
  { key: 'quakes', ds: 'usgs.quakes', params: { window: 'week', minmag: '4.5' }, de: 'Erdbeben ab M 4,5 im Land (USGS, 7 Tage)', en: 'Earthquakes M 4.5+ in the country (USGS, 7 days)', layer: 'earthquakes' },
];
const DAY = 86400e3;

/** one entry of a source block: what happened, when (the time that decides "new"), how severe */
export interface WItem { id: string; title: string; sub?: string; t: number; tNew: number; sev?: 0 | 1 | 2 | 3; lon?: number; lat?: number; url?: string }

const rowsOf = (env?: Envelope<any>): any[] => { const d = env?.data; return Array.isArray(d) ? d : Array.isArray(d?.features) ? d.features : []; };
const GDACS_SEV: Record<string, 1 | 2 | 3> = { Green: 1, Orange: 2, Red: 3 };

/** entries of one source for one country (pure: also used by the test hook) */
export function itemsFor(key: string, env: Envelope<any> | undefined, iso3: string, lang: 'de' | 'en', now = Date.now()): WItem[] {
  const rows = rowsOf(env);
  switch (key) {
    case 'gdacs':
      return rows.filter((r) => r.iso3 === iso3 && (r.current || (r.tEnd ?? r.t) > now - 7 * DAY)).map((r) => ({
        id: `gdacs:${r.id}`, title: `${r.typeTitle ?? r.type}: ${r.title}`, sub: [lang === 'de' ? `Warnstufe ${r.alert === 'Red' ? 'Rot' : r.alert === 'Orange' ? 'Orange' : 'Grün'}` : `alert level ${r.alert}`, r.severity, r.current ? null : lang === 'de' ? 'beendet' : 'ended'].filter(Boolean).join(' · '),
        t: r.t, tNew: r.tMod ?? r.t, sev: GDACS_SEV[r.alert] ?? 1, lon: r.lon, lat: r.lat, url: r.url,
      }));
    case 'travel':
      return rows.filter((r) => r.iso3 === iso3).map((r) => ({
        id: `travel:${r.id}`, title: lang === 'de' ? `Stufe ${r.level} – ${r.levelDe}` : `Level ${r.level} – ${r.levelEn}`, sub: (lang === 'de' ? 'herausgegeben ' : 'issued ') + utcDate(r.t),
        t: r.t, tNew: r.t, sev: r.level >= 4 ? 3 : r.level === 3 ? 2 : r.level === 2 ? 1 : 0, url: r.url,
      }));
    case 'who':
      return rows.filter((r) => r.iso3 === iso3 || (Array.isArray(r.countries) && r.countries.includes(iso3))).map((r) => ({
        id: `who:${r.id}`, title: r.title, sub: r.don, t: r.t, tNew: r.t, sev: 2, url: r.url,
      }));
    case 'gvp':
      return rows.filter((r) => r.iso3 === iso3).map((r) => ({
        id: `gvp:${r.id}`, title: r.title, sub: [r.activity, r.period].filter(Boolean).join(' · '), t: r.t, tNew: r.t, sev: r.isNew ? 2 : 1, lon: r.lon, lat: r.lat, url: r.url,
      }));
    case 'quakes':
      return rows.filter((r) => Number.isFinite(r.lon) && Number.isFinite(r.lat) && countryAt(r.lon, r.lat)?.iso3 === iso3).map((r) => ({
        id: `usgs:${r.id}`, title: r.title ?? `M ${num(r.mag, 1)}`, sub: [`M ${num(r.mag, 1)}`, Number.isFinite(r.depth) ? `${num(r.depth, 0)} km ${lang === 'de' ? 'Tiefe' : 'deep'}` : null, r.alert ? `PAGER ${r.alert}` : null].filter(Boolean).join(' · '),
        t: r.t, tNew: r.t, sev: r.mag >= 6.5 ? 3 : r.mag >= 5.5 ? 2 : 1, lon: r.lon, lat: r.lat, url: r.url,
      }));
    default: return [];
  }
}
