// Labels of the research module (entity types, relation types, fact properties, evidence levels).
import { tr } from '../app/store';

type Pair = [string, string];
export const TYPES: Record<string, Pair> = {
  company: ['Unternehmen', 'Company'], organisation: ['Organisation', 'Organisation'], authority: ['Behörde / öffentliche Stelle', 'Public authority'],
  institution: ['Hochschule / Forschung', 'University / research'], person: ['Person (öffentliche Funktion)', 'Person (public role)'], building: ['Gebäude', 'Building'],
  project: ['Projekt', 'Project'], place: ['Ort', 'Place'], patent: ['Patent', 'Patent'], contract: ['Öffentlicher Auftrag', 'Public contract'],
  publication: ['Veröffentlichung', 'Publication'], event: ['Ereignis', 'Event'],
};
export const TYPE_COLOR: Record<string, string> = {
  company: '#39c5cf', organisation: '#4c8dff', authority: '#ffb020', institution: '#a78bfa', person: '#dfe5ec', building: '#3ddc97',
  project: '#f472b6', place: '#8b98a7', patent: '#d4a373', contract: '#ff8a5c', publication: '#9aa7ff', event: '#ff4d3d',
};
/** relation types as read from source to target: [verb (de), verb (en), reversed reading (de), reversed (en)] */
export const RELS: Record<string, [string, string, string, string]> = {
  LEITET: ['leitet', 'leads', 'wird geleitet von', 'is led by'],
  GRUENDETE: ['gründete', 'founded', 'gegründet von', 'founded by'],
  IST_BETEILIGT_AN: ['ist beteiligt an', 'holds a stake in', 'Beteiligung durch', 'stake held by'],
  IST_TOCHTER_VON: ['ist Tochtergesellschaft von', 'is a subsidiary of', 'Muttergesellschaft von', 'parent of'],
  BESITZT: ['besitzt', 'owns', 'im Eigentum von', 'owned by'],
  INVESTIERTE_IN: ['investierte in', 'invested in', 'Investition durch', 'investment by'],
  ENTWICKELTE: ['entwickelte / baute', 'developed / built', 'entwickelt / gebaut von', 'developed / built by'],
  FINANZIERTE: ['finanzierte', 'funded', 'finanziert von', 'funded by'],
  BEAUFTRAGTE: ['beauftragte', 'commissioned', 'beauftragt von', 'commissioned by'],
  ERHIELT_AUFTRAG: ['erhielt öffentlichen Auftrag', 'was awarded public contract', 'Auftrag vergeben an', 'contract awarded to'],
  GEHOERT_ZU: ['gehört zu', 'belongs to', 'umfasst', 'includes'],
  VERTRITT: ['vertritt', 'represents', 'vertreten durch', 'represented by'],
  VEROEFFENTLICHTE: ['veröffentlichte', 'published', 'veröffentlicht von', 'published by'],
  PATENTIERTE: ['patentierte', 'patented', 'Patent von', 'patent of'],
  SITZ_IN: ['hat Sitz in', 'is based in', 'Sitz von', 'seat of'],
};
export const VERIF: Record<string, [string, string, string]> = {
  belegt: ['belegt', 'documented', 'var(--ok)'],
  berichtet: ['berichtet', 'reported', 'var(--info)'],
  unbestaetigt: ['unbestätigt', 'unconfirmed', 'var(--warn)'],
};
export const PROPS: Record<string, Pair> = {
  legalName: ['Rechtlicher Name', 'Legal name'], legalForm: ['Rechtsform', 'Legal form'], status: ['Status', 'Status'], jurisdiction: ['Rechtsordnung', 'Jurisdiction'],
  registeredAddress: ['Sitz laut Register (Geschäftsadresse)', 'Registered office (business address)'], hqAddress: ['Hauptverwaltung (Geschäftsadresse)', 'Headquarters (business address)'],
  foundingDate: ['Gründung', 'Founded'], website: ['Webseite', 'Website'], industry: ['Branche', 'Industry'], employees: ['Beschäftigte', 'Employees'], revenue: ['Umsatz', 'Revenue'],
  totalAssets: ['Bilanzsumme', 'Total assets'], netIncome: ['Jahresergebnis', 'Net income'], description: ['Beschreibung', 'Description'], registerEntry: ['Registereintrag', 'Register entry'],
  category: ['Kategorie', 'Category'], leiStatus: ['LEI-Status', 'LEI status'], lobbyBudget: ['Aufwendungen für Interessenvertretung', 'Lobbying expenditure'],
  fieldsOfInterest: ['Interessenbereiche', 'Fields of interest'], role: ['Öffentliche Funktion', 'Public role'], mandate: ['Mandat', 'Mandate'], party: ['Partei', 'Party'],
  fraction: ['Fraktion', 'Parliamentary group'], committee: ['Ausschuss', 'Committee'], publicOffice: ['Öffentliches Amt', 'Public office'], sidejob: ['Veröffentlichte Nebentätigkeit', 'Declared side activity'],
  profileUrl: ['Offizielles Profil', 'Official profile'], occupation: ['Beruf / Tätigkeit', 'Occupation'], note: ['Eigene Anmerkung', 'Own note'], height: ['Höhe', 'Height'], floors: ['Geschosse', 'Floors'],
  heritage: ['Denkmalstatus', 'Heritage status'], use: ['Nutzung', 'Use'], architecturalStyle: ['Baustil', 'Architectural style'], opened: ['Eröffnung', 'Opened'], population: ['Einwohner', 'Population'],
  // research organisations and funders (ROR, OpenAlex, Crossref)
  location: ['Standort', 'Location'], domain: ['Internet-Domain', 'Internet domain'], identifier: ['Weitere Kennung', 'Other identifier'], abbreviation: ['Abkürzung', 'Abbreviation'],
  childCount: ['Untergeordnete Einrichtungen', 'Subordinate units'], relatedOrganisation: ['Verbundene Organisation', 'Related organisation'], successor: ['Nachfolgeorganisation', 'Successor'],
  predecessor: ['Vorgängerorganisation', 'Predecessor'], worksCount: ['Veröffentlichungen', 'Works'], fundedWorks: ['Geförderte Veröffentlichungen', 'Funded works'],
  fundedWorksGroup: ['Geförderte Veröffentlichungen (mit untergeordneten Förderern)', 'Funded works (incl. subordinate funders)'], awardsCount: ['Förderungen (Awards)', 'Grants (awards)'],
  subunits: ['Untergeordnete Förderer', 'Subordinate funders'],
  // publications (OpenAlex, Crossref)
  publicationDate: ['Veröffentlichungsdatum', 'Publication date'], workType: ['Art der Veröffentlichung', 'Type of work'], journal: ['Zeitschrift / Reihe', 'Journal / series'],
  citation: ['Fundstelle', 'Citation'], publisher: ['Verlag', 'Publisher'], language: ['Sprache', 'Language'], openAccess: ['Open Access', 'Open access'], citedByCount: ['Zitierungen', 'Citations'],
  licence: ['Lizenz', 'Licence'], updates: ['Berichtigung / Aktualisierung zu', 'Update to'], relatedWork: ['Verwandte Veröffentlichung', 'Related work'],
  authorCount: ['Zahl der Autorinnen und Autoren', 'Number of authors'], authors: ['Autorinnen und Autoren', 'Authors'],
  otherAuthors: ['Weitere Autorinnen und Autoren (ohne Profil)', 'Further authors (no profile)'], affiliations: ['Einrichtungen der Autorinnen und Autoren', 'Author affiliations'], grant: ['Förderung', 'Grant'],
  // US federal spending (USAspending)
  recipientLevel: ['Ebene im Empfängerverzeichnis', 'Recipient level'], federalAwards: ['Bundesmittel insgesamt (alle Jahre)', 'Federal awards, all years'],
  federalAwardsGroup: ['Bundesmittel des Konzerns insgesamt (alle Jahre)', 'Federal awards of the group, all years'], federalTransactions: ['Transaktionen mit Bundesmitteln (alle Jahre)', 'Federal transactions, all years'],
  contractsShown: ['Übernommene Aufträge', 'Contracts taken over'], awardType: ['Auftragsart', 'Award type'], piid: ['Auftragsnummer (PIID)', 'Award number (PIID)'],
  obligatedAmount: ['Gebundene Mittel (Obligations)', 'Obligated amount'], exercisedValue: ['Wert mit ausgeübten Optionen', 'Value incl. exercised options'],
  potentialValue: ['Möglicher Gesamtwert (mit allen Optionen)', 'Potential value (all options)'], dateSigned: ['Unterzeichnet', 'Date signed'], performancePeriod: ['Leistungszeitraum', 'Period of performance'],
  awardingAgency: ['Vergebende Stelle', 'Awarding agency'], fundingAgency: ['Finanzierende Stelle', 'Funding agency'], naics: ['Branche (NAICS)', 'Industry (NAICS)'], psc: ['Leistungsart (PSC)', 'Product or service (PSC)'],
  competition: ['Wettbewerb', 'Competition'], contractPricing: ['Vergütungsart', 'Contract pricing'], placeOfPerformance: ['Ort der Leistung', 'Place of performance'], subawards: ['Unteraufträge', 'Subawards'],
  subawardAmount: ['Summe der Unteraufträge', 'Subaward amount'], parentAward: ['Übergeordneter Rahmenvertrag', 'Parent award'], recipientNote: ['Hinweis zum Empfänger', 'Note on the recipient'],
  dataNote: ['Hinweis zur Datenlage', 'Note on the data'], fiscalYearObligations: ['Gebundene Mittel im Haushaltsjahr', 'Obligations in the fiscal year'],
};
const pick = (p: Pair | undefined, raw: string) => (p ? tr(p[0], p[1]) : raw);
export const typeLabel = (t: string) => pick(TYPES[t], t);
export const propLabel = (p: string) => pick(PROPS[p], p);
export const verifLabel = (v: string) => (VERIF[v] ? tr(VERIF[v][0], VERIF[v][1]) : v);
/** relation phrase as seen from the entity whose dossier is open */
export const relLabel = (type: string, dir: 'out' | 'in') => { const r = RELS[type]; return r ? (dir === 'out' ? tr(r[0], r[1]) : tr(r[2], r[3])) : type; };
export const XREF_LABEL: Record<string, string> = {
  lei: 'LEI', wikidata: 'Wikidata', ror: 'ROR', openalex: 'OpenAlex', 'sec-cik': 'SEC CIK', isin: 'ISIN', 'de-hr': 'Handelsregister', 'lobbyregister-de': 'Lobbyregister', 'eu-tr': 'EU-Transparenzregister',
  'aw-politician': 'abgeordnetenwatch', 'aw-party': 'abgeordnetenwatch (Partei)', 'dip-person': 'Bundestag DIP', 'ted-notice': 'TED', 'ted-org': 'TED (Organisation)', bic: 'BIC', gnd: 'GND', geonames: 'GeoNames', grid: 'GRID', osm: 'OpenStreetMap', 'crossref-doi': 'DOI',
  isni: 'ISNI', 'crossref-funder': 'Crossref Funder ID', 'openalex-institution': 'OpenAlex (Einrichtung)', 'openalex-funder': 'OpenAlex (Förderer)', 'openalex-author': 'OpenAlex (Autorenprofil)',
  'openalex-work': 'OpenAlex (Werk)', orcid: 'ORCID', doi: 'DOI', uei: 'UEI (SAM.gov)', 'usaspending-award': 'USAspending (Auftrag)', 'usaspending-ref': 'USAspending',
};
export const NOTICE: Pair = [
  'Alle Angaben stammen aus den genannten öffentlichen Quellen zum angegebenen Abrufzeitpunkt. Eine dargestellte Verbindung ist eine dokumentierte Tatsache und kein Hinweis auf ein Fehlverhalten. Personen erscheinen nur in ihrer öffentlichen beruflichen oder institutionellen Funktion.',
  'All statements come from the named public sources at the stated retrieval time. A displayed connection is a documented fact and no indication of wrongdoing. Persons appear only in their public professional or institutional role.',
];
