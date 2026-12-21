// Country dossier: identity, capital, local time, sun times and headline indicators (each with reference year,
// unit and source), their time series next to the median of all countries, open findings of the event engine for
// the country, and CSV export. Values are read from the server envelopes as delivered: missing years stay missing.
import { useEffect, useMemo, useState } from 'react';
import * as Astronomy from 'astronomy-engine';
import { ChevronDown, ChevronRight, Crosshair, Download, ExternalLink, Eye, FileText, GitCompareArrows, Table2, ChartLine } from 'lucide-react';
import { useStore, useT } from '../app/store';
import type { Envelope } from '../app/types';
import { age, num, si } from '../app/format';
import { vocab } from '../app/vocab';
import { useAnomalies, type Anomaly } from '../app/events';
import { engineOrNull } from '../globe/engine';
import { countryAt, countryByIso, loadPlaces, type Place } from '../globe/reference';
import { Win } from '../ui/Win';
import { StatusChip } from '../ui/LayerPanel';
import { ANOM_COLOR, CAT_LABEL, Detail } from '../ui/Anomalies';
import {
  ABSOLUTE, IND_CATS, chartWindow, coverage, downloadCsv, fileStamp, fmtInd, isoStamp, isProj, latestOf, loadIndicators, loadSeries, medianAt, rankIn, worldShare, yearStats,
  type Ind, type IndData, type Range,
} from './indicators';
import { EChart, Key, YearTable, useInk, yearOption, type Ink, type YearChart } from './viz';
import { toggleWatch } from './watch';
import { openCountryReport } from './countryReport';

const HEADLINE = ['population', 'pop_density', 'pop_growth', 'median_age', 'life_expectancy', 'urban_population', 'gdp', 'gdp_pc', 'gdp_growth', 'inflation', 'unemployment', 'imf_gov_debt', 'trade_gdp', 'co2_per_capita', 'renewables_share', 'internet_users', 'human_development', 'democracy_index'];
interface Loaded { env?: Envelope<IndData>; err?: string }
interface Val { ind: Ind; v: number | null; y: number | null; est: boolean; env?: Envelope<IndData>; err?: string }
type Tab = 'over' | 'series' | 'find';

function sunTimes(lat: number, lon: number, tz: string | 0) {
  try {
    const obs = new Astronomy.Observer(lat, lon, 0), now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - (lon / 15) * 3600e3);
    const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, start, 1), set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, start, 1);
    const f = (d: Astronomy.AstroTime | null) => (d ? d.date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: tz || 'UTC' }) : '–');
    return { rise: f(rise), set: f(set), len: rise && set ? Math.abs(set.date.getTime() - rise.date.getTime()) : null };
  } catch { return null; }
}

/** findings of the event engine that concern the country: by the detector's own ISO code, else by location */
export function findingsFor(list: Anomaly[], iso3: string): { a: Anomaly; how: 'iso' | 'geo' }[] {
  const out: { a: Anomaly; how: 'iso' | 'geo' }[] = [];
  for (const a of list) {
    if (a.iso3) { if (a.iso3 === iso3) out.push({ a, how: 'iso' }); continue; }
    if (a.lat !== null && a.lon !== null && countryAt(a.lon, a.lat)?.iso3 === iso3) out.push({ a, how: 'geo' });
  }
  return out;
}

