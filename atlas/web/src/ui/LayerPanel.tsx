// Layer catalogue: every layer can be switched, filtered, made transparent; shows its real status and last update.
import { memo, useEffect, useMemo, useState } from 'react';
import { ChevronRight, ChevronDown, Search, ExternalLink, RefreshCw, X, Upload, Crosshair, Trash2, Star, Download } from 'lucide-react';
import { useStore, useT, type Settings } from '../app/store';
import type { LayerSpec, LayerOption } from '../app/types';
import { age, num, statusLabel, utcDate, utcDateTime } from '../app/format';
import { manager } from '../layers/manager';
import { flyToUserLayer, loadUserFiles, pickUserFiles, removeUserLayer } from '../layers/userfiles';
import { exportFormats, exportLayer } from '../features/layerExport';
import { Win } from './Win';

export function StatusChip({ status }: { status?: string | null }) {
  if (!status) return null;
  return <span className={`chip ${status}`}>{statusLabel(status)}</span>;
}

function OptionCtl({ spec, o }: { spec: LayerSpec; o: LayerOption }) {
  const lang = useStore((s) => s.lang);
  const v = useStore((s) => s.layers[spec.id]?.opts[o.key]) ?? o.default;
  const set = (val: any) => useStore.getState().setLayerOpt(spec.id, o.key, val);
  return (
    <>
      <span className="lbl">{o[lang]}</span>
      {o.type === 'select' && <select className="inp" style={{ height: 22, gridColumn: 'span 2' }} value={String(v)} onChange={(e) => set(e.target.value)}>{(o.choices ?? []).map((c) => <option key={String(c.v)} value={String(c.v)}>{c[lang]}</option>)}</select>}
      {o.type === 'range' && <><input type="range" min={o.min} max={o.max} step={o.step} value={+v} onChange={(e) => set(+e.target.value)} /><span className="mono dim" style={{ fontSize: 10.5, minWidth: 30, textAlign: 'right' }}>{num(+v, (o.step ?? 1) < 1 ? 1 : 0)}</span></>}
      {o.type === 'toggle' && <><span /><span className={`sw ${v ? 'on' : ''}`} onClick={() => set(!v)} role="switch" aria-checked={!!v} /></>}
    </>
  );
}

export function toggleFavorite(id: string) {
  const st = useStore.getState();
  st.set({ favorites: st.favorites.includes(id) ? st.favorites.filter((x) => x !== id) : [...st.favorites, id] });
}

