// Registers that ATLAS only links to (access 'link-only'): company, beneficial-owner, patent, lobbying and EU-funding
// registers whose terms, robots.txt or technical set-up do not allow ATLAS to query them, or that offer no search
// interface without an account, contract or key. ATLAS sends NO request to any of these hosts; links(q) only builds
// the address that the user opens in the browser. Each pattern below was checked by hand on 2026-12-21:
//
// • Handelsregister (Gemeinsames Registerportal der Länder): a JSF form bound to the session – calling the search page
//   directly returns HTTP 400 ("Sitzungshinweis"), so a search term cannot be passed. Link to the start page.
// • Unternehmensregister: robots.txt disallows /de/suche, /de/search, /de/registerPortal and more; the quick search sends
//   a server-issued search token, so no search URL can be pre-filled. Link to the start page.
// • Bundesanzeiger: result pages are bound to the session (/pub/de/suchen2?<page id>); a fresh request with the form
//   fields only shows the start page. Link to the start page.
// • DPMAregister: robots.txt is "Disallow: /" except the overview pages. The official interface (DPMAconnectPlus) needs
//   a standard contract with the DPMA and a one-off connection fee of 200 € (retrievals themselves are free):
//   https://www.dpma.de/recherchieren/datenabgabe/dpmaconnectplus . Link to the overview page (allowed).
// • Transparenzregister: inspection only with a user account and an application; apart from authorities and obliged
//   entities, inspection is open to anyone who proves a legitimate interest to the registrar (HilfeCenter, "Wer darf im
//   Transparenzregister Einsicht nehmen?"); inspection fees apply. Its content is personal data of beneficial owners –
//   ATLAS takes over nothing from it. Link to the start page.
// • OpenCorporates: /companies?q= is the site's own GET search form (checked in the page markup); the site may ask the
//   browser to confirm it is a person before running a search. The API needs an access token.
// • Companies House (UK): /search/companies?q= shows the result list (checked); the API needs a registered account.
// • EU-Transparenzregister (transparency-register.europa.eu): the search page takes ?queryText= with a name or the
//   registration number (checked with "Siemens", "Volkswagen" and 4266797770-31).
// • EU-Finanztransparenzsystem (FTS): a dashboard without URL parameters (checked in its code), so only the analysis page
//   can be linked; the yearly full datasets are offered on its help page.
//
// Personal data: none. The links lead to the registers' own pages under their own terms.

const term = (q) => String(q ?? '').trim().slice(0, 200);
const enc = (q) => encodeURIComponent(term(q));
const quoted = (q) => (term(q) ? ` „${term(q)}“` : '');

export const connector = {
  id: 'registers',
  name: 'Unternehmens-, Patent- und EU-Register (nur Verweise)',
  homepage: 'https://www.unternehmensregister.de/de',
  license: 'Nur Verweise: ATLAS ruft diese Register nicht ab; es gelten die Nutzungsbedingungen des jeweiligen Registers.',
  attribution: 'jeweiliges Register',
  access: 'link-only',
  types: ['company', 'organisation', 'institution', 'authority', 'patent', 'contract'],
  schemes: [],
  personal: false,
  hosts: {},
  config: [],
  note: 'Handelsregister, Unternehmensregister, Bundesanzeiger, DPMAregister, Transparenzregister, OpenCorporates, '
    + 'Companies House, EU-Transparenzregister und EU-Finanztransparenzsystem. '
    + 'Diese Register erlauben keine automatisierte Abfrage durch ATLAS oder bieten keine offene Suchschnittstelle '
    + '(sitzungsgebundene Formulare, robots.txt, Nutzerkonto, Vertrag oder Zugangsschlüssel). Einen Suchbegriff übergeben '
    + 'nur OpenCorporates, Companies House und das EU-Transparenzregister; bei den übrigen öffnet der Verweis die Suchseite. '
    + 'Das Transparenzregister ist nur mit Nutzerkonto und nachgewiesenem berechtigtem Interesse einsehbar.',

  links(q) {
    const s = enc(q);
    return [
      {
        label: 'Handelsregister (Registerportal der Länder) – Suche öffnen',
        url: 'https://www.handelsregister.de/rp_web/welcome.xhtml',
        note: 'Begriff dort unter „Normale Suche“ eingeben – das Portal nimmt keinen Suchbegriff per Link an',
      },
      {
        label: 'Unternehmensregister – Suche öffnen',
        url: 'https://www.unternehmensregister.de/de',
        note: 'Begriff dort eingeben – Suche nur über das Formular der Seite',
      },
      {
        label: 'Bundesanzeiger – Suche öffnen',
        url: 'https://www.bundesanzeiger.de/pub/de/start',
        note: 'Begriff dort eingeben – Ergebnisseiten sind an die Sitzung gebunden',
      },
      {
        label: 'DPMAregister (Patente, Marken, Designs) – Recherche öffnen',
        url: 'https://register.dpma.de/DPMAregister/Uebersicht',
        note: 'Begriff dort eingeben; automatisierter Abruf nur per Vertrag mit dem DPMA (DPMAconnectPlus)',
      },
      {
        label: 'Transparenzregister (wirtschaftlich Berechtigte)',
        url: 'https://www.transparenzregister.de/',
        note: 'Einsicht nur mit Nutzerkonto und nachgewiesenem berechtigtem Interesse; gebührenpflichtig',
      },
      {
        label: `OpenCorporates – Unternehmen${quoted(q)}`,
        url: s ? `https://opencorporates.com/companies?q=${s}` : 'https://opencorporates.com/',
        note: 'Die Seite kann vor der Suche eine Browser-Bestätigung verlangen; Schnittstelle nur mit Zugangsschlüssel',
      },
      {
        label: `Companies House (UK) – Unternehmen${quoted(q)}`,
        url: s ? `https://find-and-update.company-information.service.gov.uk/search/companies?q=${s}`
          : 'https://find-and-update.company-information.service.gov.uk/',
        note: 'Amtliches Unternehmensregister des Vereinigten Königreichs; Schnittstelle nur mit Nutzerkonto',
      },
      {
        label: `EU-Transparenzregister – Interessenvertreter${quoted(q)}`,
        url: `https://transparency-register.europa.eu/search-register_de${s ? `?queryText=${s}` : ''}`,
        note: 'Register der EU-Organe; sucht nach Name oder Registernummer',
      },
      {
        label: 'EU-Finanztransparenzsystem (FTS) – Analyse öffnen',
        url: 'https://ec.europa.eu/budget/financial-transparency-system/analysis.html',
        note: 'Empfänger von EU-Haushaltsmitteln; Begriff dort eingeben (keine Suche per Link)',
      },
    ];
  },
};
