# DATA_SOURCES — DATA_SOURCE_REGISTRY

> Automatisch erzeugt am 2026-12-20 12:17 UTC aus dem laufenden ATLAS-Server (`node scripts/gen-layer-registry.mjs`).
> Teil 1 stammt aus den Quellenadaptern (`server/sources/*.mjs`), Teil 2 aus `server/core/registry.mjs`.

Dieselben Angaben stehen in der Anwendung unter **Datenquellen** – dort mit dem jeweils aktuellen Stand.

## Teil 1 — Eingebundene Quellen (28)

### adsb.fi Open Data

| | |
|---|---|
| Kennung | `adsbfi` |
| URL | https://github.com/adsbfi/opendata |
| Lizenz / Nutzungsbedingungen | adsb.fi Open Data: nur persönliche, nicht-kommerzielle Nutzung; Namensnennung mit Link auf https://adsb.fi Pflicht |
| Kategorien | Zivile Luftfahrt |
| Räumliche Auflösung | Umkreis ≤ 250 NM (463 km) um einen Punkt; Abdeckung hängt von freiwilligen Empfängern ab |
| Zeitliche Auflösung | Sekunden (Positionszeit je Flugzeug) |
| Aktualisierungsfrequenz | laufend; ATLAS fragt je Gebiet höchstens alle 10 s ab |
| Historische Verfügbarkeit | keine (nur aktueller Zustand) |
| API-Beschränkungen | 1 Anfrage/Sekunde, Radius ≤ 250 NM, keine kommerzielle Nutzung |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel bis hoch: Community-Empfängernetz, Lücken über Ozeanen und dünn besiedelten Gebieten; MLAT-Positionen ungenauer als ADS-B |
| Letzter erfolgreicher Abruf | 2026-12-20 12:02 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Flugzeuge im Umkreis eines Punktes (adsb.fi)<br>`adsbfi.area` | LIVE | 2026-12-20 12:02 UTC | – |

### CelesTrak (Dr. T.S. Kelso) — GP-Bahnelemente

| | |
|---|---|
| Kennung | `celestrak` |
| URL | https://celestrak.org/NORAD/elements/ |
| Lizenz / Nutzungsbedingungen | Frei nutzbar; Daten stammen vom 18th/19th Space Defense Squadron (space-track.org) |
| Kategorien | Weltraum |
| Räumliche Auflösung | Bahnelemente (global, Orbit) |
| Zeitliche Auflösung | Elementsätze, Positionen per SGP4 sekundengenau berechnet |
| Aktualisierungsfrequenz | alle 2 Stunden |
| Historische Verfügbarkeit | nur aktuelle Elemente |
| API-Beschränkungen | jede Gruppe höchstens alle 2 Stunden abrufen (sonst HTTP 403) |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch; Positionsgenauigkeit ~1 km bei frischen Elementen, nimmt mit Elementalter ab |
| Letzter erfolgreicher Abruf | 2026-12-20 11:57 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Satelliten-Bahnelemente<br>`celestrak.gp` | PERIODISCH AKTUALISIERT | 2026-12-20 11:57 UTC | – |

### Deutscher Wetterdienst (DWD) – amtliche Warnungen

| | |
|---|---|
| Kennung | `dwd` |
| URL | https://www.dwd.de/DE/wetter/warnungen_gemeinden/warnWetter_node.html |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 (Geodaten und Geodatendienste des DWD laut dwd.de „Rechtliche Hinweise"; Quellenvermerk „Deutscher Wetterdienst" – früher GeoNutzV); Gebietsgeometrien: © GeoBasis-DE / BKG (Daten modifiziert) |
| Kategorien | Wetter, Naturereignisse |
| Räumliche Auflösung | Gemeinden (zu Warngebieten vereinigt) bzw. Landkreise, Deutschland |
| Zeitliche Auflösung | Warnungen mit Beginn/Ende (Minuten) |
| Aktualisierungsfrequenz | laufend (bei Lageänderung, Dienst alle wenige Minuten aktualisiert) |
| Historische Verfügbarkeit | nur aktuell gültige Warnungen |
| API-Beschränkungen | keine dokumentierten; GeoServer maßvoll abfragen (hier höchstens alle 5 Minuten) |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Primärquelle) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:10 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Amtliche Wetterwarnungen Deutschland (DWD)<br>`dwd.warnings` | LIVE | 2026-12-20 12:10 UTC | – |

### EMODnet Human Activities – Meeresnutzung in Europa

| | |
|---|---|
| Kennung | `emodnet` |
| URL | https://emodnet.ec.europa.eu/en/human-activities |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 (je Datensatz in den Metadaten angegeben) |
| Kategorien | Schifffahrt & Handel, Energie & Rohstoffe, Internet & Digitales |
| Räumliche Auflösung | europäische Meere und angrenzende Gebiete; Vektordaten, Schiffsdichte im 1-km-Raster |
| Zeitliche Auflösung | Bestandsdaten; Schiffsdichte als Jahresmittel |
| Aktualisierungsfrequenz | jährlich je Datensatz (Revisionsdatum laut Metadaten) |
| Historische Verfügbarkeit | Schiffsdichte ab 2017; Hafenverkehr ab 1997 |
| API-Beschränkungen | keine veröffentlichten Ratenlimits; große Layer (bis 29 MB) werden höchstens wöchentlich geladen |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch für amtliche Teilquellen, aber uneinheitlich: Zusammenführung nationaler Datensätze mit unterschiedlicher Vollständigkeit |
| Letzter erfolgreicher Abruf | 2026-12-20 07:24 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Offshore-Windparks in Europa (Punkte)<br>`emodnet.windfarms` | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC | – |
| Offshore-Windparks in Europa (Flächen)<br>`emodnet.windfarms.areas` | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC | – |
| Seekabel in europäischen Gewässern (tatsächliche Trassen, nationale Datensätze)<br>`emodnet.cables` | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC | – |
| Offshore-Pipelines in europäischen Meeren<br>`emodnet.pipelines` | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC | – |
| Hauptseehäfen Europas mit Schiffs- und Güterverkehr (Eurostat über EMODnet)<br>`emodnet.ports` | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC | – |
| Schiffsverkehrsdichte: verfügbare Jahre (WMS-Zeitdimension)<br>`emodnet.density.times` | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC | – |

### EMSC – European-Mediterranean Seismological Centre (SeismicPortal)

| | |
|---|---|
| Kennung | `emsc` |
| URL | https://www.seismicportal.eu/ |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 (laut SeismicPortal, Seite des FDSN-Ereignisdienstes) |
| Kategorien | Naturereignisse |
| Räumliche Auflösung | weltweit, dichteste Abdeckung in Europa und im Mittelmeerraum |
| Zeitliche Auflösung | Einzelereignisse, wenige Minuten nach dem Beben; Werte werden nachträglich überarbeitet |
| Aktualisierungsfrequenz | laufend |
| Historische Verfügbarkeit | Katalog ab 1998 über denselben Dienst abfragbar (hier bis 30 Tage) |
| API-Beschränkungen | keine dokumentierten; hier höchstens 1 Abruf je 3 Minuten und Abfrage, höchstens 2000 Ereignisse je Abruf |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch; erste Meldungen sind automatische Lösungen und können sich ändern |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Erdbeben (EMSC, aktuell)<br>`emsc.quakes` | noch nicht abgerufen | – | – |

### Fintraffic Digitraffic – AIS-Schiffspositionen (Ostsee/Finnland)

