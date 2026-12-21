# ARCHITECTURE — ATLAS

## Überblick
```
Browser (dist/)  ── HTTP/SSE ──  lokaler Server (Node.js, 127.0.0.1:8484)  ── HTTPS ──  öffentliche Quellen
  CesiumJS-Globus                  Datenhub + SQLite-Cache                               (NASA, USGS, NOAA, …)
  Ebenenmanager + Renderer         Quellenadapter (server/sources/*.mjs)
  Fenster/Oberfläche (React)       API (server/api.mjs, server/api/*.mjs)
```
Der Browser spricht für Daten ausschließlich mit dem lokalen Server (Ausnahme: Bildkacheln von Anbietern mit
CORS-Freigabe werden direkt geladen). Der Server ist die einzige Stelle, die Quellen abruft, prüft, vereinheitlicht,
zwischenspeichert und ihren Zustand misst.

## Verzeichnisse
| Pfad | Inhalt |
|---|---|
| `server/index.mjs` | Start: HTTP-Server (nur 127.0.0.1, Host-Header- und Origin-Prüfung), statische Auslieferung von `dist/`, Browser öffnen |
| `server/core/hub.mjs` | **Datenhub**: Datensatz-Registrierung, TTL-Cache (Speicher + SQLite), Stale-While-Revalidate, Zeitplaner, Statusmessung, Ereignisse |
| `server/core/layerspec.mjs` | Prüfung der Ebenen-Deklarationen |
| `server/core/indicators.mjs` | Katalog der 131 Länderkennzahlen (Weltbank, IMF, OWID) |
| `server/core/registry.mjs` | Geprüfte, nicht eingebundene Quellen (Teil 2 des Quellenregisters) |
| `server/core/config.mjs` | Einstellungen und optionale Schlüssel (lokal in `var/`, in der API maskiert) |
| `server/lib/` | `fetcher` (Zeitlimit, Wiederholung, Ratenbegrenzung je Host, Netzstatistik), `db` (node:sqlite), `http` (Router, SSE), `parse` (CSV/XML), `log`, `geo-util` |
| `server/sources/*.mjs` | **Quellenadapter**, werden automatisch entdeckt |
| `server/api.mjs`, `server/api/*.mjs` | HTTP-Schnittstelle (weitere Module werden automatisch registriert): `events` (Event Engine), `osint` (Recherche), `tiles` (Kachel-Proxy), `orion` (Status und optionale Zuordnung über ein lokales Ollama), `cache` (Zwischenspeicher je Datensatz auflisten und löschen: Tabelle `cache` und die Kopien im Arbeitsspeicher des Hubs), `cams` (Bilder öffentlicher Kameras auf Abruf: Bildadresse nur aus der aktuellen Kameraliste einer Kamera-Ebene, nur von deren `camera.hosts`, Bildtyp aus den Bytes, höchstens 30 s im Arbeitsspeicher, nie auf der Festplatte; Aufnahmezeit und ihre Herkunft in `X-Atlas-Captured`/`-Basis`) |
| `server/events/` | Event Engine: Detektoren mit Vergleichsbasis, Befundspeicher |
| `server/osint/` | Recherche-Modul: Entitätsdatenbank, Konnektoren (`connectors/*.mjs`, je Quelle eine Datei; `_ids.mjs` gemeinsame Kennungsformen, `_match.mjs` Namensfilter für Suchtreffer – Dateien mit `_` lädt der Lader nicht als Konnektor), Änderungserkennung |
| `web/src/globe/` | `engine.ts` (Cesium: Basisbilder, Beleuchtung, Qualitätsstufen, Picking, Kamera), `reference.ts` (Grenzen, Beschriftung mit Kollisionsvermeidung, Gradnetz), `highlight.ts` |
| `web/src/layers/` | `manager.ts` (Katalog, Laden, Aktualisieren, Auswahl; `addLocal`/`removeLocal` für Ebenen, die nur im Browser existieren), `renderers/` (je Darstellungsart; `userfile.ts` verteilt die Zeilen einer Datei auf Punkt-, Linien- und Flächenrenderer), `userfiles.ts` (eigene Dateien: Formaterkennung, Parser, Umrechnung UTM/Web-Mercator, IndexedDB), `expr.ts` (Stilausdrücke, Farbskalen, Symbole), `sat.worker.ts` (SGP4 im Web Worker) |
| `web/src/ui/`, `web/src/features/` | Fenstersystem, Leisten, Ebenenkatalog, Inspektor, Legende, Quellenregister, Befehlspalette, Dossier, Ländervergleich; `ui/Services.tsx` (Dienste und Zugangsdaten), `features/Measure.tsx` (Messen; fängt Klicks über `engine.captureInput`), `features/TimeCompare.tsx` (Zeitvergleich: zwei `RasterRenderer` mit eigener Uhr und `setSplit`, Cesium `splitPosition`), `features/Briefing.tsx` (Tagesbriefing: Abschnitte über die ORION-Fragearten, Druckansicht), `features/capture.ts` (Bild/Video: Leinwand in `scene.postRender` kopieren, Fußzeile aus Zustand, Ebenen und Quellenangaben; Video über `captureStream` + `MediaRecorder`), `features/Workspaces.tsx` (Arbeitsbereiche: Schnappschuss aus `wins`, `layers`, Kamera, Teilmenge der `settings` und Zeit, gespeichert in `workspaces` des Zustands; `sanitize` prüft Dateien), `features/layerExport.ts` (CSV/GeoJSON aus `manager.exportData(id)` – den zuletzt gezeichneten Rohdaten samt Metadaten – mit denselben Filtern wie die Darstellung), `features/Watchlist.tsx` + `watch.ts` (Beobachtungsliste: Länderliste und „gesehen“-Zeitpunkte im Zustand `watch`/`watchSeen`; `itemsFor` wählt je Quelle die Einträge eines Landes, Erdbeben über `countryAt`), `features/countryReport.ts` (Länderbericht: eigenes Fenster, Diagramme als SVG über den Server-Renderer von ECharts im Browser, Druck-Hilfen aus `features/print.ts`), `ui/CacheSection.tsx` (Zwischenspeicher in den Einstellungen), `features/timeRef.ts` + `TimeRefUI.tsx` (Zeitbezug an der Zeitleiste: die Renderer melden über `report({ time })`, welchen Zeitpunkt sie zeigen – `TimeRef` in `app/types.ts`; `refOf` leitet daraus und aus `timeKind`/Status die Art ab, `bandSegments` die Bänder unter der Zeitachse), `features/Cams.tsx` (Live-Kameras: `CamView` im Inspektor für Ebenen mit `camera`, `useCamPicture` lädt das Bild als Blob und erneuert es im Takt `camera.refreshMs` nur bei sichtbarer Seite, `LiveVideo` spielt HLS über das erst bei Bedarf geladene hls.js oder die eigene HLS-Wiedergabe des Browsers, `CamWallWin` = Kamerawand mit den angehefteten Kameras im Zustand `camPins`) |
| `web/src/app/` | Zustand (`store.ts`, Zustand in localStorage), API-Client, Formatierung, Ereignisstrom, Vokabular |
| `web/src/intel/` | Recherche-Oberfläche (Suche, Entitätsdossier, Beziehungsgraph, Projekte, Bericht) |
| `web/src/live/` | Cinematic Live Mode |
| `web/src/orion/` | ORION: `parse.ts` (Frage zerlegen: Länder, Orte, Zeiträume, Zahlen), `intents.ts` (Fragearten, jede liest echte Datensätze und liefert Antwort mit Quellen, Methode, Grenzen, Markierungen, Kamera, Ebenen; Quellen mit `role` – Vergleichszeitraum, Vergleichsreihe, Vorauswahl – zeigen ihren Zeitraum statt eines Datenstands), `state.ts` (Verlauf, Zuordnung, Globus folgen lassen), `marks.ts` (nummerierte Markierungen), `Orion.tsx` (Fenster) |
| `web/public/data/` | Gebündelte Offline-Referenzdaten (Natural Earth, GeoNames-Städte, Zeitzonen) |
| `scripts/` | Datenaufbereitung, Startskripte, `try.mjs` (Datensatz/Ebenen testen), `gen-layer-registry.mjs`, `shot.mjs` |
| `tests/e2e/` | `smoke.mjs` (jede Ebene gegen echte Quelle), `tour.mjs` (Bildschirmfotos), `intel.mjs`, `live.mjs`, `orion.mjs`, `tools.mjs`, `briefing.mjs`, `capture.mjs`, `userfiles.mjs`, `workspaces.mjs`, `watchlist.mjs`, `report.mjs`, `timeref.mjs`, `cams.mjs` (Funktionstests der Module) |
| `var/` | Laufzeitdaten: SQLite-Cache, Einstellungen (nicht im Repository) |
| `dist/` | Gebaute Oberfläche (im Repository, damit kein Bauen nötig ist) |

