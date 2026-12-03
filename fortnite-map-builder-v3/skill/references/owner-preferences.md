# Map owner's preferences and taste

Distilled from feedback across Insane Football / Illegal Soccer, Break and Steal an Egg, COMET CREW, FRONTLINE, 10
FLOORS and OG Red vs Blue / Winter FFA (Oct-Nov 2026). Source tags in [brackets]. Where his wishes changed, the newest
is stated and the change noted.

## Contents
1. Who he is and how to talk to him
2. Map concepts and formats
3. Look and art direction
4. UI and HUD
5. Level design and world building
6. Gameplay feel
7. Process: tests, sessions, agents, decisions
8. Rejected things (do not repeat)
9. Lines held with him (ethics / rules)

---

## 1. Who he is and how to talk to him
- Experienced Fortnite creator (~3 years), knows Creator Portal and publishing; do not over-explain basics. Flag real
  rule risks once, clearly, then respect his decision [user-profile].
- Chats in German, short, informal, typos/autocorrect ("Trailer" once meant treadmill). Reply in German; ALL game text
  in English [user-profile, user-design-preferences, bse-hub-lobby].
- Makes his own thumbnails/key art (Blender renders of exported skins), films trailers and clips, tests a lot himself
  on mouse/keyboard and an Xbox-style pad, often on LOW settings with little free RAM [user-profile,
  break-and-steal-egg-build, uefn-low-quality-lods].
- Judges harshly from screenshots and his own client ("sieht Arsch aus" = reject). A first render that looks like a
  blockout is judged as the result [comet-crew-build, og-rvb-build].
- When he doubts a concept, answer frankly (where the weakness is, what data cannot promise), reduce the idea to one
  sentence a player would say; he decides fast once it is that short [feedback-real-maps-over-verse-sims].
- When he flips between options several times and then says "ich lass dich kochen", stop asking: pick the path that
  needs nothing from him and show results [og-rvb-build].
- Wants to save tokens/usage when he says so; long multi-agent waves hit usage limits [comet-crew-build,
  ten-floors-build].

## 2. Map concepts and formats
- Default to "richtige Maps": classic Fortnite gameplay (shooting, building, devices, real level design) with Verse
  only as invisible plumbing (rounds, rank, saves). Heavily Verse-driven simulators were "in Fortnite noch nicht so
  gut" in his view (2026-11-28); since then he has asked for the Roblox design approach and "Hyperstimulation"
  himself (2026-11-29). So: sims and collection ideas are fine when gate 7 of SKILL.md passes (persistent base,
  other players, clocks); one-verb novelty sims are not. Data: native PvP holds most long-lived 1,000+ islands, and
  the best-retained islands on the platform are persistent social collection sims [feedback-real-maps-over-verse-sims,
  platform-data.md].
- Goal metric he names: average playtime ("es geht um max playtime"); pick the format from data (Epic API +
  fortnite.gg) [feedback-real-maps-over-verse-sims, fortnite-data-api]. Read playtime together with D1 / D7 and
  sessions per player per day: tycoons have a median of 33 min per player but D1 15 / D7 2, while islands with 2+
  sessions a day have a median D1 / D7 of 40 / 25 ([[platform-data]]).
- He rejected formats that "exist a thousand times" (OG zone wars) but later accepted proven formats with a trend
  keyword (Pillars core, Red vs Blue, FFA) - so: proven core loop, fresh readable hook. Latest stance (2026-11-28):
  proven format first [feedback-real-maps-over-verse-sims].
- Pitch 2-3 short ideas, not a full concept package; if he says "du entscheidest", pick and build straight away
  without waiting [feedback-real-maps-over-verse-sims] - that skips the questions, not the gates: show the short gate
  log and start with the look slice (SKILL.md sections 1 and 3).
- When he names a known format, study the real leading maps (island pages, gameplay video frames) and adopt their core
  loop and genre look before inventing own rules; get a reference picture of the genre standard BEFORE building
  [feedback-real-maps-over-verse-sims, og-rvb-build].
- Prefer Fortnite's own systems (round system and round-end screen, scoreboard, native quickbar, damage numbers, BR
  weapons, normal movement) over custom Verse panels and exotic weapon sets [feedback-real-maps-over-verse-sims,
  frontline-arsenal-v3].
- One strong core loop with variety from events, not big menus; "more meta" (ranks, currencies, abilities) did not
  beat the simple loop in the data [feedback-real-maps-over-verse-sims, fortnite-market-research].
