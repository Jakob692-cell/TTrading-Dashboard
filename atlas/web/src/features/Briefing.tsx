// Daily world briefing: a fixed set of questions, each answered by an ORION question type from the integrated data,
// shown together in one window and as a printable page. Every section keeps its own sources (status, data time),
// method and limits; a failing source is named and nothing is filled in. The sections stand side by side in a fixed
// order – they are not weighed against each other and no causes are claimed.
import { useEffect, useRef, useState } from 'react';
import { MapPin, Printer, RotateCw } from 'lucide-react';
import { Win } from '../ui/Win';
import { useStore, useT, tr } from '../app/store';
import { statusLabel, utcDateTime } from '../app/format';
import { StatusChip } from '../ui/LayerPanel';
import { byId, roleLabel, type Answer, type Src } from '../orion/intents';
import { parse } from '../orion/parse';
import { Rows, Sources } from '../orion/Orion';
import { showAnswer, useOrion } from '../orion/state';

interface Sec { id: string; intent: string; label: [string, string]; q: [string, string] }
/** the questions of the briefing, in the order they are shown and printed */
export const BRIEFING: Sec[] = [
  { id: 'findings', intent: 'anomalies', label: ['Auffälligkeiten (Event Engine)', 'Findings (event engine)'], q: ['Auffälligkeiten', 'findings'] },
  { id: 'quakes', intent: 'quakes', label: ['Erdbeben ab M 4,5 (24 h)', 'Earthquakes M 4.5+ (24 h)'], q: ['stärkste Erdbeben der letzten 24 Stunden ab M 4,5', 'strongest earthquakes last 24 hours M 4.5'] },
  { id: 'gdacs', intent: 'alerts', label: ['Katastrophenwarnungen (GDACS)', 'Disaster alerts (GDACS)'], q: ['GDACS Katastrophen', 'GDACS disasters'] },
  { id: 'dwd', intent: 'dwd', label: ['Amtliche Wetterwarnungen (DWD)', 'Official weather warnings (DWD)'], q: ['Unwetterwarnungen', 'severe weather warnings'] },
  { id: 'gauges', intent: 'gauges', label: ['Pegel an Bundeswasserstraßen', 'Gauges on federal waterways'], q: ['Pegel Hochwasser', 'water levels high'] },
  { id: 'chokepoints', intent: 'chokepoints', label: ['Schiffsverkehr an Meerengen', 'Shipping at chokepoints'], q: ['Schiffsverkehr Meerengen', 'shipping chokepoints'] },
  { id: 'space', intent: 'space', label: ['Weltraumwetter', 'Space weather'], q: ['Weltraumwetter', 'space weather'] },
  { id: 'volcanoes', intent: 'volcanoes', label: ['Vulkanaktivität', 'Volcanic activity'], q: ['Vulkane', 'volcanoes'] },
  { id: 'fires', intent: 'fires', label: ['Aktive Feuer (Satellit)', 'Active fires (satellite)'], q: ['Waldbrände weltweit', 'wildfires worldwide'] },
  { id: 'launches', intent: 'launches', label: ['Raketenstarts', 'Rocket launches'], q: ['Raketenstarts', 'rocket launches'] },
  { id: 'news', intent: 'news', label: ['Meldungen', 'Headlines'], q: ['Nachrichten', 'news'] },
];
const ROWS = 5;
const LS_DAILY = 'atlas.briefing.daily', LS_DAY = 'atlas.briefing.day';
const today = () => new Date().toISOString().slice(0, 10);
const lsGet = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

type SecState = { state: 'loading' } | { state: 'done'; a: Answer; ms: number };

/** one section, answered like the matching ORION question; never rejects – a failure becomes a stated error */
async function runSection(s: Sec): Promise<Answer> {
  const label = tr(...s.label);
  try {
    const it = byId(s.intent);
    if (!it) throw new Error(`question type ${s.intent} missing`);
    return await it.run(await parse(useStore.getState().lang === 'en' ? s.q[1] : s.q[0]));
  } catch (e: any) {
    return { intent: s.intent, title: label, error: true, lines: [tr(`Dieser Abschnitt konnte nicht erstellt werden: ${e?.message ?? e}`, `This section could not be compiled: ${e?.message ?? e}`)], sources: [], method: '' };
  }
}

