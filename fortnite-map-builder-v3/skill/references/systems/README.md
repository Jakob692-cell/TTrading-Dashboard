# System blueprints - index

> **Read when:** after gates 1-3 have picked the game type: open the blueprint of that type and build from it. Every
> blueprint has the same sections (0 does it retain, 1 system map, 2 save data, 3 devices, 4 Verse modules, 5 start
> numbers, 6 first 10 minutes, 7 screen, 8 build order and tests, 9 money, 10 the one new word, 11 open points) and
> links [[systems/collection-sim]] where a system is the same. Research 2026-11-30 to 2026-12-03, each file checked by
> a second agent (section "Verification" at the end). Numbers: Epic API 23-29 Nov 2026.

**The finding across all sim types:** the verb (throw, mine, fish, climb, grow, hatch, roll, train, fight) is only the
entry ticket. Every sim type that keeps players on Fortnite puts that verb in front of the same skeleton: a base that
stores and shows the collection and earns per second, other players in reach, clocks at three horizons, a weekly
show and content every few days. Without it the same verb sits at D1 5-15 % and about 1.2 sessions a day.

## Simulators

| Type | Blueprint | Retains on Fortnite? (D1 >= 30 % and >= 1.8 sessions/day) | Proof at scale |
|---|---|---|---|
| Steal / collect | [[systems/collection-sim]] | yes - the reference skeleton | STEAL THE BRAINROT 58/48, 3.98 sessions; GO UP 59/54, 6.15 |
| Grow / garden / farm | [[systems/grow-farm]] | only on the skeleton; a bare garden no | GROW THE BRAINROT 66/66, 3.80 (grows creatures, not vegetables) |
| Pet / egg hatching | [[systems/pet-egg-hatch]] | yes, when pets keep working (earn, boost, fuse, index) | MONSTER COLLECTION 63/50, 2.80; Steal An Egg 46/32 |
| RNG / roll | [[systems/rng-roll]] | not as pure RNG (102 "rng" titles, 1 above 100/day); yes as the source of a collection | MONSTER COLLECTION dice |
| Training / +1 stat | [[systems/training-plus1]] | no as its own game (0 of 44 "+1" islands pass); yes as the key to a collection | GO UP (jump stat), Steal An Egg (treadmill) |
| Throw / launch / distance | [[systems/throw-launch-distance]] | no on its own; closest Kick a Lucky Rot 29/18 with a base behind the kick | - |
| Climb / height | [[systems/climb-height-sim]] | yes with the skeleton | GO UP FOR BRAINROTS 59/54, 6.15 |
| Mine / dig / break | [[systems/mine-dig-break]] | yes with a base or deep tycoon; BREAK THE MOUNTAIN 13/2 without | Miner Tycoon 2 58/42; MINE FOR BRAINROTS 49/31 |
| Fishing / catching | [[systems/fishing-catch]] | only when the catch earns in a base | FISH FOR BRAINROTS 45/13, 3.14 (small) |
| Idle / factory / merge | [[systems/idle-factory]] | only in the collection form | Star Wars Droid Tycoon 59/41; STEAL THE OIL TYCOON 49/41 |
| Collect and fight | [[systems/battle-collect]] | yes when the fight sits in the skeleton | Fight The Brainrot 61/47, 3.64 |
| Plot tycoon / build a X | [[systems/tycoon]] | buy-pad tycoons no (median 17.5/3); with a shared rare source, value sign and clocks yes | Star Wars Droid Tycoon; BUILD A HOUSE 44/25 |
| Job / shop / clean | [[systems/job-shop-sim]] | no (16 islands, median 12/2) - event mode or a skin on the skeleton | - |
| Survive N nights / waves | [[systems/survival-days]] | no as a run (99 Nights ports D1 3-12) - only as an event or with a base | - |
| Merge / fuse | [[systems/merge-sim]] | no as "merge a X" alone (SUPER MERGE A NUKE falls from D1 68 to 25 in a week); yes as a sink in the skeleton | Star Wars Droid Tycoon (fuse 3); MONSTER COLLECTION fusion |
| Escape the hazard (tsunami / lava / wave) | [[systems/escape-hazard]] | yes, but only one island: the hazard replaces the source of a collection sim | ESCAPE TSUNAMI FOR THE BRAINROTS 44/33, 2.87 (2,539/day) |
| Fighter / power / anime sim | [[systems/fighter-power-sim]] | no as "train power -> zone boss"; yes when fighters earn in a base | Fight The Brainrot 61/47, 3.64; MONSTER COLLECTION 63/50 |
| Pet care / adopt / trade | [[systems/pet-care-trade]] | no as an Adopt-Me town; yes as care + levels on pets in the skeleton | GROW THE BRAINROT 66/66; PETS VS BRAINROTS 66/59 (small) |
| Speed / race upgrade | [[systems/speed-race-sim]] | no as a race or "+1 speed"; yes as the key of how far you get before a clock | ESCAPE TSUNAMI FOR THE BRAINROTS; Steal An Egg |
| Grow bigger / size | [[systems/size-grow-sim]] | no (and Fortnite cannot scale the avatar); yes when the thing that grows is owned and earns | GROW THE BRAINROT 66/66, 3.80 |
| Zoo / aquarium / museum | [[systems/zoo-aquarium-display]] | no as a tycoon (zoo words pull nobody); yes as the display base of a creature collection | STEAL THE DINO 49/39, 3.06; MONSTER COLLECTION |
| Slap / push / knockback | [[systems/slap-push-sim]] | rounds no (D1 5-24); a saved glove collection yes (niche); slap as claim verb in a base yes | SLAP FIGHTS 39/29, 2.53; Fight The Brainrot 61/47 |
| Dress-up / fashion show | [[systems/dress-up-style-sim]] | no as a show (median 24/8, 1.48 sessions) - event mode or outfits as a collection | - |

## Systems every sim needs

| System | Blueprint |
|---|---|
| Economy maths: currencies, price / income / payback curves, rarity tables, rebirth, big numbers, balancing | [[systems/sim-economy]] |
| UI and menus without a mouse cursor (controller, mobile, step-on stalls, bumper bars) | [[systems/sim-ui-no-cursor]] |
| Live ops: clocks, events, the weekly show on every server, codes, update rhythm | [[systems/sim-live-ops]] |
| Profile, save data (4 maps x 256 KB), migrations, offline earnings, daily stamps | [[systems/sim-progression-save]] |
| Money inside Epic's rules | [[systems/sim-monetization]] |

## Other formats (bonus)

| Type | Blueprint |
|---|---|
| Social hubs: hangouts, party hubs, roleplay towns | [[systems/social-hub]] |
| Party rounds, arcade, roguelike escapes, event modes | [[systems/party-arcade]] |
