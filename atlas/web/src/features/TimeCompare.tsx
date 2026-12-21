// Time Machine – before/after comparison of a dated image layer: the same product at two times, left and right of a
// draggable divider (Cesium split view). Each side states the image time it really shows: when the provider has no
// image for the chosen date, the raster renderer steps back to the latest earlier one and says so – nothing is filled in.
import { useEffect, useMemo, useRef, useState } from 'react';
import { SplitDirection } from 'cesium';
import { ArrowLeftRight, Repeat } from 'lucide-react';
import { Win } from '../ui/Win';
import { useStore, useT } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { RasterRenderer } from '../layers/renderers/raster';
import type { RCtx } from '../layers/base';
import type { LayerRuntime, LayerSpec } from '../app/types';

const DAY = 86400e3;
type Mode = 'day' | 'month' | 'year';
const modeOf = (s: LayerSpec | undefined): Mode | null => { const m = s?.style?.timeMode; return m === 'day' || m === 'month' || m === 'year' ? m : null; };
/** layers that can be compared: tiled images with a day, month or year dimension */
export const comparable = (s: LayerSpec) => s.kind === 'raster' && !!modeOf(s);

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const toVal = (m: Mode, t: number) => (m === 'day' ? iso(t) : m === 'month' ? iso(t).slice(0, 7) : String(new Date(t).getUTCFullYear()));
const fromVal = (m: Mode, v: string): number | null => {
  const t = m === 'day' ? Date.parse(`${v}T12:00:00Z`) : m === 'month' ? Date.parse(`${v}-15T12:00:00Z`) : /^\d{4}$/.test(v) ? Date.UTC(+v, 6, 1, 12) : NaN;
  return Number.isFinite(t) ? t : null;
};
/** latest and earliest time the product offers according to its specification */
function bounds(spec: LayerSpec): [number, number] {
  const st = spec.style ?? {};
  const lag = (st.timeLagDays ?? 1) * DAY;
  let end = Date.now() - lag;
  if (st.timeEnd) end = Math.min(end, Date.parse(`${String(st.timeEnd).slice(0, 10)}T12:00:00Z`));
  const start = st.timeStart ? Date.parse(`${String(st.timeStart).slice(0, 10)}T12:00:00Z`) : Date.UTC(1990, 0, 1);
  return [start, end];
}
function defaults(spec: LayerSpec): [number, number] {
  const m = modeOf(spec)!, [start, end] = bounds(spec);
  if (m === 'day') return [Math.max(start, end - 30 * DAY), end];
  if (m === 'month') { const d = new Date(end); const b = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 15, 12); return [Math.max(start, b - 365 * DAY), b]; }
  const y = new Date(end).getUTCFullYear();
  return [Math.max(start, Date.UTC(y - 10, 6, 1, 12)), Date.UTC(y, 6, 1, 12)];
}

/** one side of the comparison: an own raster renderer whose clock stands at the chosen time */
class Side {
  private r: RasterRenderer;
  constructor(spec: LayerSpec, dir: SplitDirection, private t: number, private report: (p: Partial<LayerRuntime>) => void) {
    const eng = engineOrNull()!;
    const opts = () => useStore.getState().layers[spec.id]?.opts ?? {};
    const ctx: RCtx = {
      eng, spec, user: () => ({ on: true, opacity: 1, opts: opts() }),
      opt: (k) => opts()[k] ?? (spec.options ?? []).find((o) => o.key === k)?.default,
      time: () => this.t, report, reload: () => {},
    };
    this.r = new RasterRenderer(ctx);
    this.r.setSplit(dir);
  }
  /** a new time: while the image for it is looked up, the side says so instead of keeping the previous image time */
  setTime(t: number) {
    if (t === this.t) return;
    this.t = t;
    const before = this.r.wantKey;
    this.r.setTime();
    if (this.r.wantKey !== before) this.report({ state: 'loading' });
  }
  destroy() { this.r.destroy(); }
}