/** the weakest state among a section's sources, for the chip in its heading */
const ORDER = ['UNAVAILABLE', 'OFFLINE', 'HISTORICAL', 'ESTIMATED', 'FORECAST', 'DELAYED', 'PERIODIC', 'LIVE'];
function worst(list: Src[]): string | null {
  let best: string | null = null;
  // reference sources (comparison periods) are historical by nature and say nothing about how current the section is
  for (const s of list) if (s.status && !s.role && (best === null || ORDER.indexOf(s.status) < ORDER.indexOf(best))) best = s.status;
  return best;
}

export function BriefingWin() {
  const t = useT();
  const open = useStore((s) => !!s.wins.briefing?.open);
  const lang = useStore((s) => s.lang);
  const [secs, setSecs] = useState<Record<string, SecState>>({});
  const [at, setAt] = useState<number | null>(null);
  const [daily, setDaily] = useState(() => lsGet(LS_DAILY) === '1');
  const gen = useRef(0);

  const load = () => {
    const my = ++gen.current;
    setAt(Date.now());
    setSecs(Object.fromEntries(BRIEFING.map((s) => [s.id, { state: 'loading' } as SecState])));
    for (const s of BRIEFING) {
      const t0 = performance.now();
      void runSection(s).then((a) => { if (gen.current === my) setSecs((o) => ({ ...o, [s.id]: { state: 'done', a, ms: Math.round(performance.now() - t0) } })); });
    }
  };
  // compiled when the window opens; again after 15 minutes or when the interface language changes
  useEffect(() => { if (open) { lsSet(LS_DAY, today()); if (!at || Date.now() - at > 15 * 60e3) load(); } }, [open]);
  useEffect(() => { if (open && at) load(); }, [lang]);
  // "open once a day": the first start of a new day opens the briefing
  useEffect(() => { if (lsGet(LS_DAILY) === '1' && lsGet(LS_DAY) !== today()) useStore.getState().openWin('briefing'); }, []);

  const done = BRIEFING.filter((s) => secs[s.id]?.state === 'done').length;
  const ready = done === BRIEFING.length;
  const show = (a: Answer) => { useOrion.setState({ active: null }); showAnswer(a); };

  return (
    <Win id="briefing" title={t('Tagesbriefing', 'Daily briefing')}
      tools={<>
        <button className="btn ghost icon sm" title={t('Neu abfragen', 'Query again')} onClick={load}><RotateCw size={13} /></button>
        <button className="btn ghost icon sm" title={t('Drucken / als PDF speichern', 'Print / save as PDF')} disabled={!ready}
          onClick={() => { try { openPrint(BRIEFING.map((s) => ({ s, a: (secs[s.id] as any).a as Answer })), at ?? Date.now()); } catch (e: any) { useStore.getState().toast(String(e?.message ?? e), 'err'); } }}><Printer size={13} /></button>
      </>}>
      <div className="sec bf-head">
        <div className="row"><span className="mono">{at ? `${t('Stand', 'As of')} ${utcDateTime(at)}` : ''}</span><span className="grow" /><span className="mono dim2">{ready ? t(`${BRIEFING.length} Abschnitte`, `${BRIEFING.length} sections`) : t(`${done} von ${BRIEFING.length} Abschnitten …`, `${done} of ${BRIEFING.length} sections …`)}</span></div>
        <div className="dim2 bf-note">{t('Zusammenstellung aus den eingebundenen Quellen in fester Reihenfolge. Die Abschnitte werden nicht gegeneinander gewichtet; Ursachen werden nicht behauptet. Ein Klick auf eine Zeile zeigt den Eintrag auf dem Globus.', 'Compiled from the integrated sources in a fixed order. The sections are not weighed against each other; no causes are claimed. Click a row to show the entry on the globe.')}</div>
        <label className="row bf-daily"><input type="checkbox" checked={daily} onChange={(e) => { setDaily(e.target.checked); lsSet(LS_DAILY, e.target.checked ? '1' : '0'); }} /> {t('beim ersten Start eines Tages öffnen', 'open on the first start of a day')}</label>
      </div>
      {BRIEFING.map((s) => {
        const st = secs[s.id];
        const a = st?.state === 'done' ? st.a : null;
        const rows = a?.rows ?? [];
        const onGlobe = !!(a && (a.marks?.length || a.focus || a.layers?.length));
        return (
          <section key={s.id} className={`sec bf-sec ${a?.error ? 'error' : ''}`} data-sec={s.id}>
            <div className="row bf-h">
              <span className="bf-t">{t(...s.label)}</span><span className="grow" />
              {a && <StatusChip status={a.error && !a.sources.length ? 'UNAVAILABLE' : worst(a.sources)} />}
              {onGlobe && <button className="btn ghost icon sm" title={t('Auf dem Globus zeigen (Markierungen, Ebene, Kamera)', 'Show on the globe (marks, layer, camera)')} onClick={() => show(a!)}><MapPin size={12} /></button>}
            </div>
            {!a ? <div className="dim2 bf-wait"><span className="or-spin" />{t('wird abgefragt …', 'querying …')}</div> : <>
              {a.lines.map((l, i) => <p key={i} className="bf-p">{l}</p>)}
              {!!rows.length && <Rows rows={rows.slice(0, ROWS)} more={Math.max(0, rows.length - ROWS) + (a.more ?? 0)} />}
              {!!a.acts?.length && <div className="row or-acts">{a.acts.map((x, i) => <button key={i} className="btn sm" onClick={x.run}>{x.label}</button>)}</div>}
              <Sources list={a.sources} />
              {(a.method || a.caveat) && <div className="or-meta">
                {a.method && <div><span className="lbl">{t('Methode', 'Method')}</span> {a.method}</div>}
                {a.caveat && <div><span className="lbl">{t('Grenzen', 'Limits')}</span> {a.caveat}</div>}
              </div>}
            </>}
          </section>
        );
      })}
    </Win>
  );
}

