// Document Intelligence (Vorgabe B §7, §8): public documents from a file or an address, full-text search, the
// statements recognised in them (companies, professional functions, figures, dates and periods) with their exact
// place, tables, the text of every page next to the original page, and the comparison of two documents.
// Everything shown was read from the document – by the local server or by pdf.js / tesseract.js in this browser;
// nothing is generated or paraphrased. Every statement opens at its place in the document.
import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { create } from 'zustand';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { ChevronLeft, ChevronRight, Download, ExternalLink, FileUp, FolderPlus, Image as ImageIcon, Maximize2, Plus, Quote, RefreshCw, Search, Table, Trash2, X } from 'lucide-react';
import { getJson, sendJson, ApiError } from '../app/api';
import { useStore, useT, tr } from '../app/store';
import { toCsv } from '../features/indicators';
import { useIntel } from './state';
import type { DocLine, DocPage, PdfInfo, Step } from './docproc';

// ---- types -----------------------------------------------------------------------------------------------------------
export interface DocBrief {
  id: string; title: string; kind: string; url: string | null; sha256: string; bytes: number; pages: number | null; lang: string | null; addedAt: number;
  status: 'pending' | 'ready' | 'error'; unit: 'page' | 'section'; fileName: string | null; retrievedAt: number | null; finalUrl: string | null;
  published: string | null; created: string | null; modified: string | null; lastModified: string | null; ocrPages: number; ocrSkipped: number;
  counts: Record<string, number>; truncated: boolean; note: string | null;
}
export interface Claim { id: number; page: number; start: number; end: number; kind: string; text: string; norm: any; confidence: number }
export interface DTable { id: number; page: number; start: number | null; end: number | null; header: string[] | null; rows: string[][]; total: number; method: string }
export interface DPage { page: number; text: string; ocr: boolean; conf: number | null; hasLayout: boolean }
export interface DocDetail { doc: DocBrief; pages: DPage[]; claims: Claim[]; tables: DTable[] }
interface DHit { docId: string; title: string; kind: string | null; page: number; snippet: string }
type View = 'summary' | 'claims' | 'tables' | 'text' | 'compare';
interface Mark { page: number; start: number; end: number }
interface Work { label: string; abort?: AbortController }
export interface OpenAt { page?: number; start?: number; end?: number; term?: string; view?: View }

/** pages without a text layer that are recognised per reading at most */
const MAX_OCR_PAGES = 60;
const ACCEPT = '.pdf,.html,.htm,.xhtml,.csv,.tsv,.xml,.json,.geojson,.txt,.md,application/pdf,text/html,text/csv,application/json,application/xml,text/xml,text/plain';
const KIND_LABEL: Record<string, string> = { pdf: 'PDF', html: 'HTML', csv: 'CSV', xml: 'XML', json: 'JSON', txt: 'TEXT' };
const CLAIM_KIND: Record<string, [string, string]> = { company: ['Unternehmen', 'Company'], function: ['Funktion', 'Function'], figure: ['Kennzahl', 'Figure'], date: ['Datum / Zeitraum', 'Date / period'], summary: ['Kernsatz', 'Key sentence'] };
const KIND_COLOR: Record<string, string> = { company: 'var(--accent)', function: 'var(--violet)', figure: 'var(--warn)', date: 'var(--info)', summary: 'var(--text-2)' };
const DATE_TYPE: Record<string, [string, string]> = { date: ['Datum', 'date'], month: ['Monat', 'month'], quarter: ['Quartal', 'quarter'], half: ['Halbjahr', 'half-year'], fiscal: ['Geschäftsjahr', 'fiscal year'], range: ['Zeitraum', 'range'], year: ['Jahr', 'year'] };
const LANG_NAME: Record<string, [string, string]> = { deu: ['Deutsch', 'German'], eng: ['Englisch', 'English'] };
const METHOD: Record<string, [string, string]> = { layout: ['aus der Anordnung des Textes', 'from the text layout'], html: ['HTML-Tabelle', 'HTML table'], csv: ['CSV-Datei', 'CSV file'], json: ['Datensätze der JSON-Datei', 'records of the JSON file'], xml: ['Datensätze der XML-Datei', 'records of the XML file'] };

