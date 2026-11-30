# Roblox / simulator look ("overstimulating brainrot style") in UEFN

Use this when the owner asks for the classic Roblox simulator look (Steal-a-Brainrot-style, pet/egg/
tycoon simulators): loud, saturated, plastic, everything glowing or bouncing a little, big chunky UI.
It is an **opt-in style**: for every other map the defaults in `owner-preferences.md` (premium,
no candy colours) stay. Lessons from the owner's own Roblox-style port "Break and Steal an Egg"
(project `s6tealegganbrainrot`, `BSE_Source`) are folded in below and marked [BSE].

## 0. Legal line first
- **Genre style yes, a specific game no.** In Oct 2025 the makers of Steal a Brainrot sued the creator
  of the Fortnite island "Stealing Brainrots" for copying UI elements, in-game objects, artwork, level
  design, animations and overall aesthetics; the island was disabled. A bright plastic simulator look is
  a genre; one game's HUD layout, icons, characters, board designs and map layout are its expression.
  Design your own layout, own UI art, own characters; take only general conventions from this file.
- The Italian-brainrot meme characters: an officially licensed Fortnite "Steal The Brainrot" island
  exists - treat the characters as not free to use; invent original creatures.
- No "Roblox" (name, logo, the Roblox stud as brand mark) in title, description, thumbnail or island.
  Generic studded plastic texture is fine; no Roblox UI icons or default avatars.
- Paid "brainrot UI packs" (BuiltByBit etc.) are sold for Roblox under their own licences; don't use
  them unless the owner bought one whose licence covers other platforms.

## 1. What makes the look (checklist)
1. **Colour**: fully saturated hues at high brightness, one hue per zone/area, white or light grey as the
   neutral, near-black only for outlines. No muddy mid-tones, no realistic textures.
2. **Material**: smooth plastic - roughness 0.35-0.5, metallic 0, no grime. Optional studs on floors/
   blocks [BSE: owner said "nur die Texturen haben diesen Roblox-Pin-Look" - shapes stay nice, the stud
   pattern lives in the texture]. Neon accents (emissive) for pads, rarity, buttons.
3. **Shapes**: chunky, simple, slightly bevelled, 1.5-2x real scale for props; but not voxel stairs
   [BSE: recipe/voxel shapes were judged ugly; follow real screenshots, cleaner than the source].
4. **Light**: bright noon, soft short shadows, strong sky light, no fog, no dark corners.
5. **Motion everywhere, small**: bobbing/spinning collectibles, pulsing glow, scrolling conveyor
   textures, rainbow cycling for the top tier, number pop-ups. Many small moving things, not one huge one.
6. **Signage**: big bold words over everything (SHOP, REBIRTH, +$/s, zone names), outlined, 3D or
   light-box plates; floor arrows/rings to guide.
7. **UI**: chunky rounded buttons, thick dark outline, vertical gradient, drop shadow, icon + number,
   huge abbreviated numbers (1.5K, 2.3M, 4.1B), currency always visible, bottom bar. In Fortnite there is no free
   cursor during play: put menus on hotbar slots, Fortnite's key-hint list and step-on stations, not a clickable
   side button column (1 of 6 Fortnite sim leaders has one, with a key glyph per stack: `hud-budget.md` (d)).
8. **Rarity ladder** visible on everything (colour + glow level).

### Owner's limits even in this style [BSE, feedback-bse-look]
- "Overstimulating" = saturation, signs, small motion and UI density - **not** bloom, haze, blur or
  particle fog. He rejected strong ambient particles, bloom on the rainbow (0.25 glow / 1.0 shine is the
  accepted level), painted rainbows in the sky, sky walls hiding the map, zone switches before the border.
- Surface glow (time-driven emissive) is welcome: "bei Rainbow wirklich Rainbow", galaxy textures on
  the rarest tier. Tier rule he confirmed: common normal, rare glowing, rarest galaxy/rainbow.
- Lighting values he called perfect stay untouched; change skies, not the sun/fog, when asked for "more".
- Declutter: v10 of BSE went from 725 to 427 meshes on "too much"; 5-6 props per zone, empty fields read
  better than stuffed ones.
- He makes the UI and sign artwork himself from spec packs (see §4); procedural canvas art read as "flach".

