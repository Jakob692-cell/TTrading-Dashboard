// Printable country report (button "Bericht (PDF)" in the country dossier), opened in an own browser window:
//  1. the dossier's headline indicators – value, unit, year, kind (gemessen / Schätzung / Prognose), median of the
//     countries in the same year, rank, source;
//  2. their time series as small charts (SVG drawn by ECharts' server-side renderer in the browser, paper colours),
//     next to the median of the countries, projections dashed;
//  3. the open findings of the Event Engine that concern the country;
//  4. what the watchlist sources currently report for it (GDACS, travel advisory, WHO, volcanoes, earthquakes);
//  5. every source with licence, status and data time.
// "Drucken → Als PDF speichern" in that window gives the PDF. Nothing is filled in: a missing value leaves its cell
// empty, a failing source is named as failing, and the blocks are not related to each other.
import * as echarts from 'echarts/core';
import { useStore } from '../app/store';
import type { Envelope } from '../app/types';
import { getData } from '../app/api';
import { statusLabel, utcDate, utcDateTime } from '../app/format';
import type { Anomaly } from '../app/events';
import { ABSOLUTE, IND_CATS, chartWindow, coverage, fmtInd, isProj, latestOf, loadIndicators, loadSeries, medianAt, rankIn, yearStats, type Ind, type IndData, type Range } from './indicators';
import { yearOption, type Ink, type YearChart } from './viz';
import { WATCH_SOURCES, itemsFor, type WItem } from './watch';
import { PRINT_CSS, esc, link, printWindow } from './print';

export interface ReportInput {
  iso3: string; iso2?: string | null; name: string; formal?: string | null; region?: string | null;
  capital?: string | null; localTime?: string | null; sun?: string | null;
  /** indicator ids in the dossier's order */
  headline: string[]; range: Range;
  finds: { a: Anomaly; how: 'iso' | 'geo' }[];
}
interface Val { ind: Ind; v: number | null; y: number | null; env?: Envelope<IndData>; err?: string }

const PAPER: Ink = {
  surface: '#ffffff', panel2: '#f3f5f7', text: '#14181d', text2: '#39424c', text3: '#7d8894', line: '#e3e7eb', line2: '#c9d0d7', accent: '#0b5f8a',
  fontUi: '"IBM Plex Sans","Segoe UI",Helvetica,Arial,sans-serif', fontMono: '"IBM Plex Mono",Consolas,monospace',
};
const MAX_CHARTS = 18, MAX_ITEMS = 12;

/** one chart as an SVG string (ECharts server-side rendering, no DOM element needed) */
function svgChart(c: YearChart): string {
  const chart = echarts.init(null as any, null as any, { renderer: 'svg', ssr: true, width: 340, height: 140 });
  try {
    chart.setOption({ ...yearOption(c, PAPER), animation: false, tooltip: { show: false } });
    return chart.renderToSVGString();
  } finally { chart.dispose(); }
}

