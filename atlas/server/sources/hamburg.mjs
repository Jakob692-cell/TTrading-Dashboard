// Freie und Hansestadt Hamburg — cadastre buildings, standard land values, monuments, development plans, open-data search.
// Licence: Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0); attribution per dataset exactly as
// stated in the "Fees" element of the respective WFS capabilities (read 2026-12-20).
// Access: OGC API Features (https://api.hamburg.de/datasets/v1/…, GeoJSON in WGS84) first; when it fails with a server or
// network error the same feature type is read from the WFS 2.0 (https://geodienste.hamburg.de/…, GeoJSON in EPSG:25832).
// Standard land values exist with their values only in the WFS (type app:lgv_brw_zoniert_alle, CSV, FES filter).
//
// Privacy: only factual building / zone data. The cadastre product used here ("ALKIS vereinfacht") carries no owner data.
// Buildings whose function mentions dwellings are passed on without building name and address text.
import { parseCsv } from '../lib/parse.mjs';
import {
  areaParams, resolveArea, bboxToUtm, utmToLonLat, lonLatToUtm, geojsonPolygons, wktPolygons, polygonsAreaM2, pointInPolygons,
  buildingStyle, buildingLegend, compact, alkisClass, alkisHasDwellings, levelsHeight, keepLoopAlive,
} from '../lib/geo-util.mjs';
import { ckanSearch, ckanRow } from '../lib/ckan.mjs';

const API = 'https://api.hamburg.de/datasets/v1';
const WFS = 'https://geodienste.hamburg.de';
const HOUR = 3600e3, DAY = 24 * HOUR;
const LICENSE = 'Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0)';
const ATTR = {
  alkis: 'Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV)',
  brw: 'Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung',
  denkmal: 'Freie und Hansestadt Hamburg, zuständige Behörde',
  bplan: 'Freie und Hansestadt Hamburg, Behörde für Stadtentwicklung und Wohnen',
};

export const source = {
  id: 'hamburg',
  name: 'Freie und Hansestadt Hamburg – Geodaten (LGV, Urban Data Platform)',
  homepage: 'https://api.hamburg.de/datasets/v1',
  license: LICENSE,
  attribution: ATTR.alkis,
  categories: ['realestate'],
  auth: 'none',
  spatial: 'Hamburg; Einzelgebäude, Bodenrichtwertzonen, Denkmalflächen, Plangebiete',
  temporal: 'Kataster und Fachdaten laufend fortgeführt; Bodenrichtwerte je Jahrgang (Stichtag 01.01., bis Jahrgang 2020 31.12.)',
  update: 'ALKIS, Denkmalkartierung, Bebauungspläne: laufend; Bodenrichtwerte: jährlich',
  history: 'Bodenrichtwerte zoniert je Jahrgang (Dienst liefert alle vorhandenen Jahrgänge); übrige Daten nur aktueller Stand',
  limits: 'keine veröffentlichten Abruflimits; ATLAS fragt nur kleine Ausschnitte ab (Gebäude ≤ 1,1 km², Zonen/Denkmäler/Pläne ≤ 9,5 km²)',
  reliability: 'hoch (amtliche Daten)',
  hosts: {
    'api.hamburg.de': { minIntervalMs: 300, concurrency: 2 },
    'geodienste.hamburg.de': { minIntervalMs: 500, concurrency: 1 },
    'suche.transparenz.hamburg.de': { minIntervalMs: 1000, concurrency: 1 },
    'www.govdata.de': { minIntervalMs: 1000, concurrency: 1 },
  },
};

// ---------------------------------------------------------------- feature access (OGC API first, WFS as fallback)
const VIA = { default: 'auto', enum: ['auto', 'api', 'wfs'] };   // auto: OGC API, WFS on 5xx / network error

async function fromApi(ctx, path, bbox, maxFeatures) {
  let url = `${API}/${path}/items?f=json&limit=1000&bbox=${bbox.join(',')}`;
  const features = [];
  let time = null, matched = null;
  for (let page = 0; url && page < 10; page++) {
    const j = await ctx.fetchJson(url, { timeoutMs: 40_000 });
    if (!j || !Array.isArray(j.features)) throw new Error(`api.hamburg.de: unerwartete Antwort für ${path}`);
    features.push(...j.features);
    if (time === null) { const t = Date.parse(j.timeStamp ?? ''); time = Number.isFinite(t) ? t : null; }
    if (matched === null && Number.isFinite(j.numberMatched)) matched = j.numberMatched;
    const next = j.links?.find((l) => l.rel === 'next')?.href;
    url = next && String(next).startsWith(`${API}/`) && features.length < maxFeatures ? next : null;
  }
  return { features, conv: null, time: time ?? Date.now(), matched: matched ?? features.length, via: 'OGC API Features (api.hamburg.de)' };
}

async function fromWfs(ctx, { service, type }, bbox, maxFeatures) {
  const [minE, minN, maxE, maxN] = bboxToUtm(bbox);
  const url = `${WFS}/${service}?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${encodeURIComponent(type)}&COUNT=${maxFeatures}`
    + `&OUTPUTFORMAT=${encodeURIComponent('application/geo+json')}&BBOX=${minE},${minN},${maxE},${maxN},urn:ogc:def:crs:EPSG::25832`;
  const j = await ctx.fetchJson(url, { timeoutMs: 45_000 });
  if (!j || j.type !== 'FeatureCollection') throw new Error(`geodienste.hamburg.de: unerwartete Antwort für ${type}`);
  const features = Array.isArray(j.features) ? j.features : [];      // an empty result has no "features" member
  return { features, conv: utmToLonLat, time: Date.now(), matched: features.length, via: 'WFS 2.0 (geodienste.hamburg.de)' };
}

/** features of one feature type inside bbox [w, s, e, n] -> { features, conv, time, matched, via, fallback? } */
async function fetchFeatures(ctx, def, bbox, via, maxFeatures = 6000) {
  let apiError = null;
  if (via !== 'wfs') {
    try { return await fromApi(ctx, def.api, bbox, maxFeatures); } catch (err) {
      const st = err?.status;
      if (via === 'api' || (st >= 400 && st < 500)) throw err;
      apiError = err;
    }
  }
  const r = await fromWfs(ctx, def.wfs, bbox, maxFeatures);
  if (apiError) r.fallback = `OGC API nicht verfügbar (${String(apiError.message).slice(0, 80)})`;
  return r;
}

