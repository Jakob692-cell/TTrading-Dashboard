// Open-Meteo — weather models (current/forecast), CAMS air quality, wave models, ERA5 archive, GloFAS, geocoding.
// All values are MODEL output (no station measurements). Free API: non-commercial use only, CC BY 4.0.
// Call accounting (verified live 2026-12-20 via X-RateLimit-Cost): every coordinate of a multi-location
// request counts as one call; >10 variables or >14 days multiply the cost. Loaders are planned accordingly.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const source = {
  id: 'openmeteo',
  name: 'Open-Meteo (Wettermodelle, CAMS-Luftqualität, Wellenmodelle, ERA5, GloFAS)',
  homepage: 'https://open-meteo.com/en/docs',
  license: 'CC BY 4.0 (Open-Meteo.com); kostenlose API nur für nicht-kommerzielle Nutzung (open-meteo.com/en/terms)',
  attribution: 'Weather data by Open-Meteo.com (CC BY 4.0) · Luftqualität: CAMS (Copernicus/ECMWF) · Klimahistorie: ERA5 (Copernicus C3S/ECMWF) · Abfluss: GloFAS (Copernicus EMS) · Ortssuche: GeoNames',
  categories: ['weather', 'environment', 'natural'],
  auth: 'none',
  spatial: 'Modellgitter 1–25 km (Wetter, je nach Region), CAMS 11 km Europa / 45 km global, Wellenmodelle 5–50 km, ERA5 0,25°, GloFAS 0,05°',
  temporal: '15 Minuten bis 1 Stunde (Modellzeitschritte), Archiv täglich',
  update: 'Wettermodelle stündlich bis 6-stündlich, CAMS 1–2× täglich, ERA5 mit ca. 5 Tagen Verzug',
  history: 'Vorhersage 7–16 Tage; ERA5-Archiv ab 1940',
  limits: 'Freie Nutzung: < 10.000 Aufrufe/Tag, 5.000/Stunde, 600/Minute, 300.000/Monat je IP (beobachtet: getrennte Zähler je API-Host). '
    + 'Gewichtete Zählung: jede Koordinate = 1 Aufruf, > 10 Variablen bzw. > 14 Tage zählen anteilig mehrfach. '
    + 'ATLAS-Planung: Städtewetter 250 Orte × max. 24/Tag = 6.000; Luftqualität Städte 250 × 8/Tag = 2.000; Seegang ca. 400 Punkte × 8/Tag = 3.200; '
    + 'Standortwetter ca. 3 je Abruf; Klimahistorie 1950–heute ca. 2.000 je neuem Ort (30 Tage Cache, Raster 0,25°).',
  reliability: 'mittel bis hoch (Modellwerte amtlicher Wetterdienste, keine Messung; lokale Abweichungen möglich)',
  hosts: {
    'api.open-meteo.com': { minIntervalMs: 1000, concurrency: 1 },
    'air-quality-api.open-meteo.com': { minIntervalMs: 1000, concurrency: 1 },
    'marine-api.open-meteo.com': { minIntervalMs: 1500, concurrency: 1 },
    'archive-api.open-meteo.com': { minIntervalMs: 3000, concurrency: 1 },
    'flood-api.open-meteo.com': { minIntervalMs: 1000, concurrency: 1 },
    'geocoding-api.open-meteo.com': { minIntervalMs: 250, concurrency: 2 },
  },
};

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(HERE, '../../web/public/data');
const FC = 'https://api.open-meteo.com/v1/forecast';
const AQ = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const MARINE = 'https://marine-api.open-meteo.com/v1/marine';

/** WMO weather interpretation codes as used by Open-Meteo → [de, en] */
const WMO = {
  0: ['Klar', 'Clear sky'], 1: ['Überwiegend klar', 'Mainly clear'], 2: ['Teilweise bewölkt', 'Partly cloudy'], 3: ['Bedeckt', 'Overcast'],
  45: ['Nebel', 'Fog'], 48: ['Nebel mit Reifablagerung', 'Depositing rime fog'],
  51: ['Leichter Nieselregen', 'Light drizzle'], 53: ['Mäßiger Nieselregen', 'Moderate drizzle'], 55: ['Starker Nieselregen', 'Dense drizzle'],
  56: ['Leichter gefrierender Nieselregen', 'Light freezing drizzle'], 57: ['Starker gefrierender Nieselregen', 'Dense freezing drizzle'],
  61: ['Leichter Regen', 'Slight rain'], 63: ['Mäßiger Regen', 'Moderate rain'], 65: ['Starker Regen', 'Heavy rain'],
  66: ['Leichter gefrierender Regen', 'Light freezing rain'], 67: ['Starker gefrierender Regen', 'Heavy freezing rain'],
  71: ['Leichter Schneefall', 'Slight snowfall'], 73: ['Mäßiger Schneefall', 'Moderate snowfall'], 75: ['Starker Schneefall', 'Heavy snowfall'],
  77: ['Schneegriesel', 'Snow grains'],
  80: ['Leichte Regenschauer', 'Slight rain showers'], 81: ['Mäßige Regenschauer', 'Moderate rain showers'], 82: ['Heftige Regenschauer', 'Violent rain showers'],
  85: ['Leichte Schneeschauer', 'Slight snow showers'], 86: ['Starke Schneeschauer', 'Heavy snow showers'],
  95: ['Gewitter', 'Thunderstorm'], 96: ['Gewitter mit leichtem Hagel', 'Thunderstorm with slight hail'], 99: ['Gewitter mit starkem Hagel', 'Thunderstorm with heavy hail'],
};
/** European Air Quality Index classes (upper bounds as documented by Open-Meteo/EEA) */
const EAQI = [[20, 'gut', 'good'], [40, 'ordentlich', 'fair'], [60, 'mäßig', 'moderate'], [80, 'schlecht', 'poor'], [100, 'sehr schlecht', 'very poor'], [Infinity, 'extrem schlecht', 'extremely poor']];
const aqiClass = (v) => (v == null ? null : EAQI.findIndex((c) => v <= c[0]) + 1);

