// Place dossier for a clicked point or a searched place, built only from datasets the server already has: local time
// and sun (computed), model weather (Open-Meteo), air-quality stations (UBA), water-level gauges (PEGELONLINE),
// airports (OurAirports), Wikipedia articles, recent earthquakes (USGS) and event-engine findings nearby.
// Each block names its source and data time; a source that does not answer is shown as unavailable with the
// server's reason — nothing is filled in.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import * as Astronomy from 'astronomy-engine';
import { Activity, BookOpen, Clock, CloudSun, ExternalLink, Plane, Waves, Wind, TriangleAlert } from 'lucide-react';
import { useStore, useT } from '../app/store';
import { getData } from '../app/api';
import type { Envelope, Meta } from '../app/types';
import { age, num, utcDateTime } from '../app/format';
import { useAnomalies } from '../app/events';
import { engineOrNull } from '../globe/engine';
import { countryAt, countryIndex, loadPlaces, type Place } from '../globe/reference';
import { StatusChip } from '../ui/LayerPanel';

const R = 6371.0088;
export function km(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
const dayLen = (ms: number) => { const m = Math.round(ms / 60e3); return `${Math.floor(m / 60)} h ${m % 60} min`; };
const fmtKm = (d: number) => (d < 1 ? `${num(d * 1000, 0)} m` : d < 10 ? `${num(d, 1)} km` : `${num(d, 0)} km`);

// global datasets (all gauges, all airports …) are shared between clicks for a few minutes
const cache = new Map<string, { at: number; p: Promise<Envelope<any>> }>();
function cached(id: string, params: Record<string, any> | undefined, ttl: number): Promise<Envelope<any>> {
  const key = id + JSON.stringify(params ?? {});
  const c = cache.get(key);
  if (c && Date.now() - c.at < ttl) return c.p;
  const p = getData(id, params);
  cache.set(key, { at: Date.now(), p });
  p.catch(() => { if (cache.get(key)?.p === p) cache.delete(key); });
  return p;
}
interface Res { env?: Envelope<any>; err?: string; loading: boolean }
function useEnv(id: string, params: Record<string, any> | undefined, ttl = 5 * 60e3): Res {
  const key = id + JSON.stringify(params ?? {});
  const [r, setR] = useState<Res>({ loading: true });
  useEffect(() => {
    let dead = false;
    setR({ loading: true });
    cached(id, params, ttl).then((env) => { if (!dead) setR({ env, loading: false }); }).catch((e) => { if (!dead) setR({ err: String(e?.message ?? e), loading: false }); });
    return () => { dead = true; };
  }, [key]);
  return r;
}

function Block({ icon, title, res, meta, foot, children }: { icon: ReactNode; title: string; res?: Res; meta?: Meta | null; foot?: ReactNode; children?: ReactNode }) {
  const t = useT();
  const m = meta ?? res?.env?.meta;
  return (
    <div className="sec" style={{ padding: '8px var(--pad)' }}>
      <div className="row" style={{ gap: 6, marginBottom: 5 }}><span className="dim2" style={{ display: 'grid', placeItems: 'center' }}>{icon}</span><span className="lbl grow">{title}</span>{res?.err ? <StatusChip status="UNAVAILABLE" /> : m ? <StatusChip status={m.status} /> : null}</div>
      {res?.loading ? <div className="dim2" style={{ fontSize: 11 }}><span className="spin" style={{ display: 'inline-block', verticalAlign: -2, marginRight: 6 }} />{t('lädt …', 'loading …')}</div>
        : res?.err ? <div style={{ fontSize: 11.5 }}><span className="err">{t('Quelle antwortet nicht', 'Source not answering')}</span><div className="dim2 mono" style={{ fontSize: 10.5, marginTop: 2, wordBreak: 'break-word' }}>{res.err}</div></div>
        : children}
      {m && !res?.err && (
        <div className="vz-sub" style={{ marginTop: 5 }}>
          {m.sourceUrl ? <a href={m.sourceUrl} target="_blank" rel="noreferrer">{m.sourceName}</a> : m.sourceName}
          {m.dataTime ? ` · ${t('Datenstand', 'data time')} ${utcDateTime(m.dataTime)}` : ''} · {t('abgerufen', 'retrieved')} {age(m.fetchedAt)}{m.stale ? ` · ${t('aus Zwischenspeicher', 'from cache')}` : ''}
          {foot ? <> · {foot}</> : null}
        </div>
      )}
      {!m && foot && <div className="vz-sub" style={{ marginTop: 5 }}>{foot}</div>}
    </div>
  );
}
const Row = ({ children, onClick, title }: { children: ReactNode; onClick?: () => void; title?: string }) => (
  <div className="row" title={title} style={{ gap: 8, minHeight: 21, fontSize: 11.5, cursor: onClick ? 'pointer' : undefined, alignItems: 'baseline' }} onClick={onClick}>{children}</div>
);
/** two-line entry: name line with distance, then a compact value line */
const Row2 = ({ head, sub, d, onClick, title }: { head: ReactNode; sub: ReactNode; d: number; onClick?: () => void; title?: string }) => (
  <div title={title} onClick={onClick} style={{ padding: '3px 0', cursor: onClick ? 'pointer' : undefined, borderTop: '1px solid color-mix(in srgb, var(--line) 55%, transparent)' }}>
    <div className="row" style={{ gap: 8, fontSize: 11.5, alignItems: 'baseline' }}><span className="ell" style={{ minWidth: 0, flex: '1 1 auto' }}>{head}</span><Dist d={d} /></div>
    <div className="mono dim" style={{ fontSize: 10.5, marginTop: 1 }}>{sub}</div>
  </div>
);
const Dist = ({ d }: { d: number }) => <span className="mono dim2" style={{ fontSize: 10.5, whiteSpace: 'nowrap', marginLeft: 'auto' }}>{fmtKm(d)}</span>;
const fly = (lon: number, lat: number, height = 60_000) => engineOrNull()?.flyTo({ lon, lat, height, duration: 1.5 });
// features of the datasets are plain JSON objects with lon/lat; d = great-circle distance in km
function nearest(list: any[] | undefined, lat: number, lon: number, maxKm: number, n: number): any[] {
  if (!list) return [];
  const out: any[] = [];
  for (const f of list) {
    if (!Number.isFinite(f.lat) || !Number.isFinite(f.lon) || Math.abs(f.lat - lat) > maxKm / 100 + 0.5) continue;
    const d = km(lat, lon, f.lat, f.lon);
    if (d <= maxKm) out.push({ ...f, d });
  }
  return out.sort((a, b) => a.d - b.d).slice(0, n);
}

// ---- time and sun (computed) ------------------------------------------------------------------------------
function sunInfo(lat: number, lon: number, now: number) {
  try {
    const obs = new Astronomy.Observer(lat, lon, 0), d = new Date(now);
    const off = (lon / 15) * 3600e3; // mean solar time offset
    const s0 = new Date(Math.floor((now + off) / 86400e3) * 86400e3 - off); // local mean solar midnight before now
    const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, s0, 1), set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, s0, 1);
    const alt = (t: Date) => { const eq = Astronomy.Equator(Astronomy.Body.Sun, t, obs, true, true); return Astronomy.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude; };
    const noonAlt = alt(new Date(s0.getTime() + 12 * 3600e3));
    return { rise: rise?.date ?? null, set: set?.date ?? null, polar: !rise && !set ? (noonAlt > 0 ? 'day' : 'night') : null, altNow: alt(d) };
  } catch { return null; }
}
function TimeBlock({ lat, lon, place }: { lat: number; lon: number; place?: Partial<Place> }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const [ref, setRef] = useState<{ p: Place; d: number; sameCountry: boolean } | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i); }, []);
  useEffect(() => {
    let dead = false;
    Promise.all([loadPlaces(), countryIndex()]).then(([ps]) => {
      if (dead) return;
      const c = countryAt(lon, lat);
      let best: { p: Place; d: number } | null = null, bestSame: { p: Place; d: number } | null = null;
      for (const p of ps) {
        if (!p.tz || Math.abs(p.lat - lat) > 3) continue;
        const d = km(lat, lon, p.lat, p.lon);
        if (!best || d < best.d) best = { p, d };
        if (c && (p.adm0 === c.adm0 || p.adm0 === c.iso3) && (!bestSame || d < bestSame.d)) bestSame = { p, d };
      }
      // a reference place in the same country is preferred (time zones follow borders)
      setRef(bestSame && bestSame.d <= 300 ? { ...bestSame, sameCountry: true } : best && best.d <= 200 ? { ...best, sameCountry: false } : null);
    }).catch(() => { if (!dead) setRef(null); });
    return () => { dead = true; };
  }, [lat, lon]);
  const ownTz = typeof place?.tz === 'string' && place.tz ? place.tz : null;
  const tz = (ownTz || ref?.p.tz || null) as string | null;
  const sun = useMemo(() => sunInfo(lat, lon, now), [lat, lon, Math.floor(now / 60e3)]);
  const loc = lang === 'de' ? 'de-DE' : 'en-GB';
  const hm = (d: Date) => d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', timeZone: tz ?? 'UTC' });
  const naut = Math.round(lon / 15);
  const offset = tz ? new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date(now)).find((x) => x.type === 'timeZoneName')?.value ?? '' : '';
  return (
    <Block icon={<Clock size={12} />} title={t('Ortszeit und Sonne', 'Local time and sun')} meta={null}
      foot={<>{tz ? (ownTz ? t('Zeitzone des Ortes laut Natural Earth', 'time zone of the place per Natural Earth') : t(`Zeitzone des nächsten Ortes ${ref?.p.nameDe && lang === 'de' ? ref.p.nameDe : ref?.p.name} (${fmtKm(ref!.d)}${ref?.sameCountry || ref!.d <= 25 ? '' : ', evtl. anderer Staat'}) laut Natural Earth`, `time zone of the nearest place ${ref?.p.name} (${fmtKm(ref!.d)}${ref?.sameCountry || ref!.d <= 25 ? '' : ', possibly another country'}) per Natural Earth`)) : t('kein Ort mit Zeitzone in der Nähe', 'no place with a time zone nearby')} · {t('Sonne astronomisch berechnet (astronomy-engine), Horizont ohne Gelände', 'sun computed astronomically (astronomy-engine), horizon without terrain')}</>}>
      <div className="kvt" style={{ margin: '0 calc(-1 * var(--pad))' }}>
        <div>{t('Ortszeit', 'Local time')}</div>
        <div>{tz ? <>{hm(new Date(now))}<span className="u" style={{ whiteSpace: 'nowrap' }}>{new Date(now).toLocaleDateString(loc, { timeZone: tz, weekday: 'short', day: '2-digit', month: '2-digit' })}</span> <span className="u" style={{ whiteSpace: 'nowrap' }}>{tz}</span> <span className="u" style={{ whiteSpace: 'nowrap' }}>{offset}</span></> : <>{new Date(now + naut * 3600e3).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })}<span className="u" style={{ whiteSpace: 'nowrap' }}>{t('nautische Zonenzeit', 'nautical zone time')} UTC{naut >= 0 ? '+' : '−'}{Math.abs(naut)}</span> <span className="u" style={{ whiteSpace: 'nowrap' }}>{t('= Längengrad/15', '= longitude/15')}</span> <span className="u" style={{ whiteSpace: 'nowrap' }}>{utcDateTime(now)}</span></>}</div>
        <div>{t('Sonnenauf-/-untergang', 'Sunrise / sunset')}</div>
        <div>{!sun ? '–' : sun.polar ? (sun.polar === 'day' ? t('Polartag – Sonne geht heute nicht unter', 'polar day – the sun does not set today') : t('Polarnacht – Sonne geht heute nicht auf', 'polar night – the sun does not rise today'))
          : <><span style={{ whiteSpace: 'nowrap' }}>{sun.rise ? hm(sun.rise) : '–'} – {sun.set ? hm(sun.set) : '–'}</span>{sun.rise && sun.set && sun.set > sun.rise ? <span className="u" style={{ whiteSpace: 'nowrap' }}>{t('Tageslänge', 'day length')} {dayLen(+sun.set - +sun.rise)}</span> : null}{!tz ? <span className="u">UTC</span> : null}</>}</div>
        <div>{t('Sonnenhöhe jetzt', 'Sun altitude now')}</div><div>{sun ? `${num(sun.altNow, 1)}°` : '–'}{sun ? <span className="u">{sun.altNow > 0 ? t('über dem Horizont', 'above the horizon') : sun.altNow > -6 ? t('bürgerliche Dämmerung', 'civil twilight') : sun.altNow > -12 ? t('nautische Dämmerung', 'nautical twilight') : sun.altNow > -18 ? t('astronomische Dämmerung', 'astronomical twilight') : t('Nacht', 'night')}</span> : null}</div>
        {typeof place?.pop === 'number' && place.pop > 0 ? <><div>{t('Einwohner', 'Population')}</div><div>{num(place.pop)}<span className="u">{t('Natural Earth, ohne Bezugsjahr', 'Natural Earth, no reference year')}</span></div></> : null}
      </div>
    </Block>
  );
}

