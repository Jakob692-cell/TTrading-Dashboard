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
