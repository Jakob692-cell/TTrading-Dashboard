# ATLAS — Global Intelligence System

Lokale 3D-Weltinformationsplattform: fotorealistischer Globus, echte öffentliche Datenebenen mit
Quelle, Zeitstempel und Status, Länderdossiers, Ereignisliste, Zeitleiste. Läuft vollständig auf dem
eigenen Rechner, ohne Konto und ohne laufende Kosten.

## Starten

| System | Datei (Doppelklick) |
|---|---|
| Windows | `ATLAS-Start.bat` |
| macOS | `ATLAS-Start.command` |
| Linux | `ATLAS-Start.sh` |

Die Startdatei prüft, ob Node.js 22.13 oder neuer vorhanden ist. Falls nicht, lädt sie einmalig die
offizielle portable Laufzeit von nodejs.org in den Unterordner `runtime/` (keine Installation, keine
Administratorrechte, Prüfsumme wird verglichen). Danach startet der lokale Server und die Oberfläche
öffnet sich unter `http://localhost:8484/`.

Wer Node.js bereits hat: `node server/index.mjs --open`.

Die gebaute Oberfläche liegt in `dist/` im Repository – es muss nichts kompiliert werden.

## Dokumente

| Datei | Inhalt |
|---|---|
| `OWNER_ACTIONS.md` | Was du selbst tun kannst oder musst (kurz) |
| `PROJECT_STATE.md` | Ehrlicher Stand: was funktioniert, was nicht |
| `FEATURES.md` | Funktionsumfang gegenüber der Vorgabe |
| `DATA_SOURCES.md` | Quellenregister mit gemessenem Status (automatisch erzeugt) |
| `LAYER_REGISTRY.md` | Alle Datenebenen (automatisch erzeugt) |
| `ARCHITECTURE.md` | Aufbau, Datenmodell, Erweiterung |
| `MASTERPLAN.md`, `NEXT_STEPS.md` | Plan und nächste Schritte |
| `TEST_RESULTS.md`, `PERFORMANCE.md`, `BUGS.md` | Prüfergebnisse, Leistung, bekannte Fehler |
| `SKILLS.md`, `CHANGELOG.md` | Werkzeuge und Verlauf |

## Entwicklung

```
npm install          # nur für Änderungen an der Oberfläche nötig
npm run build        # baut web/ nach dist/
npm run typecheck
node tests/e2e/smoke.mjs     # schaltet jede Ebene gegen ihre echte Quelle ein
node tests/e2e/tour.mjs      # Bildschirmfotos aller Ansichten
node scripts/gen-layer-registry.mjs   # erzeugt LAYER_REGISTRY.md und DATA_SOURCES.md neu
```
