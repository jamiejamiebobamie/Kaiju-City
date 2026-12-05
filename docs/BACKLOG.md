# Kaiju City: backlog and playtest checklist

A shared list between Jamie and Claude. Claude reads it at the start of each session and keeps it up to date.

**How to use it**
- Every built item waiting on Jamie's look is in the **Review checklist** below, by platform, then by screen in the order a playthrough reaches them. Tick a box once you've reviewed it: `- [x]`.
- To comment, reply or ask, write an indented line under the item, starting with your name:
  - `> Jamie: ...` for Jamie's notes.
  - `> Claude: ...` for Claude's answers.
- New items can go anywhere. Claude will sort them into place and ask about anything unclear.
- Once Jamie marks an item done, Claude moves it to [DONE.md](DONE.md), into its section there (newest at the top).

Last updated: 2026-12-04.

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
- [ ] **Quit's zoom back**: the zoomed-in city goes by quicker, not lingering with the title. (49.1)
- [ ] **The iris follows a box**, 3 wide by 1 high, as it opens (the box itself unseen); its perspective from the box. (49.2)

#### 2. The room and the monitor (seen from the start screen on)
- [ ] **Screen content under the casing**: the credits, notices and flashes inside the screen's picture, never over its buttons. (48.15)
- [ ] **Quit during play**: the monitor stays centered all the way to the start screen. (49.4)
- [ ] **Continue**: no fade over the whole browser window. (49.9)

#### 3. Start screen (PLAY, Continue / New Game, Settings)
- [ ] **With Continue**: the room at the top used. (49.5)
- [ ] **New Game after KAIJU** (or any unlock code): the campaign has nothing opened by the code: the first picker's powers, the Hazmat Worker, the map's sites as a fresh game. (49.3)
- [ ] **Host / Join**: the logo small and centered, clear of the buttons. (48.17)

#### 7. Peninsula fights (1–4; Peninsula 1 first)
- [ ] **The win sound** goes on into a fanfare, "buhh buhh buh-buhhh!". (48.1)
- [ ] **Progress code screen** after each Peninsula fight: black, 7 s, the code for 5 s of it with 0.5 s fades; Enter skips. (48.12, 49.6)

#### 8. Street
- [ ] **Progress code** after the Street (NEON, or HAZMAT with the Hazmat Worker found): the code shows on the blank screen. (Saves, 49.6)

#### 9. Map walks (the walking Peninsula)
- [ ] **The map's sites** follow the campaign only: the Rooftop open until her training is done, whatever codes were entered. (49.3)

#### 11. Recruit choice and Terminated (the Subway's first; the Rooftop's and Aquarium's too)
- [ ] **"Terminated"** never behind the unlock cards. (48.8)
- [ ] **"Hazmat Bob"** on his card (names on). (48.2)
- [ ] **Unlock notices** at the top: the code's smaller size, all of them. (48.3)

#### 13. Rooftop
- [ ] **Phase ghosts' zoom**: a slight zoom in (x1.15, was x1.6). (48.11)

#### 14. Aquarium
- [ ] **The flood**: the glass shatters and the water floods as each panel breaks. (48.9)
- [ ] **"Defeat Aquarium Worker Summer"**: the notice wraps if it must, the ticker shows all of it. (48.10)
- [ ] **Tank refraction** only where it belongs (not on the marked parts). (49.10)

#### 15. The walking Lab (the Agent, his computer, the Lab picker, the color vat)
- [ ] **Lab picker, first visit**: Stompy's "Hi, I'm Stompy", Feed / Pet / Clean up off through it. (48.4, 49.7)
- [ ] **Kate's dunk scream** higher (5 takes at /sounds, Take 1 in the game). (48.5)
- [ ] **Tanks 1 and 2**: the left group's middle tank is 1, its right one 2. (49.8)

#### 16. Lab trap
- [ ] **The recruit's and teammate's lines**: a pause, the camera in on each speaker in turn, their balloon by them. (49.11)
- [ ] **"That swanky Agent"** (no "Smith" in that line). (49.12)

