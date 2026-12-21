# TEST_RESULTS — Was geprüft wurde, mit welchem Ergebnis

Alle Läufe in der Cloud-Entwicklungsumgebung (Linux, Headless-Chromium ohne GPU, Netzzugang uneingeschränkt, aber von
einzelnen Quellen gesperrt). „nicht getestet" heißt: nicht ausgeführt – nicht „funktioniert vermutlich".

## Statische Prüfungen
| Datum | Prüfung | Ergebnis |
|---|---|---|
| 21.12.2026 18:10 | `npm run typecheck` | bestanden (0 Fehler), Stand mit Strom in Europa, ORION-Stromfragen und Klick-Korrektur |
| 21.12.2026 18:10 | `npm run build` | bestanden; `index-*.js` 5,31 MB (gzip 1,50 MB), `Intel-*.js` 0,73 MB (gzip 0,22 MB, nachgeladen) |
| 21.12.2026 18:02 | `npm test` (Server-Unit-Tests) | 44/44 bestanden (neu: `tests/server/energycharts.test.mjs` 8, `tests/server/hub.test.mjs` 1 – der Hub-Test schlägt ohne die Korrektur F-19 fehl, geprüft mit `git stash`) |
| 21.12.2026 18:06 | `node scripts/gen-layer-registry.mjs` | 292 Ebenen, 49 eingebundene Quellen, 12 Recherche-Konnektoren, 79 geprüfte Quellen |
| 21.12.2026 16:35 | `npm run typecheck` | bestanden (0 Fehler), Stand mit Dokumentenanalyse |
| 21.12.2026 16:35 | `npm run build` | bestanden; `index-*.js` 5,30 MB (gzip 1,52 MB); nachgeladen: `Intel-*.js` 731 KB (gzip 224 KB), `pdf-*.js` (pdf.js) 444 KB (gzip 133 KB), `docproc-*.js` 5 KB; `dist/vendor` 12 MB (Worker, WebAssembly-Kerne, CMaps und Schriften von pdf.js und tesseract.js) |
| 21.12.2026 17:04 | `npm test` (Server-Unit-Tests) | 35/35 bestanden (neu: `tests/server/docintel.test.mjs` 13, `tests/server/docs.test.mjs` 8) |
| 21.12.2026 15:42 | `npm run typecheck` | bestanden (0 Fehler), Stand mit Live-Kameras; erneut 0 Fehler auf einer isolierten Kopie des Commit-Stands |
| 21.12.2026 15:42 | `npm run build` | bestanden; `index-*.js` 5,30 MB (gzip 1,52 MB), `hls-*.js` 578 KB (gzip 180 KB, erst beim ersten Live-Video geladen) |
| 21.12.2026 15:44 | `npm test` (Server-Unit-Tests, isolierte Kopie des Commit-Stands) | 14/14 bestanden (neu: `tests/server/cams.test.mjs`, 7) |
| 21.12.2026 15:44 | `node scripts/try.mjs --layers` | 289 Ebenen-Spezifikationen, 0 ungültig (prüft jetzt auch `camera`) |
| 21.12.2026 14:57 | `npm run typecheck` | bestanden (0 Fehler), Stand mit Zeitbezug an der Zeitleiste |
| 21.12.2026 14:50 | `npm run build` | bestanden; `index-*.js` 5,29 MB (gzip 1,51 MB) |
| 21.12.2026 14:54 | `npm test` (Server-Unit-Tests) | 7/7 bestanden |
| 21.12.2026 14:54 | `node scripts/try.mjs --layers` | 285 Ebenen-Spezifikationen, 0 ungültig (prüft jetzt auch `timeKind`) |
| 21.12.2026 14:21 | `npm run typecheck` | bestanden (0 Fehler), Stand mit EZB-Kursen, Detektor `fx-move` und Feldformat `exact` |
| 21.12.2026 14:21 | `npm run build` | bestanden; `index-*.js` 5,27 MB (gzip 1,51 MB) |
| 21.12.2026 14:21 | `npm test` (Server-Unit-Tests) | 7/7 bestanden (neu: `tests/server/fx.test.mjs`) |
| 21.12.2026 14:21 | `node scripts/try.mjs --layers` | 285 Ebenen-Spezifikationen, 0 ungültig |
| 21.12.2026 13:51 | `npm run typecheck` | bestanden (0 Fehler), Stand mit Beobachtungsliste, Länderbericht und Verwaltung des Zwischenspeichers |
| 21.12.2026 13:51 | `npm run build` | bestanden; `index-*.js` 5,27 MB (gzip 1,51 MB) |
| 21.12.2026 13:51 | `npm test` (Server-Unit-Tests) | 4/4 bestanden |
| 21.12.2026 12:52 | `npm run typecheck` | bestanden (0 Fehler), Stand mit Arbeitsbereichen, Favoriten und Datenexport |
| 21.12.2026 12:52 | `npm run build` | bestanden; `index-*.js` 5,24 MB (gzip 1,50 MB) |
| 21.12.2026 12:19 | `npm run typecheck` | bestanden (0 Fehler), Stand mit eigenen Dateien als Ebenen |
| 21.12.2026 12:19 | `npm run build` | bestanden; `index-*.js` 5,21 MB (gzip 1,49 MB) |
| 21.12.2026 11:58 | `npm run typecheck` | bestanden (0 Fehler), Stand mit Tagesbriefing, Bild-/Videoexport und Recherche in der Befehlspalette |
| 21.12.2026 11:58 | `npm run build` | bestanden; `index-*.js` 5,18 MB (gzip 1,47 MB) |
| 21.12.2026 12:09 | `npm test` (Server-Unit-Tests) | 4/4 bestanden (mit der Statusergänzung der Vergleichsquellen) |
| 21.12.2026 11:24 | `npm run typecheck` | bestanden (0 Fehler), Stand mit ORION, Messwerkzeug, Tour/Orbit und Zeitvergleich |
| 21.12.2026 11:24 | `npm run build` | bestanden; `index-*.js` 5,16 MB (gzip 1,46 MB); ORION-Zustand und Satellitenrechnung als eigene, nachgeladene Teile |
| 21.12.2026 11:27 | `node scripts/try.mjs --layers` | 284 Ebenen-Spezifikationen, 0 ungültig |
| 21.12.2026 11:27 | `npm test` (Server-Unit-Tests) | 4/4 bestanden |
| 21.12.2026 10:00 | `npm run typecheck` | bestanden (0 Fehler), Stand mit 3D-Gebäuden |
| 21.12.2026 10:00 | `npm run build` | bestanden; `index-*.js` 5,03 MB (gzip 1,42 MB) |
| 21.12.2026 09:40 | `node scripts/try.mjs --layers` | 284 Ebenen-Spezifikationen, 0 ungültig (inkl. `followStep`-Prüfung) |
| 20.12.2026 21:00 | `npm run typecheck` | bestanden (0 Fehler) |
| 20.12.2026 21:00 | `npm run build` | bestanden; `index-*.js` 4,39 MB (gzip 1,20 MB), `Intel-*.js` 682 KB (gzip 209 KB, nachgeladen) |
| 20.12.2026 21:00 | `node scripts/try.mjs --layers` | 284 Ebenen-Spezifikationen, 0 ungültig |
| 20.12.2026 21:00 | `npm test` (Server-Unit-Tests, `tests/server/`) | 4/4 bestanden: Statistikfunktionen; Ereignis öffnen/aktualisieren/schließen; veraltete Daten bestätigen/schließen nichts |

