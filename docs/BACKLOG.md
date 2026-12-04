# Kaiju City: backlog and playtest checklist

A shared list between Jamie and Claude. Claude reads it at the start of each session and keeps it up to date.

**How to use it**
- Every built item waiting on Jamie's look is in the **Review checklist** below, by platform, then by screen in the order a playthrough reaches them. Tick a box once you've reviewed it: `- [x]`.
- To comment, reply or ask, write an indented line under the item, starting with your name:
  - `> Jamie: ...` for Jamie's notes.
  - `> Claude: ...` for Claude's answers.
- New items can go anywhere. Claude will sort them into place and ask about anything unclear.
- Once Jamie marks an item done, Claude moves it to [DONE.md](DONE.md), into its section there (newest at the top).

Last updated: 2026-12-03.

---

## Tools (dev only)

Start the dev server with `npm run dev`, then open the address in the browser (`localhost:5173`). None of these are in the built game. Ordered by what's still open; tools with nothing open are at the bottom.

| Tool | Where | What it's for, and how | For what's still open |
|---|---|---|---|
| Game dev panel | `/game`, the "dev" button (F2) | Jump to any level, skip scenes, unlock everything, sparring numbers, the shaky cam, permadeath, Character names and more. F2 hides or shows it. | The whole Review checklist |
| Monitor (dev) panel | `/game`, top right ("◀ to the left" moves it) | The monitor's proportions: the inner border, the buttons' and ticker's tabs, the siren's size, place and color. Save writes monitorLook.json. | Monitor mock-ups (MEDIUM 1), the speaker tabs and hologram sphere (feature/monitor-edge) |
| Sound (dev) panel | `/game`, bottom left | The music style for every theme, music or effects off, each sound's volume for this scene, a verdict on what's playing. | Sound and music checks (Review checklist) |
| Music review | `/music` | Hear every theme in each style (8-bit, not 8-bit, 80s synthwave, Noir); mark each, and pick the style the game uses ("Use"). | Synthwave listen (MEDIUM 5), the title's Noir take and the radar's dance take |
| Sound review | `/sounds` | Hear every sound effect (the recordings too); mark each Approve, Redo (with a note) or Cut. Verdicts save to soundReview.json. | The recorded sounds (Kaiju roars and death, screams, siren, sonar, the crossing bell) |
| Dialogue viewer | `/dialogue` | Every line of the story in play order. Read, edit and tag lines; edits save to the dialogue file. | Review the dialogue polish (Other open lists); the Hazmat crew lines and "No point in going there..." |
| Device preview | `/game?device=phone` (or `tablet`, `desktop`) | The game laid out as that device would have it, on the PC. | Mobile checklist, iPad test (MEDIUM 6) |
| Place HUD (touch) | On a phone or tablet, in a level: the touch menu, "Place HUD" | Move and size each touch HUD group for this screen size, its zoom and panel widths; save into the game (with `npm run dev -- --host`). | Mobile checklist, iPad test (MEDIUM 6) |
| Phone build | `npm run phone`, then the "Network" address on the phone | The built game, served to phones and tablets on the same Wi-Fi. | Mobile checklist, iPad test (MEDIUM 6) |
| Landing tuner | `/?tune` | On the landing: place the joiner, the Kaiju and their fire, the moon and more. "Copy values" puts them on the clipboard. `?tune=off` turns it off. | The landing zoom and iris checks |
| Apartment mock-up | `/apartment` | Place the room, the monitor and the things on the desk by hand, and copy the values out. | Apartment room (HIGH 3), the window's little monitor (LOW 8) |
| Icon tool | `/icon` | Make the browser tab and app icons, and save them into the game. | Tab icon, waiting on your tick (MEDIUM 3) |
| Level editor | `/level-editor` | Lay out a level's tiles, links and scene pieces. Pick a level, paint or erase tiles, save into the game's files. | (none open) |
| Class review | `/classes` | Name each power combo's class: cycle the combos, pick from the name options, confirm; progress saves. | (none open) |
| Press-key effects | `/?press=mix` | On the start screen: the "[Press any key]" effects side by side. | (none open) |
---

## Review checklist

Everything built and waiting on your look. An item on both desktop and mobile is under **Desktop**; **Mobile** has what's touch-only, or what looks different on touch. Within each, the screens run in the order a playthrough reaches them. An item that shows on several screens, or differs between them, is listed on each.

The tag at the end of each item says where it came from: `47.3` is playtest 47's item 3, `46.21` playtest 46's item 21, `46 F` its follow-ups, `44 S1` playtest 44's item S1, `Mob 2` the mobile feature's step 2, `MP1 M6` mobile playtest 1's M6, `Misc2` the misc fixes, `41` and `39/40` the older lists, `Mon` the monitor mock-ups' phase 2 (MEDIUM 1), `Saves` the saves (LOW 1), `Mus 1` the proposed music themes (LOW 2), `Snd` the sound system's checks (LOW 2).

### Desktop

