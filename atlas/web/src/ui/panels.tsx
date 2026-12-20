// Smaller windows: settings, data source registry, saved views, live event list.
import { useEffect, useMemo, useState } from 'react';
import { Trash2, Crosshair, Plus, ExternalLink, RefreshCw } from 'lucide-react';
import { useStore, useT, type Quality, type Theme, type Settings } from '../app/store';
import { getJson } from '../app/api';
import { useEvents, useAnomalies } from '../app/events';
import { AnomalyList, DetectorList } from './Anomalies';
import { age, coord, dist, num, utcDateTime, statusLabel } from '../app/format';
import { engineOrNull } from '../globe/engine';
import { Win } from './Win';
import { StatusChip } from './LayerPanel';

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (<div className="row" style={{ minHeight: 30, justifyContent: 'space-between' }}><span className="dim">{label}</span>{children}</div>);
}
const ACCESS: Record<string, [string, string]> = {
  planned: ['geprüft, noch nicht eingebunden', 'verified, not integrated yet'], registration: ['Registrierung/Schlüssel nötig (optional)', 'registration/key required (optional)'],
  'link-only': ['nur Quellenverweis', 'link only'], licence: ['Lizenz erlaubt die Nutzung nicht', 'licence does not permit use'],
  paid: ['kostenpflichtig – nicht verwendet', 'paid – not used'], blocked: ['technisch nicht erreichbar', 'technically unreachable'],
};

export function SettingsWin() {
  const t = useT();
  const s = useStore();
  const tog = (k: keyof Settings, de: string, en: string) => (<Row label={t(de, en)}><span className={`sw ${s.settings[k] ? 'on' : ''}`} onClick={() => s.setSetting(k, !s.settings[k] as any)} role="switch" aria-checked={!!s.settings[k]} /></Row>);
  return (
    <Win id="settings" title={t('Einstellungen', 'Settings')}>
      <div className="sec">
        <div className="lbl sec-h">{t('Erscheinungsbild', 'Appearance')}</div>
        <Row label={t('Design', 'Design')}>
          <div className="seg">{(['orbital', 'terminal', 'observatory'] as Theme[]).map((x) => <button key={x} className={s.theme === x ? 'on' : ''} onClick={() => s.set({ theme: x })}>{x === 'orbital' ? 'Orbital' : x === 'terminal' ? 'Terminal' : 'Observatory'}</button>)}</div>
        </Row>
        <Row label={t('Sprache', 'Language')}>
          <div className="seg"><button className={s.lang === 'de' ? 'on' : ''} onClick={() => s.set({ lang: 'de' })}>Deutsch</button><button className={s.lang === 'en' ? 'on' : ''} onClick={() => s.set({ lang: 'en' })}>English</button></div>
        </Row>
        {tog('ticker', 'Ereignis-Laufband', 'Event ticker')}
      </div>
      <div className="sec">
        <div className="lbl sec-h">{t('Darstellungsqualität', 'Rendering quality')}</div>
        <Row label={t('Qualitätsstufe', 'Quality tier')}>
          <div className="seg">{(['auto', 'low', 'medium', 'high', 'ultra'] as Quality[]).map((x) => <button key={x} className={s.quality === x ? 'on' : ''} onClick={() => { s.set({ quality: x }); engineOrNull()?.applyQuality(x); }}>{x === 'auto' ? 'Auto' : x === 'low' ? t('Niedrig', 'Low') : x === 'medium' ? t('Mittel', 'Medium') : x === 'high' ? t('Hoch', 'High') : 'Ultra'}</button>)}</div>
        </Row>
        <Row label={t('Bildrate begrenzen', 'Limit frame rate')}>
          <div className="seg">{[30, 60].map((x) => <button key={x} className={s.settings.fpsLimit === x ? 'on' : ''} onClick={() => s.setSetting('fpsLimit', x)}>{x} FPS</button>)}</div>
        </Row>
        <div className="dim2 mono" style={{ fontSize: 10.5, marginTop: 4 }}>{t('Grafikeinheit', 'Graphics')}: {s.tier || '–'} · {t('aktive Stufe', 'active tier')}: {engineOrNull()?.tier ?? '–'} · {s.fps} FPS</div>
      </div>
      <div className="sec">
        <div className="lbl sec-h">{t('Globus', 'Globe')}</div>
        {tog('lighting', 'Tag-Nacht-Beleuchtung nach Sonnenstand', 'Day/night lighting by sun position')}
        {tog('nightLights', 'Nachtlichter', 'Night lights')}
        {tog('atmosphere', 'Atmosphäre', 'Atmosphere')}
        {tog('stars', 'Sterne', 'Stars')}
        {tog('borders', 'Grenzen', 'Borders')}
        {tog('labels', 'Beschriftungen', 'Labels')}
        {tog('graticule', 'Gradnetz', 'Graticule')}
        {tog('autoRotate', 'Langsame Eigendrehung im Leerlauf', 'Slow idle rotation')}
      </div>
      <div className="sec">
        <button className="btn" onClick={() => { localStorage.removeItem('atlas-ui-v1'); location.reload(); }}>{t('Oberfläche zurücksetzen', 'Reset interface')}</button>
      </div>
    </Win>
  );
}

