// OpenSky Network — global state vectors (GET /states/all), implemented strictly from the official REST
// documentation (https://openskynetwork.github.io/opensky-api/rest.html, read on 20 Dec 2026).
// NOT LIVE-VERIFIED from the cloud sandbox: TLS connections to opensky-network.org and auth.opensky-network.org
// were reset there. Test locally before relying on it.
//
// Credits (docs): anonymous 400/day per IP, registered 4,000/day; a global call costs 4 credits. Hence one global
// snapshot at most every 15 minutes without credentials (96 calls = 384 credits/day) and every 2 minutes with
// OAuth2 client credentials (720 calls = 2,880 credits/day). The interval is enforced inside the loader.
// Authentication (docs): OAuth2 client-credentials flow only; tokens expire after 30 minutes.
// The settings 'opensky.clientId' / 'opensky.clientSecret' are declared centrally in server/core/config.mjs.
import { UpstreamError } from '../lib/fetcher.mjs';

export const source = {
  id: 'opensky',
  name: 'OpenSky Network – weltweite Flugzeugpositionen',
  homepage: 'https://opensky-network.org/',
  license: 'OpenSky Network Terms of Use: nur Forschung und nicht-kommerzielle Zwecke, Quellenangabe verlangt; kommerzielle Nutzung nur nach Vereinbarung (Angabe laut API-Dokumentation; der vollständige Lizenztext war aus der Testumgebung nicht abrufbar)',
  attribution: 'The OpenSky Network, https://opensky-network.org (Schäfer et al.: Bringing Up OpenSky, IPSN 2014)',
  categories: ['aviation'],
  auth: 'optional-key',
  spatial: 'weltweit, abhängig von freiwilligen ADS-B-Empfängern (Lücken über Ozeanen, Teilen Afrikas und Asiens)',
  temporal: 'Zustandsvektoren mit 10 s Auflösung (anonym) bzw. 5 s (angemeldet)',
  update: 'ATLAS: globaler Schnappschuss alle 15 Minuten, mit OAuth2-Zugang alle 2 Minuten',
  history: 'anonym nur aktueller Zustand; angemeldet bis 1 Stunde zurück (hier nicht genutzt)',
  limits: '400 Credits/Tag je IP anonym, 4.000 angemeldet; globaler Abruf = 4 Credits; HTTP 429 bei Erschöpfung',
  reliability: 'mittel bis hoch: Forschungsnetz aus Freiwilligen-Empfängern; keine MLAT-Positionen über die REST-Schnittstelle',
  hosts: { 'opensky-network.org': { minIntervalMs: 5000, concurrency: 1 }, 'auth.opensky-network.org': { minIntervalMs: 2000, concurrency: 1 } },
};

const API = 'https://opensky-network.org/api/states/all';
const TOKEN_URL = 'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token';
const ANON_INTERVAL_MS = 15 * 60e3, AUTH_INTERVAL_MS = 2 * 60e3;

let token = null;          // { value, expiresAt, clientId }
let lastFetchAt = 0;       // time of the last successful upstream call (this process)
let blockedUntil = 0;      // set after HTTP 429

async function bearer(ctx, clientId, clientSecret) {
  if (token && token.clientId === clientId && Date.now() < token.expiresAt - 60_000) return token.value;
  const body = new URLSearchParams({ grant_type: 'client_credentials', client_id: clientId, client_secret: clientSecret }).toString();
  const r = await ctx.fetchUp(TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, as: 'json', retries: 0, timeoutMs: 20_000 });
  if (!r.data?.access_token) throw new Error('OpenSky: Token-Endpunkt lieferte kein access_token (Client-ID/Secret prüfen)');
  token = { value: r.data.access_token, clientId, expiresAt: Date.now() + (Number(r.data.expires_in) || 1800) * 1000 };
  return token.value;
}

/** state vectors (docs: index 0 icao24, 1 callsign, 2 origin_country, 3 time_position, 4 last_contact, 5 longitude,
 *  6 latitude, 7 baro_altitude [m], 8 on_ground, 9 velocity [m/s], 10 true_track [°], 11 vertical_rate [m/s]) → columns */
