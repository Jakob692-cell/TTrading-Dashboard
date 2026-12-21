// DIP – Dokumentations- und Informationssystem für Parlamentsmaterialien (Deutscher Bundestag / Bundesrat), API v1
// (https://search.dip.bundestag.de/api/v1, read only). Printed papers (Drucksachen) and plenary records
// (Plenarprotokolle) as documents, linked to the persons and originators (Urheber) that DIP records in their metadata.
//
// Terms (https://dip.bundestag.de/documents/nutzungsbedingungen_dip.pdf, 27.02.2023): automated access must use the
// API; its data may be used and processed with the source "Deutscher Bundestag/Bundesrat – DIP"; not in a distorting or
// disparaging context. Info sheet (https://dip.bundestag.de/documents/informationsblatt_zur_dip_api.pdf): at most 25
// concurrent requests. API key: the official help page https://dip.bundestag.de/%C3%BCber-dip/hilfe/api publishes a
// public key "zunächst bis Ende Mai 2027 gültig" (read 2026-12-20; the same key is the example in the official OpenAPI
// file). It is the default of the setting dip.apiKey; a personal key (ten years) can be requested from the Bundestag.
// No other key is used.
//
// A primary source (parliamentary documentation): relations are "belegt". Only metadata the API returns is used – no
// full texts, no guessing from texts. Persons: name, function, parliamentary group and the activities DIP lists.
const API = 'https://search.dip.bundestag.de/api/v1';
const WEB = 'https://dip.bundestag.de';
/** public key from the DIP help page, valid "zunächst bis Ende Mai 2027" */
const PUBLIC_KEY = 'R2BZaee.DjdCyihKZMf8AOjtScubP2EVydegzjmBIQ';
const PUBLIC_KEY_VALID_UNTIL = '2027-05-31';

const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());
const qs = (params) => Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
const key = (ctx) => String(ctx.config?.get?.('dip.apiKey') ?? '').trim() || PUBLIC_KEY;
const today = () => new Date().toISOString().slice(0, 10);

