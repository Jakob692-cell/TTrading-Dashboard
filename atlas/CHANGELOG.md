# CHANGELOG

## 2026-12-21 (Sitzung 4)
- **Strom in Europa (Energy-Charts, Fraunhofer ISE, CC BY 4.0)** – drei neue Länderflächen-Ebenen in „Energie“:
  „Strom: Anteil Erneuerbarer an der Erzeugung“, „… an der Last“ und „Strom: Import und Export (Handelssaldo)“
  (`server/sources/energycharts.mjs`). Gemessene öffentliche Netto-Stromerzeugung je Energieträger in 36 Ländern, die
  letzten 24 Stunden in der Auflösung der Quelle (15 oder 60 Minuten, meist rund zwei Stunden verzögert, Status
  VERZÖGERT). Jedes Land zeigt sein letztes Intervall mit Wert und behält seinen eigenen Zeitstempel; ohne Wert der
  letzten 12 Stunden bleibt es ungefärbt; Datenstand der Ebene ist der älteste aktuelle Länderwert.
- Inspektor je Land: beide Anteile, Last, Residuallast, Handelssaldo (+ Import, − Export, wie geliefert) und jeder
  Energieträger in MW, mit Intervall, Abrufzeit und Verweis auf die Länderseite von Energy-Charts. Die Zeitleiste
  wählt jedes Intervall der letzten 24 Stunden; davor zeigt die Ebene nichts, statt Werte zurückzutragen. CSV-Export
  aller geladenen Intervalle mit Einheiten und Herkunft.
- Schonender Abruf: Die API erlaubt 2 Abrufe pro Minute je Endpunkt. ATLAS startet höchstens einen je 31 s, fragt ein
  Land je Abruf und jedes Land höchstens stündlich, befolgt HTTP 429 mit Retry-After. Der erste Abruf antwortet sofort
  (Deutschland); solange eine Strom-Ebene gezeigt wird, füllt der Datenhub die Karte im Hintergrund (eine vollständige
  Runde dauert rund 20 Minuten, gemessen 19 min), das Ergebnis bleibt im Cache. Das Vereinigte Königreich fehlt bewusst: Die Quelle
  lieferte dafür nur sechs Reihen, deren Erzeugungswerte einen kleinen Teil des britischen Systems abbilden (Erdgas
  höchstens 287 MW, Wind an Land höchstens 702 MW in 24 Stunden).
- Plausibilitätsregel: Eine Last von genau 0 MW (so füllte die Quelle das noch offene letzte Intervall Sloweniens,
  Residuallast dort −17 MW) gilt samt Residuallast und Anteil an der Last als fehlender Wert; 0 MW einer Erzeugungsart
  (z. B. Solar nachts) bleibt ein echter Wert.
- **ORION kennt Stromfragen** (Frageart `power`): „Strommix Frankreich jetzt“ nennt je Land das letzte Intervall mit
  Anteil Erneuerbarer (Erzeugung und Last), Last, den drei größten Erzeugern und dem Handelssaldo, mit Zeitstempel,
  Alter und Quelle je Land; „Wer exportiert gerade am meisten Strom?“ ordnet nach dem Saldo und schaltet die
  Handelskarte ein; ohne Land eine Rangliste nach Erneuerbaren-Anteil. Nicht abgedeckte und noch nicht abgerufene
  Länder werden als solche genannt. Fragen ohne Zeitbezug wie „Anteil erneuerbarer Strom Deutschland“ bleiben bei den
  Jahreswerten (OWID), mit „jetzt“, „aktuell“ oder „gerade“ antwortet Energy-Charts. Ein Klick auf eine Zeile öffnet den
  Inspektor mit genau dem genannten Intervall.
- Länderflächen: neue Betriebsart `style.mode: 'series'` für jüngere Zeitreihen je Land (feste, um null symmetrische
  oder Perzentil-Farbskala; vorzeichenbehaftete Wurzel für Salden); Beschreibung in `docs/dev/ADAPTER_GUIDE.md`.
- Globus: Ein Klick (und das Überfahren) auf eine Beschriftung der Grundkarte sucht darunter weiter nach einem
  ATLAS-Objekt; vorher öffnete ein Klick auf den Ländernamen einer Länderflächen-Karte das Länderdossier statt des
  Werts (F-20, betraf auch die Jahreskennzahl-Karten).
- Rauchtest: `--from <id>` / `--after <id>` setzen einen abgebrochenen Lauf fort; Länderflächen-Karten werden erst
  gelesen, wenn sie gemeldet haben, wie viele Länder sie eingefärbt haben.
- Datenhub: Ein Loader bekommt sein voriges Ergebnis jetzt auch nach einem Neustart (F-19; vorher kam `null` an,
  betraf auch CelesTrak und OpenSky).
- Tests: `tests/server/energycharts.test.mjs` (8), `tests/server/hub.test.mjs` (1), `tests/e2e/power.mjs` (Browser, mit
  ORION-Fragen); `tests/e2e/smoke.mjs` prüft die Zeitreihen-Länderkarten jetzt immer (die Jahreskennzahl-Karten
  weiter als Stichprobe); zwei Stromfragen im ORION-Test.
- **Dokumentenanalyse (Document Intelligence, Vorgabe B §7/§8)** – neuer Reiter „Dokumente“ im Recherche-Fenster
  (auch Befehlspalette „Dokumente analysieren“; `server/api/docs.mjs`, `server/osint/docintel.mjs`,
  `web/src/intel/Docs.tsx`, `web/src/intel/docproc.ts`). Veröffentlichte Dokumente als Datei (Knopf oder Ziehen in den
  Reiter) oder per Adresse; PDF, HTML, CSV, XML, JSON und Text. Das Format wird an den Bytes erkannt, nicht am
  Dateinamen; das Original bleibt unverändert unter seiner SHA-256 gespeichert (gleicher Inhalt = dasselbe Dokument).