| | |
|---|---|
| Kennung | `digitraffic-ais` |
| URL | https://www.digitraffic.fi/en/marine-traffic/ |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 |
| Kategorien | Schifffahrt & Handel |
| Räumliche Auflösung | Schiffspositionen im Empfangsbereich der finnischen AIS-Landstationen (Ostsee, Finnischer und Bottnischer Meerbusen, Saimaa) |
| Zeitliche Auflösung | Sekunden bis Minuten (AIS-Meldeintervall je Schiff) |
| Aktualisierungsfrequenz | laufend; Schnittstelle wird serverseitig 60 s zwischengespeichert |
| Historische Verfügbarkeit | Positionen der letzten Stunden (Parameter from/to); kein Archiv über diese Schnittstelle |
| API-Beschränkungen | Accept-Encoding: gzip Pflicht; ohne Digitraffic-User-Header 60 Anfragen/Minute je IP |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliches Empfängernetz); Ziel, Name und Schiffstyp sind Eigenangaben der Besatzung |
| Letzter erfolgreicher Abruf | 2026-12-20 12:03 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| AIS-Schiffsstammdaten (Digitraffic)<br>`digitraffic-ais.metadata` | VERZÖGERT | 2026-12-20 12:00 UTC | – |
| Schiffspositionen Ostsee/Finnland (AIS, letzte 60 Minuten)<br>`digitraffic-ais.vessels` | LIVE | 2026-12-20 12:03 UTC | – |

### GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder)

| | |
|---|---|
| Kennung | `gdacs-geo` |
| URL | https://www.gdacs.org/ |
| Lizenz / Nutzungsbedingungen | nicht geprüft – GDACS (Europäische Kommission JRC / UN OCHA) nennt freie Nutzung mit Quellenangabe; Sturmanalysen stammen von JTWC, NOAA und regionalen Wetterdiensten |
| Kategorien | Wetter, Naturereignisse |
| Räumliche Auflösung | weltweit (alle Ozeanbecken) |
| Zeitliche Auflösung | Stand der letzten von GDACS verarbeiteten Lagemeldung je Sturm (meist alle 6–12 h) |
| Aktualisierungsfrequenz | je Lagemeldung der Warnzentren, mit Verarbeitungsverzug bei GDACS |
| Historische Verfügbarkeit | Ereignisliste über frei wählbare Zeiträume; Geometrien hier nur für laufende Stürme |
| API-Beschränkungen | keine dokumentierten; hier 1 Listenabruf je 20 min und höchstens 8 Geometrieabrufe je Stunde, nacheinander |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel bis hoch – automatische Auswertung amtlicher Lagemeldungen; Windfelder und Kegel sind Modellrechnungen |
| Letzter erfolgreicher Abruf | 2026-12-20 12:16 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Tropische Wirbelstürme weltweit – Ereignisliste (GDACS)<br>`gdacs-geo.storms` | VERZÖGERT | 2026-12-20 12:16 UTC | – |
| Tropische Wirbelstürme – Geometriebündel laufender Stürme (GDACS, intern)<br>`gdacs-geo.geometry` | PROGNOSE | 2026-12-20 07:24 UTC | – |
| Tropische Wirbelstürme – bisherige Zugbahnen (GDACS)<br>`gdacs-geo.track.observed` | VERZÖGERT | 2026-12-20 12:01 UTC | – |
| Tropische Wirbelstürme – prognostizierte Zugbahnen (GDACS)<br>`gdacs-geo.track.forecast` | PROGNOSE | 2026-12-20 12:01 UTC | – |
| Tropische Wirbelstürme – Positionen entlang der Zugbahn (GDACS)<br>`gdacs-geo.trackpoints` | PROGNOSE | 2026-12-20 07:24 UTC | – |
| Tropische Wirbelstürme – Unsicherheitskegel und Windfelder (GDACS)<br>`gdacs-geo.areas` | PROGNOSE | 2026-12-20 12:01 UTC | – |

### GDACS (Global Disaster Alert and Coordination System)

| | |
|---|---|
| Kennung | `gdacs` |
| URL | https://www.gdacs.org/ |
| Lizenz / Nutzungsbedingungen | Frei nutzbar mit Quellenangabe (GDACS / EC-JRC, UN OCHA) |
| Kategorien | Naturereignisse |
| Räumliche Auflösung | Punkte (Ereigniszentren), global |
| Zeitliche Auflösung | Ereignisse / Episoden |
| Aktualisierungsfrequenz | laufend (Minuten bis Stunden) |
| Historische Verfügbarkeit | Archiv über Such-API |
| API-Beschränkungen | keine dokumentierten; moderat abfragen |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (automatisierte Alarmierung, Modellabschätzung der Betroffenheit) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:16 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Katastrophenalarme (GDACS)<br>`gdacs.events` | LIVE | 2026-12-20 12:16 UTC | – |

### IMF PortWatch – Meerengen und Häfen

| | |
|---|---|
| Kennung | `portwatch` |
| URL | https://portwatch.imf.org/ |
| Lizenz / Nutzungsbedingungen | Nutzungsbedingungen des IMF (imf.org/en/about/copyright-and-terms): Daten mit Quellenangabe nutzbar, kommerzielle Weiterverwendung nur mit Genehmigung, kein automatisierter Massenabruf; Anwendbarkeit auf PortWatch nicht abschließend geprüft |
| Kategorien | Schifffahrt & Handel, Wirtschaft |
| Räumliche Auflösung | 28 Meerengen/Kanäle und 2.071 Häfen weltweit (Punkte) |
| Zeitliche Auflösung | Tageswerte (UTC) |
| Aktualisierungsfrequenz | wöchentlich (dienstags), Rückstand etwa 1 Woche |
| Historische Verfügbarkeit | ab 01.01.2019 |
| API-Beschränkungen | ArcGIS-Abfragen: Meerengen-Tabelle ≤ 10.000 Zeilen, Hafen-Tabelle ≤ 1.000 Zeilen je Abfrage; kein Massenabruf |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel bis hoch: Zählungen aus AIS-Signalen; Ladungsmengen sind modellierte Schätzungen (keine amtliche Statistik) |
| Letzter erfolgreicher Abruf | 2026-12-20 07:27 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Meerengen und Kanäle: Schiffstransite (letzter Tageswert, 7-Tage-Mittel, Vergleiche)<br>`portwatch.chokepoints` | VERZÖGERT | 2026-12-20 07:27 UTC | – |
| Meerenge: Tageszeitreihe der Transite und Ladungsmenge<br>`portwatch.chokepoint.series` | noch nicht abgerufen | – | – |
| Häfen weltweit (PortWatch-Hafendatenbank)<br>`portwatch.ports` | PERIODISCH AKTUALISIERT | 2026-12-20 07:27 UTC | – |
| Hafen: Tageszeitreihe der Schiffsanläufe und Import-/Exportmengen<br>`portwatch.port.series` | noch nicht abgerufen | – | – |

### Launch Library 2 (The Space Devs)

| | |
|---|---|
| Kennung | `ll2` |
| URL | https://thespacedevs.com/llapi |
| Lizenz / Nutzungsbedingungen | nicht geprüft – kein formaler Lizenztext veröffentlicht; laut Anbieter „open to everyone, for free“ (15 Anfragen/Stunde ohne Schlüssel). Bilder: Lizenz je Bild (Feld imageLicense) |
| Kategorien | Weltraum |
| Räumliche Auflösung | Startrampen (Punkte), weltweit |
| Zeitliche Auflösung | Startzeit (NET) mit angegebener Genauigkeit (Sekunde bis Quartal) |
| Aktualisierungsfrequenz | laufend durch Freiwillige gepflegt; ATLAS ruft alle 30 Minuten ab |
| Historische Verfügbarkeit | Starts seit 1957 (hier: die letzten 40) |
| API-Beschränkungen | 15 Anfragen/Stunde je IP ohne Schlüssel |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel bis hoch: von Freiwilligen redaktionell gepflegt; Termine ändern sich häufig (NET = frühestmöglicher Zeitpunkt) |
| Letzter erfolgreicher Abruf | 2026-12-20 07:26 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Bevorstehende Raketenstarts (nächste 40)<br>`ll2.upcoming` | VERZÖGERT | 2026-12-20 07:26 UTC | – |
| Letzte Raketenstarts (letzte 40)<br>`ll2.previous` | VERZÖGERT | 2026-12-20 07:26 UTC | – |

