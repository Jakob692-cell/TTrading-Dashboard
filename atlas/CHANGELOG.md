# CHANGELOG

## 2026-12-21 (Sitzung 4)
- **Cinematic Live Mode** für einen zweiten Bildschirm (`web/src/live/LiveMode.tsx`): automatische Kameraflüge mit
  langsamem Kreisen um offene Befunde, GDACS-Warnungen und starke Erdbeben, Info-Tafel mit Vergleichsbasis und Quelle,
  globale Übersicht, Kennzahlen, UTC-Uhr, 7-Tage-Zeitleiste, Nachrichtenband, Pause bei Bedienung, Tastatursteuerung,
  Einstellungen (Themen, Verweildauer, gespeicherte Ansichten, Ton, Sprachansage nur mit lokaler Stimme), Start auch
  als eigenes Fenster (`?live=1`). Funktionstest `tests/e2e/live.mjs`.
- Globus: Orbit-Modus (`flyOrbit`), Bildschirmprojektion von Punkten, Unterscheidung von Nutzereingaben und
  Programmflügen; ein neuerer Kameraflug beendet einen älteren sauber (vorher konnte die Drehung während eines
  Flugs einsetzen).
- **Länderdossier** mit Reitern Überblick / Zeitreihen / Befunde: 18 Diagramme (ECharts) mit Einheit, Abdeckung,
  Lücken, Prognosen gestrichelt, Median aller Staaten aus demselben Datensatz (nur bei ≥ 60 % Abdeckung) bzw. Anteil am
  Weltwert bei Summen, Rang, Tabellenansicht, CSV-Export (`web/src/features/`).
- **Ländervergleich** bis sechs Länder und sechs Kennzahlen, Jahr je Wert oder gemeinsames Jahr, CSV-Export.
- **Ortsdossier** im Inspektor: Ortszeit, Sonne, Wetter, Luft, Pegel, Flughäfen, Wikipedia, Erdbeben, Befunde im Umkreis.
- **Recherche:** neue Quellen abgeordnetenwatch (Mandate, Ausschüsse, Fraktionen, veröffentlichte Nebentätigkeiten),
  Lobbyregister des Bundestags (Organisationen, Vertretungen, Auftraggeber, Ausgaben), Bundestag DIP (Drucksachen,
  Plenarprotokolle, Urheber), TED (EU-Ausschreibungen und Zuschläge) und Direktverweise auf Handelsregister,
  Unternehmensregister, Bundesanzeiger, DPMAregister, Transparenzregister, EU-Transparenzregister, Companies House,
  OpenCorporates, EU-FTS. Die Suche zeigt Treffer jetzt je Quelle, sobald diese antwortet.
- **3D-Gebäude:** Renderer `custom: 'buildings'` für OSM-Gebäude (weltweit), ALKIS Hamburg und ALKIS Schleswig-Holstein –
  Körper aus Grundriss und Höhe (Geschosse × 3,2 m, wenn die Quelle keine Höhe nennt), gedeckte Farben je Nutzungsklasse,
  Nahbereich um die Bildmitte mit metergenauer Nachführung (`followStep`). **Gebäudeinspektor:** Nutzung, Geschosse,
  Baujahr soweit angegeben, Bodenrichtwert (bei Lage außerhalb jeder Zone die nächste Zone mit Abstand), Denkmal,
  Bebauungsplan; bei Wohngebäuden nur Sachangaben, keine Namen, Adressen oder Bewohner.
- Inspektor: Darstellungsfehler bei Listen ohne Schlüssel (React-Fragment) behoben.

## 2026-12-20 (Sitzung 3)
- **Event Engine:** sechs Detektoren mit Vergleichsbasis aus echten Daten (Erdbebenrate seit 2000, regionale
  Erdbebenhäufungen, Meerengen-Verkehr, geomagnetische Stürme mit Kp-Reihe seit 1932, Pegel, Luftqualität), Ebene
  „Auffälligkeiten", Ereignisfenster mit Reitern, `/api/events`, Server-Unit-Tests (`npm test`).
