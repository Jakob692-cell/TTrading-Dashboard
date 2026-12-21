// Small chart kit on ECharts (tree-shaken, SVG renderer) for year series in dossiers and comparisons.
// Method: dataviz skill. Colours: the active theme's accent for the one emphasised series, its secondary ink for
// context; for several countries the validated categorical slots below (checked with the skill's validator against
// all three theme surfaces: #0a0e13, #070707, #0d1116 — worst adjacent CVD ΔE 10.1, normal-vision ΔE 21.1, ≥ 3:1).
// Gaps stay gaps (connectNulls off, isolated values get a dot), projections are dashed, one y-axis per chart.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, MarkLineComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { create } from 'zustand';
import { num, si } from '../app/format';
import '../styles/viz.css';

echarts.use([LineChart, GridComponent, TooltipComponent, MarkLineComponent, SVGRenderer]);

/** categorical slots (dataviz reference palette, dark steps) — assigned in this order, never cycled */
export const CAT = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'];

export interface Ink { surface: string; panel2: string; text: string; text2: string; text3: string; line: string; line2: string; accent: string; fontUi: string; fontMono: string }
function readInk(): Ink {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string, d: string) => cs.getPropertyValue(n).trim() || d;
  return {
    surface: v('--panel', '#0a0e13'), panel2: v('--panel-2', '#0f141b'), text: v('--text', '#dfe5ec'), text2: v('--text-2', '#a3aebb'), text3: v('--text-3', '#6b7786'),
    line: v('--line', '#1b232e'), line2: v('--line-2', '#27323f'), accent: v('--accent', '#39c5cf'), fontUi: v('--font-ui', 'system-ui, sans-serif'), fontMono: v('--font-mono', 'monospace'),
  };
}
// the theme is switched by a data attribute on <html>; charts re-read the CSS variables when it changes
const useInkStore = create<{ ink: Ink }>(() => ({ ink: readInk() }));
new MutationObserver(() => useInkStore.setState({ ink: readInk() })).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
export const useInk = (): Ink => useInkStore((s) => s.ink);

/** mix two #rrggbb colours (t = share of b) */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(h.trim()); const n = m ? parseInt(m[1], 16) : 0x808080; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
/** compact axis numbers (83,5 Mio. · 1.200 · 0,85) */
export function axisNum(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e4) return si(v, 1).replace(/[.,]0(?=\D|$)/, '');
  if (Number.isInteger(v)) return num(v, 0);
  return num(v, a >= 10 ? 1 : 2).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
}

export function EChart({ option, height, style }: { option: any; height: number; style?: CSSProperties }) {
  const el = useRef<HTMLDivElement>(null);
  const inst = useRef<echarts.ECharts | null>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => { // initialise only once the chart scrolls into view (dossiers hold many charts)
    const node = el.current!;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setVis(true); io.disconnect(); } }, { rootMargin: '250px' });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!vis) return;
    const c = echarts.init(el.current!, undefined, { renderer: 'svg' });
    inst.current = c;
    const ro = new ResizeObserver(() => c.resize());
    ro.observe(el.current!);
    return () => { ro.disconnect(); c.dispose(); inst.current = null; };
  }, [vis]);
  useEffect(() => { if (vis && inst.current) inst.current.setOption(option, { notMerge: true }); }, [vis, option]);
  return <div ref={el} style={{ width: '100%', height, ...style }} />;
}

/** a line key as used in legends and tooltips (mirrors the mark: solid, or dashed for projections) */
export function Key({ color, dashed, width = 2 }: { color: string; dashed?: boolean; width?: number }) {
  return <span className="vz-key" style={{ borderTopColor: color, borderTopStyle: dashed ? 'dashed' : 'solid', borderTopWidth: width }} />;
}
const keyHtml = (color: string, dashed: boolean, width = 2) => `<i class="vz-key" style="border-top:${width}px ${dashed ? 'dashed' : 'solid'} ${color}"></i>`;

