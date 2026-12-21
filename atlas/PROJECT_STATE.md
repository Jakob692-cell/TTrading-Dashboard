# PROJECT_STATE — Wo ATLAS steht

Stand: **21.12.2026, ca. 19:00 Uhr UTC** · Zweig `claude/admiring-shannon-mvylsd` · letzter Stand siehe `git log -1`.
Dieses Dokument ist der Einstieg für jede neue Sitzung. Danach `NEXT_STEPS.md`, dann `ARCHITECTURE.md`.

## Starten
| Weg | Befehl |
|---|---|
| Doppelklick (Eigentümer) | `ATLAS-Start.bat` (Windows) · `ATLAS-Start.command` (macOS) · `ATLAS-Start.sh` (Linux) – lädt bei Bedarf eine portable Node.js-Laufzeit |
| Entwicklung | `NODE_USE_ENV_PROXY=1 node server/index.mjs --port 8484` (Variable nur in der Cloud-Umgebung nötig), dann http://localhost:8484/ |
| Client mit Neuladen | `npm run dev` (Vite, Port 5173, leitet `/api` an 8484 weiter) |
| Bauen | `npm run typecheck` · `npm run build` (schreibt `dist/`, wird eingecheckt) |
| Tests | `npm test` (Server-Unit-Tests) · `node tests/e2e/smoke.mjs` (alle Ebenen im Browser) · `node tests/e2e/intel.mjs` (Recherche-Modul) · `node tests/e2e/orion.mjs` (ORION) · `node tests/e2e/live.mjs` (Live Mode) · `node tests/e2e/tools.mjs` (Messen, Tour/Orbit, Zeitvergleich, Einstellungen) · `briefing.mjs`, `capture.mjs`, `userfiles.mjs`, `workspaces.mjs`, `watchlist.mjs`, `report.mjs`, `timeref.mjs`, `cams.mjs`, `docs.mjs`, `power.mjs` (Tagesbriefing, Bild/Video, eigene Dateien, Arbeitsbereiche/Export, Beobachtungsliste, Länderbericht/Zwischenspeicher, Zeitbezug, Live-Kameras, Dokumentenanalyse, Strom in Europa) · Rauchtest fortsetzen: `--after <ebene>` |
| Einzelprüfungen | `node scripts/try.mjs <datensatz> [k=v]` · `--layers` · `node scripts/try-osint.mjs <konnektor> search "<q>"` · `node scripts/try-events.mjs [detektor]` |

Daten und Einstellungen liegen in `var/` (nicht eingecheckt): SQLite-Datenbank mit Cache, Quellenzustand, Recherche-Daten,
Ereignissen und Einstellungen. Optionale Zugangsdaten/Kontakte: Fenster „Einstellungen" → „Dienste und Zugangsdaten" (siehe `OWNER_ACTIONS.md`).

## Was funktioniert (im Browser geprüft, Belege in `TEST_RESULTS.md`)
- **Globus:** CesiumJS; Blue Marble, Sentinel-2 wolkenfrei (10 m), Nachtlichter, astronomisch berechneter Sonnenstand,
  Atmosphäre, Sterne, Mond, Höhenmodell (Terrarium-Kacheln, AWS Open Data, direkt im Browser geladen), Grenzen, Ortsnamen ohne
  Überlappung, Gradnetz; 3D-Globus, 2D-Karte, 2,5D; automatische Qualitätsstufen; Kamerapositionen speichern; Vollbild;
  Bildschirmfoto.
- **Ebenen:** 292 Ebenen-Spezifikationen in 17 Kategorien (inkl. „Auffälligkeiten" und „Live-Kameras"), 49 Quellmodule, 118 Datensätze.
  Jede Ebene mit Status (LIVE … NICHT VERFÜGBAR), Datenstand, Quelle, Lizenz; Ausfälle werden angezeigt,
  Cache-Kopien gekennzeichnet. Letzter Volltest (21.12.2026, 18:53 UTC): 162 von 168 getesteten Ebenen OK; 4 Fehler sind
  Quellen, die aus der Cloud-Umgebung gesperrt oder gedrosselt sind (siehe `BUGS.md`), 2 waren einzelne NASA-GIBS-Kacheln
  ohne CORS-Kopfzeile (wie im Lauf davor; bei der Nachprüfung damals wieder normal).
- **Bildebenen:** 56 NASA-GIBS-Produkte (inkl. geostationärer 10-Minuten-Bilder mit Rückfall auf vollständige
  Zeitschritte), 34 weitere Basis-/Fachkarten (u. a. Hamburg/Schleswig-Holstein-Luftbilder, Bodenrichtwerte, Denkmäler).