### NASA DONKI – Weltraumwetter-Ereignisse (CCMC)

| | |
|---|---|
| Kennung | `donki` |
| URL | https://ccmc.gsfc.nasa.gov/tools/DONKI/ |
| Lizenz / Nutzungsbedingungen | Public domain (NASA, Werk der US-Regierung; Quellenangabe erbeten) |
| Kategorien | Weltraum |
| Räumliche Auflösung | keine Kartengeometrie (Ereignisse auf der Sonne bzw. im erdnahen Raum) |
| Zeitliche Auflösung | Einzelereignisse (Minute) |
| Aktualisierungsfrequenz | laufend durch diensthabende Analysten, meist innerhalb weniger Stunden nach dem Ereignis |
| Historische Verfügbarkeit | ab 2010; je Abfrage höchstens 60 Tage |
| API-Beschränkungen | höchstens 60 Tage je Abfrage; keine veröffentlichten Ratenlimits |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch für Ereigniskatalog; ausdrücklich vorläufige Forschungsprodukte, amtliche Vorhersagen stammen von NOAA SWPC |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Sonneneruptionen (Flares)<br>`donki.flares` | noch nicht abgerufen | – | – |
| Koronale Massenauswürfe (CME) mit Analyse<br>`donki.cme` | noch nicht abgerufen | – | – |
| Geomagnetische Stürme (DONKI-Katalog)<br>`donki.gst` | noch nicht abgerufen | – | – |
| Weltraumwetter-Benachrichtigungen (DONKI)<br>`donki.notifications` | noch nicht abgerufen | – | – |

### NASA EONET (Earth Observatory Natural Event Tracker)

| | |
|---|---|
| Kennung | `eonet` |
| URL | https://eonet.gsfc.nasa.gov/ |
| Lizenz / Nutzungsbedingungen | NASA Open Data (keine Einschränkungen, Quellenangabe erbeten) |
| Kategorien | Naturereignisse |
| Räumliche Auflösung | Punkte / Zugbahnen, global |
| Zeitliche Auflösung | Ereignisse mit Verlauf |
| Aktualisierungsfrequenz | mehrmals täglich |
| Historische Verfügbarkeit | ab 2015 (status=all) |
| API-Beschränkungen | keine dokumentierten; moderat abfragen |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (kuratiert aus IRWIN, GDACS, SIVolcano, JTWC u. a.) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:12 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Naturereignisse (EONET)<br>`eonet.events` | VERZÖGERT | 2026-12-20 12:12 UTC | – |

### NASA FIRMS (Fire Information for Resource Management System)

| | |
|---|---|
| Kennung | `firms` |
| URL | https://firms.modaps.eosdis.nasa.gov/active_fire/ |
| Lizenz / Nutzungsbedingungen | NASA Open Data (frei, Quellenangabe: NASA FIRMS / LANCE) |
| Kategorien | Naturereignisse, Umwelt |
| Räumliche Auflösung | MODIS 1 km, VIIRS 375 m (Pixelzentren) |
| Zeitliche Auflösung | Satellitenüberflüge (mehrmals täglich) |
| Aktualisierungsfrequenz | ca. alle 3 Stunden (NRT, Latenz ~3 h) |
| Historische Verfügbarkeit | Textdateien 24 h / 48 h / 7 Tage; Archiv nur mit MAP_KEY |
| API-Beschränkungen | globale Dateien bis ~10 MB; höchstens alle 30 Minuten laden |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch; thermische Anomalien ≠ bestätigte Brände (auch Gasfackeln, Vulkane, Industrie) |
| Letzter erfolgreicher Abruf | 2026-12-20 11:59 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Aktive Feuer / thermische Anomalien<br>`firms.fires` | VERZÖGERT | 2026-12-20 11:59 UTC | – |

### NASA GIBS – Global Imagery Browse Services

| | |
|---|---|
| Kennung | `gibs` |
| URL | https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api |
| Lizenz / Nutzungsbedingungen | NASA Open Data (freie und offene Nutzung, kein Schlüssel); Quellenangabe laut GIBS erbeten. Einzelprodukte mit Zusatzangaben (Copernicus Sentinel, JMA Himawari, CIESIN GPW, OpenStreetMap) siehe Ebenen |
| Kategorien | Basis & Referenz, Wetter, Umwelt, Naturereignisse, Schifffahrt & Handel, Bevölkerung |
| Räumliche Auflösung | global; Kachelraster EPSG:4326 mit 2 km bis 15,6 m je Pixel (TileMatrixSets 2km, 1km, 500m, 250m, 31.25m, 15.625m) |
| Zeitliche Auflösung | je Produkt: 10 Minuten (geostationär), 30 Minuten (IMERG), täglich, 5-/8-Tage, jährlich oder statisch |
| Aktualisierungsfrequenz | NRT-Tagesprodukte meist 3–5 Stunden nach dem Überflug, geostationäre Bilder etwa 30–60 Minuten verzögert |
| Historische Verfügbarkeit | je Produkt, teils ab 1992/2000; geostationäre Ebenen nur als rollierendes Archiv von einigen Monaten |
| API-Beschränkungen | keine festen Limits veröffentlicht; Kacheln werden vom Browser direkt geladen, der Server ruft nur Capabilities, DescribeDomains und Colormaps ab |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtlicher NASA-Dienst); einzelne Produkte enden mit ihren Missionen (Terra, Suomi NPP) |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| NASA GIBS – verfügbare Zeiträume der verwendeten Ebenen (aus den WMTS-Capabilities)<br>`gibs.layers` | noch nicht abgerufen | – | – |
| NASA GIBS – Bildfolge der letzten Zeitpunkte (geostationäre Satelliten, IMERG halbstündlich)<br>`gibs.geo.frames` | noch nicht abgerufen | – | – |
| NASA GIBS – Farbskala einer Ebene (aus der GIBS-Colormap-XML)<br>`gibs.legend` | noch nicht abgerufen | – | – |

### NASA/JPL – Boliden und erdnahe Vorbeiflüge (SSD/CNEOS)

| | |
|---|---|
| Kennung | `jpl` |
| URL | https://cneos.jpl.nasa.gov/ |
| Lizenz / Nutzungsbedingungen | Public domain (Werk der US-Regierung, NASA/JPL-Caltech; Quellenangabe erbeten) |
| Kategorien | Weltraum, Naturereignisse |
| Räumliche Auflösung | Boliden: Punkt des Helligkeitsmaximums (0,1° gerundet), weltweit; Vorbeiflüge: ohne Geometrie |
| Zeitliche Auflösung | Boliden: Einzelereignisse (Sekunde); Vorbeiflüge: Zeitpunkt der größten Annäherung (Minute) |
| Aktualisierungsfrequenz | Boliden: unregelmäßig, Tage bis Monate nach dem Ereignis; Vorbeiflüge: bei jeder Abfrage aus aktuellen Bahnlösungen berechnet |
| Historische Verfügbarkeit | Boliden ab 1988; Vorbeiflüge 1900–2200 abfragbar |
| API-Beschränkungen | keine veröffentlichten festen Grenzen; laut Doku höchstens eine Anfrage gleichzeitig |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (Primärquelle); Bolidenliste unvollständig (nur von US-Regierungssensoren gemeldete Ereignisse) |
| Letzter erfolgreicher Abruf | 2026-12-20 07:26 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Boliden (Feuerkugeln) mit gemeldeter Position<br>`jpl.fireballs` | HISTORISCH | 2026-12-20 07:26 UTC | – |
| Erdnahe Vorbeiflüge von Asteroiden und Kometen (nächste 60 Tage, bis 0,05 au)<br>`jpl.closeapproaches` | noch nicht abgerufen | – | – |

