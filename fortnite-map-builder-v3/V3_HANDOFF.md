# fortnite-map-builder v3 - Übergabe (2026-11-30)

## Was v3 ist
Der Skill entscheidet jetzt erst, **was** gebaut wird, bevor gebaut wird. Jede Idee muss feste Prüfungen
("Gates") bestehen, jede mit einem sichtbaren Ergebnis:
1. **Ein Satz**: "Es ist <Format>, aber <eine Änderung, die man in 30 s sieht>."
2. **Passt zu Fortnite** (Score 0-10; Verse-Simulationen wie eigener Ball oder eigene Bewegung fallen durch)
3. **Realität des Formats**: Zahlen aller 286.156 Inseln (Spieler, D1/D7, wer bleibt, wer nicht) + Bilder der Leader
4. **HUD**: erst Fortnite-eigene Anzeigen, dann pro Extra ein Formular; Budget je Genre (Box/1v1/FFA max. 2)
5. **Tempo**: erste Aktion, Runde, Pause, Respawn als Zahlen; langsame Fortnite-Standards werden überschrieben
6. **Clip**: was der 10-s-Clip und das erste Bild zeigen (der gefilmte Look für Parkour/ASMR ist genau beschrieben)
7. **Roblox-Methode** für Sims: Spielzeug, Zahl, Status, Reibung, Uhren, wöchentliche Show
8. **Look-Ausschnitt statt Blockout**: echtes Stück neben dem Vorbild-Bild, bevor der Rest gebaut wird
Dazu: Wege für "neue Map", "mach krasser", "HUD-Wunsch", "Technik"; "du entscheidest" überspringt Fragen, nie die
Gates; "fertig" heißt Look-Paar + HUD-Zählung + gemessene Zeiten, der Selbsttest kommt zuletzt.

## Was im Paket ist (`skill/`)
- `SKILL.md` (neu), `references/design-gates.md`, `platform-data.md`, `fortnite-fit.md`, `hud-native.md`,
  `hud-budget.md`, `roblox-method.md`, `clip-parkour.md`, `level-metrics-and-speed.md`, `trends-now.md`
- `references/formats/`: Blaupausen für alle 13 Formate (Pillars, Box PvP, 1v1, Zone Wars, FFA/OG, Red vs Blue/Bed
  Wars/Murder Mystery, Brainrot-Sims, +1/Evolution-Sims, Tycoons, Parkour, Horror/Hide, Roleplay, Party/Arcade) +
  Insel-Listen mit Zahlen (`formats/islands/`)
- `references/systems/collection-sim.md` (Bauplan Sammel-/Steal-Sim: Systeme, Speicher, Geräte, Verse-Module, Startzahlen)
- `references/clips-pvp-sim.md` (Clip-Formate für PvP/Sims/Horror), `roblox-now.md` (aktuelle Roblox-Spiele)
- `references/frames/`: die ausgewählten Gameplay-Bilder mit Beschreibung
- nachgebessert: `owner-preferences.md`, `viral-design.md`, `genre-recipes.md`, `boxfight-abilities-performance.md`,
  `roblox-look.md`, `simulator-design.md` (Zeilen, die ungefragtes HUD verlangt haben, sind raus)
- `scripts/fn_platform.py` (neu: Daten der ganzen Plattform ohne fortnite.gg), `yt_search.py`, `yt_frames.py`
- `evals/evals.json`: 8 Testfälle in deinem Stil (ASMR-Parkour, virale Map, Pillars-Variante, Roblox-Sim,
  Fußball, Horror, "mach krasser", HUD-Wunsch)

## Neu seit dem ersten v3-Paket (3.12.2026)

- **Spielgefühl-Kapitel `references/juice-and-animation.md`:** Feedback auf jede Aktion, 26 Animations-Rezepte mit
  genauen Werten (Wippen, Aufploppen, Geld fliegt zum Konto, Zahl zählt hoch, Ei bricht, Basis-Teil fällt rein ...),
  Rezepte für 25 Momente, Upgrade-Gefühl, die ersten 10 s / 60 s / 5 min, Sound-Kit, Premium-Check mit 26 Punkten.
  Die zu harten Grenzen in game-feel-rules, level-metrics-and-speed, object-design und pet-egg-hatch sind gelockert;
  der Premium-Check ist jetzt Pflicht in Gate 5, Gate 9 und beim Prüfen in SKILL.md.
- **Objekt-Design `references/object-design.md`:** wie Wesen, Eier, Podeste, Stände, Maschinen, Schilder und
  Seltenheiten aussehen, mit Brief-Vorlage; 28 Beispielbilder in der Galerie.
