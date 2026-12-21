# PROJECT_STATE — Wo ATLAS steht

Stand: **20.12.2026, ca. 21:10 UTC** · Zweig `claude/admiring-shannon-mvylsd` · letzter Stand siehe `git log -1`.
Dieses Dokument ist der Einstieg für jede neue Sitzung. Danach `NEXT_STEPS.md`, dann `ARCHITECTURE.md`.

## Starten
| Weg | Befehl |
|---|---|
| Doppelklick (Eigentümer) | `ATLAS-Start.bat` (Windows) · `ATLAS-Start.command` (macOS) · `ATLAS-Start.sh` (Linux) – lädt bei Bedarf eine portable Node.js-Laufzeit |
| Entwicklung | `NODE_USE_ENV_PROXY=1 node server/index.mjs --port 8484` (Variable nur in der Cloud-Umgebung nötig), dann http://localhost:8484/ |
| Client mit Neuladen | `npm run dev` (Vite, Port 5173, leitet `/api` an 8484 weiter) |
| Bauen | `npm run typecheck` · `npm run build` (schreibt `dist/`, wird eingecheckt) |
| Tests | `npm test` (Server-Unit-Tests) · `node tests/e2e/smoke.mjs` (alle Ebenen im Browser) · `node tests/e2e/intel.mjs` (Recherche-Modul) |
| Einzelprüfungen | `node scripts/try.mjs <datensatz> [k=v]` · `--layers` · `node scripts/try-osint.mjs <konnektor> search "<q>"` · `node scripts/try-events.mjs [detektor]` |

Daten und Einstellungen liegen in `var/` (nicht eingecheckt): SQLite-Datenbank mit Cache, Quellenzustand, Recherche-Daten,
Ereignissen und Einstellungen. Optionale Zugangsdaten/Kontakte: Fenster „Einstellungen" (siehe `OWNER_ACTIONS.md`).

## Was funktioniert (im Browser geprüft, Belege in `TEST_RESULTS.md`)
- **Globus:** CesiumJS; Blue Marble, Sentinel-2 wolkenfrei (10 m), Nachtlichter, astronomisch berechneter Sonnenstand,
  Atmosphäre, Sterne, Mond, Höhenmodell (Terrarium-Kacheln, AWS Open Data, direkt im Browser geladen), Grenzen, Ortsnamen ohne
  Überlappung, Gradnetz; 3D-Globus, 2D-Karte, 2,5D; automatische Qualitätsstufen; Kamerapositionen speichern; Vollbild;
  Bildschirmfoto.