export function Dossier() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const sel = useStore((s) => s.selection);
  const open = useStore((s) => s.wins.dossier?.open);
  const compare = useStore((s) => s.compare);
  const watchList = useStore((s) => s.watch);
  const anomalies = useAnomalies((s) => s.list);
  const iso = sel?.kind === 'country' ? sel.iso3 : null;
  const [keep, setKeep] = useState<string | null>(null);
  useEffect(() => { if (iso) setKeep(iso); }, [iso]);
  const cur = iso ?? keep;
  const c = cur ? countryByIso(cur) : null;
  const [tab, setTab] = useState<Tab>('over');
  const [range, setRange] = useState<Range>('1960');
  const [inds, setInds] = useState<Ind[]>([]), [loaded, setLoaded] = useState<Record<string, Loaded>>({}), [capital, setCapital] = useState<Place | null>(null), [now, setNow] = useState(Date.now());
  useEffect(() => { loadIndicators().then(setInds).catch(() => {}); }, []);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 20000); return () => clearInterval(i); }, []);
  useEffect(() => {
    if (!cur || !open) return;
    setCapital(null);
    loadPlaces().then((ps) => setCapital(ps.find((p) => p.capital === 1 && p.adm0 === (c?.props.adm0 ?? cur)) ?? null));
  }, [cur, open]);
  // the series hold every country, so they are loaded once and shared (cached in features/indicators.ts)
  useEffect(() => {
    if (!cur || !open || !inds.length) return;
    let dead = false;
    for (const id of HEADLINE) {
      if (!inds.some((i) => i.id === id)) continue;
      loadSeries(id)
        .then((env) => { if (!dead) setLoaded((o) => (o[id]?.env === env ? o : { ...o, [id]: { env } })); })
        .catch((err) => { if (!dead) setLoaded((o) => ({ ...o, [id]: { err: String(err?.message ?? err) } })); });
    }
    return () => { dead = true; };
  }, [cur, open, inds]);
  const vals = useMemo(() => {
    const out: Record<string, Val> = {};
    for (const id of HEADLINE) {
      const ind = inds.find((i) => i.id === id), x = loaded[id];
      if (!ind || !x) continue;
      if (x.err || !x.env) { out[id] = { ind, v: null, y: null, est: false, err: x.err ?? '?' }; continue; }
      const l = cur ? latestOf(x.env.data, cur) : null;
      out[id] = { ind, v: l?.v ?? null, y: l?.y ?? null, est: x.env.data.est, env: x.env };
    }
    return out;
  }, [loaded, inds, cur]);
  const finds = useMemo(() => (cur ? findingsFor(anomalies, cur) : []), [anomalies, cur]);
  const nOpen = finds.filter((f) => f.a.active).length;
  const sun = useMemo(() => (capital ? sunTimes(capital.lat, capital.lon, capital.tz) : null), [capital, Math.floor(now / 3600e3)]);
  if (!c) return <Win id="dossier" title={t('Länderdossier', 'Country dossier')}><div className="empty">{t('Ein Land auf dem Globus anklicken oder über die Suche wählen.', 'Click a country on the globe or pick one via search.')}</div></Win>;
  const p = c.props;
  const cname = lang === 'de' ? p.nameDe : p.name;
  const localTime = capital?.tz ? new Date(now).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', { timeZone: capital.tz, weekday: 'short', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : null;
  const cats = [...new Set(HEADLINE.map((id) => inds.find((i) => i.id === id)?.cat).filter(Boolean))] as string[];
  const inCmp = compare.includes(p.iso3);
  const addCmp = () => {
    const st = useStore.getState();
    if (st.compare.includes(p.iso3)) { st.openWin('compare'); return; }
    if (st.compare.length >= 6) { st.toast(t('Der Vergleich ist voll (6 von 6). Zuerst im Vergleichsfenster ein Land entfernen.', 'The comparison is full (6 of 6). Remove a country in the comparison window first.'), 'err'); return; }
    st.set({ compare: [...st.compare, p.iso3] });
    st.toast(t(`${p.nameDe} zum Vergleich hinzugefügt (${st.compare.length + 1}/6).`, `${p.name} added to the comparison (${st.compare.length + 1}/6).`));
  };
  const report = () => {
    openCountryReport({
      iso3: p.iso3, iso2: p.iso2, name: cname, formal: p.formal ?? p.nameLong, region: [vocab(p.continent, lang), vocab(p.subregion, lang)].filter(Boolean).join(' · '),
      capital: capital ? (lang === 'de' && capital.nameDe) || capital.name : null, localTime: localTime ? `${localTime}${capital?.tz ? ` · ${capital.tz}` : ''}` : null,
      sun: sun ? `${t('Sonnenauf-/-untergang', 'Sunrise / sunset')} ${sun.rise} / ${sun.set} (${t('berechnet', 'computed')})` : null,
      headline: HEADLINE, range, finds,
    }).catch((e) => useStore.getState().toast(String(e?.message ?? e), 'err'));
  };
  const exportTable = () => {
    const head = ['country_iso3', 'country', 'category', 'indicator_id', 'indicator', 'value', 'unit', 'year', 'value_kind', 'world_median_same_year', 'world_median_countries', 'rank_desc', 'rank_of', 'source', 'source_url', 'license', 'source_updated', 'retrieved_utc', 'note'];
    const rows = HEADLINE.map((id) => {
      const x = vals[id], ind = x?.ind ?? inds.find((i) => i.id === id);
      if (!ind) return null;
      const d = x?.env?.data, y = x?.y ?? null;
      const med = d && y !== null && !ABSOLUTE.has(id) ? medianAt(d, y) : null, rk = d && y !== null ? rankIn(d, p.iso3, y) : null;
      const kind = !x ? 'not_loaded' : x.err ? 'unavailable' : x.v === null ? 'no_value' : x.est ? 'modelled_estimate' : 'observed';
      return [p.iso3, cname, IND_CATS[ind.cat]?.[lang === 'de' ? 0 : 1] ?? ind.cat, ind.id, ind[lang], x?.v ?? null, ind.unit, y, kind, med?.v ?? null, med?.v != null ? med.n : null, rk?.rank ?? null, rk?.n ?? null,
        d?.provider.name ?? '', d?.provider.url ?? '', d?.provider.license ?? '', d?.provider.updated ?? '', isoStamp(x?.env?.meta.fetchedAt), x?.err ?? (ABSOLUTE.has(id) ? 'median not computed for totals' : '')];
    }).filter(Boolean) as any[][];
    downloadCsv(`atlas-dossier-${p.iso3}-${fileStamp()}.csv`, [head, ...rows]);
  };
  const exportSeries = () => {
    const head = ['country_iso3', 'country', 'indicator_id', 'indicator', 'unit', 'year', 'value', 'value_kind', 'world_median_same_year', 'world_median_countries', 'source', 'source_url', 'license', 'retrieved_utc'];
    const rows: any[][] = [];
    for (const id of HEADLINE) {
      const x = vals[id]; const d = x?.env?.data; if (!d || !x) continue;
      const arr = d.series[p.iso3] ?? [], st = ABSOLUTE.has(id) ? null : yearStats(d);
      arr.forEach((v, k) => {
        if (v === null || v === undefined) return;
        const y = d.years[k];
        rows.push([p.iso3, cname, id, x.ind[lang], x.ind.unit, y, v, isProj(d, y) ? 'projection' : d.est ? 'modelled_estimate' : 'observed', st?.med[k] ?? null, st && st.med[k] !== null ? st.n[k] : null, d.provider.name, d.provider.url, d.provider.license, isoStamp(x.env!.meta.fetchedAt)]);
      });
    }
    downloadCsv(`atlas-dossier-${p.iso3}-zeitreihen-${fileStamp()}.csv`, [head, ...rows]);
  };
  const tabs: [Tab, string][] = [['over', t('Überblick', 'Overview')], ['series', t('Zeitreihen', 'Time series')], ['find', t(`Befunde (${nOpen})`, `Findings (${nOpen})`)]];
  return (
    <Win id="dossier" title={t('Länderdossier', 'Country dossier')} count={p.iso3} minW={380} className="fill">
      <div className="sec" style={{ flex: 'none' }}>
        <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
          {p.iso2 && <span className={`fi fi-${p.iso2.toLowerCase()}`} style={{ width: 48, height: 36, flex: 'none', border: '1px solid var(--line-2)', backgroundSize: 'cover' }} />}
          <div className="grow">
            <div className="h1" style={{ fontSize: 18 }}>{cname}</div>
            <div className="dim ell" style={{ marginTop: 1 }}>{p.formal ?? p.nameLong}</div>
            <div className="mono dim2" style={{ fontSize: 10.5, marginTop: 3 }}>{p.iso3}{p.iso2 ? ` · ${p.iso2}` : ''} · {vocab(p.continent, lang)} · {vocab(p.subregion, lang)}</div>
          </div>
        </div>
        <div className="row" style={{ marginTop: 8, flexWrap: 'wrap', gap: 6 }}>
          <button className="btn sm" onClick={() => { const [w, s, e, n] = c.bbox; if (e - w < 300) engineOrNull()?.flyToBounds(w, s, e, n, 2); else engineOrNull()?.flyTo({ lon: p.lx, lat: p.ly, height: 9e6, duration: 2 }); }}><Crosshair size={11} />{t('Anfliegen', 'Fly to')}</button>
          <button className={`btn sm ${inCmp ? 'on' : ''}`} onClick={addCmp} title={inCmp ? t('Ist im Ländervergleich – Fenster öffnen', 'In the comparison – open window') : t('Zum Ländervergleich hinzufügen (bis zu sechs Länder)', 'Add to the country comparison (up to six countries)')}>
            <GitCompareArrows size={11} />{inCmp ? t('Im Vergleich', 'In comparison') : t('Zum Vergleich', 'Add to comparison')}<span className="mono dim2">{compare.length}/6</span>
          </button>
          {compare.length > 0 && !inCmp && <button className="btn sm ghost" onClick={() => useStore.getState().openWin('compare')}>{t('Vergleich öffnen', 'Open comparison')}</button>}
          <button className={`btn sm ${watchList.includes(p.iso3) ? 'on' : ''}`} data-watch-toggle onClick={() => toggleWatch(p.iso3)} title={watchList.includes(p.iso3) ? t('Wird beobachtet – erneut drücken, um es von der Beobachtungsliste zu nehmen', 'Watched – press again to remove it from the watchlist') : t('Auf die Beobachtungsliste: Warnungen, Reisehinweis, Meldungen und Auffälligkeiten dieses Landes im Blick', 'Add to the watchlist: alerts, travel advisory, news and findings of this country in view')}>
            <Eye size={11} />{watchList.includes(p.iso3) ? t('Beobachtet', 'Watched') : t('Beobachten', 'Watch')}
          </button>
          <button className="btn sm" data-report onClick={report} title={t('Länderbericht zum Drucken oder Speichern als PDF: Kennzahlen mit Quelle, Zeitreihen, offene Auffälligkeiten, aktuelle Meldungen der Quellen', 'Country report to print or save as PDF: indicators with source, time series, open findings, current entries of the sources')}><FileText size={11} />{t('Bericht (PDF)', 'Report (PDF)')}</button>
          {p.wikidata && <a className="btn sm" href={`https://www.wikidata.org/wiki/${p.wikidata}`} target="_blank" rel="noreferrer"><ExternalLink size={11} />Wikidata</a>}
        </div>
      </div>
      <div className="win-tabs">{tabs.map(([id, label]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>)}</div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        {tab === 'over' && <>
          <div className="kvt">
            <div>{t('Hauptstadt', 'Capital')}</div><div>{capital ? <a style={{ cursor: 'pointer' }} onClick={() => engineOrNull()?.flyTo({ lon: capital.lon, lat: capital.lat, height: 90_000, duration: 2 })}>{(lang === 'de' && capital.nameDe) || capital.name}</a> : '–'}{capital?.pop ? <span className="u">{si(capital.pop)} {t('Einw. (Ballungsraum, Natural Earth)', 'inh. (urban area, Natural Earth)')}</span> : null}</div>
            <div>{t('Ortszeit Hauptstadt', 'Local time (capital)')}</div><div>{localTime ?? '–'}{capital?.tz ? <span className="u">{capital.tz}</span> : null}</div>
            <div>{t('Sonnenauf-/-untergang', 'Sunrise / sunset')}</div><div>{sun ? `${sun.rise} / ${sun.set}` : '–'}{sun?.len ? <span className="u">{t('Tageslänge', 'day length')} {Math.floor(sun.len / 3600e3)} h {Math.round((sun.len % 3600e3) / 60e3)} min · {t('berechnet', 'computed')}</span> : null}</div>
            <div>{t('Statustyp', 'Status type')}</div><div>{vocab(p.type, lang)}{p.sovereign && p.sovereign !== p.name ? <span className="u">{t('zugehörig zu', 'part of')} {p.sovereign}</span> : null}</div>
            <div>{t('Einkommensgruppe', 'Income group')}</div><div>{vocab(p.income, lang)}<span className="u">Natural Earth (Weltbank-Klassen)</span></div>
            <div>{t('Wirtschaftstyp', 'Economy type')}</div><div>{vocab(p.economy, lang)}<span className="u">Natural Earth</span></div>
            <div>{t('Offene Befunde', 'Open findings')}</div><div>{nOpen ? <a style={{ cursor: 'pointer' }} onClick={() => setTab('find')}>{nOpen} {t('der Event Engine', 'of the event engine')}</a> : <span className="dim2">{t('keine (letzte 14 Tage)', 'none (last 14 days)')}</span>}</div>
          </div>
          <div className="row" style={{ padding: '6px var(--pad)', borderBottom: '1px solid var(--line)', gap: 6 }}>
            <span className="lbl grow">{t('Kennzahlen · jüngster Jahreswert', 'Indicators · latest annual value')}</span>
            <button className="btn sm" onClick={() => setTab('series')}><ChartLine size={11} />{t('Zeitreihen', 'Time series')}</button>
            <button className="btn sm" onClick={exportTable} title={t('Tabelle als CSV (Komma, Dezimalpunkt, UTF-8) mit Jahr, Einheit, Quelle und Median', 'Table as CSV (comma, decimal point, UTF-8) with year, unit, source and median')}><Download size={11} />CSV</button>
          </div>
          {cats.map((cat) => (
            <div key={cat}>
              <div className="cat-h" style={{ cursor: 'default', position: 'static' }}><span className="lbl" style={{ color: 'var(--accent)' }}>{(IND_CATS[cat] ?? [cat, cat])[lang === 'de' ? 0 : 1]}</span></div>
              <table className="t">
                <tbody>
                  {HEADLINE.filter((id) => inds.find((i) => i.id === id)?.cat === cat).map((id) => {
                    const x = vals[id], ind = inds.find((i) => i.id === id)!, prov = x?.env?.data.provider;
                    return (
                      <tr key={id}>
                        <td style={{ width: '46%' }}>{ind[lang]}<div className="dim2" style={{ fontSize: 10.5 }}>{ind.unit}</div></td>
                        <td className="num" style={{ color: 'var(--text)', whiteSpace: 'nowrap' }}>{!x ? <span className="spin" style={{ display: 'inline-block' }} /> : x.err ? <span className="err" title={x.err}>{t('nicht verfügbar', 'unavailable')}</span> : x.v === null ? <span className="dim2">{t('kein Wert', 'no value')}</span> : fmtInd(x.v, ind)}</td>
                        <td className="mono dim" style={{ whiteSpace: 'nowrap', fontSize: 10.5 }}>{x?.y ?? ''}{x?.est ? <span title={t('modellierte Schätzung', 'modelled estimate')} style={{ color: 'var(--violet)' }}> ~</span> : null}</td>
                        <td style={{ fontSize: 10.5 }}>{prov ? <a href={prov.url} target="_blank" rel="noreferrer" title={`${prov.name} · ${prov.license}`}>{prov.name.split(' ').slice(0, 2).join(' ')}</a> : null}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
          <div className="src-box">
            <div className="row"><span className="lbl">{t('Hinweise zur Datenqualität', 'Data quality notes')}</span><span className="grow" /><StatusChip status="PERIODIC" /></div>
            {t('Kennzahlen: jeweils jüngster verfügbarer Jahreswert (Bezugsjahr in der dritten Spalte, Prognosejahre ausgenommen); „~" kennzeichnet modellierte Schätzwerte. Stammdaten und Grenzen: Natural Earth (gemeinfrei). Sonnenzeiten: astronomisch berechnet für die Hauptstadt.', 'Indicators: most recent annual value available (reference year in the third column, projected years excluded); "~" marks modelled estimates. Master data and borders: Natural Earth (public domain). Sun times: astronomically computed for the capital.')}
            <div className="mono" style={{ fontSize: 10.5, marginTop: 3 }}>{t('Bevölkerung laut Natural Earth', 'Population per Natural Earth')}: {num(p.pop)} ({p.popYear})</div>
          </div>
        </>}
        {tab === 'series' && <SeriesTab iso={p.iso3} name={cname} cats={cats} inds={inds} vals={vals} range={range} setRange={setRange} onCsv={exportSeries} />}
        {tab === 'find' && <FindingsTab finds={finds} />}
      </div>
    </Win>
  );
}

function SeriesTab({ iso, name, cats, inds, vals, range, setRange, onCsv }: { iso: string; name: string; cats: string[]; inds: Ind[]; vals: Record<string, Val>; range: Range; setRange: (r: Range) => void; onCsv: () => void }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const ink = useInk();
  return (
    <>
      <div className="sec" style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--panel)', padding: '7px var(--pad)' }}>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          <div className="seg">{([['1990', t('ab 1990', 'from 1990')], ['1960', t('ab 1960', 'from 1960')], ['all', t('alle Jahre', 'all years')]] as [Range, string][]).map(([r, l]) => <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{l}</button>)}</div>
          <span className="grow" />
          <button className="btn sm" onClick={onCsv} title={t('Alle Jahreswerte dieses Landes als CSV, mit Art des Werts, Median und Quelle', "All annual values of this country as CSV, with kind of value, median and source")}><Download size={11} />{t('Zeitreihen-CSV', 'Series CSV')}</button>
        </div>
        <div className="vz-legend" style={{ marginTop: 6 }}>
          <span><Key color={ink.accent} />{name}</span>
          <span><Key color={ink.text3} width={1.5} />{t('Median aller Länder mit Wert im selben Jahr', 'Median of all countries with a value in the same year')}</span>
          <span><Key color={ink.text2} dashed />{t('Prognose', 'Projection')}</span>
        </div>
        <div className="vz-note">{t('Median aus demselben Datensatz berechnet, nur für Jahre mit Werten von mindestens 60 % der Länder. Gesamtgrößen (Bevölkerung, BIP): Anteil am Weltwert des Anbieters statt Median. Lücken = Jahre ohne Wert.', 'Median computed from the same dataset, only for years with values for at least 60 % of countries. Totals (population, GDP): share of the provider\'s world value instead of a median. Breaks = years without a value.')}</div>
      </div>
      {cats.map((cat) => (
        <div key={cat}>
          <div className="cat-h" style={{ cursor: 'default', position: 'static' }}><span className="lbl" style={{ color: 'var(--accent)' }}>{(IND_CATS[cat] ?? [cat, cat])[lang === 'de' ? 0 : 1]}</span></div>
          <div className="vz-grid">
            {HEADLINE.filter((id) => inds.find((i) => i.id === id)?.cat === cat).map((id) => {
              const x = vals[id], ind = inds.find((i) => i.id === id)!;
              if (!x) return <div key={id} className="vz-card"><div className="vz-title">{ind[lang]}</div><div className="vz-empty"><span className="spin" style={{ display: 'inline-block' }} /></div></div>;
              if (x.err || !x.env) return <div key={id} className="vz-card"><div className="vz-title">{ind[lang]}</div><div className="vz-empty err">{t('Datensatz nicht verfügbar', 'Dataset unavailable')}: {x.err}</div></div>;
              return <IndChart key={id} ind={ind} env={x.env} iso={iso} name={name} range={range} ink={ink} />;
            })}
          </div>
        </div>
      ))}
    </>
  );
}

function IndChart({ ind, env, iso, name, range, ink }: { ind: Ind; env: Envelope<IndData>; iso: string; name: string; range: Range; ink: Ink }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const [table, setTable] = useState(false);
  const d = env.data, absolute = ABSOLUTE.has(ind.id);
  const model = useMemo(() => {
    const w = chartWindow(d, [iso], range, !absolute);
    if (!w) return null;
    const years = d.years.slice(w.i0, w.i1 + 1), arr = d.series[iso] ?? [], st = yearStats(d);
    const values = years.map((_, k) => arr[w.i0 + k] ?? null);
    const chart: YearChart = {
      years, fmt: (v) => fmtInd(v, ind), unit: ind.unit, noValue: t('kein Wert', 'no value'), projLabel: t('Prognose', 'projection'), yearLabel: t('Jahr', 'Year'),
      lines: [
        { name, color: ink.accent, values, fc: d.fc, endDot: true, z: 3 },
        ...(absolute ? [] : [{ name: t('Median der Länder', 'Median of countries'), color: ink.text3, values: years.map((_, k) => st.med[w.i0 + k]), fc: d.fc, width: 1.5, z: 2, note: (i: number) => `n = ${st.n[w.i0 + i]}` }]),
      ],
    };
    let lastAny: number | null = null;
    for (let k = arr.length - 1; k >= 0; k--) if (arr[k] !== null && arr[k] !== undefined) { lastAny = d.years[k]; break; }
    const proj = (k: number) => d.fc !== null && years[k] >= d.fc;
    return { chart, cov: coverage(years, values.map((v, k) => (proj(k) ? null : v))), covProj: coverage(years, values.map((v, k) => (proj(k) ? v : null))), lastAny };
  }, [d, iso, range, absolute, ink, lang, name]);
  const option = useMemo(() => (model ? yearOption(model.chart, ink) : null), [model, ink]);
  const latest = latestOf(d, iso);
  const rk = latest ? rankIn(d, iso, latest.y) : null;
  const med = latest && !absolute ? medianAt(d, latest.y) : null;
  const share = latest && absolute ? worldShare(d, iso, latest.y) : null;
  const shown = model?.chart.years;
  return (
    <div className="vz-card">
      <div className="vz-head">
        <span className="vz-title ell" title={ind[lang]}>{ind[lang]}</span>
        {d.est && <StatusChip status="ESTIMATED" />}
        <span className="vz-val">{latest ? fmtInd(latest.v, ind) : '–'}{latest && <small>{latest.y}</small>}</span>
        {model && <button className={`btn ghost icon sm ${table ? 'on' : ''}`} title={table ? t('Diagramm zeigen', 'Show chart') : t('Werte als Tabelle', 'Values as table')} onClick={() => setTable(!table)}>{table ? <ChartLine size={12} /> : <Table2 size={12} />}</button>}
      </div>
      <div className="vz-sub">
        {ind.unit}
        {model?.cov ? <> · {t('Werte', 'values')} <b>{model.cov.first}–{model.cov.last}</b>{model.cov.gaps ? ` · ${model.cov.gaps} ${model.cov.gaps === 1 ? t('Jahr ohne Wert', 'year without value') : t('Jahre ohne Wert', 'years without value')}` : ''}</> : null}
        {model?.covProj ? <> · {t('Prognose', 'projection')} <b>{model.covProj.first}–{model.covProj.last}</b></> : null}
        {rk && latest ? <span title={t(`Rang unter ${rk.n} Ländern mit Wert ${latest.y} (absteigend)`, `rank among ${rk.n} countries with a value in ${latest.y} (descending)`)}> · {t('Rang', 'rank')} {rk.rank}/{rk.n}</span> : null}
      </div>
      {!model ? <div className="vz-empty">{t(`Keine Werte für ${name} in diesem Datensatz.`, `No values for ${name} in this dataset.`)}</div>
        : table ? <YearTable c={model.chart} /> : <EChart option={option} height={124} />}
      <div className="vz-sub" style={{ marginTop: 3 }}>
        <a href={d.provider.url} target="_blank" rel="noreferrer">{d.provider.name}</a> · {d.provider.license}{d.provider.updated ? ` · ${t('Stand', 'updated')} ${d.provider.updated}` : ''} · {t('abgerufen', 'retrieved')} {age(env.meta.fetchedAt)}
        {med?.v !== null && med?.v !== undefined && latest ? <> · {t('Median', 'median')} {latest.y}: {fmtInd(med.v, ind)} (n = {med.n})</> : null}
        {share !== null && latest ? <> · {t('Anteil am Weltwert des Anbieters', "share of the provider's world value")} {latest.y}: {num(share * 100, share < 0.01 ? 2 : 1)} %</> : null}
        {model && shown && model.lastAny && model.lastAny > shown[shown.length - 1] ? <> · {t(`weitere Prognosewerte bis ${model.lastAny} unter „alle Jahre"`, `further projected values up to ${model.lastAny} under "all years"`)}</> : null}
      </div>
    </div>
  );
}

function FindingsTab({ finds }: { finds: { a: Anomaly; how: 'iso' | 'geo' }[] }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const { loaded, error } = useAnomalies();
  const [open, setOpen] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const nEnded = finds.filter((f) => !f.a.active).length;
  const shown = finds.filter((f) => ended || f.a.active);
  return (
    <>
      <div className="sec row" style={{ padding: '6px var(--pad)', gap: 6 }}>
        <span className="dim grow" style={{ fontSize: 11 }}>{t('Befunde der Event Engine (letzte 14 Tage), die das Land betreffen: laut Detektor (Ländercode) oder weil der Ort im Staatsgebiet liegt (Natural Earth 1:50 Mio., an Küsten ungenau).', 'Event-engine findings (last 14 days) concerning the country: by the detector\'s country code or because the location lies within its territory (Natural Earth 1:50m, imprecise at coasts).')}</span>
        {nEnded > 0 && <button className={`btn sm ghost ${ended ? 'on' : ''}`} onClick={() => setEnded(!ended)}>{ended ? t('nur offene', 'open only') : t(`+ ${nEnded} beendete`, `+ ${nEnded} ended`)}</button>}
      </div>
      {error && <div className="empty err">{error}</div>}
      {!shown.length && !error && <div className="empty">{loaded ? t('Keine offenen Befunde für dieses Land. Die Detektoren prüfen laufend (Fenster „Ereignisse" → Detektoren).', 'No open findings for this country. Detectors run continuously (window "Events" → Detectors).') : <span className="spin" style={{ display: 'inline-block' }} />}</div>}
      {shown.map(({ a, how }) => {
        const col = ANOM_COLOR[a.category] ?? 'var(--text-3)', isOpen = open === a.id;
        return (
          <div key={a.id} style={{ opacity: a.active ? 1 : 0.62 }}>
            <div className="evt" onClick={() => { setOpen(isOpen ? null : a.id); if (!isOpen && a.lat !== null && a.lon !== null) engineOrNull()?.flyTo({ lon: a.lon, lat: a.lat, height: 1_800_000, duration: 1.6 }); }}>
              <div className="bar" style={{ background: col }} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="ti">{lang === 'de' ? a.title : a.titleEn ?? a.title}</div>
                <div className="me">{t(...(CAT_LABEL[a.category] ?? [a.category, a.category]))} · {how === 'iso' ? t('Land laut Detektor', 'country per detector') : t('Lage im Staatsgebiet', 'location in territory')} · {a.active ? t('Stand ', 'as of ') + age(a.ts) : t('beendet', 'ended')}</div>
              </div>
              {isOpen ? <ChevronDown size={12} className="dim" /> : <ChevronRight size={12} className="dim" />}
            </div>
            {isOpen && <Detail a={a} />}
          </div>
        );
      })}
    </>
  );
}
