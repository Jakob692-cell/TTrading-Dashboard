// NASA GIBS (Global Imagery Browse Services) — satellite imagery and science products as raster tiles.
// The browser loads the tiles directly (WMTS REST, EPSG:4326 "best"; CORS: Access-Control-Allow-Origin: *).
//
// Conventions verified live on 2026-12-20:
// - Tile URL: {WMTS}/{Layer}/default/{time}/{TileMatrixSet}/{z}/{y}/{x}.{ext}; static layers have no {time} segment.
// - {time} must be a full date YYYY-MM-DD (year-only or month-only → HTTP 400). GIBS snaps a date to the start
//   of its period (P1Y, P5D, …). Dates outside the valid intervals → HTTP 404 (without CORS header).
// - Sub-daily layers (geostationary PT10M, IMERG PT30M) need YYYY-MM-DDThh:mm:ssZ; a date alone means 00:00Z.
//   They are therefore offered as image sequences (dataset gibs.geo.frames); their plain `url` uses the GIBS
//   keyword "default" (= latest image) and needs no time at all. GIBS lists a new time step before all of its
//   servers deliver it; gibs.geo.frames therefore leaves out the newest steps until sample tiles load (see there).
// - Tile matrix: 512-px tiles, top-left corner 180°W/90°N, level 0 = 2x1 tiles of 288° (client scheme 'wmts-gibs').
// - A valid tile without data is HTTP 200 (transparent/black) and carries no "layer-time-actual" header.
const HOST = 'https://gibs.earthdata.nasa.gov';
const WMTS = `${HOST}/wmts/epsg4326/best`;
const CAPS = `${WMTS}/1.0.0/WMTSCapabilities.xml`;
const WMS = `${HOST}/wms/epsg4326/best/wms.cgi`;
const COLORMAPS = `${HOST}/colormaps/v1.3`;
const LEVELS = { '2km': 5, '1km': 6, '500m': 7, '250m': 8, '31.25m': 11, '15.625m': 12 }; // highest TileMatrix per set (capabilities)
const CREDIT = "Imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS)";

export const source = {
  id: 'gibs',
  name: 'NASA GIBS – Global Imagery Browse Services',
  homepage: 'https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api',
  license: 'NASA Open Data (freie und offene Nutzung, kein Schlüssel); Quellenangabe laut GIBS erbeten. Einzelprodukte mit Zusatzangaben (Copernicus Sentinel, JMA Himawari, CIESIN GPW, OpenStreetMap) siehe Ebenen',
  attribution: "We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS).",
  categories: ['base', 'weather', 'environment', 'natural', 'maritime', 'population'],
  auth: 'none',
  spatial: 'global; Kachelraster EPSG:4326 mit 2 km bis 15,6 m je Pixel (TileMatrixSets 2km, 1km, 500m, 250m, 31.25m, 15.625m)',
  temporal: 'je Produkt: 10 Minuten (geostationär), 30 Minuten (IMERG), täglich, 5-/8-Tage, jährlich oder statisch',
  update: 'NRT-Tagesprodukte meist 3–5 Stunden nach dem Überflug, geostationäre Bilder etwa 30–60 Minuten verzögert',
  history: 'je Produkt, teils ab 1992/2000; geostationäre Ebenen nur als rollierendes Archiv von einigen Monaten',
  limits: 'keine festen Limits veröffentlicht; Kacheln werden vom Browser direkt geladen, der Server ruft nur Capabilities, DescribeDomains, Colormaps und wenige 1-kB-Prüfkacheln ab',
  reliability: 'hoch (amtlicher NASA-Dienst); einzelne Produkte enden mit ihren Missionen (Terra, Suomi NPP)',
  hosts: { 'gibs.earthdata.nasa.gov': { minIntervalMs: 150, concurrency: 2 } },
};