const T = {
  buildings: { api: 'alkis_vereinfacht/collections/GebaeudeBauwerk', wfs: { service: 'WFS_HH_ALKIS_vereinfacht', type: 'ave:GebaeudeBauwerk' } },
  monBuildings: { api: 'denkmalschutz/collections/gebaeude', wfs: { service: 'HH_WFS_Denkmalschutz', type: 'de.hh.up:gebaeude' } },
  monEnsembles: { api: 'denkmalschutz/collections/ensembles', wfs: { service: 'HH_WFS_Denkmalschutz', type: 'de.hh.up:ensembles' } },
  monGardens: { api: 'denkmalschutz/collections/flaechen_gartendenkmale', wfs: { service: 'HH_WFS_Denkmalschutz', type: 'de.hh.up:flaechen_gartendenkmale' } },
  plansAdopted: { api: 'bplaene/collections/hh_hh_festgestellt', wfs: { service: 'HH_WFS_Bebauungsplaene', type: 'app:hh_hh_festgestellt' } },
  plansPending: { api: 'bplaene/collections/prosin_imverfahren', wfs: { service: 'HH_WFS_Bebauungsplaene', type: 'app:prosin_imverfahren' } },
};

const clip = (v, n) => { const s = String(v ?? '').replace(/\s+/g, ' ').trim(); return s ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : null; };
const num = (v) => { if (v === null || v === undefined || v === '') return null; const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const dayOf = (v) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v ?? '')); return m ? m[1] : null; };
const areaInfo = (a) => ({ mode: a.mode, bbox: a.bbox, center: a.center, km2: a.km2, ...(a.tile ? { tile: a.tile } : {}), ...(a.radiusM ? { radiusM: a.radiusM } : {}) });
const viaNote = (rs) => {
  const list = Array.isArray(rs) ? rs : [rs];
  const parts = [`Abruf über ${[...new Set(list.map((r) => r.via))].join(' und ')}`];
  const fb = list.map((r) => r.fallback).find(Boolean);
  if (fb) parts.push(fb);
  return parts.join('; ');
};

// ---------------------------------------------------------------- ALKIS buildings
// Real attribute names of GebaeudeBauwerk: oid, aktualit, gebnutzbez, funktion, gfkzshh, anzahlgs, rellage, gmdschl, lagebeztxt, name.
const PART_ABOVE = /höhergeschossig|hochhaus|turm/i;      // building parts that rise above the main block

function alkisBuildings(r) {
  const features = [];
  let underground = 0, parts = 0, newest = '';
  for (const f of r.features) {
    const p = f.properties ?? {};
    if (p.aktualit && p.aktualit > newest) newest = p.aktualit;
    if (p.rellage && /unter/i.test(p.rellage)) { underground++; continue; }
    const kind = String(p.gebnutzbez ?? '');
    const isPart = /^Bauteil/i.test(kind), isStructure = /^Sonstiges/i.test(kind);
    const levels = num(p.anzahlgs);
    if (isPart && !(levels && PART_ABOVE.test(p.funktion ?? ''))) { parts++; continue; }   // arcades, passages, lower parts: inside the main footprint
    const polygons = geojsonPolygons(f.geometry, r.conv, 6);
    if (!polygons.length) continue;
    const funktion = clip(p.funktion, 120);
    const dwell = alkisHasDwellings(funktion);
    const ht = levelsHeight(levels, funktion ?? '', isStructure);
    features.push(compact({
      id: String(p.oid ?? f.id), title: (!dwell && clip(p.name, 120)) || funktion || 'Gebäude', polygons,
      height: ht.height, h: ht.h, hSource: ht.hSource, heightSource: ht.hSource, levels: ht.levels,
      funktion, art: isPart ? 'Bauteil' : isStructure ? 'Sonstiges Bauwerk' : 'Gebäude', cls: alkisClass(funktion),
      name: dwell ? null : clip(p.name, 120), addr: dwell ? null : clip(p.lagebeztxt, 200),
      areaM2: Math.round(polygonsAreaM2(polygons)), gfk: clip(p.gfkzshh, 20), updated: dayOf(p.aktualit),
    }));
  }
  return { features, underground, parts, newest: dayOf(newest) };
}

// ---------------------------------------------------------------- standard land values (Bodenrichtwerte)
// Real columns of app:lgv_brw_zoniert_alle (CSV, ";"): jahrgang, richtwertnummer, richtwert_euro, postleitzahl, bauweise, nutzung,
// nutzung_ergaenzung, nutzung_kombiniert, geschosszahl, geschossfl_zahl, grundfl_zahl, grdstk_tiefe, grdstk_breite, grdstk_flaeche,
// bemerkung, stadtteil, anbauart, beitragszustand, sanierungszusatz, entwicklungszustand, abweichender_stichtag, normrichtwert,
// normschichtwert, bezirk, strassenname, geom_zone (WKT, EPSG:25832), geom_brw_grdstk …
const BRW_USES = {
  EFH: ['Ein- und Zweifamilienhäuser', 'One- and two-family houses'],
  MFH: ['Mehrfamilienhäuser', 'Apartment buildings'],
  GH: ['Geschäftshäuser (Wertanteil Erdgeschoss)', 'Retail buildings (ground-floor share)'],
  BH: ['Bürohäuser', 'Office buildings'],
  LAD: ['Läden (eingeschossig)', 'Shops (single-storey)'],
  PL: ['Produktion und Logistik', 'Production and logistics'],
};
const USE_ORDER = ['EFH', 'MFH', 'GH', 'BH', 'LAD', 'PL', 'A', 'GR', 'EGA', 'F'];

/** valuation date of a vintage: stated deviation, else 1 January from vintage 2022 on and 31 December up to vintage 2020 (derived, see report) */
function stichtag(jahrgang, abweichend) {
  const m = /(\d{4})-(\d{2})-(\d{2})|(\d{2})\.(\d{2})\.(\d{4})/.exec(String(abweichend ?? ''));
  if (m) return m[1] ? `${m[1]}-${m[2]}-${m[3]}` : `${m[6]}-${m[5]}-${m[4]}`;
  return jahrgang >= 2022 ? `${jahrgang}-01-01` : `${jahrgang}-12-31`;
}

function brwFilter([minE, minN, maxE, maxN], conds) {
  const eq = Object.entries(conds).map(([k, v]) => `<fes:PropertyIsEqualTo><fes:ValueReference>app:${k}</fes:ValueReference><fes:Literal>${v}</fes:Literal></fes:PropertyIsEqualTo>`).join('');
  const box = `<fes:BBOX><fes:ValueReference>app:geom_zone</fes:ValueReference><gml:Envelope srsName="urn:ogc:def:crs:EPSG::25832"><gml:lowerCorner>${minE} ${minN}</gml:lowerCorner><gml:upperCorner>${maxE} ${maxN}</gml:upperCorner></gml:Envelope></fes:BBOX>`;
  return `<fes:Filter xmlns:fes="http://www.opengis.net/fes/2.0" xmlns:gml="http://www.opengis.net/gml/3.2">${eq ? `<fes:And>${box}${eq}</fes:And>` : box}</fes:Filter>`;
}

