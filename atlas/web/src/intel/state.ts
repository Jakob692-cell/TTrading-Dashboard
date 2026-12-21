// State and server calls of the research module. Nothing is stored here that did not come from a source via the
// local server; the persistent data lives in the server's database.
import { create } from 'zustand';
import { getJson, sendJson, ApiError } from '../app/api';
import { useStore, tr } from '../app/store';

export interface Brief { id: string; type: string; name: string; descr?: string | null; country?: string | null; lat?: number | null; lon?: number | null; stub?: boolean; root?: boolean; degree?: number }
export interface Hit { ref: { scheme: string; value: string }; type: string; name: string; subtitle?: string; country?: string | null; url: string; source: string; id?: string | null; lat?: number; lon?: number }
export interface Fact { id: number; prop: string; value: string; unit?: string | null; lang?: string | null; source: string; sourceUrl?: string | null; statedOn?: string | null; validFrom?: string | null; validTo?: string | null; retrievedAt: number }
export interface Rel { id: string; type: string; dir: 'out' | 'in'; other: Brief; source: string; sourceUrl?: string | null; sourceRef?: string | null; statedOn?: string | null; validFrom?: string | null; validTo?: string | null; verification: string; confidence: number; note?: string | null; retrievedAt: number }
export interface Dossier {
  entity: Brief & { createdAt: number; updatedAt: number; fetched: Record<string, number>; links: { label: string; url: string; source?: string }[] };
  aliases: { alias: string; lang?: string | null }[]; xrefs: { scheme: string; value: string }[]; facts: Fact[]; relations: Rel[];
  documents: { url: string; title: string; kind?: string | null; date?: string | null; source: string; retrievedAt: number }[];
  candidates: { other: Brief; score: number; reason: string }[];
}
export interface Connector { id: string; name: string; homepage: string; license: string; attribution: string; access: 'api' | 'link-only'; types: string[]; schemes: string[]; personal: boolean; note?: string | null; search: boolean; expand: string[]; ready: boolean; lastOk?: number; lastFail?: number; error?: string | null }
export interface SearchResult { q: string; local: (Brief & { score: number; via: string })[]; remote: { source: string; hits: Hit[]; error?: string }[]; links: { source: string; label: string; url: string; note?: string | null }[] }
export interface GraphData { nodes: Brief[]; edges: { id: string; type: string; src: string; dst: string; source: string; sourceUrl?: string | null; verification: string; confidence: number; validFrom?: string | null; validTo?: string | null; statedOn?: string | null; note?: string | null }[]; truncated?: boolean }

export type Tab = 'search' | 'dossier' | 'graph' | 'docs' | 'project' | 'changes' | 'sources';
interface IntelState {
  tab: Tab; q: string; types: string; busy: string | null; error: string | null;
  result: SearchResult | null; /** live sources whose answer to the current search is still outstanding */ pending: string[]; connectors: Connector[]; meta: { types: string[]; relationTypes: string[]; verification: string[] } | null;
  entityId: string | null; dossier: Dossier | null; history: string[];
  graphIds: string[]; graphDepth: number; graph: GraphData | null; graphTypes: string[] | null; graphVerif: string[] | null; graphAt: string;
  projectId: string | null; stats: any; showPins: boolean; pinCount: number;
  set: (p: Partial<IntelState>) => void;
  init: () => Promise<void>;
  search: (q?: string) => Promise<void>;
  open: (id: string, opts?: { tab?: Tab; push?: boolean }) => Promise<void>;
  openHit: (h: Hit) => Promise<void>;
  refresh: () => Promise<void>;
  expand: (source: string, what: string) => Promise<void>;
  loadGraph: (ids?: string[]) => Promise<void>;
  back: () => void;
}
let searchRun = 0;
const msg = (e: any) => (e instanceof ApiError ? e.message : tr('Lokaler Server nicht erreichbar', 'Local server unreachable'));