// ---- colormap XML (v1.3) → legend ---------------------------------------------------------------------------
const attr = (s, n) => { const m = new RegExp(`\\b${n}=["']([^"']*)["']`).exec(s); return m ? m[1] : null; };
const dec = (s) => (s == null ? s : s.replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
const hex = (rgb) => '#' + String(rgb).split(',').map((x) => (+x).toString(16).padStart(2, '0')).join('');
const num = (s) => (/^[+-]?INF$/i.test(s.trim()) ? (s.trim()[0] === '-' ? -Infinity : Infinity) : Number(s));
const sig = (v) => Number(v.toPrecision(4));

function parseColormap(xml) {
  const maps = [];
  for (const m of xml.matchAll(/<ColorMap\b([^>]*)>([\s\S]*?)<\/ColorMap>/g)) {
    const head = m[1], body = m[2], entries = [], legend = [];
    for (const e of body.matchAll(/<ColorMapEntry\b([^>]*)\/>/g)) {
      const a = e[1], v = attr(a, 'value') ?? attr(a, 'sourceValue'), rgb = attr(a, 'rgb');
      if (!rgb) continue;
      let lo = null, hi = null;
      if (v) { const p = v.replace(/[[\]()]/g, '').split(','); lo = num(p[0]); hi = p.length > 1 ? num(p[1]) : lo; }
      entries.push({ color: hex(rgb), transparent: attr(a, 'transparent') === 'true', nodata: attr(a, 'nodata') === 'true', lo, hi, ref: attr(a, 'ref') });
    }
    const lg = /<Legend\b([^>]*)>([\s\S]*?)<\/Legend>/.exec(body);
    if (lg) for (const e of lg[2].matchAll(/<LegendEntry\b([^>]*)\/>/g)) { const a = e[1], rgb = attr(a, 'rgb'); if (rgb) legend.push({ color: hex(rgb), label: dec(attr(a, 'tooltip')), id: attr(a, 'id') }); }
    maps.push({ title: dec(attr(head, 'title')), units: dec(attr(head, 'units')), type: lg ? attr(lg[1], 'type') : null, minLabel: lg ? dec(attr(lg[1], 'minLabel')) : null, maxLabel: lg ? dec(attr(lg[1], 'maxLabel')) : null, entries, legend });
  }
  return maps;
}

/** Main colour scale of a GIBS colormap: numeric stops [[value, '#rrggbb'], …] or classes [{color, label}, …]. */
function legendFromColormap(xml) {
  const maps = parseColormap(xml);
  const vis = (m) => m.entries.filter((e) => !e.transparent && !e.nodata);
  const cand = maps.filter((m) => vis(m).length).sort((a, b) => vis(b).length - vis(a).length);
  const main = cand[0];
  if (!main) return null;
  const ents = vis(main);
  const base = { title: main.title, unit: main.units || null, minLabel: main.minLabel, maxLabel: main.maxLabel, others: cand.slice(1).map((m) => ({ title: m.title, unit: m.units || null, entries: vis(m).length })) };
  const numeric = ents.filter((e) => Number.isFinite(e.lo) || Number.isFinite(e.hi));
  if (main.type === 'classification' || numeric.length < 2) {
    const refs = new Set(ents.map((e) => e.ref)), seen = new Set(), classes = [];
    for (const g of main.legend) {
      if (g.id && !refs.has(g.id)) continue;
      const k = `${g.color}|${g.label}`;
      if (!seen.has(k)) { seen.add(k); classes.push({ color: g.color, label: g.label }); }
    }
    return { ...base, type: 'classes', classes, stops: classes.map((c) => [c.label, c.color]) };
  }
  const stops = [];
  numeric.forEach((e, i) => {
    let v = Number.isFinite(e.lo) ? e.lo : e.hi;
    if (i === 0 && /^\s*</.test(main.minLabel ?? '') && Number.isFinite(e.hi)) v = e.hi; // open first class "< x" → x
    if (Number.isFinite(v) && (!stops.length || v > stops[stops.length - 1][0])) stops.push([sig(v), e.color]);
  });
  const last = numeric[numeric.length - 1];
  if (Number.isFinite(last.hi) && last.hi > stops[stops.length - 1][0] && !/^\s*(≥|>)/.test(main.maxLabel ?? '')) stops.push([sig(last.hi), last.color]);
  return { ...base, type: 'ramp', stops };
}

// Static legends per colormap, derived with legendFromColormap() from the colormap XML files (≤ 9 stops each).
const LEG = {
  VIIRS_DayNightBand_At_Sensor_Radiance: { unit: 'nW/(cm² sr)', stops: [[0, '#070707'], [2.2, '#535353'], [4.5, '#787878'], [6.7, '#8f8f8f'], [9.8, '#a6a6a6'], [13.9, '#bcbcbc'], [19.4, '#d2d2d2'], [27.5, '#e9e9e9'], [38.2, '#ffffff']] },
  Clean_Longwave_Infrared_Window_Band: { unit: '°C', stops: [[-92.1, '#ffffff'], [-62.1, '#e60000'], [-33.1, '#00554d'], [-17.1, '#c0c0c0'], [-2.1, '#999999'], [12.4, '#747474'], [27.4, '#4d4d4d'], [41.9, '#272727'], [56.9, '#010101']] },
  GPM_Precipitation_Rate: { unit: 'mm/hr', stops: [[0.1, '#00764e'], [0.2239, '#009c14'], [0.4732, '#45c000'], [1.059, '#cfe700'], [2.371, '#ff980f'], [5.012, '#ff4233'], [11.22, '#da0000'], [23.71, '#8a0000'], [53.09, '#330000']] },
  MODIS_Cloud_Top_Temp: { unit: 'K', stops: [[150, '#660077'], [225, '#000064'], [235, '#0000ff'], [245, '#005000'], [255, '#00dc00'], [265, '#f0be40'], [275, '#7a5a03'], [285, '#aa0000'], [350, '#ff0405']] },
  MODIS_Cloud_Top_Pressure: { unit: 'hPa', stops: [[1, '#660077'], [300, '#000064'], [400, '#0000ff'], [500, '#005000'], [600, '#00dc00'], [700, '#f0be40'], [800, '#7a5a03'], [900, '#aa0000'], [1100, '#ff0405']] },
  MODIS_Water_Vapor: { unit: 'cm', stops: [[0, '#a900ab'], [0.173, '#3a00d8'], [0.3105, '#004eee'], [0.5372, '#00a094'], [0.9641, '#6cf600'], [1.73, '#fdef00'], [3.105, '#ff9d00'], [5.372, '#ff4e00'], [9.641, '#b40000']] },
  MODIS_VIIRS_AOD: { unit: null, stops: [[0, '#fffdcd'], [0.095, '#ffe678'], [0.19, '#ffc94c'], [0.28, '#ff9e2d'], [0.375, '#ff701e'], [0.47, '#fb3712'], [0.565, '#e1100b'], [0.655, '#b8000e'], [5, '#7d000e']] },
  OMPS_Aerosol_Index: { unit: null, stops: [[0, '#ffffff'], [0.625, '#dfdf97'], [1.25, '#eaea3f'], [1.875, '#f4f300'], [2.5, '#cfcb00'], [3.125, '#ee4e00'], [3.75, '#e80b00'], [4.375, '#c00007'], [5, '#730019']] },
  AIRS_Carbon_Monoxide_Volume_Mixing_Ratio: { unit: 'ppbv', stops: [[0, '#fffdda'], [43.4, '#fffdc0'], [88.2, '#fde886'], [131.6, '#fd9950'], [175, '#eb4b3a'], [218.4, '#b3231b'], [263.2, '#9e2586'], [306.6, '#8436f7'], [350, '#2f054a']] },
  OMI_Nitrogen_Dioxide_Tropo_Column: { unit: 'molecules/cm²', stops: [[0, '#fffcc7'], [2540000000000000, '#ffea80'], [4980000000000000, '#ffd65d'], [7530000000000000, '#ffbc41'], [10100000000000000, '#ff9a29'], [12500000000000000, '#ff7c20'], [15100000000000000, '#ff5217'], [17500000000000000, '#f82c10'], [20000000000000000, '#7f000e']] },
  OMI_SO2_Lower_Troposphere: { unit: 'DU', stops: [[2, '#082864'], [5.75, '#0c56a0'], [9.5, '#2575b7'], [13.25, '#4695c8'], [17, '#70b1d7'], [20.75, '#a0cbe1'], [24.5, '#c7dbef'], [28.25, '#dfebf7'], [32, '#f7fbff']] },
  OMI_Ozone_DOAS_Total_Column: { unit: 'DU', stops: [[100, '#5e4fa2'], [150, '#5db8a9'], [200, '#93d3a4'], [250, '#c8e99e'], [300, '#eeee93'], [350, '#fdd783'], [400, '#fdae61'], [450, '#f57748'], [500, '#9e0142']] },
  AIRS_Methane_Volume_Mixing_Ratio: { unit: 'ppbv', stops: [[1600, '#f2f3f6'], [1650, '#c5e8c5'], [1700, '#ade1a2'], [1750, '#a7c96d'], [1800, '#c79f4f'], [1850, '#e07446'], [1900, '#e15050'], [1950, '#9e2c38'], [2000, '#3e0015']] },
  LIS_Very_High_Resolution_Lightning_Full_Climatology_LIS_Mean_Flash_Rate: { unit: 'Flashes/km²/year', stops: [[0.1, '#8e85a6'], [19, '#9666b3'], [37, '#b846bd'], [56, '#c92294'], [74, '#d6064e'], [93, '#e03d3a'], [111, '#eb986c'], [130, '#f7dfa3'], [150, '#f8fade']] },
  MODIS_Land_Surface_Temp: { unit: 'K', stops: [[200, '#c900ff'], [218.6, '#4900ff'], [237.8, '#004dff'], [256.4, '#00ebff'], [275, '#66ff12'], [293.6, '#dbff00'], [312.8, '#ffbe00'], [331.4, '#ff5e00'], [350, '#ff0100']] },
  MODIS_NDVI: { unit: null, stops: [[0.0001, '#f1ecec'], [0.0901, '#dfcec1'], [0.1751, '#b4a596'], [0.2651, '#a18064'], [0.3751, '#96ba20'], [0.5101, '#529800'], [0.6501, '#2e8001'], [0.8301, '#006401'], [1, '#001801']] },
  MODIS_EVI: { unit: null, stops: [[-0.2, '#e1e1e1'], [0.0563, '#e1d2c6'], [0.1201, '#b09f8e'], [0.1801, '#a18063'], [0.2826, '#96ba21'], [0.4101, '#4e9400'], [0.5376, '#217801'], [0.7251, '#003c01'], [1, '#000001']] },
  MODIS_NDSI_Snow_Cover: { unit: null, stops: [[1, '#f0f080'], [13, '#f0f08c'], [26, '#f0d285'], [38, '#f0d291'], [51, '#f0b48a'], [63, '#f09682'], [75, '#f0968e'], [88, '#f07f80'], [100, '#ff0000']] },
  MODIS_IGBP_Land_Cover_Type: { classes: [['#218a21', 'Evergreen Needleleaf Forests'], ['#31cc31', 'Evergreen Broadleaf Forests'], ['#98cc31', 'Deciduous Needleleaf Forests'], ['#96fa96', 'Deciduous Broadleaf Forests'], ['#8dba8d', 'Mixed Forests'], ['#ba8d8d', 'Closed Shrublands'], ['#f5deb3', 'Open Shrublands'], ['#daeb9d', 'Woody Savannas'], ['#ffd500', 'Savannas'], ['#f0b967', 'Grasslands'], ['#4783b5', 'Permanent Wetlands'], ['#faef73', 'Croplands'], ['#ff0000', 'Urban and Built-up Lands'], ['#999356', 'Cropland/Natural Vegetation Mosaics'], ['#ffffff', 'Permanent Snow and Ice'], ['#bfbfbd', 'Barren'], ['#86cae3', 'Water Bodies'], ['#646464', 'Unclassified']] },
  GPW_Population_Density_2020: { unit: 'persons / km²', stops: [[1, '#fff2d1'], [3, '#ffe3b6'], [7.5, '#fdd08e'], [17.5, '#fabc60'], [75, '#fb9f46'], [175, '#fb8138'], [325, '#f35228'], [700, '#da2122'], [1000, '#bd0026']] },
  SMAP_Analyzed_Soil_Moisture: { unit: 'm³/m³', stops: [[0, '#ffa200'], [0.088, '#ffee00'], [0.176, '#7dbe00'], [0.262, '#009e3e'], [0.35, '#00ffff'], [0.438, '#0047ff'], [0.526, '#0000b7'], [0.612, '#101064'], [0.7, '#505050']] },
  SMAP_Soil_Moisture: { unit: 'cm³/cm³', stops: [[0, '#ffa200'], [0.076, '#ffee00'], [0.151, '#7dbe00'], [0.224, '#009e3e'], [0.3, '#00ffff'], [0.376, '#0047ff'], [0.451, '#0000b7'], [0.524, '#101064'], [0.6, '#505050']] },
  MODIS_Flood: { classes: [['#32d2f5', 'Surface Water'], ['#ffff00', 'Recurring Flood'], ['#fa1e24', 'Flood'], ['#afafaf', 'Insufficient Data']] },
  OPERA_Dynamic_Surface_Water_Extent: { classes: [['#ffffff', 'Not Water'], ['#0000ff', 'Open Water'], ['#b4d5f4', 'Partial Surface Water'], ['#00ffff', 'Snow/Ice'], ['#afafaf', 'Cloud']] },
  GHRSST_Sea_Surface_Temperature: { unit: '°C', stops: [[0, '#2b001a'], [4.05, '#790677'], [7.95, '#1e124e'], [12, '#214ea1'], [16.05, '#2fa6f2'], [19.95, '#78d300'], [24, '#ffaf00'], [27.9, '#e03e00'], [32, '#6b0200']] },
  GHRSST_Sea_Surface_Temperature_Anomalies: { unit: '°C', stops: [[-3, '#6b00db'], [-2.2, '#2264f1'], [-1.5, '#18fce5'], [-0.7, '#b1ff98'], [0, '#cacab7'], [0.8, '#ffd025'], [1.5, '#ff7100'], [2.3, '#e60067'], [3, '#800000']] },
  VIIRS_Chlorophyll: { unit: 'mg/m³', stops: [[0.01, '#93006c'], [0.0262, '#3000cf'], [0.0664, '#0050ff'], [0.174, '#00faff'], [0.454, '#00ff00'], [1.152, '#f8ff00'], [3.013, '#ff8300'], [7.647, '#ff0700'], [20, '#690000']] },
  MODIS_Chlorophyll: { unit: 'mg/m³', stops: [[0.01, '#93006c'], [0.0262, '#3000cf'], [0.0664, '#0050ff'], [0.174, '#00faff'], [0.454, '#00ff00'], [1.152, '#f8ff00'], [3.013, '#ff8300'], [7.647, '#ff0700'], [20, '#690000']] },
  GHRSST_Sea_Ice_Concentration: { unit: '%', stops: [[0, '#111111'], [13, '#dc00dc'], [25, '#5c00ff'], [38, '#0094ff'], [50, '#00d98e'], [63, '#53c600'], [75, '#ffd400'], [88, '#ff0909'], [100, '#ffffff']] },
  MEaSUREs_Sea_Surface_Height_Anomalies: { unit: 'm', stops: [[-0.3, '#9e04ae'], [-0.22, '#5600fd'], [-0.15, '#004eff'], [-0.07, '#52fdd7'], [0, '#55f900'], [0.08, '#a4fd00'], [0.15, '#f3a000'], [0.23, '#ee3428'], [0.3, '#f9e1df']] },
  SMAP_Sea_Surface_Salinity: { unit: 'PSU', stops: [[30, '#5d0591'], [31.26, '#052279'], [32.49, '#37b2b3'], [33.75, '#49d960'], [35.02, '#479c00'], [36.24, '#dfce00'], [37.51, '#af1300'], [38.74, '#8e5655'], [40, '#cccccc']] },
};

const CLASS_DE = {
  'Evergreen Needleleaf Forests': 'Immergrüner Nadelwald', 'Evergreen Broadleaf Forests': 'Immergrüner Laubwald', 'Deciduous Needleleaf Forests': 'Sommergrüner Nadelwald',
  'Deciduous Broadleaf Forests': 'Sommergrüner Laubwald', 'Mixed Forests': 'Mischwald', 'Closed Shrublands': 'Geschlossenes Buschland', 'Open Shrublands': 'Offenes Buschland',
  'Woody Savannas': 'Baumsavanne', Savannas: 'Savanne', Grasslands: 'Grasland', 'Permanent Wetlands': 'Dauerhafte Feuchtgebiete', Croplands: 'Ackerland',
  'Urban and Built-up Lands': 'Siedlungs- und bebaute Flächen', 'Cropland/Natural Vegetation Mosaics': 'Mosaik Ackerland/natürliche Vegetation', 'Permanent Snow and Ice': 'Dauerhaft Schnee und Eis',
  Barren: 'Vegetationslos', 'Water Bodies': 'Wasserflächen', Unclassified: 'Nicht klassifiziert',
  'No Water': 'Kein Wasser', 'Surface Water': 'Oberflächenwasser (normal)', 'Recurring Flood': 'Wiederkehrende Überflutung', Flood: 'Überflutung', 'Insufficient Data': 'Unzureichende Daten',
  'No Data': 'Keine Daten', 'Not Water': 'Kein Wasser', 'Open Water': 'Offenes Wasser', 'Partial Surface Water': 'Teilweise Wasser', 'Snow/Ice': 'Schnee/Eis', Cloud: 'Wolke',
};

function legend(cm, title, o = {}) {
  const l = LEG[cm];
  if (!l) return undefined;
  if (l.classes) return { type: 'classes', title, items: l.classes.map(([color, en]) => ({ color, en, de: CLASS_DE[en] ?? en })) };
  return { type: 'ramp', title, unit: o.unit ?? l.unit ?? undefined, stops: o.scale ? l.stops.map(([v, c]) => [sig(v * o.scale), c]) : l.stops };
}

// ---- product table --------------------------------------------------------------------------------------------
const EU = [5, 1], AF = [5, 2], GE = [2, 1], GW = [1, 1], HI = [8, 1], OC = [4, 1], AR = [5, 0]; // verified level-3 sample tiles [x, y]
const day = (start, lag, o = {}) => ({ mode: 'day', start, lag, ...o });
const STATIC = { mode: 'none' };
const GEO = { mode: 'geo' };
const C_S2 = ' · contains modified Copernicus Sentinel data';
const C_NOAA = ' · GOES: NOAA';
const C_JMA = ' · Himawari: Japan Meteorological Agency (JMA)';

/** [id, GIBS layer, TileMatrixSet, ext, cat, nominal, time, preview tile, title, desc, extras] */
const PRODUCTS = [
  // --- true colour / base imagery
  ['gibs-viirs-noaa20-truecolor', 'VIIRS_NOAA20_CorrectedReflectance_TrueColor', '250m', 'jpg', 'base', 'DELAYED', day('2018-01-05', 1, { pt: '2026-12-18' }), EU,
    ['Satellitenbild VIIRS NOAA-20 (Echtfarben, täglich)', 'Satellite image VIIRS NOAA-20 (true colour, daily)'],
    ['Korrigierte Reflektanz in Echtfarben vom Sensor VIIRS auf NOAA-20, tägliches Mosaik im 250-m-Kachelraster. Nahe-Echtzeit: Das Bild des laufenden Tages füllt sich mit den Überflügen (ca. 13:30 Ortszeit), vollständig ist der Vortag. Wolken sind sichtbar.', 'Corrected reflectance in true colour from VIIRS on NOAA-20, daily mosaic on the 250 m tile grid. Near real time: the current day fills up with the overpasses (about 13:30 local time), the previous day is complete. Clouds are visible.']],
  ['gibs-viirs-noaa21-truecolor', 'VIIRS_NOAA21_CorrectedReflectance_TrueColor', '250m', 'jpg', 'base', 'DELAYED', day('2023-02-10', 1, { pt: '2026-12-18' }), EU,
    ['Satellitenbild VIIRS NOAA-21 (Echtfarben, täglich)', 'Satellite image VIIRS NOAA-21 (true colour, daily)'],
    ['Korrigierte Reflektanz in Echtfarben vom Sensor VIIRS auf NOAA-21 (jüngster JPSS-Satellit), tägliches Mosaik im 250-m-Kachelraster, verfügbar ab 10.02.2023. Der laufende Tag ist unvollständig, der Vortag vollständig.', 'Corrected reflectance in true colour from VIIRS on NOAA-21 (newest JPSS satellite), daily mosaic on the 250 m tile grid, available since 2023-02-10. The current day is incomplete, the previous day complete.']],
  ['gibs-modis-aqua-truecolor', 'MODIS_Aqua_CorrectedReflectance_TrueColor', '250m', 'jpg', 'base', 'DELAYED', day('2002-07-03', 1, { pt: '2026-12-18' }), EU,
    ['Satellitenbild MODIS Aqua (Echtfarben, täglich)', 'Satellite image MODIS Aqua (true colour, daily)'],
    ['Korrigierte Reflektanz in Echtfarben vom Sensor MODIS auf Aqua, tägliches Mosaik mit 250 m Auflösung, Archiv ab 03.07.2002. Zwischen den Überflugstreifen bleiben in niedrigen Breiten Lücken; in der Polarnacht keine Daten.', 'Corrected reflectance in true colour from MODIS on Aqua, daily mosaic at 250 m resolution, archive since 2002-07-03. Gaps remain between the swaths at low latitudes; no data during polar night.']],
  ['gibs-modis-terra-truecolor', 'MODIS_Terra_CorrectedReflectance_TrueColor', '250m', 'jpg', 'base', 'HISTORICAL', day('2000-02-24', 0, { end: '2026-12-01', pt: '2026-12-01' }), EU,
    ['Satellitenbild MODIS Terra (Echtfarben, Archiv 2000–2026)', 'Satellite image MODIS Terra (true colour, archive 2000–2026)'],
    ['Abgeschlossene Reihe: Korrigierte Reflektanz in Echtfarben von MODIS auf Terra, täglich mit 250 m Auflösung vom 24.02.2000 bis Anfang Dezember 2026 (GIBS führt die Reihe als beendet; laut Capabilities bis 02.12.2026, letzter Tag mit Bilddaten: 01.12.2026).', 'Completed series: corrected reflectance in true colour from MODIS on Terra, daily at 250 m resolution from 2000-02-24 to early December 2026 (GIBS lists the series as ended; capabilities say until 2026-12-02, last day with imagery: 2026-12-01).']],
  ['gibs-viirs-snpp-truecolor', 'VIIRS_SNPP_CorrectedReflectance_TrueColor', '250m', 'jpg', 'base', 'HISTORICAL', day('2015-11-24', 0, { end: '2026-11-02', pt: '2026-11-02' }), EU,
    ['Satellitenbild VIIRS Suomi NPP (Echtfarben, Archiv 2015–2026)', 'Satellite image VIIRS Suomi NPP (true colour, archive 2015–2026)'],
    ['Abgeschlossene Reihe: Korrigierte Reflektanz in Echtfarben von VIIRS auf Suomi NPP, täglich im 250-m-Kachelraster vom 24.11.2015 bis 02.11.2026 (letzter Tag nur teilweise abgedeckt). GIBS führt die Reihe als beendet.', 'Completed series: corrected reflectance in true colour from VIIRS on Suomi NPP, daily on the 250 m tile grid from 2015-11-24 to 2026-11-02 (last day only partly covered). GIBS lists the series as ended.']],
  ['gibs-viirs-noaa20-falsecolor', 'VIIRS_NOAA20_CorrectedReflectance_BandsM11-I2-I1', '250m', 'jpg', 'base', 'DELAYED', day('2018-01-05', 1, { pt: '2026-12-18' }), EU,
    ['Falschfarbenbild VIIRS NOAA-20 (Bänder M11-I2-I1)', 'False-colour image VIIRS NOAA-20 (bands M11-I2-I1)'],
    ['Korrigierte Reflektanz in Falschfarben (kurzwelliges Infrarot, nahes Infrarot, Rot) von VIIRS auf NOAA-20, täglich im 250-m-Raster. Vegetation erscheint grün, Brandflächen rotbraun, Schnee und Eis cyan, Wasser dunkel; aktive Brände leuchten rot.', 'Corrected reflectance in false colour (shortwave infrared, near infrared, red) from VIIRS on NOAA-20, daily on the 250 m grid. Vegetation appears green, burn scars red-brown, snow and ice cyan, water dark; active fires glow red.']],
  ['gibs-modis-aqua-falsecolor', 'MODIS_Aqua_CorrectedReflectance_Bands721', '250m', 'jpg', 'base', 'DELAYED', day('2002-07-03', 1, { pt: '2026-12-18' }), EU,
    ['Falschfarbenbild MODIS Aqua (Bänder 7-2-1)', 'False-colour image MODIS Aqua (bands 7-2-1)'],
    ['Korrigierte Reflektanz in Falschfarben (Bänder 7-2-1: kurzwelliges Infrarot, nahes Infrarot, Rot) von MODIS auf Aqua, täglich, Archiv ab 03.07.2002. Geeignet für Brandnarben, Überschwemmungen und die Unterscheidung von Schnee und Wolken.', 'Corrected reflectance in false colour (bands 7-2-1: shortwave infrared, near infrared, red) from MODIS on Aqua, daily, archive since 2002-07-03. Useful for burn scars, floods and telling snow from clouds.']],
  ['gibs-hls-sentinel2', 'HLS_S30_Nadir_BRDF_Adjusted_Reflectance', '31.25m', 'png', 'base', 'DELAYED', day('2015-11-28', 3, { pt: '2026-12-18' }), EU,
    ['Sentinel-2 hochaufgelöst (HLS S30, 30 m, täglich)', 'Sentinel-2 high resolution (HLS S30, 30 m, daily)'],
    ['Harmonized Landsat Sentinel-2 (HLS): bodennahe Reflektanz (Nadir, BRDF-korrigiert) der Sentinel-2-Satelliten mit 30 m Auflösung. Jeder Tag zeigt nur die an diesem Tag überflogenen Streifen (Wiederholrate einige Tage), Bereitstellung etwa 2–3 Tage nach der Aufnahme. Zoomstufen bis 11.', 'Harmonized Landsat Sentinel-2 (HLS): surface reflectance (nadir, BRDF-adjusted) of the Sentinel-2 satellites at 30 m resolution. Each day shows only the swaths acquired that day (revisit of a few days), available about 2–3 days after acquisition. Zoom levels up to 11.'], { credit: C_S2 }],
  ['gibs-hls-landsat', 'HLS_L30_Nadir_BRDF_Adjusted_Reflectance', '31.25m', 'png', 'base', 'DELAYED', day('2013-03-22', 3, { pt: '2026-12-18' }), EU,
    ['Landsat 8/9 hochaufgelöst (HLS L30, 30 m, täglich)', 'Landsat 8/9 high resolution (HLS L30, 30 m, daily)'],
    ['Harmonized Landsat Sentinel-2 (HLS): bodennahe Reflektanz (Nadir, BRDF-korrigiert) von Landsat 8 und 9 (OLI) mit 30 m Auflösung, Archiv ab 22.03.2013. Jeder Tag zeigt nur die überflogenen Streifen; Bereitstellung etwa 2–3 Tage nach der Aufnahme.', 'Harmonized Landsat Sentinel-2 (HLS): surface reflectance (nadir, BRDF-adjusted) from Landsat 8 and 9 (OLI) at 30 m resolution, archive since 2013-03-22. Each day shows only the acquired swaths; available about 2–3 days after acquisition.']],
  ['gibs-bluemarble-relief', 'BlueMarble_ShadedRelief_Bathymetry', '500m', 'jpg', 'base', 'HISTORICAL', STATIC, EU,
    ['Blue Marble mit Relief und Meerestiefen (2004)', 'Blue Marble with relief and bathymetry (2004)'],
    ['Statisches, wolkenfreies Erdbild „Blue Marble" (MODIS-Komposit vom August 2004, NASA Earth Observatory) mit Reliefschummerung und Meeresbodenrelief, 500 m Auflösung. Keine Aktualisierung.', 'Static cloud-free "Blue Marble" Earth image (MODIS composite of August 2004, NASA Earth Observatory) with shaded relief and bathymetry, 500 m resolution. Never updated.']],
  ['gibs-bluemarble', 'BlueMarble_NextGeneration', '500m', 'jpg', 'base', 'HISTORICAL', STATIC, EU,
    ['Blue Marble (August 2004)', 'Blue Marble (August 2004)'],
    ['Statisches, wolkenfreies Erdbild „Blue Marble Next Generation" (MODIS-Komposit vom August 2004, NASA Earth Observatory), 500 m Auflösung. Keine Aktualisierung.', 'Static cloud-free "Blue Marble Next Generation" Earth image (MODIS composite of August 2004, NASA Earth Observatory), 500 m resolution. Never updated.']],
  ['gibs-blackmarble-2016', 'VIIRS_Black_Marble', '500m', 'png', 'base', 'HISTORICAL', { mode: 'fixed', date: '2016-01-01' }, EU,
    ['Erde bei Nacht – Black Marble 2016', 'Earth at night – Black Marble 2016'],
    ['Jahreskomposit der nächtlichen Lichter 2016 („Black Marble", VIIRS auf Suomi NPP, NASA Earth Observatory), 500 m Auflösung. Statisches Produkt; GIBS bietet nur die Jahrgänge 2012 und 2016 an.', 'Annual composite of night-time lights 2016 ("Black Marble", VIIRS on Suomi NPP, NASA Earth Observatory), 500 m resolution. Static product; GIBS offers only the years 2012 and 2016.'], { credit: ' · Black Marble: NASA Earth Observatory' }],
  ['gibs-blackmarble-2012', 'VIIRS_Black_Marble', '500m', 'png', 'base', 'HISTORICAL', { mode: 'fixed', date: '2012-01-01' }, EU,
    ['Erde bei Nacht – Black Marble 2012', 'Earth at night – Black Marble 2012'],
    ['Jahreskomposit der nächtlichen Lichter 2012 („Black Marble", VIIRS auf Suomi NPP, NASA Earth Observatory), 500 m Auflösung. Statisches Produkt, zum Vergleich mit 2016.', 'Annual composite of night-time lights 2012 ("Black Marble", VIIRS on Suomi NPP, NASA Earth Observatory), 500 m resolution. Static product, for comparison with 2016.'], { credit: ' · Black Marble: NASA Earth Observatory' }],
  ['gibs-nightlights-daily', 'VIIRS_NOAA20_DayNightBand_At_Sensor_Radiance', '500m', 'png', 'base', 'DELAYED', day('2024-03-25', 1, { pt: '2026-12-18' }), EU,
    ['Nachtlichter täglich (VIIRS Day/Night-Band, NOAA-20)', 'Night lights daily (VIIRS Day/Night Band, NOAA-20)'],
    ['Nächtliche Strahldichte am Sensor (Day/Night-Band von VIIRS auf NOAA-20), jede Nacht neu, 500-m-Raster, verfügbar ab 25.03.2024. Unkorrigiert: Mondlicht, Wolken, Polarlichter und Brände sind mit im Bild.', 'Night-time at-sensor radiance (Day/Night Band of VIIRS on NOAA-20), new every night, 500 m grid, available since 2024-03-25. Uncorrected: moonlight, clouds, aurora and fires are part of the image.'],
    { cm: 'VIIRS_DayNightBand_At_Sensor_Radiance', lt: ['Strahldichte', 'Radiance'] }],
  ['gibs-nightlights-gapfilled', 'VIIRS_NOAA20_GapFilled_BRDF_Corrected_DayNightBand_Radiance', '500m', 'png', 'base', 'DELAYED', day('2018-01-05', 2, { pt: '2026-12-18' }), EU,
    ['Nachtlichter korrigiert und lückengefüllt (Black Marble, NOAA-20)', 'Night lights corrected and gap-filled (Black Marble, NOAA-20)'],
    ['Black-Marble-Nachtlichter von VIIRS auf NOAA-20: Mond- und atmosphärenkorrigierte Strahldichte, Wolkenlücken mit der jeweils letzten klaren Beobachtung gefüllt. Täglich, 500-m-Raster, etwa 2 Tage Verzug. Geeignet, um Veränderungen der Beleuchtung (Stromausfälle, Wachstum) zu verfolgen.', 'Black Marble night lights from VIIRS on NOAA-20: radiance corrected for moonlight and atmosphere, cloud gaps filled with the latest clear observation. Daily, 500 m grid, about 2 days behind. Useful for tracking changes in lighting (power outages, growth).'],
    { cm: 'VIIRS_DayNightBand_At_Sensor_Radiance', lt: ['Strahldichte', 'Radiance'] }],
  ['gibs-coastlines', 'Coastlines_15m', '15.625m', 'png', 'base', 'PERIODIC', STATIC, EU,
    ['Küstenlinien (Überlagerung)', 'Coastlines (overlay)'],
    ['Transparente Überlagerung mit Küstenlinien aus OpenStreetMap-Daten zur Orientierung auf Satellitenbildern, Zoomstufen bis 12. Statische Referenzebene, wird nur unregelmäßig erneuert.', 'Transparent overlay of coastlines from OpenStreetMap data for orientation on satellite images, zoom levels up to 12. Static reference layer, renewed only irregularly.'], { credit: ' · Coastlines: © OpenStreetMap contributors' }],

  // --- geostationary (image sequences)
  ['gibs-goes-east-geocolor', 'GOES-East_ABI_GeoColor', '1km', 'png', 'weather', 'DELAYED', GEO, GE,
    ['GOES-East GeoColor (Amerika, alle 10 Minuten)', 'GOES-East GeoColor (Americas, every 10 minutes)'],
    ['GeoColor des geostationären Satelliten GOES-East (ABI): tagsüber Echtfarben, nachts Infrarot-Komposit mit Stadtlichtern. Alle 10 Minuten, 1-km-Raster, etwa 30–60 Minuten verzögert; bedeckt Nord- und Südamerika samt Atlantik. Nur rollierendes Archiv von einigen Monaten.', 'GeoColor of the geostationary satellite GOES-East (ABI): true colour by day, infrared composite with city lights at night. Every 10 minutes, 1 km grid, about 30–60 minutes behind; covers North and South America and the Atlantic. Rolling archive of a few months only.'], { credit: C_NOAA }],
  ['gibs-goes-west-geocolor', 'GOES-West_ABI_GeoColor', '1km', 'png', 'weather', 'DELAYED', GEO, GW,
    ['GOES-West GeoColor (Pazifik, alle 10 Minuten)', 'GOES-West GeoColor (Pacific, every 10 minutes)'],
    ['GeoColor des geostationären Satelliten GOES-West (ABI): tagsüber Echtfarben, nachts Infrarot-Komposit. Alle 10 Minuten, 1-km-Raster, etwa 30–60 Minuten verzögert; bedeckt den Ostpazifik und das westliche Nordamerika. Nur rollierendes Archiv.', 'GeoColor of the geostationary satellite GOES-West (ABI): true colour by day, infrared composite at night. Every 10 minutes, 1 km grid, about 30–60 minutes behind; covers the eastern Pacific and western North America. Rolling archive only.'], { credit: C_NOAA }],
  ['gibs-goes-east-infrared', 'GOES-East_ABI_Band13_Clean_Infrared', '2km', 'png', 'weather', 'DELAYED', GEO, GE,
    ['GOES-East Infrarot 10,3 µm (Wolkentemperatur)', 'GOES-East infrared 10.3 µm (cloud temperature)'],
    ['Infrarotkanal 13 (10,3 µm, „Clean IR") von GOES-East: Helligkeitstemperatur der Wolkenobergrenzen bzw. der Oberfläche, Tag und Nacht, alle 10 Minuten im 2-km-Raster. Kalte, hohe Wolken (Gewitter) farbig hervorgehoben.', 'Infrared band 13 (10.3 µm, "clean IR") of GOES-East: brightness temperature of cloud tops or the surface, day and night, every 10 minutes on the 2 km grid. Cold, high clouds (thunderstorms) are highlighted in colour.'],
    { cm: 'Clean_Longwave_Infrared_Window_Band', lt: ['Helligkeitstemperatur', 'Brightness temperature'], credit: C_NOAA }],
  ['gibs-goes-west-infrared', 'GOES-West_ABI_Band13_Clean_Infrared', '2km', 'png', 'weather', 'DELAYED', GEO, GW,
    ['GOES-West Infrarot 10,3 µm (Wolkentemperatur)', 'GOES-West infrared 10.3 µm (cloud temperature)'],
    ['Infrarotkanal 13 (10,3 µm) von GOES-West: Helligkeitstemperatur der Wolkenobergrenzen bzw. der Oberfläche über dem Pazifik, Tag und Nacht, alle 10 Minuten im 2-km-Raster.', 'Infrared band 13 (10.3 µm) of GOES-West: brightness temperature of cloud tops or the surface over the Pacific, day and night, every 10 minutes on the 2 km grid.'],
    { cm: 'Clean_Longwave_Infrared_Window_Band', lt: ['Helligkeitstemperatur', 'Brightness temperature'], credit: C_NOAA }],
  ['gibs-himawari-infrared', 'Himawari_AHI_Band13_Clean_Infrared', '2km', 'png', 'weather', 'DELAYED', GEO, HI,
    ['Himawari-9 Infrarot 10,3 µm (Asien/Pazifik)', 'Himawari-9 infrared 10.3 µm (Asia/Pacific)'],
    ['Infrarotkanal 13 (10,3 µm) des japanischen geostationären Satelliten Himawari-9 (AHI): Helligkeitstemperatur über Ostasien, Australien und dem Westpazifik, Tag und Nacht, alle 10 Minuten im 2-km-Raster. GIBS bietet für Himawari kein GeoColor an.', 'Infrared band 13 (10.3 µm) of the Japanese geostationary satellite Himawari-9 (AHI): brightness temperature over East Asia, Australia and the western Pacific, day and night, every 10 minutes on the 2 km grid. GIBS offers no GeoColor for Himawari.'],
    { cm: 'Clean_Longwave_Infrared_Window_Band', lt: ['Helligkeitstemperatur', 'Brightness temperature'], credit: C_JMA }],
  ['gibs-himawari-visible', 'Himawari_AHI_Band3_Red_Visible_1km', '1km', 'png', 'weather', 'DELAYED', GEO, HI,
    ['Himawari-9 sichtbar 0,64 µm (Asien/Pazifik, nur tags)', 'Himawari-9 visible 0.64 µm (Asia/Pacific, daytime only)'],
    ['Sichtbarer Rotkanal 3 (0,64 µm) von Himawari-9 (AHI) als Graustufenbild, alle 10 Minuten im 1-km-Raster. Nur bei Tageslicht aussagekräftig; nachts ist das Bild dunkel.', 'Visible red band 3 (0.64 µm) of Himawari-9 (AHI) as a greyscale image, every 10 minutes on the 1 km grid. Meaningful in daylight only; the image is dark at night.'], { credit: C_JMA }],
  ['gibs-niederschlag-30min', 'IMERG_Precipitation_Rate_30min', '2km', 'png', 'weather', 'DELAYED', GEO, EU,
    ['Niederschlag weltweit (IMERG, halbstündlich)', 'Global precipitation (IMERG, half-hourly)'],
    ['Niederschlagsrate aus GPM IMERG (Mehrsatelliten-Schätzung aus Mikrowellen- und Infrarotdaten, ca. 10 km), alle 30 Minuten. Bereitstellung etwa 4–6 Stunden nach der Messung; Satellitenschätzung, kein Radar.', 'Precipitation rate from GPM IMERG (multi-satellite estimate from microwave and infrared data, about 10 km), every 30 minutes. Available about 4–6 hours after observation; satellite estimate, not radar.'],
    { cm: 'GPM_Precipitation_Rate', lt: ['Regenrate', 'Rain rate'], opacity: 0.8 }],

  // --- weather / atmosphere
  ['gibs-niederschlag-taeglich', 'IMERG_Precipitation_Rate', '2km', 'png', 'weather', 'DELAYED', day('2000-06-01', 2, { pt: '2026-12-18' }), EU,
    ['Niederschlag weltweit (IMERG, Tagesmittel)', 'Global precipitation (IMERG, daily mean)'],
    ['Mittlere Niederschlagsrate des Tages aus GPM IMERG (Mehrsatelliten-Schätzung, ca. 10 km), Archiv ab 01.06.2000. Etwa 2 Tage Verzug.', 'Mean precipitation rate of the day from GPM IMERG (multi-satellite estimate, about 10 km), archive since 2000-06-01. About 2 days behind.'],
    { cm: 'GPM_Precipitation_Rate', lt: ['Regenrate', 'Rain rate'], opacity: 0.8 }],
  ['gibs-wolkenobergrenze-temperatur', 'MODIS_Aqua_Cloud_Top_Temp_Day', '2km', 'png', 'weather', 'DELAYED', day('2002-07-03', 1, { pt: '2026-12-18' }), EU,
    ['Wolkenobergrenzen-Temperatur (MODIS Aqua, Tag)', 'Cloud top temperature (MODIS Aqua, day)'],
    ['Temperatur der Wolkenobergrenzen aus den Tagüberflügen von MODIS auf Aqua, tägliches Mosaik im 2-km-Raster. Niedrige Werte bedeuten hohe, kalte Wolken. Lücken zwischen den Überflugstreifen.', 'Temperature of cloud tops from the daytime overpasses of MODIS on Aqua, daily mosaic on the 2 km grid. Low values mean high, cold clouds. Gaps between the swaths.'],
    { cm: 'MODIS_Cloud_Top_Temp', lt: ['Wolkenobergrenzen-Temperatur', 'Cloud top temperature'], opacity: 0.8 }],
  ['gibs-wolkenobergrenze-druck', 'MODIS_Aqua_Cloud_Top_Pressure_Day', '2km', 'png', 'weather', 'DELAYED', day('2002-07-03', 1, { pt: '2026-12-18' }), EU,
    ['Wolkenobergrenzen-Druck (MODIS Aqua, Tag)', 'Cloud top pressure (MODIS Aqua, day)'],
    ['Luftdruck an den Wolkenobergrenzen (Maß für die Wolkenhöhe) aus den Tagüberflügen von MODIS auf Aqua, tägliches Mosaik im 2-km-Raster. Niedriger Druck bedeutet hohe Wolken.', 'Air pressure at cloud tops (a measure of cloud height) from the daytime overpasses of MODIS on Aqua, daily mosaic on the 2 km grid. Low pressure means high clouds.'],
    { cm: 'MODIS_Cloud_Top_Pressure', lt: ['Wolkenobergrenzen-Druck', 'Cloud top pressure'], opacity: 0.8 }],
  ['gibs-wasserdampf', 'MODIS_Aqua_Water_Vapor_5km_Day', '2km', 'png', 'weather', 'DELAYED', day('2002-07-03', 1, { pt: '2026-12-18' }), EU,
    ['Wasserdampf in der Luftsäule (MODIS Aqua, Tag)', 'Column water vapour (MODIS Aqua, day)'],
    ['Gesamter Wasserdampfgehalt der Luftsäule (niederschlagbares Wasser) aus den Tagüberflügen von MODIS auf Aqua, 5-km-Produkt im 2-km-Raster, täglich.', 'Total column water vapour (precipitable water) from the daytime overpasses of MODIS on Aqua, 5 km product on the 2 km grid, daily.'],
    { cm: 'MODIS_Water_Vapor', lt: ['Wasserdampf (Luftsäule)', 'Water vapour (column)'], opacity: 0.8 }],
  ['gibs-aerosol-aod', 'VIIRS_NOAA20_AOD_Deep_Blue_Land_Ocean', '2km', 'png', 'environment', 'DELAYED', day('2018-01-05', 1, { pt: '2026-12-18' }), AF,
    ['Aerosole – optische Dicke (VIIRS NOAA-20, Deep Blue)', 'Aerosols – optical depth (VIIRS NOAA-20, Deep Blue)'],
    ['Aerosol-optische Dicke (AOD) über Land und Ozean nach dem Deep-Blue-Verfahren, VIIRS auf NOAA-20, täglich im 2-km-Raster. Hohe Werte zeigen Staub, Rauch oder Dunst; unter Wolken keine Werte.', 'Aerosol optical depth (AOD) over land and ocean using the Deep Blue algorithm, VIIRS on NOAA-20, daily on the 2 km grid. High values indicate dust, smoke or haze; no values under clouds.'],
    { cm: 'MODIS_VIIRS_AOD', lt: ['Aerosol-optische Dicke', 'Aerosol optical depth'], opacity: 0.8 }],
  ['gibs-aerosol-index', 'OMPS_NOAA20_NadirMapper_AerosolIndex_380', '2km', 'png', 'environment', 'DELAYED', day('2025-04-28', 1, { pt: '2026-12-18' }), AF,
    ['Staub und Rauch – UV-Aerosolindex (OMPS NOAA-20)', 'Dust and smoke – UV aerosol index (OMPS NOAA-20)'],
    ['UV-Aerosolindex bei 380 nm vom OMPS Nadir Mapper auf NOAA-20: zeigt absorbierende Aerosole wie Wüstenstaub, Rauch und Vulkanasche, auch über Wolken. Täglich im 2-km-Raster (Sensorauflösung ca. 50 km), verfügbar ab 28.04.2025.', 'UV aerosol index at 380 nm from the OMPS Nadir Mapper on NOAA-20: shows absorbing aerosols such as desert dust, smoke and volcanic ash, also above clouds. Daily on the 2 km grid (sensor resolution about 50 km), available since 2025-04-28.'],
    { cm: 'OMPS_Aerosol_Index', lt: ['Aerosolindex', 'Aerosol index'], opacity: 0.8 }],
  ['gibs-kohlenmonoxid', 'AIRS_L2_Carbon_Monoxide_500hPa_Volume_Mixing_Ratio_Day', '2km', 'png', 'environment', 'DELAYED', day('2002-08-30', 1, { pt: '2026-12-18' }), AF,
    ['Kohlenmonoxid in 500 hPa (AIRS Aqua, Tag)', 'Carbon monoxide at 500 hPa (AIRS Aqua, day)'],
    ['Kohlenmonoxid-Mischungsverhältnis in etwa 5,5 km Höhe (500 hPa) vom Infrarotsondierer AIRS auf Aqua, Tagüberflüge, täglich. Erhöhte Werte stammen meist von Wald- und Buschbränden oder Industrieregionen. Sensorauflösung ca. 45 km.', 'Carbon monoxide mixing ratio at about 5.5 km altitude (500 hPa) from the infrared sounder AIRS on Aqua, daytime overpasses, daily. Elevated values mostly come from wildfires or industrial regions. Sensor resolution about 45 km.'],
    { cm: 'AIRS_Carbon_Monoxide_Volume_Mixing_Ratio', lt: ['Kohlenmonoxid', 'Carbon monoxide'], opacity: 0.8 }],
  ['gibs-stickstoffdioxid', 'TROPOMI_L2_Nitrogen_Dioxide_Tropospheric_Column', '2km', 'png', 'environment', 'DELAYED', day('2018-05-06', 3, { pt: '2026-12-17' }), EU,
    ['Stickstoffdioxid NO₂ (TROPOMI, Sentinel-5P)', 'Nitrogen dioxide NO₂ (TROPOMI, Sentinel-5P)'],
    ['Troposphärische NO₂-Säule von TROPOMI auf Sentinel-5P (ca. 5,5 × 3,5 km), täglich. Hohe Werte über Ballungsräumen, Kraftwerken und Schifffahrtsrouten. Die Verarbeitung braucht etwa 2–3 Tage; jüngere Tage sind lückenhaft.', 'Tropospheric NO₂ column from TROPOMI on Sentinel-5P (about 5.5 × 3.5 km), daily. High values over urban areas, power plants and shipping routes. Processing takes about 2–3 days; more recent days are patchy.'],
    { cm: 'OMI_Nitrogen_Dioxide_Tropo_Column', lt: ['NO₂-Säule (Troposphäre)', 'NO₂ column (troposphere)'], scale: 1e-15, unit: '10¹⁵ molec/cm²', opacity: 0.8, credit: C_S2 }],
  ['gibs-schwefeldioxid', 'TROPOMI_L2_Sulfur_Dioxide_Total_Vertical_Column', '2km', 'png', 'environment', 'DELAYED', day('2018-05-06', 2, { pt: '2026-12-18' }), EU,
    ['Schwefeldioxid SO₂ (TROPOMI, Sentinel-5P)', 'Sulphur dioxide SO₂ (TROPOMI, Sentinel-5P)'],
    ['Gesamtsäule Schwefeldioxid von TROPOMI auf Sentinel-5P, täglich. Dargestellt werden nur erhöhte Werte ab etwa 2 DU – vor allem Vulkanausbrüche und starke Industriequellen; große Teile der Karte bleiben daher leer.', 'Total column sulphur dioxide from TROPOMI on Sentinel-5P, daily. Only elevated values from about 2 DU are drawn – mainly volcanic eruptions and strong industrial sources; large parts of the map therefore stay empty.'],
    { cm: 'OMI_SO2_Lower_Troposphere', lt: ['SO₂-Säule', 'SO₂ column'], opacity: 0.85, credit: C_S2 }],
  ['gibs-ozon', 'OMI_Ozone_DOAS_Total_Column', '2km', 'png', 'environment', 'PERIODIC', day('2004-10-01', 21, { pt: '2026-11-29' }), EU,
    ['Ozon-Gesamtsäule (OMI Aura)', 'Total column ozone (OMI Aura)'],
    ['Ozon-Gesamtsäule (DOAS-Verfahren) vom Instrument OMI auf Aura, Tageskarten ab 01.10.2004. Werte unter etwa 220 DU kennzeichnen das Ozonloch. Die Bereitstellung hinkt derzeit rund 3 Wochen hinterher (Stand 20.12.2026: letzter Tag 29.11.2026).', 'Total column ozone (DOAS algorithm) from the OMI instrument on Aura, daily maps since 2004-10-01. Values below about 220 DU mark the ozone hole. Delivery currently lags by about 3 weeks (as of 2026-12-20: last day 2026-11-29).'],
    { cm: 'OMI_Ozone_DOAS_Total_Column', lt: ['Ozon-Gesamtsäule', 'Total column ozone'], opacity: 0.8 }],
  ['gibs-methan', 'AIRS_L2_Methane_400hPa_Volume_Mixing_Ratio_Day', '2km', 'png', 'environment', 'DELAYED', day('2002-08-30', 1, { pt: '2026-12-18' }), EU,
    ['Methan in 400 hPa (AIRS Aqua, Tag)', 'Methane at 400 hPa (AIRS Aqua, day)'],
    ['Methan-Mischungsverhältnis in etwa 7 km Höhe (400 hPa) vom Infrarotsondierer AIRS auf Aqua, Tagüberflüge, täglich. Zeigt großräumige Verteilung in der mittleren Troposphäre, keine einzelnen Lecks. Sensorauflösung ca. 45 km.', 'Methane mixing ratio at about 7 km altitude (400 hPa) from the infrared sounder AIRS on Aqua, daytime overpasses, daily. Shows the large-scale distribution in the mid-troposphere, not individual leaks. Sensor resolution about 45 km.'],
    { cm: 'AIRS_Methane_Volume_Mixing_Ratio', lt: ['Methan', 'Methane'], opacity: 0.8 }],
  ['gibs-blitz-klimatologie', 'LIS_Very_High_Resolution_Lightning_Full_Climatology_LIS_Mean_Flash_Rate', '2km', 'png', 'weather', 'HISTORICAL', { mode: 'fixed', date: '1998-01-01' }, AF,
    ['Blitzhäufigkeit – Klimatologie (TRMM LIS, 1998–2013)', 'Lightning frequency – climatology (TRMM LIS, 1998–2013)'],
    ['Mittlere jährliche Blitzrate aus der gesamten Messreihe des Lightning Imaging Sensor auf dem Satelliten TRMM (1998–2013), nur Tropen und Subtropen (etwa 38° Süd bis 38° Nord). Langjähriges Mittel, keine aktuellen Blitze.', 'Mean annual lightning flash rate from the full record of the Lightning Imaging Sensor on the TRMM satellite (1998–2013), tropics and subtropics only (about 38° south to 38° north). Long-term mean, not current lightning.'],
    { cm: 'LIS_Very_High_Resolution_Lightning_Full_Climatology_LIS_Mean_Flash_Rate', lt: ['Blitzrate', 'Flash rate'], unit: 'Blitze/km²/Jahr', opacity: 0.85 }],

  // --- land
  ['gibs-landtemperatur-tag', 'VIIRS_NOAA20_Land_Surface_Temp_Day', '1km', 'png', 'environment', 'DELAYED', day('2018-01-05', 1, { pt: '2026-12-18' }), AF,
    ['Landoberflächentemperatur am Tag (VIIRS NOAA-20)', 'Land surface temperature, day (VIIRS NOAA-20)'],
    ['Temperatur der Landoberfläche (nicht der Luft) aus den Tagüberflügen von VIIRS auf NOAA-20, 1-km-Raster, täglich. Nur bei wolkenfreiem Himmel; Angabe in Kelvin (273,15 K = 0 °C).', 'Temperature of the land surface (not of the air) from the daytime overpasses of VIIRS on NOAA-20, 1 km grid, daily. Clear sky only; values in kelvin (273.15 K = 0 °C).'],
    { cm: 'MODIS_Land_Surface_Temp', lt: ['Landoberflächentemperatur', 'Land surface temperature'], opacity: 0.8 }],
  ['gibs-landtemperatur-nacht', 'VIIRS_NOAA20_Land_Surface_Temp_Night', '1km', 'png', 'environment', 'DELAYED', day('2018-01-05', 1, { pt: '2026-12-18' }), AF,
    ['Landoberflächentemperatur in der Nacht (VIIRS NOAA-20)', 'Land surface temperature, night (VIIRS NOAA-20)'],
    ['Temperatur der Landoberfläche aus den Nachtüberflügen von VIIRS auf NOAA-20, 1-km-Raster, täglich. Nur bei wolkenfreiem Himmel; Angabe in Kelvin.', 'Temperature of the land surface from the night-time overpasses of VIIRS on NOAA-20, 1 km grid, daily. Clear sky only; values in kelvin.'],
    { cm: 'MODIS_Land_Surface_Temp', lt: ['Landoberflächentemperatur', 'Land surface temperature'], opacity: 0.8 }],
  ['gibs-vegetation-ndvi', 'VIIRS_NOAA20_NDVI_8Day', '500m', 'png', 'environment', 'DELAYED', day('2025-09-22', 2, { pt: '2026-12-18' }), EU,
    ['Vegetationsindex NDVI (VIIRS NOAA-20, 8 Tage gleitend)', 'Vegetation index NDVI (VIIRS NOAA-20, rolling 8 days)'],
    ['Normalized Difference Vegetation Index aus einem gleitenden 8-Tage-Fenster von VIIRS auf NOAA-20, 500-m-Raster, täglich neu berechnet, etwa 2 Tage Verzug; in GIBS verfügbar ab 22.09.2025. Hohe Werte bedeuten dichte, grüne Vegetation.', 'Normalized Difference Vegetation Index from a rolling 8-day window of VIIRS on NOAA-20, 500 m grid, recomputed daily, about 2 days behind; available in GIBS since 2025-09-22. High values mean dense green vegetation.'],
    { cm: 'MODIS_NDVI', lt: ['NDVI', 'NDVI'], opacity: 0.85 }],
  ['gibs-vegetation-evi', 'VIIRS_NOAA20_EVI_8Day', '500m', 'png', 'environment', 'DELAYED', day('2025-09-22', 2, { pt: '2026-12-18' }), EU,
    ['Vegetationsindex EVI (VIIRS NOAA-20, 8 Tage gleitend)', 'Vegetation index EVI (VIIRS NOAA-20, rolling 8 days)'],
    ['Enhanced Vegetation Index aus einem gleitenden 8-Tage-Fenster von VIIRS auf NOAA-20, 500-m-Raster, täglich neu berechnet. Gegenüber dem NDVI weniger gesättigt über dichter Vegetation und weniger empfindlich für Dunst.', 'Enhanced Vegetation Index from a rolling 8-day window of VIIRS on NOAA-20, 500 m grid, recomputed daily. Compared with NDVI less saturated over dense vegetation and less sensitive to haze.'],
    { cm: 'MODIS_EVI', lt: ['EVI', 'EVI'], opacity: 0.85 }],
  ['gibs-schneebedeckung', 'VIIRS_NOAA20_NDSI_Snow_Cover', '500m', 'png', 'environment', 'DELAYED', day('2018-01-05', 1, { pt: '2026-12-18' }), EU,
    ['Schneebedeckung (VIIRS NOAA-20, täglich)', 'Snow cover (VIIRS NOAA-20, daily)'],
    ['Schneebedeckung als Normalized Difference Snow Index (0–100) von VIIRS auf NOAA-20, 500-m-Raster, täglich. Nur bei Tageslicht und wolkenfreiem Himmel; Wolken und Nacht bleiben leer.', 'Snow cover as Normalized Difference Snow Index (0–100) from VIIRS on NOAA-20, 500 m grid, daily. Daylight and clear sky only; clouds and night stay empty.'],
    { cm: 'MODIS_NDSI_Snow_Cover', lt: ['Schnee-Index NDSI', 'Snow index NDSI'], opacity: 0.85 }],
  ['gibs-landbedeckung', 'MODIS_Combined_L3_IGBP_Land_Cover_Type_Annual', '500m', 'png', 'environment', 'HISTORICAL', { mode: 'year', start: '2001-01-01', lag: 0, end: '2024-01-01', pt: '2024-01-01' }, EU,
    ['Landbedeckung (MODIS, IGBP-Klassen, jährlich 2001–2024)', 'Land cover (MODIS, IGBP classes, yearly 2001–2024)'],
    ['Jährliche Landbedeckungskarte aus MODIS (Terra und Aqua) mit 17 IGBP-Klassen, 500 m Auflösung, Jahrgänge 2001 bis 2024. GIBS führt die Reihe als nicht mehr fortgesetzt.', 'Yearly land cover map from MODIS (Terra and Aqua) with 17 IGBP classes, 500 m resolution, years 2001 to 2024. GIBS lists the series as no longer continued.'],
    { cm: 'MODIS_IGBP_Land_Cover_Type', lt: ['Landbedeckung (IGBP)', 'Land cover (IGBP)'], opacity: 0.8 }],
  ['gibs-bevoelkerungsdichte', 'GPW_Population_Density_2020', '1km', 'png', 'population', 'ESTIMATED', STATIC, EU,
    ['Bevölkerungsdichte 2020 (GPWv4)', 'Population density 2020 (GPWv4)'],
    ['Bevölkerungsdichte für 2020 aus Gridded Population of the World v4 (CIESIN/SEDAC, an UN-Zahlen angepasst), ca. 1-km-Raster. Fortschreibung aus Zensusdaten um 2010 – eine Schätzung, keine Zählung für 2020. Statisches Produkt.', 'Population density for 2020 from Gridded Population of the World v4 (CIESIN/SEDAC, adjusted to UN figures), about 1 km grid. Extrapolated from census data around 2010 – an estimate, not a 2020 count. Static product.'],
    { cm: 'GPW_Population_Density_2020', lt: ['Bevölkerungsdichte', 'Population density'], unit: 'Personen/km²', opacity: 0.8, credit: ' · GPWv4: CIESIN, Columbia University / NASA SEDAC' }],
  ['gibs-bodenfeuchte-modell', 'SMAP_L4_Analyzed_Surface_Soil_Moisture', '2km', 'png', 'environment', 'ESTIMATED', day('2015-03-31', 3, { pt: '2026-12-17' }), EU,
    ['Bodenfeuchte Oberboden (SMAP L4, Modellanalyse 9 km)', 'Surface soil moisture (SMAP L4, model analysis 9 km)'],
    ['Feuchte der obersten 5 cm des Bodens aus der SMAP-Level-4-Analyse (Radiometermessungen in ein Landoberflächenmodell assimiliert, 9 km, Zustand 12 UTC), täglich, etwa 3 Tage Verzug. Modellgestützte Schätzung, flächendeckend.', 'Moisture of the top 5 cm of soil from the SMAP level 4 analysis (radiometer observations assimilated into a land surface model, 9 km, state at 12 UTC), daily, about 3 days behind. Model-based estimate, gap-free.'],
    { cm: 'SMAP_Analyzed_Soil_Moisture', lt: ['Bodenfeuchte', 'Soil moisture'], opacity: 0.8 }],
  ['gibs-bodenfeuchte-messung', 'SMAP_L3_Passive_Day_Soil_Moisture', '2km', 'png', 'environment', 'DELAYED', day('2015-03-31', 3, { pt: '2026-12-17' }), AF,
    ['Bodenfeuchte Oberboden (SMAP L3, Radiometer 36 km)', 'Surface soil moisture (SMAP L3, radiometer 36 km)'],
    ['Feuchte der obersten Bodenschicht aus den Morgenüberflügen des SMAP-Radiometers (36 km), täglich; je Tag nur die überflogenen Streifen, keine Werte über dichtem Wald und gefrorenem Boden. Etwa 3 Tage Verzug.', 'Moisture of the topmost soil layer from the morning overpasses of the SMAP radiometer (36 km), daily; only the swaths of the day, no values over dense forest and frozen ground. About 3 days behind.'],
    { cm: 'SMAP_Soil_Moisture', lt: ['Bodenfeuchte', 'Soil moisture'], opacity: 0.8 }],
  ['gibs-ueberflutung', 'VIIRS_Combined_Flood_3-Day', '250m', 'png', 'natural', 'DELAYED', day('2025-06-03', 1, { pt: '2026-12-18' }), EU,
    ['Überflutungsflächen (VIIRS, 3-Tage-Fenster)', 'Flood extent (VIIRS, 3-day window)'],
    ['Überflutungsprodukt aus VIIRS auf NOAA-20 und NOAA-21: Wasserflächen der letzten 3 Tage im Vergleich zu normalem Oberflächenwasser, 250-m-Raster, täglich, in GIBS ab 03.06.2025. Wolken- und Geländeschatten können Fehlalarme erzeugen.', 'Flood product from VIIRS on NOAA-20 and NOAA-21: water extent of the last 3 days compared with normal surface water, 250 m grid, daily, in GIBS since 2025-06-03. Cloud and terrain shadows can cause false alarms.'],
    { cm: 'MODIS_Flood', lt: ['Wasser/Überflutung', 'Water/flood'], opacity: 0.9 }],
  ['gibs-oberflaechenwasser', 'OPERA_L3_Dynamic_Surface_Water_Extent-HLS', '31.25m', 'png', 'environment', 'DELAYED', day('2016-01-07', 3, { pt: '2026-12-18' }), EU,
    ['Oberflächenwasser hochaufgelöst (OPERA DSWx, 30 m)', 'Surface water high resolution (OPERA DSWx, 30 m)'],
    ['Dynamische Wasserflächen aus Sentinel-2- und Landsat-Aufnahmen (OPERA DSWx-HLS, 30 m): offenes Wasser, teilweise Wasser, Schnee/Eis und Wolken je Aufnahmetag. Nur die überflogenen Streifen, etwa 2–3 Tage Verzug; Zoomstufen bis 11.', 'Dynamic surface water from Sentinel-2 and Landsat acquisitions (OPERA DSWx-HLS, 30 m): open water, partial water, snow/ice and cloud per acquisition day. Only the acquired swaths, about 2–3 days behind; zoom levels up to 11.'],
    { cm: 'OPERA_Dynamic_Surface_Water_Extent', lt: ['Wasserbedeckung', 'Surface water'], opacity: 0.9, credit: C_S2 }],

  // --- ocean / ice
  ['gibs-meerestemperatur', 'GHRSST_L4_MUR_Sea_Surface_Temperature', '1km', 'png', 'maritime', 'DELAYED', day('2002-06-01', 2, { pt: '2026-12-18' }), OC,
    ['Meeresoberflächentemperatur (MUR, 1 km, täglich)', 'Sea surface temperature (MUR, 1 km, daily)'],
    ['Lückenlose Tagesanalyse der Meeresoberflächentemperatur (GHRSST Level 4 MUR, ca. 1 km) aus mehreren Satelliten und Bojenmessungen, Archiv ab 01.06.2002, etwa 2 Tage Verzug. Analyse, daher auch unter Wolken Werte.', 'Gap-free daily analysis of sea surface temperature (GHRSST level 4 MUR, about 1 km) from several satellites and buoy measurements, archive since 2002-06-01, about 2 days behind. An analysis, so values exist under clouds too.'],
    { cm: 'GHRSST_Sea_Surface_Temperature', lt: ['Meeresoberflächentemperatur', 'Sea surface temperature'], opacity: 0.85, timeKind: 'RECONSTRUCTED' }],
  ['gibs-meerestemperatur-anomalie', 'GHRSST_L4_MUR_Sea_Surface_Temperature_Anomalies', '1km', 'png', 'maritime', 'DELAYED', day('2019-07-23', 2, { pt: '2026-12-18' }), OC,
    ['Meerestemperatur-Anomalie (MUR, täglich)', 'Sea surface temperature anomaly (MUR, daily)'],
    ['Abweichung der Meeresoberflächentemperatur (MUR-Analyse, ca. 1 km) vom langjährigen Mittel für den jeweiligen Tag, in GIBS ab 23.07.2019, etwa 2 Tage Verzug. Rot: wärmer als üblich (z. B. marine Hitzewellen, El Niño), Blau: kälter.', 'Departure of sea surface temperature (MUR analysis, about 1 km) from the long-term mean for the respective day, in GIBS since 2019-07-23, about 2 days behind. Red: warmer than usual (e.g. marine heatwaves, El Niño), blue: colder.'],
    { cm: 'GHRSST_Sea_Surface_Temperature_Anomalies', lt: ['Temperaturabweichung', 'Temperature anomaly'], opacity: 0.85, timeKind: 'RECONSTRUCTED' }],
  ['gibs-chlorophyll', 'VIIRS_NOAA20_Chlorophyll_a', '1km', 'png', 'environment', 'DELAYED', day('2017-12-13', 1, { pt: '2026-12-18' }), OC,
    ['Chlorophyll im Meer (VIIRS NOAA-20, täglich)', 'Ocean chlorophyll (VIIRS NOAA-20, daily)'],
    ['Chlorophyll-a-Konzentration an der Meeresoberfläche (Maß für Phytoplankton, Algenblüten) von VIIRS auf NOAA-20, 1-km-Raster, täglich. Nur bei wolkenfreiem Himmel und Tageslicht, daher lückenhaft.', 'Chlorophyll a concentration at the sea surface (a measure of phytoplankton, algal blooms) from VIIRS on NOAA-20, 1 km grid, daily. Clear sky and daylight only, hence patchy.'],
    { cm: 'VIIRS_Chlorophyll', lt: ['Chlorophyll a', 'Chlorophyll a'], opacity: 0.85 }],
  ['gibs-chlorophyll-pace', 'OCI_PACE_Chlorophyll_a', '1km', 'png', 'environment', 'DELAYED', day('2024-02-25', 1, { pt: '2026-12-18' }), OC,
    ['Chlorophyll im Meer (PACE OCI, täglich)', 'Ocean chlorophyll (PACE OCI, daily)'],
    ['Chlorophyll-a-Konzentration vom hyperspektralen Ocean Color Instrument auf dem NASA-Satelliten PACE, 1-km-Raster, täglich, verfügbar ab 25.02.2024. Nur bei wolkenfreiem Himmel und Tageslicht.', 'Chlorophyll a concentration from the hyperspectral Ocean Color Instrument on the NASA satellite PACE, 1 km grid, daily, available since 2024-02-25. Clear sky and daylight only.'],
    { cm: 'MODIS_Chlorophyll', lt: ['Chlorophyll a', 'Chlorophyll a'], opacity: 0.85 }],
  ['gibs-meereis', 'GHRSST_L4_MUR25_Sea_Ice_Concentration', '2km', 'png', 'maritime', 'DELAYED', day('2002-09-01', 2, { pt: '2026-12-18' }), AR,
    ['Meereis-Konzentration (MUR25, täglich)', 'Sea ice concentration (MUR25, daily)'],
    ['Anteil der eisbedeckten Meeresfläche in Prozent aus der GHRSST-Level-4-Analyse MUR25 (0,25°), Arktis und Antarktis, täglich, etwa 2 Tage Verzug.', 'Fraction of ice-covered sea surface in percent from the GHRSST level 4 analysis MUR25 (0.25°), Arctic and Antarctic, daily, about 2 days behind.'],
    { cm: 'GHRSST_Sea_Ice_Concentration', lt: ['Meereis-Konzentration', 'Sea ice concentration'], opacity: 0.85, timeKind: 'RECONSTRUCTED' }],
  ['gibs-meeresspiegel-anomalie', 'JPL_MEaSUREs_L4_Sea_Surface_Height_Anomalies', '2km', 'png', 'maritime', 'HISTORICAL', day('1992-09-30', 0, { end: '2019-01-22', pt: '2019-01-22' }), OC,
    ['Meeresspiegel-Anomalie (Altimetrie, Archiv 1992–2019)', 'Sea surface height anomaly (altimetry, archive 1992–2019)'],
    ['Abgeschlossene Reihe: Abweichung der Meeresoberflächenhöhe vom Mittel aus den Radaraltimetern TOPEX/Poseidon und Jason-1/-2/-3 (JPL MEaSUREs, Level 4), 5-Tage-Schritte vom 30.09.1992 bis 22.01.2019. GIBS bietet kein aktuelleres Meeresspiegelprodukt an.', 'Completed series: departure of sea surface height from the mean, from the radar altimeters TOPEX/Poseidon and Jason-1/-2/-3 (JPL MEaSUREs, level 4), 5-day steps from 1992-09-30 to 2019-01-22. GIBS offers no more recent sea level product.'],
    { cm: 'MEaSUREs_Sea_Surface_Height_Anomalies', lt: ['Höhenabweichung', 'Height anomaly'], opacity: 0.85, timeKind: 'RECONSTRUCTED' }],
  ['gibs-salzgehalt', 'SMAP_L3_Sea_Surface_Salinity_CAP_8Day_RunningMean', '2km', 'png', 'maritime', 'DELAYED', day('2015-05-08', 5, { pt: '2026-12-15' }), OC,
    ['Salzgehalt der Meeresoberfläche (SMAP, 8-Tage-Mittel)', 'Sea surface salinity (SMAP, 8-day mean)'],
    ['Salzgehalt der Meeresoberfläche aus dem SMAP-Radiometer (JPL-CAP-Verfahren), gleitendes 8-Tage-Mittel, täglich neu, etwa 5 Tage Verzug. Niedrige Werte an Flussmündungen und in Regengebieten.', 'Sea surface salinity from the SMAP radiometer (JPL CAP algorithm), rolling 8-day mean, updated daily, about 5 days behind. Low values at river mouths and in rainy regions.'],
    { cm: 'SMAP_Sea_Surface_Salinity', lt: ['Salzgehalt', 'Salinity'], opacity: 0.85 }],
].map(([id, layer, tms, ext, cat, nominal, time, pv, title, desc, x = {}]) => ({ id, layer, tms, ext, cat, nominal, time, pv, title: { de: title[0], en: title[1] }, desc: { de: desc[0], en: desc[1] }, ...x }));

// Active fires exist in the WMTS only as vector tiles; the GIBS WMS renders them as images.
const FIRES = [
  ['gibs-feuer-viirs-noaa20', 'VIIRS_NOAA20_Thermal_Anomalies_375m_All', '2020-01-01', 9, '#f02828',
    ['Brände und Hitzequellen (VIIRS NOAA-20, 375 m)', 'Fires and thermal anomalies (VIIRS NOAA-20, 375 m)'],
    ['Thermische Anomalien (aktive Brände, Gasfackeln, Vulkane) von VIIRS auf NOAA-20 mit 375 m Auflösung, Tag- und Nachtüberflüge eines Tages, vom GIBS-WMS als Rasterbild gezeichnet. Jeder Punkt ist eine Satellitendetektion, kein bestätigter Brand.', 'Thermal anomalies (active fires, gas flares, volcanoes) from VIIRS on NOAA-20 at 375 m resolution, day and night overpasses of one day, drawn as a raster image by the GIBS WMS. Each dot is a satellite detection, not a confirmed fire.']],
  ['gibs-feuer-viirs-noaa21', 'VIIRS_NOAA21_Thermal_Anomalies_375m_All', '2024-01-17', 9, '#f02828',
    ['Brände und Hitzequellen (VIIRS NOAA-21, 375 m)', 'Fires and thermal anomalies (VIIRS NOAA-21, 375 m)'],
    ['Thermische Anomalien von VIIRS auf NOAA-21 mit 375 m Auflösung, Tag- und Nachtüberflüge eines Tages, verfügbar ab 17.01.2024. Ergänzt NOAA-20 um weitere Überflugzeiten.', 'Thermal anomalies from VIIRS on NOAA-21 at 375 m resolution, day and night overpasses of one day, available since 2024-01-17. Complements NOAA-20 with further overpass times.']],
  ['gibs-feuer-modis', 'MODIS_Combined_Thermal_Anomalies_All', '2002-07-04', 8, '#ec6210',
    ['Brände und Hitzequellen (MODIS, 1 km, Archiv ab 2002)', 'Fires and thermal anomalies (MODIS, 1 km, archive since 2002)'],
    ['Thermische Anomalien von MODIS (Terra und Aqua kombiniert) mit 1 km Auflösung, Tageskarten ab 04.07.2002 – die längste einheitliche Brandzeitreihe. Seit dem Ende von Terra stammen neue Detektionen nur noch von Aqua.', 'Thermal anomalies from MODIS (Terra and Aqua combined) at 1 km resolution, daily maps since 2002-07-04 – the longest consistent fire record. Since the end of Terra new detections come from Aqua only.']],
];

const GEO_LAYERS = PRODUCTS.filter((p) => p.time.mode === 'geo');
const LEGEND_LAYERS = PRODUCTS.filter((p) => p.cm);
const USED = [...new Set([...PRODUCTS.map((p) => p.layer), ...FIRES.map((f) => f[1])])];
// The capabilities list a last day without any imagery (checked 2026-12-20: Terra 2026-12-02 is empty worldwide, 2026-12-01 is complete).
const SAMPLES = 6; // sample tiles per time step in gibs.geo.frames
const EMPTY_LAST_DAY = { MODIS_Terra_CorrectedReflectance_TrueColor: { listed: '2026-12-02', last: '2026-12-01' } };

// ---- time helpers -----------------------------------------------------------------------------------------------
const isoZ = (t) => new Date(t).toISOString().slice(0, 19) + 'Z';
const fullIso = (s) => (/T/.test(s) ? s : `${s}T00:00:00Z`);
const stepMs = (p) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(p); return m ? ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1000 : 0; };

