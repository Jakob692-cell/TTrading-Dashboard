// Findings of the server's event engine: list, expandable detail (deviation, reference, data quality, uncertainty,
// underlying observations, sources) and the detectors with their methods and last run.
import { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, RefreshCw, Crosshair, FileText } from 'lucide-react';
import { useAnomalies, runDetectors, type Anomaly } from '../app/events';
import { useStore, useT } from '../app/store';
import { age, utcDateTime, num, statusLabel } from '../app/format';
import { engineOrNull } from '../globe/engine';

export const ANOM_COLOR: Record<string, string> = { natural: '#ff8a5c', maritime: '#4cc3ff', space: '#b99cff', environment: '#7fd88f', economy: '#ffd166', weather: '#6fb7ff' };
export const CAT_LABEL: Record<string, [string, string]> = {
  natural: ['Naturereignis', 'Natural event'], maritime: ['Schifffahrt', 'Shipping'], space: ['Weltraumwetter', 'Space weather'],
  environment: ['Umwelt', 'Environment'], economy: ['Wirtschaft', 'Economy'], weather: ['Wetter', 'Weather'],
};
/** value with precision that suits its size (3,67 · 52,9 · 1 234) */
const nv = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? '–' : v.toLocaleString(useStore.getState().lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: Math.abs(v) < 10 ? 2 : Math.abs(v) < 100 ? 1 : 0 }));
const dur = (ms: number) => (ms >= 3600e3 ? `${Math.round(ms / 3600e3)} h` : `${Math.round(ms / 60e3)} min`);

export function Detail({ a }: { a: Anomaly }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const L = <T,>(de: T, en: T | undefined) => (lang === 'de' ? de : en ?? de);
  return (
    <div className="sec" style={{ paddingTop: 2, background: 'rgba(255,255,255,0.015)' }}>
      <p style={{ margin: '4px 0 8px', lineHeight: 1.45 }}>{L(a.body, a.bodyEn)}</p>
      <table className="kvt"><tbody>
        {a.metric && <tr><td>{t('Messgröße', 'Measure')}</td><td>{L(a.metric.de, a.metric.en)}: <span className="mono">{nv(a.metric.value)}</span>{a.metric.unit && a.metric.unit !== 'Anzahl' ? ` ${a.metric.unit}` : ''}</td></tr>}
        {a.deviation && <tr><td>{t('Abweichung', 'Deviation')}</td><td>{L(a.deviation.de, a.deviation.en)}</td></tr>}
        {a.baseline && <tr><td>{t('Vergleichsbasis', 'Reference')}</td><td>{L(a.baseline.de, a.baseline.en)}{a.baseline.period ? ` · ${a.baseline.period}` : ''}{a.baseline.n ? ` · n = ${num(a.baseline.n)}` : ''}{a.baseline.value != null ? ` · ${nv(a.baseline.value)} ${a.baseline.unit ?? ''}` : ''}</td></tr>}
        {a.quality && <tr><td>{t('Datenqualität', 'Data quality')}</td><td><span className="mono dim">{statusLabel(a.quality.status)}</span> · {L(a.quality.de, a.quality.en)}</td></tr>}
        {a.uncertainty && <tr><td>{t('Unsicherheit', 'Uncertainty')}</td><td>{L(a.uncertainty.de, a.uncertainty.en)}</td></tr>}
        <tr><td>{t('Datenstand', 'Data time')}</td><td className="mono">{utcDateTime(a.ts)}</td></tr>
        <tr><td>{t('Erkannt', 'Detected')}</td><td className="mono">{utcDateTime(a.firstSeen)} · {a.active ? t('zuletzt bestätigt ', 'last confirmed ') + age(a.lastSeen) : t('beendet ', 'ended ') + (a.endedAt ? age(a.endedAt) : '')}</td></tr>
      </tbody></table>
      {!!a.items?.length && (<>
        <div className="lbl sec-h" style={{ marginTop: 8 }}>{t('Zugrunde liegende Beobachtungen', 'Underlying observations')}</div>
        <table className="t"><tbody>
          {a.items.map((it, i) => (
            <tr key={i} style={{ cursor: it.lon != null ? 'pointer' : undefined }} onClick={() => { if (it.lon != null && it.lat != null) engineOrNull()?.flyTo({ lon: it.lon, lat: it.lat, height: 900_000, duration: 1.4 }); }}>
              <td className="mono dim" style={{ whiteSpace: 'nowrap' }}>{utcDateTime(it.t)}</td>
              <td className="mono" style={{ whiteSpace: 'nowrap' }}>{it.value != null ? `${nv(it.value)} ${it.unit}` : '–'}</td>
              <td className="ell">{it.title}{it.url && <> <a href={it.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}><ExternalLink size={10} /></a></>}</td>
            </tr>
          ))}
        </tbody></table>
      </>)}
      {!!a.sources?.length && (<>
        <div className="lbl sec-h" style={{ marginTop: 8 }}>{t('Quellen', 'Sources')}</div>
        {a.sources.map((s, i) => (
          <div key={i} className="row" style={{ gap: 6, minHeight: 22, fontSize: 11 }}>
            <span className="grow ell">{s.role ? <span className="dim">{s.role}: </span> : null}{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.name ?? s.dataset}</a> : (s.name ?? s.dataset)}</span>
            {s.status && <span className="mono dim" style={{ fontSize: 9.5 }}>{statusLabel(s.status)}</span>}
            {s.fetchedAt && <span className="mono dim" style={{ fontSize: 9.5 }} title={t('Abrufzeit', 'Retrieved')}>{age(s.fetchedAt)}</span>}
          </div>
        ))}
      </>)}
      <div className="row" style={{ gap: 6, marginTop: 8 }}>
        {a.lat != null && a.lon != null && <button className="btn sm" onClick={() => engineOrNull()?.flyTo({ lon: a.lon!, lat: a.lat!, height: 1_600_000, duration: 1.6 })}><Crosshair size={11} />{t('Auf dem Globus', 'Show on globe')}</button>}
        {a.iso3 && <button className="btn sm" onClick={() => useStore.getState().select({ kind: 'country', iso3: a.iso3! })}><FileText size={11} />{t('Länderdossier', 'Country dossier')}</button>}
      </div>
    </div>
  );
}

