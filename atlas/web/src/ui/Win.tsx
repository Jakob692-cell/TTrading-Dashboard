// Floating window: draggable, resizable, collapsible; geometry persisted per window id.
import { useRef, type ReactNode, type PointerEvent as RPE } from 'react';
import { Minus, X, ChevronDown } from 'lucide-react';
import { useStore } from '../app/store';

export const FRAME = { rail: 46, top: 42, bottom: 66, ticker: 24 };
interface Props { id: string; title: string; count?: ReactNode; tools?: ReactNode; children: ReactNode; minW?: number; minH?: number; className?: string; /** height follows the content (up to the free space) */ fit?: boolean }

export function Win({ id, title, count, tools, children, minW = 240, minH = 110, className, fit }: Props) {
  const w = useStore((s) => s.wins[id]);
  const zTop = useStore((s) => s.zTop);
  const ticker = useStore((s) => s.settings.ticker);
  const drag = useRef<{ x: number; y: number; wx: number; wy: number; ww: number; wh: number; mode: 'move' | 'size' } | null>(null);
  if (!w?.open) return null;
  const st = useStore.getState();
  const left = w.anchor === 'l', top = w.vanchor !== 'b';
  const bottomOff = FRAME.bottom + (ticker ? FRAME.ticker : 0);
  const style: React.CSSProperties = {
    [left ? 'left' : 'right']: (left ? FRAME.rail : 0) + w.x,
    [top ? 'top' : 'bottom']: (top ? FRAME.top : bottomOff) + w.y,
    width: w.w, height: w.collapsed || fit ? undefined : w.h,
    maxHeight: `calc(100% - ${FRAME.top + bottomOff + w.y + 8}px)`, maxWidth: `calc(100% - ${FRAME.rail + w.x + 8}px)`,
    zIndex: w.z,
  };
  const start = (e: RPE, mode: 'move' | 'size') => {
    if ((e.target as HTMLElement).closest('button, input, select, a')) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, wx: w.x, wy: w.y, ww: w.w, wh: w.h, mode };
    st.focusWin(id);
  };
  const move = (e: RPE) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    const vw = window.innerWidth, vh = window.innerHeight;
    if (d.mode === 'move') {
      const x = Math.max(0, Math.min(vw - FRAME.rail - 80, d.wx + (left ? dx : -dx)));
      const y = Math.max(0, Math.min(vh - FRAME.top - bottomOff - 34, d.wy + (top ? dy : -dy)));
      st.patchWin(id, { x, y });
    } else {
      st.patchWin(id, { w: Math.max(minW, Math.min(vw - FRAME.rail - 16, d.ww + (left ? dx : -dx))), h: Math.max(minH, Math.min(vh - FRAME.top - bottomOff - 16, d.wh + (top ? dy : -dy))) });
    }
  };
  const end = () => { drag.current = null; };
  const rs: React.CSSProperties = { [left ? 'right' : 'left']: 0, [top ? 'bottom' : 'top']: 0, right: left ? 0 : 'auto', bottom: top ? 0 : 'auto', cursor: left === top ? 'nwse-resize' : 'nesw-resize' };
  return (
    <div className={`win ${w.z === zTop ? 'active' : ''} ${w.collapsed ? 'collapsed' : ''} ${className ?? ''}`} style={style} onPointerDownCapture={() => st.focusWin(id)} data-win={id}>
      <div className="win-head" onPointerDown={(e) => start(e, 'move')} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onDoubleClick={() => st.patchWin(id, { collapsed: !w.collapsed })}>
        <span className="win-title ell">{title}{count !== undefined && count !== null ? <span className="n">{count}</span> : null}</span>
        <span className="grow" />
        {tools}
        <button className="btn ghost icon sm" title={w.collapsed ? 'Ausklappen' : 'Einklappen'} onClick={() => st.patchWin(id, { collapsed: !w.collapsed })}>{w.collapsed ? <ChevronDown size={13} /> : <Minus size={13} />}</button>
        <button className="btn ghost icon sm" title="Schließen" onClick={() => st.closeWin(id)}><X size={13} /></button>
      </div>
      {!w.collapsed && <div className="win-body">{children}</div>}
      {!w.collapsed && <div className="win-resize" style={rs} onPointerDown={(e) => start(e, 'size')} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />}
    </div>
  );
}
