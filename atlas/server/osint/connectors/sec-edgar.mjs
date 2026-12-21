// SEC EDGAR – filings of companies (and their insiders) with the U.S. Securities and Exchange Commission.
// access 'link-only': ATLAS sends NO request to sec.gov. The SEC asks every automated client to declare a user agent
// with a company name and a contact e-mail address ("Sample Company Name AdminContact@<sample company domain>.com") and
// limits it to 10 requests per second (https://www.sec.gov/os/accessing-edgar-data). ATLAS has one fixed user agent
// without a contact address and invents none, so EDGAR is only linked; links(q) builds addresses the user opens in the
// browser. The patterns were NOT opened during development either (for the same reason):
// • full-text search https://www.sec.gov/edgar/search/#/q=<term> – the search page reads the term after "#"; per the
//   SEC's FAQ (https://www.sec.gov/edgar/search/efts-faq.html) it takes keywords, company names, tickers and CIK
//   numbers, quoted phrases match exactly, and it covers the filings submitted electronically since 2001;
// • company page by CIK https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=<cik> (EDGAR's company browse);
// • the SEC's search page https://www.sec.gov/search-filings for a search by company name or ticker.
// The Wikidata connector stores a company's CIK as xref sec-cik; searching ATLAS for that number gives the CIK link.
// Personal data: none. The links lead to the SEC's own pages under its terms.

const term = (q) => String(q ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
const quoted = (q) => (term(q) ? ` „${term(q)}“` : '');
/** "936468", "0000936468" or "CIK 936468" → "936468" */
const cikOf = (q) => { const m = /^(?:cik[\s:]*)?0*(\d{1,10})$/i.exec(term(q)); return m && m[1] !== '' ? m[1] : null; };

export const connector = {
  id: 'sec-edgar',
  name: 'SEC EDGAR – Pflichtmitteilungen an die US-Börsenaufsicht (nur Verweise)',
  homepage: 'https://www.sec.gov/edgar/search-and-access',
  license: 'Nur Verweise: ATLAS ruft EDGAR nicht ab (automatisierter Zugriff nur mit deklariertem User-Agent samt Kontaktadresse, https://www.sec.gov/os/accessing-edgar-data); es gelten die Bedingungen der SEC.',
  attribution: 'U.S. Securities and Exchange Commission (EDGAR)',
  access: 'link-only',
  types: ['company', 'organisation'],
  schemes: [],
  personal: false,
  hosts: {},
  config: [],
  note: 'Jahres- und Quartalsberichte, Ad-hoc-Mitteilungen, Beteiligungs- und Insidermeldungen bei der US-Börsenaufsicht. '
    + 'Die SEC verlangt von automatisierten Abrufen einen User-Agent mit Firmenname und Kontakt-E-Mail; ATLAS hat dafür '
    + 'keine Angaben und ruft EDGAR deshalb nicht ab, sondern verlinkt die Volltextsuche (Unterlagen seit 2001) und – bei '
    + 'einer CIK-Nummer als Suchbegriff – die Unternehmensseite.',

  links(q) {
    const t = term(q);
    if (!t) return [{ label: 'SEC EDGAR – Suche öffnen', url: 'https://www.sec.gov/search-filings' }];
    const cik = cikOf(t);
    // several words as one phrase (the full-text search otherwise matches each word on its own)
    const phrase = cik ?? (t.includes(' ') ? `"${t.replace(/"/g, '')}"` : t);
    const out = [{
      label: `SEC EDGAR – Volltextsuche${quoted(t)}`,
      url: `https://www.sec.gov/edgar/search/#/q=${encodeURIComponent(phrase)}`,
      note: 'Sucht in allen elektronisch eingereichten Unterlagen seit 2001 (Name, Ticker, CIK oder Stichwort)',
    }];
    if (cik) out.push({ label: `SEC EDGAR – Unternehmen mit CIK ${cik}`, url: `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${cik}`, note: 'Einreichungen des Unternehmens mit diesem Central Index Key' });
    else out.push({ label: 'SEC EDGAR – Unternehmenssuche öffnen', url: 'https://www.sec.gov/search-filings', note: 'Firmenname oder Ticker dort eingeben' });
    return out;
  },
};