## Datenmodell
Ein **Datensatz** wird von einem Adapter deklariert:
```js
{ id: 'usgs.quakes', nominal: 'LIVE', ttlMs, refreshMs, staleOkMs, params: {...}, async load(ctx, params, prev) { … } }
```
`load` liefert `{ data, dataTime, count, note, extra }`. Der Hub verpackt das in einen **Umschlag**:
```json
{ "meta": { "dataset", "key", "source", "sourceName", "sourceUrl", "license", "attribution", "nominal", "status",
            "fetchedAt", "dataTime", "count", "note", "ttlMs", "stale", "revalidating", "error", "unit" },
  "data": … }
```
- `nominal` ist die Art der Daten (LIVE, DELAYED, PERIODIC, HISTORICAL, ESTIMATED, FORECAST).
- `status` ist der **gemessene** Zustand: gleich `nominal`, solange frisch; `OFFLINE`, wenn die Quelle ausfällt und
  korrekt gekennzeichnete Cache-Daten gezeigt werden; `UNAVAILABLE` (HTTP 503), wenn nichts vorliegt.
- `fetchedAt` = Zeitpunkt des Abrufs, `dataTime` = Zeitstempel der Daten selbst.
- Binäre Raster kommen als Bytes mit den Metadaten im Kopf `X-Atlas-Meta`.
- Änderungen meldet der Server über `GET /api/stream` (Server-Sent Events); aktive Ebenen laden dann nach.