async function call(ctx, path, params = {}) {
  const r = await ctx.fetchUp(`${API}/${path}?${qs({ ...params, format: 'json' })}`, { as: 'json', okStatuses: [200, 401, 403, 404], timeoutMs: 25_000, headers: { Authorization: `ApiKey ${key(ctx)}` } });
  if (r.status === 401 || r.status === 403) {
    const own = String(ctx.config?.get?.('dip.apiKey') ?? '').trim();
    throw new Error(`DIP: API-Schlüssel abgelehnt (HTTP ${r.status}). ${own ? 'Den eingetragenen Schlüssel „dip.apiKey" prüfen.' : `Der öffentliche Schlüssel galt laut DIP-Hilfeseite zunächst bis Ende Mai 2027${today() > PUBLIC_KEY_VALID_UNTIL ? ' und ist abgelaufen' : ''} – den aktuellen von ${WEB}/%C3%BCber-dip/hilfe/api oder einen eigenen Schlüssel unter „dip.apiKey" eintragen.`}`);
  }
  return r.status === 404 ? null : r.data;
}

const webPerson = (name) => `${WEB}/suche?term=${encodeURIComponent(name)}&rows=25`;
const webDrucksache = (id) => `${WEB}/drucksache/-/${id}`;
const webProtokoll = (id) => `${WEB}/plenarprotokoll/-/${id}`;
const webVorgang = (id) => `${WEB}/vorgang/-/${id}`;
const short = (s, n = 220) => { const t = clean(s); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

/** names of the document entities, identical wherever a document appears (stub or full record) */
const dsName = (nr, hg, typ, titel) => short(`${hg === 'BR' ? 'BR-' : ''}Drucksache ${nr}${typ ? ` (${clean(typ)})` : ''}${titel ? `: ${clean(titel)}` : ''}`, 280);
const ppName = (nr, hg, datum) => `${hg === 'BR' ? 'Bundesrat' : 'Bundestag'}, Plenarprotokoll ${nr}${datum ? ` vom ${datum}` : ''}`;
const dsXrefs = (id, hg, nr) => [{ scheme: 'dip-drucksache', value: String(id) }, ...(nr && (hg === 'BT' || hg === 'BR') ? [{ scheme: hg === 'BR' ? 'br-drucksache' : 'bt-drucksache', value: String(nr) }] : [])];
/** a document named in an activity's "fundstelle" */
function docStub(f, title) {
  if (!f?.id) return null;
  if (f.dokumentart === 'Drucksache') return { type: 'publication', name: dsName(f.dokumentnummer, f.herausgeber, f.drucksachetyp, title), xrefs: dsXrefs(f.id, f.herausgeber, f.dokumentnummer) };
  if (f.dokumentart === 'Plenarprotokoll') return { type: 'publication', name: ppName(f.dokumentnummer, f.herausgeber, f.datum), xrefs: [{ scheme: 'dip-plenarprotokoll', value: String(f.id) }] };
  return null;
}
const personName = (p) => [p.vorname, p.namenszusatz, p.nachname].map(clean).filter(Boolean).join(' ');
/** activity titles read "Petra Pau, MdB, DIE LINKE": the name is the part before the first comma */
const activityPerson = (a) => (a.person_id ? { type: 'person', name: clean(String(a.titel ?? '').split(',')[0]) || `Person ${a.person_id}`, xrefs: [{ scheme: 'dip-person', value: String(a.person_id) }] } : null);
/** an originator (Urheber) of a printed paper; DIP has no id for it, its title is the key of the f.urheber filter */
function urheberStub(u) {
  const t = clean(u.titel) || clean(u.bezeichnung);
  if (!t) return null;
  const type = /^(Bundesregierung|Bundesrat|Bundesministerium|Bundeskanzler|Ausschuss|Land |Landesregierung|Präsident|Bundestag|Wehrbeauftragt|Bundesbeauftragt|Bundesrechnungshof)/i.test(t) ? 'authority' : 'organisation';
  return { type, name: t, xrefs: [{ scheme: 'bundestag-dip-ref', value: `urheber:${t}` }] };
}
const ressortStub = (t) => ({ type: 'authority', name: clean(t), xrefs: [{ scheme: 'bundestag-dip-ref', value: `ressort:${clean(t)}` }] });

// ---- relations built identically by every fetch that sees them (so that they are stored once) ---------------------
const activityRel = (a, dir, other) => ({
  type: 'VEROEFFENTLICHTE', dir, other, verification: 'belegt', statedOn: a.datum || undefined,
  sourceUrl: a.fundstelle?.pdf_url || (a.fundstelle?.dokumentart === 'Plenarprotokoll' ? webProtokoll(a.fundstelle.id) : webDrucksache(a.fundstelle?.id)),
  sourceRef: `aktivitaet/${a.id}`, note: `Aktivität laut DIP: ${clean(a.aktivitaetsart) || 'ohne Angabe'}`,
});
const urheberRel = (d, u, dir, other) => ({
  type: 'VEROEFFENTLICHTE', dir, other, verification: 'belegt', statedOn: d.datum || undefined, sourceUrl: webDrucksache(d.id),
  sourceRef: `drucksache/${d.id}/urheber`, note: `Urheber laut DIP${u.einbringer ? ' (einbringend)' : ''}`,
});
const ressortRel = (d, dir, other) => ({
  type: 'VEROEFFENTLICHTE', dir, other, verification: 'belegt', statedOn: d.datum || undefined, sourceUrl: webDrucksache(d.id),
  sourceRef: `drucksache/${d.id}/ressort`, note: 'federführendes Ressort laut DIP',
});
const drucksacheStub = (d) => ({ type: 'publication', name: dsName(d.dokumentnummer, d.herausgeber, d.drucksachetyp, d.titel), xrefs: dsXrefs(d.id, d.herausgeber, d.dokumentnummer) });

async function fetchPerson(ctx, id) {
  const p = await call(ctx, `person/${id}`);
  if (!p?.id) return null;
  const name = personName(p) || clean(p.titel);
  const acts = await call(ctx, 'aktivitaet', { 'f.person_id': id });
  const url = webPerson(name);
  const facts = [], relations = [], documents = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, sourceUrl: url, statedOn: p.datum || undefined, ...extra }); };
  const fn = (x) => [[].concat(x.funktion ?? []).map(clean).filter(Boolean).join(', '), clean(x.funktionszusatz), clean(x.ressort), x.bundesland ? `(${clean(x.bundesland)})` : ''].filter(Boolean).join(' ');
  const roles = new Set([fn(p), ...(p.person_roles ?? []).map(fn)].filter(Boolean));
  for (const r of roles) add('role', `${r} (Funktionsangabe in DIP)`);
  const fr = new Map();
  if (p.fraktion) fr.set(clean(p.fraktion), new Set());
  for (const r of p.person_roles ?? []) if (r.fraktion) { const s = fr.get(clean(r.fraktion)) ?? new Set(); for (const w of [].concat(r.wahlperiode_nummer ?? [])) s.add(w); fr.set(clean(r.fraktion), s); }
  for (const [f, wps] of fr) add('fraction', `${f}${wps.size ? ` (Wahlperioden ${[...wps].sort((a, b) => a - b).join(', ')})` : ''}`);
  add('description', `in DIP verzeichnete Dokumente vom ${p.basisdatum ?? '?'} bis ${p.datum ?? '?'}${(p.wahlperiode ?? []).length ? `; Wahlperioden ${[].concat(p.wahlperiode).join(', ')}` : ''}`);
  const list = acts?.documents ?? [];
  if (Number(acts?.numFound) > list.length) add('note', `${acts.numFound} Aktivitäten in DIP verzeichnet; die ${list.length} neuesten sind hier verknüpft`);
  for (const a of list) {
    const other = docStub(a.fundstelle, a.vorgangsbezug?.[0]?.titel);
    if (other) relations.push(activityRel(a, 'out', other));
    if (documents.length < 30 && a.fundstelle?.pdf_url) documents.push({ title: short(`${clean(a.aktivitaetsart)}: ${clean(a.vorgangsbezug?.[0]?.titel) || clean(a.fundstelle.dokumentart) + ' ' + clean(a.fundstelle.dokumentnummer)}`, 280), url: a.fundstelle.pdf_url, kind: clean(a.fundstelle.dokumentart).toLowerCase() || 'dokument', date: a.datum });
  }
  return {
    source: 'bundestag-dip', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'person', name, descr: clean(p.titel) || undefined, xrefs: [{ scheme: 'dip-person', value: String(p.id) }] },
    facts, relations, documents,
    links: [{ label: 'DIP – Suche nach dieser Person', url }],
  };
}