- **Live-Kameras (neu):** vier Ebenen mit über 5 000 Kameras von Behörden – Singapur (LTA über data.gov.sg, derzeit
  nur 8), Finnland (Fintraffic, 806 Standorte), Hongkong (Transport Department, 975), Kalifornien (Caltrans, 3 457,
  viele mit Live-Video). Inspektor mit neuestem Bild, Aufnahmezeit, Alter und Herkunft der Zeitangabe; Live-Video
  direkt vom Server der Behörde (hls.js); Kamerawand (Taste K) mit bis zu 12 Kameras. Bilder nur beim Öffnen,
  höchstens 30 s im Arbeitsspeicher, nie gespeichert; keine Bildauswertung, kein Bildarchiv.
- **Strom in Europa (neu):** drei Länderflächen-Ebenen aus Energy-Charts (Fraunhofer ISE, CC BY 4.0) – Anteil
  Erneuerbarer an der Erzeugung, an der Last, Import/Export-Saldo – für 36 Länder, gemessene Werte meist rund zwei
  Stunden verzögert (VERZÖGERT). Je Land das letzte Intervall mit eigenem Zeitstempel; Inspektor mit allen
  Energieträgern in MW; Zeitleiste über die letzten 24 Stunden; CSV-Export. Schonender Abruf (ein Land je 31 s,
  jedes Land höchstens stündlich): nach dem ersten Einschalten füllt sich die Karte über rund 20 Minuten.
- **Event Engine (neu):** sieben Detektoren vergleichen Live-Daten mit dokumentierter Vergleichsbasis – weltweite Rate
  starker Erdbeben (seit 2000), regionale Erdbebenhäufungen (5 Jahre, 5°-Felder), Schiffsverkehr an 28 Meerengen
  (12 Monate + Vorjahr), geomagnetische Stürme (Kp seit 1932, GFZ), Pegel gegen amtliche Kennwerte, Luftqualität gegen
  Schwellen der 39. BImSchV, Tagesbewegungen der Euro-Referenzkurse gegen die eigene Schwankungsbreite (730 Tage, EZB). Jeder Befund: Abweichung, Vergleichsbasis, Datenqualität, Unsicherheit, Quellen,
  zugrunde liegende Beobachtungen; keine Ursachenbehauptungen; veraltete Daten bestätigen nie einen Befund.
  Anzeige: Ebene „Auffälligkeiten" (pulsierende Rauten), Fenster „Ereignisse" mit Reitern Auffälligkeiten /
  Meldungen / Detektoren, Hinweis bei neuen Befunden.
- **Recherche-Modul (Vorgabe B):** Entitätsdatenbank mit Fakten samt Quelle und Datum, Konnektoren GLEIF,
  Wikidata (aus der Cloud oft HTTP 429), abgeordnetenwatch, Lobbyregister, Bundestag DIP, TED, ROR, OpenAlex,
  Crossref, USAspending und Direktverweise auf Register ohne offene Schnittstelle (Handelsregister, Bundesanzeiger,
  DPMA, SEC EDGAR u. a.), Dossier je Entität, Beziehungsgraph (Netz/Hierarchie, Tiefe 1–3,
  Belegfilter, Stichtag, Pfadsuche, PNG), Projekte mit Notizen/Quellen/Ansichten, Bericht zum Drucken/als PDF,
  Beobachtungsliste mit Änderungserkennung (alter/neuer Wert + Quelle), Kandidaten-Zusammenführung nur manuell,
  Stecknadeln auf dem Globus. Datenschutzregeln aus `docs/dev/OSINT_SPEC.md` §1.
- **Dokumentenanalyse (neu, Vorgabe B §7/§8):** Recherche-Fenster, Reiter „Dokumente“. Veröffentlichte Dokumente als
  Datei oder per Adresse (nur öffentliche Adressen) – PDF, HTML, CSV, XML, JSON, Text. PDF-Text mit Zeichenpositionen
  (pdf.js) und Texterkennung für gescannte Seiten (tesseract.js, Deutsch/Englisch) laufen im Browser; Volltextsuche;
  Unternehmen, berufliche Funktionen, Kennzahlen (in Tabellen mit Zeilenbeschriftung und Spaltenkopf), Datums- und
  Zeitraumangaben – jede mit Fundstelle, die sich im Text und auf der gezeichneten Originalseite markiert öffnet;
  Tabellen mit CSV-Export samt Herkunft; Überblick nur aus wörtlichen Sätzen; Vergleich zweier Dokumente; Fundstellen
  als Projekt-Notizen. Geprüft mit zwei Bundestagsdrucksachen und einem daraus erzeugten Bild-PDF (Texterkennung fand
  alle Wörter der Textebene wieder, die Tabelle mit denselben Beträgen und Spaltenköpfen wie in der Textebene).
- **Oberfläche:** drei Designrichtungen (Orbital = Standard, Terminal, Observatory; Bewertung in
  `docs/DESIGN_REVIEW.md`), verschieb-/einklappbare Fenster, Befehlspalette (Strg+K), Deutsch/Englisch,
  Zeitleiste mit Abspielen, Ticker, Inspektor mit Herkunftsangabe. An der Zeitleiste zeigt „Zeitbezug“ für jede
  aktive Ebene, ob sie gemessene, rekonstruierte, geschätzte, prognostizierte oder berechnete Daten zeigt oder der
  Zeitleiste nicht folgt, welchen Stand sie zum gewählten Zeitpunkt wirklich zeigt und wo sie davon abweicht; Bänder
  unter der Zeitachse zeigen die Zeiträume je Art.