## 2. Palette (own convention, adjust per map)
| Use | Hex |
|---|---|
| Common | `#B8C0CC` grey |
| Uncommon | `#3DDC5A` green |
| Rare | `#2F8CFF` blue |
| Epic | `#A64DFF` purple |
| Legendary | `#FFB81C` gold |
| Mythic | `#FF3355` red |
| Secret / top | animated rainbow (hue cycle) or galaxy |
| Money / positive | `#4CFF4C` green, outline `#0B3D0B` |
| Gems / premium | `#3FE6FF` cyan |
| Outline / text stroke | `#101018` |
| Zone hues | red `#FF4040`, orange `#FF9A1F`, yellow `#FFE234`, lime `#9BFF3A`, cyan `#29E3FF`, blue `#3B6BFF`, pink `#FF4FD8` |
Emissive colours: keep one channel near 0 and intensity 2-4, otherwise they burn to white under
Fortnite's tonemapper (`devices-and-assets.md`).

## 3. UEFN recipes
**Master material `M_<P>_Plastic`** (build with `MaterialToolset_*`, no Custom node - UEFN validation
rejects `MaterialExpressionCustom` [BSE]): parameters `Color` (vector), `Roughness` (0.42), `Emissive`
(scalar, multiplies Color), `StudStrength` (0..1), `RimStrength` (0.22). Graph: BaseColor = Color x
lerp(1, StudShade, StudStrength); Normal = lerp(flat, StudNormal, StudStrength); Emissive = Color x
Emissive + Fresnel(exponent 3.5) x RimStrength x (Color x 0.5 + 0.5) [BSE `mcp/mat_rim.py`: Fortnite-like
bright silhouette edge]. World-aligned or UV-tiled stud textures, one stud per 50 cm feels right.
One material instance per palette colour; switch colours per actor with override materials (props need
`bAllowCustomMaterial`, see `devices-and-assets.md`).
- **Stud textures**: `python -I scripts/stud_tex.py <out_dir> 256 T_<P>_Stud` writes a tileable normal map
  (`...N.png`) + shade map (`...S.png`), pure Python. Import with `TextureToolset_ImportFile`; normal map as normal compression; world
  textures must stream; clear the LODBias 2 import default.
- **Reference implementation** [BSE]: `BSE_Source\mcp\mat_studtex.py` (stud material without Custom node,
  If-node pin names "A > B" ...) and `mat_rim.py` - they hard-code the BSE mount
  (`/0289404a-.../BSE/Materials`) and the older `execute_tool` names; port, don't run as is.
- **Rainbow / cycling**: Emissive colour = (0.5 + 0.5 sin(T), 0.5 + 0.5 sin(T + 2.09), 0.5 + 0.5 sin(T +
  4.19)) with T = Time x speed (0.5-1.5), times 2-3. Galaxy: panning noise/star texture + slow hue cycle.
  Time-driven materials cost nothing on the server.
- **Pulse glow**: Emissive x (0.6 + 0.4 sin(Time x 4)).
- **Conveyor / treadmill**: panner on the stripe texture, speed matched to the prop mover.
- **Bobbing / spinning pickups**: prop mover / Verse `MoveTo` loops, or material World Position Offset
  (sin(Time) on Z) for purely visual bob (no collision change).
- **Light**: Day Sequence device fixed ~12.5 h, sun near zenith, skylight 1.5-1.7, fog 0, clouds .05-.25,
  sky gradient light blue to deep blue, no colour grading (the FFA v3 values in
  `OG_Source\arena\ARENA_NOTES.md` are a good start). Post Process devices "Crazy"/"NeonParty"/
  "HappyPlace" were tried in BSE: whole map neon, stacks turned black - don't.
- **World text**: in BSE billboard text did not render or sat in the wrong place in game; Epic's Billboard page
  documents in-game text, so test one billboard in a client before relying on it either way. Until then signs are
  geometry or textured quads (`devices-and-assets.md`: world text section, BSE glyph/sprite pipeline).
- **Meshes**: Fortnite's own glossy pieces work as base (Obstacle Course tiles, `CP_L_Primitive_*`,
  primitive props) with plastic MIs; own chunky meshes via OBJ/FBX import - fix the Low/Medium LOD trap
  after every import (`devices-and-assets.md`) or boxy meshes turn to spikes on clients [BSE].