// ---- weather (model) ----------------------------------------------------------------------------------------
function WeatherBlock({ lat, lon }: { lat: number; lon: number }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const res = useEnv('openmeteo.point', { lat: +lat.toFixed(2), lon: +lon.toFixed(2) }, 10 * 60e3);
  const c = res.env?.data?.current, pl = res.env?.data?.place;
  return (
    <Block icon={<CloudSun size={12} />} title={t('Wetter (Modell, aktuell)', 'Weather (model, current)')} res={res}
      foot={pl ? t(`Modellwert für das Gitterfeld ${pl.gridLat}°, ${pl.gridLon}° (Datenstand = Modellzeitschritt) – keine Stationsmessung`, `model value for grid cell ${pl.gridLat}°, ${pl.gridLon}° (data time = model time step) – not a station measurement`) : undefined}>
      {c && (
        <div className="kvt" style={{ margin: '0 calc(-1 * var(--pad))' }}>
          <div>{t('Temperatur', 'Temperature')}</div><div>{num(c.temp, 1)} °C{c.feels != null ? <span className="u">{t('gefühlt', 'feels like')} {num(c.feels, 1)} °C</span> : null}</div>
          <div>{t('Zustand', 'Conditions')}</div><div>{(lang === 'de' ? c.wxDe : c.wxEn) ?? '–'}{c.cloud != null ? <span className="u">{t('Bewölkung', 'cloud')} {num(c.cloud)} %</span> : null}</div>
          <div>{t('Wind', 'Wind')}</div><div>{num(c.wind, 1)} m/s{c.windDir != null ? <span className="u">{t('aus', 'from')} {num(c.windDir)}°</span> : null}{c.gust != null ? <span className="u">{t('Böen', 'gusts')} {num(c.gust, 1)} m/s</span> : null}</div>
          <div>{t('Feuchte / Druck', 'Humidity / pressure')}</div><div>{num(c.rh)} %<span className="u">{num(c.pmsl, 1)} hPa</span></div>
          <div>{t('Niederschlag', 'Precipitation')}</div><div>{num(c.precip, 1)} mm<span className="u">{t('im aktuellen Zeitschritt', 'current time step')}</span></div>
        </div>
      )}
    </Block>
  );
}