- **Dossiers (neu):** Länderdossier mit Reitern Überblick / Zeitreihen / Befunde (18 Diagramme mit Einheit, Lücken,
  Prognosen, Median aller Staaten, Rang, CSV-Export), Ländervergleich bis sechs Länder, Ortsdossier im Inspektor
  (Zeit, Sonne, Wetter, Luft, Pegel, Flughäfen, Wikipedia, Erdbeben, Befunde im Umkreis).

- **3D-Gebäude (neu):** OSM weltweit, ALKIS Hamburg und Schleswig-Holstein als Körper im Nahbereich der Bildmitte;
  Gebäudeinspektor mit Bodenrichtwert, Denkmal, Bebauungsplan; private Wohngebäude nur mit Sachangaben.
- **Cinematic Live Mode (neu):** Kinomodus für einen zweiten Bildschirm (Symbol in der Kopfleiste oder `?live=1`).
- **ORION (neu):** Fragen auf Deutsch/Englisch über die integrierten Daten (Taste O, Leiste, Befehlspalette),
  regelbasiert ohne bezahlte API, 24 Fragearten (neu: Strom, z. B. „Strommix Frankreich jetzt“); jede Antwort mit Quelle, Status, Stand, Methode und Grenzen,
  nummerierte Markierungen auf dem Globus, Kameraflug, passende Ebene. Optional ordnet ein lokales Ollama-Modell
  unklare Fragen zu (Einrichtung: `OWNER_ACTIONS.md`); es beantwortet nichts selbst.
- **Werkzeuge (neu):** Messen von Strecke und Fläche (Taste M), Zeitvergleich vorher/nachher für 44 datierte
  Bildebenen mit ziehbarem Trenner (Taste V, Knopf an der Zeitleiste), Tour und Orbit im Fenster „Ansichten“,
  Einstellungsbereich „Dienste und Zugangsdaten“ für die optionalen Schlüssel, die Adapter wirklich lesen.
- **Tagesbriefing und Export (neu):** Fenster „Tagesbriefing“ (Taste T) mit 11 Abschnitten aus echten Quellen und
  Druckansicht/PDF; Bildschirmfoto (Taste P) und Videoaufnahme (WebM) jeweils mit Fußzeile aus Zeitpunkt, Kamera,
  Ebenen mit Status und Quellenangaben; die Befehlspalette findet auch Einträge des Recherche-Bestands.
- **Eigene Dateien (neu):** GeoJSON, CSV, KML/KMZ und GPX als eigene Ebenen (Ebenenfenster, Befehlspalette oder
  Ablegen auf dem Globus), mit Umrechnung aus UTM und Web-Mercator; bleiben im Browser gespeichert.
- **Arbeitsbereiche, Favoriten, Datenexport (neu):** Fenster „Arbeitsbereiche“ (Taste W) mit 7 Vorlagen und eigenen
  Arbeitsbereichen (Fenster, Ebenen, Kamera, Darstellung, Zeit; JSON-Datei); Stern für Lieblingsebenen; CSV- und
  GeoJSON-Export jeder Datenebene mit Quelle, Lizenz, Status und Datenstand in jeder Zeile.
- **Beobachtungsliste, Länderbericht, Zwischenspeicher (neu):** Länder beobachten (Auffälligkeiten, GDACS,
  Reisehinweis, WHO, Vulkane, Erdbeben je Land, „neu seit gesehen“); Länderbericht aus dem Dossier zum Drucken oder
  als PDF; Einstellungen → „Zwischenspeicher“ zeigt die Offline-Kopien je Datensatz und löscht sie auf Wunsch.

## Nicht gebaut (Details und Reihenfolge in `NEXT_STEPS.md`)
Wind-Animation, eigene Dashboards, wirtschaftliche Szenarien; in der Dokumentenanalyse: Office-Formate (DOCX/XLSX),
Tabellen über Seitengrenzen, Kennzahlen in Tabellen ohne Einheit in der Zelle.

## Umgebungsbedingte Grenzen (Cloud-Container, nicht ATLAS)
OpenSky (Zeitüberschreitung), Open-Meteo (HTTP 429), overpass-api.de und photon.komoot.io (Verbindungsabbruch),
data.europa.eu (403), suche.transparenz.hamburg.de (503), Wikidata (häufig 429), ReliefWeb (Firewall sperrt die
ATLAS-Kennung). Auf einem Heimanschluss können diese Quellen funktionieren; ATLAS zeigt in jedem Fall den echten Zustand.

## Regeln
Siehe `CLAUDE.md` (harte Regeln des Eigentümers) und `docs/dev/AGENT_RULES.md`.
