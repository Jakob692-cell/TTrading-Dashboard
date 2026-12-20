// PEGELONLINE (Wasserstraßen- und Schifffahrtsverwaltung des Bundes) — gauges on German federal waterways:
// current water level (raw values, 15 min), discharge and water temperature where offered, official characteristic values.
export const source = {
  id: 'pegelonline',
  name: 'PEGELONLINE – Wasserstraßen- und Schifffahrtsverwaltung des Bundes (WSV)',
  homepage: 'https://www.pegelonline.wsv.de/',
  license: 'DL-DE->Zero-2.0 (Datenlizenz Deutschland – Zero – Version 2.0)',
  attribution: 'Quelle: Wasserstraßen- und Schifffahrtsverwaltung des Bundes (WSV), bereitgestellt durch PEGELONLINE',
  categories: ['natural', 'environment', 'maritime'],
  auth: 'none',
  spatial: 'ca. 700 Pegel an Bundeswasserstraßen und Küste, Deutschland',
  temporal: '15 Minuten (einzelne Pegel 1–60 Minuten)',
  update: 'laufend (Minuten)',
  history: '31 Tage über die REST-API',
  limits: 'keine dokumentierten; Stationsliste (1,5 MB) hier höchstens alle 10 Minuten',
  reliability: 'hoch (amtliche Messwerte, jedoch ungeprüfte Rohdaten)',
  hosts: { 'www.pegelonline.wsv.de': { minIntervalMs: 2000, concurrency: 1 } },
};

const URL_ALL = 'https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations.json?includeTimeseries=true&includeCurrentMeasurement=true&includeCharacteristicValues=true';
const MAX_AGE_MS = 24 * 3600e3;
// stateMnwMhw as delivered by the API: low = at/below mean low water (MNW), high = at/above mean high water (MHW)
const CLS = { low: 1, normal: 2, high: 3 };
const CLS_DE = { 1: 'niedrig (≤ MNW)', 2: 'normal (zwischen MNW und MHW)', 3: 'hoch (≥ MHW)', 0: 'ohne Einstufung' };
const num = (v, d = 1) => (Number.isFinite(v) ? +v.toFixed(d) : null);

export const datasets = [
  {
    id: 'pegelonline.levels',
    title: 'Wasserstände an Bundeswasserstraßen (PEGELONLINE)',
    nominal: 'LIVE',
    ttlMs: 10 * 60e3,
    refreshMs: 15 * 60e3,
    staleOkMs: 6 * 3600e3,
    unit: 'cm über Pegelnullpunkt (einzelne Pegel m+NN)',
    sourceUrl: 'https://www.pegelonline.wsv.de/webservice/dokuRestapi',
    async load(ctx) {
      const list = await ctx.fetchJson(URL_ALL, { timeoutMs: 90_000 });
      if (!Array.isArray(list) || !list.length) throw new Error('PEGELONLINE lieferte keine Stationsliste');
      const now = Date.now(), features = [];
      let newest = 0, stale = 0, noCoord = 0, noLevel = 0;
      for (const s of list) {
        const w = (s.timeseries ?? []).find((x) => x.shortname === 'W');
        const cm = w?.currentMeasurement;
        const t = cm?.timestamp ? Date.parse(cm.timestamp) : NaN;
        if (!w || !Number.isFinite(cm?.value) || !Number.isFinite(t)) { noLevel++; continue; }
        if (!Number.isFinite(s.longitude) || !Number.isFinite(s.latitude)) { noCoord++; continue; }
        if (now - t > MAX_AGE_MS) { stale++; continue; }
        if (t > newest) newest = t;
        // characteristic values are only used when gauge and reference value are both given in cm above gauge zero
        const cv = w.unit === 'cm' ? Object.fromEntries((w.characteristicValues ?? []).filter((c) => c.unit === 'cm' && Number.isFinite(c.value)).map((c) => [c.shortname, c.value])) : {};
        const fresh = (short) => {
          const m = (s.timeseries ?? []).find((x) => x.shortname === short)?.currentMeasurement;
          return m && Number.isFinite(m.value) && now - Date.parse(m.timestamp) <= MAX_AGE_MS ? m.value : null;
        };
        const cls = CLS[cm.stateMnwMhw] ?? 0;
        features.push({
          id: s.uuid, lon: +s.longitude.toFixed(4), lat: +s.latitude.toFixed(4), t, title: s.longname ?? s.shortname,
          water: s.water?.longname ?? null, km: Number.isFinite(s.km) ? s.km : null, agency: s.agency ?? null, number: s.number ?? null,
          w: num(cm.value), unit: w.unit ?? null,
          cls, clsDe: CLS_DE[cls], state: cm.stateMnwMhw ?? null, stateNav: cm.stateNswHsw ?? null,
          mnw: cv.MNW ?? null, mw: cv.MW ?? null, mhw: cv.MHW ?? null, hhw: cv.HHW ?? null, hsw: cv.HSW ?? null,
          dMw: cv.MW != null ? num(cm.value - cv.MW) : null,
          q: num(fresh('Q')), wt: num(fresh('WT')),
          url: s.number ? `https://www.pegelonline.wsv.de/gast/stammdaten?pegelnr=${s.number}` : null,
        });
      }
      if (!features.length) throw new Error('PEGELONLINE: kein Pegel mit aktuellem Wasserstand');
      return {
        data: { features }, dataTime: newest, count: features.length,
        note: `Ungeprüfte Rohdaten. Einstufung niedrig/normal/hoch und Kennwerte (MNW, MW, MHW, HHW, HSW) stammen aus der API und liegen nicht für alle Pegel vor; dMw = Wasserstand − Mittelwasser. `
          + `Nicht dargestellt: ${stale} Pegel mit Messwert älter als 24 h, ${noCoord} ohne Koordinaten, ${noLevel} ohne Wasserstandsreihe.`,
      };
    },
  },
];