async function fetchDrucksache(ctx, d) {
  const acts = await call(ctx, 'aktivitaet', { 'f.drucksache': d.id });
  const url = webDrucksache(d.id), stated = d.datum || undefined;
  const facts = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };
  add('documentType', clean(d.drucksachetyp) || clean(d.dokumentart));
  add('documentNumber', `${d.herausgeber === 'BR' ? 'Bundesrat' : 'Bundestag'}-Drucksache ${d.dokumentnummer}`);
  add('date', d.datum);
  add('legislativePeriod', d.wahlperiode);
  add('originator', (d.urheber ?? []).map((u) => clean(u.titel) || clean(u.bezeichnung)).filter(Boolean).join('; '));
  for (const r of d.ressort ?? []) add('ministry', `${clean(r.titel)}${r.federfuehrend ? ' (federführend)' : ''}`);
  for (const v of (d.vorgangsbezug ?? []).slice(0, 10)) add('procedure', `${clean(v.vorgangstyp)}: ${clean(v.titel)}`, { sourceUrl: webVorgang(v.id) });
  if (d.autoren_anzahl) add('authorsCount', d.autoren_anzahl, { unit: 'Personen (laut DIP)' });
  const relations = [];
  for (const a of acts?.documents ?? []) { const o = activityPerson(a); if (o) relations.push(activityRel(a, 'in', o)); }
  for (const u of d.urheber ?? []) { const o = urheberStub(u); if (o) relations.push(urheberRel(d, u, 'in', o)); }
  for (const r of d.ressort ?? []) if (r.federfuehrend && clean(r.titel)) relations.push(ressortRel(d, 'in', ressortStub(r.titel)));
  const documents = [];
  if (d.fundstelle?.pdf_url) documents.push({ title: dsName(d.dokumentnummer, d.herausgeber, d.drucksachetyp, d.titel), url: d.fundstelle.pdf_url, kind: 'drucksache', date: d.datum });
  return {
    source: 'bundestag-dip', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'publication', name: dsName(d.dokumentnummer, d.herausgeber, d.drucksachetyp, d.titel), descr: [clean(d.drucksachetyp), d.datum, d.herausgeber === 'BR' ? 'Bundesrat' : 'Bundestag'].filter(Boolean).join(' · '), country: 'DE', xrefs: dsXrefs(d.id, d.herausgeber, d.dokumentnummer) },
    facts, relations, documents,
    links: [{ label: 'Drucksache in DIP', url }, ...(d.vorgangsbezug ?? []).slice(0, 5).map((v) => ({ label: `Vorgang: ${short(v.titel, 80)}`, url: webVorgang(v.id) }))],
  };
}

