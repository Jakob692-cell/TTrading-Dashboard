# Prompt zum Reinkopieren (Claude Code auf dem PC, im UEFN-Projektordner)

```
Nutze den Skill fortnite-map-builder (v3). Route R1, neue Map.

ZIEL: Baue auf der gerade offenen UEFN-Map den Sim "STEAL THE GEMLINGS". Das komplette Konzept steht in
references/concepts/steal-collect.md im Skill. Lies es ganz, dazu references/systems/collection-sim.md,
sim-economy.md, sim-progression-save.md, sim-ui-no-cursor.md, juice-and-animation.md, hud-budget.md,
fortnite-fit.md und owner-preferences.md.

WARUM DIESER SIM: Das Format "Steal-Sim mit eigener Basis" funktioniert gerade am stärksten auf Fortnite
(Epic-Daten 23.-29.11.2026): STEAL THE BRAINROT 450.098 Spieler/Tag, D1 58 %, D7 48 %, 3,98 Sessions pro Spieler;
Steal An Egg 140.245/Tag, D1 46 %. Mit eigenem Namen hält es auch klein: STEAL THE DINO D1 49 %.
Wir kopieren kein Spiel: eigene Wesen (Gemlinge), eigener Twist.

PITCH: "Es ist ein Steal-Sim, aber jedes Wesen schlüpft erst, wenn du seinen Geoden aufknackst."

SCHRITT 0 - MAP LEEREN (vorher sichern!):
1. Prüfe, welches Projekt offen ist, und sag mir den Namen, bevor du etwas löschst.
2. Mach eine komplette Kopie des Projektordners (z. B. <Name>_BACKUP_<Datum>) und bestätige mir, dass sie da ist.
3. Erst nach meinem OK: alles im Level löschen außer Island Settings. Alte Verse-Dateien nicht löschen,
   sondern in einen Ordner _alt verschieben und vom Build ausnehmen.

SCHRITT 1 - GATE-SHEET: Gates 1-8 kurz (wie im Konzept). Prüf die Zahlen mit fn_platform neu, falls du Daten hast.

SCHRITT 2 - GRAUBOX (erst spielbar, dann schön):
- eine kleine ummauerte Arena, 6 Basen (Tresore) im Kreis, in der Mitte die Grube
- eine Schiene vor jedem Tresor, auf der Geoden mit Preis vorbeifahren (Prop Mover / Animation, kein Verse-Bewegen pro Tick)
- Geode kaufen -> auf den Sockel -> mit der Spitzhacke aufknacken (Fallback: Halten zum Knacken, falls kein Treffer-Event pro Prop)
  -> Gemling springt raus -> verdient $/s
- Klauen: fremden Gemling greifen (Halten ~0,8 s), heimtragen (natives Capture Item), Besitzer kann ihn zurückhauen
- Tresor-Sperre, Neulings-Schutz 10 Min., nie bezahltes Klauen
- Speichern per persistable + weak_map(player, ...) wie in meinem OG BOX PVP (bx_save.verse)

SCHRITT 3 - GEFÜHL (juice-and-animation.md): erste Aktion nach ~3 s, erster Kauf <= 10 s, alle <= 6 s eine
Belohnung (+$-Pop, Knack-Ton, Drop-in). Knacken: 3 Risse sichtbar, dann Aufplatzen; Reveal nach Seltenheit
(Common/Uncommon <= 1 s, Rare bis Mythic <= 1,5 s, Zeitleiste muss aufgehen). Effekte parken statt spawnen.

SCHRITT 4 - UHREN (Wiederkommen): Star-Geode alle 5 Min. in der Grube (wer zuerst 5 Treffer landet, trägt ihn heim,
alle Beteiligten bekommen Splitter), Mythic für alle alle 2 h, Offline-Verdienst (8 h Limit), Login-Stempel.
Die Uhren stehen auf einer Tafel in der Welt, nicht im HUD.

HUD: Fortnite-eigen + max. 3 kleine eigene Elemente am Rand (Cash unten links, nächste Uhr oben links,
Boosts unten rechts). Nichts in der Bildschirmmitte. Keine großen Panels. Leben/Schild/Minimap aus.

ART: Ich mache die Grafik selbst. Gib mir am Ende ein Spec-Pack (Thumbnail, 6 Gemlinge + Seltenheiten, Geode, Icons)
nach object-design.md. Bis dahin Platzhalter aus Fortnite-Props.

REGELN: Jede Antwort mit Gate-Log. Kurz bleiben. Nichts dazubauen, was ich nicht gefragt habe; Extras als max. 2
Angebote in einer Zeile. Keine Dark Patterns. Keine Brainrot-Figuren. Nach jedem Schritt: Verse kompilieren,
Fehler selbst fixen, dann mir sagen, was ich im Editor testen soll (Session starten, was muss ich sehen).

FERTIG HEISST: Ich kann eine private Session starten, kaufe in 10 s meine erste Geode, knacke sie, der Gemling verdient,
ich kann klauen und werde beklaut, nach Rejoin ist alles gespeichert.
```

---

# So kommt ein anderer an den Skill

**Auf deinem PC (Claude Code):** Den Ordner `fortnite-map-builder-v3` aus dem Repo runterladen (GitHub ->
Branch `claude/charming-keller-6c3j1u` -> Code -> Download ZIP), dann im Ordner `fortnite-map-builder-v3`:
`powershell -ExecutionPolicy Bypass -File .\install_v3.ps1` (macht vorher ein Backup des alten Skills).

**Für jemand anderen (Freund, anderer PC):**
1. Die Datei `fortnite-map-builder.zip` schicken.
2. Claude Code: entpacken nach `C:\Users\<Name>\.claude\skills\` -> es muss
   `C:\Users\<Name>\.claude\skills\fortnite-map-builder\SKILL.md` geben. Claude Code neu starten.
3. Oder claude.ai / Claude-App: Einstellungen -> Fähigkeiten -> Skills -> Skill hochladen -> die ZIP wählen.
4. Testen: "mach mir eine Sim" schreiben - der Skill springt von selbst an.

Hinweis: Ein paar Dateien aus der alten v2 (z. B. verse-gotchas.md, device-cookbook.md) liegen nur auf deinem PC.
Ein Freund bekommt den Skill ohne die; er läuft trotzdem, nur ohne diese Extra-Spickzettel.
Bauen direkt in UEFN geht nur mit Claude Code auf dem PC mit dem UEFN-Editor-MCP, nicht in der Handy-App.
