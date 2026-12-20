// Fintraffic Digitraffic — open AIS data of the Finnish Transport Infrastructure Agency's receiver network
// (Baltic Sea around Finland). Positions (/locations) are joined with static vessel data (/vessels).
// API rules (https://www.digitraffic.fi/en/marine-traffic/): `Accept-Encoding: gzip` is mandatory (else 406);
// header `Digitraffic-User` identifies the application. Node's fetch decompresses gzip transparently, also
// when the header is set explicitly (verified live through the central fetcher).
// Privacy/civil scope: sailing and pleasure craft (AIS types 36/37, mostly private boats) and vessels
// reporting "military operations" (35) are not passed on.
export const source = {
  id: 'digitraffic-ais',
  name: 'Fintraffic Digitraffic – AIS-Schiffspositionen (Ostsee/Finnland)',
  homepage: 'https://www.digitraffic.fi/en/marine-traffic/',
  license: 'CC BY 4.0',
  attribution: 'Source: Fintraffic / digitraffic.fi, license CC 4.0 BY',
  categories: ['maritime'],
  auth: 'none',
  spatial: 'Schiffspositionen im Empfangsbereich der finnischen AIS-Landstationen (Ostsee, Finnischer und Bottnischer Meerbusen, Saimaa)',
  temporal: 'Sekunden bis Minuten (AIS-Meldeintervall je Schiff)',
  update: 'laufend; Schnittstelle wird serverseitig 60 s zwischengespeichert',
  history: 'Positionen der letzten Stunden (Parameter from/to); kein Archiv über diese Schnittstelle',
  limits: 'Accept-Encoding: gzip Pflicht; ohne Digitraffic-User-Header 60 Anfragen/Minute je IP',
  reliability: 'hoch (amtliches Empfängernetz); Ziel, Name und Schiffstyp sind Eigenangaben der Besatzung',
  hosts: { 'meri.digitraffic.fi': { minIntervalMs: 0, concurrency: 2 } },   // ≤ 62 requests/hour in total (60 s / 30 min caches)
};

const API = 'https://meri.digitraffic.fi/api/ais/v1';
const HEADERS = { 'Accept-Encoding': 'gzip', 'Digitraffic-User': 'ATLAS-GlobalIntelligenceSystem' };
const KT = 0.514444;
const MAX_AGE_MS = 60 * 60e3;
const EXCLUDED_TYPES = new Set([35, 36, 37]);

/** AIS ship type (ITU-R M.1371, table 53) → [class, de, en] */
function shipType(code) {
  const c = Number(code);
  if (!Number.isFinite(c) || c === 0) return ['other', 'nicht angegeben', 'not specified'];
  const special = {
    30: ['fishing', 'Fischereifahrzeug', 'Fishing vessel'], 31: ['other', 'Schleppverband', 'Towing'], 32: ['other', 'Schleppverband (lang/breit)', 'Towing (long/wide)'],
    33: ['other', 'Baggerarbeiten/Unterwasserarbeiten', 'Dredging or underwater operations'], 34: ['other', 'Tauchereinsatz', 'Diving operations'],
    50: ['other', 'Lotsenfahrzeug', 'Pilot vessel'], 51: ['other', 'Such- und Rettungsfahrzeug', 'Search and rescue vessel'], 52: ['other', 'Schlepper', 'Tug'],
    53: ['other', 'Hafentender', 'Port tender'], 54: ['other', 'Fahrzeug zur Schadstoffbekämpfung', 'Anti-pollution vessel'], 55: ['other', 'Behördenfahrzeug', 'Law enforcement vessel'],
    58: ['other', 'Sanitätstransport', 'Medical transport'], 59: ['other', 'Schiff eines nicht am Konflikt beteiligten Staates', 'Non-combatant ship'],
  };
  if (special[c]) return special[c];
  const tens = Math.floor(c / 10);
  if (tens === 2) return ['other', 'Bodeneffektfahrzeug', 'Wing-in-ground craft'];
  if (tens === 4) return ['other', 'Hochgeschwindigkeitsfahrzeug', 'High-speed craft'];
  if (tens === 6) return ['passenger', 'Fahrgastschiff', 'Passenger ship'];
  if (tens === 7) return ['cargo', 'Frachtschiff', 'Cargo ship'];
  if (tens === 8) return ['tanker', 'Tanker', 'Tanker'];
  if (tens === 9) return ['other', 'Sonstiger Schiffstyp', 'Other type'];
  return ['other', `Sonstige (AIS-Typ ${c})`, `Other (AIS type ${c})`];
}

