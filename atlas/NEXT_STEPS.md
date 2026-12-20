# NEXT_STEPS — Priorisierte nächste Arbeit

Für die nächste Sitzung. Reihenfolge = Priorität. Vor Beginn `PROJECT_STATE.md` lesen, Server starten, Rauchtest laufen lassen.

## 1 · Globus vervollständigen
- **Höhenmodell:** `CustomHeightmapTerrainProvider` mit Terrarium-Kacheln (Mapterhorn oder AWS Open Data). Kacheln ohne
  CORS über eine Serverroute `/api/tiles/...` holen (feste Vorlagen, kein offener Proxy). Einstellung „Gelände" existiert.
- **Kachel-Proxy:** Der Client erzeugt für Raster mit `style.proxy: true` bereits `/api/tiles/<ebene>/{z}/{x}/{y}` –
  die Serverroute fehlt. Zieladresse aus der Ebenen-Spec bilden, Antwort cachen.
- **Gebäude:** Renderer `custom: 'buildings'` (extrudierte Grundrisse) und Hamburg LoD2 als `Cesium3DTileset`
  (`https://www.daten-hamburg.de/gdi3d/datasource-data/LoD2/tileset.json`, CORS prüfen).
- **Messwerkzeug** (Strecke, Fläche), **Touren**, **Orbitmodus**.
- **Wind-Animation:** Renderer `custom: 'wind'` + GFS-Adapter (GRIB2-Dekoder in `server/lib/grib2.mjs` begonnen? – prüfen).

## 2 · Dossiers und Zeit
- Länderdossier: Zeitreihen-Diagramme (ECharts; vorher Skill `dataviz` lesen), Wetter der Hauptstadt, Ereignisse im
  Land, Nachrichten, Vergleich mit Weltwert, Quellenliste, CSV-/PDF-Export.
- Städte-Dossier (Ortszeit, Sonne, Wetter, Luftqualität, Bevölkerung, nächste Pegel/Flughäfen).
- Vergleich bis sechs Länder (Fenster `compare` ist im Zustand vorgesehen).
- Time Machine: Vorher/Nachher-Schieberegler für Bildebenen (`ImageryLayer.splitDirection`), Vergleich zweier
  Zeitpunkte, historische Grenzen (Quelle und Lizenz prüfen, als „REKONSTRUIERT" kennzeichnen).

## 3 · Intelligenz
- **Event Engine** (Server): Auffälligkeiten mit echter Statistik – z. B. Erdbebenrate je Region gegen Mehrjahresmittel,
  Brandherde je Land gegen saisonalen Verlauf (Verlauf in SQLite aufbauen), PortWatch-Durchfahrten gegen 90-Tage-Mittel
  und Vorjahr, Pegel gegen Kennwerte, Kp-Index, Luftgrenzwerte. Jedes Ereignis mit Abweichung, Datenqualität, Quellen,
  Unsicherheit; keine Ursachenbehauptungen.
- **Cinematic Live Mode:** langsame Rotation, Kameraflüge zu Ereignissen, UTC-Uhr, Ticker, Kennzahlen.
- **ORION:** regelbasierte Abfragen über die integrierten Daten (ohne kostenpflichtige API nutzbar); optional Ollama
  lokal oder Anthropic-API (vorher Skill `claude-api` lesen). Antworten mit Quellen, Ebenen schalten, Kamera steuern.

## 4 · OSINT-Erweiterung (Vorgabe B)
Zuerst `docs/dev/OSINT_SPEC.md` schreiben (Tabellen, IDs, Regeln für Entity Resolution, Datenschutzprüfung). Dann:
Entitäts- und Kantentabellen in SQLite (FTS5 für Suche) → Konnektoren (Wikidata, GLEIF, Lobbyregister, Bundestag DIP,
abgeordnetenwatch, TED, OpenAlex, ROR; Handelsregister/Unternehmensregister/Bundesanzeiger nur als Verweis) →
Knowledge Graph (Cytoscape) → universelle Suche → Building Intelligence Hamburg/SH → Document Intelligence
(pdf.js, tesseract.js) → Investigation Workspace → Änderungserkennung.

## 5 · Weitere Quellen (Adapter)
Wirtschaft (ECB, Eurostat, OECD, BIS, Frankfurter, UNHCR, WITS), Energie/Digital/Konflikt (Energy-Charts, Kraftwerke,
PeeringDB, IODA, UCDP), Nachrichten (GDELT, ReliefWeb, Wikipedia, WHO, RSS), Wetter (MeteoAlarm, Tsunami).
Zugangsart je Quelle: `DATA_SOURCES.md`, Teil 2.

## 6 · Qualität
- Server-Tests (`tests/server/`, `node --test`): Hub-Cache, Statuslogik, Ebenen-Validierung, Parser.
- Schriftliche Bewertung der drei Designrichtungen (`docs/DESIGN_REVIEW.md`) anhand der Tour-Screenshots.
- Messung auf echter Hardware (Bildrate, Speicher), Windows-/macOS-Startdatei ausführen.
- Bündel aufteilen, Antwortkompression.
