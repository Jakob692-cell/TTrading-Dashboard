// NOAA National Hurricane Center (NHC) / Central Pacific Hurricane Center — currently active tropical cyclones
// (Atlantic, eastern and central North Pacific) from the official CurrentStorms.json status file.
export const source = {
  id: 'nhc',
  name: 'NOAA National Hurricane Center (NHC)',
  homepage: 'https://www.nhc.noaa.gov/',
  license: 'Werk der US-Bundesregierung (NOAA/NWS) – gemeinfrei (public domain); Quellenangabe erbeten',
  attribution: 'NOAA / National Weather Service – National Hurricane Center',
  categories: ['weather', 'natural'],
  auth: 'none',
  spatial: 'Atlantik, östlicher und zentraler Nordpazifik',
  temporal: 'Stand der jeweils letzten Lagemeldung (Advisory)',
  update: 'alle 6 Stunden, bei Warnungen alle 3 Stunden',
  history: 'keine (nur aktive Systeme)',
  limits: 'keine dokumentierten; hier ein Abruf je 10 Minuten',
  reliability: 'hoch (amtlich)',
  hosts: { 'www.nhc.noaa.gov': { minIntervalMs: 2000, concurrency: 1 } },
};

const URL_STORMS = 'https://www.nhc.noaa.gov/CurrentStorms.json';
const CLS = {
  TD: ['Tropisches Tief', 'Tropical depression'], TS: ['Tropischer Sturm', 'Tropical storm'], HU: ['Hurrikan', 'Hurricane'], MH: ['Schwerer Hurrikan', 'Major hurricane'],
  STD: ['Subtropisches Tief', 'Subtropical depression'], STS: ['Subtropischer Sturm', 'Subtropical storm'], PTC: ['Posttropischer Wirbelsturm', 'Post-tropical cyclone'],
};
const BASIN = { al: ['Atlantik', 'Atlantic'], ep: ['Ostpazifik', 'Eastern Pacific'], cp: ['Zentralpazifik', 'Central Pacific'] };
/** Saffir–Simpson class from the 1-minute sustained wind in knots: −1 depression, 0 tropical storm, 1–5 hurricane category */
const saffir = (kt) => (kt == null ? null : kt >= 137 ? 5 : kt >= 113 ? 4 : kt >= 96 ? 3 : kt >= 83 ? 2 : kt >= 64 ? 1 : kt >= 34 ? 0 : -1);
const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const time = (v) => { const t = Date.parse(v ?? ''); return Number.isFinite(t) ? t : null; };

export const datasets = [
  {
    id: 'nhc.storms',
    title: 'Aktive tropische Wirbelstürme (NHC: Atlantik, Ost- und Zentralpazifik)',
    nominal: 'PERIODIC',
    ttlMs: 10 * 60e3,
    refreshMs: 15 * 60e3,
    staleOkMs: 6 * 3600e3,
    unit: 'Wind km/h (aus kn), Druck hPa',
    sourceUrl: URL_STORMS,
    async load(ctx) {
      const r = await ctx.fetchUp(URL_STORMS, { as: 'json' });
      const list = r.data?.activeStorms;
      if (!Array.isArray(list)) throw new Error('NHC: CurrentStorms.json ohne Feld activeStorms');
      const modified = time(r.headers?.get?.('last-modified'));
      const features = [];
      for (const s of list) {
        const lon = num(s.longitudeNumeric), lat = num(s.latitudeNumeric);
        if (lon == null || lat == null) continue;
        const kt = num(s.intensity), mph = num(s.movementSpeed), c = CLS[s.classification], b = BASIN[String(s.id ?? '').slice(0, 2).toLowerCase()];
        features.push({
          id: `nhc-${s.id}`, lon, lat, t: time(s.lastUpdate), title: `${c ? c[0] : s.classification ?? 'System'} ${s.name ?? ''}`.trim(), titleEn: `${c ? c[1] : s.classification ?? 'System'} ${s.name ?? ''}`.trim(),
          name: s.name ?? null, cls: s.classification ?? null, clsDe: c ? c[0] : s.classification ?? null, clsEn: c ? c[1] : s.classification ?? null,
          basinDe: b ? b[0] : null, basinEn: b ? b[1] : null, bin: s.binNumber ?? null,
          cat: saffir(kt), windKt: kt, wind: kt == null ? null : Math.round(kt * 1.852), pressure: num(s.pressure),
          moveDir: num(s.movementDir), moveSpeed: mph == null ? null : Math.round(mph * 1.609344),
          advNum: s.publicAdvisory?.advNum ?? null, advTime: time(s.publicAdvisory?.issuance),
          url: s.publicAdvisory?.url ?? s.forecastGraphics?.url ?? 'https://www.nhc.noaa.gov/', graphicsUrl: s.forecastGraphics?.url ?? null,
          coneKmz: s.trackCone?.kmzFile ?? null, trackKmz: s.forecastTrack?.kmzFile ?? null,
        });
      }
      const newest = features.reduce((m, f) => Math.max(m, f.t ?? 0), 0);
      return {
        data: { features, fileModified: modified },
        dataTime: newest || Date.now(), count: features.length,
        note: features.length
          ? 'Lage, Wind und Druck laut letzter Lagemeldung des NHC (alle 6 h, bei Warnungen alle 3 h); Kategorie aus der gemeldeten Windgeschwindigkeit abgeleitet (Saffir-Simpson).'
          : `Derzeit meldet das NHC keine aktiven tropischen Wirbelstürme (Stand des Abrufs${modified ? `; Statusdatei zuletzt geändert am ${new Date(modified).toISOString().slice(0, 16)}Z` : ''}).`,
      };
    },
  },
];

