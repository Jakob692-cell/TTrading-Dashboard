// Canonical forms of the research identifiers shared by the connectors ror, openalex and crossref.
// One normaliser per scheme, so that every connector writes the same value and records of the same
// organisation, work or author meet in the store. Not a connector (the loader skips files starting with "_").
//
//   ror              9 characters without URL, lower case        00g30e956            (as Wikidata P6782)
//   doi              lower case, without https://doi.org/        10.1038/nature12373  (DOIs are case-insensitive)
//   orcid            0000-0000-0000-000X with valid check digit  0000-0002-1825-0097
//   crossref-funder  DOI form of the Funder Registry ID          10.13039/501100001659
//   isni             16 characters without spaces                0000000122872617
//   wikidata         Q number                                    Q156725
//   openalex-*       OpenAlex key without URL, upper-case letter I19820366, W2741809807, A5023888391, F4320321001
const clean = (s) => (s === null || s === undefined ? '' : String(s).replace(/\s+/g, ' ').trim());

/** "https://ror.org/00g30e956", "ror.org/00g30e956" or "00g30e956"; Crockford base32 has no i, l, o, u */
export function rorId(s) {
  const m = /^(?:https?:\/\/)?(?:www\.)?(?:ror\.org\/)?(0[0-9a-hjkmnp-tv-z]{6}\d{2})\/?$/i.exec(clean(s));
  return m ? m[1].toLowerCase() : null;
}

/** "https://doi.org/10.1038/NATURE12373", "doi:10.1038/nature12373" → "10.1038/nature12373" */
export function doi(s) {
  const raw = clean(s);
  let t = raw.replace(/^(?:https?:\/\/)?(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
  // only the URL form is percent-encoded; a bare DOI is taken literally
  if (t !== raw && /%[0-9a-f]{2}/i.test(t)) { try { t = decodeURIComponent(t); } catch { /* keep as is */ } }
  return /^10\.\d{4,9}\/\S+$/.test(t) ? t.toLowerCase() : null;
}

/** ORCID iD with ISO 7064 MOD 11-2 check digit (https://support.orcid.org/hc/en-us/articles/360006897674) */
export function orcid(s) {
  const t = clean(s).replace(/^(?:https?:\/\/)?(?:www\.)?orcid\.org\//i, '').toUpperCase();
  if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(t)) return null;
  const digits = t.replace(/-/g, '');
  let total = 0;
  for (const c of digits.slice(0, 15)) total = (total + Number(c)) * 2;
  const r = (12 - (total % 11)) % 11;
  return (r === 10 ? 'X' : String(r)) === digits[15] ? t : null;
}

/** Crossref Funder Registry ID: "501100001659", "10.13039/501100001659" or its DOI URL → "10.13039/501100001659" */
export function funderId(s) {
  const t = clean(s).replace(/^(?:https?:\/\/)?(?:dx\.)?doi\.org\//i, '').replace(/^10\.13039\//, '');
  return /^\d{9,12}$/.test(t) ? `10.13039/${t}` : null;
}

export function isni(s) {
  const t = clean(s).replace(/^(?:https?:\/\/)?(?:www\.)?isni\.org\/isni\//i, '').replace(/[\s-]/g, '').toUpperCase();
  return /^\d{15}[\dX]$/.test(t) ? t : null;
}

export function qid(s) {
  const t = clean(s).replace(/^(?:https?:\/\/)?(?:www\.)?wikidata\.org\/(?:wiki|entity)\//i, '');
  return /^Q\d+$/i.test(t) ? t.toUpperCase() : null;
}

/** OpenAlex key of one entity kind: letter I (institution), W (work), A (author), F (funder), S (source) … */
export function openalexId(s, letter) {
  const t = clean(s).replace(/^(?:https?:\/\/)?(?:api\.)?openalex\.org\/(?:[a-z]+\/)?/i, '').toUpperCase();
  return new RegExp(`^${letter}\\d{2,12}$`).test(t) ? t : null;
}