### NOAA National Hurricane Center (NHC)

| | |
|---|---|
| Kennung | `nhc` |
| URL | https://www.nhc.noaa.gov/ |
| Lizenz / Nutzungsbedingungen | Werk der US-Bundesregierung (NOAA/NWS) – gemeinfrei (public domain); Quellenangabe erbeten |
| Kategorien | Wetter, Naturereignisse |
| Räumliche Auflösung | Atlantik, östlicher und zentraler Nordpazifik |
| Zeitliche Auflösung | Stand der jeweils letzten Lagemeldung (Advisory) |
| Aktualisierungsfrequenz | alle 6 Stunden, bei Warnungen alle 3 Stunden |
| Historische Verfügbarkeit | keine (nur aktive Systeme) |
| API-Beschränkungen | keine dokumentierten; hier ein Abruf je 10 Minuten |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtlich) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:16 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Aktive tropische Wirbelstürme (NHC: Atlantik, Ost- und Zentralpazifik)<br>`nhc.storms` | PERIODISCH AKTUALISIERT | 2026-12-20 12:16 UTC | – |

### NOAA Space Weather Prediction Center (SWPC)

| | |
|---|---|
| Kennung | `swpc` |
| URL | https://www.swpc.noaa.gov/products-and-data |
| Lizenz / Nutzungsbedingungen | Public domain (NOAA) |
| Kategorien | Weltraum |
| Räumliche Auflösung | global / planetar; Aurora-Raster 1° |
| Zeitliche Auflösung | 1 Minute bis 3 Stunden |
| Aktualisierungsfrequenz | laufend (1–30 Minuten) |
| Historische Verfügbarkeit | Sonnenfleckenrelativzahl ab 1749; Echtzeitprodukte 1–7 Tage |
| API-Beschränkungen | keine dokumentierten |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Primärquelle) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:16 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Weltraumwetter – Lage<br>`swpc.summary` | LIVE | 2026-12-20 12:16 UTC | – |
| Planetarer Kp-Index (7 Tage + Vorhersage)<br>`swpc.kp` | LIVE | 2026-12-19 23:33 UTC | – |
| Polarlicht-Wahrscheinlichkeit (OVATION)<br>`swpc.aurora` | PROGNOSE | 2026-12-20 12:10 UTC | – |
| GOES Röntgenfluss (24 h)<br>`swpc.xray` | LIVE | 2026-12-19 23:33 UTC | – |
| Sonnenwind in Echtzeit (L1)<br>`swpc.solarwind` | LIVE | 2026-12-19 23:33 UTC | – |
| Weltraumwetter-Warnungen<br>`swpc.alerts` | LIVE | 2026-12-20 12:13 UTC | – |
| Sonnenfleckenrelativzahl (monatlich, ab 1749)<br>`swpc.sunspots` | HISTORISCH | 2026-12-19 23:33 UTC | – |

### Open-Meteo (Wettermodelle, CAMS-Luftqualität, Wellenmodelle, ERA5, GloFAS)

| | |
|---|---|
| Kennung | `openmeteo` |
| URL | https://open-meteo.com/en/docs |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 (Open-Meteo.com); kostenlose API nur für nicht-kommerzielle Nutzung (open-meteo.com/en/terms) |
| Kategorien | Wetter, Umwelt, Naturereignisse |
| Räumliche Auflösung | Modellgitter 1–25 km (Wetter, je nach Region), CAMS 11 km Europa / 45 km global, Wellenmodelle 5–50 km, ERA5 0,25°, GloFAS 0,05° |
| Zeitliche Auflösung | 15 Minuten bis 1 Stunde (Modellzeitschritte), Archiv täglich |
| Aktualisierungsfrequenz | Wettermodelle stündlich bis 6-stündlich, CAMS 1–2× täglich, ERA5 mit ca. 5 Tagen Verzug |
| Historische Verfügbarkeit | Vorhersage 7–16 Tage; ERA5-Archiv ab 1940 |
| API-Beschränkungen | Freie Nutzung: < 10.000 Aufrufe/Tag, 5.000/Stunde, 600/Minute, 300.000/Monat je IP (beobachtet: getrennte Zähler je API-Host). Gewichtete Zählung: jede Koordinate = 1 Aufruf, > 10 Variablen bzw. > 14 Tage zählen anteilig mehrfach. ATLAS-Planung: Städtewetter 250 Orte × max. 24/Tag = 6.000; Luftqualität Städte 250 × 8/Tag = 2.000; Seegang ca. 400 Punkte × 8/Tag = 3.200; Standortwetter ca. 3 je Abruf; Klimahistorie 1950–heute ca. 2.000 je neuem Ort (30 Tage Cache, Raster 0,25°). |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel bis hoch (Modellwerte amtlicher Wetterdienste, keine Messung; lokale Abweichungen möglich) |
| Letzter erfolgreicher Abruf | 2026-12-20 07:29 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Städtewetter weltweit (Modellwerte, aktuell)<br>`openmeteo.cities` | GESCHÄTZT | 2026-12-20 07:29 UTC | – |
| Standortwetter: aktuell, 48 Stunden, 7 Tage (Modell)<br>`openmeteo.point` | noch nicht abgerufen | – | – |
| Luftqualität in Städten (CAMS-Modell, aktuell)<br>`openmeteo.air.cities` | GESCHÄTZT | 2026-12-20 07:27 UTC | – |
| Luftqualität am Standort: aktuell + 48 Stunden (CAMS-Modell)<br>`openmeteo.air.point` | noch nicht abgerufen | – | – |
| Seegang auf Ozean-Punktgitter (Wellenmodelle, aktuell)<br>`openmeteo.marine.grid` | GESCHÄTZT | 2026-12-20 07:27 UTC | – |
| Klimahistorie am Standort: Jahresmitteltemperatur und Jahresniederschlag (ERA5)<br>`openmeteo.archive.point` | noch nicht abgerufen | – | – |
| Flussabfluss am Standort: 14 Tage zurück + 30 Tage Vorhersage (GloFAS)<br>`openmeteo.flood.point` | noch nicht abgerufen | – | – |
| Ortssuche (GeoNames über Open-Meteo)<br>`openmeteo.geocode` | noch nicht abgerufen | – | – |

### OpenSky Network – weltweite Flugzeugpositionen

| | |
|---|---|
| Kennung | `opensky` |
| URL | https://opensky-network.org/ |
| Lizenz / Nutzungsbedingungen | OpenSky Network Terms of Use: nur Forschung und nicht-kommerzielle Zwecke, Quellenangabe verlangt; kommerzielle Nutzung nur nach Vereinbarung (Angabe laut API-Dokumentation; der vollständige Lizenztext war aus der Testumgebung nicht abrufbar) |
| Kategorien | Zivile Luftfahrt |
| Räumliche Auflösung | weltweit, abhängig von freiwilligen ADS-B-Empfängern (Lücken über Ozeanen, Teilen Afrikas und Asiens) |
| Zeitliche Auflösung | Zustandsvektoren mit 10 s Auflösung (anonym) bzw. 5 s (angemeldet) |
| Aktualisierungsfrequenz | ATLAS: globaler Schnappschuss alle 15 Minuten, mit OAuth2-Zugang alle 2 Minuten |
| Historische Verfügbarkeit | anonym nur aktueller Zustand; angemeldet bis 1 Stunde zurück (hier nicht genutzt) |
| API-Beschränkungen | 400 Credits/Tag je IP anonym, 4.000 angemeldet; globaler Abruf = 4 Credits; HTTP 429 bei Erschöpfung |
| Authentifizierung | optional-key |
| Zuverlässigkeit | mittel bis hoch: Forschungsnetz aus Freiwilligen-Empfängern; keine MLAT-Positionen über die REST-Schnittstelle |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Weltweiter Flugverkehr (OpenSky-Schnappschuss)<br>`opensky.states` | noch nicht abgerufen | – | – |

