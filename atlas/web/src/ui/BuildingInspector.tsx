// Building inspector ("Building Intelligence") for layers with the custom renderer 'buildings'.
//
// Shows what the source states about the building, the footprint area computed from the outline (marked as computed)
// and the height with its provenance: a mapped value, an estimate from the storey count or a display assumption – never
// passed off as a measurement. For Hamburg it adds, when opened, the official standard land value at the building, the
// development plans covering it and entries of the monument register; for Schleswig-Holstein the plain-text function
// from the cadastre and a text search in the state's monument list.
//
// Privacy (owner's rule): only facts about the building. No names, residents or owners. Addresses appear only where
// the adapter itself shows the building's address (not for buildings with dwellings); the enrichment below does not
// add any address for such buildings.
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Crosshair, ExternalLink } from 'lucide-react';
import { useStore, useT } from '../app/store';
import type { Feature, LayerSpec, Meta } from '../app/types';
import { getData } from '../app/api';
import { age, area, dist, fmtField, num, utcDateTime } from '../app/format';
import { engineOrNull } from '../globe/engine';
import { SourceBox } from './Inspector';
import { StatusChip } from './LayerPanel';

// ---------------------------------------------------------------- footprint geometry (flat rings [lon, lat, …])
const D2R = Math.PI / 180;
/** metres per degree (WGS84) at a latitude */
const mPerDeg = (lat: number) => ({
  x: 111_412.84 * Math.cos(lat * D2R) - 93.5 * Math.cos(3 * lat * D2R),
  y: 111_132.92 - 559.82 * Math.cos(2 * lat * D2R) + 1.175 * Math.cos(4 * lat * D2R),
});
type Rings = number[][];
interface Footprint { areaM2: number; parts: number; lon: number; lat: number; inner: { lon: number; lat: number }; polys: Rings[] }

function inRing(r: number[], lon: number, lat: number) {
  let inside = false;
  const n = Math.floor(r.length / 2);
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = r[i * 2], yi = r[i * 2 + 1], xj = r[j * 2], yj = r[j * 2 + 1];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function inPolys(polys: Rings[], lon: number, lat: number) {
  for (const p of polys) if (Array.isArray(p?.[0]) && inRing(p[0], lon, lat) && !p.slice(1).some((h) => inRing(h, lon, lat))) return true;
  return false;
}
/** distance (m) from a point to polygons; 0 inside */
function distToPolys(polys: Rings[], lon: number, lat: number) {
  if (inPolys(polys, lon, lat)) return 0;
  const k = mPerDeg(lat);
  let best = Infinity;
  for (const p of polys) for (const r of p ?? []) {
    const n = Math.floor((r?.length ?? 0) / 2);
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = (r[j * 2] - lon) * k.x, ay = (r[j * 2 + 1] - lat) * k.y, bx = (r[i * 2] - lon) * k.x, by = (r[i * 2 + 1] - lat) * k.y;
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      const tt = l2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
      const d = Math.hypot(ax + tt * dx, ay + tt * dy);
      if (d < best) best = d;
    }
  }
  return best;
}
/** area, centroid and a point surely inside the footprint (for point queries) */
function footprint(raw: any): Footprint | null {
  const polys: Rings[] = (Array.isArray(raw) ? raw : []).filter((p: any) => Array.isArray(p?.[0]) && p[0].length >= 6);
  if (!polys.length) return null;
  const lat0 = polys[0][0][1], lon0 = polys[0][0][0], k = mPerDeg(lat0);
  let total = 0, cx = 0, cy = 0, big: Rings | null = null, bigA = -1;
  const ringA = (r: number[]) => {
    let a = 0, mx = 0, my = 0;
    const n = Math.floor(r.length / 2);
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = (r[j * 2] - lon0) * k.x, yj = (r[j * 2 + 1] - lat0) * k.y, xi = (r[i * 2] - lon0) * k.x, yi = (r[i * 2 + 1] - lat0) * k.y;
      const c = xj * yi - xi * yj;
      a += c; mx += (xj + xi) * c; my += (yj + yi) * c;
    }
    a /= 2;
    return { a: Math.abs(a), x: a ? mx / (6 * a) : 0, y: a ? my / (6 * a) : 0 };
  };
  for (const p of polys) {
    const o = ringA(p[0]);
    let a = o.a, sx = o.a * o.x, sy = o.a * o.y;
    for (const h of p.slice(1)) { const q = ringA(h); a -= q.a; sx -= q.a * q.x; sy -= q.a * q.y; }
    if (a <= 0) continue;
    total += a; cx += sx; cy += sy;
    if (a > bigA) { bigA = a; big = p; }
  }
  if (!(total > 0) || !big) return null;
  const lon = lon0 + cx / total / k.x, lat = lat0 + cy / total / k.y;
  let inner = { lon, lat };
  if (!inPolys([big], lon, lat)) {
    // centroid outside (L- or U-shaped building): middle of the widest section of a horizontal line through the part
    const o = ringA(big[0]), y = lat0 + o.y / k.y, xs: number[] = [];
    for (const r of big) {
      const n = Math.floor(r.length / 2);
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = r[i * 2 + 1], yj = r[j * 2 + 1];
        if ((yi > y) !== (yj > y)) xs.push(r[i * 2] + ((y - yi) * (r[j * 2] - r[i * 2])) / (yj - yi));
      }
    }
    xs.sort((a, b) => a - b);
    let w = -1;
    for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > w) { w = xs[i + 1] - xs[i]; inner = { lon: (xs[i] + xs[i + 1]) / 2, lat: y }; }
  }
  return { areaM2: total, parts: polys.length, lon, lat, inner, polys };
}

