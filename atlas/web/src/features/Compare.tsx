// Country comparison: up to six countries and up to six indicators. One chart per indicator (different units never
// share an axis), one line per country in a fixed colour slot that stays with the country, and a table of the latest
// values in which every value carries its own year — or, on request, the latest year that all countries share.
import { useEffect, useMemo, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ChartLine, Download, FileText, Table2, X } from 'lucide-react';
import { useStore, useT } from '../app/store';
import type { Envelope } from '../app/types';
import { age } from '../app/format';
import { countryByIso, countryIndex } from '../globe/reference';
import { Win } from '../ui/Win';
import { StatusChip } from '../ui/LayerPanel';
import {
  ABSOLUTE, IND_CATS, chartWindow, coverage, downloadCsv, fileStamp, fmtInd, isoStamp, isProj, lastObsYear, latestOf, loadIndicators, loadSeries, medianAt, valueAt,
  type Ind, type IndData, type Range,
} from './indicators';
import { CAT, EChart, Key, YearTable, useInk, yearOption, type Ink, type YearChart } from './viz';

type Basis = 'latest' | 'common';
interface Prefs { inds: string[]; range: Range; basis: Basis }
const usePrefs = create<Prefs>()(persist(() => ({ inds: ['gdp_pc', 'life_expectancy'], range: '1960' as Range, basis: 'latest' as Basis }), { name: 'atlas-compare-v1', version: 1 }));
interface Loaded { env?: Envelope<IndData>; err?: string }
const MAX = 6;
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function countryName(iso: string, lang: 'de' | 'en') { const c = countryByIso(iso); return c ? (lang === 'de' ? c.props.nameDe : c.props.name) : iso; }

/** colour slots follow the country: removing one never repaints the others (dataviz: colour follows the entity) */
function useSlots(list: string[]): Record<string, number> {
  const ref = useRef<Record<string, number>>({});
  return useMemo(() => {
    const prev = ref.current, next: Record<string, number> = {};
    for (const iso of list) if (prev[iso] !== undefined) next[iso] = prev[iso];
    const used = new Set(Object.values(next));
    for (const iso of list) if (next[iso] === undefined) { let s = 0; while (used.has(s)) s++; next[iso] = s; used.add(s); }
    ref.current = next;
    return next;
  }, [list]);
}