// ---- stations and infrastructure nearby ---------------------------------------------------------------------
function AirBlock({ lat, lon }: { lat: number; lon: number }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const res = useEnv('uba-air.stations', { component: 'index' });
  const near = useMemo(() => nearest(res.env?.data?.features, lat, lon, 50, 3), [res.env, lat, lon]);
  const v = (x: number | null | undefined) => (x === null || x === undefined ? '–' : num(x));
  return (
    <Block icon={<Wind size={12} />} title={t('Luftqualität – Messstationen im Umkreis von 50 km', 'Air quality – stations within 50 km')} res={res} foot={t('vorläufige Stundenmittel in µg/m³; Index nach UBA', 'provisional hourly means in µg/m³; index per UBA')}>
      {!near.length ? <div className="dim2" style={{ fontSize: 11.5 }}>{t('Keine Station im Umkreis von 50 km. Das UBA-Messnetz deckt nur Deutschland ab.', 'No station within 50 km. The UBA network covers Germany only.')}</div>
        : near.map((s: any) => (
          <Row2 key={s.id} onClick={() => fly(s.lon, s.lat)} title={[s.code, s.city].filter(Boolean).join(' · ')} d={s.d}
            head={<>{s.title}<span className="dim2"> · {t('Index', 'index')}: {(lang === 'de' ? s.lqiDe : s.lqiEn) ?? t('keiner', 'none')}</span></>}
            sub={<>PM2,5 {v(s.pm25)} · PM10 {v(s.pm10)} · NO₂ {v(s.no2)} · O₃ {v(s.o3)} <span className="dim2">µg/m³{s.t && s.t !== res.env?.meta.dataTime ? ` · ${utcDateTime(s.t)}` : ''}</span></>} />
        ))}
    </Block>
  );
}
const CLS_EN: Record<number, string> = { 1: 'low (≤ mean low water)', 2: 'normal (between MLW and MHW)', 3: 'high (≥ mean high water)', 0: 'not classified' };
function GaugeBlock({ lat, lon }: { lat: number; lon: number }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const res = useEnv('pegelonline.levels', undefined);
  const near = useMemo(() => nearest(res.env?.data?.features, lat, lon, 50, 4), [res.env, lat, lon]);
  return (
    <Block icon={<Waves size={12} />} title={t('Pegel im Umkreis von 50 km', 'Water-level gauges within 50 km')} res={res} foot={t('ungeprüfte Rohdaten; Einstufung nach mittlerem Niedrig-/Hochwasser (WSV), an Tidepegeln meist ohne', 'unverified raw data; classification by mean low/high water (WSV), usually none at tidal gauges')}>
      {!near.length ? <div className="dim2" style={{ fontSize: 11.5 }}>{t('Kein Pegel im Umkreis von 50 km. PEGELONLINE umfasst die Bundeswasserstraßen in Deutschland.', 'No gauge within 50 km. PEGELONLINE covers German federal waterways.')}</div>
        : near.map((g: any) => (
          <Row2 key={g.id} onClick={() => fly(g.lon, g.lat, 30_000)} d={g.d}
            head={<>{g.title}<span className="dim2"> · {g.water}</span></>}
            sub={<>{g.w !== null && g.w !== undefined ? `${num(g.w)} ${g.unit ?? 'cm'}` : '–'} · {lang === 'de' ? (g.clsDe ?? '–') : (CLS_EN[g.cls] ?? '–')} · <span title={utcDateTime(g.t)}>{age(g.t)}</span></>} />
        ))}
    </Block>
  );
}
function AirportBlock({ lat, lon }: { lat: number; lon: number }) {
  const t = useT();
  const res = useEnv('ourairports.airports', { size: 'all-scheduled' }, 30 * 60e3);
  const near = useMemo(() => nearest(res.env?.data?.features, lat, lon, 150, 4), [res.env, lat, lon]);
  const TYPE: Record<string, [string, string]> = { large_airport: ['groß', 'large'], medium_airport: ['mittel', 'medium'], small_airport: ['klein', 'small'], seaplane_base: ['Wasserflugplatz', 'seaplane base'], heliport: ['Hubschrauber', 'heliport'] };
  return (
    <Block icon={<Plane size={12} />} title={t('Flughäfen mit Linienverkehr im Umkreis von 150 km', 'Airports with scheduled service within 150 km')} res={res} foot={t('Freiwilligendaten ohne Gewähr, nicht für die Navigation', 'volunteer data without warranty, not for navigation')}>
      {!near.length ? <div className="dim2" style={{ fontSize: 11.5 }}>{t('Kein Flughafen mit Linienverkehr im Umkreis von 150 km.', 'No airport with scheduled service within 150 km.')}</div>
        : near.map((a: any) => (
          <Row2 key={a.id} onClick={() => fly(a.lon, a.lat, 25_000)} d={a.d}
            head={<>{a.title}<span className="dim2"> · {t(...(TYPE[a.type] ?? [a.type, a.type]))}</span></>}
            sub={<>{[a.iata, a.icao].filter(Boolean).join(' / ') || '–'}{a.rwyLen ? ` · ${t('längste Bahn', 'longest runway')} ${num(a.rwyLen)} m` : ''}{a.city ? ` · ${a.city}` : ''}</>} />
        ))}
    </Block>
  );
}
function WikiBlock({ lat, lon }: { lat: number; lon: number }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  // the server snaps the search centre to a 0.02° grid (shared cache); the same is done here for the client cache key
  const g = (v: number) => +(Math.round(v / 0.02) * 0.02).toFixed(2);
  const res = useEnv('wiki.geosearch', { lat: g(lat), lon: g(lon), radius: 10000, lang }, 30 * 60e3);
  const list = useMemo(() => ((res.env?.data?.features ?? []) as any[]).map((a) => ({ ...a, d: km(lat, lon, a.lat, a.lon) })).sort((a, b) => a.d - b.d), [res.env, lat, lon]);
  const truncated = !!res.env?.meta?.extra?.truncated;
  return (
    <Block icon={<BookOpen size={12} />} title={t('Wikipedia-Artikel in der Nähe (Suchradius 10 km)', 'Wikipedia articles nearby (search radius 10 km)')} res={res}
      foot={<>{t('Texte: Wikipedia, CC BY-SA 4.0; Suchmittelpunkt auf 0,02° gerundet, Entfernung vom gewählten Punkt', 'text: Wikipedia, CC BY-SA 4.0; search centre rounded to 0.02°, distance from the selected point')}{truncated ? t(' · mehr als 50 Treffer, Liste gekürzt', ' · more than 50 hits, list truncated') : ''}</>}>
      {!list.length ? <div className="dim2" style={{ fontSize: 11.5 }}>{t('Keine Artikel mit Koordinaten in diesem Umkreis.', 'No articles with coordinates in this radius.')}</div>
        : list.slice(0, 6).map((a) => (
          <Row key={a.id} title={a.description ?? ''}>
            <a className="ell" style={{ minWidth: 0, flex: '1 1 auto' }} href={a.url} target="_blank" rel="noreferrer">{a.title}</a>
            {a.description && <span className="dim2 ell" style={{ fontSize: 10.5, maxWidth: '45%' }}>{a.description}</span>}
            <Dist d={a.d} />
          </Row>
        ))}
      {list.length > 6 && <div className="vz-sub">+ {list.length - 6} {t('weitere', 'more')}</div>}
    </Block>
  );
}
function QuakeBlock({ lat, lon }: { lat: number; lon: number }) {
  const t = useT();
  const res = useEnv('usgs.quakes', { window: 'month', minmag: '2.5' }, 2 * 60e3);
  const near = useMemo(() => nearest(res.env?.data?.features, lat, lon, 300, 500).sort((a: any, b: any) => b.t - a.t), [res.env, lat, lon]);
  const top = near.reduce<any>((m, q: any) => (!m || q.mag > m.mag ? q : m), null);
  return (
    <Block icon={<Activity size={12} />} title={t('Erdbeben der letzten 30 Tage im Umkreis von 300 km (ab M 2,5)', 'Earthquakes of the last 30 days within 300 km (M 2.5+)')} res={res}
      foot={t('USGS-Echtzeitkatalog; außerhalb der USA meist erst ab M 4,5 vollständig, Angaben können revidiert werden', 'USGS real-time catalogue; outside the USA usually complete only from M 4.5, values may be revised')}>
      {!near.length ? <div className="dim2" style={{ fontSize: 11.5 }}>{t('Keine Beben im Katalog für diesen Umkreis und Zeitraum.', 'No earthquakes in the catalogue for this radius and period.')}</div> : <>
        <div style={{ fontSize: 11.5, marginBottom: 3 }}>{near.length} {near.length === 1 ? t('Beben', 'event') : t('Beben', 'events')}{top ? <span className="dim"> · {t('stärkstes', 'strongest')} M {num(top.mag, 1)} ({utcDateTime(top.t)})</span> : null}</div>
        {near.slice(0, 4).map((q: any) => (
          <Row key={q.id} onClick={() => fly(q.lon, q.lat, 400_000)}>
            <span className="mono" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>M {num(q.mag, 1)}</span>
            <span className="ell" style={{ minWidth: 0, flex: '1 1 auto' }}>{q.title}<span className="dim2"> · {age(q.t)} · {num(q.depth, 0)} km {t('tief', 'deep')}</span></span>
            <Dist d={q.d} />
          </Row>
        ))}
      </>}
    </Block>
  );
}
function FindingsBlock({ lat, lon }: { lat: number; lon: number }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const { list, loaded, error } = useAnomalies();
  const near = useMemo(() => list.filter((a) => a.active && a.lat !== null && a.lon !== null).map((a) => ({ a, d: km(lat, lon, a.lat!, a.lon!) })).filter((x) => x.d <= 300).sort((x, y) => x.d - y.d), [list, lat, lon]);
  return (
    <Block icon={<TriangleAlert size={12} />} title={t('Offene Befunde der Event Engine im Umkreis von 300 km', 'Open event-engine findings within 300 km')}
      res={{ loading: !loaded, err: error ?? undefined }} foot={t('ATLAS Event Engine (statistische Abweichungen mit Vergleichsbasis; Details im Fenster „Ereignisse“); Befunde ohne Koordinaten stehen im Länderdossier', 'ATLAS event engine (statistical departures with a reference; details in the "Events" window); findings without coordinates are listed in the country dossier')}>
      {!near.length ? <div className="dim2" style={{ fontSize: 11.5 }}>{t('Keine offenen Befunde in diesem Umkreis (letzte 14 Tage).', 'No open findings in this radius (last 14 days).')}</div>
        : near.slice(0, 5).map(({ a, d }) => (
          <Row key={a.id} title={`${lang === 'de' ? a.title : a.titleEn ?? a.title} · ${utcDateTime(a.ts)}`} onClick={() => { fly(a.lon!, a.lat!, 900_000); useStore.getState().openWin('events'); }}>
            <span className="ell" style={{ minWidth: 0, flex: '1 1 auto' }}>{lang === 'de' ? a.title : a.titleEn ?? a.title}<span className="dim2"> · {age(a.ts)}</span></span>
            <Dist d={d} />
          </Row>
        ))}
      {near.length > 5 && <div className="vz-sub">+ {near.length - 5} {t('weitere', 'more')}</div>}
    </Block>
  );
}