const r = (v, d = 1) => (v === null || v === undefined || !Number.isFinite(+v) ? null : +(+v).toFixed(d));
const localDate = (sec, off) => new Date((sec + off) * 1000).toISOString().slice(0, 10);

// ---------- static reference data of the project (Natural Earth, read at runtime) ----------
const N_LARGEST = 35; // largest non-capital cities added to the capitals
let CITIES = null, COUNTRIES = null, LAND = null;

/** all national capitals + the N_LARGEST most populous other cities from web/public/data/places.json */
function cityList() {
  if (CITIES) return CITIES;
  const j = JSON.parse(readFileSync(path.join(DATA_DIR, 'places.json'), 'utf8'));
  const ix = Object.fromEntries(j.fields.map((f, i) => [f, i]));
  for (const k of ['name', 'lon', 'lat', 'pop', 'capital', 'adm0']) if (ix[k] === undefined) throw new Error(`places.json: Feld "${k}" fehlt`);
  const rows = j.rows.filter((x) => Number.isFinite(x[ix.lon]) && Number.isFinite(x[ix.lat]));
  const caps = rows.filter((x) => x[ix.capital] === 1);
  const big = rows.filter((x) => x[ix.capital] !== 1).sort((a, b) => b[ix.pop] - a[ix.pop]).slice(0, N_LARGEST);
  const seen = new Set();
  CITIES = [...caps, ...big].map((x) => ({
    id: x[ix.wikidata] || `${x[ix.adm0]}-${x[ix.name]}`,
    name: x[ix.name], title: x[ix.nameDe] || x[ix.name],
    lon: +(+x[ix.lon]).toFixed(2), lat: +(+x[ix.lat]).toFixed(2),
    pop: x[ix.pop] || null, capital: x[ix.capital] === 1 ? 1 : 0, iso3: x[ix.adm0] || null,
  })).filter((c) => (seen.has(c.id) ? false : seen.add(c.id)));
  return CITIES;
}

function countries() {
  if (!COUNTRIES) COUNTRIES = JSON.parse(readFileSync(path.join(DATA_DIR, 'countries.json'), 'utf8')).features;
  return COUNTRIES;
}
const iso2to3 = (cc) => countries().find((f) => f.properties.iso2 === cc)?.properties.iso3 ?? null;

function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** land test against the Natural Earth country polygons shipped with ATLAS (keeps land points out of marine requests) */
function isLand(lon, lat) {
  if (!LAND) {
    LAND = [];
    for (const f of countries()) {
      const g = f.geometry; if (!g) continue;
      for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
        let w = 180, e = -180, s = 90, n = -90;
        for (const [x, y] of poly[0]) { if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y; }
        LAND.push({ w, e, s, n, rings: poly });
      }
    }
  }
  for (const p of LAND) {
    if (lon < p.w || lon > p.e || lat < p.s || lat > p.n) continue;
    if (inRing(lon, lat, p.rings[0]) && !p.rings.slice(1).some((h) => inRing(lon, lat, h))) return true;
  }
  return false;
}
/** coarse ocean point grid (step degrees), land points removed */
function oceanGrid(step) {
  const pts = [];
  for (let lat = 80; lat >= -70; lat -= step) for (let lon = -180; lon < 180; lon += step) if (!isLand(lon, lat)) pts.push({ lon, lat });
  return pts;
}

// ---------- request helpers ----------
/** multi-coordinate request in blocks; returns the per-location answers in input order and the API cost reported by the server */
async function multi(ctx, base, pts, query, { chunk = 100, timeoutMs = 45_000 } = {}) {
  const list = new Array(pts.length);
  let cost = 0, costKnown = true;
  const keep = setInterval(() => {}, 1000); // the fetcher's pacing timers are unref'd – keep the process alive between blocks
  try {
    for (let i = 0; i < pts.length; i += chunk) {
      const part = pts.slice(i, i + chunk);
      const url = `${base}?latitude=${part.map((p) => p.lat).join(',')}&longitude=${part.map((p) => p.lon).join(',')}&${query}`;
      const res = await ctx.fetchUp(url, { timeoutMs, retries: 0 });
      const c = Number(res.headers.get('x-ratelimit-cost'));
      if (Number.isFinite(c) && c > 0) cost += c; else costKnown = false;
      const arr = Array.isArray(res.data) ? res.data : [res.data];
      if (arr.length !== part.length) throw new Error(`Open-Meteo: ${arr.length} Antworten für ${part.length} Koordinaten`);
      for (let k = 0; k < arr.length; k++) list[i + k] = arr[k];
    }
  } finally { clearInterval(keep); }
  return { list, cost: costKnown ? cost : null };
}
async function single(ctx, url, timeoutMs = 30_000) {
  const res = await ctx.fetchUp(url, { timeoutMs, retries: 0 });
  const c = Number(res.headers.get('x-ratelimit-cost'));
  return { j: res.data, cost: Number.isFinite(c) && c > 0 ? c : null };
}
const costNote = (c) => (c == null ? '' : ` API-Kosten dieses Abrufs: ${c} Aufrufe.`);
const LATLON = { lat: { type: 'number', min: -90, max: 90, round: 0.05 }, lon: { type: 'number', min: -180, max: 180, round: 0.05 } };
const fx = (v, d = 2) => +(+v).toFixed(d);

/** next n hourly steps starting at the current hour → index range */
function hourWindow(times, n) {
  const nowH = Math.floor(Date.now() / 3600e3) * 3600;
  let i0 = times.findIndex((t) => t >= nowH);
  if (i0 < 0) i0 = Math.max(0, times.length - n);
  return [i0, Math.min(times.length, i0 + n)];
}
const place = (j, lat, lon) => ({ lat, lon, gridLat: r(j.latitude, 3), gridLon: r(j.longitude, 3), elevation: r(j.elevation, 0), timezone: j.timezone ?? null, utcOffsetSec: j.utc_offset_seconds ?? 0 });

