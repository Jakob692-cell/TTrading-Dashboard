// Workspaces: named snapshots of the window layout, the active layers (with opacity and options), the camera, the globe's
// display settings and the time (live or a fixed instant). Templates cover typical situations; own workspaces are kept
// in this browser and can be written to / read from a JSON file. A workspace holds no data, only the arrangement: what
// the layers show is loaded fresh from their sources (with their real status) whenever it is opened.
import { useRef, useState, useSyncExternalStore } from 'react';
import { Download, LayoutDashboard, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { DEFAULT_WINS, tr, useStore, useT, type CameraView, type Settings, type WinState, type Workspace } from '../app/store';
import type { LayerUser } from '../app/types';
import { coord, dist, num, utcDate, utcDateTime } from '../app/format';
import { engineOrNull } from '../globe/engine';
import { Win } from '../ui/Win';
import { fileStamp } from './indicators';

/** display settings a workspace carries (device settings such as the frame limit or sound stay as they are) */
const WS_SETTINGS = ['base', 'borders', 'labels', 'graticule', 'lighting', 'nightLights', 'atmosphere', 'stars', 'terrain', 'exaggeration', 'ticker'] as const satisfies readonly (keyof Settings)[];
const BASES = ['auto', 'bluemarble', 'sentinel', 'live', 'dark', 'streets', 'offline'];
/** the workspace window itself is never part of a workspace: it stays where it is when one is opened */
const SELF = 'layouts';

type Body = Omit<Workspace, 'id' | 'name' | 'created'>;
interface Template { id: string; de: string; en: string; descDe: string; descEn: string; ws: Body }
const wins = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { open: true, collapsed: false }])) as Record<string, Partial<WinState>>;
const lays = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { on: true, opacity: 1, opts: {} }])) as Record<string, LayerUser>;
const cam = (lon: number, lat: number, height: number, heading = 0, pitch = -90): CameraView => ({ lon, lat, height, heading, pitch });

