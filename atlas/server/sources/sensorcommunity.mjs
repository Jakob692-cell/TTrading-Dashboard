// Sensor.Community (formerly luftdaten.info) — particulate matter readings of volunteer-run low-cost sensors.
// These are NOT official measurements. Output is aggregated to 0.01° cells (median of the outdoor sensors in a cell):
// this keeps the payload small, dampens faulty sensors and avoids pinpointing private homes.
export const source = {
  id: 'sensorcommunity',
  name: 'Sensor.Community – Feinstaub-Bürgermessnetz',
  homepage: 'https://sensor.community/',
  license: 'Open Data Commons Database Contents License (DbCL) v1.0 (laut Fußzeile von sensor.community: „DB Contents License“)',
  attribution: 'Sensor.Community (https://sensor.community), DbCL 1.0 – nicht amtliche Bürgermessungen',
  categories: ['environment'],
  auth: 'none',
  spatial: 'weltweit, sehr dicht in Mitteleuropa (rund 9.000 Außensensoren)',
  temporal: 'Mittel der letzten 5 Minuten je Sensor',
  update: 'etwa alle 1–5 Minuten',
  history: 'Archiv unter archive.sensor.community (hier nicht eingebunden)',
  limits: 'keine festen Limits dokumentiert; große Datei (ca. 4–5 MB) – hier höchstens 1 Abruf je 10 Minuten',
  reliability: 'niedrig bis mittel – preiswerte, nicht geeichte Sensoren (meist SDS011); bei hoher Luftfeuchte und Nebel deutlich überhöhte Werte; nicht amtlich',
  hosts: { 'data.sensor.community': { minIntervalMs: 10_000, concurrency: 1 } },
};

