# DATA_SOURCES — DATA_SOURCE_REGISTRY

> Automatisch erzeugt am 2026-12-21 18:33 UTC aus dem laufenden ATLAS-Server (`node scripts/gen-layer-registry.mjs`).
> Teil 1 stammt aus den Quellenadaptern (`server/sources/*.mjs`), Teil 2 aus den Recherche-Konnektoren (`server/osint/connectors/*.mjs`), Teil 3 aus `server/core/registry.mjs`.

Dieselben Angaben stehen in der Anwendung unter **Datenquellen** – dort mit dem jeweils aktuellen Stand.

## Teil 1 — Eingebundene Quellen (49)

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:33 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Flugzeuge im Umkreis eines Punktes (adsb.fi)<br>`adsbfi.area` | LIVE | 2026-12-21 18:33 UTC | – |

### ATLAS Event Engine (berechnet aus integrierten Quellen)

| | |
|---|---|
| Kennung | `atlas-events` |
| URL | /api/events |
| Lizenz / Nutzungsbedingungen | abgeleitet; es gelten die Lizenzen der jeweils genannten Quellen |
| Kategorien | Auffälligkeiten (Event Engine) |
| Räumliche Auflösung | Ort der stärksten Einzelbeobachtung; globale Befunde ohne Ort erscheinen nur in der Liste |
| Zeitliche Auflösung | je Detektor 20 Minuten bis 6 Stunden |
| Aktualisierungsfrequenz | laufend, solange der Server läuft |
| Historische Verfügbarkeit | 120 Tage (Liste) |
| API-Beschränkungen | keine |
| Authentifizierung | keine |
| Zuverlässigkeit | so gut wie die zugrunde liegenden Quellen; Methoden je Detektor dokumentiert |
| Letzter erfolgreicher Abruf | 2026-12-21 18:32 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Auffälligkeiten (Event Engine)<br>`atlas.anomalies` | PERIODISCH AKTUALISIERT | 2026-12-21 18:32 UTC | – |

### Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel)

| | |
|---|---|
| Kennung | `basemaps` |
| URL | https://wiki.openstreetmap.org/wiki/Raster_tile_providers |
| Lizenz / Nutzungsbedingungen | je Dienst verschieden – siehe Ebenenbeschreibung und Quellenvermerk (u. a. ODbL, CC BY 4.0, CC BY-SA, CC BY-NC-SA 4.0, dl-de/by-2-0, EUMETSAT-Nutzungsbedingungen, US-Gemeinfreiheit) |
| Kategorien | Basis & Referenz, Schifffahrt & Handel, Wetter, Immobilien & Bauen, Umwelt, Bevölkerung |
| Räumliche Auflösung | global (OSM, EOX, TopPlusOpen, GEBCO, EUMETSAT/NOAA-Satellitenbilder) bzw. regional: Deutschland, Hamburg, Schleswig-Holstein, europäische Meere, USA (Radar) |
| Zeitliche Auflösung | Karten laufend bis jährlich aktualisiert; Satellitenbilder 5 Minuten bis 3 Stunden; Luftbilder jahrgangsweise |
| Aktualisierungsfrequenz | je Dienst (siehe Ebenen) |
| Historische Verfügbarkeit | Hamburg-Luftbilder ab 2001 (lückenhaft), EOX-Mosaike 2016–2025, EUMETSAT-Bilder ab 2020/2024 |
| API-Beschränkungen | freiwillige Community-Dienste (OpenStreetMap, OpenTopoMap, OpenSeaMap): kein Massenabruf, kein Vorausladen, Zwischenspeichern laut HTTP-Headern; Behördendienste ohne veröffentlichte Limits |
| Authentifizierung | keine |
| Zuverlässigkeit | gemischt: Behördendienste hoch; Community-Kachelserver ohne Verfügbarkeitszusage (Zugang kann jederzeit eingeschränkt werden) |
| Letzter erfolgreicher Abruf | 2026-12-21 18:10 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Verfügbare Zeiträume der zeitabhängigen WMS-Ebenen (Hamburg-Luftbilder, EUMETSAT, NOAA nowCOAST)<br>`basemaps.times` | VERZÖGERT | 2026-12-21 17:57 UTC | – |
| Bildfolge der letzten Zeitpunkte einer WMS-Satellitenebene (EUMETSAT, NOAA nowCOAST)<br>`basemaps.frames` | VERZÖGERT | 2026-12-21 18:10 UTC | – |

### Caltrans – Verkehrskameras (CCTV) des kalifornischen Verkehrsministeriums

| | |
|---|---|
| Kennung | `caltrans-cctv` |
| URL | https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm |
| Lizenz / Nutzungsbedingungen | gemeinfrei laut Caltrans Conditions of Use („considered in the public domain“); Nutzung der CWWP2-Daten kostenfrei |
| Kategorien | Live-Kameras (Behörden) |
| Räumliche Auflösung | Kalifornien: Kameras am staatlichen Highway-Netz in allen 12 Caltrans-Distrikten |
| Zeitliche Auflösung | Standbild je Kamera (Bildwechsel laut Liste meist alle 1–5 Minuten); viele Kameras zusätzlich als Live-Videostrom (HLS) |
| Aktualisierungsfrequenz | Kameralisten „as necessary“ (laut Caltrans), von ATLAS alle 6 Stunden gelesen; Bild und Video beim Öffnen |
| Historische Verfügbarkeit | Caltrans: „video footage and still images are neither retained nor archived“ – ATLAS speichert ebenfalls nichts |
| API-Beschränkungen | keine Schlüsselpflicht; Videoströme erlauben Abruf aus dem Browser (CORS) |
| Authentifizierung | keine |
| Zuverlässigkeit | amtlich (Caltrans); Kameras außer Betrieb werden in der Liste markiert und nicht gezeigt |
| Letzter erfolgreicher Abruf | 2026-12-21 15:48 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Verkehrskameras Kalifornien: Verzeichnis<br>`caltrans-cctv.list` | LIVE | 2026-12-21 15:48 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:22 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Satelliten-Bahnelemente<br>`celestrak.gp` | PERIODISCH AKTUALISIERT | 2026-12-21 18:22 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:32 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Amtliche Wetterwarnungen Deutschland (DWD)<br>`dwd.warnings` | LIVE | 2026-12-21 18:32 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:08 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Erdbeben (EMSC, aktuell)<br>`emsc.quakes` | LIVE | 2026-12-21 18:08 UTC | – |

### Energy-Charts (Fraunhofer ISE)

| | |
|---|---|
| Kennung | `energycharts` |
| URL | https://www.energy-charts.info/ |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 |
| Kategorien | Energie & Rohstoffe |
| Räumliche Auflösung | 36 europäische Länder (öffentliche Netto-Stromerzeugung, ohne industrielle Eigenerzeugung); das Vereinigte Königreich fehlt, weil die Quelle dafür nur Teilwerte liefert |
| Zeitliche Auflösung | 15 oder 60 Minuten je Land; Verzögerung meist rund 2 Stunden |
| Aktualisierungsfrequenz | laufend; ATLAS fragt jedes Land höchstens einmal je Stunde ab, solange eine Strom-Ebene gezeigt wird |
| Historische Verfügbarkeit | Quelle ab 2015 (je Land verschieden); ATLAS lädt die letzten 24 Stunden |
| API-Beschränkungen | je Client-IP und Endpunkt 2 Abrufe pro Minute (kurzzeitig 4), bei HTTP 429 gilt Retry-After; ATLAS startet höchstens einen Abruf je 31 s (ein Land je Abruf) – eine vollständige erste Runde dauert rund 20 Minuten (gemessen 21.12.2026: 19 min) |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (Fraunhofer ISE; Grundlage sind Daten der Übertragungsnetzbetreiber, der ENTSO-E-Transparenzplattform und der Strombörsen; Nachkorrekturen möglich). Das jeweils letzte Intervall kann noch unvollständig sein; eine Last von genau 0 MW (so füllt die Quelle ein noch offenes Intervall) wertet ATLAS samt Residuallast und Anteil an der Last als fehlend |
| Letzter erfolgreicher Abruf | 2026-12-21 18:27 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Strommix Europa: Erzeugung je Energieträger, Last und Anteil Erneuerbarer (letzte 24 h)<br>`power.europe` | VERZÖGERT | 2026-12-21 18:27 UTC | – |

