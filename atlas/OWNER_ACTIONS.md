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

## Freiwillig – schaltet zusätzliche Daten frei (alles kostenlos, teils mit Registrierung)
Keine dieser Angaben ist nötig. Eingetragen wird in ATLAS unter **Einstellungen → „Dienste und Zugangsdaten"**; die
Werte bleiben auf deinem Rechner (`var/config.json`) und gehen nur an den jeweiligen Dienst.
| Was | Wozu | Woher |
|---|---|---|
| OpenSky-Zugang (Client-ID und Client-Secret) | weltweiter Flugverkehr alle 2 statt 15 Minuten | kostenloses Konto auf opensky-network.org, dort einen API-Client anlegen |
| Kontaktangabe für Wikimedia (E-Mail oder Webseite) | schnellere Wikidata-Abfragen im Recherche-Modul (200 statt 10 Abfragen je Minute) | eigene Angabe |
| Eigene Overpass-Instanz | OSM-Gebäude und -Einrichtungen, falls die öffentlichen Instanzen ausfallen | eigener oder bekannter Overpass-Server |
| Eigene Photon-Instanz | Ortssuche, falls photon.komoot.io nicht erreichbar ist | eigener Photon-Server |
| Schlüssel für Bundestag-DIP bzw. Lobbyregister | nur nötig, wenn die dort veröffentlichten öffentlichen Schlüssel ablaufen | Hilfeseiten von DIP bzw. Lobbyregister (verlinkt im Einstellungsfenster) |

Für weitere Quellen ist der Zugang mit Schlüssel **noch nicht gebaut**; ein Eintrag hätte keine Wirkung, deshalb gibt es
dafür noch kein Feld: ReliefWeb-API (`appname`, die RSS-Feeds sperren derzeit die ATLAS-Kennung), SEC EDGAR
(Kontaktangabe), NASA FIRMS MAP_KEY (Brandarchiv), OpenAQ, Global Fishing Watch, AISStream, ENTSO-E, Companies House.
Stand der Quellen: `DATA_SOURCES.md`, Teil 2.

### Optional: lokales Sprachmodell für ORION
ORION funktioniert ohne jeden KI-Dienst. Wer möchte, dass auch frei formulierte Fragen zugeordnet werden, die keine
Regel erkennt, kann kostenlos ein Sprachmodell auf dem eigenen Rechner betreiben:
1. Ollama installieren (ollama.com, Version 0.5 oder neuer) und ein kleines Modell laden, z. B. `ollama pull llama3.2:3b`.
2. In ATLAS: ORION öffnen (Taste O) → Zahnrad „Lokales Sprachmodell einrichten" → „Ollama (lokal)" → Modell wählen →
   „Speichern".

Das Modell wählt nur die Frageart; Antwort und Zahlen kommen weiterhin aus den Datenquellen. ATLAS spricht nur ein
Ollama auf diesem Rechner an (127.0.0.1/localhost), andere Adressen werden abgelehnt. Mit einem echten Modell ist das
noch nicht getestet, nur mit einer Attrappe (siehe `TEST_RESULTS.md`).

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
