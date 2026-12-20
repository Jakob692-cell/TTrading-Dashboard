# FEATURES — Funktionsumfang gegenüber der Vorgabe

Legende: **fertig** = gebaut und im Browser geprüft · **teilweise** = nutzbar, aber unvollständig · **offen** = noch nicht gebaut.
Stand 20.12.2026. Diese Liste beschönigt nichts; was hier „offen" heißt, existiert nicht.

## A · Project ATLAS
| Bereich | Funktion | Stand | Anmerkung |
|---|---|---|---|
| Identität | Name, Untertitel, dunkles Interface, Monospace-Messwerte | fertig | |
| Identität | Drei Designrichtungen mit echten Screenshots | teilweise | Orbital, Terminal, Observatory umschaltbar und fotografiert; schriftliche Bewertung offen |
| Identität | Verschiebbare, einklappbare Fenster, gespeicherte Anordnung | fertig | frei konfigurierbare Arbeitsbereiche (mehrere Layouts) offen |
| Globus | Satellitenbild (NASA Blue Marble, Sentinel-2 wolkenfrei 10 m) | fertig | |
| Globus | Astronomisch berechneter Sonnenstand, Tag/Nacht, Nachtlichter | fertig | |
| Globus | Atmosphäre, Sterne, Mond | fertig | |
| Globus | Wolken | teilweise | als Satelliten-Bildebenen (NASA GIBS), keine eigene 3D-Wolkenschicht |
| Globus | Höhenmodell / 3D-Gelände | offen | geplant über offene Terrarium-Höhenkacheln |
| Globus | Gebäude | offen | geplant: Hamburg LoD2 (3D Tiles), OSM-Grundrisse |
| Globus | Ländergrenzen, Städtebeschriftung, Gradnetz | fertig | Beschriftung ohne Überlappung |
| Globus | Zoom vom Weltraum bis Straßenebene | teilweise | Satellitenbild bis 10 m; Straßenkarte (OSM) als Basis wählbar |
| Kamera | Freie Kamera, Fly-to, Startansicht, Vollbild | fertig | |
| Kamera | 2D-Karte, 3D-Globus, 2,5D (Columbus) | fertig | |
| Kamera | Gespeicherte Kamerapositionen | fertig | |
| Kamera | Orbitmodus / automatische Drehung | teilweise | Einstellung vorhanden, Touren offen |
| Kamera | Distanz- und Flächenmessung | offen | |
| Leistung | Hardware-Erkennung, automatische Qualitätsstufen | fertig | niedrig/mittel/hoch/ultra, passt sich an die Bildrate an |
| Daten | Quellenregister mit gemessenem Status | fertig | 28 eingebundene + 83 geprüfte Quellen |
| Daten | Modulares Ebenensystem, einzeln schaltbar, Transparenz, Filter | fertig | 234 Ebenen |
| Daten | Status je Ebene + letzte Aktualisierung | fertig | |
| Daten | Ausfall transparent, gekennzeichnete Cache-Daten | fertig | |
| Ebenen A | Satelliten (SGP4), Starts, Boliden, Polarlicht, Tag-Nacht | fertig | ISS/Gruppen wählbar; Weltraumwetter-Tafel offen |
| Ebenen B | Flugverkehr | teilweise | live im Umkreis der Kamera (adsb.fi); weltweit über OpenSky, aus der Cloud-Umgebung nicht erreichbar; Flughäfen fertig; Routen/Verspätungen offen |
| Ebenen C | Schiffe, Häfen, Meerengen, Seekabel, Pipelines, Schiffsdichte | teilweise | AIS live nur Ostsee/Finnland (offene Quelle); weltweit Dichtekarten und Hafenzählungen |
| Ebenen D | Wetter | teilweise | Regenradar, Warnungen (DWD, NWS), Städtewetter, Seegang, Satellitenbilder; animierte Windfelder offen |
| Ebenen E | Erdbeben, Vulkane, Brände, Stürme, Katastrophen, Pegel | fertig | Tsunami nur über GDACS |
| Ebenen F | Wirtschaft | teilweise | 42 Länderkennzahlen als Karten; Börsen, Rohstoffpreise, Lieferketten offen |
| Ebenen G | Immobilien | offen | Quellen (BIS, OECD) geprüft |
| Ebenen H | Bevölkerung | teilweise | Länderkennzahlen; Dichteraster über NASA GIBS; Wanderungsströme offen |
| Ebenen I | Geopolitik | teilweise | Kennzahlen; Konfliktereignisse, Sanktionen, Wahlen offen |
| Ebenen J | Energie & Rohstoffe | teilweise | Kennzahlen, Offshore-Wind, Pipelines; Kraftwerke, Strompreise offen |
| Ebenen K | Umwelt | teilweise | Luftqualität (UBA, sensor.community, CAMS), Satellitenprodukte |
| Ebenen L | Internet & Digitales | teilweise | Kennzahlen, Seekabel (Europa); Ausfälle, Rechenzentren offen |
| Ebenen M | Nachrichten | teilweise | Ereignisticker aus USGS/GDACS/EONET; Nachrichtenquellen in Arbeit |
| Dossiers | Länderdossier | teilweise | Stammdaten, Ortszeit, Sonnenzeiten, 18 Kennzahlen mit Jahr und Quelle; Diagramme, Nachrichten, Wetter offen |
| Dossiers | Städte- und Regionsdossiers | offen | |
| Dossiers | Vergleich bis sechs Länder | offen | |
| Time Machine | Zeitleiste, Abspielen, Geschwindigkeit, Live | teilweise | wirkt auf zeitabhängige Ebenen und Jahreskarten; Vergleichsmodus/Schieberegler, historische Grenzen offen |
| Event Engine | Statistische Auffälligkeitserkennung | offen | derzeit nur Rohereignisse der Quellen |
| ORION | Assistent | offen | |
| Live Mode | Kinomodus für zweiten Monitor | offen | |
| Weitere | Befehlspalette, Tastatursteuerung, Deutsch/Englisch | fertig | |
| Weitere | Universelle Suche | teilweise | Länder, Orte, Ebenen, Koordinaten, Befehle; Entitäten offen |
| Weitere | Screenshot-Export | fertig | |
| Weitere | Favoriten, Watchlists, eigene Ebenen, Dashboards, PDF/CSV/Video-Export, Offline-Cache-Verwaltung, Tagesbriefing, Szenarien | offen | Server-Cache ist vorhanden |
| Architektur | Startdatei, Adapter, Validierung, Cache, Fehlerbehandlung, Quellenüberwachung, Web Worker | fertig | |
| Architektur | Automatisierte Tests | teilweise | Ende-zu-Ende-Rauchtest und Sichtprüfung; Server-Unit-Tests offen |
| Dokumentation | 13 Projektdokumente | fertig | |

## B · Advanced Public Intelligence Extension
| Bereich | Stand | Anmerkung |
|---|---|---|
| Quellenrecherche öffentlicher Register | fertig | `docs/research/registers.md`; Zugangsart je Quelle im Quellenregister |
| Entitätsdatenbank, Entity Resolution | offen | |
| Knowledge Graph | offen | Bibliothek gewählt (Cytoscape.js) |
| Universelle Suche über Entitäten | offen | |
| Building Intelligence (Hamburg, Schleswig-Holstein) | offen | Adapter in Arbeit |
| Corporate Intelligence | offen | |
| Document Intelligence | offen | Bibliotheken gewählt (pdf.js, tesseract.js) |
| Investigation Workspace | offen | |
| Änderungserkennung | offen | |
| Datenschutzregeln | fertig als Vorgabe | in `CLAUDE.md`, `docs/dev/AGENT_RULES.md`; Flugdaten ohne Halter, AIS ohne Sportboote |