export const TEMPLATES: Template[] = [
  {
    id: 'lage', de: 'Lagezentrum', en: 'Situation centre',
    descDe: 'Auffälligkeiten der Event Engine, GDACS-Warnungen, Erdbeben und Meldungen weltweit – mit Ereignisliste.',
    descEn: 'Event Engine findings, GDACS alerts, earthquakes and news worldwide – with the event list.',
    ws: { wins: wins('layers', 'events', 'legend'), layers: lays('atlas-auffaelligkeiten', 'gdacs-alerts', 'earthquakes', 'rss-meldungen'), camera: cam(15, 28, 2.2e7), settings: { lighting: true, nightLights: true, borders: true, labels: true }, live: true, time: null },
  },
  {
    id: 'wetter-de', de: 'Wetter und Pegel Deutschland', en: 'Weather and gauges Germany',
    descDe: 'Amtliche DWD-Warnungen, Niederschlagsradar und Wasserstände der Bundeswasserstraßen.',
    descEn: 'Official DWD warnings, precipitation radar and water levels of the federal waterways.',
    ws: { wins: wins('layers', 'legend', 'inspector'), layers: lays('dwd-warnungen', 'rainviewer-radar', 'pegelonline-wasserstand'), camera: cam(10.4, 51.2, 1.4e6), settings: { borders: true, labels: true }, live: true, time: null },
  },
  {
    id: 'see', de: 'Schifffahrt und Seewege', en: 'Shipping and sea lanes',
    descDe: 'Durchfahrten an Meerengen (IMF PortWatch), Häfen, Seekabel und AIS-Schiffe der Ostsee (Digitraffic).',
    descEn: 'Chokepoint transits (IMF PortWatch), ports, submarine cables and Baltic AIS ships (Digitraffic).',
    ws: { wins: wins('layers', 'legend', 'events'), layers: lays('portwatch-meerengen', 'emodnet-haefen', 'emodnet-seekabel-telekom', 'digitraffic-ais-schiffe'), camera: cam(18, 38, 1.1e7), settings: { borders: true, labels: true }, live: true, time: null },
  },
  {
    id: 'hamburg', de: 'Hamburg 3D', en: 'Hamburg 3D',
    descDe: 'Luftbild, 3D-Gebäude aus dem amtlichen Kataster (ALKIS) und Denkmäler – Blick über die HafenCity nach Norden.',
    descEn: 'Aerial image, 3D buildings from the official cadastre (ALKIS) and monuments – looking north over HafenCity.',
    ws: { wins: wins('layers', 'legend', 'inspector'), layers: lays('hamburg-luftbild', 'hh-alkis-gebaeude-3d', 'hh-denkmaeler'), camera: cam(9.993, 53.531, 1500, 0, -35), settings: { terrain: true, labels: true }, live: true, time: null },
  },
  {
    id: 'weltraum', de: 'Weltraum', en: 'Space',
    descDe: 'Satelliten (CelesTrak), Tag-Nacht-Grenze, Polarlichtvorhersage und bevorstehende Raketenstarts.',
    descEn: 'Satellites (CelesTrak), day-night terminator, aurora forecast and upcoming rocket launches.',
    ws: { wins: wins('layers', 'legend'), layers: lays('satellites', 'astro-terminator', 'aurora', 'll2-starts-bevorstehend'), camera: cam(10, 20, 4.5e7), settings: { stars: true, atmosphere: true }, live: true, time: null },
  },
  {
    id: 'laender', de: 'Länderanalyse', en: 'Country analysis',
    descDe: 'BIP pro Kopf (Kaufkraftparität) als Länderfärbung; ein Klick auf ein Land öffnet sein Dossier.',
    descEn: 'GDP per capita (purchasing power parity) as country colours; a click on a country opens its dossier.',
    ws: { wins: wins('layers', 'legend'), layers: lays('ind-gdp-pc-ppp'), camera: cam(15, 25, 2.2e7), settings: { borders: true, labels: true }, live: true, time: null },
  },
  {
    id: 'recherche', de: 'Recherche', en: 'Research',
    descDe: 'Recherche-Fenster für Unternehmen, Organisationen und Beziehungen aus öffentlichen Registern; Ebenen aus.',
    descEn: 'Research window for companies, organisations and relations from public registers; layers off.',
    ws: { wins: wins('workspace'), layers: {}, camera: cam(10, 51, 7e6), settings: {}, live: true, time: null },
  },
];

// ---- state before the last switch (this session only) ---------------------------------------------------------------
let previous: Workspace | null = null;
const listeners = new Set<() => void>();
const setPrevious = (w: Workspace | null) => { previous = w; for (const l of listeners) l(); };
const usePrevious = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => previous);