export interface LineSpec {
  name: string; color: string; values: (number | null)[]; width?: number; z?: number;
  /** first projected year (dashed from here); the connector to the previous year is drawn only if that year has a value */
  fc?: number | null;
  endDot?: boolean; endLabel?: string;
  /** extra tooltip text for the value at index i (e.g. "n = 180 Länder") */
  note?: (i: number) => string | null;
}
export interface YearChart {
  years: number[]; lines: LineSpec[]; fmt: (v: number) => string; unit?: string; noValue: string; projLabel: string; yearLabel: string;
  /** direct labels at line ends; labels that would collide are left out (legend and tooltip carry them) */
  endLabels?: boolean; plotPx?: number;
}
/** indices of lines whose end label fits: ends sorted by value, kept only when at least 12 px from the previous one */
function labelFits(c: YearChart): Set<number> {
  const ends: { i: number; v: number }[] = [];
  let lo = Infinity, hi = -Infinity;
  c.lines.forEach((l, i) => {
    for (const v of l.values) if (v !== null && v !== undefined) { if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let k = l.values.length - 1; k >= 0; k--) { const v = l.values[k]; if (v !== null && v !== undefined) { ends.push({ i, v }); break; } }
  });
  const px = (c.plotPx ?? 120) / (hi - lo || 1), keep = new Set<number>();
  let last = -Infinity;
  for (const e of ends.sort((a, b) => a.v - b.v)) { const y = (e.v - lo) * px; if (y - last >= 12) { keep.add(e.i); last = y; } }
  return keep;
}

