// Launch Library 2 (The Space Devs) v2.3.0 — upcoming and recent orbital launches with pad coordinates.
// Limit without key: 15 requests/hour per IP → each dataset is cached for 30 minutes (2 datasets = 4 requests/hour).
// Licence: no formal data licence is published (checked thespacedevs.com/llapi and /about on 20 Dec 2026); the
// provider states "The whole database is open to everyone, for free". Images carry their own licence per image
// (e.g. CC BY-NC 2.0, agency policies), which is passed along with the credit.
export const source = {
  id: 'll2',
  name: 'Launch Library 2 (The Space Devs)',
  homepage: 'https://thespacedevs.com/llapi',
  license: 'nicht geprüft – kein formaler Lizenztext veröffentlicht; laut Anbieter „open to everyone, for free“ (15 Anfragen/Stunde ohne Schlüssel). Bilder: Lizenz je Bild (Feld imageLicense)',
  attribution: 'Startdaten: Launch Library 2, The Space Devs (thespacedevs.com)',
  categories: ['space'],
  auth: 'none',
  spatial: 'Startrampen (Punkte), weltweit',
  temporal: 'Startzeit (NET) mit angegebener Genauigkeit (Sekunde bis Quartal)',
  update: 'laufend durch Freiwillige gepflegt; ATLAS ruft alle 30 Minuten ab',
  history: 'Starts seit 1957 (hier: die letzten 40)',
  limits: '15 Anfragen/Stunde je IP ohne Schlüssel',
  reliability: 'mittel bis hoch: von Freiwilligen redaktionell gepflegt; Termine ändern sich häufig (NET = frühestmöglicher Zeitpunkt)',
  hosts: { 'll.thespacedevs.com': { minIntervalMs: 5000, concurrency: 1 } },
};

const API = 'https://ll.thespacedevs.com/2.3.0/launches';
const STATUS_DE = {
  1: 'Startfreigabe (Go)', 2: 'Termin offen (TBD)', 3: 'Start erfolgreich', 4: 'Fehlschlag', 5: 'Angehalten (Hold)',
  6: 'Im Flug', 7: 'Teilweiser Fehlschlag', 8: 'Termin unbestätigt (TBC)', 9: 'Nutzlast ausgesetzt',
};
const FINISHED = new Set([3, 4, 7, 9]);
const PRECISE = new Set(['SEC', 'MIN', 'HR']);
const cut = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return !t ? null : t.length > n ? t.slice(0, n - 1) + '…' : t; };
const time = (s) => { const t = Date.parse(s ?? ''); return Number.isFinite(t) ? t : null; };

function normalize(r) {
  const pad = r.pad ?? {}, lat = Number(pad.latitude), lon = Number(pad.longitude), t = time(r.net);
  if (pad.latitude == null || pad.longitude == null || !Number.isFinite(lat) || !Number.isFinite(lon) || t === null) return null;
  const m = r.mission ?? {}, img = r.image ?? null, sid = r.status?.id ?? null, prec = r.net_precision?.abbrev ?? null;
  return {
    id: r.id, lon: +lon.toFixed(4), lat: +lat.toFixed(4), t,
    tSoon: PRECISE.has(prec) && (sid === 1 || sid === 5 || sid === 6 || sid === 8) ? t : null,   // only firm, precisely timed launches may pulse
    title: r.name,
    statusId: sid, status: r.status?.abbrev ?? null, statusDe: STATUS_DE[sid] ?? r.status?.name ?? null, statusEn: r.status?.name ?? null,
    netPrecision: r.net_precision?.name ?? null,
    windowStart: time(r.window_start), windowEnd: time(r.window_end),
    provider: r.launch_service_provider?.name ?? null, providerType: r.launch_service_provider?.type?.name ?? null,
    rocket: r.rocket?.configuration?.full_name ?? r.rocket?.configuration?.name ?? null,
    mission: m.name ?? null, missionType: m.type ?? null, orbit: m.orbit?.name ?? null, missionDesc: cut(m.description, 500),
    pad: pad.name ?? null, site: pad.location?.name ?? null,
    country: pad.country?.name ?? null, iso3: pad.country?.alpha_3_code ?? null,
    probability: typeof r.probability === 'number' ? r.probability : null,
    failreason: cut(r.failreason, 300),
    webcast: !!r.webcast_live,
    image: img?.thumbnail_url ?? img?.image_url ?? null, imageCredit: img?.credit ?? null, imageLicense: img?.license?.name ?? null,
    url: m.info_urls?.[0]?.url ?? m.vid_urls?.[0]?.url ?? pad.wiki_url ?? `${API}/${r.id}/`,
    updated: time(r.last_updated),
  };
}

