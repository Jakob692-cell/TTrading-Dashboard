// Application shell: boots the globe, reference data and layer manager, lays out chrome and windows.
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Eye, GitCompareArrows, Telescope, Waypoints, Cctv } from 'lucide-react';
import { useStore } from './store';
import { GlobeEngine, setEngine, engineOrNull } from '../globe/engine';
import { Reference, countryIndex } from '../globe/reference';
import { Highlight } from '../globe/highlight';
import { LayerManager, setManager } from '../layers/manager';
import { BottomBar, BrandMark, Credits, Rail, Ticker, Toasts, Tooltip, TopBar } from '../ui/chrome';
import { startEvents, stopEvents } from './events';
import { DropOverlay, LayerPanel } from '../ui/LayerPanel';
import { restoreUserFiles } from '../layers/userfiles';
import { Inspector, Legend } from '../ui/Inspector';
import { EventsWin, SettingsWin, SourcesWin, ViewsWin } from '../ui/panels';
import { Palette } from '../ui/Palette';
import { Dossier } from '../features/Dossier';
// statically imported: a lazily loaded overlay can starve behind the constant camera updates of the rotating globe
import LiveMode from '../live/LiveMode';
import { CompareWin } from '../features/Compare';
import { OrionWin } from '../orion/Orion';
import { MeasureWin } from '../features/Measure';
import { TimeCompareWin } from '../features/TimeCompare';
import { BriefingWin } from '../features/Briefing';
import { WorkspacesWin } from '../features/Workspaces';
import { WatchlistWin } from '../features/Watchlist';
import { CamWallWin } from '../features/Cams';

const AVAILABLE = new Set(['layers', 'legend', 'inspector', 'events', 'briefing', 'layouts', 'views', 'measure', 'timecmp', 'sources', 'settings', 'dossier', 'compare', 'watch', 'workspace', 'orion', 'camwall']);
// the research module (with the graph library) is loaded when its window is first opened
const IntelWin = lazy(() => import('../intel/Intel').then((m) => ({ default: m.IntelWin })));
const RAIL_EXTRA = [{ id: 'orion', icon: Telescope, de: 'ORION – Fragen an die Daten (O)', en: 'ORION – ask the data (O)' }, { id: 'compare', icon: GitCompareArrows, de: 'Ländervergleich (bis zu sechs Länder)', en: 'Country comparison (up to six countries)' }, { id: 'watch', icon: Eye, de: 'Beobachtungsliste: Länder im Blick', en: 'Watchlist: countries in view' }, { id: 'camwall', icon: Cctv, de: 'Kamerawand: Live-Kameras von Behörden (K)', en: 'Camera wall: live cameras of authorities (K)' }, { id: 'workspace', icon: Waypoints, de: 'Recherche: Unternehmen, Organisationen, Beziehungen', en: 'Research: companies, organisations, relations', sep: true }];