export function toColumns(j) {
  const c = { lon: [], lat: [], alt: [], track: [], speed: [], vertRate: [], t: [], callsign: [], icao24: [], country: [], onGround: [] };
  const numOrNull = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? +v.toFixed(d) : null);
  for (const s of j.states) {
    if (!Array.isArray(s) || typeof s[5] !== 'number' || typeof s[6] !== 'number') continue;      // no position
    const ts = typeof s[3] === 'number' ? s[3] : typeof s[4] === 'number' ? s[4] : j.time;
    c.lon.push(+s[5].toFixed(4)); c.lat.push(+s[6].toFixed(4));
    c.alt.push(s[8] === true ? null : numOrNull(s[7], 0));
    c.track.push(numOrNull(s[10], 1)); c.speed.push(numOrNull(s[9], 1)); c.vertRate.push(numOrNull(s[11], 1));
    c.t.push(ts * 1000);
    c.callsign.push(typeof s[1] === 'string' && s[1].trim() ? s[1].trim() : null);
    c.icao24.push(s[0] ?? null); c.country.push(s[2] ?? null); c.onGround.push(s[8] === true ? 1 : 0);
  }
  return { n: c.lon.length, ...c };
}

export const datasets = [{
  id: 'opensky.states',
  title: 'Weltweiter Flugverkehr (OpenSky-Schnappschuss)',
  nominal: 'DELAYED',
  note: 'globaler Schnappschuss, alle 15 min',
  ttlMs: AUTH_INTERVAL_MS,          // the loader itself keeps 15 minutes between upstream calls without credentials
  refreshMs: AUTH_INTERVAL_MS,
  staleOkMs: 60 * 60e3,
  softWaitMs: 3000,
  unit: 'm (barometrische Höhe)',
  sourceUrl: 'https://openskynetwork.github.io/opensky-api/rest.html#all-state-vectors',
  async load(ctx, _p, prev) {
    const clientId = ctx.config.get('opensky.clientId'), clientSecret = ctx.config.get('opensky.clientSecret');
    const auth = !!(clientId && clientSecret);
    const interval = auth ? AUTH_INTERVAL_MS : ANON_INTERVAL_MS;
    const reuse = (why) => ({ data: prev, dataTime: prev.time * 1000, count: prev.n, note: `globaler Schnappschuss, ${auth ? 'alle 2 min (OAuth2-Zugang)' : 'alle 15 min'}; ${why}` });
    const prevAge = prev?.polledAt ? Date.now() - prev.polledAt : Infinity;
    if (prev?.n && Math.min(prevAge, Date.now() - lastFetchAt) < interval - 5000) return reuse('Abrufintervall noch nicht abgelaufen, letzter Schnappschuss weiterverwendet');
    if (Date.now() < blockedUntil) {
      if (prev?.n) return reuse('OpenSky-Kontingent erschöpft (HTTP 429), letzter Schnappschuss weiterverwendet');
      throw new UpstreamError('OpenSky: Tageskontingent erschöpft (HTTP 429), nächster Versuch frühestens in einer Stunde', { status: 429, host: 'opensky-network.org' });
    }
    let res;
    for (let attempt = 0; ; attempt++) {
      const headers = auth ? { Authorization: `Bearer ${await bearer(ctx, clientId, clientSecret)}` } : {};
      try { res = await ctx.fetchUp(API, { headers, as: 'json', retries: 0, timeoutMs: 60_000 }); break; }
      catch (e) {
        if (e instanceof UpstreamError && e.status === 401 && auth && attempt === 0) { token = null; continue; }   // token expired → renew once
        if (e instanceof UpstreamError && e.status === 429) blockedUntil = Date.now() + 60 * 60e3;
        throw e;
      }
    }
    const j = res.data;
    if (!j || typeof j.time !== 'number' || !Array.isArray(j.states)) throw new Error('OpenSky: Antwort ohne Zustandsvektoren (Felder "time"/"states")');
    const cols = toColumns(j);
    if (!cols.n) throw new Error('OpenSky: kein Zustandsvektor mit Position geliefert');
    lastFetchAt = Date.now();
    const left = res.headers.get('x-rate-limit-remaining');
    return {
      data: { ...cols, time: j.time, polledAt: lastFetchAt, authenticated: auth },
      dataTime: j.time * 1000, count: cols.n,
      note: `globaler Schnappschuss, ${auth ? 'alle 2 min (OAuth2-Zugang)' : 'alle 15 min'}${left ? `; verbleibende Credits: ${left}` : ''}`,
    };
  },
}];

