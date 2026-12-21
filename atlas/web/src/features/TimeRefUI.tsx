// Time line additions of the Time Machine (spec §7): bands that show where the active layers have measured,
// reconstructed, estimated, forecast or computed data, and a panel that says for every active layer what it shows at
// the chosen instant – including the layers that do not follow the time line at all.
import { X } from 'lucide-react';
import { useStore, useT } from '../app/store';
import type { TimeKind } from '../app/types';
import { age, utcDateTime } from '../app/format';
import { StatusChip } from '../ui/LayerPanel';
import { BAND_KINDS, KIND_DEF, KIND_LABEL, KIND_ORDER, atLabel, bandSegments, matchesCursor, type RefRow } from './timeRef';

export function KindChip({ k }: { k: TimeKind }) {
  const lang = useStore((s) => s.lang);
  return <span className={`chip tk tk-${k}`} data-tk={k}>{KIND_LABEL[k][lang === 'de' ? 0 : 1]}</span>;
}

/** thin bands under the time axis, one row per kind present among the layers that follow the time line */
export function TimeBands({ rows, a, b }: { rows: RefRow[]; a: number; b: number }) {
  const lang = useStore((s) => s.lang);
  const bands = BAND_KINDS.map((k) => ({ k, segs: bandSegments(rows, k, a, b) })).filter((x) => x.segs.length);
  if (!bands.length) return null;
  const pitch = Math.min(2.5, 7.5 / bands.length);
  const title = (id: string) => rows.find((r) => r.spec.id === id)?.spec.title[lang] ?? id;
  const unitOf = (ids: string[]) => rows.find((r) => r.spec.id === ids[0])?.ref.unit ?? 'minute';
  return (
    <>
      {bands.map((bd, i) => (
        <div key={bd.k} className={`tl-band k-${bd.k}`} data-tk={bd.k} style={{ top: 12 + i * pitch, height: Math.max(1, pitch - 0.5) }}>
          {bd.segs.map((s, j) => (
            <div key={j} className="tl-seg" style={{ left: `${((s.a - a) / (b - a)) * 100}%`, width: `${Math.max(0.15, ((s.b - s.a) / (b - a)) * 100)}%` }}
              title={`${KIND_LABEL[bd.k][lang === 'de' ? 0 : 1].toUpperCase()} · ${atLabel(s.a, unitOf(s.layers))} – ${atLabel(s.b, unitOf(s.layers))}\n${s.layers.map(title).join('\n')}`} />
          ))}
        </div>
      ))}
    </>
  );
}

/** compact summary next to the time readout: how many active layers show which kind of data */
export function TimeRefButton({ rows, live, open, onToggle }: { rows: RefRow[]; live: boolean; open: boolean; onToggle: () => void }) {
  const t = useT();
  const counts = KIND_ORDER.map((k) => [k, rows.filter((r) => r.kind === k).length] as const).filter(([, n]) => n > 0);
  const fixed = rows.filter((r) => r.kind === 'CURRENT').length;
  return (
    <button className={`tl-refbtn ${open ? 'on' : ''}`} onClick={onToggle} data-testid="timeref-btn"
      title={t('Zeitbezug der aktiven Ebenen: gemessen, rekonstruiert, geschätzt, Prognose, berechnet oder aktueller Stand', 'Time reference of the active layers: measured, reconstructed, estimated, forecast, computed or current state')}>
      <span className="lbl">{t('Zeitbezug', 'Time ref.')}</span>
      {counts.length ? counts.map(([k, n]) => <span key={k} className={`tk-n tk-${k}`} data-tk={k}>{n}</span>) : <span className="dim2">–</span>}
      {!live && fixed > 0 && <span className="tl-fixed" data-testid="timeref-fixed">{t(`${fixed} ohne Zeitbezug`, `${fixed} not time-bound`)}</span>}
    </button>
  );
}