### Europäische Zentralbank – Euro-Referenzkurse

| | |
|---|---|
| Kennung | `ecb` |
| URL | https://data.ecb.europa.eu/data/datasets/EXR |
| Lizenz / Nutzungsbedingungen | frei mit Quellenangabe (Nutzungsrichtlinie für ESZB-Statistiken: „may be reused free of charge on the condition that the source is quoted“) |
| Kategorien | Wirtschaft |
| Räumliche Auflösung | rund 30 Währungen gegenüber dem Euro (je Währung das ausgebende Land) |
| Zeitliche Auflösung | täglich an TARGET-Geschäftstagen (Kurse von 14:15 MEZ/MESZ) |
| Aktualisierungsfrequenz | an Geschäftstagen gegen 16:00 MEZ/MESZ |
| Historische Verfügbarkeit | ab 4. Januar 1999; geladen werden die letzten 26 bis 27 Monate |
| API-Beschränkungen | keine Schlüssel; eine Abfrage für alle Währungen (rund 1,3 MB CSV); eine neue Abfrage dauerte bis knapp 3 Minuten, eine wiederholte unter 1 s |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Referenzkurse; laut EZB nur zur Information, keine Handelskurse) |
| Letzter erfolgreicher Abruf | 2026-12-21 17:08 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Euro-Referenzkurse (Tagesreihen)<br>`ecb.fx` | PERIODISCH AKTUALISIERT | 2026-12-21 16:27 UTC | – |
| Euro-Referenzkurse (jüngster Stand je Währung)<br>`ecb.fx.latest` | PERIODISCH AKTUALISIERT | 2026-12-21 17:08 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:03 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| AIS-Schiffsstammdaten (Digitraffic)<br>`digitraffic-ais.metadata` | VERZÖGERT | 2026-12-21 18:01 UTC | – |
| Schiffspositionen Ostsee/Finnland (AIS, letzte 60 Minuten)<br>`digitraffic-ais.vessels` | LIVE | 2026-12-21 18:03 UTC | – |

### Fintraffic Digitraffic – Straßenwetterkameras (Finnland)

| | |
|---|---|
| Kennung | `fintraffic-weathercams` |
| URL | https://www.digitraffic.fi/en/road-traffic/ |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 |
| Kategorien | Live-Kameras (Behörden), Wetter |
| Räumliche Auflösung | Finnisches Straßennetz: rund 800 Kamerastandorte mit zusammen über 2 000 Blickrichtungen |
| Zeitliche Auflösung | Standbild je Blickrichtung etwa alle 10 Minuten, mit Aufnahmezeit (measuredTime) |
| Aktualisierungsfrequenz | Standortliste zweimal täglich (laut Fintraffic); Aufnahmezeiten alle 2 Minuten; Bild beim Öffnen |
| Historische Verfügbarkeit | Fintraffic bietet Bilder der letzten 24 Stunden an – von ATLAS nicht genutzt, kein Bildarchiv |
| API-Beschränkungen | Accept-Encoding: gzip Pflicht; Kennung über Digitraffic-User-Kopfzeile |
| Authentifizierung | keine |
| Zuverlässigkeit | amtlich (Fintraffic); Kameras mit Wartungszustand werden von der Quelle markiert |
| Letzter erfolgreicher Abruf | 2026-12-21 18:04 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Straßenwetterkameras Finnland: Standorte<br>`fintraffic-weathercams.stations` | PERIODISCH AKTUALISIERT | 2026-12-21 15:48 UTC | – |
| Straßenwetterkameras Finnland: Aufnahmezeiten<br>`fintraffic-weathercams.list` | VERZÖGERT | 2026-12-21 18:04 UTC | – |

### Freie und Hansestadt Hamburg – Geodaten (LGV, Urban Data Platform)

| | |
|---|---|
| Kennung | `hamburg` |
| URL | https://api.hamburg.de/datasets/v1 |
| Lizenz / Nutzungsbedingungen | Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0) |
| Kategorien | Immobilien & Bauen |
| Räumliche Auflösung | Hamburg; Einzelgebäude, Bodenrichtwertzonen, Denkmalflächen, Plangebiete |
| Zeitliche Auflösung | Kataster und Fachdaten laufend fortgeführt; Bodenrichtwerte je Jahrgang (Stichtag 01.01., bis Jahrgang 2020 31.12.) |
| Aktualisierungsfrequenz | ALKIS, Denkmalkartierung, Bebauungspläne: laufend; Bodenrichtwerte: jährlich |
| Historische Verfügbarkeit | Bodenrichtwerte zoniert je Jahrgang (Dienst liefert alle vorhandenen Jahrgänge); übrige Daten nur aktueller Stand |
| API-Beschränkungen | keine veröffentlichten Abruflimits; ATLAS fragt nur kleine Ausschnitte ab (Gebäude ≤ 1,1 km², Zonen/Denkmäler/Pläne ≤ 9,5 km²) |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Daten) |
| Letzter erfolgreicher Abruf | 2026-12-21 17:18 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Hamburg: Gebäude aus dem Liegenschaftskataster (ALKIS vereinfacht)<br>`hh.buildings` | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC | – |
| Hamburg: vorhandene Jahrgänge der zonierten Bodenrichtwerte<br>`hh.landvalues.years` | PERIODISCH AKTUALISIERT | 2026-12-20 20:26 UTC | – |
| Hamburg: Bodenrichtwertzonen mit Wert je Nutzungsart<br>`hh.landvalues` | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC | – |
| Hamburg: Bodenrichtwerte der Zone an einem Punkt (alle Nutzungsarten, Zeitreihe der Jahrgänge)<br>`hh.landvalue.point` | PERIODISCH AKTUALISIERT | 2026-12-20 20:37 UTC | – |
| Hamburg: Denkmalkartierung (Baudenkmäler, Ensembles, Gartendenkmäler)<br>`hh.monuments` | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC | – |
| Hamburg: Bebauungspläne (festgestellt und im Verfahren)<br>`hh.bplans` | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC | – |
| Hamburg: Suche im Transparenzportal (Datensätze und Dokumente)<br>`hh.search` | noch nicht abgerufen | – | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:02 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Tropische Wirbelstürme weltweit – Ereignisliste (GDACS)<br>`gdacs-geo.storms` | VERZÖGERT | 2026-12-21 18:02 UTC | – |
| Tropische Wirbelstürme – Geometriebündel laufender Stürme (GDACS, intern)<br>`gdacs-geo.geometry` | PROGNOSE | 2026-12-21 17:10 UTC | – |
| Tropische Wirbelstürme – bisherige Zugbahnen (GDACS)<br>`gdacs-geo.track.observed` | VERZÖGERT | 2026-12-21 18:02 UTC | – |
| Tropische Wirbelstürme – prognostizierte Zugbahnen (GDACS)<br>`gdacs-geo.track.forecast` | PROGNOSE | 2026-12-21 18:02 UTC | – |
| Tropische Wirbelstürme – Positionen entlang der Zugbahn (GDACS)<br>`gdacs-geo.trackpoints` | PROGNOSE | 2026-12-21 18:02 UTC | – |
| Tropische Wirbelstürme – Unsicherheitskegel und Windfelder (GDACS)<br>`gdacs-geo.areas` | PROGNOSE | 2026-12-21 18:02 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:30 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Katastrophenalarme (GDACS)<br>`gdacs.events` | LIVE | 2026-12-21 18:30 UTC | – |

### GDELT Project

