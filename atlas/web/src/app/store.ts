// Global UI state (Zustand). Persisted parts live in localStorage; nothing here is data from sources.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bi, Category, Hover, LayerRuntime, LayerSpec, LayerUser, Selection, SourceInfo, CamPin } from './types';

export type Theme = 'orbital' | 'terminal' | 'observatory';
export type Quality = 'auto' | 'low' | 'medium' | 'high' | 'ultra';
export type BaseStyle = 'auto' | 'bluemarble' | 'sentinel' | 'live' | 'dark' | 'streets' | 'offline';
export type SceneMode = '3d' | '2d' | 'columbus';

export interface WinState { open: boolean; x: number; y: number; w: number; h: number; collapsed: boolean; z: number; anchor: 'l' | 'r'; vanchor?: 't' | 'b' }
export interface Settings {
  lighting: boolean; atmosphere: boolean; nightLights: boolean; terrain: boolean; borders: boolean; labels: boolean; graticule: boolean;
  stars: boolean; autoRotate: boolean; ticker: boolean; base: BaseStyle; exaggeration: number; sound: boolean; fpsLimit: number;
}
export interface Toast { id: number; text: string; kind?: 'info' | 'err' }
export interface CameraView { lon: number; lat: number; height: number; heading: number; pitch: number }
export interface Bookmark { id: string; name: string; view: CameraView; created: number }
/** a named arrangement: windows, switched-on layers (opacity, options), camera, display settings, time (see features/Workspaces.tsx) */
export interface Workspace {
  id: string; name: string; created: number;
  wins: Record<string, Partial<WinState>>; layers: Record<string, LayerUser>; camera: CameraView | null; settings: Partial<Settings>;
  live: boolean; time: number | null;
}

interface State {
  theme: Theme; lang: 'de' | 'en'; quality: Quality; settings: Settings; mode: SceneMode;
  wins: Record<string, WinState>; zTop: number;
  catalog: LayerSpec[]; categories: Category[]; sources: Record<string, SourceInfo>; catalogLoaded: boolean;
  layers: Record<string, LayerUser>; runtime: Record<string, LayerRuntime>;
  selection: Selection | null; hover: Hover | null;
  camera: CameraView; cursor: { lon: number; lat: number; h?: number } | null; fps: number; tier: string;
  live: boolean; time: number; playing: boolean; speed: number;
  toasts: Toast[]; palette: boolean; cinematic: boolean;
  server: { ok: boolean; version?: string; datasets?: number; sources?: number };
  bookmarks: Bookmark[]; favorites: string[]; watch: string[]; compare: string[]; openCats: Record<string, boolean>; workspaces: Workspace[];
  /** watchlist: per watched country (ISO3) when its entries were last marked as seen (features/watch.ts) */
  watchSeen: Record<string, number>;
  /** cameras pinned to the camera wall (features/Cams.tsx) */
  camPins: CamPin[];
  set: (p: Partial<State>) => void;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  toggleLayer: (id: string, on?: boolean) => void;
  setLayer: (id: string, p: Partial<LayerUser>) => void;
  setLayerOpt: (id: string, key: string, value: any) => void;
  setRuntime: (id: string, p: Partial<LayerRuntime>) => void;
  openWin: (id: string, p?: Partial<WinState>) => void;
  closeWin: (id: string) => void;
  toggleWin: (id: string) => void;
  focusWin: (id: string) => void;
  patchWin: (id: string, p: Partial<WinState>) => void;
  select: (s: Selection | null) => void;
  toast: (text: string, kind?: 'info' | 'err') => void;
}

