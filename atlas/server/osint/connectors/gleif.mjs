// GLEIF – Global Legal Entity Identifier Index (CC0). Legal entities with LEI, their registered data and the
// reported parent/child relations ("Level 2", who owns whom). API: https://api.gleif.org/api/v1 (60 requests/min).
const API = 'https://api.gleif.org/api/v1';
const page = (lei) => `https://search.gleif.org/#/record/${lei}`;
const addr = (a) => (a ? [...(a.addressLines ?? []), [a.postalCode, a.city].filter(Boolean).join(' '), a.region, a.country].filter(Boolean).join(', ') : null);
const isLei = (s) => /^[A-Z0-9]{18}\d{2}$/.test(s);

const hit = (r) => {
  const e = r.attributes?.entity ?? {};
  return {
    ref: { scheme: 'lei', value: r.id }, type: 'company', name: e.legalName?.name ?? r.id,
    subtitle: [e.legalAddress?.city, e.legalAddress?.country, e.status === 'ACTIVE' ? null : e.status, `LEI ${r.id}`].filter(Boolean).join(' · '),
    country: e.legalAddress?.country ?? null, url: page(r.id),
  };
};
const stub = (r) => ({ type: 'company', name: r.attributes?.entity?.legalName?.name ?? r.id, country: r.attributes?.entity?.legalAddress?.country ?? null, xrefs: [{ scheme: 'lei', value: r.id }] });

/** GET that treats 404 as "no such relation" */
async function maybe(ctx, url) {
  const r = await ctx.fetchUp(url, { as: 'json', okStatuses: [200, 404], timeoutMs: 25_000, headers: { Accept: 'application/vnd.api+json' } });
  return r.status === 404 ? null : r.data;
}

export const connector = {
  id: 'gleif',
  name: 'GLEIF – Global LEI Index (Unternehmen und Konzernstrukturen)',
  homepage: 'https://www.gleif.org/',
  license: 'CC0 1.0 (GLEIF LEI Data Terms of Use)',
  attribution: 'GLEIF',
  access: 'api',
  types: ['company'],
  schemes: ['lei'],
  personal: false,
  expands: ['children'],
  note: 'Nur Rechtsträger mit LEI (vor allem kapitalmarktnahe Unternehmen, Banken, Fonds). Mutter-/Tochter-Angaben meldet der Rechtsträger selbst; Ausnahmen von der Meldepflicht sind möglich.',
  hosts: { 'api.gleif.org': { minIntervalMs: 1100, concurrency: 1 } },

  async search(ctx, q, { limit = 10 } = {}) {
    const term = q.trim();
    if (isLei(term.toUpperCase())) {
      const j = await maybe(ctx, `${API}/lei-records/${term.toUpperCase()}`);
      return j?.data ? [hit(j.data)] : [];
    }
    const j = await ctx.fetchJson(`${API}/lei-records?filter[fulltext]=${encodeURIComponent(term)}&page[size]=${Math.min(25, limit)}`, { timeoutMs: 25_000, headers: { Accept: 'application/vnd.api+json' } });
    return (j.data ?? []).map(hit);
  },

  async fetch(ctx, ref) {
    const lei = String(ref.value).toUpperCase();
    const j = await maybe(ctx, `${API}/lei-records/${lei}`);
    if (!j?.data) return null;
    const a = j.data.attributes ?? {}, e = a.entity ?? {}, reg = a.registration ?? {};
    const url = page(lei), stated = reg.lastUpdateDate ?? null;
    const facts = [];
    const add = (prop, value, extra = {}) => { if (value !== null && value !== undefined && value !== '') facts.push({ prop, value, statedOn: stated, sourceUrl: url, ...extra }); };
    add('legalName', e.legalName?.name, { lang: e.legalName?.language });
    add('legalForm', e.legalForm?.other || (e.legalForm?.id ? `ELF-Code ${e.legalForm.id}` : null));
    add('status', e.status === 'ACTIVE' ? 'aktiv' : e.status === 'INACTIVE' ? 'inaktiv' : e.status);
    add('jurisdiction', e.jurisdiction);
    add('registeredAddress', addr(e.legalAddress));
    add('hqAddress', addr(e.headquartersAddress));
    add('foundingDate', e.creationDate ? String(e.creationDate).slice(0, 10) : null);
    add('registerEntry', e.registeredAs ? `${e.registeredAs}${e.registeredAt?.id ? ` (Registerstelle ${e.registeredAt.id})` : ''}` : null);
    add('category', e.category);
    add('leiStatus', reg.status ? `${reg.status}${reg.nextRenewalDate ? `, nächste Verlängerung ${String(reg.nextRenewalDate).slice(0, 10)}` : ''}` : null);
    if (e.expiration?.date) add('status', `beendet am ${String(e.expiration.date).slice(0, 10)}${e.expiration.reason ? ` (${e.expiration.reason})` : ''}`);

    const relations = [];
    const parent = async (kind, note) => {
      const p = await maybe(ctx, `${API}/lei-records/${lei}/${kind}`);
      if (p?.data?.id && p.data.id !== lei) relations.push({ type: 'IST_TOCHTER_VON', dir: 'out', other: stub(p.data), verification: 'belegt', confidence: 0.95, statedOn: stated, sourceUrl: url, sourceRef: kind, note });
    };
    await parent('direct-parent', 'direkte Muttergesellschaft laut GLEIF (vom Rechtsträger gemeldet)');
    await parent('ultimate-parent', 'oberste Muttergesellschaft laut GLEIF (vom Rechtsträger gemeldet)');

    return {
      source: 'gleif', sourceUrl: url, retrievedAt: Date.now(),
      entity: {
        type: 'company', name: e.legalName?.name ?? lei, country: e.legalAddress?.country ?? null,
        aliases: [...(e.otherNames ?? []), ...(e.transliteratedOtherNames ?? [])].filter((n) => n?.name).map((n) => ({ alias: n.name, lang: n.language ?? null })),
        xrefs: [{ scheme: 'lei', value: lei }, ...(a.bic ?? []).slice(0, 3).map((b) => ({ scheme: 'bic', value: b }))],
      },
      facts, relations,
      links: [{ label: 'GLEIF-Eintrag', url }],
    };
  },

  /** direct subsidiaries as reported to GLEIF */
  async expand(ctx, ref, what) {
    if (what !== 'children') return null;
    const lei = String(ref.value).toUpperCase();
    const base = await maybe(ctx, `${API}/lei-records/${lei}`);
    if (!base?.data) return null;
    const j = await maybe(ctx, `${API}/lei-records/${lei}/direct-children?page[size]=100`);
    const url = page(lei);
    return {
      source: 'gleif', sourceUrl: url, retrievedAt: Date.now(),
      entity: { type: 'company', name: base.data.attributes?.entity?.legalName?.name ?? lei, xrefs: [{ scheme: 'lei', value: lei }] },
      relations: (j?.data ?? []).filter((c) => c.id !== lei).map((c) => ({
        type: 'IST_TOCHTER_VON', dir: 'in', other: stub(c), verification: 'belegt', confidence: 0.95, sourceUrl: url, sourceRef: 'direct-children',
        note: 'direkte Tochtergesellschaft laut GLEIF (vom Rechtsträger gemeldet)',
      })),
      note: j?.meta?.pagination?.total > 100 ? `nur die ersten 100 von ${j.meta.pagination.total} Tochtergesellschaften` : null,
    };
  },

  links(q) { return [{ label: 'GLEIF-Suche (LEI-Register)', url: `https://search.gleif.org/#/search/simpleSearch=${encodeURIComponent(q)}` }]; },
};
