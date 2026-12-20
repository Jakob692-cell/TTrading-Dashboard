// Umweltbundesamt (UBA) — German air quality monitoring network: hourly station measurements and the UBA air quality index.
// Uses API v4 on luftdaten.umweltbundesamt.de (v3 is in brown-out and will be switched off on 2027-02-01).
export const source = {
  id: 'uba-air',
  name: 'Umweltbundesamt – Luftmessnetze der Länder und des UBA',
  homepage: 'https://www.umweltbundesamt.de/daten/luft/luftdaten',
  license: 'Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0, laut API-Spezifikation v4)',
  attribution: 'Quelle: Umweltbundesamt mit Daten der Messnetze der Länder und des Bundes (https://www.umweltbundesamt.de/daten/luft/luftdaten)',
  categories: ['environment'],
  auth: 'none',
  spatial: 'ca. 400 Messstationen, Deutschland',
  temporal: 'Ein-Stunden-Mittelwerte',
  update: 'stündlich, Werte erscheinen mit ca. 1–2 Stunden Verzug',
  history: 'über die API ab 2016 (hier nur der jeweils letzte Stundenwert)',
  limits: 'keine dokumentierten; hier ein Abruf je 20 Minuten',
  reliability: 'hoch (amtliche Messung), aktuelle Werte jedoch vorläufig und ungeprüft',
  hosts: { 'luftdaten.umweltbundesamt.de': { minIntervalMs: 2000, concurrency: 1 } },
};

const API = 'https://luftdaten.umweltbundesamt.de/api/air-data/v4';
const COMP = { 9: 'pm25', 1: 'pm10', 5: 'no2', 3: 'o3', 4: 'so2' }; // UBA component ids
const LQI = [['sehr gut', 'very good'], ['gut', 'good'], ['mäßig', 'moderate'], ['schlecht', 'poor'], ['sehr schlecht', 'very poor']];

const FMT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
function berlinParts(ms) {
  const p = Object.fromEntries(FMT.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour, asUtc: Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) };
}
/** "YYYY-MM-DD HH:MM:SS" in German local time (the API states CET/CEST as valid at measurement time; hour may be 24) → epoch ms */
function fromBerlin(s) {
  const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)$/.exec(String(s));
  if (!m) return null;
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
  let t = wall - (berlinParts(wall).asUtc - wall);
  t = wall - (berlinParts(t).asUtc - t); // second pass settles the offset around DST changes
  return t;
}

