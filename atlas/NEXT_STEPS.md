# NEXT_STEPS — Priorisierte nächste Arbeit

Reihenfolge = Priorität. Vor Beginn `PROJECT_STATE.md` lesen, Server starten, `npm test` und Rauchtest laufen lassen.
Stand 21.12.2026, 18:30 Uhr UTC.

## 0 · Hilfsagenten
Nichts offen: Länderdossier, Ländervergleich, Ortsdossier, Recherche-Konnektoren und 3D-Gebäude sind am 21.12.2026
eingecheckt.

## 1 · Sichtbare Hauptfunktionen der Vorgabe
- ~~Cinematic Live Mode~~ – erledigt am 21.12.2026 (`web/src/live/`). Offen dort: Wetter-/Satellitenanimationen als
  eigenes Thema (RainViewer-Radar, GIBS-Zeitreihen), Befunde neuer Detektoren automatisch einbeziehen (geschieht über die
  Event Engine von selbst).
- ~~ORION~~ – erledigt am 21.12.2026 (`web/src/orion/`, `server/api/orion.mjs`). Offen dort: weitere Fragearten
  (Schiffe/AIS im Umkreis, Flugverkehr, Bildebenen eines Datums, Entitäten), Antworten als Diagramm, Test mit einem
  echten lokalen Modell (bisher nur mit einer Attrappe geprüft). Eine bezahlte Cloud-API ist bewusst nicht eingebaut.
- ~~Tagesbriefing als eigenes Fenster mit Druck/PDF~~ – erledigt am 21.12.2026 (`web/src/features/Briefing.tsx`).
- ~~Bild- und Videoexport mit Quellenangaben~~ – erledigt am 21.12.2026 (`web/src/features/capture.ts`).
- ~~Eigene Dateien als Ebenen~~ – erledigt am 21.12.2026 (`web/src/layers/userfiles.ts`). Offen dort: Shapefile und
  GeoPackage, Farbwahl je Datei, Zeitfilter über eine Zeitspalte, Gauß-Krüger mit Datumsumrechnung.
- ~~Einstellungsbereich „Dienste und Zugangsdaten“~~ – erledigt am 21.12.2026 (`web/src/ui/Services.tsx`). Neue
  Schlüssel erscheinen dort automatisch, sobald ein Adapter sie mit `config: [...]` deklariert und liest.
- ~~Time Machine: Vorher/Nachher-Vergleich~~ – erledigt am 21.12.2026 (`web/src/features/TimeCompare.tsx`).
- ~~Kennzeichnung GEMESSEN / REKONSTRUIERT / GESCHÄTZT / PROGNOSE in der Zeitleiste~~ – erledigt am 21.12.2026
  (`web/src/features/timeRef.ts`, `TimeRefUI.tsx`). Offen dort: Art je Land bei den IWF-Karten (die Schnittstelle
  sagt nicht, ab welchem Jahr ein Land geschätzt ist; die WEO-Gesamtdatei mit „Estimates Start After“ wäre die
  Quelle), Zeitfilter für Wärmekarten (`heat`). Offen beim Zeitvergleich: Vergleich auch für Bildfolgen
  (geostationär, Radar) und für Datenebenen (zwei Zeitpunkte als Differenz).
- ~~Messwerkzeug~~ (Strecke, Fläche, geodätisch) – erledigt am 21.12.2026 (`web/src/features/Measure.tsx`).
- ~~Touren und Orbitmodus~~ – erledigt am 21.12.2026 (Fenster „Ansichten“, `web/src/ui/panels.tsx`).
- ~~Arbeitsbereiche, Favoriten, Datenexport der Ebenen (CSV/GeoJSON)~~ – erledigt am 21.12.2026
  (`web/src/features/Workspaces.tsx`, `layerExport.ts`). Offen dort: Arbeitsbereiche über mehrere Bildschirme
  (Fenster des Live Mode einbeziehen), Export als GeoPackage/KML.
- ~~Beobachtungsliste für Länder, PDF-Länderbericht, Verwaltung des Zwischenspeichers~~ – erledigt am 21.12.2026
  (`web/src/features/Watchlist.tsx`, `countryReport.ts`, `web/src/ui/CacheSection.tsx`, `server/api/cache.mjs`).
  Offen dort: Beobachtungsliste mit Benachrichtigung (Ton/Systemmeldung) bei neuen Einträgen; Bericht für Regionen.
- ~~Live-Kameras von Behörden~~ – erledigt am 21.12.2026 (`server/sources/cams.mjs`, `server/api/cams.mjs`,
  `web/src/features/Cams.tsx`; Singapur, Finnland, Hongkong, Kalifornien mit Live-Video; Kamerawand). Offen dort:
  TfL JamCams (London) und NZTA (Neuseeland) einbinden, sobald ihre Nutzungsbedingungen gelesen werden können (aus
  der Cloud-Umgebung HTTP 403 bzw. nicht auffindbar); weitere amtliche Kameranetze mit offener Lizenz suchen (z. B.
  Straßenverwaltungen in Europa, US-Bundesstaaten mit offenen 511-Daten ohne Schlüssel); Kamerawand mit Live-Video in
  den Kacheln (bisher nur Standbilder); Kameras im Live Mode. Optional mit Schlüssel (dann über „Dienste und
  Zugangsdaten“): Ontario 511, LTA DataMall (alle Kameras Singapurs).