- **Ebenen:** 284 Ebenen-Spezifikationen in 16 Kategorien (inkl. „Auffälligkeiten"), 43 Quellmodule, 110 Datensätze.
  Jede Ebene mit Status (LIVE … NICHT VERFÜGBAR), Datenstand, Quelle, Lizenz; Ausfälle werden angezeigt,
  Cache-Kopien gekennzeichnet. Letzter Volltest: 150 von 156 getesteten Ebenen OK; die 6 Fehler sind Quellen, die aus
  der Cloud-Umgebung gesperrt oder gedrosselt sind (siehe `BUGS.md`).
- **Bildebenen:** 56 NASA-GIBS-Produkte (inkl. geostationärer 10-Minuten-Bilder mit Rückfall auf vollständige
  Zeitschritte), 34 weitere Basis-/Fachkarten (u. a. Hamburg/Schleswig-Holstein-Luftbilder, Bodenrichtwerte, Denkmäler).
- **Event Engine (neu):** sechs Detektoren vergleichen Live-Daten mit dokumentierter Vergleichsbasis – weltweite Rate
  starker Erdbeben (seit 2000), regionale Erdbebenhäufungen (5 Jahre, 5°-Felder), Schiffsverkehr an 28 Meerengen
  (12 Monate + Vorjahr), geomagnetische Stürme (Kp seit 1932, GFZ), Pegel gegen amtliche Kennwerte, Luftqualität gegen
  Schwellen der 39. BImSchV. Jeder Befund: Abweichung, Vergleichsbasis, Datenqualität, Unsicherheit, Quellen,
  zugrunde liegende Beobachtungen; keine Ursachenbehauptungen; veraltete Daten bestätigen nie einen Befund.
  Anzeige: Ebene „Auffälligkeiten" (pulsierende Rauten), Fenster „Ereignisse" mit Reitern Auffälligkeiten /
  Meldungen / Detektoren, Hinweis bei neuen Befunden.
- **Recherche-Modul (Vorgabe B):** Entitätsdatenbank mit Fakten samt Quelle und Datum, Konnektoren GLEIF,
  Wikidata (aus der Cloud oft HTTP 429), abgeordnetenwatch, Lobbyregister, Bundestag DIP, TED und Direktverweise auf
  Register ohne offene Schnittstelle (Handelsregister, Bundesanzeiger, DPMA u. a.), Dossier je Entität, Beziehungsgraph (Netz/Hierarchie, Tiefe 1–3,
  Belegfilter, Stichtag, Pfadsuche, PNG), Projekte mit Notizen/Quellen/Ansichten, Bericht zum Drucken/als PDF,
  Beobachtungsliste mit Änderungserkennung (alter/neuer Wert + Quelle), Kandidaten-Zusammenführung nur manuell,
  Stecknadeln auf dem Globus. Datenschutzregeln aus `docs/dev/OSINT_SPEC.md` §1.
- **Oberfläche:** drei Designrichtungen (Orbital = Standard, Terminal, Observatory; Bewertung in
  `docs/DESIGN_REVIEW.md`), verschieb-/einklappbare Fenster, Befehlspalette (Strg+K), Deutsch/Englisch,
  Zeitleiste mit Abspielen, Ticker, Inspektor mit Herkunftsangabe.
- **Dossiers (neu):** Länderdossier mit Reitern Überblick / Zeitreihen / Befunde (18 Diagramme mit Einheit, Lücken,
  Prognosen, Median aller Staaten, Rang, CSV-Export), Ländervergleich bis sechs Länder, Ortsdossier im Inspektor
  (Zeit, Sonne, Wetter, Luft, Pegel, Flughäfen, Wikipedia, Erdbeben, Befunde im Umkreis).

- **3D-Gebäude (neu):** OSM weltweit, ALKIS Hamburg und Schleswig-Holstein als Körper im Nahbereich der Bildmitte;
  Gebäudeinspektor mit Bodenrichtwert, Denkmal, Bebauungsplan; private Wohngebäude nur mit Sachangaben.

## Gerade in Arbeit
- ORION-Assistent (regelbasiert, optional lokales Ollama) – noch nicht eingecheckt.

## Nicht gebaut (Details und Reihenfolge in `NEXT_STEPS.md`)
ORION-Assistent, Time-Machine-Vergleich (Schieberegler, zwei Zeitpunkte), Messwerkzeug, Touren,
Wind-Animation, Document Intelligence (OCR/PDF), Entitätssuche in der Befehlspalette, Tagesbriefing, Video-Export,
eigene Dashboards, wirtschaftliche Szenarien.

## Umgebungsbedingte Grenzen (Cloud-Container, nicht ATLAS)
OpenSky (Zeitüberschreitung), Open-Meteo (HTTP 429), overpass-api.de und photon.komoot.io (Verbindungsabbruch),
data.europa.eu (403), suche.transparenz.hamburg.de (503), Wikidata (häufig 429), ReliefWeb (Firewall sperrt die
ATLAS-Kennung). Auf einem Heimanschluss können diese Quellen funktionieren; ATLAS zeigt in jedem Fall den echten Zustand.

## Regeln
Siehe `CLAUDE.md` (harte Regeln des Eigentümers) und `docs/dev/AGENT_RULES.md`.