export const datasets = [
  {
    id: 'uba-air.stationlist',
    title: 'Luftmessstationen (Stammdaten, UBA)',
    nominal: 'PERIODIC',
    ttlMs: 7 * 24 * 3600e3,
    sourceUrl: `${API}/doc`,
    async load(ctx) {
      const j = await ctx.fetchJson(`${API}/stations/json?lang=de`, { timeoutMs: 60_000 });
      const ix = Object.fromEntries((j.indices ?? []).map((name, i) => [name, i]));
      for (const k of ['station id', 'station name', 'station longitude', 'station latitude']) if (ix[k] === undefined) throw new Error(`UBA: Spalte "${k}" fehlt in der Stationsliste`);
      const today = new Date().toISOString().slice(0, 10), stations = {};
      let n = 0;
      for (const row of Object.values(j.data ?? {})) {
        const lon = Number(row[ix['station longitude']]), lat = Number(row[ix['station latitude']]);
        const to = row[ix['station active to']];
        if (!Number.isFinite(lon) || !Number.isFinite(lat) || (to && to < today)) continue; // closed stations are skipped
        stations[row[ix['station id']]] = {
          code: row[ix['station code']] ?? null, name: row[ix['station name']], city: row[ix['station city']] ?? null,
          lon: +lon.toFixed(4), lat: +lat.toFixed(4), state: row[ix['network name']] ?? null,
          setting: row[ix['station setting name']] ?? null, type: row[ix['station type name']] ?? null, since: row[ix['station active from']] ?? null,
        };
        n++;
      }
      if (n < 100) throw new Error(`UBA lieferte nur ${n} aktive Stationen`);
      return { data: { stations }, dataTime: Date.now(), count: n, note: 'Stammdaten aktiver Stationen; die API weist keinen Datenstand aus (dataTime = Abrufzeit).' };
    },
  },
  {
    id: 'uba-air.hourly',
    title: 'Luftqualität an Messstationen – letzter Stundenwert aller Schadstoffe (UBA)',
    nominal: 'DELAYED',
    ttlMs: 20 * 60e3,
    refreshMs: 30 * 60e3,
    staleOkMs: 12 * 3600e3,
    unit: 'µg/m³ (Ein-Stunden-Mittel)',
    sourceUrl: `${API}/doc`,
    async load(ctx) {
      const now = Date.now(), from = berlinParts(now - 8 * 3600e3), to = berlinParts(now);
      // The fetcher's pacing timers are unref'd; this interval keeps one-shot scripts (scripts/try.mjs) alive between the two requests.
      const keep = setInterval(() => {}, 1000);
      let meta, j;
      try {
        ({ value: meta } = await ctx.dataset('uba-air.stationlist'));
        j = await ctx.fetchJson(`${API}/airquality/json?date_from=${from.date}&time_from=${from.hour + 1}&date_to=${to.date}&time_to=24`, { timeoutMs: 60_000 });
      } finally { clearInterval(keep); }
      const features = [];
      let newest = 0;
      for (const [id, hours] of Object.entries(j.data ?? {})) {
        const st = meta.stations[id];
        const key = Object.keys(hours).sort().pop();
        if (!st || !key) continue;
        const e = hours[key];
        const t = fromBerlin(e[0]); // end of the averaging hour
        if (!t) continue;
        if (t > newest) newest = t;
        const lqi = Number.isInteger(e[1]) && e[1] >= 0 && e[1] <= 4 ? e[1] : null;
        const f = { id: `uba${id}`, lon: st.lon, lat: st.lat, t, title: st.name, code: st.code, city: st.city, state: st.state, setting: st.setting, type: st.type,
          lqi, lqiDe: lqi == null ? null : LQI[lqi][0], lqiEn: lqi == null ? null : LQI[lqi][1], incomplete: e[2] ? 1 : 0,
          pm25: null, pm10: null, no2: null, o3: null, so2: null, pm25Cls: null, pm10Cls: null, no2Cls: null, o3Cls: null, so2Cls: null };
        for (const c of e.slice(3)) {
          const k = COMP[c?.[0]];
          if (!k || !Number.isFinite(c[1])) continue;
          f[k] = c[1];
          f[`${k}Cls`] = Number.isInteger(c[2]) && c[2] >= 0 && c[2] <= 4 ? c[2] : null;
        }
        features.push(f);
      }
      if (!features.length) throw new Error('UBA lieferte keine aktuellen Stundenwerte');
      return {
        data: { features }, dataTime: newest, count: features.length,
        note: 'Vorläufige, ungeprüfte Ein-Stunden-Mittelwerte der Messstationen (Zeit = Ende der Mittelungsstunde, von MEZ/MESZ umgerechnet); Luftqualitätsindex 0–4 (sehr gut bis sehr schlecht) wie vom UBA berechnet. Nicht jede Station misst jeden Schadstoff.',
      };
    },
  },
  {
    id: 'uba-air.stations',
    title: 'Luftqualität an Messstationen nach Schadstoff (UBA)',
    nominal: 'DELAYED',
    ttlMs: 5 * 60e3,
    refreshMs: 30 * 60e3,
    staleOkMs: 12 * 3600e3,
    unit: 'µg/m³ (Ein-Stunden-Mittel) bzw. Index 0–4',
    sourceUrl: `${API}/doc`,
    params: { component: { default: 'index', enum: ['index', 'pm25', 'pm10', 'no2', 'o3', 'so2'] } },
    async load(ctx, p) {
      const { value, meta } = await ctx.dataset('uba-air.hourly');
      const k = p.component, features = [];
      for (const f of value.features) {
        const v = k === 'index' ? f.lqi : f[k], cls = k === 'index' ? f.lqi : f[`${k}Cls`];
        if (v == null) continue;
        features.push({ ...f, component: k, value: v, cls, clsDe: cls == null ? null : LQI[cls][0], clsEn: cls == null ? null : LQI[cls][1] });
      }
      return {
        data: { features, component: k }, dataTime: meta.dataTime, count: features.length,
        note: `${meta.note ?? ''} Auswahl: ${k === 'index' ? 'Luftqualitätsindex' : k}; ${value.features.length - features.length} Stationen ohne diesen Wert weggelassen.`,
      };
    },
  },
];

const COL = ['#50f0e6', '#50ccaa', '#f0e641', '#ff5050', '#960032'];

