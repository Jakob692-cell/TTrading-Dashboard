# PERFORMANCE

## Messumgebung
Alle Messungen stammen aus der Cloud-Entwicklungsumgebung **ohne Grafikkarte** (Chromium mit SwiftShader-
Softwarerenderer). Bildraten dort (2–3 Bilder/s) sagen nichts über echte Hardware aus. Eine Messung auf einem
Rechner mit GPU steht aus und ist in `TEST_RESULTS.md` als „nicht getestet" vermerkt.

## Maßnahmen
| Maßnahme | Wo |
|---|---|
| Qualitätsstufen niedrig/mittel/hoch/ultra (Auflösung, Kachel-Detailfehler, MSAA/FXAA, Nebel, Kachel-Cache) | `web/src/globe/engine.ts` (`TIERS`) |
| Automatik: Start nach erkannter Hardware, danach Anpassung an die gemessene Bildrate; Softwarerenderer → niedrig | `engine.ts` |
| Bewegte/viele Objekte als Primitive-Sammlungen statt Entities; ab 6.000 Punkten Punkt-Primitive statt Symbole | `layers/renderers/points.ts`, `tracks.ts` |
| Linien/Flächen als gebündelte Primitive (ein Zeichenaufruf je Ebene) | `layers/renderers/vector.ts` |
| Satellitenbahnen (SGP4) im Web Worker, Interpolation je Bild im Hauptthread | `layers/sat.worker.ts`, `renderers/satellites.ts` |
| Beschriftung: Kollisionsprüfung höchstens ~3×/s und nur bei Kamerabewegung | `globe/reference.ts` |
| Server-Cache mit Laufzeit je Datensatz, Stale-While-Revalidate, persistente SQLite-Ablage | `server/core/hub.mjs` |
| Ratenbegrenzung und Parallelitätsgrenze je Quellhost | `server/lib/fetcher.mjs` |
| Nur aktive Ebenen laden und aktualisieren; Pause bei verstecktem Tab | `layers/manager.ts` |
| `follow: 'camera'`-Ebenen laden nur den sichtbaren Umkreis und erst nach 0,9 s Ruhe | `layers/manager.ts` |
| Render-Fehler-Erholung: fehlerhafte Primitive werden entfernt, die Darstellung läuft weiter | `engine.ts` |

## Gemessen (20.12.2026)
| Größe | Wert |
|---|---|
| JavaScript-Bündel | 4,37 MB (gzip 1,19 MB), ein Bündel + Worker |
| CSS | 0,47 MB (davon der größte Teil Flaggen) |
| `dist/` gesamt | 25 MB (davon Cesium-Assets ~15 MB) |
| Serverstart bis bereit | < 1 s |
| Größte Antworten | Brandherde 51.122 Punkte; Pipelines 0,96 MB; Flughäfen (mittel) 1,6 MB |
| Aktivieren einer Ebene bis gezeichnet (Softwarerenderer) | meist 2,4–5 s einschließlich Quellenabruf |

## Offene Punkte
- Bündel aufteilen (ECharts, Cytoscape erst bei Bedarf laden).
- Antwortkompression (gzip/brotli) im lokalen Server fehlt – lokal unkritisch.
- Speicherverbrauch und Bildrate auf echter Hardware messen; Ziel 60 Bilder/s auf Stufe „hoch".
- Sehr große Punktmengen (> 200.000) bräuchten GPU-Instanzierung oder Kachelung.