## Ebenen
Adapter exportieren zusätzlich `layers` (geprüft von `layerspec.mjs`, ausgeliefert über `GET /api/layers`):
```js
{ id, cat, title:{de,en}, desc:{de,en}, kind, dataset, params, options, style, legend, fields, defaultOn, follow, … }
```
`kind`: `points`, `tracks` (bewegte Objekte), `lines`, `polygons`, `arcs`, `raster` (Kacheln, auch Bildfolgen),
`grid` (Werteraster), `heat`, `custom` (`choropleth`, `satellites`, `astro`, `buildings` – extrudierte Gebäudegrundrisse als ein Primitive-Batch; vorgesehen: `wind`).
Unbekannte Darstellungsarten werden im Katalog nicht angezeigt (keine funktionslosen Schalter).
Stil-, Options- und Datenformate: `docs/dev/ADAPTER_GUIDE.md`.

Besonderheiten des Clients:
- `follow: 'camera'` – der Datensatz wird für die Kameramitte abgefragt und beim Verschieben nachgeladen.
- Optionen mit `param: true` ändern die Abfrage, mit `filter` filtern sie im Client, mit `style` den Stil.
- Es ist immer nur eine Flächenkarte (Choroplethe) aktiv; dabei wird die Tag-/Nachtschattierung ausgesetzt.
- NASA-GIBS-Kacheln (EPSG:4326) brauchen ein eigenes Kachelraster (`gibsScheme()` in `engine.ts`).
- `camera: { hosts, refreshMs, time, video? }` – Kamera-Ebene (nur `points`): Merkmale tragen `views` mit Bildadressen
  bei der Behörde; der Inspektor holt das Bild über `/api/cams/<ebene>/<kamera>?v=<ansicht>`. `time: 'list'` = die
  Aufnahmezeit steht in der Kameraliste, `'header'` = sie kommt aus `Last-Modified` des Bildservers. Videoströme
  (`hls` am Merkmal, nur von `video.hosts`) spielt der Browser direkt vom Server der Behörde.

## Schnittstelle des lokalen Servers
`/api/health`, `/api/data/:datensatz?param=…`, `/api/datasets`, `/api/layers`, `/api/sources`, `/api/indicators`,
`/api/stream`, `/api/logs`, `/api/settings` (GET/POST), `/api/events…`, `/api/osint/…`, `/api/tiles/…`,
`/api/orion/status`, `/api/orion/route` (POST), `/api/cache…`, `/api/cams/near?lon&lat[&n][&km]`,
`/api/cams/:ebene/:kamera[?v=]`. Nur von `localhost` erreichbar.

## Eine Quelle hinzufügen
1. `server/sources/<name>.mjs` anlegen: `export const source`, `export const datasets`, optional `export const layers`.
2. `node scripts/try.mjs <datensatz>` (echter Abruf) und `node scripts/try.mjs --layers` (Spec-Prüfung).
3. Server neu starten – die Ebene erscheint im Katalog. `node tests/e2e/smoke.mjs --only <id>` prüft sie im Browser.
4. `node scripts/gen-layer-registry.mjs` aktualisiert die Register-Dokumente.
Regeln für Adapter: `docs/dev/AGENT_RULES.md` (u. a. nichts erfinden, Lizenz angeben, Ratenlimits einhalten).

## Sicherheit
- Server bindet nur an 127.0.0.1; Host-Header-Prüfung gegen DNS-Rebinding; Origin-Prüfung für schreibende Aufrufe.
- Keine Fremdskripte: alle Bibliotheken sind lokal gebündelt. Direkt vom Browser geladen werden u. a. Kacheln
  einzelner Kartenquellen und die Live-Videoströme der Kamera-Ebenen (nur von Hosts aus `camera.video.hosts`).
- Schlüssel liegen nur lokal in `var/` und werden in API-Antworten maskiert.
- Kein offener Proxy: Der Server ruft nur Adressen ab, die in Adaptern fest deklariert sind. Einzige einstellbare
  Adresse ist die des optionalen Ollama für ORION; sie wird nur angenommen, wenn sie auf diesen Rechner zeigt
  (127.0.0.1, localhost, ::1). Die Frage geht nicht ins Protokoll.

## Technik
CesiumJS 1.148 · React 19 · TypeScript 7 · Vite 8 · Zustand 5 · ECharts 6 · Cytoscape 3.35 · satellite.js 7 ·
astronomy-engine · Node.js ≥ 22.13 (`node:sqlite`, eingebautes `fetch`). Lizenzen: `SKILLS.md`.