export function AnomalyList() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const { list, loaded, error } = useAnomalies();
  const [open, setOpen] = useState<string | null>(null);
  const [showEnded, setShowEnded] = useState(false);
  const shown = list.filter((a) => showEnded || a.active);
  const ended = list.length - list.filter((a) => a.active).length;
  return (
    <>
      <div className="sec row" style={{ padding: 6, position: 'sticky', top: 0, background: 'var(--panel)', zIndex: 1, gap: 6 }}>
        <span className="dim" style={{ fontSize: 11 }}>{t('Abweichungen vom Üblichen in integrierten Daten – mit Vergleichsbasis und Quellen.', 'Departures from the usual in integrated data – with reference values and sources.')}</span>
        <span className="grow" />
        {ended > 0 && <button className={`btn sm ghost ${showEnded ? 'on' : ''}`} onClick={() => setShowEnded(!showEnded)}>{showEnded ? t('nur offene', 'open only') : t(`+ ${ended} beendete`, `+ ${ended} ended`)}</button>}
      </div>
      {error && <div className="empty err">{error}</div>}
      {!shown.length && !error && <div className="empty">{loaded ? t('Derzeit keine Auffälligkeiten. Die Detektoren prüfen laufend; Methoden unter „Detektoren“.', 'No anomalies at the moment. Detectors run continuously; methods under "Detectors".') : <span className="spin" style={{ display: 'inline-block' }} />}</div>}
      {shown.map((a) => {
        const col = ANOM_COLOR[a.category] ?? 'var(--text-3)';
        const isOpen = open === a.id;
        return (
          <div key={a.id} style={{ opacity: a.active ? 1 : 0.62 }}>
            <div className="evt" onClick={() => { setOpen(isOpen ? null : a.id); if (!isOpen && a.lat != null && a.lon != null) engineOrNull()?.flyTo({ lon: a.lon, lat: a.lat, height: 2_200_000, duration: 1.6 }); }}>
              <div className="bar" style={{ background: col }} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="ti">{lang === 'de' ? a.title : a.titleEn ?? a.title}</div>
                <div className="me">
                  <span style={{ color: col }}>{t(...(CAT_LABEL[a.category] ?? [a.category, a.category]))}</span>
                  {' · '}{lang === 'de' ? a.region : a.regionEn ?? a.region}
                  {' · '}{a.deviation ? (lang === 'de' ? a.deviation.de : a.deviation.en) : ''}
                  {' · '}{a.active ? t('Stand ', 'as of ') + age(a.ts) : t('beendet', 'ended')}
                </div>
              </div>
              <div title={t('Relevanz', 'Relevance') + ` ${nv(a.relevance)}`} style={{ width: 34, flex: 'none', alignSelf: 'center' }}>
                <div style={{ height: 3, background: 'var(--line)', borderRadius: 1 }}><div style={{ height: 3, width: `${Math.round(a.relevance * 100)}%`, background: col, borderRadius: 1 }} /></div>
              </div>
              {isOpen ? <ChevronDown size={12} className="dim" /> : <ChevronRight size={12} className="dim" />}
            </div>
            {isOpen && <Detail a={a} />}
          </div>
        );
      })}
    </>
  );
}

