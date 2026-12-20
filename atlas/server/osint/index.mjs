// Connector registry of the public-intelligence extension. Every *.mjs file in connectors/ that exports
// `connector` (see docs/dev/OSINT_SPEC.md §4) is loaded; files starting with "_" are skipped.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ENTITY_TYPES, RELATION_TYPES, VERIFICATION } from './store.mjs';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'connectors');

export async function loadConnectors(log) {
  const out = [];
  const files = readdirSync(dir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).sort();
  for (const f of files) {
    try {
      const mod = await import(pathToFileURL(path.join(dir, f)).href);
      const list = mod.connectors ?? (mod.connector ? [mod.connector] : []);
      for (const c of list) {
        const errs = checkConnector(c);
        if (errs.length) { log?.error?.(`Recherche-Konnektor ${f}: ${errs.join('; ')}`); continue; }
        out.push(c);
      }
    } catch (e) { log?.error?.(`Recherche-Konnektor ${f} konnte nicht geladen werden: ${String(e?.stack ?? e).split('\n')[0]}`); }
  }
  return out;
}

export function checkConnector(c) {
  const e = [];
  if (!c || typeof c !== 'object') return ['kein Konnektor-Objekt'];
  if (!/^[a-z0-9-]{2,30}$/.test(c.id ?? '')) e.push('id: Kleinbuchstaben, Ziffern, Bindestrich');
  for (const k of ['name', 'homepage', 'license']) if (typeof c[k] !== 'string' || !c[k]) e.push(`${k} fehlt`);
  if (!['api', 'link-only'].includes(c.access)) e.push("access: 'api' oder 'link-only'");
  if (!Array.isArray(c.types) || c.types.some((t) => !ENTITY_TYPES.includes(t))) e.push('types: Liste bekannter Entitätstypen');
  if (c.access === 'api' && typeof c.search !== 'function' && typeof c.fetch !== 'function') e.push('search() oder fetch() erforderlich');
  if (c.access === 'link-only' && typeof c.links !== 'function') e.push('links() erforderlich');
  if (typeof c.fetch === 'function' && (!Array.isArray(c.schemes) || !c.schemes.length)) e.push('schemes: Kennungen, über die fetch() arbeitet');
  return e;
}

const isUrl = (u) => typeof u === 'string' && /^https?:\/\//.test(u);

/** shape check of search hits; returns the valid ones plus a list of problems */
export function checkHits(c, hits) {
  const ok = [], problems = [];
  for (const h of Array.isArray(hits) ? hits : []) {
    const p = [];
    if (!h?.ref?.scheme || h.ref.value === undefined || h.ref.value === null || h.ref.value === '') p.push('ref fehlt');
    if (!ENTITY_TYPES.includes(h?.type)) p.push(`type "${h?.type}"`);
    if (typeof h?.name !== 'string' || !h.name.trim()) p.push('name fehlt');
    if (!isUrl(h?.url)) p.push('url fehlt');
    if (p.length) problems.push(`${h?.name ?? '?'}: ${p.join(', ')}`); else ok.push({ ...h, source: c.id });
  }
  return { ok, problems };
}

/** shape check of a bundle; returns a list of problems (empty = fine) */
export function checkBundle(b) {
  const p = [];
  if (!b || typeof b !== 'object') return ['kein Bündel'];
  if (typeof b.source !== 'string' || !b.source) p.push('source fehlt');
  if (!isUrl(b.sourceUrl)) p.push('sourceUrl fehlt');
  if (!b.entity || !ENTITY_TYPES.includes(b.entity.type)) p.push('entity.type unbekannt');
  if (!b.entity?.name) p.push('entity.name fehlt');
  if (!Array.isArray(b.entity?.xrefs) || !b.entity.xrefs.length) p.push('entity.xrefs leer');
  for (const f of b.facts ?? []) if (!f?.prop || f.value === undefined || f.value === null) p.push(`Fakt ohne prop/value: ${JSON.stringify(f).slice(0, 80)}`);
  for (const r of b.relations ?? []) {
    if (!RELATION_TYPES.includes(r?.type)) p.push(`Beziehungstyp "${r?.type}"`);
    if (!VERIFICATION.includes(r?.verification)) p.push(`verification "${r?.verification}" (${r?.type})`);
    if (!['out', 'in'].includes(r?.dir)) p.push(`dir fehlt (${r?.type})`);
    if (!r?.other?.name || !ENTITY_TYPES.includes(r?.other?.type)) p.push(`other unvollständig (${r?.type})`);
    else if (!Array.isArray(r.other.xrefs) || !r.other.xrefs.length) p.push(`other ohne Kennung: ${r.other.name}`);
  }
  for (const d of b.documents ?? []) if (!isUrl(d?.url) || !d?.title) p.push('Dokument ohne url/title');
  for (const l of b.links ?? []) if (!isUrl(l?.url) || !l?.label) p.push('Link ohne url/label');
  return p;
}