const CUR = 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m';
const HOURLY = 'temperature_2m,precipitation,precipitation_probability,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m';
const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset';
const AIR = 'european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide,dust,uv_index';

function currentWeather(cur) {
  const wx = cur.weather_code ?? null;
  return {
    t: cur.time * 1000, temp: r(cur.temperature_2m), feels: r(cur.apparent_temperature), rh: r(cur.relative_humidity_2m, 0),
    precip: r(cur.precipitation, 2), wx, wxDe: WMO[wx]?.[0] ?? null, wxEn: WMO[wx]?.[1] ?? null, cloud: r(cur.cloud_cover, 0),
    pmsl: r(cur.pressure_msl), wind: r(cur.wind_speed_10m), windDir: r(cur.wind_direction_10m, 0), gust: r(cur.wind_gusts_10m),
  };
}
function currentAir(cur) {
  const aqi = r(cur.european_aqi, 0), cls = aqiClass(aqi);
  return {
    t: cur.time * 1000, aqi, aqiClass: cls, aqiDe: cls ? EAQI[cls - 1][1] : null, aqiEn: cls ? EAQI[cls - 1][2] : null,
    pm25: r(cur.pm2_5), pm10: r(cur.pm10), no2: r(cur.nitrogen_dioxide), o3: r(cur.ozone), so2: r(cur.sulphur_dioxide),
    co: r(cur.carbon_monoxide, 0), dust: r(cur.dust), uv: r(cur.uv_index),
  };
}

const MODEL_NOTE = 'Modellwerte (Kurzfristvorhersage der von Open-Meteo kombinierten Wettermodelle für den aktuellen Zeitschritt), keine Stationsmessung.';

