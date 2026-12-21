// Inspector: everything known about the selected object — with unit, timestamp and source for every value.
import { Fragment } from 'react';
import { ExternalLink, Crosshair, Star, FileText } from 'lucide-react';
import { useStore, useT } from '../app/store';
import type { LegendSpec, LayerSpec, Meta } from '../app/types';
import { age, coord, fmtField, utcDateTime, localDateTime } from '../app/format';
import { engineOrNull } from '../globe/engine';
import { countryAt } from '../globe/reference';
import { rampCss, stopsCss } from '../layers/expr';
import { Win } from './Win';
import { StatusChip } from './LayerPanel';
import { BuildingView } from './BuildingInspector';
import { PlaceDossier } from '../features/PlaceDossier';
import { CamView } from '../features/Cams';

export function SourceBox({ meta, spec }: { meta?: Meta; spec?: LayerSpec }) {
  const t = useT();
  const src = useStore((s) => (spec?.source ? s.sources[spec.source] : undefined));
  const file = spec?.file;
  if (file) return (
    <div className="src-box">
      <div className="row" style={{ marginBottom: 4 }}><span className="lbl">{t('Quelle', 'Source')}</span><span className="grow" /><StatusChip status="USER" /></div>
      <div><b>{t('Eigene Datei', 'Own file')}: {file.name}</b></div>
      <div>{file.format}{file.crs ? ` · ${t('umgerechnet aus', 'converted from')} ${file.crs}` : ''}</div>
      <div className="mono" style={{ fontSize: 10.5, marginTop: 3 }}>{t('Datei geändert', 'File modified')}: {utcDateTime(file.modified)} · {t('geladen', 'loaded')} {age(file.loaded)}</div>
      <div style={{ marginTop: 3 }}>{t('Inhalt von ATLAS nicht geprüft – Angaben, Zeitbezug und Einheiten stammen aus der Datei.', 'Content not checked by ATLAS – values, time reference and units are those of the file.')}</div>
    </div>
  );
  if (!meta && !src) return spec?.computed ? <div className="src-box">{t('Lokal berechnete Werte (kein externer Datenabruf).', 'Values computed locally (no external data request).')}</div> : null;
  return (
    <div className="src-box">
      <div className="row" style={{ marginBottom: 4 }}><span className="lbl">{t('Quelle', 'Source')}</span><span className="grow" />{meta && <StatusChip status={meta.status} />}</div>
      <div><b>{meta?.sourceName ?? src?.name}</b>{(meta?.sourceUrl ?? src?.homepage) && <> · <a href={meta?.sourceUrl ?? src?.homepage} target="_blank" rel="noreferrer">{t('Anbieter', 'provider')} <ExternalLink size={9} /></a></>}</div>
      <div>{t('Lizenz', 'Licence')}: {meta?.license ?? src?.license ?? '–'}</div>
      {meta && <div className="mono" style={{ fontSize: 10.5, marginTop: 3 }}>{t('Datenstand', 'Data time')}: {utcDateTime(meta.dataTime)} · {t('abgerufen', 'fetched')} {age(meta.fetchedAt)}{meta.stale ? ` · ${t('aus Zwischenspeicher', 'from cache')}` : ''}</div>}
      {meta?.error && <div className="err" style={{ marginTop: 3 }}>{t('Letzter Abruf fehlgeschlagen', 'Last request failed')}: {meta.error}</div>}
      {meta?.note && <div style={{ marginTop: 3 }}>{meta.note}</div>}
    </div>
  );
}