/** compact place dossier, mounted below the coordinate in the inspector */
export function PlaceDossier({ lat, lon, place }: { lat: number; lon: number; place?: Partial<Place> }) {
  const t = useT();
  return (
    <div style={{ borderTop: '1px solid var(--line)', marginTop: 6 }}>
      <div className="sec" style={{ padding: '8px var(--pad) 2px' }}><span className="lbl acc">{t('Ortsdossier', 'Place dossier')}</span><span className="dim2" style={{ fontSize: 10.5, marginLeft: 8 }}>{t('was die eingebundenen Quellen über diesen Ort wissen', 'what the integrated sources know about this place')}</span></div>
      <TimeBlock lat={lat} lon={lon} place={place} />
      <WeatherBlock lat={lat} lon={lon} />
      <AirBlock lat={lat} lon={lon} />
      <GaugeBlock lat={lat} lon={lon} />
      <AirportBlock lat={lat} lon={lon} />
      <WikiBlock lat={lat} lon={lon} />
      <QuakeBlock lat={lat} lon={lon} />
      <FindingsBlock lat={lat} lon={lon} />
      <div className="vz-note" style={{ padding: '6px var(--pad) 10px' }}>
        {t('Alle Angaben aus den im Server eingebundenen Datensätzen; Entfernungen als Großkreisabstand vom gewählten Punkt. Antwortet eine Quelle nicht (z. B. Ratenbegrenzung), steht das hier – es werden keine Ersatzwerte gezeigt.', 'All values from the datasets integrated in the server; distances are great-circle distances from the selected point. If a source does not answer (e.g. rate limit) this is stated here – no substitute values are shown.')}
        {' '}<a href={`https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=13/${lat.toFixed(5)}/${lon.toFixed(5)}`} target="_blank" rel="noreferrer">OpenStreetMap <ExternalLink size={9} /></a>
      </div>
    </div>
  );
}
