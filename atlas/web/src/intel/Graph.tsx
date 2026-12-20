// Relationship graph (Cytoscape). Shows only relations that are stored with a source; the line style tells the
// evidence level apart: solid = documented by a primary source, dashed = reported by a secondary source,
// dotted = unconfirmed.
import { useEffect, useMemo, useRef, useState } from 'react';
import cytoscape, { type Core, type ElementDefinition } from 'cytoscape';
import fcose from 'cytoscape-fcose';
import dagre from 'cytoscape-dagre';
import { Crosshair, Download, ExternalLink, FileSearch, Maximize2, Route, Share2 } from 'lucide-react';
import { getJson } from '../app/api';
import { useStore, useT } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { useIntel, type Brief } from './state';
import { RELS, TYPE_COLOR, VERIF, relLabel, typeLabel, verifLabel } from './vocab';

let registered = false;
const SHAPE: Record<string, string> = { person: 'ellipse', company: 'round-rectangle', organisation: 'round-rectangle', authority: 'hexagon', institution: 'octagon', building: 'rectangle', place: 'diamond', project: 'round-tag', contract: 'tag', patent: 'vee', publication: 'round-pentagon', event: 'star' };
const css = (name: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

export function Graph() {
  const t = useT();
  const lang = useStore((s) => s.lang), theme = useStore((s) => s.theme);
  const g = useIntel((s) => s.graph), depth = useIntel((s) => s.graphDepth), verif = useIntel((s) => s.graphVerif), types = useIntel((s) => s.graphTypes), at = useIntel((s) => s.graphAt), ids = useIntel((s) => s.graphIds), busy = useIntel((s) => s.busy);
  const host = useRef<HTMLDivElement>(null), cyRef = useRef<Core | null>(null);
  const [layout, setLayout] = useState<'force' | 'tree'>('force');
  const [sel, setSel] = useState<{ node?: Brief; edge?: any } | null>(null);
  const [pathQ, setPathQ] = useState(''), [pathMsg, setPathMsg] = useState<string | null>(null), [path, setPath] = useState<{ nodes: string[]; edges: string[] } | null>(null);
  const I = useIntel.getState();

  const elements = useMemo<ElementDefinition[]>(() => {
    if (!g) return [];
    return [
      ...g.nodes.map((n) => ({ group: 'nodes' as const, data: { id: n.id, label: n.name.length > 46 ? n.name.slice(0, 44) + '…' : n.name, type: n.type, color: TYPE_COLOR[n.type] ?? '#8b98a7', shape: SHAPE[n.type] ?? 'ellipse', stub: n.stub ? 1 : 0, root: n.root ? 1 : 0, more: Math.max(0, (n.degree ?? 0) - g.edges.filter((e) => e.src === n.id || e.dst === n.id).length) } })),
      ...g.edges.map((e) => ({ group: 'edges' as const, data: { id: e.id, source: e.src, target: e.dst, label: (RELS[e.type]?.[lang === 'de' ? 0 : 1] ?? e.type), verification: e.verification, ended: e.validTo && e.validTo < new Date().toISOString().slice(0, 10) ? 1 : 0 } })),
    ];
  }, [g, lang]);

  useEffect(() => {
    if (!host.current) return;
    if (!registered) { cytoscape.use(fcose); cytoscape.use(dagre); registered = true; }
    const text = css('--text', '#dfe5ec'), text3 = css('--text-3', '#6b7786'), panel = css('--panel', '#0a0e13'), accent = css('--accent', '#39c5cf');
    const cy = cytoscape({
      container: host.current, elements, minZoom: 0.15, maxZoom: 3, wheelSensitivity: 0.25, boxSelectionEnabled: false,
      style: [
        { selector: 'node', style: { 'background-color': panel, 'border-width': 1.5, 'border-color': 'data(color)', shape: 'data(shape)' as any, width: 26, height: 26, label: 'data(label)', color: text, 'font-size': 10, 'font-family': 'IBM Plex Sans, sans-serif', 'text-valign': 'bottom', 'text-margin-y': 5, 'text-wrap': 'wrap', 'text-max-width': '120px', 'text-outline-color': panel, 'text-outline-width': 2 } },
        { selector: 'node[root = 1]', style: { 'border-width': 3, width: 34, height: 34, 'background-color': 'data(color)', 'background-opacity': 0.22, 'font-size': 11, 'font-weight': 600 } },
        { selector: 'node[stub = 1]', style: { 'border-style': 'dashed', 'border-opacity': 0.8 } },
        { selector: 'node[more > 0]', style: { 'border-width': 2.2 } },
        { selector: 'edge', style: { width: 1.2, 'line-color': text3, 'target-arrow-color': text3, 'target-arrow-shape': 'triangle', 'arrow-scale': 0.8, 'curve-style': 'bezier', label: 'data(label)', 'font-size': 8, color: text3, 'text-opacity': 0.85, 'min-zoomed-font-size': 6.5, 'text-rotation': 'autorotate', 'text-background-color': panel, 'text-background-opacity': 0.85, 'text-background-padding': '1.5px', 'font-family': 'IBM Plex Sans, sans-serif' } },
        { selector: 'edge[verification = "belegt"]', style: { 'line-style': 'solid', width: 1.5 } },
        { selector: 'edge[verification = "berichtet"]', style: { 'line-style': 'dashed' } },
        { selector: 'edge[verification = "unbestaetigt"]', style: { 'line-style': 'dotted', opacity: 0.75 } },
        { selector: 'edge[ended = 1]', style: { opacity: 0.45 } },
        { selector: ':selected', style: { 'border-color': accent, 'line-color': accent, 'target-arrow-color': accent, color: accent } },
        { selector: '.path', style: { 'line-color': accent, 'target-arrow-color': accent, 'border-color': accent, width: 2.6, opacity: 1 } },
        { selector: '.dim', style: { opacity: 0.18 } },
      ],
    });
    cy.on('tap', 'node', (ev) => { const n = useIntel.getState().graph?.nodes.find((x) => x.id === ev.target.id()); setSel(n ? { node: n } : null); });
    cy.on('tap', 'edge', (ev) => { const e = useIntel.getState().graph?.edges.find((x) => x.id === ev.target.id()); setSel(e ? { edge: e } : null); });
    cy.on('tap', (ev) => { if (ev.target === cy) setSel(null); });
    cy.on('dbltap', 'node', (ev) => { const id = ev.target.id(), st = useIntel.getState(); if (!st.graphIds.includes(id)) st.loadGraph([...st.graphIds, id]); });
    cyRef.current = cy;
    return () => { cy.destroy(); cyRef.current = null; };
  }, [theme]);

  // new data: keep positions of known nodes, lay out again
  useEffect(() => {
    const cy = cyRef.current; if (!cy) return;
    cy.batch(() => { cy.elements().remove(); cy.add(elements); });
    if (!elements.length) return;
    const opts: any = layout === 'tree'
      ? { name: 'dagre', rankDir: 'BT', nodeSep: 40, rankSep: 84, edgeSep: 14, animate: false, fit: true, padding: 34, nodeDimensionsIncludeLabels: true }
      : { name: 'fcose', quality: 'proof', randomize: true, animate: false, fit: true, padding: 34, nodeRepulsion: 14000, idealEdgeLength: 150, edgeElasticity: 0.25, nodeSeparation: 110, packComponents: true, nodeDimensionsIncludeLabels: true, uniformNodeDimensions: false };
    cy.layout(opts).run();
    if (cy.zoom() > 1.25) { cy.zoom(1.25); cy.center(); } // few nodes: do not blow them up
  }, [elements, layout]);

  useEffect(() => {
    const cy = cyRef.current; if (!cy) return;
    cy.elements().removeClass('path dim');
    if (!path) return;
    const keep = new Set([...path.nodes, ...path.edges]);
    cy.elements().forEach((el) => { el.addClass(keep.has(el.id()) ? 'path' : 'dim'); });
  }, [path, elements]);

  const findPath = async () => {
    const from = ids[0]; if (!from || pathQ.trim().length < 2) return;
    setPathMsg(null); setPath(null);
    try {
      const s = await getJson('/api/osint/search', { q: pathQ.trim(), local: 1 });
      const target = (s.local as Brief[]).find((x) => x.id !== from);
      if (!target) { setPathMsg(t('Kein gespeicherter Eintrag mit diesem Namen. Erst über die Suche übernehmen.', 'No stored entry with this name. Import it via the search first.')); return; }
      const p = await getJson('/api/osint/path', { from, to: target.id, max: 5 });
      if (!p.paths?.length) { setPathMsg(t(`Zwischen den gespeicherten Einträgen ist keine dokumentierte Verbindung zu „${target.name}" bekannt (bis 5 Schritte).`, `No documented connection to "${target.name}" is known among the stored entries (up to 5 steps).`)); return; }
      const nodes = [...new Set<string>(p.paths.flatMap((x: any) => x.nodes))], edges = [...new Set<string>(p.paths.flatMap((x: any) => x.edges))];
      await I.loadGraph([...new Set([...ids, ...nodes])]);
      setPath({ nodes, edges });
      setPathMsg(t(`${p.paths.length} kürzeste Verbindung(en) über ${p.paths[0].edges.length} Schritt(e) zu „${target.name}". Eine Verbindung ist kein Hinweis auf Fehlverhalten.`, `${p.paths.length} shortest connection(s) over ${p.paths[0].edges.length} step(s) to "${target.name}". A connection is no indication of wrongdoing.`));
    } catch { setPathMsg(t('Verbindungssuche fehlgeschlagen.', 'Connection search failed.')); }
  };
  const toggleVerif = (v: string) => { const cur = verif ?? Object.keys(VERIF); const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]; I.set({ graphVerif: next.length === 3 ? null : next }); I.loadGraph(); };
  const png = () => { const cy = cyRef.current; if (!cy) return; const a = document.createElement('a'); a.href = cy.png({ full: true, scale: 2, bg: css('--panel', '#0a0e13') }); a.download = 'atlas-beziehungsgraph.png'; a.click(); };
  const usedTypes = useMemo(() => [...new Set((g?.edges ?? []).map((e) => e.type))].sort(), [g]);

  return (
    <div className="col" style={{ height: '100%', minHeight: 0 }}>
      <div className="sec row" style={{ padding: 6, flexWrap: 'wrap', gap: 6 }}>
        <div className="seg" title={t('Wie viele Schritte um die gewählten Einträge', 'How many steps around the chosen entries')}>{[1, 2, 3].map((d) => <button key={d} className={depth === d ? 'on' : ''} onClick={() => { I.set({ graphDepth: d }); I.loadGraph(); }}>{d}×</button>)}</div>
        <div className="seg"><button className={layout === 'force' ? 'on' : ''} onClick={() => setLayout('force')}>{t('Netz', 'Network')}</button><button className={layout === 'tree' ? 'on' : ''} onClick={() => setLayout('tree')}>{t('Hierarchie', 'Hierarchy')}</button></div>
        <div className="seg" title={t('Nachweisstufen ein-/ausblenden', 'Show or hide evidence levels')}>{Object.keys(VERIF).map((v) => <button key={v} className={(verif ?? Object.keys(VERIF)).includes(v) ? 'on' : ''} onClick={() => toggleVerif(v)}>{verifLabel(v)}</button>)}</div>
        <select className="inp" style={{ height: 24, maxWidth: 190 }} value={types?.[0] ?? ''} onChange={(e) => { I.set({ graphTypes: e.target.value ? [e.target.value] : null }); I.loadGraph(); }}>
          <option value="">{t('alle Beziehungsarten', 'all relation types')}</option>
          {[...new Set([...(types ?? []), ...usedTypes])].map((x) => <option key={x} value={x}>{RELS[x]?.[lang === 'de' ? 0 : 1] ?? x}</option>)}
        </select>
        <label className="row dim" style={{ gap: 4, fontSize: 11 }} title={t('Nur Beziehungen zeigen, die an diesem Tag galten', 'Show only relations valid on this day')}>{t('Stichtag', 'As of')}<input type="date" className="inp" style={{ height: 24 }} value={at} onChange={(e) => { I.set({ graphAt: e.target.value }); I.loadGraph(); }} /></label>
        <span className="grow" />
        <button className="btn sm icon" title={t('Einpassen', 'Fit')} onClick={() => cyRef.current?.fit(undefined, 30)}><Maximize2 size={12} /></button>
        <button className="btn sm icon" title={t('Als Bild speichern', 'Save as image')} onClick={png}><Download size={12} /></button>
      </div>
      <div className="sec row" style={{ padding: 6, gap: 6 }}>
        <Route size={13} className="dim" />
        <input className="inp grow" style={{ height: 24 }} placeholder={t('Verbindung zu einem gespeicherten Eintrag suchen (Name) …', 'Find a connection to a stored entry (name) …')} value={pathQ} onChange={(e) => setPathQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && findPath()} />
        <button className="btn sm" onClick={findPath} disabled={!ids.length}>{t('Verbindung suchen', 'Find connection')}</button>
        {path && <button className="btn sm ghost" onClick={() => { setPath(null); setPathMsg(null); }}>{t('Hervorhebung aus', 'Clear highlight')}</button>}
      </div>
      {pathMsg && <div className="sec dim" style={{ padding: '5px 10px', fontSize: 11.5 }}>{pathMsg}</div>}
      <div style={{ position: 'relative', flex: 1, minHeight: 220 }}>
        <div ref={host} style={{ position: 'absolute', inset: 0 }} />
        {!g?.nodes.length && <div className="empty" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{busy === 'graph' ? <span className="spin" /> : t('Noch kein Graph. Im Dossier „Im Graphen zeigen" wählen.', 'No graph yet. Choose "Show in graph" in a dossier.')}</div>}
        {g?.truncated && <div className="chip" style={{ position: 'absolute', left: 8, top: 8, color: 'var(--warn)' }}>{t('gekürzt auf 300 Knoten', 'truncated to 300 nodes')}</div>}
        <div className="row dim2" style={{ position: 'absolute', left: 8, bottom: 6, gap: 10, fontSize: 10, flexWrap: 'wrap', pointerEvents: 'none' }}>
          {[...new Set((g?.nodes ?? []).map((n) => n.type))].map((ty) => <span key={ty} className="row" style={{ gap: 4 }}><i style={{ width: 8, height: 8, border: `1.5px solid ${TYPE_COLOR[ty] ?? '#888'}`, display: 'inline-block' }} />{typeLabel(ty)}</span>)}
          <span>━ {verifLabel('belegt')}</span><span>╌ {verifLabel('berichtet')}</span><span>┈ {verifLabel('unbestaetigt')}</span>
          <span>{t('Doppelklick: Knoten erweitern', 'Double-click: expand node')}</span>
        </div>
      </div>
      {sel?.node && (
        <div className="sec row" style={{ padding: 6, borderTop: '1px solid var(--line-2)', gap: 6 }}>
          <span className="chip" style={{ color: TYPE_COLOR[sel.node.type] }}>{typeLabel(sel.node.type)}</span>
          <b className="ell grow" style={{ fontWeight: 500 }}>{sel.node.name}</b>
          {sel.node.stub && <span className="dim2" style={{ fontSize: 10.5 }}>{t('nur Verweis – noch nicht geladen', 'reference only – not loaded yet')}</span>}
          <button className="btn sm" onClick={() => I.open(sel.node!.id)}><FileSearch size={11} />{t('Dossier', 'Dossier')}</button>
          <button className="btn sm" onClick={() => I.loadGraph([...new Set([...ids, sel.node!.id])])}><Share2 size={11} />{t('Erweitern', 'Expand')}</button>
          {Number.isFinite(sel.node.lat as number) && <button className="btn sm icon" title={t('Auf dem Globus zeigen', 'Show on globe')} onClick={() => { engineOrNull()?.flyTo({ lon: sel.node!.lon!, lat: sel.node!.lat!, height: 9000, duration: 2 }); useStore.getState().set({ selection: { kind: 'point', lon: sel.node!.lon!, lat: sel.node!.lat! } }); }}><Crosshair size={12} /></button>}
        </div>
      )}
      {sel?.edge && (() => {
        const e = sel.edge, a = g?.nodes.find((n) => n.id === e.src), b = g?.nodes.find((n) => n.id === e.dst);
        return (
          <div className="sec" style={{ padding: 6, borderTop: '1px solid var(--line-2)', fontSize: 11.5 }}>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              <b style={{ fontWeight: 500 }}>{a?.name}</b><span className="acc">{relLabel(e.type, 'out')}</span><b style={{ fontWeight: 500 }}>{b?.name}</b>
              <span className="chip" style={{ color: VERIF[e.verification]?.[2] }}>{verifLabel(e.verification)}</span>
              {(e.validFrom || e.validTo) && <span className="mono dim">{e.validFrom ?? '…'} – {e.validTo ?? t('heute', 'today')}</span>}
              <span className="grow" />
              {e.sourceUrl ? <a className="btn sm" href={e.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={11} />{t('Quelle', 'Source')}: {e.source}</a> : <span className="dim">{t('Quelle', 'Source')}: {e.source}</span>}
            </div>
            {e.note && <div className="dim" style={{ marginTop: 3 }}>{e.note}</div>}
          </div>
        );
      })()}
    </div>
  );
}