const SKIP = new Set(['id', 'lon', 'lat', 'title', 'url', 'polygons', 'paths', 'path', 'track', 'from', 'to', '_i', '_c', 'sources']);
function FeatureView() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const sel = useStore((s) => s.selection);
  const spec = useStore((s) => (sel?.kind === 'feature' ? s.catalog.find((c) => c.id === sel.layerId) : undefined));
  const rt = useStore((s) => (sel?.kind === 'feature' ? s.runtime[sel.layerId] : undefined));
  if (sel?.kind !== 'feature' || !spec) return null;
  const f = sel.feature;
  const title = String(f[spec.titleField ?? 'title'] ?? f.title ?? f.name ?? f.id ?? '');
  const has = (v: any) => v !== null && v !== undefined && v !== '';
  const rows = spec.fields?.length
    ? spec.fields.filter((x) => has(f[x.key])).map((x) => ({ k: x[lang], v: fmtField(f[x.key], x.fmt), u: x.unit }))
    : Object.entries(f).filter(([k, v]) => !SKIP.has(k) && has(v) && typeof v !== 'object').map(([k, v]) => ({ k, v: fmtField(v), u: undefined }));
  const link = f[spec.linkField ?? 'url'];
  const ts = spec.timeField ? f[spec.timeField] : undefined;
  const hasPos = Number.isFinite(f.lon) && Number.isFinite(f.lat);
  return (
    <>
      <div className="sec">
        <div className="row" style={{ marginBottom: 6 }}><span className="lbl acc">{spec.title[lang]}</span><span className="grow" /><StatusChip status={rt?.status ?? spec.nominal ?? (spec.computed ? 'COMPUTED' : null)} /></div>
        <div className="h1">{title || '–'}</div>
        {has(ts) && <div className="mono dim" style={{ marginTop: 4, fontSize: 11 }}>{utcDateTime(+ts)} · {age(+ts)} · {localDateTime(+ts)} {t('Ortszeit dieses Geräts', 'this device')}</div>}
        <div className="row" style={{ marginTop: 9, flexWrap: 'wrap' }}>
          {hasPos && <button className="btn sm" onClick={() => engineOrNull()?.flyTo({ lon: f.lon!, lat: f.lat!, height: Math.min(useStore.getState().camera.height, 900_000), duration: 1.6 })}><Crosshair size={11} />{t('Anfliegen', 'Fly to')}</button>}
          {typeof link === 'string' && /^https?:\/\//.test(link) && <a className="btn sm" href={link} target="_blank" rel="noreferrer"><ExternalLink size={11} />{t('Originalquelle', 'Original source')}</a>}
          {f.iso3 && <button className="btn sm" onClick={() => useStore.getState().select({ kind: 'country', iso3: f.iso3 })}><FileText size={11} />{t('Länderdossier', 'Country dossier')}</button>}
        </div>
      </div>
      {spec.camera && <CamView spec={spec} f={f} />}
      <div className="kvt">
        {rows.map((r, i) => (<Fragment key={i}><div>{r.k}</div><div>{r.v}{r.u && r.v !== '–' ? <span className="u">{r.u}</span> : null}</div></Fragment>))}
        {hasPos && <><div>{f._c ? t('Mitte (Begrenzungsrahmen)', 'Centre (bounding box)') : t('Position', 'Position')}</div><div>{coord(f.lat!, f.lon!, 4)}</div></>}
      </div>
      {!rows.length && !hasPos && <div className="empty">{t('Für dieses Objekt liegen keine weiteren Angaben vor.', 'No further details for this object.')}</div>}
      <SourceBox meta={sel.meta ?? rt?.meta} spec={spec} />
    </>
  );
}
function PointView() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const sel = useStore((s) => s.selection);
  if (sel?.kind !== 'point' && sel?.kind !== 'place') return null;
  const c = countryAt(sel.lon, sel.lat);
  return (
    <>
      <div className="sec">
        <div className="lbl acc" style={{ marginBottom: 6 }}>{sel.kind === 'place' ? t('Ort', 'Place') : t('Koordinate', 'Coordinate')}</div>
        <div className="h1 mono">{sel.kind === 'place' ? sel.name : coord(sel.lat, sel.lon, 4)}</div>
        <div className="row" style={{ marginTop: 9, flexWrap: 'wrap' }}>
          <button className="btn sm" onClick={() => engineOrNull()?.flyTo({ lon: sel.lon, lat: sel.lat, height: Math.min(useStore.getState().camera.height, 400_000), duration: 1.4 })}><Crosshair size={11} />{t('Anfliegen', 'Fly to')}</button>
          <button className="btn sm" onClick={() => { const st = useStore.getState(); st.set({ bookmarks: [...st.bookmarks, { id: String(Date.now()), name: sel.kind === 'place' ? sel.name : coord(sel.lat, sel.lon, 2), view: { lon: sel.lon, lat: sel.lat, height: Math.min(st.camera.height, 800_000), heading: 0, pitch: -90 }, created: Date.now() }] }); st.toast(t('Ansicht gespeichert.', 'View saved.')); }}><Star size={11} />{t('Merken', 'Save')}</button>
          <a className="btn sm" href={`https://www.openstreetmap.org/?mlat=${sel.lat.toFixed(5)}&mlon=${sel.lon.toFixed(5)}#map=14/${sel.lat.toFixed(5)}/${sel.lon.toFixed(5)}`} target="_blank" rel="noreferrer"><ExternalLink size={11} />OpenStreetMap</a>
        </div>
      </div>
      <div className="kvt">
        <div>{t('Breite / Länge', 'Latitude / longitude')}</div><div>{sel.lat.toFixed(5)}°, {sel.lon.toFixed(5)}°</div>
        <div>{t('Staat', 'Country')}</div><div>{c ? <a onClick={() => useStore.getState().select({ kind: 'country', iso3: c.iso3 })} style={{ cursor: 'pointer' }}>{lang === 'de' ? c.nameDe : c.name}</a> : t('Hohe See / kein Staatsgebiet', 'High seas / no state territory')}</div>
      </div>
      <div className="src-box">{t('Staatszuordnung nach Natural Earth 1:50 Mio. (gemeinfrei) – an Küsten und Grenzen ungenau.', 'Country assignment from Natural Earth 1:50m (public domain) – imprecise near coasts and borders.')}</div>
      <PlaceDossier key={`${sel.lat},${sel.lon}`} lat={sel.lat} lon={sel.lon} place={sel.kind === 'place' ? sel.data : undefined} />
    </>
  );
}
export function Inspector() {
  const t = useT();
  const sel = useStore((s) => s.selection);
  const building = useStore((s) => sel?.kind === 'feature' && s.catalog.find((c) => c.id === sel.layerId)?.custom === 'buildings');
  return (
    <Win id="inspector" title={t('Inspektor', 'Inspector')}>
      {!sel || sel.kind === 'country' || sel.kind === 'entity' ? <div className="empty">{t('Objekt auf dem Globus anklicken, um Messwerte, Zeitstempel und Quelle zu sehen.', 'Click an object on the globe to see values, timestamps and source.')}</div> : sel.kind === 'feature' ? (building ? <BuildingView /> : <FeatureView />) : <PointView />}
    </Win>
  );
}