async function fetchLaunches(ctx, which, ordering) {
  const j = await ctx.fetchJson(`${API}/${which}/?limit=40&mode=normal&ordering=${ordering}&format=json`, { timeoutMs: 60_000, retries: 0 });
  if (!Array.isArray(j?.results)) throw new Error('Launch Library 2: unerwartete Antwort (Feld "results" fehlt)');
  return j;
}

export const datasets = [
  {
    id: 'll2.upcoming',
    title: 'Bevorstehende Raketenstarts (nächste 40)',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    refreshMs: 30 * 60e3,
    staleOkMs: 7 * 24 * 3600e3,
    sourceUrl: `${API}/upcoming/`,
    async load(ctx) {
      const j = await fetchLaunches(ctx, 'upcoming', 'net');
      let done = 0, bad = 0;
      const features = [];
      for (const r of j.results) {
        if (FINISHED.has(r.status?.id)) { done++; continue; }      // the endpoint keeps launches of the last 24 h
        const f = normalize(r);
        if (f) features.push(f); else bad++;
      }
      features.sort((a, b) => a.t - b.t);
      const updated = Math.max(0, ...features.map((f) => f.updated ?? 0));
      return {
        data: { features, total: j.count ?? null }, count: features.length, dataTime: updated || null,
        note: `Stand = jüngste Änderung eines Eintrags. NET = frühestmöglicher Startzeitpunkt; Genauigkeit je Start im Feld netPrecision. ${done} bereits erfolgte Starts der letzten 24 h ausgelassen${bad ? `, ${bad} ohne Koordinaten/Zeit` : ''}.`,
      };
    },
  },
  {
    id: 'll2.previous',
    title: 'Letzte Raketenstarts (letzte 40)',
    nominal: 'DELAYED',
    ttlMs: 30 * 60e3,
    refreshMs: 30 * 60e3,
    staleOkMs: 30 * 24 * 3600e3,
    sourceUrl: `${API}/previous/`,
    async load(ctx) {
      const j = await fetchLaunches(ctx, 'previous', '-net');
      const features = j.results.map(normalize).filter(Boolean).sort((a, b) => b.t - a.t);
      if (!features.length) throw new Error('Launch Library 2: keine vergangenen Starts geliefert');
      return { data: { features, total: j.count ?? null }, count: features.length, dataTime: features[0].t, note: 'Stand = Zeitpunkt des jüngsten Starts in der Liste.' };
    },
  },
];

const UP = { 1: '#5fbf6b', 8: '#ffb020', 2: '#c9d1d9', 5: '#ff4d3d', 6: '#39c5cf' };
const PREV = { 3: '#5fbf6b', 9: '#5fbf6b', 7: '#ffb020', 4: '#ff4d3d', 6: '#39c5cf' };
const FIELDS = [
  { key: 't', de: 'Startzeit (NET)', en: 'Launch time (NET)', fmt: 'datetime' },
  { key: 'netPrecision', de: 'Genauigkeit der Zeitangabe', en: 'Time precision', fmt: 'text' },
  { key: 'statusDe', de: 'Status', en: 'Status (German)', fmt: 'text' },
  { key: 'statusEn', de: 'Status (englisch)', en: 'Status', fmt: 'text' },
  { key: 'provider', de: 'Startanbieter', en: 'Launch provider', fmt: 'text' },
  { key: 'rocket', de: 'Rakete', en: 'Rocket', fmt: 'text' },
  { key: 'mission', de: 'Mission', en: 'Mission', fmt: 'text' },
  { key: 'missionType', de: 'Missionsart', en: 'Mission type', fmt: 'text' },
  { key: 'orbit', de: 'Zielorbit', en: 'Target orbit', fmt: 'text' },
  { key: 'missionDesc', de: 'Beschreibung (englisch, gekürzt)', en: 'Description (shortened)', fmt: 'text' },
  { key: 'pad', de: 'Startrampe', en: 'Launch pad', fmt: 'text' },
  { key: 'site', de: 'Startplatz', en: 'Launch site', fmt: 'text' },
  { key: 'country', de: 'Land', en: 'Country', fmt: 'text' },
  { key: 'iso3', de: 'Ländercode (ISO 3166-1 alpha-3)', en: 'Country code (ISO 3166-1 alpha-3)', fmt: 'text' },
  { key: 'windowStart', de: 'Startfenster von', en: 'Window opens', fmt: 'datetime' },
  { key: 'windowEnd', de: 'Startfenster bis', en: 'Window closes', fmt: 'datetime' },
  { key: 'probability', de: 'Wetter-Startwahrscheinlichkeit', en: 'Weather go probability', unit: '%', fmt: 'int' },
  { key: 'failreason', de: 'Fehlerursache', en: 'Failure reason', fmt: 'text' },
  { key: 'image', de: 'Bild', en: 'Image', fmt: 'url' },
  { key: 'imageCredit', de: 'Bildnachweis', en: 'Image credit', fmt: 'text' },
  { key: 'imageLicense', de: 'Bildlizenz', en: 'Image licence', fmt: 'text' },
  { key: 'updated', de: 'Eintrag zuletzt geändert', en: 'Entry last updated', fmt: 'age' },
];

