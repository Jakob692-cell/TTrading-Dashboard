# Format blueprints - index

Gate 3 of SKILL.md starts here. One file per format with: the leaders' sentence and title pattern, reference
islands, the first 60 seconds, loop, layout and look, HUD, speed, meta, how it gets clipped, **winners vs losers**
(section 11, the most important one) and the **blueprint** (section 12: rules, NEVER list, the slots for the one new
word, pitches that pass and fail), plus the fit score. Every format also has its complete island list with numbers
in `islands/<key>.md` (leaders, best retainers, new this week, traffic without return; snapshot 23-29 Nov 2026).

Seven formats have no teardown yet (the research hit a usage limit); for them use the island list, the v2 genre
tables in `genre-playbooks.md` and pull frames of the leaders yourself (`scripts/yt_search.py`, `yt_frames.py`).

| Key | Format | Genre class (`platform-data.md` §2) | Genre median D1 / D7 | Leaders (players/day, D1/D7) | Blueprint |
|---|---|---|---|---|---|
| `pillars` | Pillars / party last-one-standing | pillars | 23 / 10 | PILLARS 861K/d 33/18; SUPER PILLARS 35/21 | pillars.md |
| `boxpvp` | Box PvP / box fights / piece control | box_pvp | 23 / 9 | Piece Control 2v2 723K/d 33/19; BOX PVP 572K 29/16; SQUAD BOX PVP 40/31 | boxpvp.md |
| `onevone` | 1v1 / build fights / mechanics | 1v1_build | 27 / 11 | 1V1 WITH EVERY GUN 627K/d 32/17; 1v1 Build Fights! [4.6.4] 41/27 | pending - islands list + genre-playbooks.md (v2) §4 |
| `zonewars` | Zone wars / scrims / realistics | zone_wars | 26 / 13 | GO GOATED! Zone Wars 319K/d 31/17; the Last STORM 2v2 40/26 | pending - islands list + genre-playbooks.md §6 |
| `ffa_og` | FFA / pit / OG movement / gun game / brawler | ffa_gungame | 18 / 5 | The Pit 226K/d; CHAPTER 2 FFA [OG MOVEMENT] new, ~30 (weighted); Relentless Battlegrounds new | ffa_og.md |
| `teams` | Red vs Blue / Bed Wars / Murder Mystery | team_modes, bedwars, deduction | 16 / 4 (RvB), 29 / 14 (Bed Wars) | MEGA RED VS BLUE 444K/d 34/19; Bed Wars 133K 33/16; Murder Mystery 103K 38/27 | pending - islands list + genre-playbooks.md §9 |
| `brainrot_sims` | Steal / collect simulators | steal_collect | 22 / 9 (leaders 46-68 / 31-67) | STEAL THE BRAINROT 450K/d 56/47; GO UP 215K 57/53; GROW 55K 68/67 | brainrot_sims.md |
| `animals_evolution` | One-verb novelty sims (for animals, +1 evolution, eat / drink the X) | clicker_evo | 14 / 2 | THROW FOOD FOR ANIMALS 120K/d 31/9; Eat the Ice Cream 42K 5/1 | pending - islands list + roblox-method.md §4 |
| `tycoons` | Tycoons / build-a-X | tycoon | 15 / 2 | Star Wars Droid Tycoon 97K/d 59/41; BUILD A SUPERMARKET 64K 15/3 | pending - islands list + simulator-design.md |
| `parkour` | Parkour / deathrun / only up / obby | parkour | 9 / 2 | Only Up 79K/d 27/13; CARS RAMP PARKOUR 143K 11/2 | parkour.md (+ clip-parkour.md) |
| `horror_hide` | Horror / hide and seek / prop hunt | horror, hide_prop | 11 / 2, 10 / 2 | HIDE OR DIE 34K/d 29/16; TEDDY 34/22; GRILLA 165K 20/- | horror_hide.md |
| `social_rp` | Roleplay / hangout / party hubs / city | roleplay | 25 / 11 | LYADOLL PARTY 22K/d 48/35; The Hood 40/27; PALM CRIME CITY 81K 9/1 | pending - islands list |
| `party_arcade` | Party minigames / roguelike / heist / arcade | party_mini, pve | 16 / 5, 17 / 5 | Rapid 2V2V2 Zero Build 43/31; VIOLET 2.0 60/47; The Floor Is LAVA 51K 10/3 | pending - islands list + fortnite-fit.md §8 |

## The finding of each blueprint in one line (research notes, not yet skeptic-checked)

- **Pillars:** one fixed rule carries it - 12 players on columns over a void, a personal random item every ~6 s, rounds
  under 4 min, 2-3 HUD elements. Rotating minigames (D1 13), powers (D1 5) or a ranks / currency HUD economy cost 6-16
  D1 points. Meme identity words in the title (Yahu, Goth Mommy ...) retain at 11/4, misspellings alone do not hurt.
  Do not copy the XP pop on every item grant (XP for time).
- **Box PvP:** the boxes that keep players have plain fights: team matches first to 7-10 with a rematch pad, a
  progress pill and a weekly loadout (Piece Control: 2.38 sessions a day, D7 19). MEME BOX PVP's per-round power
  draft and 8 HUD items: 1.23 sessions, D7 5 - so "box fights, but you draft three cards" passes gate 1 and fails
  in the data. Each team size as its own code (SQUAD BOX PVP 40/31). The owner's OG BOX PVP matches the leader's
  core but has no session hook beyond rounds; copies without the leader's brand retain at 19-24 / 4-6.
- **FFA / OG:** FFA islands that hold players add one new verb or collection to the frame (an element brawler, a
  finisher collection with 20+ unlocks); rule tweaks like one-shot gun game sit at 16/4. "OG MOVEMENT" / "Chapter
  n" only with a real replacement-character system and small servers (5-8), otherwise D1 5-16.
- **Steal / collect sims:** two populations under one label - persistent base + other players' bases in reach +
  clocks at three horizons (80 % of the players, D1 40+) vs one-run "X for eggs" titles (D1 10). Three clocks from
  minute one, a fixed weekly admin show, 4-8 bases in one small arena, labels on every object, 5+ versions a week.
- **Parkour:** level lists end inside one session (pace x level count = minutes per session) and draw XP-quest
  traffic: D1 5-11. Only a continuous climb you can lose (Only Up 27/13, no checkpoints) or tag rounds (34/19) bring
  players back. The 4-digit number in titles is a Discover search key printed in the HUD.
- **Horror / hide:** only round-based asymmetric chases keep players (1 monster vs 5-9 survivors, roles re-rolled
  every round, 4-8 min rounds, third person): TEDDY 34/22, HIDE OR DIE 29/16. First-person stories, seasonal prop
  hunts and trend-name clones spike and empty (none of 62 first-person horror islands reaches D1 25).

Corrections these blueprints make to other references are marked **[lead]** in those files (`clip-parkour.md`,
`hud-budget.md`, `fortnite-fit.md`, `platform-data.md`).