const SS = [[-1, '#5ebaff', 'Tropisches Tief (< 63 km/h)', 'Tropical depression (< 63 km/h)'], [0, '#00faf4', 'Tropischer Sturm (63–118 km/h)', 'Tropical storm (63–118 km/h)'],
  [1, '#ffffcc', 'Kategorie 1 (119–153 km/h)', 'Category 1 (119–153 km/h)'], [2, '#ffe775', 'Kategorie 2 (154–177 km/h)', 'Category 2 (154–177 km/h)'],
  [3, '#ffc140', 'Kategorie 3 (178–208 km/h)', 'Category 3 (178–208 km/h)'], [4, '#ff8f20', 'Kategorie 4 (209–251 km/h)', 'Category 4 (209–251 km/h)'],
  [5, '#ff6060', 'Kategorie 5 (≥ 252 km/h)', 'Category 5 (≥ 252 km/h)']];

export const layers = [
  {
    id: 'nhc-stuerme', cat: 'weather',
    title: { de: 'Tropische Wirbelstürme – NHC (Atlantik, Ostpazifik)', en: 'Tropical cyclones – NHC (Atlantic, East Pacific)' },
    desc: {
      de: 'Aktive tropische Tiefs, Stürme und Hurrikane laut National Hurricane Center der USA: Position, Windgeschwindigkeit, Kerndruck und Zugrichtung aus der jeweils letzten amtlichen Lagemeldung (alle 6 Stunden, bei Warnungen alle 3 Stunden). Außerhalb der Saison ist die Ebene leer.',
      en: 'Active tropical depressions, storms and hurricanes according to the US National Hurricane Center: position, wind speed, central pressure and motion from the latest official advisory (every 6 hours, every 3 hours when warnings are in effect). Outside the season the layer is empty.',
    },
    kind: 'points', dataset: 'nhc.storms',
    style: { shape: 'star', size: { field: 'wind', stops: [[40, 9], [120, 14], [250, 22]] }, color: { field: 'cat', map: Object.fromEntries(SS.map((c) => [c[0], c[1]])), default: '#b0b8c4' }, label: { field: 'title' } },
    legend: { type: 'classes', title: { de: 'Stärke nach Saffir-Simpson (aus dem Wind abgeleitet)', en: 'Saffir–Simpson strength (derived from wind)' }, items: SS.map((c) => ({ color: c[1], de: c[2], en: c[3] })) },
    fields: [
      { key: 'clsDe', de: 'Einstufung (NHC)', en: 'Classification (NHC, German)', fmt: 'text' },
      { key: 'wind', de: 'Maximaler Mittelwind (1 min)', en: 'Maximum sustained wind (1 min)', unit: 'km/h', fmt: 'int' },
      { key: 'windKt', de: 'Maximaler Mittelwind', en: 'Maximum sustained wind', unit: 'kn', fmt: 'int' },
      { key: 'cat', de: 'Saffir-Simpson-Kategorie (−1 Tief, 0 Sturm)', en: 'Saffir–Simpson category (−1 depression, 0 storm)', fmt: 'int' },
      { key: 'pressure', de: 'Kerndruck', en: 'Central pressure', unit: 'hPa', fmt: 'int' },
      { key: 'moveDir', de: 'Zugrichtung (wohin)', en: 'Direction of motion (towards)', unit: '°', fmt: 'deg' },
      { key: 'moveSpeed', de: 'Zuggeschwindigkeit', en: 'Forward speed', unit: 'km/h', fmt: 'int' },
      { key: 'basinDe', de: 'Becken', en: 'Basin (German)', fmt: 'text' },
      { key: 'advNum', de: 'Lagemeldung Nr.', en: 'Advisory no.', fmt: 'text' },
      { key: 't', de: 'Stand der Lagemeldung', en: 'Advisory time', fmt: 'datetime' },
      { key: 'graphicsUrl', de: 'Prognosegrafiken (NHC)', en: 'Forecast graphics (NHC)', fmt: 'url' },
      { key: 'url', de: 'Amtliche Lagemeldung', en: 'Official advisory', fmt: 'url' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
];
