// Kuratierte RSS-/Atom-Feeds etablierter Nachrichtenanbieter und Institutionen.
// Grundsätze: nur Überschrift, kurzer Anreißer (wie vom Feed geliefert, höchstens ~300 Zeichen), Quelle, Zeit und
// Link zum Original – keine Volltexte, nichts umformuliert. Die Verortung erfolgt automatisch über ein konservatives
// Ortsverzeichnis (Länder- und Hauptstadt-/Großstadtnamen als ganze Wörter) und ist als solche gekennzeichnet
// (geoMethod: 'gazetteer', geoPrecision: 'country' | 'city').
//
// Aufnahme eines Feeds nur nach Live-Prüfung (HTTP 200, parsebar, aktuell), robots.txt und Nutzungsbedingungen
// (Stand 20.12.2026). Nicht aufgenommen (Bedingungen/robots.txt schließen die Nutzung aus oder sind unklar):
// BBC ("not allowed to pluck metadata from our content or RSS feeds"), DER SPIEGEL (automatisierte Auswertung
// untersagt), ZEIT und UN News (robots.txt: Disallow), Al Jazeera, The Hindu, Yonhap (Verbot automatisierter Zugriffe /
// Anzeige nur mit Genehmigung). Feeds mit Vorbehalt gegen Text- und Data-Mining werden angezeigt, aber NICHT
// automatisch verortet (geo: false).
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { parseFeed } from '../lib/parse.mjs';

