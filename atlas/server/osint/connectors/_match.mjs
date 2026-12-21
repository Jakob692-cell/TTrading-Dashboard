// Plausibility filter for name searches at sources that match single words: ROR's `query` answers "Hapag-Lloyd"
// with "Alice Lloyd College", OpenAlex's autocomplete lists authors by their institution. A record is kept only if
// every significant word of the query starts a word of one of its names (all names and languages the source gives);
// with four or more significant words one may be missing. Identifier queries are not filtered (the callers skip them).
// This only thins out search hits – it never decides that two records are the same. Not a connector (the loader skips
// files starting with "_").

/** grammatical stop words (German, English, Romance, Dutch) and legal forms: not significant for a name */
const STOP = new Set([
  'der', 'die', 'das', 'den', 'dem', 'des', 'und', 'fur', 'fuer', 'von', 'vom', 'zur', 'zum', 'bei', 'mit', 'aus', 'auf', 'ein', 'eine',
  'the', 'and', 'for', 'les', 'del', 'della', 'delle', 'dei', 'los', 'las', 'van', 'het', 'een', 'voor', 'pour', 'sur', 'une', 'dos',
  'gmbh', 'mbh', 'kgaa', 'inc', 'ltd', 'llc', 'plc', 'corp', 'corporation', 'company', 'limited',
]);
/** lower case without diacritics (ß → ss), for comparing only */
const fold = (s) => String(s ?? '').toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/\p{M}+/gu, '');
export const words = (s) => fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** the significant words of a query: at least three characters, no stop word or legal form */
export const significant = (q) => [...new Set(words(q).filter((w) => w.length >= 3 && !STOP.has(w)))];
/** "Universitaet" for "Universität": the German transcription is tried as well */
const variants = (t) => { const v = t.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u'); return v === t ? [t] : [t, v]; };

/** does a record with these names plausibly answer the query? (true when the query has no significant word) */
export function namesMatch(q, names) {
  const need = significant(q);
  if (!need.length) return true;
  const have = [...new Set((names ?? []).flatMap(words))];
  const missing = need.filter((t) => !variants(t).some((v) => have.some((w) => w.startsWith(v)))).length;
  return missing === 0 || (need.length >= 4 && missing === 1);
}