async function fetchProtokoll(ctx, id) {
  const p = await call(ctx, `plenarprotokoll/${id}`);
  if (!p?.id) return null;
  const acts = await call(ctx, 'aktivitaet', { 'f.plenarprotokoll': id });
  const url = webProtokoll(p.id), stated = p.datum || undefined;
  const facts = [];
  const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };
  add('documentType', 'Plenarprotokoll');
  add('date', p.datum);
  add('legislativePeriod', p.wahlperiode);
  add('description', clean(p.sitzungsbemerkung) || clean(p.titel));
  add('proceduresCount', p.vorgangsbezug_anzahl, { unit: 'Vorgänge (laut DIP)' });
  const list = acts?.documents ?? [];
  if (Number(acts?.numFound) > list.length) add('note', `${acts.numFound} Aktivitäten verzeichnet; die ersten ${list.length} sind hier verknüpft`);
  const relations = [];
  for (const a of list) { const o = activityPerson(a); if (o) relations.push(activityRel(a, 'in', o)); }
  const documents = [];
  if (p.fundstelle?.pdf_url) documents.push({ title: `${ppName(p.dokumentnummer, p.herausgeber, p.datum)} (PDF)`, url: p.fundstelle.pdf_url, kind: 'plenarprotokoll', date: p.datum });
  if (p.fundstelle?.xml_url) documents.push({ title: `${ppName(p.dokumentnummer, p.herausgeber, p.datum)} (XML)`, url: p.fundstelle.xml_url, kind: 'plenarprotokoll', date: p.datum });
  return {
    source: 'bundestag-dip', sourceUrl: url, retrievedAt: Date.now(),
    entity: { type: 'publication', name: ppName(p.dokumentnummer, p.herausgeber, p.datum), descr: clean(p.titel) || undefined, country: 'DE', xrefs: [{ scheme: 'dip-plenarprotokoll', value: String(p.id) }] },
    facts, relations, documents, links: [{ label: 'Plenarprotokoll in DIP', url }],
  };
}

/** an originator or a lead ministry: the newest printed papers DIP lists for it (one page, newest first) */
async function fetchRef(ctx, value) {
  const m = /^(urheber|ressort):(.+)$/.exec(String(value));
  if (!m) return null;
  const t = clean(m[2]);
  const j = await call(ctx, 'drucksache', m[1] === 'urheber' ? { 'f.urheber': t } : { 'f.ressort_fdf': t });
  const docs = j?.documents ?? [];
  if (!docs.length) return null;
  const relations = [];
  for (const d of docs) {
    if (m[1] === 'urheber') { const u = (d.urheber ?? []).find((x) => clean(x.titel) === t || clean(x.bezeichnung) === t); if (u) relations.push(urheberRel(d, u, 'out', drucksacheStub(d))); }
    else if ((d.ressort ?? []).some((r) => r.federfuehrend && clean(r.titel) === t)) relations.push(ressortRel(d, 'out', drucksacheStub(d)));
  }
  const self = m[1] === 'urheber' ? urheberStub({ titel: t }) : ressortStub(t);
  const url = `${WEB}/suche?term=${encodeURIComponent(t)}&rows=25`;
  return {
    source: 'bundestag-dip', sourceUrl: url, retrievedAt: Date.now(),
    entity: { ...self, country: 'DE' },
    facts: [{ prop: 'note', value: `${j.numFound ?? docs.length} Drucksachen in DIP mit „${t}" als ${m[1] === 'urheber' ? 'Urheber' : 'federführendem Ressort'}; die ${docs.length} neuesten sind hier verknüpft`, sourceUrl: url }],
    relations, links: [{ label: 'DIP – Suche', url }],
  };
}

const drucksacheHit = (d) => ({
  ref: { scheme: 'dip-drucksache', value: String(d.id) }, type: 'publication', name: dsName(d.dokumentnummer, d.herausgeber, d.drucksachetyp, d.titel),
  subtitle: [d.datum, (d.urheber ?? []).map((u) => clean(u.titel)).filter(Boolean).slice(0, 2).join(', ')].filter(Boolean).join(' · ') || undefined, country: 'DE', url: webDrucksache(d.id),
});