| | |
|---|---|
| Kennung | `gdelt` |
| URL | https://www.gdeltproject.org/ |
| Lizenz / Nutzungsbedingungen | frei nutzbar ohne Gebühr für jeden Zweck; Bedingung: Nennung „GDELT Project“ mit Link auf gdeltproject.org |
| Kategorien | Nachrichten |
| Räumliche Auflösung | global; Orte automatisch aus Nachrichtentexten abgeleitet (Land, Region oder Ort) |
| Zeitliche Auflösung | 15 Minuten |
| Aktualisierungsfrequenz | alle 15 Minuten |
| Historische Verfügbarkeit | Ereignisdatei: jeweils nur die neueste 15-Minuten-Datei; DOC-API: letzte 24 Stunden bis 7 Tage |
| API-Beschränkungen | DOC-API: höchstens 1 Anfrage alle 5 Sekunden (HTTP 429 bei Überschreitung); Antworten werden 15 Minuten zwischengespeichert |
| Authentifizierung | keine |
| Zuverlässigkeit | gering bis mittel: vollautomatische Kodierung, nicht redaktionell geprüft; Verortung und Zuordnung fehleranfällig |
| Letzter erfolgreicher Abruf | 2026-12-21 18:03 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| GDELT: Artikel zu einem Suchbegriff<br>`gdelt.articles` | noch nicht abgerufen | – | – |
| GDELT: Berichtsmenge zu einem Suchbegriff (Zeitreihe)<br>`gdelt.timeline` | noch nicht abgerufen | – | – |
| GDELT: neueste 15-Minuten-Ereignisdatei (je Land und verortete Ereignisse)<br>`gdelt.events.latest` | GESCHÄTZT | 2026-12-21 18:03 UTC | – |

### Geländehöhen-Kacheln (Terrarium, Mapterhorn) – nur dokumentiert, keine Ebene

| | |
|---|---|
| Kennung | `terrain` |
| URL | https://registry.opendata.aws/terrain-tiles/ |
| Lizenz / Nutzungsbedingungen | Terrarium (Mapzen/Tilezen „Terrain Tiles" im AWS Open Data Registry): offene Daten verschiedener Urheber, Namensnennung laut Liste erforderlich. Mapterhorn: offene Höhendaten verschiedener Urheber laut Attributionsliste |
| Kategorien | Basis & Referenz |
| Räumliche Auflösung | global; Terrarium https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png (Web Mercator, Zoom 0–15, PNG 256 px); Mapterhorn https://tiles.mapterhorn.com/{z}/{x}/{y}.webp (Web Mercator, WebP 512 px) |
| Zeitliche Auflösung | statisch (Höhenmodell) |
| Aktualisierungsfrequenz | unregelmäßig |
| Historische Verfügbarkeit | keine |
| API-Beschränkungen | keine veröffentlichten Limits; beide Dienste antworten mit Access-Control-Allow-Origin: * (geprüft 2026-12-20, je eine Kachel Zoom 12 über Hamburg: HTTP 200) |
| Authentifizierung | keine |
| Zuverlässigkeit | Terrarium: hoch (AWS Open Data); Mapterhorn: junges Community-Projekt ohne Verfügbarkeitszusage |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

### GFZ Helmholtz-Zentrum für Geoforschung – geomagnetischer Kp-Index seit 1932

| | |
|---|---|
| Kennung | `gfz` |
| URL | https://kp.gfz.de/ |
| Lizenz / Nutzungsbedingungen | CC BY 4.0 (Kp, ap, Ap laut Dateikopf; die ebenfalls enthaltenen Sonnenfleckenzahlen, CC BY-NC 4.0, werden nicht übernommen) |
| Kategorien | Weltraum |
| Räumliche Auflösung | planetar (ein globaler Index) |
| Zeitliche Auflösung | 3 Stunden (8 Werte je UT-Tag) |
| Aktualisierungsfrequenz | Nowcast laufend; endgültige Werte werden nachgereicht |
| Historische Verfügbarkeit | ab 1. Januar 1932 |
| API-Beschränkungen | keine dokumentierten; hier höchstens ein Abruf der Gesamtdatei je Tag |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (Herausgeber des Kp-Index: Geomagnetisches Observatorium Niemegk, GFZ) |
| Letzter erfolgreicher Abruf | 2026-12-20 21:20 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Kp-Index seit 1932 – Jahresstatistik und Überschreitungshäufigkeiten<br>`gfz.kp.history` | PERIODISCH AKTUALISIERT | 2026-12-20 21:20 UTC | – |

### GovData und data.europa.eu (Katalogsuche offener Daten)

| | |
|---|---|
| Kennung | `govdata` |
| URL | https://www.govdata.de/ |
| Lizenz / Nutzungsbedingungen | Katalogdaten von GovData: Datenlizenz Deutschland – Zero – Version 2.0; Lizenz der nachgewiesenen Daten je Eintrag laut Feld „license“ |
| Kategorien | Organisationen & Register, Immobilien & Bauen |
| Räumliche Auflösung | Deutschland (GovData: Bund, Länder, Kommunen) und Europa (data.europa.eu); Nachweis von Datensätzen, keine Geometrien |
| Zeitliche Auflösung | Stand der Kataloge zum Abrufzeitpunkt |
| Aktualisierungsfrequenz | Kataloge werden laufend aus den angeschlossenen Portalen aktualisiert |
| Historische Verfügbarkeit | keine |
| API-Beschränkungen | faire Nutzung: eine Anfrage zur Zeit, ≥ 1 s Abstand, höchstens 20 Treffer je Suche, Ergebnis-Cache 6 Stunden |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Portale); Vollständigkeit der Angaben je Eintrag unterschiedlich |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| GovData: Suche nach offenen Datensätzen in Deutschland<br>`govdata.search` | noch nicht abgerufen | – | – |
| data.europa.eu: Suche nach offenen Datensätzen in Europa<br>`dataeuropa.search` | noch nicht abgerufen | – | – |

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
| Letzter erfolgreicher Abruf | 2026-12-20 20:42 UTC |
| Integrationsstatus | eingebunden, einzelne Datensätze derzeit gestört |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Meerengen und Kanäle: Schiffstransite (letzter Tageswert, 7-Tage-Mittel, Vergleiche)<br>`portwatch.chokepoints` | OFFLINE | 2026-12-20 20:19 UTC | adapter error: PortWatch (ArcGIS): Unable to perform query. Too many requests. |
| Meerenge: Tageszeitreihe der Transite und Ladungsmenge<br>`portwatch.chokepoint.series` | VERZÖGERT | 2026-12-20 20:42 UTC | – |
| Häfen weltweit (PortWatch-Hafendatenbank)<br>`portwatch.ports` | PERIODISCH AKTUALISIERT | 2026-12-20 07:27 UTC | – |
| Hafen: Tageszeitreihe der Schiffsanläufe und Import-/Exportmengen<br>`portwatch.port.series` | noch nicht abgerufen | – | – |

### Land Transport Authority (LTA) Singapur – Verkehrskameras über data.gov.sg