async function brwRows(ctx, utmBox, conds) {
  const url = `${WFS}/HH_WFS_Bodenrichtwerte?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${encodeURIComponent('app:lgv_brw_zoniert_alle')}`
    + `&OUTPUTFORMAT=${encodeURIComponent('text/csv')}&COUNT=12000&FILTER=${encodeURIComponent(brwFilter(utmBox, conds))}`;
  const text = await ctx.fetchText(url, { timeoutMs: 60_000 });
  if (!text.trim()) return [];
  const head = text.slice(0, text.indexOf('\n') >>> 0);
  if (!/richtwert_euro/.test(head) || !/geom_zone/.test(head)) throw new Error('Bodenrichtwerte: unerwartetes CSV (Spalten richtwert_euro/geom_zone fehlen)');
  return parseCsv(text, ';');
}

/** planar distance in metres from a UTM point to UTM polygons (0 inside) */
function utmDistance(polygons, x, y) {
  if (!polygons.length) return Infinity;
  if (pointInPolygons(polygons, x, y)) return 0;
  let d = Infinity;
  for (const rings of polygons) for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const ax = r[j], ay = r[j + 1], dx = r[i] - ax, dy = r[i + 1] - ay, len = dx * dx + dy * dy;
      const t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
      d = Math.min(d, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
  }
  return d;
}

/** one CSV row -> value record (without geometry) */
function brwValue(r) {
  const jahrgang = num(r.jahrgang), code = r.nutzung_ergaenzung || r.nutzung || null;
  return compact({
    nummer: clip(r.richtwertnummer, 12), zone: String(r.richtwertnummer ?? '').slice(-5) || null,
    brw: num(r.richtwert_euro), jahrgang, stichtag: jahrgang ? stichtag(jahrgang, r.abweichender_stichtag) : null,
    nutzungCode: code, nutzung: clip(r.nutzung_kombiniert, 90),
    norm: num(r.normrichtwert) ?? num(r.normschichtwert), wgfz: num(r.geschossfl_zahl), grz: num(r.grundfl_zahl),
    geschosse: clip(r.geschosszahl, 12), flaeche: num(r.grdstk_flaeche), tiefe: num(r.grdstk_tiefe), breite: num(r.grdstk_breite),
    anbauart: clip(r.anbauart, 60), entwicklung: clip(r.entwicklungszustand, 80), beitrag: clip(r.beitragszustand, 140),
    sanierung: clip(r.sanierungszusatz || r.bezeichnung_sanierungsgebiet, 100), bemerkung: clip(r.bemerkung, 240),
    stadtteil: clip(r.stadtteil, 60), bezirk: clip(r.bezirk, 40), plz: clip(r.postleitzahl, 8), lage: clip(r.strassenname, 80),
  });
}
const euro = (v) => `${Math.round(v).toLocaleString('de-DE')} €/m²`;

// ---------------------------------------------------------------- monuments
// Real attribute names (gebaeude, ensembles, flaechen_gartendenkmale): kdstatus (KD | NK), fisid, bautyp, baujahr, info, globalid, area, bezeichnung.
const MON_KINDS = [
  { def: 'monBuildings', prefix: 'g', cls: 'gebaeude', art: 'Baudenkmal', artEn: 'Listed building or structure', decimals: 6 },
  { def: 'monEnsembles', prefix: 'e', cls: 'ensemble', art: 'Ensemble', artEn: 'Ensemble', decimals: 5 },
  { def: 'monGardens', prefix: 'p', cls: 'garten', art: 'Gartendenkmal', artEn: 'Garden monument', decimals: 5 },
];

/** "Adresse, Bezeichnung (Typ / Datierung / Entwurf: Name), Teil des Ensembles …" -> parts */
function splitInfo(info, bezeichnung) {
  const s = String(info ?? '').replace(/\s+/g, ' ').trim();
  if (!s) return {};
  const cuts = [s.indexOf(', ('), bezeichnung ? s.indexOf(`, ${bezeichnung}`) : -1, s.indexOf(', Teil des Ensembles'), s.indexOf(', Ensemble ')].filter((i) => i > 0);
  const addr = cuts.length ? s.slice(0, Math.min(...cuts)) : null;
  let entwurf = null;
  const at = s.indexOf('Entwurf:');
  if (at >= 0) {                                   // up to the end of the bracket group; nested brackets list several designers
    let depth = 0, end = s.length;
    for (let i = at + 8; i < s.length; i++) {
      const c = s[i];
      if (c === '(') depth++;
      else if (c === ')') { if (depth === 0) { end = i; break; } depth--; }
      else if (c === '/' && depth === 0 && s[i - 1] === ' ') { end = i; break; }
    }
    entwurf = s.slice(at + 8, end);
  }
  const ens = /Teil des Ensembles\s+(.+)$/.exec(s);
  return { addr: clip(addr, 200), entwurf: clip(entwurf, 240), ensemble: ens ? clip(ens[1], 300) : null };
}

function monumentFeatures(r, kind) {
  const out = [];
  for (const f of r.features) {
    const p = f.properties ?? {};
    const polygons = geojsonPolygons(f.geometry, r.conv, kind.decimals);
    if (!polygons.length) continue;
    const bez = clip(p.bezeichnung, 160), typ = clip(p.bautyp, 120), parts = splitInfo(p.info, p.bezeichnung);
    const nk = p.kdstatus === 'NK';
    const year = /\b(1[0-9]{3}|20[0-9]{2})\b/.exec(String(p.baujahr ?? ''));
    out.push(compact({
      id: `${kind.prefix}${f.id ?? p.globalid ?? out.length}`,
      title: bez || [typ, parts.addr].filter(Boolean).join(' – ') || kind.art, polygons,
      art: kind.art, artEn: kind.artEn, cls: nk ? 'nk' : kind.cls,
      status: clip(p.kdstatus, 8),
      statusDe: nk ? 'nicht konstituierender Teil eines Ensembles' : p.kdstatus === 'KD' ? 'Denkmal (Status KD der Denkmalkartierung)' : null,
      statusEn: nk ? 'non-constituent part of an ensemble' : p.kdstatus === 'KD' ? 'monument (status KD of the monument register map)' : null,
      bezeichnung: bez, typ, datierung: clip(p.baujahr, 60), year: year ? +year[1] : null,
      addr: parts.addr, entwurf: parts.entwurf, ensemble: parts.ensemble, info: clip(p.info, 600),
      objektnr: clip(p.fisid, 20), areaM2: num(p.area) !== null ? Math.round(num(p.area)) : Math.round(polygonsAreaM2(polygons)),
    }));
  }
  return out;
}