export const connector = {
  id: 'bundestag-dip',
  name: 'DIP – Parlamentsdokumentation von Bundestag und Bundesrat',
  homepage: 'https://dip.bundestag.de/',
  license: 'Nutzungsbedingungen DIP (27.02.2023): Nutzung der API-Daten mit Quellenangabe „Deutscher Bundestag/Bundesrat – DIP" erlaubt',
  attribution: 'Deutscher Bundestag/Bundesrat – DIP',
  access: 'api',
  types: ['person', 'publication', 'authority', 'organisation'],
  schemes: ['dip-person', 'dip-drucksache', 'dip-plenarprotokoll', 'bt-drucksache', 'br-drucksache', 'bundestag-dip-ref'],
  personal: true,
  note: `Primärquelle (Parlamentsdokumentation): Drucksachen und Plenarprotokolle mit den in DIP verzeichneten Personen und Urhebern, nur Metadaten. Öffentlicher API-Schlüssel laut DIP-Hilfeseite „zunächst bis Ende Mai 2027" gültig; danach den neuen bzw. einen eigenen Schlüssel unter „dip.apiKey" eintragen.`,
  hosts: { 'search.dip.bundestag.de': { minIntervalMs: 1000, concurrency: 1 } },
  config: [{ key: 'dip.apiKey', secret: false, de: 'API-Schlüssel für DIP (optional; ohne Eintrag gilt der auf der DIP-Hilfeseite veröffentlichte öffentliche Schlüssel, laut Seite zunächst bis Ende Mai 2027 gültig)', en: 'API key for DIP (optional; without one the public key published on the DIP help page is used, valid until the end of May 2027 according to that page)', url: 'https://dip.bundestag.de/%C3%BCber-dip/hilfe/api' }],
  searchTimeoutMs: 30_000,

  async search(ctx, q, { limit = 10, types } = {}) {
    const term = clean(q);
    if (term.length < 2) return [];
    const want = (t) => !types || types.includes(t);
    const hits = [];
    if (/^\d{1,4}\/\d{1,6}$/.test(term)) { // a printed-paper number: Bundestag "19/6329" (period/no.) or Bundesrat "312/24" (no./year)
      if (want('publication')) for (const d of (await call(ctx, 'drucksache', { 'f.dokumentnummer': term }))?.documents ?? []) hits.push(drucksacheHit(d));
      return hits.slice(0, limit);
    }
    if (want('person')) {
      const words = term.split(' ');
      // DIP searches several words as the phrase "Nachname Vorname": "Friedrich Merz" is tried as "Merz Friedrich" first
      let j = await call(ctx, 'person', { 'f.person': words.length > 1 ? [...words.slice(1), words[0]].join(' ') : term });
      if (!j?.documents?.length && words.length > 1) j = await call(ctx, 'person', { 'f.person': term });
      for (const p of (j?.documents ?? []).slice(0, limit)) {
        const name = personName(p) || clean(p.titel);
        hits.push({ ref: { scheme: 'dip-person', value: String(p.id) }, type: 'person', name, subtitle: [clean(p.titel).split(',').slice(1).join(',').trim(), p.fraktion ? clean(p.fraktion) : null, (p.wahlperiode ?? []).length ? `WP ${[].concat(p.wahlperiode).join(', ')}` : null].filter(Boolean).join(' · ') || undefined, url: webPerson(name) });
      }
    }
    if (want('publication')) for (const d of ((await call(ctx, 'drucksache', { 'f.titel': term }))?.documents ?? []).slice(0, limit)) hits.push(drucksacheHit(d));
    return hits;
  },

  async fetch(ctx, ref) {
    const v = clean(ref.value);
    switch (ref.scheme) {
      case 'dip-person': return /^\d+$/.test(v) ? fetchPerson(ctx, v) : null;
      case 'dip-drucksache': { if (!/^\d+$/.test(v)) return null; const d = await call(ctx, `drucksache/${v}`); return d?.id ? fetchDrucksache(ctx, d) : null; }
      case 'bt-drucksache': case 'br-drucksache': {
        if (!/^\d{1,4}\/\d{1,6}$/.test(v)) return null;
        const j = await call(ctx, 'drucksache', { 'f.dokumentnummer': v, 'f.zuordnung': ref.scheme === 'br-drucksache' ? 'BR' : 'BT' });
        const d = (j?.documents ?? []).find((x) => x.dokumentnummer === v && x.herausgeber === (ref.scheme === 'br-drucksache' ? 'BR' : 'BT'));
        return d ? fetchDrucksache(ctx, d) : null;
      }
      case 'dip-plenarprotokoll': return /^\d+$/.test(v) ? fetchProtokoll(ctx, v) : null;
      case 'bundestag-dip-ref': return fetchRef(ctx, v);
      default: return null;
    }
  },

  links(q) { return [{ label: 'DIP – Suche in der Parlamentsdokumentation', url: `${WEB}/suche?term=${encodeURIComponent(q)}&rows=25` }]; },
};
