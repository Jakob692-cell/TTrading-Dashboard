// RainViewer — global precipitation radar composite as a sequence of XYZ tile frames (browser loads the tiles directly).
export const source = {
  id: 'rainviewer',
  name: 'RainViewer – Regenradar-Komposit',
  homepage: 'https://www.rainviewer.com/api.html',
  license: 'RainViewer API Terms of Use: kostenlos nur für private und Bildungszwecke; Quellenangabe „Weather data by RainViewer" mit Link ist Pflicht',
  attribution: 'Weather data by RainViewer (https://www.rainviewer.com/)',
  categories: ['weather'],
  auth: 'none',
  spatial: 'Radarkomposit aus über 1.200 Wetterradaren (Abdeckung nur wo Radare vorhanden); Kacheln bis Zoom 7 (ca. 1,2 km/Pixel am Äquator)',
  temporal: '10 Minuten',
  update: 'alle 10 Minuten',
  history: 'nur die letzten 2 Stunden (13 Bilder); Nowcast und Satellitenbilder werden derzeit nicht mehr geliefert',
  limits: 'keine festen Limits veröffentlicht; Anbieter verlangt Caching und maßvolle Abrufe (bei Missbrauch IP-Sperre)',
  reliability: 'mittel (Drittanbieter-Komposit ohne Verfügbarkeitsgarantie; Radarartefakte und Abdeckungslücken möglich)',
  hosts: { 'api.rainviewer.com': { minIntervalMs: 3000, concurrency: 1 } },
};

// Tile template: {host}{path}/{size}/{z}/{x}/{y}/{color}/{smooth}_{snow}.png — colour scheme 2 = "Universal Blue",
// options 1_1 = smoothed, snow shown in its own colours (documentation: rainviewer.com/api/weather-maps-api.html).
const TILE = '/256/{z}/{x}/{y}/2/1_1.png';

export const datasets = [
  {
    id: 'rainviewer.frames',
    title: 'Regenradar – Bildfolge der letzten 2 Stunden',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    refreshMs: 5 * 60e3,
    staleOkMs: 30 * 60e3,
    unit: 'dBZ (Radarreflektivität, farbcodiert)',
    sourceUrl: 'https://api.rainviewer.com/public/weather-maps.json',
    async load(ctx) {
      const j = await ctx.fetchJson('https://api.rainviewer.com/public/weather-maps.json', { timeoutMs: 20_000 });
      if (typeof j?.host !== 'string' || !/^https:\/\/[a-z0-9.-]+$/i.test(j.host)) throw new Error('RainViewer: unerwartete Antwort (Kachel-Host fehlt)');
      const map = (list) => (Array.isArray(list) ? list : [])
        .filter((f) => Number.isFinite(f?.time) && typeof f.path === 'string' && /^\/[\w/.-]+$/.test(f.path))
        .map((f) => ({ t: f.time * 1000, url: `${j.host}${f.path}${TILE}` }))
        .sort((a, b) => a.t - b.t);
      const frames = map(j.radar?.past);
      const nowcast = map(j.radar?.nowcast); // extrapolated frames (forecast) are kept apart from the measured ones
      if (!frames.length) throw new Error('RainViewer lieferte keine Radarbilder');
      return {
        data: { frames, nowcast, tileSize: 256, maxZoom: 7, colorScheme: 2, generated: Number.isFinite(j.generated) ? j.generated * 1000 : null },
        dataTime: frames[frames.length - 1].t, count: frames.length,
        note: nowcast.length ? `${nowcast.length} Nowcast-Bilder (Extrapolation, keine Messung) stehen getrennt unter "nowcast".` : 'Nur gemessene Radarbilder; der Anbieter liefert derzeit keinen Nowcast.',
      };
    },
  },
];

// Official "Universal Blue" colour table (rainviewer.com/files/rainviewer_api_colors_table.csv), rain column
const DBZ = [[15, '#88ddee'], [20, '#00a3e0'], [25, '#0077aa'], [30, '#005588'], [35, '#ffee00'], [40, '#ffaa00'], [45, '#ff4400'], [50, '#c10000'], [55, '#ffaaff'], [60, '#ff77ff']];

export const layers = [
  {
    id: 'rainviewer-radar', cat: 'weather',
    title: { de: 'Regenradar (Bildfolge 2 Stunden)', en: 'Rain radar (2-hour sequence)' },
    desc: {
      de: 'Niederschlagsradar-Komposit von RainViewer: gemessene Radarreflektivität der letzten 2 Stunden in 10-Minuten-Schritten (Farbschema „Universal Blue", Schnee in Blautönen). Abdeckung nur im Bereich von Wetterradaren; maximale Zoomstufe 7. Nur private/Bildungsnutzung, Quellenangabe Pflicht.',
      en: 'Precipitation radar composite by RainViewer: measured radar reflectivity of the last 2 hours in 10-minute steps (colour scheme "Universal Blue", snow in blue shades). Coverage only within range of weather radars; maximum zoom 7. Personal/educational use only, attribution required.',
    },
    kind: 'raster', source: 'rainviewer', nominal: 'LIVE',
    refreshMs: 5 * 60e3,
    style: { scheme: 'xyz', frames: 'rainviewer.frames', tiling: 'webmercator', minLevel: 0, maxLevel: 7, format: 'png', opacity: 0.75, credit: 'Weather data by RainViewer – https://www.rainviewer.com/' },
    legend: { type: 'ramp', title: { de: 'Radarreflektivität (Regen)', en: 'Radar reflectivity (rain)' }, unit: 'dBZ', stops: DBZ },
    fields: [{ key: 't', de: 'Radarzeit', en: 'Radar time', fmt: 'datetime' }],
    defaultOn: false,
  },
];