function LegendBlock({ lg, title }: { lg: LegendSpec; title: string }) {
  const lang = useStore((s) => s.lang);
  const stops = lg.stops ?? [];
  return (
    <div style={{ marginTop: 5 }}>
      {lg.title && lg.title[lang] !== title
        ? <div className="dim" style={{ fontSize: 11 }}>{lg.title[lang]}{lg.unit ? <span className="dim2"> · {lg.unit}</span> : null}</div>
        : lg.unit ? <div className="dim2" style={{ fontSize: 11 }}>{lg.unit}</div> : null}
      {lg.type === 'ramp' && stops.length > 1 && (
        <>
          <div className="legend-ramp" style={{ background: lg.even ? `linear-gradient(90deg, ${stops.map((s, i) => `${s[1]} ${(i / (stops.length - 1)) * 100}%`).join(', ')})` : stopsCss(stops) }} />
          <div className="legend-ax">{(lg.even ? stops : [stops[0], stops[Math.floor(stops.length / 2)], stops[stops.length - 1]]).map((s, i) => <span key={i}>{fmtField(s[0], lg.fmt ?? (Math.abs(s[0]) >= 10000 ? 'si' : undefined))}</span>)}</div>
        </>
      )}
      {lg.type === 'classes' && <div className="legend-items">{(lg.items ?? []).map((it, i) => <span key={i}><i style={{ background: it.color }} />{it[lang]}</span>)}</div>}
      {lg.type === 'sizes' && <div className="legend-items" style={{ alignItems: 'center' }}>{(lg.items ?? []).map((it, i) => <span key={i} className="row" style={{ gap: 5 }}><i style={{ width: (it.size ?? 4) * 2, height: (it.size ?? 4) * 2, margin: 0, border: '1px solid var(--text-2)', background: 'none' }} />{it[lang]}</span>)}</div>}
    </div>
  );
}
export function Legend() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const catalog = useStore((s) => s.catalog), layers = useStore((s) => s.layers), runtime = useStore((s) => s.runtime);
  const act = catalog.filter((l) => layers[l.id]?.on);
  return (
    <Win id="legend" title={t('Legende', 'Legend')} count={act.length} minH={60} fit>
      {!act.length && <div className="empty">{t('Keine Datenebene eingeschaltet.', 'No data layer active.')}</div>}
      {act.map((l) => {
        const lg = runtime[l.id]?.legend ?? l.legend;
        const list: LegendSpec[] = lg ? (Array.isArray(lg) ? lg : [lg]) : [];
        const st = runtime[l.id];
        return (
          <div key={l.id} className="legend">
            <div className="row"><span className="grow ell" style={{ color: 'var(--text)' }}>{l.title[lang]}</span><StatusChip status={st?.state === 'error' ? st.status : st?.status ?? l.nominal ?? (l.computed ? 'COMPUTED' : null)} /></div>
            {list.map((x, i) => <LegendBlock key={i} lg={x} title={l.title[lang]} />)}
            {l.kind === 'grid' && !list.length && <div className="legend-ramp" style={{ background: rampCss(l.style.colormap) }} />}
            {st?.note && <div className="dim2 mono" style={{ fontSize: 10, marginTop: 4 }}>{st.note}</div>}
          </div>
        );
      })}
    </Win>
  );
}