- PDF wird im Browser gelesen: Textebene mit Zeilen- und Zeichenpositionen (pdf.js 6.5); Seiten mit weniger als 25
  Zeichen Text per Texterkennung (tesseract.js 7, Deutsch/Englisch, höchstens 60 Seiten je Durchgang, Fortschritt je
  Seite, abbrechbar). Die Sprachdaten (tessdata_fast) lädt der lokale Server beim ersten Einsatz einmalig. Das
  PDF-Autorenfeld wird nicht übernommen (kann private Personen nennen).
- Auswertung nach festen Regeln, jede Angabe mit Seite und Zeichenbereich: Unternehmen (an der Rechtsform), berufliche
  Funktionen, Kennzahlen (Betrag, Prozent, Personen; Einheit, Größenordnung, Zeitraum, Veränderung), Datums- und
  Zeitraumangaben, Kernsätze (wörtlich, nach dem Gewicht der Begriffe). „Einstufung“ beschreibt die Regel, keine
  Wahrscheinlichkeit. Tabellen: in PDF aus der Anordnung der Seite – Zeilen nach der Höhe auf der Seite (viele PDF
  speichern Tabellen Zelle für Zelle), mehrzeilige Zellen und Köpfe zusammengeführt, Spalten nach Überlappung –, dazu
  HTML-Tabellen, CSV, Datensätze aus JSON und XML (Attribute als Werte, z. B. EZB-Referenzkurse). Kennzahlen in einer
  Tabellenzelle tragen Zeilenbeschriftung und Spaltenkopf wörtlich aus dem Dokument und den Zeitraum aus dem
  Spaltenkopf. Auch in gescannten Seiten: Steht eine Zeile einer zweizeiligen Bezeichnung allein (so liefert die
  Texterkennung sie), gehört sie zur nächstgelegenen Tabellenzeile; eine Notiz direkt unter der Tabelle nicht.
- Kennzahlen: Ein von der Texterkennung als „$“ gelesenes „§“ ergibt keinen Dollar-Betrag mehr („$ 11 Absatz 1“,
  „$ 35a“, „$ 11 AbgG“); Kurzformen wie „$35m“ gelten nur in englischen Texten; „Billion(en)“ im Deutschen ist 10¹²,
  „billion“ im Englischen 10⁹; „euros“/„dollars“ werden erkannt.
- Ansichten: Überblick (Kernsätze, Kennzahlen, Unternehmen, Funktionen, Zeitbezug), Angaben (Filter nach Art und Text,
  Klick öffnet die Fundstelle), Tabellen (CSV-Export mit Dokument, Fundstelle, Quelle, Abrufzeit und Erkennungsart in
  jeder Zeile), Seiten (Text mit markierter Fundstelle; „Originalseite“ zeichnet die PDF-Seite daneben und hebt die
  Stelle hervor, auch auf gescannten Seiten; „Volle Breite“), Vergleich zweier Dokumente (Absätze mit Änderungen,
  Kennzahlen mit gleicher Bezeichnung und gleichem Zeitraum, Unternehmen, Funktionen – gleicher Wortlaut belegt nicht
  dieselbe Person), Volltextsuche über alle Dokumente.
- Projekte: Dokument „Zum Projekt“, jede Angabe als zitierte Fundstelle (Wortlaut mit Satz, Fundstelle, Quelle) ins
  zuletzt gewählte Projekt; „Fundstelle öffnen“ springt aus dem Projekt an die Stelle; der Projektbericht listet die
  Dokumente. Löschen entfernt Dokument, Originaldatei (wenn kein anderes Dokument sie nutzt) und Projektverweise.
- Sicherheit: Abruf nur öffentlicher Adressen (nicht dieser Rechner, private Netze, Link-local/Metadaten, auch nicht
  nach Namensauflösung); Weiterleitungen werden einzeln verfolgt und jedes Ziel geprüft (`fetchUp` kann dafür
  `redirect: 'manual'`); Originale nur als Anhang mit `Content-Security-Policy: sandbox`.
- Datenbank-Migration 8 (Zeilenpositionen und Erkennungsgüte je Seite, Tabelle `doc_table`). `scripts/copy-vendor.mjs`
  legt Worker, WebAssembly-Kerne, CMaps und Schriften von pdf.js und tesseract.js nach `web/public/vendor` (beim Bauen
  nach `dist/vendor`, 12 MB) – nichts wird von einem CDN geladen.
- Tests: `tests/server/docintel.test.mjs` (13, darunter die Tabelle der Drucksache 20/6815, wie die Texterkennung sie
  las), `tests/server/docs.test.mjs` (8, u. a. Formaterkennung, EZB-XML,
  Adress- und Weiterleitungsprüfung), Browsertest `tests/e2e/docs.mjs` mit zwei Bundestagsdrucksachen (20/6815,
  20/11298), einem daraus erzeugten Bild-PDF für die Texterkennung und Dateien des USGS und der EZB.