// ---------------------------------------------------------------- development plans
// Real attribute names: hh_hh_festgestellt: geltendes_planrecht, planrecht (PDF), begruendung (PDF), feststellungsdatum;
// prosin_imverfahren: feststellung ("nein"), plan, hotlink_iv.
const httpsUrl = (v) => { const s = String(v ?? '').trim(); return /^https?:\/\/\S+$/i.test(s) ? s.slice(0, 400) : null; };

function planFeatures(r, adopted) {
  const out = [];
  for (const f of r.features) {
    const p = f.properties ?? {};
    const polygons = geojsonPolygons(f.geometry, r.conv, 5);
    if (!polygons.length) continue;
    const name = clip(adopted ? p.geltendes_planrecht : p.plan, 160);
    const datum = adopted ? dayOf(p.feststellungsdatum) : null;
    out.push(compact({
      id: `${adopted ? 'f' : 'v'}${f.id ?? out.length}`, title: name ?? 'Bebauungsplan', polygons,
      name, status: adopted ? 'festgestellt' : 'im Verfahren', statusEn: adopted ? 'adopted' : 'in procedure', cls: adopted ? 'festgestellt' : 'verfahren',
      datum, year: datum ? +datum.slice(0, 4) : null,
      url: httpsUrl(adopted ? p.planrecht : p.hotlink_iv), begruendung: adopted ? httpsUrl(p.begruendung) : null,
      areaHa: Math.round(polygonsAreaM2(polygons) / 100) / 100,
    }));
  }
  return out;
}

// ---------------------------------------------------------------- datasets
const AREA_SMALL = { z: 16, maxKm2: 1.1 };      // buildings
const AREA_WIDE = { z: 15, maxKm2: 9.5 };       // zones, monuments, plans
const wideParams = () => areaParams({ radii: ['500', '1000', '1500'], radius: '1000' });

