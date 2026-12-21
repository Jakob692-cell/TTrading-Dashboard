// ORION window: ask questions about the integrated data; every answer lists its sources with status and data time,
// the method used and its limits. Rows are numbered like the marks on the globe.
import { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Crosshair, ExternalLink, Eraser, Settings2, MapPin } from 'lucide-react';
import { useStore, useT } from '../app/store';
import { sendJson } from '../app/api';
import { utcDateTime, age, num } from '../app/format';
import { StatusChip } from '../ui/LayerPanel';
import { Win } from '../ui/Win';
import { EXAMPLES, roleLabel, type Answer, type Row, type Src } from './intents';
import { useOrion, ask, show, clearMarks, clearThread, setFollow, refreshStatus, type Turn } from './state';
import '../styles/orion.css';

export function Sources({ list }: { list: Src[] }) {
  const t = useT();
  if (!list.length) return null;
  return (
    <div className="or-src">
      <div className="lbl">{t('Quellen', 'Sources')}</div>
      {list.map((s, i) => (
        <div key={i} className="or-src-row">
          <StatusChip status={s.status ?? null} />
          <span className="ell">{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.name} <ExternalLink size={9} /></a> : s.name}</span>
          <span className="grow" />
          <span className="mono dim2">{s.role ? `${roleLabel(s.role)}${s.period ? ` ${s.period}` : ''}` : s.dataTime ? `${t('Stand', 'as of')} ${utcDateTime(s.dataTime)}` : s.fetchedAt ? `${t('abgerufen', 'fetched')} ${age(s.fetchedAt)}` : ''}{s.stale ? ` · ${t('Zwischenspeicher', 'cache')}` : ''}</span>
          {s.error && <div className="err or-src-err">{s.error}</div>}
        </div>
      ))}
    </div>
  );
}

