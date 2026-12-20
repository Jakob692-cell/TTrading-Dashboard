// adsb.fi Open Data — community ADS-B/MLAT network. Regional query around a point (radius ≤ 250 NM).
// Terms (https://github.com/adsbfi/opendata): personal, non-commercial use only; attribution with link required;
// public endpoints are limited to 1 request/second. Only the civil area endpoint is used here: no military
// endpoint, no owner/operator lookup. Aircraft flagged in the adsb.fi database as military, LADD or PIA
// (owners who asked not to be displayed) are dropped before the data leaves the adapter.
export const source = {
  id: 'adsbfi',
  name: 'adsb.fi Open Data',
  homepage: 'https://github.com/adsbfi/opendata',
  license: 'adsb.fi Open Data: nur persönliche, nicht-kommerzielle Nutzung; Namensnennung mit Link auf https://adsb.fi Pflicht',
  attribution: 'Flugdaten: adsb.fi (https://adsb.fi), Community-ADS-B-Netz',
  categories: ['aviation'],
  auth: 'none',
  spatial: 'Umkreis ≤ 250 NM (463 km) um einen Punkt; Abdeckung hängt von freiwilligen Empfängern ab',
  temporal: 'Sekunden (Positionszeit je Flugzeug)',
  update: 'laufend; ATLAS fragt je Gebiet höchstens alle 10 s ab',
  history: 'keine (nur aktueller Zustand)',
  limits: '1 Anfrage/Sekunde, Radius ≤ 250 NM, keine kommerzielle Nutzung',
  reliability: 'mittel bis hoch: Community-Empfängernetz, Lücken über Ozeanen und dünn besiedelten Gebieten; MLAT-Positionen ungenauer als ADS-B',
  hosts: { 'opendata.adsb.fi': { minIntervalMs: 1100, concurrency: 1 } },
};

const API = 'https://opendata.adsb.fi/api/v3';
const KT = 0.514444, FT = 0.3048, FPM = 0.00508;
const MAX_POS_AGE_S = 120;   // older positions are not shown as "live"
const r1 = (v) => Math.round(v * 10) / 10;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export const datasets = [{
  id: 'adsbfi.area',
  title: 'Flugzeuge im Umkreis eines Punktes (adsb.fi)',
  nominal: 'LIVE',
  ttlMs: 10_000,
  refreshMs: 10_000,
  staleOkMs: 5 * 60e3,          // air traffic older than 5 minutes is not worth showing
  softWaitMs: 2500,
  persist: false,
  unit: 'm (barometrische Höhe)',
  sourceUrl: 'https://opendata.adsb.fi/api/v3/lat/{lat}/lon/{lon}/dist/{nm}',
  params: {
    lat: { type: 'number', round: 1, min: -90, max: 90 },
    lon: { type: 'number', round: 1, min: -180, max: 180 },
    dist: { default: '250', enum: ['100', '250'] },
  },
  async load(ctx, p) {
    const j = await ctx.fetchJson(`${API}/lat/${p.lat}/lon/${p.lon}/dist/${p.dist}`, { timeoutMs: 20_000, retries: 0 });
    if (!j || !Array.isArray(j.ac)) throw new Error('adsb.fi: unerwartete Antwort (Feld "ac" fehlt)');
    if (!Number.isFinite(j.now)) throw new Error('adsb.fi: Antwort ohne Zeitstempel "now"');
    const now = j.now > 1e11 ? j.now : j.now * 1000;   // v3 answers in ms; readsb itself uses seconds
    const features = [];
    let flagged = 0, stale = 0, noPos = 0;
    for (const a of j.ac) {
      if (!Number.isFinite(a.lat) || !Number.isFinite(a.lon)) { noPos++; continue; }
      if ((a.dbFlags ?? 0) & (1 | 4 | 8)) { flagged++; continue; }          // 1 military, 4 PIA, 8 LADD
      const age = num(a.seen_pos) ?? num(a.seen) ?? 0;
      if (age > MAX_POS_AGE_S) { stale++; continue; }
      const onGround = a.alt_baro === 'ground';
      const callsign = typeof a.flight === 'string' ? a.flight.trim() : '';
      const course = num(a.track) ?? num(a.true_heading) ?? num(a.mag_heading);   // on the ground only headings are sent
      const vr = num(a.baro_rate) ?? num(a.geom_rate);
      features.push({
        id: a.hex,
        lon: +a.lon.toFixed(4), lat: +a.lat.toFixed(4),
        t: Math.round(now - age * 1000),
        track: course === null ? null : r1(course),
        speed: num(a.gs) === null ? null : r1(a.gs * KT),
        alt: onGround ? null : num(a.alt_baro) === null ? null : Math.round(a.alt_baro * FT),
        title: callsign || a.r || String(a.hex).toUpperCase(),
        callsign: callsign || null,
        reg: a.r ?? null,
        type: a.t ?? null,
        typeName: a.desc ?? null,
        squawk: a.squawk ?? null,
        vertRate: vr === null ? null : r1(vr * FPM),
        onGround,
        emergency: a.emergency && a.emergency !== 'none' ? a.emergency : null,
        src: a.type ?? null,
      });
    }
    const notes = [];
    if (flagged) notes.push(`${flagged} als militärisch/LADD/PIA gekennzeichnete Flugzeuge nicht übernommen`);
    if (stale) notes.push(`${stale} Positionen älter als ${MAX_POS_AGE_S} s verworfen`);
    if (noPos) notes.push(`${noPos} ohne Position`);
    return { data: { features, center: [+p.lon, +p.lat], radiusNm: +p.dist }, dataTime: now, count: features.length, note: notes.join('; ') || null };
  },
}];