/** okey: key of the open details (a layer can be listed twice, under its category and under favourites) */
const LayerRow = memo(function LayerRow({ spec, open, onOpen, okey }: { spec: LayerSpec; open: boolean; onOpen: (id: string | null) => void; okey?: string }) {
  const lang = useStore((s) => s.lang);
  const t = useT();
  const user = useStore((s) => s.layers[spec.id]);
  const rt = useStore((s) => s.runtime[spec.id]);
  const src = useStore((s) => (spec.source ? s.sources[spec.source] : undefined));
  // near-range layers (buildings …) are only queried and drawn below their maxZoomKm
  const far = useStore((s) => !!spec.followStep && !!spec.maxZoomKm && s.camera.height > spec.maxZoomKm * 1000);
  const fav = useStore((s) => s.favorites.includes(spec.id));
  const on = !!user?.on;
  const status = on ? (rt?.state === 'loading' && !rt.status ? 'LOADING' : rt?.status ?? spec.nominal ?? (spec.computed ? 'COMPUTED' : null)) : spec.file ? 'USER' : spec.computed ? 'COMPUTED' : spec.nominal;
  const file = spec.file;
  return (
    <div className={`lay ${on ? 'on' : ''}`} data-layer={spec.id}>
      <div className="lay-row" onClick={() => useStore.getState().toggleLayer(spec.id)}>
        <span className={`sw ${on ? 'on' : ''}`} role="switch" aria-checked={on} />
        <span className="lay-name ell" title={spec.title[lang]}>{spec.title[lang]}</span>
        {on && rt?.state === 'loading' && <span className="spin" />}
        <span style={{ opacity: on ? 1 : 0.5 }}><StatusChip status={status} /></span>
        <button className={`btn ghost icon sm fav ${fav ? 'on' : ''}`} onClick={(e) => { e.stopPropagation(); toggleFavorite(spec.id); }} title={fav ? t('Aus den Favoriten entfernen', 'Remove from favourites') : t('Zu den Favoriten (oben im Fenster)', 'Add to favourites (top of the window)')} aria-pressed={fav}><Star size={12} fill={fav ? 'currentColor' : 'none'} /></button>
        {file && <button className="btn ghost icon sm" onClick={(e) => { e.stopPropagation(); flyToUserLayer(spec); }} title={t('Zum Inhalt der Datei fliegen', 'Fly to the file’s content')} disabled={!file.bbox}><Crosshair size={12} /></button>}
        {file && <button className="btn ghost icon sm" onClick={(e) => { e.stopPropagation(); void removeUserLayer(spec.id); }} title={t('Datei entfernen (auch aus dem Browserspeicher)', 'Remove file (also from browser storage)')}><Trash2 size={12} /></button>}
        <button className="btn ghost icon sm" onClick={(e) => { e.stopPropagation(); onOpen(open ? null : okey ?? spec.id); }} title={t('Details und Optionen', 'Details and options')}>{open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}</button>
      </div>
      {file && (
        <div className="lay-meta">
          <span>{file.format}</span><span>{fileSize(file.size)}</span>
          {on && rt?.state === 'ok' && rt.shown !== undefined && <span>{num(rt.shown)}{rt.count !== null && rt.count !== undefined && rt.count !== rt.shown ? ` / ${num(rt.count)}` : ''} {t('Obj.', 'obj.')}</span>}
          <span title={`${t('Datei geändert', 'File modified')}: ${utcDateTime(file.modified)}`}>{t('Datei vom', 'file of')} {utcDate(file.modified)}</span>
          {!file.persisted && <span style={{ color: 'var(--warn)' }}>{t('nur diese Sitzung', 'this session only')}</span>}
        </div>
      )}
      {on && far && <div className="lay-meta" style={{ color: 'var(--text-2)' }}>{t(`Nahbereichsebene: erst unter ${num(spec.maxZoomKm!)} km Kamerahöhe abgefragt und gezeigt – näher heranzoomen.`, `Near-range layer: queried and shown only below ${num(spec.maxZoomKm!)} km camera height – zoom in.`)}</div>}
      {on && rt?.state === 'error' && <div className="lay-meta err">{rt.error}</div>}
      {on && rt?.state === 'ok' && rt.error && <div className="lay-meta" style={{ color: 'var(--warn)' }}>{t('Quelle gestört – zwischengespeicherte Daten', 'Source failing – cached data')}: {rt.error}</div>}
      {on && file && rt?.note && <div className="lay-meta" style={{ color: 'var(--text-2)', whiteSpace: 'normal' }}>{rt.note}</div>}
      {on && rt?.state === 'ok' && !file && (
        <div className="lay-meta">
          {rt.shown !== undefined && <span>{num(rt.shown)}{rt.count !== null && rt.count !== undefined && rt.count !== rt.shown ? ` / ${num(rt.count)}` : ''} {t('Obj.', 'obj.')}</span>}
          {rt.dataTime ? <span title={`${t('Datenstand', 'Data time')}: ${utcDateTime(rt.dataTime)}`}>{t('Stand', 'as of')} {age(rt.dataTime)}</span> : null}
          {rt.meta?.fetchedAt ? <span title={`${t('Abgerufen', 'Fetched')}: ${utcDateTime(rt.meta.fetchedAt)}`}>{t('Abruf', 'fetched')} {age(rt.meta.fetchedAt)}</span> : null}
        </div>
      )}
      {open && (
        <>
          <div className="lay-desc">{spec.desc[lang]}{on && rt?.note && !file ? <div style={{ marginTop: 4, color: 'var(--text-2)' }}>{rt.note}</div> : null}{file?.crs ? <div style={{ marginTop: 4 }}>{t('Koordinatensystem der Datei', 'Coordinate system of the file')}: {file.crs}</div> : null}</div>
          <div className="lay-ctl">
            {(spec.options ?? []).map((o) => <OptionCtl key={o.key} spec={spec} o={o} />)}
            <span className="lbl">{t('Deckkraft', 'Opacity')}</span>
            <input type="range" min={0.05} max={1} step={0.05} value={user?.opacity ?? 1} onChange={(e) => useStore.getState().setLayer(spec.id, { opacity: +e.target.value })} />
            <span className="mono dim" style={{ fontSize: 10.5, minWidth: 30, textAlign: 'right' }}>{Math.round((user?.opacity ?? 1) * 100)}%</span>
          </div>
          <div className="lay-meta" style={{ paddingBottom: 9 }}>
            {src ? <span>{t('Quelle', 'Source')}: <a href={src.homepage} target="_blank" rel="noreferrer">{src.name} <ExternalLink size={9} /></a> · {src.license}</span> : spec.computed ? <span>{t('Lokal berechnet – keine externe Quelle', 'Computed locally – no external source')}</span> : file ? <span>{t('Quelle: eigene Datei – Inhalt von ATLAS nicht geprüft', 'Source: own file – content not checked by ATLAS')}</span> : null}
            {on && spec.dataset && <button className="btn ghost sm" style={{ height: 18 }} onClick={() => manager()?.load(spec.id)}><RefreshCw size={10} />{t('neu laden', 'reload')}</button>}
            {on && rt?.state === 'ok' && exportFormats(spec).map((f) => (
              <button key={f} className="btn ghost sm" style={{ height: 18 }} data-export={f} onClick={() => exportLayer(spec, f)}
                title={t('Geladene Daten speichern – jede Zeile mit Quelle, Lizenz, Status und Zeitstempel, Einheiten in den Spaltennamen', 'Save the loaded data – every row with source, licence, status and time stamp, units in the column names')}>
                <Download size={10} />{f === 'csv' ? 'CSV' : 'GeoJSON'}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
});

const fileSize = (b: number) => (b >= 2 ** 20 ? `${num(b / 2 ** 20, 1)} MB` : `${num(Math.max(1, Math.round(b / 1024)))} KB`);

/** own files: loaded layers, a button for the file dialog; files can also be dropped anywhere on the globe */
function UserFilesSection({ list, open, toggle, openId, onOpen }: { list: LayerSpec[]; open: boolean; toggle: () => void; openId: string | null; onOpen: (id: string | null) => void }) {
  const t = useT();
  const active = useStore((s) => list.filter((l) => s.layers[l.id]?.on).length);
  return (
    <div className="uf">
      <div className="cat-h" onClick={toggle}>{open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}<span className="letter">+</span><span className="lbl grow" style={{ color: 'var(--text-2)' }}>{t('Eigene Dateien', 'Own files')}</span><span className="cnt">{active ? <b>{active}</b> : 0} / {list.length}</span></div>
      {open && (
        <>
          {list.map((l) => <LayerRow key={l.id} spec={l} open={openId === l.id} onOpen={onOpen} />)}
          <div className="uf-add">
            <button className="btn sm" onClick={pickUserFiles}><Upload size={11} />{t('Datei laden …', 'Load file …')}</button>
            <span>{t('GeoJSON, CSV, KML/KMZ oder GPX – oder die Datei auf den Globus ziehen. Sie wird nur in diesem Browser gelesen und gespeichert.', 'GeoJSON, CSV, KML/KMZ or GPX – or drop the file onto the globe. It is read and stored in this browser only.')}</span>
          </div>
        </>
      )}
    </div>
  );
}

/** files dragged over the window: a drop anywhere loads them as own layers */
export function DropOverlay() {
  const t = useT();
  const [over, setOver] = useState(false);
  useEffect(() => {
    let depth = 0;
    const files = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');
    // the document area of the research window takes its own drops (documents, not layers)
    const docArea = (e: DragEvent) => e.target instanceof Element && !!e.target.closest('[data-doc-drop]');
    const enter = (e: DragEvent) => { if (!files(e)) return; e.preventDefault(); depth++; setOver(!docArea(e)); };
    const move = (e: DragEvent) => { if (!files(e)) return; e.preventDefault(); e.dataTransfer!.dropEffect = 'copy'; setOver(!docArea(e)); };
    const leave = (e: DragEvent) => { if (!files(e)) return; depth = Math.max(0, depth - 1); if (!depth) setOver(false); };
    const drop = (e: DragEvent) => { if (!files(e)) return; e.preventDefault(); depth = 0; setOver(false); if (docArea(e)) return; if (e.dataTransfer!.files.length) void loadUserFiles(e.dataTransfer!.files); };
    window.addEventListener('dragenter', enter); window.addEventListener('dragover', move);
    window.addEventListener('dragleave', leave); window.addEventListener('drop', drop);
    return () => { window.removeEventListener('dragenter', enter); window.removeEventListener('dragover', move); window.removeEventListener('dragleave', leave); window.removeEventListener('drop', drop); };
  }, []);
  if (!over) return null;
  return (
    <div className="drop-ov">
      <div className="drop-box">
        <Upload size={22} />
        <div>{t('Datei ablegen – sie wird als eigene Ebene geladen', 'Drop the file – it is loaded as a layer of your own')}</div>
        <div className="dim">GeoJSON · CSV · KML/KMZ · GPX · {t('bleibt auf diesem Gerät', 'stays on this device')}</div>
      </div>
    </div>
  );
}

const BASE_TOGGLES: { k: keyof Settings; de: string; en: string }[] = [
  { k: 'borders', de: 'Grenzen und Küstenlinien', en: 'Borders and coastlines' },
  { k: 'labels', de: 'Länder-, Städte- und Meeresnamen', en: 'Country, city and sea labels' },
  { k: 'graticule', de: 'Gradnetz', en: 'Graticule' },
  { k: 'lighting', de: 'Tag-Nacht-Beleuchtung (Sonnenstand)', en: 'Day/night lighting (sun position)' },
  { k: 'nightLights', de: 'Nachtlichter der Städte', en: 'City night lights' },
  { k: 'atmosphere', de: 'Atmosphäre', en: 'Atmosphere' },
  { k: 'stars', de: 'Sternenhimmel', en: 'Star field' },
];
/** base & reference: display settings of the globe and the map and image layers of the category (a search or the
 * "active" filter shows the matching layers only) */
function BaseSection({ open, toggle, list, filtered, openId, onOpen }: { open: boolean; toggle: () => void; list: LayerSpec[]; filtered: boolean; openId: string | null; onOpen: (id: string | null) => void }) {
  const t = useT();
  const s = useStore((x) => x.settings);
  const active = useStore((x) => list.filter((l) => x.layers[l.id]?.on).length);
  if (filtered && !list.length) return null;
  return (
    <>
      <div className="cat-h" onClick={toggle}>{open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}<span className="letter">·</span><span className="lbl grow" style={{ color: 'var(--text-2)' }}>{t('Basis & Referenz', 'Base & reference')}</span><span className="cnt">{active ? <b>{active}</b> : 0} / {list.length}</span></div>
      {open && filtered && list.map((l) => <LayerRow key={l.id} spec={l} open={openId === l.id} onOpen={onOpen} />)}
      {open && !filtered && (
        <>
          <div className="lay"><div className="lay-row" style={{ cursor: 'default' }}>
            <span className="lbl" style={{ width: 86 }}>{t('Grundkarte', 'Base map')}</span>
            <select className="inp grow" style={{ height: 22 }} value={s.base} onChange={(e) => useStore.getState().setSetting('base', e.target.value as any)}>
              <option value="auto">{t('Automatisch (Blue Marble → Sentinel-2)', 'Automatic (Blue Marble → Sentinel-2)')}</option>
              <option value="bluemarble">NASA Blue Marble (500 m)</option>
              <option value="sentinel">Sentinel-2 cloudless 2025 (10 m)</option>
              <option value="live">{t('Satellitenbild von gestern (VIIRS)', "Yesterday's satellite image (VIIRS)")}</option>
              <option value="dark">{t('Dunkle Karte (CARTO / OSM)', 'Dark map (CARTO / OSM)')}</option>
              <option value="streets">{t('Straßenkarte (OpenStreetMap)', 'Street map (OpenStreetMap)')}</option>
              <option value="offline">{t('Offline (Natural Earth)', 'Offline (Natural Earth)')}</option>
            </select>
          </div></div>
          {BASE_TOGGLES.map((b) => (
            <div key={b.k} className={`lay ${s[b.k] ? 'on' : ''}`}><div className="lay-row" onClick={() => useStore.getState().setSetting(b.k, !s[b.k] as any)}>
              <span className={`sw ${s[b.k] ? 'on' : ''}`} /><span className="lay-name ell">{t(b.de, b.en)}</span>
            </div></div>
          ))}
          {list.length > 0 && <div className="sub-h lbl">{t('Karten- und Bildebenen', 'Map and image layers')}</div>}
          {list.map((l) => <LayerRow key={l.id} spec={l} open={openId === l.id} onOpen={onOpen} />)}
        </>
      )}
    </>
  );
}

/** favourites: starred layers on top of the window (also listed under their category) */
function FavSection({ list, open, toggle, openId, onOpen }: { list: LayerSpec[]; open: boolean; toggle: () => void; openId: string | null; onOpen: (id: string | null) => void }) {
  const t = useT();
  const active = useStore((s) => list.filter((l) => s.layers[l.id]?.on).length);
  return (
    <div className="fav-grp">
      <div className="cat-h" onClick={toggle}>{open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}<span className="letter"><Star size={10} fill="currentColor" /></span><span className="lbl grow" style={{ color: 'var(--text-2)' }}>{t('Favoriten', 'Favourites')}</span><span className="cnt">{active ? <b>{active}</b> : 0} / {list.length}</span></div>
      {open && list.map((l) => <LayerRow key={l.id} spec={l} okey={`fav:${l.id}`} open={openId === `fav:${l.id}`} onOpen={onOpen} />)}
    </div>
  );
}

export function LayerPanel() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const catalog = useStore((s) => s.catalog), cats = useStore((s) => s.categories), loaded = useStore((s) => s.catalogLoaded);
  const openCats = useStore((s) => s.openCats);
  const onMap = useStore((s) => s.layers);
  const favIds = useStore((s) => s.favorites);
  const [q, setQ] = useState(''), [onlyOn, setOnlyOn] = useState(false), [open, setOpen] = useState<string | null>(null);
  const groups = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const m = new Map<string, LayerSpec[]>();
    for (const l of catalog) {
      if (ql && !(l.title.de + ' ' + l.title.en + ' ' + l.id + ' ' + (l.source ?? '')).toLowerCase().includes(ql)) continue;
      if (onlyOn && !onMap[l.id]?.on) continue;
      if (!m.has(l.cat)) m.set(l.cat, []);
      m.get(l.cat)!.push(l);
    }
    for (const list of m.values()) list.sort((a, b) => Number(b.custom !== 'choropleth') - Number(a.custom !== 'choropleth') || a.title[lang].localeCompare(b.title[lang], lang));
    return m;
  }, [catalog, q, onlyOn, onlyOn ? onMap : null, lang]);
  const nOn = catalog.filter((l) => onMap[l.id]?.on).length;
  const favs = useMemo(() => { const by = new Map(catalog.map((l) => [l.id, l])); return favIds.map((id) => by.get(id)).filter((l): l is LayerSpec => !!l); }, [catalog, favIds]);
  const toggleCat = (id: string) => useStore.setState({ openCats: { ...openCats, [id]: !openCats[id] } });
  return (
    <Win id="layers" title={t('Datenebenen', 'Data layers')} count={`${nOn} / ${catalog.length}`}>
      <div className="sec row" style={{ padding: 6, gap: 6, position: 'sticky', top: 0, zIndex: 2, background: 'var(--panel)' }}>
        <div className="row grow" style={{ position: 'relative' }}>
          <Search size={12} style={{ position: 'absolute', left: 7, color: 'var(--text-3)' }} />
          <input className="inp grow" style={{ paddingLeft: 24, height: 24 }} placeholder={t('Ebene suchen …', 'Find layer …')} value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button className="btn ghost icon sm" style={{ position: 'absolute', right: 1 }} onClick={() => setQ('')}><X size={11} /></button>}
        </div>
        <button className={`btn sm ${onlyOn ? 'on' : ''}`} onClick={() => setOnlyOn(!onlyOn)} title={t('Nur eingeschaltete Ebenen zeigen', 'Show active layers only')}>{t('aktiv', 'active')}</button>
        <button className="btn sm" onClick={() => { const st = useStore.getState(); for (const l of catalog) if (st.layers[l.id]?.on) st.toggleLayer(l.id, false); }} title={t('Alle Ebenen ausschalten', 'Switch all layers off')}>{t('aus', 'off')}</button>
      </div>
      {!q && !onlyOn && favs.length > 0 && <FavSection list={favs} open={openCats.fav !== false} toggle={() => useStore.setState({ openCats: { ...openCats, fav: openCats.fav === false } })} openId={open} onOpen={setOpen} />}
      <BaseSection list={groups.get('base') ?? []} filtered={!!q || onlyOn} open={!!q || onlyOn || !!openCats.base} toggle={() => toggleCat('base')} openId={open} onOpen={setOpen} />
      {((!q && !onlyOn) || !!groups.get('user')?.length) && <UserFilesSection list={groups.get('user') ?? []} open={!!q || onlyOn || !!openCats.user} toggle={() => toggleCat('user')} openId={open} onOpen={setOpen} />}
      {!loaded && <div className="empty"><span className="spin" style={{ display: 'inline-block' }} /></div>}
      {cats.filter((c) => c.id !== 'base' && c.id !== 'user').map((c) => {
        const list = groups.get(c.id);
        if (!list?.length) return null;
        const isOpen = !!q || onlyOn || !!openCats[c.id];
        const active = list.filter((l) => onMap[l.id]?.on).length;
        return (
          <div key={c.id}>
            <div className="cat-h" onClick={() => toggleCat(c.id)}>{isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}<span className="letter">{c.letter}</span><span className="lbl grow" style={{ color: 'var(--text-2)' }}>{c[lang]}</span><span className="cnt">{active ? <b>{active}</b> : 0} / {list.length}</span></div>
            {isOpen && list.map((l) => <LayerRow key={l.id} spec={l} open={open === l.id} onOpen={setOpen} />)}
          </div>
        );
      })}
      {loaded && !catalog.length && <div className="empty">{t('Keine Ebenen verfügbar – der lokale Server antwortet nicht.', 'No layers available – the local server is not responding.')}</div>}
    </Win>
  );
}