- **Live-Kameras von Behörden** (neue Kategorie „O · Live-Kameras (Behörden)“; `server/sources/cams.mjs`,
  `server/api/cams.mjs`, `web/src/features/Cams.tsx`). Vier Ebenen mit zusammen über 5 000 Kameras:
  Verkehrskameras Singapur (Land Transport Authority über data.gov.sg; die Schnittstelle liefert derzeit nur 8
  Kameras – eine Abfrage für den 1.6.2026 lieferte 90), Straßenwetterkameras Finnland (Fintraffic, 806 Standorte mit
  meist mehreren Blickrichtungen, CC BY 4.0), Verkehrskameras Hongkong (Transport Department, 975) und
  Verkehrskameras Kalifornien (Caltrans, 3 457 in Betrieb, 184 laut Caltrans außer Betrieb und nicht gezeigt). Die
  Nutzungsbedingungen aller vier wurden am 21.12.2026 gelesen; jede Ebene nennt Quelle, Lizenz und Quellenhinweis.
- Kamera anklicken: Der Inspektor zeigt das neueste Bild mit Aufnahmezeit (UTC), Alter („aktuell“ bis 15 min,
  „älter“ bis 2 h, sonst „veraltet“; „Zeit unbekannt“, wenn die Quelle keine nennt) und Herkunft der Zeitangabe
  (Kameraliste der Behörde oder Zeitpunkt, zu dem ihr Bildserver das Bild erneuert hat). Blickrichtung wählbar
  (Finnland), Neuladen, Verweis auf das Bild bei der Behörde. Das Bild erneuert sich im Takt der Quelle, nur solange
  die Seite sichtbar ist; scheitert ein Abruf, bleibt das letzte Bild mit seiner Zeit stehen und der Fehler wird
  genannt. Steht die Zeitleiste nicht auf „jetzt“, sagt der Inspektor, dass Kameras nur das aktuelle Bild zeigen.
- **Live-Video** (Caltrans): Knopf „Live-Video“ spielt den HLS-Strom direkt vom Streaming-Server der Behörde
  (hls.js, erst beim ersten Video geladen; Browser ohne Media Source Extensions nutzen ihre eigene HLS-Wiedergabe) und nennt, wie viele Sekunden das Bild hinter dem
  neuesten Abschnitt des Stroms liegt.
- **Kamerawand** (Taste K, Leiste, Befehlspalette): bis zu 12 angeheftete Kameras nebeneinander, jede mit
  Aufnahmezeit und Alter; „Kameras nahe der Ansichtsmitte“ füllt die Wand mit den nächsten Kameras aller
  Kamera-Ebenen; Kachel anklicken öffnet die Kamera im Inspektor; darunter Quellen und Lizenzen der gezeigten Kameras.
- Datenschutz und Herkunft: Bilder werden nur beim Öffnen einer Kamera abgerufen, höchstens 30 s im Arbeitsspeicher
  gehalten und nie auf die Festplatte geschrieben (geprüft: die Datenbank enthält nur die Kameralisten); keine
  Auswertung von Bildinhalten, kein Bildarchiv. Der Bildabruf ist kein offener Proxy: Der Server nimmt die
  Bildadresse nur aus der aktuellen Kameraliste einer Kamera-Ebene und ruft nur die Hosts ab, die die Ebene angibt.
- Neue Ebenen-Eigenschaft `camera` (`hosts`, `refreshMs`, `time`, optional `video.hosts`; geprüft in
  `layerspec.mjs`). Quellenverzeichnis: neue Zugangsart „Nutzungsbedingungen ungeklärt – nicht eingebunden“;
  „technisch nicht erreichbar“ heißt jetzt „beim Test technisch nicht nutzbar“. Geprüft, aber nicht eingebunden:
  TfL JamCams (London) und NZTA (Neuseeland) – Listen erreichbar, Nutzungsbedingungen ungeklärt; Autobahn GmbH –
  leere Kameralisten; Ontario 511, LTA DataMall und Windy – nur mit Schlüssel.
- Neue Bibliothek hls.js 1.7.5 (Apache-2.0, keine Abhängigkeiten; `SKILLS.md`).
- Tests: `tests/server/cams.test.mjs` (7 Unit-Tests mit erfundenen Listen nur im Test), `tests/e2e/cams.mjs`
  (11 Schritte mit echten Quellen, siehe `TEST_RESULTS.md`).
- **Zeitbezug je Ebene an der Zeitleiste** (Vorgabe §7: gemessen, rekonstruiert, geschätzt und Prognose sichtbar
  getrennt). Neuer Knopf „Zeitbezug“ an der Zeitleiste mit einem Zähler je Art; sein Fenster nennt für jede aktive
  Ebene die Art, den Stand, den sie für den gewählten Zeitpunkt tatsächlich zeigt, und den verfügbaren Zeitraum.
  Weicht der gezeigte Stand vom gewählten Zeitpunkt ab (Satellitenbild vor Beginn des Archivs, Bildebene in der
  Zukunft, Ereignisse nur bis heute), steht das in Warnfarbe da. Unter der Zeitachse zeigen Bänder, wo welche Art von
  Daten liegt: gemessen durchgehend, rekonstruiert rosa gestreift, geschätzt violett gestreift, Prognose gestrichelt,
  berechnet gepunktet. Ebenen, die der Zeitleiste nicht folgen (z. B. Wechselkurse, Flugverkehr), heißen „aktueller
  Stand“. Steht die Zeitleiste nicht auf „jetzt“, zählt der Knopf sie als „N ohne Zeitbezug“ (behebt B-10).
- Die Renderer melden dafür, welchen Zeitpunkt sie zeigen (`runtime.time`): Bildebenen den Bildstand, Jahreskarten
  das Jahr und ihre Ist-, Schätz- und Prognosejahre, Ereignisebenen mit Zeitfeld den jüngsten gezeigten Eintrag,
  Sonnenstand und Satelliten „berechnet“. Neues Feld `timeKind` in der Ebenen-Spezifikation (geprüft in
  `layerspec.mjs`). Damit gelten Meeresoberflächentemperatur, ihre Anomalie, Meereis und Meeresspiegelanomalie (NASA
  GIBS; lückenlos gerechnete Level-4-Analysen aus Messungen) als **rekonstruiert**.