export const layers = [
  {
    id: 'll2-starts-bevorstehend',
    cat: 'space',
    title: { de: 'Raketenstarts: bevorstehend', en: 'Rocket launches: upcoming' },
    desc: {
      de: 'Startplätze der nächsten bis zu 40 geplanten Raketenstarts mit Rakete, Anbieter, Mission, Zielorbit und frühestmöglichem Startzeitpunkt (NET). Punkte pulsieren, wenn ein Start mit bestätigter Uhrzeit weniger als 24 Stunden entfernt ist. Einschränkungen: Termine sind Planungsstände und ändern sich häufig; bei Status „Termin offen“ ist das Datum nur ein Platzhalter (Genauigkeit im Inspektor). Mehrere Starts vom selben Startplatz liegen übereinander. Quelle: Launch Library 2 (The Space Devs), Abruf alle 30 Minuten.',
      en: 'Launch sites of the next up to 40 planned rocket launches with rocket, provider, mission, target orbit and no-earlier-than (NET) time. Points pulse when a launch with a confirmed time is less than 24 hours away. Limitations: dates are planning states and change often; for “to be determined” the date is only a placeholder (see precision in the inspector). Several launches from one site overlap. Source: Launch Library 2 (The Space Devs), polled every 30 minutes.',
    },
    kind: 'points',
    dataset: 'll2.upcoming',
    style: { shape: 'triangle', size: 9, color: { field: 'statusId', map: UP, default: '#c9d1d9' }, pulse: { field: 'tSoon', withinMs: 24 * 3600e3 }, label: { field: 'rocket' } },
    legend: { type: 'classes', title: { de: 'Status', en: 'Status' }, items: [
      { color: UP[1], de: 'Startfreigabe (Go)', en: 'Go for launch' }, { color: UP[8], de: 'Termin unbestätigt (TBC)', en: 'To be confirmed' },
      { color: UP[2], de: 'Termin offen (TBD)', en: 'To be determined' }, { color: UP[5], de: 'Angehalten (Hold)', en: 'On hold' }, { color: UP[6], de: 'Im Flug', en: 'In flight' },
    ] },
    fields: FIELDS,
    titleField: 'title', linkField: 'url', timeField: 't',
    defaultOn: false,
  },
  {
    id: 'll2-starts-letzte',
    cat: 'space',
    title: { de: 'Raketenstarts: zuletzt erfolgt', en: 'Rocket launches: recent' },
    desc: {
      de: 'Startplätze der letzten 40 Raketenstarts mit Ergebnis (erfolgreich, teilweiser Fehlschlag, Fehlschlag). Ältere Starts werden blasser dargestellt. Einschränkungen: redaktionell von Freiwilligen gepflegt; das Ergebnis kann kurz nach dem Start noch offen sein. Quelle: Launch Library 2 (The Space Devs), Abruf alle 30 Minuten.',
      en: 'Launch sites of the last 40 rocket launches with outcome (success, partial failure, failure). Older launches fade. Limitations: maintained by volunteers; the outcome may still be open shortly after launch. Source: Launch Library 2 (The Space Devs), polled every 30 minutes.',
    },
    kind: 'points',
    dataset: 'll2.previous',
    style: { shape: 'triangle', size: 7, color: { field: 'statusId', map: PREV, default: '#c9d1d9' }, fade: { field: 't', overMs: 30 * 24 * 3600e3, min: 0.35 } },
    legend: { type: 'classes', title: { de: 'Ergebnis', en: 'Outcome' }, items: [
      { color: PREV[3], de: 'erfolgreich', en: 'success' }, { color: PREV[7], de: 'teilweiser Fehlschlag', en: 'partial failure' },
      { color: PREV[4], de: 'Fehlschlag', en: 'failure' }, { color: PREV[6], de: 'im Flug', en: 'in flight' }, { color: '#c9d1d9', de: 'sonstiger Status', en: 'other status' },
    ] },
    fields: FIELDS,
    titleField: 'title', linkField: 'url', timeField: 't',
    defaultOn: false,
  },
];
