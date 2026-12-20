// NASA/JPL Solar System Dynamics APIs (keyless, U.S. Government work):
//  - Fireball Data API: bolides detected by U.S. Government sensors (date, energy, location).
//  - SBDB Close-Approach Data API: predicted close approaches of near-Earth objects.
// Docs: https://ssd-api.jpl.nasa.gov/doc/fireball.html, https://ssd-api.jpl.nasa.gov/doc/cad.html
export const source = {
  id: 'jpl',
  name: 'NASA/JPL – Boliden und erdnahe Vorbeiflüge (SSD/CNEOS)',
  homepage: 'https://cneos.jpl.nasa.gov/',
  license: 'Public domain (Werk der US-Regierung, NASA/JPL-Caltech; Quellenangabe erbeten)',
  attribution: 'NASA/JPL-Caltech, Center for Near Earth Object Studies (CNEOS), SSD API',
  categories: ['space', 'natural'],
  auth: 'none',
  spatial: 'Boliden: Punkt des Helligkeitsmaximums (0,1° gerundet), weltweit; Vorbeiflüge: ohne Geometrie',
  temporal: 'Boliden: Einzelereignisse (Sekunde); Vorbeiflüge: Zeitpunkt der größten Annäherung (Minute)',
  update: 'Boliden: unregelmäßig, Tage bis Monate nach dem Ereignis; Vorbeiflüge: bei jeder Abfrage aus aktuellen Bahnlösungen berechnet',
  history: 'Boliden ab 1988; Vorbeiflüge 1900–2200 abfragbar',
  limits: 'keine veröffentlichten festen Grenzen; laut Doku höchstens eine Anfrage gleichzeitig',
  reliability: 'hoch (Primärquelle); Bolidenliste unvollständig (nur von US-Regierungssensoren gemeldete Ereignisse)',
  hosts: { 'ssd-api.jpl.nasa.gov': { minIntervalMs: 0, concurrency: 1 } },
};

const AU_KM = 149597870.7, LD_KM = 384400;
const PERIOD = { all: null, '10y': 10, '1y': 1 };
const table = (j) => { const ix = Object.fromEntries((j.fields ?? []).map((f, i) => [f, i])); return (j.data ?? []).map((r) => (k) => r[ix[k]]); };
const numOrNull = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(+v) ? null : +v);

