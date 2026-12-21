// DATA_SOURCE_REGISTRY — part 2: sources that were researched but are NOT (or not yet) wired in.
// Part 1 are the adapters in server/sources/ (their status is measured at runtime by the data hub).
// A candidate whose `id` matches a registered adapter is dropped automatically, so an entry never
// claims "not integrated" for something that is.
//
// access: planned      – keyless public access verified, adapter not written yet
//         registration – free registration / API key required → optional extension (see OWNER_ACTIONS.md)
//         link-only    – automated use not permitted or not offered → ATLAS only links to the source
//         licence      – data exists but its licence does not allow this use
//         paid         – commercial product, deliberately not used
//         blocked      – technically not usable when tested (unreachable, errors, or empty answers)
//         covered      – reachable, but not needed: the same data comes from an integrated (primary) source
//         terms        – reachable without a key, but its terms of use could not be verified → not wired in until they are
const C = (id, name, url, categories, access, note) => ({ id, name, url, categories, access, note });

export const CANDIDATE_SOURCES = [
  // ---- space & earth observation -------------------------------------------------------------------
  C('copernicus-dataspace', 'Copernicus Data Space Ecosystem (ESA) – Sentinel-Daten', 'https://dataspace.copernicus.eu/', ['space', 'environment'], 'registration', 'Kostenloses Konto + OAuth nötig. Sentinel-2 ist als wolkenfreies Mosaik über EOX (s2cloudless) eingebunden.'),
  C('eumetview', 'EUMETSAT EUMETView (Meteosat-Bilder, WMS)', 'https://view.eumetsat.int/', ['weather', 'space'], 'planned', 'Öffentlicher WMS; geostationäre Wolkenbilder sind bereits über NASA GIBS (GOES/Himawari) abgedeckt.'),
  C('spacetrack', 'Space-Track.org (18th/19th SDS)', 'https://www.space-track.org/', ['space'], 'registration', 'Konto und Nutzungsvereinbarung nötig. Bahnelemente kommen stattdessen über CelesTrak.'),
  C('cmems', 'Copernicus Marine Service', 'https://marine.copernicus.eu/', ['maritime', 'environment'], 'registration', 'Daten-API verlangt ein kostenloses Konto. Meeresoberflächentemperatur u. a. über NASA GIBS und Open-Meteo Marine.'),
  C('c3s', 'Copernicus Climate Change Service (CDS)', 'https://cds.climate.copernicus.eu/', ['environment', 'weather'], 'registration', 'API-Schlüssel nach kostenloser Registrierung. Klimareihen je Ort kommen über Open-Meteo (ERA5-Archiv).'),
  C('firms-api', 'NASA FIRMS Area-API', 'https://firms.modaps.eosdis.nasa.gov/api/', ['natural'], 'registration', 'MAP_KEY nötig. Eingebunden sind die schlüssellosen 24h/48h/7d-CSV-Dateien.'),
  // ---- aviation --------------------------------------------------------------------------------------
  C('adsblol', 'adsb.lol', 'https://api.adsb.lol/', ['aviation'], 'planned', 'Schlüssellos, aber 500 Anfragen/Tag je IP – als Ausweichquelle für adsb.fi vorgesehen.'),
  C('airplaneslive', 'airplanes.live', 'https://airplanes.live/', ['aviation'], 'registration', 'API verlangt inzwischen einen Schlüssel (HTTP 403 ohne X-API-Key).'),
  C('flightradar24', 'Flightradar24 / FlightAware', 'https://www.flightradar24.com/', ['aviation'], 'paid', 'Kommerzielle APIs – bewusst nicht verwendet.'),
  // ---- maritime ---------------------------------------------------------------------------------------
  C('gfw', 'Global Fishing Watch', 'https://globalfishingwatch.org/our-apis/', ['maritime', 'environment'], 'registration', 'Kostenloser API-Token (nicht-kommerziell) nötig.'),
  C('aisstream', 'AISStream.io', 'https://aisstream.io/', ['maritime'], 'registration', 'Kostenloser Schlüssel (Anmeldung über GitHub), WebSocket – optionaler weltweiter AIS-Strom.'),
  C('aishub', 'AISHub', 'https://www.aishub.net/', ['maritime'], 'registration', 'Zugang nur für Mitglieder, die selbst AIS-Daten einspeisen.'),
  C('marinetraffic', 'MarineTraffic / VesselFinder', 'https://www.marinetraffic.com/', ['maritime'], 'paid', 'Kommerziell – bewusst nicht verwendet. Weltweiter Schiffsverkehr daher nur als EMODnet-Dichtekarte und IMF-PortWatch-Zählung.'),
  C('nga-wpi', 'NGA World Port Index', 'https://msi.nga.mil/Publications/WPI', ['maritime'], 'blocked', 'Dienst antwortete beim Test am 20.12.2026 zweimal mit HTTP 503. Häfen kommen über IMF PortWatch und EMODnet.'),
  // ---- weather ----------------------------------------------------------------------------------------
  C('gfs', 'NOAA GFS (NOMADS) – globale Wetterfelder', 'https://nomads.ncep.noaa.gov/', ['weather'], 'planned', 'GRIB2-Dekodierung für Wind-/Druckfelder ist vorbereitet, aber noch nicht fertig.'),
  C('meteoalarm', 'MeteoAlarm (EUMETNET) – Wetterwarnungen Europa', 'https://www.meteoalarm.org/', ['weather'], 'planned', 'Atom/CAP-Feeds öffentlich; Adapter noch offen. Deutschland ist über den DWD abgedeckt.'),
  C('noaa-tsunami', 'NOAA Tsunami Warning Centers', 'https://www.tsunami.gov/', ['natural'], 'planned', 'Öffentliche Feeds; Adapter noch offen. Tsunami-Warnstufen kommen bislang über GDACS.'),
  // ---- economy ----------------------------------------------------------------------------------------
  C('oecd', 'OECD Data Explorer (SDMX)', 'https://data-explorer.oecd.org/', ['economy', 'realestate'], 'planned', 'Schlüssellose SDMX-API geprüft (u. a. Hauspreisindizes).'),
  C('eurostat', 'Eurostat', 'https://ec.europa.eu/eurostat/', ['economy', 'population'], 'planned', 'Schlüssellose API (JSON-stat/SDMX) geprüft.'),
  C('ecb-key-rates', 'Europäische Zentralbank – Leitzinsen (Data Portal)', 'https://data.ecb.europa.eu/', ['economy'], 'planned', 'Schlüssellose SDMX-API; die Euro-Referenzkurse daraus sind seit 21.12.2026 eingebunden, die Leitzinsen noch nicht.'),
  C('bis', 'Bank für Internationalen Zahlungsausgleich (BIS)', 'https://data.bis.org/', ['economy', 'realestate'], 'planned', 'Schlüssellose SDMX-API geprüft (Immobilienpreise, Leitzinsen).'),
  C('bundesbank', 'Deutsche Bundesbank – Zeitreihen', 'https://www.bundesbank.de/de/statistiken/zeitreihen-datenbanken', ['economy'], 'planned', 'Schlüssellose SDMX-API.'),
  C('frankfurter', 'Frankfurter (EZB-Referenzkurse)', 'https://frankfurter.dev/', ['economy'], 'covered', 'Schlüsselloser Spiegel der EZB-Referenzkurse. Nicht nötig: ATLAS ruft die Kurse seit 21.12.2026 direkt bei der EZB ab (Quelle „Europäische Zentralbank – Euro-Referenzkurse“).'),
  C('dbnomics', 'DBnomics', 'https://db.nomics.world/', ['economy'], 'planned', 'Schlüssellose Sammel-API für amtliche Statistikanbieter.'),
  C('comtrade', 'UN Comtrade', 'https://comtradeplus.un.org/', ['economy'], 'registration', 'Vorschau-API schlüssellos, aber stark begrenzt; volle API mit kostenlosem Schlüssel. Handelskennzahlen kommen über die Weltbank.'),
  C('wits', 'World Integrated Trade Solution (WITS)', 'https://wits.worldbank.org/', ['economy'], 'planned', 'Schlüssellose API für bilaterale Handelsströme.'),
  C('wto', 'WTO Timeseries API', 'https://apiportal.wto.org/', ['economy'], 'registration', 'Kostenloser API-Schlüssel nötig.'),
  C('fao', 'FAOSTAT', 'https://www.fao.org/faostat/', ['economy', 'environment'], 'planned', 'Schlüssellose Massendaten (CC BY 4.0).'),
  C('iea', 'Internationale Energieagentur (IEA)', 'https://www.iea.org/data-and-statistics', ['energy'], 'licence', 'Überwiegend kostenpflichtig bzw. eingeschränkte Lizenz. Energiekennzahlen kommen über OWID (Energy Institute, Ember).'),
  C('ember', 'Ember – Stromdaten', 'https://ember-energy.org/data/', ['energy'], 'planned', 'CSV-Downloads schlüssellos (CC BY 4.0); Kennzahlen bereits über OWID enthalten.'),
  C('destatis', 'Statistisches Bundesamt – GENESIS-Online', 'https://www-genesis.destatis.de/', ['economy', 'population'], 'registration', 'API verlangt Konto/Token. Deutsche Kennzahlen kommen über Weltbank/Eurostat-Reihen; Verweis im Dossier.'),
  C('unhcr', 'UNHCR Refugee Statistics', 'https://www.unhcr.org/refugee-statistics/', ['population', 'geopolitics'], 'planned', 'Schlüssellose API geprüft (Herkunfts-/Aufnahmeländer).'),
  C('worldpop', 'WorldPop', 'https://www.worldpop.org/', ['population'], 'planned', 'Offene Raster (CC BY 4.0), aber sehr große Dateien – Bevölkerungsdichte kommt bislang über NASA GIBS (GPW).'),
  C('ghsl', 'Global Human Settlement Layer (JRC)', 'https://human-settlement.emergency.copernicus.eu/', ['population'], 'planned', 'Offene Raster; Einbindung als Kachelebene noch offen.'),
  // ---- geopolitics / conflict ------------------------------------------------------------------------
  C('ucdp', 'Uppsala Conflict Data Program (UCDP)', 'https://ucdp.uu.se/apidocs/', ['geopolitics'], 'planned', 'Öffentliche API für dokumentierte Konfliktereignisse (jährliche und Kandidaten-Daten).'),
  C('acled', 'ACLED', 'https://acleddata.com/', ['geopolitics'], 'registration', 'Konto nötig, Lizenz schränkt Weitergabe ein – nicht eingebunden.'),
  // ---- energy / infrastructure -----------------------------------------------------------------------
  C('energycharts', 'Energy-Charts (Fraunhofer ISE)', 'https://api.energy-charts.info/', ['energy'], 'planned', 'Schlüssellose API (CC BY 4.0): Stromerzeugung, Preise, Grenzflüsse.'),
  C('entsoe', 'ENTSO-E Transparency Platform', 'https://transparency.entsoe.eu/', ['energy'], 'registration', 'Kostenloser Sicherheits-Token nach Registrierung.'),
  C('gem', 'Global Energy Monitor', 'https://globalenergymonitor.org/', ['energy'], 'planned', 'Kraftwerks-/Pipeline-Tracker (CC BY 4.0), Download über Formular – Einbindung offen.'),
  C('wri-powerplants', 'WRI Global Power Plant Database', 'https://datasets.wri.org/dataset/globalpowerplantdatabase', ['energy'], 'planned', 'CC BY 4.0, Stand 2021 (wird nicht mehr gepflegt) – nur als historischer Bestand sinnvoll.'),
  C('usgs-minerals', 'USGS Mineral Resources', 'https://mrdata.usgs.gov/', ['energy'], 'planned', 'Gemeinfreie Lagerstätten-/Bergbaudaten; Adapter offen.'),
  // ---- environment ------------------------------------------------------------------------------------
  C('openaq', 'OpenAQ', 'https://openaq.org/', ['environment'], 'registration', 'API v3 verlangt einen kostenlosen Schlüssel. Luftqualität kommt über UBA, sensor.community und CAMS (Open-Meteo).'),
  C('gfw-forest', 'Global Forest Watch', 'https://www.globalforestwatch.org/', ['environment'], 'registration', 'Daten-API mit Schlüssel. Waldbedeckung/-verlust als Kachelebenen über NASA GIBS.'),
  // ---- internet & digital ----------------------------------------------------------------------------
  C('peeringdb', 'PeeringDB', 'https://www.peeringdb.com/', ['digital'], 'planned', 'Schlüssellos mit Ratenbegrenzung: Internetknoten und Rechenzentren.'),
  C('ioda', 'IODA (Internet Outage Detection and Analysis)', 'https://ioda.inetintel.cc.gatech.edu/', ['digital'], 'planned', 'Schlüssellose API für Internetausfälle je Land.'),
  C('cloudflare-radar', 'Cloudflare Radar', 'https://radar.cloudflare.com/', ['digital'], 'registration', 'Kostenloser API-Token nötig.'),
  C('ripestat', 'RIPEstat', 'https://stat.ripe.net/', ['digital'], 'planned', 'Schlüssellose API für Routing-/Adressraumdaten.'),
  C('telegeography', 'TeleGeography Submarine Cable Map', 'https://www.submarinecablemap.com/', ['digital'], 'licence', 'Endpunkte erreichbar, Daten aber nicht offen lizenziert – nicht eingebunden. Seekabel europäischer Gewässer kommen über EMODnet.'),
  C('ookla', 'Ookla Open Data (Speedtest)', 'https://github.com/teamookla/ookla-open-data', ['digital'], 'planned', 'CC BY-NC-SA 4.0, sehr große Parquet-Dateien – Einbindung offen.'),
  // ---- news --------------------------------------------------------------------------------------------
  C('gdelt', 'GDELT Project', 'https://www.gdeltproject.org/', ['news'], 'planned', 'Schlüssellose DOC/GEO-API; Adapter in Arbeit.'),
  C('reliefweb', 'ReliefWeb (OCHA)', 'https://reliefweb.int/', ['news', 'natural'], 'planned', 'Öffentliche API (App-Name erforderlich); Adapter in Arbeit.'),
  C('wikipedia', 'Wikipedia / Wikimedia (aktuelle Ereignisse, Zusammenfassungen)', 'https://www.wikipedia.org/', ['news'], 'planned', 'Öffentliche API (CC BY-SA); Adapter in Arbeit.'),
  C('who', 'WHO Global Health Observatory / Disease Outbreak News', 'https://www.who.int/data/gho', ['news', 'population'], 'planned', 'Schlüssellose OData-API; Adapter in Arbeit.'),
  C('rss', 'Öffentliche RSS-Feeds von Nachrichtenanbietern', 'https://www.rssboard.org/rss-specification', ['news'], 'planned', 'Nur Titel, Kurztext und Link gemäß Feed; Adapter in Arbeit.'),
  // ---- public registers: Germany ----------------------------------------------------------------------
  C('handelsregister', 'Handelsregister (Registerportal der Länder)', 'https://www.handelsregister.de/', ['osint'], 'link-only', 'Automatisierte Abrufe sind laut Nutzungsordnung nicht zulässig – ATLAS verlinkt nur auf die Suche.'),
  C('unternehmensregister', 'Unternehmensregister', 'https://www.unternehmensregister.de/', ['osint'], 'link-only', 'Keine offene Programmierschnittstelle; nur direkter Quellenverweis.'),
  C('bundesanzeiger', 'Bundesanzeiger', 'https://www.bundesanzeiger.de/', ['osint'], 'link-only', 'Automatisierte Auslese ist untersagt bzw. durch CAPTCHA geschützt – nur direkter Quellenverweis.'),
  C('lobbyregister-de', 'Lobbyregister des Deutschen Bundestages', 'https://www.lobbyregister.bundestag.de/', ['osint', 'geopolitics'], 'planned', 'Öffentliche JSON-Schnittstelle geprüft; Adapter Teil der OSINT-Erweiterung.'),
  C('bundestag-dip', 'Bundestag DIP (Dokumentations- und Informationssystem)', 'https://dip.bundestag.de/', ['osint', 'geopolitics'], 'planned', 'API mit öffentlich dokumentiertem Schlüssel; Adapter Teil der OSINT-Erweiterung.'),
  C('abgeordnetenwatch', 'abgeordnetenwatch.de API v2', 'https://www.abgeordnetenwatch.de/api', ['osint', 'geopolitics'], 'planned', 'Schlüssellos, CC0; nur Mandate und öffentliche Funktionen.'),
  C('govdata', 'GovData – Datenportal für Deutschland', 'https://www.govdata.de/', ['osint'], 'planned', 'Schlüssellose CKAN-API (Katalogsuche).'),
  C('hamburg', 'Transparenzportal / Geoportal Hamburg (LGV)', 'https://transparenz.hamburg.de/', ['osint', 'realestate'], 'planned', 'Offene WFS/WMS/3D-Tiles (Datenlizenz Deutschland – Namensnennung 2.0); Adapter in Arbeit.'),
  C('schleswig-holstein', 'Open Data / GDI Schleswig-Holstein', 'https://opendata.schleswig-holstein.de/', ['osint', 'realestate'], 'planned', 'Offene WFS-Dienste; Adapter in Arbeit.'),
  C('boris-d', 'BORIS-D (Bodenrichtwerte der Länder)', 'https://www.bodenrichtwerte-boris.de/', ['realestate'], 'link-only', 'Länderweise unterschiedliche Lizenzen, kein einheitlicher offener Dienst – Verweis; Hamburg/SH werden über die Landesdienste geprüft.'),
  C('geoportal-de', 'Geoportal.de (GDI-DE)', 'https://www.geoportal.de/', ['osint'], 'link-only', 'Katalog/Viewer; die einzelnen Dienste werden direkt eingebunden.'),
  C('dpma', 'DPMAregister (Patente, Marken)', 'https://register.dpma.de/', ['osint'], 'link-only', 'Automatischer Zugang nur über das kostenpflichtige DPMAconnect – ATLAS verlinkt auf die Recherche.'),
  C('ddb', 'Deutsche Digitale Bibliothek', 'https://www.deutsche-digitale-bibliothek.de/', ['osint'], 'registration', 'API-Schlüssel nach kostenloser Registrierung.'),
  C('vergabe-de', 'Nationale Vergabeportale (service.bund.de, Länderportale)', 'https://www.service.bund.de/', ['osint'], 'link-only', 'Uneinheitlich, meist ohne offene API. EU-weite Vergaben über TED.'),
  C('boris-sh', 'BORIS-SH – Bodenrichtwerte Schleswig-Holstein', 'https://danord.gdi-sh.de/viewer/resources/apps/VBORIS/index.html?lang=de', ['realestate'], 'licence', 'Weiterverwendung nur mit schriftlicher Zustimmung (Nutzungsbedingungen des Dienstes) – ATLAS verlinkt nur.'),
  // ---- imagery / base maps checked 20.12.2026, not integrated ----------------------------------------
  C('carto-basemaps', 'CARTO Basemaps (Positron, Dark Matter)', 'https://carto.com/basemaps', ['base'], 'licence', 'Kacheln ohne Schlüssel lieferten bei der Prüfung am 20.12.2026 ein Wasserzeichen – nicht eingebunden.'),
  C('openrailwaymap', 'OpenRailwayMap', 'https://www.openrailwaymap.org/', ['base'], 'licence', 'Kachelserver antwortete am 20.12.2026 mit HTTP 403; Nutzungsbedingungen vor einer Einbindung prüfen.'),
  C('osm-fr-hot', 'OSM France – Humanitarian (HOT)', 'https://www.openstreetmap.fr/', ['base'], 'licence', 'Nutzungsbedingungen des Kachelservers von OSM France sprechen gegen eine Einbindung in Anwendungen (Prüfung 20.12.2026) – nicht eingebunden.'),
  C('wikimedia-maps', 'Wikimedia Maps', 'https://maps.wikimedia.org/', ['base'], 'blocked', 'Kacheln nur für Wikimedia-Projekte; Abruf antwortete mit HTTP 403.'),
  C('esa-worldcover', 'ESA WorldCover 10 m (Terrascope)', 'https://esa-worldcover.org/', ['environment'], 'blocked', 'WMTS von Terrascope aus der Cloud-Umgebung nicht prüfbar; erneut testen.'),
  C('gfw-treecover', 'Global Forest Watch – Baumverlust (Hansen)', 'https://www.globalforestwatch.org/', ['environment'], 'registration', 'Kacheln kodiert bzw. nur mit Schlüssel nutzbar.'),
  C('ghsl-wms', 'GHSL – offizieller WMS (GHS-POP, GHS-BUILT)', 'https://ghsl.jrc.ec.europa.eu/', ['population'], 'blocked', 'WMS antwortete am 20.12.2026 mit HTTP 404/500.'),
  C('commercial-imagery', 'Esri, Google, Bing, Mapbox (Luftbild/Karten)', 'https://www.esri.com/', ['base'], 'paid', 'Nur mit Schlüssel/Vertrag – nicht verwendet.'),
  // ---- public registers: international ----------------------------------------------------------------
  C('wikidata', 'Wikidata', 'https://www.wikidata.org/', ['osint'], 'planned', 'Schlüssellose API/SPARQL (CC0); Adapter Teil der OSINT-Erweiterung.'),
  C('gleif', 'GLEIF – Global LEI Index', 'https://www.gleif.org/', ['osint'], 'planned', 'Schlüssellose API (CC0): Rechtsträger, LEI, Mutter-/Tochterbeziehungen.'),
  C('opencorporates', 'OpenCorporates', 'https://opencorporates.com/', ['osint'], 'registration', 'API nur mit Schlüssel (Antrag nötig) – ATLAS verlinkt auf die Suche.'),
  C('companies-house', 'UK Companies House', 'https://developer.company-information.service.gov.uk/', ['osint'], 'registration', 'Kostenloser API-Schlüssel nötig.'),
  C('sec-edgar', 'SEC EDGAR', 'https://www.sec.gov/edgar', ['osint', 'economy'], 'registration', 'Schlüssellos, verlangt aber eine deklarierte Kontaktangabe im User-Agent – wird erst aktiv, wenn du in den Einstellungen eine Kontaktadresse einträgst.'),
  C('ted', 'TED – Tenders Electronic Daily (EU)', 'https://ted.europa.eu/', ['osint'], 'planned', 'Schlüssellose Such-API v3: EU-weite öffentliche Aufträge.'),
  C('eu-transparency', 'EU-Transparenzregister', 'https://transparency-register.europa.eu/', ['osint'], 'planned', 'Nur Massendownload (schlüssellos).'),
  C('eu-fts', 'EU Financial Transparency System', 'https://ec.europa.eu/budget/financial-transparency-system/', ['osint'], 'planned', 'Nur Massendownload (schlüssellos).'),
  C('data-europa', 'data.europa.eu', 'https://data.europa.eu/', ['osint'], 'planned', 'Schlüssellose Katalog-API.'),
  C('usaspending', 'USAspending.gov', 'https://www.usaspending.gov/', ['osint'], 'planned', 'Schlüssellose API für US-Bundesaufträge.'),
  C('openalex', 'OpenAlex', 'https://openalex.org/', ['osint'], 'planned', 'Schlüssellose API (CC0): Forschungseinrichtungen, Publikationen.'),
  C('crossref', 'Crossref', 'https://www.crossref.org/', ['osint'], 'planned', 'Schlüssellose API für Publikationsmetadaten.'),
  C('ror', 'Research Organization Registry (ROR)', 'https://ror.org/', ['osint'], 'planned', 'Schlüssellose API (CC0).'),
  C('osm', 'OpenStreetMap (Overpass, Nominatim)', 'https://www.openstreetmap.org/', ['base', 'osint'], 'planned', 'ODbL; Nutzungsregeln der öffentlichen Server (max. 1 Anfrage/s, Cache-Pflicht) – Adapter in Arbeit.'),
  C('geonames', 'GeoNames', 'https://www.geonames.org/', ['base'], 'registration', 'Webdienste verlangen einen Benutzernamen. Die offenen Städtedaten (CC BY 4.0) sind als Offline-Bestand gebündelt.'),
  // ---- live cameras (checked 21.12.2026; integrated: Singapore, Finland, Hong Kong, California) ----------------------
  C('tfl-jamcams', 'Transport for London – JamCams (Verkehrskameras London)', 'https://api-portal.tfl.gov.uk/', ['cams'], 'terms', 'Kameraliste ohne Schlüssel erreichbar (api.tfl.gov.uk/Place/Type/JamCam). Die Nutzungsbedingungen des TfL-Datendienstes ließen sich am 21.12.2026 nicht abrufen (HTTP 403 auf tfl.gov.uk) – erst nach ihrer Prüfung einbinden.'),
  C('nzta-cameras', 'NZTA Waka Kotahi – Verkehrskameras Neuseeland (trafficnz.info)', 'https://www.journeys.nzta.govt.nz/', ['cams'], 'terms', 'Kameraliste ohne Schlüssel erreichbar (trafficnz.info, REST v4, XML); eine Lizenz oder Nutzungsbedingungen für diese Schnittstelle waren am 21.12.2026 nicht auffindbar – erst nach Klärung einbinden.'),
  C('autobahn-webcams', 'Autobahn GmbH des Bundes – Webcams', 'https://autobahn.api.bund.dev/', ['cams'], 'blocked', 'Schnittstelle antwortet, lieferte am 21.12.2026 aber leere Kameralisten (A1, A3, A7, A9 und A99: {"webcam":[]}).'),
  C('ontario-511', 'Ontario 511 – Verkehrskameras (Kanada)', 'https://511on.ca/', ['cams'], 'registration', 'Kamera-API verlangt einen Schlüssel (ohne Schlüssel: „Invalid Key“).'),
  C('lta-datamall', 'LTA DataMall – Traffic Images (Singapur)', 'https://datamall.lta.gov.sg/', ['cams'], 'registration', 'AccountKey nach Anmeldung nötig; ohne Schlüssel antwortet die Schnittstelle nicht (HTTP 404/403). Eingebunden ist die schlüssellose Schnittstelle von data.gov.sg (derzeit nur 8 Kameras).'),
  C('windy-webcams', 'Windy Webcams API', 'https://api.windy.com/webcams', ['cams'], 'registration', 'Weltweites Webcam-Verzeichnis unterschiedlicher Betreiber, nicht nur Behörden. API nur mit Schlüssel (ohne: HTTP 403); im kostenlosen Tarif Bilder verkleinert, Bildadressen 15 min gültig, Verweis auf windy.com Pflicht.'),
];