export const datasets = [
  {
    id: 'openmeteo.cities',
    title: 'Städtewetter weltweit (Modellwerte, aktuell)',
    nominal: 'ESTIMATED',
    ttlMs: 60 * 60e3,
    refreshMs: 60 * 60e3,
    staleOkMs: 6 * 3600e3,
    unit: '°C, m/s, hPa, mm, %',
    sourceUrl: 'https://open-meteo.com/en/docs',
    async load(ctx) {
      const cities = cityList();
      const { list, cost } = await multi(ctx, FC, cities, `current=${CUR}&wind_speed_unit=ms&timezone=GMT&timeformat=unixtime`);
      const features = [];
      let newest = 0, interval = null;
      cities.forEach((c, i) => {
        const cur = list[i]?.current;
        if (!cur || !Number.isFinite(cur.time)) return;
        const w = currentWeather(cur);
        if (w.t > newest) newest = w.t;
        interval ??= cur.interval ?? null;
        features.push({ id: c.id, lon: c.lon, lat: c.lat, title: c.title, name: c.name, iso3: c.iso3, capital: c.capital, pop: c.pop, ...w,
          label: w.temp == null ? c.title : `${c.title} ${Math.round(w.temp)}°` });
      });
      if (!features.length) throw new Error('Open-Meteo lieferte keine aktuellen Werte');
      return {
        data: { features }, dataTime: newest, count: features.length,
        note: `${MODEL_NOTE} Niederschlag = Summe des letzten Zeitschritts (${interval ? Math.round(interval / 60) + ' min' : 'Intervall unbekannt'}).${costNote(cost)}`,
        extra: { apiCost: cost, intervalSec: interval },
      };
    },
  },
  {
    id: 'openmeteo.point',
    title: 'Standortwetter: aktuell, 48 Stunden, 7 Tage (Modell)',
    nominal: 'FORECAST',
    ttlMs: 30 * 60e3,
    staleOkMs: 6 * 3600e3,
    unit: '°C, m/s, hPa, mm, %',
    params: LATLON,
    async load(ctx, p) {
      const lat = fx(p.lat), lon = fx(p.lon);
      const { j, cost } = await single(ctx, `${FC}?latitude=${lat}&longitude=${lon}&current=${CUR}&hourly=${HOURLY}&daily=${DAILY}&forecast_days=7&wind_speed_unit=ms&timezone=auto&timeformat=unixtime`);
      if (!j.current || !Number.isFinite(j.current.time)) throw new Error('Open-Meteo: Antwort ohne aktuelle Werte');
      const off = j.utc_offset_seconds ?? 0, h = j.hourly ?? {}, ht = h.time ?? [], d = j.daily ?? {};
      const [i0, i1] = hourWindow(ht, 48);
      const pts = (k, dec = 1) => { const out = []; for (let i = i0; i < i1; i++) out.push([ht[i] * 1000, r(h[k]?.[i], dec)]); return out; };
      // daily mean cloud cover is aggregated here from the hourly model values (local calendar days)
      const cloud = new Map();
      ht.forEach((t, i) => { const v = h.cloud_cover?.[i]; if (v == null) return; const k = localDate(t, off); const a = cloud.get(k) ?? [0, 0]; a[0] += v; a[1]++; cloud.set(k, a); });
      const daily = (d.time ?? []).map((t, i) => {
        const date = localDate(t, off), c = cloud.get(date), wx = d.weather_code?.[i] ?? null;
        return {
          date, t: t * 1000, wx, wxDe: WMO[wx]?.[0] ?? null, wxEn: WMO[wx]?.[1] ?? null,
          tmax: r(d.temperature_2m_max?.[i]), tmin: r(d.temperature_2m_min?.[i]), precip: r(d.precipitation_sum?.[i]), pop: r(d.precipitation_probability_max?.[i], 0),
          windMax: r(d.wind_speed_10m_max?.[i]), gustMax: r(d.wind_gusts_10m_max?.[i]), cloud: c && c[1] >= 12 ? Math.round(c[0] / c[1]) : null,
          sunrise: d.sunrise?.[i] ? d.sunrise[i] * 1000 : null, sunset: d.sunset?.[i] ? d.sunset[i] * 1000 : null,
        };
      });
      const cur = currentWeather(j.current);
      return {
        data: {
          place: place(j, lat, lon), current: cur, daily,
          series: [
            { id: 'temp', title: 'Temperatur 2 m', unit: '°C', points: pts('temperature_2m') },
            { id: 'precip', title: 'Niederschlag', unit: 'mm/h', points: pts('precipitation', 2) },
            { id: 'pop', title: 'Niederschlagswahrscheinlichkeit', unit: '%', points: pts('precipitation_probability', 0) },
            { id: 'cloud', title: 'Bewölkung', unit: '%', points: pts('cloud_cover', 0) },
            { id: 'wind', title: 'Wind 10 m', unit: 'm/s', points: pts('wind_speed_10m') },
            { id: 'gust', title: 'Böen 10 m', unit: 'm/s', points: pts('wind_gusts_10m') },
            { id: 'windDir', title: 'Windrichtung (aus)', unit: '°', points: pts('wind_direction_10m', 0) },
            { id: 'wx', title: 'Wetterzustand (WMO-Code)', unit: 'WMO', points: pts('weather_code', 0) },
          ],
          units: { temp: '°C', wind: 'm/s', pmsl: 'hPa', precip: 'mm', cloud: '%', rh: '%', pop: '%', times: 'Epoch-ms UTC; Tageswerte nach Ortszeit (date)' },
        },
        dataTime: cur.t, count: i1 - i0,
        note: `${MODEL_NOTE} Stunden-/Tageswerte sind Vorhersagen; Tagesmittel der Bewölkung aus Stundenwerten berechnet.${costNote(cost)}`,
        extra: { apiCost: cost },
      };
    },
  },
  {
    id: 'openmeteo.air.cities',
    title: 'Luftqualität in Städten (CAMS-Modell, aktuell)',
    nominal: 'ESTIMATED',
    ttlMs: 3 * 3600e3,
    refreshMs: 3 * 3600e3,
    staleOkMs: 12 * 3600e3,
    unit: 'EAQI, µg/m³',
    sourceUrl: 'https://open-meteo.com/en/docs/air-quality-api',
    async load(ctx) {
      const cities = cityList();
      const { list, cost } = await multi(ctx, AQ, cities, `current=${AIR}&timezone=GMT&timeformat=unixtime`);
      const features = [];
      let newest = 0;
      cities.forEach((c, i) => {
        const cur = list[i]?.current;
        if (!cur || !Number.isFinite(cur.time)) return;
        const a = currentAir(cur);
        if (a.aqi == null && a.pm25 == null) return;
        if (a.t > newest) newest = a.t;
        features.push({ id: c.id, lon: c.lon, lat: c.lat, title: c.title, name: c.name, iso3: c.iso3, capital: c.capital, pop: c.pop, ...a });
      });
      if (!features.length) throw new Error('Open-Meteo lieferte keine Luftqualitätswerte');
      return {
        data: { features }, dataTime: newest, count: features.length,
        note: `CAMS-Modellvorhersage (Europa 11 km, sonst 45 km Gitter) für die aktuelle Stunde – Gitterzellenmittel, keine Messstation; Straßenschluchten und lokale Quellen werden nicht aufgelöst.${costNote(cost)}`,
        extra: { apiCost: cost },
      };
    },
  },
  {
    id: 'openmeteo.air.point',
    title: 'Luftqualität am Standort: aktuell + 48 Stunden (CAMS-Modell)',
    nominal: 'FORECAST',
    ttlMs: 60 * 60e3,
    staleOkMs: 12 * 3600e3,
    unit: 'EAQI, µg/m³',
    sourceUrl: 'https://open-meteo.com/en/docs/air-quality-api',
    params: LATLON,
    async load(ctx, p) {
      const lat = fx(p.lat), lon = fx(p.lon);
      const { j, cost } = await single(ctx, `${AQ}?latitude=${lat}&longitude=${lon}&current=${AIR}&hourly=${AIR}&forecast_days=3&timezone=auto&timeformat=unixtime`);
      if (!j.current || !Number.isFinite(j.current.time)) throw new Error('Open-Meteo: Antwort ohne aktuelle Luftqualitätswerte');
      const h = j.hourly ?? {}, ht = h.time ?? [], [i0, i1] = hourWindow(ht, 48);
      const pts = (k, dec = 1) => { const out = []; for (let i = i0; i < i1; i++) out.push([ht[i] * 1000, r(h[k]?.[i], dec)]); return out; };
      const cur = currentAir(j.current);
      return {
        data: {
          place: place(j, lat, lon), current: cur,
          series: [
            { id: 'aqi', title: 'Europäischer Luftqualitätsindex', unit: 'EAQI', points: pts('european_aqi', 0) },
            { id: 'pm25', title: 'Feinstaub PM2,5', unit: 'µg/m³', points: pts('pm2_5') },
            { id: 'pm10', title: 'Feinstaub PM10', unit: 'µg/m³', points: pts('pm10') },
            { id: 'no2', title: 'Stickstoffdioxid', unit: 'µg/m³', points: pts('nitrogen_dioxide') },
            { id: 'o3', title: 'Ozon', unit: 'µg/m³', points: pts('ozone') },
            { id: 'so2', title: 'Schwefeldioxid', unit: 'µg/m³', points: pts('sulphur_dioxide') },
            { id: 'co', title: 'Kohlenmonoxid', unit: 'µg/m³', points: pts('carbon_monoxide', 0) },
            { id: 'dust', title: 'Mineralstaub', unit: 'µg/m³', points: pts('dust') },
            { id: 'uv', title: 'UV-Index', unit: 'Index', points: pts('uv_index') },
          ],
          classes: EAQI.map((c, i) => ({ cls: i + 1, upTo: Number.isFinite(c[0]) ? c[0] : null, de: c[1], en: c[2] })),
        },
        dataTime: cur.t, count: i1 - i0,
        note: `CAMS-Modell (Europa 11 km, sonst 45 km), Gitterzellenmittel – keine Messung am Ort. Stundenwerte ab jetzt sind Vorhersagen.${costNote(cost)}`,
        extra: { apiCost: cost },
      };
    },
  },
  {
    id: 'openmeteo.marine.grid',
    title: 'Seegang auf Ozean-Punktgitter (Wellenmodelle, aktuell)',
    nominal: 'ESTIMATED',
    ttlMs: 3 * 3600e3,
    refreshMs: 3 * 3600e3,
    staleOkMs: 12 * 3600e3,
    unit: 'm, s, °, °C',
    sourceUrl: 'https://open-meteo.com/en/docs/marine-weather-api',
    params: { step: { default: '10', enum: ['10', '15', '20'] } },
    async load(ctx, p) {
      const grid = oceanGrid(+p.step);
      const vars = 'wave_height,wave_direction,wave_period,wind_wave_height,swell_wave_height';
      const q = (v) => `current=${v}&timezone=GMT&timeformat=unixtime`;
      let res, sst = true;
      try { res = await multi(ctx, MARINE, grid, q(`${vars},sea_surface_temperature`), { chunk: 100 }); }
      catch (e) {
        if (e?.status !== 400) throw e; // 400 = variable not offered → retry without sea surface temperature
        sst = false; res = await multi(ctx, MARINE, grid, q(vars), { chunk: 100 });
      }
      const features = [];
      let newest = 0;
      grid.forEach((g, i) => {
        const cur = res.list[i]?.current;
        if (!cur || cur.wave_height == null || !Number.isFinite(cur.time)) return; // land / ice / no model coverage → omitted
        const t = cur.time * 1000;
        if (t > newest) newest = t;
        const ll = `${Math.abs(g.lat)}°${g.lat < 0 ? 'S' : 'N'} ${Math.abs(g.lon)}°${g.lon < 0 ? 'W' : 'E'}`;
        features.push({
          id: `m${g.lat}_${g.lon}`, lon: g.lon, lat: g.lat, t, title: `Seegang ${ll}`,
          hs: r(cur.wave_height, 2), dir: r(cur.wave_direction, 0), tp: r(cur.wave_period), windWave: r(cur.wind_wave_height, 2), swell: r(cur.swell_wave_height, 2),
          sst: sst ? r(cur.sea_surface_temperature) : null,
        });
      });
      if (!features.length) throw new Error('Open-Meteo Marine lieferte für keinen Gitterpunkt Werte');
      return {
        data: { features, step: +p.step, requested: grid.length }, dataTime: newest, count: features.length,
        note: `Wellenmodell-Werte (signifikante Wellenhöhe, Richtung = Herkunft) an einem ${p.step}°-Punktgitter; ${grid.length} Ozeanpunkte angefragt, ${grid.length - features.length} ohne Modellwert (Eis/Küste) weggelassen.`
          + (sst ? '' : ' Meeresoberflächentemperatur wird von der API derzeit nicht angeboten.') + costNote(res.cost),
        extra: { apiCost: res.cost },
      };
    },
  },
  {
    id: 'openmeteo.archive.point',
    title: 'Klimahistorie am Standort: Jahresmitteltemperatur und Jahresniederschlag (ERA5)',
    nominal: 'ESTIMATED',
    ttlMs: 30 * 24 * 3600e3,
    staleOkMs: 400 * 24 * 3600e3,
    unit: '°C, mm/Jahr',
    sourceUrl: 'https://open-meteo.com/en/docs/historical-weather-api',
    params: {
      lat: { type: 'number', min: -90, max: 90, round: 0.25 },
      lon: { type: 'number', min: -180, max: 180, round: 0.25 },
      start: { default: '1950', type: 'number', min: 1940, max: 2020 },
    },
    async load(ctx, p) {
      const lat = fx(p.lat), lon = fx(p.lon), y0 = Math.round(+p.start);
      const now = new Date();
      // ERA5 arrives ~5 days late: the previous year only counts as complete from 10 January on
      const y1 = now.getUTCFullYear() - (now.getUTCMonth() === 0 && now.getUTCDate() < 10 ? 2 : 1);
      const { j, cost } = await single(ctx, `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${y0}-01-01&end_date=${y1}-12-31&daily=temperature_2m_mean,precipitation_sum&models=era5&timezone=GMT`, 120_000);
      const time = j.daily?.time ?? [], T = j.daily?.temperature_2m_mean ?? [], P = j.daily?.precipitation_sum ?? [];
      if (!time.length) throw new Error('Open-Meteo Archiv lieferte keine Tageswerte');
      const by = new Map();
      for (let i = 0; i < time.length; i++) {
        const y = +String(time[i]).slice(0, 4);
        let a = by.get(y); if (!a) by.set(y, a = { days: 0, ts: 0, tn: 0, ps: 0, pn: 0 });
        a.days++;
        if (T[i] != null) { a.ts += T[i]; a.tn++; }
        if (P[i] != null) { a.ps += P[i]; a.pn++; }
      }
      const temp = [], precip = [];
      for (const y of [...by.keys()].sort((a, b) => a - b)) {
        const a = by.get(y);
        if (a.days < 365) continue; // incomplete year
        if (a.tn >= a.days - 3) temp.push([Date.UTC(y, 0, 1), +(a.ts / a.tn).toFixed(2)]);
        if (a.pn >= a.days - 3) precip.push([Date.UTC(y, 0, 1), Math.round(a.ps)]);
      }
      if (!temp.length) throw new Error('Open-Meteo Archiv: kein vollständiges Jahr in der Antwort');
      const yr = (t) => new Date(t).getUTCFullYear();
      const mean = (pts, a, b) => { const v = pts.filter((x) => yr(x[0]) >= a && yr(x[0]) <= b).map((x) => x[1]); return v.length >= 25 ? v.reduce((s, x) => s + x, 0) / v.length : null; };
      const bT = mean(temp, 1961, 1990), bP = mean(precip, 1961, 1990);
      // ordinary least-squares trend of the annual mean temperature over the whole period
      const n = temp.length, mx = temp.reduce((s, x) => s + yr(x[0]), 0) / n, my = temp.reduce((s, x) => s + x[1], 0) / n;
      let sxy = 0, sxx = 0;
      for (const x of temp) { sxy += (yr(x[0]) - mx) * (x[1] - my); sxx += (yr(x[0]) - mx) ** 2; }
      const series = [
        { id: 'temp', title: 'Jahresmitteltemperatur 2 m', unit: '°C', points: temp },
        { id: 'precip', title: 'Jahresniederschlag', unit: 'mm', points: precip },
      ];
      if (bT != null) series.push({ id: 'tempAnomaly', title: 'Temperaturabweichung gegenüber 1961–1990', unit: 'K', points: temp.map(([t, v]) => [t, +(v - bT).toFixed(2)]) });
      if (bP != null) series.push({ id: 'precipAnomaly', title: 'Niederschlagsabweichung gegenüber 1961–1990', unit: '%', points: precip.map(([t, v]) => [t, +((v / bP - 1) * 100).toFixed(1)]) });
      return {
        data: {
          place: place(j, lat, lon), series, years: [yr(temp[0][0]), yr(temp[temp.length - 1][0])],
          baseline: bT != null ? { period: '1961–1990', temp: +bT.toFixed(2), precip: bP != null ? Math.round(bP) : null } : null,
          trend: sxx > 0 && n >= 20 ? { tempPerDecade: +((sxy / sxx) * 10).toFixed(3), unit: 'K/Jahrzehnt', method: 'lineare Regression der Jahresmittel', years: n } : null,
        },
        dataTime: Date.UTC(y1, 11, 31), count: temp.length,
        note: `ERA5-Reanalyse (Modellrekonstruktion aus Beobachtungen, Gitter 0,25° ≈ 25 km) – keine Stationsmessreihe; Jahreswerte hier aus Tageswerten aggregiert (Zeitstempel = Jahresbeginn), nur vollständige Jahre bis ${y1}.${costNote(cost)}`,
        extra: { apiCost: cost },
      };
    },
  },
  {
    id: 'openmeteo.flood.point',
    title: 'Flussabfluss am Standort: 14 Tage zurück + 30 Tage Vorhersage (GloFAS)',
    nominal: 'FORECAST',
    ttlMs: 6 * 3600e3,
    staleOkMs: 3 * 24 * 3600e3,
    unit: 'm³/s',
    sourceUrl: 'https://open-meteo.com/en/docs/flood-api',
    params: LATLON,
    async load(ctx, p) {
      const lat = fx(p.lat), lon = fx(p.lon);
      const { j, cost } = await single(ctx, `https://flood-api.open-meteo.com/v1/flood?latitude=${lat}&longitude=${lon}&daily=river_discharge,river_discharge_median,river_discharge_min,river_discharge_max&past_days=14&forecast_days=30&timezone=GMT&timeformat=unixtime`);
      const d = j.daily ?? {}, time = d.time ?? [];
      if (!time.length) throw new Error('Open-Meteo Flood lieferte keine Tageswerte');
      const pts = (k) => time.map((t, i) => [t * 1000, r(d[k]?.[i], 2)]).filter((x) => x[1] != null);
      const q = pts('river_discharge');
      const today = Math.floor(Date.now() / 86400e3) * 86400e3;
      return {
        data: {
          place: place(j, lat, lon), today,
          series: [
            { id: 'discharge', title: 'Abfluss (GloFAS)', unit: 'm³/s', points: q },
            { id: 'median', title: 'Ensemble-Median', unit: 'm³/s', points: pts('river_discharge_median') },
            { id: 'min', title: 'Ensemble-Minimum', unit: 'm³/s', points: pts('river_discharge_min') },
            { id: 'max', title: 'Ensemble-Maximum', unit: 'm³/s', points: pts('river_discharge_max') },
          ],
        },
        dataTime: today, count: q.length,
        note: `GloFAS-v4-Abflussmodell (Gitter 0,05° ≈ 5 km): Wert der nächstgelegenen Gitterzelle (${r(j.latitude, 3)}, ${r(j.longitude, 3)}) – das muss nicht der gemeinte Fluss sein; keine Pegelmessung. Werte nach "today" sind Vorhersagen.${q.length ? '' : ' Für diese Zelle liegt kein Abfluss vor.'}${costNote(cost)}`,
        extra: { apiCost: cost },
      };
    },
  },
  {
    id: 'openmeteo.geocode',
    title: 'Ortssuche (GeoNames über Open-Meteo)',
    nominal: 'PERIODIC',
    ttlMs: 7 * 24 * 3600e3,
    sourceUrl: 'https://open-meteo.com/en/docs/geocoding-api',
    params: { q: { pattern: /^[^\u0000-\u001f]{2,80}$/ }, lang: { default: 'de', pattern: /^[a-z]{2}$/ } },
    async load(ctx, p) {
      const j = await ctx.fetchJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(p.q.trim())}&count=10&language=${p.lang}&format=json`, { timeoutMs: 15_000 });
      const features = (j.results ?? []).filter((x) => Number.isFinite(x.latitude) && Number.isFinite(x.longitude)).map((x) => ({
        id: `gn${x.id}`, lon: +x.longitude.toFixed(4), lat: +x.latitude.toFixed(4), title: x.name,
        country: x.country ?? null, cc: x.country_code ?? null, iso3: x.country_code ? iso2to3(x.country_code) : null,
        admin1: x.admin1 ?? null, admin2: x.admin2 ?? null, pop: x.population ?? null, tz: x.timezone ?? null, elev: x.elevation ?? null,
        featureCode: x.feature_code ?? null, url: `https://www.geonames.org/${x.id}`,
      }));
      return { data: { features, query: p.q.trim(), lang: p.lang }, dataTime: Date.now(), count: features.length,
        note: 'Ortsdatenbank GeoNames; der Datenstand wird von der API nicht ausgewiesen (dataTime = Abrufzeit).' };
    },
  },
];