## 2 · Event Engine ausbauen
- ~~Wechselkurs-Tagesbewegungen gegen historische Volatilität (EZB-Referenzkurse)~~ – erledigt am 21.12.2026
  (`server/sources/ecb.mjs`, Detektor `fx-move` in `server/events/detectors.mjs`).
- Weitere Detektoren mit echter Vergleichsbasis: Brandherde je Land gegen saisonalen Verlauf (FIRMS-Verlauf in SQLite
  aufbauen), Temperatur-/Niederschlagsanomalien (Open-Meteo-Archiv, sobald erreichbar), GDELT-Berichtsvolumen je Land.
  Befunde ins Länderdossier und in den Live Mode.

## 3 · Recherche-Modul (Vorgabe B)
- ~~Entitäten in der Befehlspalette/Universalsuche~~ – erledigt am 21.12.2026 (`web/src/ui/Palette.tsx`).
- ~~Weitere Konnektoren ROR, OpenAlex, Crossref, USAspending; SEC EDGAR als Verweis~~ – erledigt am 21.12.2026.
  Offen: OpenCorporates/Companies House nur mit Schlüssel bzw. als Verweis; EU-Finanztransparenzsystem (FTS) und
  OECD als Recherche-Quellen.
- ~~Document Intelligence: pdf.js + tesseract.js im Browser, Volltextsuche, Tabellen, Kennzahlen; jede Aussage mit
  Fundstelle~~ – erledigt am 21.12.2026 (Reiter „Dokumente“, `server/api/docs.mjs`, `server/osint/docintel.mjs`,
  `web/src/intel/Docs.tsx`, `docproc.ts`). Offen: Tabellen über Seitengrenzen und Kennzahlen in Tabellen, deren Einheit
  nur in der Überschrift steht („in Mio. €“); DOCX/XLSX; Personen-Funktionen aus Dokumenten als Vorschlag ins
  Dossier übernehmen (nur nach Bestätigung, nie über den Namen allein); Texterkennung weiterer Sprachen.
- Geokodierung von Geschäftsadressen (Nominatim nur auf Klick) für Stecknadeln.

## 4 · Weitere Quellen
- ~~Energy-Charts: Strommix, Anteil Erneuerbarer und Handelssaldo je Land~~ – erledigt am 21.12.2026
  (`server/sources/energycharts.mjs`, drei Länderflächen-Ebenen „Strom: …“, ORION-Frageart „Strom“). Prüfen: Dänemark,
  Ukraine und Montenegro antworteten am 21.12.2026 mit HTTP 404 – bleibt das so, aus `COUNTRIES` nehmen und
  dokumentieren (bis dahin im Inspektor als fehlgeschlagen, neuer Versuch alle 6 Stunden). Offen dort: Day-ahead-Börsenpreise
  (`/v2/price`, je Gebotszone ein Abruf am Tag; offen lizenziert nur für AT, BE, CH, CZ, DE-LU, DK1, DK2, FR, HU,
  IT-North, NL, NO2, PL, SE4, SI – andere Zonen nicht verwenden; Länder mit mehreren Zonen nicht als eine Fläche
  färben); installierte Leistung je Energieträger (`/v2/installed_power`) im Inspektor; Großbritannien aus einer
  vollständigen Quelle (Elexon, Bedingungen prüfen); Event-Engine-Detektor (z. B. Anteil Erneuerbarer gegen den
  eigenen 365-Tage-Verlauf aus `/v2/ren_share_daily_avg`).
- Wirtschaft (EZB-Leitzinsen, Eurostat, OECD, BIS, UNHCR, WITS), Energie/Digital/Konflikt (Kraftwerke, PeeringDB, IODA,
  UCDP), Wetter (MeteoAlarm, Tsunami-Warnungen), Wind-Animation (GFS). Zugangsart je Quelle: `DATA_SOURCES.md`.

## 5 · Qualität und Betrieb
- Unit-Tests für Hub-Cache (erster Test: voriges Ergebnis nach Neustart, `tests/server/hub.test.mjs`), Statuslogik,
  Ebenen-Validierung, Parser.
- Bündel aufteilen (4,4 MB), Antwortkompression.
- Messung auf echter Hardware, Windows-/macOS-Startdatei ausführen (siehe `TEST_RESULTS.md`, „nicht getestet").
- Observatory-Thema: Hierarchie der Beschriftungen nachschärfen (`docs/DESIGN_REVIEW.md`).
