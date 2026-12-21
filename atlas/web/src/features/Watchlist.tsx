// Country watchlist: for every watched country what the connected sources currently report for it – open findings of
// the Event Engine, GDACS alerts, the US travel advisory, WHO outbreak news (90 days), weekly volcanic activity
// (Smithsonian GVP) and earthquakes from M 4.5 within the country's borders (USGS, 7 days). Each block names its source
// with status and data time, a failing source is shown as failing, nothing is inferred between the blocks. "New" marks
// entries that appeared (or changed) after the country was last marked as seen.
import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Crosshair, Eye, Trash2 } from 'lucide-react';
import { useStore, useT } from '../app/store';
import { getData } from '../app/api';
import type { Envelope } from '../app/types';
import { age, utcDateTime } from '../app/format';
import { useAnomalies, type Anomaly } from '../app/events';
import { engineOrNull } from '../globe/engine';
import { countryAt, countryByIso, countryIndex } from '../globe/reference';
import { Win } from '../ui/Win';
import { StatusChip } from '../ui/LayerPanel';
import { ANOM_COLOR, Detail } from '../ui/Anomalies';
import { findingsFor } from './Dossier';
import { WATCH_MAX, WATCH_SOURCES, itemsFor, markSeen, toggleWatch, type Src } from './watch';

const REFRESH = 5 * 60e3;
type Loaded = Record<string, { env?: Envelope<any>; err?: string; at: number }>;

function useWatchData(active: boolean): Loaded {
  const [data, setData] = useState<Loaded>({});
  useEffect(() => {
    if (!active) return;
    let dead = false;
    const load = () => {
      for (const s of WATCH_SOURCES) {
        getData(s.ds, s.params)
          .then((env) => { if (!dead) setData((o) => ({ ...o, [s.key]: { env, at: Date.now() } })); })
          .catch((e) => { if (!dead) setData((o) => ({ ...o, [s.key]: { env: o[s.key]?.env, err: String(e?.message ?? e), at: Date.now() } })); });
      }
    };
    load();
    const i = setInterval(() => { if (document.visibilityState === 'visible') load(); }, REFRESH);
    return () => { dead = true; clearInterval(i); };
  }, [active]);
  return data;
}

const SEV_COL = ['var(--text-3)', 'var(--accent)', 'var(--warn)', 'var(--danger)'];

function SourceLine({ s, x }: { s: Src; x?: Loaded[string] }) {
  const t = useT();
  const m = x?.env?.meta;
  return (
    <span className="wl-src">
      {t(s.de, s.en)}{' '}
      {!x ? <span className="dim2">{t('lädt …', 'loading …')}</span>
        : x.err && !m ? <span className="err">{t('nicht erreichbar', 'unreachable')}: {x.err}</span>
        : <><StatusChip status={m?.status} /> <span className="dim2">{m?.sourceName} · {t('Stand', 'as of')} {age(m?.dataTime ?? m?.fetchedAt)}{m?.stale ? ` · ${t('aus Zwischenspeicher', 'from cache')}` : ''}{x.err ? ` · ${t('letzter Abruf fehlgeschlagen', 'last request failed')}` : ''}</span></>}
    </span>
  );
}

