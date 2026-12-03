# Object design - how every object looks and how to build it

> **Read when:** the gate 8 look slice is planned or judged ([[design-gates]] gate 8); an agent builds, places or
> re-materials **any** object of a sim, tycoon or collection map (creature, egg, pedestal, base, lane, stall, machine,
> board, pad, pickup, boss, hazard, decoration, guardian); and before **every** art brief that goes to the owner or to
> a generator (§9 is the copy-paste spec pack). Systems live in [[systems/collection-sim]], [[systems/pet-egg-hatch]],
> [[systems/tycoon]]; the leaders' numbers in [[formats/brainrot_sims]] and [[formats/tycoons]]; the opt-in bright look in
> [[roblox-look]]; his taste in [[owner-preferences]] §3 and §8.
>
> Status: draft 2026-12-03 for v3. Built from three research notes (`_design_notes/fortnite-sims.md`, `roblox-sims.md`,
> `rules.md`; 28 picked frames in `frames/design_fortnite-sims/picks/` and `frames/design_roblox-sims/picks/`).
> Sizes from frames are estimates against the player; hex values sampled from compressed video (+-10 %); **every idle
> or reveal timing is (guess)** - frames are stills. `_design_notes/` is a research folder not shipped with the skill: `[ref:_design_notes/...]` tags are provenance only. Tags: [yt:id fN] frame, [ref:file] skill reference, [web:key]
> source (key -> URL in `rules.md`: epic-ready w13, epic-lod w17, epic-tex w36, epic-mem w14, epic-lumen w18,
> epic-coll w35, epic-mobile w37, epic-fab w19, epic-model w29, epic-thumb w27, verse-rarity w11, rarity-guides w12,
> riot w1, riot-vfx w3, habrador w9, supercell w21, baby-schema w23, ue-emissive w40, hunyuan w25, meshy-tripo w20,
> ai-cleanup w48), (default) = start value to tune, (guess) = derived, verify.

---

## 0. The principle

1. **Two read distances decide everything.** At 20 m from eye height a player names the object and its tier; in a
   160 px thumbnail the colour identity and the rarity colour still read [ref:design-gates.md gate 6]. Test both on
   a **Low** client before anything else [ref:owner-preferences.md §3].
2. **One material family per map.** Leaders never mix voxel, smooth toy and stylised-real in one island (seen in all
   14 Fortnite picks); a smooth creature on a voxel lane reads as a placeholder (guess).
3. **Silhouette first, then value, then hue.** One primary shape that never changes across variants; a black fill
   still says what it is [web:riot]; the object sits in another brightness band than its ground [web:riot-vfx].
4. **Rarity is visible without reading:** hue + one more channel (material, emissive, size, mesh aura) on the object
   itself, never in a menu only; never two tiers on one hue [web:rarity-guides].
5. **Calm and crisp:** big flat colour zones, detail on the silhouette edge and in the texture, empty space on
   purpose; no bloom, haze, blur, particle cloud, flat sign, primitive stand-in [ref:owner-preferences.md §3, §8].
6. **The creature is the product, the world its neutral stage** [yt:D8FKZnvhTJ0 f2]; everything owned is labelled (§6).

---

## 1. The look families

| | (a) Fortnite-native premium (default) | (b) bright toy / Roblox look (only when he asks) |
|---|---|---|
| reference islands | DROID [yt:q0EgfmnsDzM f1], MINER2 [yt:eaL1WMk6ZxU f2], CARD world [yt:81mLo-bpOS8 thumb] | MONSTER COLLECTION [yt:3Pv5FuHogmg f1], FIGHT [yt:73jm8hPTwMs f2], PS99 / BGSI shapes [yt:D7l36qTosiI f3] |
| shape | real proportions pushed 1.2-1.5x, chunky bevels, 2-5 deg wonky lines, light edge wear [web:habrador] | bevelled boxes and blobs (2-4 cm bevel), head-heavy, big glossy eyes; **no voxel stairs** [ref:roblox-look.md §1] |
| surface | hand-painted-looking albedo with gradients, roughness 0.4-0.7, metal never mirror-like [web:habrador] [web:supercell] | smooth plastic r 0.35-0.5, metallic 0; studs only as texture and only if asked [ref:roblox-look.md §1] |
| saturation | environment muted < UI < reward objects [web:riot-vfx]; big surfaces mid value | 80 % (max 85 %) of full; never #FBFF0A-type primaries, they blow out [ref:_design_notes/roblox-sims.md §6] |
| rarity ladder | Fortnite colours (§3) | [[roblox-look]] §2 colours (do not mix ladders in one map) [ref:_design_notes/rules.md §1.7] |

**Palette tokens (a) premium** - stage neutrals and function colours (default unless tagged):

| token | hex | use |
|---|---|---|
| stage-light | #E9E6DF | plinth tops, stall counters, light walls |
| stage-mid | #A3ACBB | base floors (STB sampled) [yt:D8FKZnvhTJ0 f2] |
| stage-dark | #2A2D34 | board faces, machine trim, dark plinths |
| ink | #101018 | text outline [ref:roblox-look.md §2] |
| money | #2CCE4C | price line, collect pad (STB sampled) [yt:D8FKZnvhTJ0 f2] |
| credit gold | #D8900C | coin / credit pickup: chip and pickup sample #D09014-#DB890B (orange-gold; the droids themselves are yellow #FDFF60, not the chip colour) [yt:q0EgfmnsDzM f1] (verified by sample; draft #F5D021 was wrong) |
| premium cyan | #3FE6FF | gems only, never a tier [ref:roblox-look.md §2] |
| lane accent | #B3202A | carpet lane, one map hue (guess, STB #E50005 pulled 20 %) |
| sky noon | #14CCD6 -> #2B7BD9 | sky gradient horizon -> zenith (STB sampled; zenith guess) [yt:82z_cffBsJY f2] |

**Palette tokens (b) toy:** lane #C8343A, grass #58B04A, pads #43C25A, machine #7A4FB0 (guess)
[ref:_design_notes/roblox-sims.md §6]; zone hues and tier colours from [[roblox-look]] §2 pulled 10-20 %; mint road
#01C588 (sampled; draft #01BF7F) with white dashes and lime verges #A5E930 is the cleanest bright palette seen [yt:3Pv5FuHogmg f1].

**Material sets.** One master per surface family, every object an MI, colour / roughness / emissive / rim as
parameters; no `MaterialExpressionCustom` (validator rejects it) [ref:roblox-look.md §3].