export const DEFAULT_WINS: Record<string, WinState> = {
  layers: { open: true, x: 10, y: 10, w: 336, h: 620, collapsed: false, z: 1, anchor: 'l' },
  inspector: { open: false, x: 392, y: 10, w: 372, h: 560, collapsed: false, z: 2, anchor: 'r' },
  events: { open: true, x: 10, y: 10, w: 392, h: 560, collapsed: false, z: 1, anchor: 'r' },
  legend: { open: true, x: 356, y: 10, w: 262, h: 300, collapsed: false, z: 1, anchor: 'l', vanchor: 'b' },
  dossier: { open: false, x: 392, y: 10, w: 520, h: 680, collapsed: false, z: 3, anchor: 'r' },
  sources: { open: false, x: 360, y: 40, w: 900, h: 600, collapsed: false, z: 3, anchor: 'l' },
  settings: { open: false, x: 360, y: 60, w: 430, h: 560, collapsed: false, z: 3, anchor: 'l' },
  search: { open: false, x: 360, y: 10, w: 420, h: 520, collapsed: false, z: 3, anchor: 'l' },
  compare: { open: false, x: 360, y: 80, w: 860, h: 560, collapsed: false, z: 3, anchor: 'l' },
  orion: { open: false, x: 10, y: 10, w: 440, h: 660, collapsed: false, z: 3, anchor: 'r' },
  graph: { open: false, x: 360, y: 30, w: 980, h: 660, collapsed: false, z: 3, anchor: 'l' },
  docs: { open: false, x: 380, y: 50, w: 920, h: 640, collapsed: false, z: 3, anchor: 'l' },
  workspace: { open: false, x: 400, y: 70, w: 880, h: 620, collapsed: false, z: 3, anchor: 'l' },
  space: { open: false, x: 392, y: 10, w: 420, h: 520, collapsed: false, z: 3, anchor: 'r' },
  briefing: { open: false, x: 360, y: 10, w: 470, h: 700, collapsed: false, z: 3, anchor: 'l' },
  measure: { open: false, x: 356, y: 320, w: 300, h: 330, collapsed: false, z: 3, anchor: 'l', vanchor: 'b' },
  timecmp: { open: false, x: 360, y: 10, w: 340, h: 285, collapsed: false, z: 3, anchor: 'l' },
  views: { open: false, x: 360, y: 90, w: 330, h: 420, collapsed: false, z: 3, anchor: 'l' },
  layouts: { open: false, x: 360, y: 40, w: 390, h: 640, collapsed: false, z: 3, anchor: 'l' },
  watch: { open: false, x: 10, y: 10, w: 420, h: 660, collapsed: false, z: 3, anchor: 'r' },
  camwall: { open: false, x: 360, y: 20, w: 820, h: 620, collapsed: false, z: 3, anchor: 'l' },
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      theme: 'orbital', lang: 'de', quality: 'auto', mode: '3d',
      settings: { lighting: true, atmosphere: true, nightLights: true, terrain: true, borders: true, labels: true, graticule: false, stars: true, autoRotate: false, ticker: true, base: 'auto', exaggeration: 1, sound: false, fpsLimit: 60 },
      wins: DEFAULT_WINS, zTop: 10,
      catalog: [], categories: [], sources: {}, catalogLoaded: false,
      layers: {}, runtime: {},
      selection: null, hover: null,
      camera: { lon: 10, lat: 30, height: 2.2e7, heading: 0, pitch: -90 }, cursor: null, fps: 0, tier: '',
      live: true, time: Date.now(), playing: false, speed: 1,
      toasts: [], palette: false, cinematic: false,
      server: { ok: false },
      bookmarks: [], favorites: [], watch: [], compare: [], openCats: { natural: true, space: true }, workspaces: [], watchSeen: {}, camPins: [],
      set: (p) => set(p),
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      toggleLayer: (id, on) => set((s) => {
        const cur = s.layers[id] ?? { on: false, opacity: 1, opts: {} };
        return { layers: { ...s.layers, [id]: { ...cur, on: on ?? !cur.on } } };
      }),
      setLayer: (id, p) => set((s) => ({ layers: { ...s.layers, [id]: { ...(s.layers[id] ?? { on: false, opacity: 1, opts: {} }), ...p } } })),
      setLayerOpt: (id, key, value) => set((s) => {
        const cur = s.layers[id] ?? { on: false, opacity: 1, opts: {} };
        return { layers: { ...s.layers, [id]: { ...cur, opts: { ...cur.opts, [key]: value } } } };
      }),
      setRuntime: (id, p) => set((s) => ({ runtime: { ...s.runtime, [id]: { ...(s.runtime[id] ?? { state: 'idle' }), ...p } } })),
      openWin: (id, p) => set((s) => ({ wins: { ...s.wins, [id]: { ...(s.wins[id] ?? DEFAULT_WINS[id] ?? DEFAULT_WINS.settings), ...p, open: true, collapsed: false, z: s.zTop + 1 } }, zTop: s.zTop + 1 })),
      closeWin: (id) => set((s) => ({ wins: { ...s.wins, [id]: { ...(s.wins[id] ?? DEFAULT_WINS[id]), open: false } } })),
      toggleWin: (id) => { const w = get().wins[id]; if (w?.open) get().closeWin(id); else get().openWin(id); },
      focusWin: (id) => set((s) => (s.wins[id]?.z === s.zTop ? s : { wins: { ...s.wins, [id]: { ...s.wins[id], z: s.zTop + 1 } }, zTop: s.zTop + 1 })),
      patchWin: (id, p) => set((s) => ({ wins: { ...s.wins, [id]: { ...s.wins[id], ...p } } })),
      select: (sel) => { set({ selection: sel }); if (sel) { const st = get(); if (sel.kind === 'country') st.openWin('dossier'); else st.openWin('inspector'); } },
      toast: (text, kind = 'info') => {
        const id = Date.now() + Math.random();
        set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, kind }] }));
        setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), kind === 'err' ? 8000 : 4200);
      },
    }),
    {
      name: 'atlas-ui-v1',
      version: 3,
      // v2: the ORION window got its place in the right column (over the event list), leaving the globe centre free
      // v3: the measuring window became usable and larger (it was persisted with its old, smaller default)
      migrate: (p: any, v) => { if (v < 2 && p?.wins) delete p.wins.orion; if (v < 3 && p?.wins) delete p.wins.measure; return p; },
      partialize: (s) => ({ theme: s.theme, lang: s.lang, quality: s.quality, settings: s.settings, wins: s.wins, layers: s.layers, bookmarks: s.bookmarks, favorites: s.favorites, watch: s.watch, compare: s.compare, openCats: s.openCats, workspaces: s.workspaces, watchSeen: s.watchSeen, camPins: s.camPins }),
      merge: (persisted: any, current) => ({ ...current, ...persisted, settings: { ...current.settings, ...(persisted?.settings ?? {}) }, wins: { ...current.wins, ...(persisted?.wins ?? {}) } }),
    },
  ),
);

/** bilingual helpers */
export function useT() {
  const lang = useStore((s) => s.lang);
  return (de: string, en: string) => (lang === 'de' ? de : en);
}
export function useL() {
  const lang = useStore((s) => s.lang);
  return (b: Bi | undefined | null) => (b ? b[lang] : '');
}
export const tr = (de: string, en: string) => (useStore.getState().lang === 'de' ? de : en);
export const trL = (b: Bi | undefined | null) => (b ? b[useStore.getState().lang] : '');