export function TimeRefPanel({ rows, cur, live, onClose }: { rows: RefRow[]; cur: number; live: boolean; onClose: () => void }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const L = lang === 'de' ? 0 : 1;
  const present = KIND_ORDER.filter((k) => rows.some((r) => r.kind === k));
  const detail = (r: RefRow): { text: string; warn?: boolean } => {
    const { ref, rt } = r;
    if (r.kind === 'USER') return { text: t('eigene Datei – Zeitbezug laut Datei, folgt der Zeitleiste nicht', 'own file – time reference as in the file, does not follow the time line') };
    if (ref.follows === 'no') {
      const when = rt?.dataTime ? utcDateTime(rt.dataTime) : rt?.updated ? t(`abgerufen ${age(rt.updated)}`, `fetched ${age(rt.updated)}`) : '–';
      return { text: t(`folgt der Zeitleiste nicht – Datenstand ${when}`, `does not follow the time line – data time ${when}`), warn: !live };
    }
    if (ref.follows === 'computed') return { text: live ? t('für die Gegenwart berechnet', 'computed for the present') : t(`berechnet für ${atLabel(cur, 'minute')}`, `computed for ${atLabel(cur, 'minute')}`) };
    const span = ref.spans?.length ? `${atLabel(Math.min(...ref.spans.map((s) => s.a)), ref.unit)} – ${atLabel(Math.max(...ref.spans.map((s) => s.b)), ref.unit)}` : null;
    const cov = span ? t(` · vorhanden ${span}`, ` · available ${span}`) : '';
    if (ref.at === null || ref.at === undefined) {
      return { text: t(`für diesen Zeitpunkt keine Daten${cov}`, `no data for this instant${cov}`), warn: true };
    }
    const at = atLabel(ref.at, ref.unit);
    if (r.spec.timeField) {
      if (live) return { text: t(`alle Einträge; jüngster ${at}${cov}`, `all entries; newest ${at}${cov}`) };
      // cursor more than a day after the newest entry the layer has at all: nothing exists for the chosen instant
      const end = ref.spans?.length ? Math.max(...ref.spans.map((s) => s.b)) : ref.at;
      if (cur > end + 864e5) return { text: t(`Einträge bis zum gewählten Zeitpunkt; jüngster ${at}, danach keine Daten (gewählt ${atLabel(cur, ref.unit)})${cov}`, `entries up to the chosen instant; newest ${at}, no data after it (chosen ${atLabel(cur, ref.unit)})${cov}`), warn: true };
      return { text: t(`Einträge bis zum gewählten Zeitpunkt; jüngster ${at}${cov}`, `entries up to the chosen instant; newest ${at}${cov}`) };
    }
    if (live) {
      const from = ref.from ? `${atLabel(ref.from, ref.unit)}–` : '';
      return { text: ref.from ? t(`jüngster Wert je Land: ${from}${at}${cov}`, `latest value per country: ${from}${at}${cov}`) : t(`jüngster Stand: ${at}${cov}`, `latest state: ${at}${cov}`) };
    }
    if (matchesCursor(ref, cur)) return { text: t(`Daten von ${at}${cov}`, `data of ${at}${cov}`) };
    return { text: t(`nächster verfügbarer Stand: ${at} (gewählt ${atLabel(cur, ref.unit)})${cov}`, `nearest available state: ${at} (chosen ${atLabel(cur, ref.unit)})${cov}`), warn: true };
  };
  return (
    <div className="tl-pop" role="dialog" aria-label={t('Zeitbezug der aktiven Ebenen', 'Time reference of the active layers')} data-testid="timeref-panel">
      <div className="tl-pop-h">
        <b>{t('Zeitbezug der aktiven Ebenen', 'Time reference of the active layers')}</b>
        <span className="mono dim2">{live ? t('Gegenwart', 'present') : atLabel(cur, 'minute')}</span>
        <span className="grow" />
        <button className="btn icon" onClick={onClose} aria-label={t('Schließen', 'Close')}><X size={12} /></button>
      </div>
      {!rows.length && <div className="empty">{t('Keine Ebene aktiv.', 'No layer active.')}</div>}
      <div className="tl-pop-list">
        {rows.map((r) => {
          const d = detail(r);
          return (
            <div key={r.spec.id} className="tl-pop-row" data-layer={r.spec.id} data-tk={r.kind}>
              <KindChip k={r.kind} />
              <div style={{ minWidth: 0 }}>
                <div className="ell">{r.spec.title[lang]}</div>
                <div className={d.warn ? 'tl-pop-d warn' : 'tl-pop-d'}>{d.text}{r.kind === 'CURRENT' && r.rt?.status && <> <StatusChip status={r.rt.status} /></>}</div>
              </div>
            </div>
          );
        })}
      </div>
      {present.length > 0 && (
        <div className="tl-pop-legend">
          {present.map((k) => <div key={k}><KindChip k={k} /><span>{KIND_DEF[k][L]}</span></div>)}
        </div>
      )}
    </div>
  );
}