const NAV = {
  0: ['in Fahrt mit Maschine', 'under way using engine'], 1: ['vor Anker', 'at anchor'], 2: ['manövrierunfähig', 'not under command'],
  3: ['manövrierbehindert', 'restricted manoeuvrability'], 4: ['tiefgangbehindert', 'constrained by draught'], 5: ['festgemacht', 'moored'],
  6: ['auf Grund', 'aground'], 7: ['beim Fischen', 'engaged in fishing'], 8: ['in Fahrt unter Segel', 'under way sailing'],
  11: ['schleppt achteraus', 'towing astern'], 12: ['schiebt/schleppt längsseits', 'pushing ahead or towing alongside'], 14: ['AIS-SART/Notsender aktiv', 'AIS-SART active'],
};
const navText = (n) => NAV[n] ?? ['nicht definiert', 'not defined'];
const r1 = (v) => Math.round(v * 10) / 10;

export const datasets = [
  {
    id: 'digitraffic-ais.metadata',
    title: 'AIS-Schiffsstammdaten (Digitraffic)',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    staleOkMs: 7 * 24 * 3600e3,
    softWaitMs: 1500,
    sourceUrl: `${API}/vessels`,
    async load(ctx) {
      const list = await ctx.fetchJson(`${API}/vessels`, { headers: HEADERS, timeoutMs: 40_000 });
      if (!Array.isArray(list)) throw new Error('Digitraffic: unerwartete Antwort von /vessels');
      const vessels = {};
      let newest = 0, n = 0;
      for (const v of list) {
        if (!v?.mmsi) continue;
        vessels[v.mmsi] = [(v.name ?? '').trim() || null, v.shipType ?? null, (v.destination ?? '').trim() || null, v.imo || null, (v.callSign ?? '').trim() || null, Number.isFinite(v.draught) && v.draught > 0 ? v.draught / 10 : null];
        if (v.timestamp > newest) newest = v.timestamp;
        n++;
      }
      if (!n) throw new Error('Digitraffic: keine Schiffsstammdaten geliefert');
      return { data: { fields: ['name', 'shipType', 'destination', 'imo', 'callSign', 'draught'], vessels }, dataTime: newest || null, count: n };
    },
  },
  {
    id: 'digitraffic-ais.vessels',
    title: 'Schiffspositionen Ostsee/Finnland (AIS, letzte 60 Minuten)',
    nominal: 'LIVE',
    ttlMs: 60_000,
    refreshMs: 60_000,
    staleOkMs: 30 * 60e3,
    softWaitMs: 2500,
    persist: false,
    unit: 'm/s (Fahrt über Grund)',
    sourceUrl: `${API}/locations`,
    async load(ctx) {
      const since = Date.now() - MAX_AGE_MS;
      const [loc, meta] = await Promise.all([
        ctx.fetchJson(`${API}/locations?from=${since}`, { headers: HEADERS, timeoutMs: 40_000 }),
        ctx.dataset('digitraffic-ais.metadata').then((r) => r.value, () => null),
      ]);
      if (!loc || !Array.isArray(loc.features)) throw new Error('Digitraffic: unerwartete Antwort von /locations');
      const features = [];
      let excluded = 0, newest = 0;
      for (const f of loc.features) {
        const pr = f.properties ?? {}, g = f.geometry?.coordinates;
        const t = pr.timestampExternal;
        if (!g || !Number.isFinite(g[0]) || !Number.isFinite(g[1]) || !Number.isFinite(t) || t < since) continue;
        const m = meta?.vessels?.[pr.mmsi] ?? null;
        const typeCode = m ? m[1] : null;
        if (EXCLUDED_TYPES.has(typeCode)) { excluded++; continue; }
        const [cls, typeDe, typeEn] = m ? shipType(typeCode) : ['other', 'unbekannt (keine Stammdaten)', 'unknown (no static data)'];
        const [navDe, navEn] = navText(pr.navStat);
        const sog = Number.isFinite(pr.sog) && pr.sog < 102.2 ? pr.sog : null;       // 102.3 = not available, 102.2 = "102.2 kn or more"
        const cog = Number.isFinite(pr.cog) && pr.cog < 360 ? pr.cog : null;          // 360 = not available
        const heading = Number.isFinite(pr.heading) && pr.heading < 360 ? pr.heading : null;   // 511 = not available
        if (t > newest) newest = t;
        features.push({
          id: pr.mmsi, lon: +g[0].toFixed(4), lat: +g[1].toFixed(4), t,
          track: cog === null ? null : r1(cog),
          speed: sog === null ? null : r1(sog * KT),
          heading,
          title: m?.[0] || `MMSI ${pr.mmsi}`,
          mmsi: pr.mmsi, imo: m?.[3] ?? null, callSign: m?.[4] ?? null,
          cls, shipType: typeCode, typeDe, typeEn,
          destination: m?.[2] ?? null, draught: m?.[5] ?? null,
          navStat: pr.navStat ?? null, navDe, navEn,
        });
      }
      const notes = ['Nur Positionen der letzten 60 Minuten; regionale Abdeckung (finnische AIS-Landstationen).'];
      if (excluded) notes.push(`${excluded} Sport-/Segelboote bzw. Fahrzeuge im Militäreinsatz (AIS-Typ 35–37) nicht übernommen.`);
      if (!meta) notes.push('Schiffsstammdaten derzeit nicht abrufbar: Namen und Schiffstypen fehlen.');
      return { data: { features }, dataTime: newest || Date.parse(loc.dataUpdatedTime) || null, count: features.length, note: notes.join(' ') };
    },
  },
];

