// Research window: search across the local store and the connected public sources, dossiers with full
// provenance, relationship graph, research projects, change log and the register of connected sources.
// Everything shown here was read from a named source by the local server; nothing is generated in the browser.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, Bell, Crosshair, ExternalLink, Eye, FileText, FolderPlus, Link2, Plus, Printer, RefreshCw, Search, Share2, Trash2, X } from 'lucide-react';
import { getJson, sendJson, ApiError } from '../app/api';
import { useStore, useT, tr } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { Win } from '../ui/Win';
import { Graph } from './Graph';
import { DocsTab, useDocs } from './Docs';
import { openReport } from './report';
import { ensurePins } from './pins';
import { useIntel, type Brief, type Connector, type Dossier, type Fact, type Hit, type Rel, type Tab } from './state';
import { NOTICE, TYPE_COLOR, VERIF, XREF_LABEL, propLabel, relLabel, typeLabel, verifLabel } from './vocab';

const day = (ms?: number | null) => (ms ? new Date(ms).toISOString().slice(0, 10) : '–');
const stamp = (ms?: number | null) => (ms ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '–');
const fail = (e: any) => useStore.getState().toast(e instanceof ApiError ? e.message : tr('Lokaler Server nicht erreichbar', 'Local server unreachable'), 'err');
const isUrl = (v: string) => /^https?:\/\//.test(v);
const fmtValue = (f: { value: string; unit?: string | null }) => {
  const n = Number(f.value);
  if (f.unit && f.value !== '' && Number.isFinite(n) && !/^\d{4}-\d{2}/.test(f.value)) return n.toLocaleString(useStore.getState().lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: 2 });
  return f.value;
};

