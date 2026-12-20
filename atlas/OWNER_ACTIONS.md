# OWNER_ACTIONS — Was du selbst tun kannst oder musst

## Nötig (einmalig)
1. **Projekt auf deinen Rechner holen.** Auf GitHub im Repository `TTrading-Dashboard` den Zweig
   `claude/admiring-shannon-mvylsd` wählen → „Code" → „Download ZIP" → entpacken.
2. **Im Ordner `atlas` die Startdatei doppelklicken:** `ATLAS-Start.bat` (Windows), `ATLAS-Start.command` (macOS),
   `ATLAS-Start.sh` (Linux). Mehr ist nicht nötig. Beim ersten Start wird – nur falls Node.js fehlt – die offizielle
   Laufzeit von nodejs.org in den Unterordner `runtime` geladen (ca. 30–50 MB, keine Installation).
   - Windows: Falls SmartScreen warnt → „Weitere Informationen" → „Trotzdem ausführen".
   - macOS: Falls die Datei blockiert wird → Rechtsklick → „Öffnen" → „Öffnen".
3. Eine Internetverbindung wird für Satellitenbilder und Live-Daten gebraucht. Ohne Netz startet ATLAS mit der
   Offline-Basiskarte und kennzeichnet alle Ebenen als nicht verfügbar bzw. zeigt gekennzeichnete Cache-Daten.

## Freiwillig – schaltet zusätzliche Daten frei (alles kostenlos, aber mit Registrierung)
Keine dieser Angaben ist nötig. Sie werden in ATLAS unter Einstellungen eingetragen und bleiben auf deinem Rechner.
| Was | Wozu | Wo |
|---|---|---|
| Kontaktadresse für SEC EDGAR | US-Unternehmensmeldungen (die SEC verlangt eine Kontaktangabe im Abruf) | Einstellungen |
| Kontaktadresse für Wikimedia | schnellere Wikidata-Abfragen im Recherche-Modul (Wikimedia erlaubt Abrufen mit Kontaktangabe deutlich mehr Anfragen) | Einstellungen → `wikimedia.contact` |
| ReliefWeb-App-Name | UN-Katastrophenregister und Lageberichte über die offizielle API (die RSS-Feeds sperren derzeit die ATLAS-Kennung) | auf reliefweb.int einen `appname` beantragen; danach muss der Adapter auf die API umgestellt werden (noch nicht gebaut) |
| Eigene Overpass-Instanz (optional) | OSM-Einrichtungen weltweit, falls die öffentlichen Instanzen ausfallen | Einstellungen → `osm.overpassUrl` |
| OpenSky-Zugang (Client-ID/Secret) | häufigere weltweite Flugdaten | opensky-network.org |
| NASA FIRMS MAP_KEY | Brandherde für beliebige Gebiete und Zeiträume | firms.modaps.eosdis.nasa.gov |
| OpenAQ-Schlüssel | weltweite Luftmessstationen | openaq.org |
| Global Fishing Watch, AISStream, ENTSO-E, Companies House | Fischerei, weltweites AIS, Strommarkt, britisches Register | siehe `DATA_SOURCES.md`, Teil 2 |
Für OpenSky (Zugangsdaten), FIRMS, OpenAQ, Global Fishing Watch, AISStream, ENTSO-E und Companies House sind die Adapter mit Schlüssel noch nicht geschrieben (Stand siehe `DATA_SOURCES.md`); die Kontaktangabe für Wikimedia wird bereits verwendet, sobald sie eingetragen ist; die für SEC erst mit dem geplanten SEC-Konnektor.

## Zur Kenntnis
- **Nur private Nutzung:** Mehrere Quellen erlauben ausschließlich persönliche, nicht-kommerzielle Nutzung (u. a.
  adsb.fi, OpenSky, RainViewer). Die Lizenz jeder Quelle steht im Fenster „Datenquellen".
- **Weltweiter Flugverkehr:** OpenSky war aus der Cloud-Entwicklungsumgebung nicht erreichbar und ist deshalb dort
  ungetestet. Auf deinem Rechner sollte die Ebene funktionieren; wenn nicht, zeigt sie „NICHT VERFÜGBAR".
- **Cloud-Umgebung:** Für die Entwicklung wurde der Netzwerkzugriff der Claude-Umgebung „Web research
  (roautomation.dev)" auf „uneingeschränkt" gestellt (von dir bestätigt). Wenn du das nicht dauerhaft möchtest,
  kannst du es in den Umgebungseinstellungen wieder einschränken; ATLAS auf deinem Rechner ist davon unabhängig.
- **Nichts wurde veröffentlicht oder gebucht.** Der Code liegt nur im Entwicklungszweig deines Repositories; es gibt
  keinen Pull Request. Wenn du den Stand in den Hauptzweig übernehmen möchtest, sag es.
- **Startdateien:** Der automatische Laufzeit-Download wurde unter Linux getestet. Die Windows- und macOS-Variante
  konnten in der Linux-Entwicklungsumgebung nicht ausgeführt werden (siehe `TEST_RESULTS.md`).