| | |
|---|---|
| Kennung | `lta-traffic-cams` |
| URL | https://data.gov.sg/ |
| Lizenz / Nutzungsbedingungen | Singapore Open Data Licence v1.0 (https://data.gov.sg/open-data-licence) |
| Kategorien | Live-Kameras (Behörden) |
| Räumliche Auflösung | Singapur: so viele Kameras, wie die Schnittstelle liefert (21.12.2026: 8; Abfrage für den 1.6.2026: 90) |
| Zeitliche Auflösung | Standbild je Kamera mit Aufnahmezeit; die Schnittstelle liefert jeweils das neueste Bild (etwa minütlich) |
| Aktualisierungsfrequenz | Kameraliste mit Bildadressen und Aufnahmezeiten alle 60 s; Bild beim Öffnen |
| Historische Verfügbarkeit | Die Schnittstelle bietet Abfragen nach Zeitpunkt (date_time) – von ATLAS nicht genutzt, kein Bildarchiv |
| API-Beschränkungen | ohne Schlüssel abrufbar (geprüft 21.12.2026); Lizenz verlangt sichtbaren Quellenhinweis mit Verweis auf die Lizenz |
| Authentifizierung | keine |
| Zuverlässigkeit | amtlich (LTA); einzelne Kameras können ausfallen – die Aufnahmezeit steht an jedem Bild |
| Letzter erfolgreicher Abruf | 2026-12-21 18:02 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Verkehrskameras Singapur: Liste mit neuesten Bildern<br>`lta-traffic-cams.list` | LIVE | 2026-12-21 18:02 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:27 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Bevorstehende Raketenstarts (nächste 40)<br>`ll2.upcoming` | VERZÖGERT | 2026-12-21 18:27 UTC | – |
| Letzte Raketenstarts (letzte 40)<br>`ll2.previous` | VERZÖGERT | 2026-12-21 17:49 UTC | – |

### Nachrichten-Feeds (RSS/Atom, kuratiert)

| | |
|---|---|
| Kennung | `rss` |
| URL | https://www.rssboard.org/rss-specification |
| Lizenz / Nutzungsbedingungen | Urheberrecht bei den jeweiligen Anbietern; übernommen werden nur Überschrift, Anreißer und Link (RSS-Syndikation). Überwiegend nur für private, nicht-kommerzielle Nutzung – Bedingungen je Feed siehe Datensatz rss.sources |
| Kategorien | Nachrichten |
| Räumliche Auflösung | global; automatische Verortung auf Länderebene über ein Ortsverzeichnis (keine Koordinaten der Anbieter) |
| Zeitliche Auflösung | einzelne Meldungen (Minuten) |
| Aktualisierungsfrequenz | alle 5 Minuten; je Feed höchstens gemäß dessen TTL (5–30 Minuten), bedingte Abrufe (ETag/If-Modified-Since) |
| Historische Verfügbarkeit | letzte 48 Stunden |
| API-Beschränkungen | keine dokumentierten Kontingente; je Feed höchstens ein Abruf pro 5–30 Minuten, ein Abruf gleichzeitig je Anbieter |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch für die Meldungen selbst (etablierte Redaktionen und Institutionen); die Verortung ist automatisch und fehleranfällig |
| Letzter erfolgreicher Abruf | 2026-12-21 18:29 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Aktuelle Meldungen (RSS, 48 h, automatisch verortet)<br>`rss.items` | LIVE | 2026-12-21 18:29 UTC | – |
| Nachrichten-Feeds: Liste, Bedingungen und Abrufstatus<br>`rss.sources` | noch nicht abgerufen | – | – |
| Meldungen zu einem Land (48 h, automatisch zugeordnet)<br>`rss.country` | noch nicht abgerufen | – | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:26 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Naturereignisse (EONET)<br>`eonet.events` | VERZÖGERT | 2026-12-21 18:26 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:09 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Aktive Feuer / thermische Anomalien<br>`firms.fires` | VERZÖGERT | 2026-12-21 18:09 UTC | – |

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
| API-Beschränkungen | keine festen Limits veröffentlicht; Kacheln werden vom Browser direkt geladen, der Server ruft nur Capabilities, DescribeDomains, Colormaps und wenige 1-kB-Prüfkacheln ab |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtlicher NASA-Dienst); einzelne Produkte enden mit ihren Missionen (Terra, Suomi NPP) |
| Letzter erfolgreicher Abruf | 2026-12-21 18:10 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| NASA GIBS – verfügbare Zeiträume der verwendeten Ebenen (aus den WMTS-Capabilities)<br>`gibs.layers` | VERZÖGERT | 2026-12-21 17:10 UTC | – |
| NASA GIBS – Bildfolge der letzten Zeitpunkte (geostationäre Satelliten, IMERG halbstündlich)<br>`gibs.geo.frames` | VERZÖGERT | 2026-12-21 18:10 UTC | – |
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
| Letzter erfolgreicher Abruf | 2026-12-21 10:09 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Boliden (Feuerkugeln) mit gemeldeter Position<br>`jpl.fireballs` | HISTORISCH | 2026-12-21 10:09 UTC | – |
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
| Letzter erfolgreicher Abruf | 2026-12-21 17:49 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Aktive tropische Wirbelstürme (NHC: Atlantik, Ost- und Zentralpazifik)<br>`nhc.storms` | PERIODISCH AKTUALISIERT | 2026-12-21 17:49 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:33 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Weltraumwetter – Lage<br>`swpc.summary` | LIVE | 2026-12-21 18:33 UTC | – |
| Planetarer Kp-Index (7 Tage + Vorhersage)<br>`swpc.kp` | LIVE | 2026-12-21 18:13 UTC | – |
| Polarlicht-Wahrscheinlichkeit (OVATION)<br>`swpc.aurora` | PROGNOSE | 2026-12-21 18:32 UTC | – |
| GOES Röntgenfluss (24 h)<br>`swpc.xray` | LIVE | 2026-12-19 23:33 UTC | – |
| Sonnenwind in Echtzeit (L1)<br>`swpc.solarwind` | LIVE | 2026-12-19 23:33 UTC | – |
| Weltraumwetter-Warnungen<br>`swpc.alerts` | LIVE | 2026-12-21 18:30 UTC | – |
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
| Letzter erfolgreicher Abruf | 2026-12-21 18:21 UTC |
| Integrationsstatus | eingebunden, einzelne Datensätze derzeit gestört |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Städtewetter weltweit (Modellwerte, aktuell)<br>`openmeteo.cities` | GESCHÄTZT | 2026-12-21 17:19 UTC | – |
| Standortwetter: aktuell, 48 Stunden, 7 Tage (Modell)<br>`openmeteo.point` | OFFLINE | 2026-12-21 18:21 UTC | HTTP 429 from api.open-meteo.com (rate limited / unavailable) |
| Luftqualität in Städten (CAMS-Modell, aktuell)<br>`openmeteo.air.cities` | GESCHÄTZT | 2026-12-21 17:19 UTC | – |
| Luftqualität am Standort: aktuell + 48 Stunden (CAMS-Modell)<br>`openmeteo.air.point` | noch nicht abgerufen | – | – |
| Seegang auf Ozean-Punktgitter (Wellenmodelle, aktuell)<br>`openmeteo.marine.grid` | GESCHÄTZT | 2026-12-21 17:20 UTC | – |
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

### OpenStreetMap (Overpass API)

| | |
|---|---|
| Kennung | `osm` |
| URL | https://www.openstreetmap.org/copyright |
| Lizenz / Nutzungsbedingungen | Open Data Commons Open Database License (ODbL) 1.0 |
| Kategorien | Immobilien & Bauen, Basis & Referenz |
| Räumliche Auflösung | Einzelgebäude (Umrisse) und Einrichtungen, weltweit; Vollständigkeit regional unterschiedlich |
| Zeitliche Auflösung | laufende Bearbeitung durch Freiwillige; Datenstand je Antwort (osm_base) |
| Aktualisierungsfrequenz | je nach Overpass-Instanz minütlich bis täglich; der Datenstand steht in jeder Antwort |
| Historische Verfügbarkeit | keine (aktueller Stand) |
| API-Beschränkungen | öffentliche Overpass-Instanzen, faire Nutzung: eine Abfrage zur Zeit, ≥ 1,5 s Abstand, kein Massenabruf, Kachel-Cache 7 Tage; HTTP 429 wird abgewartet |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel bis hoch (Community-Daten; Höhe und Geschosszahl nur bei einem Teil der Gebäude erfasst) |
| Letzter erfolgreicher Abruf | 2026-12-21 17:20 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| OSM-Gebäude je Kachel (z = 15)<br>`osm.buildings` | PERIODISCH AKTUALISIERT | 2026-12-21 10:11 UTC | – |
| OSM-Gebäude im Umkreis eines Punktes (aus z-15-Kacheln)<br>`osm.buildings.near` | PERIODISCH AKTUALISIERT | 2026-12-21 17:20 UTC | – |
| OSM-Gebäude (Einzelobjekt mit Sachangaben und Umriss)<br>`osm.building` | noch nicht abgerufen | – | – |
| OSM: ausgewählte öffentliche Einrichtungen je Kachel (z = 14)<br>`osm.pois` | noch nicht abgerufen | – | – |
| OSM: ausgewählte öffentliche Einrichtungen im Umkreis von 3 km<br>`osm.pois.near` | noch nicht abgerufen | – | – |

### Ortssuche: Photon und Nominatim (OpenStreetMap)