- Has asked for competitive elements in some maps: ranked tiers with visible rank (HUD badge, scoreboard column),
  daily streaks, saved stats/loadouts [user-design-preferences, frontline-rank, og-rvb-build]. Build them when he
  asks for them in this map, not as a default; prefer native displays (scoreboard column, Stat Creator) and keep
  the HUD budget ([[hud-budget]]). On OG BOX PVP (2026-11-29) he kept exactly two saved-stat lines: overall
  bottom left, this game top right. Lines he kept are his decision: a feel or HUD pass does not remove, move or
  restyle them, even where they overlap a native count (hud-budget rule 7) - name the overlap once and ask.
- Instant-death boundary rules feel unfair to him: a player in the air must still have a chance; death only on clearly
  wrong contact [feedback-real-maps-over-verse-sims, ten-floors-build].
- Repeatedly asks for impossible features (any Fortnite skin for everyone, licensed songs, per-player OG movement
  switch): explain once what is possible and offer the legal alternative [og-rvb-build].

## 3. Look and art direction
- Quality bar: "Millionen-Map" - crisp, clean, calm, premium. Blur, haze, bloom, particle clutter and overdone effects
  read as cheap even when he asked for "cooler / more moving". When asked for "more", raise motion, sound, numbers and world change first, light last and moderately; check client shots for blur/clutter. Keep lighting values he called perfect untouched [feedback-bse-look].
- Real Fortnite assets and dressing over primitive stand-ins (cones as mountains, translucent box goals looked cheap);
  he liked stadium stands, real props, real Fortnite pieces with material detail [user-design-preferences,
  og-rvb-build].
- For a genre map: match what maps of that genre look like (e.g. FFA = one huge empty box, dark paver floor, tall
  walls of one grid tile, spawn ledges, open sky, almost no props). Own decoration/themes on top counted against it
  (Christmas tree, checkerboard, coloured caps were wrong) [og-rvb-build].
- Do not let agents generate level art from scratch for him: build from real Fortnite pieces or his own asset
  families/maps; our value is rules, loot, systems and data [og-rvb-build].
- "Like the reference" means saturated, visible relief and detail, checked from player eye height - pale low-relief
  fields read as flat grey planes [comet-crew-build].
- (Exception on request: when he asks for the Roblox / simulator / brainrot look, [[roblox-look]] wins
  over the colour and "nothing childish" rules below - his limits on bloom, blur and clutter still apply.)
- Nothing childish: premium sports-broadcast / AAA style, no cartoon icons, candy stripes, stars, crowns; signs as 3D
  light boxes with depth (frame, edge light), not flat textures [user-design-preferences].
- Realism maps: buildings placed by real settlement logic (village along the road at a crossing, church square, farms
  on lanes, war damage at the centre, infrastructure along roads, lived-in details per house, ground levelled only
  under buildings). Answer "is this designed?" honestly first [feedback-settlement-design].
- No duplicated landmarks just for symmetry: mirrored sites get different buildings [frontline-landmarks].
- The view must run down the whole map (no walls/sky boxes hiding the rest); zone sky/light switches exactly at the
  border, not before [feedback-bse-look, uefn-sky-boxes].
- Glow on surfaces (emissive, Time-driven) is fine when asked ("galaxy", rarity glow), but no bloom halos; rarity
  tiers: common normal, rare glowing, rarest galaxy [feedback-bse-look].
- Visual features must be visible on any camera and in the editor (he films trailers), e.g. physical sky domes instead
  of device-only skies; map pictures must be real photos of the map [user-design-preferences].
- Brightness: he called a lobby "far too bright" once and a grade "gar kein Filter" another time; he picks grades from
  shown variants (show 2-4 options side by side) [uefn-prop-material-tricks, frontline-build].
- Print/poster work: real licensed full-bleed photo, clean type hierarchy, few elements, extra photos big and edge to
  edge without frames/captions [feedback-print-poster-style].

## 4. UI and HUD
- Fortnite-native feel, minimal: small clean white-text clusters with icons on top of Fortnite's HUD, no heavy panels,
  no big centre popups for minor things (coins, EQUIPPED), fewer panels left; whole UI smaller and out of the screen
  centre. Reference: "Super Pillars" HUD (top-right time/round, left alive count) [user-design-preferences,
  feedback-real-maps-over-verse-sims].