## Ebenen im Browser (`tests/e2e/smoke.mjs`)
Getestet werden alle Ebenen außer den Länderkennzahl-Karten, von denen eine Stichprobe läuft. Ergebnis je Ebene in
`tests/e2e/out/smoke.json`.
| Datum | Umfang | Ergebnis |
|---|---|---|
| 21.12.2026 18:54 | `smoke.mjs --only strom-` (nach der Wartekorrektur für Länderflächen) | **3/3 OK**: eingefärbt 30, 31 und 31 Länder (33 mit Werten) |
| 21.12.2026 18:32–18:53 | Volllauf, 168 Ebenen (Katalog 293), Stand mit Strom in Europa und Klick-Korrektur; in zwei Teilen: das Zeitlimit des Hintergrundlaufs beendete den ersten nach 141 Ebenen, der Rest lief mit `--after ll2-starts-letzte` | **162 OK, 6 Fehler**: OpenSky, Overpass, ReliefWeb ×2 wie bisher (Liste unten) und zwei NASA-GIBS-Bildebenen (GOES-Ost Infrarot, Himawari sichtbar) – einzelne Kacheln ohne CORS-Kopfzeile wie im Lauf davor; die drei Stromkarten OK (DELAYED, 33 Länder mit Werten); PortWatch wieder „Too many requests“ – Meerengen-Ebenen mit letztem gültigem Stand als OFFLINE |
| 21.12.2026 17:04–17:22 | Volllauf, 165 Ebenen (Katalog 290), Stand mit Dokumentenanalyse (Server aus dem einzucheckenden Stand) | **159 OK, 6 Fehler**: OpenSky, Overpass, ReliefWeb ×2 wie bisher (Liste unten) und zwei NASA-GIBS-Bildebenen (GOES-Ost Infrarot, Niederschlag 30 min) – je eine Kachel kam als Fehlerantwort ohne CORS-Kopfzeile; dieselben drei Kacheln lieferten bei der Nachprüfung um 17:23 HTTP 200 mit `access-control-allow-origin: *`, also vorübergehend; beide Ebenen wurden mit Status VERZÖGERT und Bildstand gezeichnet |
| 21.12.2026 15:43–16:02 | Volllauf, 165 Ebenen (Katalog 290), Stand mit Live-Kameras (Server aus dem einzucheckenden Stand) | **161 OK, 4 Fehler** (Liste unten: OpenSky, Overpass, ReliefWeb ×2); die vier Kamera-Ebenen OK – Singapur 8, Finnland 806, Hongkong 975, Kalifornien 3 457 Kameras; Open-Meteo antwortete mit HTTP 429 – Städtewetter und Städtewind mit letztem gültigem Stand als OFFLINE; PortWatch wieder „Too many requests“ – beide Meerengen-Ebenen OFFLINE mit letztem Stand |
| 21.12.2026 14:56–15:15 | Volllauf, 161 Ebenen (Katalog 286), Stand mit Zeitbezug an der Zeitleiste | **157 OK, 4 Fehler** (Liste unten: OpenSky, Overpass, ReliefWeb ×2); PortWatch wieder „Too many requests“ – beide Meerengen-Ebenen mit letztem gültigem Stand als OFFLINE; GIBS ohne Fehler |
| 21.12.2026 14:22–14:38 | Volllauf, 161 Ebenen (Katalog 286), Stand mit EZB-Kursen, Detektor `fx-move` und Feldformat `exact` | **157 OK, 4 Fehler** (Liste unten: OpenSky, Overpass, ReliefWeb ×2); neue Ebene „Euro-Referenzkurse (EZB)“ OK mit 29 Punkten; PortWatch meldete wieder „Too many requests“ – beide Meerengen-Ebenen zeigten den letzten gültigen Stand als OFFLINE |
| 21.12.2026 13:54–14:12 | Volllauf, 160 Ebenen (Katalog 285), Stand mit Beobachtungsliste, Länderbericht und Verwaltung des Zwischenspeichers | **156 OK, 4 Fehler** (Liste unten: OpenSky, Overpass, ReliefWeb ×2); PortWatch wieder „Too many requests“ – beide Meerengen-Ebenen mit letztem gültigem Stand, Status OFFLINE und Fehlertext, wie vorgesehen; GIBS diesmal ohne Fehler |
| 21.12.2026 13:15 | Volllauf, 160 Ebenen (Katalog 285), Stand mit Arbeitsbereichen, Favoriten und Datenexport | **155 OK, 5 Fehler** (Liste unten); PortWatch meldete „Too many requests“ (ArcGIS) – beide Meerengen-Ebenen zeigten den letzten gültigen Stand mit Status OFFLINE und Fehlertext, wie vorgesehen |
| 21.12.2026 12:41 | Volllauf, 160 Ebenen (Katalog 285), Stand mit eigenen Dateien als Ebenen | **156 OK, 4 Fehler** (Liste unten); ein erster Lauf um 12:05 brach ab Ebene 38 ab, weil der lokale Server sein Zeitlimit erreicht hatte und beendet wurde (kein Fehler von ATLAS), danach Neustart von Server und Lauf |
| 21.12.2026 11:36 | nur Bildebenen (`--kind raster`), Stand mit Zeitvergleich (neue Bildstand-Beschriftung „Jahrgang …“) | **94/94 OK** |
| 21.12.2026 ~10:15 | Volllauf, 160 Ebenen (Katalog 285), mit 3D-Gebäuden | **152 OK, 8 Fehler** (Liste unten) |
| 20.12.2026 ~20:30 | Volllauf, 156 Ebenen (Katalog 281) | **150 OK, 6 Fehler, 0 Seitenfehler** |
| 20.12.2026 (früher) | nur Bildebenen (`--kind raster`) | 93/94 OK; der eine Fehler (Himawari, neuester Zeitschritt unvollständig) ist seitdem behoben – im Volllauf OK |

Die Fehler der Vollläufe vom 21.12.2026 17:04 (6, davon 2 GIBS vorübergehend), 15:43 (4), 14:56 (4), 14:22 (4), 13:54 (4), 13:15 (5) und 12:41 (4) – bis auf GIBS alle mit korrekt angezeigtem Status „NICHT VERFÜGBAR“ und Fehlertext:
| Ebene | Ursache |
|---|---|
| gibs-niederschlag-30min (nur 13:15) | Ebene gezeichnet (Status VERZÖGERT, Bildstand 07:00 UTC), aber eine Kachel kam von GIBS als Fehlerantwort ohne CORS-Kopfzeile zurück (Konsolenfehler); dieselbe Kachel lieferte bei zwei Nachprüfungen HTTP 200 mit `access-control-allow-origin: *` – vorübergehend, wie schon um ~10:15 (B-18) |
| opensky-weltflugverkehr | Zeitüberschreitung; OpenSky sperrt Rechenzentrumsadressen |
| osm-einrichtungen | Overpass: Verbindungsabbruch (ECONNRESET) bei overpass-api.de |
| reliefweb-katastrophen, reliefweb-berichte | HTTP 403 der Firewall von reliefweb.int (wird nicht umgangen) |

Die 8 Fehler des Volllaufs vom 21.12.2026 ~10:15:
| Ebene | Ursache |
|---|---|
| openmeteo-staedtewetter, openmeteo-staedtewind | HTTP 429 von api.open-meteo.com (Cloud-Adresse gedrosselt), Status „NICHT VERFÜGBAR" korrekt angezeigt |
| opensky-weltflugverkehr | Zeitüberschreitung; OpenSky sperrt Rechenzentrumsadressen |
| osm-einrichtungen | Overpass: Verbindungsabbruch (ECONNRESET) |
| reliefweb-katastrophen, reliefweb-berichte | HTTP 403 der Firewall von reliefweb.int (wird nicht umgangen) |
| wiki-umgebung | kein Fehler der Quelle, aber zu langsam: Wikipedia antwortete der Cloud-Adresse erst nach 37 s (Einzelprüfung `try.mjs wiki.geosearch`: OK, 50 Artikel); das Zeitlimit des Rauchtests liegt darunter (B-17) |
| gibs-niederschlag-30min | Ebene gezeichnet (Status VERZÖGERT, Bildstand 04:00 UTC), aber eine Kachel kam ohne CORS-Kopfzeile zurück (Fehlerantwort von GIBS); dieselbe Kachel lieferte bei Nachprüfung HTTP 200 – vorübergehend |

PortWatch meldete im selben Lauf „Too many requests" (ArcGIS); die Ebenen zeigten den letzten gültigen Stand mit Status
OFFLINE und Fehlertext – so vorgesehen.