export const datasets = [
  {
    id: 'jpl.fireballs',
    title: 'Boliden (Feuerkugeln) mit gemeldeter Position',
    nominal: 'HISTORICAL',
    ttlMs: 12 * 3600e3,
    staleOkMs: 90 * 24 * 3600e3,
    unit: 'kt TNT (Gesamtenergie)',
    sourceUrl: 'https://cneos.jpl.nasa.gov/fireballs/',
    params: { period: { default: 'all', enum: Object.keys(PERIOD) } },
    async load(ctx, p) {
      const min = PERIOD[p.period] ? `&date-min=${new Date(Date.now() - PERIOD[p.period] * 365.25 * 86400e3).toISOString().slice(0, 10)}` : '';
      const j = await ctx.fetchJson(`https://ssd-api.jpl.nasa.gov/fireball.api?req-loc=true${min}`, { timeoutMs: 40_000 });
      if (!j || !Array.isArray(j.fields) || !j.fields.includes('date') || !j.fields.includes('lat')) throw new Error('JPL Fireball API: unerwarteter Aufbau');
      const features = [];
      for (const g of table(j)) {
        const lat = numOrNull(g('lat')), lon = numOrNull(g('lon')), t = Date.parse(String(g('date')).replace(' ', 'T') + 'Z');
        if (lat === null || lon === null || !Number.isFinite(t)) continue;
        const rad = numOrNull(g('energy')), alt = numOrNull(g('alt')), vel = numOrNull(g('vel'));
        features.push({
          id: 'fb-' + String(g('date')).replace(/[^0-9]/g, ''),
          lon: +(g('lon-dir') === 'W' ? -lon : lon).toFixed(2), lat: +(g('lat-dir') === 'S' ? -lat : lat).toFixed(2), t,
          title: `Bolide ${String(g('date')).slice(0, 16)} UTC`,
          impactKt: numOrNull(g('impact-e')),
          energy: rad === null ? null : rad * 1e10,
          altKm: alt, velKms: vel,
          url: 'https://cneos.jpl.nasa.gov/fireballs/',
        });
      }
      features.sort((a, b) => b.t - a.t);
      if (!features.length && p.period === 'all') throw new Error('JPL Fireball API: keine Ereignisse geliefert');
      return {
        data: { features }, count: features.length, dataTime: features[0]?.t ?? Date.now(),
        note: 'Nur Ereignisse mit gemeldeter Position. Stand = jüngstes gemeldetes Ereignis; neue Ereignisse erscheinen unregelmäßig mit Tagen bis Monaten Verzögerung. Gesamtenergie (kt TNT) ist laut JPL empirisch aus der abgestrahlten Energie abgeleitet.',
      };
    },
  },
  {
    id: 'jpl.closeapproaches',
    title: 'Erdnahe Vorbeiflüge von Asteroiden und Kometen (nächste 60 Tage, bis 0,05 au)',
    nominal: 'FORECAST',
    ttlMs: 6 * 3600e3,
    staleOkMs: 14 * 24 * 3600e3,
    unit: 'LD (Mondentfernungen)',
    sourceUrl: 'https://cneos.jpl.nasa.gov/ca/',
    async load(ctx) {
      const j = await ctx.fetchJson('https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B60&dist-max=0.05&sort=date&fullname=true&diameter=true', { timeoutMs: 40_000 });
      if (!j || j.count === undefined) throw new Error('JPL Close-Approach API: unerwarteter Aufbau');
      const rows = [];
      for (const g of table(j)) {
        const jd = numOrNull(g('jd')), dist = numOrNull(g('dist')), h = numOrNull(g('h')), dia = numOrNull(g('diameter'));
        if (jd === null || dist === null) continue;
        const est = h === null ? null : (albedo) => Math.round((1329 / Math.sqrt(albedo)) * 10 ** (-h / 5) * 1000);   // diameter in m from H
        rows.push({
          id: `${g('des')}@${Math.round(jd)}`, des: g('des'), name: String(g('fullname') ?? g('des')).trim(),
          t: Math.round((jd - 2440587.5) * 86400e3 - 69184),      // JD (TDB) → UTC epoch ms (TDB − UTC = 69.184 s)
          distLd: +(dist * AU_KM / LD_KM).toFixed(2), distAu: +dist.toFixed(5), distKm: Math.round(dist * AU_KM),
          distMinLd: numOrNull(g('dist_min')) === null ? null : +(g('dist_min') * AU_KM / LD_KM).toFixed(2),
          vRel: numOrNull(g('v_rel')) === null ? null : +(+g('v_rel')).toFixed(2),
          h, diaKm: dia, diaMinM: est ? est(0.25) : null, diaMaxM: est ? est(0.05) : null,
          timeUnc: g('t_sigma_f') ?? null,
          url: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(g('des'))}`,
        });
      }
      rows.sort((a, b) => a.t - b.t);
      return {
        data: {
          rows,
          columns: [
            { key: 'name', de: 'Objekt', en: 'Object' },
            { key: 't', de: 'Größte Annäherung (UTC)', en: 'Closest approach (UTC)' },
            { key: 'distLd', de: 'Abstand (nominal)', en: 'Distance (nominal)', unit: 'LD' },
            { key: 'distAu', de: 'Abstand (nominal)', en: 'Distance (nominal)', unit: 'au' },
            { key: 'distKm', de: 'Abstand (nominal)', en: 'Distance (nominal)', unit: 'km' },
            { key: 'distMinLd', de: 'Kleinstmöglicher Abstand (3σ)', en: 'Minimum possible distance (3σ)', unit: 'LD' },
            { key: 'vRel', de: 'Relativgeschwindigkeit', en: 'Relative velocity', unit: 'km/s' },
            { key: 'h', de: 'Absolute Helligkeit H', en: 'Absolute magnitude H', unit: 'mag' },
            { key: 'diaMinM', de: 'Durchmesser, Schätzung (Albedo 0,25)', en: 'Diameter, estimate (albedo 0.25)', unit: 'm' },
            { key: 'diaMaxM', de: 'Durchmesser, Schätzung (Albedo 0,05)', en: 'Diameter, estimate (albedo 0.05)', unit: 'm' },
            { key: 'diaKm', de: 'Durchmesser, gemessen', en: 'Diameter, measured', unit: 'km' },
            { key: 'timeUnc', de: 'Zeitunsicherheit (3σ)', en: 'Time uncertainty (3σ)' },
          ],
        },
        count: rows.length, dataTime: Date.now(),
        note: 'Vorhersage: JPL berechnet die Liste bei jeder Abfrage aus den aktuellen Bahnlösungen, daher Stand = Abrufzeit. Abstand geozentrisch (Erdmittelpunkt); 1 LD = 384.400 km. Zeiten von TDB nach UTC umgerechnet (−69,184 s). Durchmesser, sofern nicht gemessen, von ATLAS aus H geschätzt: D = 1329 km / √Albedo × 10^(−H/5).',
      };
    },
  },
];

export const layers = [{
  id: 'jpl-boliden',
  cat: 'space',
  title: { de: 'Boliden (Feuerkugeln) seit 1988', en: 'Fireballs (bolides) since 1988' },
  desc: {
    de: 'Helle Meteore (Boliden), die Sensoren der US-Regierung registriert haben, am Ort des Helligkeitsmaximums. Punktgröße nach berechneter Gesamtenergie (Kilotonnen TNT). Einschränkungen: unvollständige Liste (nur gemeldete Ereignisse mit Position), Koordinaten auf 0,1° gerundet, Nachmeldungen mit Tagen bis Monaten Verzögerung; kein Echtzeitdienst. Quelle: NASA/JPL CNEOS.',
    en: 'Bright meteors (bolides) recorded by U.S. Government sensors, at the location of peak brightness. Point size by calculated total impact energy (kilotons of TNT). Limitations: incomplete list (only reported events with a location), coordinates rounded to 0.1°, events are added days to months later; not a real-time service. Source: NASA/JPL CNEOS.',
  },
  kind: 'points',
  dataset: 'jpl.fireballs',
  params: { period: 'all' },
  options: [
    { key: 'period', de: 'Zeitraum', en: 'Period', type: 'select', param: true, default: 'all',
      choices: [{ v: 'all', de: 'seit 1988', en: 'since 1988' }, { v: '10y', de: 'letzte 10 Jahre', en: 'last 10 years' }, { v: '1y', de: 'letztes Jahr', en: 'last year' }] },
    { key: 'minKt', de: 'Mindestenergie (kt)', en: 'Min. energy (kt)', type: 'range', min: 0, max: 20, step: 0.5, default: 0, filter: { field: 'impactKt', op: '>=' } },
  ],
  style: { shape: 'star', color: '#ffb020', opacity: 0.85, size: { field: 'impactKt', stops: [[0.1, 4], [1, 7], [10, 11], [100, 17], [500, 24]] } },
  legend: { type: 'sizes', title: { de: 'Gesamtenergie', en: 'Total impact energy' }, unit: 'kt TNT', items: [{ size: 4, de: '≤ 0,1', en: '≤ 0.1' }, { size: 7, de: '1', en: '1' }, { size: 11, de: '10', en: '10' }, { size: 17, de: '100', en: '100' }, { size: 24, de: '≥ 500', en: '≥ 500' }] },
  fields: [
    { key: 't', de: 'Zeitpunkt des Helligkeitsmaximums', en: 'Time of peak brightness', fmt: 'datetime' },
    { key: 'impactKt', de: 'Gesamtenergie (berechnet)', en: 'Total impact energy (calculated)', unit: 'kt TNT', fmt: '0.00' },
    { key: 'energy', de: 'Abgestrahlte Energie', en: 'Total radiated energy', unit: 'J', fmt: 'si' },
    { key: 'altKm', de: 'Höhe des Helligkeitsmaximums', en: 'Altitude of peak brightness', unit: 'km', fmt: '0.0' },
    { key: 'velKms', de: 'Geschwindigkeit', en: 'Velocity', unit: 'km/s', fmt: '0.0' },
  ],
  titleField: 'title', linkField: 'url', timeField: 't',
  defaultOn: false,
}];