/** the current arrangement as a workspace */
export function snapshot(name: string): Workspace {
  const st = useStore.getState(), eng = engineOrNull();
  const layers: Record<string, LayerUser> = {};
  for (const [id, u] of Object.entries(st.layers)) if (u?.on) layers[id] = { on: true, opacity: u.opacity, opts: { ...u.opts } };
  const w: Record<string, Partial<WinState>> = {};
  for (const [id, s] of Object.entries(st.wins)) if (id !== SELF && s?.open) w[id] = { ...s };
  const settings: Partial<Settings> = {};
  for (const k of WS_SETTINGS) (settings as any)[k] = st.settings[k];
  return { id: `ws-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name, created: Date.now(), wins: w, layers, camera: { ...(eng ? eng.getView() : st.camera) }, settings, live: st.live, time: st.live ? null : st.time };
}

/** layers of a workspace that this ATLAS does not know (removed own file, layer of a newer version …) */
export function missingLayers(w: Body): string[] {
  const st = useStore.getState();
  if (!st.catalogLoaded) return [];
  const known = new Set(st.catalog.map((s) => s.id));
  return Object.keys(w.layers).filter((id) => !known.has(id));
}

/** opens a workspace: windows, layers, display settings, time and camera; templates also reset window geometry */
export function applyWorkspace(w: Body, name: string, opts: { template?: boolean } = {}) {
  const st = useStore.getState(), eng = engineOrNull();
  setPrevious(snapshot(name));
  const missing = missingLayers(w);
  const known = new Set(st.catalog.map((s) => s.id));
  // layers: everything that is not part of the workspace goes off
  const layers = { ...st.layers };
  for (const [id, u] of Object.entries(layers)) if (u?.on && !w.layers[id]) layers[id] = { ...u, on: false };
  let nOn = 0;
  for (const [id, u] of Object.entries(w.layers)) { if (!known.has(id)) continue; layers[id] = { on: true, opacity: u.opacity ?? 1, opts: { ...(u.opts ?? {}) } }; nOn++; }
  // windows: the workspace's windows open (in their stacking order), all others close
  const ws = { ...st.wins };
  let z = st.zTop;
  for (const id of Object.keys(ws)) if (id !== SELF && ws[id]?.open && !w.wins[id]?.open) ws[id] = { ...ws[id], open: false };
  const listed = Object.entries(w.wins).filter(([id, s]) => id !== SELF && s?.open && (DEFAULT_WINS[id] || ws[id])).sort((a, b) => (a[1].z ?? 0) - (b[1].z ?? 0));
  for (const [id, s] of listed) {
    const base = opts.template ? DEFAULT_WINS[id] ?? ws[id] : ws[id] ?? DEFAULT_WINS[id];
    ws[id] = { ...base, ...s, open: true, z: ++z };
  }
  // the workspace window itself (where the switch was made) stays in front, so "back" remains reachable
  if (ws[SELF]?.open) ws[SELF] = { ...ws[SELF], z: ++z };
  useStore.setState({ layers, wins: ws, zTop: z, settings: { ...st.settings, ...w.settings } });
  if (w.live) { useStore.setState({ live: true, playing: false, time: Date.now() }); eng?.setTime(null); }
  else if (w.time) { useStore.setState({ live: false, playing: false, time: w.time }); eng?.setTime(w.time); }
  if (w.camera && eng) void eng.flyTo({ ...w.camera, duration: 2.2 });
  const nW = listed.length;
  let msg = tr(`Arbeitsbereich „${name}“: ${nOn === 1 ? '1 Ebene' : `${num(nOn)} Ebenen`}, ${nW === 1 ? '1 Fenster' : `${num(nW)} Fenster`}${w.live ? ', LIVE' : w.time ? `, Zeitpunkt ${utcDateTime(w.time)}` : ''}.`,
    `Workspace “${name}”: ${nOn === 1 ? '1 layer' : `${num(nOn)} layers`}, ${nW === 1 ? '1 window' : `${num(nW)} windows`}${w.live ? ', LIVE' : w.time ? `, time ${utcDateTime(w.time)}` : ''}.`);
  if (missing.length) msg += tr(` Nicht mehr vorhanden: ${missing.join(', ')}.`, ` No longer available: ${missing.join(', ')}.`);
  st.toast(msg, missing.length ? 'err' : 'info');
}

export function applyTemplate(id: string) {
  const tpl = TEMPLATES.find((x) => x.id === id);
  if (tpl) applyWorkspace(tpl.ws, tr(tpl.de, tpl.en), { template: true });
}

/** saves the current arrangement; a workspace of the same name is replaced */
export function saveWorkspace(name: string): Workspace {
  const st = useStore.getState();
  const clean = name.trim().slice(0, 80) || tr(`Arbeitsbereich ${utcDateTime(Date.now())}`, `Workspace ${utcDateTime(Date.now())}`);
  const w = snapshot(clean);
  const same = st.workspaces.find((x) => x.name.toLowerCase() === clean.toLowerCase());
  st.set({ workspaces: same ? st.workspaces.map((x) => (x.id === same.id ? { ...w, id: same.id } : x)) : [...st.workspaces, w] });
  st.toast(tr(`Arbeitsbereich „${clean}“ ${same ? 'überschrieben' : 'gespeichert'}.`, `Workspace “${clean}” ${same ? 'overwritten' : 'saved'}.`));
  return w;
}

// ---- file exchange ---------------------------------------------------------------------------------------------------
const finite = (v: any) => typeof v === 'number' && Number.isFinite(v);
/** a workspace read from a file: only known fields with plausible values are taken over */
export function sanitize(x: any): Workspace | null {
  if (!x || typeof x !== 'object' || typeof x.name !== 'string' || !x.name.trim()) return null;
  const layers: Record<string, LayerUser> = {};
  if (x.layers && typeof x.layers === 'object' && !Array.isArray(x.layers)) {
    for (const [id, u] of Object.entries<any>(x.layers)) {
      if (id.length > 200 || !u || typeof u !== 'object') continue;
      const op = finite(u.opacity) ? Math.min(1, Math.max(0.05, u.opacity)) : 1;
      const o: Record<string, any> = {};
      if (u.opts && typeof u.opts === 'object' && !Array.isArray(u.opts)) for (const [k, v] of Object.entries<any>(u.opts)) if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) o[k] = v;
      layers[id] = { on: true, opacity: op, opts: o };
    }
  }
  const w: Record<string, Partial<WinState>> = {};
  if (x.wins && typeof x.wins === 'object') {
    for (const [id, s] of Object.entries<any>(x.wins)) {
      if (id === SELF || !DEFAULT_WINS[id] || !s || typeof s !== 'object' || s.open === false) continue;
      const g: Partial<WinState> = { open: true };
      for (const k of ['x', 'y', 'w', 'h', 'z'] as const) if (finite(s[k])) g[k] = Math.round(Math.max(0, Math.min(20000, s[k])));
      if (typeof s.collapsed === 'boolean') g.collapsed = s.collapsed;
      if (s.anchor === 'l' || s.anchor === 'r') g.anchor = s.anchor;
      if (s.vanchor === 't' || s.vanchor === 'b') g.vanchor = s.vanchor;
      w[id] = g;
    }
  }
  const c = x.camera;
  const camera = c && finite(c.lon) && finite(c.lat) && finite(c.height) && Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 360 && c.height > 0
    ? { lon: c.lon, lat: c.lat, height: Math.min(1e8, c.height), heading: finite(c.heading) ? c.heading : 0, pitch: finite(c.pitch) ? Math.max(-90, Math.min(0, c.pitch)) : -90 } : null;
  const settings: Partial<Settings> = {};
  const cur = useStore.getState().settings;
  if (x.settings && typeof x.settings === 'object') {
    for (const k of WS_SETTINGS) {
      const v = x.settings[k];
      if (k === 'base') { if (BASES.includes(v)) settings.base = v; }
      else if (k === 'exaggeration') { if (finite(v)) settings.exaggeration = Math.max(0, Math.min(10, v)); }
      else if (typeof v === typeof cur[k]) (settings as any)[k] = v;
    }
  }
  const live = x.live !== false || !finite(x.time);
  return {
    id: typeof x.id === 'string' && /^[\w-]{1,60}$/.test(x.id) ? x.id : `ws-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: x.name.trim().slice(0, 80), created: finite(x.created) ? x.created : Date.now(), wins: w, layers, camera, settings, live, time: live ? null : x.time,
  };
}

