# BUGS — Bekannte Fehler und Einschränkungen

Stand 21.12.2026, 18:30 Uhr UTC. Schweregrad: **hoch** = Funktion unbrauchbar · **mittel** = stört · **niedrig** = Schönheitsfehler.

## Offen
| Nr. | Schwere | Beschreibung | Ursache / Idee |
|---|---|---|---|
| B-01 | mittel | Weltweiter Flugverkehr (OpenSky) in der Cloud-Umgebung nie erfolgreich abgerufen (Zeitüberschreitung). | OpenSky sperrt Rechenzentrums-Adressen. Auf einem Heimanschluss vermutlich in Ordnung – dort prüfen. Ebene zeigt ehrlich „NICHT VERFÜGBAR". |
| B-02 | mittel | Flugverkehr live deckt nur 463 km um die Kameramitte ab. | adsb.fi erlaubt nur Umkreisabfragen. Idee: mehrere Kacheln im Sichtfeld mit Ratenbegrenzung. |
| B-03 | niedrig | CelesTrak antwortet zeitweise nicht oder mit HTTP 403, wenn dieselbe Gruppe innerhalb von 2 Stunden erneut geladen wird. | Vorgabe der Quelle; Cache (2,5 h, 21 Tage Notbestand) fängt das ab. Beim allerersten Abruf einer Gruppe kann die Ebene kurz „NICHT VERFÜGBAR" zeigen. |
| B-04 | niedrig | Open-Meteo kann bei vielen gleichzeitigen Stadt-Abfragen HTTP 429 liefern. | 250 Orte = 250 Zähleinheiten je Abruf; Cache 1 h. Bei Dauerbetrieb aller Open-Meteo-Ebenen nahe am Tageslimit. |
| B-05 | niedrig | Ereignistitel von GDACS/USGS/EONET sind englisch. | Originaltexte der Quellen; werden nicht maschinell umformuliert. |
| B-06 | niedrig | Auf Qualitätsstufe „niedrig" wirkt das Satellitenbild beim Hineinzoomen grob. | Absicht der Stufe (weniger Kacheln); auf echter Hardware greift „mittel" oder höher. |
| B-07 | niedrig | Länder ohne Wert bleiben in Flächenkarten uneingefärbt (Satellitenbild scheint durch). | Hinweis steht in der Legende; eine Schraffur wäre deutlicher. |
| B-08 | niedrig | Ein großes JavaScript-Bündel (4,4 MB) – längerer Erststart über langsame Datenträger. | Aufteilen in nachladbare Teile. |
| B-11 | mittel | ReliefWeb-Ebenen (Katastrophen, Berichte) aus der Cloud-Umgebung „nicht verfügbar": HTTP 403. | Die Firewall von reliefweb.int sperrt User-Agent-Kennungen mit dem Wort „harvesting" (zentrale ATLAS-Kennung: „… no bulk harvesting"). Wird bewusst nicht umgangen. Sauberer Weg: offizieller API-Zugang mit genehmigtem `appname` (siehe `OWNER_ACTIONS.md`). |
| B-12 | mittel | OSM-Einrichtungen außerhalb Europas nicht verfügbar. | overpass-api.de bricht Verbindungen aus der Cloud ab, overpass.private.coffee liefert eine Fehlerseite, ovp.dresel.systems deckt nur Europa ab. Eigene Instanz über Einstellung `osm.overpassUrl`. |
| B-13 | niedrig | Ortssuche über Photon aus der Cloud nicht erreichbar; data.europa.eu antwortet 403; Transparenzportal Hamburg 503. | Netzseitig; auf einem Heimanschluss erneut prüfen. |
| B-14 | niedrig | Wikidata antwortet der Cloud-Adresse häufig mit HTTP 429. | Gemeinsame Adresse vieler Nutzer; ATLAS taktet langsam (6,5 s) und zeigt den Fehler. Mit Kontaktangabe `wikimedia.contact` erlaubt Wikimedia mehr Anfragen. |
| B-16 | niedrig | Ortsnamen in Erdbeben-Befunden teils englisch („46 km ENE of Ossora, Russia"). | Originaltext des USGS-Katalogs; Region und Land werden übersetzt. |
| B-17 | niedrig | Ebene „Wikipedia-Artikel in der Umgebung" lädt aus der Cloud-Umgebung sehr langsam (37 s). | Wikipedia drosselt die gemeinsame Cloud-Adresse; Daten kommen vollständig an. Auf einem Heimanschluss erneut messen. |
| B-18 | niedrig | NASA GIBS liefert gelegentlich einzelne Kacheln als Fehlerantwort ohne CORS-Kopfzeile; der Browser verwirft sie, die Kachel fehlt kurz (Konsolenfehler). Beobachtet bei „Niederschlag (IMERG, 30 min)“ in den Rauchtests vom 21.12.2026 ~10:15 und 13:15. | Extern: dieselbe Kachel kam bei Nachprüfung jeweils mit HTTP 200 und CORS-Kopfzeile. Cesium fordert fehlende Kacheln beim nächsten Neuzeichnen erneut an. |
| B-19 | niedrig | Dokumentenanalyse: Tabellen, die über eine Seitengrenze laufen, werden je Seite getrennt erkannt; Tabellen ohne sichtbare Spaltenabstände gar nicht. Zahlen in Tabellenzellen werden nur dann zu Kennzahlen, wenn die Einheit in der Zelle steht („10.591,70 Euro“), nicht wenn sie nur in der Überschrift steht („in Mio. €“). In gescannten Seiten steht in Zeilenbeschriftungen der erkannte Wortlaut (z. B. „$ 35a“ statt „§ 35a“); eine allein stehende Bezeichnungszeile genau mittig zwischen zwei Tabellenzeilen wird der folgenden zugeordnet. | Regeln in `server/osint/docintel.mjs` (`tablesFromLayout`, `tableFigures`); die Tabelle selbst wird trotzdem angezeigt und exportiert. |
| B-20 | niedrig | Dokumentabruf per Adresse: Zwischen Adressprüfung und Abruf löst `fetch` den Namen erneut auf; ein Server mit wechselnder Namensauflösung (DNS-Rebinding) könnte den Abruf theoretisch auf eine lokale Adresse lenken. | Das Ergebnis sieht nur der Eigentümer selbst. Abhilfe ohne Fremdpaket: Abruf über `node:https` mit eigener Namensauflösung. Weiterleitungen werden bereits einzeln geprüft. |
| B-21 | niedrig | Strom in Europa (Energy-Charts): Beim ersten Einschalten zeigt die Karte nur Deutschland und füllt sich über rund 20 Minuten Land für Land; das Vereinigte Königreich fehlt (die Quelle liefert nur Teilwerte). Lücken der Quelle am 21.12.2026 (17:45–17:55 UTC): Dänemark, Ukraine und Montenegro antworteten mit HTTP 404 „no content available“ (im Inspektor als fehlgeschlagen, neuer Versuch nach 6 Stunden); Norwegen liefert keinen Erneuerbaren-Anteil (in den Anteilskarten ungefärbt, in der Handelskarte gefärbt); Nordmazedonien hatte nur Werte bis zum Vortag 22:00 UTC (älter als 12 Stunden, daher ungefärbt). | Abruflimit der Quelle (2 Abrufe pro Minute je Endpunkt) – ATLAS hält es ein und speichert das Ergebnis dauerhaft. Für Großbritannien käme Elexon (Insights/BMRS) in Frage – Zugang und Lizenz nicht geprüft. |

## Behoben
| Nr. | Beschreibung | Behoben in |
|---|---|---|
| F-01 | NASA-GIBS-Kacheln lagen falsch auf dem Globus (eigenes Kachelraster mit 288°-Kacheln). | `d8644d0` |
| F-02 | Regenradar meldete „LIVE", zeichnete aber nichts (Bildfolge wurde nie geladen). | `c72a7b3` |
| F-03 | Beschriftungen überlappten sich. | `c72a7b3` |
| F-04 | Fensterinhalt schien durch darüberliegende Fenster. | `c72a7b3` |
| F-05 | Einheit fehlte in der Legende der Flächenkarten; Farben wurden durch Tag/Nacht verfälscht. | `c72a7b3` |
| F-06 | Ticker-Text lief unter die „LIVE"-Marke. | `d8644d0` |
| F-07 | Bündel ließ sich nicht bauen (WASM-Variante von satellite.js im Worker). | `d8644d0` |
| F-08 | Kein Höhenmodell (Gebirge flach). | Höhenmodell aus Terrarium-Kacheln, Sitzung 3 |
| F-09 | GIBS-Bildebenen leer für noch nicht veröffentlichte Tage bzw. unvollständige neueste Zeitschritte. | Probe + Rückfall, `9f076c7` |
| F-10 | Großbuchstaben-Umlaute in Fenstertiteln abgeschnitten. | `cf6dae4` |
| F-11 | 3D-Gebäude-Ebenen (OSM, Hamburg, Schleswig-Holstein) waren ausgeblendet, weil der Renderer fehlte (früher B-15). | `f7d3809` |
| F-12 | Ebene „Aktive Feuer" zeigte 0 Feuer: Ihr Standardsensor NOAA-20 liefert derzeit leere Dateien (ebenso Suomi NPP). | Sensorwahl „Automatisch" als Standard, Sitzung 4 (ORION-Commit) |
| F-13 | Zwei offene Ereignisströme (`/api/stream`) je Seite belegten zwei der sechs Verbindungen, die der Browser je Host erlaubt; bei vielen parallelen Abrufen konnten Anfragen warten. | gemeinsamer Strom in `web/src/app/api.ts`, Sitzung 4 |
| F-14 | Zeitvergleich: Nach dem Ändern eines Zeitpunkts stand bis zum neuen Bild noch der alte Bildstand da. | Seite meldet „wird gesucht …", Sitzung 4 |
| F-15 | Die USGS-ComCat-Vergleichsbasis der Erdbeben-Detektoren hatte keinen Status; das Briefing zeigte die Quelle ohne Status, nach einer ersten Korrektur färbte sie den Abschnitt „HISTORISCH“. | Status HISTORISCH mit Vergleichszeitraum in `server/events/detectors.mjs`; Quellen mit Rolle zählen nicht für den Abschnittsstatus, Sitzung 4 |
| F-16 | Befehlspalette: Bei acht Recherche-Treffern fiel der Eintrag „In öffentlichen Registern recherchieren“ unter die Obergrenze je Gruppe. | höchstens sieben Treffer, Sitzung 4 |
| F-17 | Die 33 Ebenen der Kategorie „Basis & Referenz“ (OpenStreetMap, Sentinel-2-Jahrgänge, Luftbilder Hamburg, GIBS-Referenzkarten …) fehlten im Ebenenfenster: Der Abschnitt zeigte nur die Grundkartenwahl, seit die Grundkarten aus dem Katalog kommen. Erreichbar waren sie nur über Grundkartenwahl, Befehlspalette und Zeitvergleich. | Abschnitt listet sie unter „Karten- und Bildebenen“ mit Zähler und Suche, Sitzung 4 |
| F-18 | Die Zeitleiste wirkte nur auf Ebenen mit Zeitbezug; andere zeigten weiter den aktuellen Stand, ohne das deutlich zu sagen (früher B-10). | Fenster „Zeitbezug“ an der Zeitleiste: jede aktive Ebene mit Art und gezeigtem Stand, Zähler „N ohne Zeitbezug“, Sitzung 4 (Zeitbezug-Commit) |
| F-19 | Datenhub: Ein Loader, der auf seinem vorigen Ergebnis aufbaut (`previous`), bekam nach einem Neustart `null`, weil der aus SQLite gelesene Cache-Eintrag nur als Bytes vorlag. Betraf CelesTrak („unverändert seit letztem Abruf“ → Fehler statt Cache) und OpenSky; der neue Energy-Charts-Abruf hätte nach jedem Neustart bei null begonnen. | `server/core/hub.mjs` parst den Eintrag vor dem Aufruf; Test `tests/server/hub.test.mjs`, Sitzung 4 |
| F-20 | Länderflächen-Karten (Kennzahlen und Strom): Ein Klick genau auf den Ländernamen der Grundkarte traf die Beschriftung (ohne ATLAS-Kennung) statt der Länderfläche darunter; statt des Werts im Inspektor öffnete sich das Länderdossier. Gefunden mit `tests/e2e/power.mjs` (Klick auf Deutschland). | `web/src/globe/engine.ts`: Trifft der Klick oder das Überfahren ein Objekt ohne Kennung, wird darunter weitergesucht (`drillPick`, höchstens 4 Ebenen) und das erste ATLAS-Objekt genommen; geprüft im erneuten Lauf von `power.mjs` (9/9). |