const L = (p: [string, string] | undefined, raw: string) => (p ? tr(p[0], p[1]) : raw);
const day = (ms?: number | null) => (ms ? new Date(ms).toISOString().slice(0, 10) : '–');
const stamp = (ms?: number | null) => (ms ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '–');
const dayOf = (s?: string | null) => { if (!s) return null; const t = Date.parse(s); return Number.isFinite(t) ? day(t) : s.slice(0, 40); };
const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toLocaleString(tr('de-DE', 'en-GB'), { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const isUrl = (v: string) => /^https?:\/\/\S+$/i.test(v);
const msg = (e: any) => (e instanceof ApiError ? e.message : e?.name === 'AbortError' ? tr('abgebrochen', 'cancelled') : e instanceof TypeError ? tr('Lokaler Server nicht erreichbar', 'Local server unreachable') : String(e?.message ?? e));
const toast = (m: string, kind?: 'err') => useStore.getState().toast(m, kind);
const unitLabel = (kind: string | null | undefined, page: number) => (kind === 'pdf' ? tr(`S. ${page}`, `p. ${page}`) : tr(`Abschn. ${page}`, `sec. ${page}`));
const claimCount = (d: DocBrief) => Object.entries(d.counts).filter(([k]) => k !== 'summary' && k !== 'table').reduce((a, [, n]) => a + n, 0);
const level = (c: number) => (c >= 0.85 ? tr('hoch', 'high') : c >= 0.7 ? tr('mittel', 'medium') : tr('gering', 'low'));

function nf(v: number, digits = 2) { return v.toLocaleString(tr('de-DE', 'en-GB'), { maximumFractionDigits: digits }); }
/** a figure as written in the document's unit: currency amounts in thousands/millions/billions, percentages, persons */
function fmtFig(n: any): string {
  if (!n || typeof n.value !== 'number') return '';
  const v = n.value, u = String(n.unit ?? '');
  if (u === '%') return `${nf(v)} %`;
  if (u === 'Prozentpunkte') return `${nf(v)} ${tr('Prozentpunkte', 'percentage points')}`;
  if (u === 'Basispunkte') return `${nf(v)} ${tr('Basispunkte', 'basis points')}`;
  if (u === 'Personen') return `${nf(v, 0)} ${tr('Personen', 'persons')}`;
  const a = Math.abs(v);
  if (a >= 1e9) return `${nf(v / 1e9)} ${tr('Mrd.', 'bn')} ${u}`;
  if (a >= 1e6) return `${nf(v / 1e6)} ${tr('Mio.', 'm')} ${u}`;
  return `${nf(v)} ${u}`;
}
/** what the rule read from the wording */
function normText(c: Claim): string {
  const n = c.norm ?? {};
  switch (c.kind) {
    case 'company': return n.name ? `${n.name} · ${n.form ?? ''}`.replace(/ · $/, '') : c.text;
    case 'function': return [n.role, n.name].filter(Boolean).join(': ');
    case 'figure': return [n.label ?? tr('ohne Bezeichnung', 'unlabelled'), n.column ? `${tr('Spalte', 'column')} „${n.column}“` : n.period, fmtFig(n), n.change ? tr('Veränderung', 'change') : null].filter(Boolean).join(' · ');
    case 'date': return `${n.value ?? c.text}${n.type ? ` (${L(DATE_TYPE[n.type], n.type)})` : ''}`;
    default: return '';
  }
}
/** the sentence (at most about 500 characters) around a statement – for quotes */
function excerpt(text: string, s: number, e: number) {
  const before = text.slice(Math.max(0, s - 250), s), after = text.slice(e, e + 250);
  const m = [...before.matchAll(/[.!?]["'»«“”)]?\s+|\n[ \t]*\n/g)].pop();
  const a = m ? s - before.length + m.index! + m[0].length : Math.max(0, s - 250);
  const n = /[.!?](?=["'»«“”)]?(?:\s|$))|\n[ \t]*\n/.exec(after);
  const b = n ? e + n.index + (n[0].startsWith('\n') ? 0 : 1) : Math.min(text.length, e + 250);
  return `${!m && a > 0 ? '… ' : ''}${text.slice(a, b).replace(/\s+/g, ' ').trim()}${!n && b < text.length ? ' …' : ''}`;
}

// ---- state -------------------------------------------------------------------------------------------------------------
interface DocsState {
  list: DocBrief[] | null; maxBytes: number; langsInfo: { id: string; cached: boolean }[]; error: string | null;
  docId: string | null; detail: DocDetail | null; loading: boolean;
  view: View; page: number; mark: Mark | null; image: boolean; wide: boolean;
  q: string; hits: DHit[] | null; searching: boolean;
  work: Record<string, Work>; ocr: boolean; langs: string;
  cmpId: string | null; cmp: DocDetail | null;
  set: (p: Partial<DocsState>) => void;
  load: () => Promise<void>;
  open: (id: string, at?: OpenAt) => Promise<void>;
  search: () => Promise<void>;
  importFiles: (files: File[]) => Promise<void>;
  importUrl: (url: string) => Promise<boolean>;
  readPdf: (id: string, data?: ArrayBuffer) => Promise<void>;
  remove: (id: string) => Promise<void>;
}
const setWork = (id: string, w: Work) => useDocs.setState((s) => ({ work: { ...s.work, [id]: w } }));
const clearWork = (id: string) => useDocs.setState((s) => { const w = { ...s.work }; delete w[id]; return { work: w }; });

function stepLabel(s: Step): string {
  const pct = s.progress !== undefined && s.progress > 0 && s.progress < 1 ? ` (${Math.round(s.progress * 100)} %)` : '';
  switch (s.phase) {
    case 'load': return tr('Dokument wird geöffnet …', 'Opening document …');
    case 'text': return tr(`Textebene: Seite ${s.page} von ${s.of}`, `Text layer: page ${s.page} of ${s.of}`);
    case 'ocr-init': return tr(`Texterkennung wird vorbereitet${pct}`, `Preparing text recognition${pct}`);
    case 'ocr': return tr(`Texterkennung: Seite ${s.page} von ${s.of}${pct}`, `Text recognition: page ${s.page} of ${s.of}${pct}`);
    default: return tr('Auswertung …', 'Analysing …');
  }
}

/** the request must stay below the server's limit: word positions, then line positions are left out if needed */
function fitBody(pages: DocPage[], info: PdfInfo) {
  const LIMIT = 44 * 1024 * 1024, bytes = (v: unknown) => new Blob([JSON.stringify(v)]).size;
  const full = { pages, info };
  if (bytes(full) <= LIMIT) return full;
  const lines = { pages: pages.map((p) => (p.layout ? { ...p, layout: { lines: p.layout.lines.map((l) => ({ ...l, items: [] })) } } : p)), info };
  if (bytes(lines) <= LIMIT) return lines;
  return { pages: pages.map((p) => ({ ...p, layout: undefined })), info };
}

async function afterImport(r: { doc: DocBrief; duplicate: boolean }, data?: () => Promise<ArrayBuffer>) {
  const S = useDocs.getState();
  await S.load();
  if (r.duplicate) toast(tr('Dieses Dokument ist bereits vorhanden (gleicher Inhalt).', 'This document is already present (same content).'));
  void S.open(r.doc.id);
  if (r.doc.status === 'pending' && r.doc.kind === 'pdf') await S.readPdf(r.doc.id, data ? await data() : undefined);
  else if (r.doc.status === 'error') toast(r.doc.note ?? tr('Das Dokument konnte nicht gelesen werden.', 'The document could not be read.'), 'err');
}

export const useDocs = create<DocsState>()((set, get) => ({
  list: null, maxBytes: 60 * 1024 * 1024, langsInfo: [], error: null,
  docId: null, detail: null, loading: false,
  view: 'summary', page: 1, mark: null, image: false, wide: false,
  q: '', hits: null, searching: false,
  work: {}, ocr: true, langs: 'deu+eng',
  cmpId: null, cmp: null,
  set: (p) => set(p),
  load: async () => {
    try { const r = await getJson('/api/docs'); set({ list: r.docs, maxBytes: r.maxBytes, langsInfo: r.ocrLangs, error: null }); }
    catch (e) { set({ error: msg(e) }); }
  },
  open: async (id, at) => {
    const same = get().docId === id;
    set({ docId: id, loading: true, ...(same ? {} : { detail: null, cmpId: null, cmp: null }) });
    try {
      const d: DocDetail = await getJson(`/api/docs/${encodeURIComponent(id)}`);
      if (get().docId !== id) return;
      if (!at) { set(same ? { detail: d, loading: false } : { detail: d, loading: false, view: 'summary', page: 1, mark: null }); return; }
      const page = at.page ?? 1, pg = d.pages.find((p) => p.page === page);
      let mark: Mark | null = null;
      if (pg && at.start !== undefined && at.end !== undefined && at.end <= pg.text.length) mark = { page, start: at.start, end: at.end };
      else if (pg && at.term) { const k = pg.text.toLowerCase().indexOf(at.term.toLowerCase()); if (k >= 0) mark = { page, start: k, end: k + at.term.length }; }
      set({ detail: d, loading: false, view: at.view ?? 'text', page, mark });
    } catch (e) { if (get().docId === id) { set({ loading: false }); toast(msg(e), 'err'); } }
  },
  search: async () => {
    const q = get().q.trim();
    if (q.length < 2) { set({ hits: null }); return; }
    set({ searching: true });
    try { const r = await getJson('/api/docs/search', { q }); set({ hits: r.hits, searching: false }); }
    catch (e) { set({ searching: false }); toast(msg(e), 'err'); }
  },
  importFiles: async (files) => {
    for (const f of files) {
      if (f.size > get().maxBytes) { toast(tr(`${f.name}: größer als ${size(get().maxBytes)}`, `${f.name}: larger than ${size(get().maxBytes)}`), 'err'); continue; }
      setWork('import', { label: tr(`„${f.name}" wird übernommen …`, `Importing "${f.name}" …`) });
      try {
        const r = await fetch('/api/docs/upload', { method: 'POST', headers: { 'Content-Type': f.type || 'application/octet-stream', 'x-file-name': encodeURIComponent(f.name) }, body: f });
        const body = await r.json().catch(() => null);
        if (!r.ok) throw new ApiError(r.status, body?.error ?? `HTTP ${r.status}`);
        clearWork('import');
        await afterImport(body, () => f.arrayBuffer());
      } catch (e) { toast(`${f.name}: ${msg(e)}`, 'err'); }
      finally { clearWork('import'); }
    }
  },
  importUrl: async (url) => {
    setWork('import', { label: tr('Adresse wird abgerufen …', 'Fetching the address …') });
    try { const r = await sendJson('POST', '/api/docs/fetch', { url }); clearWork('import'); await afterImport(r); return true; }
    catch (e) { toast(msg(e), 'err'); return false; }
    finally { clearWork('import'); }
  },
  readPdf: async (id, data) => {
    if (get().work[id]) return;
    const ac = new AbortController(), step = (label: string) => setWork(id, { label, abort: ac });
    step(tr('Dokument wird geöffnet …', 'Opening document …'));
    try {
      let buf = data;
      if (!buf) { const r = await fetch(`/api/docs/${encodeURIComponent(id)}/file`); if (!r.ok) throw new ApiError(r.status, tr('Originaldatei nicht lesbar', 'Original file not readable')); buf = await r.arrayBuffer(); }
      const { processPdf } = await import('./docproc');
      const { ocr, langs } = get();
      const res = await processPdf(buf, { ocr, maxOcrPages: MAX_OCR_PAGES, langs: langs.split('+'), signal: ac.signal, onStep: (s) => step(stepLabel(s)) });
      setWork(id, { label: tr('Auswertung …', 'Analysing …') });
      await sendJson('PUT', `/api/docs/${encodeURIComponent(id)}/pages`, fitBody(res.pages, res.info));
      const parts = [tr(`${res.info.pages} Seiten gelesen`, `${res.info.pages} pages read`)];
      if (res.info.ocrPages) parts.push(tr(`${res.info.ocrPages} davon per Texterkennung`, `${res.info.ocrPages} of them by text recognition`));
      if (res.info.ocrSkipped) parts.push(tr(`${res.info.ocrSkipped} Seiten ohne Textebene übersprungen`, `${res.info.ocrSkipped} pages without a text layer skipped`));
      toast(parts.join(', ') + '.');
    } catch (e) { toast(msg(e), 'err'); }
    finally { clearWork(id); await get().load(); if (get().docId === id) await get().open(id); }
  },
  remove: async (id) => {
    try {
      await sendJson('DELETE', `/api/docs/${encodeURIComponent(id)}`);
      if (get().docId === id) set({ docId: null, detail: null, cmpId: null, cmp: null });
      if (get().cmpId === id) set({ cmpId: null, cmp: null });
      set((s) => ({ hits: s.hits?.filter((h) => h.docId !== id) ?? null }));
      await get().load();
    } catch (e) { toast(msg(e), 'err'); }
  },
}));

/** a statement → its place in the page text */
const openClaim = (docId: string, c: { page: number; start: number | null; end: number | null }) => useDocs.getState().open(docId, { page: c.page, ...(c.start !== null && c.end !== null ? { start: c.start, end: c.end } : {}) });

/** a statement as a quoted location in the research project chosen last */
async function quoteToProject(d: DocDetail, c: Claim) {
  const pid = useIntel.getState().projectId;
  if (!pid) { toast(tr('Erst im Reiter „Projekte" ein Projekt anlegen oder wählen.', 'First create or choose a project in the "Projects" tab.')); return; }
  const pg = d.pages.find((p) => p.page === c.page);
  const where = `${d.doc.title}, ${unitLabel(d.doc.kind, c.page)}`;
  const body = `„${pg ? excerpt(pg.text, c.start, c.end) : c.text}“\n\n${tr('Fundstelle', 'Location')}: ${where}${d.doc.url ? `\n${tr('Quelle', 'Source')}: ${d.doc.url}` : ''}${c.kind !== 'summary' ? `\n${tr('Erkannt als', 'Read as')}: ${L(CLAIM_KIND[c.kind], c.kind)} – ${normText(c)}` : ''}`;
  try {
    await sendJson('POST', `/api/osint/projects/${pid}/items`, { kind: 'note', title: `${tr('Fundstelle', 'Location')}: ${where}`.slice(0, 300), body, data: { doc: d.doc.id, page: c.page, start: c.start, end: c.end } });
    toast(tr('Als Fundstelle ins Projekt übernommen.', 'Added to the project as a location.'));
  } catch (e) { toast(msg(e), 'err'); }
}

/** a company named in a document → the research search (sources and local records); the user decides what matches */
const searchCompany = (c: Claim) => { const n = c.norm ?? {}; void useIntel.getState().search(`${n.name ?? c.text}${n.form ? ' ' + n.form : ''}`.trim()); };

// ---- the tab -------------------------------------------------------------------------------------------------------------
export function DocsTab() {
  const t = useT();
  const docId = useDocs((s) => s.docId), hits = useDocs((s) => s.hits), error = useDocs((s) => s.error);
  const [drag, setDrag] = useState(false);
  useEffect(() => { void useDocs.getState().load(); }, []);
  const files = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');
  return (
    <div className={'row' + (drag ? ' doc-drop' : '')} data-doc-drop="" style={{ alignItems: 'stretch', flex: 1, minHeight: 0, gap: 0 }}
      onDragOver={(e) => { if (!files(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setDrag(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false); }}
      onDrop={(e) => { if (!files(e)) return; e.preventDefault(); e.stopPropagation(); setDrag(false); if (e.dataTransfer.files.length) void useDocs.getState().importFiles(Array.from(e.dataTransfer.files)); }}>
      <div style={{ width: 250, flex: 'none', borderRight: '1px solid var(--line)', overflow: 'auto' }}>
        <ImportBox />
        <SearchBox />
        {error && <div className="err" style={{ margin: 8 }}>{error}</div>}
        {hits ? <HitList /> : <DocList />}
      </div>
      <div className="grow" style={{ minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {docId ? <DocView /> : <Intro />}
      </div>
    </div>
  );
}

function ImportBox() {
  const t = useT();
  const [url, setUrl] = useState('');
  const ocr = useDocs((s) => s.ocr), langs = useDocs((s) => s.langs), info = useDocs((s) => s.langsInfo), busy = useDocs((s) => s.work.import);
  const file = useRef<HTMLInputElement>(null);
  const S = useDocs.getState();
  const go = async () => { const u = url.trim(); if (isUrl(u) && await S.importUrl(u)) setUrl(''); };
  const missing = info.filter((l) => langs.split('+').includes(l.id) && !l.cached);
  return (
    <div className="sec">
      <div className="row" style={{ gap: 6 }}>
        <button className="btn sm" disabled={!!busy} onClick={() => file.current?.click()}><FileUp size={11} />{t('Datei öffnen', 'Open file')}</button>
        <span className="dim2" style={{ fontSize: 10.5 }}>{t('oder hierher ziehen', 'or drop it here')}</span>
        <input ref={file} type="file" multiple hidden accept={ACCEPT} onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; if (f.length) void S.importFiles(f); }} />
      </div>
      <div className="row" style={{ gap: 4, marginTop: 6 }}>
        <input className="inp grow" style={{ height: 24, minWidth: 0 }} placeholder={t('https://… veröffentlichtes Dokument', 'https://… published document')} value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} />
        <button className="btn sm" disabled={!!busy || !isUrl(url.trim())} onClick={go}>{t('Abrufen', 'Fetch')}</button>
      </div>
      <label className="row" style={{ gap: 6, marginTop: 6, fontSize: 11.5, cursor: 'pointer' }}>
        <input type="checkbox" checked={ocr} onChange={(e) => S.set({ ocr: e.target.checked })} />
        <span className="grow">{t('Texterkennung für Seiten ohne Text', 'Text recognition for pages without text')}</span>
        <select className="inp" style={{ height: 22 }} value={langs} disabled={!ocr} onChange={(e) => S.set({ langs: e.target.value })} title={t('Sprachen der Texterkennung', 'Languages of the text recognition')}>
          <option value="deu+eng">DE + EN</option><option value="deu">DE</option><option value="eng">EN</option>
        </select>
      </label>
      {busy && <div className="row acc" style={{ fontSize: 11, marginTop: 6, gap: 6 }}><span className="spin" /><span className="ell">{busy.label}</span></div>}
      <div className="dim2" style={{ fontSize: 10.5, lineHeight: 1.45, marginTop: 6 }}>
        {t('Nur veröffentlichte, rechtmäßig zugängliche Dokumente – PDF, HTML, CSV, XML, JSON oder Text. Gelesen wird auf diesem Rechner; das Original bleibt unverändert gespeichert.', 'Only published, lawfully accessible documents – PDF, HTML, CSV, XML, JSON or text. Reading happens on this computer; the original is kept unchanged.')}
        {ocr && missing.length > 0 && ' ' + t(`Beim ersten Einsatz der Texterkennung werden die Sprachdaten (${missing.map((l) => L(LANG_NAME[l.id], l.id)).join(', ')}) einmalig aus dem offiziellen Tesseract-Verzeichnis geladen.`, `On first use of text recognition the language data (${missing.map((l) => L(LANG_NAME[l.id], l.id)).join(', ')}) is loaded once from the official Tesseract repository.`)}
      </div>
    </div>
  );
}

function SearchBox() {
  const t = useT();
  const q = useDocs((s) => s.q), searching = useDocs((s) => s.searching), hits = useDocs((s) => s.hits), n = useDocs((s) => s.list?.length ?? 0);
  const S = useDocs.getState();
  return (
    <div className="sec row" style={{ gap: 5 }}>
      <Search size={12} className="dim" />
      <input className="inp grow" style={{ height: 24, minWidth: 0 }} placeholder={t('Volltextsuche in allen Dokumenten', 'Full-text search in all documents')} value={q} disabled={!n} onChange={(e) => S.set({ q: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && S.search()} />
      {searching ? <span className="spin" /> : hits ? <button className="btn ghost icon sm" title={t('Suche schließen', 'Close search')} onClick={() => S.set({ hits: null, q: '' })}><X size={11} /></button> : null}
    </div>
  );
}

function Snippet({ s }: { s: string }) {
  return <>{s.split(/\[\[|\]\]/).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : <span key={i}>{p}</span>))}</>;
}

function HitList() {
  const t = useT();
  const hits = useDocs((s) => s.hits) ?? [];
  return (
    <div>
      <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{t('Fundstellen', 'Matches')}</span><span className="dim mono">{hits.length}{hits.length >= 80 ? '+' : ''}</span></div>
      {!hits.length && <div className="empty">{t('Kein Treffer.', 'No match.')}</div>}
      {hits.map((h, i) => (
        <div key={i} className="evt" onClick={() => useDocs.getState().open(h.docId, { page: h.page, term: /\[\[([^\]]+)\]\]/.exec(h.snippet)?.[1] })}>
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="ti ell" title={h.title}>{h.title}</div>
            <div className="me">{unitLabel(h.kind, h.page)}</div>
            <div className="snip">{<Snippet s={h.snippet} />}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function DocList() {
  const t = useT();
  const list = useDocs((s) => s.list), docId = useDocs((s) => s.docId), work = useDocs((s) => s.work);
  if (!list) return <div className="empty"><span className="spin" /></div>;
  return (
    <div>
      <div className="sec-h" style={{ margin: 0, padding: '7px 10px' }}><span className="lbl acc">{t('Dokumente', 'Documents')}</span><span className="dim mono">{list.length}</span></div>
      {!list.length && <div className="empty">{t('Noch keine Dokumente.', 'No documents yet.')}</div>}
      {list.map((d) => {
        const w = work[d.id];
        return (
          <div key={d.id} className="evt" style={{ background: d.id === docId ? 'var(--accent-bg)' : undefined }} onClick={() => useDocs.getState().open(d.id)}>
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="ti ell" title={d.title}>{d.title}</div>
              <div className="me ell">{KIND_LABEL[d.kind] ?? d.kind} · {d.pages ?? '–'} {d.unit === 'page' ? t('Seiten', 'pages') : t('Abschnitte', 'sections')} · {claimCount(d)} {t('Angaben', 'statements')} · {day(d.addedAt)}</div>
              {w ? <div className="me acc ell">{w.label}</div>
                : d.status === 'pending' ? <div className="me" style={{ color: 'var(--warn)' }}>{t('noch nicht gelesen', 'not read yet')}</div>
                : d.status === 'error' ? <div className="me" style={{ color: 'var(--danger)' }}>{t('nicht lesbar', 'not readable')}</div> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Intro() {
  const t = useT();
  return (
    <div style={{ overflow: 'auto', padding: '14px 16px', lineHeight: 1.6, fontSize: 12.5 }} className="dim">
      <div className="lbl acc" style={{ marginBottom: 8 }}>{t('Dokumentenanalyse', 'Document analysis')}</div>
      <p style={{ margin: '0 0 8px' }}>{t('Für veröffentlichte Dokumente: Geschäftsberichte, Jahresabschlüsse, veröffentlichte Verträge, Pressemitteilungen, Parlamentsdokumente und offene Datensätze.', 'For published documents: annual reports, financial statements, published contracts, press releases, parliamentary papers and open data sets.')}</p>
      <p style={{ margin: '0 0 8px' }}>{t('ATLAS liest den Text jeder Seite – bei gescannten Seiten per Texterkennung –, erkennt Unternehmensnamen, berufliche Funktionen, Kennzahlen, Datums- und Zeitangaben sowie Tabellen und zeigt zu jeder Angabe die Stelle im Dokument, auf Wunsch auf der Originalseite markiert.', 'ATLAS reads the text of every page – scanned pages by text recognition –, recognises company names, professional functions, figures, dates and periods as well as tables, and shows the place of every statement in the document, marked on the original page if you like.')}</p>
      <p style={{ margin: 0 }}>{t('Der Überblick besteht aus wörtlichen Sätzen des Dokuments; nichts wird umformuliert oder ergänzt. Personen erscheinen nur mit der im Dokument genannten beruflichen Funktion und werden nie über den Namen mit anderen Einträgen verknüpft.', 'The overview consists of sentences quoted verbatim from the document; nothing is reworded or added. Persons appear only with the professional function named in the document and are never linked to other entries by name.')}</p>
    </div>
  );
}

// ---- one document --------------------------------------------------------------------------------------------------------
function DocView() {
  const t = useT();
  const d = useDocs((s) => s.detail), loading = useDocs((s) => s.loading), view = useDocs((s) => s.view);
  if (!d) return <div className="empty">{loading ? <span className="spin" /> : t('Dokument nicht geladen.', 'Document not loaded.')}</div>;
  const n = d.claims.filter((c) => c.kind !== 'summary').length;
  const views: [View, string, number?][] = [['summary', t('Überblick', 'Overview')], ['claims', t('Angaben', 'Statements'), n], ['tables', t('Tabellen', 'Tables'), d.tables.length], ['text', d.doc.unit === 'page' ? t('Seiten', 'Pages') : t('Text', 'Text')], ['compare', t('Vergleich', 'Compare')]];
  return (
    <>
      <DocHead d={d} />
      <div className="win-tabs">{views.map(([id, label, k]) => <button key={id} className={view === id ? 'on' : ''} onClick={() => useDocs.getState().set({ view: id })}>{label}{k ? <span className="mono" style={{ marginLeft: 5, opacity: 0.7 }}>{k}</span> : null}</button>)}</div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        {d.doc.status !== 'ready' ? <NotReady d={d} />
          : view === 'summary' ? <SummaryView d={d} />
          : view === 'claims' ? <ClaimsView d={d} />
          : view === 'tables' ? <TablesView d={d} />
          : view === 'text' ? <TextView d={d} />
          : <CompareView d={d} />}
      </div>
    </>
  );
}

function DocHead({ d }: { d: DocDetail }) {
  const t = useT();
  const b = d.doc, w = useDocs((s) => s.work[b.id]);
  const S = useDocs.getState();
  const rename = async (v: string) => { if (!v || v === b.title) return; try { await sendJson('PUT', `/api/docs/${b.id}`, { title: v }); await S.load(); await S.open(b.id); } catch (e) { toast(msg(e), 'err'); } };
  const dates = [
    b.created && [t('erstellt laut PDF', 'created per PDF'), dayOf(b.created)], b.modified && [t('geändert laut PDF', 'modified per PDF'), dayOf(b.modified)],
    b.published && [t('veröffentlicht laut Seite', 'published per page'), dayOf(b.published)], b.lastModified && [t('Stand laut Server', 'server date'), dayOf(b.lastModified)],
  ].filter(Boolean) as [string, string][];
  return (
    <div className="sec" style={{ flex: 'none' }}>
      <div className="row" style={{ gap: 6 }}>
        <span className="chip">{KIND_LABEL[b.kind] ?? b.kind}</span>
        <input className="inp grow h2" style={{ border: '1px solid transparent', background: 'none', padding: '0 2px', fontWeight: 600, minWidth: 0 }} defaultValue={b.title} key={b.id + b.title} title={t('Titel ändern', 'Change title')} onBlur={(e) => rename(e.target.value.trim())} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
        <a className="btn sm" href={`/api/docs/${b.id}/file`} download title={t('Unverändertes Original herunterladen', 'Download the unchanged original')}><Download size={11} />{t('Original', 'Original')}</a>
        <AddDocToProject doc={b} />
        {b.kind === 'pdf' && <button className="btn sm ghost icon" disabled={!!w} title={t('Neu einlesen – mit den aktuellen Einstellungen der Texterkennung', 'Read again – with the current text recognition settings')} onClick={() => S.readPdf(b.id)}><RefreshCw size={12} /></button>}
        <button className="btn sm ghost icon danger" title={t('Dokument löschen', 'Delete document')} onClick={() => { if (window.confirm(t(`„${b.title}" mit allen ausgelesenen Angaben löschen?`, `Delete "${b.title}" with all statements read from it?`))) void S.remove(b.id); }}><Trash2 size={12} /></button>
      </div>
      <div className="dim" style={{ fontSize: 11, marginTop: 5, lineHeight: 1.6 }}>
        {b.url
          ? <>{t('Quelle', 'Source')}: <a href={b.url} target="_blank" rel="noreferrer" className="acc" style={{ textDecoration: 'none', wordBreak: 'break-all' }}>{b.url.replace(/^https?:\/\//, '').slice(0, 90)} <ExternalLink size={9} style={{ verticalAlign: -1 }} /></a> · {t('abgerufen', 'retrieved')} {stamp(b.retrievedAt)}{b.finalUrl ? <> · {t('weitergeleitet zu', 'redirected to')} <span className="mono" style={{ wordBreak: 'break-all' }}>{b.finalUrl.replace(/^https?:\/\//, '').slice(0, 70)}</span></> : null}</>
          : <>{t('Eigene Datei', 'Own file')}: <span className="mono">{b.fileName ?? '–'}</span> · {t('übernommen', 'imported')} {stamp(b.addedAt)}</>}
        <br />
        {b.pages ?? '–'} {b.unit === 'page' ? t('Seiten', 'pages') : t('Abschnitte', 'sections')}
        {b.ocrPages ? ` · ${b.ocrPages} ${t('per Texterkennung', 'by text recognition')}` : ''}
        {b.lang ? ` · ${t('Sprache', 'language')} ${b.lang.toUpperCase()}` : ''} · {size(b.bytes)}
        {dates.map(([k, v]) => ` · ${k} ${v}`).join('')}
        {' · '}<span className="mono" title={`SHA-256 ${b.sha256}`}>SHA-256 {b.sha256.slice(0, 12)}…</span>
      </div>
      {w && <div className="row acc" style={{ fontSize: 11.5, marginTop: 6, gap: 6 }}><span className="spin" /><span className="ell grow">{w.label}</span>{w.abort && <button className="btn sm ghost" onClick={() => w.abort!.abort()}>{t('Abbrechen', 'Cancel')}</button>}</div>}
      {b.truncated && <div style={{ color: 'var(--warn)', fontSize: 11, marginTop: 4 }}>{t('Sehr umfangreich: ausgewertet wurden nur die ersten 2000 Seiten bzw. 8 MB Text.', 'Very large: only the first 2000 pages or 8 MB of text were analysed.')}</div>}
      {b.ocrSkipped > 0 && <div style={{ color: 'var(--warn)', fontSize: 11, marginTop: 4 }}>{t(`${b.ocrSkipped} Seiten ohne Textebene wurden nicht erkannt (Texterkennung höchstens ${MAX_OCR_PAGES} Seiten je Durchgang); ihr Inhalt fehlt in Suche und Angaben.`, `${b.ocrSkipped} pages without a text layer were not recognised (text recognition at most ${MAX_OCR_PAGES} pages per run); their content is missing from search and statements.`)}</div>}
    </div>
  );
}

function AddDocToProject({ doc }: { doc: DocBrief }) {
  const t = useT();
  const [open, setOpen] = useState(false), [list, setList] = useState<{ id: string; name: string }[] | null>(null), [name, setName] = useState('');
  const load = async () => { try { setList((await getJson('/api/osint/projects')).projects); } catch (e) { toast(msg(e), 'err'); } };
  const add = async (pid: string) => {
    try { const r = await sendJson('POST', `/api/osint/projects/${pid}/items`, { kind: 'document', ref: doc.id }); toast(r.duplicate ? t('Bereits im Projekt.', 'Already in the project.') : t('Zum Projekt hinzugefügt.', 'Added to the project.')); useIntel.getState().set({ projectId: pid }); setOpen(false); }
    catch (e) { toast(msg(e), 'err'); }
  };
  const create = async () => { if (!name.trim()) return; try { const r = await sendJson('POST', '/api/osint/projects', { name: name.trim() }); setName(''); await add(r.id); } catch (e) { toast(msg(e), 'err'); } };
  return (
    <span style={{ position: 'relative' }}>
      <button className="btn sm" onClick={() => { setOpen(!open); if (!open) void load(); }}><FolderPlus size={11} />{t('Zum Projekt', 'To project')}</button>
      {open && (
        <div className="menu" style={{ position: 'absolute', top: 28, right: 0, zIndex: 20, minWidth: 240, background: 'var(--panel-2)', border: '1px solid var(--line-2)', padding: 6 }}>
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

function NotReady({ d }: { d: DocDetail }) {
  const t = useT();
  const w = useDocs((s) => s.work[d.doc.id]);
  if (w) return <div className="empty"><span className="spin" /></div>;
  if (d.doc.status === 'error') return <div className="err" style={{ margin: 10 }}>{d.doc.note ?? t('Das Dokument konnte nicht gelesen werden.', 'The document could not be read.')}</div>;
  return (
    <div className="empty">
      {t('Der Text dieses PDF wurde noch nicht gelesen.', 'The text of this PDF has not been read yet.')}
      <div style={{ marginTop: 8 }}><button className="btn sm primary" onClick={() => useDocs.getState().readPdf(d.doc.id)}>{t('Jetzt lesen', 'Read now')}</button></div>
    </div>
  );
}

function Loc({ d, c }: { d: DocBrief; c: { page: number; start: number | null; end: number | null } }) {
  return <a className="mono acc" style={{ cursor: 'pointer', textDecoration: 'none', whiteSpace: 'nowrap' }} onClick={(e) => { e.stopPropagation(); void openClaim(d.id, c); }}>{unitLabel(d.kind, c.page)}</a>;
}
function Block({ title, n, children, note }: { title: string; n?: number; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="sec">
      <div className="sec-h"><span className="lbl acc">{title}</span>{n !== undefined && <span className="dim mono">{n}</span>}</div>
      {note && <div className="dim2" style={{ fontSize: 10.5, lineHeight: 1.45, marginBottom: 6 }}>{note}</div>}
      {children}
    </div>
  );
}

function SummaryView({ d }: { d: DocDetail }) {
  const t = useT();
  const doc = d.doc;
  const x = useMemo(() => {
    const sum = d.claims.filter((c) => c.kind === 'summary');
    const figs: Claim[] = [], seen = new Set<string>();
    for (const c of d.claims) {
      if (c.kind !== 'figure' || !c.norm?.label || c.norm.change) continue;
      const k = `${c.norm.label}|${c.norm.period ?? c.norm.column ?? ''}|${c.norm.unit}`;
      if (seen.has(k)) continue;
      seen.add(k); figs.push(c);
      if (figs.length >= 14) break;
    }
    const firstOf = <T,>(list: Claim[], key: (c: Claim) => string) => { const m = new Map<string, { c: Claim; n: number }>(); for (const c of list) { const k = key(c); const e = m.get(k); if (e) e.n++; else m.set(k, { c, n: 1 }); } return [...m.values()]; };
    const companies = firstOf(d.claims.filter((c) => c.kind === 'company'), (c) => String(c.norm?.name ?? c.text).toLowerCase()).sort((a, b) => b.n - a.n).slice(0, 16);
    const functions = firstOf(d.claims.filter((c) => c.kind === 'function'), (c) => `${c.norm?.role}|${c.norm?.name}`.toLowerCase()).slice(0, 14);
    const days = d.claims.filter((c) => c.kind === 'date' && c.norm?.type === 'date').sort((a, b) => String(a.norm.value).localeCompare(String(b.norm.value)));
    const periods = firstOf(d.claims.filter((c) => c.kind === 'date' && ['fiscal', 'quarter', 'half'].includes(c.norm?.type)), (c) => String(c.norm.value)).sort((a, b) => b.n - a.n).slice(0, 8);
    return { sum, figs, companies, functions, days, periods };
  }, [d]);
  const empty = !x.sum.length && !x.figs.length && !x.companies.length && !x.functions.length && !x.days.length;
  return (
    <>
      {empty && <div className="empty">{d.pages.some((p) => p.text.trim()) ? t('In diesem Dokument wurden keine Angaben erkannt.', 'No statements were recognised in this document.') : t('Das Dokument enthält keinen lesbaren Text.', 'The document contains no readable text.')}</div>}
      {x.sum.length > 0 && (
        <Block title={t('Kernsätze', 'Key sentences')} n={x.sum.length} note={t('Wörtlich aus dem Dokument, ausgewählt nach dem Gewicht der Begriffe im ganzen Dokument – nicht umformuliert, nicht ergänzt.', 'Quoted verbatim from the document, chosen by the weight of their terms across the whole document – not reworded, nothing added.')}>
          {x.sum.map((c) => (
            <div key={c.id} className="row" style={{ alignItems: 'flex-start', gap: 8, padding: '4px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="grow" style={{ lineHeight: 1.5 }}>„{c.text}“</span><Loc d={doc} c={c} />
              <button className="btn ghost icon sm" title={t('Als Fundstelle ins zuletzt gewählte Projekt', 'As a location into the project chosen last')} onClick={() => quoteToProject(d, c)}><Quote size={10} /></button>
            </div>
          ))}
        </Block>
      )}
      {x.figs.length > 0 && (
        <Block title={t('Kennzahlen', 'Figures')} n={d.claims.filter((c) => c.kind === 'figure').length} note={t('Erste Nennung je Bezeichnung und Zeitraum. Im Fließtext stammen Bezeichnung und Zeitraum aus demselben Satz, in Tabellen aus Zeilenbeschriftung und Spaltenkopf. Bezeichnungen sind nicht zwingend gleich abgegrenzt – im Original prüfen.', 'First mention per label and period. In running text label and period come from the same sentence, in tables from the row label and the column head. Labels are not necessarily defined alike – check in the original.')}>
          <table className="t">
            <thead><tr><th>{t('Kennzahl', 'Figure')}</th><th>{t('Zeitraum / Spalte', 'Period / column')}</th><th className="num">{t('Wert', 'Value')}</th><th>{t('Wortlaut', 'Wording')}</th><th /></tr></thead>
            <tbody>{x.figs.map((c) => <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => openClaim(doc.id, c)}><td>{c.norm.label}</td><td>{c.norm.column ? `„${c.norm.column}“` : <span className="mono">{c.norm.period ?? '–'}</span>}</td><td className="num">{fmtFig(c.norm)}</td><td className="dim">{c.text}</td><td><Loc d={doc} c={c} /></td></tr>)}</tbody>
          </table>
        </Block>
      )}
      {x.companies.length > 0 && (
        <Block title={t('Unternehmen und Organisationen', 'Companies and organisations')} n={new Set(d.claims.filter((c) => c.kind === 'company').map((c) => String(c.norm?.name ?? c.text).toLowerCase())).size} note={t('Erkannt an der Rechtsform; häufigste zuerst. Ein gleicher Name ist noch kein Nachweis desselben Unternehmens – die Lupe sucht in der Recherche, zugeordnet wird nichts.', 'Recognised by the legal form; most frequent first. An identical name does not by itself prove the same company – the magnifier searches in research, nothing is matched automatically.')}>
          <div className="row" style={{ flexWrap: 'wrap', gap: 5 }}>
            {x.companies.map(({ c, n }) => <span key={c.id} className="row" style={{ gap: 1 }}><button className="btn sm" onClick={() => openClaim(doc.id, c)} title={t(`${n}× genannt – erste Nennung öffnen`, `named ${n}× – open the first mention`)}>{c.norm?.name ?? c.text} <span className="dim">{c.norm?.form}</span>{n > 1 && <span className="mono dim">{n}×</span>}</button><button className="btn sm ghost icon" title={t('In der Recherche suchen', 'Search in research')} onClick={() => searchCompany(c)}><Search size={10} /></button></span>)}
          </div>
        </Block>
      )}
      {x.functions.length > 0 && (
        <Block title={t('Berufliche Funktionen', 'Professional functions')} n={new Set(d.claims.filter((c) => c.kind === 'function').map((c) => `${c.norm?.role}|${c.norm?.name}`.toLowerCase())).size} note={t('Nur Personen mit der im Dokument genannten Funktion. Keine Verknüpfung über den Namen mit anderen Einträgen.', 'Only persons with the function named in the document. No linking to other entries by name.')}>
          {x.functions.map(({ c }) => <div key={c.id} className="row" style={{ padding: '3px 0', fontSize: 12, gap: 8 }}><span className="dim" style={{ minWidth: 130 }}>{c.norm?.role}</span><span className="grow">{c.norm?.name}</span><Loc d={doc} c={c} /></div>)}
        </Block>
      )}
      {(x.days.length > 0 || x.periods.length > 0) && (
        <Block title={t('Zeitbezug', 'Time reference')}>
          <div className="kvt">
            {x.days.length > 0 && <><div>{t('Früheste Datumsangabe', 'Earliest date')}</div><div>{x.days[0].norm.value} <Loc d={doc} c={x.days[0]} /></div><div>{t('Späteste Datumsangabe', 'Latest date')}</div><div>{x.days[x.days.length - 1].norm.value} <Loc d={doc} c={x.days[x.days.length - 1]} /></div></>}
            {x.periods.length > 0 && <><div>{t('Genannte Zeiträume', 'Periods named')}</div><div>{x.periods.map(({ c, n }) => `${c.norm.value}${n > 1 ? ` (${n}×)` : ''}`).join(' · ')}</div></>}
          </div>
        </Block>
      )}
    </>
  );
}

function ClaimsView({ d }: { d: DocDetail }) {
  const t = useT();
  const [kind, setKind] = useState('all'), [f, setF] = useState(''), [limit, setLimit] = useState(300);
  const pid = useIntel((s) => s.projectId);
  const all = useMemo(() => d.claims.filter((c) => c.kind !== 'summary'), [d]);
  const counts = useMemo(() => { const m: Record<string, number> = { all: all.length }; for (const c of all) m[c.kind] = (m[c.kind] ?? 0) + 1; return m; }, [all]);
  const list = useMemo(() => { const q = f.trim().toLowerCase(); return all.filter((c) => (kind === 'all' || c.kind === kind) && (!q || `${c.text} ${normText(c)}`.toLowerCase().includes(q))); }, [all, kind, f]);
  const kinds: [string, string][] = [['all', t('Alle', 'All')], ['company', L(CLAIM_KIND.company, 'company')], ['function', L(CLAIM_KIND.function, 'function')], ['figure', L(CLAIM_KIND.figure, 'figure')], ['date', L(CLAIM_KIND.date, 'date')]];
  return (
    <>
      <div className="sec">
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          <div className="seg">{kinds.map(([k, l]) => <button key={k} className={kind === k ? 'on' : ''} onClick={() => { setKind(k); setLimit(300); }}>{l} <span className="mono">{counts[k] ?? 0}</span></button>)}</div>
          <input className="inp grow" style={{ height: 24, minWidth: 120 }} placeholder={t('Filtern …', 'Filter …')} value={f} onChange={(e) => { setF(e.target.value); setLimit(300); }} />
        </div>
        <div className="dim2" style={{ fontSize: 10.5, marginTop: 6, lineHeight: 1.45 }}>{t('Nach festen Regeln erkannt; „Einstufung" beschreibt die Regel, keine statistische Wahrscheinlichkeit. Personen nur mit der im Dokument genannten Funktion – ein gleicher Name heißt nicht dieselbe Person. Ein Klick öffnet die Fundstelle.', 'Recognised by fixed rules; "rating" describes the rule, not a statistical probability. Persons only with the function named in the document – an identical name does not mean the same person. A click opens the location.')}</div>
      </div>
      {list.length > 0 && (
        <table className="t">
          <thead><tr><th>{t('Art', 'Kind')}</th><th>{t('Wortlaut im Dokument', 'Wording in the document')}</th><th>{t('Gelesen als', 'Read as')}</th><th>{t('Stelle', 'Place')}</th><th>{t('Einstufung', 'Rating')}</th><th /></tr></thead>
          <tbody>
            {list.slice(0, limit).map((c) => (
              <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => openClaim(d.doc.id, c)}>
                <td><span className="chip" style={{ color: KIND_COLOR[c.kind] }}>{L(CLAIM_KIND[c.kind], c.kind)}</span></td>
                <td style={{ maxWidth: 300, wordBreak: 'break-word' }}>{c.text}</td>
                <td className="dim" style={{ wordBreak: 'break-word' }}>{normText(c)}</td>
                <td><Loc d={d.doc} c={c} /></td>
                <td className="dim">{level(c.confidence)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{c.kind === 'company' && <button className="btn ghost icon sm" title={t('In der Recherche suchen – zugeordnet wird nichts', 'Search in research – nothing is matched automatically')} onClick={(e) => { e.stopPropagation(); searchCompany(c); }}><Search size={10} /></button>}<button className="btn ghost icon sm" title={pid ? t('Als Fundstelle ins zuletzt gewählte Projekt', 'As a location into the project chosen last') : t('Erst im Reiter „Projekte" ein Projekt wählen', 'First choose a project in the "Projects" tab')} onClick={(e) => { e.stopPropagation(); void quoteToProject(d, c); }}><Quote size={10} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {list.length > limit && <div className="sec row" style={{ gap: 8 }}><button className="btn sm" onClick={() => setLimit(limit + 500)}>{t(`Weitere ${Math.min(500, list.length - limit)} zeigen`, `Show ${Math.min(500, list.length - limit)} more`)}</button><span className="dim">{list.length} {t('insgesamt', 'in total')}</span></div>}
      {!list.length && <div className="empty">{t('Keine Angaben dieser Art erkannt.', 'No statements of this kind recognised.')}</div>}
    </>
  );
}

function TablesView({ d }: { d: DocDetail }) {
  const t = useT();
  const [all, setAll] = useState<Record<number, boolean>>({});
  if (!d.tables.length) return <div className="empty">{t('Keine Tabellen erkannt. In PDF-Dateien werden Tabellen an der Anordnung des Textes erkannt (mindestens drei Zeilen mit drei Spalten und Zahlen).', 'No tables recognised. In PDF files tables are recognised by the layout of the text (at least three rows with three columns and numbers).')}</div>;
  const csv = (tb: DTable, k: number) => {
    const prov = [tr('dokument', 'document'), tr('fundstelle', 'location'), tr('quelle_url', 'source_url'), tr('abgerufen_utc', 'retrieved_utc'), tr('erkannt', 'recognised')];
    const pv = [d.doc.title, unitLabel(d.doc.kind, tb.page), d.doc.url ?? '', d.doc.retrievedAt ? new Date(d.doc.retrievedAt).toISOString() : '', L(METHOD[tb.method], tb.method)];
    const width = Math.max(tb.header?.length ?? 0, ...tb.rows.map((r) => r.length));
    const head = Array.from({ length: width }, (_, i) => tb.header?.[i] || `${tr('spalte', 'column')}_${i + 1}`);
    const text = toCsv([[...head, ...prov], ...tb.rows.map((r) => [...Array.from({ length: width }, (_, i) => r[i] ?? ''), ...pv])]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); // toCsv starts with the BOM
    a.download = `${d.doc.title.replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'dokument'}-${tr('tabelle', 'table')}-${k + 1}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };
  return (
    <>
      <div className="sec dim2" style={{ fontSize: 10.5, lineHeight: 1.45 }}>{t('Tabellen aus PDF-Seiten werden an der Anordnung des Textes erkannt; Spaltengrenzen und Kopfzeile im Original prüfen. Der Export enthält Dokument, Fundstelle und Quelle in jeder Zeile.', 'Tables in PDF pages are recognised by the layout of the text; check column borders and header in the original. The export carries document, location and source in every row.')}</div>
      {d.tables.map((tb, k) => {
        const rows = all[tb.id] ? tb.rows : tb.rows.slice(0, 40);
        return (
          <div className="sec" key={tb.id} style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div className="row" style={{ gap: 8, padding: '0 10px 6px' }}>
              <Table size={12} className="dim" />
              <b style={{ fontWeight: 500 }}>{t('Tabelle', 'Table')} {k + 1}</b>
              <span className="dim" style={{ fontSize: 11 }}>{L(METHOD[tb.method], tb.method)} · {tb.rows.length}{tb.total > tb.rows.length ? ` ${t('von', 'of')} ${tb.total}` : ''} {t('Zeilen', 'rows')}</span>
              <span className="grow" />
              <Loc d={d.doc} c={tb} />
              <button className="btn sm" onClick={() => csv(tb, k)}><Download size={11} />CSV</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="t">
                {tb.header && <thead><tr>{tb.header.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>}
                <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={/^[+\-−–]?[\d.,\s]+%?$/.test(c) ? 'num' : undefined}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
            {tb.rows.length > rows.length && <div style={{ padding: '6px 10px 0' }}><button className="btn sm" onClick={() => setAll({ ...all, [tb.id]: true })}>{t(`Alle ${tb.rows.length} Zeilen zeigen`, `Show all ${tb.rows.length} rows`)}</button></div>}
          </div>
        );
      })}
    </>
  );
}

// ---- page text and original page ----------------------------------------------------------------------------------------
let pdfCache: { id: string; p: Promise<PDFDocumentProxy> } | null = null;
function pdfOf(id: string): Promise<PDFDocumentProxy> {
  if (pdfCache?.id !== id) {
    const old = pdfCache;
    const p = (async () => {
      const r = await fetch(`/api/docs/${encodeURIComponent(id)}/file`);
      if (!r.ok) throw new ApiError(r.status, tr('Originaldatei nicht lesbar', 'Original file not readable'));
      const { openPdf } = await import('./docproc');
      return openPdf(await r.arrayBuffer());
    })();
    p.catch(() => { if (pdfCache?.p === p) pdfCache = null; });
    pdfCache = { id, p };
    old?.p.then((x) => x.loadingTask.destroy()).catch(() => {});
  }
  return pdfCache.p;
}

interface Box { x: number; y: number; w: number; h: number }
/** the marked characters of a page as boxes on the page (fractions of its size), from the stored line layout */
export function boxesFor(lines: DocLine[], start: number, end: number, ocr: boolean): Box[] {
  const out: Box[] = [];
  let off = 0;
  for (const l of lines) {
    const ls = off, le = off + l.text.length;
    off = le + 1;
    if (!l.text || le <= start || ls >= end) continue;
    const a = Math.max(start, ls) - ls, b = Math.min(end, le) - ls;
    const spans: { a: number; b: number; x: number; w: number }[] = [];
    let pos = 0;
    for (const it of l.items ?? []) { const k = l.text.indexOf(it.s, pos); if (k < 0 || !it.s) continue; spans.push({ a: k, b: k + it.s.length, x: it.x, w: it.w }); pos = k + it.s.length; }
    const xAt = (c: number) => {
      for (const s of spans) if (c >= s.a && c <= s.b) return s.x + ((c - s.a) / Math.max(1, s.b - s.a)) * s.w;
      const next = spans.find((s) => s.a >= c);
      return next ? next.x : spans.length ? spans[spans.length - 1].x + spans[spans.length - 1].w : NaN;
    };
    let x0 = xAt(a), x1 = xAt(b);
    if (!Number.isFinite(x0) || !Number.isFinite(x1) || x1 <= x0) { x0 = 0.04; x1 = 0.96; }
    // text layer: y is the baseline, h the font size; text recognition: y is the bottom of the line box, h its height
    out.push(ocr ? { x: x0, y: l.y - l.h, w: x1 - x0, h: l.h } : { x: x0, y: l.y - 0.85 * l.h, w: x1 - x0, h: 1.12 * l.h });
  }
  return out;
}

function PageImage({ id, page, mark, ocr }: { id: string; page: number; mark: Mark | null; ocr: boolean }) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(true), [err, setErr] = useState<string | null>(null), [boxes, setBoxes] = useState<Box[]>([]);
  useEffect(() => {
    let off = false;
    setBusy(true); setErr(null);
    (async () => {
      try {
        const pdf = await pdfOf(id);
        if (page < 1 || page > pdf.numPages) throw new Error(tr('Seite nicht im Original', 'Page not in the original'));
        const p = await pdf.getPage(page);
        const el = host.current;
        if (!el || off) return;
        const w = Math.max(300, el.clientWidth);
        const { renderPage } = await import('./docproc');
        const c = await renderPage(p, (w / p.getViewport({ scale: 1 }).width) * Math.min(2, window.devicePixelRatio || 1));
        if (off) return;
        el.querySelector('canvas')?.remove();
        el.prepend(c);
      } catch (e) { if (!off) setErr(msg(e)); }
      finally { if (!off) setBusy(false); }
    })();
    return () => { off = true; };
  }, [id, page]);
  useEffect(() => {
    let off = false;
    setBoxes([]);
    if (!mark || mark.page !== page) return;
    getJson(`/api/docs/${encodeURIComponent(id)}/layout/${page}`).then((r) => { if (!off) setBoxes(boxesFor(r.lines ?? [], mark.start, mark.end, ocr)); }).catch(() => {});
    return () => { off = true; };
  }, [id, page, mark?.page, mark?.start, mark?.end, ocr]);
  useEffect(() => { if (boxes.length) host.current?.querySelector('.doc-hl')?.scrollIntoView({ block: 'center' }); }, [boxes]);
  return (
    <div>
      {busy && <div className="dim row" style={{ gap: 6, fontSize: 11, marginBottom: 6 }}><span className="spin" />{t('Originalseite wird gezeichnet …', 'Drawing the original page …')}</div>}
      {err && <div className="err" style={{ marginBottom: 6 }}>{err}</div>}
      <div ref={host} className="doc-img">{boxes.map((b, i) => <div key={i} className="doc-hl" style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }} />)}</div>
    </div>
  );
}

function TextView({ d }: { d: DocDetail }) {
  const t = useT();
  const page = useDocs((s) => s.page), mark = useDocs((s) => s.mark), image = useDocs((s) => s.image), wide = useDocs((s) => s.wide);
  const S = useDocs.getState();
  const pg = d.pages.find((p) => p.page === page) ?? d.pages[0];
  const markRef = useRef<HTMLElement>(null);
  const [goto, setGoto] = useState('');
  useEffect(() => { (markRef.current ?? null)?.scrollIntoView({ block: 'center' }); }, [d.doc.id, pg?.page, mark?.start, mark?.end]);
  if (!pg) return <div className="empty">{t('Kein Text vorhanden.', 'No text available.')}</div>;
  const m = mark && mark.page === pg.page && mark.end <= pg.text.length ? mark : null;
  const max = d.pages.length, isPdf = d.doc.kind === 'pdf';
  const go = (p: number) => S.set({ page: Math.min(max, Math.max(1, p)), mark: null });
  const onPage = d.claims.filter((c) => c.page === pg.page && c.kind !== 'summary').length;
  return (
    <>
      <div className="sec row" style={{ gap: 6, position: 'sticky', top: 0, background: 'var(--panel)', zIndex: 2 }}>
        <button className="btn sm ghost icon" disabled={pg.page <= 1} onClick={() => go(pg.page - 1)} title={t('Vorherige', 'Previous')}><ChevronLeft size={13} /></button>
        <span className="mono" style={{ fontSize: 11.5 }}>{isPdf ? t('Seite', 'Page') : t('Abschnitt', 'Section')}</span>
        <input className="inp mono" style={{ width: 52, height: 22, textAlign: 'center' }} value={goto || String(pg.page)} onFocus={(e) => e.target.select()} onChange={(e) => setGoto(e.target.value.replace(/\D/g, ''))} onBlur={() => { if (goto) go(Number(goto)); setGoto(''); }} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
        <span className="mono dim" style={{ fontSize: 11.5 }}>/ {max}</span>
        <button className="btn sm ghost icon" disabled={pg.page >= max} onClick={() => go(pg.page + 1)} title={t('Nächste', 'Next')}><ChevronRight size={13} /></button>
        {pg.ocr && <span className="chip" style={{ color: 'var(--warn)' }} title={t('Text dieser Seite per Texterkennung aus dem Seitenbild gewonnen – Lesefehler möglich', 'Text of this page obtained by text recognition from the page image – reading errors possible')}>{t('Texterkennung', 'Text recognition')}{pg.conf !== null ? ` ${Math.round(pg.conf)} %` : ''}</span>}
        <span className="dim" style={{ fontSize: 11 }}>{onPage} {t('Angaben auf dieser Seite', 'statements on this page')}</span>
        <span className="grow" />
        {isPdf && <button className={'btn sm' + (image ? ' on' : '')} onClick={() => S.set({ image: !image })} title={t('Originalseite neben dem Text zeigen; die markierte Stelle wird auf der Seite hervorgehoben', 'Show the original page next to the text; the marked place is highlighted on the page')}><ImageIcon size={11} />{t('Originalseite', 'Original page')}</button>}
        {isPdf && image && <button className={'btn sm' + (wide ? ' on' : '')} onClick={() => S.set({ wide: !wide })} title={t('Originalseite in voller Breite, ohne Textspalte', 'Original page at full width, without the text column')}><Maximize2 size={11} />{t('Volle Breite', 'Full width')}</button>}
      </div>
      <div className="row" style={{ alignItems: 'flex-start', gap: 10, padding: '0 10px 10px' }}>
        {isPdf && image && <div style={{ flex: '1 1 50%', minWidth: 0 }}><PageImage key={wide ? 'wide' : 'half'} id={d.doc.id} page={pg.page} mark={m} ocr={pg.ocr} /></div>}
        <div className="doc-text" style={{ flex: '1 1 50%', minWidth: 0, display: isPdf && image && wide ? 'none' : undefined }}>
          {!pg.text.trim() ? <span className="dim">{isPdf ? t('Diese Seite hat keine Textebene und wurde nicht per Texterkennung gelesen.', 'This page has no text layer and was not read by text recognition.') : t('Leerer Abschnitt.', 'Empty section.')}</span>
            : m ? <>{pg.text.slice(0, m.start)}<mark ref={markRef}>{pg.text.slice(m.start, m.end)}</mark>{pg.text.slice(m.end)}</> : pg.text}
        </div>
      </div>
    </>
  );
}

// ---- comparison of two documents -----------------------------------------------------------------------------------------
interface Para { t: string; n: string; page: number }
function paragraphs(d: DocDetail): Para[] {
  const out: Para[] = [];
  for (const p of d.pages) for (const raw of p.text.split(/\n[ \t]*\n/)) { const t = raw.replace(/\s+/g, ' ').trim(); if (t.length >= 3) out.push({ t, n: t.toLowerCase(), page: p.page }); }
  return out;
}
type Op = { op: '=' | '-' | '+'; a?: number; b?: number };
/** paragraph diff: longest common subsequence while the table stays small, otherwise a comparison without order */
export function diffParas(A: Para[], B: Para[]): { ops: Op[]; ordered: boolean } {
  const ids = new Map<string, number>(), id = (s: string) => { let v = ids.get(s); if (v === undefined) { v = ids.size; ids.set(s, v); } return v; };
  const a = A.map((p) => id(p.n)), b = B.map((p) => id(p.n)), n = a.length, m = b.length;
  if (n * m > 4_000_000) {
    const cnt = new Map<number, number>();
    for (const x of b) cnt.set(x, (cnt.get(x) ?? 0) + 1);
    const ops: Op[] = [];
    a.forEach((x, i) => { const c = cnt.get(x) ?? 0; if (c > 0) { cnt.set(x, c - 1); ops.push({ op: '=', a: i }); } else ops.push({ op: '-', a: i }); });
    const left = new Map<number, number>();
    for (const x of a) left.set(x, (left.get(x) ?? 0) + 1);
    b.forEach((x, j) => { const c = left.get(x) ?? 0; if (c > 0) left.set(x, c - 1); else ops.push({ op: '+', b: j }); });
    return { ops, ordered: false };
  }
  const W = m + 1, Lt = new Uint16Array((n + 1) * W);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) Lt[i * W + j] = a[i] === b[j] ? Lt[(i + 1) * W + j + 1] + 1 : Math.max(Lt[(i + 1) * W + j], Lt[i * W + j + 1]);
  const ops: Op[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push({ op: '=', a: i, b: j }); i++; j++; }
    else if (Lt[(i + 1) * W + j] >= Lt[i * W + j + 1]) ops.push({ op: '-', a: i++ });
    else ops.push({ op: '+', b: j++ });
  }
  while (i < n) ops.push({ op: '-', a: i++ });
  while (j < m) ops.push({ op: '+', b: j++ });
  return { ops, ordered: true };
}

function CompareView({ d }: { d: DocDetail }) {
  const t = useT();
  const list = useDocs((s) => s.list) ?? [], cmpId = useDocs((s) => s.cmpId), cmp = useDocs((s) => s.cmp);
  const [busy, setBusy] = useState(false), [hunks, setHunks] = useState(40);
  const others = list.filter((x) => x.id !== d.doc.id && x.status === 'ready');
  const pick = async (id: string) => {
    if (!id) { useDocs.getState().set({ cmpId: null, cmp: null }); return; }
    setBusy(true);
    try { const r: DocDetail = await getJson(`/api/docs/${encodeURIComponent(id)}`); useDocs.getState().set({ cmpId: id, cmp: r }); setHunks(40); }
    catch (e) { toast(msg(e), 'err'); }
    finally { setBusy(false); }
  };
  const B = cmp && cmp.doc.id === cmpId ? cmp : null;
  const r = useMemo(() => {
    if (!B) return null;
    const figKey = (c: Claim) => `${c.norm.label}|${c.norm.period ?? '–'}|${c.norm.unit}`;
    const figs = (x: DocDetail) => { const m = new Map<string, Claim>(); for (const c of x.claims) if (c.kind === 'figure' && c.norm?.label && c.norm.period && !c.norm.change && !m.has(figKey(c))) m.set(figKey(c), c); return m; };
    const fa = figs(d), fb = figs(B);
    const sameFig = [...fa.entries()].filter(([k]) => fb.has(k)).map(([k, a]) => ({ k, a, b: fb.get(k)! }));
    const names = (x: DocDetail, kind: string, key: (c: Claim) => string) => { const m = new Map<string, Claim>(); for (const c of x.claims) if (c.kind === kind && !m.has(key(c))) m.set(key(c), c); return m; };
    const coKey = (c: Claim) => String(c.norm?.name ?? c.text).toLowerCase().replace(/\s+/g, ' ');
    const fnKey = (c: Claim) => `${c.norm?.role}|${c.norm?.name}`.toLowerCase().replace(/\s+/g, ' ');
    const split = (ma: Map<string, Claim>, mb: Map<string, Claim>) => ({ both: [...ma.keys()].filter((k) => mb.has(k)).map((k) => [ma.get(k)!, mb.get(k)!] as const), onlyA: [...ma.values()].filter((c, i) => !mb.has([...ma.keys()][i])), onlyB: [...mb.entries()].filter(([k]) => !ma.has(k)).map(([, c]) => c) });
    const co = split(names(d, 'company', coKey), names(B, 'company', coKey)), fn = split(names(d, 'function', fnKey), names(B, 'function', fnKey));
    const pa = paragraphs(d), pb = paragraphs(B), diff = diffParas(pa, pb);
    const same = diff.ops.filter((o) => o.op === '=').length;
    // change hunks: runs of removed/added paragraphs with the unchanged paragraph before them as context
    const hs: { ctx: Para | null; ops: Op[] }[] = [];
    let cur: { ctx: Para | null; ops: Op[] } | null = null, last: Para | null = null;
    for (const o of diff.ops) {
      if (o.op === '=') { if (cur) { hs.push(cur); cur = null; } last = pa[o.a!]; continue; }
      cur ??= { ctx: diff.ordered ? last : null, ops: [] };
      cur.ops.push(o);
    }
    if (cur) hs.push(cur);
    return { sameFig, co, fn, pa, pb, diff, same, hs, sim: pa.length + pb.length ? (2 * same) / (pa.length + pb.length) : 1 };
  }, [d, B]);
  const nameA = d.doc.title, nameB = B?.doc.title ?? '';
  return (
    <>
      <div className="sec">
        <div className="row" style={{ gap: 6 }}>
          <span className="dim" style={{ fontSize: 11.5 }}>{t('Vergleichen mit', 'Compare with')}</span>
          <select className="inp grow" value={cmpId ?? ''} onChange={(e) => pick(e.target.value)} style={{ minWidth: 0 }}>
            <option value="">{others.length ? t('– Dokument wählen –', '– choose a document –') : t('– kein weiteres gelesenes Dokument –', '– no other document read –')}</option>
            {others.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          </select>
          {busy && <span className="spin" />}
        </div>
        <div className="dim2" style={{ fontSize: 10.5, marginTop: 6, lineHeight: 1.45 }}>{t('Vergleicht Wortlaut (Absätze), Kennzahlen mit gleicher Bezeichnung und gleichem Zeitraum, Unternehmen und Funktionen. Übereinstimmungen und Unterschiede betreffen den Text der Dokumente; sie sagen nichts über Personen oder Verhalten aus.', 'Compares wording (paragraphs), figures with the same label and period, companies and functions. Matches and differences concern the text of the documents; they say nothing about persons or conduct.')}</div>
      </div>
      {r && B && (
        <>
          <Block title={t('Wortlaut', 'Wording')} note={r.diff.ordered ? undefined : t('Sehr lange Dokumente: Absätze werden ohne Reihenfolge verglichen.', 'Very long documents: paragraphs are compared without their order.')}>
            <div className="kvt">
              <div>{t('Absätze', 'Paragraphs')}</div><div>A {r.pa.length} · B {r.pb.length}</div>
              <div>{t('Gleich', 'Identical')}</div><div>{r.same}</div>
              <div>{t('Nur in A', 'Only in A')}</div><div>{r.pa.length - r.same}</div>
              <div>{t('Nur in B', 'Only in B')}</div><div>{r.pb.length - r.same}</div>
              <div>{t('Übereinstimmung', 'Agreement')}</div><div>{nf(r.sim * 100, 1)} %</div>
            </div>
            <div className="dim" style={{ fontSize: 11, margin: '8px 0 4px' }}>A = {nameA} · B = {nameB}</div>
            {r.hs.slice(0, hunks).map((h, i) => (
              <div key={i} style={{ margin: '8px 0' }}>
                {h.ctx && <div className="diff-ctx">{h.ctx.t.length > 160 ? '… ' + h.ctx.t.slice(-160) : h.ctx.t}</div>}
                {h.ops.map((o, k) => { const p = o.op === '-' ? r.pa[o.a!] : r.pb[o.b!]; return <div key={k} className={o.op === '-' ? 'diff-del' : 'diff-add'}><span className="mono dim" style={{ marginRight: 6 }}>{o.op === '-' ? 'A' : 'B'} · <a className="acc" style={{ cursor: 'pointer', textDecoration: 'none' }} onClick={() => useDocs.getState().open(o.op === '-' ? d.doc.id : B.doc.id, { page: p.page, term: p.t.slice(0, 40) })}>{unitLabel(o.op === '-' ? d.doc.kind : B.doc.kind, p.page)}</a></span>{p.t.length > 900 ? p.t.slice(0, 900) + ' …' : p.t}</div>; })}
              </div>
            ))}
            {r.hs.length > hunks && <button className="btn sm" onClick={() => setHunks(hunks + 60)}>{t(`Weitere ${Math.min(60, r.hs.length - hunks)} Änderungen`, `${Math.min(60, r.hs.length - hunks)} more changes`)}</button>}
            {!r.hs.length && <div className="dim">{t('Der Wortlaut beider Dokumente stimmt absatzweise überein.', 'The wording of both documents is identical paragraph by paragraph.')}</div>}
          </Block>
          <Block title={t('Kennzahlen mit gleicher Bezeichnung und gleichem Zeitraum', 'Figures with the same label and period')} n={r.sameFig.length} note={t('Nur Kennzahlen mit erkanntem Zeitraum (im Satz oder im Spaltenkopf). Abweichungen können auf Korrekturen, andere Abgrenzungen oder Rundung zurückgehen – im Original prüfen.', 'Only figures with a recognised period (in the sentence or the column head). Differences can come from corrections, different definitions or rounding – check in the original.')}>
            {r.sameFig.length ? (
              <table className="t">
                <thead><tr><th>{t('Kennzahl', 'Figure')}</th><th>{t('Zeitraum', 'Period')}</th><th className="num">A</th><th className="num">B</th><th className="num">{t('Differenz', 'Difference')}</th></tr></thead>
                <tbody>{r.sameFig.map(({ k, a, b }) => {
                  const dv = b.norm.value - a.norm.value, rel = a.norm.value ? dv / Math.abs(a.norm.value) : null, differs = Math.abs(dv) > Math.abs(a.norm.value) * 0.005;
                  return <tr key={k}><td>{a.norm.label}</td><td className="mono">{a.norm.period ?? '–'}</td><td className="num" title={a.norm.column ? `${t('Spalte', 'Column')} „${a.norm.column}“` : undefined}>{fmtFig(a.norm)} <Loc d={d.doc} c={a} /></td><td className="num" title={b.norm.column ? `${t('Spalte', 'Column')} „${b.norm.column}“` : undefined}>{fmtFig(b.norm)} <Loc d={B.doc} c={b} /></td><td className="num" style={{ color: differs ? 'var(--warn)' : 'var(--text-3)' }}>{differs ? `${dv > 0 ? '+' : ''}${fmtFig({ ...a.norm, value: dv })}${rel !== null ? ` (${dv > 0 ? '+' : ''}${nf(rel * 100, 1)} %)` : ''}` : t('gleich', 'same')}</td></tr>;
                })}</tbody>
              </table>
            ) : <div className="dim">{t('Keine Kennzahl mit gleicher Bezeichnung, gleichem Zeitraum und gleicher Einheit in beiden Dokumenten.', 'No figure with the same label, period and unit in both documents.')}</div>}
          </Block>
          <SetCompare title={t('Unternehmen und Organisationen', 'Companies and organisations')} s={r.co} A={d.doc} B={B.doc} label={(c) => `${c.norm?.name ?? c.text} ${c.norm?.form ?? ''}`.trim()} />
          <SetCompare title={t('Berufliche Funktionen', 'Professional functions')} s={r.fn} A={d.doc} B={B.doc} label={(c) => `${c.norm?.role}: ${c.norm?.name}`} note={t('Gleicher Wortlaut von Funktion und Name in beiden Dokumenten – das belegt nicht, dass es dieselbe Person ist.', 'Same wording of function and name in both documents – this does not prove it is the same person.')} />
        </>
      )}
    </>
  );
}

function SetCompare({ title, s, A, B, label, note }: { title: string; s: { both: readonly (readonly [Claim, Claim])[]; onlyA: Claim[]; onlyB: Claim[] }; A: DocBrief; B: DocBrief; label: (c: Claim) => string; note?: string }) {
  const t = useT();
  if (!s.both.length && !s.onlyA.length && !s.onlyB.length) return null;
  const col = (head: string, items: ReactNode[]) => (
    <div style={{ flex: '1 1 0', minWidth: 0 }}>
      <div className="lbl dim" style={{ marginBottom: 4 }}>{head} <span className="mono">{items.length}</span></div>
      {items.slice(0, 60)}
      {items.length > 60 && <div className="dim2" style={{ fontSize: 11 }}>+ {items.length - 60}</div>}
    </div>
  );
  const row = (c: Claim, d: DocBrief, k: string) => <div key={k} className="row" style={{ fontSize: 12, padding: '2px 0', gap: 6 }}><span className="ell grow">{label(c)}</span><Loc d={d} c={c} /></div>;
  return (
    <Block title={title} note={note}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
        {col(t('In beiden', 'In both'), s.both.map(([a, b], i) => <div key={'b' + i} className="row" style={{ fontSize: 12, padding: '2px 0', gap: 6 }}><span className="ell grow">{label(a)}</span><Loc d={A} c={a} /><Loc d={B} c={b} /></div>))}
        {col(t('Nur in A', 'Only in A'), s.onlyA.map((c, i) => row(c, A, 'a' + i)))}
        {col(t('Nur in B', 'Only in B'), s.onlyB.map((c, i) => row(c, B, 'n' + i)))}
      </div>
    </Block>
  );
}

if (typeof window !== 'undefined') (window as any).__atlasDocs = useDocs; // test hook, like window.__atlasIntel
