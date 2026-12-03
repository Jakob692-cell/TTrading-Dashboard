# hud_native - picks (7 stills)

Stills 01-06 are client screenshots of the owner's own maps, recovered from the build session transcript
(`fn_skill/data/images/`, 1920x1080, German client, UEFN test session). Still 07 is a YouTube frame of a genre
leader that the earlier session had already saved. Ignore in all owner stills: the net / frame-time debug text at
the top, the grey "Input Overrides" box at the left (a PC overlay, not the map) and the controller tile top left
(editor-session connectivity HUD).

| File | Taken (UTC) | What is on screen |
|---|---|---|
| `01_1v1_native_only_ZIEL-1.jpg` | 2026-11-28 14:34 | 1V1 0 PING. No custom HUD at all. Native parts: top-centre team score bar "TEAM 1 1 / ZIEL -1 / 0 TEAM 2" (the -1 is an unset score goal), minimap (whole island, arena = small grey square), player count 2 + elimination counter 1 under it, HUD info box "1. TEAM 1 1 / 2. TEAM 2 0", pickup stream (x30, x30, x50), elimination feed bottom left ("... hat ... den Rest gegeben"), resources with infinity signs, build menu, quickbar, ammo + weapon name, shield / health bars. |
| `02_box_v1_one_custom_line.jpg` | 2026-11-28 17:15 | OG BOX PVP v1. One custom line: white "ELIMS 0   WINS 0" bottom left above the shield bar. Native: minimap (unzoomed), player count 2, elims 0, round timer 5:45, "RUNDE 01/100" + trophy 0, HUD info box with 2 player rows, resources 500/500/500, build menu, quickbar, bars. |
| `03_box_countdown_minimap_unzoomed.jpg` | 2026-11-28 19:25 | Round start. Custom: "STARTING IN" + "5" top centre (Verse), "ELIMS 0 WINS 0". Native pickup stream shows the granted kit (x30, x500, x30, x500, x50). Minimap shows the whole island: the box is a small yellow square - this is the state behind "bei der minikarte muss noch auf das spielfeld gezoomt werden". |
| `04_box_storm_text_triple.jpg` | 2026-11-28 19:25 | The state he complained about on 2026-11-29 15:06. Custom purple "STORM CLOSING IN 0:07" top centre, while the native storm timer under the minimap reads 0:06 one row away (and Fortnite adds its own top-centre storm notice, per BX_NOTES) = the same fact up to three times. |
| `05_box_thisgame_overlap.jpg` | 2026-11-29 15:21 | Test run r after his wishes. The new custom "THIS GAME ..." line was placed at y 330 and sits exactly ON Fortnite's row of counters under the minimap (unreadable mix). Bottom left now three stacked custom lines: gold "LEGENDARY LOADOUT", grey "PUMP SHOTGUN / SCAR / TACTICAL SMG", white "OVERALL ELIMS 1 WINS 1". Minimap now zoomed on the box (Map Controller). |
| `06_box_final_4_custom_lines.jpg` | 2026-11-29 15:29 | Checked-in state. "THIS GAME WINS 1 ELIMS 1" moved to the top right, left of the minimap. Four custom text lines on screen at once; two of them repeat what the quickbar already shows (weapon names, legendary = orange slots). |
| `07_leader_pillars_2_additions.jpg` | video k1QRo8s8XBA, f2 | PILLARS (hive, 7786-0958-2481), the genre leader. On top of Fortnite's HUD only two additions: the code pill "HIVE 7786-0958-2481" top centre and "NEXT ITEM IN: 5s" with one round icon. Everything else is native (zoomed full-frame minimap, three counters left of it, XP toast "+86 XP", bars, quickbar). |
