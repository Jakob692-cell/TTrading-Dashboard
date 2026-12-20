# NEXT_STEPS — Priorisierte nächste Arbeit

Reihenfolge = Priorität. Vor Beginn `PROJECT_STATE.md` lesen, Server starten, `npm test` und Rauchtest laufen lassen.
Stand 20.12.2026, 21 Uhr UTC.

## 0 · Ergebnisse der laufenden Hilfsagenten übernehmen
Prüfen, testen, einchecken: 3D-Gebäude-Renderer + Gebäudeinspektor; Recherche-Konnektoren abgeordnetenwatch,
Lobbyregister, DIP, TED, Registerverweise; Länderdossier-Diagramme, Ländervergleich, Ortsdossier.
Danach `node scripts/gen-layer-registry.mjs` (Register-Dokumente) und Rauchtest.

## 1 · Sichtbare Hauptfunktionen der Vorgabe
- **Cinematic Live Mode** (zweiter Monitor): langsame Rotation, automatische Kameraflüge zu offenen Befunden der Event
  Engine und frischen Ereignissen (Erdbeben, GDACS), Info-Tafel mit Vergleichswerten, UTC-Uhr, Ticker, Kennzahlen,
  konfigurierbare Touren; optional leiser Ton und Sprachansage (Web Speech API, ohne Cloud-Dienst).
- **ORION** – ohne kostenpflichtige API nutzbar: regelbasierte Fragen über die integrierten Daten („stärkste Beben diese
  Woche", „Pegel Elbe", „Auffälligkeiten Schifffahrt", „Dossier Japan"), Antworten mit Quellen, schaltet Ebenen,
  fliegt die Kamera. Optional lokal Ollama; optional Anthropic-API (vorher Skill `claude-api` lesen).
- **Time Machine:** Vorher/Nachher-Schieberegler für Bildebenen (`ImageryLayer.splitDirection`), zwei Zeitpunkte
  nebeneinander, Kennzeichnung GEMESSEN / REKONSTRUIERT / GESCHÄTZT / PROGNOSE in der Zeitleiste.
- **Messwerkzeug** (Strecke, Fläche, geodätisch), **Touren**, **Orbitmodus**.

## 2 · Event Engine ausbauen
Weitere Detektoren mit echter Vergleichsbasis: Brandherde je Land gegen saisonalen Verlauf (FIRMS-Verlauf in SQLite
aufbauen), Temperatur-/Niederschlagsanomalien (Open-Meteo-Archiv, sobald erreichbar), Wechselkurs-Tagesbewegungen gegen
historische Volatilität (EZB-Referenzkurse), GDELT-Berichtsvolumen je Land. Befunde ins Länderdossier und in den Live Mode.

## 3 · Recherche-Modul (Vorgabe B)
- Entitäten in der Befehlspalette/Universalsuche.
- Weitere Konnektoren: SEC EDGAR (Kontakt-Einstellung `sec.contact` vorhanden), ROR, OpenAlex, Crossref,
  USAspending; OpenCorporates/Companies House nur mit Schlüssel bzw. als Verweis.
- Document Intelligence: pdf.js + tesseract.js im Browser, Volltextsuche, Tabellen, Kennzahlen; jede Aussage mit
  Fundstelle (Seite/Abschnitt) im Originaldokument.
- Geokodierung von Geschäftsadressen (Nominatim nur auf Klick) für Stecknadeln.

## 4 · Weitere Quellen
Wirtschaft (EZB, Eurostat, OECD, BIS, UNHCR, WITS), Energie/Digital/Konflikt (Energy-Charts, Kraftwerke, PeeringDB,
IODA, UCDP), Wetter (MeteoAlarm, Tsunami-Warnungen), Wind-Animation (GFS). Zugangsart je Quelle: `DATA_SOURCES.md`.

## 5 · Qualität und Betrieb
- Unit-Tests für Hub-Cache, Statuslogik, Ebenen-Validierung, Parser.
- Bündel aufteilen (4,4 MB), Antwortkompression.
- Messung auf echter Hardware, Windows-/macOS-Startdatei ausführen (siehe `TEST_RESULTS.md`, „nicht getestet").
- Observatory-Thema: Hierarchie der Beschriftungen nachschärfen (`docs/DESIGN_REVIEW.md`).