function exportFile(list: Workspace[]) {
  const text = JSON.stringify({ atlas: 'workspaces', version: 1, exported: new Date().toISOString(), workspaces: list }, null, 1);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = `atlas-arbeitsbereiche-${fileStamp()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

export async function importFile(file: File): Promise<number> {
  const st = useStore.getState();
  let parsed: any;
  try { parsed = JSON.parse(await file.text()); } catch { st.toast(tr(`„${file.name}“ ist keine gültige JSON-Datei.`, `“${file.name}” is not a valid JSON file.`), 'err'); return 0; }
  const raw: any[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.workspaces) ? parsed.workspaces : [];
  const list = raw.slice(0, 200).map(sanitize).filter((w): w is Workspace => !!w);
  if (!list.length) { st.toast(tr(`„${file.name}“ enthält keine Arbeitsbereiche.`, `“${file.name}” contains no workspaces.`), 'err'); return 0; }
  // read the list again after the await: another import may have finished in between
  const byId = new Map(useStore.getState().workspaces.map((w) => [w.id, w]));
  for (const w of list) byId.set(w.id, w);
  st.set({ workspaces: [...byId.values()] });
  st.toast(tr(`${list.length === 1 ? '1 Arbeitsbereich' : `${num(list.length)} Arbeitsbereiche`} aus „${file.name}“ übernommen.`, `${list.length === 1 ? '1 workspace' : `${num(list.length)} workspaces`} taken over from “${file.name}”.`));
  return list.length;
}

// ---- window ----------------------------------------------------------------------------------------------------------
function summary(w: Body, t: (de: string, en: string) => string): string {
  const nL = Object.keys(w.layers).length, nW = Object.values(w.wins).filter((s) => s?.open).length;
  return [nL === 1 ? t('1 Ebene', '1 layer') : t(`${num(nL)} Ebenen`, `${num(nL)} layers`), nW === 1 ? t('1 Fenster', '1 window') : t(`${num(nW)} Fenster`, `${num(nW)} windows`), w.live ? 'LIVE' : w.time ? utcDateTime(w.time) : ''].filter(Boolean).join(' · ');
}

export function WorkspacesWin() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const list = useStore((s) => s.workspaces);
  useStore((s) => s.catalogLoaded);
  // the "current state" line follows layers, windows, time and camera
  const nOn = useStore((s) => Object.values(s.layers).filter((u) => u?.on).length);
  const nWin = useStore((s) => Object.entries(s.wins).filter(([id, w]) => id !== SELF && w?.open).length);
  const live = useStore((s) => s.live), time = useStore((s) => s.time), camera = useStore((s) => s.camera);
  const prev = usePrevious();
  const [name, setName] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const save = () => { saveWorkspace(name); setName(''); };
  return (
    <Win id={SELF} title={t('Arbeitsbereiche', 'Workspaces')} count={list.length || undefined}>
      <div className="sec">
        <div className="sec-h"><span className="lbl">{t('Aktuellen Zustand speichern', 'Save the current state')}</span></div>
        <div className="row" style={{ gap: 6 }}>
          <input className="inp grow" placeholder={t('Name, z. B. „Hochwasser Elbe“', 'Name, e.g. “Elbe flood”')} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
          <button className="btn primary" onClick={save}><Save size={12} />{t('Speichern', 'Save')}</button>
        </div>
        <div className="ws-me">
          {nOn === 1 ? t('1 Ebene', '1 layer') : t(`${num(nOn)} Ebenen`, `${num(nOn)} layers`)} · {nWin === 1 ? t('1 Fenster', '1 window') : t(`${num(nWin)} Fenster`, `${num(nWin)} windows`)} · {coord(camera.lat, camera.lon, 1)} · {dist(camera.height)} · {live ? 'LIVE' : utcDateTime(time)}
        </div>
        <div className="ws-me">{t('Gespeichert werden Fensteranordnung, Ebenen mit Deckkraft und Optionen, Kamera, Darstellung und Zeit – keine Daten.', 'Saved are the window layout, layers with opacity and options, camera, display and time – no data.')}</div>
        {prev && <button className="btn sm" data-ws-back style={{ marginTop: 8 }} onClick={() => { const p = prev; applyWorkspace(p, tr('Zustand vor dem Wechsel', 'State before the switch')); }} title={summary(prev, t)}><RotateCcw size={11} />{t('Zurück zum Zustand vor dem letzten Wechsel', 'Back to the state before the last switch')}</button>}
      </div>
      <div className="sec" style={{ paddingBottom: 4 }}><span className="lbl">{t('Vorlagen', 'Templates')}</span></div>
      {TEMPLATES.map((tp) => (
        <div key={tp.id} className="evt ws-it" data-ws={tp.id} onClick={() => applyTemplate(tp.id)}>
          <LayoutDashboard size={13} style={{ marginTop: 2, color: 'var(--accent)', flex: 'none' }} />
          <div className="grow"><div className="ti">{lang === 'de' ? tp.de : tp.en}</div><div className="ws-d">{lang === 'de' ? tp.descDe : tp.descEn}</div><div className="me">{summary(tp.ws, t)}</div></div>
        </div>
      ))}
      <div className="sec row" style={{ paddingBottom: 4, gap: 6 }}>
        <span className="lbl grow">{t('Eigene Arbeitsbereiche', 'Own workspaces')}</span>
        <button className="btn ghost sm" disabled={!list.length} onClick={() => exportFile(list)} title={t('Alle eigenen Arbeitsbereiche als JSON-Datei speichern', 'Save all own workspaces as a JSON file')}><Download size={11} />{t('Datei', 'File')}</button>
        <button className="btn ghost sm" onClick={() => file.current?.click()} title={t('Arbeitsbereiche aus einer JSON-Datei übernehmen', 'Take over workspaces from a JSON file')}><Upload size={11} />{t('Laden', 'Load')}</button>
        <input ref={file} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importFile(f); }} />
      </div>
      {!list.length && <div className="empty" style={{ paddingTop: 10 }}>{t('Noch keine eigenen Arbeitsbereiche. Ebenen, Fenster und Kamera einrichten, dann oben einen Namen eingeben und speichern.', 'No own workspaces yet. Arrange layers, windows and camera, then enter a name above and save.')}</div>}
      {list.map((w) => {
        const miss = missingLayers(w);
        return (
          <div key={w.id} className="evt ws-it" data-ws={w.id} onClick={() => applyWorkspace(w, w.name)}>
            <LayoutDashboard size={13} style={{ marginTop: 2, color: 'var(--text-2)', flex: 'none' }} />
            <div className="grow">
              <div className="ti">{w.name}</div>
              <div className="me">{summary(w, t)} · {t('gespeichert', 'saved')} {utcDate(w.created)}</div>
              {miss.length > 0 && <div className="me" style={{ color: 'var(--warn)' }}>{miss.length === 1 ? t('1 Ebene nicht mehr vorhanden', '1 layer no longer available') : t(`${miss.length} Ebenen nicht mehr vorhanden`, `${miss.length} layers no longer available`)}: {miss.join(', ')}</div>}
            </div>
            <button className="btn ghost icon sm" title={t('Mit dem aktuellen Zustand überschreiben', 'Overwrite with the current state')} onClick={(e) => { e.stopPropagation(); const st = useStore.getState(); const s = snapshot(w.name); st.set({ workspaces: st.workspaces.map((x) => (x.id === w.id ? { ...s, id: w.id } : x)) }); st.toast(tr(`Arbeitsbereich „${w.name}“ überschrieben.`, `Workspace “${w.name}” overwritten.`)); }}><Save size={12} /></button>
            <button className="btn ghost icon sm" title={t('Arbeitsbereich löschen', 'Delete workspace')} onClick={(e) => { e.stopPropagation(); const st = useStore.getState(); st.set({ workspaces: st.workspaces.filter((x) => x.id !== w.id) }); }}><Trash2 size={12} /></button>
          </div>
        );
      })}
    </Win>
  );
}

(window as any).__atlasWorkspaces = { snapshot, applyWorkspace, applyTemplate, saveWorkspace, sanitize, missingLayers, TEMPLATES };