const TEMP_STOPS = [[-30, '#7b3fe4'], [-15, '#3b6cf6'], [0, '#9fd3ff'], [10, '#5fbf6b'], [20, '#ffd166'], [30, '#ff8c42'], [40, '#ff3b30']];
const WIND_STOPS = [[0, '#c9d1d9'], [5, '#39c5cf'], [10, '#4c8dff'], [17, '#ffb020'], [25, '#ff4d3d'], [33, '#c2185b']];
const WAVE_STOPS = [[0, '#c9d1d9'], [1, '#39c5cf'], [2.5, '#4c8dff'], [4, '#ffb020'], [6, '#ff4d3d'], [9, '#c2185b']];
const AQI_COLORS = ['#50f0e6', '#50ccaa', '#f0e641', '#ff5050', '#960032', '#7d2181'];
const POP_FILTER = { key: 'minPop', de: 'Mindest-Einwohnerzahl', en: 'Min. population', type: 'range', min: 0, max: 10000000, step: 250000, default: 0, filter: { field: 'pop', op: '>=' } };
const CITY_FIELDS = [
  { key: 'name', de: 'Ort', en: 'Place', fmt: 'text' },
  { key: 'iso3', de: 'Land (ISO3)', en: 'Country (ISO3)', fmt: 'text' },
  { key: 'pop', de: 'Einwohner (Agglomeration)', en: 'Population (urban area)', fmt: 'int' },
];

