# CHANGELOG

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