| | |
|---|---|
| Kennung | `geocode` |
| URL | https://www.openstreetmap.org/copyright |
| Lizenz / Nutzungsbedingungen | Open Data Commons Open Database License (ODbL) 1.0 |
| Kategorien | Basis & Referenz, Immobilien & Bauen |
| Räumliche Auflösung | weltweit; Adressen, Straßen, Orte und Einrichtungen als Punkt mit Ausdehnung |
| Zeitliche Auflösung | aktueller Stand der Suchindizes (Photon: Datenstand laut /status; Nominatim: laufend aus OpenStreetMap fortgeführt) |
| Aktualisierungsfrequenz | Nominatim laufend; Photon in Abständen, der Datenstand des Index wird abgefragt |
| Historische Verfügbarkeit | keine |
| API-Beschränkungen | Photon-Demoserver: nur gelegentliche Suchen (eine Anfrage zur Zeit, ≥ 0,5 s Abstand, ab 3 Zeichen, Ergebnis-Cache 7 Tage); Nominatim: höchstens 1 Anfrage je Sekunde, keine Suche während des Tippens, keine Reihen- oder Rasterabfragen, Ergebnis-Cache 30 Tage |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch für Adressen und Orte in Europa; beide Dienste ohne Verfügbarkeitszusage |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Ortssuche: Datenstand des Photon-Suchindex<br>`geo.photon.status` | noch nicht abgerufen | – | – |
| Ortssuche (Suchvorschläge während der Eingabe, Photon)<br>`geo.search` | noch nicht abgerufen | – | – |
| Adresse zu einem Punkt (Nominatim; nur auf ausdrückliche Nutzeraktion)<br>`geo.reverse` | noch nicht abgerufen | – | – |
| Adresse und Einordnung eines OpenStreetMap-Objekts (Nominatim; nur auf ausdrückliche Nutzeraktion)<br>`geo.lookup` | noch nicht abgerufen | – | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 09:20 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Flughäfen (OurAirports)<br>`ourairports.airports` | PERIODISCH AKTUALISIERT | 2026-12-21 09:20 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:26 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Wasserstände an Bundeswasserstraßen (PEGELONLINE)<br>`pegelonline.levels` | LIVE | 2026-12-21 18:26 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 17:31 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Regenradar – Bildfolge der letzten 2 Stunden<br>`rainviewer.frames` | LIVE | 2026-12-21 17:31 UTC | – |

### ReliefWeb (UN OCHA)

| | |
|---|---|
| Kennung | `reliefweb` |
| URL | https://reliefweb.int/ |
| Lizenz / Nutzungsbedingungen | ReliefWeb-Nutzungsbedingungen: persönliche, nicht-kommerzielle Nutzung mit Quellenangabe; Rechte an Berichten bei den jeweiligen Organisationen. Übernommen werden nur Titel, Datum, Link und Länderzuordnung |
| Kategorien | Naturereignisse, Nachrichten |
| Räumliche Auflösung | global; Zuordnung auf Länderebene (betroffene Länder laut ReliefWeb) |
| Zeitliche Auflösung | Katastrophen: Ereignisbeginn (Tag); Berichte: Veröffentlichungszeit |
| Aktualisierungsfrequenz | Katastrophenregister unregelmäßig (Tage bis Wochen); Berichte laufend |
| Historische Verfügbarkeit | jeweils die 20 neuesten Einträge des Feeds |
| API-Beschränkungen | keine dokumentierten Kontingente für RSS; hier höchstens ein Abruf je Feed pro 30–60 Minuten |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (redaktionell gepflegtes Register der Vereinten Nationen); Länderzuordnung laut ReliefWeb, Punkt nur am Landesmittelpunkt |
| Letzter erfolgreicher Abruf | – |
| Integrationsstatus | eingebunden, in dieser Sitzung noch nicht abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| ReliefWeb: Katastrophenregister (neueste Einträge)<br>`reliefweb.disasters` | noch nicht abgerufen | – | – |
| ReliefWeb: neueste Lageberichte und Meldungen<br>`reliefweb.updates` | noch nicht abgerufen | – | – |

### Schleswig-Holstein – Geobasisdaten (LVermGeo SH) und Open-Data-Portal