- **Recherche-Modul (Vorgabe B):** Entitätsdatenbank, GLEIF- und Wikidata-Konnektor, Dossiers, Beziehungsgraph,
  Projekte, Bericht, Beobachtungsliste mit Änderungserkennung, Stecknadeln; Ende-zu-Ende-Test `tests/e2e/intel.mjs`.
- **Neue Quellen:** NASA GIBS (56 Bildprodukte), weitere Basiskarten (34), OSM-Gebäude/Einrichtungen, Hamburg
  (Gebäude, Bodenrichtwerte, Denkmäler, Bebauungspläne), Schleswig-Holstein (Gebäude, Denkmalliste), Geokodierung,
  GovData, RSS-Nachrichten, GDELT, Wikipedia, WHO, US-Reisehinweise, ReliefWeb (aus der Cloud gesperrt), GFZ-Kp.
- Höhenmodell (Terrarium), Kachel-Proxy für Bildebenen, Rückfall auf vorhandene Zeitschritte bei GIBS-Bildern.
- Design-Bewertung der drei Richtungen (`docs/DESIGN_REVIEW.md`); Fenstertitel schneiden Umlaute nicht mehr ab;
  Terminal-Thema mit eigener Warnfarbe.
- Wikidata: Klassentabelle gegen echte Wikidata-Beschriftungen geprüft und korrigiert; höfliche Taktung, optionale
  Kontaktangabe `wikimedia.contact`.
- Katalog: 284 Ebenen, 43 Quellmodule, 110 Datensätze. Neue Dokumente `PROJECT_STATE.md`, `TEST_RESULTS.md`.

## 2026-12-20 (Sitzung 2)
- Startdateien für Windows, macOS, Linux mit automatischem Laden einer portablen Node.js-Laufzeit (Prüfsumme geprüft).
- Quellenregister Teil 2: 83 geprüfte, nicht eingebundene Quellen mit Zugangsart; Register-Dokumente werden
  aus dem laufenden Server erzeugt (`scripts/gen-layer-registry.mjs`).
- 13 Projektdokumente, `README.md`, `CLAUDE.md`.
- Beschriftung ohne Überlappung; Regenradar zeichnet (Bildfolgen werden als Datensatz geladen); Flächenkarten ohne
  Tag-/Nachtschattierung; Legende passt sich dem Inhalt an; Fenster scheinen nicht mehr durch; deutsche Bezeichnungen
  im Länderdossier.
- Ende-zu-Ende-Rauchtest (`tests/e2e/smoke.mjs`) und Sichtprüfungs-Tour (`tests/e2e/tour.mjs`).
- Neue Adapter: EMSC, sensor.community, NASA GIBS (Satellitenprodukte), EMODnet, PortWatch, Launch Library, JPL,
  DONKI, OurAirports, Digitraffic AIS, adsb.fi, OpenSky, Open-Meteo, RainViewer, DWD, NWS, Pegelonline, GVP, NHC, UBA.
- Katalog: 234 Ebenen.

## 2026-12-20 (Sitzung 1, Fortsetzung) — `d8644d0`
- Cesium-Globus (Blue Marble, Sentinel-2, Nachtlichter, Atmosphäre, Qualitätsstufen, Picking, GIBS-Kachelraster).
- Ebenenmanager und Renderer: Punkte, Bewegtobjekte, Linien, Flächen, Bögen, Raster, Werteraster, Wärmebild,
  Choroplethen, Satelliten (SGP4-Worker), Astronomie.
- Oberfläche: Fenstersystem, Ebenenkatalog mit Statusanzeige, Inspektor mit Herkunftsangabe, Legende, Zeitleiste,
  Ereignisliste, Ticker, Befehlspalette, Einstellungen, Quellenregister, Länderdossier Stufe 1.

## 2026-12-19/20 (Sitzung 1) — `e7d21ee`, `e75178a`, `4bb2bb0`
- Serverkern: Datenhub, Cache, Abrufschicht, automatisch entdeckte Quellenadapter, Ebenen-Vertrag.
- Erste Quellen: USGS, EONET, GDACS, CelesTrak, SWPC, FIRMS, 131 Länderkennzahlen (Weltbank, IMF, OWID).
- Recherche: Technik, Live-Quellen, Register (`docs/research/`). Adapter-Leitfaden und Agentenregeln (`docs/dev/`).