const URL_DUST = 'https://data.sensor.community/static/v2/data.dust.min.json';
const median = (a) => { a.sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const r1 = (v) => Math.round(v * 10) / 10;

export const datasets = [
  {
    id: 'sensorcommunity.dust',
    title: 'Feinstaub aus Bürgermessungen (Sensor.Community, Zellmittel)',
    nominal: 'LIVE',
    ttlMs: 10 * 60e3,
    refreshMs: 10 * 60e3,
    staleOkMs: 2 * 3600e3,
    unit: 'µg/m³',
    sourceUrl: URL_DUST,
    async load(ctx) {
      const list = await ctx.fetchJson(URL_DUST, { timeoutMs: 120_000 });
      if (!Array.isArray(list)) throw new Error('Sensor.Community: unerwartetes Format');
      const sensors = new Map(); // newest plausible outdoor reading per sensor
      let indoor = 0, implausible = 0, noPos = 0, newest = 0;
      for (const rec of list) {
        const loc = rec.location ?? {};
        if (Number(loc.indoor) === 1) { indoor++; continue; }
        const lon = Number(loc.longitude), lat = Number(loc.latitude);
        if (loc.longitude == null || loc.latitude == null || !Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || (lon === 0 && lat === 0)) { noPos++; continue; }
        let pm10 = null, pm25 = null;
        for (const v of rec.sensordatavalues ?? []) {
          if (v.value_type === 'P1') pm10 = Number(v.value); else if (v.value_type === 'P2') pm25 = Number(v.value);
        }
        // measuring range of the common sensors is 0–999.9 µg/m³; PM2.5 is a subset of PM10
        if (pm25 == null || pm10 == null || !Number.isFinite(pm25) || !Number.isFinite(pm10) || pm25 < 0 || pm10 < 0 || pm25 > 999.9 || pm10 > 1999.9 || pm25 > pm10 + 1) { implausible++; continue; }
        const t = Date.parse(`${String(rec.timestamp).replace(' ', 'T')}Z`);
        if (!Number.isFinite(t)) { implausible++; continue; }
        if (t > newest) newest = t;
        const id = rec.sensor?.id ?? `${lon},${lat}`, prev = sensors.get(id);
        if (!prev || t > prev.t) sensors.set(id, { lon, lat, pm25, pm10, t });
      }
      const cells = new Map();
      for (const s of sensors.values()) {
        const x = Math.round(s.lon * 100), y = Math.round(s.lat * 100), k = `${x},${y}`;
        let c = cells.get(k);
        if (!c) cells.set(k, c = { x, y, pm25: [], pm10: [], t: 0 });
        c.pm25.push(s.pm25); c.pm10.push(s.pm10); if (s.t > c.t) c.t = s.t;
      }
      const lon = [], lat = [], pm25 = [], pm10 = [], cnt = [], t = [];
      for (const c of cells.values()) {
        lon.push(c.x / 100); lat.push(c.y / 100); cnt.push(c.pm25.length); pm25.push(r1(median(c.pm25))); pm10.push(r1(median(c.pm10))); t.push(c.t);
      }
      if (!lon.length) throw new Error('Sensor.Community lieferte keine verwertbaren Außenmessungen');
      return {
        data: { n: lon.length, lon, lat, pm25, pm10, cnt, t, sensors: sensors.size },
        dataTime: newest, count: lon.length,
        note: `Nicht amtliche Bürgermessungen mit preiswerten Sensoren (bei hoher Luftfeuchte oft überhöht). ${sensors.size} Außensensoren zu ${lon.length} Zellen von 0,01° zusammengefasst (Median je Zelle, 5-Minuten-Mittel). Verworfen: ${indoor} Innenraum-Meldungen, ${implausible} unplausible (außerhalb des Messbereichs oder PM2,5 > PM10), ${noPos} ohne Position.`,
      };
    },
  },
];

// PM2.5 bands of the European Air Quality Index (hourly values, µg/m³)
const PM25_STOPS = [[0, '#50f0e6'], [10, '#50ccaa'], [20, '#f0e641'], [25, '#ff5050'], [50, '#960032'], [75, '#7d2181']];

export const layers = [
  {
    id: 'sensorcommunity-feinstaub', cat: 'environment',
    title: { de: 'Feinstaub – Bürgermessungen (Sensor.Community)', en: 'Particulate matter – citizen sensors (Sensor.Community)' },
    desc: {
      de: 'Feinstaub (PM2,5 und PM10) aus dem Bürgermessnetz Sensor.Community: nicht amtliche Messungen mit preiswerten, nicht geeichten Sensoren, hier als Median je Zelle von 0,01° (ca. 1 km). Sehr dichte Abdeckung in Mitteleuropa, nahezu in Echtzeit. Bei hoher Luftfeuchte oder Nebel sind die Werte oft deutlich zu hoch – für amtliche Werte die UBA-Ebene verwenden.',
      en: 'Particulate matter (PM2.5 and PM10) from the Sensor.Community citizen network: non-official measurements with low-cost, uncalibrated sensors, shown as the median per 0.01° cell (about 1 km). Very dense coverage in Central Europe, near real time. Readings are often far too high in humid or foggy conditions – use the UBA layer for official values.',
    },
    kind: 'points', dataset: 'sensorcommunity.dust',
    options: [{ key: 'minPm25', de: 'PM2,5 mindestens', en: 'PM2.5 at least', type: 'range', min: 0, max: 100, step: 5, default: 0, filter: { field: 'pm25', op: '>=' } }],
    style: { shape: 'circle', size: 3.5, opacity: 0.85, color: { field: 'pm25', stops: PM25_STOPS } },
    legend: { type: 'ramp', title: { de: 'PM2,5 (Bürgermessung, 5-Minuten-Mittel)', en: 'PM2.5 (citizen sensors, 5-minute mean)' }, unit: 'µg/m³', stops: PM25_STOPS },
    fields: [
      { key: 'pm25', de: 'Feinstaub PM2,5 (Median der Zelle)', en: 'Particulate matter PM2.5 (cell median)', unit: 'µg/m³', fmt: '0.0' },
      { key: 'pm10', de: 'Feinstaub PM10 (Median der Zelle)', en: 'Particulate matter PM10 (cell median)', unit: 'µg/m³', fmt: '0.0' },
      { key: 'cnt', de: 'Sensoren in der Zelle', en: 'Sensors in cell', fmt: 'int' },
      { key: 't', de: 'Letzte Messung', en: 'Latest reading', fmt: 'datetime' },
    ],
    timeField: 't', defaultOn: false,
  },
];
