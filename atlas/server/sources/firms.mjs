// NASA FIRMS — active fire / thermal anomaly detections (MODIS, VIIRS), near-real-time global text files.
export const source = {
  id: 'firms',
  name: 'NASA FIRMS (Fire Information for Resource Management System)',
  homepage: 'https://firms.modaps.eosdis.nasa.gov/active_fire/',
  license: 'NASA Open Data (frei, Quellenangabe: NASA FIRMS / LANCE)',
  categories: ['natural', 'environment'],
  auth: 'none',
  spatial: 'MODIS 1 km, VIIRS 375 m (Pixelzentren)',
  temporal: 'Satellitenüberflüge (mehrmals täglich)',
  update: 'ca. alle 3 Stunden (NRT, Latenz ~3 h)',
  history: 'Textdateien 24 h / 48 h / 7 Tage; Archiv nur mit MAP_KEY',
  limits: 'globale Dateien bis ~10 MB; höchstens alle 30 Minuten laden',
  reliability: 'hoch; thermische Anomalien ≠ bestätigte Brände (auch Gasfackeln, Vulkane, Industrie)',
};

const FILES = {
  modis: ['modis-c6.1', 'MODIS_C6_1_Global'],
  'viirs-noaa20': ['noaa-20-viirs-c2', 'J1_VIIRS_C2_Global'],
  'viirs-noaa21': ['noaa-21-viirs-c2', 'J2_VIIRS_C2_Global'],
  'viirs-snpp': ['suomi-npp-viirs-c2', 'SUOMI_VIIRS_C2_Global'],
};
const LABEL = { modis: 'MODIS Terra/Aqua', 'viirs-noaa20': 'VIIRS NOAA-20', 'viirs-noaa21': 'VIIRS NOAA-21', 'viirs-snpp': 'VIIRS Suomi NPP' };
// "auto": the first sensor whose file currently holds detections (single satellites drop out for days at a time,
// their files are then empty); which sensor was used is stated in the note and in data.sensor
const AUTO_ORDER = ['viirs-noaa21', 'viirs-noaa20', 'viirs-snpp', 'modis'];

async function loadFile(ctx, sensor, window) {
  const [dir, base] = FILES[sensor];
  const url = `https://firms.modaps.eosdis.nasa.gov/data/active_fire/${dir}/csv/${base}_${window}.csv`;
  const text = await ctx.fetchText(url, { timeoutMs: 120_000 });
  // columnar parse (fast path; file has a fixed simple layout without quoted fields)
  const lines = text.split('\n');
  const head = lines[0].trim().split(',');
  const ix = Object.fromEntries(head.map((h, i) => [h, i]));
  if (ix.latitude === undefined || ix.longitude === undefined) throw new Error('unexpected FIRMS file layout');
  const lat = [], lon = [], frp = [], conf = [], t = [], dn = [];
  const cIdx = ix.confidence, fIdx = ix.frp, dIdx = ix.acq_date, tIdx = ix.acq_time, nIdx = ix.daynight;
  let newest = 0;
  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split(',');
    if (c.length < head.length) continue;
    const la = +c[ix.latitude], lo = +c[ix.longitude];
    if (!Number.isFinite(la) || !Number.isFinite(lo)) continue;
    lat.push(+la.toFixed(3)); lon.push(+lo.toFixed(3));
    frp.push(+(+c[fIdx] || 0).toFixed(1));
    const cv = c[cIdx];
    conf.push(cv === 'low' || cv === 'l' ? 20 : cv === 'nominal' || cv === 'n' ? 60 : cv === 'high' || cv === 'h' ? 95 : +cv || 0);
    const tm = c[tIdx].padStart(4, '0');
    const ms = Date.parse(`${c[dIdx]}T${tm.slice(0, 2)}:${tm.slice(2)}:00Z`);
    t.push(ms); if (ms > newest) newest = ms;
    dn.push(c[nIdx]?.trim() === 'D' ? 1 : 0);
  }
  return {
    data: { n: lat.length, lat, lon, frp, conf, t, day: dn, sensor, window },
    dataTime: newest || Date.now(), count: lat.length,
    note: lat.length === 0 ? `Die Datei von ${LABEL[sensor]} enthält derzeit keine Detektionen (Sensor liefert vorübergehend oder nicht mehr).` : null,
  };
}