Die 6 Fehler des Volllaufs vom 20.12.2026 – alle mit korrekt angezeigtem Status „NICHT VERFÜGBAR":
| Ebene | Ursache |
|---|---|
| openmeteo-staedtewetter | Zeitüberschreitung bei api.open-meteo.com (Cloud-Adresse gedrosselt) |
| openmeteo-seegang | HTTP 429 von marine-api.open-meteo.com |
| opensky-weltflugverkehr | Zeitüberschreitung; OpenSky sperrt Rechenzentrumsadressen |
| osm-einrichtungen | Overpass: overpass-api.de bricht Verbindungen ab, overpass.private.coffee liefert eine Fehlerseite, die dritte Instanz deckt nur Europa ab |
| reliefweb-katastrophen, reliefweb-berichte | HTTP 403 der Firewall von reliefweb.int (sperrt Kennungen mit dem Wort „harvesting"; wird nicht umgangen) |

## Event Engine (Live-Daten, 20.12.2026 20:44 UTC, Server-Lauf)
| Detektor | Ergebnis |
|---|---|
| quake-rate | OK – 11 Beben ≥ M 6 in 30 Tagen; Median der 30-Tage-Fenster seit 2000: 11, 95. Perzentil: 22 → kein Befund |
| quake-cluster | OK – 67 Felder geprüft, 2 Befunde (Kamtschatka nahe Ossora: 9 Beben ≥ M 4,5, keine Vergleichswoche 2021–2025 so hoch; Guatemala: 6 Beben, 0,38 % der Wochen) |
| chokepoint-traffic | OK – 28 Meerengen, 10 vorausgewählt, 6 Befunde (u. a. Straße von Hormus −95 % ggü. Vorjahr, Kertsch −98 %, Bosporus −54 %) |
| geomagnetic-storm | OK – höchster Kp der letzten 72 h: 3− → kein Befund |
| water-level | OK – 690 Pegel, 3 Gewässer mit Niedrigwasser unter MNW (Main, Obere Havel-Wasserstraße, Weser) |
| air-quality | OK – 400 Stationen, keine Schwellenüberschreitung |
Neue Quelle `gfz.kp.history`: OK (95 Jahreszeilen 1932–2026, 274 672 Drei-Stunden-Werte bis Ende 2025).
Browserprüfung: Fenster „Ereignisse" mit aufgeklapptem Befund und pulsierender Markierung auf dem Globus – Screenshot
gesichtet, korrekt.

## Wechselkurse: Quelle `ecb`, Ebene „Euro-Referenzkurse (EZB)“, Detektor `fx-move` (21.12.2026)
| Zeit (UTC) | Prüfung | Ergebnis |
|---|---|---|
| 13:57–14:03 | `node scripts/try.mjs ecb.fx` (echte EZB-Schnittstelle) | OK – 29 notierte Währungen, Datenstand 18.12.2026 14:15 MEZ. Eine neue Abfrage dauerte 115 s bzw. 163 s, eine wiederholte 0,7 s (Zeitlimit daher 300 s) |
| 14:03–14:06 | Rückblick mit echten EZB-Kursen (Abfrage ab 1.6.2022, Detektor jeweils auf den Stand eines früheren Tages angewandt; Prüfskript außerhalb des Projekts) | 17. und 18.12.2026: kein Befund · 5.8.2024: 8 Einzelbefunde (u. a. JPY −3,34 %, MXN +5,16 %) · 6.11.2024: 5 Einzelbefunde (u. a. USD −1,85 %) · 3.4.2025: gemeinsamer Befund „Euro gegenüber 14 von 30 Währungen ungewöhnlich stark gestiegen“ · 9.4.2025: gemeinsamer Befund, 10 von 30 · 11.4.2025: 9 Einzelbefunde. Gefunden und behoben: AUD wurde den Ashmore- und Cartierinseln zugeordnet (jetzt das bevölkerungsreichste Gebiet mit dem Ländercode); Abweichungen knapp über der Schwelle hießen „1-fache Schwelle“; der gemeinsame Befund behauptete anfangs, die Bewegung gehe vom Euro aus – ersetzt durch den Hinweis, dass Kurse zum Euro allein das nicht zeigen |
| 14:14 | Server-Lauf `POST /api/events/run {"detector":"fx-move"}` | OK in 10,4 s – „29 Währungen verglichen (Kurse vom 2026-12-18), 0 über ihrer Schwelle“ → kein Befund |
| 14:14 | `node tests/e2e/smoke.mjs --only ecb-referenzkurse` und `--only atlas-auffaelligkeiten` | OK – PERIODISCH, 29 Punkte gezeigt; Auffälligkeiten-Ebene OK (12 Befunde) |
| 14:17–14:18 | Sichtprüfung (Bildschirmfotos 1600×900: Weltansicht mit Legende, Inspektor US-Dollar) | Punkte, Legende („Kursänderung zum Vortag“, Stand 18.12.2026, Kurse von 14:15 MEZ/MESZ) und Inspektor stimmen. Gefunden und behoben: der Kurs erschien gerundet als 1,07 statt 1,0704 → neues Feldformat `exact`; der vorige Kurs steht jetzt ebenfalls im Inspektor (1,0711) |
| 14:21 | `npm test` | 7/7 bestanden, davon 3 neue Tests in `tests/server/fx.test.mjs` (erfundene Testreihen nur im Test): eine große Bewegung wird gemeldet, eine unter 0,5 % nicht; sechs gleichgerichtete Bewegungen unter 17 Währungen ergeben einen gemeinsamen Befund; weniger als 10 vergleichbare Währungen → Fehler statt eines leeren Ergebnisses |

Nicht getestet: ein Befund aus Live-Daten im Fenster „Ereignisse“, in der Beobachtungsliste und im Länderbericht – seit
dem Einbau gab es keinen ungewöhnlichen Kurstag (die Anzeige nutzt dieselben Wege wie die übrigen Detektoren, deren
Befunde dort geprüft sind). Englische Befundtexte wurden nur im Unit-Test erzeugt, nicht in der Oberfläche angesehen.

## Zeitbezug an der Zeitleiste (`tests/e2e/timeref.mjs`, echte Quellen, 21.12.2026)
Sieben Ebenen aller Arten gleichzeitig: Satellitenbild VIIRS NOAA-20 (gemessen), Meeresoberflächentemperatur MUR
(rekonstruiert), Bodenfeuchte SMAP L4 (geschätzt), IWF-Wirtschaftswachstum (Ist-Jahre und Prognosen), Erdbeben
(Ereignisse mit Zeitfeld), Tag-Nacht-Grenze (berechnet), Euro-Referenzkurse (folgen der Zeitleiste nicht).

| Zeit (UTC) | Prüfung | Ergebnis |
|---|---|---|
| 14:39–14:41 | erster Lauf | 2/7 – beide Fehler lagen im Test: der IWF-Datensatz wurde mit falschem Parameterformat abgefragt (`p.id=` statt `id=`), und das Warten auf das Fenster über `waitForSelector` dauerte bei Software-Rendering (ein Bildaufbau ≈ 0,7 s) länger als die gesetzten 3–5 s, obwohl das Fenster sichtbar war (mit einem eigenen Prüfskript nachgewiesen). Der Test fragt jetzt alle 250 ms ab |
| 14:43–14:47 | zweiter Lauf mit Bildschirmfotos | 7/7 |
| 14:47–14:49 | Sichtprüfung der vier Bildschirmfotos (1600×900: Gegenwart, vor vier Tagen, 2029, 1990) | Arten, Texte, Warnungen und Bänder stimmen. Gefunden und behoben: bei sieben Ebenen rollte die Liste die letzte Zeile aus dem sichtbaren Bereich (Fenster jetzt bis 76 % der Fensterhöhe); Erdbeben im Jahr 2029 hießen „Einträge bis zum gewählten Zeitpunkt“ ohne Warnung, obwohl es nach dem 21.12.2026 keine gibt – jetzt in Warnfarbe „danach keine Daten (gewählt …)“ |
| 14:51–14:55 | dritter Lauf mit den neuen Prüfungen | 7/7, Einzelheiten unten |

Ergebnisse des dritten Laufs:
- Gegenwart: sieben Zeilen mit der erwarteten Art; IWF „jüngster Wert je Land: 2019–2025 · vorhanden 1980 – 2031“;
  Wechselkurse „aktueller Stand“ ohne Warnung; Knopf zählt 3 gemessen, je 1 rekonstruiert, geschätzt, berechnet,
  aktueller Stand.
- Bänder bei „30 Tage“: je ein Band gemessen, rekonstruiert, geschätzt, Prognose (IWF 2026) und berechnet; das
  berechnete Band deckt den ganzen Zeitraum; kein Band für Ebenen ohne Zeitbezug.
- 17.12.2026 12:00 UTC: Satellitenbild vom 17.12.2026, Erdbeben bis 17.12.2026 11:39 UTC, Wechselkurse in Warnfarbe
  „folgt der Zeitleiste nicht – Datenstand 2026-12-18 13:15 UTC“, Knopf „1 ohne Zeitbezug“. Laut Bildschirmfoto zeigt
  die IWF-Karte dann das Jahr 2026 und nennt es Prognose (das erste Prognosejahr des IWF ist das laufende Jahr).
- Jahr 2029 (Zeitraum 1960–2031): IWF als Prognose „Daten von 2029“; Prognose-Band beginnt bei 91,67 % der Achse
  (= 1.1.2026); die drei Bildebenen in Warnfarbe mit ihrem letzten Bild (etwa „nächster verfügbarer Stand: 2026-12-20 (gewählt
  2029-07-01)“); Erdbeben in
  Warnfarbe „… jüngster 2026-12-21 14:17 UTC, danach keine Daten“; Liste ohne Rollen (389 von 389 px).
- Jahr 1990: Satellitenbild „nächster verfügbarer Stand: 2018-01-05 (gewählt 1990-07-01)“ in Warnfarbe; IWF 1990
  gemessen; Erdbeben „für diesen Zeitpunkt keine Daten“.
- Bedienung: Knopf öffnet und schließt das Fenster, das Kreuz schließt es, „JETZT“ kehrt zur Gegenwart zurück, danach
  verschwindet „ohne Zeitbezug“. Keine Seitenfehler.

Nicht getestet: englische Texte des Fensters; Satelliten-Ebenen (berechnet) und eigene Dateien im Fenster; Linien- und
Flächenebenen mit Zeitfeld (gleicher Weg wie bei Punkten, aber nicht im Browser geprüft); Fenstergrößen unter
1600×900; der Zeitbezug während des Abspielens.

## Dokumentenanalyse (`tests/e2e/docs.mjs`, echte Quellen, 21.12.2026)
Quellen: die Bundestagsdrucksachen 20/6815 und 20/11298 (Bekanntmachungen der Abgeordnetenentschädigung 2023 und
2024, amtliche Werke nach § 5 UrhG) per Adresse; ein im Browser daraus erzeugtes Bild-PDF (jede Seite als JPEG mit
200 dpi, ohne Textebene – wie ein Scanner es liefert) als Datei; eine Pressemeldung des Bundestags (HTML), der
Erdbeben-Feed des USGS (CSV und GeoJSON, gemeinfrei) und die Referenzkurse der EZB (XML). Was der Test einliest,
löscht er am Ende wieder.

| Zeit (UTC) | Lauf | Ergebnis |
|---|---|---|
| 16:55–17:03 | Lauf 4, Stand des Commits | **14/14**, 0 Seitenfehler; Einzelheiten unten |
| 16:37–16:46 | Lauf 3 (neu: Unternehmenssuche, Weiterleitungsprüfung, Abkürzungen im Satzende) | 14/14, 0 Seitenfehler. Befund in den Ergebnisdaten: im Scan keine Tabelle, dazu 7 Dollar-Beträge, die keine sind („$ 11 Absatz 1“ – die Texterkennung las „§“ als „$“). Behoben (allein stehende Bezeichnungszeilen, Wörter einer Zelle als eine Fundstelle, „§“-Regel); der Test prüft das jetzt |
| 16:25–16:35 | Lauf 2 | 13/13, 0 Seitenfehler |
| bis 16:24 | Lauf 1 | 10/13, 22 Seitenfehler: Tabelle nicht erkannt (die Datei speichert die Tabelle Zelle für Zelle, „Euro“ steht in den Zellen); Markierung auf der Originalseite nicht nachlesbar (der Test las die klein gezeichnete Seite – er liest dieselbe Stelle jetzt aus der Seite in 300 dpi); „d is not a function“ bei jeder Fortschrittsmeldung der Texterkennung (`logger: undefined` ersetzte die eigene Leerfunktion von tesseract.js). Alles behoben |

Ergebnisse von Lauf 4:
- Drucksache 20/6815 per Adresse: 2 Seiten Textebene, 26 Angaben (Unternehmen 2, Datumsangaben 9, Kennzahlen 11,
  Funktion 1, Kernsätze 3, Tabelle 1); jede Angabe zeigt exakt auf ihren Wortlaut im Seitentext. 10.591,70 Euro mit
  Zeile „Entschädigung nach § 11 Absatz 1 AbgG“, Spalte „Neuer Betrag ab 1. Juli 2023“ und Stichtag 2023-07-01.
- Unternehmen „Bundesanzeiger Verlag GmbH“ über die Lupe in der Recherche gesucht (nur Suche, nichts zugeordnet).
- Angabe anklicken: Fundstelle im Seitentext markiert („10.591,70 Euro“). Originalseite: Die Markierung liegt auf der
  gezeichneten Seite über dem Betrag – unter dem Kasten (x/y/b/h 0,758/0,686/0,110/0,014 der Seite) las die
  Texterkennung „10.591,70 Euro“; „Volle Breite“ vergrößert die Seite von 297 auf 606 px Breite.
- Tabelle: Kopf und drei Zeilen exakt wie gedruckt; CSV (UTF-8 mit einem BOM) mit Dokument, Fundstelle und Quelle in
  jeder Zeile.
- Volltextsuche „Nominallohnindex“: 1 Treffer, öffnet die Stelle markiert.
- Vergleich mit 20/11298: Absätze gleich 3, nur A 8, nur B 8, Übereinstimmung 27,3 %; „2,6 Prozent“ → „6,0 Prozent“ als
  Änderung; 3 Kennzahlen mit gleicher Bezeichnung und gleichem Stichtag, alle „gleich“ (die Beträge ab 1.7.2023 stehen
  in beiden Drucksachen).
- Projekt: Dokument und zitierte Fundstelle als Notiz; „Fundstelle öffnen“ springt zurück an die markierte Stelle.
- Texterkennung: Bild-PDF (414 KB, 2 Seiten) in 55 s erkannt, Konfidenz 94/94 %, alle Wörter ab vier Buchstaben der
  Textebene wiedergefunden; dieselben 26 Angaben wie aus der Textebene, die Tabelle mit denselben Beträgen und
  Spaltenköpfen, kein Dollar-Betrag. Die Markierung auf dem Seitenbild des Scans nachgelesen: „10.591,70 Euro“.
- HTML-Pressemeldung: 3 Abschnitte, 16 Angaben; USGS-CSV: 104 Zeilen als Tabelle; GeoJSON: 104 Datensätze; EZB-XML:
  29 Kurse (Spalten @currency/@rate).
- Abgewiesen: 127.0.0.1, localhost, `file://`, 169.254.169.254 (je 400), unbekanntes Dokument und unbekannte Datei (404).
- Löschen über die Oberfläche: Dokument und Datei danach 404, der Verweis im Projekt entfernt.

Unit-Tests: `tests/server/docintel.test.mjs` 13 (u. a. die Tabelle der Drucksache als Zellenfolge der Datei und so, wie
die Texterkennung sie las; „$ 35a“ und „$ 11 Absatz 1“ sind keine Beträge; Abkürzungen von Gesetzen und Drucksachen
beenden keinen Satz), `tests/server/docs.test.mjs` 8 (Formaterkennung an den Bytes, HTML/CSV/JSON/XML; jede
Weiterleitung auf 127.0.0.1, 192.168.x, 169.254.169.254, [::1] oder `file://` wird nach dem ersten Abruf abgewiesen,
mehr als 5 Weiterleitungen ebenso).

Nicht getestet: englische Oberfläche; echte Papierscans (schief, fleckig, mehrspaltig) – das Bild-PDF des Tests ist aus
der Textebene gezeichnet und damit sauberer als ein Scan; mehr als 60 Seiten Texterkennung und Dateien nahe 60 MB;
Abbrechen der Texterkennung; Firefox und Safari; Ziehen einer Datei aus einem echten Dateimanager (der Test nutzt die
Dateiauswahl); die Weiterleitung eines echten Servers auf eine private Adresse (nur mit nachgebildetem Abruf geprüft,
öffentliche Prüfdienste sind aus der Cloud gesperrt); Tabellen über Seitengrenzen (B-19); eine Namensauflösung, die
zwischen Prüfung und Abruf wechselt (B-20).

## Strom in Europa (`tests/e2e/power.mjs`, echte Quellen, 21.12.2026)
| Datum | Umgebung | Ergebnis |
|---|---|---|
| 21.12.2026 18:12–18:17 UTC | lokaler Server mit gebautem `dist/`, Software-Rendering, 1600×900, Karte noch im Auffüllen | **9/9 bestanden**, 0 Seitenfehler |
| 21.12.2026 18:06–18:09 UTC | wie oben, vor der Klick-Korrektur | 6/9: der Klick auf Deutschland traf die Ortsbeschriftung statt der Länderfläche (Länderdossier statt Inspektor), die zwei folgenden Schritte brauchen den Inspektor – behoben als F-20 |

- **Karte:** Status VERZÖGERT; eingefärbt sind genau die Länder, die nach den Serverdaten einen Wert der letzten
  12 Stunden haben (22 bei 25 abgerufenen Ländern); Legende 0–100 %, Zeitbezug GEMESSEN je Minute.
- **Inspektor Deutschland** (Klick auf die Fläche): Anteil 28,5 % an der Erzeugung, 20,6 % an der Last, Last
  64 676,2 MW, Handelssaldo +11 769,3 MW (Import), Intervall „15 Minuten ab 16:15 UTC“, Quelle Energy-Charts mit
  CC BY 4.0, Verweis auf die Länderseite (`c=DE`); alle Werte gleich den Serverdaten.
- **Handelskarte** ersetzt die Anteilskarte; Legende symmetrisch −13 109 … 0 … +13 109 MW (Frankreich, Export);
  Vorzeichen Deutschlands wie geliefert.
- **Zeitleiste:** 10:15 UTC → 23 Länder mit dem jeweils letzten Intervall bis dahin; drei Tage zurück → 0 Länder mit
  Hinweis „ohne Wert für diesen Zeitpunkt“ (kein Zurücktragen); zurück auf LIVE.
- **CSV-Export:** 1 707 Zeilen (alle geladenen Intervalle mit Wert), 38 Spalten mit Einheiten in den Köpfen und
  Herkunftsspalten; letzte Zeile Deutschlands gleich dem Serverwert.
- **ORION:** „Strommix Deutschland jetzt“ → „Deutschland, 2026-12-21 16:15–16:30 UTC (vor 2 h): Anteil Erneuerbarer an
  der Erzeugung 29 % (an der Last 21 %); Last 64,7 GW; größte Erzeuger: Erdgas 15,8 GW, Braunkohle 9,8 GW,
  Steinkohle 6,3 GW; Außenhandel: Nettoimport 11,8 GW“, Quelle mit Datenstand 16:15 UTC, VERZÖGERT, CC BY 4.0.
  „Wer exportiert gerade am meisten Strom?“ → Frankreich 13,1 GW, Norwegen 4,2 GW, Spanien 3,8 GW (Reihenfolge gleich
  der aus den Serverdaten), Handelskarte eingeschaltet. „Anteil erneuerbarer Strom Deutschland“ bleibt bei der
  Jahreskennzahl; „Strommix Island jetzt“ → „nicht abgedeckt“.
- **Auffüllen im Hintergrund:** während des Laufs 29 → 33 von 36 Ländern abgerufen; die Karte lud dabei über die
  Ereignismeldung des Servers nach.
- **Neustart:** Nach einem Serverneustart setzte der Abruf beim gespeicherten Stand fort (21 Länder gespeichert; die
  Runde, die beim Beenden lief, ging verloren und wurde wiederholt), statt bei einem Land neu zu beginnen (F-19).
- **Vollständige Runde direkt gegen die API** (Skript außerhalb des Servers, 17:36–17:55 UTC): 37 Länder in 10 Schritten,
  19 Minuten, kein HTTP 429; 34 mit Werten; Dänemark, Ukraine, Montenegro HTTP 404 „no content available“.
  Plausibilität: Erzeugung + Saldo + Speicherladung lag bei 0,79–1,13 der Last (meist 0,9–1,03); einziger
  unmöglicher Wert: Last 0 MW im letzten Intervall Sloweniens (seitdem als fehlend gewertet, Unit-Test).

## Live-Kameras (`tests/e2e/cams.mjs`, echte Quellen, 21.12.2026)
Einzelprüfung der Quellen (`scripts/try.mjs`): `lta-traffic-cams.list` 8 Kameras, `fintraffic-weathercams.stations`
806 Standorte, `fintraffic-weathercams.list` 806, `hk-td-cams.list` 975, `caltrans-cctv.list` 3 457 (184 laut Caltrans
außer Betrieb, nicht angezeigt). Die Warnung „loader did not report dataTime“ bei Hongkong und Kalifornien ist
beabsichtigt: Die Verzeichnisse nennen keine Bildzeiten, also meldet ATLAS auch keine; die Zeit jedes Bildes kommt
beim Öffnen vom Bildserver.

Bildschnittstelle mit `curl` gegen einen zweiten Server mit eigenem Datenverzeichnis: Bilder aller vier Quellen mit
`X-Atlas-Captured` und Grundlage (Singapur `list`, die anderen `last-modified`); Singapur liefert die Bilder als
`application/octet-stream`, ATLAS erkennt JPEG an den Bytes. Unbekannte Ansicht, Kamera und Ebene → 404, `..%2F` als
Kennung → 400. `/api/cams/near` liefert für Los Angeles Caltrans- und für Helsinki Fintraffic-Kameras.

| Zeit (UTC) | Prüfung | Ergebnis |
|---|---|---|
| 15:31–15:34 | Browsertest mit Bildschirmfotos gegen den zweiten Server | 11/11, keine Seitenfehler, Einzelheiten unten |
| danach | Sichtprüfung der drei Bildschirmfotos (1600×900: Kamera Finnland, Live-Video Kalifornien, Kamerawand) | Bild, Altersmarke, Aufnahmezeit, Herkunft der Zeit, Knöpfe und Quellenangaben wie vorgesehen; ohne Befund |
| danach | Speicherprüfung des Datenverzeichnisses des zweiten Servers (SQLite samt WAL) | keine JPEG-, PNG- oder GIF-Signatur; im Cache stehen nur die Kameralisten (Finnland-Standorte, Hongkong, Kalifornien) |

Ergebnisse des Browsertests:
- Katalog: Kategorie „Live-Kameras (Behörden)“ mit vier Ebenen; eingeschaltet Singapur LIVE 8, Finnland VERZÖGERT 806,
  Hongkong LIVE 975, Kalifornien LIVE 3 457 Kameras.
- Finnland „Joensuu Onkimäki (kt74)“: Ansicht 01 1280×720, Aufnahme 15:21 UTC (wie in der Kameraliste), „aktuell“;
  nach dem Wechsel auf Ansicht 02 deren eigenes Bild von 15:31 UTC.
- Singapur „LTA-Kamera 2701“: 1920×1080, Aufnahmezeit gleich der Zeit in der Kameraliste (15:31 UTC).
- Hongkong „Aberdeen Tunnel - Wan Chai Side“: 320×240, Zeit des Bildservers 15:31 UTC.
- Kalifornien „I-110 : (196) Avenue 26 Off Ramp“: Live-Video spielt (3,2 s in der Prüfzeit abgespielt), alle Abrufe
  des Stroms HTTP 200 (Playlist, Chunkliste, zwei Segmente); das Bildschirmfoto zeigt „35 s hinter dem neuesten
  Abschnitt des Stroms“. H.264 war im Testbrowser vorhanden.
- Anheften über den Inspektor, Taste K öffnet die Kamerawand; „Kameras nahe der Ansichtsmitte“ bei Helsinki: 11
  Kameras bis 6 km hinzugefügt, 12/12 Bilder geladen, alle „aktuell“; Kachel anklicken öffnet die Kamera im Inspektor.
- Zeitleiste auf 19.12.2026: Hinweis im Inspektor, dass Kameras nur das neueste Bild zeigen; alle vier Ebenen im
  Zeitbezug „aktueller Stand“.
- Server weist ab: unbekannte Ebene 404, unbekannte Kamera 404, unbekannte Ansicht 404, ungültige Kennung 400, Ebene
  ohne Kameras 404.

Nicht getestet: englische Texte; Live-Video in Safari bzw. auf dem iPhone (eigene HLS-Wiedergabe des Browsers) und in
Browsern ohne H.264 (der Test nähme dort nur die Fehlermeldung an); eine 13. Kamera an der vollen Wand (die Grenze von
12 ist im Code, im Browser wurde nur bis 12 gefüllt); das Erneuern der Bilder über Stunden und die Pause bei
verborgener Seite; die Fehleranzeige im Browser bei einem gescheiterten Bildabruf (geprüft sind nur die Ablehnungen
des Servers); Fintraffic-Standorte mit Wartungsvermerk im Inspektor; das Aktualisieren der Kameralisten über Tage.

## Live-Modus (`tests/e2e/live.mjs`)
| Datum | Umgebung | Ergebnis |
|---|---|---|
| 21.12.2026 09:35 UTC | Entwicklungsserver (Vite) + lokaler Server, Software-Rendering (1–2 FPS) | **12/12 bestanden**: Start mit `?live=1`, Kopfleiste ausgeblendet, Kennzahlen gefüllt (11 Befunde, 9 Beben ≥ M 4,5/24 h, 0 GDACS orange/rot, Kp 3,7) mit Quelle, Uhr, Ebenen eingeschaltet, → wechselt das Thema, Leertaste hält an (Zeitmaschine bleibt LIVE), Einstellungen, Esc stellt Oberfläche und Ebenen wieder her, keine Seitenfehler |

Sichtprüfung (Bildschirmfotos 1920×1080, 1600×900, 1280×720): Überblick, Befund „Erdbebenhäufung nahe Ossora",
GDACS-Waldbrand Ghana; Kennzahlen und Tafel lesbar, Nachrichtenband und Zeitleiste ohne Überlappung.
Gefundener und behobener Fehler: als nachgeladenes Modul wurde der Live-Modus bei ständig drehender Kamera nie
eingeblendet (Reacts Wiederholungs-Rendering verhungert hinter den Kamera-Aktualisierungen) – jetzt fest eingebunden.
Nicht getestet: Sprachansage (keine lokale Stimme im Testbrowser), Fensterplatzierung auf zweitem Bildschirm (kein
zweiter Bildschirm), Tonausgabe.

## Werkzeuge (`tests/e2e/tools.mjs`)
| Datum | Umgebung | Ergebnis |
|---|---|---|
| 21.12.2026 11:42 UTC | wie unten, mit dem eingecheckten Stand (Beschriftung am Trenner neben dem Griff) | **12/12 bestanden**, 0 Seitenfehler; Tour Hamburg → Kiel in 33 s, Orbit 1° → 5° |
| 21.12.2026 11:06 UTC | lokaler Server mit gebautem `dist/`, Software-Rendering (1 FPS), 1600×900 | **12/12 bestanden**, 0 Seitenfehler |

Die Sollwerte rechnet der Test selbst unabhängig von der Anwendung (Vincenty auf dem WGS84-Ellipsoid; Fläche als
ebenes Dreieck aus den Vincenty-Seiten nach Heron):
- **Messen:** Strecke zwischen zwei geklickten Punkten über Hamburg 10,82 km (Vincenty 10,819 km); Rechtsklick nimmt den
  letzten Punkt zurück (2 → 1 Abschnitte); Dreiecksfläche 25,83 km² (Referenz 25,831 km²). Während des Messens wählen
  Klicks nichts aus, nach dem Schließen wieder.
- **Tour und Orbit:** zwei Testansichten (Hamburg, Kiel) in 39 s nacheinander angeflogen; Orbit dreht die Kamera
  (Kurs 1° → 4° in 3 s), das Mausrad beendet ihn.
- **Zeitvergleich über Hamburg:** Taste V wählt über Hamburg die Hamburger Luftbilder; links Jahrgang 2016, rechts 2026.
  Die Kachelabrufe des Browsers bei geodienste.hamburg.de tragen tatsächlich TIME=2016 bzw. TIME=2026, Cesium zeichnet
  je eine Ebene links und rechts der Teilung. Seiten tauschen (2026 | 2016), Trenner auf 30 % gezogen: Linie und
  Teilung decken sich auf ±3 px, die Beschriftung am Trenner nennt den gezeigten Jahrgang. Schließen entfernt beide
  Seiten und den Trenner.
- **Zeitvergleich mit aktiver Satellitenebene (MODIS Terra, Tagesbilder):** die Ebene pausiert während des Vergleichs
  und ist danach wieder an; links 2026-11-01, rechts 2026-12-01 (die Bildreihe von MODIS Terra endet bei NASA GIBS am
  01.12.2026, deshalb nicht „gestern"); Kachelabruf für 2026-11-01 bei GIBS bestätigt.
- **Einstellungen → Dienste und Zugangsdaten:** 7 Einträge; eine Overpass-Adresse (Testwert `example.invalid`)
  gespeichert und wieder entfernt, beides über `/api/settings` bestätigt; ORION-Einträge erscheinen dort nicht.

Nicht getestet: Messen im 2D-/Columbus-Modus, Zeitvergleich bei Bildebenen mit Monatsdimension (derzeit keine im
Katalog), Bedienung per Touch.

## ORION (`tests/e2e/orion.mjs`, echte Quellen)
| Datum | Umgebung | Ergebnis |
|---|---|---|
| 21.12.2026 18:18–18:33 UTC | wie unten, Stand mit Stromfragen und Klick-Korrektur | **43/43 bestanden**, 0 Seitenfehler; 34 Fragen, Antwortzeit Median 4,1 s, längste 7,2 s; neu: „Strommix Frankreich jetzt“ → `power` („Frankreich, 2026-12-21 15:45–16:00 UTC (vor 3 h): Anteil Erneuerbarer an der Erzeugung 24 % (an der Last 28 %); Last 62,1 GW; größte Erzeuger: Kernenergie 48,5 GW, Wind an Land 7,1 GW, Erdgas 6,4 GW; Außenhandel: Nettoexport 13,1 GW“), „Anteil erneuerbarer Strom Deutschland“ → weiter `indicator` (OWID, 59,1 % im Jahr 2025); Klick auf eine Markierung im Globus wählt weiter das Beben aus; PortWatch wieder OFFLINE („Too many requests“) mit letztem gültigem Stand |
| 21.12.2026 11:23 UTC | lokaler Server mit gebautem `dist/`, Software-Rendering, 1600×900 | **40/40 bestanden**, 0 Seitenfehler |

Ergebnis je Schritt und alle Antworten in `tests/e2e/out/orion.json`.
- **32 Fragen** (31 deutsch, 1 englisch), jede mit erwarteter Frageart; alle richtig zugeordnet, darunter „Hilfe“,
  „Lagebild“, Erdbeben (weltweit, Japan, Chile, „2025 ab M 7“ als historische Abfrage), Pegel Elbe/Mosel, DWD-Warnungen,
  Luftqualität Berlin, Weltraumwetter, ISS, Feuer, Nachrichten, GDACS, drei Weltbank-Kennzahlen, Ortszeit, Ebene
  einschalten, Dossier, Recherche, Ländervergleich und eine sinnlose Eingabe (ehrlich „nicht zugeordnet“).
- Antwortzeit (Server plus Quelle) Median 4,5 s, längste 12,7 s. Quellenstatus unter den Antworten: 14× LIVE,
  6× VERZÖGERT, 10× PERIODISCH, 1× HISTORISCH, 1× OFFLINE, 1× NICHT VERFÜGBAR.
- **Ehrlich gemeldete Ausfälle:** „Wetter in Hamburg“ → Open-Meteo NICHT VERFÜGBAR (Zeitüberschreitung nach 30 s, die
  Cloud-Adresse wird gedrosselt), die Antwort nennt den Fehler und zeigt keine Ersatzwerte; „Verkehr im Suezkanal“ →
  PortWatch OFFLINE („Too many requests“), gezeigt wird der letzte gültige Stand mit Datum.
- **Bedienung:** Zeile anklicken öffnet den Datensatz im Inspektor; Klick auf eine Markierung im Globus wählt das Beben
  aus; mit „Globus folgt“ aus schaltet eine Antwort keine Ebene ein; die Befehlspalette leitet Fragen an ORION weiter;
  Taste O schließt und öffnet das Fenster.
- **Lokales Modell:** geprüft mit einer Attrappe, die die Ollama-Schnittstelle nachbildet (kein echtes Modell):
  Einstellungen, Zuordnung einer Frage über das Modell, eine vom Modell erfundene Frageart wird verworfen, Rückbau.
  Eine Ollama-Adresse außerhalb dieses Rechners lehnt der Server ab (HTTP 400).
- **Testkorrektur:** ORION behält die letzten 25 Fragen. Der Test wartete auf eine wachsende Liste und blieb deshalb ab
  der 26. Frage stehen; er wartet jetzt auf die Kennung der neuen Antwort.

Nach diesem Lauf geändert und darin nicht enthalten: Der Knopf „Amtliche DWD-Warnungen …“ in der Ersatzantwort bei
ausgefallenem Open-Meteo hatte keine Funktion; er stellt jetzt die Frage nach den DWD-Warnungen (Typprüfung bestanden,
im Browser nicht ausgelöst).

Nicht getestet: ein echtes lokales Sprachmodell (Ollama ist in der Umgebung nicht installiert).

## Dossiers und Ländervergleich (Sichtprüfung im Browser, 21.12.2026)
Geprüft vom Hilfsagenten über den Entwicklungsserver gegen den lokalen Server (echte Daten); Typprüfung des
eingecheckten Stands bestanden. Ein automatischer Test dafür fehlt noch.

| Funktion | Ergebnis |
|---|---|
| Länderdossier | 18 Diagramme mit Einheit, beobachteten Jahren, Zahl fehlender Jahre, Rang, Quelle/Lizenz/Stand; Lücken bleiben Lücken, Prognosen gestrichelt; Median-Linie nur bei ≥ 60 % Abdeckung, bei Summen Weltanteil; Tabellenansicht; Befunde-Reiter; Design Terminal geprüft |
| Ländervergleich | bis sechs Länder (deutsche/englische Suche), Jahr je Tabellenwert mit Warnung bei abweichenden Jahren (Syrien 2022), Modus „gemeinsames Jahr“ mit Median-Zeile, IWF-Prognosen gekennzeichnet; „Zum Vergleich“ lehnt ein siebtes Land mit Hinweis ab |
| CSV-Export | vier Exporte (Dossier-Tabelle, Dossier-Zeitreihen, Vergleichstabelle, Vergleichszeitreihen) mit Jahr, Einheit, Quelle, Quell-URL, Lizenz, Abrufzeit; UTF-8-BOM vorhanden; Formelzeichen am Zellanfang werden entschärft |
| Ortsdossier | Hamburg, Anchorage (162 Beben), Spitzbergen (Polarnacht): Ortszeit, Sonne, Pegel, Luftmessstationen, Flughäfen, Wikipedia, Erdbeben, Befunde je mit Status und Datenstand; Open-Meteo antwortete HTTP 429 → Block „NICHT VERFÜGBAR“ mit Grund, keine Werte |

Nicht getestet: Wetterwerte bei antwortendem Open-Meteo (nur 429 erhalten), echter Download-Dialog (Dateiinhalt wurde
abgefangen und geprüft), Telefon-Bildschirmgrößen.

## 3D-Gebäude (Hilfsagent und Volllauf, 21.12.2026)
| Prüfung | Ergebnis |
|---|---|
| `smoke.mjs --only gebaeude` (Hilfsagent) | 2/2: ALKIS Hamburg 310 Gebäude, ALKIS Schleswig-Holstein (Kiel) 171 Gebäude |
| `smoke.mjs --only osm-buildings` (Hilfsagent) | 1/1: 881 Gebäude |
| Volllauf (Kamera auf der Platzhalterposition der Ebene, Blick senkrecht) | `hh-alkis-gebaeude-3d` 310 in 12,8 s, `sh-alkis-gebaeude-3d` 171 in 30,9 s, `osm-buildings-3d` 881 in 16,8 s |
| `try.mjs hh.landvalue.point near=60` | OK: liegt der Punkt in keiner Bodenrichtwertzone, wird die nächste Zone mit Abstand gemeldet (`match: nearest`) |
| Datenschutz (Code-Durchsicht) | Wohngebäude: Name und Adresse werden in den Adaptern auf `null` gesetzt; Denkmalnamen/-adressen nur bei Nichtwohngebäuden; keine Bewohnerangaben |
| Sichtprüfung | `docs/design/buildings-hamburg.jpg`, `buildings-kiel.jpg`, `building-inspector-hamburg.jpg`, `building-inspector-kiel.jpg` |

Bekannte Grenzen: Höhe = Geschosse × 3,2 m, wenn die Quelle keine Höhe nennt (im Inspektor als Schätzung gekennzeichnet);
die Geodienste antworten in 5–30 s; Denkmalabgleich in Schleswig-Holstein nur über den Text.

## Tagesbriefing (`tests/e2e/briefing.mjs`, echte Quellen)
| Datum | Ergebnis |
|---|---|
| 21.12.2026 13:48–13:50 UTC | 8/8 Schritte nach der Umstellung der Druckansicht auf die gemeinsamen Druck-Hilfen (`web/src/features/print.ts`, auch vom Länderbericht genutzt): 11 Abschnitte fertig (Meerengen OFFLINE – PortWatch „Too many requests“, ehrlich gemeldet), 15 Quellenangaben, Erdbeben-Abschnitt aus USGS (7 Beben ab M 4,5 in 24 h, stärkstes M 5,3 bei Erciş), Druckansicht mit 11 Abschnitten und 11 Quellentabellen |
| 21.12.2026 12:01–12:03 UTC | 8/8 Schritte: Taste T öffnet, alle 11 Abschnitte fertig (Auffälligkeiten VERZÖGERT, Erdbeben/GDACS/DWD/Pegel LIVE, Meerengen OFFLINE – PortWatch „Too many requests“, ehrlich gemeldet); 15 Quellenangaben mit Status; Erdbeben-Abschnitt aus USGS (7 Beben ab M 4,5 in 24 h); Klick auf eine Zeile wählt den Eintrag; „Auf dem Globus zeigen“ schaltet die Ebene ein; Druckansicht mit 11 Abschnitten und 11 Quellentabellen; ORION „Lagebild“ öffnet das Briefing; Öffnen beim ersten Start eines Tages (nur am neuen Tag) |
| 21.12.2026 11:53–11:56 UTC | 7/8 vor der Korrektur F-15: die USGS-ComCat-Vergleichsbasis hatte keinen Status |

Sichtprüfung der Druckansicht (`briefing-03-druck.png`): Kopf, Hinweiskasten, Befundliste, Quellentabelle mit Status;
die ComCat-Vergleichsbasis steht als HISTORISCH mit „Vergleichszeitraum 2021-01-01 – 2025-12-31“, eine leere
Wertspalte erscheint nicht mehr.

## Eigene Dateien als Ebenen (`tests/e2e/userfiles.mjs`)
| Datum | Ergebnis |
|---|---|
| 21.12.2026 12:13–12:17 UTC | 11/11 Schritte: Umrechnung UTM/Web-Mercator gegen sechs mit PROJ (pyproj 3.7) berechnete Referenzpunkte (EPSG:25832, 25833, 3857, 4647, 32618, 32756), größte Abweichung 0,59 mm; GeoJSON über „Datei laden …“ (2 Punkte, 1 Linie, 1 Fläche, 1 Objekt ohne Geometrie gemeldet, Feature-ID und reservierte Attributnamen erhalten); Inspektor nennt die Datei als Quelle; CSV per Ablegen (Windows-1252, Semikolon, Dezimalkomma, Grad-Minuten-Sekunden, Feld mit Semikolon und Zeilenumbruch); GeoJSON in EPSG:25832 auf 1e-7° genau umgerechnet; KMZ (Ordner, Beschreibung ohne HTML, erweiterte Daten, Fläche mit Loch, Mehrfachgeometrie); GPX ohne Zeitfelder; drei falsche Dateien mit Begründung abgelehnt, keine Ebene angelegt; Bildexport nennt die Datei mit „EIGENE DATEI“; nach dem Neuladen alle fünf Dateien wieder da, ausgeschaltete bleibt aus; Entfernen löscht auch die gespeicherte Kopie |

Sichtprüfung (`userfiles-02-ablegen.png`, `userfiles-03-globus.png`): Ablegehinweis über dem Globus, Inspektor mit
Quelle „Eigene Datei“, Linien, Fläche und beschriftete Punkte über Hamburg/Kiel/Lübeck, Abschnitt „Eigene Dateien“ im
Ebenenfenster. Beschriftungen nah beieinander liegender Punkte überlappen (wie bei anderen Punktebenen).

## Arbeitsbereiche, Favoriten, Datenexport (`tests/e2e/workspaces.mjs`, echte Quellen)
| Datum | Ergebnis |
|---|---|
| 21.12.2026 12:52–12:58 UTC | 10/10 Schritte: Stern macht „Erdbeben“ zum Favoriten (Gruppe oben, auch nach dem Neuladen); Taste W + Vorlage „Wetter und Pegel Deutschland“ schaltet 3 Ebenen, 3 Fenster und fliegt nach 51,2° N 10,4° O; eigener Arbeitsbereich „Test Kiel“ hält Deckkraft 60 %, Messfenster, Zeitpunkt 14.12.2026 06:00 UTC und Kamera; Lagezentrum → „Test Kiel“ → „Zurück“ stellt jeweils Ebenen, Fenster, Zeit und Kamera her; JSON-Datei gespeichert, gelöscht, wieder geladen (unverändert); Fremddatei: Fenster „boese“, Ton, Bildrate, ungültige Grundkarte, Text statt Wahrheitswert, Deckkraft 7 und verschachtelte Option verworfen, fehlende Ebene im Fenster und in der Meldung genannt; USGS-Erdbeben als CSV (378 Zeilen = 378 auf dem Globus, Status LIVE, ISO-Zeiten, Einheiten im Kopf, Quelle/Lizenz je Zeile) und GeoJSON (`atlas.fields.depth.unit` = km); eigene Datei mit Punkt, Linie und Fläche mit Loch: WKT exakt, GeoJSON-Koordinaten identisch mit der Eingabe, Komma/Anführung/Zeilenumbruch erhalten; BIP pro Kopf (KKP) als CSV im Langformat (7 031 Zeilen, Spalte „value [Int$ (laufend)]“, Deutschland mit deutschem Namen), kein GeoJSON-Knopf; OpenStreetMap-Kacheln ohne Exportknöpfe; Befehlspalette „Lagezentrum“ findet die Vorlage |
| 21.12.2026 12:43–12:50 UTC | 6/10 – (1) die Fenster einer Vorlage öffneten sich über dem Fenster „Arbeitsbereiche“ und verdeckten dessen Liste (Klick nicht möglich): das Fenster bleibt jetzt vorn; (2) zwei kurz nacheinander geladene Dateien konnten sich überschreiben, weil die Liste vor dem Lesen der Datei gemerkt wurde: wird jetzt danach gelesen; (3) der erste Abruf der Weltbank-Kennzahl nach dem Serverstart dauerte über 90 s (danach aus dem Zwischenspeicher sofort), (4) eine Wartezeit von 5 s für die Ebenendetails war bei Software-Rendering zu knapp: Wartezeiten im Test verlängert |

Sichtprüfung (`workspaces-02-vorlage.png`, `-03-fenster.png`, `-04-export.png`): Vorlagenliste mit Beschreibung und
Umfang, Zurück-Knopf, eigene Arbeitsbereiche mit Überschreiben/Löschen und Hinweis „1 Ebene nicht mehr vorhanden“,
Fehlermeldung unten rechts; Ebenendetails mit „neu laden · CSV · GeoJSON“ und gelbem Stern.

## Beobachtungsliste (`tests/e2e/watchlist.mjs`, echte Quellen)
Der Test wählt die Länder aus den gerade aktuellen Daten der Quellen (je ein Land mit GDACS-Warnung, WHO-Meldung,
Reisehinweis Stufe 4 und GVP-Meldung) und vergleicht jede Karte mit der Quelle.
| Datum | Ergebnis |
|---|---|
| 21.12.2026 13:41–13:45 UTC | 7/7 Schritte: Länder aus den Daten: Südsudan (GDACS), DR Kongo (WHO), Afghanistan (Reisehinweis Stufe 4), Indonesien (GVP); „Beobachten“ im Länderdossier setzt das Land auf die Liste und nimmt es wieder herunter; Karte Südsudan mit 34 GDACS-Warnungen, Status und Datenstand wie in der Quelle; weitere Länder über die Auswahl (DR Kongo 13 WHO-Meldungen, Afghanistan 2 Erdbeben ab M 4,5, Indonesien 7 GVP-Einträge, Argentinien 5 Erdbeben), jeweils gleich der Quelle; Luxemburg ohne Einträge nennt die stillen Quellen; „neu“ 35 → nach „gesehen“ 0; Liste und Markierungen nach dem Neuladen erhalten, Entfernen über den Papierkorb; simulierter Ausfall der GVP-Quelle steht in Karte und Quellenliste und zählt nicht als „keine Einträge“; Befehlspalette und Leiste öffnen das Fenster |
| 21.12.2026 bis 13:34 UTC | 6/7 – Testfehler: der Test suchte das Leistensymbol über das Attribut `title`, die Leiste beschriftet ihre Symbole aber über `aria-label`; Test korrigiert |

Sichtprüfung (`watchlist-02-liste.png`): Fenster mit Südsudan (auf dem Globus umrandet), GDACS-Block mit Status LIVE,
Warnstufe, Datum und Quellenlink je Eintrag, „+ 26 weitere – Ebene „GDACS-Warnungen“ zeigt alle“, danach der
Reisehinweis (PERIODISCH).

## Länderbericht und Zwischenspeicher (`tests/e2e/report.mjs`, echte Quellen)
Werte, Jahre, Ränge und Mediane werden gegen die Zeitreihen des Servers (`indicator.series`) nachgerechnet, die
Meldungen gegen die Quellen, die Befunde gegen die Liste der App. „Alles löschen“ läuft nur auf einem zweiten Server
mit einer Kopie der Daten (`--clear-url`), damit der Arbeitsstand seine Ausweichkopien behält.
| Datum | Ergebnis |
|---|---|
| 21.12.2026 13:52–13:54 UTC | Tuvalu (`--iso TUV`, ein Land mit wenigen Daten): 9/9 – 15 Kennzahlen mit Wert, 3 ohne Wert leer gelassen (Art „kein Wert“), 15 Diagramme, keine offenen Befunde (der Hinweis steht da), Meldungen je Quelle, PDF A4 7 Seiten |
| 21.12.2026 13:51–13:52 UTC | 9/9 Schritte (ohne „Alles löschen“) mit dem endgültigen Stand: 18 Kennzahlen wie in der Quelle, 18 Diagramme (2 mit Prognose gestrichelt), 3 offene Befunde, Meldungen je Quelle, Quellenverzeichnis 10 Zeilen (3 Anbieter, 18 verlinkte Kennzahl-Seiten), PDF A4 10 Seiten, Zwischenspeicher-Liste wie `/api/cache` (67 Datensätze, 154 Antworten, 6,3 MB), `eonet.events` gelöscht und neu abgerufen |
| 21.12.2026 13:45–13:48 UTC | 10/10 Schritte, mit Wegwerf-Server: Kennzahlen (auch die Begründung „nicht berechnet: 46 Länder mit Wert 2025, nötig 125“ bei der Internetnutzung), Diagramme, Befunde, Meldungen, Quellenverzeichnis, PDF; „Alles löschen“ auf der Kopie: 154 Antworten (6,2 MB) gelöscht, Datenbankdatei 7,7 → 0,6 MB, keine alte Kopie übrig |
| 21.12.2026 13:34–13:37 UTC | 9/10 – (1) Median der Internetnutzung leer: Die App rechnete richtig (2025 erst 46 Länder mit Wert, die Regel verlangt mindestens 60 % der Länder des am besten abgedeckten Jahres), der Bericht nannte den Grund aber nicht; steht jetzt in der Zelle, der Test prüft die Regel nach. (2) „Alles löschen“ bestand, gab aber keinen Platz frei (Datei 8 → 8 MB): `VACUUM` lief vor statt nach dem WAL-Checkpoint, die verdichtete Datenbank blieb im WAL. Reihenfolge korrigiert (vor dem Einchecken), der Test verlangt jetzt, dass die Datei um mindestens die Hälfte der gelöschten Daten schrumpft |

Sichtprüfung (`report-DEU.png`, `report-cache.png`): Im ersten Stand brachen schmale Spalten mitten im Wort um
(Jahr „202/5“, „gemesse/n“, Rang, Einheiten) und das Quellenverzeichnis wiederholte „World Bank Open Data“ für jede
Kennzahl. Jetzt bleiben Jahr, Rang und Datumsangaben in einer Zeile, Wörter brechen nur an Leerzeichen, die Einheit
steht unter dem Namen der Kennzahl, und das Quellenverzeichnis hat eine Zeile je Anbieter mit allen Kennzahl-Seiten.
In der Liste des Zwischenspeichers werden die Angaben je Datensatz in schmalen Fenstern umbrochen statt
abgeschnitten.

## Bild- und Videoexport (`tests/e2e/capture.mjs`)
| Datum | Ergebnis |
|---|---|
| 21.12.2026 12:00–12:01 UTC | 3/3 Schritte: Taste P speichert ein PNG (1360×860 px, Globus 1360×765, Fußzeile darunter, Globusbild nicht einfarbig); Fußzeile nennt Zeitpunkt, Kamera, Ebenen mit Status und „© OpenStreetMap contributors“; Videoknopf startet, zeigt die Laufzeit („0:12“) und speichert 394 KB WebM (EBML-Kopf geprüft) |
| 21.12.2026 11:52 UTC | 2/3 – der Bildtest wartete nicht auf die Kartenkacheln (Bild noch einfarbig); Test wartet jetzt auf `globe.tilesLoaded` |

Sichtprüfung `capture-bild.png`: Straßenkarte Hamburg, Fußzeile mit Zeitstempel, Kamera, vier Ebenen mit Status und
allen Quellenangaben.

## Recherche-Modul (`tests/e2e/intel.mjs`, echte Quellen)
| Datum | Suchbegriff | Ergebnis |
|---|---|---|
| 21.12.2026 13:22–13:27 UTC | „Hapag-Lloyd" | **10/10** Schritte, 0 Seitenfehler; zwölf Quellen: GLEIF 10, Crossref 10, OpenAlex 9, USAspending 2, Lobbyregister 1, abgeordnetenwatch/DIP/ROR/TED 0, Wikidata ohne Antwort nach 45 s (ehrlich angezeigt); Hapag-Lloyd AG: 10 Angaben, 6 Tochtergesellschaften, Graph 7/6, Bericht 17 Zeilen mit 17 Quellenverweisen. Ein erster Lauf um 13:17 ergab 9/10: Der Test wählte den ersten Treffer mit „AG“, seit den neuen Quellen eine Crossref-Veröffentlichung („Hapag Lloyd AG — Konzernabschluss …“) ohne Tochtergesellschaften; der Test wählt jetzt den GLEIF-Eintrag mit LEI |
| 21.12.2026 12:04–12:07 UTC | „Hapag-Lloyd" | 10/10 Schritte, 0 Seitenfehler; GLEIF 10, Lobbyregister 1, Wikidata HTTP 429 (ehrlich angezeigt); neuer Schritt: Befehlspalette findet „Hapag-Lloyd Stiftung“ im lokalen Bestand, öffnet das Dossier und bietet die Übergabe an die Quellen an. Lauf mit neun Quellen, davon OpenAlex (9 Treffer) und ROR (0 Treffer) noch in Prüfung und nicht eingecheckt |
| 20.12.2026 | „Hapag-Lloyd" | 9/9 Schritte OK, 0 Seitenfehler; GLEIF 10 Treffer, Wikidata HTTP 429 (ehrlich angezeigt) |
| 20.12.2026 | „Hapag-Lloyd Aktiengesellschaft" (3 Läufe) | 9/9 OK; Dossier 10 Fakten (LEI HD52L5PJVBXJUUX8I539), Tochtergesellschaften 6 Beziehungen, Graph 7 Knoten/6 Kanten, Bericht 17 Zeilen mit 17 Quellenverweisen |
| 21.12.2026 09:51 UTC | „Hapag-Lloyd" (sechs Live-Quellen, schrittweise Suche) | 9/9 OK, 0 Seitenfehler; abgeordnetenwatch 0, DIP 0, GLEIF 10, Lobbyregister 1, TED 0, Wikidata 6 Treffer (nach 429-Wiederholungen, 23 s); Test wählt die Aktiengesellschaft: 10 Angaben, 6 Tochtergesellschaften, Graph 7/6, Bericht 17 Zeilen |

**Neue Konnektoren (Einzelprüfungen mit `scripts/try-osint.mjs`, 20./21.12.2026, echte Antworten, Form geprüft):**

| Konnektor | Geprüft | Ergebnis |
|---|---|---|
| abgeordnetenwatch (CC0, 1 Anfrage/s) | Suche „Merz", Politiker 118559 und 79135, Ausschuss 6113 (+ Mitglieder 81), Fraktion 421 (+ 212), Parlament 5 (+ 630), Partei 2, Nebentätigkeits-Organisation 249 | alle mit Angaben und Beziehungen; Suche „Siemens" 3 Treffer in 8,7 s |
| Lobbyregister (API v2, veröffentlichter Schlüssel) | Suche „Siemens" 10, „Verband der Automobilindustrie" 10; R001243 (63 Angaben, 29 Dokumente), R001413 (61 Angaben, 50 Beziehungen) | Pfad BEAUFTRAGTE (Auftragnehmer) nicht getestet – in den geprüften Einträgen nicht vorhanden |
| Bundestag DIP (öffentlicher Schlüssel bis Mai 2027) | Suche „Friedrich Merz" 11, „312/24" 1; Person 8167, Drucksachen 223842, 19/6329, BR 312/24, Plenarprotokoll 5835, Urheber/Ressort-Listen | Listen enden nach der ersten Seite (100) |
| TED (EU-Ausschreibungen, anonym) | Suche „Landeshauptstadt München", „Hamburg"; Bekanntmachungen 882467-2026, 883086-2026; Organisation per USt-IdNr. und Leitweg-ID | nur deutsche Bekanntmachungen geprüft |
| Registerverweise (nur Links) | „Siemens" → 9 Links; Sonderzeichen korrekt kodiert | keine Anfrage an die Register selbst |
| ROR (CC0) | Suche „Helmholtz-Zentrum Hereon" 1 Treffer; Eintrag 03qjp1d79 gespeichert: 6 Angaben, 3 Beziehungen (gehört zu Helmholtz-Gemeinschaft, Climate Service Center gehört zu ihm, Sitz Geesthacht mit GeoNames-Kennung), 4 Kennungen | Typ folgt der Einstufung durch ROR („government“ → „staatlich betrieben“) |
| OpenAlex (CC0) | Suche „Fraunhofer-Gesellschaft" 2 Treffer; Einrichtung I4923324 gespeichert: 7 Angaben, 8 Kennungen; Werk W644506898: 6 Angaben, 2 Beziehungen; Suche „Christian Drosten": zwei getrennte Autorenprofile gleichen Namens (837 bzw. 1 Veröffentlichung) – nicht zusammengeführt; Profil A5011461272: 6 Angaben (Werkzahl, Profil-Links, Hinweis auf algorithmische Zusammenstellung), 23 Zugehörigkeiten aus Veröffentlichungen (Stufe „berichtet“) und 25 Veröffentlichungen | keine privaten Angaben übernommen; „zuletzt angegebene Einrichtung“ ist die Angabe von OpenAlex und kann veraltet sein |
| Crossref | Suche „Deutsche Forschungsgemeinschaft" 10 Treffer (Förderer + 9 Veröffentlichungen), erster Versuch HTTP 429; Förderer 10.13039/501100001659 gespeichert: 3 Angaben, 1 Kennung | Erweiterung „Veröffentlichungen“: HTTP 429 (Crossref drosselt die Cloud-Adresse) – nicht getestet |
| USAspending.gov | Suche „Siemens" 10 Empfänger mit UEI und Betrag der letzten 12 Monate; Empfänger PDQ4G6LXS661 gespeichert: 7 Angaben, 29 Beziehungen; Erweiterung „Aufträge“: 25 Aufträge mit Laufzeit | Ausschluss von Einzelpersonen nicht live ausgelöst (kein solcher Treffer) |
| SEC EDGAR (nur Verweise) | „Siemens" → 2 Links | keine Anfrage an sec.gov |

## Quelladapter (Einzelprüfungen mit `scripts/try.mjs`, 20.12.2026)
Gebäude/Geodaten (Hilfsagent): `osm.buildings`, `osm.building`, `osm.pois`, `hh.buildings`, `hh.landvalues(.years)`,
`hh.landvalue.point`, `hh.monuments`, `hh.bplans`, `sh.buildings`, `sh.building`, `sh.monuments(.index)`,
`sh.search`, `geo.reverse`, `geo.lookup`, `govdata.search` – alle OK. Fehlgeschlagen (Quelle aus der Cloud gesperrt):
`geo.search` (Photon), `dataeuropa.search` (403); `hh.search` lief nur über den GovData-Ausweichweg
(Transparenzportal 503).

## Nicht getestet
| Was | Warum |
|---|---|
| Windows-Startdatei (`.bat`/`.ps1`), macOS-Startdatei (`.command`) | Entwicklungsumgebung ist Linux; Linux-Startdatei getestet |
| Bildrate/Speicher auf echter Grafikkarte, 4K, Mehrmonitorbetrieb | keine GPU in der Umgebung (Software-Rendering, 2–10 FPS sind kein Maßstab) |
| OpenSky, Open-Meteo, Photon-Suche, data.europa.eu, ReliefWeb | aus der Cloud-Umgebung gesperrt/gedrosselt |
| Wikidata-Konnektor Ende-zu-Ende mit Personen/Gebäuden | Wikidata antwortet der Cloud-Adresse meist mit HTTP 429. Geprüft sind dagegen alle Kennungen, auf die der Konnektor sich stützt: 187 Klassen, 58 Merkmale (Beschriftung und Datentyp stimmen mit der Verwendung überein; P642 „of“ ist in Wikidata gelöscht und wird nur noch als optionaler Qualifikator gelesen) und 23 Währungen (ISO-4217-Code über P498 bestätigt), Stand 20.12.2026 |
| 3D-Gebäude auf echter Grafikkarte, im 2D-/Columbus-Modus, im Langzeitbetrieb | keine GPU; geprüft nur im 3D-Modus mit Software-Rendering |
| Eigene Dateien: sehr große Dateien (nahe 150 MB bzw. 250 000 Objekte), KMZ mit ZIP64, Ablegen aus einem echten Dateimanager | geprüft mit kleinen Testdateien und einem nachgebildeten Ablegeereignis im Browser |
| Videoexport als MP4 (Safari) und auf echter Grafikkarte, Aufnahmen über mehrere Minuten | Headless-Chromium nimmt WebM auf; MP4 ist nur der Ausweichweg für Browser ohne WebM |
| Ausdruck/PDF des Tagesbriefings auf Papier bzw. im PDF-Dialog | geprüft ist die Druckansicht (Inhalt, Tabellen), nicht der Druckdialog des Browsers |
| ORION-Schritt „Ersatzantwort bei ausgefallener Wetterquelle führt zu den DWD-Warnungen“ | neu in `orion.mjs`, noch nicht gelaufen; der Schritt prüft nur, wenn Open-Meteo gerade ausfällt |
| Datenexport sehr großer Ebenen (z. B. 8 000 Feinstaubsensoren, Raster mit 65 000 Zellen) auf Dauer und Speicher; Öffnen der CSV in Excel/LibreOffice | geprüft sind Inhalt und Format der Dateien (RFC 4180, UTF-8 mit BOM), nicht das Verhalten der Tabellenprogramme |
| Arbeitsbereich-Dateien aus einem anderen Browser oder einer älteren ATLAS-Version | geprüft mit einer Datei derselben Version und einer absichtlich fehlerhaften Datei |
| Beobachtungsliste: Benachrichtigung bei neuen Einträgen außerhalb des Fensters | nicht gebaut; „neu“ wird im Fenster gezählt |
| Länderbericht auf Englisch, Ausdruck auf Papier bzw. über den Druckdialog des Browsers | geprüft: deutsche Oberfläche, Inhalt der Seite und PDF über `page.pdf` (A4) |
| „Alles löschen“ auf dem echten Datenbestand und während laufender Abrufe | geprüft auf einer Kopie der Daten (zweiter Server) ohne gleichzeitige Last |
| Live-Kameras: Safari/iPhone, Browser ohne H.264, englische Texte, Dauerbetrieb über Stunden, Fehleranzeige bei gescheitertem Bildabruf im Browser | Testbrowser ist Headless-Chromium mit H.264; Einzelheiten im Abschnitt „Live-Kameras“ |
| Dokumentenanalyse: echte Papierscans, über 60 Seiten Texterkennung, Abbrechen, Firefox/Safari, englische Oberfläche, Weiterleitung eines echten Servers auf eine private Adresse | Einzelheiten im Abschnitt „Dokumentenanalyse“ |
| Hamburger LoD2-Gebäudemodelle (3D Tiles) | geprüft, aber nicht eingebunden: Adressen in den Attributen, eigene Klickbehandlung nötig, Höhenbezug unbestätigt |
