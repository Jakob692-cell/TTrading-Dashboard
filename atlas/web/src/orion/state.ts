// ORION conversation state: questions, answers, and how an answer is shown on the globe (layers, numbered marks,
// camera). Answers come from the rules in intents.ts; an optional local language model (Ollama, configured on the
// server) is asked only when no rule applies, and only to name the matching rule – never to write an answer.
import { create } from 'zustand';
import { getJson, sendJson } from '../app/api';
import { useStore } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { parse } from './parse';
import { INTENTS, EXAMPLES, route, byId, type Answer, type Row } from './intents';
import { MarkLayer } from './marks';

export interface Turn { id: number; q: string; at: number; busy: boolean; answer?: Answer; ms?: number; via?: 'rules' | 'model'; model?: string; rewrite?: string | null }
export interface OrionStatus { provider: 'none' | 'ollama'; model: string | null; ollama: { url: string; reachable: boolean; models: string[]; error: string | null } | null }
interface S { turns: Turn[]; active: number | null; follow: boolean; history: string[]; status: OrionStatus | null; statusErr: string | null }

const LS_FOLLOW = 'atlas.orion.follow', LS_HIST = 'atlas.orion.history';
function readHist(): string[] { try { const v = JSON.parse(localStorage.getItem(LS_HIST) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 30) : []; } catch { return []; } }
export const useOrion = create<S>(() => ({ turns: [], active: null, follow: localStorage.getItem(LS_FOLLOW) !== '0', history: readHist(), status: null, statusErr: null }));
(window as any).__atlasOrion = useOrion; // read by the end-to-end test

const tr = (d: string, e: string) => (useStore.getState().lang === 'de' ? d : e);

export async function refreshStatus(probe = false): Promise<OrionStatus | null> {
  try { const s = await getJson<OrionStatus>('/api/orion/status', probe ? { probe: '1' } : undefined); useOrion.setState({ status: s, statusErr: null }); return s; }
  catch (e: any) { useOrion.setState({ statusErr: String(e?.message ?? e) }); return null; }
}

function notUnderstood(q: string, countries: string[], place: string | null): Answer {
  const rows: Row[] = [];
  const where = place ?? countries[0];
  if (where) for (const [d, e] of [['Wetter in', 'weather in'], ['Erdbeben in', 'earthquakes in'], ['Nachrichten zu', 'news about']] as const) rows.push({ key: d, title: tr(`${d} ${where}`, `${e} ${where}`), ask: tr(`${d} ${where}`, `${e} ${where}`) });
  for (const [d, e] of EXAMPLES.slice(0, 6)) rows.push({ key: 'x' + d, title: tr(d, e), ask: tr(d, e) });
  return {
    intent: 'unknown', title: tr('Frage nicht zugeordnet', 'Question not recognised'),
    lines: [tr(`ORION kann „${q}“ keiner Frageart zuordnen. ORION beantwortet Fragen zu den in ATLAS eingebundenen Daten – Ereignisse, Messwerte, Kennzahlen, Meldungen, Orte, Ebenen und Recherche. „Hilfe“ zeigt alle Fragearten.`, `ORION cannot match "${q}" to a type of question. ORION answers questions about the data integrated in ATLAS – events, measurements, indicators, headlines, places, layers and research. "Help" lists all question types.`)],
    rows, sources: [], method: tr('feste Regeln, kein Treffer', 'fixed rules, no match'),
  };
}

let seq = 0;
export async function ask(raw: string) {
  const q = raw.replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!q) return;
  const id = ++seq;
  const history = [q, ...useOrion.getState().history.filter((h) => h !== q)].slice(0, 30);
  try { localStorage.setItem(LS_HIST, JSON.stringify(history)); } catch { /* private mode */ }
  useOrion.setState((s) => ({ turns: [...s.turns.slice(-24), { id, q, at: Date.now(), busy: true }], history }));
  const t0 = performance.now();
  let answer: Answer, via: Turn['via'] = 'rules', model: string | undefined, rewrite: string | null = null;
  try {
    const p = await parse(q);
    const r = route(p);
    if (r) answer = await r.intent.run(p);
    else {
      let viaModel: Answer | null = null;
      const st = useOrion.getState().status ?? (await refreshStatus());
      if (st?.provider === 'ollama' && st.model) {
        try {
          const m = await sendJson<{ intent: string | null; query: string | null; model: string }>('POST', '/api/orion/route', { q, lang: useStore.getState().lang, intents: INTENTS.map(({ id, desc }) => ({ id, desc })) });
          const it = m.intent ? byId(m.intent) : null;
          if (it) { via = 'model'; model = m.model; rewrite = m.query; viaModel = await it.run(m.query ? await parse(m.query) : p); }
        } catch (e: any) { useOrion.setState({ statusErr: String(e?.message ?? e) }); }
      }
      answer = viaModel ?? notUnderstood(q, p.countries.map((c) => (useStore.getState().lang === 'de' ? c.props.nameDe : c.props.name)), p.place ? p.placeLabel : null);
    }
  } catch (e: any) {
    answer = { intent: 'error', title: tr('Fehler', 'Error'), error: true, lines: [tr(`Die Frage konnte nicht bearbeitet werden: ${e?.message ?? e}`, `The question could not be processed: ${e?.message ?? e}`)], sources: [], method: '' };
    console.error(e);
  }
  const ms = Math.round(performance.now() - t0);
  useOrion.setState((s) => ({ turns: s.turns.map((t) => (t.id === id ? { ...t, busy: false, answer, ms, via, model, rewrite } : t)) }));
  show(id);
}