export const datasets = [
  {
    id: 'firms.fires',
    title: 'Aktive Feuer / thermische Anomalien',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    refreshMs: 30 * 60e3,
    unit: 'MW (Fire Radiative Power)',
    params: {
      sensor: { default: 'auto', enum: ['auto', ...Object.keys(FILES)] },
      window: { default: '24h', enum: ['24h', '48h', '7d'] },
    },
    async load(ctx, p) {
      if (p.sensor !== 'auto') return loadFile(ctx, p.sensor, p.window);
      const skipped = [];
      for (const sensor of AUTO_ORDER) {
        let r;
        try { r = await loadFile(ctx, sensor, p.window); } catch (e) { skipped.push(`${LABEL[sensor]} nicht abrufbar`); continue; }
        if (r.count > 0) return { ...r, data: { ...r.data, auto: true }, note: `Automatisch gewählt: ${LABEL[sensor]}${skipped.length ? ` (${skipped.join('; ')})` : ''}.` };
        skipped.push(`${LABEL[sensor]} ohne Detektionen`);
      }
      return { data: { n: 0, lat: [], lon: [], frp: [], conf: [], t: [], day: [], sensor: 'auto', auto: true, window: p.window }, dataTime: Date.now(), count: 0, note: `Keine FIRMS-Datei enthält derzeit Detektionen (${skipped.join('; ')}).` };
    },
  },
];

const FRP_STOPS = [[0, '#ffd166'], [20, '#ff9a3d'], [100, '#ff5a2a'], [500, '#ff2d55'], [2000, '#ffffff']];
export const layers = [{
  id: 'fires', cat: 'natural',
  title: { de: 'Aktive Feuer (Satellitendetektion)', en: 'Active fires (satellite detections)' },
  desc: {
    de: 'Thermische Anomalien aus NASA FIRMS (MODIS bzw. VIIRS), wenige Stunden nach dem Überflug. Jeder Punkt ist ein Bildelement mit erhöhter Wärmestrahlung – meist Vegetationsbrände, aber auch Gasfackeln, Vulkane oder Industrieanlagen. Farbe = Strahlungsleistung (FRP).',
    en: 'Thermal anomalies from NASA FIRMS (MODIS or VIIRS), a few hours after the overpass. Each dot is a pixel with elevated thermal radiation – mostly vegetation fires, but also gas flares, volcanoes or industrial sites. Colour = fire radiative power (FRP).',
  },
  kind: 'points', dataset: 'firms.fires', defaultOn: false, z: 20,
  options: [
    { key: 'sensor', de: 'Sensor', en: 'Sensor', type: 'select', param: true, default: 'auto', choices: [{ v: 'auto', de: 'Automatisch (Satellit mit aktuellen Daten)', en: 'Automatic (satellite with current data)' }, { v: 'viirs-noaa20', de: 'VIIRS NOAA-20 (375 m)', en: 'VIIRS NOAA-20 (375 m)' }, { v: 'viirs-noaa21', de: 'VIIRS NOAA-21 (375 m)', en: 'VIIRS NOAA-21 (375 m)' }, { v: 'viirs-snpp', de: 'VIIRS Suomi NPP (375 m)', en: 'VIIRS Suomi NPP (375 m)' }, { v: 'modis', de: 'MODIS Terra/Aqua (1 km)', en: 'MODIS Terra/Aqua (1 km)' }] },
    { key: 'window', de: 'Zeitraum', en: 'Period', type: 'select', param: true, default: '24h', choices: [{ v: '24h', de: '24 Stunden', en: '24 hours' }, { v: '48h', de: '48 Stunden', en: '48 hours' }, { v: '7d', de: '7 Tage', en: '7 days' }] },
    { key: 'minFrp', de: 'Mindest-Strahlungsleistung', en: 'Minimum radiative power', type: 'range', min: 0, max: 200, step: 5, default: 0, filter: { field: 'frp', op: '>=' } },
    { key: 'minConf', de: 'Mindest-Konfidenz', en: 'Minimum confidence', type: 'range', min: 0, max: 95, step: 5, default: 0, filter: { field: 'conf', op: '>=' } },
  ],
  style: { shape: 'circle', gpu: true, opacity: 0.85, color: { field: 'frp', stops: FRP_STOPS }, size: { field: 'frp', stops: [[0, 1.1], [50, 1.8], [500, 3.2], [3000, 5]] } },
  legend: { type: 'ramp', title: { de: 'Strahlungsleistung (FRP)', en: 'Fire radiative power (FRP)' }, unit: 'MW', stops: FRP_STOPS },
  fields: [
    { key: 'frp', de: 'Strahlungsleistung (FRP)', en: 'Fire radiative power (FRP)', unit: 'MW', fmt: '0.0' },
    { key: 'conf', de: 'Konfidenz der Detektion', en: 'Detection confidence', unit: '%', fmt: 'int' },
    { key: 't', de: 'Aufnahmezeit', en: 'Acquisition time', fmt: 'datetime' },
    { key: 'day', de: 'Tagüberflug', en: 'Daytime overpass', fmt: 'bool' },
  ],
  timeField: 't',
}];