| master | (a) values | (b) values |
|---|---|---|
| `M_<P>_Plastic` (creatures, eggs) | r 0.5, metallic 0, rim 0.22 | r 0.42, metallic 0, rim 0.22, StudStrength 0 [ref:roblox-look.md §3] |
| `M_<P>_PaintedMetal` (machines, frames) | r 0.45-0.6, metallic 0.8, edge wear mask | r 0.4, metallic 0.3 (guess) |
| `M_<P>_Stone` (plinths, walls) | r 0.7, baked cavity in base colour | r 0.6, flat colour + soft gradient |
| `M_<P>_Emissive` (seams, pads, screens) | intensity 2-4, one RGB channel near 0 [ref:roblox-look.md §2] | same |
| `M_<P>_Tier` (rarity layer, §3) | Time-driven pulse / galaxy / hue cycle | same |

Rim = Fresnel exponent 3.5, strength 0.22 into emissive: the bright Fortnite-like edge without an outline
[ref:roblox-look.md §3]. On Low there is little AO: bake cavity and a darker bottom gradient into base colour
[ref:_design_notes/rules.md §7].

**Lighting presets (both families, no bloom):**
- *Noon crisp* (hub default): Day Sequence fixed ~12.5 h, sun near zenith, skylight 1.5-1.7, fog 0, clouds 0.05-0.25,
  no colour grading [ref:roblox-look.md §3]; **Bloom Intensity 0 on both LumenPostProcess and NonLumenPostProcess**,
  Lens Flare Threshold max, Diffuse Color Boost < 2, Min = Max exposure brightness for a stable look [web:epic-lumen].
- *Event*: swap sky dome and floor MI only (honey, night, galaxy); sun and fog values he approved stay frozen
  [ref:owner-preferences.md §3]; zone sky switches exactly at the border.
- Sky: physical sky dome (visible in editor and on every camera for his trailers) [ref:owner-preferences.md §3]; clear
  air, no haze - GO UP's pastel haze is the counter-example [yt:l7r4SFjhb1M f3].

![[07_droid_tycoon_bays_tier_droids_q0EgfmnsDzM_f1.jpg|480]]
*(a) premium (frame has strong yellow glow, copy the material swap, not the glow): tier = whole-body material, dark hex bays with a thin white emissive edge, credit chip = HUD icon in 3D.*

---

## 2. Object specs

Player = 192 cm, grid 512 cm, polys = Epic LOD0 maxima by class [web:epic-ready]; build order library -> Fab -> own (§8).

### 2.1 Collectible creature / unit (the product)
- **Size tiers (design rule = the §3 multipliers on a 120 cm Common):** Uncommon 120, Rare 140, Epic 155, Legendary
  180, Mythic 240, Exotic 300 cm (calc). Followers 45-90 cm [yt:3Pv5FuHogmg f1] [ref:_design_notes/roblox-sims.md
  §2.5]. The leaders run larger steps - common 100-160 cm, rare 160-240, legendary 240-320, top tier 350-500 cm (est
  from STB / GOUP / FISH); use those only for a landmark creature he asks for. Footprint <= 240 x 240 cm
  (tiers 1-4), <= 400 x 400 cm (top two) (est).
- **Proportions:** head:body 1:1 mascots, 1:1.5-1:2 animals, 1:3 robots / kaiju (seen MC, STB, GOUP); eyes about 1/3
  of face width, set low, no neck for "cute" [web:baby-schema]; push one defining feature 1.5-2x (guess).
- **Silhouette:** primary shape in 3 words, <= 3 secondary shapes, one gag prop; black fill at 160 px names it and
  its facing [web:riot]; thin parts >= 4-6 cm or merged into a mass (LOD trap, guess).
- **Material / colour:** `M_<P>_Plastic`; 60 % body / 30 % accent / 10 % white-or-charcoal detail; face readable at
  10 m; body value 45-60 %, stage at least 25 points lighter or darker (guess); no mesh outline (none seen).
- **Rarity variants:** same mesh, MI swap and size step per §3 [yt:StAW64k0HIY f1] [yt:D7l36qTosiI f3].
- **Animation:** display idle bob 4 cm / 2.4 s + 10 deg turn (guess); lane walk cycle; follower float loop 1.2 s,
  1.5 m behind-left (guess). Prefer pedestal display over per-tick followers (froze clients)
  [ref:systems/pet-egg-hatch.md]. Motion via prop mover or WPO, skeletal only if he asks.
- **Label:** 3 lines name / tier / income, §6.
- **UEFN build:** own mesh (Blender, or AI base + full cleanup §8); Fortnite wildlife only if the theme fits.
- **Budget:** medium-complex small/medium, LOD0 1,200-4,000 polys; texture 1 K (512 on mobile-first maps); followers
  < 500 verts [web:epic-ready] [ref:_design_notes/rules.md §3].
- **Collision:** one box or capsule; followers none (overlap only) [web:epic-coll].

![[03_fight_tb_smooth_creature_5line_label_73jm8hPTwMs_f2.jpg|480]]
*Smooth toy creature with a readable face at distance; 5-line label = one line too many for us.*

### 2.2 Egg / pack / lucky block (the unopened reward)
- **Size:** carried 80-120 cm (0.5x player; dqBYjl6yUKk f2 shows the carried egg as a small item with a pink tether behind the runner, NOT overhead - carry style and size (verify)) [yt:dqBYjl6yUKk f2]; landmark egg 160-220 cm on a
  40 cm plinth [yt:CSGtQe1oS50 f2]; pack 150 cm standing [yt:81mLo-bpOS8 thumb]; lucky block 90-130 cm cube (est).
- **Shape:** closed round (egg) or square (block, pack) form, one bold 2-colour motif (3 spots, band, chevrons),
  a visible seam where it opens; 4-6 pre-cut shell pieces for the reveal (§4).
- **Material / colour:** lacquer r 0.35-0.45; tier colour on 60 % of the shell, white or charcoal on the rest; one
  emissive detail (spots, seam, star) at 2-4, slow pulse for Rare+ `0.6 + 0.4 sin(Time x 2)` (guess)
  [ref:roblox-look.md §3].
- **Rarity:** shell hue = tier; Epic+ metal band; Mythic+ galaxy shell. Premium maps: no crowns or candy (owner).
- **Animation:** slow spin 15 deg/s or bob 5 cm / 3 s; small wobble when affordable (guess).
- **Label:** name + price (2 lines); odds on a physical framed board 120 x 80 cm beside the stand, not a floating
  bubble [ref:_design_notes/roblox-sims.md §2.6]; locked = chain + padlock mesh.
- **Build / budget:** own mesh, 400-700 polys, < 500 verts -> single LOD; 512 texture, rarity by MI only.
- **Collision:** box; carried one = Capture Item [ref:systems/collection-sim.md §3].