- Jahreskarten werten Jahre nach dem laufenden Jahr immer als Prognose, auch wenn die Quelle kein Prognosejahr nennt.
  Die Beschreibung der IWF-Karten sagt jetzt, dass das jüngste Ist-Jahr für einzelne Länder noch auf Schätzungen des
  IWF beruhen kann (die Schnittstelle kennzeichnet das nicht je Land).
- Die Anzeige „ZUKUNFT – nur Prognosen/Berechnungen“ an der Zeitleiste ist durch „ZUKUNFT“ und den Zeitbezug ersetzt:
  Sie stimmte nicht, denn Bildebenen zeigen in der Zukunft ihr letztes Bild. Das wird jetzt ausdrücklich gesagt.
- Neuer Browsertest `tests/e2e/timeref.mjs` (echte Quellen): Gegenwart, Vergangenheit, Jahr 2029 und Jahr 1990.
- **Neue Quelle: Euro-Referenzkurse der EZB** (`server/sources/ecb.mjs`; schlüssellose SDMX-Schnittstelle
  `data-api.ecb.europa.eu`, Nutzung laut EZB frei mit Quellenangabe). Tagesreihen aller notierten Währungen über rund
  26 Monate; neue Ebene „Euro-Referenzkurse (EZB)“ (Kategorie Wirtschaft): je Währung ein Punkt am Ländermittelpunkt,
  Farbe nach der Veränderung zum vorigen Kurs; Inspektor mit Kurs und vorigem Kurs genau wie veröffentlicht, Kurstag
  (14:15 MEZ/MESZ), Veränderung zum Vortag, über 30 Tage und ein Jahr, Richtung. Die EZB nennt die Kurse „nur zur
  Information“; das steht in Beschreibung und Quellenangabe.
- **Neuer Detektor der Event Engine: ungewöhnliche Wechselkursbewegungen** (`fx-move`, alle 3 Stunden): je Währung
  die jüngste Tagesveränderung (logarithmisch) gegen das 99-%-Quantil ihrer eigenen Tagesveränderungen der 730 Tage
  davor (mindestens 300 Werte), gemeldet ab 0,5 %. Bewegen sich mindestens ein Drittel der Währungen (und mindestens
  fünf) am selben Tag ungewöhnlich in dieselbe Richtung, entsteht ein gemeinsamer Befund „Euro gegenüber N von M
  Währungen …“ mit dem ausdrücklichen Hinweis, dass Kurse zum Euro allein nicht zeigen, ob die Bewegung vom Euro oder
  von den anderen Währungen ausgeht; Ursachen werden nicht behauptet. Unit-Tests mit erfundenen Testreihen nur im
  Test (`tests/server/fx.test.mjs`); geprüft an echten EZB-Kursen früherer Tage (siehe `TEST_RESULTS.md`).
- Neues Feldformat `exact` für Ebenen (`server/core/layerspec.mjs`, `web/src/app/format.ts`): zeigt eine Zahl mit
  allen gelieferten Nachkommastellen – ein amtlicher Kurs wie 1,0704 erschien vorher gerundet als 1,07.
- Quellenverzeichnis: Frankfurter (Spiegel der EZB-Kurse) steht jetzt als „nicht nötig – dieselben Daten kommen aus
  einer eingebundenen Quelle“; die EZB-Leitzinsen bleiben als geprüfte, noch nicht eingebundene Quelle verzeichnet.
- **Beobachtungsliste für Länder** (`web/src/features/Watchlist.tsx`, `watch.ts`; Leiste, Befehlspalette, Knopf
  „Beobachten“ im Länderdossier): bis zu 20 Länder. Je Land die offenen Auffälligkeiten der Event Engine,
  GDACS-Warnungen (laufend oder in den letzten 7 Tagen), der Reisehinweis des US-Außenministeriums,
  WHO-Ausbruchsmeldungen (90 Tage), Vulkanaktivität (GVP-Wochenbericht) und Erdbeben ab M 4,5 im Staatsgebiet (USGS,
  7 Tage). Jeder Block nennt Quelle, Status und Datenstand; Quellen ohne Einträge werden genannt, ausgefallene als
  ausgefallen. „Neu“ zählt, was nach dem letzten „gesehen“ erschienen oder geändert wurde. Liste und Markierungen
  bleiben gespeichert; solange das Fenster offen ist, wird alle 5 Minuten neu abgerufen.
- **Länderbericht zum Drucken oder als PDF** (`web/src/features/countryReport.ts`, Knopf „Bericht (PDF)“ im
  Länderdossier): eigenes Fenster mit den 18 Kennzahlen des Dossiers (Wert, Einheit, Jahr, Art
  gemessen/Schätzung/Prognose, Median der Länder mit n, Rang, Quelle; fehlt der Median, steht der Grund dort:
  Gesamtgröße, oder zu wenige Länder mit einem Wert in diesem Jahr), ihren Zeitreihen als Grafik (Land und Median,
  Prognosen gestrichelt), den offenen Auffälligkeiten mit Abweichung, Vergleichsbasis, Datenqualität und
  Unsicherheit, den aktuellen Meldungen der fünf Beobachtungsquellen und einem Quellenverzeichnis je Anbieter
  (jede Kennzahl mit ihrer Seite beim Anbieter verlinkt, Lizenz, Stand, Abrufzeit). Fehlende Werte bleiben leer. Die Druck-Hilfen teilt er mit dem Tagesbriefing (`web/src/features/print.ts`).