export const source = {
  id: 'rss',
  name: 'Nachrichten-Feeds (RSS/Atom, kuratiert)',
  homepage: 'https://www.rssboard.org/rss-specification',
  license: 'Urheberrecht bei den jeweiligen Anbietern; übernommen werden nur Überschrift, Anreißer und Link (RSS-Syndikation). Überwiegend nur für private, nicht-kommerzielle Nutzung – Bedingungen je Feed siehe Datensatz rss.sources',
  attribution: 'Quelle: der bei jeder Meldung genannte Anbieter (Link zum Original)',
  categories: ['news'],
  auth: 'none',
  spatial: 'global; automatische Verortung auf Länderebene über ein Ortsverzeichnis (keine Koordinaten der Anbieter)',
  temporal: 'einzelne Meldungen (Minuten)',
  update: 'alle 5 Minuten; je Feed höchstens gemäß dessen TTL (5–30 Minuten), bedingte Abrufe (ETag/If-Modified-Since)',
  history: 'letzte 48 Stunden',
  limits: 'keine dokumentierten Kontingente; je Feed höchstens ein Abruf pro 5–30 Minuten, ein Abruf gleichzeitig je Anbieter',
  reliability: 'hoch für die Meldungen selbst (etablierte Redaktionen und Institutionen); die Verortung ist automatisch und fehleranfällig',
  hosts: {
    'www.tagesschau.de': { minIntervalMs: 400, concurrency: 1 },
    'www.srf.ch': { minIntervalMs: 400, concurrency: 1 },
    'www.theguardian.com': { minIntervalMs: 400, concurrency: 1 },
    'feeds.npr.org': { minIntervalMs: 400, concurrency: 1 },
    'rss.dw.com': { minIntervalMs: 400, concurrency: 1 },
    'rss.orf.at': { minIntervalMs: 400, concurrency: 1 },
    'www.faz.net': { minIntervalMs: 400, concurrency: 1 },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Feed-Liste. terms = Kurzfassung der gelesenen Bedingungen, termsUrl = Fundstelle, termsVerified = live gelesen.
// geo: false = keine automatische Verortung (Anbieter behält sich Text-/Data-Mining bzw. automatisierte Auswertung vor).
// ---------------------------------------------------------------------------------------------------------------
const ARD = { terms: 'Nutzung nur für den privaten, nicht-kommerziellen Gebrauch, keine Veröffentlichung', termsUrl: 'https://www.tagesschau.de/infoservices/rssfeeds', termsVerified: true };
const ORF = { terms: 'für nicht-kommerzielle Zwecke kostenlos', termsUrl: 'https://rss.orf.at/', termsVerified: true };
const SRG = { terms: 'ausschliesslich für private, nichtkommerzielle Zwecke (SRG-Nutzungsbedingungen)', termsUrl: 'https://www.srgssr.ch/de/nutzungsbedingungen', termsVerified: true };
const GUARDIAN = { terms: 'personal, non-commercial use; mining/extraction of content prohibited → keine automatische Verortung', termsUrl: 'https://www.theguardian.com/help/feeds', termsVerified: true, geo: false };
const NPR = { terms: 'personal noncommercial use incl. applications; attribution "NPR" and link back required', termsUrl: 'https://www.npr.org/about-npr/179876898/terms-of-use', termsVerified: true };
const FMM = { terms: 'RSS-Feeds für RSS-Reader angeboten; Text-und-Data-Mining-Vorbehalt (Art. L122-5-3 CPI) → keine automatische Verortung', termsUrl: 'https://www.francemm.com/en/legal-notice', termsVerified: true, geo: false };
const EURONEWS = { terms: 'personal, non-commercial home use', termsUrl: 'https://www.euronews.com/terms-and-conditions', termsVerified: true };
const DW = { terms: 'RSS öffentlich angeboten; Nutzungsbedingungen der DW waren nicht abrufbar (nicht live geprüft)', termsUrl: 'https://www.dw.com/de/impressum/a-66180469', termsVerified: false };
const FAZ = { terms: 'Feed offen; Impressum: nur kommerzielles Text- und Data-Mining vorbehalten (§ 44b UrhG); alle Rechte vorbehalten – private Nutzung', termsUrl: 'https://www.faz.net/aktuell/faz-net-impressum-112096.html', termsVerified: true };

export const FEEDS = [
  // --- Medien, deutsch ---
  { id: 'tagesschau', name: 'tagesschau.de', url: 'https://www.tagesschau.de/index~rss2.xml', homepage: 'https://www.tagesschau.de/', lang: 'de', country: 'DE', topics: ['germany', 'world'], kind: 'media', ...ARD },
  { id: 'tagesschau-ausland', name: 'tagesschau.de – Ausland', url: 'https://www.tagesschau.de/ausland/index~rss2.xml', homepage: 'https://www.tagesschau.de/ausland/', lang: 'de', country: 'DE', topics: ['world'], kind: 'media', ...ARD },
  { id: 'tagesschau-wirtschaft', name: 'tagesschau.de – Wirtschaft', url: 'https://www.tagesschau.de/wirtschaft/index~rss2.xml', homepage: 'https://www.tagesschau.de/wirtschaft/', lang: 'de', country: 'DE', topics: ['economy'], kind: 'media', ...ARD },
  { id: 'tagesschau-wissen', name: 'tagesschau.de – Wissen', url: 'https://www.tagesschau.de/wissen/index~rss2.xml', homepage: 'https://www.tagesschau.de/wissen/', lang: 'de', country: 'DE', topics: ['science'], kind: 'media', ...ARD },
  { id: 'dlf', name: 'Deutschlandfunk – Nachrichten', url: 'https://www.deutschlandfunk.de/nachrichten-100.rss', homepage: 'https://www.deutschlandfunk.de/nachrichten', lang: 'de', country: 'DE', topics: ['germany', 'world'], kind: 'media',
    terms: 'RSS-Angebot für RSS-Reader, keine weiteren Bedingungen genannt', termsUrl: 'https://www.deutschlandfunk.de/rss-angebot-102.html', termsVerified: true },
  { id: 'zdf', name: 'ZDFheute', url: 'https://www.zdf.de/rss/zdf/nachrichten', homepage: 'https://www.zdfheute.de/', lang: 'de', country: 'DE', topics: ['germany', 'world'], kind: 'media',
    linkFilter: /^https:\/\/www\.(zdfheute|zdf)\.de\//,     // Eigenwerbung (3d.zdf.de, Presseportal) trägt als Datum den Abrufzeitpunkt; phoenix.de ist ein anderes Angebot
    terms: 'ausschließlich zu privaten, nichtkommerziellen Zwecken', termsUrl: 'https://www.zdf.de/nutzungsbedingungen', termsVerified: true },
  { id: 'dw-de', name: 'Deutsche Welle (deutsch)', url: 'https://rss.dw.com/xml/rss-de-all', homepage: 'https://www.dw.com/de/', lang: 'de', country: 'DE', topics: ['world'], kind: 'media', ...DW },
  { id: 'faz', name: 'FAZ.NET – Aktuell', url: 'https://www.faz.net/rss/aktuell/', homepage: 'https://www.faz.net/aktuell/', lang: 'de', country: 'DE', topics: ['germany', 'world'], kind: 'media', ...FAZ },
  { id: 'faz-wirtschaft', name: 'FAZ.NET – Wirtschaft', url: 'https://www.faz.net/rss/aktuell/wirtschaft/', homepage: 'https://www.faz.net/aktuell/wirtschaft/', lang: 'de', country: 'DE', topics: ['economy'], kind: 'media', ...FAZ },
  { id: 'orf', name: 'news.ORF.at', url: 'https://rss.orf.at/news.xml', homepage: 'https://news.orf.at/', lang: 'de', country: 'AT', topics: ['world'], kind: 'media', ...ORF },
  { id: 'orf-science', name: 'science.ORF.at', url: 'https://rss.orf.at/science.xml', homepage: 'https://science.orf.at/', lang: 'de', country: 'AT', topics: ['science'], kind: 'media', ...ORF },
  { id: 'srf', name: 'SRF News', url: 'https://www.srf.ch/news/bnf/rss/1646', homepage: 'https://www.srf.ch/news', lang: 'de', country: 'CH', topics: ['world'], kind: 'media', ...SRG },
  { id: 'srf-international', name: 'SRF News – International', url: 'https://www.srf.ch/news/bnf/rss/1922', homepage: 'https://www.srf.ch/news/international', lang: 'de', country: 'CH', topics: ['world'], kind: 'media', ...SRG },
  // --- Medien, englisch / international ---
  { id: 'dw-en', name: 'Deutsche Welle (English)', url: 'https://rss.dw.com/rdf/rss-en-all', homepage: 'https://www.dw.com/en/', lang: 'en', country: 'DE', topics: ['world'], kind: 'media', ...DW },
  { id: 'guardian-world', name: 'The Guardian – World', url: 'https://www.theguardian.com/world/rss', homepage: 'https://www.theguardian.com/world', lang: 'en', country: 'GB', topics: ['world'], kind: 'media', ...GUARDIAN },
  { id: 'guardian-business', name: 'The Guardian – Business', url: 'https://www.theguardian.com/business/rss', homepage: 'https://www.theguardian.com/business', lang: 'en', country: 'GB', topics: ['economy'], kind: 'media', ...GUARDIAN },
  { id: 'guardian-science', name: 'The Guardian – Science', url: 'https://www.theguardian.com/science/rss', homepage: 'https://www.theguardian.com/science', lang: 'en', country: 'GB', topics: ['science'], kind: 'media', ...GUARDIAN },
  { id: 'npr-world', name: 'NPR – World', url: 'https://feeds.npr.org/1004/rss.xml', homepage: 'https://www.npr.org/sections/world/', lang: 'en', country: 'US', topics: ['world'], kind: 'media', ...NPR },
  { id: 'npr-business', name: 'NPR – Business', url: 'https://feeds.npr.org/1006/rss.xml', homepage: 'https://www.npr.org/sections/business/', lang: 'en', country: 'US', topics: ['economy'], kind: 'media', ...NPR },
  { id: 'france24-en', name: 'France 24 (English)', url: 'https://www.france24.com/en/rss', homepage: 'https://www.france24.com/en/', lang: 'en', country: 'FR', topics: ['world'], kind: 'media', ...FMM },
  { id: 'rfi-en', name: 'RFI (English)', url: 'https://www.rfi.fr/en/rss', homepage: 'https://www.rfi.fr/en/', lang: 'en', country: 'FR', topics: ['world'], kind: 'media', ...FMM },
  { id: 'lemonde-en', name: 'Le Monde (English)', url: 'https://www.lemonde.fr/en/rss/une.xml', homepage: 'https://www.lemonde.fr/en/', lang: 'en', country: 'FR', topics: ['world'], kind: 'media',
    terms: 'strictly personal, private and non-collective use (Hinweis im Feed selbst)', termsUrl: 'https://www.lemonde.fr/en/rss/une.xml', termsVerified: true },
  { id: 'euronews-en', name: 'Euronews (English)', url: 'https://www.euronews.com/rss?level=theme&name=news', homepage: 'https://www.euronews.com/', lang: 'en', country: 'FR', topics: ['world'], kind: 'media', ...EURONEWS },
  { id: 'politico-eu', name: 'POLITICO Europe', url: 'https://www.politico.eu/feed/', homepage: 'https://www.politico.eu/', lang: 'en', country: 'BE', topics: ['world'], kind: 'media',
    terms: 'retrieve and display on a computer screen for personal, non-commercial use', termsUrl: 'https://www.politico.eu/terms-conditions/', termsVerified: true },
  { id: 'cbc-world', name: 'CBC News – World', url: 'https://www.cbc.ca/webfeed/rss/rss-world', homepage: 'https://www.cbc.ca/news/world', lang: 'en', country: 'CA', topics: ['world'], kind: 'media',
    terms: 'RSS-Feeds für RSS-Reader und zur Einbindung in "your blog or other interface" angeboten', termsUrl: 'https://www.cbc.ca/rss/', termsVerified: true },
  { id: 'abc-au', name: 'ABC News Australia – Just In', url: 'https://www.abc.net.au/news/feed/51120/rss.xml', homepage: 'https://www.abc.net.au/news', lang: 'en', country: 'AU', topics: ['world'], kind: 'media',
    terms: 'RSS öffentlich angeboten; ABC Terms of Use waren nicht abrufbar (nicht live geprüft)', termsUrl: 'https://help.abc.net.au/hc/en-us/articles/360001548096-ABC-Terms-of-Use', termsVerified: false },
  { id: 'cna', name: 'CNA (Channel NewsAsia) – Latest', url: 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml', homepage: 'https://www.channelnewsasia.com/', lang: 'en', country: 'SG', topics: ['world'], kind: 'media',
    terms: 'RSS-Feeds für News-Reader angeboten; robots.txt erlaubt den Feed-Pfad ausdrücklich', termsUrl: 'https://www.channelnewsasia.com/rss', termsVerified: true },
  { id: 'africanews', name: 'Africanews (English)', url: 'https://www.africanews.com/feed/rss', homepage: 'https://www.africanews.com/', lang: 'en', country: 'CG', topics: ['world'], kind: 'media', ...EURONEWS },
  { id: 'mercopress', name: 'MercoPress (South Atlantic News Agency)', url: 'https://en.mercopress.com/rss/', homepage: 'https://en.mercopress.com/', lang: 'en', country: 'UY', topics: ['world'], kind: 'media',
    terms: 'RSS-Feeds für Abonnenten angeboten, keine weiteren Bedingungen genannt', termsUrl: 'https://en.mercopress.com/feeds', termsVerified: true },
  // --- Institutionen ---
  { id: 'eu-commission', name: 'Europäische Kommission – Pressemitteilungen', url: 'https://ec.europa.eu/commission/presscorner/api/rss?language=en&pagesize=30', homepage: 'https://ec.europa.eu/commission/presscorner/home/en', lang: 'en', country: 'EU', topics: ['world'], kind: 'institution',
    terms: 'CC BY 4.0 (Weiterverwendung mit Quellenangabe)', termsUrl: 'https://commission.europa.eu/legal-notice_en', termsVerified: true },
  { id: 'bundesregierung', name: 'Bundesregierung – Aktuelles', url: 'https://www.bundesregierung.de/service/rss/breg-de/1151242/feed.xml', homepage: 'https://www.bundesregierung.de/breg-de/aktuelles', lang: 'de', country: 'DE', topics: ['germany'], kind: 'institution',
    terms: 'amtlicher RSS-Dienst des Presse- und Informationsamts; im Impressum keine Nutzungsbedingungen gefunden (nicht abschließend geprüft)', termsUrl: 'https://www.bundesregierung.de/breg-de/impressum', termsVerified: false },
  { id: 'bundestag-hib', name: 'Deutscher Bundestag – hib (heute im bundestag)', url: 'https://www.bundestag.de/static/appdata/includes/rss/hib.rss', homepage: 'https://www.bundestag.de/presse/hib', lang: 'de', country: 'DE', topics: ['germany'], kind: 'institution',
    terms: 'nur für den privaten Gebrauch; keine kommerzielle Verwendung', termsUrl: 'https://www.bundestag.de/services/impressum', termsVerified: true },
  { id: 'destatis', name: 'Statistisches Bundesamt – Pressemitteilungen', url: 'https://www.destatis.de/SiteGlobals/Functions/RSSFeed/DE/RSSNewsfeed/Aktuell.xml', homepage: 'https://www.destatis.de/DE/Presse/_inhalt.html', lang: 'de', country: 'DE', topics: ['economy', 'germany'], kind: 'institution',
    terms: 'Vervielfältigung und Verbreitung, auch auszugsweise, mit Quellennachweis gestattet', termsUrl: 'https://www.destatis.de/DE/Service/Impressum/copyright-allgemein.html', termsVerified: true },
  { id: 'bundesbank', name: 'Deutsche Bundesbank – Pressemitteilungen', url: 'https://www.bundesbank.de/service/rss/de/633286/feed.rss', homepage: 'https://www.bundesbank.de/de/presse/pressenotizen', lang: 'de', country: 'DE', topics: ['economy', 'germany'], kind: 'institution',
    terms: 'amtlicher RSS-Dienst; im Impressum keine Nutzungsbedingungen gefunden (nicht abschließend geprüft)', termsUrl: 'https://www.bundesbank.de/de/startseite/impressum', termsVerified: false },
  { id: 'ecb', name: 'Europäische Zentralbank – Pressemitteilungen', url: 'https://www.ecb.europa.eu/rss/press.html', homepage: 'https://www.ecb.europa.eu/press/html/index.en.html', lang: 'en', country: 'EU', topics: ['economy'], kind: 'institution',
    terms: 'amtlicher RSS-Dienst der EZB; Wiedergabe mit Quellenangabe (Disclaimer & Copyright; Wortlaut nicht abschließend geprüft)', termsUrl: 'https://www.ecb.europa.eu/services/using-our-site/disclaimer/html/index.en.html', termsVerified: false },
  { id: 'fed', name: 'Federal Reserve Board – Press Releases', url: 'https://www.federalreserve.gov/feeds/press_all.xml', homepage: 'https://www.federalreserve.gov/newsevents/pressreleases.htm', lang: 'en', country: 'US', topics: ['economy'], kind: 'institution',
    terms: 'public domain ("may be copied and distributed without permission")', termsUrl: 'https://www.federalreserve.gov/disclaimer.htm', termsVerified: true },
  { id: 'boe', name: 'Bank of England – News', url: 'https://www.bankofengland.co.uk/rss/news', homepage: 'https://www.bankofengland.co.uk/news', lang: 'en', country: 'GB', topics: ['economy'], kind: 'institution',
    terms: 'download, display or print for personal use or internal use', termsUrl: 'https://www.bankofengland.co.uk/legal', termsVerified: true },
  { id: 'nasa', name: 'NASA – News Releases', url: 'https://www.nasa.gov/news-release/feed/', homepage: 'https://www.nasa.gov/news/', lang: 'en', country: 'US', topics: ['science'], kind: 'institution',
    dropSummary: /Archive Submissions Index Search Calendar/,      // APOD-Einträge liefern statt eines Anreißers die Seitennavigation
    terms: 'NASA content generally not subject to copyright in the United States (Media Usage Guidelines)', termsUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/', termsVerified: true },
  { id: 'esa', name: 'ESA – Top News', url: 'https://www.esa.int/rssfeed/TopNews', homepage: 'https://www.esa.int/', lang: 'en', country: 'EU', topics: ['science'], kind: 'institution',
    terms: 'personal and non-commercial use', termsUrl: 'https://www.esa.int/terms-and-conditions', termsVerified: true },
  { id: 'eso', name: 'ESO – Top News', url: 'https://www.eso.org/public/news/feed/', homepage: 'https://www.eso.org/public/news/', lang: 'en', country: 'EU', topics: ['science'], kind: 'institution',
    terms: 'CC BY 4.0 (Texte der Pressemitteilungen)', termsUrl: 'https://www.eso.org/public/outreach/copyright/', termsVerified: true },
];

const WINDOW_MS = 48 * 3600e3;
const SUMMARY_MAX = 300;
const PER_FEED_MAX = 40;        // neueste Meldungen je Feed
const TOTAL_MAX = 600;
const POOL_TTL_MS = 4.5 * 60e3; // alle Datensätze dieser Quelle teilen sich einen Abrufdurchgang
const STALE_FEED_OK_MS = 3 * 3600e3;
/** true = Punkt auf die genannte Stadt setzen (geoPrecision 'city'); false = immer Landesmittelpunkt (geoPrecision 'country'). */
const CITY_POINTS = false;

// ---------------------------------------------------------------------------------------------------------------
// Ortsverzeichnis (Länder aus countries.json, Städte aus places.json) – konservativ, ganze Wörter, Groß-/Kleinschreibung.
// ---------------------------------------------------------------------------------------------------------------
const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web/public/data');
const TOKEN = /[\p{L}\p{N}]+/gu;
const tokens = (s) => { const out = []; for (const m of String(s).matchAll(TOKEN)) out.push(m[0]); return out; };
const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** zusätzliche Ländernamen für Fließtext (neben name/nameDe/nameLong aus countries.json) */
const COUNTRY_ALIASES = {
  USA: ['USA', 'US', 'U.S.', 'U.S.A.', 'United States', 'Vereinigten Staaten'],
  GBR: ['UK', 'U.K.', 'Britain', 'Great Britain', 'Großbritannien', 'Grossbritannien', 'Vereinigten Königreich', 'England', 'Scotland', 'Schottland', 'Wales', 'Northern Ireland', 'Nordirland'],
  RUS: ['Russian Federation', 'Russische Föderation'],
  CZE: ['Czechia', 'Tschechische Republik'],
  TUR: ['Türkiye'],
  COD: ['DR Congo', 'DRC', 'D.R. Congo', 'Democratic Republic of Congo', 'DR Kongo', 'Demokratischen Republik Kongo', 'Congo-Kinshasa', 'Kongo-Kinshasa'],
  COG: ['Republic of Congo', 'Congo-Brazzaville', 'Kongo-Brazzaville'],
  PRK: ['DPRK'],
  MMR: ['Burma', 'Birma'],
  PSE: ['Gaza', 'Gaza Strip', 'Gazastreifen', 'West Bank', 'Westjordanland', 'Palestinian territories', 'Palestinian Territories', 'Palästinensergebiete'],
  TWN: ['Taiwan'],
  SWZ: ['Eswatini', 'Swaziland', 'Swasiland'],
  ARE: ['UAE', 'VAE', 'Vereinigten Arabischen Emirate', 'Vereinigten Arabischen Emiraten'],
  BIH: ['Bosnia', 'Bosnien', 'Bosnia-Herzegovina', 'Bosnien-Herzegowina'],
  VAT: ['Vatican', 'Vatikan'],
  NLD: ['Niederlanden', 'The Netherlands'],
  HKG: ['Hong Kong', 'Hongkong'],
  MAC: ['Macau', 'Macao'],
  VNM: ['Viet Nam'],
  MDA: ['Moldawien', 'Republik Moldau', 'Republic of Moldova'],
  BLR: ['Weißrussland'],
  KGZ: ['Kirgistan'],
  GMB: ['Gambia'],
  BHS: ['Bahamas'],
  TLS: ['Timor-Leste', 'East Timor', 'Osttimor'],
  CIV: ["Côte d'Ivoire", 'Ivory Coast', 'Elfenbeinküste'],
  CPV: ['Cabo Verde', 'Cape Verde', 'Kap Verde'],
  SYR: ['Syrian Arab Republic'],
  LAO: ['Lao PDR'],
  KOR: ['South Korea', 'Südkorea'],
  FSM: ['Micronesia', 'Mikronesien'],
  BRN: ['Brunei'],
  NZL: ['Aotearoa'],
};
/** Namen aus den Stammdaten, die im Fließtext mehrdeutig oder irreführend sind */
const DROP_COUNTRY_NAMES = new Set(['Georgia', 'Jordan', 'Chad', 'Turkey', 'Republik China', 'Jersey', 'Island', 'Macedonia', 'Man', 'Dem. Rep. Korea', 'Saint Martin', 'Norfolk Island']);
/** mehrdeutige englische Ländernamen: nur mit Zusatzbeleg (cue) oder nach Ortspräposition */
const AMBIGUOUS = [
  { name: 'Georgia', iso3: 'GEO', cue: /\b(Tbilisi|Georgian Dream|Caucasus|Abkhazia|South Ossetia|Batumi)\b/, anti: /\b(Atlanta|Savannah|U\.S\. state|US state|Georgia Tech|Fulton County|Peach State)\b/ },
  { name: 'Jordan', iso3: 'JOR', cue: /\b(Amman|Jordanian|Hashemite|King Abdullah|Aqaba)\b/, prep: true },
  { name: 'Chad', iso3: 'TCD', cue: /\b(N['’]?Djamena|Chadian|Sahel|D[ée]by)\b/, prep: true },
  { name: 'Turkey', iso3: 'TUR', cue: /\b(Türkiye|Turkish|Ankara|Istanbul|Erdo[gğ]an|Izmir|Kurdish)\b/, prep: true, poss: true },
];
const PREPS = new Set(['in', 'to', 'from', 'into', 'across', 'near', 'inside', 'outside', 'toward', 'towards', 'between', 'visit', 'visits', 'visited', 'visiting', 'leave', 'leaves', 'left', 'enter', 'enters', 'entered', 'fled', 'flee']);
/** Wortfolgen, die einen Länder-/Städtenamen enthalten, aber etwas anderes bezeichnen (werden „verbraucht“, ohne zu verorten) */
const BLOCKERS = [
  'New Mexico', 'New Jersey', 'New England', 'New South Wales', 'Gulf of Guinea', 'Golf von Guinea', 'Niger Delta', 'Niger State', 'Niger River', 'River Niger',
  'Gulf of Mexico', 'Golf von Mexiko', 'Gulf of Oman', 'Golf von Oman', 'South China Sea', 'East China Sea', 'South China Morning Post', 'Sea of Japan', 'Lake Chad',
  'Jordan River', 'River Jordan', 'Jordan Valley', 'AS Monaco', 'Paris Hilton', 'Sydney Sweeney', 'Long Island', 'Rhode Island', 'Staten Island', 'Love Island',
  'Georgia Tech', 'Air Force One', 'Santiago de Cuba', 'Santiago de Compostela', 'Washington Post', 'New York Times', 'Wall Street Journal', 'Financial Times',
  'Los Angeles Times', 'Jerusalem Post', 'Times of Israel', 'Times of India', 'Moscow Times', 'Kyiv Independent', 'Kyiv Post', 'Japan Times', 'Korea Herald',
  'China Daily', 'Radio Free Europe', 'Radio France Internationale', 'France 24', 'France Info', 'Le Monde', 'Deutsche Welle', 'Tour de France', 'Roland Garros',
  'Paris Saint-Germain', 'Paris St-Germain', 'Real Madrid', 'Atlético Madrid', 'Bayern München', 'Bayern Munich', 'Manchester United', 'Manchester City', 'Inter Milan', 'AC Milan',
  'Bank of America', 'Miss Universe', 'Mali Losinj', 'British Columbia', 'New Guinea', 'Guinea pig', 'Guinea pigs', 'Guinea Pig', 'Guinea worm', 'Guinea fowl',
  'Benin Bronzes', 'Benin bronzes', 'Benin-Bronzen', 'Dakar Rally', 'Rallye Dakar', 'Rally Dakar', 'Beef Wellington', 'beef Wellington', 'Gulf of Aden', 'Golf von Aden',
  'Indischer Ozean', 'Indischen Ozean', 'Indische Ozean', 'Spanische Grippe', 'Spanischen Grippe', 'Burmese python', 'Burmese pythons',
  'Sächsische Schweiz', 'Sächsischen Schweiz', 'Fränkische Schweiz', 'Fränkischen Schweiz', 'Holsteinische Schweiz', 'Holsteinischen Schweiz',
  'Alexandria Ocasio-Cortez', 'Morgan Stanley', 'Stanley Cup', 'Lima Group', 'Champions League',
];
/** Städte unterhalb der Größenschwelle, die häufig in Nachrichten genannt werden (nur falls in places.json vorhanden) */
const HOTSPOTS = new Set(['Geneva', 'Zürich', 'Zurich', 'Strasbourg', 'Odessa', 'Mariupol', 'Kherson', 'Zaporizhzhia', 'Donetsk', 'Luhansk', 'Lviv', 'Mykolaiv', 'Kramatorsk', 'Chernihiv', 'Sumy', 'Poltava',
  'Kursk', 'Belgorod', 'Homs', 'Idlib', 'Latakia', 'Raqqa', 'Kirkuk', 'Erbil', 'Basra', 'Najaf', 'Karbala', 'Fallujah', 'Kandahar', 'Herat', 'Misrata', 'Goma', 'Bukavu', 'Port Sudan', 'Omdurman', 'Nyala',
  'Aden', 'Maiduguri', 'Timbuktu', 'Gao', 'Agadez', 'Mombasa', 'Mekele', 'Hargeisa', 'Mandalay', 'Sittwe', 'Srinagar', 'Peshawar', 'Quetta', 'Fukushima', 'Hiroshima', 'Nagasaki', 'Lhasa', 'Urumqi', 'Kashgar',
  'Vladivostok', 'Kaliningrad', 'Murmansk', 'Grozny', 'Sochi', 'Thessaloniki', 'Diyarbakir', 'Tabriz', 'Isfahan', 'Mashhad', 'Shiraz', 'Qom', 'Ramallah', 'Hebron', 'Nablus', 'Jenin', 'Haifa', 'Nuuk', 'Calais',
  'Davos', 'Kidal', 'Benin City', 'Port Harcourt', 'Zanzibar', 'Kismayo', 'Rafah', 'Khan Yunis']);
/** Städtenamen, die zugleich häufige Wörter, Personen- oder Markennamen sind oder mehrere bekannte Orte bezeichnen */
const STOP_CITIES = new Set(['Nice', 'Mobile', 'Reading', 'Bath', 'Split', 'Male', 'Victoria', 'Kingston', 'Georgetown', 'Santiago', 'Hamilton', 'Nassau', 'Phoenix', 'Columbus', 'Adelaide', 'Essen',
  'Washington', 'Irvine', 'Salvador', 'Santos', 'Natal', 'Sucre', 'Kobe', 'Kawasaki', 'Sofia', 'León', 'Leon', 'Florence', 'Regina', 'Nancy', 'Tours', 'Darwin', 'Orange', 'Buffalo', 'Jackson', 'Charlotte',
  'Austin', 'Lincoln', 'Madison', 'Orlando', 'Aurora', 'Mesa', 'Surprise', 'Vladimir', 'Mary', 'David', 'Colon', 'Colón', 'Sale', 'Bar', 'Batman', 'Hue', 'Van', 'Gary', 'Douglas', 'Eugene', 'Saint John',
  "Saint John's", "St. John's", "Saint George's", "St. George's", 'Bari', 'Wels', 'Hamm', 'Halle', 'Worms', 'Singen', 'Punta', 'Nara', 'Ife', 'Central', 'Union', 'Liberty', 'Independence', 'Enterprise',
  'Kiel', 'Giza', 'Kano', 'Pune', 'Surat', 'Indore', 'Agra', 'Goa', 'Medina', 'Bursa', 'Adana', 'Konya', 'Samara', 'Perm', 'Ufa', 'Kazan', 'Rostov', 'Omsk',
  'Cali', 'Rosario', 'Alexandria', 'Vitoria', 'Vitória', 'Mecca', 'Mekka', 'Gao', 'Shiraz', 'George Town', 'San Juan', 'Santa Cruz', 'Stanley', 'Jamestown', 'The Valley', 'West Island',
  'Praia', 'Moroni', 'Kalyan', 'Porto']);
/** Städte ohne abgeleitetes Land: staatliche Zuordnung umstritten oder Sitz internationaler Organisationen (als Ortsangabe meist die Institution gemeint) */
const NO_COUNTRY_CITIES = new Set(['Jerusalem', 'Sevastopol', 'Simferopol', 'Laayoune', 'El Aaiún', 'Bir Lehlou', 'Brussels', 'Geneva', 'The Hague', 'Strasbourg', 'Davos']);
/** großgeschriebene deutsche Funktionswörter (Satzanfang), nach denen "Island" das Land meint */
const DE_FUNC = new Set(['In', 'Auf', 'Aus', 'Nach', 'Von', 'Für', 'Über', 'Vor', 'Bei', 'Mit', 'Gegen', 'Um', 'Und', 'Zwischen', 'Durch', 'Ohne', 'Seit', 'Wie', 'Dass', 'Als', 'Wenn', 'Weil', 'Ob', 'Auch']);
const LANG_WORDS = new Set(['speaking', 'language', 'speakers', 'speaker']);
/** zusätzliche Schreibweisen für Städte (Schlüssel = name in places.json), sprachunabhängig */
const CITY_ALIASES = {
  Kyiv: ['Kiev'], Kharkiv: ['Kharkov'], Odessa: ['Odesa'], 'New York City': ['New York'], Washington: ['Washington, D.C.', 'Washington DC'],
  Zaporizhzhia: ['Zaporizhzhya'], Luhansk: ['Lugansk'], Mumbai: ['Bombay'], Kolkata: ['Calcutta'], Yangon: ['Rangoon'], 'Ho Chi Minh City': ['Saigon'], Sanaa: ["Sana'a"],
  Bengaluru: ['Bangalore'], Astana: ['Nur-Sultan'], Zürich: ['Zurich'], Naypyidaw: ['Naypyitaw', 'Nay Pyi Taw'],
};
/** deutsche Schreibweisen – nur in deutschen Texten (in englischen sind "Riad", "Rom", "Wien" u. a. Personennamen oder andere Wörter); nameDe aus places.json wird ebenso behandelt */
const CITY_ALIASES_DE = {
  Kyiv: ['Kiew'], Kharkiv: ['Charkiw'], Lviv: ['Lwiw', 'Lemberg'], Zaporizhzhia: ['Saporischschja'], Kherson: ['Cherson'], Donetsk: ['Donezk'], Kolkata: ['Kalkutta'], Beijing: ['Peking'],
  Yangon: ['Rangun'], Riyadh: ['Riad'], Tehran: ['Teheran'], Baghdad: ['Bagdad'], Damascus: ['Damaskus'], Cairo: ['Kairo'], Khartoum: ['Khartum'], Mogadishu: ['Mogadischu'],
  'Addis Ababa': ['Addis Abeba'], Benghazi: ['Bengasi'], Mosul: ['Mossul'], Geneva: ['Genf'], 'Kuwait City': ['Kuwait-Stadt'],
};
/** eindeutige englische Adjektivformen (nachrangig gegenüber Länder-/Städtenamen) */
const ADJ_EN = {
  Russian: 'RUS', Ukrainian: 'UKR', Chinese: 'CHN', Israeli: 'ISR', Iranian: 'IRN', Turkish: 'TUR', French: 'FRA', British: 'GBR', German: 'DEU', Italian: 'ITA', Japanese: 'JPN', Syrian: 'SYR',
  Lebanese: 'LBN', Egyptian: 'EGY', Saudi: 'SAU', Afghan: 'AFG', Pakistani: 'PAK', Iraqi: 'IRQ', Hungarian: 'HUN', Polish: 'POL', Dutch: 'NLD', Swiss: 'CHE', Swedish: 'SWE', Norwegian: 'NOR',
  Danish: 'DNK', Finnish: 'FIN', Greek: 'GRC', Serbian: 'SRB', Venezuelan: 'VEN', Brazilian: 'BRA', Mexican: 'MEX', Canadian: 'CAN', Australian: 'AUS', Palestinian: 'PSE', Yemeni: 'YEM',
  Sudanese: 'SDN', Ethiopian: 'ETH', Somali: 'SOM', Nigerian: 'NGA', Kenyan: 'KEN', Taiwanese: 'TWN', Filipino: 'PHL', Vietnamese: 'VNM', Thai: 'THA', Indonesian: 'IDN', Malaysian: 'MYS',
  Bangladeshi: 'BGD', Cuban: 'CUB', Colombian: 'COL', Argentine: 'ARG', Argentinian: 'ARG', Chilean: 'CHL', Peruvian: 'PER', Haitian: 'HTI', Belarusian: 'BLR', Kazakh: 'KAZ', Armenian: 'ARM',
  Azerbaijani: 'AZE', Libyan: 'LBY', Tunisian: 'TUN', Algerian: 'DZA', Moroccan: 'MAR', Emirati: 'ARE', Qatari: 'QAT', Kuwaiti: 'KWT', Jordanian: 'JOR', Czech: 'CZE', Slovak: 'SVK', Romanian: 'ROU',
  Bulgarian: 'BGR', Croatian: 'HRV', Austrian: 'AUT', Belgian: 'BEL', Irish: 'IRL', Scottish: 'GBR', Welsh: 'GBR', Icelandic: 'ISL', Malian: 'MLI', Chadian: 'TCD', Ugandan: 'UGA', Rwandan: 'RWA',
  Zimbabwean: 'ZWE', Ghanaian: 'GHA', Senegalese: 'SEN', Ecuadorian: 'ECU', Bolivian: 'BOL', Nicaraguan: 'NIC', Honduran: 'HND', Guatemalan: 'GTM', Salvadoran: 'SLV', Singaporean: 'SGP',
  Cambodian: 'KHM', Nepali: 'NPL', Nepalese: 'NPL', Burmese: 'MMR', Lithuanian: 'LTU', Latvian: 'LVA', Estonian: 'EST', Slovenian: 'SVN', Moldovan: 'MDA', Albanian: 'ALB', Bosnian: 'BIH',
  Cypriot: 'CYP', Maltese: 'MLT', Omani: 'OMN', Bahraini: 'BHR', Uzbek: 'UZB', Tajik: 'TJK', Kyrgyz: 'KGZ', Mongolian: 'MNG', Zambian: 'ZMB', Tanzanian: 'TZA', Mozambican: 'MOZ', Angolan: 'AGO',
  Cameroonian: 'CMR', Eritrean: 'ERI', Liberian: 'LBR', Panamanian: 'PAN', Uruguayan: 'URY', Paraguayan: 'PRY', Jamaican: 'JAM',
  'South African': 'ZAF', 'North Korean': 'PRK', 'South Korean': 'KOR', 'Sri Lankan': 'LKA', 'South Sudanese': 'SSD', 'Northern Irish': 'GBR', 'New Zealander': 'NZL',
};
/** deutsche Adjektivstämme; erkannt werden nur gebeugte Formen (-e, -en, -er, -es, -em) */
const ADJ_DE = {
  russisch: 'RUS', ukrainisch: 'UKR', chinesisch: 'CHN', israelisch: 'ISR', iranisch: 'IRN', türkisch: 'TUR', französisch: 'FRA', britisch: 'GBR', italienisch: 'ITA', japanisch: 'JPN',
  syrisch: 'SYR', libanesisch: 'LBN', ägyptisch: 'EGY', saudisch: 'SAU', afghanisch: 'AFG', pakistanisch: 'PAK', irakisch: 'IRQ', ungarisch: 'HUN', polnisch: 'POL', niederländisch: 'NLD',
  schwedisch: 'SWE', norwegisch: 'NOR', dänisch: 'DNK', finnisch: 'FIN', griechisch: 'GRC', serbisch: 'SRB', venezolanisch: 'VEN', brasilianisch: 'BRA', mexikanisch: 'MEX', kanadisch: 'CAN',
  australisch: 'AUS', palästinensisch: 'PSE', jemenitisch: 'YEM', sudanesisch: 'SDN', äthiopisch: 'ETH', somalisch: 'SOM', nigerianisch: 'NGA', kenianisch: 'KEN', taiwanisch: 'TWN',
  taiwanesisch: 'TWN', philippinisch: 'PHL', vietnamesisch: 'VNM', thailändisch: 'THA', indonesisch: 'IDN', kubanisch: 'CUB', kolumbianisch: 'COL', argentinisch: 'ARG', chilenisch: 'CHL',
  peruanisch: 'PER', belarussisch: 'BLR', kasachisch: 'KAZ', armenisch: 'ARM', aserbaidschanisch: 'AZE', libysch: 'LBY', tunesisch: 'TUN', algerisch: 'DZA', marokkanisch: 'MAR', katarisch: 'QAT',
  jordanisch: 'JOR', tschechisch: 'CZE', slowakisch: 'SVK', rumänisch: 'ROU', bulgarisch: 'BGR', kroatisch: 'HRV', österreichisch: 'AUT', belgisch: 'BEL', irisch: 'IRL', schottisch: 'GBR',
  nordkoreanisch: 'PRK', südkoreanisch: 'KOR', südafrikanisch: 'ZAF', georgisch: 'GEO', spanisch: 'ESP', portugiesisch: 'PRT', schweizerisch: 'CHE', amerikanisch: 'USA', indisch: 'IND',
  mongolisch: 'MNG', estnisch: 'EST', lettisch: 'LVA', litauisch: 'LTU', slowenisch: 'SVN', albanisch: 'ALB', bosnisch: 'BIH', zyprisch: 'CYP', isländisch: 'ISL', luxemburgisch: 'LUX',
  kuwaitisch: 'KWT', haitianisch: 'HTI', bolivianisch: 'BOL', malisch: 'MLI', senegalesisch: 'SEN', ghanaisch: 'GHA', ugandisch: 'UGA', ruandisch: 'RWA', simbabwisch: 'ZWE',
  birmanisch: 'MMR', nepalesisch: 'NPL', malaysisch: 'MYS', kambodschanisch: 'KHM', neuseeländisch: 'NZL', moldauisch: 'MDA', usbekisch: 'UZB', kirgisisch: 'KGZ',
};
/** amtliche/UN-Schreibweisen für die exakte Namenssuche (countryByName) – nicht für Fließtext */
const EXACT_ONLY = {
  GEO: ['Georgia'], JOR: ['Jordan'], TCD: ['Chad'], TUR: ['Turkey'], COG: ['Congo', 'Kongo', 'Congo (Brazzaville)', 'Congo, Rep.'], COD: ['Congo (Kinshasa)', 'Congo, Dem. Rep.', 'Congo DR'],
  PSE: ['occupied Palestinian territory', 'State of Palestine', 'Palestinian Territory', 'West Bank and Gaza', 'Palestinian Territories', 'Palästinensische Gebiete'], PRK: ["Democratic People's Republic of Korea", 'Korea, North', 'Korea DPR'],
  KOR: ['Republic of Korea', 'Korea, South', 'Korea, Republic of'], LAO: ["Lao People's Democratic Republic", 'Laos'], TZA: ['United Republic of Tanzania'], NRU: ['Republic of Naoero', 'Naoero'],
  VAT: ['Holy See', 'Vatican City', 'Heiliger Stuhl'], BRN: ['Brunei Darussalam'], MKD: ['Macedonia', 'The former Yugoslav Republic of Macedonia', 'Republic of North Macedonia'],
  USA: ['United States of America', 'America'], GBR: ['United Kingdom of Great Britain and Northern Ireland'], ISL: ['Island'], IRN: ['Islamic Republic of Iran'], VEN: ['Bolivarian Republic of Venezuela'],
  BOL: ['Plurinational State of Bolivia'], RUS: ['Russia'], MAF: ['Saint Martin'], CUW: ['Curacao'], MMR: ['Burma (Myanmar)', 'Myanmar (Burma)'], CIV: ['Cote d Ivoire', "Cote d'Ivoire"],
  BHS: ['The Bahamas'], GMB: ['The Gambia'], FSM: ['Federated States of Micronesia'], TLS: ['Timor Leste'], STP: ['Sao Tome and Principe'], CPV: ['Cape Verde'], SWZ: ['Kingdom of Eswatini'],
  HKG: ['Hong Kong SAR', 'China - Hong Kong (Special Administrative Region)'], MAC: ['Macau SAR', 'China - Macau (Special Administrative Region)'], TWN: ['China - Taiwan Province', 'Chinese Taipei'],
  KNA: ['St. Kitts and Nevis', 'Saint Kitts and Nevis'], LCA: ['St. Lucia'], VCT: ['St. Vincent and the Grenadines'], CHN: ["People's Republic of China", 'Mainland China', 'Volksrepublik China'],
  NLD: ['Holland'], CZE: ['Czech Republic'], SSD: ['Republic of South Sudan'], XKX: ['Republic of Kosovo'], ESH: ['Western Sahara'], DEU: ['Federal Republic of Germany', 'Bundesrepublik Deutschland'],
};

let GAZ = null;
function gazetteer() {
  if (GAZ) return GAZ;
  let cj, pj;
  try {
    cj = JSON.parse(readFileSync(path.join(DATA_DIR, 'countries.json'), 'utf8'));
    pj = JSON.parse(readFileSync(path.join(DATA_DIR, 'places.json'), 'utf8'));
  } catch (e) { throw new Error(`Ortsverzeichnis nicht lesbar (web/public/data/countries.json, places.json): ${e.message}`); }
  const countries = new Map();   // iso3 -> {iso3, iso2, name, nameDe, lon, lat}
  const adm0ToIso3 = new Map();
  const exact = new Map();       // gefalteter Name -> iso3
  const byFirst = new Map();     // erstes Token -> Einträge (längste zuerst)
  const add = (text, entry) => {
    const toks = tokens(text);
    if (!toks.length) return;
    const list = byFirst.get(toks[0]) ?? byFirst.set(toks[0], []).get(toks[0]);
    if (list.some((e) => e.kind === entry.kind && e.toks.length === toks.length && e.toks.every((t, i) => t === toks[i]))) return;
    list.push({ ...entry, toks });
  };
  const addExact = (name, iso3) => { const k = fold(name); if (k && !exact.has(k)) exact.set(k, iso3); };

  for (const f of cj.features ?? []) {
    const p = f.properties ?? {};
    if (!/^[A-Z]{3}$/.test(p.iso3 ?? '') || !/^[A-Z]{2}$/.test(p.iso2 ?? '')) continue;      // nur Einträge mit ISO-Code
    if (p.adm0 && !adm0ToIso3.has(p.adm0)) adm0ToIso3.set(p.adm0, p.iso3);
    if (countries.has(p.iso3)) continue;                                                      // z. B. australische Außengebiete
    if (!Number.isFinite(p.lx) || !Number.isFinite(p.ly)) continue;
    countries.set(p.iso3, { iso3: p.iso3, iso2: p.iso2, name: p.name, nameDe: p.nameDe || p.name, lon: +p.lx, lat: +p.ly });
    for (const n of [p.name, p.nameDe, p.nameLong, p.formal]) if (n) addExact(n, p.iso3);
    for (const n of new Set([p.name, p.nameDe, p.nameLong])) {
      if (!n || DROP_COUNTRY_NAMES.has(n) || /[().]/.test(n)) continue;
      add(n, { kind: 'country', iso3: p.iso3, gen: true });
    }
  }
  for (const [iso3, names] of Object.entries(COUNTRY_ALIASES)) {
    if (!countries.has(iso3)) continue;
    for (const n of names) { add(n, { kind: 'country', iso3, gen: n.length > 3 }); addExact(n, iso3); }
  }
  for (const [iso3, names] of Object.entries(EXACT_ONLY)) if (countries.has(iso3)) for (const n of names) addExact(n, iso3);
  if (countries.has('ISL')) add('Island', { kind: 'country', iso3: 'ISL', only: 'de', isl: true });   // kein Genitiv: "… Islands" ist meist eine englische Inselgruppe
  for (const a of AMBIGUOUS) if (countries.has(a.iso3)) add(a.name, { kind: 'country', iso3: a.iso3, only: 'en', amb: a });
  for (const b of BLOCKERS) add(b, { kind: 'block' });
  for (const [adj, iso3] of Object.entries(ADJ_EN)) if (countries.has(iso3)) add(adj, { kind: 'adj', iso3 });
  const adjDe = new Map();
  for (const [stem, iso3] of Object.entries(ADJ_DE)) if (countries.has(iso3)) for (const end of ['e', 'en', 'er', 'es', 'em']) adjDe.set(stem + end, iso3);

  // Städte
  const ix = Object.fromEntries((pj.fields ?? []).map((f, i) => [f, i]));
  for (const k of ['name', 'lon', 'lat', 'pop', 'capital', 'adm0']) if (ix[k] === undefined) throw new Error(`places.json: Feld "${k}" fehlt`);
  const rows = pj.rows ?? [];
  const byKey = new Map();   // gefalteter Name -> alle gleichnamigen Orte (Mehrdeutigkeitsprüfung über das ganze Verzeichnis)
  for (const r of rows) for (const n of [r[ix.name], r[ix.nameDe]]) if (n) { const k = fold(n); (byKey.get(k) ?? byKey.set(k, []).get(k)).push(r); }
  const isoOf = (adm0) => (countries.has(adm0) ? adm0 : adm0ToIso3.get(adm0) ?? null);
  const stopKeys = new Set([...STOP_CITIES].map((n) => tokens(n).join(' ')));
  for (const r of rows) {
    const name = r[ix.name], pop = +r[ix.pop] || 0, cap = r[ix.capital] === 1, adm0 = r[ix.adm0];
    const wanted = cap || HOTSPOTS.has(name) || pop >= (adm0 === 'USA' ? 3e6 : 1e6);
    if (!wanted) {
      // mehrteilige Ortsnamen, die einen Länder-/Städtenamen enthalten könnten (z. B. "Benin City"), nur „verbrauchen“
      if (/[ \-]/.test(name)) add(name, { kind: 'block' });
      continue;
    }
    const iso3 = isoOf(adm0);
    const place = { name, nameDe: r[ix.nameDe] || name, lon: +(+r[ix.lon]).toFixed(4), lat: +(+r[ix.lat]).toFixed(4), iso3: NO_COUNTRY_CITIES.has(name) ? null : iso3 };
    const nameDe = r[ix.nameDe] || null;
    const variants = [[name, null], ...(CITY_ALIASES[name] ?? []).map((n) => [n, null])];
    if (nameDe && nameDe !== name) variants.push([nameDe, 'de']);
    for (const n of CITY_ALIASES_DE[name] ?? []) variants.push([n, 'de']);
    for (const [n, only] of [...variants]) {      // Schreibweise ohne Akzente ("Bogota", "Yaounde"); Umlaute bleiben
      const plain = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (plain !== n && !/[äöüÄÖÜ]/.test(n)) variants.push([plain, only]);
    }
    for (const [n, only] of variants) {
      if (stopKeys.has(tokens(n).join(' '))) continue;
      // gleichnamige Orte in anderen Ländern: nur behalten, wenn dieser Ort mindestens 5-mal so groß ist
      const rivals = (byKey.get(fold(n)) ?? []).filter((o) => o !== r && o[ix.adm0] !== adm0);
      if (rivals.some((o) => (+o[ix.pop] || 0) * 5 > pop)) continue;
      // Stadtname = Landesname (Singapur, Luxemburg, Monaco, Dschibuti …): als Land werten
      const k = fold(n);
      if (exact.has(k) && exact.get(k) === iso3) continue;
      add(n, only ? { kind: 'city', place, gen: true, only } : { kind: 'city', place, gen: true });
    }
  }
  for (const list of byFirst.values()) list.sort((a, b) => b.toks.length - a.toks.length || (a.kind === 'block' ? 1 : 0) - (b.kind === 'block' ? 1 : 0));
  GAZ = { countries, exact, byFirst, adjDe, adm0ToIso3 };
  return GAZ;
}

/** Stammdaten eines Landes: {iso3, iso2, name, nameDe, lon, lat} (Labelpunkt) oder null */
export function countryInfo(iso3) { return gazetteer().countries.get(String(iso3 ?? '').toUpperCase()) ?? null; }

/** Exakte Zuordnung eines vollständigen Ländernamens (auch UN-Schreibweisen wie "Bolivia (Plurinational State of)") → iso3 | null */
export function countryByName(name) {
  const g = gazetteer();
  const s = String(name ?? '').trim();
  if (!s) return null;
  const tryKey = (x) => g.exact.get(fold(x)) ?? g.exact.get(fold(x.replace(/^the\s+/i, ''))) ?? null;
  let hit = tryKey(s);
  if (!hit && /\(.*\)\s*$/.test(s)) {
    const inner = /\(([^)]*)\)\s*$/.exec(s)[1], outer = s.replace(/\s*\([^)]*\)\s*$/, '');
    hit = tryKey(`${inner.replace(/\s+of$/i, '')} of ${outer}`) ?? tryKey(outer);        // "Iran (Islamic Republic of)" → "Islamic Republic of Iran" → "Iran"
  }
  if (!hit && /,/.test(s)) { const [a, b] = s.split(/,\s*/); hit = tryKey(`${b} ${a}`) ?? null; }   // "Korea, Republic of"
  return hit;
}

/**
 * Sucht Länder- und Städtenamen als ganze Wörter. Konservativ: mehrdeutige Namen nur mit Zusatzbeleg.
 * @returns {{countries: string[], places: {name:string, lon:number, lat:number, iso3:string|null}[], main: null|{lon:number, lat:number, precision:'country'|'city', iso3:string|null, label:string}}}
 */
export function geoTag(title, summary, lang = 'en') {
  const g = gazetteer();
  const hits = [];
  const texts = [String(title ?? ''), String(summary ?? '')];
  const all = texts.join(' \n ');
  texts.forEach((text, field) => {
    const letters = text.replace(/[^\p{L}]/gu, '');
    if (letters.length >= 12 && letters.replace(/[^\p{Lu}]/gu, '').length > letters.length * 0.6) return;   // Versalien-Text: Groß-/Kleinschreibung trägt nicht
    const toks = tokens(text);
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      let found = null;
      const cands = g.byFirst.get(t);
      if (cands) {
        for (const e of cands) {
          if (e.only && e.only !== lang) continue;
          const n = e.toks.length;
          if (i + n > toks.length) continue;
          let ok = true;
          for (let k = 1; k < n; k++) if (toks[i + k] !== e.toks[k]) { ok = false; break; }
          if (!ok) continue;
          if (e.amb) {
            const a = e.amb, prev = toks[i - 1], next = toks[i + 1];
            const cue = a.cue.test(all) && !(a.anti && a.anti.test(all));
            const prep = a.prep && prev && PREPS.has(prev) && !(next && /^\p{Lu}/u.test(next));
            const poss = a.poss && next === 's' && prev && /^\p{Ll}/u.test(prev);
            if (!(cue || prep || poss) || (a.anti && a.anti.test(all))) continue;
          }
          if (e.isl) { const prev = toks[i - 1]; if (prev && /^\p{Lu}/u.test(prev) && !DE_FUNC.has(prev)) continue; }      // "Coney Island", "Long Island" …
          if (e.kind === 'adj' && LANG_WORDS.has(toks[i + n])) continue;                                                // "French-speaking", "Russian-language"
          found = e; break;
        }
      }
      // deutscher Genitiv ("Russlands", "Pekings")
      if (!found && lang === 'de' && t.length > 4 && t.endsWith('s')) {
        const base = g.byFirst.get(t.slice(0, -1));
        const e = base?.find((x) => x.gen && x.toks.length === 1 && (x.kind === 'country' || x.kind === 'city') && !(x.only && x.only !== lang));
        if (e) found = e;
      }
      if (found) {
        if (found.kind !== 'block') hits.push({ kind: found.kind, iso3: found.iso3 ?? found.place?.iso3 ?? null, place: found.place ?? null, field, pos: i });
        i += found.toks.length - 1;
        continue;
      }
      if (lang === 'de') { const iso3 = g.adjDe.get(t.toLowerCase()); if (iso3) hits.push({ kind: 'adj', iso3, place: null, field, pos: i }); }
    }
  });
  if (!hits.length) return { countries: [], places: [], main: null };
  const rank = (h) => (h.kind === 'adj' ? 1e6 : 0) + h.field * 1e4 + h.pos;
  hits.sort((a, b) => rank(a) - rank(b));
  const countries = [], places = [];
  for (const h of hits) {
    if (h.iso3 && !countries.includes(h.iso3) && countries.length < 6) countries.push(h.iso3);
    if (h.place && places.length < 2 && !places.some((p) => p.name === h.place.name)) places.push({ name: h.place.name, lon: h.place.lon, lat: h.place.lat, iso3: h.place.iso3 });
  }
  // Hauptort: Mittelpunkt des zuerst ausdrücklich genannten Landes (Landesname oder eindeutige Haupt-/Großstadt; Überschrift vor Anreißer).
  // Adjektivformen ("Swiss", "russische") begründen nur den Länderbezug (countries), keinen Kartenpunkt.
  let main = null;
  const first = hits.find((h) => h.kind !== 'adj' && h.iso3 && g.countries.has(h.iso3));
  if (first) {
    const c = g.countries.get(first.iso3);
    const city = CITY_POINTS ? hits.find((h) => h.kind === 'city' && h.place.iso3 === first.iso3) : null;
    main = city
      ? { lon: city.place.lon, lat: city.place.lat, precision: 'city', iso3: first.iso3, label: `${city.place.nameDe}, ${c.nameDe}` }
      : { lon: c.lon, lat: c.lat, precision: 'country', iso3: first.iso3, label: c.nameDe };
  }
  return { countries, places, main };
}

// ---------------------------------------------------------------------------------------------------------------
// Abruf
// ---------------------------------------------------------------------------------------------------------------
const STATE = new Map();   // feedId -> {etag, lastModified, items, fetchedAt, nextAt, lastOk, lastFail, lastError, lastStatus, ttlMin}
let POOL = null;           // {t, promise}

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
function clip(s, max) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut.slice(0, max)).replace(/[\s,;:–-]+$/, '') + ' …';
}
/** Feed-typische Anhängsel entfernen (kein inhaltlicher Eingriff) */
function teaser(raw, title, f) {
  let s = clean(raw);
  if (f?.dropSummary?.test(s)) return null;
  if (title.length >= 20 && s.startsWith(title + ' ')) s = s.slice(title.length + 1);      // manche Feeds wiederholen die Überschrift am Anfang
  s = s
    .replace(/\s*Continue reading\s*(\.\.\.|…)?\s*$/i, '')
    .replace(/\s*The post .{0,200}? appeared first on .{0,80}?\.?\s*$/i, '')
    .replace(/\s*\[(…|\.\.\.|&#8230;)\]\s*$/, ' …')
    .replace(/\s*(Read more|Weiterlesen|Mehr lesen|mehr)\s*(…|\.\.\.|»|→)?\s*$/i, '');
  if (!s || s === title) return null;
  return clip(s, SUMMARY_MAX);
}
function normUrl(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:' && x.protocol !== 'http:') return null;
    x.hash = '';
    for (const k of [...x.searchParams.keys()]) if (/^(utm_|at_|xtor|ref$|traffic_source|source$|cmp|ito$|ocid$)/i.test(k)) x.searchParams.delete(k);
    return x.href;
  } catch { return null; }
}
function decodeBody(buf) {
  const head = buf.subarray(0, 200).toString('latin1');
  const enc = /encoding\s*=\s*["']([\w-]+)["']/i.exec(head)?.[1]?.toLowerCase() ?? 'utf-8';
  if (enc === 'utf-8' || enc === 'utf8') return buf.toString('utf8');
  try { return new TextDecoder(enc).decode(buf); } catch { return buf.toString('utf8'); }
}

async function fetchFeed(ctx, f, now) {
  const st = STATE.get(f.id) ?? STATE.set(f.id, { items: null }).get(f.id);
  if (st.items && st.nextAt && now < st.nextAt) return { status: 'fresh', items: st.items };
  const headers = { Accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5' };
  if (st.items && st.etag) headers['If-None-Match'] = st.etag;
  else if (st.items && st.lastModified) headers['If-Modified-Since'] = st.lastModified;
  try {
    const r = await ctx.fetchUp(f.url, { as: 'buffer', timeoutMs: 12_000, retries: 0, maxBytes: 6e6, headers, okStatuses: [200, 304] });
    st.lastStatus = r.status;
    if (r.status !== 304 || !st.items) {
      const xml = decodeBody(r.data);
      const feed = parseFeed(xml);
      if (!feed.items.length) throw new Error('Feed ohne Einträge oder nicht lesbar');
      const ttl = Number(/<ttl>\s*(\d+)\s*<\/ttl>/.exec(xml)?.[1]);
      st.ttlMin = Number.isFinite(ttl) && ttl > 0 ? ttl : null;
      st.etag = r.headers.get('etag'); st.lastModified = r.headers.get('last-modified');
      st.items = normalize(f, feed.items, now);
    }
    st.fetchedAt = now; st.lastOk = now; st.lastError = null;
    st.nextAt = now + Math.min(30, Math.max(5, st.ttlMin ?? 5)) * 60e3 - 20e3;
    return { status: r.status === 304 ? 'unchanged' : 'ok', items: st.items };
  } catch (e) {
    st.lastFail = now; st.lastError = String(e?.message ?? e).slice(0, 200); st.lastStatus = e?.status ?? 0;
    if (st.items && now - st.fetchedAt < STALE_FEED_OK_MS) return { status: 'cached', items: st.items, error: st.lastError };
    return { status: 'failed', items: [], error: st.lastError };
  }
}

function normalize(f, rawItems, now) {
  const out = [];
  for (const it of rawItems) {
    const title = clean(it.title), url = normUrl(clean(it.link));
    const t = it.time;
    if (!title || !url || !Number.isFinite(t) || t > now + 3600e3 || t < now - WINDOW_MS) continue;
    if (f.linkFilter && !f.linkFilter.test(url)) continue;
    const summary = teaser(it.summary, title, f);
    const item = {
      id: `${f.id}:${createHash('sha1').update(url).digest('base64url').slice(0, 10)}`,
      t, title, summary, url, source: f.name, sourceId: f.id, kind: f.kind, lang: f.lang, topics: [...f.topics],
      countries: [], places: [], lon: null, lat: null, geoPrecision: null, geoMethod: null, geoLabel: null,
    };
    if (Number.isFinite(it.lon) && Number.isFinite(it.lat)) {           // Koordinaten des Anbieters (georss), falls vorhanden
      Object.assign(item, { lon: +it.lon.toFixed(4), lat: +it.lat.toFixed(4), geoPrecision: 'source', geoMethod: 'feed' });
    } else if (f.geo !== false) {
      const g = geoTag(title, summary, f.lang);
      item.countries = g.countries; item.places = g.places.map((p) => ({ name: p.name, lon: p.lon, lat: p.lat }));
      if (g.main) Object.assign(item, { lon: g.main.lon, lat: g.main.lat, geoPrecision: g.main.precision, geoMethod: 'gazetteer', geoLabel: g.main.label });
    }
    out.push(item);
  }
  out.sort((a, b) => b.t - a.t);
  return out.slice(0, PER_FEED_MAX);
}

function loadPool(ctx) {
  const now = Date.now();
  if (POOL && now - POOL.t < POOL_TTL_MS) return POOL.promise;
  const promise = (async () => {
    gazetteer();
    const results = new Array(FEEDS.length);
    let next = 0;
    await Promise.all(Array.from({ length: 8 }, async () => {
      while (next < FEEDS.length) { const i = next++; results[i] = await fetchFeed(ctx, FEEDS[i], now); }
    }));
    const byUrl = new Map(), byTitle = new Map(), items = [];
    results.forEach((r) => {
      for (const it of r.items) {
        if (it.t < now - WINDOW_MS) continue;
        const tk = it.title.length >= 40 ? fold(it.title) : null;
        const dup = byUrl.get(it.url) ?? (tk ? byTitle.get(tk) : null);
        if (dup) { for (const tp of it.topics) if (!dup.topics.includes(tp)) dup.topics.push(tp); continue; }
        const copy = { ...it, topics: [...it.topics] };
        byUrl.set(it.url, copy); if (tk) byTitle.set(tk, copy);
        items.push(copy);
      }
    });
    items.sort((a, b) => b.t - a.t);
    const failed = [], cached = [];
    results.forEach((r, i) => { if (r.status === 'failed') failed.push({ id: FEEDS[i].id, error: r.error }); else if (r.status === 'cached') cached.push({ id: FEEDS[i].id, error: r.error }); });
    const reachable = FEEDS.length - failed.length - cached.length;
    if (!reachable && !items.length) throw new Error(`Kein Nachrichten-Feed erreichbar (0/${FEEDS.length}); erster Fehler: ${failed[0]?.error ?? 'unbekannt'}`);
    return { t: now, items: items.slice(0, TOTAL_MAX), total: items.length, failed, cached, reachable, results };
  })();
  POOL = { t: now, promise };
  promise.catch(() => { if (POOL?.promise === promise) POOL = null; });
  return promise;
}

function summarize(pool, items) {
  const located = items.filter((x) => x.lon !== null).length;
  const parts = [`${pool.reachable}/${FEEDS.length} Feeds erreichbar`];
  if (pool.cached.length) parts.push(`${pool.cached.length} aus dem Zwischenspeicher`);
  parts.push(`${items.length} Meldungen (48 h), davon ${located} automatisch auf Länderebene verortet (Ortsverzeichnis, fehleranfällig)`);
  return {
    note: parts.join('; '),
    extra: { feeds: FEEDS.length, reachable: pool.reachable, failed: pool.failed, cached: pool.cached, located, truncated: pool.total > TOTAL_MAX ? pool.total - TOTAL_MAX : 0 },
    dataTime: items.length ? Math.min(pool.t, items[0].t) : pool.t,
  };
}

export const datasets = [
  {
    id: 'rss.items',
    title: 'Aktuelle Meldungen (RSS, 48 h, automatisch verortet)',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    refreshMs: 5 * 60e3,
    staleOkMs: 6 * 3600e3,
    params: {
      topic: { default: 'all', enum: ['all', 'world', 'economy', 'science', 'germany', 'institutions'] },
      lang: { default: 'all', enum: ['all', 'de', 'en'] },
    },
    async load(ctx, p) {
      const pool = await loadPool(ctx);
      const features = pool.items.filter((x) =>
        (p.lang === 'all' || x.lang === p.lang) &&
        (p.topic === 'all' || (p.topic === 'institutions' ? x.kind === 'institution' : x.topics.includes(p.topic))));
      const s = summarize(pool, features);
      return { data: { features }, dataTime: s.dataTime, count: features.length, note: s.note, extra: s.extra };
    },
  },
  {
    id: 'rss.sources',
    title: 'Nachrichten-Feeds: Liste, Bedingungen und Abrufstatus',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    staleOkMs: 24 * 3600e3,
    async load(ctx) {
      const pool = await loadPool(ctx);
      const rows = FEEDS.map((f, i) => {
        const st = STATE.get(f.id) ?? {}, r = pool.results[i];
        const mine = pool.items.filter((x) => x.sourceId === f.id);
        return {
          id: f.id, name: f.name, url: f.url, homepage: f.homepage, lang: f.lang, country: f.country, topics: f.topics, kind: f.kind,
          terms: f.terms, termsUrl: f.termsUrl, termsVerified: f.termsVerified, geo: f.geo !== false,
          status: r.status, lastOk: st.lastOk ?? null, lastFail: st.lastFail ?? null, lastError: st.lastError ?? null, httpStatus: st.lastStatus ?? null,
          ttlMin: st.ttlMin ?? null, items48h: mine.length, located: mine.filter((x) => x.lon !== null).length, newest: mine[0]?.t ?? null,
        };
      });
      const lastOk = Math.max(0, ...rows.map((r) => r.lastOk ?? 0));
      return {
        data: { rows, columns: [
          { key: 'name', de: 'Anbieter', en: 'Provider' }, { key: 'kind', de: 'Art', en: 'Kind' }, { key: 'lang', de: 'Sprache', en: 'Language' },
          { key: 'status', de: 'Abrufstatus', en: 'Fetch status' }, { key: 'lastOk', de: 'Letzter Erfolg', en: 'Last success' }, { key: 'lastError', de: 'Letzter Fehler', en: 'Last error' },
          { key: 'items48h', de: 'Meldungen (48 h)', en: 'Items (48 h)' }, { key: 'terms', de: 'Nutzungsbedingungen (Kurzfassung)', en: 'Terms (summary)' },
        ] },
        dataTime: lastOk || pool.t, count: rows.length,
        note: `${pool.reachable}/${FEEDS.length} Feeds erreichbar`, extra: { failed: pool.failed, cached: pool.cached },
      };
    },
  },
  {
    id: 'rss.country',
    title: 'Meldungen zu einem Land (48 h, automatisch zugeordnet)',
    nominal: 'LIVE',
    ttlMs: 5 * 60e3,
    staleOkMs: 6 * 3600e3,
    params: { iso3: { pattern: /^[A-Z]{3}$/ } },
    async load(ctx, p) {
      const pool = await loadPool(ctx);
      const c = countryInfo(p.iso3);
      if (!c) throw new Error(`Unbekannter Ländercode "${p.iso3}"`);
      const features = pool.items.filter((x) => x.countries.includes(p.iso3));
      return {
        data: { iso3: p.iso3, name: c.name, nameDe: c.nameDe, features },
        dataTime: features.length ? Math.min(pool.t, features[0].t) : pool.t, count: features.length,
        note: `${pool.reachable}/${FEEDS.length} Feeds erreichbar; Zuordnung automatisch über Länder-/Städtenamen in Überschrift und Anreißer (fehleranfällig; Feeds mit Data-Mining-Vorbehalt bleiben unberücksichtigt)`,
        extra: { failed: pool.failed },
      };
    },
  },
];

const KIND_COLOR = { media: '#ffb020', institution: '#39c5cf' };
export const layers = [{
  id: 'rss-meldungen',
  cat: 'news',
  title: { de: 'Aktuelle Meldungen (verortet)', en: 'Current headlines (located)' },
  desc: {
    de: 'Meldungen der letzten 48 Stunden aus kuratierten RSS-Feeds etablierter Nachrichtenanbieter und Institutionen (nur Überschrift, Anreißer, Quelle, Zeit und Link zum Original). Die Verortung erfolgt AUTOMATISCH: Länder- und Hauptstadt-/Großstadtnamen in Überschrift und Anreißer werden über ein Ortsverzeichnis erkannt, der Punkt liegt auf dem Mittelpunkt des zuerst genannten Landes – nicht am Ort des Geschehens. Fehlzuordnungen sind möglich; Meldungen ohne eindeutigen Länderbezug und Feeds mit Data-Mining-Vorbehalt erscheinen nicht auf der Karte.',
    en: 'Headlines of the last 48 hours from curated RSS feeds of established news organisations and institutions (headline, teaser, source, time and link to the original only). Locations are assigned AUTOMATICALLY: country and capital/major-city names in headline and teaser are matched against a gazetteer and the point is placed at the centre of the first country named – not at the scene of the event. Misassignments are possible; items without an unambiguous country reference and feeds that reserve text and data mining are not shown on the map.',
  },
  kind: 'points',
  dataset: 'rss.items',
  params: { topic: 'all', lang: 'all' },
  options: [
    { key: 'topic', de: 'Thema', en: 'Topic', type: 'select', param: true, default: 'all',
      choices: [{ v: 'all', de: 'alle', en: 'all' }, { v: 'world', de: 'Welt', en: 'World' }, { v: 'economy', de: 'Wirtschaft', en: 'Economy' }, { v: 'science', de: 'Wissenschaft', en: 'Science' },
        { v: 'germany', de: 'Deutschland', en: 'Germany' }, { v: 'institutions', de: 'Institutionen', en: 'Institutions' }] },
    { key: 'lang', de: 'Sprache', en: 'Language', type: 'select', param: true, default: 'all',
      choices: [{ v: 'all', de: 'alle', en: 'all' }, { v: 'de', de: 'Deutsch', en: 'German' }, { v: 'en', de: 'Englisch', en: 'English' }] },
  ],
  style: { shape: 'circle', size: 5, opacity: 0.9, color: { field: 'kind', map: KIND_COLOR, default: '#ffb020' }, label: { field: 'title', max: 34, maxKm: 6000 },
    fade: { field: 't', overMs: WINDOW_MS, min: 0.35 }, pulse: { field: 't', withinMs: 2 * 3600e3 } },
  legend: { type: 'classes', title: { de: 'Herkunft der Meldung (Ort automatisch zugeordnet)', en: 'Origin of the item (location assigned automatically)' },
    items: [{ color: KIND_COLOR.media, de: 'Nachrichtenanbieter', en: 'News organisation' }, { color: KIND_COLOR.institution, de: 'Institution (Pressemitteilung)', en: 'Institution (press release)' }] },
  fields: [
    { key: 'source', de: 'Quelle', en: 'Source', fmt: 'text' },
    { key: 't', de: 'Veröffentlicht', en: 'Published', fmt: 'datetime' },
    { key: 'summary', de: 'Anreißer (laut Feed)', en: 'Teaser (as supplied)', fmt: 'text' },
    { key: 'geoLabel', de: 'Verortung (automatisch)', en: 'Location (automatic)', fmt: 'text' },
    { key: 'geoPrecision', de: 'Genauigkeit der Verortung', en: 'Location precision', fmt: 'text' },
    { key: 'geoMethod', de: 'Verfahren der Verortung', en: 'Location method', fmt: 'text' },
    { key: 'lang', de: 'Sprache', en: 'Language', fmt: 'text' },
    { key: 'url', de: 'Link zum Original', en: 'Link to the original', fmt: 'url' },
  ],
  titleField: 'title', linkField: 'url', timeField: 't',
  defaultOn: false,
}];