#### 18. Lab fight
- [ ] **The music** stays on the battle theme (no Agent sting at each drop). (48.13)

#### 19. Final battle
- [ ] **Straight from the Lab** to the team on the Peninsula: no radio call, no Kaiju; their words on the Agent gone, then the turn; "Forgive me, Brett." (48.14)
- [ ] **The team spreads out** in the teammate's "we'll be here" line before the turn. (49.13)
- [ ] **The player's Kaiju** says they have every power. (49.14)

#### 20. Finale and credits
- [ ] **After the credits**: back to the start screen, Multiplayer unlocking (flicker, flare, NEW). (48.16)

#### 21. Multiplayer
- [ ] **Color vat**: Dunk as big as Play, "Back to Lab" small on two lines. (Mon)
- [ ] **Multiplayer match** music (#12, struck): its fights play their battleground's battle theme; its setup reuses the menu music. (Mus 12)

#### 22. On many screens (check anywhere)
- [ ] **Power keys and HUD order**: one of each kind first (attack, defense, utility), the shortest cooldown first; then the seconds; no gaps. (48.6)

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

### Playtest 49 (2026-12-04 night, desktop Edge; taken as all high, as 46–48 were)
The checks are in the Review checklist, tagged `49.n`, under their screens.
1. Quit's zoom back: the zoomed-in city (with the title showing) lingers; it reads as part of the logo.
2. The landing iris: its points follow an invisible box, 3 wide by 1 high, centered and growing; the perspective from the box too.
3. Unlocks: KAIJU and the other unlock codes are for Multiplayer; a single-player New Game has nothing opened by them (the picker's powers, the Hazmat Worker and the Rooftop were all open). The campaign's own progress (and progress codes) decide what's open there.
4. Quit during play: the monitor stays centered (it went to the side-content place and back).
5. Start screen with Continue / New Game: use the room left at the top.
6. Progress codes: none after Peninsula 1 or the Street (the blank screen showed after the Street, with no code).
7. The Lab picker's first visit: Stompy's hello didn't show ("Pick three abilities" did).
8. The walking Lab's tanks: 1 and 2 one tank to the right (the left group's middle is 1, its right one 2).
9. Continue: the whole browser window faded to black; no full-window fades on desktop.
10. Aquarium: the tank refraction off the marked parts of the background ([marked 1](images/aquarium-refraction-1.png), [marked 2](images/aquarium-refraction-2.png)).
11. Lab trap: a pause and a pan in to each speaker (the recruit, then the teammate), centered on them and their balloon, as in the Rooftop and Aquarium fights.
12. "That swanky Agent Smith..." to say just "that swanky Agent" (the names swap was adding Smith).
13. Final battle: during the teammate's "we'll be here" line the team spreads out (the teammate to the top Peninsula's left, facing west or north; the recruits in its north-west, not bunched; the player to the right edge) before everyone turns.
14. Final battle: a line for the player as a Kaiju saying they have every power.
15. Backlog: the controls image shows all ten number keys as power keys (with LOW 3, the controls modal).

### Playtest 48 (2026-12-04 evening, all high): built, please check (Review checklist, tagged `48.n`)
1. The win sound carried on into a fanfare. 2. "Hazmat Bob" on his card. 3. Unlock notices at the code's size. 4. Stompy's hello on the Lab picker's first visit, buttons off during it. 5. Kate's dunk scream higher. 6. Power key order. 8. "Terminated" clear of the unlock cards. 9. The flood's glass and water sounds. 10. "Defeat Aquarium Worker Summer", the ticker whole. 11. The Rooftop ghosts' zoom slight. 12. The progress code screen. 13. The Lab fight's music. 14. Straight from the Lab to the turn. 15. Screen content under the casing. 16. Multiplayer unlocking after the credits. 17. The Host / Join logo.
- [ ] 48.7 (Jamie's note to self) the screams of the Mermaid, Ghost Girl and the dunkers: quieter.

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
   - [ ] The image shows all ten number keys (1–9 and 0) as power keys. (49.15)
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
