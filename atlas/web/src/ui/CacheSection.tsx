// Settings section "Zwischenspeicher": the copies the local server keeps of every source answer (server/api/cache.mjs).
// They make ATLAS usable while a source is down (last state, marked OFFLINE, with its data time) and spare the sources
// repeated requests. The section lists them per dataset and clears them – one dataset or all. Detected findings,
// research entries, documents, investigations and settings live elsewhere and are never touched.
import { useEffect, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { useStore, useT } from '../app/store';
import { getJson, sendJson } from '../app/api';
import { age, num } from '../app/format';

interface Row { dataset: string; title: string | null; sourceName: string | null; known: boolean; staleOkDays: number | null; entries: number; bytes: number; oldest: number | null; newest: number | null; memEntries: number; memBytes: number }
interface Total { entries: number; bytes: number; memEntries: number; memBytes: number; dbFileBytes: number; datasetsDefined: number }

export const bytes = (n: number) => (n >= 1e9 ? `${num(n / 1e9, 2)} GB` : n >= 1e6 ? `${num(n / 1e6, 1)} MB` : n >= 1e3 ? `${num(n / 1e3, 0)} kB` : `${num(n, 0)} B`);
const SHOW = 12;

export function CacheSection() {
  const t = useT();
  const [data, setData] = useState<{ datasets: Row[]; total: Total } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [all, setAll] = useState(false);

  const load = () => getJson<{ datasets: Row[]; total: Total }>('/api/cache').then((r) => { setData(r); setErr(null); }, (e) => setErr(String(e?.message ?? e)));
  useEffect(() => { load(); }, []);

  const clear = async (row: Row | null) => {
    const name = row ? row.title ?? row.dataset : null;
    const ask = row
      ? t(`Gespeicherte Kopien von „${name}“ löschen?\n\nDer nächste Abruf fragt die Quelle neu. Ist sie dann nicht erreichbar, gibt es für diesen Datensatz keinen letzten Stand mehr.`,
          `Delete the stored copies of “${name}”?\n\nThe next request asks the source again. If it is unreachable then, this dataset has no last state any more.`)
      : t('Alle gespeicherten Kopien löschen?\n\nJede Quelle wird beim nächsten Abruf neu gefragt – auch die Länderkennzahlen (der erste Abruf bei der Weltbank kann einige Minuten dauern) und die historischen Abfragen, mit denen die Event Engine vergleicht. Ausgefallene Quellen haben danach keinen letzten Stand mehr, bis sie wieder antworten.\n\nErhalten bleiben: erkannte Befunde, Recherche-Einträge und Dokumente, Untersuchungen, Einstellungen.',
          'Delete all stored copies?\n\nEvery source is asked again on the next request – including the country indicators (the first World Bank request can take a few minutes) and the historical queries the Event Engine compares against. Sources that are down have no last state until they answer again.\n\nKept: detected findings, research entries and documents, investigations, settings.');
    if (!window.confirm(ask)) return;
    setBusy(row?.dataset ?? '*');
    try {
      const r = await sendJson<{ removed: number; bytes: number; memRemoved: number; dbBytesAfter?: number }>('DELETE', row ? `/api/cache/${encodeURIComponent(row.dataset)}` : '/api/cache');
      useStore.getState().toast(row
        ? t(`„${name}“: ${num(r.removed)} gespeicherte Antworten (${bytes(r.bytes)}) gelöscht.`, `“${name}”: ${num(r.removed)} stored answers (${bytes(r.bytes)}) deleted.`)
        : t(`${num(r.removed)} gespeicherte Antworten (${bytes(r.bytes)}) gelöscht; Datenbankdatei jetzt ${bytes(r.dbBytesAfter ?? 0)}.`, `${num(r.removed)} stored answers (${bytes(r.bytes)}) deleted; database file now ${bytes(r.dbBytesAfter ?? 0)}.`));
      await load();
    } catch (e: any) { useStore.getState().toast(t('Löschen fehlgeschlagen: ', 'Deleting failed: ') + String(e?.message ?? e), 'err'); }
    setBusy(null);
  };

  const rows = data?.datasets ?? [];
  const shown = all ? rows : rows.slice(0, SHOW);
  return (
    <div className="sec cache-sec">
      <div className="row" style={{ gap: 6 }}>
        <div className="lbl sec-h grow">{t('Zwischenspeicher (Offline-Kopien)', 'Cache (offline copies)')}</div>
        <button className="btn ghost icon sm" onClick={load} title={t('Neu einlesen', 'Reload')}><RefreshCw size={12} /></button>
      </div>
      <div className="dim2" style={{ fontSize: 11, lineHeight: 1.5, marginBottom: 6 }}>
        {t('ATLAS speichert die letzte gültige Antwort jeder Quelle auf diesem Rechner. Fällt eine Quelle aus, erscheint diese Kopie mit Status OFFLINE und ihrem Datenstand – nie als aktuell. Löschen entfernt nur die Kopien; der nächste Abruf fragt die Quelle neu.',
          'ATLAS keeps the last valid answer of every source on this computer. When a source is down, that copy appears with status OFFLINE and its data time – never as current. Deleting removes the copies only; the next request asks the source again.')}
      </div>
      {err && <div style={{ fontSize: 11, color: 'var(--danger)' }}>{t('Zwischenspeicher nicht abrufbar: ', 'Cache not available: ')}{err}</div>}
      {data && (
        <>
          <div className="mono dim" style={{ fontSize: 10.5, marginBottom: 6 }} data-cache-total>
            {t(`${num(rows.length)} Datensätze · ${num(data.total.entries)} gespeicherte Antworten · ${bytes(data.total.bytes)} · Datenbankdatei ${bytes(data.total.dbFileBytes)} · im Arbeitsspeicher ${num(data.total.memEntries)} (${bytes(data.total.memBytes)})`,
              `${num(rows.length)} datasets · ${num(data.total.entries)} stored answers · ${bytes(data.total.bytes)} · database file ${bytes(data.total.dbFileBytes)} · in memory ${num(data.total.memEntries)} (${bytes(data.total.memBytes)})`)}
          </div>
          {!rows.length && <div className="dim2" style={{ fontSize: 11 }}>{t('Noch nichts gespeichert.', 'Nothing stored yet.')}</div>}
          {shown.map((r) => (
            <div key={r.dataset} className="cache-row" data-cache={r.dataset}>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="ell" title={r.title ? `${r.title} (${r.dataset})` : r.dataset}>{r.title ?? r.dataset}{!r.known && <span className="dim2"> · {t('nicht mehr im Katalog', 'no longer in the catalogue')}</span>}</div>
                <div className="mono dim2" style={{ fontSize: 10, lineHeight: 1.35 }}>
                  {r.sourceName ? `${r.sourceName} · ` : ''}{num(r.entries)} {r.entries === 1 ? t('Antwort', 'answer') : t('Antworten', 'answers')} · {bytes(r.bytes + (r.entries ? 0 : r.memBytes))}
                  {r.newest ? ` · ${t('neueste', 'newest')} ${age(r.newest)}` : ''}{r.oldest && r.entries > 1 ? ` · ${t('älteste', 'oldest')} ${age(r.oldest)}` : ''}
                  {r.staleOkDays ? ` · ${t(`gilt bei Ausfall bis ${r.staleOkDays} Tage`, `used during outages up to ${r.staleOkDays} days`)}` : ''}
                </div>
              </div>
              <button className="btn ghost icon sm" disabled={!!busy} onClick={() => clear(r)} title={t(`Kopien von „${r.title ?? r.dataset}“ löschen`, `Delete the copies of “${r.title ?? r.dataset}”`)}><Trash2 size={12} /></button>
            </div>
          ))}
          <div className="row" style={{ gap: 6, marginTop: 6 }}>
            {rows.length > SHOW && <button className="btn sm ghost" onClick={() => setAll(!all)}>{all ? t('Weniger zeigen', 'Show fewer') : t(`Alle ${num(rows.length)} zeigen`, `Show all ${num(rows.length)}`)}</button>}
            <span className="grow" />
            {rows.length > 0 && <button className="btn sm" disabled={!!busy} onClick={() => clear(null)} data-cache-clear-all><Trash2 size={11} />{t('Alles löschen', 'Delete all')}</button>}
          </div>
        </>
      )}
    </div>
  );
}