#### 1. Landing
- [ ] **No flash**: the Peninsula never shows whole before the iris opens: it's black from the first frame, and the iris is drawn in the same frame the scene shows. (47.1)
- [ ] **The iris opens from the "I" in "Kaiju"**, not to its right. (47.2)
- [ ] **The iris twinkles and has perspective**: each of its points pulls back and forth on its own beat as it opens; the arms are longest straight down, then straight up, and short at the sides, as if dragged out over the land and the sky. **Stretched more** (2026-12-03): the whole hole opens taller than wide, the arms longer up and down and shorter at the sides. Tuning: `IRIS` in Components/LandingScene.jsx (`squash` for the whole shape, `reach` for the arms, `twinkle`). (47.3, 47 F)
- [ ] **The iris's dark matches the page**: the screen no longer goes blacker just before the iris shows; the iris is the page's own near-black (#0b0c0e). Tuning: `IRIS.color`. (47 F)
- [ ] **The title music, "Cyber"** (a new take beside Noir, and the game's default for the title now): 132 bpm in D major. Four bars of Akira-like metal bells, a kick and a Kaiju roar that starts raw and turns into a chopped, crushed electronic one; then the title's leap (D A D F#) as a bright lead over a rolling acid bass and a breakbeat, through a lift (Bb, C); the roar again, all electronic, at the lift. At /music, the title has "Cyber (with energy)" beside "Noir"; pick either under "Use". (47.4)
- [ ] **After Quit**, the helicopters and the Kaiju in the water appear where they belong, with no slide in from off the screen. (The layer they're on replayed the zoom back each time one appeared; it stays now.) (47.7)
- [ ] **Quit's zoom back** from the apartment: one steady pull, starting slow in the room and speeding up, no hold; the zoomed-in city goes by quickly at the end. 4.2 s in all (was about 7.7 s). Tuning: `ZOOM_BACK.ms` and `easePower` in Components/ZoomThrough.jsx. (47.8)

#### 2. The room and the monitor (seen from the start screen on)
- [ ] **The hologram beam** with the look-about: no shifting (measured in the scene's own pixels now). (42 B6)
- [ ] **Screen content stays under the casing**: unlock cards under the siren, fades to black no longer cover the tabs, ticker or buttons, and the Lab computer no longer covers the inner edge. (46.6, 7, 9)

#### 3. Start screen (PLAY, Continue / New Game, Settings)
- [ ] **No ticking** as the Kaiju cascades start. (47.5)
- [ ] **No screen-off sound** on Quit, or anywhere else (the monitor's switch-off is silent now, as its switch-on is). (47.6)
- [ ] **With Continue**: the logo smaller and higher, clear of the four buttons; with no saved campaign (three buttons), as it was. (47.14)
- [ ] **Controls** is greyed out on the start screen, the avatar select and the picker; it comes on with the first fight (where the controls card will first show) and goes off again back at the start screen. (47.10)
- [ ] **Continue** goes straight to the scene you're continuing (the power picker no longer flashes on the way). (47.15)
- [ ] **Eye cursor on Settings' Lab computer**: the eye over its desk and the Lab monitor's casing, the normal pointer over its screen. (The start screen's "plain arrow everywhere" rule was overriding it.) (47.11)
- [ ] **Continue:** back to the start of the section you were on, with your team, powers, recruits, terminations, fallen and temporary health. Checked: a New Game saved, a reload, Continue went straight back to Peninsula 1's radio call. (Saves)
- [ ] (Earlier) **Eye cursor** on the Lab computer: over the desk and the Lab monitor's casing; the normal pointer over its screen; 47.11 above fixes it from Settings. (41)
- [ ] **Code cards** (after a code like KAIJU): as big as the game's own unlock card, never squeezed; as many per batch as fit the screen, batch after batch; a smaller indent on the right. (41)
- [ ] **Entering a progress code:** Settings > UNLOCK.EXE (dashes allowed): "PROGRESS RESTORED. CHOOSE CONTINUE.", with cards for what it opened. Continue then goes through the avatar select and the picker (a code has no team or powers in it), then into its section. (Saves)
- [ ] **Reset:** Settings > RESET.EXE asks first (Y or N), then erases it all. (Saves)

#### 4. Avatar select
- [ ] **The Agent's label**: "AGENT SMITH" (his full name), bigger, at the balloon's top right as your mock-up, a little smaller than his words so both words fit. (47.9)

#### 5. Power picker (the first, after the avatar select)
- [ ] **The Agent's label**: "AGENT SMITH", bigger, as on the avatar select. (47.9)

#### 6. Peninsula 1: the radio call
- [ ] **No sonar and no fire siren** in radio calls. (47.12)
- [ ] **The new alert** with the red light: newlocknew's glassy alert, punched up: two beeps a loop, the second an octave higher with a glint over it, a fuller low under the first, a little drive; each beep's loudest on the siren light's flash (it starts with the light, 1.1 s a turn). At /sounds as "Radio alarm". Credited in the README and the credits. (47.13)
- [ ] **Radar options swapped**: the question first (1 / Enter), "skip, straight to the mission" second (2). Recruit / Terminate stay as they are. (45.3)
- [ ] **Radar calls**: with no alarm, a fast dance version of the map's tune. (The sonar's gone: 47.12.) (46.41)
- [ ] **The radar's red light:** the alert sounds with it (47.13; was the siren), and the Kaiju fight's music fades in (3 s) and carries on into the fight. Before the red light, no music. (42 B3)
- [ ] **Siren in play:** on during the Agent's radio call with Kaiju coming (whenever the border flashes red). (Mon)
- [x] **Siren** sound: mugwood's, looped, birdsong filtered out: the fights only now (47.12). (46.33) Removed 2026-12-04 (Jamie: yes): the recording, its loop and its credit in the Credits and README.
- [ ] **Radio static** under radio calls. (Snd)
- [ ] **The East Bay's hex coastline** follows your yellow pen: down the right edge from the right bridge, bowing out, curving back in at the bottom. The land to its right goes on off the screen. Fine-tune it in the level editor (Edit tiles, radar) if needed. (41)
- [ ] **The dialogue panel's opening**: it waits for the monitor to slide aside, then the beam and the panel sputter on together, flickering a few times until both are fully on (0.9 s, about 1.6 s with the slide), then the words. Tuning: `PROJECTOR_OPEN` and the `sputter` steps in DialogueLogPanel.jsx. (42 M6)
- [ ] The radar call's panel counts as beside the monitor (it moves aside for it). (46.12)

#### 7. Peninsula fights (1–4; Peninsula 1 first)
- [ ] **Kaiju fight** music (#9), **redone**: your first take's tune at Punk Guy's tempo (152) with his drums and bass, a stomp in the fills. Its verdict is cleared for you to listen again. (Mus 9, Snd)
- [ ] **No fire siren in the fights** either (2026-12-03): it's gone from the whole game now. The monitor's siren light still flashes with the red border. (47 F; was 42 B2, Mon)
- [ ] **HUDs, no electricity**: the blue anti-grav glow and its arcs are gone (the likely slowdown). Lift is steam now: soft puffs falling from two vents under each hull, fewer as it struggles, none while it sputters; the sideways steam bursts stay. Is the stutter gone? Tuning: `FLOCK.lift` in UI/Hud/HudFlock.jsx. (47.16)
- [ ] **HUD drones**: jets in and out, a jostle when hit, the malfunction once low, the fall and fireball when one dies. (Snd)
- [ ] The HUDs further right, near the frame's edge; the dialogue panel 1cqw right and a little lower. (Mon)
- [ ] **HUD lighting:** a thin green edge (upper left) and purple (lower right). Keep it or drop it? Add `?hudLight=0` to the address to see it without. (Mon)
- [ ] **HUDs** don't shift with the apartment's look-about (placed in the scene's own pixels now); the HUD fireballs too. (42 B5)
- [ ] The **ticker glows from inside** (an LED ring at its edge) when the Kaiju count goes up. (46.35)
- [ ] **Kaiju roars**: 8 clips, random. (46.26)
- [ ] **Kaiju roars**: once each, the first time a Kaiju is on your screen, 2 tiles into the shot (was: as it stepped onto the Peninsula, on screen or not). Not your own Kaiju in the final fight. (46.34)
- [ ] (Earlier) a long, throaty roar as a Kaiju from the sea steps onto the Peninsula; an explosion and a last roar falling away as any Kaiju dies. 46.26, 46.27 and 46.34 have since changed these. (42 M9)
- [ ] **Kaiju death**: 3 crops of the gut rip, random, in place of the made sound (at /sounds too). (46.27)
- [ ] **Fight sounds**: each power's cast (yours loudest), hits, KOs and ragdolls, your footsteps, Kaiju stomps, the last blow's slow-motion boom, the win and lose stings, the retry's hit on Try again, the new-objective notes, the unlock ding. (Snd)
- [ ] **Passives**: silent everywhere (the cast and the passive sounded together). The sounds are kept: `IS_PASSIVE_SFX_ON` in GameBoardPieceAbility.js, set to `true`, brings them back. (Misc3)
- [ ] **Discharge**: a mad scientist's Tesla coil now, in all three styles: a snap, a fluttering buzz, a Jacob's-ladder whine climbing, and bursts of sharp crackle with little falling zaps. The electrified tiles' realistic take uses the same crackle. (43 P4)
- [ ] **Tiles**: fire, water, electric and ghost tiles add their loops, louder the more tiles have them. (Snd)
- [ ] **The Peninsula's city** sound. (Snd)
- [ ] **Peninsula camera**: leans toward the nearest Kaiju, on the land or still in the water. (45.13)
- [ ] **The team in the shot**: the camera eases out a little for the teammate and recruits (no further than 80% of the usual zoom) and slides to take them in. Tuning: `CAMERA.allies` in DataClasses/Camera.ts. The allies' leash, every fight: at most what the play camera shows round the player at its usual zoom (to the screen's nearer edge). (43 P1)
  > Claude: **Reminder (you asked):** come back to the desktop camera: keep its zoom-out and slide for the team, or go back to following the player only, as on touch.
- [ ] **Smoother camera**: when it would jerk about (its pan and zoom changing fast over a short while), it steadies: on the player, at 85% of the usual zoom, until it's been calm for 1.5 s. Tuning: `STEADY_CAMERA` in DataClasses/Camera.ts (enterAt, leaveAt, holdMs, zoomOut). (45.20)
- [ ] **Your own Teleport's portals** no longer pull the camera in close; the bosses' portals and the stairs still do. (42 B10, 45.8)
- [ ] The **teleport nova** shows for your own Teleport (and your team's), squashed flat at the feet. (46.2)
- [ ] **Allies' teleports**: they land at least 3 tiles from you where they can, and don't teleport while within 2 tiles of you unless they're in danger, so their portals aren't underfoot. With nowhere else to go, they go where they would have. (46 F)
- [ ] Plain Kaiju never take Teleport portals. (39/40)
- [ ] Respawned Kaiju show no Spurned icon. (39/40)
- [ ] With take-over on, the **Hazmat Worker, last one standing**, is played on as, with **Wildfire** as a 4th power on his HUD. (Off, he alone is still a loss.) (46.3, 46.46)
- [ ] **A Peninsula fight's music** plays on under its win screen and its retry screen. (42 B12)

#### 8. Street
- [ ] **Sleazy Agent** theme (#1) on the Street walk; a ~4 s sting of it whenever an Agent shows. (Mus 1)
- [ ] **The teammate's** theme (#5) at the greeting on the Street. (Mus 5)
  > Claude (2026-11-26): the teammate's own theme now plays only in the credits; where else should #5 play?
- [ ] **The Street's sound**: a steady traffic hum now (the cars' whoosh gone, as you chose), and the Agent's call. (43 P16, Snd)
- [ ] **Hazmat Worker's portrait** in the dialogue panel: rebuilt from your fix ([marked](images/hazmat-portrait-armpits.png), [your fix](images/hazmat-portrait-armpits-FIX.png)): the armpits and the gaps by his hands are clear, and so is the background (only his body is opaque; the panel's dark green shows behind him). (46.19)
- [ ] **Draw order**: someone a tile behind is drawn behind (the Hazmat Worker over Guy). (46.43)
- [ ] **Exit cards clickable**: a click takes you out (the doors' signs, "Go To Peninsula", "Back to map", "Escape!", once open). (45.9)
- [ ] **Progress code** on leaving the Street, in red at the top: `NEON`, or `HAZMAT` if you found the Hazmat Worker. (Saves)

#### 9. Map walks (the walking Peninsula)
- [ ] **Peninsula map** theme (#14) walking the map between areas. (Mus 14)
- [ ] **Walking Peninsula in daytime**, every map walk but the last (before the Lab): the sea blue (the bays lighter), the land brighter, the city pale, the roads pale grey, the foam white, and the moon's reflection now the sun's glint. The battles and the radar stay at night. (42 M1)
- [ ] **Daytime map**: the ground is darker, and the woods' blue edges are green. (46.11)
- [ ] **Daytime map**: the sun's ball blends into its glint (no hard edge), and is centered; the blue parts of the land tan (pastel / oyster). (45.7)
- [ ] **The daytime map's sun**: no crescent any more. The glint goes by how near the middle each speck is, all in the sun's yellow. (43 P18)
- [ ] **The walking Peninsula's siren** is gone: the city's loop is just its hum now. (42 B1)
- [ ] **Map sites with nothing to do** are dark at half opacity; walking onto one, the teammate says "No point in going there...". (46.18)
- [ ] **The map walk's battlegrounds:** one shows only while there's something to do there: the recruit's training (recruited, along, not fallen, power still closed), or sparring (the recruit terminated, or fallen: it shows again then) while there's health to win. Not shown, it can't be entered. (42 B13)
- [ ] **The teammate's "Heads-up" bubble**: flips on the map's right half as every other bubble does, no longer running past the edge. (44 B1)
- [ ] **The teammate's "Heads-up" balloon** points at the player: placed from where she actually stands now. (MP1 M8)
- [ ] **The teammate's arrival bubble** on the Peninsula: checked in a simulated arrival, it sits right over the teammate (x 248 of the 450-wide map, a little above them), and they stop near the middle, so it can look centered. If it's away from them on your screen, send a screenshot. (42 also)
- [ ] **The monitor re-centers** in walking scenes the moment nothing is beside it. (46.12)
- [ ] **A new objective's title blinks** as it lands; the ticker waits until it's gone before showing the new objective, and **glows from inside** as it comes on. (46.25, 46.35)

#### 10. Subway (walk, fight)
- [ ] **Punk Guy** theme (#2) on the Subway walk and at his intro. (Mus 2)
- [ ] **Subway battle** theme (#6) from the moment the Kaiju part is touched; urgent, the train's rhythm in the drums. (Mus 6, Snd)
- [ ] **Battle music** starts once the touch transition is fully over. (46.30)
- [ ] **Sounds**: the bell, train, brakes and doors, and its echo on every sound. (Snd)
- [ ] **Crossing bell**: a metal "ding ding ding", same timing (made in code from the recording's pitches). (46.31)
- [ ] After the Punk touches the eye, the shot is centred on him where he ends up. (41)
- [ ] **Punk Guy** teleports every 16 s in his fight (was 8). (46.1)
- [ ] **Punk Guy's portal**: while his own portal is open, its two ends and the 8 tiles round each push him off. Fleeing someone too close and getting off the tracks for a train always come first. He drops no ivy while he's in that ring. It ends with the portal (8 s, or as soon as someone follows him through). (46 F)
- [ ] **Portals** stay open 8 s (was 6). (46 F)
- [ ] **NPCs and their own portals**: an NPC who teleports can't go through the portal it opened for 2 s; it waits at its end. (42 also)
- [ ] **An enemy teleporting**: a nova burst where they land (squashed flat at the feet); within 7 tiles of you and on screen, 2.4 s of slow motion. (45.17, 46.2)
- [ ] **No more pull-ins at Teleport portals** (the "steering" one; going through stays). (45.8)
- [ ] The teammate brings Teleport when you didn't pick it (in place of their third power). (41)
- [ ] With a train in, a teammate on a different platform from the Punk teleports over when their Teleport is ready: beside you if you're on his platform, else near him. (41)
- [ ] **Teammate and recruit range** (one-opponent fights): allies keep to your section (platform, roof or floor) and within a radius of you: everything on your screen while the opponent is on screen, shrinking to 5 tiles by the time they're twice that far away. Allies' Teleports land inside it too. When a train has you apart, the teammate teleports over to your platform. **On the attack:** you and the teammate on one platform, Punk Guy cut off on another: the teammate teleports beside him, and the portal it leaves by you stays open for you to follow through; it's off the leash while that portal's open. The last hit can still be anyone's. (41)
- [ ] **Fire on the Punk**: the first hit on him shows its "-1" and shake (hits on his Overgrowth bonus health show now). (41)
  > Claude: by design, his Aegis (Metal) shield tiles block Fire (Shield ranks above Fire), so Fire into his shield does nothing. Tell me if you'd rather Fire burned through Aegis.
- [ ] **Every fight's music** plays on under its win and retry screens. (42 also)

#### 11. Recruit choice and Terminated (the Subway's first; the Rooftop's and Aquarium's too)
- [ ] The recruit's theme again at the recruit choice (Punk Guy's #2, Ghost Girl's #3, the Mermaid's #4). (Mus 2–4, Snd)
- [ ] **Tile statuses cleared** before each choice scene (the tiles' drawing told, and the field cleared twice more over the next 1.5 s). (45.12)
- [ ] The first time the teammate says "There's no crew to grow...", if the Hazmat Worker is your only recruit, they add "...And Bob, of course..." and he answers "No offense taken." (Once, ever. Both lines are in /dialogue to edit.) (46.42)
- [ ] **After a choice** (Recruit / Terminate): the panel goes and the monitor re-centers straight away. (45.11, 46.10)
- [ ] **Terminated**: from 1.5 s, the whole screen fades to black by 5 s; only the word stays, over the cards too. (46.32)
- [ ] The recruits' join line flips on the screen's right half, as the other bubbles do. (44 B1)
- [ ] Recruit battle's end cards ("Punk Guy recruited!", "Rapid Transit Station unlocked"): lower, still at the right. (41)
- [ ] **Unlock cards** at the bottom right (the Subway's too); unlock cards sit under the siren. (42 M4, 46.6)
- [ ] Unlock cards at the right, unless they'd cover "Back to map"; over an exit sign they move to the middle. (39/40, 42 M4)
- [ ] **Progress code**, over the recruit's cards: Subway `MOHAWK` (recruited) or `THORN` (terminated). Codes join with dashes, e.g. `HAZMAT-MOHAWK`. (Saves)

#### 12. Training and sparring (the map's battlegrounds)
- [ ] **Training and sparring** music: the area's battle theme, lighter (fewer parts). (Mus 13)
- [ ] **The teammate** theme (#5) at sparring. (Mus 5)
- [ ] **Teammate training** can't cost your temporary health (`SPARRING.isPointsKept`, on). (46.37)
- [ ] **After a recruit's training** (not sparring): once the recruit's word and the teammate's are said, straight back to the walking Peninsula. (42 M5)
- [ ] **Unlock cards higher**: the Mermaid's power after her sparring match. (45.2)
- [ ] Allies keep to your section and within the shrinking radius of you, as in the recruit fights (41's range rule). (41)

#### 13. Rooftop
- [ ] **Ghost Girl** theme (#3) on the Rooftop walk and her intro: the new synthwave take at 100 bpm. Dark funk (a slap bass, a clav's syncopated stabs, funk drums with ghost hits) under a string section holding the chords, her tune on top. (Mus 3, 42 M7)
- [ ] **Rooftop battle** theme (#7), from the touch; tenser once the ghost rings start. (Mus 7, Snd)
- [ ] **Battle music** starts once the touch transition is fully over. (46.30)
- [ ] **The Rooftop's wind**: a thin, high wind with a faint whistle, and the city's hum far below (it had sounded like waves). Ghost Girl's scream and the rings. (42 B4, Snd)
- [ ] **Ghost Girl's screams**: the recording's first for her first teleport, its second for the next. (46.39)
- [ ] Her scream also plays the "turn change" tone. (Snd)
- [ ] **Rooftop sea**: surf rolls in and breaks along the beach, the far waves twinkle, and the wind's drift stays over both. (46.16)
- [ ] The far-off sea in the background picture moves (walking and the fight): drifting light, glints. Tell me if any sits off the water. Tuning: `WATER_LOOK` in GameBoard/SceneElements.jsx; the shapes in levels.ts ('seaLife'). (45.18)
- [ ] The teammate always brings Dispel; their line only when you don't have it. (46.38)
- [ ] The close-up on an incoming ghost keeps the ghost in the shot. (46.13)
- [ ] Ghosts after the player (Haunt's, the ring's): the same tight, quick zoom as the sea creatures. (41)
- [ ] **An enemy teleporting**: a nova where she lands; within 7 tiles and on screen, 2.4 s of slow motion. (45.17)
- [ ] **Ghost phase**: it ends as soon as you step onto her roof (the left building) from the graveyard roof. (46 F)
- [ ] Allies keep to your roof and within the shrinking radius of you (41's range rule). (41)
- [ ] **Unlock cards higher**: Ghost Girl's power. On the Rooftop they're at the bottom left (Haunt's card after her training). (45.2, 42 M4)
- [ ] **Progress code**, over the cards: `ECTO` (recruited) or `WRAITH` (terminated). (Saves)

#### 14. Aquarium
- [ ] **The Mermaid** theme (#4) on the Aquarium walk and her intro: 100 bpm, her tune struck in short eighths on a plucky saw over rolling sixteenths and arps, four on the floor. (Mus 4, 42 M8)
- [ ] **Aquarium battle** theme (#8), from the touch; it builds when the glass breaks. (Mus 8, Snd)
- [ ] **Battle music** starts once the touch transition is fully over. (46.30)
- [ ] **Sounds**: the hum, the glass crack, "Stop!!!", the shatter, the flood, sea creatures, the Mermaid's heal. "Stop!!!" also plays the "turn change" tone. (Snd)
- [ ] **Aquarium Worker's scream**: AlbertTrepat's, for "Stop!!!". (46.40)
- [ ] The tanks' animation is gone. In its place, **what's in the tanks wavers** as through water and glass (the character select's ripple), cut to traced outlines. If it reaches past the glass, an image marking the tanks' pixels would sharpen it. (46.17)
- [ ] (Earlier) the tanks moved, more strongly than the character select's: bubbles in the tanks till the glass shatters. 46.17 has since replaced the tanks' animation. Tuning: the shapes in levels.ts ('tankLife'). (45.19)
- [ ] **The Mermaid's touch**: her scoot to the tank ends just behind the tank's front glass (her head and shoulders above it), and she turns to face into the tank, reaching in. After the touch she's back in front, facing us, for the fight. Tuning: `touchReach` in her level settings. (42 M10)
- [ ] **Her fight**: her powers are Charm, Dispel and Ice (no Teleport). She stays within 15 tiles of you: her paths stop at that edge, she picks her escape and roam spots inside it, and if she's outside she walks back only to its edge. Not during the flood. (Her roaming is unchanged, to see what the leash does first.) (46 F)
- [ ] **The flood**: it ends as soon as you go up to the top floor (the water stops and clears, and she comes back down and can be hurt). (46 F)
- [ ] Up on the walkway or the middle stairs, the ground floor's stairs never pull the camera. (46.44, 45.8, 39/40)
- [ ] The camera looks toward portals and stairs within 5 tiles, with the close zoom. (39/40)
- [ ] Allies keep to your floor and within the shrinking radius of you (41's range rule). (41)
- [ ] Aquarium Worker portraits: no white between her arms and body. (39/40)
- [ ] Charmed on the stairs: tell Claude which stairs and what was happening if it happens again. (39/40)
- [ ] **The choice's ripples**: each one standing in the water sends a soft ring out from under their feet every 3 to 5 s, each on their own beat, wider, slower and fainter than the wake's. Tuning: `WAKE_LOOK.still` in WakeCanvas.jsx. (42 M11)
- [ ] **Unlock cards** at the bottom right (the Aquarium choice's place). (42 M4)
- [ ] **Progress code**, over the cards: `MER` (recruited) or `CHARM` (terminated). (Saves)

#### 15. The walking Lab (the Agent, his computer, the Lab picker, the color vat)
- [ ] **The Lab** theme (#15) walking; the new synthwave take, 122 bpm, bright and bouncing (a gnomes' workshop): mallets hopping over a sly minor tune with a chromatic turn, a bouncing bass, sixteenth arps, brass stabs off the beat, tick-tock claps. (Mus 15, 42 M2)
- [ ] **Sounds**: Lab machines and the vat's bubbling. (Snd)
- [ ] **Check Computer** hidden until the Agent's nervous line; it shows once his answer's been said through. (45.6)
- [ ] **The Agent's computer**: no post-it (the password stays as the easter egg). The VACATION key hint says "files", not "photos". (41)
- [ ] **Night** behind the Lab computer before the trap. Other times it's day. (41)
- [ ] **Eye cursor** on the Lab computer: over the desk and the Lab monitor's casing; the normal pointer over its screen. (41)
- [ ] The Lab computer no longer covers the monitor's inner edge. (46.9)
- [ ] **The Agent's ASCII art:** the files are .TXT, shown with TYPE (DOS's command for showing a text file), each signed `-A. '84` in its bottom-right corner. (41)
- [ ] **Hazmat Worker's portrait** on the Lab computer's files: clear armpits, hands and background. (46.19)
- [ ] **The Lab's power picker** (from the tanks) plays the walking Lab's music, not the Agent's. (42 B14)
- [ ] **Stompy's** chirp, poop, happy and sad on the Lab picker's side monitor. (Snd)
- [ ] Mousing over the side monitor and console doesn't pan the room on the Lab picker or the vat. (Misc1)
- [ ] **Color vat:** Dunk as big as Play, "Back to Lab" small on two lines. (Not reached in my automated run, so unchecked.) (Mon)
- [ ] **Back to Lab**, on its own after the dunk, is centered in the console. (46.8)
- [ ] "Pick Your Color" bigger (3.5, was 2.9) and higher. Tell me if it's too close to the edges. (41)
- [ ] **Vat voices:** the scream as the feet touch the fluid (higher for Girl), then a random short or long "wow" from the Lab Tech once they're up and the scream is over. If the scream starts too early or late, it's one number (`VAT_VOICES.touchMs`, 450 ms). (Mon, Snd)

#### 16. Lab trap
- [ ] **The Agent's** theme for the showdown talk (#1's sting as he shows). (Mus 1, Snd)
- [ ] **Lab escape** theme (#11) once the Agents fight or chase; each Agent dropping in plays the Agent's 4 s sting over the music. (Mus 11, Snd)
- [ ] **Sounds**: the trap clang, the escape siren. (Snd)
- [ ] **Pause in the Agent's trap** once his talk is done (not multiplayer). (45.10)
- [ ] **Exit cards clickable**: "Escape!" once open. (45.9)

#### 17. Sewers
- [ ] **The Sewers** theme (#16), dark, dripping and low, swelling as you near the glowing door; the whiteout climb at the end gets a rise of its own. (Mus 16)
- [ ] **Sounds**: drips (with echo) and the door's glow. (Snd)
- [ ] Sewer 1 with 0 recruits and with 1 recruit. (39/40)
- [ ] **Sewer 2**: wake trails behind walkers and ripples under those standing, as the flooded Aquarium's. (45.14)

#### 18. Lab fight
- [ ] **Lab fight music** is already up when he shouts "Agents, assemble!!", and stays (no scene, such as the teammate's transformation, brings his theme back). (46.45, 42 B7)
- [ ] **Recruits on the catwalk:** the team's NPCs go up only while you're up there; one already up can still walk back down. (42 B8)
- [ ] **The vat-dip scream.** (Snd)

#### 19. Final battle
- [ ] **Progress code** as the final battle begins: `CLONE`. (Saves)
- [ ] **Music**: the Kaiju fight, the teammate's slow take as they turn (#5), then the final battle (#10, built on the teammate's theme). (Mus 5, Mus 10, Snd)
- [ ] **Tile statuses cleared** before the teammate's turn. (45.12)
- [ ] **The teammate's Kaiju** goes for your Kaiju (it stood still, aiming at your hidden body). A test covers it. (42 B9)
- [ ] The teammate turned Kaiju doesn't get stuck at your Teleport link. (39/40)
- [ ] Lose, then Retry: it starts at the turn spots. (39/40)
- [ ] Recruits turn, and "You destroyed the city!" shows. (39/40)

#### 20. Finale and credits
- [ ] "Unlock code: KAIJU" at the top centre, and lower than it was. (39/40, 46.20)
- [ ] **Game beaten:** the campaign's cleared (no Continue), what's opened is kept, KAIJU as before. (Saves)
- [ ] **Credits** play the medley of the character themes (#19); the teammate's own theme (#5) plays there. (Mus 19, Mus 5, Snd)
- [ ] **Credits** (and the README): the three vat-voice sounds credited. freesound lists all three as CC0 (public domain), so the credit is a courtesy, not required. (Mon)

#### 21. Multiplayer
- [ ] **The level screen**: two rows of three, each card the same height. (42 also)
- [ ] **Color vat**: Dunk as big as Play, "Back to Lab" small on two lines. (Mon)
- [ ] **Multiplayer match** music (#12, struck): its fights play their battleground's battle theme; its setup reuses the menu music. (Mus 12)

#### 22. On many screens (check anywhere)
- [ ] **Re-centering, with no waiting rules**: the monitor centers the moment nothing is beside it, unless the game knows something is coming there (a fight's HUDs after its opening scene, or lines on their way to the panel); anything beside it moves it aside at once. The 5 s wait is gone. With no HUDs left (the team down), it centers straight away. (46.12)
  > Claude: checked with two scripted runs through the campaign: no flip-flops. The one quick center-then-aside was the end-of-fight title followed by the radar call when Continue was pressed: player-paced, so left as is.
- [ ] (Earlier) re-centring 1 s after the side things go in walking scenes, aside during a fight's opening scene, 5 s otherwise; 46.12 has since replaced the timings. (41)
- [ ] **Music changes with the screen**: the title on the landing and the start screen; each level's own. (Snd)
- [ ] **The music drops under dialogue**, speech balloons and radio calls (only a little: 75%, was 35%), and comes back after; it fades for the win and lose stings. (Snd, 42 B11)
- [ ] **Dialogue**: each speaker's blips as their line types (Guy, Girl, Punk Guy, Ghost Girl, the Mermaid, the Agent; others share one). (Snd)
- [ ] **The hologram** shimmer. (Snd)
- [ ] **Hologram beam**: its rising line speeds up once past halfway. (45.5)
- [ ] **Glitch** on the dialogue panel a third less often (desktop and touch). (45.1)
- [ ] **Names**: Brett, Kate, Spike, Zora, Summer, Bob, Agent Smith (his clones: "Agent Smiths"; "Smith" on his balloon's label) everywhere words are shown: dialogue, labels, cards, titles, bios, the Lab computer, the tanks' names. (46.28)
- [ ] **Draw order**: someone a tile behind is drawn behind. (46.43)
- [ ] **Big notices** ("Defeat Ghost Girl", "Gained +1 temporary health point", objectives) fit inside the screen, centred: no more running onto the border to the right. (41)
- [ ] **The arrows on buttons**: a caret icon in the button's own color, not ▶ (which iPhone drew as an emoji). (44 L5)
- [ ] **Sounds**: the console's Play! and Back, and the side monitor's round buttons, have their own; arrows on the console tick. (Snd)
- [ ] **Quit in a game** (anywhere past the start screen: the avatar select, the picker, a fight, a walk): the monitor switches off, then comes back on to its start screen (PLAY). The game starts afresh: nothing chosen is kept; the unlocks stay. (41)

#### 23. Dev tools
- [ ] **/music**: listen to each theme; Approve, Redo (say what to change) or Cut. If one should stay 8-bit or "not 8-bit", pick it under "Use". 80s synthwave is the default style (Outrun, Darksynth and Dreamwave flavors: see MEDIUM 5). (MEDIUM 5)
- [ ] **/music**: each theme loops; play it as 8-bit and as not 8-bit, then pick "Use" for the game, and Approve / Redo / Cut with a note. Battles also play "Light"; Rooftop, Aquarium and Sewers have "Tense"; the Agent has its 4 s sting. (Snd)
- [ ] **More synth and staccato**: the staccato lead and arps on the teammate, the Peninsula map, the Rooftop battle, the final battle and the menu theme. The title gets sixteenth arps and a rolling bass under its brass. The battles lose the wide dreamy pad. Left as they were: the Agent, Punk Guy, the Mermaid battle and the Sewers. (42 M8)
- [ ] **/sounds, three styles**: each sound has three buttons (8-bit, Synthwave, Realistic) and a "Use" choice, which the game plays. Realistic: 35 sounds have one (greyed out where there isn't one yet; tell me which others you want). Wildfire has much more crackle and popping, Discharge is a lightning bolt, and Escape is a warp drive, in every style. "Use" defaults to 8-bit until you pick. Checked: all 226 renders play with no errors. (42 M3)
- [ ] **Sound (dev) panel**, bottom left on every game screen (hidden with the other dev options, F2; "hide" folds it): Music and Sound effects switches (the second takes the loops too); Style: each theme's /music pick, all 8-bit, or all not 8-bit (the theme playing switches over at once). (Snd)
- [ ] **In the panel**: the theme playing now, with Approve / Redo / Cut and a note; below it a sound you've heard (pick another from the list of recent ones), the same. They save into the same files as /music and /sounds. (Snd)
- [ ] **Volumes per scene** (the panel's "Volumes here"): every sound heard in this scene, a row each: a slider 0 to 2 (1 as reviewed), saved for this scene and heard at once; ▶ on a sound effect plays it over and over (■ stops). A sound set in an earlier scene starts at that value in a new scene. ⚠ marks a sound whose volume differs a lot (2x or more) between scenes; the list is also kept in `src/Game/DataClasses/soundVolumes.json` ("differences"). Scenes: each level (its walk and its fight apart), "start", "menu" and "landing". (Snd)
- [ ] **"Character names"** in the dev options turns the names on or off. It's saved to `src/Game/DataClasses/characterNames.json` (on), and the page reloads. (46.28)
- [ ] **One save:** a single `kaiju-save` entry: the volume, what's opened for Multiplayer (characters, battlegrounds, powers) and Multiplayer itself, and the campaign for Continue. Versioned and checked piece by piece: anything damaged is ignored, never a crash. **Fresh visit** (dev panel, on by default) keeps nothing between visits; the built game always saves. (Saves)
- [ ] **The tools list** at the top of this file: tell me if I've left one out. (42 M12)

### Mobile

#### 1. Landing and the intro
- [ ] **"[Tap to start]"** on the landing on a touch screen (was "[Press any key]"); a tap starts it. (Mob 4)
- [ ] **The landing's Kaiju outlines**: 1.8 px on touch now (they were 0.6 px, gone at a phone's size). (44 B4)
- [ ] **The landing's left and right Kaiju**: their purple outline moved onto a holder outside the waterline cut, where Safari had dropped it. (MP1 M2)
- [ ] **The intro**: tap the landing; the zoom goes on into the room picture's own monitor (no live monitor over it) until its dark screen fills the view, fades to black, and the game opens on its start screen. PLAY waits for you, as after Quit. (44 L1)
- [ ] (Earlier take of the intro, since replaced by 44 L1: the zoom ended on the computer's live screen, PLAY pressed itself, the avatar select opened on the computer, then a quick fade to the phone layout. Tuning: `TOUCH_INTRO` in Utils/device.js.) (Mob 2)
- [ ] **The cut into the apartment**: the room picture is decoded during loading, so it should be there at the hand-off rather than black. Unchecked on an iPhone. (43 P3)
- [ ] **No Kaiju rain behind PLAY** on touch, so the auto-play should keep pace. (43 P8)
- [ ] **Music on iPhone**: the game asks for "playback" sound (so the ring/silent switch doesn't mute it), plays a silent loop on older iOS to do the same, and retries starting sound on each tap. (MP1 M25)

#### 2. Start screen
- [ ] **On a phone, no mode screen** (straight on to single player); an iPad keeps it. (Mob 2)
- [ ] **With a campaign saved**, a phone shows a full-screen Continue / New Game (not on the monitor); with none, straight on as before. (Saves)

#### 3. Avatar select
- [ ] **It fades in from black** (no tube lights, lit avatars or arcs). (44 S3)
- [ ] **The whole screen**; the Agent's screen (his "who are you", the chosen one's file) behind and between the two characters; no side monitor or console; tapping a character goes on. (Mob 2)
- [ ] **The Agent's screen**: its size as it was, but behind the tanks (its sides cut away where the tanks stand in front of it); his picture and words fit in what shows. (44 L2)
- [ ] (Earlier) narrower, in the gap between the two tanks instead of over their glass; 44 L2 has since put it back to size, behind the tanks. (43 P9)
- [ ] **The Agent's words** fit inside his balloon. (Mon)
- [ ] **His name** shows on the avatar select's screen. (46 F)
- [ ] **To the picker: a plain slide.** The picker slides in from the right; Back slides the select in from the left. No zoom onto the chosen tank. (44 S4)
- [ ] **To the picker**: the screen's box changes size at once rather than sliding (the picker's avatar and the tank behind it had come apart mid-slide). (43 P10, P11)
- [ ] Known: thin dark bands at the sides (the scene is drawn for 16:9). Say if it bothers you. (Mob 4)

#### 4. Power picker
- [ ] **The picker on the left, the Agent's panel on the right**: "Pick 3 abilities." while fewer are picked. The button: BACK (red) until three, then PLAY (green); it fades between the colors and types the new word in. The pendants 1.7x bigger, no key numbers. **Your call:** with three picked the Agent says "Ready when you are." (my stand-in: change it or say none). (Mob 2)
- [ ] **The Agent's lines**: "Pick 3 abilities." then "You're ready to go." (43 P22, P23)
- [ ] **The ability buttons blink round clockwise** as the Agent says "Pick 3 abilities." (45.15)
- [ ] **His name** shows on his panel. (46 F)
- [ ] **The Agent's panel cut off at the bottom**: it fits in Chrome's phone mode, so likely iPhone Safari's screen height. If it's still cut off, a screenshot would help. (43 P21)
- [ ] Known: thin dark bands at the sides. (Mob 4)

#### 5. Peninsula 1: the radio call
- [ ] **The radar** in its own window on the left beside the panel, as the Street's talk, centered on the Peninsula. (MP1 M3)
- [ ] **The answers and Go!**: a column of buttons across the foot of the radar, not in the panel (they had been under the radar since playtest 44). (44 L4, Mon)

#### 6. Fights (Peninsula, recruits, the Lab)
- [ ] **A fixed camera.** One zoom, 10 tile rows from you to the top and bottom of the screen, and you in the middle. At a level's edge it stops and you walk on toward the side. No easing out for enemies, no looks at portals, stairs or sea creatures. Cutscenes keep their own shots. Tuning: `TOUCH_BATTLE_CAMERA.tilesToEdge` in DataClasses/Camera.ts. The allies' leash follows it (10 tiles). (44 S1)
- [ ] (Earlier touch camera, since replaced by 44 S1 in fights: wider (min tile 30 px, was 50), the player a little above the middle, less lean toward the Kaiju, the zoom changing at less than half the speed. Tuning: `CAMERA.touch`.) (MP1 M9, M10, M15, M19)
- [ ] **The team in the shot**: on touch the camera stays on the player. (43 P1)
- [ ] **HUD layouts**: menu > HUD: 1, 2, 3 (your mock-ups) and 4 (Claude's thumb arc). Which feels right? (Mob 1)
- [ ] **The dots** on the power buttons are gone. (MP1 M20)
- [ ] **Tile statuses and the frame rate** (your biggest concern). The statuses weren't duplicating: each power icon leaves a fading "ghost", and at a low frame rate those pile up. Each icon is now drawn once and copied, the tiles redraw at most once a frame, the HUD explosions' canvas no longer clears every frame when idle, and the small touch pieces no longer blur the game behind them. If it still drags, tell me where (which scene, how many statuses). (MP1 M6, M18, M21)
- [ ] **Kaiju fire outlines** have their own layer on touch (iPhone Safari skipped repainting them). Unchecked on an iPhone. (43 P2)
- [ ] **Win and lose screens**: the stick and the buttons fade away as the fight's decided, and stay gone till the next fight. (43 P13)
- [ ] Their buttons are much bigger, and the title's middle is 3/7 of the way down. (43 P14)
- [ ] **Outcome titles** ("Kaiju Terminated", "You Lost") back in the middle, bigger, with more room above the buttons. (44 N4)
- [ ] **The game off-center after a death** (IMG 9439-9443): the panel's close always ends now. Tell me if it happens again. (44 B2)

#### 7. Street
- [ ] **Exit sign** raised clear of the stick. (MP1 M7)
- [ ] **Exit sign**: up level with the van's roof. (43 P17)
- [ ] **Blurry avatars on the first load**: the loader fully decodes the sprite sheets and keeps them. Not checkable headless: tell me if it still happens. (MP1 M11)
- [ ] **Tiles over the avatars** while walking: each avatar is its own layer on touch. Not checkable headless: tell me if it still happens. (MP1 M12)

#### 8. Map walks
- [ ] **The ticker** (the objective again and again): only on the map walks and in the walking Lab, every 20 s. (44 N2)
- [ ] **Location carets**: one fixed, smaller size; each site's icon in a round frame like the incoming Kaiju badges; its word above or below the circle. (Desktop unchanged; say if you want it there too.) (MP1 M16)
- [ ] **Tiles over the map walk's icons** for a moment: the icons and their words have their own layers now. (44 B3)
- [ ] **Tiles over the avatars** while walking: each avatar is its own layer. (MP1 M12)
- [ ] **The sun**: a paler, brighter ball in the middle, half the glint's size; the glint round it as it was. (44 V1)
- [ ] **The camera**: wider (min tile 30 px), the player a little above the middle, the zoom changing slowly. (MP1 M9, M10, M15, M19)

#### 9. Subway
- [ ] **Train station shake**: off on touch screens. (MP1 M17)

#### 10. Recruit choice
- [ ] **Recruit / Terminate**: much taller; no key numbers. (MP1 M23)
- [ ] **After the choice**: the panel goes at once and the result plays full screen. (MP1 M24)

#### 11. Training and sparring
- [ ] **The opening**: in close on the partner as they speak, not the whole battleground. (44 B5)
- [ ] **Results** ("Gained +1 temporary health point"): in the middle, bigger, held 5 s. (44 N5)
- [ ] **After a recruit's fight, training or sparring**: the ragdoll's slow-motion shot holds 3 s before anything goes on. (44 B6)
- [ ] **The Subway after sparring**: the team comes back in the middle, not behind the stick. (44 L6)

#### 12. The walking Lab (the computer, the Lab picker, the color vat)
- [ ] **A game-stopping bug** on entering the walking Lab (needed a reload), with no computer interaction. Not found yet; may be fixed. If it happens again on the newest build, note what was on screen and the last thing you tapped (a screenshot helps most). (45.21)
- [ ] **The ticker**: every 20 s here. (44 N2)
- [ ] **The computer** isn't offered on touch at all; its "ESC" legend works as a tap too (back, or quit from the menu). If the music still stops on its own after the Agent's talk, tell me. (43 P20, P28)
- [ ] **Lab picker**: CANCEL (red) while nothing's changed, or changed with fewer than three; CONFIRM (green) once one or more differs and three are picked. CANCEL puts the old powers back. (Mob 2)
- [ ] **Lab picker, the Agent's lines**: "Choose new abilities or keep the ones you have." until a change, then "You're ready to go." (43 P22, P23)
- [ ] **Lab picker**: the Agent's panel not cut off at the bottom. (43 P21)
- [ ] **Color vat**: the Agent's panel wider (45%), "Choose your color."; the color square and a thick hue strip inside it between his words and the button; no title, no hex field. CANCEL until the color changes, then CONFIRM, which dunks them and goes back (the button greys out during the dunk). (Mob 2)
- [ ] **The vat**: lit round its edge in soft white, set off from the dark room. (43 P24)
- [ ] **The vat's shot**: about 1.2 times closer from the bottom, so about a head and a half of rope shows above them. The panel has no picture, name or words now: just the color picker, much bigger, and the button. The vat's panel is shorter. (43 P25, P21)
- [ ] **After the dip**: it waits for the lab tech's line to be read before going back. (43 P26)

#### 13. Final battle
- [ ] **The Kaiju's powers**: all ten on touch: the usual three, and the other seven as a row of smaller buttons across the top right. Is the row fine, or should they sit differently (an arc round the three, a column down the right edge)? Place HUD's "Extra powers" moves and sizes the row. (Mob 4, Mob 1)

#### 14. On many screens
- [ ] **The dialogue panel opens and closes simply**: a quick slide and fade in, a quick fade out (no building blocks, strips or projector). The glitch stays. (44 S2)
- [ ] **The dialogue panel**: more room above the words. Each new line is made a step smaller if it wouldn't fit, so no line needs scrolling. The gap under the speaker isn't part of the scrolling words, so the line before doesn't peek out under the name. (44 L3)
- [ ] **The dialogue panel**: words and names a quarter smaller, a gap under the speaker's picture and name, and the name a little in from the picture. (43 P12)
- [ ] **Dialogue text** about twice the size (1.9x): names and words (since made a quarter smaller by 43 P12). (MP1 M4)
- [ ] **The dialogue panel's buttons** (the radar's GO! included): the panel's whole width, with room left, right, above and below. (43 P6)
- [ ] **Continue**: the panel's whole width at its foot, taller, bigger text; no "[ENTER]". (MP1 M14)
- [ ] **The objective**: shown once each time it changes (the green smoke words), a little higher than before (Punk Guy's, as your mock-up), over a dark haze. The desktop's objective title at the top is off on touch. (44 N1)
- [ ] **One at a time, in order**: the objective waits while a match outcome, unlock cards, a reward or take-over notice is up, or while you're not in control, and shows once they're gone. (44 N3)
- [ ] (Earlier objective smoke, since changed by 44 N1: in the middle, over the stick and buttons, every 10 s, a black outline, the words blinking bright three times. Tuning: `TICKER` in Touch/touchLayouts.js.) (43 P15, P19)
- [ ] (Earlier) each letter condenses out of a puff of smoke (middle first), holds a beat, then drifts up and apart; shown only while you're in control. (MP1 M13, M22)
- [ ] **The volume**: the touch menu's -/+ and the monitor's share one volume (its meter keeps up with either), kept on the device. (44 V2)
- [ ] **Menu**: no Controls on touch. (Mob 2)
- [ ] **The HUD and Device selects** in the menu open on iPhone. (MP1 M1)

#### 15. Device sizes, Place HUD and the iPad
- [ ] **The four sizes**: small phone (short side under 380 px), standard phone (380-410), large phone (411-599), tablet (600 up). The menu's **Size** picks one by hand ("Auto" goes by the screen). (Mob 3)
- [ ] **Place HUD** (in the touch menu, in a fight): the game holds with its scene still showing, and each part of the HUD gets a handle (Stick, Powers, Passives, Health, Menu, Objective, Extra powers). Drag to move; - and + size the chosen one; Reset puts it back. **Zoom** and **Panel** for this size too. **Move bar** shifts the bar out of the way. **Save** writes it into the game (Touch/touchTuning.json) on `npm run dev -- --host`; on `npm run phone` it's kept on that phone only, and says so. Each layout (1-4) keeps its own placement per size. (Mob 3)
- [ ] **Tablets** start with the HUD at 0.6x. On a 4:3 iPad the camera can show past the Peninsula map's bottom-left corner: worth raising the tablet's Zoom in Place HUD. (Mob 3; see MEDIUM 6, the iPad test)

---

## Backlog

### Music: one world (2026-12-03, from Jamie's /music review)
> Jamie: the score shouldn't feel hodgepodge, "like art of different styles"; pull the less-liked themes toward the liked ones. Anchor: "One Minute Warning" (Passengers, U2 + Brian Eno). The cyber title is approved. A shared motif only if it's sold: Claude suggested the title's leap only at story beats (title, Kaiju fight, final battle, credits), the shared sound doing most of the work.
> The order agreed: 1 shared sound, 2 Kaiju fight, 3 credits (from the cyber title: dancier, crazier, horns, Spanish guitar, the upbeat climax; stays on the credits), 4 teammate (new tune and instruments from Jamie's references), then the sad/final take riffed from it once approved, 5 final battle (the horn builds and breaks, then drums and the tune on bells or cymbals), 6 Lab escape (fuller, more serious, not 2D Mario), 7 Mermaid ("Club Baroness", Phantom Dust: a piano in a saloon, dreamy and futuristic like Cowboy Bebop; Claude's read of Jamie's recording: ~96 bpm, likely swung, D minor / Dorian, warm low-mids, little top, a lift at ~20 s), then the Aquarium battle from her once approved.
- [ ] **1. The shared tape sound** on every theme: played back off one worn tape (a slow wobble, gentle saturation, the top rolled off, a little low warmth, a faint hiss); about as loud as before. Compare with "Shared tape sound" in the /music mixer (on by default, in the game too). Hangs together better? Tuning: `TAPE` in Utils/music.js.
- [x] **2. Kaiju fight, funkier with DJ scratches** (approved by Jamie 2026-12-03) (Jamie's redo note: "add dj scratches and make it funkier"): 112 bpm with a light swing, a D minor (Dorian) funk vamp, the funk bass's octave pops, a clav, the bells quietly over them, ghost-note funk drums; the title's leap in a syncopated line on the treated lead; **a DJ scratching the Kaiju roar** (the two open bars that start it, the bar 8 fill, the last bar's break); the electronic roar at bar 9 and loose roar clips. Mixer: "DJ scratches (the roar)", "Clav (funk stabs)". Tuning: the title's `kaijuFight.cyber` in Utils/musicThemes.js, `fkGroove` drums; scratch patterns in `roarChops`.
- [ ] **3. Credits, the climax** **Update (Jamie, 2026-12-03): the trumpet and the guitar solo taken out, "the track sounds fine without them"; listen once more to confirm.** Was: (from the cyber title; the medley's still at /music): 128 bpm, 32 bars (about a minute, looping): the title's opening (bells, the roar); **the title's tune on a trumpet** over four on the floor, **horn-section stabs** on the offbeats and a disco octave bass; **a Spanish (nylon) guitar solo** over the flamenco run Dm C Bb A on the breakbeat (bars 13 to 20, a real plucked-string model); the tune again with the trumpet up high, the lift and the electronic roar; scratches in the fills. Loop bars 13 to 20 in the mixer for the solo. Tuning: `credits.cyber` in musicThemes.js; `cyTrumpet`, `cyHorns`, `cyGuitar` in music.js.
- [x] **4. The teammate, a new tune** (approved by Jamie 2026-12-03: "reminds me of an 80's/90's anime… nostalgia-vibes") (Jamie's redo: "a complete re-do… given the references I have given and the music I have approved"): trip-hop at 86 bpm, loosely swung ("One Minute Warning"); a warm **electric piano** comping on major sevenths (Cowboy Bebop, Club Baroness's piano; the Mermaid can share it); Eno's pad; the title's treated lead (a little louder) on a **new tune**; the gamelan bells now and then; a round sub bass. In **D major**, the title's and credits' key, so the final turn can take it to D minor. A faint roar on the radio (bar 10) and a slowed one in the breath (bar 15): what the teammate becomes. 16 bars: two of piano, the tune (8), its lift (4), a breath (2). As loud as the Kaiju fight (offline renders). Mixer: "Electric piano (the teammate)". The old take is under its other styles. Once approved: the sad/final turn riffed from it. Tuning: `teammate.cyber` in Utils/musicThemes.js, `cyKeys` in Utils/music.js.
- [ ] **4b. The teammate's final turn, riffed from the new tune** (Jamie: "the same techniques/effects" as the old slow take): the new tune slowed to 64 and in **D minor** (the Kaiju fight's key), **no drums**; the same electric piano, treated lead, Eno's pad and held sub bass; the chords darkened (Bb major 7 where G major 7 was, A7, A minor 7, G minor 7) and a dreamy E over Bb near the end; **the roar closing in**: on the radio (bar 6), doubled (bar 12), slowed (bar 15), then a reversed swell into the loop. About 1 dB quieter than the teammate. Plays as the teammate turns, and after (saved or destroyed). Its verdict is cleared for you to listen again. Tuning: `teammateSad.cyber` in Utils/musicThemes.js.
- [x] **5. Final battle: the horn builds and breaks** (approved by Jamie 2026-12-04 at 150 bpm: "It's perfect") **Update (Jamie, 2026-12-04: the fight is quick and chaotic, "make it faster"): 150 bpm (was 128), the slow build 4 bars (was 8: the horn on D, F, A, then the climb), the bells sooner; about 29 s a loop; the beat kept.** Was: (Jamie: "have this horn be the rising action that breaks and then a drum part starts with the main melody, maybe on bells or cymbals"): built on the new teammate tune in D minor (the final turn's), so it's the friend turned Kaiju. 128 bpm, 22 bars (about 40 s, looping). **The build (8 bars):** noir's brass swelling up a step each bar, then climbing in quarters, over a kick, toms and a snare roll; the roar reversed, swelling into the break. **The break:** the electronic roar and a crash. **The fight (14 bars):** the breakbeat, **the tune on the gamelan bells**, a rolling bass and a gated pulse (only after the break), crashes on the phrases, roar clips. Then it builds again. As loud as the Kaiju fight (offline renders); it grows from the build into the fight. Your review's style for it is now Cyber (Noir is still there). Mixer: "Counter-melody" is the horn, "Lead" the bells. Tuning: `finalBattle.cyber` in Utils/musicThemes.js; `cyHornSwell`, `cyBellLead` in Utils/music.js.
- [ ] **6. Lab escape, fuller and more serious** (Jamie: "I like the melody and tone, but… different instruments that feel fuller and more serious? this feels like 2D mario"): the same tune, chords and tempo (168) in the game's world: a dark, thick lead an octave down (two saws apart, a square under them), the gamelan bells doubling the tune quietly up high, the credits' horn stabs, a string section held, the rolling acid bass, the breakbeat kit with toms in the fills, a roar on the radio. As loud as the old take, the lead on top (offline renders). Your review's style for it is now Cyber (Synth is still there). Mixer: "Counter-melody" is the bells. Tuning: `labEscape.cyber` in Utils/musicThemes.js, `cyChase` in Utils/music.js.
- [x] **7. The Mermaid, a saloon piano** (approved by Jamie 2026-12-04: "wonderful!") (Jamie: "Club Baroness" from Phantom Dust, "a piano inside a saloon", an old western saloon but dreamy and futuristic like Cowboy Bebop): an original tune in its spirit (not its notes), from Claude's read of your recording: 96 bpm, swung, D Dorian (the world's D), warm. An old **honky-tonk upright piano** on the tune and its left hand on 2 and 4, a **walking upright bass**, laid-back swung drums (soft kick, rim clicks, hats), Eno's pad. **The lift** (bar 9, 20 s in, as in the recording): the title's treated lead joins on long notes like a **lap steel**, the drums open up. 16 bars, 40 s a loop. As loud as the teammate (offline renders). Mixer: "Counter-melody" is the lap steel, "Saloon piano, left hand" the chords. Plays on the Aquarium walk, her intro and her recruit choice. Once approved: the Aquarium battle riffed from it. Tuning: `mermaid.cyber` in Utils/musicThemes.js; `cySaloon`, `cyUpright` in Utils/music.js.
- [ ] **8-takes. All the Aquarium battle's takes, side by side** (Jamie, 2026-12-04: "share all of these attempts… so i can listen to all of them? I think we're getting farther away from the target"): at /music, the group **"Aquarium battle: the takes"**: 1 the saloon showdown (128, swung), 2 faster and lurching (172, staccato), 3 dueling jazz pianos, 4 the drunk spider's march (in the game now); each with Cyber and Tense, as it was when built. The first, pre-redo version is still the main Aquarium battle row's Synthwave and Noir. Tell Claude which is closest and what's right or wrong in each.
- [ ] **8-take5. Saloon showdown 2** (Jamie, 2026-12-04: take 1 made "more 'honky tonky'… more loose and wilder", with the reference's staccato; and on every take: an "artificial" or 8-bit feel "due to how fast the notes are playing"): at /music, "Aquarium battle: the takes" → **5. Saloon showdown 2**. Take 1 at its own 128 bpm (not faster): a honky-tonk upright (the real piano's sound, a third string out of tune: the jangle), the oom-pah left hand (bass on one and three, chord on two and four), the right hand in octaves from bar 9, notes cut short, every note a little early or late and louder or softer (chords rolled, sloppy, like a person), grace notes on the beats, the dry snare with flams; no pad. Tense: piano stabs, a rowdier kit, the lap steel. Not in the game yet: say if it should be. **Update (Jamie: the later takes "have a higher pitch… than the original", part of the computer feel): measured, take 5 had 6 dB more above 2 kHz than take 1. Darkened: the octaves from bar 9 now below the tune (they went up to D7), the piano's top rolled off, a darker snare for this take; now level with take 1 above 2 kHz, the same volume.** (The Tense mix-up: Tense is only the flood inside the fight; before the fight is the Mermaid's theme. Nothing was changed for it.)
- [ ] **The Kaiju's death: crackling fire, five to choose from** (Jamie, 2026-12-04, its /sounds note: "can you make it like crackling fire. do several attempts and let me choose"; and "yes add the death sounds too"): in /sounds' Recordings, **The Kaiju's death**: five fires made in code (1 bonfire, 2 burst into flames, 3 embers, 4 burning out with your roar 5 slowed under it, 5 the old gut rip then fire) and the three gut-rip recordings, each with ▶, Use and edits; as loud as the recordings. "Any at random" still plays the recordings until you pick. (Your picks so far, in the game: roar 5, 1 s, +3 semitones, -4 dB; the ah-woo-gah horn at -7 dB.)
- [ ] **The Kaiju's death: five more, short and with no drips** (Jamie, 2026-12-04: "i like 3 and 5… but both have drips… the kaiju exploding outward from his own internal fire… short and… not grating… (30 times at most per match)"): the drips were the little pitched tick in each big snap (a fading tone sounds like a drop); fires 6-10 have no tone in them, rounder and darker crackles, the top rolled off, 0.9-1.3 s (3 and 5 were 3-3.5 s): 6 inside-out (a rumble rising in him, the burst, a short crackle), 7 whumpf (a muffled fireball), 8 embers short (3 without drips), 9 the gut rip into fire short (5 without drips), 10 soft flare (the gentlest). Pick one in /sounds' Recordings.
- [ ] **The Kaiju's death: fire 9 in the game, 7 / 8 / 9 switchable** (Jamie, 2026-12-04: "i like 7,8,9, but let's go with 9 for now. can you add a toggle in dev tools… during a game"): fire 9 is the pick (/sounds shows it); the Sound (dev) panel has **Kaiju death: Fire 7 / Fire 8 / Fire 9**, which plays the one picked at once, switches it for the rest of the game, and saves it as the /sounds pick.
- [x] **Class sting cut** (Jamie, 2026-12-04: "yes, remove"): picking a third power plays the lock-in and the combo's ding only.
- [x] **The tests that failed at random, fixed** (Jamie, 2026-12-04: "yes please"): the long matches ran past 5 s with every file at once (now 30 s for all); the final fight's walk test put the player's Kaiju out in the open, away from the teammate's (it sometimes stood on the same tile, or got charmed); the playtest 16 camera test waits out the camera's 4 s hold on a death. 8 full runs clean in a row.
- [ ] **Batch 2026-12-04 (Jamie), to check in play:**
  - [ ] **Train brakes and doors gone** (the trains never stop): only the crossing bell and the train's arrival.
  - [ ] **Fades to black under the monitor's casing**: the fades between scenes are drawn inside the screen's picture now, so the ticker, the top buttons and the casing stay over them.
  - [ ] **The day map's sun smooth again**: playtest 46's darker ground had brought back the old hard disc, the moon's crescent and a green ring; the smooth sun pasted back into every frame (the rest of the map as it was).
  - [ ] **Subway: silence but for the fight**: none walking, at Punk Guy's intro or at his recruit choice; the fight plays Punk Guy's own theme. Training and sparring (every area): silent through their talk, the music once the fight's on. (The Subway has no tense moment: only the Rooftop's ghost rings and the Aquarium's flood have one.)
  - [ ] **Progress codes on the walking Peninsula**: each Map-to walk shows the code for the way so far at the top for 7 s as it begins (not over the recruit cards any more). The Lab fight's (CLONE) still shows as the final battle begins, with no walk after it.
  - [ ] **No caret for a greyed-out site** on the map (won with nothing left, or closed to co-op's guest).
  - [ ] **Rooftop sea**: the slanted drift moving right to left is gone (the twinkles and the surf stay).
  - [ ] **Rooftop camera**: only the ring's phase ghosts get the tight zoom; a Haunt's ghosts are followed at the usual zoom (elsewhere they still zoom in).
  - [ ] **Lab picker**: opens with nothing picked, all three chosen again; the first time, the pendants wait for Stompy's hello; Back and CANCEL put the old powers back.
  - [x] **/dialogue edits**: both saved and already in the game ("Agent Smith, we're coming for you." and "Man, he is strong... Maybe we could recruit {him}..."); committed.
- [ ] **Kaiju roar and siren: pick and edit at /sounds** (Jamie, 2026-12-04: "the current kaiju siren isn't quite right nor is the kaiju roar… add the clips to the tool… select one? and maybe we can make edits to it?"; "for kaiju siren: can you make an 'ah-woo-gah, ah-woo-gah' like siren?"). At the top of /sounds, **Recordings**: the 8 roar recordings, each with ▶, "Use this one" (or any at random, as before) and edits (start, length, pitch, volume), saved and used by the game's roar when a Kaiju first comes on screen. **The siren** (the radar call's loop with the red light): two new **ah-woo-gahs** made in code (an old car's horn, the game's default now; a submarine's dive alarm), two calls a loop on the siren light's flashes, or the glassy alert from playtest 47; a volume edit each. The Kaiju fight music's own roars are unchanged. Tell Claude what to change in any of them.
- [x] **8-chosen. The Aquarium battle is Saloon showdown 1** (Jamie, 2026-12-04, of all the takes: "let's just go with the first one, both the regular and the tense"): the game plays take 1 as first built, calm and Tense (the flood). The other takes stay at /music under "Aquarium battle: the takes" for reference; say if they should go.
- [ ] **8. Aquarium battle, riffed from the Mermaid** **Update 3 (Jamie, 2026-12-04: "still… too computer-y, especially with the rising piano notes that almost sound like rising bubbles"; a reference recording, "almost like a marching song, but for a spider that is drunk"; the tune of the take before the duel kept): **a drunk spider's march**. Claude's read of the reference: one crooked step a bar (low chord + snare with a flam, a chord a hair late, one with the snare a hair early, then nothing), notes crushed against the key a half step off, dry, piano and snare only. Built: the tune on a **real piano's sound** (stretched overtones, the high ones dying first, two strings beating, the hammer's knock), cut short and lurching; the left hand's crooked step; a **dry march snare with flams**; grace notes on the beats and a crushed cluster on three; no pad, bass or lap steel; the duel's runs (the bubbles) gone; 146 bpm, its bar the reference's step. **The flood:** the left hand pressing on, the bass drum, the snare dragging. A little quieter than the other battles on the meter, as it's sparse. Tuning: `aquariumBattle.cyber`; `march` in HARMONY_PATTERNS, `spCalm`/`spFlood` drums, `getPianoBuffer`.** **Update 2 (Jamie, 2026-12-04: "a bit too 8-bit… more jazzy? and like dueling pianos?"; the earlier notes kept: much faster, jaunted and staccato, the lurch): **dueling jazz pianos**: two fuller pianos, one left and one right (the music is in stereo now), trading the Mermaid's tune two bars at a time, each answering the other with runs, together in octaves for the last four bars; jazz chords (ninths); the eighth-note restrikes gone (the 8-bit part); in the flood, piano stabs in place of the gated pulse; a jazz kit (the ride's ding, ding-a ding, the hat on 2 and 4, snare comping); a little swing under the lurch. Still 172 bpm, cut short, lurching. Levels re-measured (calm, flood, light). Mixer: "Lead" is the left piano, "Second piano" the right.** **Update (Jamie, 2026-12-04: "much faster", "more jaunted and stilted / staccato… like a bike with two differently size tires"): 172 bpm (was 128); the piano's long notes struck in eighths, every part but the lap steel cut short; the swing replaced by a lurch: two bumps going round at different sizes (every 3 and every 5 sixteenths) push the notes early or late and louder or softer, so it stumbles unevenly but the same way each loop. Levels re-measured (calm, flood, light). Tuning: `wobble` and `staccato` in `aquariumBattle.cyber`.** Was: (Jamie: "riff off the re-do to create her battleground theme"): her saloon tune as a showdown, darkened (the major notes turned minor), 128 bpm, swung. **Calm:** her honky-tonk piano on the tune and on 2 and 4, the walking upright bass, a swung beat with rim clicks, Eno's pad. **The flood** ('Tense', the glass broken): the breakbeat with crashes, a gated pulse in place of the piano's left hand, and the lap steel on long notes. A roar on the radio in the last bar. Training and sparring: the light take, as before. As loud as the other battles in both states (offline renders). To hear the flood at /music: play it Tense. Tuning: `aquariumBattle.cyber` in Utils/musicThemes.js.

### Title music: pick the parts (2026-12-03)
> Jamie: likes parts of the cyber title take, not the Pokémon / Game Boy-sounding part (thinks it's the lead; the bells are cool). Claude: built a **mixer on /music**: play the title's "Cyber", then turn each layer off or on (lead, bells, stabs, bass, kick, snare, hats, gamelan hits, crash, toms, roar) and loop a range of bars; it's heard live. Copy the "To tell Claude" line under it and paste it here or in chat, plus what you like or don't in what's left, and the take gets reworked from that.
- [ ] Listen with the mixer and send the "To tell Claude" line.
> Jamie: off: Lead (the tune). Also: more synthetic roars, electronic, chopped up and playful. Claude: added **roar chops** (their own mixer switch, "Roar chops (playful)"): a yip at bar 4, a "ro-ro-ro-ROAR" stutter at bar 8, a gated skipping roar at bar 11, a reversed roar swelling into the big electronic roar at bar 13, another yip at bar 14, a tape-stop at the end. Lead: drop it, or a new lead? (asked in chat)
> Jamie: too EDM / modern, "too squee"; more 90s, unpolished, punk; Brian Eno over Dragon Con. Roars overlaid like the clips in Built to Spill's "Lie for a Lie" and Beirut's "Nantes"; tone and melody from Ghost in the Shell's "One Minute Warning" (the tune's OK, not the lead instrument). Claude: the sped-up yips, stutters and gates are gone; the roars are now **clips** at their own pitch or lower: off a tape (cut off sharp, a little hiss, the pitch wobbling), through a radio (narrow, clicks either side), doubled out of sync, one slowed to half speed under the break (Eno), and the reverse into the big roar; each lands a little loose of the beat. The lead is a new **treated, sustained guitar-like tone an octave down** (dark, slow swell, tape wobble, long echo).
- [ ] **Roar clips**: hear them at /music (the title, Cyber): radio at bar 3, tape clip at bar 7, slowed under bars 9 to 10, doubled at bar 11, reverse into the big roar at 13, radio at 14, clip at 16. Keep, cut or change each. Tuning: `roarChops` in Utils/musicThemes.js, kinds in music.js `playRoarChop`.
- [ ] **The new lead**: the tune an octave down on the treated tone. Better? Tuning: `cyTape` in Utils/music.js, `leadOctave` in the title's cyber take.

### Playtest 48 (2026-12-04 evening, all high)
- [x] 48.1 Kaiju terminated / match won sound: carried on into a fanfare, "buhh buhh buh-buhhh!" BUILT: the old arpeggio and chord, then a brass call G-G-G-C (the last held, with vibrato).
- [x] 48.2 Bob's unlock card: "Hazmat Bob". BUILT (with names on; "Hazmat Worker" with them off).
- [x] 48.3 Unlock notifications at the top of the screen: the KAIJU code's smaller font size, all of them. BUILT.
- [x] 48.4 Lab picker, first time: Stompy's "Hi, I'm Stompy" intro; every button on the screen off during it (not the main monitor's Quit); and off during the first "Pick three abilities" while the icons flash, if the first picker did that. BUILT: the Feed / Pet / Clean up buttons off through his hello; the pendants were already off until "Pick three", and Back to Lab is off with nothing picked. The first picker (Agent screen) never turned buttons off during its line, so nothing more there.
- [x] 48.5 Kate's vat dunk scream: pitched up, more feminine. BUILT: five takes at /sounds ("Kate's scream in the vat"), Take 1 (x1.5) the default; only its volume edit applies in the vat.
- [x] 48.6 Power keys and HUD order: one of each kind first (attack, defense, utility), each kind's shortest cooldown first; then the seconds by cooldown; no gaps (Jamie confirmed 2026-12-04: Fire + Lightning + Bubble is 1 Fire, 2 Bubble, 3 Lightning). BUILT.
- [ ] 48.7 (Jamie's note to self) the screams of the Mermaid, Ghost Girl and the dunkers: quieter.
- [x] 48.8 "Terminated": never behind the unlock cards while they show; at the bottom of the screen when they don't. BUILT: raised above the cards while they show.
- [x] 48.9 Aquarium flood cutscene: the glass shattering and the water flooding sounds (not playing). BUILT: both now play as each glass panel breaks (they played before the camera got there, under the scream).
- [x] 48.10 Aquarium objective "Defeat Aquarium Worker Summer": the notification wraps if needed, the ticker shows all of it. BUILT.
- [x] 48.11 Rooftop phase ghosts' zoom: pulled back, a slight zoom in from the usual camera. BUILT: x1.15 for the Rooftop's ghosts (it was x1.6).
- [x] 48.12 Progress code: a blank screen after a Peninsula fight, before the Agent's call: 7 s, the code 5 s of it (0.5 s fades), Enter skips. BUILT: before each "Map to" call (after a Peninsula fight) and CLONE before the final battle; the map walks no longer show it.
- [x] 48.13 Lab battle (and the final battle): the music flips between the battle theme and the non-battle one after the dialogue. BUILT: each Agent drop played the Agent sting over the battle music; no sting once the fight is on.
- [x] 48.14 After the Lab battle, straight to the transformations on the Peninsula (no 30-Kaiju fight): panel dialogue on the Agent's defeat and the team as the Peninsula's protectors; the transformation speech balloons into the panel; the pans to each as now; retries of the teammate's Kaiju fight start after the dialogue; the player says "Forgive me, <teammate>." BUILT: no radio call and no Kaiju; new lines "peninsula.finalTurnIntro" (Claude's draft, check at /dialogue), then the turn as before. Its lines were already going to the panel in the code; if balloons still show, tell me where.
- [x] 48.15 The main monitor's content never over its casing (the credits were over the button group). BUILT: the credits, notices and flashes now draw inside the screen's picture, under the casing.
- [x] 48.16 After the credits: back to the start screen (New Game / Multiplayer / Settings), the Multiplayer button unlocking with an animation (NEW). BUILT: monitor off, back on at the mode buttons; Multiplayer shows locked a beat, flickers on, flares with the unlock ding, NEW tag stays.
- [x] 48.17 Multiplayer's Host / Join screen: the logo showing whole and centered (it was too big, off-center, over the buttons). BUILT: the small logo, as on the mode screen.

### Playtest 47 (2026-12-03, desktop Chrome): all built, please check (Review checklist, tagged `47`)
> Claude: two notes. (13) The alert's license is CC BY-NC 4.0: non-commercial use only, with credit; fine for a free portfolio game, but it would have to go if the game were ever sold. (12) "The fire siren doesn't work": I took it out of the radio calls only; the Peninsula fights still have it. Say if it should go from the fights too.
> Jamie (2026-12-03): remove the siren from the fights too; the license is fine (the game is free, the sound won't be reused commercially). Claude: done; the siren sound isn't played anywhere now. Its recording and credit are still in the project: say if they should go.
1. **Landing, no flash**: the full Peninsula shows for about half a second before the iris opens. No flicker of the scene before it.
2. **Landing, the iris centered** over the "I" in "Kaiju" (it's a little right).
3. **Landing, the iris animated, with perspective**: its inner points pull back and forth (twinkling); its points longer at the top and bottom, shorter at the sides, as if dragging back over the sky and the land (the "racing toward a far-off place" or magic-racing-over-the-land look).
4. **Title music, a new version with energy**: the Noir one is loved, but brooding and sad; try a more energetic, upbeat take (references: Akira's motorcycle scene; Ghost in the Shell (1995)'s end credits, "One Minute Warning" by Passengers). Kaiju roar elements, the roar clearly electronic in parts.
5. **Start screen**: remove the "ticking" drips sound.
6. **The screen-off sound**: removed on Quit from the start screen, and everywhere else.
7. **Landing after Quit, bug**: the helicopter and roaring Kaiju sprites start far off camera, then slide and resize into place. They should just be there.
8. **The reverse zoom (Quit to the landing)**: no long hold in the apartment; one steady move with an ease-in, so the apartment shows a little longer and the zoomed-in city goes by quickly.
9. **The Agent's name label** (avatar select and picker): the full "Agent Smith", bigger (your mock-up's size and place; smaller font to fit both words).
10. **Controls button**: disabled on the start screen; enabled once it's first shown in the first Peninsula fight (the controls modal, a future feature); disabled again back at the start screen.
11. **Eye cursor** on the Lab computer from Settings: not happening.
12. **Radio calls**: remove the sonar; the fire siren doesn't work either.
13. **Radio calls, a new alert**: `newlocknew`'s "UIAlert_Glassy Tonal Alert Signal 1" ([freesound 808524](https://freesound.org/people/newlocknew/sounds/808524/), credited), punched up (high pitch in parts), in sync with the siren light's turning on the monitor.
14. **Start screen with Continue / New Game**: the logo sized and spaced to fit above the buttons (it's cut off by them).
15. **Continue**: the power picker flashes for a moment on the way; show only the scene you're continuing to.
16. **HUDs**: remove the electricity (the likely cause of a big slowdown); keep the steam, and add steam at the bottom to make up for it.

### HIGH
1. Check the playtest 41 items and the ones still open from 39 + 40 (in the Review checklist, tagged `41` and `39/40`).
2. HUD drawing area too small: the HUDs get cut off on the right (and maybe the bottom) when they bob around and when they crash and burn. The right side is worth fixing; the bottom maybe not.
   > Claude (2026-11-25): fixed, please check. It wasn't the HUDs' own canvas (it has 700 px of room all round) but the game frame: it clipped everything at its edges, a line from before the apartment, now in the middle of the room. The frame no longer clips, so the HUDs can bob and crash past it (right and bottom both), as can the console flying off and anything else crossing it. Checked: the start screen, avatar select, the picker, the console flying off, the HUDs flying in, a fight.
3. Apartment room: built, waiting on Jamie's playtest.
4. Playtest 42's bugs: built, please check (Review checklist, tagged `42`).
5. Playtest 43: built, please check (tagged `43`).
6. Playtest 44: built, please check (tagged `44`).
7. Playtest 45: built, please check (tagged `45`; item 21 needs your repro).
8. Playtest 46: built, please check (tagged `46`).

### MEDIUM
1. Main monitor and side tech mock-ups: Jamie makes the mock-ups (monitor casing, side monitor and console scales), then Claude matches the code to them. The casing mock-up of 2026-11-25 (thicker border, grilles, volume buttons) builds toward this.
   > Claude (2026-12-01): mock-ups in (UI_main_monitor/EXPORTS); now HIGH, on `feature/monitor-mockups`. **Phase 1 built: the Monitor (dev) panel** on the game page (top right; "◀ to the left" moves it). Tune the inner border, the buttons, the ticker and the siren stand-in, then Save. Phase 2 (lighting, casing shape, holo grid, turning siren, side column, bios, Agent's label) waits for your go.
   > Jamie: layout saved; go for phase 2.
   > Claude (2026-12-01): **Phase 2 built (97e3b1a), please check** (Review checklist, tagged `Mon`), then (6d4df42) the vat voices, the credits for them, and two phone fixes (also tagged `Mon`).
2. Mobile and responsive layout, one feature:
   - breakpoints and a placement tool (layout phase 4);
   - cqw sizing on all the UI;
   - iPad and iPhone sizing;
   - controls: a virtual joystick on the left and three ability buttons on the right, all clear "Liquid Glass";
   - framing: the apartment only during the landing zoom, then a tighter game frame without the monitor and side elements, and no drink mechanic.
   > Claude (2026-11-28): agreed with Jamie and started on `feature/mobile`. Four steps, all built (see "The mobile steps" under Notes below). Everything to check on a phone is in the Review checklist's **Mobile** part. Jamie playtests once all steps are done.
   - (Step 1's checks, all ticked: moved to DONE.md, 2026-12-03.)
3. Tab icon (favicon):
   - The roaring right-hand landing Kaiju (facing left, silhouette) with the purple lo-fi fire mid-spew.
   - A tool for it: a static mid-spew Kaiju and fire; rescale and place both; a framing circle Jamie sizes and places; an inner circle where a fade starts, fully clear by the outer circle; export.
   - Then Claude makes the icon set as for SpellCraft (../QuickCast): favicon.ico (16/32/48), favicon-32, apple-touch 180, icon-192, icon-512, a webmanifest, loaded with the first loader.
   > Claude (2026-11-25): the tool is built: open `localhost:5180/icon` (dev server). Pick Kaiju, Fire or Circle; drag to move, mouse wheel to scale; sliders for everything. Previews at 16, 32, 48 (on a dark tab, a light tab and clear) and 180. **Save** keeps your settings (iconTool.json); **Export 1024 px** downloads the image and writes it to `public/icon-source/kaiju-icon.png`. When you're happy with it, tell me and I'll run `scripts/makeIcons.py` (ready) to make the icon set and add the tags to index.html.
   > Claude (2026-11-25): made from your final export: favicon.ico (16, 32, 48), favicon-32.png, apple-touch-icon.png (180), icon-192.png, icon-512.png and site.webmanifest in `public/`, and the tags in index.html. Tick this item when you've seen it in the tab and I'll move it to DONE.md.
4. The zoom in from the landing, its issues (Jamie, 2026-11-26). Fixed 2026-11-27 (Misc2): the three checks are in the Review checklist, Desktop > Landing.
5. 80s synthwave music (Jamie, 2026-11-28; its own branch). Re-theme the current music as 80s synthwave: keep the tracks Jamie likes (most of them) and change their sound, and rewrite any that don't carry over.
   > Claude: doable in the same code-made music system: a third style beside "8-bit" and "synth", with gated-reverb drums, detuned saw pads and leads, arpeggiated bass, chorus and a big hall. Each theme keeps its tune and chords; the ones that don't suit it (likely the punk and Kaiju fight, at 152 bpm) get new parts. You'd review them on /music as now.
   > Claude (2026-11-28): **built on `feature/synthwave`, please listen at /music** (run `npm run dev`, open `localhost:5173/music`). "80s synthwave" is now the first button on every theme, and the game's own style for every theme you haven't picked another for (it was 8-bit). The tunes and chords are all yours; the sound is new: detuned saw leads with a long echo, brass stabs, wide chorused pads under the chords, a rolling or pumping bass, plucky arpeggios, a punchy kick, the gated-reverb snare and big falling toms, in a large hall. Each theme has a flavor (shown after its description):
   - **Outrun** (warm, driving, a night drive): the teammate (four on the floor, a pumping bass), the Peninsula map (a little faster, 104), the title (epic: its low line now synth brass), the Agent (noir: a gated backbeat in place of the rim clicks, less swing), the avatar select/picker theme (unused).
   - **Darksynth** (heavy, menacing): Punk Guy and the Kaiju fight (same tempo and drums you liked, a rolling sixteenth bass, a growling saw on the power chords, a tom roll into a crash in the Kaiju fight's fill), the Subway, Rooftop, Aquarium and final battles, the Lab escape.
   - **Dreamwave** (soft, hazy): Ghost Girl (a glassy bell for the music box), the Mermaid (a soft half-time beat added), the teammate's slow take, the Lab, the Sewers.
   - Measured: as loud as the other styles, no clipping. In the game the Sound (dev) panel's Style has "all 80s synthwave" too.
   - The listen is in the Review checklist, Desktop > Dev tools.
6. **Test the site on an iPad** (Jamie, 2026-12-01). The iPad needs its own zoom, scale and wrapper aspect ratio (noted earlier); check the touch layout, the HUDs, the dialogue panel and the radar's buttons there.
7. **Backlog clean-up** (Jamie, 2026-12-01; MEDIUM):
   - remove the items that are done (into DONE.md, as usual);
   - move a tool tied only to done items to the bottom of the Tools table;
   - add a column to the Tools table showing which remaining items each tool is for, naming the feature.
   > Claude (2026-12-03): done, please check. Only ticked boxes moved (mobile step 1's eight, and the sound system's three): everything else is built but waiting on your check, so it stays. The Tools table has the new column, ordered by what's still open; the Level editor, Class review and Press-key effects have nothing open and sit at the bottom. The Monitor (dev) panel was missing from it and is in now.
   > Claude (2026-12-03, later): as you asked, every check is now in the one Review checklist (Desktop, then Mobile, by screen in playthrough order), all as `[ ]`; the playtest sections it replaced are gone, their non-check notes kept under "Notes from the playtests".


### END OF PROJECT
- **Report Issue** (Jamie, 2026-12-03). A Pause modal on desktop too, with a "Report Issue" button. It opens a form: a "Describe the issue" heading, a multi-line text box under it, and a right-aligned Submit button below. Reports come to Jamie's email, privately.
  - **Decided (2026-12-03):**
    - **Host:** the game goes on Netlify.
    - **Sending:** Submit goes to a small Netlify Function. The function sends the report on to the email service (Netlify Forms, or another free one), so it arrives in Jamie's email and stays private.
    - **Key:** any key lives in a Netlify environment variable, read only inside the function. Never prefix it `VITE_`: Vite would copy it into the game's code, where anyone can read it.
    - **Daily limit, for everyone:** one report a day in total. The function keeps the count and refuses a second one, so editing the page or the button can't get round it.
    - **Bad words:** the function checks the text before sending (a word list such as `obscenity`, or a moderation service).
    - **The button:** the modal opens at once. The game asks the function whether the service is up and whether today's report is still free (the last 24 hours). The button pops in only if both are yes. The check runs once, the first time the modal opens.
    - **Size cap:** on the text.
  - **Not chosen:** a GitHub issue from Jamie's key in the page (anyone could read it), and a prefilled "new issue" link (it needs the player's GitHub account, and nothing can be filtered).

### LOW (Jamie's order, before merging to master)
1. Re-enable localStorage saves: one compressed save of all unlocks, maybe one-word codes read on load or on Play.
   > Claude (2026-12-03): **built on `feature/saves` (d139dd0), please check** (Review checklist, tagged `Saves`: the start screen, Settings, each milestone's progress code, the finale, the dev tools). In the dev build, untick **Fresh visit** in the dev panel to test it.
2. Sound system: 42 proposed effects waiting on Jamie's review. The volume buttons and bars exist for it (`VOLUME_LEVEL` in PlayWindow.jsx).
   > Claude (2026-11-25): built for your review at **/sounds** (dev server): 94 sounds, all made in code (no files). The landing's and the shelved final battle's are left out, and so is music. Each has where it plays, a Play button, Approve / Redo / Cut and a note; your verdicts save to `src/Game/ReactComponents/SoundReview/soundReview.json`. Nothing plays in the game yet.
   - (The review, putting the sounds in and the music question, all ticked: moved to DONE.md, 2026-12-03.)
   - **Music: the themes (2026-11-26).** Each is an original loop; each theme's check is now on its screen in the Review checklist (tagged `Mus` and its number below).
     - Character themes (each shared with that area's walking level): 1 Sleazy Agent (the Street; a ~4 s sting whenever an Agent shows), 2 Punk Guy (the Subway), 3 Ghost Girl (the Rooftop), 4 the Mermaid (the Aquarium), 5 the teammate.
     - Battle themes: 6 Subway, 7 Rooftop, 8 Aquarium, 9 Kaiju fight, 10 Final battle, 11 Lab escape, 12 Multiplayer (struck), 13 Training and sparring (the lighter battles).
     - Places: 14 Peninsula map, 15 the Lab, 16 the Sewers.
     - Screens: 17 Start screen (the landing too), 18 Avatar select and picker (unused: the Agent's theme plays there), 19 Credits (a medley).
     - Not on the list: win and lose (the approved win/lose stings cover them). Cutscenes and dialogue keep the scene's music, turned down under the words.
   > Jamie (2026-11-26): both versions of each (8-bit and not); keep #5; #13 yes (lighter battle versions); multiplayer needs no theme of its own (its setup reuses the menu music); the landing plays the title too.
   > Claude (2026-11-26): all built. #12 struck: multiplayer fights play their battleground's battle theme. #14 (the Peninsula map) kept; strike it if you meant that one. Sparring plays the lighter battle, like training. The teammate's own theme (#5) now plays only in the credits; its slow take plays at the final turn, and the final battle is built on it. Where else should #5 play?
   > Jamie (2026-11-26): a dev option for 8-bit or not; dev toggles for music and sound effects; approve or redo music and sounds in the game with a comment box; redo the Kaiju fight; the volume controls hooked up.
   - The built checks (2026-11-26) are in the Review checklist, tagged `Snd`.
3. A controls info modal with an image, for mobile and desktop, replacing the current pop-up.
4. Make the before-AI / after-AI video and upload it to YouTube.
5. README:
   > Claude (2026-11-25): a first draft is in [README-draft.md](README-draft.md), marked TODO where it needs you (links, GIFs, credits for art, fonts and sounds). It also notes there's no LICENSE file in the repo, though the old README links one. When you're happy with it, it replaces README.md.
   - credits and attribution;
   - the project synopsis;
   - the tools built during development and what each solved;
   - the before/after YouTube link and the trailer link;
   - a link to the commit showing the game before AI;
   - images and GIFs.
6. In-game credits: a final pass after sounds and all game data are in.
7. Remove old files.
   > Claude (2026-11-25): the audit is in [OLD-FILES.md](OLD-FILES.md): 7 source files and about 16 MB of images nothing uses (which the loaders preload today). Tick the ones to remove there; nothing's been deleted.
8. Match the window picture's little monitor to the Kaiju-Vision.
   > Claude: not yet placed in Jamie's order.
   > Jamie: please clairfy above question/request/statement... the main monitor is no longer "Kaiju-Vision" but the item is "8" in the order
   > Claude: thanks, it's #8. The item is about the small monitor you see through the apartment's window in the landing zoom picture (2-window.png): it should match the game's main monitor. Its original problem (a white casing there, black in the game) is likely already gone: on 2026-11-25 the window's inside was replaced with the relit apartment, whose monitor is dark. What's left is matching the shape, and the main monitor's casing is about to change in the casing ticket (thicker borders, grilles, volume buttons). Suggest: keep #8, and do it once the casing redesign is final. OK?
   > Jamie: Ok, sounds great.

### STRETCH
- A photorealistic landing page (Jamie, 2026-11-28; its own branch). Redo the landing in a photorealistic style, keeping the current scene layout (the Peninsula, the water, the Kaiju, the city lights, the moon).
  > Claude: the scene is code-drawn pixel art in layers now. A photoreal version would most likely be made images (generated or painted) set into the same layers, with the code-driven parts (traffic, lights, buoys, the sea Kaiju) restyled to match. A test of one layer would show what it takes before the rest.
- Player hand and drink obstacle (desktop only):
  - The hand drums on the desk; every 2–5 minutes of game time it sips coffee for 5–7 s, blocking part of the view.
  - It only happens while Pause is enabled (fights), and pausing beats it: the sip runs on real time, so it finishes while the game is paused.
  - With a warning before it starts, partial cover, never in the hardest moments, and an off option.
  > Claude: open question: if the player pauses during the warning, does the sip still happen during the pause, or is it skipped?
  > Jamie: yes, sip / hand movement is not main monitor "game content." It cannot be paused by pausing the game on the main monitor. If game content transitions to an unpausible section (like during cutscene, dialogue, or walking scene)... delay transition(?) until sip is complete (do not show "Paused" or anything, just stall the game until sip no longer blocks screen...) user should not notice due to screen being blocked.
  > Claude: got it, noted for the build: the sip is apartment content, so pausing never stops it; a sip that starts always finishes. If the game reaches a part that can't pause (a cutscene, dialogue, a walking scene) during a sip, the game quietly holds just before it, with no "Paused" shown, until the mug is down and the screen is clear.

### SHELVED
- The trained NPC AI.
- Ghost Girl's ghostly comeback.
- The settings and ability editor.
- Editor links.
- A chunkier monitor stand and border.
- The ability picker's yellow circuit background.
- Refresh the dialogue viewer summaries.

### Other open lists
- Flaky tests (found 2026-11-28): the full test run fails a different test on some runs (the full match, the Mermaid's stairway, the final fight's Kaiju), on the commit before the mobile work too (e62581a); each passes alone. They lean on random rolls and the run's timing. Worth making steady (seeded randomness) at some point.
- Multiplayer playtests 2–4. Playtest 2 has 4 questions for Jamie: heal, ragdoll layer, New Match label, turned Kaiju.
- Review the dialogue polish in /dialogue (MEDIUM).

---

## Notes from the playtests (not checks)

The playtest lists' checks are all in the Review checklist; these notes went with them.

- **Playtest 42** (2026-11-28): your answers: bugs first, the rest medium; sound effects get two new styles each (synthwave and more realistic), picked per sound at /sounds; every theme but the ones you like (Agent, Punk Guy, Mermaid battle, Sewers) gets more synth and staccato; every walking Peninsula is daytime but the last one, before the Lab. The daytime map is a recolor of Map.gif, its sea tile and the east bridge, frame by frame (`scripts/peninsulaDay.py`).
- **Playtest 43, P5. The menu's dropdowns in `npm run phone`**: not a bug. The built game hides the tuning tools (the HUD layout, the screen-size preset, Place HUD). On the phone, open the game once with `?tune` on the address (for example `http://<your PC's address>:4173/game?tune`) and they show from then on; `?tune=off` hides them again.
- **Playtest 44, your question: the blurry Peninsula (IMG 9457, 9459).** Probably not the battery level itself, but Low Power Mode (which iPhone turns on near 20%) slows the graphics, and Safari then keeps a low-resolution copy of the zoomed scene. The camera's zoom changes made it worse: Safari redraws the scene sharply only when it settles. The fixed fight camera (44 S1) means the zoom no longer changes. If it's still blurry with Low Power Mode off, tell me.
- **Mobile playtest 1, testing with the fast build.** The dev server (`npm run dev`) runs React's slow development mode; on the phone that was a big part of the slowdown. Run `npm run phone` (it builds, then serves the build on your network) and open the Network address it prints, adding `?tune` once (e.g. `http://192.168.x.x:4173/?tune`) so the HUD and Device switches stay in the menu. `npm run dev -- --host` still works for quick looks.
- **Mobile playtest 1, M5. Teleport zoom**: undone at your request (the camera still zooms in close near your own Teleport's wormholes, as before). Nothing to check.
- **The mobile steps** (`feature/mobile`), all built:
  1. Touch mode, the full-screen game, the touch HUD (plus mobile playtest 1).
  2. The screens before a level, on touch (Jamie's spec, 2026-11-28): the start screen (a phone goes straight to single player; an iPad keeps the mode screen); the avatar select (the Agent's side-monitor content on a screen behind and between the characters; tap a character to go on); the power picker (the Agent's panel on the right, the picker on the left, one BACK/PLAY button); the Lab's picker (one CANCEL/CONFIRM button); the color vat (the picker inside a widened panel, clear of the avatar and the drips); no Controls in the menu; the avatar select to the picker by 1.5 s (desktop too).
  3. Placement tool and per-device tuning: four presets by screen size, not by brand (from StatCounter's mid-2026 figures and this year's iPhone sizes). playWindow.json's "section per device" isn't needed: on touch there's no monitor window; each size's tuning is in touchTuning.json.
  4. Polish (tap to start, performance, the final fight's extra powers). Performance: done in mobile playtest 1's fixes; test it on `npm run phone`.
- **Open question (mobile step 2)**: the powers' details (what each does, "Recommended") were on the side monitor; on a phone they're nowhere now. Show the tapped power's details in the Agent's panel? (asked in chat)
- **Known, left as they are (mobile)**: cutscenes' whole-scene shots leave black at the sides on a phone (the scenes are drawn for 16:9).

(Your ticked items from playtests 39 + 40 are in [DONE.md](DONE.md).)

---

## Done
Moved to [DONE.md](DONE.md).