- But when a style is named, match it exactly (he sent Battlefield 2042 screenshots: "muss wirklich aussehen wie die
  Referenz"); later he preferred chunky, bright, readable UI like Roblox Rivals over gold luxury; then "looks like a
  Roblox game" -> Fortnite design language. Ask for / use his reference images and pass them to agents as files, never
  only as text [user-design-preferences, frontline-build, uefn-verse-ui-assets].
- **He generates final UI art himself**: procedural/canvas-drawn UI images were "flach / Arsch". Hand him spec packs
  (exact file names, pixel sizes, transparency, tint rules, baked text or none, placement maps, reference frames) and
  import what he returns (`BSE\ui\pack_ui.py` pattern; zip <= 30 MiB) [feedback-ui-art-owner-generates].
- Show real in-engine previews, not System.Drawing sketches [user-design-preferences].
- Only Fortnite's own key prompts on the left; show the real key of the current device (keyboard vs pad); controller
  focus clearly visible; whole tiles clickable; menus reachable directly (bottom bar), feel instant [bse-ui-controls,
  user-design-preferences].
- No interact buttons for stations when possible: zones/pads auto-open their UI on step-on [user-design-preferences,
  comet-crew-build].
- No key combos, no "open inventory" requirements, controller-friendly; ESC never used for own UI
  [user-design-preferences, uefn-verse-runtime-gotchas].
- Prefers the normal Fortnite round-end screen over a big custom result panel; logo only on loading screen and a small
  one in the lobby HUD [feedback-real-maps-over-verse-sims, user-design-preferences].
- Player names on teams/boards matter to him (use Player Reference devices or HUD lists); he wants plain names, no
  holograms [user-design-preferences, break-and-steal-egg-build].
- Text in trailers/supers straight, never tilted [break-and-steal-egg-build].

## 5. Level design and world building
- Compact, dense, detailed: a 60 m plaza was "way too big, simple box"; Rivals proportions (plaza 25-30 m, corridors
  8-12 m) with dense dressing; spawns clustered so players meet at once [user-design-preferences].
- Bases/HQs small and fast to leave; not visible from the battlefield; flat floors without bumps [frontline-build].
- Show him a top-down plan diagram and get a yes before agents build a layout [comet-crew-build].
- Layout logic: on-foot things inside, vehicle things outside where they are used [comet-crew-build].
- He hand-moves actors in the editor sometimes: read back before regenerating, never overwrite his placements
  [bse-hub-lobby].
- Like/Favorite boards and signage where every player passes, without reward promises [insane-football-likefav-board].

## 6. Gameplay feel
- **Rewarding every second (2026-12-03):** "der Feedback von allem ... dieses Aufwerten ... dass es wirklich von der
  ersten Sekunde an spannend wird ... Es muss sich ja die ganze Zeit rewarding anfühlen ... Auch Animationen." He looked
  at our old projects and found a lot missing for "ein absolutes Premium-Ding". Read: every action answers with motion,
  sound and a number; every upgrade changes the world; the first seconds are scripted. His look limits stay (no bloom,
  blur, haze, screen flash, particle clutter): juice goes through motion, sound, numbers and world change
  ([[juice-and-animation]]).
- "Highly engaging": lots happening, intense shooting, visible feedback (damage numbers, kill callouts in a premium
  but discreet style), fast rounds, near-zero downtime [user-design-preferences, frontline-feel,
  fortnite-market-research].
- Items should be drawn/random and quickly usable (auto-equip on grant, one new item replaces the old in some formats,
  random item every ~6 s in Pillars-style maps) rather than fixed loadouts handed out [user-design-preferences,
  feedback-real-maps-over-verse-sims].
- Things must make sense in context (no gliders/launch pads in a roofed arena) [user-design-preferences].
- Responsive controls: swing/inputs must feel instant (buffer presses), no delay on actions
  [break-and-steal-egg-build].
- Pacing for progression maps: fast start, slower later, long playtime; he keeps retuning numbers - tune curves, not
  systems [break-and-steal-egg-build].
- Countdowns before every restart of play (3-2-1), short victory presentations (~5 s), skippable replays
  [user-design-preferences].
- Death/respawn flows short: no second waiting screen after a knock, no loading-screen detours on respawn
  [frontline-feel, bse-guardians].
- Music subtle and optional; he may have Fortnite's music slider low [user-design-preferences, uefn-stadium-sound].

## 7. Process: tests, sessions, agents, decisions
- **Build everything first, then ONE big combined client test by the lead**; agents build green + editor checks and
  post "BUILT" with test notes. Sometimes "nichts testen, ich schaue selbst" - then stop at green build and list what
  is unverified [feedback-build-then-big-test, feedback-subagents].
- **Stopping/restarting his play sessions is always OK** ("MACH EINFACH"); mention briefly that you did; finish with
  release settings and a running session for him [feedback-session-interrupts].
- **Use cooperating subagents for speed**: split punch lists by file area; mechanical fixes on `sonnet`,
  design/taste-heavy work on Opus (he asked for "Opus 5.5 Agenten für Design"), and he has also ordered `fable` agents
  for a "premium, finished" pass. Lead keeps cross-cutting hooks and the final integration test. Fewer agents at once
  to avoid usage-limit crashes [feedback-subagents, ten-floors-build].
- He expects finished, premium, responsive results without being asked between steps once he said "mach fertig"
  [feedback-subagents].
- He wants a fresh reviewer agent that plays like a player, then implementation of its findings
  [user-design-preferences].
- Verify every visual change with captures before reporting; for game look, client shots [user-design-preferences,
  break-and-steal-egg-build].
- Use his own old maps as bases when he asks; he wants revision control on [og-rvb-build].
- He may change his mind quickly (hub vs drop-in, first person vs third person, his map vs new build): keep work
  portable and old modes behind flags rather than deleting them [insane-football-dropin-mode, comet-crew-build,
  og-rvb-build].

## 7b. What he wants from the skill itself (2026-11-29, verbatim gist)
- "Mach den Skill nochmal deutlich krasser": very strong games at the press of a button, from the current top and
  rising maps (gameplay, UI, game design, speed). Named failures: random or overloaded HUD; game principles that make
  no sense in Fortnite; no idea how e.g. an ASMR parkour must look to go viral on TikTok; the Roblox game design
  approach missing; maps detailed but without the approach of top-notch games. The answer is [[design-gates]].
- Earlier (2026-11-29 13:13): the skill should analyse lots of video and the big games incl. Roblox (what makes them
  successful, interface, structure, HUD), understand how Fortnite systems are built, and stop doing too much in Verse.

## 8. Rejected things (do not repeat)
- Zone wars concept ("gibt es tausendfach"); 10 FLOORS after three iterations ("echt arsch"); horror was considered
  and dropped [feedback-real-maps-over-verse-sims, og-rvb-build].
- Primitive placeholder shapes; flat signs; purple/crown/candy decoration; cartoon "GOAAAL!" styling
  [user-design-preferences].
- Strong ambient particles, strong bloom, painted rainbows in skies, sky walls hiding the map, zone switches 10 m
  early [feedback-bse-look].
- Procedurally drawn UI art; monospace world text (gaps after narrow letters) [feedback-ui-art-owner-generates,
  uefn-world-text].
- Faux first person via orbit camera inside the head; visible FP hands when he wants none (Orbit with Hide Player
  Character works) [uefn-first-person-camera].
- Ballistic weapon set / Ballistic loadout feel; hidden damage numbers [frontline-arsenal-v3].
- Golden beacon beams, ticking markers ("arsch"), bodycam look later dropped ("nicht 4K fast pace") then partly
  brought back - offer grade variants [frontline-feel, frontline-build].
- Big custom "RUN COMPLETE" panels, big centre popups [feedback-real-maps-over-verse-sims, user-design-preferences].
- HUD text that repeats a native part: a custom "STORM CLOSING" line next to Fortnite's storm timer, kit names next
  to the quickbar; custom text printed over Fortnite's counters (OG BOX PVP, 2026-11-29: "diese hud texte ... sollen
  weg"). Native settings he asked for instead: island code display, Map Controller zoom on the arena.
- Trailer: slow-mo, speed-up, laggy/blocky shots, repetition, XP visible, tilted text, "Not affiliated" end line (he
  removed it) [insane-football-trailer-edit, break-and-steal-egg-build].
- Reverted hand pose of an animation ("vorher war es besser"): do not redo reverted work without asking
  [uefn-character-animation].

## 9. Lines held with him (ethics / rules)
- Declined rebuilding someone else's game 1:1 from a frame log, even renamed or reskinned; offered an original game in
  the genre [project-a-moon-package].
- Declined importing/disguising a foreign pre-built map piece by piece to evade Epic's copy detection; read it only
  for the feature list and pointed to his own old map [og-rvb-build].
- Declined putting unowned Fortnite skins/pickaxes on players or using ripped character models in the island; offered
  changing booths, mannequins with store links, own original cosmetics [og-rvb-build, fortnite-dev-rules-compliance].
- Ripped models for marketing art: he states Epic support approved; that is his claim and responsibility
  [fortnite-dev-rules-compliance].
- Monetisation: keep offers rule-compliant (paid random flags, odds, restricted players, no outfits via purchases);
  when Epic flags something he wants it to "pass" while keeping revenue - rename/reframe around stats
  [fortnite-dev-rules-compliance].