export const datasets = keepLoopAlive([
  {
    id: 'hh.buildings',
    title: 'Hamburg: Gebäude aus dem Liegenschaftskataster (ALKIS vereinfacht)',
    nominal: 'PERIODIC',
    ttlMs: DAY, staleOkMs: 180 * DAY, persist: false,
    unit: 'm (Gebäudehöhe aus Geschosszahl × 3,2 m)',
    sourceUrl: `${API}/alkis_vereinfacht`,
    license: LICENSE, attribution: ATTR.alkis,
    params: { ...areaParams({ radii: ['250', '350', '500'], radius: '350' }), via: VIA },
    async load(ctx, p) {
      const area = resolveArea(p, AREA_SMALL);
      const r = await fetchFeatures(ctx, T.buildings, area.bbox, p.via, 8000);
      const b = alkisBuildings(r);
      const known = b.features.filter((f) => f.hSource === 'levels').length;
      const notes = [`${known} von ${b.features.length} Bauwerken mit Geschosszahl, übrige mit angenommener Darstellungshöhe (hSource = default)`];
      if (b.underground || b.parts) notes.push(`${b.underground} unterirdische Bauwerke und ${b.parts} Bauteile innerhalb der Gebäudegrundfläche ausgelassen`);
      if (b.newest) notes.push(`jüngste Fortführung im Ausschnitt ${b.newest}`);
      if (r.features.length < r.matched) notes.push(`Ausschnitt unvollständig: ${r.features.length} von ${r.matched} Objekten geladen`);
      notes.push(viaNote(r));
      return { data: { features: b.features, ...areaInfo(area) }, dataTime: r.time, count: b.features.length, note: notes.join('; ') };
    },
  },
  {
    id: 'hh.landvalues.years',
    title: 'Hamburg: vorhandene Jahrgänge der zonierten Bodenrichtwerte',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY, staleOkMs: 365 * DAY,
    sourceUrl: `${WFS}/HH_WFS_Bodenrichtwerte?SERVICE=WFS&REQUEST=GetCapabilities`,
    license: LICENSE, attribution: ATTR.brw,
    params: {},
    async load(ctx) {
      const xml = await ctx.fetchText(`${WFS}/HH_WFS_Bodenrichtwerte?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetCapabilities`, { timeoutMs: 40_000 });
      const years = [...new Set([...xml.matchAll(/lgv_brw_(?:zonen|zoniert)_(\d{4})\b/g)].map((m) => +m[1]))].sort((a, b) => a - b);
      if (!years.length) throw new Error('Bodenrichtwerte: keine Jahrgangsebenen in den Capabilities gefunden');
      const newest = years[years.length - 1];
      return {
        data: { years, newest, stichtag: stichtag(newest, null) },
        dataTime: Date.parse(`${stichtag(newest, null)}T00:00:00Z`), count: years.length,
        note: 'Jahrgänge aus den Ebenennamen des WFS; Stichtag aus dem Jahrgang abgeleitet (ab 2022: 1. Januar, bis 2020: 31. Dezember)',
      };
    },
  },
  {
    id: 'hh.landvalues',
    title: 'Hamburg: Bodenrichtwertzonen mit Wert je Nutzungsart',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY, staleOkMs: 400 * DAY, persist: false,
    unit: '€/m²',
    sourceUrl: `${WFS}/HH_WFS_Bodenrichtwerte?SERVICE=WFS&REQUEST=GetCapabilities`,
    license: LICENSE, attribution: ATTR.brw,
    params: {
      ...wideParams(),
      nutzung: { default: 'MFH', enum: Object.keys(BRW_USES) },
      jahr: { default: '', pattern: /^$|^(19|20)\d{2}$/ },         // '' = newest vintage
    },
    async load(ctx, p) {
      const area = resolveArea(p, AREA_WIDE);
      const jahr = p.jahr ? +p.jahr : (await ctx.dataset('hh.landvalues.years', {})).value.newest;
      const rows = await brwRows(ctx, bboxToUtm(area.bbox), { jahrgang: jahr, nutzung_ergaenzung: p.nutzung });
      const features = [];
      for (const r of rows) {
        const v = brwValue(r);
        if (v.brw === undefined) continue;
        const polygons = wktPolygons(r.geom_zone, utmToLonLat, 5);
        if (!polygons.length) continue;
        features.push({ id: `${v.nummer}-${v.jahrgang}`, title: `${euro(v.brw)} · ${v.nutzungCode}`, polygons, ...v, zoneM2: Math.round(polygonsAreaM2(polygons)) });
      }
      const day = stichtag(jahr, null);
      return {
        data: { features, ...areaInfo(area), jahrgang: jahr, stichtag: day, nutzung: p.nutzung, nutzungDe: BRW_USES[p.nutzung][0], nutzungEn: BRW_USES[p.nutzung][1] },
        dataTime: Date.parse(`${day}T00:00:00Z`), count: features.length,
        note: `Jahrgang ${jahr}, Nutzungsart ${p.nutzung} (${BRW_USES[p.nutzung][0]}); Stichtag ${day} aus dem Jahrgang abgeleitet (ab 2022: 1. Januar, bis 2020: 31. Dezember); Abruf über WFS 2.0 (geodienste.hamburg.de, CSV)`,
      };
    },
  },
  {
    id: 'hh.landvalue.point',
    title: 'Hamburg: Bodenrichtwerte der Zone an einem Punkt (alle Nutzungsarten, Zeitreihe der Jahrgänge)',
    nominal: 'PERIODIC',
    ttlMs: 7 * DAY, staleOkMs: 400 * DAY, persist: false,
    unit: '€/m²',
    sourceUrl: `${WFS}/HH_WFS_Bodenrichtwerte?SERVICE=WFS&REQUEST=GetCapabilities`,
    license: LICENSE, attribution: ATTR.brw,
    params: {
      lat: { type: 'number', min: 53.38, max: 53.76 },
      lon: { type: 'number', min: 9.72, max: 10.35 },
      // metres; 0 = only the zone containing the point. Many zones are narrow strips along the street front, so a point
      // inside a building often lies in none: with near > 0 the nearest zone of the newest vintage within this distance is
      // returned instead (data.match = 'nearest', data.distanceM).
      near: { type: 'number', min: 0, max: 100, default: '0' },
    },
    async load(ctx, p) {
      const lat = +(+p.lat).toFixed(6), lon = +(+p.lon).toFixed(6), near = Math.round(+p.near || 0);
      const [E, N] = lonLatToUtm(lon, lat);
      const rows = await brwRows(ctx, [Math.floor(E - 1), Math.floor(N - 1), Math.ceil(E + 1), Math.ceil(N + 1)], {});
      let hits = [], match = null, distanceM = null;
      for (const r of rows) {
        const utm = wktPolygons(r.geom_zone, null, 3);
        if (utm.length && pointInPolygons(utm, E, N)) hits.push(r);
      }
      if (hits.length) match = 'inside';
      else if (near > 0) {
        const jahr = (await ctx.dataset('hh.landvalues.years', {})).value.newest;
        const around = await brwRows(ctx, [Math.floor(E - near), Math.floor(N - near), Math.ceil(E + near), Math.ceil(N + near)], { jahrgang: jahr });
        let best = null;
        for (const r of around) {
          const d = utmDistance(wktPolygons(r.geom_zone, null, 3), E, N);
          if (d <= near && (!best || d < best.d)) best = { d, zone: String(r.richtwertnummer ?? '').slice(-5) };
        }
        if (best) {
          hits = around.filter((r) => String(r.richtwertnummer ?? '').slice(-5) === best.zone);
          match = 'nearest'; distanceM = Math.round(best.d);
        }
      }
      const years = [...new Set(hits.map((r) => num(r.jahrgang)).filter(Boolean))].sort((a, b) => a - b);
      const newest = years[years.length - 1] ?? null;
      const rank = (c) => { const i = USE_ORDER.indexOf(c); return i < 0 ? 99 : i; };
      const values = hits.filter((r) => num(r.jahrgang) === newest).map(brwValue).filter((v) => v.brw !== undefined)
        .sort((a, b) => rank(a.nutzungCode) - rank(b.nutzungCode));
      const byUse = new Map();
      for (const r of hits) {
        const v = brwValue(r);
        if (v.brw === undefined || !v.jahrgang) continue;
        if (!byUse.has(v.nutzungCode)) byUse.set(v.nutzungCode, { nutzungCode: v.nutzungCode, nutzung: v.nutzung, unit: '€/m²', points: new Map() });
        const s = byUse.get(v.nutzungCode);
        if (!s.points.has(v.jahrgang)) s.points.set(v.jahrgang, v.brw);
      }
      const series = [...byUse.values()].sort((a, b) => rank(a.nutzungCode) - rank(b.nutzungCode))
        .map((s) => ({ ...s, points: [...s.points.entries()].sort((a, b) => a[0] - b[0]) }));
      const features = [];
      const seen = new Set();
      for (const r of hits.filter((x) => num(x.jahrgang) === newest)) {
        if (seen.has(r.geom_zone)) continue;
        seen.add(r.geom_zone);
        const polygons = wktPolygons(r.geom_zone, utmToLonLat, 5);
        if (!polygons.length) continue;
        const v = brwValue(r);
        features.push(compact({
          id: `zone-${v.zone}-${newest}`, title: `Bodenrichtwertzone ${v.zone}`, polygons, zone: v.zone, jahrgang: newest, stichtag: stichtag(newest, null),
          stadtteil: v.stadtteil, bezirk: v.bezirk, plz: v.plz, zoneM2: Math.round(polygonsAreaM2(polygons)),
        }));
      }
      const day = newest ? stichtag(newest, null) : null;
      return {
        data: { point: { lat, lon }, match, distanceM, near, features, values, series, years, jahrgang: newest, stichtag: day },
        dataTime: day ? Date.parse(`${day}T00:00:00Z`) : Date.now(), count: values.length,
        note: !newest
          ? (near > 0 ? `Für diesen Punkt und im Umkreis von ${near} m liefert der Dienst keine Bodenrichtwertzone` : 'Für diesen Punkt liefert der Dienst keine Bodenrichtwertzone')
          : match === 'nearest'
            ? `Keine Zone am Punkt; nächstgelegene Zone in ≈ ${distanceM} m Abstand, Jahrgang ${newest} (Stichtag ${day}, aus dem Jahrgang abgeleitet); Abruf über WFS 2.0 (CSV)`
            : `Zone am Punkt, Jahrgang ${newest} (Stichtag ${day}, aus dem Jahrgang abgeleitet); Zeitreihe ${years[0]}–${newest} aus ${years.length} Jahrgängen; Abruf über WFS 2.0 (CSV)`,
      };
    },
  },
  {
    id: 'hh.monuments',
    title: 'Hamburg: Denkmalkartierung (Baudenkmäler, Ensembles, Gartendenkmäler)',
    nominal: 'PERIODIC',
    ttlMs: DAY, staleOkMs: 180 * DAY, persist: false,
    sourceUrl: `${API}/denkmalschutz`,
    license: LICENSE, attribution: ATTR.denkmal,
    params: { ...wideParams(), via: VIA },
    async load(ctx, p) {
      const area = resolveArea(p, AREA_WIDE);
      const features = [], rs = [], counts = [];
      for (const kind of MON_KINDS) {
        const r = await fetchFeatures(ctx, T[kind.def], area.bbox, p.via, 5000);
        const fs = monumentFeatures(r, kind);
        features.push(...fs); rs.push(r); counts.push(`${fs.length} × ${kind.art}`);
      }
      const nk = features.filter((f) => f.status === 'NK').length;
      return {
        data: { features, ...areaInfo(area) },
        dataTime: Math.min(...rs.map((r) => r.time)), count: features.length,
        note: `${counts.join(', ')}${nk ? `; davon ${nk} nicht konstituierende Ensembleteile (Status NK)` : ''}; ${viaNote(rs)}`,
      };
    },
  },
  {
    id: 'hh.bplans',
    title: 'Hamburg: Bebauungspläne (festgestellt und im Verfahren)',
    nominal: 'PERIODIC',
    ttlMs: DAY, staleOkMs: 180 * DAY, persist: false,
    sourceUrl: `${API}/bplaene`,
    license: LICENSE, attribution: ATTR.bplan,
    params: { ...wideParams(), via: VIA },
    async load(ctx, p) {
      const area = resolveArea(p, AREA_WIDE);
      const a = await fetchFeatures(ctx, T.plansAdopted, area.bbox, p.via, 3000);
      const b = await fetchFeatures(ctx, T.plansPending, area.bbox, p.via, 3000);
      const adopted = planFeatures(a, true), pending = planFeatures(b, false);
      return {
        data: { features: [...adopted, ...pending], ...areaInfo(area) },
        dataTime: Math.min(a.time, b.time), count: adopted.length + pending.length,
        note: `${adopted.length} festgestellte Pläne, ${pending.length} im Verfahren; ${viaNote([a, b])}`,
      };
    },
  },
  {
    id: 'hh.search',
    title: 'Hamburg: Suche im Transparenzportal (Datensätze und Dokumente)',
    nominal: 'PERIODIC',
    ttlMs: 6 * HOUR, staleOkMs: 30 * DAY, persist: false,
    sourceUrl: 'https://suche.transparenz.hamburg.de/',
    license: 'Katalogdaten des Transparenzportals Hamburg; Lizenz je Eintrag laut Feld „license“',
    attribution: 'Freie und Hansestadt Hamburg, Transparenzportal Hamburg',
    params: {
      q: { pattern: /^[^\u0000-\u001f]{2,200}$/ },
      rows: { default: '10', enum: ['5', '10', '20'] },
    },
    async load(ctx, p) {
      const q = p.q.trim();
      let res, via, note = null;
      try {
        res = await ckanSearch(ctx, 'https://suche.transparenz.hamburg.de', { q, rows: +p.rows, retries: 0, timeoutMs: 15_000 });
        via = 'transparenz';
      } catch (err) {
        if (err?.status === 429) throw err;
        res = await ckanSearch(ctx, 'https://www.govdata.de/ckan', { q, rows: +p.rows, fq: 'organization:transparenzportal-hamburg' });
        via = 'govdata';
        note = `Transparenzportal nicht erreichbar (${String(err?.message ?? err).slice(0, 80)}) – Treffer aus dem GovData-Katalog, gefiltert auf das Transparenzportal Hamburg`;
      }
      const page = via === 'transparenz'
        ? (pkg) => `https://suche.transparenz.hamburg.de/dataset/${encodeURIComponent(pkg.name ?? pkg.id)}`
        : (pkg) => `https://www.govdata.de/suche/daten/${encodeURIComponent(pkg.name ?? pkg.id)}`;
      const rows = res.packages.map((pkg) => ckanRow(pkg, page));
      const notes = [`${res.count} Treffer im Katalog, Stand des Katalogs zum Abrufzeitpunkt`];
      if (note) notes.push(note);
      return { data: { rows, total: res.count, q, portal: via }, dataTime: Date.now(), count: rows.length, note: notes.join('; ') };
    },
  },
]);