- **Audio**: cheerful loop + pop/coin/cash SFX from Creative's own audio (only Creative audio validates).

## 4. UI in this style
- Fonts (free, check the licence file in the download): **Luckiest Guy** (Apache 2.0) for headings and
  numbers, **Fredoka** / **Lilita One** / **Titan One** (SIL OFL, Google Fonts) for labels. Import as
  font assets or bake into the owner's images.
- Button anatomy: rounded rect (radius ~25 % of height), fill = vertical gradient (top +15 % lighter,
  bottom -15 % darker), inner top highlight strip, 6-10 px dark outline, 4-6 px drop shadow, icon left,
  label centred in Luckiest Guy with its own outline. Hover/press = scale 1.05 / 0.95.
- Layout conventions of the genre: currency top-left/centre with icon, side column of round menu buttons
  (Shop, Pets, Rebirth, Index), bottom action bar, small toasts for gains. Make it your own arrangement.
- Big numbers: abbreviate (K, M, B, T, Qa, Qi); colour the number by meaning (green money, cyan gems).
- Process: the owner generates the art. Deliver a **spec pack** - per image: file name, pixel size,
  transparency, tinted at runtime or not (then white/grey only), exact baked text or "no text", where it
  sits (annotated layout map), reference frames. Pattern: `BSE_Source\ui\pack_ui.py prep|build`, zip
  <= 30 MiB for Remote Control. Import his returns with the BSE `import_ui.py` pattern. Verse UI facts:
  `verse-gotchas.md` (canvas layering, centring maths, texture blocks).
- Kenney's CC0 UI Pack is a fine placeholder kit until his art arrives.

## 5. Free resources (licences checked 2026-11-28; re-check the licence file on download)
| Resource | What | Licence |
|---|---|---|
| kenney.nl/assets/ui-pack | buttons, panels, sliders, colourful | CC0 |
| kenney.nl/assets/prototype-textures | grid/prototype textures, 6 colours | CC0 |
| kenney.nl (other packs: icons, particles, fonts) | many game kits | CC0 (per pack) |
| fonts.google.com: Luckiest Guy | chunky cartoon display font | Apache 2.0 |
| fonts.google.com: Fredoka, Lilita One, Titan One | rounded bold fonts | SIL OFL |
| game-icons.net | thousands of icons (white on transparent works for tinting) | CC BY 3.0 - attribution needed |
| ambientcg.com, polyhaven.com | PBR textures / HDRIs | CC0 (mostly realistic - use for noise/masks) |
| quaternius.com | low-poly stylised models | CC0 |
| fab.com (filter Free + "stylized"/"toon") | packs, some list UEFN format | per listing; confirm UEFN compatibility |
| nesoqq.itch.io/generic-cartoon-ui-kit-v1 | "Cartoon Game UI Assets", PNG + PSD, closest to the simulator look | said to be CC0 - confirm the licence file |
| jamiecross.itch.io/graphical-user-interface-graphics-kit-free | GUI graphics kit, SVG/EPS/PNG | CC0 (confirm) |
| Creative device: Post Process, Day Sequence | in-engine | Epic |

**Roblox UI kits don't transfer**: most "free simulator UI kits" (rblx-essentials Studded UI, BuiltByBit,
ryvion) are Roblox Studio `.rbxm` files with Roblox asset IDs and Roblox-only licences - not usable in UEFN.
Only kits that ship PNG/PSD/SVG with a CC0/permissive licence count. Layout and UX conventions for shops,
payouts and onboarding: `simulator-design.md`.
Local copies (when downloaded): `C:\Users\roesl\UEFN_Library\free_assets\`.

## 6. Build order for a Roblox-look map
1. Palette + zone hues fixed in the spec; tier ladder defined.
2. Master plastic material + stud textures + MIs per colour (one script, rerunnable).
3. Blockout with Fortnite pieces in those MIs; light set once (Day Sequence) and frozen.
4. Motion layer (glow pulse, rainbow tier, bobbing pickups, conveyors).
5. Signs/world text + floor guides.
6. UI spec pack to the owner; Kenney placeholders meanwhile; import his art.
7. Client stills from player eye height; compare with the owner's reference frames side by side;
   remove clutter before adding more.