const ALT_STOPS = [[0, '#c9d1d9'], [1500, '#ffb020'], [4500, '#5fbf6b'], [9000, '#39c5cf'], [12500, '#4c8dff']];

export const layers = [{
  id: 'opensky-weltflugverkehr',
  cat: 'aviation',
  title: { de: 'Weltweiter Flugverkehr (Schnappschuss)', en: 'Worldwide air traffic (snapshot)' },
  desc: {
    de: 'Alle Flugzeuge, die das Empfängernetz von OpenSky zum Abrufzeitpunkt erfasst hat (etwa 10.000), als Momentaufnahme. Kein Live-Bild: Wegen des Tageskontingents wird der globale Stand nur alle 15 Minuten abgerufen (mit eigenem OpenSky-Zugang alle 2 Minuten); zwischen den Abrufen bewegen sich die Symbole nicht. Einschränkungen: Abdeckung nur dort, wo Freiwillige Empfänger betreiben; keine MLAT-Positionen; Herkunftsland ist aus der Transponderadresse abgeleitet. Nutzung nur nicht-kommerziell; Quelle: The OpenSky Network, https://opensky-network.org.',
    en: 'All aircraft seen by the OpenSky receiver network at the time of the request (about 10,000) as a snapshot. Not a live picture: because of the daily quota the global state is fetched only every 15 minutes (every 2 minutes with your own OpenSky credentials); symbols do not move between requests. Limitations: coverage only where volunteers run receivers; no MLAT positions; the country of origin is derived from the transponder address. Non-commercial use only; source: The OpenSky Network, https://opensky-network.org.',
  },
  kind: 'tracks',
  dataset: 'opensky.states',
  options: [
    { key: 'minAlt', de: 'Mindesthöhe (m)', en: 'Min. altitude (m)', type: 'range', min: 0, max: 12000, step: 500, default: 0, filter: { field: 'alt', op: '>=' } },
  ],
  style: { icon: 'plane', size: 7, headingField: 'track', color: { field: 'alt', stops: ALT_STOPS } },
  legend: { type: 'ramp', title: { de: 'Barometrische Höhe', en: 'Barometric altitude' }, unit: 'm', stops: ALT_STOPS },
  fields: [
    { key: 'callsign', de: 'Rufzeichen', en: 'Callsign', fmt: 'text' },
    { key: 'icao24', de: 'ICAO-24-Bit-Adresse', en: 'ICAO 24-bit address', fmt: 'text' },
    { key: 'country', de: 'Herkunftsland (aus Adresse abgeleitet)', en: 'Country of origin (derived from address)', fmt: 'text' },
    { key: 'alt', de: 'Höhe (barometrisch)', en: 'Altitude (barometric)', unit: 'm', fmt: 'int' },
    { key: 'speed', de: 'Geschwindigkeit über Grund', en: 'Ground speed', unit: 'm/s', fmt: '0.0' },
    { key: 'track', de: 'Kurs über Grund', en: 'Track', unit: '°', fmt: 'deg' },
    { key: 'vertRate', de: 'Steig-/Sinkrate', en: 'Vertical rate', unit: 'm/s', fmt: '0.0' },
    { key: 'onGround', de: 'Am Boden', en: 'On ground', fmt: 'bool' },
    { key: 't', de: 'Positionszeit', en: 'Position time', fmt: 'age' },
  ],
  titleField: 'callsign', timeField: 't',
  defaultOn: false,
}];