- **23 Sim-Baupläne** in `references/systems/` (neu: Merge, Tsunami/Lava-Flucht, Kämpfer/Power, Pet-Pflege/Trade,
  Speed/Rennen, Größer werden, Zoo/Aquarium, Slap, Mode/Dress-up).
- **5 fertige Sim-Konzepte mit Ranking** in `references/concepts/`.
- **Runde 2 (3.12.2026):** 6 neue Testanfragen (Sim „du entscheidest“, „mach premium“, Ei/Hatch-Design, D1 18 % nach
  Launch, Secret-Ei, Box-PvP-Feel), streng bewertet, dazu eine Prüfung aller Dateien (50 Funde: Widersprüche, kaputte
  Links, Routing). Alles behoben: SKILL.md neu geordnet (6 Routen, Antwort-Formen, Gate-Log in jeder Antwort), eine
  Tabelle für die Launch-Ziele, eine Regel für Reveal-Längen, Feel-Grenzen geklärt, 0 kaputte Links. Nachtest der zwei
  schwächsten Fälle: D1-Diagnose 6 -> 9 von 10, Sim auf Knopfdruck 7 -> 9 von 10.
- **Retention-Hooks** (`retention-hooks.md`) und Feel-Regeln für alle Formate (`game-feel-rules.md`).

## Installieren (auf dem PC)
Ordner `fortnite-map-builder-v3` herunterladen (Branch `claude/charming-keller-6c3j1u`), dann in PowerShell:
`powershell -ExecutionPolicy Bypass -File .\install_v3.ps1`
Das Skript sichert den alten Skill nach `C:\Users\roesl\UEFN_Backups\...` und kopiert v3 drüber. Dateien, die nur
auf dem PC liegen (genre-playbooks, device-cookbook, roblox-hits, monetization, verse-gotchas, devices-and-assets,
testing-and-publishing, library), bleiben unangetastet - v3 nutzt sie weiter.

## Test alt gegen neu
Siehe `TESTERGEBNIS.md`: v3 schlägt v2 in 16 von 16 blind bewerteten Prüfungen (Schnitt 7,5 gegen 3,4 von 10).

## Was noch offen ist (ehrlich)
- Alle 13 Blaupausen und alle Studien sind von einem zweiten Agenten nachgeprüft (Abschnitt "Verification" am Ende
  jeder Datei); einzelne Fakten sind dort als "(unverified)" markiert.
- Zeiten (Rundenlänge, Pausen) der Leader sind meist geschätzt: Die Video-Zeitleisten gingen nur auf dem PC.

## Für die nächste PC-Sitzung (an Claude)
0. **Auftrag vom Owner (2026-11-30): OG BOX PVP - Minimap weg.** HUD Controller mit `Show Minimap = No`,
   Enabled During Phase = All (gilt für alle Teams/Klassen); Map Controller (BX_Map) danach entfernen oder in `_Old`
   verschieben, Einträge in `ed_bx.py` / BX_NOTES.md nachziehen; 1080p-Client-Still als Nachweis, dann einchecken.
1. `install_v3.ps1` ausführen lassen, danach die Memory-Notiz `fortnite-map-builder-skill.md` auf v3 aktualisieren.
2. Prüfen, ob der alte PC-Workflow `wf_3e71037e-ec2` Berichte in `Konzepte\skill_v3\teardowns` / `research`
   geschrieben hat; fortnite.gg-Fakten (Release, Versionen, Max Players) und Zeitmessungen daraus in
   `references/formats/*.md` übernehmen.
3. Zeitmessungen nachholen: `yt_frames.py <id> <ordner> --sb 0` funktioniert auf dem PC; was zu messen ist, steht in
   jeder Blaupause in Abschnitt 7 und in `level-metrics-and-speed.md` Abschnitt 3.
4. Datenstand alle ~2 Wochen auffrischen: `fn_platform.py pull-list` + `pull-metrics --prev` in einen neuen
   Ordner `Konzepte\fn_data\snap_<datum>`.

## Obsidian
Der Skill-Ordner ist gleichzeitig ein Obsidian-Vault. In Obsidian: "Ordner als Vault öffnen" ->
`C:\Users\roesl\.claude\skills\fortnite-map-builder`. Startseite `START.md` (alle Formate, Wissen, Systeme verlinkt),
`GALERIE.md` (alle 228 Gameplay-Bilder mit Beschreibung), Lesezeichen und Graph-Farben sind voreingestellt
(rot = Ablauf, orange = Formate, grün = Systeme). Links im Text sind `[[...]]`-Links; Claude liest sie genauso.