/** ECharts option for year series sharing one x axis (years) and one y axis */
export function yearOption(c: YearChart, ink: Ink): any {
  const { years, lines } = c;
  const n = years.length, span = years[n - 1] - years[0];
  const step = span <= 12 ? 2 : span <= 30 ? 5 : span <= 70 ? 10 : span <= 160 ? 25 : 50;
  const series: any[] = [];
  const fits = c.endLabels ? labelFits(c) : new Set<number>();
  let lo = Infinity, hi = -Infinity;
  lines.forEach((l, li) => {
    const fc = l.fc ?? null;
    const obs = l.values.map((v, i) => (fc !== null && years[i] >= fc ? null : v));
    const proj = fc === null ? null : l.values.map((v, i) => (years[i] >= fc ? v : years[i] === fc - 1 ? v : null));
    for (const v of l.values) if (v !== null && v !== undefined) { if (v < lo) lo = v; if (v > hi) hi = v; }
    const lastObs = (() => { for (let i = n - 1; i >= 0; i--) if (obs[i] !== null) return i; return -1; })();
    const hasProj = !!proj && proj.some((v, i) => v !== null && years[i] >= fc!);
    const mk = (data: (number | null)[], dashed: boolean, end: number) => {
      const iso = data.map((v, i) => v !== null && (i === 0 || data[i - 1] === null) && (i === n - 1 || data[i + 1] === null));
      return {
        type: 'line', name: l.name, data, z: l.z ?? 2, connectNulls: false, smooth: false, animation: false,
        showSymbol: true, showAllSymbol: true, symbol: 'circle',
        symbolSize: (_v: any, p: any) => (p.dataIndex === end ? 8 : iso[p.dataIndex] ? 6 : 0),
        itemStyle: { color: l.color, borderColor: ink.surface, borderWidth: 2 },
        lineStyle: { color: l.color, width: l.width ?? 2, type: dashed ? [4, 3] : 'solid', cap: 'round', join: 'round' },
        emphasis: { disabled: true }, silent: false,
        ...(fits.has(li) && l.endLabel && dashed === hasProj ? { endLabel: { show: true, formatter: l.endLabel, color: ink.text2, fontFamily: ink.fontMono, fontSize: 10, distance: 5 } } : {}),
      };
    };
    series.push(mk(obs, false, l.endDot ? lastObs : -1));
    if (hasProj) series.push(mk(proj!, true, -1));
  });
  // zero baseline: one step stronger than the grid, weaker than any data line
  if (lo < 0 && hi > 0 && series[0]) series[0].markLine = { silent: true, symbol: 'none', animation: false, label: { show: false }, lineStyle: { color: mix(ink.line2, ink.text3, 0.45), width: 1, type: 'solid' }, data: [{ yAxis: 0 }] };
  const font = { fontFamily: ink.fontMono, fontSize: 10, color: ink.text2 };
  return {
    animation: false,
    grid: { left: 4, right: c.endLabels ? 36 : 12, top: 10, bottom: 4, containLabel: true },
    xAxis: {
      type: 'category', data: years.map(String), boundaryGap: false,
      axisLine: { lineStyle: { color: ink.line2, width: 1 } }, axisTick: { show: false },
      axisLabel: { ...font, interval: (_i: number, v: string) => +v % step === 0, hideOverlap: true, margin: 6 },
      axisPointer: { show: true, type: 'line', lineStyle: { color: ink.text3, width: 1 }, label: { show: false } },
    },
    yAxis: {
      type: 'value', scale: true, splitNumber: 3,
      axisLabel: { ...font, formatter: (v: number) => axisNum(v), margin: 6 },
      splitLine: { lineStyle: { color: ink.line, width: 1, type: 'solid' } }, axisLine: { show: false }, axisTick: { show: false },
    },
    tooltip: {
      trigger: 'axis', appendTo: 'body', confine: false, transitionDuration: 0,
      backgroundColor: ink.panel2, borderColor: ink.line2, borderWidth: 1, padding: [6, 9],
      textStyle: { color: ink.text, fontFamily: ink.fontUi, fontSize: 11 },
      extraCssText: 'box-shadow:0 10px 40px rgba(0,0,0,.55);border-radius:2px;z-index:95;',
      formatter: (ps: any[]) => {
        const i = ps?.[0]?.dataIndex;
        if (i === undefined) return '';
        const y = years[i];
        const rows = lines.map((l) => {
          const v = l.values[i], proj = l.fc !== null && l.fc !== undefined && y >= l.fc;
          const note = l.note?.(i);
          return `<div class="vz-tt-r">${keyHtml(l.color, proj, l.width ?? 2)}<b>${v === null || v === undefined ? `<span class="vz-tt-na">${esc(c.noValue)}</span>` : esc(c.fmt(v))}</b><span>${esc(l.name)}${proj ? ` · ${esc(c.projLabel)}` : ''}${note ? ` · ${esc(note)}` : ''}</span></div>`;
        }).join('');
        return `<div class="vz-tt"><div class="vz-tt-h">${y}${c.unit ? ` · ${esc(c.unit)}` : ''}</div>${rows}</div>`;
      },
    },
    series,
  };
}

/** table twin of a year chart (newest year first) — every value readable without hovering */
export function YearTable({ c, maxHeight = 220 }: { c: YearChart; maxHeight?: number }) {
  const idx = c.years.map((_, i) => i).filter((i) => c.lines.some((l) => l.values[i] !== null && l.values[i] !== undefined)).reverse();
  return (
    <div style={{ maxHeight, overflow: 'auto', border: '1px solid var(--line)', marginTop: 4 }}>
      <table className="t">
        <thead><tr><th>{c.unit ? `${c.yearLabel} · ${c.unit}` : c.yearLabel}</th>{c.lines.map((l, i) => <th key={i} className="num"><Key color={l.color} width={l.width ?? 2} />{l.name}</th>)}</tr></thead>
        <tbody>{idx.map((i) => (
          <tr key={i}><td className="mono">{c.years[i]}</td>{c.lines.map((l, j) => { const v = l.values[i]; const proj = l.fc !== null && l.fc !== undefined && c.years[i] >= l.fc; return <td key={j} className="num">{v === null || v === undefined ? <span className="dim2">–</span> : c.fmt(v)}{proj && v !== null && v !== undefined ? <span className="dim2" title={c.projLabel}> P</span> : null}</td>; })}</tr>
        ))}</tbody>
      </table>
    </div>
  );
}