### OurAirports – offene Flughafendatenbank

| | |
|---|---|
| Kennung | `ourairports` |
| URL | https://ourairports.com/data/ |
| Lizenz / Nutzungsbedingungen | Public Domain (laut ourairports.com/data: „released to the Public Domain, no guarantee of accuracy“) |
| Kategorien | Zivile Luftfahrt, Basis & Referenz |
| Räumliche Auflösung | Punkte (Flughafenbezugspunkt), weltweit |
| Zeitliche Auflösung | Stammdaten |
| Aktualisierungsfrequenz | täglich neu veröffentlicht (nächtlicher Export) |
| Historische Verfügbarkeit | nur aktueller Stand |
| API-Beschränkungen | statische Dateien auf GitHub Pages (airports.csv ≈ 13 MB); ATLAS lädt höchstens wöchentlich |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel bis hoch: von Freiwilligen gepflegt, ohne Gewähr; nicht für Navigation geeignet |
| Letzter erfolgreicher Abruf | 2026-12-20 07:27 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Flughäfen (OurAirports)<br>`ourairports.airports` | PERIODISCH AKTUALISIERT | 2026-12-20 07:27 UTC | – |

### PEGELONLINE – Wasserstraßen- und Schifffahrtsverwaltung des Bundes (WSV)

| | |
|---|---|
| Kennung | `pegelonline` |
| URL | https://www.pegelonline.wsv.de/ |
| Lizenz / Nutzungsbedingungen | DL-DE->Zero-2.0 (Datenlizenz Deutschland – Zero – Version 2.0) |
| Kategorien | Naturereignisse, Umwelt, Schifffahrt & Handel |
| Räumliche Auflösung | ca. 700 Pegel an Bundeswasserstraßen und Küste, Deutschland |
| Zeitliche Auflösung | 15 Minuten (einzelne Pegel 1–60 Minuten) |
| Aktualisierungsfrequenz | laufend (Minuten) |
| Historische Verfügbarkeit | 31 Tage über die REST-API |
| API-Beschränkungen | keine dokumentierten; Stationsliste (1,5 MB) hier höchstens alle 10 Minuten |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Messwerte, jedoch ungeprüfte Rohdaten) |
| Letzter erfolgreicher Abruf | 2026-12-20 07:42 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Wasserstände an Bundeswasserstraßen (PEGELONLINE)<br>`pegelonline.levels` | LIVE | 2026-12-20 07:42 UTC | – |

### RainViewer – Regenradar-Komposit

| | |
|---|---|
| Kennung | `rainviewer` |
| URL | https://www.rainviewer.com/api.html |
| Lizenz / Nutzungsbedingungen | RainViewer API Terms of Use: kostenlos nur für private und Bildungszwecke; Quellenangabe „Weather data by RainViewer" mit Link ist Pflicht |
| Kategorien | Wetter |
| Räumliche Auflösung | Radarkomposit aus über 1.200 Wetterradaren (Abdeckung nur wo Radare vorhanden); Kacheln bis Zoom 7 (ca. 1,2 km/Pixel am Äquator) |
| Zeitliche Auflösung | 10 Minuten |
| Aktualisierungsfrequenz | alle 10 Minuten |
| Historische Verfügbarkeit | nur die letzten 2 Stunden (13 Bilder); Nowcast und Satellitenbilder werden derzeit nicht mehr geliefert |
| API-Beschränkungen | keine festen Limits veröffentlicht; Anbieter verlangt Caching und maßvolle Abrufe (bei Missbrauch IP-Sperre) |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel (Drittanbieter-Komposit ohne Verfügbarkeitsgarantie; Radarartefakte und Abdeckungslücken möglich) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:14 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Regenradar – Bildfolge der letzten 2 Stunden<br>`rainviewer.frames` | LIVE | 2026-12-20 12:14 UTC | – |

### Sensor.Community – Feinstaub-Bürgermessnetz

| | |
|---|---|
| Kennung | `sensorcommunity` |
| URL | https://sensor.community/ |
| Lizenz / Nutzungsbedingungen | Open Data Commons Database Contents License (DbCL) v1.0 (laut Fußzeile von sensor.community: „DB Contents License“) |
| Kategorien | Umwelt |
| Räumliche Auflösung | weltweit, sehr dicht in Mitteleuropa (rund 9.000 Außensensoren) |
| Zeitliche Auflösung | Mittel der letzten 5 Minuten je Sensor |
| Aktualisierungsfrequenz | etwa alle 1–5 Minuten |
| Historische Verfügbarkeit | Archiv unter archive.sensor.community (hier nicht eingebunden) |
| API-Beschränkungen | keine festen Limits dokumentiert; große Datei (ca. 4–5 MB) – hier höchstens 1 Abruf je 10 Minuten |
| Authentifizierung | keine |
| Zuverlässigkeit | niedrig bis mittel – preiswerte, nicht geeichte Sensoren (meist SDS011); bei hoher Luftfeuchte und Nebel deutlich überhöhte Werte; nicht amtlich |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Feinstaub aus Bürgermessungen (Sensor.Community, Zellmittel)<br>`sensorcommunity.dust` | noch nicht abgerufen | – | – |

### Smithsonian Global Volcanism Program (GVP)

| | |
|---|---|
| Kennung | `gvp` |
| URL | https://volcano.si.edu/ |
| Lizenz / Nutzungsbedingungen | nicht geprüft – Nutzungsbedingungen der Smithsonian Institution (Seite war automatisiert nicht abrufbar, HTTP 403); GVP verlangt Zitierung „Global Volcanism Program, Smithsonian Institution" |
| Kategorien | Naturereignisse |
| Räumliche Auflösung | Punkte (Vulkane), global |
| Zeitliche Auflösung | Katalog: Holozän (letzte ca. 12.000 Jahre); Ausbrüche tagesgenau; Wochenbericht wöchentlich |
| Aktualisierungsfrequenz | Wochenbericht donnerstags; Ausbruchsliste und Katalog unregelmäßig (Wochen bis Monate) |
| Historische Verfügbarkeit | Ausbrüche ab 1960 über den WFS-Dienst, Katalog Holozän |
| API-Beschränkungen | keine dokumentierten; GeoServer-WFS maßvoll abfragen |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (wissenschaftliche Referenzdatenbank); Wochenbericht vorläufig und nicht vollständig |
| Letzter erfolgreicher Abruf | 2026-12-20 11:57 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Vulkane des Holozäns (GVP Volcanoes of the World)<br>`gvp.volcanoes` | PERIODISCH AKTUALISIERT | 2026-12-20 11:57 UTC | – |
| Laufende Vulkanausbrüche (GVP, „continuing eruptions")<br>`gvp.eruptions` | noch nicht abgerufen | – | – |
| Wöchentlicher Vulkanaktivitätsbericht (Smithsonian / USGS)<br>`gvp.weekly` | PERIODISCH AKTUALISIERT | 2026-12-20 07:25 UTC | – |

### Umweltbundesamt – Luftmessnetze der Länder und des UBA

| | |
|---|---|
| Kennung | `uba-air` |
| URL | https://www.umweltbundesamt.de/daten/luft/luftdaten |
| Lizenz / Nutzungsbedingungen | Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0, laut API-Spezifikation v4) |
| Kategorien | Umwelt |
| Räumliche Auflösung | ca. 400 Messstationen, Deutschland |
| Zeitliche Auflösung | Ein-Stunden-Mittelwerte |
| Aktualisierungsfrequenz | stündlich, Werte erscheinen mit ca. 1–2 Stunden Verzug |
| Historische Verfügbarkeit | über die API ab 2016 (hier nur der jeweils letzte Stundenwert) |
| API-Beschränkungen | keine dokumentierten; hier ein Abruf je 20 Minuten |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Messung), aktuelle Werte jedoch vorläufig und ungeprüft |
| Letzter erfolgreicher Abruf | 2026-12-20 07:27 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Luftmessstationen (Stammdaten, UBA)<br>`uba-air.stationlist` | PERIODISCH AKTUALISIERT | 2026-12-20 07:27 UTC | – |
| Luftqualität an Messstationen – letzter Stundenwert aller Schadstoffe (UBA)<br>`uba-air.hourly` | VERZÖGERT | 2026-12-20 07:27 UTC | – |
| Luftqualität an Messstationen nach Schadstoff (UBA)<br>`uba-air.stations` | VERZÖGERT | 2026-12-20 07:27 UTC | – |

