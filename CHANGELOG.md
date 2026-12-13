# Changelog

Kaiju City was started on 25 November 2021 and finished on 13 December 2026. It was built by Jamie alone until August 2026 (the `before-claude` tag, `68dc4e1`), then from 31 October 2026 by Jamie with Claude Code. Version numbers were assigned afterwards, from the commit history, following [Semantic Versioning](https://semver.org/) as it applies to a game:

- **Major**: a change in what the game *is*: a rebuilt engine, a new way to play, a new frame around everything.
- **Minor**: new features, levels, scenes or systems.
- **Patch**: fixes, tuning and polish (folded into the minor versions here: most days held all three).

Each version lists its date range and the commits that make it up (short hashes: `git show <hash>`). The playtest lists behind the November and December versions are in [docs/DONE.md](docs/DONE.md); what was taken off the list unbuilt is under [Considered but not built](#considered-but-not-built).

---

## [Unreleased]

### Fixed
- The avatar select's hover added another pair of mouse listeners on every redraw, and none were ever removed. Each avatar now gets one pair, removed when the element goes (`src/Utils/utils.jsx`).

### Changed
- Jamie's notes and verdicts from `/music` are no longer shipped in the built game: a build step keeps only each theme's picked style (`vite.config.ts`).

## [3.6.0] – 2026-12-12 – 2026-12-13 · Release polish

### Added
- The controls card: Jamie's keyboard pictures on the main monitor, held after the first arrival (powers 1-3) and before the final fight (powers 1-0), with key labels, hover-to-grow and a Confirm button; desktop only (`a866f1e`, `ad9cd05`).
- The phone trailer linked in the README beside the desktop one (`03ff77f`).
- Trailer music; downed recruits lie naturally at the choice (`bd3cffd`).

### Changed
- Dev tools kept but left out of the build (the tuner and press panels gated at their call sites, dev-only pictures removed from the output: 71 MB to 58 MB); READMEs explain each tool (`1bfa94f`).

### Removed
- Unused pictures, an old refactor doc and the balance results (`1bfa94f`).

## [3.5.0] – 2026-12-08 – 2026-12-11 · Playthroughs and performance

### Added
- Radio call lines about deaths: recruits lost, the player or the teammate down (`6b0647d`, `69e6c81`).
- Report Issue: from desktop Pause and the touch menu, sent through a Netlify function with a daily limit (`11f7970`).
- The before/after video linked in the README (`76b685c`).

### Changed
- Fight performance: faster path searches, and busy fights think less often (`1be2b86`).
- The board refactor: pieces, bodies and Kaiju deaths redraw only when they change; scene layers likewise (`1af02bd`, `2d3af68`).

### Fixed
- Playthrough bugs Misc9-14: the zoom-out hold, the end title shown alone, and more (`9618be9`).
- Touch playthroughs T1-T20: the end tap, the ticker re-showing, the final-turn cutscene, no red hurt flash on entering a scene (`7c32fa0`, `1654d6b`, `a744dff`).
- Playthroughs U2-U8 and U10: hit flashes clear, the final-turn cutscene (`e0df966`).
- Phone: Play with no saved campaign starts a New Game (`f839513`).

## [3.4.0] – 2026-12-05 – 2026-12-07 · Phone and iPad

### Added
- iPad playtest 1, I1-I18 (`70c2d74`).
- Fights on touch get the desktop's camera, eased for touch (M38, `0b56e8c`).
- The MIT license, the final README with the live site linked, and the in-game credits' last pass (`406fa6e`, `24e5df6`, `1459a22`).
- Every address opens the game on Netlify (`/game`, `/settings`, multiplayer join links) (`13b9a2f`).
- Recruited and Terminated music, Jamie's picks from five takes each (`79f9c8f`, `295c259`, `23f03f5`).

### Changed
- Every in-game PNG compressed (`39fa1fc`).
- Playtest 50: Stompy on screen for his Lab hello, and follow-ups (`13cb9a0`, `1c5a783`).

### Fixed
- Mobile playtests 2-7: camera stutter, the Sewer 2 crash, the color vat delay, HUD over progress codes, fight slowdowns, the save cleared once the game is beaten (`a32b035`, `0367169`, `a37f47f`, `efc404c`, `5fe766b`, `28c9d77`, `416644a`, `87c1c0c`, `39467f1`, `6cf669a`).

### Removed
- Old unused source files and pictures (`8b00304`, `253965b`).

## [3.3.0] – 2026-12-01 – 2026-12-04 · Saves, names and music

### Added
- Saves: one versioned browser entry; Continue / New Game, progress codes after each milestone, Reset (`d139dd0`, `5defb0f`).
- Character names: Brett, Kate, Spike, Zora, Summer… (`4cf35a8`).
- Rewritten bios (`d601ca8`).
- Recorded Kaiju roars, voices in the vat, and the Kaiju's death as crackling fire (`29cfe52`, `6d4df42`, `08bdfde`, `4fa6897`).
- Noir and cyber music styles; the `/music` mixer (`7b7ebf2`, `f10906b`, `beedd04`).
- New themes for the teammate, the Mermaid (a saloon piano) and the Aquarium battle (Saloon showdown) (`beab576`, `bbd9f99`, `b4caa52`).
- The landing opens as an iris from the logo (`25dea49`, `5defb0f`).
- HUDs lift from an anti-grav field (`b91ae76`).
- The monitor's edge from Jamie's mock-up: speakers as tabs (`df02c10`).

### Changed
- Music as one world: every theme pulled toward the approved ones (`ffd7c95`).
- The final battle's and Lab escape's music, faster and fuller (`b20d555`, `fc0c079`, `0d1886c`).
- Monitor mock-ups, phases 1 and 2: the room-lit casing, content under the casing (`fbe7773`, `97e3b1a`, `5e80a83`).
- Unlock codes for Multiplayer only (`4f65662`).

### Fixed
- Playtests 46-49 (`d83dc61`, `2bdb255`, `de48b54`, `dab7a9c`, `4f65662`).

## [3.2.0] – 2026-11-28 · Mobile

### Added
- Touch mode: the touch HUD, four screen-size presets, "Tap to start" (`0d92c67`, `8498fae`, `16d02a0`).
- 80s synthwave, a third style for all 18 themes (`e590c0b`).
- Daytime map walks (`9747d6e`).

### Fixed
- Playtests 42-45: the siren out of the map walk, the team kept in the camera's shot, the allies' leash, touch speed (`61a7d4e`, `9abd6a3`, `b8bedf0`, `b239a61`, `0cc5fd7`–`f9ef663`).

## [3.1.0] – 2026-11-24 – 2026-11-26 · Bios, apartment and sound

### Added
- Avatar bios and a bio editor; the Lab monitor (`6516fcb`).
- The apartment scene: the relit room the landing zooms through (`7837c39`, `1b0f732`).
- The tab icon tool, `/icon` (`3dc5384`).
- Music and sound effects: 94 code-made sounds, the Sound (dev) panel, volumes per scene, the Quit flow (`eaa034d`, `451855b`, `f33eac4`).

## [3.0.0] – 2026-11-19 – 2026-11-21 · Multiplayer

### Added
- Single Player or Multiplayer after PLAY (`d77b677`).
- A PeerJS link: host a room code or join one; the host's game mirrored to the guest (`a3a76a5`, `58b81e1`, `0edf1ee`, `f810055`).
- Match setup: match type, battleground, team size (`a62941f`, `9a27838`, `25a6e41`).
- Peninsula defense, both players on one side (`3905cae`, `a0fea40`).
- Co-op Campaign: the host plays the campaign, the guest fights beside them; Recruit or Terminate is a vote; sparring is host against guest; each player's own Lab (`45f5e08`, `ec51b09`, `1a6aeff`, `2467214`).

### Fixed
- Multiplayer playtests 1-4: join links, ragdolls and cameras on the guest's screen, team colors, Teleport flight (`9a30a15`–`46f98a0`, `e28be2f`, `3db72d5`, `9b511ee`, `5bc5a82`).
- A duplicate component that broke the build (`dd82f0d`).

## [2.1.0] – 2026-11-18 – 2026-11-19 · The landing scene

### Added
- The Peninsula behind the logo, from Jamie's drawing, in eight rounds (`36aca8a`–`3ff2b65`).
- The landing tuner (`?tune`) (`0754b84`).
- Traffic on the roads, helicopters, twinkling stars, the bridges' suspensions, the moon's craters (`84a1d1d`, `5e5ba02`, `37dc8e3`, `340d5ca`, `f963644`).
- The Kaiju in the water and the buoy's flash (`82721d2`).
- The landing intro: dark, then the neon "Kaiju" turning on (`c708ae4`, `51f7ea0`).

## [2.0.0] – 2026-11-14 – 2026-11-18 · The monitor

The game moved inside a physical monitor in a lab, and every screen around the fights was redone.

### Added
- The ability picker redesigned: the avatar on black, the open powers around it, jagged traces (`2522d37`, `b77ee1e`).
- The monitor as a thing in the world, with hinged side units and a console (`4aa25ba`, `1c5d42b`, `6706863`).
- Stompy, the side monitor's tamagotchi (`8e457c2`, `5e5f2c0`).
- The class battle preview, on the game's own engine (`20ffac3`).
- The landing's zoom through Jamie's apartment pictures (`3f7909b`, `5ce62c0`).
- The HUD rebuild: one spec, HUDs as drones that fly in, malfunction and fall, wires to the casing (`00e3262`, `394c508`, `f72ad08`, `7ab85bb`).
- The dialogue panel as a hologram (`9ba1120`).
- The monitor's boot over falling 1s and 0s; the Lab lights coming on tube by tube (`040bec6`, `40bbe9b`).
- Two loaders: the splash loads the landing, then the game (`75cdaca`, `39f99e9`).
- The Lab's window onto the Peninsula (`bc215bf`).

### Changed
- Jointed ragdolls (`9eead1d`).
- The monitor's dead glass darker than its lit glass (`e74b56b`).

### Fixed
- Playtests 25-36 (`473170c`–`b3996f8`, `1028b8a`–`bd62223`).

## [1.4.0] – 2026-11-10 – 2026-11-12 · Objectives and training

### Added
- Objectives for each section (`c380258`).
- Recruit training on a battleground visit, and sparring with the teammate (`0c0c750`, `0ea6b5b`, `9d6e503`).
- Status indicators over the pieces' heads (`cebfe36`).
- The landing's "[Press any key]" and a new avatar choice (`dc5698c`).
- The logo Kaiju's ember breath (`2f2bdc3`).
- The character select's doodads, on a quick, uneven title-sequence beat (`aed9027`–`7088f12`).

### Changed
- "Punk Girl" is now "Ghost Girl" (`c380258`).
- The dialogue panel reworked (`58379d5`).

### Fixed
- Playtests 17-24 (`be5e3cf`–`d630c6e`).

## [1.3.0] – 2026-11-05 – 2026-11-06 · Bosses

### Added
- The Rooftop ghost boss, in phases, with rings of ghosts (`3437c93`, `30179ff`).
- The Aquarium fight: the Mermaid's Stop!!! scream, the flood (`747e5c2`, `14d92c5`, `929a7a3`).
- The final battle, first with a giant teammate Kaiju (`f1baad6`, `ac69fdb`), then without (`b224b61`).
- The radar map on the Agent's radio calls (`02ffc41`).
- Walking through a portal (`9d745b3`).
- Phase ghosts, sea creatures and water as tile statuses (`f31a803`).

### Fixed
- Playtests 13-16 (`271d6be`, `7471ec2`, `77b8e6f`, `a75aabb`).

## [1.2.0] – 2026-11-05 · Dialogue and classes

### Added
- Every line in one dialogue file, and the `/dialogue` viewer and editor (`6d59861`, `c1941a8`, `b783101`, `14633c3`).
- The class review tool (`/classes`) and a class name for every combo (`6c64279`, `cfd19f2`–`b9ea2a5`, `d5c4609`).
- Four Agents with fixed kits (`e5af18b`).
- Train hits throw pieces as ragdolls (`a53a193`).
- The casing's pixel-art siren (`ffb3959`).

### Changed
- The Charm power's element renamed Wink (`7719dc7`).
- Water out of the ability picker until the Aquarium (`7faa100`, `49a84ed`).

## [1.1.0] – 2026-11-03 – 2026-11-04 · Ragdolls and the dialogue log

### Added
- Ragdolls, recruit calls, the Shield and Water reworks, keys-only play (`b7eae43`).
- New passives, a TV border, a controls overlay (`55f6b8c`).
- Trained NPC models (`686963c`, `6dda9d9`, `f867fc5`, `267e81f`).
- The dialogue log (`37361a4`).
- Damage numbers and the purple +1 Kaiju count (`a84681d`).

## [1.0.0] – 2026-10-31 – 2026-11-01 · The campaign

The first version built with Claude Code: the 2026 refactor finished and the game turned into a story campaign.

### Added
- The refactored engine, new levels, a camera and the in-game level editor (`9372d1f`, `0002162`).
- NPCs, the Agent's speech bubble, train warnings (`f815807`).
- The Lab levels, side-level rivals, the Agents' Lab fight (`c9b2670`, `c3b8eb4`).
- The campaign flow (`592aed3`).
- Radio conversations, fight intros, the Recruit choice and win screens (`8734aea`, `0c12451`).
- The headless balance runner (`8db6e86`).

## [0.5.0] – 2026-06-13 – 2026-08-15 · The engine refactor

### Changed
- The GameManager split into delegate classes; flyweight ability and status data (`01d4d11`–`cfa8cd9`).
- TypeScript brought in alongside the JavaScript; the first unit tests (`3e6061a`, `f2ddf2b`, `68dc4e1`, tagged `before-claude`).

## [0.4.0] – 2026-04-28 – 2026-06-05 · The revival

### Added
- A match progress counter, a splash screen, a warning before the Kaiju spews fire, the Kaiju's death sprite (`3506de8`, `aa823fd`, `0eb7a42`, `6fbab02`).
- The avatar select, the Settings screen and a difficulty setting (`5f3c0e4`, `bde31b2`).
- An SVG logo with an animated Kaiju (`6bb3ed5`, `f29ebc3`).
- WASD and arrow keys (`a631da6`).
- The in-game UI overlay; temporary passives on cooldowns; the home base tile and the hologram grid (`2eca1d9`, `8b5b942`, `2ee6e3d`).

### Fixed
- Teammate pathing, powers shooting twice, players triggering each other's abilities (`103d264`, `9e805b7`, `a3069ef`).

## [0.3.0] – 2023-04-08 – 2023-08-06 · Routes

### Added
- A map, page routes, the Kaiju count and win conditions (`9e117a1`, `f0719eb`, `5dc7270`).

## [0.2.0] – 2022-01-01 – 2022-03-05 · First playable

### Added
- Passives and class descriptions; the class picker (`10b740e`, `ef64f9b`, `be81dc3`).
- A tutorial and a home screen (`993c3ae`, `44e67c0`).
- A replay modal with win and lose (`5da287d`, `616b8e4`).
- Heal, damage and teleport pop-up text (`8da625c`).
- A procedural cityscape, a navbar and logo, a sprite sheet, the map, a credits screen (`79da020`, `f7cad4e`, `1a65408`, `4eda842`, `ddf6be6`).
- The first deploy, on Heroku (`4da94c4`–`db0f71e`).

## [0.1.0] – 2021-11-25 – 2021-12-31 · The board

### Added
- The first commit: character classes and a hex game board (`6da701c`, `8d424ad`, `da0790c`).
- Mana pools and wells, a single event tick (`884ed3a`, `c09dd43`, `6224402`).
- Tile statuses and tile abilities, power movement, passive icons (`fbce6d2`, `abcdc3d`, `0217bca`, `4b8dc37`).
- WASD movement, power pick-ups, AI shooting powers (`28e64ae`, `24e977a`, `de55957`).
- Kaiju enemies, their fire breath and health bar; a teammate (`ccce045`, `7c7eee6`, `dc45760`, `025086b`).

---

## Considered but not built

Taken off the backlog unbuilt (most of them by Jamie on 2026-12-07; details in [docs/DONE.md](docs/DONE.md#shelved-not-built)):

- **A giant teammate Kaiju in the final battle**: built in 1.3.0, then replaced by the radar radio's final battle the same day.
- **The trained NPC AI** as the default opponents: models were trained (1.1.0) but left off.
- **Ghost Girl's ghostly comeback.**
- **A settings and ability editor**, and editor links.
- **A chunkier monitor stand and border**; the ability picker's yellow circuit background.
- **Refreshed dialogue viewer summaries.**
- **At most three active per team** (M53): the other recruits waiting their turn.
- **A photorealistic landing page.**
- **The player's hand and drink**: a hand on the desk that sips coffee, blocking part of the view.
- **The window monitor match**: the little monitor in the landing's window picture matched to the game's.

### Known issues
- Report Issue is waiting on its Netlify setup.
- From the 2026-12-13 review, not fixed: a few untracked timers can fire after their scene ends (the multiplayer countdown, the recruit cards); Continue doesn't check that the saved section still exists; multiplayer trusts the shape of the other player's messages.