/** opens the report window at once (pop-up blockers allow it only within the click), then fills it */
export async function openCountryReport(r: ReportInput): Promise<void> {
  const de = useStore.getState().lang === 'de';
  const T = (a: string, b: string) => (de ? a : b);
  /** text kept on one line (dates, ranks) */
  const nw = (s: string) => `<span class="nw">${esc(s)}</span>`;
  const w = printWindow(de);
  const at = Date.now();
  const title = `${T('Länderbericht', 'Country report')} ${r.name}`;
  w.document.write(`<!doctype html><html lang="${de ? 'de' : 'en'}"><head><meta charset="utf-8"><title>${esc(title)} – ATLAS</title><style>${PRINT_CSS}</style></head><body><p class="meta" data-report-loading>${T('Bericht wird zusammengestellt …', 'Compiling the report …')}</p></body></html>`);
  w.document.close();

  // indicator series (shared cache with the dossier) and the watchlist sources, in parallel
  const indsP = loadIndicators().catch(() => [] as Ind[]);
  const nowP = Promise.all(WATCH_SOURCES.map(async (s) => {
    try { const env = await getData(s.ds, s.params); return { s, env: env as Envelope<any> | null, items: itemsFor(s.key, env, r.iso3, de ? 'de' : 'en', at) as WItem[], err: null as string | null }; }
    catch (e: any) { return { s, env: null as Envelope<any> | null, items: [] as WItem[], err: String(e?.message ?? e) }; }
  }));
  const inds = await indsP;
  const vals: Record<string, Val> = {};
  await Promise.all(r.headline.map(async (id) => {
    const ind = inds.find((i) => i.id === id);
    if (!ind) return;
    try {
      const env = await loadSeries(id);
      const l = latestOf(env.data, r.iso3);
      vals[id] = { ind, v: l?.v ?? null, y: l?.y ?? null, env };
    } catch (e: any) { vals[id] = { ind, v: null, y: null, err: String(e?.message ?? e) }; }
  }));
  const now = await nowP;
  if (w.closed) return;

  // 1 · indicators
  const kindOf = (x: Val) => {
    const d = x.env?.data;
    if (x.err) return T('nicht verfügbar', 'unavailable');
    if (x.v === null || !d) return T('kein Wert', 'no value');
    if (x.y !== null && isProj(d, x.y)) return T('Prognose', 'projection');
    return d.est ? T('Schätzung (modelliert)', 'estimate (modelled)') : T('gemessen', 'observed');
  };
  let lastCat = '';
  const indRows = r.headline.map((id) => {
    const x = vals[id];
    if (!x) return '';
    const d = x.env?.data, y = x.y;
    const rk = d && y !== null ? rankIn(d, r.iso3, y) : null;
    // median of the countries: not for totals, and not for years too few countries reported yet (rule of yearStats)
    const medCell = (() => {
      if (!d || y === null) return '';
      if (ABSOLUTE.has(id)) return `<span class="meta note">${T('Gesamtgröße – kein Median', 'total – no median')}</span>`;
      const m = medianAt(d, y);
      if (m.v !== null) return `${esc(fmtInd(m.v, x.ind))} <span class="meta">n=${m.n}</span>`;
      return `<span class="meta note">${T(`nicht berechnet: ${m.n} Länder mit Wert ${y}, nötig ${yearStats(d).minShown}`, `not computed: ${m.n} countries with a value in ${y}, ${yearStats(d).minShown} needed`)}</span>`;
    })();
    const cat = IND_CATS[x.ind.cat]?.[de ? 0 : 1] ?? x.ind.cat;
    const head = cat !== lastCat ? `<tr><th colspan="7" class="cat">${esc(cat)}</th></tr>` : '';
    lastCat = cat;
    return `${head}<tr data-ind="${esc(id)}" data-v="${x.v ?? ''}" data-y="${y ?? ''}"><td class="w">${esc(x.ind[de ? 'de' : 'en'])}<div class="meta" data-unit>${esc(x.ind.unit)}</div></td><td class="num">${x.v !== null ? esc(fmtInd(x.v, x.ind)) : ''}</td><td class="mono nw">${y ?? ''}</td>
      <td class="w">${esc(kindOf(x))}</td><td class="num">${medCell}</td>
      <td class="mono nw">${rk ? `${rk.rank}/${rk.n}` : ''}</td><td class="w">${d ? link(d.provider.url, d.provider.name) : x.err ? `<span class="err">${esc(x.err)}</span>` : ''}</td></tr>`;
  }).join('');

  // 2 · time series
  const charts: string[] = [];
  for (const id of r.headline) {
    if (charts.length >= MAX_CHARTS) break;
    const x = vals[id], d = x?.env?.data;
    if (!x || !d) continue;
    const absolute = ABSOLUTE.has(id), win = chartWindow(d, [r.iso3], r.range, !absolute);
    if (!win) continue;
    const years = d.years.slice(win.i0, win.i1 + 1), arr = d.series[r.iso3] ?? [], st = yearStats(d);
    const values = years.map((_, k) => arr[win.i0 + k] ?? null);
    if (!values.some((v) => v !== null)) continue;
    const c: YearChart = {
      years, fmt: (v) => fmtInd(v, x.ind), unit: x.ind.unit, noValue: T('kein Wert', 'no value'), projLabel: T('Prognose', 'projection'), yearLabel: T('Jahr', 'Year'),
      lines: [
        { name: r.name, color: PAPER.accent, values, fc: d.fc, endDot: true, z: 3 },
        ...(absolute ? [] : [{ name: T('Median der Länder', 'Median of countries'), color: PAPER.text3, values: years.map((_, k) => st.med[win.i0 + k]), fc: d.fc, width: 1.5, z: 2 }]),
      ],
    };
    const proj = (k: number) => d.fc !== null && years[k] >= d.fc;
    const cov = coverage(years, values.map((v, k) => (proj(k) ? null : v))), covP = coverage(years, values.map((v, k) => (proj(k) ? v : null)));
    let svg: string;
    try { svg = svgChart(c); } catch (e: any) { svg = `<div class="err">${esc(T('Diagramm nicht darstellbar: ', 'Chart could not be drawn: ') + String(e?.message ?? e))}</div>`; }
    const sub = [
      x.ind.unit,
      cov ? `${T('Werte', 'values')} ${cov.first}–${cov.last}${cov.gaps ? ` · ${cov.gaps} ${cov.gaps === 1 ? T('Jahr ohne Wert', 'year without value') : T('Jahre ohne Wert', 'years without value')}` : ''}` : null,
      covP ? `${T('Prognose (gestrichelt)', 'projection (dashed)')} ${covP.first}–${covP.last}` : null,
      d.est ? T('modellierte Schätzung', 'modelled estimate') : null,
      absolute ? null : T('grau: Median der Länder', 'grey: median of countries'),
    ].filter(Boolean).join(' · ');
    charts.push(`<div class="chart" data-chart="${esc(id)}"><h3>${esc(x.ind[de ? 'de' : 'en'])}</h3><div class="meta">${esc(sub)}</div>${svg}<div class="meta">${link(d.provider.url, d.provider.name)} · ${esc(d.provider.license)}</div></div>`);
  }

  // 3 · findings
  const L = (o: { de: string; en: string } | undefined) => (o ? (de ? o.de : o.en) : '');
  const open = r.finds.filter((f) => f.a.active);
  const findRows = open.map(({ a, how }) => `<tr data-finding><td class="w">${esc(de ? a.title : a.titleEn ?? a.title)}${how === 'geo' ? `<div class="meta">${T('über die Koordinaten dem Land zugeordnet', 'assigned to the country by its coordinates')}</div>` : ''}</td>
      <td>${esc(L(a.deviation))}</td><td>${esc(L(a.baseline))}${a.baseline?.period ? ` <span class="meta">${esc(a.baseline.period)}</span>` : ''}</td>
      <td>${a.quality ? `${esc(statusLabel(a.quality.status))} · ${esc(L(a.quality))}` : ''}${a.uncertainty ? `<div class="meta">${esc(L(a.uncertainty))}</div>` : ''}</td>
      <td class="mono">${nw(utcDateTime(a.ts))}<div class="meta">${T('erkannt', 'detected')} ${nw(utcDateTime(a.firstSeen))}</div></td>
      <td class="w">${(a.sources ?? []).map((s) => link(s.url, s.name ?? s.dataset ?? '')).join('<br>')}</td></tr>`).join('');

  // 4 · current entries of the sources
  const srcLine = (s: (typeof now)[number]) => {
    const m = s.env?.meta;
    return m ? `${link(m.sourceUrl, m.sourceName)} · ${esc(statusLabel(m.status))} · ${T('Stand', 'as of')} ${esc(utcDateTime(m.dataTime ?? m.fetchedAt))}${m.stale ? ` · ${T('aus Zwischenspeicher', 'from cache')}` : ''}` : '';
  };
  const nowHtml = now.map((s) => {
    const body = s.err ? `<p class="err">${T('Quelle nicht erreichbar', 'Source unreachable')}: ${esc(s.err)}</p>`
      : !s.items.length ? `<p class="meta">${T('Keine Einträge für dieses Land.', 'No entries for this country.')}</p>`
      : `<table><tbody>${s.items.slice(0, MAX_ITEMS).map((i) => `<tr><td>${link(i.url, i.title)}${i.sub ? `<div class="meta">${esc(i.sub)}</div>` : ''}</td><td class="mono" style="width:28%">${esc(utcDateTime(i.t))}</td></tr>`).join('')}</tbody></table>${s.items.length > MAX_ITEMS ? `<p class="meta">+ ${s.items.length - MAX_ITEMS} ${T('weitere', 'more')}</p>` : ''}`;
    return `<section data-src="${esc(s.s.key)}"><h3>${esc(T(s.s.de, s.s.en))}</h3><div class="meta">${srcLine(s)}</div>${body}</section>`;
  }).join('');

  // 5 · sources
  // one row per provider (name + licence), every indicator linked to its own page there
  const prov = new Map<string, { name: string; home: string; license: string; ind: { label: string; url: string }[]; updated: Set<string>; fetched: number[] }>();
  for (const id of r.headline) {
    const x = vals[id], env = x?.env;
    if (!x || !env) continue;
    const p = env.data.provider, k = p.name + '|' + p.license;
    let g = prov.get(k);
    if (!g) {
      let home = p.url;
      try { home = new URL(p.url).origin + '/'; } catch { /* keep the indicator link */ }
      prov.set(k, (g = { name: p.name, home, license: p.license, ind: [], updated: new Set(), fetched: [] }));
    }
    g.ind.push({ label: x.ind[de ? 'de' : 'en'], url: p.url });
    if (p.updated) g.updated.add(p.updated);
    g.fetched.push(env.meta.fetchedAt);
  }
  const span = (a: string[]) => (a.length > 1 && a[0] !== a[a.length - 1] ? `${nw(a[0])} – ${nw(a[a.length - 1])}` : nw(a[0]));
  const srcRows = [
    ...[...prov.values()].map((g) => {
      const upd = [...g.updated].sort(), fet = [...new Set(g.fetched.map((t) => utcDateTime(t)))].sort();
      return `<tr data-prov><td class="w">${link(g.home, g.name)}</td><td>${g.ind.length} ${T(g.ind.length === 1 ? 'Kennzahl' : 'Kennzahlen', g.ind.length === 1 ? 'indicator' : 'indicators')}: ${g.ind.map((i) => link(i.url, i.label)).join(', ')}</td><td>${esc(g.license)}</td><td class="mono">${upd.length ? `${T('Stand', 'updated')} ${span(upd)}<br>` : ''}${T('abgerufen', 'retrieved')} ${span(fet)}</td></tr>`;
    }),
    ...now.map((s) => `<tr><td>${s.env ? link(s.env.meta.sourceUrl, s.env.meta.sourceName) : esc(T(s.s.de, s.s.en))}</td><td>${esc(T(s.s.de, s.s.en))}</td><td>${esc(s.env?.meta.license ?? '')}</td><td class="mono">${s.err ? `<span class="err">${T('nicht erreichbar', 'unreachable')}: ${esc(s.err)}</span>` : s.env ? `${esc(statusLabel(s.env.meta.status))} · ${T('Stand', 'as of')} ${nw(utcDateTime(s.env.meta.dataTime ?? s.env.meta.fetchedAt))}` : ''}</td></tr>`),
    `<tr><td>ATLAS Event Engine</td><td>${T('Auffälligkeiten', 'findings')}</td><td>${T('eigene Auswertung der je Befund genannten Quellen', 'own evaluation of the sources named per finding')}</td><td class="mono">${T('je Befund', 'per finding')}</td></tr>`,
    `<tr><td>${link('https://www.naturalearthdata.com/', 'Natural Earth')}</td><td>${T('Ländername, Kürzel, Region, Hauptstadt', 'country name, codes, region, capital')}</td><td>${T('gemeinfrei', 'public domain')}</td><td class="mono">–</td></tr>`,
  ].join('');

  const meta = [r.formal && r.formal !== r.name ? r.formal : null, [r.iso3, r.iso2].filter(Boolean).join(' · '), r.region,
    r.capital ? `${T('Hauptstadt', 'Capital')} ${r.capital}${r.localTime ? ` (${T('Ortszeit', 'local time')} ${r.localTime})` : ''}` : null, r.sun].filter(Boolean).map((x) => esc(x)).join(' · ');
  const html = `<!doctype html><html lang="${de ? 'de' : 'en'}"><head><meta charset="utf-8"><title>${esc(title)} – ATLAS</title><style>${PRINT_CSS}</style></head><body data-report="${esc(r.iso3)}">
    <div class="bar"><span>ATLAS · ${T('Länderbericht', 'Country report')}</span><span style="flex:1"></span><button onclick="window.print()">${T('Drucken / als PDF speichern', 'Print / save as PDF')}</button></div>
    <div class="k">ATLAS · Global Intelligence System</div>
    <h1>${esc(title)}</h1>
    <div class="meta">${meta}</div>
    <div class="meta">${T('Stand', 'As of')} ${esc(utcDateTime(at))}</div>
    <div class="box">${T('Zusammenstellung aus öffentlich zugänglichen Quellen. Jeder Wert nennt Jahr, Einheit und Quelle; Schätzungen und Prognosen sind gekennzeichnet. Fehlt ein Wert, bleibt die Zelle leer – es wird nichts ergänzt. Die aktuellen Meldungen der Quellen stehen nebeneinander, ohne daraus Zusammenhänge abzuleiten; Auffälligkeiten sind statistische Abweichungen von der genannten Vergleichsbasis, keine Aussagen über Ursachen.',
      'Compiled from publicly accessible sources. Every value names its year, unit and source; estimates and projections are marked. A missing value leaves its cell empty – nothing is filled in. The current entries of the sources stand side by side; no connection between them is inferred. Findings are statistical deviations from the named baseline, not statements about causes.')}</div>
    <section data-sec="ind"><h2>${T('Kennzahlen · jüngster Jahreswert', 'Indicators · latest annual value')}</h2>
      <table><thead><tr><th>${T('Kennzahl · Einheit', 'Indicator · unit')}</th><th class="num">${T('Wert', 'Value')}</th><th>${T('Jahr', 'Year')}</th><th>${T('Art', 'Kind')}</th><th class="num">${T('Median der Länder', 'Median of countries')}</th><th>${T('Rang', 'Rank')}</th><th>${T('Quelle', 'Source')}</th></tr></thead><tbody>${indRows}</tbody></table>
      <div class="meta">${T('Jahr: jüngster Wert ohne Prognosejahre. Rang: Position unter allen Ländern mit Wert im selben Jahr (1 = höchster Wert). Median: über alle Länder mit Wert im selben Jahr (n); nicht berechnet für Gesamtgrößen wie Bevölkerung oder BIP und für Jahre, in denen weniger als 60 % der Länder des am besten abgedeckten Jahres (mindestens 20) einen Wert haben – frühe Meldungen sind keine repräsentative Auswahl.', 'Year: latest value, projected years excluded. Rank: position among all countries with a value in the same year (1 = highest). Median: over all countries with a value in the same year (n); not computed for totals such as population or GDP, nor for years in which fewer than 60 % of the best-covered year\'s countries (at least 20) have a value – early reporters are not a representative sample.')}</div>
    </section>
    ${charts.length ? `<h2>${T('Zeitreihen', 'Time series')}</h2><div class="grid" data-sec="charts">${charts.join('')}</div>` : ''}
    <section data-sec="find"><h2>${T('Offene Auffälligkeiten (Event Engine, letzte 14 Tage)', 'Open findings (Event Engine, last 14 days)')}</h2>
      ${findRows ? `<table><thead><tr><th>${T('Befund', 'Finding')}</th><th>${T('Abweichung', 'Deviation')}</th><th>${T('Vergleichsbasis', 'Baseline')}</th><th>${T('Datenqualität / Unsicherheit', 'Data quality / uncertainty')}</th><th>${T('Datenstand', 'Data time')}</th><th>${T('Quellen', 'Sources')}</th></tr></thead><tbody>${findRows}</tbody></table>` : `<p class="meta">${T('Keine offenen Auffälligkeiten für dieses Land.', 'No open findings for this country.')}</p>`}
    </section>
    <h2>${T('Aktuelle Meldungen der Quellen', 'Current entries of the sources')}</h2>${nowHtml}
    <section data-sec="src"><h2>${T('Quellen', 'Sources')}</h2><table><thead><tr><th>${T('Quelle', 'Source')}</th><th>${T('Verwendet für', 'Used for')}</th><th>${T('Lizenz', 'Licence')}</th><th>${T('Status / Stand', 'Status / as of')}</th></tr></thead><tbody>${srcRows}</tbody></table></section>
    <div class="meta" style="margin-top:6mm">ATLAS · ${esc(utcDate(at))} · ${T('auf diesem Rechner aus den genannten Quellen zusammengestellt', 'compiled on this computer from the sources named')}</div>
  </body></html>`;
  w.document.open(); w.document.write(html); w.document.close();
}
