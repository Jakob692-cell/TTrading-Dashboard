// CelesTrak — public GP (general perturbations) orbital elements for SGP4 propagation.
// Etiquette: data changes at most every 2 hours; CelesTrak answers 403 when the same group is re-requested
// earlier. We therefore cache every group for 2.5 h (persisted) and treat that 403 as "unchanged".
import { UpstreamError } from '../lib/fetcher.mjs';

export const source = {
  id: 'celestrak',
  name: 'CelesTrak (Dr. T.S. Kelso) — GP-Bahnelemente',
  homepage: 'https://celestrak.org/NORAD/elements/',
  license: 'Frei nutzbar; Daten stammen vom 18th/19th Space Defense Squadron (space-track.org)',
  categories: ['space'],
  auth: 'none',
  spatial: 'Bahnelemente (global, Orbit)',
  temporal: 'Elementsätze, Positionen per SGP4 sekundengenau berechnet',
  update: 'alle 2 Stunden',
  history: 'nur aktuelle Elemente',
  limits: 'jede Gruppe höchstens alle 2 Stunden abrufen (sonst HTTP 403)',
  reliability: 'hoch; Positionsgenauigkeit ~1 km bei frischen Elementen, nimmt mit Elementalter ab',
};

export const GROUPS = {
  stations: 'Raumstationen', active: 'Alle aktiven Satelliten', visual: 'Hellste Objekte', 'last-30-days': 'Starts der letzten 30 Tage',
  starlink: 'Starlink', oneweb: 'OneWeb', kuiper: 'Kuiper', 'gps-ops': 'GPS', 'glo-ops': 'GLONASS', galileo: 'Galileo', beidou: 'BeiDou',
  weather: 'Wettersatelliten', noaa: 'NOAA', goes: 'GOES', resource: 'Erdbeobachtung', sarsat: 'Such- und Rettung (SARSAT)',
  science: 'Wissenschaft', geodetic: 'Geodäsie', geo: 'Geostationär aktiv', iridium: 'Iridium', 'iridium-NEXT': 'Iridium NEXT',
  amateur: 'Amateurfunk', cubesat: 'CubeSats', military: 'Militärisch (öffentlich katalogisiert)', radar: 'Radar-Kalibrierung',
  'cosmos-1408-debris': 'Trümmer Kosmos 1408', 'fengyun-1c-debris': 'Trümmer Fengyun-1C', 'iridium-33-debris': 'Trümmer Iridium 33',
  'cosmos-2251-debris': 'Trümmer Kosmos 2251',
};

export const FIELDS = ['name', 'norad', 'intl', 'epoch', 'n', 'e', 'i', 'raan', 'argp', 'ma', 'bstar', 'ndot', 'nddot', 'rev'];