// ---- globe ---------------------------------------------------------------------------------------------------------
let layer: MarkLayer | null = null;
function marks() { const eng = engineOrNull(); if (eng && !layer) layer = new MarkLayer(eng); return layer; }
/** show an answer on the globe: its numbered marks always; layers and camera only while "follow" is on */
export function show(id: number, move = true) {
  const t = useOrion.getState().turns.find((x) => x.id === id);
  const a = t?.answer;
  if (!a) return;
  useOrion.setState({ active: id });
  const follow = useOrion.getState().follow;
  showAnswer(a, { layers: follow, move: follow && move });
}
/** put an answer on the globe: numbered marks, and on request its layers and a camera flight (ORION, daily briefing) */
export function showAnswer(a: Answer, o: { layers?: boolean; move?: boolean } = {}) {
  marks()?.set(a.marks ?? []);
  if (o.layers === false) return;
  const st = useStore.getState();
  for (const l of a.layers ?? []) {
    if (!st.catalog.some((c) => c.id === l.id)) continue;
    for (const [k, v] of Object.entries(l.opts ?? {})) if (st.layers[l.id]?.opts?.[k] !== v) st.setLayerOpt(l.id, k, v);
    if (!st.layers[l.id]?.on) st.toggleLayer(l.id, true);
  }
  const f = a.focus, eng = engineOrNull();
  if (o.move !== false && f && eng) { if ('bounds' in f) { const [w, s, e, n] = fitFree(f.bounds); eng.flyToBounds(w, s, e, n, 2); } else eng.flyTo({ lon: f.lon, lat: f.lat, height: f.height, duration: 2 }); }
}
/** widen a lon/lat box so that, framed in the whole view, it lands in the widest strip not covered by windows */
function fitFree(b: [number, number, number, number]): [number, number, number, number] {
  const W = window.innerWidth, H = window.innerHeight, [w, s, e, n] = b;
  const cover: [number, number][] = [];
  for (const el of document.querySelectorAll<HTMLElement>('.wins .win')) {
    const r = el.getBoundingClientRect();
    if (r.height > H * 0.35 && r.width < W * 0.6) cover.push([Math.max(0, r.left), Math.min(W, r.right)]);
  }
  cover.sort((x, y) => x[0] - y[0]);
  let best: [number, number] = [0, W], x = 0, widest = 0;
  for (const [l, r] of [...cover, [W, W] as [number, number]]) { if (l - x > widest) { widest = l - x; best = [x, l]; } x = Math.max(x, r); }
  const fl = best[0] / W, fr = best[1] / W, dw = e - w;
  if (fr - fl < 0.2 || fr - fl > 0.95 || dw <= 0) return b;
  const W2 = w - (dw * fl) / (fr - fl), E2 = e + (dw * (1 - fr)) / (fr - fl);
  return E2 - W2 > 300 ? b : [Math.max(-180, W2), s, Math.min(180, E2), n];
}
export function clearMarks() { layer?.set([]); useOrion.setState({ active: null }); }
export function clearThread() { clearMarks(); useOrion.setState({ turns: [] }); }
export function setFollow(on: boolean) { try { localStorage.setItem(LS_FOLLOW, on ? '1' : '0'); } catch { /* ignore */ } useOrion.setState({ follow: on }); }
/** open the ORION window and ask (command palette, other windows) */
export function askOrion(q: string) { useStore.getState().openWin('orion'); void ask(q); }