// ---------------------------------------------------------------- small data hook
interface Loaded { loading: boolean; data?: any; meta?: Meta; error?: string }
function useDataset(id: string | null, params: Record<string, any> | null): Loaded {
  const key = id && params ? `${id}?${JSON.stringify(params)}` : null;
  const [st, setSt] = useState<Loaded & { key: string | null }>({ key: null, loading: false });
  useEffect(() => {
    if (!key || !id || !params) return;
    let alive = true;
    setSt({ key, loading: true });
    getData(id, params)
      .then((r) => { if (alive) setSt({ key, loading: false, data: r.data, meta: r.meta }); })
      .catch((e) => { if (alive) setSt({ key, loading: false, error: String(e?.message ?? e) }); });
    return () => { alive = false; };
  }, [key]);
  if (!key) return { loading: false };
  return st.key === key ? st : { loading: true };
}

// ---------------------------------------------------------------- presentation helpers
const has = (v: any) => v !== null && v !== undefined && v !== '';
function Rows({ rows }: { rows: { k: ReactNode; v: ReactNode; u?: string; sub?: ReactNode }[] }) {
  return (
    <div className="kvt">
      {rows.map((r, i) => (
        <Fragment key={i}>
          <div>{r.k}</div>
          <div>{r.v}{r.u && r.v !== '–' ? <span className="u">{r.u}</span> : null}{r.sub ? <div className="dim" style={{ fontFamily: 'var(--font-ui)', fontSize: 11, marginTop: 2 }}>{r.sub}</div> : null}</div>
        </Fragment>
      ))}
    </div>
  );
}
function MetaLine({ meta }: { meta?: Meta }) {
  const t = useT();
  if (!meta) return null;
  return (
    <div className="dim2" style={{ fontSize: 10.5, marginTop: 4, lineHeight: 1.45 }}>
      {meta.sourceName} · {meta.license} · {t('Datenstand', 'data time')} {utcDateTime(meta.dataTime)} · {t('abgerufen', 'fetched')} {age(meta.fetchedAt)}{meta.stale ? ` · ${t('aus Zwischenspeicher', 'from cache')}` : ''}
    </div>
  );
}
function Block({ title, loading, error, children, hint }: { title: string; loading?: boolean; error?: string; hint?: string; children?: ReactNode }) {
  return (
    <div className="sec">
      <div className="row" style={{ marginBottom: 6, gap: 6 }}><span className="lbl">{title}</span>{loading && <span className="spin" />}<span className="grow" /></div>
      {loading && hint && <div className="dim" style={{ fontSize: 11 }}>{hint}</div>}
      {error && <div className="err" style={{ fontSize: 11 }}>{error}</div>}
      {children}
    </div>
  );
}
function classOf(spec: LayerSpec, cls: any, lang: 'de' | 'en'): { color: string; label: string } | null {
  const fill = spec.style?.fill;
  const color: string | undefined = fill?.map?.[String(cls)] ?? fill?.default;
  if (!color) return null;
  const legends = spec.legend ? (Array.isArray(spec.legend) ? spec.legend : [spec.legend]) : [];
  for (const lg of legends) for (const it of lg.items ?? []) if (it.color === color) return { color, label: it[lang] };
  return { color, label: String(cls ?? '–') };
}