export const datasets = [
  {
    id: 'celestrak.gp',
    title: 'Satelliten-Bahnelemente',
    nominal: 'PERIODIC',
    ttlMs: 2.5 * 3600e3,
    staleOkMs: 21 * 24 * 3600e3,
    softWaitMs: 2500,
    params: { group: { default: 'stations', enum: Object.keys(GROUPS) } },
    async load(ctx, p, prev) {
      let j;
      try {
        j = await ctx.fetchJson(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${encodeURIComponent(p.group)}&FORMAT=json`, { timeoutMs: 60_000, retries: 0 });
      } catch (e) {
        // "GP data has not updated since your last successful download" → keep what we have
        if (e instanceof UpstreamError && e.status === 403 && prev) return { data: prev, dataTime: newestEpoch(prev), count: prev.rows.length, note: 'CelesTrak: unverändert seit letztem Abruf' };
        if (e instanceof UpstreamError && e.status === 403) throw new UpstreamError('CelesTrak liefert diese Gruppe erst nach Ablauf des 2-Stunden-Fensters erneut (HTTP 403)', e);
        throw e;
      }
      if (!Array.isArray(j)) throw new Error('unexpected CelesTrak response');
      const rows = [];
      for (const o of j) {
        if (!o.MEAN_MOTION || !o.EPOCH) continue;
        rows.push([
          o.OBJECT_NAME, o.NORAD_CAT_ID, o.OBJECT_ID, o.EPOCH, o.MEAN_MOTION, o.ECCENTRICITY, o.INCLINATION,
          o.RA_OF_ASC_NODE, o.ARG_OF_PERICENTER, o.MEAN_ANOMALY, o.BSTAR ?? 0, o.MEAN_MOTION_DOT ?? 0, o.MEAN_MOTION_DDOT ?? 0, o.REV_AT_EPOCH ?? 0,
        ]);
      }
      const data = { fields: FIELDS, rows, group: p.group };
      return { data, dataTime: newestEpoch(data), count: rows.length };
    },
  },
];

function newestEpoch(data) {
  let t = 0;
  for (const r of data.rows) { const e = Date.parse(r[3] + 'Z'); if (e > t) t = e; }
  return t || null;
}

export const layers = [{
  id: 'satellites', cat: 'space',
  title: { de: 'Satelliten (berechnete Echtzeit-Positionen)', en: 'Satellites (computed real-time positions)' },
  desc: {
    de: 'Positionen werden im Browser mit dem Bahnmodell SGP4 aus den von CelesTrak veröffentlichten Bahnelementen (Quelle: 18th Space Defense Squadron) berechnet. Die Elemente sind echt und datiert; die Position ist eine Modellrechnung, deren Genauigkeit mit dem Alter der Elemente abnimmt (typisch wenige Kilometer). Auswahl zeigt die Bahn eines Umlaufs.',
    en: 'Positions are computed in the browser with the SGP4 orbit model from orbital elements published by CelesTrak (source: 18th Space Defense Squadron). The elements are real and dated; the position is a model computation whose accuracy degrades with element age (typically a few kilometres). Selecting an object shows one orbit.',
  },
  kind: 'custom', custom: 'satellites', dataset: 'celestrak.gp', defaultOn: false,
  options: [{
    key: 'group', de: 'Objektgruppe', en: 'Object group', type: 'select', param: true, default: 'visual',
    choices: [
      { v: 'stations', de: 'Raumstationen', en: 'Space stations' }, { v: 'visual', de: 'Hellste Objekte', en: 'Brightest objects' }, { v: 'last-30-days', de: 'Starts der letzten 30 Tage', en: 'Launches of the last 30 days' },
      { v: 'weather', de: 'Wettersatelliten', en: 'Weather satellites' }, { v: 'resource', de: 'Erdbeobachtung', en: 'Earth observation' }, { v: 'science', de: 'Wissenschaft', en: 'Science' },
      { v: 'gps-ops', de: 'GPS', en: 'GPS' }, { v: 'galileo', de: 'Galileo', en: 'Galileo' }, { v: 'glo-ops', de: 'GLONASS', en: 'GLONASS' }, { v: 'beidou', de: 'BeiDou', en: 'BeiDou' },
      { v: 'geo', de: 'Geostationär (aktiv)', en: 'Geostationary (active)' }, { v: 'starlink', de: 'Starlink', en: 'Starlink' }, { v: 'oneweb', de: 'OneWeb', en: 'OneWeb' }, { v: 'iridium-NEXT', de: 'Iridium NEXT', en: 'Iridium NEXT' },
      { v: 'active', de: 'Alle aktiven Satelliten', en: 'All active satellites' },
      { v: 'cosmos-1408-debris', de: 'Trümmer Kosmos 1408', en: 'Cosmos 1408 debris' }, { v: 'fengyun-1c-debris', de: 'Trümmer Fengyun-1C', en: 'Fengyun-1C debris' },
    ],
  }],
  style: {},
  legend: { type: 'classes', title: { de: 'Bahnhöhe', en: 'Orbit altitude' }, items: [{ color: '#39c5cf', de: 'LEO (< 2.000 km)', en: 'LEO (< 2,000 km)' }, { color: '#ffb020', de: 'MEO (2.000–30.000 km)', en: 'MEO (2,000–30,000 km)' }, { color: '#ff6b5a', de: 'GEO-Gürtel (≈ 35.786 km)', en: 'GEO belt (≈ 35,786 km)' }, { color: '#b48cff', de: 'höher / hochelliptisch', en: 'higher / highly elliptical' }] },
  fields: [
    { key: 'norad', de: 'NORAD-Katalognummer', en: 'NORAD catalogue number', fmt: 'text' },
    { key: 'intl', de: 'Internationale Bezeichnung', en: 'International designator', fmt: 'text' },
    { key: 'altKm', de: 'Höhe (berechnet)', en: 'Altitude (computed)', unit: 'km', fmt: '0.0' },
    { key: 'speedKms', de: 'Geschwindigkeit relativ zur Erde (berechnet)', en: 'Speed relative to Earth (computed)', unit: 'km/s', fmt: '0.00' },
    { key: 'periodMin', de: 'Umlaufzeit', en: 'Orbital period', unit: 'min', fmt: '0.0' },
    { key: 'inclination', de: 'Bahnneigung', en: 'Inclination', unit: '°', fmt: '0.00' },
    { key: 'eccentricity', de: 'Exzentrizität', en: 'Eccentricity', fmt: '0.000' },
    { key: 'revsPerDay', de: 'Umläufe pro Tag', en: 'Revolutions per day', fmt: '0.00' },
    { key: 'epoch', de: 'Stand der Bahnelemente (Epoche)', en: 'Element set epoch', fmt: 'datetime' },
  ],
  titleField: 'title', linkField: 'url',
}];
