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

export const datasets = [
  {
    id: 'firms.fires',
    title: 'Aktive Feuer / thermische Anomalien',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    refreshMs: 30 * 60e3,
    unit: 'MW (Fire Radiative Power)',
    params: {
      sensor: { default: 'modis', enum: Object.keys(FILES) },
      window: { default: '24h', enum: ['24h', '48h', '7d'] },
    },
    async load(ctx, p) {
      const [dir, base] = FILES[p.sensor];
      const url = `https://firms.modaps.eosdis.nasa.gov/data/active_fire/${dir}/csv/${base}_${p.window}.csv`;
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
        t.push(Math.round(ms / 60000)); if (ms > newest) newest = ms;
        dn.push(c[nIdx]?.trim() === 'D' ? 1 : 0);
      }
      return {
        data: { n: lat.length, lat, lon, frp, conf, tMin: t, day: dn, sensor: p.sensor, window: p.window },
        dataTime: newest || Date.now(), count: lat.length,
        note: lat.length === 0 ? 'Datei enthält derzeit keine Detektionen (Sensor liefert evtl. nicht mehr).' : null,
      };
    },
  },
];