function CountryCard({ iso3, data, anomalies }: { iso3: string; data: Loaded; anomalies: Anomaly[] }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const seen = useStore((s) => s.watchSeen[iso3] ?? 0);
  const [open, setOpen] = useState<string | null>(null);
  const c = countryByIso(iso3);
  const name = c ? (lang === 'de' ? c.props.nameDe || c.props.name : c.props.name) : iso3;
  const finds = useMemo(() => findingsFor(anomalies, iso3).filter((f) => f.a.active), [anomalies, iso3]);
  const blocks = WATCH_SOURCES.map((s) => ({ s, x: data[s.key], items: data[s.key]?.env ? itemsFor(s.key, data[s.key].env, iso3, lang) : [] }));
  const nNew = finds.filter((f) => f.a.firstSeen > seen).length + blocks.reduce((n, b) => n + b.items.filter((i) => i.tNew > seen).length, 0);
  const quiet = blocks.filter((b) => b.x?.env && !b.items.length);
  const fly = (lon?: number, lat?: number, h = 1_500_000) => { if (Number.isFinite(lon) && Number.isFinite(lat)) engineOrNull()?.flyTo({ lon: lon!, lat: lat!, height: h, duration: 1.6 }); };
  const openDossier = () => {
    const st = useStore.getState();
    if (c) { const [w, s, e, n] = c.bbox; if (e - w < 300) engineOrNull()?.flyToBounds(w, s, e, n, 2); else fly(c.props.lx, c.props.ly, 9e6); }
    st.select({ kind: 'country', iso3 });
  };
  return (
    <div className="wl-card" data-watch={iso3}>
      <div className="wl-head">
        <span className="mono wl-iso">{iso3}</span>
        <span className="grow ell wl-name">{name}</span>
        {nNew > 0 && <span className="chip wl-new" title={t(`neu seit ${utcDateTime(seen)}`, `new since ${utcDateTime(seen)}`)}>{nNew} {t('neu', 'new')}</span>}
        <button className="btn ghost icon sm" data-seen onClick={() => markSeen(iso3)} title={t('Alles als gesehen markieren', 'Mark everything as seen')} disabled={!nNew}><Check size={12} /></button>
        <button className="btn ghost icon sm" onClick={openDossier} title={t('Länderdossier öffnen', 'Open the country dossier')}><Crosshair size={12} /></button>
        <button className="btn ghost icon sm" onClick={() => toggleWatch(iso3)} title={t('Nicht mehr beobachten', 'Stop watching')}><Trash2 size={12} /></button>
      </div>
      {finds.length > 0 && (
        <div className="wl-blk">
          <div className="wl-src">{t('Event Engine: offene Auffälligkeiten', 'Event Engine: open findings')} <span className="dim2">({finds.length})</span></div>
          {finds.map(({ a, how }) => {
            const col = ANOM_COLOR[a.category] ?? 'var(--text-3)', isOpen = open === a.id;
            return (
              <div key={a.id}>
                <div className="wl-it" onClick={() => { setOpen(isOpen ? null : a.id); if (!isOpen) fly(a.lon ?? undefined, a.lat ?? undefined, 2_200_000); }}>
                  <span className="wl-bar" style={{ background: col }} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="ti">{lang === 'de' ? a.title : a.titleEn ?? a.title}{a.firstSeen > seen && <span className="chip wl-new">{t('neu', 'new')}</span>}</div>
                    <div className="me">{a.deviation ? (lang === 'de' ? a.deviation.de : a.deviation.en) + ' · ' : ''}{t('seit', 'since')} {utcDateTime(a.firstSeen)}{how === 'geo' ? t(' · über die Koordinaten zugeordnet', ' · assigned by its coordinates') : ''}</div>
                  </div>
                  {isOpen ? <ChevronDown size={12} className="dim" /> : <ChevronRight size={12} className="dim" />}
                </div>
                {isOpen && <Detail a={a} />}
              </div>
            );
          })}
        </div>
      )}
      {blocks.filter((b) => b.items.length).map(({ s, x, items }) => (
        <div className="wl-blk" key={s.key} data-src={s.key}>
          <SourceLine s={s} x={x} />
          {items.slice(0, 8).map((i) => (
            <div key={i.id} className="wl-it" onClick={() => fly(i.lon, i.lat)}>
              <span className="wl-bar" style={{ background: SEV_COL[i.sev ?? 0] }} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="ti">{i.title}{i.tNew > seen && <span className="chip wl-new">{t('neu', 'new')}</span>}</div>
                <div className="me">{i.sub ? `${i.sub} · ` : ''}{utcDateTime(i.t)}{i.url && <> · <a href={i.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{t('Quelle', 'source')}</a></>}</div>
              </div>
            </div>
          ))}
          {items.length > 8 && <div className="me wl-more">{t(`+ ${items.length - 8} weitere – Ebene „${s.de}“ zeigt alle`, `+ ${items.length - 8} more – the layer shows all`)}</div>}
        </div>
      ))}
      {quiet.length > 0 && <div className="wl-quiet">{t('Keine Einträge', 'No entries')}: {quiet.map((b) => t(b.s.de, b.s.en) + (b.x?.env?.meta?.stale ? t(' (Stand aus Zwischenspeicher)', ' (cached copy)') : '')).join(' · ')}</div>}
      {blocks.filter((b) => b.x?.err && !b.x.env).map((b) => <div key={b.s.key} className="wl-quiet err">{t(b.s.de, b.s.en)}: {t('Quelle nicht erreichbar', 'source unreachable')} – {b.x!.err}</div>)}
    </div>
  );
}

export function WatchlistWin() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const open = useStore((s) => !!s.wins.watch?.open);
  const watch = useStore((s) => s.watch);
  const anomalies = useAnomalies((s) => s.list);
  const data = useWatchData(open && watch.length > 0);
  const [countries, setCountries] = useState<{ iso3: string; name: string }[]>([]);
  useEffect(() => {
    if (!open) return;
    countryIndex().then((cs) => setCountries(cs.map((c: any) => ({ iso3: c.props.iso3, name: lang === 'de' ? c.props.nameDe || c.props.name : c.props.name })).filter((c) => /^[A-Z]{3}$/.test(c.iso3)).sort((a, b) => a.name.localeCompare(b.name, lang))));
  }, [open, lang]);
  return (
    <Win id="watch" title={t('Beobachtungsliste (Länder)', 'Watchlist (countries)')} count={watch.length || undefined}>
      <div className="sec row" style={{ gap: 6 }}>
        <Eye size={13} style={{ color: 'var(--accent)', flex: 'none' }} />
        <select className="inp grow" value="" onChange={(e) => { if (e.target.value) toggleWatch(e.target.value); }} disabled={watch.length >= WATCH_MAX}>
          <option value="">{watch.length >= WATCH_MAX ? t(`Liste voll (${WATCH_MAX})`, `List full (${WATCH_MAX})`) : t('Land hinzufügen …', 'Add country …')}</option>
          {countries.filter((c) => !watch.includes(c.iso3)).map((c) => <option key={c.iso3} value={c.iso3}>{c.name}</option>)}
        </select>
      </div>
      {!watch.length && <div className="empty">{t('Noch kein Land beobachtet. Ein Land oben wählen oder im Länderdossier „Beobachten“ drücken. Die Liste zeigt dann je Land offene Auffälligkeiten, GDACS-Warnungen, den Reisehinweis, WHO-Meldungen, Vulkanaktivität und Erdbeben – jeweils mit Quelle und Stand.', 'No country watched yet. Pick one above or press "Watch" in the country dossier. The list then shows per country open findings, GDACS alerts, the travel advisory, WHO news, volcanic activity and earthquakes – each with source and time.')}</div>}
      {watch.map((iso) => <CountryCard key={iso} iso3={iso} data={data} anomalies={anomalies} />)}
      {watch.length > 0 && (
        <div className="sec wl-foot">
          <div className="lbl" style={{ marginBottom: 4 }}>{t('Quellen', 'Sources')}</div>
          {WATCH_SOURCES.map((s) => <div key={s.key}><SourceLine s={s} x={data[s.key]} /></div>)}
          <div className="dim2" style={{ marginTop: 4 }}>{t('„Neu“: nach dem letzten „gesehen“ erschienen oder geändert. Die Blöcke stehen nebeneinander, ohne daraus Zusammenhänge abzuleiten.', '"New": appeared or changed after the last "seen". The blocks stand side by side; no connection between them is inferred.')}</div>
        </div>
      )}
    </Win>
  );
}

// test hook: the pure rules and the findings list the app holds (tests/e2e/watchlist.mjs, tests/e2e/report.mjs)
(window as any).__atlasWatch = { itemsFor, findingsFor, countryAt, WATCH_SOURCES, anomalies: () => useAnomalies.getState().list };