/** The per-host rate limiter waits on an unref'ed timer; a one-shot run (scripts/try.mjs) would exit while a loader waits for its
 *  second request to the same host. This keeps the event loop alive for the duration of a loader. No effect inside the server. */
const keepAlive = async (fn) => { const k = setInterval(() => {}, 250); try { return await fn(); } finally { clearInterval(k); } };

/** last n timestamps (ascending, ms) of a list of [start, end, period] intervals */
function lastTimes(intervals, n) {
  const out = [];
  for (let i = intervals.length - 1; i >= 0 && out.length < n; i--) {
    const [a, b, per] = intervals[i], t0 = Date.parse(a), t1 = Date.parse(b), st = stepMs(per);
    if (!Number.isFinite(t0) || !Number.isFinite(t1) || !st) continue;
    for (let t = t1; t >= t0 && out.length < n; t -= st) out.push(t);
  }
  return out.reverse();
}

function layerBlock(xml, name) {
  const at = xml.indexOf(`<ows:Identifier>${name}</ows:Identifier>`);
  if (at < 0) return null;
  const s = xml.lastIndexOf('<Layer>', at), e = xml.indexOf('</Layer>', at);
  if (s < 0 || e < 0) return null;
  const b = xml.slice(s, e), one = (re) => re.exec(b)?.[1]?.trim() ?? null;
  const iv = [...b.matchAll(/<Value>([^<]+)<\/Value>/g)].map((m) => m[1].trim().split('/')).filter((p) => p.length === 3);
  const info = {
    title: dec(one(/<ows:Title[^>]*>([^<]*)<\/ows:Title>/)),
    matrixSet: one(/<TileMatrixSet>([^<]+)<\/TileMatrixSet>/),
    format: one(/<Format>([^<]+)<\/Format>/),
    colormap: one(/xlink:href=["']([^"']*\/colormaps\/v1\.3\/[^"']+\.xml)["']/),
  };
  if (!iv.length) return { ...info, static: true, start: null, end: null, period: null };
  const first = iv[0], last = iv[iv.length - 1], subdaily = /^PT/.test(last[2]);
  return {
    ...info, static: false, start: first[0].slice(0, 10), end: last[1].slice(0, 10), period: last[2], subdaily,
    startTime: fullIso(first[0]), endTime: fullIso(last[1]), default: one(/<Default>([^<]+)<\/Default>/), intervals: iv.length,
    ...(subdaily ? { lastIntervals: iv.slice(-4) } : {}),
  };
}

export const datasets = [
  {
    id: 'gibs.layers',
    title: 'NASA GIBS – verfügbare Zeiträume der verwendeten Ebenen (aus den WMTS-Capabilities)',
    nominal: 'DELAYED',
    ttlMs: 3 * 3600e3,
    staleOkMs: 7 * 24 * 3600e3,
    unit: null,
    sourceUrl: CAPS,
    async load(ctx) {
      const xml = await ctx.fetchText(CAPS, { timeoutMs: 120_000, maxBytes: 48 * 1024 * 1024 });
      const layers = {}, missing = [], changed = [];
      for (const name of USED) {
        const info = layerBlock(xml, name);
        if (info) layers[name] = info; else missing.push(name);
      }
      for (const [name, fix] of Object.entries(EMPTY_LAST_DAY)) {
        const i = layers[name];
        if (i?.end === fix.listed) Object.assign(i, { listedEnd: i.end, end: fix.last, endTime: fullIso(fix.last) });
      }
      for (const p of PRODUCTS) {
        const i = layers[p.layer];
        if (i && (i.matrixSet !== p.tms || !String(i.format).includes(p.ext === 'jpg' ? 'jpeg' : p.ext))) changed.push(`${p.layer}: ${i.matrixSet} ${i.format}`);
      }
      const n = Object.keys(layers).length;
      if (!n) throw new Error('GIBS-Capabilities enthalten keine der verwendeten Ebenen');
      const ends = Object.values(layers).map((l) => (l.endTime ? Date.parse(l.endTime) : NaN)).filter(Number.isFinite);
      const notes = [];
      if (missing.length) notes.push(`Nicht mehr in den Capabilities: ${missing.join(', ')}`);
      if (changed.length) notes.push(`Kachelraster/Format geändert: ${changed.join('; ')}`);
      return {
        data: {
          layers,
          tiling: { crs: 'EPSG:4326', topLeft: [-180, 90], tileSize: 512, level0: { cols: 2, rows: 1, tileDegrees: 288 }, maxLevel: LEVELS },
          timeFormat: 'YYYY-MM-DD (täglich und länger; GIBS rastet auf den Periodenbeginn ein) bzw. YYYY-MM-DDThh:mm:ssZ (PT10M/PT30M)',
          missing,
        },
        // daily products are dated 00:00Z and GIBS lists a new day as soon as its first swath exists, which can be a few
        // hours before that UTC day begins: the latest product time is never reported as lying in the future
        dataTime: ends.length ? Math.min(Math.max(...ends), Date.now()) : null,
        count: n,
        note: notes.length ? notes.join(' | ') : null,
      };
    },
  },
  {
    id: 'gibs.geo.frames',
    title: 'NASA GIBS – Bildfolge der letzten Zeitpunkte (geostationäre Satelliten, IMERG halbstündlich)',
    nominal: 'DELAYED',
    ttlMs: 5 * 60e3,
    refreshMs: 5 * 60e3,
    staleOkMs: 3 * 3600e3,
    unit: null,
    sourceUrl: 'https://nasa-gibs.github.io/gibs-api-docs/access-basics/',
    params: {
      layer: { default: 'GOES-East_ABI_GeoColor', enum: GEO_LAYERS.map((p) => p.layer) },
      n: { default: '12', type: 'number', min: 2, max: 36 },
    },
    load: (ctx, p) => keepAlive(async () => {
      const prod = GEO_LAYERS.find((g) => g.layer === p.layer);
      if (!prod) throw new Error(`unbekannte Ebene ${p.layer}`);
      const n = Math.min(36, Math.max(2, Math.round(Number(p.n) || 12)));
      const now = Date.now();
      let intervals = [], via = 'DescribeDomains', note = null;
      try {
        // WMTS DescribeDomains for the last 36 hours: <Domain>start/end/PT10M,start/end/PT10M,…</Domain> (gaps split the list)
        const xml = await ctx.fetchText(`${WMTS}/1.0.0/${prod.layer}/default/${prod.tms}/all/${isoZ(now - 36 * 3600e3)}--${isoZ(now + 600e3)}.xml`, { timeoutMs: 30_000 });
        const dom = /<Domain>([^<]*)<\/Domain>/.exec(xml)?.[1] ?? '';
        intervals = dom.split(',').map((s) => s.trim().split('/')).filter((a) => a.length === 3);
        if (!intervals.length) throw new Error('keine Zeitintervalle in der Antwort');
      } catch (e) {
        const r = await ctx.dataset('gibs.layers');
        intervals = r?.value?.layers?.[prod.layer]?.lastIntervals ?? [];
        via = 'capabilities';
        note = `DescribeDomains nicht verfügbar (${e.message}); Zeitpunkte aus den Capabilities abgeleitet.`;
      }
      const tileAt = (t) => `${WMTS}/${prod.layer}/default/${isoZ(t)}/${prod.tms}/{z}/{y}/{x}.${prod.ext}`;
      // GIBS lists a time step before all of its servers deliver it: for 10–30 minutes a share of the tile requests for the
      // newest one or two steps ends in HTTP 404 (measured 2026-12-20: 3 of 8 for the newest, 1 of 8 for the one before).
      // Such steps are left out: a step counts as served when SAMPLES small tiles (highest level, top row – about 1 kB
      // each) all load; at most three steps are dropped.
      const served = async (t) => {
        for (let x = 0; x < SAMPLES; x++) {
          const check = tileAt(t).replace('{z}', LEVELS[prod.tms]).replace('{y}', 0).replace('{x}', x);
          if ((await ctx.fetchUp(check, { as: 'buffer', timeoutMs: 15_000, retries: 0, okStatuses: [200, 404] })).status !== 200) return false;
        }
        return true;
      };
      const times = lastTimes(intervals, n + 3);
      let pending = 0;
      try {
        while (times.length > 1 && pending < 3 && !(await served(times[times.length - 1]))) { times.pop(); pending++; }
      } catch { /* check not possible: keep the list, the client probes the tiles itself */ }
      if (pending) note = [note, `${pending} neueste(r) gemeldete(r) Zeitpunkt(e) wird/werden von GIBS noch nicht vollständig ausgeliefert und ist/sind ausgelassen.`].filter(Boolean).join(' ');
      const frames = times.slice(-n).map((t) => ({ t, time: isoZ(t), url: tileAt(t) }));
      if (!frames.length) throw new Error(`GIBS meldet keine Zeitpunkte für ${prod.layer}`);
      return {
        data: { layer: prod.layer, frames, period: intervals[intervals.length - 1][2], scheme: 'wmts-gibs', tiling: 'geographic', matrixSet: prod.tms, maxLevel: LEVELS[prod.tms], format: prod.ext, via, pending },
        dataTime: frames[frames.length - 1].t,
        count: frames.length,
        note,
      };
    }),
  },
  {
    id: 'gibs.legend',
    title: 'NASA GIBS – Farbskala einer Ebene (aus der GIBS-Colormap-XML)',
    nominal: 'PERIODIC',
    ttlMs: 24 * 3600e3,
    staleOkMs: 90 * 24 * 3600e3,
    unit: null,
    sourceUrl: 'https://nasa-gibs.github.io/gibs-api-docs/access-advanced-topics/',
    params: { layer: { default: 'IMERG_Precipitation_Rate', enum: LEGEND_LAYERS.map((p) => p.layer) } },
    async load(ctx, p) {
      const prod = LEGEND_LAYERS.find((g) => g.layer === p.layer);
      if (!prod) throw new Error(`keine Colormap für ${p.layer}`);
      const url = `${COLORMAPS}/${prod.cm}.xml`;
      const res = await ctx.fetchUp(url, { as: 'text', timeoutMs: 30_000 });
      const lg = legendFromColormap(res.data);
      if (!lg || !lg.stops.length) throw new Error(`Colormap ${prod.cm} enthält keine Farbstufen`);
      const modified = Date.parse(res.headers?.get?.('last-modified') ?? '');
      return {
        data: { layer: prod.layer, colormap: url, ...lg },
        dataTime: Number.isFinite(modified) ? modified : null,
        count: lg.stops.length,
        note: lg.others.length ? `Weitere Skalen in dieser Colormap: ${lg.others.map((o) => `${o.title} (${o.entries})`).join(', ')}` : null,
      };
    },
  },
];

// ---- layer specs --------------------------------------------------------------------------------------------------
function gibsLayer(p) {
  const base = `${WMTS}/${p.layer}/default`, tail = `${p.tms}/{z}/{y}/{x}.${p.ext}`, t = p.time;
  const style = { scheme: 'wmts-gibs', tiling: 'geographic', minLevel: 0, maxLevel: LEVELS[p.tms], format: p.ext === 'png' ? 'png' : 'jpg', matrixSet: p.tms, tileSize: 512, opacity: p.opacity ?? 1, credit: CREDIT + (p.credit ?? '') };
  const preview = { z: 3, x: p.pv[0], y: p.pv[1] };
  if (t.mode === 'geo') Object.assign(style, { url: `${base}/default/${tail}`, frames: 'gibs.geo.frames', timeMode: 'none', timeInfo: { dataset: 'gibs.layers', key: p.layer } });
  else if (t.mode === 'none') Object.assign(style, { url: `${base}/${tail}`, timeMode: 'none' });
  else if (t.mode === 'fixed') { Object.assign(style, { url: `${base}/${t.date}/${tail}`, timeMode: 'none' }); preview.time = t.date; }
  else {
    Object.assign(style, { url: `${base}/{time}/${tail}`, timeMode: t.mode, timeLagDays: t.lag, timeStart: t.start, ...(t.end ? { timeEnd: t.end } : {}), timeInfo: { dataset: 'gibs.layers', key: p.layer } });
    preview.time = t.pt;
  }
  const lg = p.cm ? legend(p.cm, { de: p.lt[0], en: p.lt[1] }, p) : undefined;
  return {
    id: p.id, cat: p.cat, title: p.title, desc: p.desc, kind: 'raster', source: 'gibs', nominal: p.nominal, ...(p.timeKind ? { timeKind: p.timeKind } : {}),
    ...(t.mode === 'geo' ? { params: { layer: p.layer }, refreshMs: 5 * 60e3 } : {}),
    style, ...(lg ? { legend: lg } : {}), preview, defaultOn: false,
  };
}

const fireLayer = ([id, layer, start, maxLevel, color, title, desc]) => ({
  id, cat: 'natural', title: { de: title[0], en: title[1] }, desc: { de: desc[0], en: desc[1] }, kind: 'raster', source: 'gibs', nominal: 'DELAYED',
  style: {
    scheme: 'wms', url: `${WMS}?TIME={time}`, wmsLayers: layer, wmsParams: { format: 'image/png', transparent: 'true', version: '1.1.1' },
    tiling: 'geographic', minLevel: 0, maxLevel, format: 'png', opacity: 1, timeMode: 'day', timeLagDays: 1, timeStart: start,
    timeInfo: { dataset: 'gibs.layers', key: layer }, credit: CREDIT,
  },
  legend: { type: 'classes', title: { de: 'Detektion', en: 'Detection' }, items: [{ color, de: 'Thermische Anomalie (Brand oder andere Hitzequelle)', en: 'Thermal anomaly (fire or other heat source)' }] },
  preview: { z: 3, x: 8, y: 3, time: '2026-12-18' }, defaultOn: false,
});

export const layers = [...PRODUCTS.map(gibsLayer), ...FIRES.map(fireLayer)];
