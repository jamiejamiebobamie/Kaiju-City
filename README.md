# <img src="public/icon-192.png" alt="" width="44" height="44" align="center"> Kaiju City

**A story-driven, tactics-action game for the browser, played on a 90s monitor in a pixel-art apartment.**

**[▶ Play it in your browser](https://kaiju-city.netlify.app/)** (desktop or phone)

Designed, written and directed by Jamie McCrory, and programmed by Jamie with Claude Code as a pair programmer.

![The landing: Kaiju City at night, two Kaiju roaring purple fire over the Peninsula](docs/readme/landing.jpg)

**[▶ Watch the trailer](https://youtu.be/XGx5dFL_vUk)** (1:02, desktop)<!-- · **[▶ Watch the phone trailer](MOBILE-TRAILER-URL)** (1:02, vertical): add once the mobile trailer is up -->

**[▶ Watch: before and after Claude Code](https://youtu.be/0g7wBV7FJL8)** (2:31): the game as Jamie built it alone, then as it is now.

**Contents:** [The game](#the-game) · [Features](#features) · [A tour of the campaign](#a-tour-of-the-campaign) · [The tools behind it](#the-tools-behind-it) · [How it's built](#how-its-built) · [Run it](#run-it) · [Before AI, after AI](#before-ai-after-ai) · [Credits](#credits)

---

## The game

Kaiju are coming ashore on the peninsula of Kaiju City, and a government man called Agent Smith needs soldiers to hold the line. You play Brett or Kate, with the other as your teammate, taking orders from this mysterious Agent Smith.

After every fight, pieces of the dead Kaiju scatter the city. Anyone who touches a part is changed forever. First, a punk named Spike, waiting on a subway platform, then Zora, a goth girl on a rooftop cemetery, finally Summer, an aquarium worker who plays a mermaid in the kids show. You fight each of them, and then must decide whether to **recruit** or **terminate** them, to gain their Kaiju power. Recruits join your team, but can perish during a fight.

Finally, your winding path leads you to Agent Smith's Lab, and to what the Kaiju really are...

![A Kaiju fight on the Peninsula, in motion: powers on the hex tiles, the team's HUDs beside the monitor](docs/readme/fight.webp)

![The start screen on the monitor, in the apartment](docs/readme/start-screen.jpg)

## Features

### A computer inside a computer
The game opens on a city skyline, then zooms through a window into a small apartment. Everything after that plays on **an old CRT monitor** on a desk, which boots, flickers and switches off when it's time to go. The room around it has a life of its own: a clock blinking 12:00, steam from a coffee mug, a flickering black light. A side monitor and console, drone-like HUDs and a holographic display all make an appearance when they're needed. The game's camera looks around the apartment scene, following the player's mouse.

![Choosing your character on the monitor, with the side screen's bio](docs/readme/avatar-select.jpg)

### 11 powers, 165 classes
Pick 3 of 11 powers. Each has an active ability that places a tile status onto the hex board when triggered, and a passive ability that kicks in when the active power is on cooldown. Each unique combination of 3 powers (165 combinations in all) has an associated class name and description that provide a sci-fi "flavoring" to your choice of abilities.

Powers leave **statuses on the hex tiles**: fire, ice, water, poison ivy, ghosts, shields, portals. Statuses interact and take each other over, heal or hurt a player, or teleport them across the board, so fights play out differently every time.

![The power picker, the side screen showing Wildfire's active and passive](docs/readme/power-picker.jpg)

### A campaign told through radio calls, scenes and choices
The campaign spans 19 sections:
- 4 peninsula battles against waves of Kaiju that approach from the seas.
- 3 walking scenes on the Street, in the Agent's Lab and in the Sewers.
- 3 daytime and 1 nighttime map walk between mission locations.
- 3 recruit battles, each ending in a choice.
- 3 training battles with your recruits.
- 2 final battles: one against the Agent and the last with yourself!

The story is conveyed in a holographic dialogue panel beside the monitor, over radio calls with the Agent, and in speech bubbles during scenes.

![A radio call from Agent Smith over the radar](docs/readme/radio-call.jpg)

### Phased boss fights
- **The Rooftop:** Zora screams and teleports the team, while a ring of ghosts closes in!
- **The Aquarium:** Summer's scream shatters the aquarium's tanks. Water floods the floor, while sea creatures swim out to attack the player.
- **The Lab:** Agent Smith and his clones drop from the catwalk above.

### A team with minds of their own
Your teammate and recruits fight on their own. Enemies, recruits and Kaiju all run on an AI with roles, aggression and tactics, and the game shows when someone is tracking you. An experimental reinforcement-learning model for the NPCs, trained in Python on the game's own rules, is in the code but shelved; the game plays with the rule-based AI.

### Multiplayer with no server
Play co-op through the campaign, or versus on the battlegrounds you've unlocked. One player shares a join link, and the two browsers connect peer to peer.

### Music and sound made in code
Every music theme and about 90 sound effects are synthesized in the browser with the Web Audio API, with no audio files. Each theme was written in five styles (8-bit, synth, 80s synthwave, noir film score and cyber), compared side by side, and the best style was kept for each place in the game. A handful of recordings (Kaiju roars, screams, an alarm) come from freesound.org.

### Saves, progress codes and unlock codes
Continue where you left off. Each milestone shows a progress code you can enter to pick up from there. Beating the game shows an unlock code that opens multiplayer extras. Unlocks are also saved in local storage for easy access for later sessions.

### Desktop and phone
On a phone, the game has its own layout: a touch HUD and joystick, the dialogue in a side panel, and a camera that follows the player.

<p><img src="docs/readme/compare-desktop-labeled.jpg" width="44.2%" alt="A Peninsula Kaiju fight on desktop: the monitor in the apartment, the team's HUDs beside it"> <img src="docs/readme/compare-phone-labeled.jpg" width="53.8%" alt="The same fight on a phone: the touch HUD, joystick and power buttons"></p>


## A tour of the campaign

| | |
|---|---|
| ![A Kaiju fight on the Peninsula, at night](docs/readme/peninsula-fight.jpg) **The Peninsula.** Kaiju waves come from the bay and ocean. The count to beat is on the monitor's display. | ![The Street, with hazmat workers and a Kaiju part](docs/readme/street.jpg) **The Street.** A walking scene with Agent Smith, his hazmat crew, and radioactive, severed Kaiju parts! |
| ![The map walk across the Peninsula](docs/readme/map-walk.jpg) **Map walks.** The team walks the map from one site to the next. | ![Spike meets the Kaiju eye in the Subway](docs/readme/subway-intro.jpg) **The Subway.** Spike finds a Kaiju eye on the platform. |
| ![The Subway fight, with trains through the station](docs/readme/subway-fight.jpg) **Trains.** Trains run through the fight, and they hit hard. | ![Recruit or terminate Spike](docs/readme/recruit-choice.jpg) **The choice.** Recruit or terminate. Your choice determines how your power grows. |
| ![Zora on the Rooftop cemetery](docs/readme/rooftop-intro.jpg) **The Rooftop.** Zora hears the dead Kaiju's roar. | ![The Rooftop pulled out wide: a ring of ghosts round the team on the roof, Zora on the crane building](docs/readme/rooftop-ghosts.jpg) **Ghost rings.** Zora screams, and a ring of ghosts closes in on the team. |
| ![Summer at the Aquarium](docs/readme/aquarium-intro.jpg) **The Aquarium.** "I'm a mermaid!!" | ![The flooded Aquarium fight](docs/readme/aquarium-flood.jpg) **The flood.** The tanks break, and the sea comes out. |
| ![The walking Lab](docs/readme/lab-walk.jpg) **The Lab.** Change powers, change radiation-glow color, read Agent Smith's computer. | ![The Sewers](docs/readme/sewers.jpg) **The Sewers.** The story's low point, and the way back. |
| ![The Lab fight against Agent Smith's clones](docs/readme/lab-fight.jpg) **The Lab fight.** Agent Smith and his clones. | ![The final battle on the Peninsula](docs/readme/final-battle.jpg) **The final battle.** No spoilers. |

### In motion

| The Aquarium floods | The final battle |
|---|---|
| ![The Aquarium after the tanks break: water on the floor, sea creatures swimming out](docs/readme/flood.webp) | ![The final battle on the Peninsula](docs/readme/final.webp) |

---

## The tools behind it

Much of the work was building tools, so the game could be tuned by eye and by ear instead of by numbers in code. They run only in the dev server (`npm run dev`) and aren't part of the built game.

| Tool | What it solved |
|---|---|
| **Dialogue viewer** (`/dialogue`) | Shows the whole story in play order, with every line editable in place, tags, and a line-by-line approve or revert for each polish pass. Writing and editing happen in one place instead of across dozens of level files. |
| **Music review** (`/music`) | Plays every theme in every style side by side, each with a verdict. The style each theme uses in the game is picked here. |
| **Sound review** (`/sounds`) | Plays every sound effect, synthesized or recorded, with Approve, Redo (with a note) or Cut. Verdicts save to a file the game reads. |
| **Class review** (`/classes`) | Goes through all 165 power combinations, naming each from suggested names, with progress saved. |
| **Level editor** (`/level-editor`) | Lines the hex grid up over a level's art, paints walkable tiles, stairs and portals, and saves straight into the game's files. |
| **Apartment mock-up** (`/apartment`) | Lays out the room behind the monitor by hand from cut-out parts, with screen shapes, zoom and camera tried live. Its layout guided the relit room art. |
| **Landing tuner** (`/?tune`) | Gives a slider to every piece of the landing scene (the Kaiju, its fire, the moon, the lights, the zoom) and copies the values out to the code. |
| **Icon tool** (`/icon`) | Frames the Kaiju for the browser tab and app icons, with previews at every size. |
| **In-game dev panels** | Jump to any level, skip scenes and unlock everything. Tune the monitor's proportions and each sound's volume per scene, live. |
| **Device preview and Place HUD** | Shows the phone or tablet layout on a PC (`?device=phone`). On a real phone, Place HUD moves and sizes each touch HUD group for that screen. |
| **Image scripts** (`scripts/*.py`) | Python and Pillow scripts that cut sprites and parts out of generated art, composite relit scenes, extend art past its edges, and build icon sets. |
| **Headless screenshot and profiling runs** | Scripts that drive Microsoft Edge over the DevTools protocol to check every screen before and after a change, and to profile frame times with the CPU throttled to a phone's speed. They found a music stall on phones and verified its fix. They also took the pictures in this README. |
| **Asset manifest** (`scripts/assetManifest.mjs`) | Lists every picture and sound for the loaders before each dev or build run, so nothing pops in mid-game. |

| | | |
|---|---|---|
| ![The dialogue viewer](docs/readme/tool-dialogue.jpg) Dialogue viewer | ![The music review](docs/readme/tool-music.jpg) Music review | ![The sound review](docs/readme/tool-sounds.jpg) Sound review |
| ![The class review](docs/readme/tool-classes.jpg) Class review | ![The apartment mock-up tool](docs/readme/tool-apartment.jpg) Apartment mock-up | ![The landing tuner](docs/readme/tool-tuner.jpg) Landing tuner |

---

## How it's built

### Tech stack

| | |
|---|---|
| **UI and game** | React 19, TypeScript and JavaScript, styled-components, valtio |
| **Rendering** | DOM and CSS for the monitor, HUDs, room and characters; Canvas for the hex tiles, statuses, effects and the radar |
| **Audio** | Web Audio API: a small synth and effects engine for the music and sound effects, with a shared reverb |
| **Multiplayer** | PeerJS (WebRTC), joined by link |
| **NPC learning** | Python, Gymnasium and Stable-Baselines3 (MaskablePPO), training against the game's own rules through a Node bridge; exported to ONNX and run with ONNX Runtime Web |
| **Build and tests** | Vite, Vitest (621 tests), the TypeScript compiler |
| **Tooling** | Node scripts driving headless Microsoft Edge over the DevTools protocol; Python and Pillow for image work; libimagequant and oxipng for picture compression |

### Engineering notes
- **One layout for every window.** The game is laid out in container units (`cqw`) inside a 16:9 safe area, so it scales from a phone to an ultrawide monitor without breakpoints.
- **Game logic apart from React.** A `GameManager` and board classes run the rules, the AI and the timers. React only draws their state, which keeps the rules unit-testable.
- **Data-driven levels.** Each level is a config (its art, hex grid, phases, scene pieces, rival and story beats) plus a tile file saved by the level editor.
- **Performance on phones.** Problems are profiled before they're fixed. In one case, a 3-second reverb was rebuilt every time a music theme started, which cost about 140 ms on the main thread with the CPU throttled. Sharing one reverb took the worst stall from 747 ms to 188 ms. All 179 in-game pictures were compressed from 42.7 MB to 14.1 MB at the same pixel sizes.
- **Tested.** 621 unit tests cover the rules, the campaign, saves and codes, music cues, the AI and the training environment.

### How it was made
Jamie started Kaiju City in 2021 and built the first versions solo: a top-down hex board, simple AI and AI-generated art. From August 2026, Jamie kept building it with Claude Code (Anthropic) as a pair programmer. Jamie set the design, the story, the art direction and every priority, and ran more than 60 playtests across desktop, phone and multiplayer. Each playtest's notes became the next list of work. Claude wrote most of the new code to Jamie's direction and built the tools above along the way.

---

## Run it

To play, open **[kaiju-city.netlify.app](https://kaiju-city.netlify.app/)**. To run it yourself:

1. Install [Node.js](https://nodejs.org/) (npm comes with it).
2. Clone the repo, then in its folder run:
   ```
   npm install
   npm run dev
   ```
3. Open the address it prints (http://localhost:5173).

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Builds the production version into `build/` |
| `npm run phone` | Builds and serves the game on your network, to play on a phone or tablet on the same Wi-Fi |
| `npm test` | Runs the tests (Vitest) |
| `npm run typecheck` | Type-checks the project |

## Before AI, after AI

**[▶ The before/after video on YouTube](https://youtu.be/0g7wBV7FJL8)**: the game Jamie built alone (2026-12-10 recording), then the game today, on desktop and phone.

The game as it was before AI-assisted development is kept under two tags:
- [`before-claude-master`](https://github.com/jamiejamiebobamie/Kaiju-City/tree/before-claude-master) (2026-06-05, [commit 2f0d0ee](https://github.com/jamiejamiebobamie/Kaiju-City/commit/2f0d0ee6d16af7889ed7161c7d055852df5827c9)): the last playable version Jamie built alone.
- [`before-claude`](https://github.com/jamiejamiebobamie/Kaiju-City/tree/before-claude) (2026-08-15, [commit 68dc4e1](https://github.com/jamiejamiebobamie/Kaiju-City/commit/68dc4e12542fed6bc0fa48539e4bb88f34ef94b8)): Jamie's last commit before working with Claude, partway through a refactor.

## Credits

**Created by** Jamie McCrory: game design, story, direction and programming.
**Programming, music and sound design** with Claude Code (Anthropic).

**Art**
- Peninsula map art: Ash ([ae1996 on Fiverr](https://www.fiverr.com/ae1996)).
- Sprite sheets and level art: made with Google Gemini (Nano Banana), edited for the game.
- Sea creature icons: Lorc and Delapouite, from [game-icons.net](https://game-icons.net), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- Icons: [Font Awesome Free](https://fontawesome.com) by Fonticons, Inc. (icons under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), font under the [SIL OFL 1.1](https://openfontlicense.org)).

**Fonts**
- Early GameBoy by LDEJRuff, made on FontStruct, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Green Fuz by Ray Larabie (Larabie Fonts): "Kaiju" in the landing's logo.
- [Metro](https://www.dafont.com/metro-2.font) by Jovanny Lemonad with Alexey Maslov, a free (libre) font: "City" in the landing's logo.

**Sound effects** come from [freesound.org](https://freesound.org), trimmed and edited for the game (cut and levelled, and some filtered or pitched).

Under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/):
- [Monster 2](https://freesound.org/people/Sea%20Fury/sounds/48673/) by Sea Fury: a Kaiju's roar.
- [Female Scared Scream](https://freesound.org/people/AlbertTrepat/sounds/222531/) by AlbertTrepat: Summer's scream.

Under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/):
- [UIAlert_Glassy Tonal Alert Signal 1_EM](https://freesound.org/people/newlocknew/sounds/808524/) by newlocknew: the radio call's alarm.

Under [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain), credited with thanks:
- [Cartoon Scream 3](https://freesound.org/people/riippumattog/sounds/823503/) by riippumattog: the scream in the color vat.
- [Short Wow](https://freesound.org/people/riippumattog/sounds/848609/) and [Longer Wow](https://freesound.org/people/riippumattog/sounds/848610/) by riippumattog: the Lab Tech's wow.
- [High Pitch Godzilla Roaring Sound Effect](https://freesound.org/people/Mastersoundboy2005/sounds/745198/) by Mastersoundboy2005: Kaiju roars.
- [Monster Roars, Snarls, Grunts & Breaths](https://freesound.org/people/JSilverSound/sounds/620563/) by JSilverSound: Kaiju roars.
- [Gut Rip (L to R)](https://freesound.org/people/magnuswaker/sounds/522169/) by magnuswaker: a Kaiju dying.
- [Scream, Female x2](https://freesound.org/people/peridactyloptrix/sounds/208893/) by peridactyloptrix: Zora's screams.

**Libraries:** React, Vite, styled-components, valtio, PeerJS and ONNX Runtime Web (see `package.json`).

**Thanks to** everyone who playtested.

## License

The code is under the [MIT License](LICENSE). Third-party assets (fonts, icons, sound effects and art) aren't covered by it: each keeps its own license, listed above. Because the alarm sound is CC BY-NC, the game as shipped is for non-commercial use.
