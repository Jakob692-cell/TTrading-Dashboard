# MASTERPLAN — ATLAS Global Intelligence System

## Ziel
Eine lokal laufende, professionelle 3D-Weltinformationsplattform für den persönlichen Gebrauch: Die Erde und alle
öffentlich zugänglichen Informationen über sie werden auf einem fotorealistischen Globus zusammengeführt, analysiert
und verständlich dargestellt. Kein Konzept, sondern funktionierende Software, die über eine Startdatei geöffnet wird.

Zwei Vorgaben des Eigentümers bestimmen den Umfang:
- **A – Project ATLAS** (17 Abschnitte): Globus, Datenebenen (langfristig ≥ 100), Dossiers, Time Machine, Event Engine,
  Assistent ORION, Cinematic Live Mode, Suche, Exporte, Architektur, Datenqualität, QA, Dokumentation.
- **B – Advanced Public Intelligence Extension** (11 Abschnitte): Entitätsdatenbank, Quellenanbindung öffentlicher
  Register, Knowledge Graph, universelle Suche, Building Intelligence (Schwerpunkt Hamburg und Schleswig-Holstein),
  Corporate Intelligence, Document Intelligence, Investigation Workspace, Änderungserkennung, Datenschutz.

## Unverhandelbare Grundsätze
1. Keine erfundenen Daten; jede Ebene mit ehrlichem Status und tatsächlicher letzter Aktualisierung.
2. Jeder Datenpunkt mit Quelle, Zeitstempel, Einheit; gemessen / rekonstruiert / geschätzt / prognostiziert getrennt.
3. Nur rechtmäßige öffentliche Quellen über erlaubte Zugriffswege; sonst nur Quellenverweis.
4. Datenschutz: nur öffentliche berufliche Funktionen; keine privaten Adressen, Kontakte, Familiennetzwerke,
   Gesichtserkennung, Bewegungsprofile, Leaks; keine Namensgleichheit als Identitätsnachweis; keine
   Fehlverhaltens-Deutung aus Verbindungen.
5. Keine Fixkosten; kostenpflichtige oder registrierungspflichtige Quellen nur als optionale Erweiterung.
6. Keine Buchungen, Veröffentlichungen oder Änderungen an anderen Projekten ohne ausdrückliche Genehmigung.

## Phasen und Stand (21.12.2026)
| Phase | Inhalt | Stand |
|---|---|---|
| 1 | Recherche, Werkzeuge, Projektgerüst | fertig |
| 2 | Globus, Oberfläche, erste echte Ebenen | fertig |
| 3 | Datenarchitektur, Cache, Status, automatische Aktualisierung | fertig; Server-Unit-Tests für die Event Engine, weitere offen |
| 4 | 25 → 100+ Ebenen | 292 Ebenen-Spezifikationen aus 49 Quellen; letzter Volltest (21.12.2026) 162 von 168 getesteten Ebenen OK (Fehler: aus der Cloud gesperrte/gedrosselte Quellen, einzelne NASA-Kacheln ohne CORS) |
| 5 | Dossiers, Time Machine, Vergleiche | fertig: Länderdossier, Ortsdossier, Ländervergleich, Länderbericht (PDF), Zeitleiste mit Zeitbezug je Ebene, Vorher/Nachher-Vergleich für 44 datierte Bildebenen |
| 6 | Event Engine, ORION, Cinematic Live Mode | fertig (7 Detektoren, ORION mit 24 Fragearten inkl. Strom, Live Mode); weitere Detektoren offen |
| 7 | OSINT-Erweiterung (Vorgabe B) | fertig: Entitäten, Konnektoren, Graph, Projekte, Bericht, Änderungserkennung, 3D-Gebäude Hamburg/SH, Dokumentenanalyse (PDF-Text, Texterkennung, Fundstellen je Angabe) |
| 8 | QA, Performance, Startdateien, Dokumentation | Startdateien und Dokumente vorhanden; QA fortlaufend |

Details zum tatsächlichen Stand: `PROJECT_STATE.md`. Reihenfolge der nächsten Arbeit: `NEXT_STEPS.md`.

## Leitentscheidungen
- **Rendering:** CesiumJS (einzige Engine, die Weltraum-bis-Straße, astronomische Beleuchtung, 2D/3D und 3D Tiles nativ
  abdeckt). Begründung und Alternativen: `docs/research/tech-stack.md`.
- **Server:** Node.js ≥ 22.13 ohne npm-Laufzeitabhängigkeiten (eingebautes `fetch`, `node:sqlite`) – eine Datei genügt
  zum Start, keine Installation.
- **Ebenen deklarativ:** Jeder Quellenadapter beschreibt seine Datensätze und Ebenen; der Client zeichnet nach `kind`.
  Eine neue Quelle ist eine neue Datei in `server/sources/`.
- **Ehrlicher Status statt Schönfärberei:** Der Status wird vom Datenhub gemessen (Alter, Fehler), nicht behauptet.
- **Drei Designrichtungen** (Orbital, Terminal, Observatory) als umschaltbare Themen; Standard: Orbital.