// ---------------------------------------------------------------- layers
const BRW_STOPS = [[250, '#440154'], [600, '#46327e'], [1200, '#365c8d'], [2500, '#277f8e'], [5000, '#1fa187'], [10000, '#4ac16d'], [20000, '#a0da39'], [40000, '#fde725']];
const MON_COLORS = { gebaeude: '#e5534b', ensemble: '#f0883e', garten: '#3fb950', nk: '#8b949e' };
const PLAN_COLORS = { festgestellt: '#4c8dff', verfahren: '#e5534b' };
const RADIUS_WIDE = { key: 'radius', de: 'Umkreis', en: 'Radius', type: 'select', param: true, default: '1000',
  choices: [{ v: '500', de: '500 m', en: '500 m' }, { v: '1000', de: '1 km', en: '1 km' }, { v: '1500', de: '1,5 km', en: '1.5 km' }] };
const SRC_DE = (who) => ` Quelle: ${who}, Datenlizenz Deutschland – Namensnennung – Version 2.0.`;
const SRC_EN = (who) => ` Source: ${who}, Data licence Germany – attribution – version 2.0.`;

export const layers = [
  {
    id: 'hh-alkis-gebaeude-3d', cat: 'realestate',
    title: { de: 'Hamburg: Gebäude 3D (Liegenschaftskataster)', en: 'Hamburg: buildings 3D (cadastre)' },
    desc: {
      de: 'Amtliche Gebäudeumrisse aus dem Hamburger Liegenschaftskataster (ALKIS vereinfacht) im Umkreis von 250–500 m um die Bildmitte, als Blöcke extrudiert und nach Gebäudefunktion eingefärbt. Höhe: Zahl der oberirdischen Geschosse × 3,2 m – eine Schätzung aus der Geschosszahl, keine gemessene Höhe; Kirchen, Hallen und Türme erscheinen dadurch zu niedrig. Ohne Geschosszahl gilt eine Annahme (1–2 Geschosse, im Inspektor als „default“ gekennzeichnet). Unterirdische Bauwerke und Bauteile innerhalb der Gebäudegrundfläche (Arkaden, Durchfahrten) sind ausgelassen. Der Datensatz enthält keine Eigentümerangaben; bei Gebäuden mit Wohnnutzung zeigt ATLAS weder Namen noch Adresse. Baujahr, Bauweise und Dachform führt die Quelle nicht.' + SRC_DE(ATTR.alkis),
      en: 'Official building footprints from the Hamburg real-estate cadastre (simplified ALKIS) within 250–500 m of the view centre, extruded as blocks and coloured by building function. Height: number of storeys above ground × 3.2 m – an estimate from the storey count, not a measured height; churches, halls and towers therefore appear too low. Without a storey count an assumption applies (1–2 storeys, marked "default" in the inspector). Underground structures and building parts inside the footprint (arcades, passages) are left out. The dataset contains no owner information; for buildings with dwellings ATLAS shows neither name nor address. Year of construction, construction type and roof shape are not part of the source.' + SRC_EN(ATTR.alkis),
    },
    kind: 'custom', custom: 'buildings',
    dataset: 'hh.buildings', follow: 'camera', maxZoomKm: 6, followStep: 200,
    params: { lat: 53.55, lon: 9.99, radius: '350' },      // lat/lon are placeholders: the client inserts the camera centre
    options: [
      { key: 'radius', de: 'Umkreis', en: 'Radius', type: 'select', param: true, default: '350',
        choices: [{ v: '250', de: '250 m', en: '250 m' }, { v: '350', de: '350 m', en: '350 m' }, { v: '500', de: '500 m', en: '500 m' }] },
    ],
    style: buildingStyle(),
    legend: buildingLegend(),
    fields: [
      { key: 'name', de: 'Gebäudename', en: 'Building name', fmt: 'text' },
      { key: 'funktion', de: 'Gebäudefunktion laut Kataster', en: 'Building function (cadastre, German)', fmt: 'text' },
      { key: 'art', de: 'Objektart', en: 'Object type (German)', fmt: 'text' },
      { key: 'levels', de: 'Oberirdische Geschosse', en: 'Storeys above ground', fmt: 'int' },
      { key: 'h', de: 'Höhe aus Geschosszahl × 3,2 m (Schätzung)', en: 'Height from storeys × 3.2 m (estimate)', unit: 'm', fmt: '0.0' },
      { key: 'height', de: 'Darstellungshöhe', en: 'Rendered height', unit: 'm', fmt: '0.0' },
      { key: 'hSource', de: 'Herkunft der Höhe (levels = aus Geschossen, default = Annahme)', en: 'Height source (levels = from storeys, default = assumption)', fmt: 'text' },
      { key: 'areaM2', de: 'Grundfläche (aus Umriss berechnet)', en: 'Footprint area (computed from outline)', unit: 'm²', fmt: 'int' },
      { key: 'addr', de: 'Lagebezeichnung (Gebäudeadresse)', en: 'Building address', fmt: 'text' },
      { key: 'updated', de: 'Letzte Fortführung im Kataster', en: 'Last cadastre update', fmt: 'date' },
      { key: 'gfk', de: 'Funktionsschlüssel (ALKIS)', en: 'Function code (ALKIS)', fmt: 'text' },
      { key: 'id', de: 'Objektkennung (ALKIS)', en: 'Object identifier (ALKIS)', fmt: 'text' },
    ],
    titleField: 'title',
    defaultOn: false,
  },
  {
    id: 'hh-bodenrichtwerte', cat: 'realestate',
    title: { de: 'Hamburg: Bodenrichtwerte (Zonen mit Wert)', en: 'Hamburg: standard land values (zones with value)' },
    desc: {
      de: 'Bodenrichtwertzonen des Gutachterausschusses für Grundstückswerte in Hamburg im Umkreis der Bildmitte, eingefärbt nach Bodenrichtwert in €/m² für die gewählte Nutzungsart (neuester Jahrgang). Der Wert gilt für das in der Zone beschriebene Richtwertgrundstück (bei Geschossbauten mit der angegebenen wertrelevanten Geschossflächenzahl, bei Einfamilienhäusern mit der angegebenen Grundstücksfläche) und ist kein Verkehrswert eines einzelnen Grundstücks. Stichtag: 1. Januar des Jahrgangs (bis Jahrgang 2020: 31. Dezember) – aus dem Jahrgang abgeleitet. Zeitreihe und alle Nutzungsarten einer Zone liefert der Datensatz hh.landvalue.point.' + SRC_DE(ATTR.brw),
      en: 'Standard land value zones of the Hamburg expert committee for property values around the view centre, coloured by standard land value in €/m² for the selected type of use (latest vintage). The value refers to the reference plot described for the zone (for multi-storey buildings with the stated value-relevant floor-space index, for single-family houses with the stated plot size) and is not the market value of an individual plot. Valuation date: 1 January of the vintage (up to vintage 2020: 31 December) – derived from the vintage. Time series and all use types of a zone are available from dataset hh.landvalue.point.' + SRC_EN(ATTR.brw),
    },
    kind: 'polygons', dataset: 'hh.landvalues', follow: 'camera', maxZoomKm: 15,
    params: { lat: 53.55, lon: 9.99, radius: '1000', nutzung: 'MFH' },
    options: [
      { key: 'nutzung', de: 'Nutzungsart', en: 'Type of use', type: 'select', param: true, default: 'MFH',
        choices: Object.entries(BRW_USES).map(([v, [de, en]]) => ({ v, de, en })) },
      RADIUS_WIDE,
    ],
    style: { fill: { field: 'brw', stops: BRW_STOPS }, fillOpacity: 0.45, stroke: '#0d1117', strokeWidth: 1 },
    legend: { type: 'ramp', title: { de: 'Bodenrichtwert', en: 'Standard land value' }, unit: '€/m²', stops: BRW_STOPS },
    fields: [
      { key: 'brw', de: 'Bodenrichtwert', en: 'Standard land value', unit: '€/m²', fmt: '0.00' },
      { key: 'nutzung', de: 'Nutzungsart', en: 'Type of use (German)', fmt: 'text' },
      { key: 'jahrgang', de: 'Jahrgang', en: 'Vintage', fmt: 'text' },
      { key: 'stichtag', de: 'Stichtag (aus Jahrgang abgeleitet)', en: 'Valuation date (derived from vintage)', fmt: 'date' },
      { key: 'norm', de: 'Normierter Bodenrichtwert', en: 'Normalised standard land value', unit: '€/m²', fmt: '0.00' },
      { key: 'wgfz', de: 'Wertrelevante Geschossflächenzahl des Richtwertgrundstücks', en: 'Value-relevant floor-space index of the reference plot', fmt: '0.00' },
      { key: 'flaeche', de: 'Fläche des Richtwertgrundstücks', en: 'Size of the reference plot', unit: 'm²', fmt: 'int' },
      { key: 'anbauart', de: 'Bauweise / Anbauart', en: 'Building type (German)', fmt: 'text' },
      { key: 'entwicklung', de: 'Entwicklungszustand', en: 'Development status (German)', fmt: 'text' },
      { key: 'beitrag', de: 'Beitragszustand', en: 'Contribution status (German)', fmt: 'text' },
      { key: 'sanierung', de: 'Sanierungs-/Entwicklungszusatz', en: 'Redevelopment note', fmt: 'text' },
      { key: 'bemerkung', de: 'Bemerkung', en: 'Remark', fmt: 'text' },
      { key: 'zone', de: 'Zonennummer', en: 'Zone number', fmt: 'text' },
      { key: 'nummer', de: 'Richtwertnummer', en: 'Value number', fmt: 'text' },
      { key: 'zoneM2', de: 'Zonenfläche (aus Umriss berechnet)', en: 'Zone area (computed from outline)', unit: 'm²', fmt: 'int' },
      { key: 'lage', de: 'Lage des Richtwertgrundstücks (Straße)', en: 'Location of the reference plot (street)', fmt: 'text' },
      { key: 'stadtteil', de: 'Stadtteil', en: 'Quarter', fmt: 'text' },
      { key: 'bezirk', de: 'Bezirk', en: 'Borough', fmt: 'text' },
      { key: 'plz', de: 'Postleitzahl', en: 'Postcode', fmt: 'text' },
    ],
    titleField: 'title',
    defaultOn: false,
  },
  {
    id: 'hh-denkmaeler', cat: 'realestate',
    title: { de: 'Hamburg: Denkmäler (mit Sachangaben)', en: 'Hamburg: monuments (with details)' },
    desc: {
      de: 'Flächen der Hamburger Denkmalkartierung im Umkreis der Bildmitte: Baudenkmäler (Gebäude, Brücken, bauliche Anlagen), Ensembles und Gartendenkmäler, jeweils mit Bezeichnung, Bautyp, Datierung, Lage, Entwurfsverfasser und Objektnummer laut Denkmalliste. Grau: nicht konstituierende Teile eines Ensembles (Status NK). Veränderungen an Denkmälern sind genehmigungspflichtig; maßgeblich ist die amtliche Denkmalliste. Nicht enthalten: symbolhaft kartierte Objekte, Gewässer, unterirdische Denkmäler, Grenzsteine.' + SRC_DE(`${ATTR.denkmal} (Denkmalkartierung)`),
      en: 'Areas of the Hamburg monument register map around the view centre: listed buildings and structures, ensembles and garden monuments, each with name, building type, dating, location, designer and object number as in the monument list. Grey: non-constituent parts of an ensemble (status NK). Alterations to monuments require a permit; the official monument list is authoritative. Not included: objects mapped as symbols, water bodies, underground monuments, boundary stones.' + SRC_EN(`${ATTR.denkmal} (monument register map)`),
    },
    kind: 'polygons', dataset: 'hh.monuments', follow: 'camera', maxZoomKm: 15,
    params: { lat: 53.55, lon: 9.99, radius: '1000' },
    options: [RADIUS_WIDE],
    style: { fill: { field: 'cls', map: MON_COLORS, default: '#8b949e' }, fillOpacity: 0.5, stroke: '#0d1117', strokeWidth: 1 },
    legend: { type: 'classes', title: { de: 'Denkmalart', en: 'Type of monument' }, items: [
      { color: MON_COLORS.gebaeude, de: 'Baudenkmal', en: 'Listed building or structure' },
      { color: MON_COLORS.ensemble, de: 'Ensemble', en: 'Ensemble' },
      { color: MON_COLORS.garten, de: 'Gartendenkmal', en: 'Garden monument' },
      { color: MON_COLORS.nk, de: 'nicht konstituierender Ensembleteil', en: 'Non-constituent part of an ensemble' },
    ] },
    fields: [
      { key: 'bezeichnung', de: 'Bezeichnung', en: 'Name', fmt: 'text' },
      { key: 'art', de: 'Denkmalart', en: 'Type of monument (German)', fmt: 'text' },
      { key: 'typ', de: 'Bautyp', en: 'Building type (German)', fmt: 'text' },
      { key: 'datierung', de: 'Datierung', en: 'Dating', fmt: 'text' },
      { key: 'addr', de: 'Lage laut Denkmalliste', en: 'Location as in the monument list', fmt: 'text' },
      { key: 'entwurf', de: 'Entwurf (Architekt/in)', en: 'Design (architect)', fmt: 'text' },
      { key: 'statusDe', de: 'Status', en: 'Status (German)', fmt: 'text' },
      { key: 'ensemble', de: 'Teil des Ensembles', en: 'Part of ensemble', fmt: 'text' },
      { key: 'info', de: 'Kurzbeschreibung laut Denkmalkartierung', en: 'Short description (register map)', fmt: 'text' },
      { key: 'objektnr', de: 'Objektnummer (Denkmalliste)', en: 'Object number (monument list)', fmt: 'text' },
      { key: 'areaM2', de: 'Fläche', en: 'Area', unit: 'm²', fmt: 'int' },
    ],
    titleField: 'title',
    defaultOn: false,
  },
  {
    id: 'hh-bebauungsplaene', cat: 'realestate',
    title: { de: 'Hamburg: Bebauungspläne (mit Plandokument)', en: 'Hamburg: development plans (with plan document)' },
    desc: {
      de: 'Geltungsbereiche der Hamburger Bebauungspläne im Umkreis der Bildmitte: festgestellte Pläne mit Feststellungsdatum und Verweis auf Planzeichnung und Begründung (PDF) sowie Pläne im Verfahren mit Verweis auf die Verfahrensseite. Die Flächen überlagern sich, weil ältere Pläne (auch Teilbebauungs- und Durchführungspläne) durch neuere teilweise ersetzt werden; welches Planrecht im Einzelfall gilt, ergibt sich aus den Plandokumenten.' + SRC_DE(ATTR.bplan),
      en: 'Plan areas of the Hamburg binding development plans around the view centre: adopted plans with adoption date and links to plan drawing and explanatory statement (PDF), and plans in procedure with a link to the procedure page. Areas overlap because older plans are partly replaced by newer ones; which planning law applies in a specific case follows from the plan documents.' + SRC_EN(ATTR.bplan),
    },
    kind: 'polygons', dataset: 'hh.bplans', follow: 'camera', maxZoomKm: 15,
    params: { lat: 53.55, lon: 9.99, radius: '1000' },
    options: [RADIUS_WIDE],
    style: { fill: { field: 'cls', map: PLAN_COLORS, default: '#8b949e' }, fillOpacity: 0.18, stroke: '#c9d1d9', strokeWidth: 1 },
    legend: { type: 'classes', title: { de: 'Planstand', en: 'Plan status' }, items: [
      { color: PLAN_COLORS.festgestellt, de: 'festgestellt', en: 'adopted' },
      { color: PLAN_COLORS.verfahren, de: 'im Verfahren', en: 'in procedure' },
    ] },
    fields: [
      { key: 'name', de: 'Planbezeichnung', en: 'Plan name', fmt: 'text' },
      { key: 'status', de: 'Planstand', en: 'Plan status (German)', fmt: 'text' },
      { key: 'datum', de: 'Feststellungsdatum', en: 'Adoption date', fmt: 'date' },
      { key: 'url', de: 'Plandokument / Verfahrensseite', en: 'Plan document / procedure page', fmt: 'url' },
      { key: 'begruendung', de: 'Begründung (PDF)', en: 'Explanatory statement (PDF)', fmt: 'url' },
      { key: 'areaHa', de: 'Fläche (aus Umriss berechnet)', en: 'Area (computed from outline)', unit: 'ha', fmt: '0.00' },
    ],
    titleField: 'title', linkField: 'url',
    defaultOn: false,
  },
];