const INTEG: Record<string, [string, string, string]> = { VERIFIED: ['VERIFIZIERT', 'VERIFIED', 'var(--ok)'], PARTIAL: ['TEILWEISE', 'PARTIAL', 'var(--warn)'], FAILING: ['GESTÖRT', 'FAILING', 'var(--danger)'], INTEGRATED_UNTESTED: ['NOCH NICHT ABGERUFEN', 'NOT YET REQUESTED', 'var(--text-3)'] };
export function SourcesWin() {
  const t = useT();
  const open = useStore((s) => s.wins.sources?.open);
  const lang = useStore((s) => s.lang);
  const [d, setD] = useState<any>(null), [q, setQ] = useState(''), [sel, setSel] = useState<string | null>(null), [tab, setTab] = useState<'int' | 'cand'>('int');
  const load = () => getJson('/api/sources').then(setD).catch(() => setD({ error: true }));
  useEffect(() => { if (open) load(); }, [open]);
  const rows = useMemo(() => (d?.sources ?? []).filter((s: any) => !q || (s.name + s.id + (s.categories ?? []).join(' ')).toLowerCase().includes(q.toLowerCase())).sort((a: any, b: any) => a.name.localeCompare(b.name)), [d, q]);
  const cur = rows.find((s: any) => s.id === sel);
  return (
    <Win id="sources" title={t('Datenquellen-Register', 'Data source registry')} count={d?.sources?.length} minW={520}
      tools={<button className="btn ghost icon sm" onClick={load} title={t('Aktualisieren', 'Refresh')}><RefreshCw size={12} /></button>}>
      <div className="win-tabs" style={{ position: 'sticky', top: 0, background: 'var(--panel)', zIndex: 2 }}>
        <button className={tab === 'int' ? 'on' : ''} onClick={() => setTab('int')}>{t('Integrierte Quellen', 'Integrated sources')} ({d?.sources?.length ?? 0})</button>
        <button className={tab === 'cand' ? 'on' : ''} onClick={() => setTab('cand')}>{t('Geprüft, nicht automatisiert', 'Reviewed, not automated')} ({d?.candidates?.length ?? 0})</button>
        <span className="grow" /><input className="inp" style={{ height: 22, margin: 3, width: 180 }} placeholder={t('Filtern …', 'Filter …')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {d?.error && <div className="empty err">{t('Lokaler Server nicht erreichbar.', 'Local server unreachable.')}</div>}
      {tab === 'int' && (
        <table className="t">
          <thead><tr><th>{t('Quelle', 'Source')}</th><th>{t('Lizenz', 'Licence')}</th><th>{t('Zugang', 'Access')}</th><th>{t('Aktualisierung', 'Update')}</th><th>{t('Letzter Erfolg', 'Last success')}</th><th>{t('Integration', 'Integration')}</th></tr></thead>
          <tbody>
            {rows.map((s: any) => (
              <tr key={s.id} onClick={() => setSel(sel === s.id ? null : s.id)} style={{ cursor: 'pointer' }}>
                <td><b style={{ color: 'var(--text)', fontWeight: 500 }}>{s.name}</b><div className="dim2" style={{ fontSize: 10.5 }}>{(s.categories ?? []).join(' · ')}</div></td>
                <td className="dim">{s.license}</td><td className="dim">{s.auth === 'none' ? t('frei, ohne Schlüssel', 'open, no key') : s.auth}</td><td className="dim">{s.update}</td>
                <td className="mono dim">{s.lastSuccess ? age(s.lastSuccess) : '–'}</td>
                <td><span className="chip" style={{ color: INTEG[s.integration]?.[2] }}>{INTEG[s.integration]?.[lang === 'de' ? 0 : 1] ?? s.integration}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {tab === 'int' && cur && (
        <div className="sec" style={{ position: 'sticky', bottom: 0, background: 'var(--panel-2)', borderTop: '1px solid var(--line-2)' }}>
          <div className="row"><span className="h2 grow">{cur.name}</span><a className="btn sm" href={cur.homepage} target="_blank" rel="noreferrer"><ExternalLink size={11} />{t('Webseite', 'Website')}</a></div>
          <div className="kvt" style={{ marginTop: 6, fontSize: 11.5 }}>
            <div>{t('Räumliche Auflösung', 'Spatial resolution')}</div><div>{cur.spatial ?? '–'}</div>
            <div>{t('Zeitliche Auflösung', 'Temporal resolution')}</div><div>{cur.temporal ?? '–'}</div>
            <div>{t('Historie', 'History')}</div><div>{cur.history ?? '–'}</div>
            <div>{t('Abruflimits', 'Rate limits')}</div><div>{cur.limits ?? '–'}</div>
            <div>{t('Zuverlässigkeit', 'Reliability')}</div><div>{cur.reliability ?? '–'}</div>
            <div>{t('Letzter Fehler', 'Last failure')}</div><div>{cur.lastFailure ? utcDateTime(cur.lastFailure) : '–'}</div>
          </div>
          <table className="t" style={{ marginTop: 6 }}>
            <thead><tr><th>{t('Datensatz', 'Dataset')}</th><th>Status</th><th>{t('Letzter Erfolg', 'Last success')}</th><th>{t('Fehler', 'Error')}</th></tr></thead>
            <tbody>{cur.datasets.map((x: any) => (<tr key={x.id}><td>{x.title}<div className="mono dim2" style={{ fontSize: 10 }}>{x.id}</div></td><td>{x.status === 'UNTESTED' ? <span className="dim2">{t('noch nicht abgerufen', 'not requested yet')}</span> : <StatusChip status={x.status} />}</td><td className="mono dim">{x.lastOk ? age(x.lastOk) : '–'}</td><td className="err" style={{ fontSize: 10.5 }}>{x.lastError ?? ''}</td></tr>))}</tbody>
          </table>
        </div>
      )}
      {tab === 'cand' && (
        <table className="t">
          <thead><tr><th>{t('Quelle', 'Source')}</th><th>{t('Grund', 'Reason')}</th><th>{t('Zugang', 'Access')}</th></tr></thead>
          <tbody>{(d?.candidates ?? []).filter((c: any) => !q || JSON.stringify(c).toLowerCase().includes(q.toLowerCase())).map((c: any) => (<tr key={c.id ?? c.name}><td><a href={c.url} target="_blank" rel="noreferrer">{c.name}</a><div className="dim2" style={{ fontSize: 10.5 }}>{(c.categories ?? []).join(' · ')}</div></td><td className="dim">{c.note ?? c.reason}</td><td className="dim">{ACCESS[c.access]?.[lang === 'de' ? 0 : 1] ?? c.access}</td></tr>))}</tbody>
        </table>
      )}
    </Win>
  );
}

export function ViewsWin() {
  const t = useT();
  const bm = useStore((s) => s.bookmarks);
  const [name, setName] = useState('');
  const add = () => { const e = engineOrNull(); if (!e) return; const st = useStore.getState(); const v = e.getView(); st.set({ bookmarks: [...st.bookmarks, { id: String(Date.now()), name: name.trim() || `${coord(v.lat, v.lon, 1)} · ${dist(v.height)}`, view: v, created: Date.now() }] }); setName(''); };
  return (
    <Win id="views" title={t('Gespeicherte Ansichten', 'Saved views')} count={bm.length}>
      <div className="sec row"><input className="inp grow" placeholder={t('Name der aktuellen Ansicht', 'Name of the current view')} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /><button className="btn primary" onClick={add}><Plus size={12} />{t('Speichern', 'Save')}</button></div>
      {!bm.length && <div className="empty">{t('Noch keine Ansicht gespeichert. Kamera ausrichten und „Speichern" wählen.', 'No saved view yet. Position the camera and choose "Save".')}</div>}
      {bm.map((b) => (
        <div key={b.id} className="evt" onClick={() => engineOrNull()?.flyTo({ ...b.view, duration: 2 })}>
          <Crosshair size={13} style={{ marginTop: 2, color: 'var(--accent)' }} />
          <div className="grow"><div className="ti">{b.name}</div><div className="me">{coord(b.view.lat, b.view.lon, 2)} · {dist(b.view.height)}</div></div>
          <button className="btn ghost icon sm" onClick={(e) => { e.stopPropagation(); useStore.getState().set({ bookmarks: bm.filter((x) => x.id !== b.id) }); }}><Trash2 size={12} /></button>
        </div>
      ))}
    </Win>
  );
}

/** Live event list straight from the event feeds (USGS, GDACS, EONET) — no interpretation, newest first. */
export function EventsWin() {
  const t = useT();
  const evs = useEvents((s) => s.events), state = useEvents((s) => s.state), loaded = useEvents((s) => s.loaded);
  const nAnom = useAnomalies((s) => s.list.filter((a) => a.active).length);
  const [tab, setTab] = useState<'anom' | 'feed' | 'det'>('anom');
  const [f, setF] = useState<'all' | 2 | 3>('all');
  const list = evs.filter((e) => f === 'all' || e.sev >= f);
  const tabs: [typeof tab, string][] = [['anom', t(`Auffälligkeiten (${nAnom})`, `Anomalies (${nAnom})`)], ['feed', t('Meldungen', 'Reports')], ['det', t('Detektoren', 'Detectors')]];
  return (
    <Win id="events" title={t('Ereignisse', 'Events')} count={tab === 'feed' ? list.length : nAnom} className="fill">
      <div className="win-tabs">{tabs.map(([id, label]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>)}</div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
      {tab === 'anom' && <AnomalyList />}
      {tab === 'det' && <DetectorList />}
      {tab === 'feed' && <>
      <div className="sec row" style={{ padding: 6, position: 'sticky', top: 0, background: 'var(--panel)', zIndex: 1 }}>
        <div className="seg"><button className={f === 'all' ? 'on' : ''} onClick={() => setF('all')}>{t('alle', 'all')}</button><button className={f === 2 ? 'on' : ''} onClick={() => setF(2)}>{t('erhöht', 'elevated')}</button><button className={f === 3 ? 'on' : ''} onClick={() => setF(3)}>{t('schwer', 'severe')}</button></div>
        <span className="grow" />
        {Object.entries(state).map(([k, v]) => <span key={k} className="mono" style={{ fontSize: 9.5, color: v === 'UNAVAILABLE' || v === 'OFFLINE' ? 'var(--danger)' : 'var(--text-3)' }} title={statusLabel(v)}>{k}</span>)}
      </div>
      {!list.length && <div className="empty">{loaded ? t('Keine Ereignisse in dieser Auswahl.', 'No events in this selection.') : <span className="spin" style={{ display: 'inline-block' }} />}</div>}
      {list.slice(0, 200).map((e) => (
        <div key={e.id} className={`evt s${e.sev}`} onClick={() => { engineOrNull()?.flyTo({ lon: e.lon, lat: e.lat, height: 2_400_000, duration: 1.8 }); useStore.getState().set({ selection: { kind: 'point', lon: e.lon, lat: e.lat } }); }}>
          <div className="bar" />
          <div className="grow"><div className="ti">{e.title}</div><div className="me">{age(e.t)} · {e.sub} · {e.src}{e.url && <> · <a href={e.url} target="_blank" rel="noreferrer" onClick={(x) => x.stopPropagation()}>{t('Quelle', 'source')}</a></>}</div></div>
        </div>
      ))}
      </>}
      </div>
    </Win>
  );
}