// ---------------------------------------------------------------- Hamburg: land value, development plans, monuments
const HH = { s: 53.38, n: 53.76, w: 9.72, e: 10.35 };
const inHamburgBox = (lon: number, lat: number) => lat > HH.s && lat < HH.n && lon > HH.w && lon < HH.e;

function HamburgBlocks({ fp, allowAddr }: { fp: Footprint; allowAddr: boolean }) {
  const t = useT();
  const p = fp.inner;
  // area queries on a ~100 m grid (shared server cache); the land value is asked for the point inside the footprint
  const area3 = { lat: p.lat.toFixed(3), lon: p.lon.toFixed(3), radius: '500' };
  // zones are often narrow strips along the street, so a point inside the building may lie in none: the dataset then
  // returns the nearest zone within 60 m (data.match = 'nearest', data.distanceM)
  const lv = useDataset('hh.landvalue.point', { lat: p.lat.toFixed(6), lon: p.lon.toFixed(6), near: '60' });
  const bp = useDataset('hh.bplans', area3);
  const mo = useDataset('hh.monuments', area3);

  const plans = useMemo(() => {
    const fs: any[] = bp.data?.features ?? [];
    return fs.filter((f) => inPolys(f.polygons ?? [], p.lon, p.lat))
      .sort((a, b) => Number(b.status === 'festgestellt') - Number(a.status === 'festgestellt') || String(b.datum ?? '').localeCompare(String(a.datum ?? '')));
  }, [bp.data, p.lon, p.lat]);
  const mon = useMemo(() => {
    const fs: any[] = mo.data?.features ?? [];
    // the building lies in the register area, or the register area (a listed building) lies in the footprint
    const at = fs.filter((f) => { const c = centre(f.polygons); return inPolys(f.polygons ?? [], p.lon, p.lat) || (!!c && inPolys(fp.polys, c[0], c[1])); });
    // register parts of one object (e.g. building and ensemble area) can repeat the same label at the same distance
    const seen = new Set<string>();
    const near = fs.filter((f) => !at.includes(f)).map((f) => ({ f, d: distToPolys(f.polygons ?? [], p.lon, p.lat) }))
      .filter((x) => x.d <= 150).sort((a, b) => a.d - b.d)
      .filter(({ f, d }) => { const k = `${(allowAddr ? f.bezeichnung : null) ?? f.typ ?? f.art}|${f.datierung ?? ''}|${Math.round(d / 5)}`; if (seen.has(k)) return false; seen.add(k); return true; });
    return { at, near };
  }, [mo.data, p.lon, p.lat, fp, allowAddr]);

  const all: any[] = lv.data?.values ?? [];
  // agricultural and forestry reference values (A, GR, EGA, F) exist for every zone; they are listed in one line
  const RURAL = new Set(['A', 'GR', 'EGA', 'F']);
  const values = all.filter((v) => !RURAL.has(v.nutzungCode));
  const rural = all.filter((v) => RURAL.has(v.nutzungCode) && has(v.brw));
  const zone = all[0];
  const nearest = lv.data?.match === 'nearest' && typeof lv.data?.distanceM === 'number';
  return (
    <>
      <Block title={t('Bodenrichtwert (Gutachterausschuss Hamburg)', 'Standard land value (Hamburg valuation board)')} loading={lv.loading} error={lv.error}
        hint={t('Abfrage beim Bodenrichtwert-Dienst – kann 5–30 Sekunden dauern.', 'Querying the land value service – may take 5–30 seconds.')}>
        {!lv.loading && !lv.error && (all.length ? (
          <>
            {nearest && (
              <div style={{ fontSize: 11, marginBottom: 4, color: 'var(--warn)' }}>
                {t(`Am Punkt im Gebäude liegt keine Richtwertzone. Gezeigt wird die nächstgelegene Zone (≈ ${num(lv.data.distanceM)} m entfernt) – sie muss nicht die Zone dieses Grundstücks sein.`,
                  `No land value zone at the point inside the building. Shown is the nearest zone (≈ ${num(lv.data.distanceM)} m away) – it need not be the zone of this plot.`)}
              </div>
            )}
            <div className="dim" style={{ fontSize: 11, marginBottom: 5 }}>
              {t('Zone', 'Zone')} {zone.zone}{zone.stadtteil ? ` · ${zone.stadtteil}` : ''}{zone.bezirk ? ` (${zone.bezirk})` : ''} · {t('Jahrgang', 'vintage')} {zone.jahrgang} · {t('Stichtag', 'reference date')} {zone.stichtag}
            </div>
            {values.length > 0 && (
              <table className="t">
                <thead><tr><th style={{ textAlign: 'left' }}>{t('Nutzung (Richtwertgrundstück)', 'Use (reference plot)')}</th><th style={{ textAlign: 'right' }}>€/m²</th></tr></thead>
                <tbody>
                  {values.map((v, i) => (
                    <tr key={i}>
                      <td>{v.nutzung}{has(v.wgfz) ? <span className="dim2"> · WGFZ {num(v.wgfz, 1)}</span> : null}{has(v.flaeche) ? <span className="dim2"> · {num(v.flaeche)} m²</span> : null}</td>
                      <td className="mono" style={{ textAlign: 'right' }}>{has(v.brw) ? num(v.brw, v.brw < 100 ? 2 : 0) : '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {rural.length > 0 && (
              <div className="dim2" style={{ fontSize: 10.5, marginTop: 4 }}>
                {t('Land- und forstwirtschaftliche Richtwerte der Zone', 'Agricultural and forestry values of the zone')}: {rural.map((v) => `${v.nutzungCode} ${num(v.brw, v.brw < 100 ? 2 : 0)}`).join(' · ')} €/m²
              </div>
            )}
            <div className="dim" style={{ fontSize: 11, marginTop: 5 }}>{t('Durchschnittlicher Lagewert je m² Grundstücksfläche für das beschriebene Richtwertgrundstück – kein Verkehrswert dieses Gebäudes oder Grundstücks.', 'Average location value per m² of land for the described reference plot – not the market value of this building or plot.')}</div>
          </>
        ) : <div className="dim" style={{ fontSize: 11 }}>{lv.meta?.note ?? t('Keine Bodenrichtwertzone an diesem Punkt.', 'No land value zone at this point.')}</div>)}
        {lv.meta && all.length > 0 && lv.meta.note && <div className="dim2" style={{ fontSize: 10.5, marginTop: 4 }}>{lv.meta.note}</div>}
        <MetaLine meta={lv.meta} />
      </Block>

      <Block title={t('Bebauungspläne an diesem Punkt', 'Development plans at this point')} loading={bp.loading} error={bp.error}>
        {!bp.loading && !bp.error && (plans.length ? (
          <div style={{ display: 'grid', gap: 5 }}>
            {plans.map((pl) => (
              <div key={pl.id} style={{ fontSize: 11.5 }}>
                <b style={{ fontWeight: 500 }}>{pl.name ?? pl.title}</b> <span className="dim">· {pl.status === 'festgestellt' ? t('festgestellt', 'adopted') : t('im Verfahren', 'in procedure')}{has(pl.datum) ? ` ${pl.datum}` : ''}</span>
                {' '}{typeof pl.url === 'string' && /^https:\/\//.test(pl.url) && <a href={pl.url} target="_blank" rel="noreferrer">{pl.status === 'festgestellt' ? t('Plan (PDF)', 'plan (PDF)') : t('Verfahren', 'procedure')} <ExternalLink size={9} /></a>}
                {typeof pl.begruendung === 'string' && /^https:\/\//.test(pl.begruendung) && <> · <a href={pl.begruendung} target="_blank" rel="noreferrer">{t('Begründung', 'explanatory report')} <ExternalLink size={9} /></a></>}
              </div>
            ))}
            {plans.length > 1 && <div className="dim2" style={{ fontSize: 10.5 }}>{t('Pläne können sich überlagern oder ältere Pläne ganz oder teilweise ersetzen; maßgeblich ist der Planinhalt selbst.', 'Plans may overlap or replace older plans in whole or in part; the plan document itself is authoritative.')}</div>}
          </div>
        ) : <div className="dim" style={{ fontSize: 11 }}>{t('Kein Bebauungsplan des Datensatzes umfasst diesen Punkt.', 'No development plan of the dataset covers this point.')}</div>)}
        <MetaLine meta={bp.meta} />
      </Block>

      <Block title={t('Denkmalschutz (Denkmalliste Hamburg)', 'Heritage protection (Hamburg monument register)')} loading={mo.loading} error={mo.error}>
        {!mo.loading && !mo.error && (
          <>
            {mon.at.length ? mon.at.map((m: any) => (
              <div key={m.id} style={{ fontSize: 11.5, marginBottom: 4 }}>
                <b style={{ fontWeight: 500, color: 'var(--warn)' }}>{m.cls === 'ensemble' ? t('Teil eines Ensembles', 'Part of an ensemble') : m.art ?? t('Denkmal', 'Monument')}</b>
                <span className="dim"> · {[m.typ, m.datierung && `${t('Datierung', 'dated')} ${m.datierung}`, m.objektnr && `${t('Objekt-Nr.', 'object no.')} ${m.objektnr}`].filter(Boolean).join(' · ')}</span>
                {allowAddr && has(m.title) && <div className="dim">{m.title}</div>}
                {has(m.entwurf) && <div className="dim2">{t('Entwurf', 'Design')}: {m.entwurf}</div>}
              </div>
            )) : <div className="dim" style={{ fontSize: 11 }}>{t('Das Gebäude liegt in keiner Fläche der Denkmalliste.', 'The building lies in no area of the monument register.')}</div>}
            {mon.near.length > 0 && (
              <div style={{ marginTop: 6 }}>
                <div className="dim2" style={{ fontSize: 10.5, marginBottom: 3 }}>{t('Weitere Einträge bis 150 m', 'Other entries within 150 m')} ({mon.near.length})</div>
                {mon.near.slice(0, 6).map(({ f: m, d }: any) => (
                  <div key={m.id} style={{ fontSize: 11 }} className="row"><span className="grow ell">{(allowAddr ? m.bezeichnung : null) ?? m.typ ?? m.art}{has(m.datierung) ? <span className="dim2"> · {m.datierung}</span> : null}</span><span className="mono dim2">{dist(d)}</span></div>
                ))}
              </div>
            )}
          </>
        )}
        <MetaLine meta={mo.meta} />
      </Block>
    </>
  );
}
/** centre of the first outer ring (vertex mean; good enough to test whether a monument area lies in the footprint) */
function centre(polys: any): [number, number] | null {
  const r = polys?.[0]?.[0];
  if (!Array.isArray(r) || r.length < 6) return null;
  let x = 0, y = 0, n = 0;
  for (let i = 0; i + 1 < r.length; i += 2) { x += r[i]; y += r[i + 1]; n++; }
  return [x / n, y / n];
}

// ---------------------------------------------------------------- Schleswig-Holstein: cadastre details, monument list
const SH_KREIS: Record<string, string> = {
  '001': 'flensburg', '002': 'kiel', '004': 'neumuenster', '051': 'dithmarschen', '053': 'herzogtum-lauenburg', '054': 'nordfriesland',
  '055': 'ostholstein', '056': 'pinneberg', '057': 'ploen', '058': 'rendsburg-eckernfoerde', '059': 'schleswig-flensburg', '060': 'segeberg',
  '061': 'steinburg', '062': 'stormarn',
};
const STOP = new Set(['sankt', 'st', 'haus', 'gebäude', 'kirche', 'straße', 'strasse', 'platz', 'weg', 'der', 'die', 'das', 'und', 'am', 'an', 'im', 'in', 'zum', 'zur', 'von']);
function SchleswigHolsteinBlocks({ f }: { f: Feature }) {
  const t = useT();
  const id = typeof f.id === 'string' && /^DESH[A-Za-z0-9]{12}(BL)?$/.test(f.id) ? f.id : null;
  const b = useDataset('sh.building', id ? { id } : null);
  const one = b.data?.features?.[0];
  const ags: string | undefined = one?.gemeinde;
  const kreis = ags && /^01\d{6}$/.test(ags) ? SH_KREIS[ags.slice(2, 5)] : undefined;
  // search terms: street and house number of the building address, otherwise the most specific word of its name.
  // Both are present only for buildings without dwellings (the adapter withholds them otherwise).
  const query = useMemo(() => {
    if (!one) return null;
    const m = typeof one.addr === 'string' ? /^\s*([^\d,]+?)\s+(\d+\s?[a-zA-Z]?)\b/.exec(one.addr) : null;
    if (m) return { q: m[1].trim(), street: m[1].trim().toLowerCase(), no: m[2].replace(/\s/g, '').toLowerCase(), by: 'addr' as const };
    const words = String(one.name ?? '').toLowerCase().split(/[^a-zäöüß]+/).filter((w) => w.length >= 4 && !STOP.has(w)).sort((a, b) => b.length - a.length);
    return words.length ? { q: words[0], by: 'name' as const } : null;
  }, [one]);
  const ml = useDataset('sh.monuments', kreis && query ? { kreis, q: query.q, limit: '50' } : null);
  const rows: any[] = useMemo(() => {
    const all: any[] = ml.data?.rows ?? [];
    if (!query || query.by !== 'addr') return all;
    const no = new RegExp(`(^|[^\\d])${query.no.replace(/[^0-9a-z]/g, '')}([^\\d]|$)`, 'i');
    return all.filter((r) => String(r.addr ?? '').toLowerCase().includes(query.street!) && no.test(String(r.addr ?? '')));
  }, [ml.data, query]);
  if (!id) return null;
  return (
    <>
      <Block title={t('Liegenschaftskataster (Einzelabfrage)', 'Cadastre (single object)')} loading={b.loading} error={b.error}>
        {one && <Rows rows={[
          ...(has(one.funktion) ? [{ k: t('Gebäudefunktion', 'Building function'), v: one.funktion }] : []),
          ...(has(one.addr) ? [{ k: t('Lagebezeichnung', 'Address'), v: one.addr }] : []),
          ...(has(ags) ? [{ k: t('Gemeindeschlüssel', 'Municipality key'), v: ags }] : []),
        ]} />}
        <MetaLine meta={b.meta} />
      </Block>
      {one && (
        <Block title={t('Denkmalliste Schleswig-Holstein (Textsuche)', 'Schleswig-Holstein monument list (text search)')} loading={ml.loading} error={ml.error}>
          {!kreis ? <div className="dim" style={{ fontSize: 11 }}>{t('Für diese Gemeinde ist keine Kreisliste zugeordnet (die Hansestadt Lübeck führt eine eigene Liste).', 'No district list is assigned to this municipality (the Hanseatic City of Lübeck keeps its own list).')}</div>
            : !query ? <div className="dim" style={{ fontSize: 11 }}>{one.restricted ? t('Gebäude mit Wohnnutzung: ATLAS führt keinen Abgleich über Adresse oder Namen durch.', 'Building with dwellings: ATLAS does not match by address or name.') : t('Ohne Adresse oder Namen im Kataster ist kein Textabgleich möglich.', 'Without an address or name in the cadastre no text match is possible.')}</div>
            : !ml.loading && !ml.error && (
              <>
                <div className="dim2" style={{ fontSize: 10.5, marginBottom: 4 }}>
                  {query.by === 'addr' ? t(`Abgleich über die Lagebezeichnung (${query.q} ${query.no})`, `Matched by address (${query.q} ${query.no})`) : t(`Suche nach „${query.q}“ aus dem Gebäudenamen`, `Search for "${query.q}" from the building name`)} – {t('Textabgleich, keine geometrische Zuordnung; bitte im Eintrag prüfen.', 'text match, not a geometric assignment; please check the entry.')}
                </div>
                {rows.length ? rows.slice(0, 5).map((r) => (
                  <div key={r.nr} style={{ fontSize: 11.5, marginBottom: 5 }}>
                    <b style={{ fontWeight: 500 }}>{r.name}</b> <span className="dim">· {r.typ} · Nr. {r.nr}</span>
                    {has(r.addr) && <div className="dim">{r.addr}</div>}
                    {has(r.begruendung) && <div className="dim2">{t('Begründung', 'Grounds')}: {r.begruendung}</div>}
                  </div>
                )) : <div className="dim" style={{ fontSize: 11 }}>{t('Kein passender Eintrag in der Kreisliste.', 'No matching entry in the district list.')}</div>}
                {rows.length > 5 && <div className="dim2" style={{ fontSize: 10.5 }}>+ {rows.length - 5}</div>}
              </>
            )}
          <MetaLine meta={ml.meta} />
        </Block>
      )}
    </>
  );
}

// ---------------------------------------------------------------- main view
const HEIGHT_KEYS = new Set(['h', 'height', 'hSource', 'heightSource', 'levels', 'areaM2', 'footprintM2']);
export function BuildingView() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const sel = useStore((s) => s.selection);
  const spec = useStore((s) => (sel?.kind === 'feature' ? s.catalog.find((c) => c.id === sel.layerId) : undefined));
  const rt = useStore((s) => (sel?.kind === 'feature' ? s.runtime[sel.layerId] : undefined));
  const f = sel?.kind === 'feature' ? sel.feature : null;
  const fp = useMemo(() => (f ? footprint(f.polygons) : null), [f]);
  if (!f || !spec || sel?.kind !== 'feature') return null;

  const title = String(f[spec.titleField ?? 'title'] ?? f.title ?? f.name ?? f.id ?? '');
  const cls = classOf(spec, f.cls, lang);
  const src: string = f.hSource ?? f.heightSource ?? 'default';
  const levels = Number(f.levels);
  const hasLevels = Number.isFinite(levels) && levels > 0;
  const h = Number(f.h), shown = Number(f.height);
  const roofExtra = src === 'levels' && hasLevels && Number.isFinite(h) && h > levels * 3.2 + 0.05;
  const isOsm = spec.dataset?.startsWith('osm.');
  const provenance = src === 'tag'
    ? t(`Erfasster Wert laut Quelle${isOsm ? ' (OSM-Tag height)' : ''} – keine Messung durch ATLAS.`, `Value as recorded by the source${isOsm ? ' (OSM tag height)' : ''} – not measured by ATLAS.`)
    : src === 'levels'
      ? t(`Schätzung: ${hasLevels ? num(levels, levels % 1 ? 1 : 0) : '?'} Geschosse × 3,2 m${roofExtra ? ' zuzüglich Dach' : ''} – keine gemessene Höhe.`, `Estimate: ${hasLevels ? num(levels, levels % 1 ? 1 : 0) : '?'} storeys × 3.2 m${roofExtra ? ' plus roof' : ''} – not a measured height.`)
      : t('Die Quelle nennt weder Höhe noch Geschosszahl. Die Darstellungshöhe ist eine Annahme nach Gebäudetyp, kein Messwert.', 'The source states neither height nor storeys. The rendered height is an assumption by building type, not a measurement.');
  const heightRows = [
    { k: t('Höhe', 'Height'), v: src === 'default' || !Number.isFinite(h) ? t('keine Angabe', 'not stated') : `${src === 'levels' ? '≈ ' : ''}${num(h, 1)}`, u: src === 'default' || !Number.isFinite(h) ? undefined : 'm', sub: provenance },
    ...(Number.isFinite(shown) && (src === 'default' || Math.abs(shown - h) > 0.05) ? [{ k: t('Darstellungshöhe', 'Rendered height'), v: num(shown, 1), u: 'm', sub: src === 'default' ? t('Annahme für die 3D-Darstellung', 'assumption for the 3D view') : undefined }] : []),
    ...(hasLevels ? [{ k: t('Geschosse (oberirdisch, laut Quelle)', 'Storeys (above ground, per source)'), v: num(levels, levels % 1 ? 1 : 0) }] : []),
    ...(fp ? [{ k: t('Grundfläche', 'Footprint'), v: `≈ ${area(fp.areaM2)}`, sub: t(`aus dem Umriss berechnet${fp.parts > 1 ? ` (${fp.parts} Teilflächen)` : ''} – Näherung, keine amtliche Flächenangabe`, `computed from the outline${fp.parts > 1 ? ` (${fp.parts} parts)` : ''} – approximation, not an official area`) }] : []),
  ];
  // the source's own facts; for fields offered in both languages only the one of the interface language
  const keys = new Set((spec.fields ?? []).map((x) => x.key));
  const other = (k: string) => (lang === 'de' ? /En$/.test(k) && keys.has(k.replace(/En$/, 'De')) : /De$/.test(k) && keys.has(k.replace(/De$/, 'En')));
  const facts = (spec.fields ?? []).filter((x) => !HEIGHT_KEYS.has(x.key) && !other(x.key) && has(f[x.key]))
    .map((x) => ({ k: x[lang], v: x.fmt === 'url' ? <a href={String(f[x.key])} target="_blank" rel="noreferrer">{fmtField(f[x.key], x.fmt)} <ExternalLink size={9} /></a> : fmtField(f[x.key], x.fmt), u: x.unit }));
  const link = f[spec.linkField ?? 'url'];
  const allowAddr = has(f.addr);
  const dwelling = !allowAddr && (f.cls === 'residential' || f.restricted === true);
  const hamburg = fp && (spec.id === 'hh-alkis-gebaeude-3d' || (isOsm && inHamburgBox(fp.inner.lon, fp.inner.lat)));
  const sh = spec.dataset === 'sh.buildings';
  const fly = () => {
    if (!fp) return;
    // look at the building from the south, about 45° down
    engineOrNull()?.flyTo({ lon: fp.lon, lat: fp.lat - 420 / 111_320, height: 420 + (Number.isFinite(shown) ? shown : 10), pitch: -42, heading: 0, duration: 1.6 });
  };
  return (
    <>
      <div className="sec">
        <div className="row" style={{ marginBottom: 6 }}><span className="lbl acc">{spec.title[lang]}</span><span className="grow" /><StatusChip status={rt?.status ?? spec.nominal ?? null} /></div>
        <div className="h1">{title || '–'}</div>
        {cls && <div className="row" style={{ marginTop: 5, gap: 6, fontSize: 11.5 }}><i style={{ width: 9, height: 9, borderRadius: 2, background: cls.color, display: 'inline-block', flex: 'none' }} /><span>{cls.label}</span><span className="dim2">· {t('Nutzungsklasse laut Quelle', 'use class per source')}</span></div>}
        <div className="row" style={{ marginTop: 9, flexWrap: 'wrap' }}>
          {fp && <button className="btn sm" onClick={fly}><Crosshair size={11} />{t('Anfliegen', 'Fly to')}</button>}
          {typeof link === 'string' && /^https?:\/\//.test(link) && <a className="btn sm" href={link} target="_blank" rel="noreferrer"><ExternalLink size={11} />{t('Originalquelle', 'Original source')}</a>}
        </div>
        {dwelling && <div className="dim2" style={{ fontSize: 10.5, marginTop: 7 }}>{t('Gebäude mit Wohnnutzung: ATLAS zeigt nur Sachangaben zum Gebäude – keine Namen, Bewohner, Eigentümer oder Adresse.', 'Building with dwellings: ATLAS shows only facts about the building – no names, residents, owners or address.')}</div>}
      </div>
      <div className="sec" style={{ padding: 0 }}>
        <div className="lbl" style={{ padding: '8px var(--pad) 4px' }}>{t('Höhe und Grundfläche', 'Height and footprint')}</div>
        <Rows rows={heightRows} />
      </div>
      {facts.length > 0 && (
        <div className="sec" style={{ padding: 0 }}>
          <div className="lbl" style={{ padding: '8px var(--pad) 4px' }}>{t('Angaben der Quelle', 'As stated by the source')}</div>
          <Rows rows={facts} />
        </div>
      )}
      {hamburg && fp && <HamburgBlocks fp={fp} allowAddr={allowAddr} />}
      {sh && <SchleswigHolsteinBlocks f={f} />}
      <SourceBox meta={sel.meta ?? rt?.meta} spec={spec} />
    </>
  );
}