export function App() {
  const host = useRef<HTMLDivElement>(null);
  const [boot, setBoot] = useState<{ done: boolean; msg: string; err?: string }>({ done: false, msg: 'Initialisiere Darstellung' });
  const theme = useStore((s) => s.theme), lang = useStore((s) => s.lang), cinematic = useStore((s) => s.cinematic);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const intelOpen = useStore((s) => s.wins.workspace?.open);
  const [intelUsed, setIntelUsed] = useState(false);
  useEffect(() => { if (intelOpen) setIntelUsed(true); }, [intelOpen]);
  // ?live=1 opens ATLAS directly in the live mode (used for a second screen)
  useEffect(() => { if (boot.done && new URLSearchParams(location.search).has('live')) useStore.setState({ cinematic: true }); }, [boot.done]);

  useEffect(() => {
    let eng: GlobeEngine | null = null, mgr: LayerManager | null = null, hl: Highlight | null = null, unsub: (() => void) | null = null, dead = false;
    (async () => {
      try {
        await Promise.all(['500 12px "IBM Plex Sans"', '600 12px "IBM Plex Sans Condensed"', '500 11px "IBM Plex Mono"'].map((f) => document.fonts?.load(f))).catch(() => {});
        if (dead) return;
        eng = new GlobeEngine(host.current!); setEngine(eng);
        setBoot({ done: false, msg: 'Lade Referenzdaten' });
        const ref = new Reference(eng);
        await Promise.all([countryIndex(), ref.init()]);
        hl = new Highlight(eng, host.current!.parentElement!);
        setBoot({ done: false, msg: 'Verbinde Datenquellen' });
        mgr = new LayerManager(eng); setManager(mgr);
        await mgr.init();
        void restoreUserFiles();
        startEvents();
        unsub = useStore.subscribe((s, p) => {
          if (s.settings !== p.settings) { eng!.applySettings(); ref.apply(); }
          if (s.lang !== p.lang) ref.apply();
        });
        eng.applySettings();
        if (!useStore.getState().live) eng.setTime(useStore.getState().time);
        setBoot({ done: true, msg: '' });
      } catch (e: any) {
        console.error(e);
        setBoot({ done: false, msg: '', err: String(e?.message ?? e) });
      }
    })();
    return () => { dead = true; stopEvents(); unsub?.(); hl?.destroy(); mgr?.destroy(); setManager(null); eng?.destroy(); setEngine(null); };
  }, []);

  // keyboard control
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useStore.getState(), eng = engineOrNull();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); st.set({ palette: !st.palette }); return; }
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      switch (e.key) {
        case '/': e.preventDefault(); st.set({ palette: true }); break;
        case 'Escape': if (st.palette) st.set({ palette: false }); else if (st.cinematic) st.set({ cinematic: false }); else st.select(null); break;
        case 'h': case 'H': eng?.home(); break;
        case 'n': case 'N': eng?.north(); break;
        case 'l': case 'L': st.set({ live: true, playing: false }); eng?.setTime(null); break;
        case ' ': e.preventDefault(); st.set({ playing: !st.playing }); break;
        case '+': case '=': eng?.zoom(0.6); break;
        case '-': case '_': eng?.zoom(1.7); break;
        case 'f': case 'F': if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); break;
        case 'e': case 'E': st.toggleWin('layers'); break;
        case 'i': case 'I': st.toggleWin('inspector'); break;
        case 'g': case 'G': st.setSetting('graticule', !st.settings.graticule); break;
        case 'b': case 'B': st.setSetting('borders', !st.settings.borders); break;
        case 'r': case 'R': st.setSetting('autoRotate', !st.settings.autoRotate); break;
        case 'o': case 'O': e.preventDefault(); st.toggleWin('orion'); break;
        case 'm': case 'M': st.toggleWin('measure'); break;
        case 'v': case 'V': st.toggleWin('timecmp'); break;
        case 't': case 'T': st.toggleWin('briefing'); break;
        case 'w': case 'W': st.toggleWin('layouts'); break;
        case 'k': case 'K': st.toggleWin('camwall'); break;
        case 'p': case 'P': void import('../features/capture').then((m) => m.saveScreenshot()); break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`app ${cinematic ? 'cinematic' : ''}`}>
      <div className="globe" ref={host} />
      <div className="vignette" />
      <TopBar />
      <Rail available={AVAILABLE} extra={RAIL_EXTRA} />
      <div className="wins">
        <LayerPanel /><Legend /><Inspector /><EventsWin /><Dossier /><CompareWin /><WatchlistWin /><OrionWin /><ViewsWin /><WorkspacesWin /><MeasureWin /><TimeCompareWin /><BriefingWin /><CamWallWin /><SourcesWin /><SettingsWin />
        {intelUsed && boot.done && <Suspense fallback={null}><IntelWin /></Suspense>}
      </div>
      <Credits />
      <Ticker />
      <BottomBar />
      <Tooltip />
      <Toasts />
      <DropOverlay />
      <Palette />
      {cinematic && boot.done && <LiveMode />}
      <div className={`boot ${boot.done ? 'done' : ''}`}>
        <div className="boot-in">
          <div style={{ width: 54, height: 54, margin: '0 auto 16px' }}><BrandMark /></div>
          <div className="brand-name" style={{ fontSize: 22 }}>ATLAS</div>
          <div className="brand-sub" style={{ fontSize: 10, marginTop: 8 }}>Global Intelligence System</div>
          {boot.err ? <div className="err" style={{ marginTop: 22, maxWidth: 520 }}>Start fehlgeschlagen: {boot.err}</div> : <><div className="boot-bar" /><div className="lbl">{boot.msg}</div></>}
        </div>
      </div>
    </div>
  );
}