export const layers = [
  {
    id: 'openmeteo-staedtewetter', cat: 'weather',
    title: { de: 'Städtewetter (Modell, aktuell)', en: 'City weather (model, current)' },
    desc: {
      de: 'Temperatur, Wetterzustand, Wind, Luftdruck und Niederschlag für alle Hauptstädte und die 35 größten weiteren Städte. Modellwerte der von Open-Meteo kombinierten Wettermodelle für den aktuellen Zeitschritt – keine Stationsmessung; stündlich aktualisiert.',
      en: 'Temperature, weather state, wind, pressure and precipitation for all capitals and the 35 largest other cities. Model values of the weather models combined by Open-Meteo for the current time step – not station measurements; refreshed hourly.',
    },
    kind: 'points', dataset: 'openmeteo.cities',
    options: [POP_FILTER],
    style: { shape: 'circle', size: 6, color: { field: 'temp', stops: TEMP_STOPS }, label: { field: 'label' } },
    legend: { type: 'ramp', title: { de: 'Lufttemperatur 2 m (Modell)', en: 'Air temperature 2 m (model)' }, unit: '°C', stops: TEMP_STOPS },
    fields: [
      ...CITY_FIELDS,
      { key: 'temp', de: 'Temperatur', en: 'Temperature', unit: '°C', fmt: '0.0' },
      { key: 'feels', de: 'Gefühlte Temperatur', en: 'Apparent temperature', unit: '°C', fmt: '0.0' },
      { key: 'wxDe', de: 'Wetter', en: 'Weather (German)', fmt: 'text' },
      { key: 'wxEn', de: 'Wetter (englisch)', en: 'Weather', fmt: 'text' },
      { key: 'rh', de: 'Relative Feuchte', en: 'Relative humidity', unit: '%', fmt: 'int' },
      { key: 'precip', de: 'Niederschlag (letzter Zeitschritt)', en: 'Precipitation (last time step)', unit: 'mm', fmt: '0.00' },
      { key: 'cloud', de: 'Bewölkung', en: 'Cloud cover', unit: '%', fmt: 'int' },
      { key: 'pmsl', de: 'Luftdruck (Meereshöhe)', en: 'Pressure (sea level)', unit: 'hPa', fmt: '0.0' },
      { key: 'wind', de: 'Wind 10 m', en: 'Wind 10 m', unit: 'm/s', fmt: '0.0' },
      { key: 'windDir', de: 'Windrichtung (aus)', en: 'Wind direction (from)', unit: '°', fmt: 'deg' },
      { key: 'gust', de: 'Böen', en: 'Gusts', unit: 'm/s', fmt: '0.0' },
      { key: 't', de: 'Modellzeit', en: 'Model time', fmt: 'datetime' },
    ],
    titleField: 'title', timeField: 't', defaultOn: false,
  },
  {
    id: 'openmeteo-staedtewind', cat: 'weather',
    title: { de: 'Wind an Städten (Modell, aktuell)', en: 'Wind at cities (model, current)' },
    desc: {
      de: 'Mittlere Windgeschwindigkeit in 10 m Höhe (Farbe) und Böen (Symbolgröße) an Hauptstädten und Großstädten. Modellwerte, keine Messung; Windrichtung im Inspektor (Richtung, aus der der Wind weht).',
      en: 'Mean wind speed at 10 m (colour) and gusts (symbol size) at capitals and major cities. Model values, not measurements; wind direction (where the wind comes from) in the inspector.',
    },
    kind: 'points', dataset: 'openmeteo.cities',
    options: [POP_FILTER, { key: 'minWind', de: 'Mindestwind', en: 'Min. wind', type: 'range', min: 0, max: 30, step: 1, default: 0, filter: { field: 'wind', op: '>=' } }],
    style: { shape: 'triangle', size: { field: 'gust', stops: [[0, 4], [10, 7], [25, 11], [40, 15]] }, color: { field: 'wind', stops: WIND_STOPS } },
    legend: { type: 'ramp', title: { de: 'Wind 10 m (Modell)', en: 'Wind 10 m (model)' }, unit: 'm/s', stops: WIND_STOPS },
    fields: [
      ...CITY_FIELDS,
      { key: 'wind', de: 'Wind 10 m', en: 'Wind 10 m', unit: 'm/s', fmt: '0.0' },
      { key: 'gust', de: 'Böen', en: 'Gusts', unit: 'm/s', fmt: '0.0' },
      { key: 'windDir', de: 'Windrichtung (aus)', en: 'Wind direction (from)', unit: '°', fmt: 'deg' },
      { key: 'pmsl', de: 'Luftdruck (Meereshöhe)', en: 'Pressure (sea level)', unit: 'hPa', fmt: '0.0' },
      { key: 't', de: 'Modellzeit', en: 'Model time', fmt: 'datetime' },
    ],
    titleField: 'title', timeField: 't', defaultOn: false,
  },
  {
    id: 'openmeteo-luft-staedte', cat: 'environment',
    title: { de: 'Luftqualität in Städten (CAMS-Modell)', en: 'Air quality in cities (CAMS model)' },
    desc: {
      de: 'Europäischer Luftqualitätsindex (EAQI) und Schadstoffkonzentrationen für Hauptstädte und Großstädte aus dem Copernicus-Atmosphärenmodell CAMS (Gitter 11–45 km). Modellierte Gitterzellenmittel für die aktuelle Stunde, keine Messstationen.',
      en: 'European Air Quality Index (EAQI) and pollutant concentrations for capitals and major cities from the Copernicus atmosphere model CAMS (11–45 km grid). Modelled grid-cell means for the current hour, not monitoring stations.',
    },
    kind: 'points', dataset: 'openmeteo.air.cities',
    options: [POP_FILTER, { key: 'minAqi', de: 'Mindest-Index', en: 'Min. index', type: 'range', min: 0, max: 150, step: 10, default: 0, filter: { field: 'aqi', op: '>=' } }],
    style: { shape: 'hex', size: 7, color: { field: 'aqiClass', map: Object.fromEntries(AQI_COLORS.map((c, i) => [i + 1, c])), default: '#6e7681' } },
    legend: { type: 'classes', title: { de: 'Europäischer Luftqualitätsindex (Modell)', en: 'European Air Quality Index (model)' },
      items: EAQI.map((c, i) => ({ color: AQI_COLORS[i], de: `${c[1]} (${i ? '> ' + EAQI[i - 1][0] : '0'}${Number.isFinite(c[0]) ? '–' + c[0] : ''})`, en: `${c[2]} (${i ? '> ' + EAQI[i - 1][0] : '0'}${Number.isFinite(c[0]) ? '–' + c[0] : ''})` })) },
    fields: [
      ...CITY_FIELDS,
      { key: 'aqi', de: 'EAQI', en: 'EAQI', fmt: 'int' },
      { key: 'aqiDe', de: 'Einstufung', en: 'Class (German)', fmt: 'text' },
      { key: 'aqiEn', de: 'Einstufung (englisch)', en: 'Class', fmt: 'text' },
      { key: 'pm25', de: 'PM2,5', en: 'PM2.5', unit: 'µg/m³', fmt: '0.0' },
      { key: 'pm10', de: 'PM10', en: 'PM10', unit: 'µg/m³', fmt: '0.0' },
      { key: 'no2', de: 'Stickstoffdioxid', en: 'Nitrogen dioxide', unit: 'µg/m³', fmt: '0.0' },
      { key: 'o3', de: 'Ozon', en: 'Ozone', unit: 'µg/m³', fmt: '0.0' },
      { key: 'so2', de: 'Schwefeldioxid', en: 'Sulphur dioxide', unit: 'µg/m³', fmt: '0.0' },
      { key: 'co', de: 'Kohlenmonoxid', en: 'Carbon monoxide', unit: 'µg/m³', fmt: 'int' },
      { key: 'dust', de: 'Mineralstaub', en: 'Dust', unit: 'µg/m³', fmt: '0.0' },
      { key: 'uv', de: 'UV-Index', en: 'UV index', fmt: '0.0' },
      { key: 't', de: 'Modellzeit', en: 'Model time', fmt: 'datetime' },
    ],
    titleField: 'title', timeField: 't', defaultOn: false,
  },
  {
    id: 'openmeteo-seegang', cat: 'maritime',
    title: { de: 'Seegang (Wellenmodell, Punktgitter)', en: 'Sea state (wave model, point grid)' },
    desc: {
      de: 'Signifikante Wellenhöhe, Wellenrichtung, Periode, Windsee, Dünung und Meeresoberflächentemperatur an einem groben Ozean-Punktgitter. Werte der von Open-Meteo bereitgestellten Wellenmodelle für den aktuellen Zeitschritt – keine Bojenmessung; alle 3 Stunden aktualisiert.',
      en: 'Significant wave height, wave direction, period, wind waves, swell and sea surface temperature on a coarse ocean point grid. Values of the wave models provided by Open-Meteo for the current time step – not buoy measurements; refreshed every 3 hours.',
    },
    kind: 'points', dataset: 'openmeteo.marine.grid', params: { step: '10' },
    options: [
      { key: 'step', de: 'Gitterweite', en: 'Grid spacing', type: 'select', param: true, default: '10', choices: [{ v: '10', de: '10°', en: '10°' }, { v: '15', de: '15°', en: '15°' }, { v: '20', de: '20°', en: '20°' }] },
      { key: 'minHs', de: 'Mindest-Wellenhöhe', en: 'Min. wave height', type: 'range', min: 0, max: 10, step: 0.5, default: 0, filter: { field: 'hs', op: '>=' } },
    ],
    style: { shape: 'diamond', size: { field: 'hs', stops: [[0, 4], [3, 7], [8, 12]] }, color: { field: 'hs', stops: WAVE_STOPS } },
    legend: { type: 'ramp', title: { de: 'Signifikante Wellenhöhe (Modell)', en: 'Significant wave height (model)' }, unit: 'm', stops: WAVE_STOPS },
    fields: [
      { key: 'hs', de: 'Signifikante Wellenhöhe', en: 'Significant wave height', unit: 'm', fmt: '0.00' },
      { key: 'dir', de: 'Wellenrichtung (aus)', en: 'Wave direction (from)', unit: '°', fmt: 'deg' },
      { key: 'tp', de: 'Wellenperiode', en: 'Wave period', unit: 's', fmt: '0.0' },
      { key: 'windWave', de: 'Windsee', en: 'Wind waves', unit: 'm', fmt: '0.00' },
      { key: 'swell', de: 'Dünung', en: 'Swell', unit: 'm', fmt: '0.00' },
      { key: 'sst', de: 'Meeresoberflächentemperatur', en: 'Sea surface temperature', unit: '°C', fmt: '0.0' },
      { key: 't', de: 'Modellzeit', en: 'Model time', fmt: 'datetime' },
    ],
    titleField: 'title', timeField: 't', defaultOn: false,
  },
];