function pickDefault(list: LayerSpec[]): string | null {
  const st = useStore.getState();
  const on = list.find((s) => st.layers[s.id]?.on);
  if (on) return on.id;
  const c = st.camera;
  if (c.height < 200_000 && c.lon > 9.7 && c.lon < 10.4 && c.lat > 53.38 && c.lat < 53.75 && list.some((s) => s.id === 'hamburg-luftbild')) return 'hamburg-luftbild';
  return list.find((s) => s.id === 'gibs-modis-terra-truecolor')?.id ?? list[0]?.id ?? null;
}

export function TimeCompareWin() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const open = useStore((s) => !!s.wins.timecmp?.open);
  const catalog = useStore((s) => s.catalog);
  const list = useMemo(() => catalog.filter(comparable).sort((a, b) => (a.title.de > b.title.de ? 1 : -1)), [catalog]);
  const [layerId, setLayerId] = useState<string | null>(null);
  const spec = list.find((s) => s.id === layerId);
  const mode = modeOf(spec);
  const [tA, setTA] = useState<number | null>(null);
  const [tB, setTB] = useState<number | null>(null);
  const [rtA, setRtA] = useState<Partial<LayerRuntime>>({});
  const [rtB, setRtB] = useState<Partial<LayerRuntime>>({});
  const [pos, setPos] = useState(0.5);
  const sides = useRef<{ a: Side; b: Side } | null>(null);

  // choose a layer when the window opens: an active comparable layer first, else the last one compared, else the
  // Hamburg aerial series over Hamburg, else MODIS
  useEffect(() => {
    if (!open || !list.length) return;
    const st = useStore.getState();
    const active = list.find((s) => st.layers[s.id]?.on);
    if (active) setLayerId(active.id);
    else if (!layerId) setLayerId(pickDefault(list));
  }, [open, list.length]);
  useEffect(() => { if (spec) { const [a, b] = defaults(spec); setTA(a); setTB(b); } }, [layerId]);

  // build the two sides; the normal layer of the same product is switched off meanwhile and restored afterwards
  useEffect(() => {
    const eng = engineOrNull();
    if (!open || !spec || !eng || tA === null || tB === null) return;
    const st = useStore.getState();
    const wasOn = !!st.layers[spec.id]?.on;
    if (wasOn) st.toggleLayer(spec.id, false);
    setRtA({ state: 'loading' }); setRtB({ state: 'loading' });
    const a = new Side(spec, SplitDirection.LEFT, tA, (p) => setRtA((o) => ({ ...o, ...p })));
    const b = new Side(spec, SplitDirection.RIGHT, tB, (p) => setRtB((o) => ({ ...o, ...p })));
    sides.current = { a, b };
    eng.scene.splitPosition = pos;
    return () => { a.destroy(); b.destroy(); sides.current = null; if (wasOn) useStore.getState().toggleLayer(spec.id, true); };
  }, [open, spec?.id, tA === null]);
  useEffect(() => { if (tA !== null) sides.current?.a.setTime(tA); }, [tA]);
  useEffect(() => { if (tB !== null) sides.current?.b.setTime(tB); }, [tB]);
  useEffect(() => { const eng = engineOrNull(); if (eng) eng.scene.splitPosition = pos; }, [pos]);

  const [start, end] = spec ? bounds(spec) : [0, 0];
  const years = useMemo(() => { const out: number[] = []; if (mode === 'year') for (let y = new Date(end).getUTCFullYear(); y >= new Date(start).getUTCFullYear(); y--) out.push(y); return out; }, [mode, start, end]);
  const input = (v: number | null, set: (x: number) => void) => {
    if (!mode || v === null) return null;
    if (mode === 'year') return <select className="inp" value={toVal(mode, v)} onChange={(e) => { const x = fromVal(mode, e.target.value); if (x !== null) set(x); }}>{years.map((y) => <option key={y} value={y}>{y}</option>)}</select>;
    return <input className="inp" type={mode === 'day' ? 'date' : 'month'} min={toVal(mode, start)} max={toVal(mode, end)} value={toVal(mode, v)}
      onChange={(e) => { const x = fromVal(mode, e.target.value); if (x !== null) set(Math.min(end, Math.max(start, x))); }} />;
  };
  const shown = (rt: Partial<LayerRuntime>) => rt.state === 'error' ? <span style={{ color: 'var(--danger)' }}>{rt.error ?? t('nicht abrufbar', 'not available')}</span>
    : rt.state === 'ok' ? <span>{rt.note ?? (rt.dataTime ? `${t('Bildstand', 'image time')} ${iso(rt.dataTime)}` : t('geladen', 'loaded'))}</span>
    : <span className="dim2">{t('wird gesucht …', 'looking up …')}</span>;

  return (
    <>
      <Win id="timecmp" title={t('Zeitvergleich (vorher / nachher)', 'Time comparison (before / after)')}
        tools={<button className="btn ghost icon sm" title={t('Seiten tauschen', 'Swap sides')} disabled={!spec} onClick={() => { const a = tA, b = tB; setTA(b); setTB(a); }}><Repeat size={13} /></button>}>
        <div className="sec">
          <div className="lbl sec-h">{t('Bildebene', 'Image layer')}</div>
          <select className="inp" style={{ width: '100%' }} value={layerId ?? ''} onChange={(e) => setLayerId(e.target.value)}>
            {list.map((s) => <option key={s.id} value={s.id}>{lang === 'en' ? s.title.en : s.title.de}</option>)}
          </select>
        </div>
        {spec && (
          <div className="sec tc-sides">
            <div className="tc-side">
              <div className="lbl">{t('Links (vorher)', 'Left (before)')}</div>
              {input(tA, setTA)}
              <div className="tc-st">{shown(rtA)}</div>
            </div>
            <div className="tc-side">
              <div className="lbl">{t('Rechts (nachher)', 'Right (after)')}</div>
              {input(tB, setTB)}
              <div className="tc-st">{shown(rtB)}</div>
            </div>
          </div>
        )}
        <div className="sec dim2" style={{ fontSize: 10.5, lineHeight: 1.5 }}>
          {t('Den Trenner auf dem Globus ziehen. Fehlt beim Anbieter ein Bild für das gewählte Datum, zeigt die Seite das letzte frühere und nennt dessen Stand.',
            'Drag the divider on the globe. If the provider has no image for the chosen date, the side shows the latest earlier one and states its date.')}
          {spec?.id.startsWith('hamburg-luftbild') && <> {t('Hamburger Luftbilder: Für Jahre ohne Befliegung zeichnet der Dienst eine blaue Schraffur.', 'Hamburg aerial photos: for years without a flight the service draws a blue hatching.')}</>}
        </div>
      </Win>
      {open && spec && mode && <Divider pos={pos} setPos={setPos} left={tag(mode, rtA, tA)} right={tag(mode, rtB, tB)} />}
    </>
  );
}

/** label at the divider: the time the side really shows once its image is found, until then the requested time (with „?“) */
const tag = (m: Mode, rt: Partial<LayerRuntime>, want: number | null) =>
  rt.state === 'ok' && rt.dataTime ? toVal(m, rt.dataTime) : rt.state === 'error' ? '–' : want !== null ? `${toVal(m, want)} ?` : '';

function Divider({ pos, setPos, left, right }: { pos: number; setPos: (p: number) => void; left: string; right: string }) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const drag = (e: React.PointerEvent) => {
    const el = host.current?.parentElement; if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.min(0.98, Math.max(0.02, (e.clientX - r.left) / r.width)));
  };
  return (
    <div className="tc-split" ref={host} style={{ left: `${pos * 100}%` }}>
      <div className="tc-line" />
      <div className="tc-handle" title={t('Ziehen: Trenner verschieben', 'Drag to move the divider')}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); }}>
        <ArrowLeftRight size={14} />
      </div>
      <div className="tc-tag l">{left}</div>
      <div className="tc-tag r">{right}</div>
    </div>
  );
}