export function DetectorList() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const { detectors, busy } = useAnomalies();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <div className="sec row" style={{ padding: 6, gap: 6 }}>
        <span className="dim grow" style={{ fontSize: 11 }}>{t('Jeder Detektor vergleicht aktuelle Werte mit einer dokumentierten Vergleichsbasis. Keine Ursachenzuschreibung.', 'Each detector compares current values with a documented reference. No attribution of causes.')}</span>
        <button className="btn sm" disabled={!!busy} onClick={() => runDetectors()}>{busy === '*' ? <span className="spin" /> : <RefreshCw size={11} />}{t('Alle prüfen', 'Run all')}</button>
      </div>
      {detectors.map((d) => (
        <div key={d.id} className="sec" style={{ borderBottom: '1px solid var(--line)', padding: '6px var(--pad)' }}>
          <div className="row" style={{ gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, flex: 'none', background: d.ok == null ? 'var(--text-3)' : d.ok ? 'var(--ok, #5fbf6b)' : 'var(--danger)' }} />
            <a className="grow ell" style={{ cursor: 'pointer', color: 'var(--text)' }} onClick={() => setOpen(open === d.id ? null : d.id)}>{lang === 'de' ? d.name.de : d.name.en}</a>
            <span className="mono dim" style={{ fontSize: 10 }}>{d.lastRun ? age(d.lastRun) : t('noch nicht gelaufen', 'not run yet')} · {t('alle', 'every')} {dur(d.everyMs)} · {d.found}</span>
            <button className="btn sm icon ghost" title={t('Jetzt prüfen', 'Run now')} disabled={!!busy} onClick={() => runDetectors(d.id)}>{busy === d.id ? <span className="spin" /> : <RefreshCw size={11} />}</button>
          </div>
          {d.error && <div className="err" style={{ fontSize: 11, marginTop: 3 }}>{d.error}</div>}
          {d.notes.map((n, i) => <div key={i} className="dim" style={{ fontSize: 11, marginTop: 2 }}>{n}</div>)}
          {open === d.id && <div style={{ fontSize: 11, marginTop: 4, lineHeight: 1.45 }}>{lang === 'de' ? d.method.de : d.method.en}<div className="dim mono" style={{ fontSize: 10, marginTop: 3 }}>{t('Datensätze', 'Datasets')}: {d.datasets.join(', ')}</div></div>}
        </div>
      ))}
    </>
  );
}
