# FEATURES — Funktionsumfang gegenüber der Vorgabe

Legende: **fertig** = gebaut und im Browser geprüft · **teilweise** = nutzbar, aber unvollständig · **offen** = noch nicht gebaut.
Stand 20.12.2026, 21 Uhr UTC. Diese Liste beschönigt nichts; was hier „offen" heißt, existiert nicht.

## A · Project ATLAS
| Bereich | Funktion | Stand | Anmerkung |
|---|---|---|---|
| Identität | Name, Untertitel, dunkles Interface, Monospace-Messwerte | fertig | |
| Identität | Drei Designrichtungen mit echten Screenshots | fertig | Orbital (Standard), Terminal, Observatory; Bewertung und Screenshots in `docs/DESIGN_REVIEW.md`, `docs/design/` |
| Identität | Verschiebbare, einklappbare Fenster, gespeicherte Anordnung, Arbeitsbereiche | fertig | Fenster „Arbeitsbereiche“ (Taste W, Leiste, Befehlspalette): 7 Vorlagen (Lagezentrum, Wetter und Pegel Deutschland, Schifffahrt und Seewege, Hamburg 3D, Weltraum, Länderanalyse, Recherche) und eigene Arbeitsbereiche mit Fensteranordnung, Ebenen samt Deckkraft und Optionen, Kamera, Darstellung und Zeit; „Zurück“ macht den letzten Wechsel rückgängig; Austausch als JSON-Datei (Unbekanntes wird verworfen, fehlende Ebenen gemeldet) |
| Globus | Satellitenbild (NASA Blue Marble, Sentinel-2 wolkenfrei 10 m) | fertig | |
| Globus | Astronomisch berechneter Sonnenstand, Tag/Nacht, Nachtlichter | fertig | |
| Globus | Atmosphäre, Sterne, Mond | fertig | |
| Globus | Wolken | teilweise | als Satelliten-Bildebenen (NASA GIBS), keine eigene 3D-Wolkenschicht |
| Globus | Höhenmodell / 3D-Gelände | fertig | Terrarium-Höhenkacheln (AWS Open Data), schaltbar |
| Globus | Gebäude | fertig | OSM weltweit, ALKIS Hamburg und Schleswig-Holstein als 3D-Körper im Nahbereich der Bildmitte (Höhe aus Geschossen geschätzt, wenn die Quelle keine nennt); Hamburger LoD2-Modelle nicht eingebunden |
| Globus | Ländergrenzen, Städtebeschriftung, Gradnetz | fertig | Beschriftung ohne Überlappung |
| Globus | Zoom vom Weltraum bis Straßenebene | teilweise | Satellitenbild bis 10 m; Straßenkarte (OSM) als Basis wählbar |
| Kamera | Freie Kamera, Fly-to, Startansicht, Vollbild | fertig | |
| Kamera | 2D-Karte, 3D-Globus, 2,5D (Columbus) | fertig | |
| Kamera | Gespeicherte Kamerapositionen | fertig | |
| Kamera | Orbitmodus, Touren, automatische Drehung | fertig | Fenster „Ansichten“: Tour fliegt die gespeicherten Ansichten nacheinander an (Verweildauer 4/6/10/20 s), Orbit um die Bildmitte oder um eine gespeicherte Ansicht; jede Bedienung beendet Tour und Orbit; automatische Drehung in den Einstellungen |
| Kamera | Distanz- und Flächenmessung | fertig | Taste M, Leiste oder Befehlspalette: Strecke geodätisch auf dem WGS84-Ellipsoid (je Abschnitt mit Kurs), Fläche auf der flächentreuen Hilfskugel; Beschriftung am Globus, Abstand bis zum Mauszeiger, Rücknahme per Rechtsklick oder Rücktaste, Kopieren; e2e-geprüft gegen eine unabhängige Vincenty-Rechnung |
| Leistung | Hardware-Erkennung, automatische Qualitätsstufen | fertig | niedrig/mittel/hoch/ultra, passt sich an die Bildrate an |
| Daten | Quellenregister mit gemessenem Status | fertig | 43 Quellmodule mit 110 Datensätzen + geprüfte, nicht eingebundene Quellen (`DATA_SOURCES.md`) |
| Daten | Modulares Ebenensystem, einzeln schaltbar, Transparenz, Filter | fertig | 284 Ebenen in 16 Kategorien |
| Daten | Status je Ebene + letzte Aktualisierung | fertig | |
| Daten | Ausfall transparent, gekennzeichnete Cache-Daten | fertig | |
| Ebenen A | Satelliten (SGP4), Starts, Boliden, Polarlicht, Tag-Nacht | fertig | ISS/Gruppen wählbar; Weltraumwetter-Tafel offen |
| Ebenen B | Flugverkehr | teilweise | live im Umkreis der Kamera (adsb.fi); weltweit über OpenSky, aus der Cloud-Umgebung nicht erreichbar; Flughäfen fertig; Routen/Verspätungen offen |
| Ebenen C | Schiffe, Häfen, Meerengen, Seekabel, Pipelines, Schiffsdichte | teilweise | AIS live nur Ostsee/Finnland (offene Quelle); weltweit Dichtekarten und Hafenzählungen |
| Ebenen D | Wetter | teilweise | Regenradar, Warnungen (DWD, NWS), Städtewetter, Seegang, Satellitenbilder; animierte Windfelder offen |
| Ebenen E | Erdbeben, Vulkane, Brände, Stürme, Katastrophen, Pegel | fertig | Tsunami nur über GDACS |
| Ebenen F | Wirtschaft | teilweise | 42 Länderkennzahlen als Karten; Euro-Referenzkurse der EZB (rund 30 Währungen, täglich); Börsen, Rohstoffpreise, Lieferketten offen |
| Ebenen G | Immobilien | offen | Quellen (BIS, OECD) geprüft |
| Ebenen H | Bevölkerung | teilweise | Länderkennzahlen; Dichteraster über NASA GIBS; Wanderungsströme offen |
| Ebenen I | Geopolitik | teilweise | Kennzahlen; Konfliktereignisse, Sanktionen, Wahlen offen |
| Ebenen J | Energie & Rohstoffe | teilweise | Kennzahlen, Offshore-Wind, Pipelines; Kraftwerke, Strompreise offen |
| Ebenen K | Umwelt | teilweise | Luftqualität (UBA, sensor.community, CAMS), 56 NASA-GIBS-Produkte (Aerosole, Schnee, Vegetation, Brände …) |
| Ebenen L | Internet & Digitales | teilweise | Kennzahlen, Seekabel (Europa); Ausfälle, Rechenzentren offen |
| Ebenen M | Nachrichten | teilweise | RSS-Nachrichten öffentlicher Medien mit Länderzuordnung, GDELT, Wikipedia in der Umgebung, WHO-Ausbruchsmeldungen, US-Reisehinweise; ReliefWeb aus der Cloud gesperrt |
| Dossiers | Länderdossier | fertig | Reiter Überblick / Zeitreihen / Befunde: Stammdaten, Ortszeit, Sonnenzeiten, 18 Kennzahlen mit Jahr, Rang und Quelle; 18 Zeitreihen-Diagramme mit Einheit, beobachteten Jahren, Lücken (bleiben Lücken), gestrichelten Prognosen und Median aller Staaten bzw. Weltanteil bei Summen; Tabellenansicht; Befunde der Event Engine; CSV-Export (Tabelle und Zeitreihen mit Quelle, Lizenz, Abrufzeit) |
| Dossiers | Orts- und Punktdossier | fertig | im Inspektor für Orte und angeklickte Punkte: Ortszeit/Zeitzone, Sonnenauf-/-untergang und Sonnenhöhe (berechnet), Modellwetter, UBA-Luftmessstationen, Pegel, Flughäfen mit Linienverkehr, Wikipedia-Artikel in der Nähe, Erdbeben (30 Tage, 300 km), Befunde im Umkreis – jeder Block mit Status, Quelle und Datenstand; Regionsdossiers (Bundesländer, Kreise) offen |
| Dossiers | Vergleich bis sechs Länder | fertig | Fenster „Ländervergleich“ (Leiste, Dossier-Knopf „Zum Vergleich“): bis zu sechs Länder und sechs Kennzahlen, ein Diagramm je Kennzahl, feste Farbe je Land, Tabelle mit eigenem Jahr je Wert (Warnung bei abweichenden Jahren) oder gemeinsamem Jahr mit Median-Zeile; CSV-Export |
| Time Machine | Zeitleiste, Abspielen, Geschwindigkeit, Live | teilweise | wirkt auf zeitabhängige Ebenen und Jahreskarten; historische Grenzen offen |
| Time Machine | Zeitbezug je Ebene: gemessen, rekonstruiert, geschätzt, Prognose, berechnet, aktueller Stand | fertig | Knopf „Zeitbezug“ an der Zeitleiste mit einem Zähler je Art; Fenster mit Art, tatsächlich gezeigtem Stand und verfügbarem Zeitraum jeder aktiven Ebene, Warnung, wenn der gezeigte Stand vom gewählten Zeitpunkt abweicht; Bänder unter der Zeitachse; Ebenen ohne Zeitbezug werden außerhalb von „jetzt“ als „ohne Zeitbezug“ gezählt. Offen: Art je Land bei IWF-Karten, Zeitfilter für Wärmekarten |
| Time Machine | Vorher/Nachher-Vergleich | fertig | Fenster „Zeitvergleich“ (Taste V, Knopf an der Zeitleiste, Befehlspalette): dieselbe Bildebene zu zwei Zeitpunkten links und rechts eines ziehbaren Trenners, Seiten tauschbar; 44 Bildebenen mit Tages- oder Jahresdimension (Hamburger Luftbilder ab 2001 bzw. 2005, 42 NASA-GIBS-Produkte); jede Seite nennt den tatsächlich gezeigten Bildstand – fehlt beim Anbieter ein Bild, zeigt sie das letzte frühere und sagt es |
| Event Engine | Statistische Auffälligkeitserkennung | fertig | 7 Detektoren (Erdbebenrate, Erdbebenhäufungen, Meerengen, Weltraumwetter, Pegel, Luftqualität, Wechselkurse gegen die eigene Schwankungsbreite der letzten zwei Jahre) mit Vergleichsbasis, Datenqualität, Unsicherheit, Quellen; Globus-Ebene und Ereignisfenster. Weitere Detektoren (Brände, Wetter) offen |
| ORION | Assistent | fertig | Fenster „ORION“ (Leiste, Taste O, Befehlspalette): Fragen auf Deutsch oder Englisch über die integrierten Daten, regelbasiert, ohne bezahlte API; 23 Fragearten (Lagebild, Erdbeben, Auffälligkeiten, GDACS, DWD-Warnungen, Pegel, Wetter, Luftqualität, Weltraumwetter, Meerengen, Vulkane, Brände, Raketenstarts, ISS, Nachrichten, Länderdossier, 131 Kennzahlen mit Rang, Ländervergleich, Ebenen, Orte, Ortszeit, Recherche, Hilfe); jede Antwort mit Quelle, Status, Datenstand, Methode und Grenzen; Quellenausfälle werden genannt, keine Ersatzwerte; nummerierte, anklickbare Markierungen auf dem Globus, Kameraflug und passende Ebene („Globus folgt“, abschaltbar); optional lokales Sprachmodell (Ollama) nur zur Zuordnung unklarer Fragen – Antworten kommen immer aus den Daten |
| Live Mode | Kinomodus für zweiten Monitor | fertig | Start über Symbol in der Kopfleiste, Befehlspalette oder `?live=1` (eigenes Fenster, auf Wunsch auf dem zweiten Bildschirm); Kamera kreist um offene Befunde der Event Engine, GDACS-Warnungen und Erdbeben ab M 5 (72 h); Info-Tafel mit Messgröße, Abweichung, Vergleichsbasis, Datenqualität, Unsicherheit, Quelle und Stand; globale Übersicht zwischendurch; UTC-Uhr, vier Kennzahlen mit Quelle und Alter, 7-Tage-Zeitleiste, Nachrichtenband; Pause bei Bedienung, Tastatur (Leertaste, Pfeile, Esc); einstellbare Themen und Verweildauer, gespeicherte Ansichten als Tour; optional Signalton und Sprachansage (nur lokale Systemstimmen) |
| Weitere | Befehlspalette, Tastatursteuerung, Deutsch/Englisch | fertig | |
| Weitere | Universelle Suche | fertig | Befehlspalette (Strg+K): Länder, Orte, Ebenen, Koordinaten, Befehle und Einträge des Recherche-Bestands (ein Treffer öffnet das Dossier); ab drei Zeichen wird die Suche auf Wunsch an die öffentlichen Register übergeben |
| Weitere | Bild- und Videoexport | fertig | Taste P oder Kamerasymbol: PNG mit Fußzeile (Zeitpunkt, Kamera, eingeschaltete Ebenen mit Status und Datenstand, Quellenangaben); Videosymbol: WebM-Aufnahme des Globus mit derselben, jede Sekunde aktualisierten Fußzeile (höchstens 10 min); das Symbol erscheint nur, wenn der Browser Aufnahmen kann |
| Weitere | Tagesbriefing | fertig | Fenster „Tagesbriefing“ (Taste T, Leiste, Befehlspalette; ORION „Lagebild“ bietet es an): 11 Abschnitte – Auffälligkeiten, Erdbeben ab M 4,5 (24 h), GDACS, DWD-Warnungen, Pegel, Meerengen, Weltraumwetter, Vulkane, aktive Feuer, Raketenstarts, Meldungen –, je mit Quellen, Status und Datenstand; ausgefallene Quellen werden genannt; Zeile anklicken zeigt den Eintrag, „Auf dem Globus zeigen“ schaltet die Ebene ein; Druckansicht bzw. PDF mit Quellentabellen; auf Wunsch beim ersten Start eines Tages |
| Weitere | Eigene Ebenen aus Dateien | fertig | GeoJSON, JSON-Datensatzlisten, CSV/TSV (Spalten für Breite/Länge auch deutsch benannt, Dezimalkomma, Grad-Minuten-Sekunden, WKT, geo_point_2d; UTF-8, UTF-16 oder Windows-1252), KML, KMZ und GPX über „Datei laden …“ im Ebenenfenster, die Befehlspalette oder Ablegen auf dem Globus; Umrechnung aus UTM (ETRS89/WGS84, auch mit Zonenvorsatz) und Web-Mercator, gegen PROJ geprüft (< 1 mm); andere Koordinatensysteme werden mit Begründung abgelehnt; Status „EIGENE DATEI“, Inspektor nennt Datei und Format; die Datei bleibt im Browser (IndexedDB, bis 50 MB) und ist nach dem Neuladen wieder da; Zeitangaben einzelner GPX-Punkte werden bewusst nicht ausgewertet |
| Weitere | Favoriten | fertig | Stern an jeder Ebene; eigene Gruppe „Favoriten“ oben im Ebenenfenster |
| Weitere | Datenexport der Ebenen (CSV, GeoJSON) | fertig | Knöpfe in den Ebenendetails: was der Globus zeigt (Filter, Zeitpunkt), Einheiten in den Spaltennamen, ISO-Zeiten, je Zeile Quelle, Lizenz, Status, Datenstand, Abrufzeit; Linien/Flächen als WKT bzw. GeoJSON-Geometrie, Raster als Zellmittelpunkte, Länderkennzahlen im Langformat mit Art des Werts; Bildebenen ohne Export |
| Weitere | Beobachtungsliste (Watchlist) für Länder | fertig | Fenster „Beobachtungsliste“ (Leiste, Befehlspalette, Knopf „Beobachten“ im Länderdossier): bis zu 20 Länder, je Land offene Auffälligkeiten, GDACS-Warnungen, US-Reisehinweis, WHO-Meldungen, Vulkanaktivität, Erdbeben ab M 4,5; Quelle, Status und Stand je Block; „neu seit gesehen“; Beobachtungsliste für Recherche-Entitäten mit Änderungserkennung siehe Teil B |
| Weitere | PDF-Länderbericht | fertig | Knopf „Bericht (PDF)“ im Länderdossier: Kennzahlen mit Jahr, Art, Median, Rang und Quelle, Zeitreihen-Grafiken, offene Auffälligkeiten, aktuelle Meldungen, Quellenverzeichnis; Drucken oder als PDF speichern im Browser |
| Weitere | Verwaltung des Zwischenspeichers (Offline-Kopien) | fertig | Einstellungen → „Zwischenspeicher“: je Datensatz Anzahl, Größe, Alter, Gültigkeit bei Ausfall; einzeln oder alles löschen mit Rückfrage |
| Weitere | Eigene Dashboards, wirtschaftliche Szenarien | offen | Arbeitsbereiche decken gespeicherte Fensteranordnungen ab; Szenarien brauchen ein Modell mit belegten Annahmen |
| Architektur | Startdatei, Adapter, Validierung, Cache, Fehlerbehandlung, Quellenüberwachung, Web Worker | fertig | |
| Architektur | Automatisierte Tests | teilweise | Rauchtest aller Ebenen, Recherche-Ende-zu-Ende-Test, Sichtprüfungs-Tour, Server-Unit-Tests der Event Engine; weitere Unit-Tests offen |
| Dokumentation | 13 Projektdokumente | fertig | |