### US National Weather Service (NOAA/NWS) – aktive Warnungen

| | |
|---|---|
| Kennung | `nws` |
| URL | https://www.weather.gov/documentation/services-web-api |
| Lizenz / Nutzungsbedingungen | Public domain (U.S. Government work, NOAA/NWS) |
| Kategorien | Wetter, Naturereignisse |
| Räumliche Auflösung | Warnpolygone bzw. Vorhersagezonen/Countys, USA mit Küstengewässern und Territorien |
| Zeitliche Auflösung | Warnungen mit Beginn/Ende (Minuten) |
| Aktualisierungsfrequenz | laufend (Minuten) |
| Historische Verfügbarkeit | nur aktive Meldungen |
| API-Beschränkungen | kein festes Limit veröffentlicht („angemessene Nutzung"); aussagekräftiger User-Agent verlangt; hier höchstens alle 3 Minuten |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Primärquelle) |
| Letzter erfolgreicher Abruf | 2026-12-20 07:32 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Aktive Wetterwarnungen USA (NWS)<br>`nws.alerts` | LIVE | 2026-12-20 07:32 UTC | – |

### USGS Earthquake Hazards Program

| | |
|---|---|
| Kennung | `usgs` |
| URL | https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php |
| Lizenz / Nutzungsbedingungen | Public domain (U.S. Geological Survey) |
| Kategorien | Naturereignisse |
| Räumliche Auflösung | Punktereignisse, global |
| Zeitliche Auflösung | Ereignisse (Sekunden) |
| Aktualisierungsfrequenz | Feeds jede Minute |
| Historische Verfügbarkeit | ab 1900 (FDSN Event Service, global vollständig ab ca. M5 seit den 1970ern) |
| API-Beschränkungen | Feeds: Abruf höchstens 1×/Minute sinnvoll; FDSN: max. 20.000 Ereignisse je Abfrage |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Primärquelle) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:16 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Erdbeben (aktuell)<br>`usgs.quakes` | LIVE | 2026-12-20 12:16 UTC | – |
| Erdbeben (historische Abfrage)<br>`usgs.quakes.query` | HISTORISCH | 2026-12-19 23:33 UTC | – |

### World Bank Open Data (WDI / WGI)

| | |
|---|---|
| Kennung | `worldbank` |
| URL | https://data.worldbank.org/ |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 |
| Kategorien | Wirtschaft, Bevölkerung, Energie & Rohstoffe, Umwelt, Internet & Digitales, Geopolitik |
| Räumliche Auflösung | Staaten (ca. 217 Volkswirtschaften) |
| Zeitliche Auflösung | jährlich |
| Aktualisierungsfrequenz | mehrmals jährlich (WDI-Revisionen) |
| Historische Verfügbarkeit | ab 1960 (je Indikator) |
| API-Beschränkungen | keine Schlüssel; große Abfragen seitenweise (per_page ≤ 20.000) |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Statistik, teils modellierte Schätzwerte – gekennzeichnet) |
| Letzter erfolgreicher Abruf | 2026-12-20 12:01 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Staatenliste (World Bank)<br>`wb.countries` | PERIODISCH AKTUALISIERT | 2026-12-19 23:33 UTC | – |
| Länderindikatoren (Zeitreihen)<br>`indicator.series` | PERIODISCH AKTUALISIERT | 2026-12-20 12:01 UTC | – |

## Teil 2 — Geprüfte, nicht (oder noch nicht) eingebundene Quellen (83)

Keine dieser Quellen liefert derzeit Daten in ATLAS. Die Spalte „Zugang" nennt den Grund.