export const layers = [
  {
    id: 'uba-luftmessnetz', cat: 'environment',
    title: { de: 'Luftqualität – amtliche Messstationen Deutschland (UBA)', en: 'Air quality – official monitoring stations Germany (UBA)' },
    desc: {
      de: 'Letzter Ein-Stunden-Mittelwert von Feinstaub (PM2,5, PM10), Stickstoffdioxid, Ozon und Schwefeldioxid an den Messstationen der Länder und des Umweltbundesamtes, eingefärbt nach der Indexklasse des UBA für den gewählten Schadstoff. Amtliche Messung, aktuelle Werte vorläufig; ca. 1–2 Stunden Verzug.',
      en: 'Latest one-hour mean of particulate matter (PM2.5, PM10), nitrogen dioxide, ozone and sulphur dioxide at the monitoring stations of the German states and the Federal Environment Agency, coloured by the UBA index class for the selected pollutant. Official measurements, recent values provisional; about 1–2 hours delay.',
    },
    kind: 'points', dataset: 'uba-air.stations', params: { component: 'index' },
    options: [{ key: 'component', de: 'Schadstoff', en: 'Pollutant', type: 'select', param: true, default: 'index', choices: [
      { v: 'index', de: 'Luftqualitätsindex (UBA)', en: 'Air quality index (UBA)' }, { v: 'pm25', de: 'Feinstaub PM2,5', en: 'Particulate matter PM2.5' },
      { v: 'pm10', de: 'Feinstaub PM10', en: 'Particulate matter PM10' }, { v: 'no2', de: 'Stickstoffdioxid', en: 'Nitrogen dioxide' },
      { v: 'o3', de: 'Ozon', en: 'Ozone' }, { v: 'so2', de: 'Schwefeldioxid', en: 'Sulphur dioxide' },
    ] }],
    style: { shape: 'circle', size: 6, color: { field: 'cls', map: Object.fromEntries(COL.map((c, i) => [i, c])), default: '#8b949e' } },
    legend: { type: 'classes', title: { de: 'Indexklasse des UBA (gewählter Schadstoff)', en: 'UBA index class (selected pollutant)' },
      items: [...LQI.map((c, i) => ({ color: COL[i], de: c[0], en: c[1] })), { color: '#8b949e', de: 'ohne Einstufung', en: 'not classified' }] },
    fields: [
      { key: 'value', de: 'Wert des gewählten Schadstoffs (µg/m³ bzw. Index)', en: 'Value of selected pollutant (µg/m³ or index)', fmt: '0.0' },
      { key: 'clsDe', de: 'Indexklasse', en: 'Index class (German)', fmt: 'text' },
      { key: 'lqiDe', de: 'Luftqualitätsindex gesamt', en: 'Overall air quality index (German)', fmt: 'text' },
      { key: 'pm25', de: 'PM2,5 (1-h-Mittel)', en: 'PM2.5 (1-h mean)', unit: 'µg/m³', fmt: '0.0' },
      { key: 'pm10', de: 'PM10 (1-h-Mittel)', en: 'PM10 (1-h mean)', unit: 'µg/m³', fmt: '0.0' },
      { key: 'no2', de: 'Stickstoffdioxid (1-h-Mittel)', en: 'Nitrogen dioxide (1-h mean)', unit: 'µg/m³', fmt: '0.0' },
      { key: 'o3', de: 'Ozon (1-h-Mittel)', en: 'Ozone (1-h mean)', unit: 'µg/m³', fmt: '0.0' },
      { key: 'so2', de: 'Schwefeldioxid (1-h-Mittel)', en: 'Sulphur dioxide (1-h mean)', unit: 'µg/m³', fmt: '0.0' },
      { key: 'type', de: 'Stationstyp', en: 'Station type', fmt: 'text' },
      { key: 'setting', de: 'Umgebung', en: 'Setting', fmt: 'text' },
      { key: 'city', de: 'Ort', en: 'City', fmt: 'text' },
      { key: 'state', de: 'Messnetz', en: 'Network', fmt: 'text' },
      { key: 'code', de: 'Stationscode', en: 'Station code', fmt: 'text' },
      { key: 't', de: 'Ende der Mittelungsstunde', en: 'End of averaging hour', fmt: 'datetime' },
    ],
    titleField: 'title', timeField: 't', defaultOn: false,
  },
];
