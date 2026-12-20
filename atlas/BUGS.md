# BUGS — Bekannte Fehler und Einschränkungen

Stand 20.12.2026. Schweregrad: **hoch** = Funktion unbrauchbar · **mittel** = stört · **niedrig** = Schönheitsfehler.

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
| B-09 | mittel | Kein Höhenmodell: Gebirge sind flach, Kippen der Kamera zeigt kein Relief. | Terrarium-Höhenkacheln über den lokalen Server einbinden. |
| B-10 | niedrig | Die Zeitleiste wirkt nur auf Ebenen mit Zeitbezug; andere Ebenen zeigen weiter den aktuellen Stand, ohne das deutlich zu sagen. | Im Katalog kennzeichnen, welche Ebenen der Zeitleiste folgen. |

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