| | |
|---|---|
| Kennung | `sh` |
| URL | https://opendata.schleswig-holstein.de/ |
| Lizenz / Nutzungsbedingungen | Creative Commons Namensnennung 4.0 International (CC BY 4.0) |
| Kategorien | Immobilien & Bauen |
| Räumliche Auflösung | Schleswig-Holstein; Einzelgebäude, Denkmalliste je Kreis |
| Zeitliche Auflösung | Kataster laufend fortgeführt; Denkmalliste wöchentlich neu veröffentlicht |
| Aktualisierungsfrequenz | Gebäude: laufend; Denkmalliste: wöchentlich |
| Historische Verfügbarkeit | keine (aktueller Stand); ältere Wochenausgaben der Denkmalliste liegen im Open-Data-Portal |
| API-Beschränkungen | keine veröffentlichten Abruflimits; der Gebäudedienst antwortet langsam (ab etwa 6 s je Abfrage), ATLAS fragt nur kleine Ausschnitte ab (≤ 0,6 km²) |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Daten) |
| Letzter erfolgreicher Abruf | 2026-12-21 17:21 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Schleswig-Holstein: Gebäude aus dem Liegenschaftskataster (INSPIRE-Dienst)<br>`sh.buildings` | PERIODISCH AKTUALISIERT | 2026-12-21 17:21 UTC | – |
| Schleswig-Holstein: Einzelgebäude aus ALKIS vereinfacht (Funktion, Geschosse, Lagebezeichnung)<br>`sh.building` | PERIODISCH AKTUALISIERT | 2026-12-20 20:38 UTC | – |
| Schleswig-Holstein: neueste Ausgaben der Denkmalliste je Kreis (Verzeichnis)<br>`sh.monuments.index` | PERIODISCH AKTUALISIERT | 2026-12-20 20:38 UTC | – |
| Schleswig-Holstein: Denkmalliste eines Kreises (vollständige Tabelle)<br>`sh.monuments.list` | PERIODISCH AKTUALISIERT | 2026-12-20 20:38 UTC | – |
| Schleswig-Holstein: Kulturdenkmale laut Denkmalliste (Tabelle, je Kreis oder Volltextsuche)<br>`sh.monuments` | PERIODISCH AKTUALISIERT | 2026-12-20 20:38 UTC | – |
| Schleswig-Holstein: Suche im Open-Data-Portal<br>`sh.search` | noch nicht abgerufen | – | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 17:42 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Feinstaub aus Bürgermessungen (Sensor.Community, Zellmittel)<br>`sensorcommunity.dust` | LIVE | 2026-12-21 17:42 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 15:57 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Vulkane des Holozäns (GVP Volcanoes of the World)<br>`gvp.volcanoes` | PERIODISCH AKTUALISIERT | 2026-12-20 11:57 UTC | – |
| Laufende Vulkanausbrüche (GVP, „continuing eruptions")<br>`gvp.eruptions` | PERIODISCH AKTUALISIERT | 2026-12-21 09:52 UTC | – |
| Wöchentlicher Vulkanaktivitätsbericht (Smithsonian / USGS)<br>`gvp.weekly` | PERIODISCH AKTUALISIERT | 2026-12-21 15:57 UTC | – |

### Transport Department Hongkong – Verkehrskamera-Standbilder (DATA.GOV.HK)

| | |
|---|---|
| Kennung | `hk-td-cams` |
| URL | https://data.gov.hk/en-data/dataset/hk-td-tis_2-traffic-snapshot-images |
| Lizenz / Nutzungsbedingungen | DATA.GOV.HK Terms and Conditions of Use (freie Nutzung mit Quellenangabe) |
| Kategorien | Live-Kameras (Behörden) |
| Räumliche Auflösung | Hongkong: Kameras an Hauptstraßen, Tunneln und Brücken |
| Zeitliche Auflösung | Standbild je Kamera, laut Bildserver alle paar Minuten neu |
| Aktualisierungsfrequenz | Kameraverzeichnis täglich; Bild beim Öffnen (Aufnahmezeit = Last-Modified des Bildservers) |
| Historische Verfügbarkeit | kein Archiv über diese Schnittstelle und in ATLAS |
| API-Beschränkungen | keine Schlüsselpflicht |
| Authentifizierung | keine |
| Zuverlässigkeit | amtlich (Transport Department); das Verzeichnis nennt keine Aufnahmezeiten |
| Letzter erfolgreicher Abruf | 2026-12-21 15:48 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Verkehrskameras Hongkong: Verzeichnis<br>`hk-td-cams.list` | LIVE | 2026-12-21 15:48 UTC | – |

### U.S. Department of State – Travel Advisories

| | |
|---|---|
| Kennung | `usgov-travel` |
| URL | https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html |
| Lizenz / Nutzungsbedingungen | Werk der US-Bundesregierung, gemeinfrei (17 U.S.C. § 105); Quellenangabe erbeten. Lizenzseite nicht live abrufbar (HTTP 403) – nicht gegengelesen |
| Kategorien | Geopolitik |
| Räumliche Auflösung | global, je Land/Gebiet (eine Stufe je Ziel; Teilgebiete mit abweichender Stufe stehen nur im Originaltext) |
| Zeitliche Auflösung | Stand je Hinweis (Tagesdatum) |
| Aktualisierungsfrequenz | unregelmäßig, bei Neubewertung; hier alle 6 Stunden geprüft |
| Historische Verfügbarkeit | nur der jeweils aktuelle Hinweis je Ziel |
| API-Beschränkungen | keine dokumentierten Kontingente; ein Abruf (ca. 0,6 MB) alle 6 Stunden |
| Authentifizierung | keine |
| Zuverlässigkeit | amtliche Einschätzung einer Regierung (USA) für ihre Staatsangehörigen – politisch geprägt, nicht neutral; Zuordnung zum Land über den ISO-Code im Link |
| Letzter erfolgreicher Abruf | 2026-12-21 17:22 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Reisehinweise der US-Regierung je Land (Stufe 1–4)<br>`usgov-travel.advisories` | PERIODISCH AKTUALISIERT | 2026-12-21 17:22 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:22 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Luftmessstationen (Stammdaten, UBA)<br>`uba-air.stationlist` | PERIODISCH AKTUALISIERT | 2026-12-20 07:27 UTC | – |
| Luftqualität an Messstationen – letzter Stundenwert aller Schadstoffe (UBA)<br>`uba-air.hourly` | VERZÖGERT | 2026-12-21 18:14 UTC | – |
| Luftqualität an Messstationen nach Schadstoff (UBA)<br>`uba-air.stations` | VERZÖGERT | 2026-12-21 18:22 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 17:25 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Aktive Wetterwarnungen USA (NWS)<br>`nws.alerts` | LIVE | 2026-12-21 17:25 UTC | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:32 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Erdbeben (aktuell)<br>`usgs.quakes` | LIVE | 2026-12-21 18:32 UTC | – |
| Erdbeben (historische Abfrage)<br>`usgs.quakes.query` | HISTORISCH | 2026-12-21 09:58 UTC | – |

### WHO – Disease Outbreak News

| | |
|---|---|
| Kennung | `who` |
| URL | https://www.who.int/emergencies/disease-outbreak-news |
| Lizenz / Nutzungsbedingungen | CC BY-NC-SA 3.0 IGO (WHO-Veröffentlichungen; nicht-kommerziell, Namensnennung); übernommen werden nur Titel, Datum und Link |
| Kategorien | Nachrichten |
| Räumliche Auflösung | global; Zuordnung auf Länderebene aus dem Titel der Meldung |
| Zeitliche Auflösung | einzelne Meldungen (etwa 1–2 pro Woche) |
| Aktualisierungsfrequenz | unregelmäßig, bei neuen Ausbruchsmeldungen |
| Historische Verfügbarkeit | die 60 neuesten Meldungen (über ein Jahr) |
| API-Beschränkungen | keine dokumentierten Kontingente; hier höchstens ein Abruf pro Stunde |
| Authentifizierung | keine |
| Zuverlässigkeit | hoch (amtliche Meldungen der WHO); Länderzuordnung hier automatisch aus dem Titel, Punkt nur am Landesmittelpunkt |
| Letzter erfolgreicher Abruf | 2026-12-21 17:22 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| WHO-Ausbruchsmeldungen (Disease Outbreak News)<br>`who.don` | PERIODISCH AKTUALISIERT | 2026-12-21 17:22 UTC | – |

### Wikipedia

| | |
|---|---|
| Kennung | `wiki` |
| URL | https://www.wikipedia.org/ |
| Lizenz / Nutzungsbedingungen | Texte: CC BY-SA 4.0 (Namensnennung „Wikipedia“ mit Link zum Artikel); Vorschaubilder: Lizenz der jeweiligen Datei (Wikimedia Commons) |
| Kategorien | Basis & Referenz |
| Räumliche Auflösung | global (Artikel mit Koordinaten) |
| Zeitliche Auflösung | laufend von Freiwilligen bearbeitet |
| Aktualisierungsfrequenz | fortlaufend; hier 1–24 Stunden zwischengespeichert |
| Historische Verfügbarkeit | aktueller Artikelstand; „Was geschah am …“ für jeden Kalendertag |
| API-Beschränkungen | ohne Kontaktangabe im User-Agent niedriges Kontingent (HTTP 429 bei Überschreitung); höchstens 3 gleichzeitige Anfragen laut Richtlinie – hier 1 je Sprachversion |
| Authentifizierung | keine |
| Zuverlässigkeit | mittel: frei bearbeitbare Enzyklopädie, Qualität je Artikel unterschiedlich |
| Letzter erfolgreicher Abruf | 2026-12-21 18:29 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Wikipedia: Kurzfassung eines Artikels<br>`wiki.summary` | noch nicht abgerufen | – | – |
| Wikipedia: Was geschah am … (Ereignisse eines Kalendertags)<br>`wiki.onthisday` | noch nicht abgerufen | – | – |
| Wikipedia: Artikel in der Umgebung eines Punktes<br>`wiki.geosearch` | PERIODISCH AKTUALISIERT | 2026-12-21 18:29 UTC | – |
| Wikipedia: Titelsuche<br>`wiki.search` | noch nicht abgerufen | – | – |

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
| Letzter erfolgreicher Abruf | 2026-12-21 18:09 UTC |
| Integrationsstatus | eingebunden, zuletzt erfolgreich abgerufen |

| Datensatz | Status | Zuletzt erfolgreich | Letzter Fehler |
|---|---|---|---|
| Staatenliste (World Bank)<br>`wb.countries` | PERIODISCH AKTUALISIERT | 2026-12-19 23:33 UTC | – |
| Länderindikatoren (Zeitreihen)<br>`indicator.series` | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC | – |

## Teil 2 — Recherche-Konnektoren (12)

Quellen des Recherche-Moduls (Unternehmen, Organisationen, Funktionsträger, Aufträge, Publikationen) aus `server/osint/connectors/`. Sie liefern nur auf Anfrage (Suche, Öffnen eines Eintrags), nicht laufend; jede Angabe trägt Quelle und Abrufzeit. Personenbezug nur in öffentlicher beruflicher oder institutioneller Funktion.

| Konnektor | Kennung | Zugang | Lizenz / Nutzungsbedingungen | Entitätstypen | Kennungsschemata | Personenbezug |
|---|---|---|---|---|---|---|
| [abgeordnetenwatch.de – Abgeordnete, Mandate, Ausschüsse, Nebentätigkeiten](https://www.abgeordnetenwatch.de/api) | `abgeordnetenwatch` | eingebunden (Abruf über die dokumentierte Schnittstelle) | CC0 1.0 (abgeordnetenwatch.de API v2) | person, authority, organisation, company | `aw-politician`, `aw-party`, `aw-parliament`, `aw-committee`, `aw-fraction`, `abgeordnetenwatch-ref` | ja (öffentliche Funktion) |
| [Crossref – DOI-Metadaten wissenschaftlicher Veröffentlichungen und Funder Registry](https://www.crossref.org/) | `crossref` | eingebunden (Abruf über die dokumentierte Schnittstelle) | Metadaten weitgehend ohne Urheberrecht, für jeden Zweck nutzbar; Abstracts können geschützt sein und werden nicht übernommen (https://www.crossref.org/documentation/retrieve-metadata/rest-api/) | publication, organisation | `doi`, `crossref-funder` | ja (öffentliche Funktion) |
| [DIP – Parlamentsdokumentation von Bundestag und Bundesrat](https://dip.bundestag.de/) | `bundestag-dip` | eingebunden (Abruf über die dokumentierte Schnittstelle) | Nutzungsbedingungen DIP (27.02.2023): Nutzung der API-Daten mit Quellenangabe „Deutscher Bundestag/Bundesrat – DIP" erlaubt | person, publication, authority, organisation | `dip-person`, `dip-drucksache`, `dip-plenarprotokoll`, `bt-drucksache`, `br-drucksache`, `bundestag-dip-ref` | ja (öffentliche Funktion) |
| [GLEIF – Global LEI Index (Unternehmen und Konzernstrukturen)](https://www.gleif.org/) | `gleif` | eingebunden (Abruf über die dokumentierte Schnittstelle) | CC0 1.0 (GLEIF LEI Data Terms of Use) | company | `lei` | nein |
| [Lobbyregister des Deutschen Bundestages (Interessenvertretungen)](https://www.lobbyregister.bundestag.de/) | `lobbyregister-de` | eingebunden (Abruf über die dokumentierte Schnittstelle) | Öffentliche Registerinhalte, maschinenlesbar bereitgestellt (§ 4 Abs. 2 LobbyRG); Nutzung der API laut Open-Data-Seite; Stellungnahmen ggf. urheberrechtlich geschützt (nur verlinkt) | company, organisation, institution, authority, person | `lobbyregister-de`, `lobbyregister-de-ref` | ja (öffentliche Funktion) |
| [OpenAlex – offener Index wissenschaftlicher Veröffentlichungen (Werke, Autorenprofile, Einrichtungen, Förderer)](https://openalex.org/) | `openalex` | eingebunden (Abruf über die dokumentierte Schnittstelle) | CC0 1.0 (alle Datensätze, https://help.openalex.org/access/pricing/); Nutzung des Dienstes nach den OpenAlex-Nutzungsbedingungen | institution, organisation, company, authority, person, publication | `openalex-institution`, `openalex-funder`, `openalex-author`, `openalex-work`, `ror`, `orcid`, `doi` | ja (öffentliche Funktion) |
| [ROR – Research Organization Registry (Forschungseinrichtungen, Hochschulen, Förderer)](https://ror.org/) | `ror` | eingebunden (Abruf über die dokumentierte Schnittstelle) | CC0 1.0 (ROR-Daten und -IDs, https://ror.readme.io/docs/data-dump) | institution, organisation, company, authority | `ror` | nein |
| [SEC EDGAR – Pflichtmitteilungen an die US-Börsenaufsicht (nur Verweise)](https://www.sec.gov/edgar/search-and-access) | `sec-edgar` | nur Quellenverweis (ATLAS ruft nichts ab) | Nur Verweise: ATLAS ruft EDGAR nicht ab (automatisierter Zugriff nur mit deklariertem User-Agent samt Kontaktadresse, https://www.sec.gov/os/accessing-edgar-data); es gelten die Bedingungen der SEC. | company, organisation | – | nein |
| [TED – öffentliche Aufträge in der EU (Amtsblatt S)](https://ted.europa.eu/) | `ted` | eingebunden (Abruf über die dokumentierte Schnittstelle) | Bekanntmachungen frei weiterverwendbar (Beschluss 2011/833/EU, TED Legal Notice); Such-API v3 ohne Anmeldung | contract, company, authority | `ted-notice`, `ted-org`, `ted-ref` | nein |
| [Unternehmens-, Patent- und EU-Register (nur Verweise)](https://www.unternehmensregister.de/de) | `registers` | nur Quellenverweis (ATLAS ruft nichts ab) | Nur Verweise: ATLAS ruft diese Register nicht ab; es gelten die Nutzungsbedingungen des jeweiligen Registers. | company, organisation, institution, authority, patent, contract | – | nein |
| [USAspending.gov – Aufträge und Zahlungen der US-Bundesregierung](https://www.usaspending.gov/) | `usaspending` | eingebunden (Abruf über die dokumentierte Schnittstelle) | Daten der US-Bundesregierung (17 U.S.C. § 105, ohne Urheberrecht in den USA); API ohne Anmeldung (https://api.usaspending.gov/docs/endpoints) | company, organisation, institution, authority, contract | `uei`, `usaspending-award`, `usaspending-ref` | nein |
| [Wikidata (offene Wissensdatenbank der Wikimedia-Projekte)](https://www.wikidata.org/) | `wikidata` | eingebunden (Abruf über die dokumentierte Schnittstelle) | CC0 1.0 | company, organisation, authority, institution, person, building, place, project | `wikidata` | ja (öffentliche Funktion) |

## Teil 3 — Geprüfte, nicht (oder noch nicht) eingebundene Quellen (79)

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
| [NGA World Port Index](https://msi.nga.mil/Publications/WPI) | Schifffahrt & Handel | beim Test technisch nicht nutzbar | Dienst antwortete beim Test am 20.12.2026 zweimal mit HTTP 503. Häfen kommen über IMF PortWatch und EMODnet. |
| [NOAA GFS (NOMADS) – globale Wetterfelder](https://nomads.ncep.noaa.gov/) | Wetter | geprüft, noch nicht eingebunden | GRIB2-Dekodierung für Wind-/Druckfelder ist vorbereitet, aber noch nicht fertig. |
| [MeteoAlarm (EUMETNET) – Wetterwarnungen Europa](https://www.meteoalarm.org/) | Wetter | geprüft, noch nicht eingebunden | Atom/CAP-Feeds öffentlich; Adapter noch offen. Deutschland ist über den DWD abgedeckt. |
| [NOAA Tsunami Warning Centers](https://www.tsunami.gov/) | Naturereignisse | geprüft, noch nicht eingebunden | Öffentliche Feeds; Adapter noch offen. Tsunami-Warnstufen kommen bislang über GDACS. |
| [OECD Data Explorer (SDMX)](https://data-explorer.oecd.org/) | Wirtschaft, Immobilien & Bauen | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API geprüft (u. a. Hauspreisindizes). |
| [Eurostat](https://ec.europa.eu/eurostat/) | Wirtschaft, Bevölkerung | geprüft, noch nicht eingebunden | Schlüssellose API (JSON-stat/SDMX) geprüft. |
| [Europäische Zentralbank – Leitzinsen (Data Portal)](https://data.ecb.europa.eu/) | Wirtschaft | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API; die Euro-Referenzkurse daraus sind seit 21.12.2026 eingebunden, die Leitzinsen noch nicht. |
| [Bank für Internationalen Zahlungsausgleich (BIS)](https://data.bis.org/) | Wirtschaft, Immobilien & Bauen | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API geprüft (Immobilienpreise, Leitzinsen). |
| [Deutsche Bundesbank – Zeitreihen](https://www.bundesbank.de/de/statistiken/zeitreihen-datenbanken) | Wirtschaft | geprüft, noch nicht eingebunden | Schlüssellose SDMX-API. |
| [Frankfurter (EZB-Referenzkurse)](https://frankfurter.dev/) | Wirtschaft | nicht nötig – dieselben Daten kommen aus einer eingebundenen Quelle | Schlüsselloser Spiegel der EZB-Referenzkurse. Nicht nötig: ATLAS ruft die Kurse seit 21.12.2026 direkt bei der EZB ab (Quelle „Europäische Zentralbank – Euro-Referenzkurse“). |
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
| [Wikipedia / Wikimedia (aktuelle Ereignisse, Zusammenfassungen)](https://www.wikipedia.org/) | Nachrichten | geprüft, noch nicht eingebunden | Öffentliche API (CC BY-SA); Adapter in Arbeit. |
| [Handelsregister (Registerportal der Länder)](https://www.handelsregister.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Automatisierte Abrufe sind laut Nutzungsordnung nicht zulässig – ATLAS verlinkt nur auf die Suche. |
| [Unternehmensregister](https://www.unternehmensregister.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Keine offene Programmierschnittstelle; nur direkter Quellenverweis. |
| [Bundesanzeiger](https://www.bundesanzeiger.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Automatisierte Auslese ist untersagt bzw. durch CAPTCHA geschützt – nur direkter Quellenverweis. |
| [Open Data / GDI Schleswig-Holstein](https://opendata.schleswig-holstein.de/) | Organisationen & Register, Immobilien & Bauen | geprüft, noch nicht eingebunden | Offene WFS-Dienste; Adapter in Arbeit. |
| [BORIS-D (Bodenrichtwerte der Länder)](https://www.bodenrichtwerte-boris.de/) | Immobilien & Bauen | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Länderweise unterschiedliche Lizenzen, kein einheitlicher offener Dienst – Verweis; Hamburg/SH werden über die Landesdienste geprüft. |
| [Geoportal.de (GDI-DE)](https://www.geoportal.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Katalog/Viewer; die einzelnen Dienste werden direkt eingebunden. |
| [DPMAregister (Patente, Marken)](https://register.dpma.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Automatischer Zugang nur über das kostenpflichtige DPMAconnect – ATLAS verlinkt auf die Recherche. |
| [Deutsche Digitale Bibliothek](https://www.deutsche-digitale-bibliothek.de/) | Organisationen & Register | Registrierung/Schlüssel nötig (optional) | API-Schlüssel nach kostenloser Registrierung. |
| [Nationale Vergabeportale (service.bund.de, Länderportale)](https://www.service.bund.de/) | Organisationen & Register | nur Quellenverweis (automatisierte Nutzung nicht zulässig) | Uneinheitlich, meist ohne offene API. EU-weite Vergaben über TED. |
| [BORIS-SH – Bodenrichtwerte Schleswig-Holstein](https://danord.gdi-sh.de/viewer/resources/apps/VBORIS/index.html?lang=de) | Immobilien & Bauen | Lizenz erlaubt die Nutzung nicht | Weiterverwendung nur mit schriftlicher Zustimmung (Nutzungsbedingungen des Dienstes) – ATLAS verlinkt nur. |
| [CARTO Basemaps (Positron, Dark Matter)](https://carto.com/basemaps) | Basis & Referenz | Lizenz erlaubt die Nutzung nicht | Kacheln ohne Schlüssel lieferten bei der Prüfung am 20.12.2026 ein Wasserzeichen – nicht eingebunden. |
| [OpenRailwayMap](https://www.openrailwaymap.org/) | Basis & Referenz | Lizenz erlaubt die Nutzung nicht | Kachelserver antwortete am 20.12.2026 mit HTTP 403; Nutzungsbedingungen vor einer Einbindung prüfen. |
| [OSM France – Humanitarian (HOT)](https://www.openstreetmap.fr/) | Basis & Referenz | Lizenz erlaubt die Nutzung nicht | Nutzungsbedingungen des Kachelservers von OSM France sprechen gegen eine Einbindung in Anwendungen (Prüfung 20.12.2026) – nicht eingebunden. |
| [Wikimedia Maps](https://maps.wikimedia.org/) | Basis & Referenz | beim Test technisch nicht nutzbar | Kacheln nur für Wikimedia-Projekte; Abruf antwortete mit HTTP 403. |
| [ESA WorldCover 10 m (Terrascope)](https://esa-worldcover.org/) | Umwelt | beim Test technisch nicht nutzbar | WMTS von Terrascope aus der Cloud-Umgebung nicht prüfbar; erneut testen. |
| [Global Forest Watch – Baumverlust (Hansen)](https://www.globalforestwatch.org/) | Umwelt | Registrierung/Schlüssel nötig (optional) | Kacheln kodiert bzw. nur mit Schlüssel nutzbar. |
| [GHSL – offizieller WMS (GHS-POP, GHS-BUILT)](https://ghsl.jrc.ec.europa.eu/) | Bevölkerung | beim Test technisch nicht nutzbar | WMS antwortete am 20.12.2026 mit HTTP 404/500. |
| [Esri, Google, Bing, Mapbox (Luftbild/Karten)](https://www.esri.com/) | Basis & Referenz | kostenpflichtig – nicht verwendet | Nur mit Schlüssel/Vertrag – nicht verwendet. |
| [OpenCorporates](https://opencorporates.com/) | Organisationen & Register | Registrierung/Schlüssel nötig (optional) | API nur mit Schlüssel (Antrag nötig) – ATLAS verlinkt auf die Suche. |
| [UK Companies House](https://developer.company-information.service.gov.uk/) | Organisationen & Register | Registrierung/Schlüssel nötig (optional) | Kostenloser API-Schlüssel nötig. |
| [EU-Transparenzregister](https://transparency-register.europa.eu/) | Organisationen & Register | geprüft, noch nicht eingebunden | Nur Massendownload (schlüssellos). |
| [EU Financial Transparency System](https://ec.europa.eu/budget/financial-transparency-system/) | Organisationen & Register | geprüft, noch nicht eingebunden | Nur Massendownload (schlüssellos). |
| [data.europa.eu](https://data.europa.eu/) | Organisationen & Register | geprüft, noch nicht eingebunden | Schlüssellose Katalog-API. |
| [GeoNames](https://www.geonames.org/) | Basis & Referenz | Registrierung/Schlüssel nötig (optional) | Webdienste verlangen einen Benutzernamen. Die offenen Städtedaten (CC BY 4.0) sind als Offline-Bestand gebündelt. |
| [Transport for London – JamCams (Verkehrskameras London)](https://api-portal.tfl.gov.uk/) | Live-Kameras (Behörden) | Nutzungsbedingungen ungeklärt – nicht eingebunden | Kameraliste ohne Schlüssel erreichbar (api.tfl.gov.uk/Place/Type/JamCam). Die Nutzungsbedingungen des TfL-Datendienstes ließen sich am 21.12.2026 nicht abrufen (HTTP 403 auf tfl.gov.uk) – erst nach ihrer Prüfung einbinden. |
| [NZTA Waka Kotahi – Verkehrskameras Neuseeland (trafficnz.info)](https://www.journeys.nzta.govt.nz/) | Live-Kameras (Behörden) | Nutzungsbedingungen ungeklärt – nicht eingebunden | Kameraliste ohne Schlüssel erreichbar (trafficnz.info, REST v4, XML); eine Lizenz oder Nutzungsbedingungen für diese Schnittstelle waren am 21.12.2026 nicht auffindbar – erst nach Klärung einbinden. |
| [Autobahn GmbH des Bundes – Webcams](https://autobahn.api.bund.dev/) | Live-Kameras (Behörden) | beim Test technisch nicht nutzbar | Schnittstelle antwortet, lieferte am 21.12.2026 aber leere Kameralisten (A1, A3, A7, A9 und A99: {"webcam":[]}). |
| [Ontario 511 – Verkehrskameras (Kanada)](https://511on.ca/) | Live-Kameras (Behörden) | Registrierung/Schlüssel nötig (optional) | Kamera-API verlangt einen Schlüssel (ohne Schlüssel: „Invalid Key“). |
| [LTA DataMall – Traffic Images (Singapur)](https://datamall.lta.gov.sg/) | Live-Kameras (Behörden) | Registrierung/Schlüssel nötig (optional) | AccountKey nach Anmeldung nötig; ohne Schlüssel antwortet die Schnittstelle nicht (HTTP 404/403). Eingebunden ist die schlüssellose Schnittstelle von data.gov.sg (derzeit nur 8 Kameras). |
| [Windy Webcams API](https://api.windy.com/webcams) | Live-Kameras (Behörden) | Registrierung/Schlüssel nötig (optional) | Weltweites Webcam-Verzeichnis unterschiedlicher Betreiber, nicht nur Behörden. API nur mit Schlüssel (ohne: HTTP 403); im kostenlosen Tarif Bilder verkleinert, Bildadressen 15 min gültig, Verweis auf windy.com Pflicht. |