| Quelle | Kategorien | Zugang | Anmerkung |
|---|---|---|---|
| [Copernicus Data Space Ecosystem (ESA) – Sentinel-Daten](https://dataspace.copernicus.eu/) | Weltraum, Umwelt | Registrierung/Schlüssel nötig (optional) | Kostenloses Konto + OAuth nötig. Sentinel-2 ist als wolkenfreies Mosaik über EOX (s2cloudless) eingebunden. |
| [EUMETSAT EUMETView (Meteosat-Bilder, WMS)](https://view.eumetsat.int/) | Wetter, Weltraum | geprüft, noch nicht eingebunden | Öffentlicher WMS; geostationäre Wolkenbilder sind bereits über NASA GIBS (GOES/Himawari) abgedeckt. |
| [Space-Track.org (18th/19th SDS)](https://www.space-track.org/) | Weltraum | Registrierung/Schlüssel nötig (optional) | Konto und Nutzungsvereinbarung nötig. Bahnelemente kommen stattdessen über CelesTrak. |
| [Copernicus Marine Service](https://marine.copernicus.eu/) | Schifffahrt & Handel, Umwelt | Registrierung/Schlüssel nötig (optional) | Daten-API verlangt ein kostenloses Konto. Meeresoberflächentemperatur u. a. über NASA GIBS und Open-Meteo Marine. |
| [Copernicus Climate Change Service (CDS)](https://cds.climate.copernicus.eu/) | Umwelt, Wetter | Registrierung/Schlüssel nötig (optional) | API-Schlüssel nach kostenloser Registrierung. Klimareihen je Ort kommen über Open-Meteo (ERA5-Archiv). |
| [NASA FIRMS Area-API](https://firms.modaps.eosdis.nasa.gov/api/) | Naturereignisse | Registrierung/Schlüssel nötig (optional) | MAP_KEY nötig. Eingebunden sind die schlüssellosen 24h/48h/7d-CSV-Dateien. |
| [adsb.lol](https://api.adsb.lol/) | Zivile Luftfahrt | geprüft, noch nicht eingebunden | Schlüssellos, aber 500 Anfragen/Tag je IP – als Ausweichquelle für adsb.fi vorgesehen. |
| [airplanes.live](https://airplanes.live/) | Zivile Luftfahrt | Registrierung/Schlüssel nötig (optional) | API verlangt inzwischen einen Schlüssel (HTTP 403 ohne X-API-Key). |
| [Flightradar24 / FlightAware](https://www.flightradar24.com/) | Zivile Luftfahrt | kostenpflichtig – nicht verwendet | Kommerzielle APIs – bewusst nicht verwendet. |
| [Global Fishing Watch](https://globalfishingwatch.org/our-apis/) | Schifffahrt & Handel, Umwelt | Registrierung/Schlüssel nötig (optional) | Kostenloser API-Token (nicht-kommerziell) nötig. |
| [AISStream.io](https://aisstream.io/) | Schifffahrt & Handel | Registrierung/Schlüssel nötig (optional) | Kostenloser Schlüssel (Anmeldung über GitHub), WebSocket – optionaler weltweiter AIS-Strom. |
| [AISHub](https://www.aishub.net/) | Schifffahrt & Handel | Registrierung/Schlüssel nötig (optional) | Zugang nur für Mitglieder, die selbst AIS-Daten einspeisen. |
| [MarineTraffic / VesselFinder](https://www.marinetraffic.com/) | Schifffahrt & Handel | kostenpflichtig – nicht verwendet | Kommerziell – bewusst nicht verwendet. Weltweiter Schiffsverkehr daher nur als EMODnet-Dichtekarte und IMF-PortWatch-Zählung. |
| [NGA World Port Index](https://msi.nga.mil/Publications/WPI) | Schifffahrt & Handel | technisch nicht erreichbar | Dienst antwortete beim Test am 20.12.2026 zweimal mit HTTP 503. Häfen kommen über IMF PortWatch und EMODnet. |
| [NOAA GFS (NOMADS) – globale Wetterfelder](https://nomads.ncep.noaa.gov/) | Wetter | geprüft, noch nicht eingebunden | GRIB2-Dekodierung für Wind-/Druckfelder ist vorbereitet, aber noch nicht fertig. |
| [MeteoAlarm (EUMETNET) – Wetterwarnungen Europa](https://www.meteoalarm.org/) | Wetter | geprüft, noch nicht eingebunden | Atom/CAP-Feeds öffentlich; Adapter noch offen. Deutschland ist über den DWD abgedeckt. |
| [NOAA Tsunami Warning Centers](https://www.tsunami.gov/) | Naturereignisse | geprüft, noch nicht eingebunden | Öffentliche Feeds; Adapter noch offen. Tsunami-Warnstufen kommen bislang über GDACS. |
| [OECD Data Explorer (SDMX)](https://data-explorer.oecd.org/) | Wirtschaft, Immobilien & Bauen | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API geprüft (u. a. Hauspreisindizes). |
| [Eurostat](https://ec.europa.eu/eurostat/) | Wirtschaft, Bevölkerung | geprüft, noch nicht eingebunden | Schlüssellose API (JSON-stat/SDMX) geprüft. |
| [Europäische Zentralbank – Data Portal](https://data.ecb.europa.eu/) | Wirtschaft | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API (Leitzinsen, Wechselkurse). |
| [Bank für Internationalen Zahlungsausgleich (BIS)](https://data.bis.org/) | Wirtschaft, Immobilien & Bauen | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API geprüft (Immobilienpreise, Leitzinsen). |
| [Deutsche Bundesbank – Zeitreihen](https://www.bundesbank.de/de/statistiken/zeitreihen-datenbanken) | Wirtschaft | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API. |
| [Frankfurter (EZB-Referenzkurse)](https://frankfurter.dev/) | Wirtschaft | geprüft, noch nicht eingebunden | Schlüssellos; tägliche EZB-Referenzkurse. |
| [DBnomics](https://db.nomics.world/) | Wirtschaft | geprüft, noch nicht eingebunden | Schlüssellose Sammel-API für amtliche Statistikanbieter. |
| [UN Comtrade](https://comtradeplus.un.org/) | Wirtschaft | Registrierung/Schlüssel nötig (optional) | Vorschau-API schlüssellos, aber stark begrenzt; volle API mit kostenlosem Schlüssel. Handelskennzahlen kommen über die Weltbank. |
| [World Integrated Trade Solution (WITS)](https://wits.worldbank.org/) | Wirtschaft | geprüft, noch nicht eingebunden | Schlüssellose API für bilaterale Handelsströme. |
| [WTO Timeseries API](https://apiportal.wto.org/) | Wirtschaft | Registrierung/Schlüssel nötig (optional) | Kostenloser API-Schlüssel nötig. |
| [FAOSTAT](https://www.fao.org/faostat/) | Wirtschaft, Umwelt | geprüft, noch nicht eingebunden | Schlüssellose Massendaten (CC BY 4.0). |
| [Internationale Energieagentur (IEA)](https://www.iea.org/data-and-statistics) | Energie & Rohstoffe | Lizenz erlaubt die Nutzung nicht | Überwiegend kostenpflichtig bzw. eingeschränkte Lizenz. Energiekennzahlen kommen über OWID (Energy Institute, Ember). |
| [Ember – Stromdaten](https://ember-energy.org/data/) | Energie & Rohstoffe | geprüft, noch nicht eingebunden | CSV-Downloads schlüssellos (CC BY 4.0); Kennzahlen bereits über OWID enthalten. |
| [Statistisches Bundesamt – GENESIS-Online](https://www-genesis.destatis.de/) | Wirtschaft, Bevölkerung | Registrierung/Schlüssel nötig (optional) | API verlangt Konto/Token. Deutsche Kennzahlen kommen über Weltbank/Eurostat-Reihen; Verweis im Dossier. |
| [UNHCR Refugee Statistics](https://www.unhcr.org/refugee-statistics/) | Bevölkerung, Geopolitik | geprüft, noch nicht eingebunden | Schlüssellose API geprüft (Herkunfts-/Aufnahmeländer). |
| [WorldPop](https://www.worldpop.org/) | Bevölkerung | geprüft, noch nicht eingebunden | Offene Raster (CC BY 4.0), aber sehr große Dateien – Bevölkerungsdichte kommt bislang über NASA GIBS (GPW). |
| [Global Human Settlement Layer (JRC)](https://human-settlement.emergency.copernicus.eu/) | Bevölkerung | geprüft, noch nicht eingebunden | Offene Raster; Einbindung als Kachelebene noch offen. |
| [Uppsala Conflict Data Program (UCDP)](https://ucdp.uu.se/apidocs/) | Geopolitik | geprüft, noch nicht eingebunden | Öffentliche API für dokumentierte Konfliktereignisse (jährliche und Kandidaten-Daten). |
| [ACLED](https://acleddata.com/) | Geopolitik | Registrierung/Schlüssel nötig (optional) | Konto nötig, Lizenz schränkt Weitergabe ein – nicht eingebunden. |
| [Energy-Charts (Fraunhofer ISE)](https://api.energy-charts.info/) | Energie & Rohstoffe | geprüft, noch nicht eingebunden | Schlüssellose API (CC BY 4.0): Stromerzeugung, Preise, Grenzflüsse. |
| [ENTSO-E Transparency Platform](https://transparency.entsoe.eu/) | Energie & Rohstoffe | Registrierung/Schlüssel nötig (optional) | Kostenloser Sicherheits-Token nach Registrierung. |
| [Global Energy Monitor](https://globalenergymonitor.org/) | Energie & Rohstoffe | geprüft, noch nicht eingebunden | Kraftwerks-/Pipeline-Tracker (CC BY 4.0), Download über Formular – Einbindung offen. |
| [WRI Global Power Plant Database](https://datasets.wri.org/dataset/globalpowerplantdatabase) | Energie & Rohstoffe | geprüft, noch nicht eingebunden | CC BY 4.0, Stand 2021 (wird nicht mehr gepflegt) – nur als historischer Bestand sinnvoll. |
| [USGS Mineral Resources](https://mrdata.usgs.gov/) | Energie & Rohstoffe | geprüft, noch nicht eingebunden | Gemeinfreie Lagerstätten-/Bergbaudaten; Adapter offen. |
| [OpenAQ](https://openaq.org/) | Umwelt | Registrierung/Schlüssel nötig (optional) | API v3 verlangt einen kostenlosen Schlüssel. Luftqualität kommt über UBA, sensor.community und CAMS (Open-Meteo). |
| [Global Forest Watch](https://www.globalforestwatch.org/) | Umwelt | Registrierung/Schlüssel nötig (optional) | Daten-API mit Schlüssel. Waldbedeckung/-verlust als Kachelebenen über NASA GIBS. |
| [PeeringDB](https://www.peeringdb.com/) | Internet & Digitales | geprüft, noch nicht eingebunden | Schlüssellos mit Ratenbegrenzung: Internetknoten und Rechenzentren. |
| [IODA (Internet Outage Detection and Analysis)](https://ioda.inetintel.cc.gatech.edu/) | Internet & Digitales | geprüft, noch nicht eingebunden | Schlüssellose API für Internetausfälle je Land. |
| [Cloudflare Radar](https://radar.cloudflare.com/) | Internet & Digitales | Registrierung/Schlüssel nötig (optional) | Kostenloser API-Token nötig. |
| [RIPEstat](https://stat.ripe.net/) | Internet & Digitales | geprüft, noch nicht eingebunden | Schlüssellose API für Routing-/Adressraumdaten. |
| [TeleGeography Submarine Cable Map](https://www.submarinecablemap.com/) | Internet & Digitales | Lizenz erlaubt die Nutzung nicht | Endpunkte erreichbar, Daten aber nicht offen lizenziert – nicht eingebunden. Seekabel europäischer Gewässer kommen über EMODnet. |
| [Ookla Open Data (Speedtest)](https://github.com/teamookla/ookla-open-data) | Internet & Digitales | geprüft, noch nicht eingebunden | CC BY-NC-SA 4.0, sehr große Parquet-Dateien – Einbindung offen. |
| [GDELT Project](https://www.gdeltproject.org/) | Nachrichten | geprüft, noch nicht eingebunden | Schlüssellose DOC/GEO-API; Adapter in Arbeit. |
| [ReliefWeb (OCHA)](https://reliefweb.int/) | Nachrichten, Naturereignisse | geprüft, noch nicht eingebunden | Öffentliche API (App-Name erforderlich); Adapter in Arbeit. |
| [Wikipedia / Wikimedia (aktuelle Ereignisse, Zusammenfassungen)](https://www.wikipedia.org/) | Nachrichten | geprüft, noch nicht eingebunden | Öffentliche API (CC BY-SA); Adapter in Arbeit. |
| [WHO Global Health Observatory / Disease Outbreak News](https://www.who.int/data/gho) | Nachrichten, Bevölkerung | geprüft, noch nicht eingebunden | Schlüssellose OData-API; Adapter in Arbeit. |
| [Öffentliche RSS-Feeds von Nachrichtenanbietern](https://www.rssboard.org/rss-specification) | Nachrichten | geprüft, noch nicht eingebunden | Nur Titel, Kurztext und Link gemäß Feed; Adapter in Arbeit. |
| [Handelsregister (Registerportal der Länder)](https://www.handelsregister.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Automatisierte Abrufe sind laut Nutzungsordnung nicht zulässig – ATLAS verlinkt nur auf die Suche. |
| [Unternehmensregister](https://www.unternehmensregister.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Keine offene Programmierschnittstelle; nur direkter Quellenverweis. |
| [Bundesanzeiger](https://www.bundesanzeiger.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Automatisierte Auslese ist untersagt bzw. durch CAPTCHA geschützt – nur direkter Quellenverweis. |
| [Lobbyregister des Deutschen Bundestages](https://www.lobbyregister.bundestag.de/) | Organisationen & Register, Geopolitik | geprüft, noch nicht eingebunden | Öffentliche JSON-Schnittstelle geprüft; Adapter Teil der OSINT-Erweiterung. |
| [Bundestag DIP (Dokumentations- und Informationssystem)](https://dip.bundestag.de/) | Organisationen & Register, Geopolitik | geprüft, noch nicht eingebunden | API mit öffentlich dokumentiertem Schlüssel; Adapter Teil der OSINT-Erweiterung. |
| [abgeordnetenwatch.de API v2](https://www.abgeordnetenwatch.de/api) | Organisationen & Register, Geopolitik | geprüft, noch nicht eingebunden | Schlüssellos, CC0; nur Mandate und öffentliche Funktionen. |
| [GovData – Datenportal für Deutschland](https://www.govdata.de/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose CKAN-API (Katalogsuche). |
| [Transparenzportal / Geoportal Hamburg (LGV)](https://transparenz.hamburg.de/) | Organisationen & Register, Immobilien & Bauen | geprüft, noch nicht eingebunden | Offene WFS/WMS/3D-Tiles (Datenlizenz Deutschland – Namensnennung 2.0); Adapter in Arbeit. |
| [Open Data / GDI Schleswig-Holstein](https://opendata.schleswig-holstein.de/) | Organisationen & Register, Immobilien & Bauen | geprüft, noch nicht eingebunden | Offene WFS-Dienste; Adapter in Arbeit. |
| [BORIS-D (Bodenrichtwerte der Länder)](https://www.bodenrichtwerte-boris.de/) | Immobilien & Bauen | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Länderweise unterschiedliche Lizenzen, kein einheitlicher offener Dienst – Verweis; Hamburg/SH werden über die Landesdienste geprüft. |
| [Geoportal.de (GDI-DE)](https://www.geoportal.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Katalog/Viewer; die einzelnen Dienste werden direkt eingebunden. |
| [DPMAregister (Patente, Marken)](https://register.dpma.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Automatischer Zugang nur über das kostenpflichtige DPMAconnect – ATLAS verlinkt auf die Recherche. |
| [Deutsche Digitale Bibliothek](https://www.deutsche-digitale-bibliothek.de/) | Organisationen & Register | Registrierung/Schlüssel nötig (optional) | API-Schlüssel nach kostenloser Registrierung. |
| [Nationale Vergabeportale (service.bund.de, Länderportale)](https://www.service.bund.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Uneinheitlich, meist ohne offene API. EU-weite Vergaben über TED. |
| [Wikidata](https://www.wikidata.org/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose API/SPARQL (CC0); Adapter Teil der OSINT-Erweiterung. |
| [GLEIF – Global LEI Index](https://www.gleif.org/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose API (CC0): Rechtsträger, LEI, Mutter-/Tochterbeziehungen. |
| [OpenCorporates](https://opencorporates.com/) | Organisationen & Register | Registrierung/Schlüssel nötig (optional) | API nur mit Schlüssel (Antrag nötig) – ATLAS verlinkt auf die Suche. |
| [UK Companies House](https://developer.company-information.service.gov.uk/) | Organisationen & Register | Registrierung/Schlüssel nötig (optional) | Kostenloser API-Schlüssel nötig. |
| [SEC EDGAR](https://www.sec.gov/edgar) | Organisationen & Register, Wirtschaft | Registrierung/Schlüssel nötig (optional) | Schlüssellos, verlangt aber eine deklarierte Kontaktangabe im User-Agent – wird erst aktiv, wenn du in den Einstellungen eine Kontaktadresse einträgst. |
| [TED – Tenders Electronic Daily (EU)](https://ted.europa.eu/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose Such-API v3: EU-weite öffentliche Aufträge. |
| [EU-Transparenzregister](https://transparency-register.europa.eu/) | Organisationen & Register | geprüft, noch nicht eingebunden | Nur Massendownload (schlüssellos). |
| [EU Financial Transparency System](https://ec.europa.eu/budget/financial-transparency-system/) | Organisationen & Register | geprüft, noch nicht eingebunden | Nur Massendownload (schlüssellos). |
| [data.europa.eu](https://data.europa.eu/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose Katalog-API. |
| [USAspending.gov](https://www.usaspending.gov/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose API für US-Bundesaufträge. |
| [OpenAlex](https://openalex.org/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose API (CC0): Forschungseinrichtungen, Publikationen. |
| [Crossref](https://www.crossref.org/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose API für Publikationsmetadaten. |
| [Research Organization Registry (ROR)](https://ror.org/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose API (CC0). |
| [OpenStreetMap (Overpass, Nominatim)](https://www.openstreetmap.org/) | Basis & Referenz, Organisationen & Register | geprüft, noch nicht eingebunden | ODbL; Nutzungsregeln der öffentlichen Server (max. 1 Anfrage/s, Cache-Pflicht) – Adapter in Arbeit. |
| [GeoNames](https://www.geonames.org/) | Basis & Referenz | Registrierung/Schlüssel nötig (optional) | Webdienste verlangen einen Benutzernamen. Die offenen Städtedaten (CC BY 4.0) sind als Offline-Bestand gebündelt. |