const CLS = { cargo: '#5fbf6b', tanker: '#ff4d3d', passenger: '#4c8dff', fishing: '#ffb020', other: '#c9d1d9' };

export const layers = [{
  id: 'digitraffic-ais-schiffe',
  cat: 'maritime',
  title: { de: 'Schiffe live: Ostsee/Finnland (AIS)', en: 'Ships live: Baltic Sea/Finland (AIS)' },
  desc: {
    de: 'Schiffspositionen aus dem AIS-Empfängernetz von Fintraffic, verknüpft mit Stammdaten (Name, Schiffstyp, Ziel, Tiefgang). Gezeigt werden Positionen der letzten 60 Minuten; Abruf jede Minute. Einschränkungen: nur regionale Abdeckung rund um Finnland (kein weltweites AIS ohne Schlüssel); Name, Ziel und Typ sind Eigenangaben der Besatzung; Sport- und Segelboote sowie Fahrzeuge im Militäreinsatz werden nicht angezeigt. Quelle: Fintraffic / digitraffic.fi, CC BY 4.0.',
    en: 'Vessel positions from Fintraffic\'s AIS receiver network, joined with static data (name, ship type, destination, draught). Positions of the last 60 minutes; polled every minute. Limitations: regional coverage around Finland only (no worldwide AIS without a key); name, destination and type are entered by the crew; pleasure and sailing craft and vessels on military operations are not shown. Source: Fintraffic / digitraffic.fi, CC BY 4.0.',
  },
  kind: 'tracks',
  dataset: 'digitraffic-ais.vessels',
  refreshMs: 60_000,
  options: [
    { key: 'minSpeed', de: 'Mindestfahrt (m/s)', en: 'Min. speed (m/s)', type: 'range', min: 0, max: 15, step: 0.5, default: 0, filter: { field: 'speed', op: '>=' } },
  ],
  style: { icon: 'ship', size: 12, headingField: 'track', color: { field: 'cls', map: CLS, default: CLS.other }, label: { field: 'title' } },
  legend: { type: 'classes', title: { de: 'Schiffstyp (AIS-Eigenangabe)', en: 'Ship type (as reported via AIS)' }, items: [
    { color: CLS.cargo, de: 'Frachtschiff', en: 'Cargo' }, { color: CLS.tanker, de: 'Tanker', en: 'Tanker' }, { color: CLS.passenger, de: 'Fahrgastschiff', en: 'Passenger' },
    { color: CLS.fishing, de: 'Fischerei', en: 'Fishing' }, { color: CLS.other, de: 'Sonstige/unbekannt', en: 'Other/unknown' },
  ] },
  fields: [
    { key: 'typeDe', de: 'Schiffstyp', en: 'Ship type (German)', fmt: 'text' },
    { key: 'typeEn', de: 'Schiffstyp (englisch)', en: 'Ship type', fmt: 'text' },
    { key: 'destination', de: 'Ziel (Eigenangabe)', en: 'Destination (as reported)', fmt: 'text' },
    { key: 'speed', de: 'Fahrt über Grund', en: 'Speed over ground', unit: 'm/s', fmt: '0.0' },
    { key: 'track', de: 'Kurs über Grund', en: 'Course over ground', unit: '°', fmt: 'deg' },
    { key: 'heading', de: 'Steuerkurs', en: 'Heading', unit: '°', fmt: 'deg' },
    { key: 'navDe', de: 'Navigationsstatus', en: 'Navigational status (German)', fmt: 'text' },
    { key: 'navEn', de: 'Navigationsstatus (englisch)', en: 'Navigational status', fmt: 'text' },
    { key: 'draught', de: 'Tiefgang', en: 'Draught', unit: 'm', fmt: '0.0' },
    { key: 'mmsi', de: 'MMSI', en: 'MMSI', fmt: 'text' },
    { key: 'imo', de: 'IMO-Nummer', en: 'IMO number', fmt: 'text' },
    { key: 'callSign', de: 'Rufzeichen', en: 'Call sign', fmt: 'text' },
    { key: 't', de: 'Positionszeit', en: 'Position time', fmt: 'age' },
  ],
  titleField: 'title', timeField: 't',
  defaultOn: false,
}];