const COL = { 1: '#ffb020', 2: '#4c8dff', 3: '#ff4d3d', 0: '#8b949e' };

export const layers = [
  {
    id: 'pegelonline-wasserstand', cat: 'natural',
    title: { de: 'Wasserstände (PEGELONLINE)', en: 'Water levels (PEGELONLINE)' },
    desc: {
      de: 'Aktuelle Wasserstände an Pegeln der Bundeswasserstraßen und der Küste (amtliche, ungeprüfte Rohwerte, meist 15-minütlich). Farbe: Einstufung der WSV gegenüber mittlerem Niedrig-/Hochwasser (MNW/MHW), soweit Kennwerte vorliegen. Pegel ohne aktuellen Wert (> 24 h) fehlen.',
      en: 'Current water levels at gauges on German federal waterways and the coast (official, unverified raw values, mostly every 15 minutes). Colour: classification by the waterways administration against mean low/high water (MNW/MHW) where reference values exist. Gauges without a recent value (> 24 h) are omitted.',
    },
    kind: 'points', dataset: 'pegelonline.levels',
    style: { shape: 'circle', size: 5, color: { field: 'cls', map: COL, default: '#8b949e' }, pulse: { field: 't', withinMs: 20 * 60e3 } },
    legend: { type: 'classes', title: { de: 'Wasserstand gegenüber MNW / MHW (WSV)', en: 'Water level vs. MNW / MHW (WSV)' }, items: [
      { color: COL[3], de: 'hoch (≥ mittleres Hochwasser)', en: 'high (≥ mean high water)' },
      { color: COL[2], de: 'normal', en: 'normal' },
      { color: COL[1], de: 'niedrig (≤ mittleres Niedrigwasser)', en: 'low (≤ mean low water)' },
      { color: COL[0], de: 'ohne Einstufung', en: 'not classified' },
    ] },
    fields: [
      { key: 'water', de: 'Gewässer', en: 'Water body', fmt: 'text' },
      { key: 'km', de: 'Fluss-Kilometer', en: 'River kilometre', unit: 'km', fmt: '0.0' },
      { key: 'w', de: 'Wasserstand', en: 'Water level', fmt: '0.0' },
      { key: 'unit', de: 'Einheit des Wasserstands', en: 'Unit of water level', fmt: 'text' },
      { key: 'clsDe', de: 'Einstufung (WSV)', en: 'Classification (German)', fmt: 'text' },
      { key: 'dMw', de: 'Abweichung vom Mittelwasser', en: 'Deviation from mean water', unit: 'cm', fmt: '0.0' },
      { key: 'mnw', de: 'Mittleres Niedrigwasser (MNW)', en: 'Mean low water (MNW)', unit: 'cm', fmt: 'int' },
      { key: 'mw', de: 'Mittelwasser (MW)', en: 'Mean water (MW)', unit: 'cm', fmt: 'int' },
      { key: 'mhw', de: 'Mittleres Hochwasser (MHW)', en: 'Mean high water (MHW)', unit: 'cm', fmt: 'int' },
      { key: 'hhw', de: 'Höchster bekannter Wasserstand (HHW)', en: 'Highest known level (HHW)', unit: 'cm', fmt: 'int' },
      { key: 'hsw', de: 'Höchster Schifffahrtswasserstand (HSW)', en: 'Highest navigable level (HSW)', unit: 'cm', fmt: 'int' },
      { key: 'stateNav', de: 'Einstufung Schifffahrt (NSW/HSW)', en: 'Navigation state (NSW/HSW)', fmt: 'text' },
      { key: 'q', de: 'Abfluss', en: 'Discharge', unit: 'm³/s', fmt: '0.0' },
      { key: 'wt', de: 'Wassertemperatur', en: 'Water temperature', unit: '°C', fmt: '0.0' },
      { key: 'agency', de: 'Zuständige Stelle', en: 'Agency', fmt: 'text' },
      { key: 't', de: 'Messzeit', en: 'Measured', fmt: 'datetime' },
    ],
    titleField: 'title', linkField: 'url', timeField: 't', defaultOn: false,
  },
];