## B · Advanced Public Intelligence Extension
| Bereich | Stand | Anmerkung |
|---|---|---|
| Quellenrecherche öffentlicher Register | fertig | `docs/research/registers.md`; Zugangsart je Quelle im Quellenregister |
| Entitätsdatenbank, Entity Resolution | fertig (Stufe 1) | SQLite mit Fakten samt Quelle/Datum, starke Kennungen (LEI, Wikidata, Register-Nr.), Zusammenführung nur manuell nach Prüfung; nie über den Namen allein |
| Knowledge Graph | fertig | Cytoscape: Netz/Hierarchie, Tiefe 1–3, Beziehungs- und Belegfilter, Stichtag, Pfadsuche, Knoten erweitern, PNG-Export |
| Universelle Suche über Entitäten | fertig | Recherche-Fenster (lokaler Bestand und Quellen) und Befehlspalette (lokaler Bestand, Übergabe an die Quellen) |
| Building Intelligence (Hamburg, Schleswig-Holstein) | teilweise | Gebäude, Bodenrichtwerte, Denkmäler, Bebauungspläne als Daten/Ebenen; Gebäudeinspektor (Nutzung, Geschosse, Bodenrichtwert, Denkmal, Bebauungsplan; Wohngebäude nur Sachangaben); offen: Änderungserkennung je Gebäude, LoD2-Modelle |
| Corporate Intelligence | teilweise | GLEIF (LEI, Mutter-/Tochtergesellschaften), Wikidata, Lobbyregister (Vertretungen, Auftraggeber, Ausgaben), TED (öffentliche Aufträge und Zuschläge in der EU), USAspending (Aufträge der US-Bundesregierung je Empfänger mit UEI, Unteraufträge, Konzernebene), Direktverweise auf Handelsregister, Unternehmensregister, Bundesanzeiger, DPMA, Transparenzregister, Companies House, OpenCorporates und SEC EDGAR (dort verlangt die SEC eine Kontaktadresse in der Programmkennung, die ATLAS nicht sendet) |
| Forschung und Förderung | fertig (Stufe 1) | ROR (Forschungseinrichtungen, Ober-/Untereinheiten, Standort), OpenAlex (Einrichtungen, Förderer, Veröffentlichungen, Autorenprofile), Crossref (Funder Registry, DOI-Metadaten, geförderte Veröffentlichungen); Zusammenführung nur über Kennungen (ROR, DOI, ORCID, Funder ID, ISNI) |
| Politik und Verwaltung (DE) | fertig (Stufe 1) | abgeordnetenwatch (Mandate, Ausschüsse, Fraktionen, veröffentlichte Nebentätigkeiten), Bundestag DIP (Drucksachen, Plenarprotokolle, Urheber, Ressorts); nur öffentliche Funktion, keine Privatangaben |
| Document Intelligence | offen | Bibliotheken gewählt (pdf.js, tesseract.js) |
| Investigation Workspace | fertig (Stufe 1) | Projekte mit Einträgen, Notizen, Quellen, Ansichten, Graphen; Bericht zum Drucken/als PDF |
| Änderungserkennung | fertig | Beobachtungsliste, tägliche Prüfung, alter/neuer Wert mit Quelle |
| Datenschutzregeln | fertig als Vorgabe | in `CLAUDE.md`, `docs/dev/AGENT_RULES.md`; Flugdaten ohne Halter, AIS ohne Sportboote |