const ALT_STOPS = [[0, '#c9d1d9'], [1500, '#ffb020'], [4500, '#5fbf6b'], [9000, '#39c5cf'], [12500, '#4c8dff']];

export const layers = [{
  id: 'adsbfi-flugverkehr',
  cat: 'aviation',
  title: { de: 'Flugverkehr live (Umkreis der Kameramitte)', en: 'Live air traffic (around the camera centre)' },
  desc: {
    de: 'Zivile Flugzeuge im Umkreis von bis zu 250 NM (463 km) um die Bildmitte, empfangen vom Community-Netz adsb.fi (ADS-B und MLAT). Positionen sind wenige Sekunden alt; Abruf alle 10 s. Einschränkungen: keine weltweite Abdeckung (Lücken über Ozeanen), als militärisch oder LADD/PIA gekennzeichnete Flugzeuge werden nicht angezeigt, keine Halterdaten. Am Boden wird statt des Kurses der Steuerkurs gezeigt. Nutzung nur persönlich und nicht-kommerziell; Quelle: adsb.fi (https://adsb.fi).',
    en: 'Civil aircraft within up to 250 NM (463 km) of the view centre, received by the adsb.fi community network (ADS-B and MLAT). Positions are a few seconds old; polled every 10 s. Limitations: no global coverage (gaps over oceans), aircraft flagged as military or LADD/PIA are not shown, no owner data. On the ground the heading replaces the track. Personal, non-commercial use only; source: adsb.fi (https://adsb.fi).',
  },
  kind: 'tracks',
  dataset: 'adsbfi.area',
  follow: 'camera',
  params: { lat: 50, lon: 10, dist: '250' },   // lat/lon are placeholders: the client inserts the camera centre
  refreshMs: 10_000,
  options: [
    { key: 'dist', de: 'Radius', en: 'Radius', type: 'select', param: true, default: '250',
      choices: [{ v: '100', de: '100 NM (185 km)', en: '100 NM (185 km)' }, { v: '250', de: '250 NM (463 km)', en: '250 NM (463 km)' }] },
    { key: 'minAlt', de: 'Mindesthöhe (m)', en: 'Min. altitude (m)', type: 'range', min: 0, max: 12000, step: 500, default: 0, filter: { field: 'alt', op: '>=' } },
  ],
  style: { icon: 'plane', size: 14, headingField: 'track', color: { field: 'alt', stops: ALT_STOPS }, label: { field: 'title' } },
  legend: { type: 'ramp', title: { de: 'Barometrische Höhe', en: 'Barometric altitude' }, unit: 'm', stops: ALT_STOPS },
  fields: [
    { key: 'callsign', de: 'Rufzeichen', en: 'Callsign', fmt: 'text' },
    { key: 'reg', de: 'Kennzeichen', en: 'Registration', fmt: 'text' },
    { key: 'type', de: 'Flugzeugtyp (ICAO)', en: 'Aircraft type (ICAO)', fmt: 'text' },
    { key: 'typeName', de: 'Typbezeichnung', en: 'Type name', fmt: 'text' },
    { key: 'alt', de: 'Höhe (barometrisch)', en: 'Altitude (barometric)', unit: 'm', fmt: 'int' },
    { key: 'speed', de: 'Geschwindigkeit über Grund', en: 'Ground speed', unit: 'm/s', fmt: '0.0' },
    { key: 'track', de: 'Kurs über Grund', en: 'Track', unit: '°', fmt: 'deg' },
    { key: 'vertRate', de: 'Steig-/Sinkrate', en: 'Vertical rate', unit: 'm/s', fmt: '0.0' },
    { key: 'squawk', de: 'Transpondercode', en: 'Squawk', fmt: 'text' },
    { key: 'emergency', de: 'Notfallstatus', en: 'Emergency status', fmt: 'text' },
    { key: 'onGround', de: 'Am Boden', en: 'On ground', fmt: 'bool' },
    { key: 'src', de: 'Positionsquelle', en: 'Position source', fmt: 'text' },
    { key: 'id', de: 'ICAO-24-Bit-Adresse', en: 'ICAO 24-bit address', fmt: 'text' },
    { key: 't', de: 'Positionszeit', en: 'Position time', fmt: 'age' },
  ],
  titleField: 'title', timeField: 't',
  defaultOn: false,
}];
