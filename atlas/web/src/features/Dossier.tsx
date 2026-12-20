// Country dossier (first stage): identity, capital, local time, sun times and headline indicators —
// every figure with reference year, unit and source. Extended sections follow in features/dossier/*.
import { useEffect, useMemo, useState } from 'react';
import * as Astronomy from 'astronomy-engine';
import { Crosshair, ExternalLink, GitCompareArrows } from 'lucide-react';
import { useStore, useT } from '../app/store';
import { getData, getJson } from '../app/api';
import type { Meta } from '../app/types';
import { fmtField, num, si } from '../app/format';
import { vocab } from '../app/vocab';
import { engineOrNull } from '../globe/engine';
import { countryByIso, loadPlaces, type Place } from '../globe/reference';
import { Win } from '../ui/Win';
import { StatusChip } from '../ui/LayerPanel';

const HEADLINE = ['population', 'pop_density', 'pop_growth', 'median_age', 'life_expectancy', 'urban_population', 'gdp', 'gdp_pc', 'gdp_growth', 'inflation', 'unemployment', 'imf_gov_debt', 'trade_gdp', 'co2_per_capita', 'renewables_share', 'internet_users', 'human_development', 'democracy_index'];
const FMT: Record<string, string> = { usd: 'si', pct: '0.0', num: '0.00', int: 'si' };
interface Ind { id: string; p: string; cat: string; de: string; en: string; unit: string; fmt: string }
interface Val { ind: Ind; v: number | null; y: number | null; world: number | null; meta: Meta | null; provider: string; url: string; est: boolean; err?: string }

function sunTimes(lat: number, lon: number, tz: string | 0) {
  try {
    const obs = new Astronomy.Observer(lat, lon, 0), now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - (lon / 15) * 3600e3);
    const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, start, 1), set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, start, 1);
    const f = (d: Astronomy.AstroTime | null) => (d ? d.date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: tz || 'UTC' }) : '–');
    return { rise: f(rise), set: f(set), len: rise && set ? Math.abs(set.date.getTime() - rise.date.getTime()) : null };
  } catch { return null; }
}