// ---- printable page (own window: "Drucken → Als PDF speichern") ------------------------------------------------------
const esc = (v: any) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const link = (url: string | null | undefined, label: string) => (url && /^https?:\/\//.test(url) ? `<a href="${esc(url)}">${esc(label)}</a>` : esc(label));
const CSS = `
*{box-sizing:border-box} html{font:10pt/1.45 "IBM Plex Sans","Segoe UI",Helvetica,Arial,sans-serif;color:#14181d;background:#fff}
body{max-width:190mm;margin:14mm auto;padding:0 6mm} h1{font-size:19pt;line-height:1.2;margin:0 0 2mm} h2{font-size:12pt;margin:7mm 0 1.5mm;padding-bottom:1mm;border-bottom:1px solid #14181d;break-after:avoid-page}
.k{font:600 7.5pt/1.2 "IBM Plex Sans Condensed","Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5b6672} .meta{color:#5b6672;font-size:8.5pt}
p{margin:1mm 0} table{width:100%;border-collapse:collapse;margin:1.5mm 0 2mm;font-size:8.5pt} th{text-align:left;font-weight:600;border-bottom:1px solid #8a94a0;padding:.8mm 1.5mm;color:#39424c}
td{border-bottom:1px solid #dfe3e8;padding:.8mm 1.5mm;vertical-align:top;word-break:break-word} a{color:#0b5f8a;text-decoration:none} .mono{font-family:"IBM Plex Mono",Consolas,monospace;font-size:8pt}
.box{border:1px solid #8a94a0;padding:2.5mm 3mm;margin:4mm 0;font-size:8.5pt;color:#39424c} .err{color:#a3261b} section{break-inside:avoid-page}
.bar{position:sticky;top:0;background:#14181d;color:#fff;padding:2mm 4mm;margin:-14mm -6mm 8mm;display:flex;gap:4mm;align-items:center;font-size:9pt} .bar button{font:inherit;padding:1mm 4mm;cursor:pointer}
@media print{.bar{display:none} body{margin:0 auto} @page{size:A4;margin:15mm 14mm}}
`;
function openPrint(list: { s: Sec; a: Answer }[], at: number) {
  const de = useStore.getState().lang === 'de';
  const w = window.open('', '_blank');
  if (!w) throw new Error(tr('Das Browserfenster für den Druck wurde blockiert. Bitte Pop-ups für diese Seite erlauben.', 'The browser blocked the print window. Please allow pop-ups for this page.'));
  const when = (ms?: number | null) => (ms ? utcDateTime(ms) : '');
  const body = list.map(({ s, a }) => {
    const rows = (a.rows ?? []).slice(0, 10);
    const more = Math.max(0, (a.rows ?? []).length - rows.length) + (a.more ?? 0);
    const vals = rows.some((r) => r.value !== undefined && r.value !== null && r.value !== '');
    return `<section><h2>${esc(de ? s.label[0] : s.label[1])}</h2>
      ${a.lines.map((l) => `<p${a.error ? ' class="err"' : ''}>${esc(l)}</p>`).join('')}
      ${rows.length ? `<table><thead><tr><th style="width:6%">${de ? 'Nr.' : 'No.'}</th><th>${de ? 'Eintrag' : 'Entry'}</th>${vals ? `<th style="width:16%">${de ? 'Wert' : 'Value'}</th>` : ''}</tr></thead><tbody>${rows.map((r, i) => `<tr><td class="mono">${r.n ?? i + 1}</td><td>${link(r.url, r.title)}${r.sub ? `<div class="meta">${esc(r.sub)}</div>` : ''}</td>${vals ? `<td class="mono">${esc(r.value ?? '')}</td>` : ''}</tr>`).join('')}</tbody></table>${more ? `<div class="meta">${de ? `… und ${more} weitere` : `… and ${more} more`}</div>` : ''}` : ''}
      ${a.sources.length ? `<table><thead><tr><th>${de ? 'Quelle' : 'Source'}</th><th style="width:20%">Status</th><th style="width:24%">${de ? 'Stand' : 'As of'}</th></tr></thead><tbody>${a.sources.map((x) => `<tr><td>${link(x.url, x.name)}${x.error ? `<div class="err">${esc(x.error)}</div>` : ''}</td><td class="mono">${esc(x.status ? statusLabel(x.status) : '')}${x.stale ? (de ? ' · Zwischenspeicher' : ' · cache') : ''}</td><td class="mono">${esc(x.role ? `${roleLabel(x.role)}${x.period ? ` ${x.period}` : ''}` : when(x.dataTime) || (x.fetchedAt ? `${de ? 'abgerufen' : 'fetched'} ${when(x.fetchedAt)}` : ''))}</td></tr>`).join('')}</tbody></table>` : ''}
      ${a.method ? `<div class="meta"><b>${de ? 'Methode' : 'Method'}:</b> ${esc(a.method)}</div>` : ''}${a.caveat ? `<div class="meta"><b>${de ? 'Grenzen' : 'Limits'}:</b> ${esc(a.caveat)}</div>` : ''}
    </section>`;
  }).join('');
  const title = `${de ? 'Tagesbriefing' : 'Daily briefing'} ${new Date(at).toISOString().slice(0, 10)}`;
  w.document.write(`<!doctype html><html lang="${de ? 'de' : 'en'}"><head><meta charset="utf-8"><title>${esc(title)} – ATLAS</title><style>${CSS}</style></head><body>
    <div class="bar"><span>ATLAS · ${de ? 'Tagesbriefing' : 'Daily briefing'}</span><span style="flex:1"></span><button onclick="window.print()">${de ? 'Drucken / als PDF speichern' : 'Print / save as PDF'}</button></div>
    <div class="k">ATLAS · Global Intelligence System</div>
    <h1>${esc(title)}</h1>
    <div class="meta">${de ? 'Stand' : 'As of'} ${esc(utcDateTime(at))} · ${list.length} ${de ? 'Abschnitte' : 'sections'}</div>
    <div class="box">${de ? 'Zusammenstellung aus öffentlich zugänglichen Quellen in fester Reihenfolge. Jeder Abschnitt nennt seine Quellen mit Status und Datenstand; fällt eine Quelle aus, steht das dort – Ersatzwerte gibt es nicht. Die Abschnitte werden nicht gegeneinander gewichtet, Ursachen werden nicht behauptet.' : 'Compiled from publicly accessible sources in a fixed order. Each section lists its sources with status and data time; a failing source is stated there – there are no substitute values. The sections are not weighed against each other and no causes are claimed.'}</div>
    ${body}
  </body></html>`);
  w.document.close();
}