- **Verwaltung des Zwischenspeichers** (Einstellungen → „Zwischenspeicher (Offline-Kopien)“; `server/api/cache.mjs`,
  `web/src/ui/CacheSection.tsx`): gespeicherte Antworten je Datensatz mit Größe, Alter und Gültigkeit bei Ausfall;
  einen Datensatz oder alles löschen, jeweils mit einer Rückfrage, die die Folgen nennt (ohne Kopie zeigt eine
  ausgefallene Quelle keinen letzten Stand mehr; nach „Alles löschen“ werden auch Länderkennzahlen und
  Vergleichsdaten der Event Engine neu abgerufen). Danach gibt die Datenbank den Platz frei. Erkannte Befunde,
  Recherche-Einträge, Dokumente, Untersuchungen und Einstellungen bleiben unberührt.
- Neue Funktionstests `tests/e2e/watchlist.mjs` und `tests/e2e/report.mjs`.
- **Neue Recherche-Quellen** (`server/osint/connectors/`): ROR (Forschungseinrichtungen und Förderer mit Ober- und
  Untereinheiten, Vorgängern und Nachfolgern, Standort mit GeoNames-Kennung; CC0), OpenAlex (Einrichtungen,
  Förderer, Veröffentlichungen und Autorenprofile; CC0), Crossref (Funder Registry, DOI-Metadaten, die neuesten
  Veröffentlichungen eines Förderers) und USAspending.gov (Empfänger von Aufträgen der US-Bundesregierung mit UEI,
  Aufträge mit Laufzeit, Wert und vergebender Stelle, Unteraufträge, Konzernebene laut SAM.gov). SEC EDGAR nur als
  Quellenverweis: Die SEC verlangt für automatisierte Abrufe eine Kontaktadresse in der Programmkennung, die ATLAS
  nicht sendet. Gemeinsame Kennungsformen (`_ids.mjs`: ROR, DOI, ORCID mit Prüfziffer, Funder ID, ISNI, Wikidata,
  OpenAlex), damit Einträge verschiedener Quellen über dieselbe Kennung zusammenfinden; ein Namensfilter
  (`_match.mjs`) dünnt nur Suchtreffer aus und führt nie zusammen. Personen nur als Autorinnen und Autoren mit
  öffentlichem Profil; körperschaftliche Autorenangaben werden nicht als Person übernommen, Einzelpersonen als
  Auftragnehmer (USAspending) gar nicht. Typen folgen der Einstufung der Quelle (ROR „government" → „staatlich
  betrieben"). Das Quellenregister (`DATA_SOURCES.md`) hat einen eigenen Teil „Recherche-Konnektoren“ (12).
- **Arbeitsbereiche** (`web/src/features/Workspaces.tsx`, Taste W, Leiste, Befehlspalette): sieben Vorlagen
  (Lagezentrum, Wetter und Pegel Deutschland, Schifffahrt und Seewege, Hamburg 3D, Weltraum, Länderanalyse, Recherche)
  und eigene Arbeitsbereiche. Gespeichert werden Fensteranordnung, Ebenen mit Deckkraft und Optionen, Kamera,
  Darstellung (Grundkarte, Grenzen, Beschriftung, Gelände …) und Zeit (LIVE oder fester Zeitpunkt), keine Daten.
  Ein Wechsel schaltet nicht enthaltene Ebenen aus und schließt nicht enthaltene Fenster; „Zurück zum Zustand vor dem
  letzten Wechsel“ macht ihn rückgängig. Austausch als JSON-Datei; beim Laden werden unbekannte Fenster, nicht
  vorgesehene Einstellungen, ungültige Werte und verschachtelte Optionen verworfen, fehlende Ebenen gemeldet.
- **Favoriten:** Stern an jeder Ebene im Ebenenfenster; Favoriten stehen in einer eigenen Gruppe oben.
- **Datenexport der Ebenen** (`web/src/features/layerExport.ts`): Knöpfe „CSV“ und „GeoJSON“ in den Details jeder
  eingeschalteten Datenebene. Exportiert wird, was der Globus zeigt (Filter und Zeitpunkt wie auf dem Globus), mit
  Einheiten in den Spaltennamen, ISO-Zeiten und in jeder Zeile Quelle, Quelladresse, Lizenz, Status, Datenstand und
  Abrufzeit; aus dem Zwischenspeicher stammende Daten tragen einen Hinweis. Linien und Flächen als WKT bzw.
  GeoJSON-Geometrie (6 Nachkommastellen), Rasterwerte als Zellmittelpunkte, Länderkennzahlen im Langformat
  (Land, Jahr, Wert, gemessen/Schätzung/Prognose). Bildebenen bieten keinen Export an.
- **Behoben:** Die 33 Ebenen der Kategorie „Basis & Referenz“ (Karten- und Bildebenen wie OpenStreetMap,
  Sentinel-2-Jahrgänge, Luftbilder Hamburg) fehlten im Ebenenfenster und waren nur über die Grundkartenwahl, die
  Befehlspalette oder den Zeitvergleich erreichbar (BUGS F-17).
- Neuer Funktionstest `tests/e2e/workspaces.mjs` (10 Schritte).
- **Eigene Dateien als Ebenen** (`web/src/layers/userfiles.ts`, `renderers/userfile.ts`): GeoJSON, JSON-Datensatzlisten,
  CSV/TSV, KML, KMZ und GPX werden im Browser gelesen und als eigene Ebene gezeigt – Punkte, Linien und Flächen einer
  Datei in einer Ebene. Laden über „Datei laden …“ (Ebenenfenster, Abschnitt „Eigene Dateien“), die Befehlspalette oder
  durch Ablegen auf dem Fenster. CSV: Trennzeichen erkannt, Anführungszeichen nach RFC 4180, Dezimalkomma,
  Grad-Minuten-Sekunden, Spaltennamen deutsch oder englisch, WKT/EWKT und geo_point_2d, Kodierung UTF-8, UTF-16 oder
  Windows-1252. Koordinatensysteme: WGS84/ETRS89 direkt, UTM (EPSG:258xx, 326xx/327xx, mit Zonenvorsatz 4647/5650) und
  Web-Mercator werden umgerechnet; Gauß-Krüger und unbekannte Systeme werden mit Begründung abgelehnt, ebenso
  projizierte Koordinaten ohne Angabe. Status „EIGENE DATEI“, Inspektor und Bildexport nennen die Datei als Quelle
  („Inhalt von ATLAS nicht geprüft“). Dateien bis 50 MB bleiben in diesem Browser gespeichert (IndexedDB) und sind nach
  dem Neuladen wieder da; Entfernen löscht auch die gespeicherte Kopie. Bei GPX werden Zeitangaben einzelner Punkte
  bewusst nicht ausgewertet (keine Bewegungsprofile).
- Neuer Funktionstest `tests/e2e/userfiles.mjs` (11 Schritte, Umrechnung gegen PROJ-Referenzwerte).
- **Tagesbriefing** (`web/src/features/Briefing.tsx`, Taste T, Leiste, Befehlspalette; ORION „Lagebild“ bietet es an):
  11 Abschnitte in fester Reihenfolge – Auffälligkeiten, Erdbeben ab M 4,5 (24 h), GDACS, DWD-Warnungen, Pegel,
  Meerengen, Weltraumwetter, Vulkane, aktive Feuer, Raketenstarts, Meldungen. Jeder Abschnitt nutzt dieselben
  Fragearten wie ORION und nennt Quellen mit Status und Datenstand; fällt eine Quelle aus, steht das dort. Zeilen sind
  anklickbar (Inspektor oder Kameraflug), „Auf dem Globus zeigen“ schaltet die Ebene ein. Druckansicht in eigenem
  Fenster („Drucken / als PDF speichern“) mit Quellentabelle je Abschnitt; die Wertspalte entfällt, wenn ein Abschnitt
  keine Werte hat. Option „Beim ersten Start eines Tages öffnen“.
- **Bild- und Videoexport** (`web/src/features/capture.ts`): Taste P bzw. Kamerasymbol speichert ein PNG mit Fußzeile
  (Zeitpunkt oder Zeitleistenstand, Kamera, eingeschaltete Ebenen mit Status und Datenstand, alle Quellenangaben).
  Das neue Videosymbol nimmt den Globus als WebM auf (MediaRecorder auf einer Hilfsfläche, 30 Bilder/s, höchstens
  10 min), mit derselben Fußzeile, die jede Sekunde neu geschrieben wird; Laufzeitanzeige im Knopf. Das Symbol fehlt,
  wenn der Browser keine Aufnahme kann.
- **Befehlspalette findet Recherche-Einträge**: Organisationen, Personen in öffentlicher Funktion und Dokumente aus
  dem lokalen Bestand öffnen das Dossier; ab drei Zeichen bietet die Palette an, die Suche an die öffentlichen Register
  zu übergeben.
- ORION „Recherche“ nennt die angebundenen Quellen aus `/api/osint/connectors` statt aus einer festen Liste.
- Vergleichsquellen tragen jetzt Status und Zeitraum: Die USGS-ComCat-Vergleichsbasis der Erdbeben-Detektoren ist
  HISTORISCH mit „Vergleichszeitraum 2021-01-01 – 2025-12-31“. Briefing und ORION zeigen bei solchen Quellen den
  Zeitraum statt eines Datenstands, und sie bestimmen nicht mehr den Status eines Abschnitts.
- Neue Funktionstests `tests/e2e/briefing.mjs` (8 Schritte) und `tests/e2e/capture.mjs` (3 Schritte); neue Schritte in
  `intel.mjs` (Befehlspalette) und `orion.mjs` (Ersatzantwort bei ausgefallener Wetterquelle).
- **Zeitvergleich vorher/nachher** (`web/src/features/TimeCompare.tsx`, Taste V, Knopf an der Zeitleiste,
  Befehlspalette): dieselbe Bildebene zu zwei Zeitpunkten links und rechts eines ziehbaren Trenners (Cesium-Split),
  44 Bildebenen mit Tages- oder Jahresdimension, Seiten tauschbar. Jede Seite hat einen eigenen Raster-Renderer mit
  eigener Uhr und nennt den tatsächlich gezeigten Bildstand; Jahresreihen heißen jetzt „Bildstand Jahrgang 2016“ statt
  eines Kalenderdatums. Während ein neues Bild gesucht wird, steht „wird gesucht …“ statt des alten Stands. Die normale
  Ebene desselben Produkts pausiert während des Vergleichs und kehrt danach zurück.
- **Messwerkzeug** (`web/src/features/Measure.tsx`, Taste M): Strecke (geodätisch, WGS84, Kurs je Abschnitt) und
  Fläche (sphärischer Exzess auf der flächentreuen Hilfskugel), Beschriftung am Globus, Abstand bis zum Mauszeiger,
  Rücknahme per Rechtsklick/Rücktaste, Kopieren. Klicks gehen während des Messens nur an das Werkzeug
  (`engine.captureInput`).
- **Tour und Orbit** im Fenster „Ansichten“: gespeicherte Ansichten nacheinander anfliegen (Verweildauer wählbar),
  Orbit um die Bildmitte oder eine Ansicht; jede Bedienung beendet beides.
- **Einstellungen → „Dienste und Zugangsdaten“** (`web/src/ui/Services.tsx`): zeigt nur Schlüssel, die ein Adapter
  wirklich liest (OpenSky, Overpass, Photon, Wikimedia-Kontakt, DIP, Lobbyregister), mit Hilfe-Link, Speichern und
  Entfernen. Acht nie gelesene Schlüssel wurden aus dem Schema entfernt (keine Bedienelemente ohne Funktion).
- Ein gemeinsamer Ereignisstrom (`/api/stream`) statt zwei: Der Browser erlaubt nur sechs Verbindungen je Host.
- Neue Funktionstests `tests/e2e/tools.mjs` (12 Schritte) und Korrektur im ORION-Test (wartete ab der 26. Frage
  vergeblich, weil ORION nur die letzten 25 Fragen behält).
- **ORION** (`web/src/orion/`, `server/api/orion.mjs`): Fragen auf Deutsch oder Englisch über die integrierten Daten,
  ohne bezahlte API. Regelbasierte Zerlegung (Länder, Orte, Zeiträume, Magnituden, Jahreszahlen, Anzahl, Umkreis) und
  23 Fragearten: Lagebild, Erdbeben (auch Jahre ab 1900 über die USGS-Abfrage), Auffälligkeiten, GDACS, DWD-Warnungen,
  Pegel, Wetter, Luftqualität, Weltraumwetter, Meerengen, Vulkane, Brände, Raketenstarts, ISS-Position (SGP4),
  Nachrichten, Länderdossier, 131 Kennzahlen mit Rang und Median, Ländervergleich, Ebenen, Orte, Ortszeit, Recherche,
  Hilfe. Jede Antwort nennt Quelle, Status, Datenstand, Methode und Grenzen; fällt eine Quelle aus, sagt ORION das und
  zeigt keine Ersatzwerte. Nummerierte Markierungen auf dem Globus (anklickbar), Kameraflug in den freien Bildbereich,
  passende Ebene wird eingeschaltet („Globus folgt“, abschaltbar). Öffnen über Leiste, Taste O oder Befehlspalette
  (Fragen mit „?“ oder Fragewort gehen direkt an ORION). Optional ordnet ein lokales Sprachmodell (Ollama, nur auf
  diesem Rechner) Fragen zu, die keine Regel erkennt – es wählt nur die Frageart, die Antwort kommt immer aus den Daten.
  Die ungenutzten Einstellungen für eine Anthropic-API wurden entfernt. Ende-zu-Ende-Test `tests/e2e/orion.mjs`.
- **NASA FIRMS:** neue Sensorwahl „Automatisch“ (Standard der Ebene „Aktive Feuer“) nimmt den ersten Satelliten, dessen
  Datei aktuell Detektionen enthält, und nennt ihn im Hinweis. Anlass: Die Dateien von NOAA-20 und Suomi NPP sind
  derzeit leer, die Ebene zeigte deshalb 0 Feuer.
- **Cinematic Live Mode** für einen zweiten Bildschirm (`web/src/live/LiveMode.tsx`): automatische Kameraflüge mit
  langsamem Kreisen um offene Befunde, GDACS-Warnungen und starke Erdbeben, Info-Tafel mit Vergleichsbasis und Quelle,
  globale Übersicht, Kennzahlen, UTC-Uhr, 7-Tage-Zeitleiste, Nachrichtenband, Pause bei Bedienung, Tastatursteuerung,
  Einstellungen (Themen, Verweildauer, gespeicherte Ansichten, Ton, Sprachansage nur mit lokaler Stimme), Start auch
  als eigenes Fenster (`?live=1`). Funktionstest `tests/e2e/live.mjs`.
- Globus: Orbit-Modus (`flyOrbit`), Bildschirmprojektion von Punkten, Unterscheidung von Nutzereingaben und
  Programmflügen; ein neuerer Kameraflug beendet einen älteren sauber (vorher konnte die Drehung während eines
  Flugs einsetzen).
- **Länderdossier** mit Reitern Überblick / Zeitreihen / Befunde: 18 Diagramme (ECharts) mit Einheit, Abdeckung,
  Lücken, Prognosen gestrichelt, Median aller Staaten aus demselben Datensatz (nur bei ≥ 60 % Abdeckung) bzw. Anteil am
  Weltwert bei Summen, Rang, Tabellenansicht, CSV-Export (`web/src/features/`).
- **Ländervergleich** bis sechs Länder und sechs Kennzahlen, Jahr je Wert oder gemeinsames Jahr, CSV-Export.
- **Ortsdossier** im Inspektor: Ortszeit, Sonne, Wetter, Luft, Pegel, Flughäfen, Wikipedia, Erdbeben, Befunde im Umkreis.
- **Recherche:** neue Quellen abgeordnetenwatch (Mandate, Ausschüsse, Fraktionen, veröffentlichte Nebentätigkeiten),
  Lobbyregister des Bundestags (Organisationen, Vertretungen, Auftraggeber, Ausgaben), Bundestag DIP (Drucksachen,
  Plenarprotokolle, Urheber), TED (EU-Ausschreibungen und Zuschläge) und Direktverweise auf Handelsregister,
  Unternehmensregister, Bundesanzeiger, DPMAregister, Transparenzregister, EU-Transparenzregister, Companies House,
  OpenCorporates, EU-FTS. Die Suche zeigt Treffer jetzt je Quelle, sobald diese antwortet.
- **3D-Gebäude:** Renderer `custom: 'buildings'` für OSM-Gebäude (weltweit), ALKIS Hamburg und ALKIS Schleswig-Holstein –
  Körper aus Grundriss und Höhe (Geschosse × 3,2 m, wenn die Quelle keine Höhe nennt), gedeckte Farben je Nutzungsklasse,
  Nahbereich um die Bildmitte mit metergenauer Nachführung (`followStep`). **Gebäudeinspektor:** Nutzung, Geschosse,
  Baujahr soweit angegeben, Bodenrichtwert (bei Lage außerhalb jeder Zone die nächste Zone mit Abstand), Denkmal,
  Bebauungsplan; bei Wohngebäuden nur Sachangaben, keine Namen, Adressen oder Bewohner.
- Inspektor: Darstellungsfehler bei Listen ohne Schlüssel (React-Fragment) behoben.

## 2026-12-20 (Sitzung 3)
- **Event Engine:** sechs Detektoren mit Vergleichsbasis aus echten Daten (Erdbebenrate seit 2000, regionale
  Erdbebenhäufungen, Meerengen-Verkehr, geomagnetische Stürme mit Kp-Reihe seit 1932, Pegel, Luftqualität), Ebene
  „Auffälligkeiten", Ereignisfenster mit Reitern, `/api/events`, Server-Unit-Tests (`npm test`).
- **Recherche-Modul (Vorgabe B):** Entitätsdatenbank, GLEIF- und Wikidata-Konnektor, Dossiers, Beziehungsgraph,
  Projekte, Bericht, Beobachtungsliste mit Änderungserkennung, Stecknadeln; Ende-zu-Ende-Test `tests/e2e/intel.mjs`.
- **Neue Quellen:** NASA GIBS (56 Bildprodukte), weitere Basiskarten (34), OSM-Gebäude/Einrichtungen, Hamburg
  (Gebäude, Bodenrichtwerte, Denkmäler, Bebauungspläne), Schleswig-Holstein (Gebäude, Denkmalliste), Geokodierung,
  GovData, RSS-Nachrichten, GDELT, Wikipedia, WHO, US-Reisehinweise, ReliefWeb (aus der Cloud gesperrt), GFZ-Kp.
- Höhenmodell (Terrarium), Kachel-Proxy für Bildebenen, Rückfall auf vorhandene Zeitschritte bei GIBS-Bildern.
- Design-Bewertung der drei Richtungen (`docs/DESIGN_REVIEW.md`); Fenstertitel schneiden Umlaute nicht mehr ab;
  Terminal-Thema mit eigener Warnfarbe.
- Wikidata: Klassentabelle gegen echte Wikidata-Beschriftungen geprüft und korrigiert; höfliche Taktung, optionale
  Kontaktangabe `wikimedia.contact`.
- Katalog: 284 Ebenen, 43 Quellmodule, 110 Datensätze. Neue Dokumente `PROJECT_STATE.md`, `TEST_RESULTS.md`.

## 2026-12-20 (Sitzung 2)
- Startdateien für Windows, macOS, Linux mit automatischem Laden einer portablen Node.js-Laufzeit (Prüfsumme geprüft).
- Quellenregister Teil 2: 83 geprüfte, nicht eingebundene Quellen mit Zugangsart; Register-Dokumente werden
  aus dem laufenden Server erzeugt (`scripts/gen-layer-registry.mjs`).
- 13 Projektdokumente, `README.md`, `CLAUDE.md`.
- Beschriftung ohne Überlappung; Regenradar zeichnet (Bildfolgen werden als Datensatz geladen); Flächenkarten ohne
  Tag-/Nachtschattierung; Legende passt sich dem Inhalt an; Fenster scheinen nicht mehr durch; deutsche Bezeichnungen
  im Länderdossier.
- Ende-zu-Ende-Rauchtest (`tests/e2e/smoke.mjs`) und Sichtprüfungs-Tour (`tests/e2e/tour.mjs`).
- Neue Adapter: EMSC, sensor.community, NASA GIBS (Satellitenprodukte), EMODnet, PortWatch, Launch Library, JPL,
  DONKI, OurAirports, Digitraffic AIS, adsb.fi, OpenSky, Open-Meteo, RainViewer, DWD, NWS, Pegelonline, GVP, NHC, UBA.
- Katalog: 234 Ebenen.

## 2026-12-20 (Sitzung 1, Fortsetzung) — `d8644d0`
- Cesium-Globus (Blue Marble, Sentinel-2, Nachtlichter, Atmosphäre, Qualitätsstufen, Picking, GIBS-Kachelraster).
- Ebenenmanager und Renderer: Punkte, Bewegtobjekte, Linien, Flächen, Bögen, Raster, Werteraster, Wärmebild,
  Choroplethen, Satelliten (SGP4-Worker), Astronomie.
- Oberfläche: Fenstersystem, Ebenenkatalog mit Statusanzeige, Inspektor mit Herkunftsangabe, Legende, Zeitleiste,
  Ereignisliste, Ticker, Befehlspalette, Einstellungen, Quellenregister, Länderdossier Stufe 1.

## 2026-12-19/20 (Sitzung 1) — `e7d21ee`, `e75178a`, `4bb2bb0`
- Serverkern: Datenhub, Cache, Abrufschicht, automatisch entdeckte Quellenadapter, Ebenen-Vertrag.
- Erste Quellen: USGS, EONET, GDACS, CelesTrak, SWPC, FIRMS, 131 Länderkennzahlen (Weltbank, IMF, OWID).
- Recherche: Technik, Live-Quellen, Register (`docs/research/`). Adapter-Leitfaden und Agentenregeln (`docs/dev/`).