function TypeChip({ type }: { type: string }) { return <span className="chip" style={{ color: TYPE_COLOR[type] ?? 'var(--text-3)' }}>{typeLabel(type)}</span>; }
function VerifChip({ v }: { v: string }) {
  const t = useT();
  const tip = v === 'belegt' ? t('aus einem amtlichen oder primären Register', 'from an official or primary register') : v === 'berichtet' ? t('von einer Sekundärquelle mit Beleg berichtet', 'reported by a secondary source with a reference') : t('ohne Beleg in der Quelle – nicht bestätigt', 'no reference in the source – not confirmed');
  return <span className="chip" title={tip} style={{ color: VERIF[v]?.[2] ?? 'var(--text-3)', borderStyle: v === 'belegt' ? 'solid' : v === 'berichtet' ? 'dashed' : 'dotted' }}>{verifLabel(v)}</span>;
}
function SrcLink({ url, children }: { url?: string | null; children: ReactNode }) {
  return url ? <a href={url} target="_blank" rel="noreferrer" className="acc" style={{ textDecoration: 'none' }}>{children} <ExternalLink size={9} style={{ verticalAlign: -1 }} /></a> : <>{children}</>;
}
const srcName = (id: string, list: Connector[]) => (id === 'user' ? tr('eigene Anmerkung', 'own note') : list.find((c) => c.id === id)?.name ?? id);
/** short form for table cells: "GLEIF – Global LEI Index (…)" → "GLEIF" */
const srcShort = (id: string, list: Connector[]) => srcName(id, list).split(/ [–-] | \(/)[0];

export function IntelWin() {
  const t = useT();
  const tab = useIntel((s) => s.tab), error = useIntel((s) => s.error), stats = useIntel((s) => s.stats), dossier = useIntel((s) => s.dossier);
  const open = useStore((s) => s.wins.workspace?.open);
  useEffect(() => { if (open) { useIntel.getState().init(); ensurePins(engineOrNull()); } }, [open]);
  const tabs: [Tab, string][] = [['search', t('Suche', 'Search')], ['dossier', t('Dossier', 'Dossier')], ['graph', t('Beziehungen', 'Relations')], ['docs', t('Dokumente', 'Documents')], ['project', t('Projekte', 'Projects')], ['changes', t('Änderungen', 'Changes')], ['sources', t('Quellen', 'Sources')]];
  return (
    <Win id="workspace" title={t('Recherche', 'Research')} count={stats?.entities ? stats.entities : undefined} minW={560} minH={380} className="fill">
      <div className="win-tabs">{tabs.map(([id, label]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => { useIntel.getState().set({ tab: id }); if (id === 'graph' && !useIntel.getState().graph && dossier) useIntel.getState().loadGraph([dossier.entity.id]); }}>{label}</button>)}</div>
      {error && <div className="err" style={{ margin: 8 }}>{error}</div>}
      <div style={{ flex: 1, minHeight: 0, overflow: tab === 'graph' || tab === 'docs' ? 'hidden' : 'auto', display: 'flex', flexDirection: 'column' }}>
        {tab === 'search' && <SearchTab />}
        {tab === 'dossier' && <DossierTab />}
        {tab === 'graph' && <Graph />}
        {tab === 'docs' && <DocsTab />}
        {tab === 'project' && <ProjectTab />}
        {tab === 'changes' && <ChangesTab />}
        {tab === 'sources' && <SourcesTab />}
      </div>
    </Win>
  );
}

// ---- search --------------------------------------------------------------------------------------------------------
function SearchTab() {
  const t = useT();
  const q = useIntel((s) => s.q), types = useIntel((s) => s.types), busy = useIntel((s) => s.busy), result = useIntel((s) => s.result), pending = useIntel((s) => s.pending), connectors = useIntel((s) => s.connectors), meta = useIntel((s) => s.meta);
  const I = useIntel.getState();
  const live = connectors.filter((c) => c.access === 'api' && c.search), ready = live.filter((c) => c.ready);
  return (
    <>
      <div className="sec">
        <div className="row">
          <Search size={14} className="dim" />
          <input className="inp grow" autoFocus placeholder={t('Name, LEI, Registernummer, Organisation, Ort …', 'Name, LEI, register number, organisation, place …')} value={q} onChange={(e) => I.set({ q: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && I.search()} />
          <select className="inp" value={types} onChange={(e) => I.set({ types: e.target.value })} style={{ maxWidth: 200 }}>
            <option value="">{t('alle Arten', 'all kinds')}</option>
            {(meta?.types ?? []).map((x) => <option key={x} value={x}>{typeLabel(x)}</option>)}
          </select>
          <button className="btn primary" disabled={busy === 'search' || q.trim().length < 2} onClick={() => I.search()}>{busy === 'search' ? <span className="spin" /> : t('Suchen', 'Search')}</button>
        </div>
        <div className="dim2" style={{ fontSize: 11, marginTop: 6, lineHeight: 1.5 }}>
          {t('Durchsucht den eigenen Bestand und fragt die angebundenen öffentlichen Quellen direkt ab', 'Searches the local store and queries the connected public sources directly')}
          {live.length ? ` (${ready.map((c) => c.name).join(', ')}${ready.length < live.length ? t(`; ${live.length - ready.length} weitere noch nicht eingerichtet`, `; ${live.length - ready.length} more not set up yet`) : ''})` : ''}.
          {' '}{t('Treffer werden erst mit „Übernehmen" gespeichert.', 'Hits are stored only when you choose "Import".')}
        </div>
      </div>
      {!result && busy !== 'search' && <div className="empty">{t('Unternehmen, Organisationen, Behörden, öffentliche Amtsträger, Gebäude und Orte lassen sich nach Namen oder Kennung suchen. Gleichnamige Einträge werden nie automatisch zusammengeführt.', 'Companies, organisations, authorities, public office-holders, buildings and places can be searched by name or identifier. Entries that merely share a name are never merged automatically.')}</div>}
      {busy === 'search' && !result && <div className="empty"><span className="spin" /></div>}
      {result && (
        <>
          <div className="sec" style={{ padding: 0 }}>
            <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{t('Im eigenen Bestand', 'In the local store')}</span><span className="dim mono">{result.local.length}</span></div>
            {result.local.length === 0 && <div className="dim" style={{ padding: '0 10px 9px', fontSize: 11.5 }}>{t('Noch kein gespeicherter Eintrag passt.', 'No stored entry matches yet.')}</div>}
            {result.local.map((e) => <LocalRow key={e.id} e={e} />)}
          </div>
          {result.remote.map((g) => (
            <div className="sec" style={{ padding: 0 }} key={g.source}>
              <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{srcName(g.source, connectors)}</span><span className="dim mono">{g.hits.length}</span><span className="grow" /><span className="dim2" style={{ fontSize: 10.5 }}>{connectors.find((c) => c.id === g.source)?.license}</span></div>
              {g.error && <div className="err" style={{ margin: '0 10px 8px' }}>{t('Quelle derzeit nicht abrufbar', 'Source currently unavailable')}: {g.error}</div>}
              {!g.error && g.hits.length === 0 && <div className="dim" style={{ padding: '0 10px 9px', fontSize: 11.5 }}>{t('Kein Treffer bei dieser Quelle.', 'No hit at this source.')}</div>}
              {g.hits.map((h) => <HitRow key={h.ref.scheme + h.ref.value} h={h} />)}
            </div>
          ))}
          {pending.map((id) => (
            <div className="sec" style={{ padding: 0 }} key={'p-' + id}>
              <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{srcName(id, connectors)}</span><span className="grow" /><span className="spin" /></div>
              <div className="dim2" style={{ padding: '0 10px 9px', fontSize: 11 }}>{t('Abfrage läuft …', 'Query running …')}{id === 'abgeordnetenwatch' ? t(' (die Quelle erlaubt nur eine Anfrage je Sekunde)', ' (the source allows only one request per second)') : ''}</div>
            </div>
          ))}
          {result.links.length > 0 && (
            <div className="sec">
              <div className="sec-h"><span className="lbl acc">{t('Direkt bei der Quelle nachschlagen', 'Look up directly at the source')}</span></div>
              <div className="dim2" style={{ fontSize: 11, marginBottom: 6 }}>{t('Diese Register erlauben keine automatisierte Abfrage oder bieten keine offene Schnittstelle. ATLAS öffnet deshalb nur die Suche der Quelle selbst.', 'These registers do not permit automated queries or offer no open interface. ATLAS therefore only opens the source\'s own search.')}</div>
              {result.links.map((l, i) => (
                <div className="row" key={i} style={{ padding: '3px 0', fontSize: 12 }}>
                  <Link2 size={11} className="dim" /><a href={l.url} target="_blank" rel="noreferrer" className="acc ell" style={{ textDecoration: 'none' }}>{l.label}</a>
                  {l.note && <span className="dim2 ell" style={{ fontSize: 10.5 }}>{l.note}</span>}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
function LocalRow({ e }: { e: Brief & { via?: string } }) {
  const t = useT();
  return (
    <div className="evt" onClick={() => useIntel.getState().open(e.id)}>
      <div className="bar" style={{ background: TYPE_COLOR[e.type] }} />
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="ti ell">{e.name}{e.stub && <span className="dim2" style={{ fontSize: 10.5, marginLeft: 6 }}>{t('nur Verweis', 'reference only')}</span>}</div>
        <div className="me ell">{typeLabel(e.type)}{e.country ? ` · ${e.country}` : ''}{e.descr ? ` · ${e.descr}` : ''}{e.via && e.via.startsWith('Kennung') ? ` · ${e.via}` : ''}</div>
      </div>
    </div>
  );
}
function HitRow({ h }: { h: Hit }) {
  const t = useT();
  const busy = useIntel((s) => s.busy);
  return (
    <div className="evt" style={{ cursor: 'default', alignItems: 'center' }}>
      <div className="bar" style={{ background: TYPE_COLOR[h.type], alignSelf: 'stretch' }} />
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="ti ell">{h.name}</div>
        <div className="me ell">{typeLabel(h.type)}{h.country ? ` · ${h.country}` : ''}{h.subtitle ? ` · ${h.subtitle}` : ''} · {XREF_LABEL[h.ref.scheme] ?? h.ref.scheme} {h.ref.value}</div>
      </div>
      <a className="btn sm ghost icon" href={h.url} target="_blank" rel="noreferrer" title={t('Eintrag bei der Quelle öffnen', 'Open the entry at the source')}><ExternalLink size={12} /></a>
      <button className="btn sm" disabled={busy === 'import'} onClick={() => useIntel.getState().openHit(h)}>{h.id ? t('Öffnen', 'Open') : t('Übernehmen', 'Import')}</button>
    </div>
  );
}

// ---- dossier -------------------------------------------------------------------------------------------------------
function DossierTab() {
  const t = useT();
  const d = useIntel((s) => s.dossier), busy = useIntel((s) => s.busy), history = useIntel((s) => s.history), connectors = useIntel((s) => s.connectors);
  const I = useIntel.getState();
  if (!d) return <div className="empty">{busy === 'entity' || busy === 'import' ? <span className="spin" /> : t('Noch kein Eintrag geöffnet. Über die Suche einen Eintrag wählen oder übernehmen.', 'No entry open yet. Choose or import an entry via the search.')}</div>;
  const e = d.entity, person = e.type === 'person';
  const hasPos = typeof e.lat === 'number' && typeof e.lon === 'number';
  const expandable = connectors.filter((c) => c.access === 'api' && c.ready && c.expand.length && d.xrefs.some((x) => c.schemes.includes(x.scheme)));
  const remove = async () => {
    if (!window.confirm(t(`„${e.name}" mit allen gespeicherten Angaben und Beziehungen aus dem eigenen Bestand löschen?`, `Delete "${e.name}" with all stored statements and relations from the local store?`))) return;
    try { await sendJson('DELETE', `/api/osint/entity/${e.id}`); I.set({ dossier: null, entityId: null, tab: 'search' }); useStore.getState().toast(t('Eintrag gelöscht.', 'Entry deleted.')); I.init(); } catch (err) { fail(err); }
  };
  const watch = async () => { try { const r = await sendJson('POST', '/api/osint/watches', { ref: e.id }); useStore.getState().toast(r.duplicate ? t('Wird bereits beobachtet.', 'Already being watched.') : t('Beobachtung angelegt – Änderungen werden täglich geprüft.', 'Watch created – changes are checked daily.')); } catch (err) { fail(err); } };
  return (
    <>
      <div className="sec">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          {history.length > 0 && <button className="btn sm ghost icon" title={t('Zurück', 'Back')} onClick={() => I.back()}><ArrowLeft size={13} /></button>}
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="row" style={{ gap: 6, marginBottom: 4, flexWrap: 'wrap' }}><TypeChip type={e.type} />{e.country && <span className="mono dim">{e.country}</span>}{e.stub && <span className="chip" style={{ color: 'var(--warn)', borderStyle: 'dashed' }}>{t('nur Verweis – Daten noch nicht geladen', 'reference only – data not loaded yet')}</span>}</div>
            <div className="h1" style={{ fontSize: 17 }}>{e.name}</div>
            {e.descr && <div className="dim" style={{ marginTop: 3, lineHeight: 1.45 }}>{e.descr}</div>}
            {d.aliases.length > 0 && <div className="dim2" style={{ marginTop: 3, fontSize: 11 }}>{t('auch', 'also')}: {d.aliases.slice(0, 6).map((a) => a.alias).join(' · ')}{d.aliases.length > 6 ? ` · +${d.aliases.length - 6}` : ''}</div>}
          </div>
        </div>
        <div className="row" style={{ marginTop: 9, flexWrap: 'wrap', gap: 6 }}>
          <button className="btn sm" onClick={() => { I.set({ tab: 'graph' }); I.loadGraph([e.id]); }}><Share2 size={11} />{t('Beziehungen zeigen', 'Show relations')}</button>
          <button className="btn sm" onClick={watch}><Bell size={11} />{t('Beobachten', 'Watch')}</button>
          <AddToProject entity={e} />
          {hasPos && <button className="btn sm" onClick={() => { engineOrNull()?.flyTo({ lon: e.lon!, lat: e.lat!, height: e.type === 'building' ? 1500 : 12000, duration: 2 }); }}><Crosshair size={11} />{t('Auf dem Globus', 'On the globe')}</button>}
          <span className="grow" />
          <button className="btn sm" disabled={busy === 'refresh'} title={t('Bei allen Quellen neu abrufen, die eine Kennung dieses Eintrags führen', 'Re-read from every source that holds an identifier of this entry')} onClick={() => I.refresh()}>{busy === 'refresh' ? <span className="spin" /> : <RefreshCw size={11} />}{t('Aktualisieren', 'Refresh')}</button>
          <button className="btn sm ghost icon danger" title={t('Aus dem eigenen Bestand löschen', 'Delete from the local store')} onClick={remove}><Trash2 size={12} /></button>
        </div>
        {person && <div className="dim2" style={{ marginTop: 8, fontSize: 11, lineHeight: 1.5 }}>{t('Zu Personen werden ausschließlich öffentliche berufliche und institutionelle Funktionen gespeichert – keine privaten Adressen, Kontaktdaten, Geburtsdaten oder Familienbeziehungen.', 'For persons only public professional and institutional roles are stored – no private addresses, contact details, birth dates or family relations.')}</div>}
      </div>

      {d.xrefs.length > 0 && (
        <div className="sec">
          <div className="sec-h"><span className="lbl acc">{t('Kennungen', 'Identifiers')}</span></div>
          <div className="row" style={{ flexWrap: 'wrap', gap: '4px 14px' }}>{d.xrefs.map((x) => <span key={x.scheme + x.value} className="mono" style={{ fontSize: 11.5 }}><span className="dim">{XREF_LABEL[x.scheme] ?? x.scheme}</span> {x.value}</span>)}</div>
        </div>
      )}

      <Facts d={d} />
      <Relations d={d} />

      {expandable.length > 0 && (
        <div className="sec row" style={{ flexWrap: 'wrap', gap: 6 }}>
          <span className="dim" style={{ fontSize: 11.5 }}>{t('Weitere Daten laden', 'Load more data')}:</span>
          {expandable.flatMap((c) => c.expand.map((w) => <button key={c.id + w} className="btn sm" disabled={busy === 'expand'} onClick={() => I.expand(c.id, w)}>{busy === 'expand' ? <span className="spin" /> : <Plus size={11} />}{EXPAND[w] ? t(EXPAND[w][0], EXPAND[w][1]) : w} · {srcShort(c.id, connectors)}</button>))}
        </div>
      )}

      {d.documents.length > 0 && (
        <div className="sec">
          <div className="sec-h"><span className="lbl acc">{t('Dokumente', 'Documents')}</span><span className="dim mono">{d.documents.length}</span></div>
          {d.documents.slice(0, 40).map((x, i) => (
            <div className="row" key={i} style={{ padding: '3px 0', fontSize: 12 }}>
              <FileText size={11} className="dim" /><a href={x.url} target="_blank" rel="noreferrer" className="acc ell grow" style={{ textDecoration: 'none' }}>{x.title}</a>
              {x.kind && <span className="dim2" style={{ fontSize: 10.5 }}>{x.kind}</span>}<span className="mono dim">{x.date ?? ''}</span><span className="dim2" style={{ fontSize: 10.5 }}>{srcShort(x.source, connectors)}</span>
            </div>
          ))}
        </div>
      )}

      {e.links.length > 0 && (
        <div className="sec">
          <div className="sec-h"><span className="lbl acc">{t('Bei der Quelle weiterlesen', 'Continue at the source')}</span></div>
          <div className="row" style={{ flexWrap: 'wrap', gap: '4px 14px' }}>{e.links.map((l, i) => <a key={i} href={l.url} target="_blank" rel="noreferrer" className="acc" style={{ textDecoration: 'none', fontSize: 12 }}>{l.label} <ExternalLink size={9} /></a>)}</div>
        </div>
      )}

      <Candidates d={d} />
      <Note d={d} />

      <div className="sec dim2" style={{ fontSize: 10.5, lineHeight: 1.55 }}>
        {Object.keys(e.fetched).length > 0 && <div style={{ marginBottom: 4 }}>{t('Zuletzt abgerufen', 'Last retrieved')}: {Object.entries(e.fetched).map(([s, ts]) => `${srcShort(s, connectors)} ${stamp(ts)}`).join(' · ')}</div>}
        {t(NOTICE[0], NOTICE[1])}
      </div>
    </>
  );
}
const EXPAND: Record<string, [string, string]> = {
  children: ['Tochtergesellschaften', 'Subsidiaries'], mandates: ['Mandate', 'Mandates'], sidejobs: ['Veröffentlichte Nebentätigkeiten', 'Declared side activities'], contracts: ['Öffentliche Aufträge', 'Public contracts'],
  works: ['Veröffentlichungen', 'Publications'], filings: ['Pflichtveröffentlichungen', 'Filings'], members: ['Mitglieder', 'Members'], awards: ['Zuwendungen und Aufträge', 'Awards'],
};

function Facts({ d }: { d: Dossier }) {
  const t = useT();
  const connectors = useIntel((s) => s.connectors);
  const facts = d.facts.filter((f) => f.prop !== 'note');
  if (!facts.length) return null;
  const del = async (f: Fact) => {
    if (!window.confirm(t('Diese Angabe aus dem eigenen Bestand entfernen? Die Quelle bleibt unverändert; beim nächsten Abruf kann die Angabe wieder erscheinen.', 'Remove this statement from the local store? The source remains unchanged; the statement may reappear on the next retrieval.'))) return;
    try { await sendJson('DELETE', `/api/osint/entity/${d.entity.id}/fact/${f.id}`); useIntel.getState().open(d.entity.id, { push: false }); } catch (err) { fail(err); }
  };
  return (
    <div className="sec" style={{ padding: 0 }}>
      <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{t('Angaben', 'Statements')}</span><span className="dim mono">{facts.length}</span></div>
      <table className="t">
        <thead><tr><th>{t('Merkmal', 'Property')}</th><th>{t('Angabe', 'Value')}</th><th>{t('Quelle', 'Source')}</th><th>{t('Stand', 'As of')}</th><th /></tr></thead>
        <tbody>
          {facts.map((f) => (
            <tr key={f.id}>
              <td className="dim" style={{ whiteSpace: 'nowrap' }}>{propLabel(f.prop)}</td>
              <td style={{ wordBreak: 'break-word' }}>
                {isUrl(f.value) ? <a href={f.value} target="_blank" rel="noreferrer" className="acc" style={{ textDecoration: 'none' }}>{f.value.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a> : <span className={f.unit ? 'mono' : ''}>{fmtValue(f)}</span>}
                {f.unit && <span className="dim" style={{ marginLeft: 4 }}>{f.unit}</span>}
                {(f.validFrom || f.validTo) && <span className="mono dim" style={{ marginLeft: 6, fontSize: 10.5 }}>{f.validFrom ?? '…'} – {f.validTo ?? t('heute', 'today')}</span>}
              </td>
              <td style={{ whiteSpace: 'nowrap' }} title={srcName(f.source, connectors)}><SrcLink url={f.sourceUrl}>{srcShort(f.source, connectors)}</SrcLink></td>
              <td className="mono dim" style={{ whiteSpace: 'nowrap' }} title={t('Stand laut Quelle; sonst Tag des Abrufs', 'As stated by the source; otherwise day of retrieval')}>{f.statedOn ?? `${t('abger.', 'retr.')} ${day(f.retrievedAt)}`}</td>
              <td style={{ width: 20 }}><button className="btn ghost icon sm" style={{ opacity: 0.45 }} title={t('Angabe entfernen (Korrektur)', 'Remove statement (correction)')} onClick={() => del(f)}><X size={10} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Relations({ d }: { d: Dossier }) {
  const t = useT();
  const connectors = useIntel((s) => s.connectors);
  const [all, setAll] = useState<Record<string, boolean>>({});
  const groups = useMemo(() => {
    const m = new Map<string, Rel[]>();
    for (const r of d.relations) { const k = `${r.type}|${r.dir}`; (m.get(k) ?? m.set(k, []).get(k)!).push(r); }
    return [...m.entries()];
  }, [d]);
  if (!groups.length) return null;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="sec" style={{ padding: 0 }}>
      <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{t('Dokumentierte Beziehungen', 'Documented relations')}</span><span className="dim mono">{d.relations.length}</span></div>
      {groups.map(([k, list]) => {
        const [type, dir] = k.split('|') as [string, 'out' | 'in'];
        const shown = all[k] ? list : list.slice(0, 8);
        return (
          <div key={k} style={{ borderTop: '1px solid var(--line)' }}>
            <div className="row" style={{ padding: '5px 10px', gap: 6 }}><span style={{ fontWeight: 500 }}>{relLabel(type, dir)}</span><span className="dim mono">{list.length}</span></div>
            {shown.map((r) => (
              <div key={r.id} className="row" style={{ padding: '3px 10px 3px 18px', gap: 7, fontSize: 12, opacity: r.validTo && r.validTo < today ? 0.6 : 1 }}>
                <i style={{ width: 6, height: 6, background: TYPE_COLOR[r.other.type] ?? '#888', flex: 'none' }} />
                <a className="ell grow" style={{ cursor: 'pointer', color: 'var(--text)' }} onClick={() => useIntel.getState().open(r.other.id)} title={r.note ?? undefined}>{r.other.name}{r.other.country ? <span className="dim mono" style={{ marginLeft: 6, fontSize: 10.5 }}>{r.other.country}</span> : null}</a>
                {(r.validFrom || r.validTo) && <span className="mono dim" style={{ fontSize: 10.5, whiteSpace: 'nowrap' }}>{r.validFrom ?? '…'} – {r.validTo ?? t('heute', 'today')}</span>}
                <VerifChip v={r.verification} />
                <span style={{ fontSize: 10.5, whiteSpace: 'nowrap' }} title={srcName(r.source, connectors)}><SrcLink url={r.sourceUrl}>{srcShort(r.source, connectors)}</SrcLink></span>
              </div>
            ))}
            {list.length > 8 && <button className="btn sm ghost" style={{ margin: '2px 10px 6px 18px' }} onClick={() => setAll((s) => ({ ...s, [k]: !s[k] }))}>{all[k] ? t('weniger zeigen', 'show fewer') : t(`alle ${list.length} zeigen`, `show all ${list.length}`)}</button>}
          </div>
        );
      })}
      <div className="dim2" style={{ padding: '6px 10px 8px', fontSize: 10.5, lineHeight: 1.5 }}>{t('Eine Verbindung ist eine dokumentierte Tatsache und kein Hinweis auf ein Fehlverhalten.', 'A connection is a documented fact and no indication of wrongdoing.')}</div>
    </div>
  );
}

function Candidates({ d }: { d: Dossier }) {
  const t = useT();
  if (!d.candidates.length) return null;
  const decide = async (other: Brief, decision: 'merge' | 'reject') => {
    if (decision === 'merge' && !window.confirm(t(`„${d.entity.name}" und „${other.name}" wirklich als denselben Eintrag zusammenführen? Das sollte nur geschehen, wenn eine Quelle die Identität belegt – ein gleicher Name genügt nicht.`, `Really merge "${d.entity.name}" and "${other.name}" as the same entry? Do this only if a source proves the identity – an identical name is not enough.`))) return;
    try { const r = await sendJson('POST', '/api/osint/matches', { a: d.entity.id, b: other.id, decision }); useIntel.getState().open(r.id ?? d.entity.id, { push: false }); } catch (err) { fail(err); }
  };
  return (
    <div className="sec">
      <div className="sec-h"><span className="lbl" style={{ color: 'var(--warn)' }}>{t('Mögliche Übereinstimmungen – nicht bestätigt', 'Possible matches – not confirmed')}</span></div>
      <div className="dim2" style={{ fontSize: 11, marginBottom: 6, lineHeight: 1.5 }}>{t('Diese Einträge ähneln sich, ohne dass eine gemeinsame Kennung die Identität belegt. ATLAS führt sie nicht selbst zusammen.', 'These entries look alike, but no shared identifier proves they are the same. ATLAS does not merge them on its own.')}</div>
      {d.candidates.map((c) => (
        <div className="row" key={c.other.id} style={{ padding: '3px 0', fontSize: 12 }}>
          <TypeChip type={c.other.type} />
          <a className="ell grow" style={{ cursor: 'pointer', color: 'var(--text)' }} onClick={() => useIntel.getState().open(c.other.id)}>{c.other.name}{c.other.country ? ` · ${c.other.country}` : ''}</a>
          <span className="dim2" style={{ fontSize: 10.5 }}>{c.reason}</span>
          <button className="btn sm" onClick={() => decide(c.other, 'merge')}>{t('Derselbe Eintrag', 'Same entry')}</button>
          <button className="btn sm ghost" onClick={() => decide(c.other, 'reject')}>{t('Verschieden', 'Different')}</button>
        </div>
      ))}
    </div>
  );
}

function Note({ d }: { d: Dossier }) {
  const t = useT();
  const cur = d.facts.find((f) => f.prop === 'note')?.value ?? '';
  const [text, setText] = useState(cur);
  useEffect(() => setText(cur), [d.entity.id, cur]);
  const save = async () => { try { useIntel.getState().set({ dossier: await sendJson('POST', `/api/osint/entity/${d.entity.id}/note`, { text }) }); useStore.getState().toast(t('Anmerkung gespeichert.', 'Note saved.')); } catch (err) { fail(err); } };
  return (
    <div className="sec">
      <div className="sec-h"><span className="lbl acc">{t('Eigene Anmerkung', 'Own note')}</span><span className="grow" />{text !== cur && <button className="btn sm primary" onClick={save}>{t('Speichern', 'Save')}</button>}</div>
      <textarea className="inp" style={{ width: '100%', height: 56, padding: 6, resize: 'vertical', lineHeight: 1.45 }} placeholder={t('Eigene Notiz oder Korrekturhinweis – wird als eigene Anmerkung gekennzeichnet, nie als Quellenangabe.', 'Own note or correction – marked as your own note, never as a source statement.')} value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
}

function AddToProject({ entity }: { entity: Brief }) {
  const t = useT();
  const [open, setOpen] = useState(false), [list, setList] = useState<{ id: string; name: string }[] | null>(null), [name, setName] = useState('');
  const load = async () => { try { setList((await getJson('/api/osint/projects')).projects); } catch (err) { fail(err); } };
  const add = async (pid: string) => {
    try { const r = await sendJson('POST', `/api/osint/projects/${pid}/items`, { kind: 'entity', ref: entity.id }); useStore.getState().toast(r.duplicate ? t('Bereits im Projekt.', 'Already in the project.') : t('Zum Projekt hinzugefügt.', 'Added to the project.')); useIntel.getState().set({ projectId: pid }); setOpen(false); } catch (err) { fail(err); }
  };
  const create = async () => { if (!name.trim()) return; try { const r = await sendJson('POST', '/api/osint/projects', { name: name.trim() }); setName(''); await add(r.id); } catch (err) { fail(err); } };
  return (
    <span style={{ position: 'relative' }}>
      <button className="btn sm" onClick={() => { setOpen(!open); if (!open) load(); }}><FolderPlus size={11} />{t('Zum Projekt', 'To project')}</button>
      {open && (
        <div className="menu" style={{ position: 'absolute', top: 28, left: 0, zIndex: 20, minWidth: 240, background: 'var(--panel-2)', border: '1px solid var(--line-2)', padding: 6 }}>
          {list === null && <span className="spin" />}
          {list?.map((p) => <div key={p.id} className="row" style={{ padding: '4px 6px', cursor: 'pointer' }} onClick={() => add(p.id)}><span className="ell">{p.name}</span></div>)}
          {list?.length === 0 && <div className="dim" style={{ padding: '2px 6px 6px', fontSize: 11.5 }}>{t('Noch kein Projekt.', 'No project yet.')}</div>}
          <div className="row" style={{ marginTop: 4, gap: 4 }}>
            <input className="inp grow" style={{ height: 24 }} placeholder={t('Neues Projekt …', 'New project …')} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} />
            <button className="btn sm icon" onClick={create}><Plus size={12} /></button>
          </div>
        </div>
      )}
    </span>
  );
}

// ---- projects ------------------------------------------------------------------------------------------------------
interface PItem { id: string; kind: string; ref: string | null; title: string; body: string | null; data: any; createdAt: number; entity?: Brief | null; doc?: { id: string; title: string; kind: string; url: string | null; pages: number | null } | null }
interface Project { id: string; name: string; descr: string | null; createdAt: number; updatedAt: number; items: PItem[] }
function ProjectTab() {
  const t = useT();
  const pid = useIntel((s) => s.projectId);
  const [list, setList] = useState<{ id: string; name: string; items: number; updatedAt: number }[]>([]), [p, setP] = useState<Project | null>(null), [name, setName] = useState('');
  const [note, setNote] = useState({ title: '', body: '' }), [src, setSrc] = useState({ url: '', title: '' });
  const I = useIntel.getState();
  const loadList = async () => { try { const r = (await getJson('/api/osint/projects')).projects; setList(r); if (!useIntel.getState().projectId && r[0]) I.set({ projectId: r[0].id }); } catch (err) { fail(err); } };
  const load = async () => { if (!pid) { setP(null); return; } try { setP(await getJson(`/api/osint/projects/${pid}`)); } catch { setP(null); I.set({ projectId: null }); } };
  useEffect(() => { loadList(); }, []);
  useEffect(() => { load(); }, [pid]);
  const create = async () => { if (!name.trim()) return; try { const r = await sendJson('POST', '/api/osint/projects', { name: name.trim() }); setName(''); I.set({ projectId: r.id }); loadList(); } catch (err) { fail(err); } };
  const addItem = async (body: any) => { if (!p) return; try { await sendJson('POST', `/api/osint/projects/${p.id}/items`, body); load(); loadList(); } catch (err) { fail(err); } };
  const delItem = async (it: PItem) => { if (!p) return; try { await sendJson('DELETE', `/api/osint/projects/${p.id}/items/${it.id}`); load(); loadList(); } catch (err) { fail(err); } };
  const delProject = async () => { if (!p || !window.confirm(t(`Projekt „${p.name}" mit allen Notizen löschen? Gespeicherte Einträge bleiben im Bestand.`, `Delete project "${p.name}" with all notes? Stored entries remain in the local store.`))) return; try { await sendJson('DELETE', `/api/osint/projects/${p.id}`); I.set({ projectId: null }); setP(null); loadList(); } catch (err) { fail(err); } };
  const saveView = () => { const eng = engineOrNull(); if (!eng) return; const v = eng.getView(); addItem({ kind: 'view', title: t('Kartenansicht', 'Map view') + ` ${v.lat.toFixed(2)}°, ${v.lon.toFixed(2)}°`, data: { view: v, layers: Object.entries(useStore.getState().layers).filter(([, l]) => l.on).map(([id]) => id) } }); };
  const saveGraph = () => { const g = useIntel.getState(); if (!g.graphIds.length) { useStore.getState().toast(t('Erst einen Beziehungsgraphen öffnen.', 'Open a relationship graph first.')); return; } addItem({ kind: 'graph', title: t('Beziehungsgraph', 'Relationship graph') + ` (${g.graph?.nodes.length ?? g.graphIds.length} ${t('Einträge', 'entries')})`, data: { ids: g.graphIds, depth: g.graphDepth } }); };
  const by = (k: string) => p?.items.filter((i) => i.kind === k) ?? [];
  return (
    <div className="row" style={{ alignItems: 'stretch', flex: 1, minHeight: 0, gap: 0 }}>
      <div style={{ width: 210, flex: 'none', borderRight: '1px solid var(--line)', overflow: 'auto' }}>
        <div className="sec row" style={{ gap: 4 }}>
          <input className="inp grow" style={{ height: 24 }} placeholder={t('Neues Projekt …', 'New project …')} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} />
          <button className="btn sm icon" onClick={create} title={t('Projekt anlegen', 'Create project')}><Plus size={12} /></button>
        </div>
        {list.length === 0 && <div className="empty">{t('Ein Projekt sammelt Einträge, Dokumente, Fundstellen, Notizen, Quellen, Kartenansichten und Graphen zu einer Recherche.', 'A project collects entries, documents, locations, notes, sources, map views and graphs of one investigation.')}</div>}
        {list.map((x) => (
          <div key={x.id} className="evt" style={{ background: x.id === pid ? 'var(--accent-bg)' : undefined }} onClick={() => I.set({ projectId: x.id })}>
            <div className="grow" style={{ minWidth: 0 }}><div className="ti ell">{x.name}</div><div className="me">{x.items} {t('Elemente', 'items')} · {day(x.updatedAt)}</div></div>
          </div>
        ))}
      </div>
      <div className="grow" style={{ overflow: 'auto', minWidth: 0 }}>
        {!p && <div className="empty">{t('Projekt wählen oder anlegen.', 'Choose or create a project.')}</div>}
        {p && (
          <>
            <div className="sec">
              <div className="row">
                <input className="inp grow h2" style={{ border: '1px solid transparent', background: 'none', padding: '0 2px', fontWeight: 600 }} defaultValue={p.name} key={p.id + p.name} onBlur={async (e) => { const v = e.target.value.trim(); if (v && v !== p.name) { try { await sendJson('PUT', `/api/osint/projects/${p.id}`, { name: v }); load(); loadList(); } catch (err) { fail(err); } } }} />
                <button className="btn sm" onClick={() => openReport(p.id).catch(fail)}><Printer size={11} />{t('Bericht', 'Report')}</button>
                <button className="btn sm ghost icon danger" title={t('Projekt löschen', 'Delete project')} onClick={delProject}><Trash2 size={12} /></button>
              </div>
              <textarea className="inp" style={{ width: '100%', height: 44, padding: 6, marginTop: 6, resize: 'vertical', lineHeight: 1.45 }} placeholder={t('Fragestellung der Recherche …', 'Question of the investigation …')} defaultValue={p.descr ?? ''} key={p.id + 'd'} onBlur={async (e) => { if (e.target.value !== (p.descr ?? '')) { try { await sendJson('PUT', `/api/osint/projects/${p.id}`, { descr: e.target.value }); load(); } catch (err) { fail(err); } } }} />
              <div className="row" style={{ marginTop: 6, gap: 6, flexWrap: 'wrap' }}>
                <button className="btn sm" onClick={saveView}><Eye size={11} />{t('Kartenansicht merken', 'Save map view')}</button>
                <button className="btn sm" onClick={saveGraph}><Share2 size={11} />{t('Graph merken', 'Save graph')}</button>
              </div>
            </div>
            <PSection title={t('Einträge', 'Entries')} n={by('entity').length} empty={t('Über ein Dossier „Zum Projekt" wählen.', 'Choose "To project" in a dossier.')}>
              {by('entity').map((it) => (
                <div key={it.id} className="row" style={{ padding: '3px 0', fontSize: 12 }}>
                  {it.entity ? <TypeChip type={it.entity.type} /> : null}
                  <a className="ell grow" style={{ cursor: 'pointer', color: 'var(--text)' }} onClick={() => it.ref && I.open(it.ref)}>{it.entity?.name ?? it.title}</a>
                  {!it.entity && <span className="dim2" style={{ fontSize: 10.5 }}>{t('nicht mehr im Bestand', 'no longer in the store')}</span>}
                  <button className="btn ghost icon sm" onClick={() => delItem(it)}><X size={10} /></button>
                </div>
              ))}
              {by('entity').filter((i) => i.entity).length > 1 && <button className="btn sm" style={{ marginTop: 5 }} onClick={() => { I.set({ tab: 'graph' }); I.loadGraph(by('entity').filter((i) => i.entity).map((i) => i.ref!)); }}><Share2 size={11} />{t('Gemeinsame Beziehungen zeigen', 'Show shared relations')}</button>}
            </PSection>
            <PSection title={t('Dokumente', 'Documents')} n={by('document').length} empty={t('Im Reiter „Dokumente" über „Zum Projekt" wählen.', 'Choose "To project" in the "Documents" tab.')}>
              {by('document').map((it) => (
                <div key={it.id} className="row" style={{ padding: '3px 0', fontSize: 12 }}>
                  <FileText size={11} className="dim" />
                  <a className="ell grow" style={{ cursor: it.doc ? 'pointer' : 'default', color: 'var(--text)' }} onClick={() => { if (it.doc) { I.set({ tab: 'docs' }); void useDocs.getState().open(it.doc.id); } }}>{it.doc?.title ?? it.title}</a>
                  {it.doc ? <span className="mono dim" style={{ fontSize: 10.5 }}>{it.doc.kind.toUpperCase()}{it.doc.pages ? ` · ${it.doc.pages}` : ''}</span> : <span className="dim2" style={{ fontSize: 10.5 }}>{t('nicht mehr vorhanden', 'no longer present')}</span>}
                  <button className="btn ghost icon sm" onClick={() => delItem(it)}><X size={10} /></button>
                </div>
              ))}
            </PSection>
            <PSection title={t('Notizen und Fundstellen', 'Notes and locations')} n={by('note').length}>
              {by('note').map((it) => (
                <div key={it.id} style={{ padding: '4px 0', borderBottom: '1px solid var(--line)' }}>
                  <div className="row"><b className="ell grow" style={{ fontWeight: 500 }}>{it.title}</b>{typeof it.data?.doc === 'string' && <a className="acc" style={{ cursor: 'pointer', fontSize: 11, whiteSpace: 'nowrap' }} onClick={() => { I.set({ tab: 'docs' }); void useDocs.getState().open(it.data.doc, { page: it.data.page, start: it.data.start, end: it.data.end }); }}>{t('Fundstelle öffnen', 'Open location')}</a>}<span className="mono dim" style={{ fontSize: 10.5 }}>{day(it.createdAt)}</span><button className="btn ghost icon sm" onClick={() => delItem(it)}><X size={10} /></button></div>
                  {it.body && <div className="dim" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.45, marginTop: 2 }}>{it.body}</div>}
                </div>
              ))}
              <div className="col" style={{ gap: 4, marginTop: 6 }}>
                <input className="inp" style={{ height: 24 }} placeholder={t('Titel der Notiz', 'Note title')} value={note.title} onChange={(e) => setNote({ ...note, title: e.target.value })} />
                <textarea className="inp" style={{ height: 48, padding: 6, resize: 'vertical', lineHeight: 1.45 }} placeholder={t('Text …', 'Text …')} value={note.body} onChange={(e) => setNote({ ...note, body: e.target.value })} />
                <div><button className="btn sm" disabled={!note.title.trim() && !note.body.trim()} onClick={() => { addItem({ kind: 'note', title: note.title.trim() || t('Notiz', 'Note'), body: note.body }); setNote({ title: '', body: '' }); }}><Plus size={11} />{t('Notiz hinzufügen', 'Add note')}</button></div>
              </div>
            </PSection>
            <PSection title={t('Gespeicherte Quellen', 'Saved sources')} n={by('source').length}>
              {by('source').map((it) => (
                <div key={it.id} className="row" style={{ padding: '3px 0', fontSize: 12 }}>
                  <Link2 size={11} className="dim" /><a href={it.ref ?? '#'} target="_blank" rel="noreferrer" className="acc ell grow" style={{ textDecoration: 'none' }}>{it.title}</a>
                  <span className="mono dim" style={{ fontSize: 10.5 }}>{day(it.createdAt)}</span><button className="btn ghost icon sm" onClick={() => delItem(it)}><X size={10} /></button>
                </div>
              ))}
              <div className="row" style={{ gap: 4, marginTop: 6 }}>
                <input className="inp grow" style={{ height: 24 }} placeholder="https://…" value={src.url} onChange={(e) => setSrc({ ...src, url: e.target.value })} />
                <input className="inp grow" style={{ height: 24 }} placeholder={t('Bezeichnung', 'Label')} value={src.title} onChange={(e) => setSrc({ ...src, title: e.target.value })} />
                <button className="btn sm icon" disabled={!isUrl(src.url.trim())} onClick={() => { addItem({ kind: 'source', ref: src.url.trim(), title: src.title.trim() || src.url.trim() }); setSrc({ url: '', title: '' }); }}><Plus size={12} /></button>
              </div>
            </PSection>
            {(by('view').length > 0 || by('graph').length > 0) && (
              <PSection title={t('Ansichten und Graphen', 'Views and graphs')} n={by('view').length + by('graph').length}>
                {[...by('view'), ...by('graph')].map((it) => (
                  <div key={it.id} className="row" style={{ padding: '3px 0', fontSize: 12 }}>
                    {it.kind === 'view' ? <Eye size={11} className="dim" /> : <Share2 size={11} className="dim" />}
                    <a className="ell grow" style={{ cursor: 'pointer', color: 'var(--text)' }} onClick={() => {
                      if (it.kind === 'view' && it.data?.view) engineOrNull()?.flyTo({ ...it.data.view, duration: 2 });
                      else if (it.kind === 'graph' && Array.isArray(it.data?.ids)) { I.set({ tab: 'graph', graphDepth: it.data.depth ?? 1 }); I.loadGraph(it.data.ids); }
                    }}>{it.title}</a>
                    <span className="mono dim" style={{ fontSize: 10.5 }}>{day(it.createdAt)}</span><button className="btn ghost icon sm" onClick={() => delItem(it)}><X size={10} /></button>
                  </div>
                ))}
              </PSection>
            )}
          </>
        )}
      </div>
    </div>
  );
}
function PSection({ title, n, empty, children }: { title: string; n: number; empty?: string; children: ReactNode }) {
  return (
    <div className="sec">
      <div className="sec-h"><span className="lbl acc">{title}</span><span className="dim mono">{n}</span></div>
      {n === 0 && empty && <div className="dim" style={{ fontSize: 11.5 }}>{empty}</div>}
      {children}
    </div>
  );
}

// ---- watch list and change log -------------------------------------------------------------------------------------
interface Watch { id: string; ref: string; label: string; createdAt: number; lastChecked: number | null; changes: number; entity: Brief | null }
interface Change { id: number; watch: string; label: string; ref: string; ts: number; field: string; before: string | null; after: string | null; source: string | null; sourceUrl: string | null }
function ChangesTab() {
  const t = useT();
  const connectors = useIntel((s) => s.connectors);
  const [watches, setWatches] = useState<Watch[] | null>(null), [changes, setChanges] = useState<Change[]>([]), [busy, setBusy] = useState<string | null>(null);
  const load = async () => { try { const [w, c] = await Promise.all([getJson('/api/osint/watches'), getJson('/api/osint/changes', { limit: 200 })]); setWatches(w.watches); setChanges(c.changes); } catch (err) { fail(err); setWatches([]); } };
  useEffect(() => { load(); }, []);
  const check = async (w: Watch) => {
    setBusy(w.id);
    try {
      const r = await sendJson('POST', `/api/osint/watches/${w.id}/check`);
      useStore.getState().toast(r.errors?.length && !r.changes ? `${w.label}: ${r.errors.join(' · ').slice(0, 180)}` : r.changes ? t(`${w.label}: ${r.changes} Änderung(en) festgestellt.`, `${w.label}: ${r.changes} change(s) found.`) : t(`${w.label}: keine Änderung gegenüber dem letzten Stand.`, `${w.label}: no change since the last state.`), r.errors?.length && !r.changes ? 'err' : 'info');
      load();
    } catch (err) { fail(err); } finally { setBusy(null); }
  };
  // snapshot keys of the server: a fact property, or "Beziehung <TYPE> →|←" for relations
  const fieldLabel = (f: string) => { const m = /^Beziehung (\S+) (→|←)$/.exec(f); return m ? relLabel(m[1], m[2] === '→' ? 'out' : 'in') : propLabel(f); };
  return (
    <>
      <div className="sec" style={{ padding: 0 }}>
        <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{t('Beobachtete Einträge', 'Watched entries')}</span><span className="dim mono">{watches?.length ?? ''}</span></div>
        {watches === null && <div className="empty"><span className="spin" /></div>}
        {watches?.length === 0 && <div className="empty">{t('Noch nichts beobachtet. Im Dossier „Beobachten" wählen – ATLAS ruft den Eintrag dann täglich neu ab und hält jede Abweichung mit vorherigem und neuem Stand samt Quelle fest.', 'Nothing is being watched yet. Choose "Watch" in a dossier – ATLAS then re-reads the entry daily and records every difference with the previous and new state and its source.')}</div>}
        {watches?.map((w) => (
          <div className="evt" key={w.id} style={{ cursor: 'default', alignItems: 'center' }}>
            <div className="bar" style={{ background: w.changes ? 'var(--warn)' : 'var(--text-3)', alignSelf: 'stretch' }} />
            <div className="grow" style={{ minWidth: 0 }}>
              <a className="ti ell" style={{ cursor: 'pointer', display: 'block' }} onClick={() => w.entity && useIntel.getState().open(w.ref)}>{w.entity?.name ?? w.label}</a>
              <div className="me">{t('zuletzt geprüft', 'last checked')} {w.lastChecked ? stamp(w.lastChecked) : t('noch nie', 'never')} · {w.changes} {t('Änderungen', 'changes')}</div>
            </div>
            <button className="btn sm" disabled={busy === w.id} onClick={() => check(w)}>{busy === w.id ? <span className="spin" /> : <RefreshCw size={11} />}{t('Jetzt prüfen', 'Check now')}</button>
            <button className="btn ghost icon sm" title={t('Beobachtung beenden', 'Stop watching')} onClick={async () => { try { await sendJson('DELETE', `/api/osint/watches/${w.id}`); load(); } catch (err) { fail(err); } }}><X size={11} /></button>
          </div>
        ))}
      </div>
      <div className="sec" style={{ padding: 0 }}>
        <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{t('Änderungsprotokoll', 'Change log')}</span><span className="dim mono">{changes.length}</span></div>
        {changes.length === 0 && <div className="dim" style={{ padding: '0 10px 10px', fontSize: 11.5 }}>{t('Bisher wurde keine Änderung festgestellt.', 'No change has been found so far.')}</div>}
        {changes.length > 0 && (
          <table className="t">
            <thead><tr><th>{t('Festgestellt', 'Found')}</th><th>{t('Eintrag', 'Entry')}</th><th>{t('Merkmal', 'Property')}</th><th>{t('Vorher', 'Before')}</th><th>{t('Jetzt', 'Now')}</th><th>{t('Quelle', 'Source')}</th></tr></thead>
            <tbody>
              {changes.map((c) => (
                <tr key={c.id}>
                  <td className="mono dim" style={{ whiteSpace: 'nowrap' }}>{stamp(c.ts)}</td>
                  <td><a style={{ cursor: 'pointer', color: 'var(--text)' }} onClick={() => useIntel.getState().open(c.ref)}>{c.label}</a></td>
                  <td className="dim">{fieldLabel(c.field)}</td>
                  <td style={{ wordBreak: 'break-word', color: 'var(--text-2)' }}>{c.before ?? <span className="dim2">{t('– (neu)', '– (new)')}</span>}</td>
                  <td style={{ wordBreak: 'break-word' }}>{c.after ?? <span className="dim2">{t('– (entfallen)', '– (removed)')}</span>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{c.source ? <SrcLink url={c.sourceUrl}>{srcShort(c.source, connectors)}</SrcLink> : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

// ---- connected sources ---------------------------------------------------------------------------------------------
function SourcesTab() {
  const t = useT();
  const connectors = useIntel((s) => s.connectors), stats = useIntel((s) => s.stats);
  const [open, setOpen] = useState<{ a: Brief; b: Brief; score: number; reason: string }[]>([]);
  useEffect(() => { getJson('/api/osint/matches').then((r) => setOpen(r.matches ?? [])).catch(() => {}); }, []);
  const state = (c: Connector) => c.access === 'link-only' ? [t('nur Verweis', 'link only'), 'var(--text-3)'] : !c.ready ? [t('nicht eingerichtet', 'not set up'), 'var(--warn)'] : c.error && (!c.lastOk || (c.lastFail ?? 0) > c.lastOk) ? [t('zuletzt Fehler', 'last call failed'), 'var(--danger)'] : c.lastOk ? [t('erreichbar', 'reachable'), 'var(--ok)'] : [t('bereit', 'ready'), 'var(--text-2)'];
  return (
    <>
      {stats && (
        <div className="sec row" style={{ gap: 18, flexWrap: 'wrap' }}>
          {[[t('Einträge', 'Entries'), stats.entities], [t('Angaben', 'Statements'), stats.facts], [t('Beziehungen', 'Relations'), stats.relations], [t('Offene Abgleiche', 'Open matches'), stats.openCandidates], [t('Projekte', 'Projects'), stats.projects], [t('Beobachtungen', 'Watches'), stats.watches]].map(([l, v]) => (
            <div key={String(l)}><div className="lbl">{l}</div><div className="mono" style={{ fontSize: 16, marginTop: 2 }}>{Number(v ?? 0).toLocaleString('de-DE')}</div></div>
          ))}
        </div>
      )}
      <div className="sec" style={{ padding: 0 }}>
        <table className="t">
          <thead><tr><th>{t('Quelle', 'Source')}</th><th>{t('Zugang', 'Access')}</th><th>{t('Inhalte', 'Content')}</th><th>{t('Lizenz / Bedingungen', 'Licence / terms')}</th><th>{t('Zustand', 'State')}</th></tr></thead>
          <tbody>
            {connectors.map((c) => {
              const [label, color] = state(c);
              return (
                <tr key={c.id}>
                  <td><a href={c.homepage} target="_blank" rel="noreferrer" className="acc" style={{ textDecoration: 'none' }}>{c.name}</a>{c.note && <div className="dim2" style={{ fontSize: 10.5, lineHeight: 1.4, marginTop: 2 }}>{c.note}</div>}{(c as any).needs && !c.ready && <div style={{ fontSize: 10.5, color: 'var(--warn)', marginTop: 2 }}>{(c as any).needs}</div>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{c.access === 'api' ? t('offene Schnittstelle', 'open interface') : t('nur Verweis', 'link only')}</td>
                  <td className="dim">{c.types.map(typeLabel).join(', ')}{c.personal && <div className="dim2" style={{ fontSize: 10.5 }}>{t('Personen nur in öffentlicher Funktion', 'persons only in public role')}</div>}</td>
                  <td className="dim" style={{ fontSize: 11 }}>{c.license}</td>
                  <td style={{ whiteSpace: 'nowrap', color }} title={c.error ?? undefined}>{label}{c.lastOk ? <div className="mono dim2" style={{ fontSize: 10 }}>{stamp(c.lastOk)}</div> : null}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {open.length > 0 && (
        <div className="sec">
          <div className="sec-h"><span className="lbl" style={{ color: 'var(--warn)' }}>{t('Offene Abgleiche – nicht bestätigt', 'Open matches – not confirmed')}</span><span className="dim mono">{open.length}</span></div>
          {open.slice(0, 30).map((m, i) => (
            <div key={i} className="row" style={{ padding: '3px 0', fontSize: 12 }}>
              <a className="ell" style={{ cursor: 'pointer', color: 'var(--text)', maxWidth: '38%' }} onClick={() => useIntel.getState().open(m.a.id)}>{m.a.name}</a><span className="dim">≟</span>
              <a className="ell grow" style={{ cursor: 'pointer', color: 'var(--text)' }} onClick={() => useIntel.getState().open(m.b.id)}>{m.b.name}</a>
              <span className="dim2" style={{ fontSize: 10.5 }}>{m.reason}</span>
            </div>
          ))}
        </div>
      )}
      <div className="sec dim2" style={{ fontSize: 11, lineHeight: 1.6 }}>{t(NOTICE[0], NOTICE[1])} {t('Es werden ausschließlich rechtmäßig öffentlich zugängliche Quellen über deren vorgesehene Zugänge genutzt; Zugangsbeschränkungen werden nicht umgangen.', 'Only lawfully public sources are used through their intended access paths; access restrictions are not circumvented.')}</div>
    </>
  );
}