export function Rows({ rows, more }: { rows: Row[]; more?: number }) {
  const t = useT();
  return (
    <div className="or-rows">
      {rows.map((r) => {
        const click = r.pick ?? (r.ask ? () => void ask(r.ask!) : undefined);
        return (
          <div key={r.key} className={`or-row ${click ? 'click' : ''}`} onClick={click} title={r.ask ? t('Als Frage stellen', 'Ask this') : undefined}>
            {r.n || r.color ? <span className="or-n" style={{ borderColor: r.color ?? 'var(--line-2)', color: r.n ? 'var(--text)' : 'transparent' }}>{r.n ?? '·'}</span> : <span className="or-n none" />}
            <div className="or-row-main">
              <div className="row"><span className="or-row-t">{r.title}</span><span className="grow" />{r.value && <span className="mono or-val">{r.value}</span>}</div>
              {r.sub && <div className="or-sub">{r.sub}</div>}
            </div>
            {r.url && /^https?:\/\//.test(r.url) && <a className="btn ghost icon sm" href={r.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} title={t('Originalquelle', 'Original source')}><ExternalLink size={11} /></a>}
          </div>
        );
      })}
      {!!more && <div className="or-more">{t(`… und ${num(more)} weitere`, `… and ${num(more)} more`)}</div>}
    </div>
  );
}

function AnswerCard({ turn, active }: { turn: Turn; active: boolean }) {
  const t = useT();
  const a = turn.answer as Answer;
  const hasGlobe = !!(a.marks?.length || a.focus || a.layers?.length);
  return (
    <div className={`or-ans ${a.error ? 'error' : ''} ${active ? 'active' : ''}`}>
      <div className="row or-ans-h">
        <span className="or-ans-title">{a.title}</span><span className="grow" />
        {hasGlobe && <button className="btn ghost icon sm" title={t('Auf dem Globus zeigen', 'Show on the globe')} onClick={() => show(turn.id)}><MapPin size={12} /></button>}
      </div>
      {a.lines.map((l, i) => <p key={i}>{l}</p>)}
      {!!a.rows?.length && <Rows rows={a.rows} more={a.more} />}
      {!!a.acts?.length && <div className="row or-acts">{a.acts.map((x, i) => <button key={i} className="btn sm" onClick={x.run}>{x.label}</button>)}</div>}
      <Sources list={a.sources} />
      <div className="or-meta">
        {a.method && <div><span className="lbl">{t('Methode', 'Method')}</span> {a.method}</div>}
        {a.caveat && <div><span className="lbl">{t('Grenzen', 'Limits')}</span> {a.caveat}</div>}
        <div className="mono dim2">{turn.via === 'model' ? t(`Frage über lokales Modell ${turn.model} zugeordnet${turn.rewrite ? ` („${turn.rewrite}“)` : ''}; Antwort aus Regeln`, `question mapped by local model ${turn.model}${turn.rewrite ? ` ("${turn.rewrite}")` : ''}; answer from rules`) : t('regelbasiert', 'rule-based')} · {num(turn.ms ?? 0)} ms</div>
      </div>
    </div>
  );
}

function Setup({ close }: { close: () => void }) {
  const t = useT();
  const status = useOrion((s) => s.status), err = useOrion((s) => s.statusErr);
  const [provider, setProvider] = useState(status?.provider ?? 'none');
  const [url, setUrl] = useState(status?.ollama?.url ?? 'http://127.0.0.1:11434');
  const [model, setModel] = useState(status?.model ?? '');
  const [busy, setBusy] = useState(false);
  useEffect(() => { void refreshStatus(true); }, []);
  useEffect(() => { if (status) { setProvider(status.provider); if (status.ollama?.url) setUrl(status.ollama.url); setModel(status.model ?? ''); } }, [status?.provider, status?.model, status?.ollama?.url]);
  const save = async () => {
    setBusy(true);
    try { await sendJson('POST', '/api/settings', { 'orion.provider': provider, 'orion.ollamaUrl': url.trim(), 'orion.ollamaModel': model.trim() }); await refreshStatus(true); }
    catch (e: any) { useOrion.setState({ statusErr: String(e?.message ?? e) }); }
    setBusy(false);
  };
  const o = status?.ollama;
  return (
    <div className="or-setup">
      <div className="lbl acc">{t('Lokales Sprachmodell (optional)', 'Local language model (optional)')}</div>
      <p className="dim">{t('ORION arbeitet ohne KI-Dienst. Optional kann ein lokal laufendes Ollama Fragen zuordnen, die keine Regel erkennt. Das Modell schreibt keine Antworten; Zahlen kommen immer aus den Datensätzen. Es werden keine Daten an Dritte gesendet.', 'ORION works without an AI service. Optionally a locally running Ollama can map questions that no rule recognises. The model never writes answers; numbers always come from the datasets. No data is sent to third parties.')}</p>
      <div className="seg" style={{ marginBottom: 8 }}>
        <button className={provider === 'none' ? 'on' : ''} onClick={() => setProvider('none')}>{t('Nur Regeln', 'Rules only')}</button>
        <button className={provider === 'ollama' ? 'on' : ''} onClick={() => setProvider('ollama')}>{t('Ollama (lokal)', 'Ollama (local)')}</button>
      </div>
      {provider === 'ollama' && (
        <div className="or-setup-f">
          <label className="lbl">URL</label><input className="inp" value={url} onChange={(e) => setUrl(e.target.value)} spellCheck={false} />
          <label className="lbl">{t('Modell', 'Model')}</label>
          {o?.models?.length ? <select className="inp" value={model} onChange={(e) => setModel(e.target.value)}><option value="">{t('– wählen –', '– choose –')}</option>{o.models.map((m) => <option key={m} value={m}>{m}</option>)}</select>
            : <input className="inp" value={model} placeholder="qwen3:8b" onChange={(e) => setModel(e.target.value)} spellCheck={false} />}
        </div>
      )}
      <div className="mono dim2" style={{ margin: '6px 0' }}>
        {o ? (o.reachable ? t(`Ollama erreichbar · ${o.models.length} Modelle installiert`, `Ollama reachable · ${o.models.length} models installed`) : t(`Ollama nicht erreichbar (${o.error ?? '–'})`, `Ollama not reachable (${o.error ?? '–'})`)) : t('Ollama-Status unbekannt', 'Ollama status unknown')}
      </div>
      {err && <div className="err" style={{ marginBottom: 6 }}>{err}</div>}
      <div className="row"><button className="btn sm primary" disabled={busy} onClick={save}>{t('Speichern', 'Save')}</button><button className="btn sm" onClick={close}>{t('Schließen', 'Close')}</button></div>
    </div>
  );
}

export function OrionWin() {
  const t = useT();
  const open = useStore((s) => !!s.wins.orion?.open);
  const lang = useStore((s) => s.lang);
  const turns = useOrion((s) => s.turns), active = useOrion((s) => s.active), follow = useOrion((s) => s.follow), history = useOrion((s) => s.history);
  const status = useOrion((s) => s.status);
  const [q, setQ] = useState(''), [hi, setHi] = useState(-1), [setup, setSetup] = useState(false);
  const inp = useRef<HTMLInputElement>(null), thread = useRef<HTMLDivElement>(null);
  const busy = turns.some((x) => x.busy);
  useEffect(() => { if (open) { setTimeout(() => inp.current?.focus(), 40); if (!status) void refreshStatus(); } else clearMarks(); }, [open]);
  // a new question and its answer are shown from their start (the thread scrolls, the page does not)
  useEffect(() => { const el = thread.current, all = el?.querySelectorAll<HTMLElement>('.or-turn'), last = all?.[all.length - 1]; if (el && last) el.scrollTop = Math.max(0, last.offsetTop - 4); }, [turns.length, turns[turns.length - 1]?.busy]);
  if (!open) return null;
  const submit = () => { const v = q.trim(); if (!v) return; setQ(''); setHi(-1); void ask(v); };
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); submit(); }
    else if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); const n = Math.min(history.length - 1, hi + 1); setHi(n); setQ(history[n]); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi - 1; setHi(n); setQ(n >= 0 ? history[n] : ''); }
    else if (e.key === 'Escape') { (e.target as HTMLInputElement).blur(); }
  };
  const mode = status?.provider === 'ollama' ? t(`Regeln + lokales Modell${status.model ? ` (${status.model})` : ''}`, `rules + local model${status.model ? ` (${status.model})` : ''}`) : t('regelbasiert · lokal · ohne KI-Dienst', 'rule-based · local · no AI service');
  return (
    <Win id="orion" title="ORION" count={turns.length || undefined} minW={340} minH={260}
      tools={<>
        <button className={`btn ghost icon sm ${follow ? 'on' : ''}`} title={follow ? t('Globus folgt den Antworten (Ebenen, Kamera) – ausschalten', 'Globe follows the answers (layers, camera) – switch off') : t('Globus folgt den Antworten nicht – einschalten', 'Globe does not follow the answers – switch on')} onClick={() => setFollow(!follow)}><Crosshair size={12} /></button>
        <button className={`btn ghost icon sm ${setup ? 'on' : ''}`} title={t('Lokales Sprachmodell einrichten', 'Set up a local language model')} onClick={() => setSetup(!setup)}><Settings2 size={12} /></button>
        <button className="btn ghost icon sm" title={t('Verlauf leeren', 'Clear conversation')} disabled={!turns.length} onClick={clearThread}><Eraser size={12} /></button>
      </>}>
      <div className="or-wrap">
        {setup && <Setup close={() => setSetup(false)} />}
        <div className="or-thread" ref={thread}>
          {!turns.length && (
            <div className="or-intro">
              <p>{t('ORION beantwortet Fragen aus den Daten von ATLAS: Ereignisse, Messwerte, Kennzahlen, Meldungen, Orte, Ebenen und Recherche. Jede Antwort nennt Quelle, Status und Datenstand – erfundene Werte gibt es nicht.', 'ORION answers questions from the data in ATLAS: events, measurements, indicators, headlines, places, layers and research. Every answer names source, status and data time – there are no invented values.')}</p>
              <div className="or-ex">{EXAMPLES.slice(0, 12).map(([d, e]) => <button key={d} className="btn sm" onClick={() => void ask(lang === 'de' ? d : e)}>{lang === 'de' ? d : e}</button>)}</div>
            </div>
          )}
          {turns.map((x) => (
            <div key={x.id} className="or-turn">
              <div className="or-q"><span className="mono dim2">{new Date(x.at).toLocaleTimeString(lang === 'de' ? 'de-DE' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}</span> {x.q}</div>
              {x.busy ? <div className="or-busy"><span className="or-spin" />{t('Daten werden abgefragt …', 'Querying data …')}</div> : x.answer && <AnswerCard turn={x} active={x.id === active} />}
            </div>
          ))}
        </div>
        <div className="or-in">
          <input ref={inp} className="inp" value={q} maxLength={300} placeholder={t('Frage an ORION, z. B. „Erdbeben in Japan“', 'Ask ORION, e.g. "earthquakes in Japan"')} onChange={(e) => { setQ(e.target.value); setHi(-1); }} onKeyDown={onKey} aria-label={t('Frage an ORION', 'Question to ORION')} />
          <button className="btn icon primary" onClick={submit} disabled={!q.trim() || busy} title={t('Fragen (Enter)', 'Ask (Enter)')}><CornerDownLeft size={13} /></button>
        </div>
        <div className="or-foot mono dim2">{mode}</div>
      </div>
    </Win>
  );
}