function CountryPicker({ exclude, full }: { exclude: string[]; full: boolean }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const [q, setQ] = useState(''), [sel, setSel] = useState(0), [focus, setFocus] = useState(false);
  const [all, setAll] = useState<Awaited<ReturnType<typeof countryIndex>>>([]);
  useEffect(() => { countryIndex().then(setAll); }, []);
  const hits = useMemo(() => {
    const nq = norm(q.trim()); if (!nq) return [];
    const seen = new Set<string>(), out: { iso: string; label: string; other: string; score: number }[] = [];
    for (const c of all) {
      const p = c.props; if (seen.has(p.iso3)) continue;
      const m = (s: string | null | undefined) => { if (!s) return 0; const n = norm(s); return n === nq ? 100 : n.startsWith(nq) ? 60 : n.includes(nq) ? 30 : 0; };
      const s = Math.max(m(p.nameDe), m(p.name), m(p.nameLong), p.iso3.toLowerCase() === nq || p.iso2?.toLowerCase() === nq ? 90 : 0);
      if (!s) continue;
      seen.add(p.iso3);
      out.push({ iso: p.iso3, label: lang === 'de' ? p.nameDe : p.name, other: lang === 'de' ? p.name : p.nameDe, score: s + Math.min(8, Math.log10(p.pop + 1)) });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 8);
  }, [q, all, lang]);
  useEffect(() => setSel(0), [q]);
  const add = (iso: string) => {
    const st = useStore.getState();
    if (st.compare.includes(iso)) { st.toast(t('Das Land ist bereits im Vergleich.', 'The country is already in the comparison.')); return; }
    if (st.compare.length >= MAX) { st.toast(t('Höchstens sechs Länder – zuerst eines entfernen.', 'Six countries at most – remove one first.'), 'err'); return; }
    st.set({ compare: [...st.compare, iso] }); setQ('');
  };
  return (
    <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180, maxWidth: 320 }}>
      <input className="inp" style={{ width: '100%' }} value={q} disabled={full} placeholder={full ? t('Sechs Länder gewählt (Maximum)', 'Six countries selected (maximum)') : t('Land hinzufügen (deutsch/englisch, ISO) …', 'Add country (German/English, ISO) …')}
        onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); } else if (e.key === 'Enter' && hits[sel]) add(hits[sel].iso); else if (e.key === 'Escape') setQ(''); }} />
      {focus && hits.length > 0 && (
        <div className="vz-drop">
          {hits.map((h, i) => (
            <div key={h.iso} className={i === sel ? 'sel' : ''} onMouseDown={(e) => { e.preventDefault(); add(h.iso); }} onMouseEnter={() => setSel(i)}>
              <span>{h.label}</span>{h.other !== h.label && <span className="dim2" style={{ fontSize: 11 }}>{h.other}</span>}<span className="k">{h.iso}{exclude.includes(h.iso) ? ' ✓' : ''}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CompareWin() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const open = useStore((s) => s.wins.compare?.open);
  const list = useStore((s) => s.compare);
  const prefs = usePrefs();
  const ink = useInk();
  const slots = useSlots(list);
  const [inds, setInds] = useState<Ind[]>([]);
  const [loaded, setLoaded] = useState<Record<string, Loaded>>({});
  const [idxReady, setIdxReady] = useState(0);
  useEffect(() => { loadIndicators().then(setInds).catch(() => {}); countryIndex().then(() => setIdxReady((x) => x + 1)); }, []);
  useEffect(() => {
    if (!open) return;
    let dead = false;
    for (const id of prefs.inds) {
      loadSeries(id)
        .then((env) => { if (!dead) setLoaded((o) => (o[id]?.env === env ? o : { ...o, [id]: { env } })); })
        .catch((err) => { if (!dead) setLoaded((o) => ({ ...o, [id]: { err: String(err?.message ?? err) } })); });
    }
    return () => { dead = true; };
  }, [open, prefs.inds.join(',')]);
  const sel = prefs.inds.map((id) => inds.find((i) => i.id === id)).filter(Boolean) as Ind[];
  const names = useMemo(() => Object.fromEntries(list.map((iso) => [iso, countryName(iso, lang)])), [list, lang, idxReady]);
  const remove = (iso: string) => useStore.getState().set({ compare: useStore.getState().compare.filter((x) => x !== iso) });
  const addInd = (id: string) => { if (!id || prefs.inds.includes(id)) return; if (prefs.inds.length >= MAX) { useStore.getState().toast(t('Höchstens sechs Kennzahlen.', 'Six indicators at most.'), 'err'); return; } usePrefs.setState({ inds: [...prefs.inds, id] }); };
  const dropInd = (id: string) => usePrefs.setState({ inds: prefs.inds.filter((x) => x !== id) });

  // table cells: value with its own year, or the latest year all countries share
  const table = useMemo(() => sel.map((ind) => {
    const env = loaded[ind.id]?.env, d = env?.data;
    if (!d) return { ind, d: null as IndData | null, env, cells: {} as Record<string, { v: number; y: number } | null>, common: null as number | null, years: [] as number[] };
    let common: number | null = null;
    if (prefs.basis === 'common' && list.length) {
      for (let y = lastObsYear(d); y >= d.years[0]; y--) if (list.every((iso) => valueAt(d, iso, y) !== null)) { common = y; break; }
    }
    const cells: Record<string, { v: number; y: number } | null> = {};
    for (const iso of list) {
      if (prefs.basis === 'common') { const v = common !== null ? valueAt(d, iso, common) : null; cells[iso] = v !== null && common !== null ? { v, y: common } : null; }
      else cells[iso] = latestOf(d, iso);
    }
    const years = [...new Set(Object.values(cells).filter(Boolean).map((c) => c!.y))].sort();
    return { ind, d, env, cells, common, years };
  }), [sel, loaded, list, prefs.basis]);

  const exportTable = () => {
    const head = ['country_iso3', 'country', 'indicator_id', 'indicator', 'unit', 'year', 'value', 'value_kind', 'basis', 'source', 'source_url', 'license', 'retrieved_utc'];
    const rows: any[][] = [];
    for (const col of table) for (const iso of list) {
      const c = col.cells[iso], d = col.d;
      rows.push([iso, names[iso], col.ind.id, col.ind[lang], col.ind.unit, c?.y ?? null, c?.v ?? null, !d ? 'unavailable' : !c ? 'no_value' : d.est ? 'modelled_estimate' : 'observed',
        prefs.basis === 'common' ? `common_year${col.common === null ? '_none' : ''}` : 'latest_per_country', d?.provider.name ?? '', d?.provider.url ?? '', d?.provider.license ?? '', isoStamp(col.env?.meta.fetchedAt)]);
    }
    downloadCsv(`atlas-vergleich-${list.join('-')}-${fileStamp()}.csv`, [head, ...rows]);
  };
  const exportSeries = () => {
    const head = ['country_iso3', 'country', 'indicator_id', 'indicator', 'unit', 'year', 'value', 'value_kind', 'source', 'source_url', 'license', 'retrieved_utc'];
    const rows: any[][] = [];
    for (const col of table) { const d = col.d; if (!d) continue; for (const iso of list) (d.series[iso] ?? []).forEach((v, k) => { if (v === null || v === undefined) return; const y = d.years[k]; rows.push([iso, names[iso], col.ind.id, col.ind[lang], col.ind.unit, y, v, isProj(d, y) ? 'projection' : d.est ? 'modelled_estimate' : 'observed', d.provider.name, d.provider.url, d.provider.license, isoStamp(col.env?.meta.fetchedAt)]); }); }
    downloadCsv(`atlas-vergleich-zeitreihen-${list.join('-')}-${fileStamp()}.csv`, [head, ...rows]);
  };
  const byCat = useMemo(() => { const m = new Map<string, Ind[]>(); for (const i of inds) { if (prefs.inds.includes(i.id)) continue; (m.get(i.cat) ?? m.set(i.cat, []).get(i.cat)!).push(i); } return [...m.entries()]; }, [inds, prefs.inds.join(',')]);

  return (
    <Win id="compare" title={t('Ländervergleich', 'Country comparison')} count={`${list.length}/${MAX}`} minW={520} minH={240} className="fill">
      <div className="sec" style={{ flex: 'none', padding: '8px var(--pad)' }}>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <CountryPicker exclude={list} full={list.length >= MAX} />
          <div className="vz-chips" style={{ flex: '1 1 300px' }}>
            {list.map((iso) => (
              <span key={iso} className="vz-chip" title={iso}>
                <Key color={CAT[slots[iso] ?? 0]} width={3} />{names[iso]}
                <button title={t('Länderdossier', 'Country dossier')} onClick={() => useStore.getState().select({ kind: 'country', iso3: iso })}><FileText size={11} /></button>
                <button title={t('Entfernen', 'Remove')} onClick={() => remove(iso)}><X size={12} /></button>
              </span>
            ))}
            {!list.length && <span className="dim2" style={{ fontSize: 11.5 }}>{t('Noch keine Länder gewählt.', 'No countries selected yet.')}</span>}
          </div>
        </div>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 7 }}>
          <span className="lbl">{t('Kennzahlen', 'Indicators')}</span>
          {sel.map((ind) => <span key={ind.id} className="vz-chip">{ind[lang]}<button title={t('Entfernen', 'Remove')} onClick={() => dropInd(ind.id)}><X size={12} /></button></span>)}
          {prefs.inds.length < MAX && (
            <select className="inp" style={{ width: 190, height: 22, fontSize: 11.5 }} value="" onChange={(e) => addInd(e.target.value)} title={t('Kennzahl hinzufügen', 'Add indicator')}>
              <option value="">{t('+ Kennzahl …', '+ Indicator …')}</option>
              {byCat.map(([cat, is]) => <optgroup key={cat} label={(IND_CATS[cat] ?? [cat, cat])[lang === 'de' ? 0 : 1]}>{is.map((i) => <option key={i.id} value={i.id}>{i[lang]} ({i.unit})</option>)}</optgroup>)}
            </select>
          )}
        </div>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 7 }}>
          <div className="seg" title={t('Zeitraum der Diagramme', 'Chart period')}>{([['1990', t('ab 1990', 'from 1990')], ['1960', t('ab 1960', 'from 1960')], ['all', t('alle Jahre', 'all years')]] as [Range, string][]).map(([r, l]) => <button key={r} className={prefs.range === r ? 'on' : ''} onClick={() => usePrefs.setState({ range: r })}>{l}</button>)}</div>
          <div className="seg" title={t('Welche Werte die Tabelle vergleicht', 'Which values the table compares')}>
            <button className={prefs.basis === 'latest' ? 'on' : ''} onClick={() => usePrefs.setState({ basis: 'latest' })}>{t('jüngster Wert je Land', 'latest per country')}</button>
            <button className={prefs.basis === 'common' ? 'on' : ''} onClick={() => usePrefs.setState({ basis: 'common' })}>{t('gemeinsames Jahr', 'common year')}</button>
          </div>
          <span className="grow" />
          <button className="btn sm" disabled={!list.length || !sel.length} onClick={exportTable} title={t('Tabelle als CSV mit Jahr, Einheit und Quelle je Wert', 'Table as CSV with year, unit and source per value')}><Download size={11} />CSV</button>
          <button className="btn sm" disabled={!list.length || !sel.length} onClick={exportSeries} title={t('Alle Jahreswerte der gewählten Länder und Kennzahlen als CSV', 'All annual values of the selected countries and indicators as CSV')}><Download size={11} />{t('Zeitreihen-CSV', 'Series CSV')}</button>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        {!list.length || !sel.length ? (
          <div className="empty">{!list.length
            ? t('Länder über das Suchfeld oben hinzufügen – oder im Länderdossier „Zum Vergleich“ wählen. Bis zu sechs Länder.', 'Add countries with the search field above – or choose "Add to comparison" in a country dossier. Up to six countries.')
            : t('Mindestens eine Kennzahl wählen.', 'Choose at least one indicator.')}</div>
        ) : (<>
          <div style={{ overflowX: 'auto', borderBottom: '1px solid var(--line)' }}>
            <table className="t">
              <thead>
                <tr>
                  <th>{t('Land', 'Country')}</th>
                  {table.map((col) => {
                    const mixed = prefs.basis === 'latest' && col.years.length > 1;
                    return (
                      <th key={col.ind.id} className="num" style={{ whiteSpace: 'normal', minWidth: 110, verticalAlign: 'bottom' }} title={`${col.ind[lang]} (${col.ind.unit})`}>
                        <div style={{ color: 'var(--text-2)' }}>{col.ind[lang]}</div>
                        <div style={{ textTransform: 'none', letterSpacing: 0, fontFamily: 'var(--font-mono)', fontSize: 10 }}>{col.ind.unit}</div>
                        {mixed && <div className="vz-warn" style={{ textTransform: 'none', letterSpacing: 0, fontSize: 10 }} title={t('Die Werte stammen aus verschiedenen Jahren und sind nur eingeschränkt vergleichbar. „Gemeinsames Jahr“ wählt das jüngste Jahr mit Werten für alle Länder.', 'The values come from different years and are only partly comparable. "Common year" picks the latest year with values for all countries.')}>⚠ {t('Jahre', 'years')} {col.years[0]}–{col.years[col.years.length - 1]}</div>}
                        {prefs.basis === 'common' && col.d && <div style={{ textTransform: 'none', letterSpacing: 0, fontSize: 10 }} className={col.common === null ? 'vz-warn' : ''}>{col.common === null ? t('kein gemeinsames Jahr', 'no common year') : `${t('Jahr', 'year')} ${col.common}`}</div>}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {list.map((iso) => (
                  <tr key={iso}>
                    <td style={{ whiteSpace: 'nowrap' }}><Key color={CAT[slots[iso] ?? 0]} width={3} />{names[iso]}</td>
                    {table.map((col) => {
                      const c = col.cells[iso], ld = loaded[col.ind.id];
                      return (
                        <td key={col.ind.id} className="num" style={{ whiteSpace: 'nowrap' }}>
                          {!ld ? <span className="spin" style={{ display: 'inline-block' }} /> : ld.err ? <span className="err" title={ld.err}>{t('nicht verfügbar', 'unavailable')}</span>
                            : !c ? <span className="dim2">{t('kein Wert', 'no value')}</span>
                            : <>{fmtInd(c.v, col.ind)}<span className="dim2" style={{ fontSize: 10, marginLeft: 5 }}>{c.y}</span>{col.d?.est ? <span title={t('modellierte Schätzung', 'modelled estimate')} style={{ color: 'var(--violet)' }}> ~</span> : null}</>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {prefs.basis === 'common' && (
                  <tr>
                    <td className="dim" style={{ whiteSpace: 'nowrap' }}><Key color={ink.text3} width={1.5} />{t('Median aller Länder', 'Median of all countries')}</td>
                    {table.map((col) => {
                      const m = col.d && col.common !== null && !ABSOLUTE.has(col.ind.id) ? medianAt(col.d, col.common) : null;
                      return <td key={col.ind.id} className="num dim" style={{ whiteSpace: 'nowrap' }}>{m?.v !== null && m?.v !== undefined ? <>{fmtInd(m.v, col.ind)}<span className="dim2" style={{ fontSize: 10, marginLeft: 5 }}>n = {m.n}</span></> : <span className="dim2">–</span>}</td>;
                    })}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="vz-note" style={{ padding: '5px var(--pad) 6px', borderBottom: '1px solid var(--line)' }}>
            {prefs.basis === 'latest'
              ? t('Jeder Wert ist der jüngste beobachtete Jahreswert des Landes (Prognosejahre ausgenommen); das Jahr steht daneben. ⚠ = Werte aus verschiedenen Jahren.', 'Each value is the country\'s latest observed annual value (projected years excluded), with its year. ⚠ = values from different years.')
              : t('Alle Werte einer Spalte stammen aus demselben Jahr: dem jüngsten, für das alle gewählten Länder einen Wert haben. Median: alle Länder mit Wert in diesem Jahr (nicht für Gesamtgrößen).', 'All values of a column come from the same year: the latest in which every selected country has a value. Median: all countries with a value in that year (not for totals).')}
            {' '}{t('„~“ = modellierte Schätzwerte.', '"~" = modelled estimates.')}
          </div>
          <div className="vz-grid">
            {table.map((col) => <CompareChart key={col.ind.id} ind={col.ind} ld={loaded[col.ind.id]} list={list} names={names} slots={slots} range={prefs.range} ink={ink} />)}
          </div>
        </>)}
      </div>
    </Win>
  );
}

function CompareChart({ ind, ld, list, names, slots, range, ink }: { ind: Ind; ld?: Loaded; list: string[]; names: Record<string, string>; slots: Record<string, number>; range: Range; ink: Ink }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const [table, setTable] = useState(false);
  const d = ld?.env?.data;
  const model = useMemo(() => {
    if (!d) return null;
    const w = chartWindow(d, list, range, false);
    if (!w) return { chart: null, missing: list, cov: null };
    const years = d.years.slice(w.i0, w.i1 + 1);
    const lines = list.map((iso) => ({ iso, values: years.map((_, k) => d.series[iso]?.[w.i0 + k] ?? null) }));
    const chart: YearChart = {
      years, fmt: (v) => fmtInd(v, ind), unit: ind.unit, noValue: t('kein Wert', 'no value'), projLabel: t('Prognose', 'projection'), yearLabel: t('Jahr', 'Year'), endLabels: list.length <= 4, plotPx: 136,
      lines: lines.map((l) => ({ name: names[l.iso] ?? l.iso, color: CAT[slots[l.iso] ?? 0], values: l.values, fc: d.fc, endDot: true, endLabel: l.iso })),
    };
    const missing = lines.filter((l) => l.values.every((v) => v === null)).map((l) => l.iso);
    const all = years.map((_, k) => (lines.some((l) => l.values[k] !== null && !isProj(d, years[k])) ? 1 : null));
    return { chart, missing, cov: coverage(years, all) };
  }, [d, list.join(','), range, ink, lang, names, slots]);
  const option = useMemo(() => (model?.chart ? yearOption(model.chart, ink) : null), [model, ink]);
  return (
    <div className="vz-card">
      <div className="vz-head">
        <span className="vz-title ell" title={ind[lang]}>{ind[lang]}</span>
        {d?.est && <StatusChip status="ESTIMATED" />}
        <span className="grow" />
        {model?.chart && <button className={`btn ghost icon sm ${table ? 'on' : ''}`} title={table ? t('Diagramm zeigen', 'Show chart') : t('Werte als Tabelle', 'Values as table')} onClick={() => setTable(!table)}>{table ? <ChartLine size={12} /> : <Table2 size={12} />}</button>}
      </div>
      <div className="vz-sub">{ind.unit}{model?.cov ? <> · {t('beobachtet', 'observed')} <b>{model.cov.first}–{model.cov.last}</b></> : null}{d?.fc && model?.chart?.years.some((y) => y >= d.fc!) ? <> · {t('Prognose ab', 'projection from')} {d.fc} ({t('gestrichelt', 'dashed')})</> : null}</div>
      {!ld ? <div className="vz-empty"><span className="spin" style={{ display: 'inline-block' }} /></div>
        : ld.err ? <div className="vz-empty err">{t('Datensatz nicht verfügbar', 'Dataset unavailable')}: {ld.err}</div>
        : !model?.chart ? <div className="vz-empty">{t('Keine Werte für die gewählten Länder.', 'No values for the selected countries.')}</div>
        : table ? <YearTable c={model.chart} /> : <EChart option={option} height={170} />}
      {d && (
        <div className="vz-sub" style={{ marginTop: 3 }}>
          <a href={d.provider.url} target="_blank" rel="noreferrer">{d.provider.name}</a> · {d.provider.license}{d.provider.updated ? ` · ${t('Stand', 'updated')} ${d.provider.updated}` : ''} · {t('abgerufen', 'retrieved')} {age(ld?.env?.meta.fetchedAt)}
          {model?.missing.length ? <> · <span className="vz-warn">{t('keine Werte im Zeitraum', 'no values in period')}: {model.missing.map((i) => names[i] ?? i).join(', ')}</span></> : null}
        </div>
      )}
    </div>
  );
}