![[11_bgsi_world_eggs_pedestal_CSGtQe1oS50_f2.jpg|480]]
*Landmark scale (2+ m) and one bold motif beat small detailed eggs; the faceted trees are what we do not copy.*

### 2.3 Pedestal / slot
- **Size:** 150-180 cm square or hex, 20-40 cm high; pitch 300 cm (creatures <= 240 cm), 450 cm (top tiers)
  [yt:D8FKZnvhTJ0 f2] [yt:q0EgfmnsDzM f1] (est).
- **Shape / material:** square-dominant (solid, reliable), chamfer 2-4 cm; (a) brushed metal rim + stone top, (b)
  rounded plastic; neutral stage colour so the creature owns the colour; one inset light strip 3 cm wide.
- **States:** empty = strip off, floor text "$0"; occupied = strip in the occupant's tier colour at 2.
- **Variant:** slot wall of 25-50 recessed hex sockets with lit rim when filled [yt:dbzWAawMC-o f1].
- **Build / budget:** Fortnite platform pieces + MI or own; simple medium <= 900 polys; shared 1 K trim.
- **Collision:** box.

### 2.4 Base plot, walls and gate
- **Size:** plot 12-14 m wide, floors 3 m high, one module stacked per upgrade tier, glass front with thin dark
  frames so the slots read from the lane [yt:82z_cffBsJY f2] [ref:_design_notes/roblox-sims.md §2.3].
