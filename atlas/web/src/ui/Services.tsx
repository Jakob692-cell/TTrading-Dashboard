// Settings section "Dienste und Zugangsdaten": optional keys, contacts and own service addresses that the server
// actually reads (server/core/config.mjs and the adapters' `config` declarations). Values stay on this computer
// (var/config.json); secrets come back from the server only masked. ORION's settings live in the ORION window.
import { useEffect, useState } from 'react';
import { ExternalLink, Save, Trash2 } from 'lucide-react';
import { useStore, useT } from '../app/store';
import { getJson, sendJson } from '../app/api';

interface Entry { value: string; set: boolean; isDefault: boolean; secret: boolean; label: string; labelEn: string | null; url: string | null; group: string | null }

export function ServicesSection() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const [list, setList] = useState<Record<string, Entry> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => getJson<{ settings: Record<string, Entry> }>('/api/settings').then((r) => { setList(r.settings); setErr(null); }, (e) => setErr(String(e?.message ?? e)));
  useEffect(() => { load(); }, []);

  const save = async (key: string, value: string | null) => {
    setBusy(key);
    try {
      const r = await sendJson<{ settings: Record<string, Entry> }>('POST', '/api/settings', { [key]: value });
      setList(r.settings); setDraft((d) => ({ ...d, [key]: '' }));
      useStore.getState().toast(value === null ? t('Eintrag entfernt', 'Entry removed') : t('Gespeichert – gilt ab dem nächsten Abruf', 'Saved – applies from the next request'));
    } catch (e: any) { useStore.getState().toast(t('Speichern fehlgeschlagen: ', 'Saving failed: ') + String(e?.message ?? e), 'err'); }
    setBusy(null);
  };

  const keys = Object.keys(list ?? {}).filter((k) => list![k].group !== 'orion').sort();
  return (
    <div className="sec">
      <div className="lbl sec-h">{t('Dienste und Zugangsdaten (optional)', 'Services and credentials (optional)')}</div>
      <div className="dim2" style={{ fontSize: 11, lineHeight: 1.5, marginBottom: 6 }}>
        {t('Nichts davon ist nötig. Einträge bleiben auf diesem Rechner und gehen nur an den jeweiligen Dienst. Hinterlegte Schlüssel werden nur verdeckt angezeigt. ORION wird im ORION-Fenster eingerichtet (Zahnrad).',
          'None of this is required. Entries stay on this computer and go only to the respective service. Stored keys are only shown masked. ORION is set up in the ORION window (gear).')}
      </div>
      {err && <div style={{ fontSize: 11, color: 'var(--danger)' }}>{t('Einstellungen nicht abrufbar: ', 'Settings not available: ')}{err}</div>}
      {!list && !err && <span className="spin" style={{ display: 'inline-block' }} />}
      {keys.map((k) => {
        const e = list![k], d = draft[k] ?? '';
        return (
          <div key={k} className="svc">
            <div className="svc-h">
              <span className="svc-l">{lang === 'en' && e.labelEn ? e.labelEn : e.label}</span>
              {e.url && <a href={e.url} target="_blank" rel="noreferrer" title={t('Anleitung bzw. Bezugsquelle', 'Instructions or where to get it')}><ExternalLink size={11} /></a>}
            </div>
            <div className="svc-s mono">
              {e.set ? <><b style={{ color: 'var(--ok)' }}>{t('eingetragen', 'set')}</b> · {e.value}</> : e.isDefault ? <>{t('Standard', 'default')}: {e.value}</> : <span className="dim2">{t('nicht eingetragen', 'not set')}</span>}
              <span className="dim2"> · {k}</span>
            </div>
            <div className="row" style={{ gap: 4 }}>
              <input className="inp grow" type={e.secret ? 'password' : 'text'} autoComplete="off" spellCheck={false} placeholder={e.set ? t('neuen Wert eingeben', 'enter a new value') : t('Wert eingeben', 'enter a value')} value={d}
                onChange={(x) => setDraft((o) => ({ ...o, [k]: x.target.value }))} onKeyDown={(x) => { if (x.key === 'Enter' && d.trim()) save(k, d.trim()); }} />
              <button className="btn icon sm" disabled={!d.trim() || busy === k} title={t('Speichern', 'Save')} onClick={() => save(k, d.trim())}><Save size={12} /></button>
              <button className="btn icon sm" disabled={!e.set || busy === k} title={t('Eintrag entfernen', 'Remove entry')} onClick={() => save(k, null)}><Trash2 size={12} /></button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