export function Dossier() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const sel = useStore((s) => s.selection);
  const open = useStore((s) => s.wins.dossier?.open);
  const iso = sel?.kind === 'country' ? sel.iso3 : null;
  const [keep, setKeep] = useState<string | null>(null);
  useEffect(() => { if (iso) setKeep(iso); }, [iso]);
  const cur = iso ?? keep;
  const c = cur ? countryByIso(cur) : null;
  const [inds, setInds] = useState<Ind[]>([]), [vals, setVals] = useState<Record<string, Val>>({}), [capital, setCapital] = useState<Place | null>(null), [now, setNow] = useState(Date.now());
  useEffect(() => { getJson('/api/indicators').then((r) => setInds(r.indicators)).catch(() => {}); }, []);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 20000); return () => clearInterval(i); }, []);
  useEffect(() => {
    if (!cur || !open) return;
    setCapital(null);
    loadPlaces().then((ps) => setCapital(ps.find((p) => p.capital === 1 && p.adm0 === (c?.props.adm0 ?? cur)) ?? null));
  }, [cur, open]);
  useEffect(() => {
    if (!cur || !open || !inds.length) return;
    let dead = false;
    setVals({});
    for (const id of HEADLINE) {
      const ind = inds.find((i) => i.id === id); if (!ind) continue;
      getData('indicator.series', { id }).then((e) => {
        if (dead) return;
        const d = e.data, arr: (number | null)[] | undefined = d.series[cur];
        const lastObs = Math.min(new Date().getUTCFullYear(), d.fc ? d.fc - 1 : Infinity);
        let v: number | null = null, y: number | null = null;
        if (arr) for (let k = d.years.length - 1; k >= 0; k--) { if (d.years[k] > lastObs) continue; if (arr[k] !== null && arr[k] !== undefined) { v = arr[k]; y = d.years[k]; break; } }
        const world = y !== null && d.world ? d.world[d.years.indexOf(y)] ?? null : null;
        setVals((o) => ({ ...o, [id]: { ind, v, y, world, meta: e.meta, provider: d.provider.name, url: d.provider.url, est: d.est } }));
      }).catch((err) => { if (!dead) setVals((o) => ({ ...o, [id]: { ind, v: null, y: null, world: null, meta: null, provider: '', url: '', est: false, err: String(err?.message ?? err) } })); });
    }
    return () => { dead = true; };
  }, [cur, open, inds]);
  const sun = useMemo(() => (capital ? sunTimes(capital.lat, capital.lon, capital.tz) : null), [capital, Math.floor(now / 3600e3)]);
  if (!c) return <Win id="dossier" title={t('Länderdossier', 'Country dossier')}><div className="empty">{t('Ein Land auf dem Globus anklicken oder über die Suche wählen.', 'Click a country on the globe or pick one via search.')}</div></Win>;
  const p = c.props;
  const localTime = capital?.tz ? new Date(now).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', { timeZone: capital.tz, weekday: 'short', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : null;
  const cats = [...new Set(HEADLINE.map((id) => inds.find((i) => i.id === id)?.cat).filter(Boolean))] as string[];
  const CAT: Record<string, [string, string]> = { population: ['Bevölkerung', 'Population'], economy: ['Wirtschaft', 'Economy'], energy: ['Energie & Klima', 'Energy & climate'], digital: ['Digitales', 'Digital'], geopolitics: ['Politik & Entwicklung', 'Politics & development'], environment: ['Umwelt', 'Environment'] };
  return (
    <Win id="dossier" title={t('Länderdossier', 'Country dossier')} count={p.iso3} minW={380}>
      <div className="sec">
        <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
          {p.iso2 && <span className={`fi fi-${p.iso2.toLowerCase()}`} style={{ width: 54, height: 40, flex: 'none', border: '1px solid var(--line-2)', backgroundSize: 'cover' }} />}
          <div className="grow">
            <div className="h1" style={{ fontSize: 19 }}>{lang === 'de' ? p.nameDe : p.name}</div>
            <div className="dim" style={{ marginTop: 2 }}>{p.formal ?? p.nameLong}</div>
            <div className="mono dim2" style={{ fontSize: 10.5, marginTop: 4 }}>{p.iso3}{p.iso2 ? ` · ${p.iso2}` : ''} · {vocab(p.continent, lang)} · {vocab(p.subregion, lang)}</div>
          </div>
        </div>
        <div className="row" style={{ marginTop: 10, flexWrap: 'wrap' }}>
          <button className="btn sm" onClick={() => { const [w, s, e, n] = c.bbox; if (e - w < 300) engineOrNull()?.flyToBounds(w, s, e, n, 2); else engineOrNull()?.flyTo({ lon: p.lx, lat: p.ly, height: 9e6, duration: 2 }); }}><Crosshair size={11} />{t('Anfliegen', 'Fly to')}</button>
          <button className="btn sm" onClick={() => { const st = useStore.getState(); if (!st.compare.includes(p.iso3)) st.set({ compare: [...st.compare, p.iso3].slice(-6) }); st.toast(t(`${p.nameDe} zum Vergleich vorgemerkt (${Math.min(6, st.compare.length + 1)}/6).`, `${p.name} added to comparison.`)); }}><GitCompareArrows size={11} />{t('Zum Vergleich', 'Compare')}</button>
          {p.wikidata && <a className="btn sm" href={`https://www.wikidata.org/wiki/${p.wikidata}`} target="_blank" rel="noreferrer"><ExternalLink size={11} />Wikidata</a>}
        </div>
      </div>
      <div className="kvt">
        <div>{t('Hauptstadt', 'Capital')}</div><div>{capital ? <a style={{ cursor: 'pointer' }} onClick={() => engineOrNull()?.flyTo({ lon: capital.lon, lat: capital.lat, height: 90_000, duration: 2 })}>{(lang === 'de' && capital.nameDe) || capital.name}</a> : '–'}{capital?.pop ? <span className="u">{si(capital.pop)} {t('Einw. (Ballungsraum, Natural Earth)', 'inh. (urban area, Natural Earth)')}</span> : null}</div>
        <div>{t('Ortszeit Hauptstadt', 'Local time (capital)')}</div><div>{localTime ?? '–'}{capital?.tz ? <span className="u">{capital.tz}</span> : null}</div>
        <div>{t('Sonnenauf-/-untergang', 'Sunrise / sunset')}</div><div>{sun ? `${sun.rise} / ${sun.set}` : '–'}{sun?.len ? <span className="u">{t('Tageslänge', 'day length')} {Math.floor(sun.len / 3600e3)} h {Math.round((sun.len % 3600e3) / 60e3)} min · {t('berechnet', 'computed')}</span> : null}</div>
        <div>{t('Statustyp', 'Status type')}</div><div>{vocab(p.type, lang)}{p.sovereign && p.sovereign !== p.name ? <span className="u">{t('zugehörig zu', 'part of')} {p.sovereign}</span> : null}</div>
        <div>{t('Einkommensgruppe', 'Income group')}</div><div>{vocab(p.income, lang)}<span className="u">Natural Earth (Weltbank-Klassen)</span></div>
        <div>{t('Wirtschaftstyp', 'Economy type')}</div><div>{vocab(p.economy, lang)}<span className="u">Natural Earth</span></div>
      </div>
      {cats.map((cat) => (
        <div key={cat}>
          <div className="cat-h" style={{ cursor: 'default', position: 'static' }}><span className="lbl" style={{ color: 'var(--accent)' }}>{(CAT[cat] ?? [cat, cat])[lang === 'de' ? 0 : 1]}</span></div>
          <table className="t">
            <tbody>
              {HEADLINE.filter((id) => inds.find((i) => i.id === id)?.cat === cat).map((id) => {
                const x = vals[id], ind = inds.find((i) => i.id === id)!;
                return (
                  <tr key={id}>
                    <td style={{ width: '46%' }}>{ind[lang]}<div className="dim2" style={{ fontSize: 10.5 }}>{ind.unit}</div></td>
                    <td className="num" style={{ color: 'var(--text)', whiteSpace: 'nowrap' }}>{!x ? <span className="spin" style={{ display: 'inline-block' }} /> : x.err ? <span className="err" title={x.err}>{t('nicht verfügbar', 'unavailable')}</span> : x.v === null ? <span className="dim2">{t('kein Wert', 'no value')}</span> : fmtField(x.v, FMT[ind.fmt] ?? '0.00')}</td>
                    <td className="mono dim" style={{ whiteSpace: 'nowrap', fontSize: 10.5 }}>{x?.y ?? ''}{x?.est ? <span title={t('modellierte Schätzung', 'modelled estimate')} style={{ color: 'var(--violet)' }}> ~</span> : null}</td>
                    <td style={{ fontSize: 10.5 }}>{x?.url ? <a href={x.url} target="_blank" rel="noreferrer" title={x.provider}>{x.provider.split(' ').slice(0, 2).join(' ')}</a> : null}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
      <div className="src-box">
        <div className="row"><span className="lbl">{t('Hinweise zur Datenqualität', 'Data quality notes')}</span><span className="grow" /><StatusChip status="PERIODIC" /></div>
        {t('Kennzahlen: jeweils jüngster verfügbarer Jahreswert (Bezugsjahr in der dritten Spalte); „~" kennzeichnet modellierte Schätzwerte. Stammdaten und Grenzen: Natural Earth (gemeinfrei). Sonnenzeiten: astronomisch berechnet für die Hauptstadt.', 'Indicators: most recent annual value available (reference year in the third column); "~" marks modelled estimates. Master data and borders: Natural Earth (public domain). Sun times: astronomically computed for the capital.')}
        <div className="mono" style={{ fontSize: 10.5, marginTop: 3 }}>{t('Bevölkerung laut Natural Earth', 'Population per Natural Earth')}: {num(p.pop)} ({p.popYear})</div>
      </div>
    </Win>
  );
}