- **Owner marker:** Player Reference device on a bevelled header (names cannot be own world text)
  [ref:fortnite-fit.md #28]; plot number as 3D letters 80 cm.
- **Gate / lock:** vertical bars 30 cm wide, 60 cm gaps, 300 cm high across the front (seen in STB: red #E5001B-like bars, gap about 2x bar width, fence behind the player so absolute width is an estimate; 30 cm is likely too thick (verify)) [yt:me4KS9lLWZA f3]; Barrier
  device + thin emissive bar mesh, red #E0343A at 2, no glow halo; lock 60 s [ref:systems/collection-sim.md §5].
- **Perimeter wall:** 4-5 m, one hue + one trim band, no texture noise [yt:82z_cffBsJY f2]; tiles on the 512 grid.
- **Build / budget:** Fortnite gallery architecture first (LevelArchitecture LOD group) [web:epic-lod]; modular
  pieces <= 2,500 polys, tiling + trim, world-aligned; collision box per tile.

### 2.5 Lane / conveyor
- **Size:** walker lane 300-400 cm (two abreast), player road 600 cm (est STB, MC); spawn gate arch 290-380 cm
  (1.5-2x player) [yt:73jm8hPTwMs f2].
- **Look:** one saturated lane colour + white edge or centre marking, neutral shoulders; STB red #E50005, MC mint
  #01C588 [yt:82z_cffBsJY f2] [yt:3Pv5FuHogmg f1]; floor chevrons white, 100 cm, every 150 cm.
- **Animation:** conveyor = panner on the stripe texture, speed matched to the prop mover [ref:roblox-look.md §3].
- **Build / budget:** Fortnite floor tiles + MI; 512 tiling stripe; floor collision.

### 2.6 Shop stall
- **Size:** 300 cm wide x 250-300 cm high, counter 100-110 cm; row of 3-6 at 400-500 cm pitch along the hub street
  [yt:82z_cffBsJY f2] [yt:Lhu0CvtcTyw f1].
- **Look:** timber posts, counter, awning; (b) two-colour stripes 40 cm with one white; (a) solid canvas in the stall
  colour with white piping - candy stripes are on his rejected list [ref:owner-preferences.md §8].
- **Title:** 3D word, letters 100-150 cm, function colour, ink outline [yt:82z_cffBsJY f2]. Vendor: Fortnite NPC or a
  cube-head figure in (b) [yt:Lhu0CvtcTyw f1].
- **Build / budget:** Fortnite market / seaside gallery props + MI; medium large <= 6,000 polys; baked cloth folds.
- **Collision:** 2-4 UCX, front open.

### 2.7 Machines (fuse, rebirth, luck, codes keypad)
- **Common rules:** 280-480 cm high (1.5-2.5x player), footprint 300-400 cm, one body hue unique in the map, dark
  trim, 1-3 emissive "active" parts, a door or pad that says where to stand, status printed on the machine
  ("2/3") [yt:JXXk9N7QaLk f2], 3D title above (seen across STB / GROW / MC / DROID).
- **Fuse:** round pod with one portal door and two glass cylinders showing the inputs [yt:uBgF9I1eL38 f2].
- **Rebirth:** a machine you stand at + a floating "REBIRTH" label; the arch is not visible in any checked frame (verify). me4KS9lLWZA f2 is a stock-photo meme frame (rejected in captions.md) that only shows a floating "CASH MULTI: x7" and floor text "COLLECT ZONE" at its edge.
- **Luck:** dial or wheel face with tier-colour segments that turns only when used [yt:dADdzJdNHw8 f1].
- **Codes keypad:** console 120 cm high, 3 x 4 physical buttons of 35 cm (default), tilted 30 deg like FISH's chest-height
  panels [yt:l5mkWn9dwrM f3] (seen: 4 panels of about 100 x 80 cm in a row on orange posts, so 35 cm is our own size, not observed); built from Buttons [ref:systems/collection-sim.md §3].
- **Animation:** the working face (LED grid, dial, door) animates on use; idle = slow material motion, working = controller loop ([[juice-and-animation]] §2); no constant particle stream.
- **Build / budget:** kitbash Fortnite industrial / sci-fi galleries + one own hero mesh; complex medium <= 4,000
  polys, 1-2 K; hand-made LOD1 / LOD2 (§7). **Collision:** 2-4 UCX, interaction side open.

![[12_grow_tb_fusion_pod_uBgF9I1eL38_f2.jpg|480]]
*Machine read: one silhouette, one door, emissive only on the active parts.*

### 2.8 Boards and signs (countdown board, leaderboard, value sign)
- **Rule:** every sign is a 3D light box: frame 10-15 cm deep, edge light strip, dark face #2A2D34, white text
  [ref:owner-preferences.md §3]; station names are extruded 3D words, never flat floating text.
- **Countdown board:** 400 x 225 cm, bottom edge at 250 cm; rows: event name (caps 35 cm), timer digits (70 cm),
  one sub-line (25 cm) (default); schedule boards seen dark with white rows [yt:82z_cffBsJY f2].
- **Leaderboard:** 3-5 Player Reference devices on a stepped podium or board, rank numeral 3D, value via the device
  [ref:hud-native.md]; never names as own text.
- **Value sign:** 150 x 80 cm plate on the base header or a short floor text; in STB "CASH MULTI: x7" is floating text and floor text reads "COLLECT ZONE" [yt:me4KS9lLWZA f2].
- **Collection wall:** 400 x 300 cm, 6 x 3 grid, missing items in greyscale, "11/171" in the title tab
  [yt:81mLo-bpOS8 thumb].
- **Build / budget:** own frame mesh <= 1,700 verts (signs medium) [web:epic-ready]; face texture UI group +
  SimpleAverage mips, 512 x 256 per sign, one atlas per sign family; live digits via a glyph-atlas material (§6).

![[13_card_tycoon_collection_wall_packs_81mLo-bpOS8_thumb.jpg|480]]
*Collection wall as a board: grid, greyscale gaps, count in the title; foil packs standing with name + price.*

### 2.9 Collect pad and floor text
- **Pad:** 150 x 100 cm, 2-4 cm proud, one per slot in front of it [yt:D8FKZnvhTJ0 f2]; emissive green (FISH
  #0EFB02 sampled) [yt:l5mkWn9dwrM f1] at 2-4; (a) green glass top with an engraved coin icon instead of a neon slab
  [ref:_design_notes/roblox-sims.md §2.2].
- **Floor text:** laid flat, "Collect" white over amount in money green, caps 35-50 cm, read from 6-8 m (est).
- **Build:** Trigger + flat mesh < 100 polys; no collision (trigger volume) [ref:systems/collection-sim.md §3].

### 2.10 Currency pickup
- = the HUD currency icon in 3D (DROID chip, CARD cash) [yt:q0EgfmnsDzM f1] [yt:81mLo-bpOS8 f2]; 40-80 cm; clusters
  of 3-8, never a fountain; spin 90 deg/s + bob 10 cm / 1.5 s (guess); emissive only on the rim; flies to the player
  in 0.4 s (guess) [ref:_design_notes/roblox-sims.md §2.8].
- **Budget:** simple small <= 400 polys, shared atlas, no own texture set; overlap collision only.

### 2.11 Boss
- **Size:** 3-5x player (580-960 cm) [yt:dqBYjl6yUKk f2]; same family as the creatures, one value step darker, one
  hazard colour (lava #FF6A13, toxic #9BE22D) (guess); triangle-dominant shapes for threat [ref:_design_notes/rules.md
  §1.3]; the arena floor changes material (rock, lava seams) so the phase reads without UI [yt:uBgF9I1eL38 f3].
- **Weak spot / budget:** one emissive zone in the hazard colour at 3; UCX <= 10 hulls, exact on hit zones; complex
  large <= 9,000 polys, 2 K, hand LODs [web:epic-ready].

### 2.12 Hazard
- Floor colour + 30 cm edge band, never fog or particles; red = "you lose something", yellow / black = "event zone"
  [yt:dqBYjl6yUKk f2] [yt:W491Na8io_g f3]; telegraph 0.8 s (guess); collision = exact hull of the danger only.

### 2.13 Decoration density
- 5-6 theme-carrying props per zone at 1.5-2x real scale, BSE improved going 725 -> 427 meshes [ref:roblox-look.md
  §1]; nothing smaller than a mailbox in play space [web:habrador]; seasonal set swaps as one group; per 10 m see §5.

### 2.14 NPC guardian
- 3-5x player, lying or sitting at the source it guards [yt:O_O3g7KTb6E f1]; sleep = 3D "ZZZ" letters (verify: not seen on the guardian in O_O3g7KTb6E f1) + translucent
  red floor disc, seen in the chase state as a huge tinted ellipse (more than 1,000 cm, est) [yt:dqBYjl6yUKk f2]; the guardian there is a green T-rex, the sleeping one a white oni-dragon [yt:O_O3g7KTb6E f1]; wake = eyes emissive on + head turn 0.5 s (guess); chase
  read on HUD ("RUN!!"), not by effects. Build: own static mesh with 2-3 moving parts on hinges (head, jaw, tail);
  complex large <= 9,000 polys; collision capsule + overlap zone.

---

## 3. The rarity ladder as visuals

Fortnite's own tiers: Common, Uncommon, Rare, Epic, Legendary, Mythic, Exotic [web:verse-rarity]; colours grey /
green / blue / purple / orange / gold / cyan [web:rarity-guides]. Hex = estimates to sample from a current client
before freezing [ref:_design_notes/rules.md §1.7]. A map's "secret" tier = Exotic slot, animated.

| tier | (a) hex | (b) hex [[roblox-look]] | emissive | rim (no outline) | mesh aura | idle | sound | size |
|---|---|---|---|---|---|---|---|---|
| Common | #B4B9C2 | #B8C0CC | 0 | 0.22 | - | bob | soft pop | x1.0 |
| Uncommon | #5DD43B | #3DDC5A | 0, tier-coloured trim | 0.22 | - | bob | pop + tick | x1.0 |
| Rare | #2E9BFF | #2F8CFF | trim 1.5, pulse 0.3 Hz | 0.25 | - | bob + turn | chime | x1.15 |
| Epic | #B14CF0 | #A64DFF | trim 2, gloss / translucent body | 0.3 | - | bob + turn | 2-note rise | x1.3 |
| Legendary | #F7931E | #FFB81C | 2.5, gold-leaf body accents | 0.3 | 4-6 shards orbit 0.2 rev/s | + slow hover | brass sting | x1.5 |
| Mythic | #FFD23A | #FF3355 | 3, galaxy scroll | 0.35 | shard ring | + hover | sting + server line | x2.0 |
| Exotic / secret | #6FF0FF + hue cycle | rainbow / galaxy | 0.25 glow / 1.0 shine | 0.35 | unique accessory | unique loop | own jingle | x2.5 |

Sources: material-swap ladder (DROID Basic / Gold / Diamond / Rainbow [yt:StAW64k0HIY f1], GOUP "Hacker" skin
[yt:l7r4SFjhb1M f2]); accepted rainbow level and "common normal, rare glowing, rarest galaxy"
[ref:roblox-look.md §1]; size steps, emissive steps and sounds (guess); auras as meshes, not particles
(verify: the ice aura in 82z f2 looks like a glowing VFX, mesh vs particle not provable from a still)
[yt:82z_cffBsJY f2]. Rules: Mythic gold and Legendary orange merge on phones, so Mythic always gets the galaxy
channel; Uncommon green must differ from money green (use #2CCE4C for money only); cyan is Exotic **or** gems, decide
per map (guess) [ref:_design_notes/rules.md §1.7]. Audio from Creative's library only [ref:roblox-look.md §3].
Mutations (Gold, Frost, Honey) are a separate MI layer on top of the tier, with one label line (§6).

![[05_goup_mutation_labels_collect_pad_l7r4SFjhb1M_f2.jpg|480]]
*Whole-skin swap as rarity: the shape stays, the material says the tier.*

![[07_ps99_golden_rainbow_variants_labels_D7l36qTosiI_f3.jpg|480]]
*One mesh, three variants (normal / Golden / Rainbow) - the cheapest collectible system there is.*

---

## 4. Reveal / hatch / unbox sequences

World-space, parked VFX Spawner + Audio Player per stand, no full-screen cutscene, no screen flash, no rays
[ref:systems/pet-egg-hatch.md]. All timings (guess) from [ref:_design_notes/roblox-sims.md §4], tune with a stopwatch.

**Egg hatch (per stand), times in s from the press:**

Compressed 2026-12-03 (round 3) to the one reveal rule of [[game-feel-rules]] §3, measured from the press to the end
of step 5: Common / Uncommon <= 1.0 s, Rare / Epic <= 1.5 s, Legendary / Mythic <= 1.5 s, 1-in-10K+ 2.5-3 s. Step 7
runs after the cap with control back. The longer first draft (Rare / Epic 2.0, Legendary 2.4, Mythic 3.0 s) is
superseded.

| step | Common / Uncommon | Rare / Epic | Legendary / Mythic | Exotic / secret (1-in-10K+) |
|---|---|---|---|---|
| 1 lift 20 cm, turn to player | 0.0-0.1 | 0.0-0.15 | 0.0-0.15 | 0.0-0.3 |
| 2 shakes (5 / 8 / 12 deg), one click each | 2 shakes to 0.35 | 3 shakes to 0.7 | 3 shakes to 0.7 + silent hold 0.2 to 0.9 | 3 shakes + 0.3 silent hold, stand light strip steps through the tiers, to 1.5 |
| 3 tier ring pulse on plinth (emissive 2-3) | - | 0.7 | 0.9 | 1.5 |
| 4 shell splits into 4-6 pieces, drop and fade 0.4 s | 0.35 | 0.7 | 0.9 | 1.5 |
| 5 creature scales 0 -> 110 -> 100 % (Legendary+ pops to 1.3x of its tier size, then settles), one 360 deg turn | 0.4-0.9 | 0.75-1.4 | 0.95-1.5 | 1.6-2.8 |
| 6 HUD Message: name in tier colour | 0.6 | 1.0 | 1.2 + server line | 2.0 + server line |
| 7 walk / fly to slot (after the cap, control back) | 1.2 | 1.8 | 2.2 | 3.4 |

Second press skips to step 6 after the first hatch of the session (guess); multi-hatch plays stands in parallel, the
highest tier last (guess). Legendary+ adds a sound sting, a server HUD line and an object-level light step (emissive 2 -> 4 for 0.5 s), never screen light. Fit to [ref:game-feel-rules.md §3, §9]: reveal lengths are the one rule of game-feel §3 (above); Rare / Epic reveal = tier 2 (sound + one emissive change + a <= 2 s name line), Legendary / Mythic = tier 3 (own stinger after a 200 ms hold, object pop, server line, still <= 1.5 s; only 1-in-10K+ gets 2.5-3 s; the walk to slot is after the cap); no particles per pickup (tier 1), so the currency flight in §2.10 stays a mesh move.

**Pack unbox:** pack tilts 15 deg (0.2 s), foil top peels (0.3 s), card rises 60 cm and flips 180 deg (0.5 s), tier
frame colour shows on the flip, card shrinks into the collection wall (0.4 s): 1.4 s total, +0.6 s hold for
Legendary+ (guess). **Lucky block:** squash 10 % (0.15 s), lid pops 40 cm, content rises and spins (0.6 s), block
fades (0.3 s): 1.1 s (guess). **Lane spawn (steal sims):** the spawn arch's light strip turns tier colour 1 s before a
Rare+ walks out; Legendary+ adds a HUD line "LEGENDARY on the lane" so the crowd forms (guess, the lane is the
reveal in SAB / STB) [yt:ZqFgDAwthUM f1].

![[10_bgsi_screen_egg_rays_rarity_vignette_J3FMWcgqyhk_f1.jpg|480]]
*What we do not copy: screen-space egg, light rays, rainbow vignette. Keep the information (tier colour), drop the light show.*

---

## 5. World composition

- **Layout:** one walled arena, hub in the middle, 6 base plots in a ring, the source (lane / eggs) visible from every
  plot [ref:systems/collection-sim.md §3]; next thing to press within ~15 m [ref:formats/brainrot_sims.md §11].
- **Spacing:** slot pitch 300 / 450 cm (§2.3); stalls 400-500 cm apart in one row [yt:Lhu0CvtcTyw f1]; plot gap
  >= 600 cm so lock bars and neighbours' slots stay readable (guess); hub street 800-1,000 cm wide (guess).
- **Sightlines:** from spawn see hub, lane and at least two bases in one view; the lane runs past every base front
  [yt:82z_cffBsJY f2]; nothing blocks the view down the map, no sky walls [ref:owner-preferences.md §3].
- **Landmark:** one per map, 10-15 m (5-8x player), visible from every plot and in the thumbnail (guess) - a giant
  creature statue, the egg stand or the fuse machine [yt:fswgiiV8Za4 f1].
- **Density per 10 m of path edge:** 1 functional object (stall, machine, board), <= 2 decoration props, 1 floor
  guide (arrow or text) (guess, from 5-6 props per zone [ref:roblox-look.md §1]). Inside a base the creatures are the
  decoration: no props between slots.
- **Light / sky:** §1 presets; hub always noon; events swap sky + floor only [yt:-Ry293HcVCU f1].
- **The thumbnail view the leaders frame:** eye-height or slightly high camera along the lane, hero creature at a
  third with its label, own base glass front behind, 3D titles mid-ground, cyan sky in the top third
  [yt:82z_cffBsJY f2] [yt:l7r4SFjhb1M f3]. Epic format 1920 x 1080 (16:9), about 15 % top and bottom kept clear,
  must show the island [web:epic-thumb]; he wants real stills of the map [ref:owner-preferences.md §3].

![[01_stb_lane_stalls_titles_82z_cffBsJY_f2.jpg|480]]
*The genre's composition in one frame: lane, base front, stalls in a row, function-coloured 3D titles, noon sky.*

![[02_stb_base_slots_collect_pads_D8FKZnvhTJ0_f2.jpg|480]]
*Inside a base: neutral floor, slot + pad pairs, short labels. The confetti and sparks are the part we drop.*

---

## 6. Labels and world text in Fortnite

- **What renders reliably:** (1) extruded 3D letter meshes (titles, numbers that never change); (2) textured quads /
  light boxes with UI-group textures + SimpleAverage mips (signs) [ref:_design_notes/rules.md §5]; (3) a glyph-atlas
  material for live digits (BSE, wall clocks) [ref:fortnite-fit.md]; (4) Player Reference for names; (5) HUD Message
  for transient lines [ref:hud-native.md]. **Billboard device:** documented by Epic, but hidden / misplaced in his
  BSE build - test one in a client before relying on it [ref:roblox-look.md §3].
- **Label stack (creature, egg, slot):** max **4 lines**, default 3: name (white) / tier word (tier colour) / income
  ($ per s, money green or yellow) / optional price or mutation [yt:73jm8hPTwMs f2] [yt:ZqFgDAwthUM f1]. Heavy
  rounded or condensed sans, never monospace [ref:owner-preferences.md §8]; ink #101018 outline about 10 % of cap
  height, no drop shadow (seen); 30-50 cm above the head; constant world size; fade beyond 25-30 m (guess) so a full
  base is not a text wall [yt:L14gA3vhm5s f3].
- **Size at distance:** cap height >= distance / 50 for phone-safe reading, >= distance / 100 on PC (guess: 12 px
  caps at about 22 px per degree on 1080p, doubled for phones). So label caps 22-30 cm read to 11-15 m on phones,
  titles 100-150 cm to 50-75 m. Floor text is foreshortened about 4x at 7 m from eye height: caps >= distance / 15,
  i.e. 35-50 cm for 6-8 m (guess, matches [yt:D8FKZnvhTJ0 f2]).
- **Colours by meaning:** money green, gems cyan, timer red only under 60 s, tier in tier colour; one colour per
  meaning across the whole map (seen in all leaders).

---

## 7. Performance and Low settings

| object | Epic class (mapping guess) | LOD0 polys [web:epic-ready] | texture | LOD rule |
|---|---|---|---|---|
| pickup, coin, gem | simple small | <= 400 | shared atlas | single LOD |
| egg / pack / block | simple-medium small | 400-700 | 512 | single LOD |
| pedestal / pad | simple medium | <= 900 | trim 1 K | single LOD |
| creature (display) | medium-complex small/medium | 1,200-4,000 | 1 K (512 mobile) | hand LOD1/2 |
| machine | complex medium | <= 4,000 | 1-2 K | hand LOD1/2 |
| stall | medium large | <= 6,000 | 2 K or trims | hand LOD1/2 |
| boss / guardian | complex large | <= 9,000 | 2 K | hand LOD1/2 |
| modular wall / plot piece | simple large | <= 2,500 | tiling + trim | LevelArchitecture |
| sign / board | signs medium | <= 1,700 verts | UI group 512 x 256 | single LOD |

- **Island:** publish budget 300 MiB cooked; project > 256 MB blocks deploy [web:epic-mem] [web:epic-fab]; target
  <= 60 unique hero meshes, <= 40 texture sets, rarity by MI only (guess); <= ~30 animated actors near a player
  (guess) [ref:systems/collection-sim.md §4].
- **The Low trap:** Epic defaults Min LOD Low 2 / Medium 2, so phones, Switch and low-memory PCs see the 25 % LOD even
  at 1 m [web:epic-lod]; thin rings, panels and signs collapse into shards. Rule: design < 500 verts and clear the
  override, or hand-author LOD1 (50 %) / LOD2 (25 %) that keep silhouette, openings and UV borders; never an LOD1 that
  closes a window [ref:_design_notes/rules.md §4]. Check every hero object with Ctrl+N (Nanite fallback) and on Low.
- **Textures:** power of two, <= 2 K, 512 on mobile where possible, mips on (No Mipmaps fails validation), > 1 K must
  stream [web:epic-tex] [web:epic-mobile]; World group for surfaces, UI group only for text (always resident).
  Packing R spec / G metal / B rough / A emissive mask [web:epic-ready].
- **Materials:** one section per mesh where possible, little translucency [web:epic-mobile]; emissive > 1 enters HDR
  [web:ue-emissive] - so emissive 2-4 needs bloom 0 to stay halo-free.
- **Effects:** VFX Spawner and Audio Player pre-placed ("parked") per stand, triggered, never spawned at runtime
  (0.3 s server hitch) [ref:systems/collection-sim.md §3]; motion by material (WPO, panner, Time) costs no server.

---

## 8. Pipelines

1. **Fortnite library first:** Content Browser > Fortnite > Galleries / Prefabs, restyled with our MIs where
   `bAllowCustomMaterial` allows [web:epic-fab] [ref:roblox-look.md §3]; only Epic assets made available in UEFN
   (rule 1.7.1). Real pieces beat primitive stand-ins [ref:owner-preferences.md §3].
2. **Fab:** "UEFN" format = referenced, auto-updating, but no LOD / collision control; "UEFN Source" = editable,
   frozen [web:epic-fab]; Personal licence up to USD 100 k; CC BY needs credit in the Creator Portal.
3. **Kitbash + Blender:** merge static clusters to one mesh / material, still one primary shape [web:epic-mobile];
   Blender metric, apply transforms, pivot at ground centre (hinge for moving parts), bevels >= 0.5 cm, texel about
   1,024 px/m, UCX_ collision in the FBX [web:epic-model]; test the forward axis with a blockout once (Epic's page
   contradicts itself) [ref:_design_notes/rules.md §2]. Run the LOD / Min-LOD / texture-group fix after every import.
4. **AI generation (base mesh only):** fit for creatures in a display pose, statues, rocks; poor for modular pieces,
   thin parts, text. Input = one object, front or 3/4 orthographic-looking view, flat neutral background, even light,
   no text, family style, hex palette. Cleanup: scale + pivot -> retopo to the §7 budget -> UVs -> bake -> repaint
   albedo into 2-4 colour zones, remove baked light -> split moving parts -> hand LODs -> UCX -> MIs -> Low check
   [web:ai-cleanup]. **Paid plans only** (Meshy / Tripo free tiers are CC BY or unclear) [web:meshy-tripo]; **no
   Hunyuan3D** (licence territory excludes the EU, he works from Germany) [web:hunyuan]; keep the ToS version per asset;
   no look-alikes of brainrot memes or Fortnite IP [ref:roblox-look.md §0].

**Naming and folders** (default, Epic patterns [web:epic-ready]): `SM_<Map>_<Type>_<Name>_<Var>` (Var two digits),
`MI_<Map>_<Name>_<Tier>`, `M_<Map>_<Master>`, `T_<Map>_<Name>_<D|N|ORM|E>`, `UCX_SM_..._01`. Folders
`/<Map>/Meshes/<Type>/`, `/<Map>/Materials/Masters/`, `/<Map>/Materials/Instances/<Tier>/`, `/<Map>/Textures/World/`,
`/<Map>/Textures/UI/`, `/<Map>/Source/` (FBX, Blender, prompt + licence note). Types: Creature, Egg, Slot, Base, Lane,
Stall, Machine, Sign, Pad, Pickup, Boss, Hazard, Deco, NPC.

---

## 9. The art brief / spec pack template

One block per object; the owner or a generator gets the block plus the named reference frames. Fill every field;
"n/a" is allowed, an empty field is not.

```
OBJECT:        <name>            TYPE: creature|egg|slot|base|lane|stall|machine|sign|pad|pickup|boss|hazard|deco|npc
FAMILY:        (a) Fortnite-native premium | (b) bright toy        (one per map, line 1 of every brief)
PURPOSE:       what the player reads in 0.5 s ("this is Legendary", "collect here")
REFERENCES:    2 "do" frames + 1 "don't" frame (tags from object-design.md)
VIEWS:         front, side, back, top orthographic + 3/4 hero + in-context next to a 192 cm player
SCALE:         height __ cm (= __ x player), footprint __ x __ cm, pitch __ cm, 512 grid: yes/no
SHAPES:        primary (3 words) / secondary (<= 3) / tertiary (count) ; circle|square|triangle dominant
SILHOUETTE:    one defining feature pushed 1.5-2x: __ ; passes black fill at 160 px
PALETTE:       body #____ 60 % / accent #____ 30 % / detail #____ 10 % ; value band body __ %, stage __ %
MATERIALS:     master + MI params (colour, roughness 0.4-0.7, metallic, rim 0.22, emissive parts + 2-4)
RARITY:        tier -> hex / emissive / rim / aura mesh / size factor (table, section 3) ; mutation layers
ANIMATION:     idle (type, period s, amplitude) ; use animation ; moving parts + hinge pivots ; no particles
LABEL:         lines (<= 4) + colour per line, cap __ cm, offset __ cm, fade __ m ; 3D title text if any
BUDGET:        Epic class -> LOD0 polys __ ; verts < 500 yes/no ; LOD1 __ / LOD2 __ (hand-made)
TEXTURES:      maps + sizes (POT, <= 2 K, 512 mobile), packing R spec G metal B rough A emissive, group World|UI
COLLISION:     none(overlap) | box | capsule | UCX x __ (<= 10) ; interaction side
FILES:         SM_<Map>_<Type>_<Name>_<Var>.fbx ; T_<Map>_<Name>_D/N/ORM/E.png ; MI_<Map>_<Name>_<Tier>
SOURCE:        Fortnite asset path | Fab listing + licence | Blender | AI tool + paid plan + date (no Hunyuan3D)
ACCEPTANCE:    160 px shrink reads type + tier ; greyscale separates from ground ; Low + Epic client at 10 m and
               30 m eye height: no shards, no mush ; memory delta noted ; owner reference frame side by side
NOT ALLOWED:   bloom halo, particle cloud, haze, flat sign, primitive stand-in, monospace text, photo texture,
               outline post effect, copied IP, studs (unless family b and asked)
```

**Filled example - "Lantern Snail" in 6 tiers + its pedestal (family a; numbers (default) unless tagged).**

```
OBJECT:        Lantern Snail     TYPE: creature            FAMILY: (a) Fortnite-native premium
PURPOSE:       "a cute earner; its shell lantern tells the tier"
REFERENCES:    do [yt:q0EgfmnsDzM f1] (material = tier), [yt:73jm8hPTwMs f2] (face at distance);
               don't [yt:J3FMWcgqyhk f1] (rays, vignette)
SCALE:         Common 130 cm high, footprint 160 x 90 cm, pitch 300 cm (sizes x tier factor below)
SHAPES:        primary "round shell, soft foot" ; secondary: head dome, two eye stalks (6 cm thick), lantern
               window in the shell ; tertiary: 3 shell ridges (normal map) ; circle-dominant
SILHOUETTE:    lantern window pushed to 40 % of shell width ; black fill reads "snail" + facing at 160 px
PALETTE:       body #8FB7A0 sage 60 % / shell #E9E6DF bone 30 % / eyes + mouth #101018 10 % ; body value 55 %
MATERIALS:     M_P_Plastic: body r 0.5 ; shell r 0.45 ; lantern glass = M_P_Tier emissive in tier colour ; rim 0.22
ANIMATION:     idle bob 4 cm / 2.4 s, eye stalks sway 8 deg / 1.8 s (hinge at stalk base) ; hatch pop per section 4
LABEL:         3 lines: "Lantern Snail" white / tier word in tier colour / "$12/s" money green ; caps 24 cm,
               40 cm above shell, fade 25 m
BUDGET:        medium small -> LOD0 1,800 polys ; LOD1 900, LOD2 450 hand-made, eye stalks kept in all LODs
TEXTURES:      T_Snail_D 1024, T_Snail_N 1024, T_Snail_ORM 512, T_Snail_E mask 512 ; group World
COLLISION:     capsule r 50 cm, h 130 cm
FILES:         SM_Glow_Creature_LanternSnail_01.fbx ; MI_Glow_LanternSnail_<Tier>
SOURCE:        Blender (AI base allowed on a paid plan, then full cleanup per section 8)

TIER        lantern / shell                         body             emissive  rim   aura mesh            size
Common      lantern off, bone shell                 sage #8FB7A0     0         0.22  -                    x1.0 (130 cm)
Uncommon    lantern #5DD43B glass, green trim ring  sage             0         0.22  -                    x1.0
Rare        lantern #2E9BFF, pulse 0.3 Hz           sage             1.5       0.25  -                    x1.15 (150 cm)
Epic        lantern #B14CF0, translucent shell      sage, gloss r .3 2         0.3   -                    x1.3 (170 cm)
Legendary   lantern #F7931E, gold-leaf shell ridges deep teal        2.5       0.3   5 amber shards 0.2 rev/s x1.5 (195 cm)
Mythic      galaxy-scroll shell, #FFD23A lantern    midnight #1F2440 3         0.35  shard ring           x2.0 (260 cm)

OBJECT:        Snail Pedestal    TYPE: slot                FAMILY: (a)
SCALE:         170 x 170 cm, 30 cm high, chamfer 3 cm ; pitch 300 cm (450 cm when Mythic is placed)
SHAPES:        square slab, brushed-metal rim 8 cm, stone top inset 1 cm, light strip 3 cm on the front edge
PALETTE:       rim #2A2D34, top #A3ACBB ; strip = occupant tier colour at emissive 2, off when empty
LABEL:         none (creature carries it) ; floor text on the pad in front: "Collect" / amount, caps 40 cm
BUDGET:        simple medium, 320 polys (< 500 verts: single LOD, Min LOD override cleared) ; trim 1 K shared
COLLISION:     box ; collect pad 150 x 100 cm in front = Trigger, no collision
FILES:         SM_Glow_Slot_Pedestal_01.fbx ; MI_Glow_Pedestal_Strip_<Tier>
```

---

## 10. Do / don't - the leaders vs the no-return islands

| do (leaders) | frame | don't (no-return or clutter; 4 islands = correlation, not proof) | frame |
|---|---|---|---|
| world label on every owned object, 3-4 lines | [yt:73jm8hPTwMs f2] | no world labels, income only in a 4-currency HUD | [yt:gSCldJ-injE f3] |
| own base visible from where you stand, glass front | [yt:82z_cffBsJY f2] | Battle Royale terrain, no base, no lane | [yt:WioxkBaUeJo f3] |
| tier on the object: material swap, size | [yt:q0EgfmnsDzM f1] | rarity only as text or a menu | [yt:gSCldJ-injE f3] |
| saturated object on a neutral stage | [yt:3Pv5FuHogmg f1] | muted pastel everything, nothing pops | [yt:96xwrzIA_lA thumb] |
| collect pad + floor text per slot | [yt:D8FKZnvhTJ0 f2] | native health bars and minimap left on | [yt:gSCldJ-injE f1] |
| one machine silhouette, emissive on active parts | [yt:uBgF9I1eL38 f2] | confetti, sparks, aura particle clouds | [yt:L14gA3vhm5s f3] |
| 3D titles in function colours | [yt:82z_cffBsJY f2] | hazy pastel sky, haze over the map | [yt:l7r4SFjhb1M f3] |
| clear noon sky, short shadows | [yt:3Pv5FuHogmg f1] | screen rays, vignette, flash at hatch | [yt:J3FMWcgqyhk f1] |
| stars / veins as tier on resources (stars are on his rejected list [ref:owner-preferences.md §3]: use veins / pips, not stars) | [yt:eaL1WMk6ZxU f2] | 20+ unit labels on screen | [yt:0bO0Q_Nmjyk f1] |
| smooth bevelled toy shapes next to Fortnite heroes | [yt:2nQ132xXkLM f2] | voxel / stud creatures crowding a realistic avatar | [yt:dWKgZ3UxJos f1] |

![[14_LOSER_pet_shop_tycoon_display_gSCldJ-injE_f3.jpg|480]]
*No-return look: no world labels, rarity not visible, native bars left on (2-year-old version of the island).*

---

## 11. Open points

1. **Rarity ladder (decided 2026-12-03, round 3):** family (a) = Fortnite's ladder (Legendary orange, Mythic gold +
   galaxy); family (b) [[roblox-look]] = Legendary gold, Mythic red (the Roblox convention); [[systems/collection-sim]]
   §5 now points here. Still open: sample the hexes from a client.
2. **All timings and the cap-height rule** (§4, §6) are guesses: pull storyboards of [yt:82z_cffBsJY],
   [yt:3Pv5FuHogmg], [yt:q0EgfmnsDzM], time one hatch and read one label at 10 / 20 / 30 m on a phone.
3. **Billboard text in game:** test one Billboard device on a client; until then text = meshes, light boxes, glyph atlas.
4. **Low settings:** does the cleared Min-LOD override ever block publishing (validator)? Does bloom 0 break other post
   effects on Low (UE4-era report)? Check in the next publish log and on a Low client [ref:_design_notes/rules.md §11].
5. **Premium awning and painted 2D cards** (CARD style) in a premium map: show him two variants side by side.
6. **Lantern Snail** is an illustrative original; real creatures come from his theme, never from brainrot memes.

---

## Verification (skeptic, 2026-12-03)

**Verdict: usable, with corrections applied in place (7 wrong or unbacked claims fixed, 5 marked (verify)).**

- **Frames opened (17):** fortnite-sims picks 01, 02, 03, 05, 06, 07, 09, 11, 12, 13, 14; roblox-sims picks 10, 11;
  me4KS9lLWZA f2 / f3, JXXk9N7QaLk f2, l5mkWn9dwrM f1, dqBYjl6yUKk f2. Hex values re-sampled with PIL.
- **Confirmed:** STB lane #E40004 (draft #E50005), base floor #A1A9B8 (#A3ACBB), noon horizon #11D8DA (#14CCD6),
  FISH pad #05F700 (draft #0EFB02, same family), lime verge #A6E82C; FIGHT 5-line label order and colours; collection
  wall 6 x 3 grid, greyscale gaps, "11/171", upright foil packs; GROW pod (portal door, pink and green cylinders);
  machine status "2/3" printed on the machine (JXXk9N7QaLk f2); loser frame (no world labels, native bars, minimap);
  Droid tier = whole-body material and dark hex bays with thin white edge; BGSI egg 3 spots and rays / vignette frame.
- **Fixed:** credit gold (chip is orange-gold #D09014-#DB890B, not #F5D021); MC road #01C588; rebirth "arch +
  floor text CASH MULTI" (frame is a rejected stock-photo meme, CASH MULTI is floating text, floor text is COLLECT
  ZONE, no arch seen); carried egg "overhead" (not seen); guardian red disc is the chase state, T-rex there; keypad
  button size is our own (FISH panels are about 100 x 80 cm); stars as tier conflict with owner list.
- **Marked (verify):** gate bar width, ZZZ letters on the guardian, mesh vs particle auras, carried egg size,
  rebirth arch. Pad colour: STB f2 pads read pale mint (#97FD86-#B2FF9F), FISH neon, so "neon green" varies by island.
- **Frame hygiene:** "do" frames 01, 05, 06, 07 also contain glow, sparks or smoke; they back shapes, materials and
  layouts only, never the effects (stated per caption).
- **Web (3 URLs fetched):** epic-ready (poly table and texture rules match), epic-lod (Min LOD Low 2 / Medium 2 /
  High 1 / Epic 1, 50 / 25 %, validator at 500 verts: match; note the page gives these as an example, not as stated
  "defaults"), epic-mem (300 MiB publish budget: match; the 256 MB project limit is NOT on that page, it rests on
  epic-fab w19, not re-fetched: keep (verify)).
- **Owner and game-feel fit:** no bloom, no blur, no particle clutter, signs as 3D light boxes, no primitive
  stand-ins: consistent. Stripes only in family (b) and awning solid in (a): consistent. Game-feel §9 tiers fit after
  the note added in §4. HUD budget: world labels are not HUD; 4 lines and 25-30 m fade keep a full base readable, but
  cap visible labels near 12 per view (guess) so the "20+ unit labels" don't case is not reproduced.
- **Not checked:** the 3 frames of 82z / ZqFgDAwthUM storyboards cited for label counts, timings (all guesses, as
  the file says), Hunyuan and Meshy licence pages.