export const useIntel = create<IntelState>()((set, get) => ({
  tab: 'search', q: '', types: '', busy: null, error: null, result: null, pending: [], connectors: [], meta: null,
  entityId: null, dossier: null, history: [],
  graphIds: [], graphDepth: 1, graph: null, graphTypes: null, graphVerif: null, graphAt: '',
  projectId: null, stats: null, showPins: true, pinCount: 0,
  set: (p) => set(p),
  init: async () => {
    try {
      const [c, stats] = await Promise.all([getJson('/api/osint/connectors'), getJson('/api/osint/stats')]);
      set({ connectors: c.connectors, meta: { types: c.types, relationTypes: c.relationTypes, verification: c.verification }, stats });
    } catch (e) { set({ error: msg(e) }); }
  },
  search: async (q) => {
    const term = (q ?? get().q).trim();
    if (term.length < 2) return;
    const run = ++searchRun, types = get().types || undefined;
    set({ q: term, busy: 'search', error: null, tab: 'search', result: null, pending: [] });
    if (!get().connectors.length) await get().init();
    // local store and register links first, then every live source on its own request, so that a slow, rate-limited
    // source (abgeordnetenwatch: one request per two seconds) does not hold back the others
    const live = get().connectors.filter((c) => c.access === 'api' && c.search && c.ready && (!types || c.types.includes(types))).map((c) => c.id);
    try {
      const first: SearchResult = await getJson('/api/osint/search', { q: term, types, limit: 10, local: '1' });
      if (run !== searchRun) return;
      set({ result: { ...first, remote: [] }, pending: live });
    } catch (e) { if (run === searchRun) set({ error: msg(e), busy: null }); return; }
    await Promise.all(live.map(async (id) => {
      let g: SearchResult['remote'][number];
      try {
        const r: SearchResult = await getJson('/api/osint/search', { q: term, types, limit: 10, sources: id });
        g = r.remote.find((x) => x.source === id) ?? { source: id, hits: [] };
      } catch (e) { g = { source: id, hits: [], error: msg(e) }; }
      if (run !== searchRun) return;
      set((s) => ({
        result: s.result ? { ...s.result, remote: [...s.result.remote, g].sort((a, b) => live.indexOf(a.source) - live.indexOf(b.source)) } : s.result,
        pending: s.pending.filter((x) => x !== id),
      }));
    }));
    if (run === searchRun) set({ busy: null });
  },
  open: async (id, opts) => {
    const cur = get().entityId;
    set({ busy: 'entity', error: null, tab: opts?.tab ?? 'dossier' });
    try {
      const d: Dossier = await getJson(`/api/osint/entity/${encodeURIComponent(id)}`);
      set((s) => ({ dossier: d, entityId: id, history: opts?.push === false || !cur || cur === id ? s.history : [...s.history.slice(-30), cur] }));
    } catch (e) { set({ error: msg(e) }); }
    finally { set({ busy: null }); }
  },
  openHit: async (h) => {
    if (h.id) return get().open(h.id);
    set({ busy: 'import', error: null });
    try {
      const r = await sendJson('POST', '/api/osint/import', { source: h.source, ref: h.ref });
      set((s) => ({ result: s.result ? { ...s.result, remote: s.result.remote.map((g) => ({ ...g, hits: g.hits.map((x) => (x.source === h.source && x.ref.value === h.ref.value ? { ...x, id: r.id } : x)) })) } : s.result }));
      await get().open(r.id);
      getJson('/api/osint/stats').then((stats) => set({ stats })).catch(() => {});
    } catch (e) { set({ error: msg(e), busy: null }); }
  },
  refresh: async () => {
    const id = get().entityId; if (!id) return;
    set({ busy: 'refresh', error: null });
    try {
      const r = await sendJson('POST', `/api/osint/entity/${encodeURIComponent(id)}/refresh`);
      set({ dossier: r.entity });
      if (r.errors?.length) useStore.getState().toast(r.errors.join(' · ').slice(0, 220), 'err');
      else if (!r.done?.length) useStore.getState().toast(tr('Keine angebundene Quelle kennt eine Kennung dieses Eintrags.', 'No connected source knows an identifier of this entry.'));
    } catch (e) { set({ error: msg(e) }); }
    finally { set({ busy: null }); }
  },
  expand: async (source, what) => {
    const id = get().entityId; if (!id) return;
    set({ busy: 'expand', error: null });
    try { set({ dossier: await sendJson('POST', `/api/osint/entity/${encodeURIComponent(id)}/expand`, { source, what }) }); if (get().graph) get().loadGraph(); }
    catch (e) { set({ error: msg(e) }); }
    finally { set({ busy: null }); }
  },
  loadGraph: async (ids) => {
    const list = ids ?? get().graphIds;
    if (!list.length) return;
    set({ graphIds: list, busy: 'graph', error: null });
    const s = get();
    try { set({ graph: await getJson('/api/osint/graph', { ids: list.join(','), depth: s.graphDepth, types: s.graphTypes?.join(','), verification: s.graphVerif?.join(','), at: s.graphAt || undefined }) }); }
    catch (e) { set({ error: msg(e) }); }
    finally { set({ busy: null }); }
  },
  back: () => { const h = get().history; const prev = h[h.length - 1]; if (!prev) return; set({ history: h.slice(0, -1) }); get().open(prev, { push: false }); },
}));

if (typeof window !== 'undefined') (window as any).__atlasIntel = useIntel; // test hook, like window.__atlas

/** open the research window on an entity from anywhere in the app */
export function openEntity(id: string) { useStore.getState().openWin('workspace'); useIntel.getState().open(id); }
