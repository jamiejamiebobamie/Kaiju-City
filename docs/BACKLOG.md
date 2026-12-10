# Kaiju City: backlog and playtest checklist

A shared list between Jamie and Claude. Claude reads it at the start of each session and keeps it up to date.

**How to use it**
- Every built item waiting on Jamie's look is in the **Review checklist**: Desktop first, then Mobile, then iPad, each by screen in the order a playthrough reaches them. Tick a box once you've reviewed it: `- [x]`.
- To comment, reply or ask, write an indented line under the item, starting with your name:
  - `> Jamie: ...` for Jamie's notes.
  - `> Claude: ...` for Claude's answers.
- New items can go anywhere. Claude will sort them into place and ask about anything unclear.
- Once Jamie marks an item done, Claude moves it to [DONE.md](DONE.md), into its section there (newest at the top).

**The file's order (Claude keeps it as items are added)**
1. Tools (dev only).
2. End of Project Items (since 2026-12-07: the HIGH to SHELVED sections are gone; shelved items went to DONE.md, marked shelved).
3. Review checklist: Desktop, then Mobile, then iPad. A check that applies to both and needs only one look is under Desktop; one that needs a look on each is in both.
4. Notes from the playtests, at the very bottom: each playtest's list as Jamie gave it and what was built (newest first), then the other notes. A new playtest's checks go into the Review checklist, by screen.

Last updated: 2026-12-09.

---

## Tools (dev only)

Start the dev server with `npm run dev`, then open the address in the browser (`localhost:5173`). None of these are in the built game. Ordered by what's still open; tools with nothing open are at the bottom.

| Tool | Where | What it's for, and how | For what's still open |
|---|---|---|---|
| Game dev panel | `/game`, the "dev" button (F2) | Jump to any level, skip scenes, unlock everything, sparring numbers, the shaky cam, permadeath, Character names and more. F2 hides or shows it. | The whole Review checklist |
| Monitor (dev) panel | `/game`, top right ("◀ to the left" moves it) | The monitor's proportions: the inner border, the buttons' and ticker's tabs, the siren's size, place and color. Save writes monitorLook.json. | Monitor mock-ups, the speaker tabs and hologram sphere (feature/monitor-edge) |
| Sound (dev) panel | `/game`, bottom left | The music style for every theme, music or effects off, each sound's volume for this scene, a verdict on what's playing. | Sound and music checks (Review checklist) |
| Music review | `/music` | Hear every theme in each style (8-bit, not 8-bit, 80s synthwave, Noir); mark each, and pick the style the game uses ("Use"). | Synthwave listen, the title's Noir take and the radar's dance take |
| Sound review | `/sounds` | Hear every sound effect (the recordings too); mark each Approve, Redo (with a note) or Cut. Verdicts save to soundReview.json. | The recorded sounds (Kaiju roars and death, screams, siren, sonar, the crossing bell) |
| Dialogue viewer | `/dialogue` | Every line of the story in play order. Read, edit and tag lines; edits save to the dialogue file. | Review the dialogue polish (Other open lists); the Hazmat crew lines and "No point in going there..." |
| Device preview | `/game?device=phone` (or `tablet`, `desktop`) | The game laid out as that device would have it, on the PC. | Mobile checklist, iPad checks |
| Place HUD (touch) | On a phone or tablet, in a level: the touch menu, "Place HUD" | Move and size each touch HUD group for this screen size, its zoom and panel widths; save into the game (with `npm run dev -- --host`). | Mobile checklist, iPad checks |
| Phone build | `npm run phone`, then the "Network" address on the phone | The built game, served to phones and tablets on the same Wi-Fi. | Mobile checklist, iPad checks |
| Landing tuner | `/?tune` | On the landing: place the joiner, the Kaiju and their fire, the moon and more. "Copy values" puts them on the clipboard. `?tune=off` turns it off. | The landing zoom and iris checks |
| Apartment mock-up | `/apartment` | Place the room, the monitor and the things on the desk by hand, and copy the values out. | Apartment room, the window's little monitor (End of Project) |
| Icon tool | `/icon` | Make the browser tab and app icons, and save them into the game. | Tab icon, waiting on your tick |
| Level editor | `/level-editor` | Lay out a level's tiles, links and scene pieces. Pick a level, paint or erase tiles, save into the game's files. | (none open) |
| Class review | `/classes` | Name each power combo's class: cycle the combos, pick from the name options, confirm; progress saves. | (none open) |
| Press-key effects | `/?press=mix` | On the start screen: the "[Press any key]" effects side by side. | (none open) |

---

## End of Project Items

- **Controls info modal**: a modal with an image of the controls, for mobile and desktop, replacing the current pop-up.
   - [ ] **All ten power keys**: the image shows all ten number keys (1–9 and 0) as power keys. (49.15)

- **Window monitor match**: match the window picture's little monitor to the game's main monitor.
   > Jamie (2026-12-07): match the current HTML monitor's details to the background image: generate a new image, or lay a static HTML monitor image over the apartment scene's monitor in the picture.
   > Claude: not yet placed in Jamie's order.
   > Jamie: please clairfy above question/request/statement... the main monitor is no longer "Kaiju-Vision" but the item is "8" in the order
   > Claude: thanks, it's #8. The item is about the small monitor you see through the apartment's window in the landing zoom picture (2-window.png): it should match the game's main monitor. Its original problem (a white casing there, black in the game) is likely already gone: on 2026-11-25 the window's inside was replaced with the relit apartment, whose monitor is dark. What's left is matching the shape, and the main monitor's casing is about to change in the casing ticket (thicker borders, grilles, volume buttons). Suggest: keep #8, and do it once the casing redesign is final. OK?
   > Jamie: Ok, sounds great.

- **Report Issue button** (feature; Jamie, 2026-12-03, and 2026-12-07: if credits and time allow): players report a bug from inside the game. A Pause modal on desktop too, with a "Report Issue" button. It opens a form: a "Describe the issue" heading, a multi-line text box under it, and a right-aligned Submit button below. Reports come to Jamie's email, privately.
  - **Decided (2026-12-03):**
    - **Host:** the game goes on Netlify.
    - **Sending:** Submit goes to a small Netlify Function. The function sends the report on to the email service (Netlify Forms, or another free one), so it arrives in Jamie's email and stays private.
    - **Key:** any key lives in a Netlify environment variable, read only inside the function. Never prefix it `VITE_`: Vite would copy it into the game's code, where anyone can read it.
    - **Daily limit, for everyone:** one report a day in total. The function keeps the count and refuses a second one, so editing the page or the button can't get round it.
    - **Bad words:** the function checks the text before sending (a word list such as `obscenity`, or a moderation service).
    - **The button:** the modal opens at once. The game asks the function whether the service is up and whether today's report is still free (the last 24 hours). The button pops in only if both are yes. The check runs once, the first time the modal opens.
    - **Size cap:** on the text.
  - **Not chosen:** a GitHub issue from Jamie's key in the page (anyone could read it), and a prefilled "new issue" link (it needs the player's GitHub account, and nothing can be filtered).

- **Before/after video**: make the before-AI / after-AI video and upload it to YouTube.
  - [x] First cut (2026-12-08): `C:\Users\jamie\Videos\kaiju-city-before-after-ai.mp4`, 23 s, 1920x1080, silent. "Before AI" (lower left): the `before-claude` tag (2026-08-15), New Game, Ice/Fire/Lightning, the first fight, 9 s. "After AI": today's master, a Peninsula fight with the whole team, 14 s. Both recorded headless with random moves and powers.
  - [x] Second cut (2026-12-08): `C:\Users\jamie\Videos\kaiju-city-me-solo-vs-me-plus-claude-code.mp4`, 2:01, 1920x1080, silent. Top left "Me, solo" / "Me + Claude Code"; bottom "<feature> — Desktop/Mobile" (Jamie approved the captions). Before: master before the Claude work (tag `before-claude-master`, 2f0d0ee): splash, title, ability picker, pre-battle intro, Peninsula fight. After: landing, apartment, monitor boot, character and power select, Peninsula, Street, map, Subway (with the Recruit/Terminate choice), Rooftop ring, Aquarium flood, Lab, Sewers, Lab fight, final battle, phone touch HUD, and a live two-player match.
  - [ ] Jamie: watch the second cut; say if it should be shorter for LinkedIn, and whether to add music.
  - [ ] Jamie uploads it to YouTube (and LinkedIn); then link it in the README.

- **Dev tool cleanup**: remove the dev tools no longer needed (Jamie, 2026-12-07), their code and their files: first the apartment mock-up tool (`/apartment`, `public/apartment-scene/`, about 40 pictures). Claude lists the tools from the Tools table with what each still serves; Jamie picks which go. Each is checked first so the game doesn't use any of its files (some started as tool pictures).

- **README screenshots** (Jamie, 2026-12-07, from the README's "TO CLAUDE" notes; the two text questions are answered and fixed):
  - [x] Landing (done 2026-12-07: Jamie's own shot used; the five takes removed): retake later, with the Kaiju roaring; no intro sparks on the logo and no receding pin-hole at the bottom edge; mind the walking Kaiju's place in the logo. Several takes for Jamie to choose from.
    > Claude (2026-12-07): five takes in `docs/readme/landing-options/` (landing-take-1 to 5: the walking Kaiju over "KA", over "IJ", over "JU", beside the K, left of it). The README uses take 2 for now; tell me which you want and I'll swap it and delete the rest.
  - [x] Power picker: hover "Wildfire" so the side screen shows its active and passive info, not the Agent's line. (Done 2026-12-07.)
  - [x] Desktop vs phone (phone picture retaken 2026-12-08 with the counter centred; on one line at the same height, by matched % widths, 2026-12-08; done 2026-12-07: the same save and fight, Peninsula 2, side by side at the same height; not the same moment, the stretch goal): two pictures of the same Peninsula Kaiju fight under "Desktop and phone", the same height. The phone one shows the touch HUD; the desktop one the apartment and its HUDs. Stretch: the same game state in both (tiles, places, health, passives).
  - [x] Rooftop (done 2026-12-08): the scream's full-scene pull-out at the first ring's start, the six ghosts round the team on the roof, Zora on the crane building: retake "The Rooftop fight, with ghost rings" as the zoomed-out first-phase ring, the ghosts round the player and team on the right building.
    > Claude (2026-12-08): the ghosts did draw all along; the earlier shots were taken after the pull-out, at the close play zoom, where the ring is wider than the view. Taken in a burst from the ring's start; frame 5 (~1.2 s in) is the wide shot.

- **Workflow doc**: turn `Documents/Code/game-patterns.md` into a living doc of Jamie's workflow and preferences with Claude.

- **Fable pattern review**: try the Fable model (claude-fable-5-2) on this project and SpellCraft (`../QuickCast`): compare their game dev patterns and Claude workflow patterns, and find areas to improve.

---

## Review checklist

Everything built and waiting on your look. **Desktop** first, then **Mobile**, then **iPad**. A check that applies to both and needs only one look is under Desktop; one that needs a look on each is in both. Within each, the screens run in the order a playthrough reaches them, numbered the same on both (gaps are screens with nothing to check there now). An item that shows on several screens, or differs between them, is listed on each.

The tag at the end of each item says where it came from: `47.3` is playtest 47's item 3, `46.21` playtest 46's item 21, `46 F` its follow-ups, `44 S1` playtest 44's item S1, `Mob 2` the mobile feature's step 2, `MP1 M6` mobile playtest 1's M6, `Misc2` the misc fixes, `41` and `39/40` the older lists, `Mon` the monitor mock-ups' phase 2, `Saves` the saves, `Mus 1` the proposed music themes, `Snd` the sound system's checks, `iPad1` iPad playtest 1, `MP7` mobile playtest 7, `T1` the iPad and phone playthroughs of 2026-12-09 (built 2026-12-10, T10 fixed after; T1 closed by Jamie; T5 built after, options 1, 2 and 4), `Live` the live site.

### Desktop

#### 0. Whole lists and the live site
- [ ] **Desktop playtest 50** (2026-12-07): built and nearly all checked; the last few are below, tagged `50.n` and `50 F`. (50)
- [ ] **iPad playtest 1's shared checks** (2026-12-07, I1-I18, 70c2d74): the all-platform ones below, tagged `iPad1`; the touch ones under Mobile, the iPad's own under iPad. (iPad1)
- [ ] **The live site**: https://kaiju-city.netlify.app/ opens the game; the README links it with the icon by the title (master 1459a22); direct visits to `/game` and join links work (`public/_redirects`, master 13b9a2f). (Live)

#### 1. Landing
- [ ] **Quit back to the landing**: the zoom back out of the apartment goes straight on out of the city's close-up, no ~0.7 s hold on it (playthrough 42:57). Fixed 2026-12-09: the skyline's zoom out is now an even pull. (Misc9)

#### 3. Start screen
- [ ] **With a save (Continue showing)**: the logo sits lower, its bottom edge about 5% of the screen above Continue (your line). (50 F)

#### 5. Character setup (the ability picker)
- [ ] **The Agent's "Pick three abilities." on the first visit**: the smaller size (as on later visits), not the larger one crowding the balloon's right side. Fixed 2026-12-09: the balloon measured its words before their font had loaded. (Misc12)

#### 7. Peninsula fights (Peninsula 1 first)
- [ ] **A lost fight's Quit** (eg. lose Peninsula 1): back to the menu, not the landing. The bezel's Quit with the menu open still goes to the landing. (iPad1 I17)

#### 9. Map walks (the progress code after each milestone)
- [ ] **A long progress code on desktop** (eg. HAZMAT-MOHAWK-WRAITH-CHARM-CLONE): breaks after a dash onto a second line, inside the monitor; the size unchanged. Phone and iPad: still on one line. (Misc11)

#### 12. Training and sparring (the map's battlegrounds)
- [ ] **Ghost Girl's training**: in the cutscene before it she faces down, toward you. Before her recruit fight she still faces up. (iPad1 I4)
- [ ] **Spike's training music** starts the moment the training opens (you and Spike in the station together), not after his balloon, and not during the talk before you pick training. (T20)
- [ ] **No objective notice on a walking battleground** (the Rooftop before Ghost Girl's training; the Subway's and the Aquarium's too): no title in the middle, no two-note sound. The walking Peninsula and the walking Lab still show theirs; fights unchanged. Desktop and phone alike. (MP7 M100)

#### 15. The walking Lab (the Agent, his computer, the Lab picker, the color vat)
- [ ] **Stompy's hello on the Lab picker's first visit**: he waits for the side screen to switch on, then "Hi, I'm Stompy!", then "Pick three abilities". It had been said on the screen while it was still dark. (Misc13)
- [ ] **Lab picker, first visit**: Stompy shows on the side screen (not the class) and says "Hi, I'm Stompy!", then "Pick three abilities". Feed / Pet / Clean up are off until then. Later visits have no hello. (48.4, 49.7, 50.1)

#### 18. Lab fight
- [ ] **The camera with a Haunt ghost cast from far off** (eg. at the far left, the team down, the catwalk Agent casting): the view leans toward the ghost but keeps you in the shot; no jump to the right with you off screen (playthrough 39:16, 39:26). (Misc14)

#### 21. Multiplayer
- [ ] **Multiplayer over the live site**: a join link opened on another device joins the match. (Live)
- [ ] **Multiplayer match** music (#12, struck): its fights play their battleground's battle theme; its setup reuses the menu music. (Mus 12)

#### 22. On many screens
- [ ] **No close zoom for a Haunt ghost**: a ghost (the Haunt tile status) targeting you, on any level, doesn't zoom the camera. The Rooftop's ghost-phase ring ghosts still zoom. (T18)
- [ ] **Ragdolls without "threads"**: no strips of the sheet trailing from the fallen bodies (the arms' boxes no longer reach into the torso), every platform. (T19)

### Mobile

#### 0. Whole lists and open issues
- [ ] **The iPad and phone playthroughs of 2026-12-09** (T1-T20): built 2026-12-10 (7c32fa0, T10 1654d6b, T5 after); your list is in the notes at the bottom. The touch items are below, the all-platform ones under Desktop, the iPad's own under iPad. (T1)

#### 4. Avatar select
- [x] **The whole vat is the button** for its character (phone and iPad): its cap and sides too, not just the glass. (T16)

#### 7. Peninsula fights (Peninsula 1 first)
- [x] **The fight zoom** (closed: Jamie, 2026-12-10, "may have been nothing"): the Peninsula fight after the Aquarium looked zoomed out. Measured 1.19 on Peninsula 2 and 4 at phone size; with three recruits the team framing pulls out on purpose. (T1)
- [x] **Tap anywhere to continue** on "Kaiju Terminated" and the other end titles with only Continue, a second after they come up. The button says "Tap to continue" (phone and iPad). (T13)
- [x] **No Kaiju count notice**: the counter by the menu blinks and grows 10% for a moment as a Kaiju goes down, then back. (T15)
- [x] **One-line notices** where they fit: "You Lost" on one line, and "You have saved the city!" on one line, sized to fit. "Kaiju Terminated" stays on two lines (M95). (T6)

#### 8. Street
- [x] **The Agent's look-about** on the Street: no pull-out; as he says "made a mess!" the camera pans slowly (3.5 s) toward the scene behind him, and pans back as you tap on to "They are toxic". (T17)

#### 13. Rooftop
- [x] **Unlock cards on the right**, under the health, on phone and iPad (the Haunt card after the training fight was on the left, under the stick). (T3)

#### 15. The walking Lab (the Agent, his computer)
- [ ] **The terminal's screens on touch** (iPad's Settings): QUIT on the menu, a code box with ENTER and BACK in UNLOCK.EXE, YES, ERASE and NO in RESET.EXE, < PREV, NEXT > and BACK in the file folders. (T14)

#### 16. Lab trap
- [x] **Speed when the Agents drop in**: the HUD no longer measures the screen on every render (the worst single cost). The chase start's worst frame went from 369 to 259 ms at 4x slower. (T4)

#### 17. Sewers
- [x] **Sewer 2's glowing parts** (phone and iPad): the six parts' glows pulse together as one, slightly softer (drawn at half size). While the player and teammate walk in, they hold at a steady half glow and pick up again when the talk starts, with no jump. They still line up on each part, and the finale's blinding light is as before. The walk in should be smoother. (T5)
- [ ] **Sewer 2's walk, the ripples** (phone and iPad): the water ripples (walking V's and the rings under anyone standing) no longer rebuild their drawing surface as the camera zooms, draw nothing when there are none, and draw at 1x density (lines a little softer). The walk in should no longer stutter. (T5 F)
- [ ] **The Kaiju counter's pulse** (phone and iPad): when the count goes up, the number pops up to nearly twice its size with a bounce, flashes white-hot in a bright green-yellow glow, flickers, holds, then eases back (about 1.9 s). (T15 F)
- [ ] **"You Lost" bigger on the phone**: one line, as big as fits across (it had been held to "Terminated"'s size). "Kaiju Terminated" unchanged, two lines. (T6 F)
- [ ] **The Street look-about** (phone and iPad): the Agent stays in the shot as it pans toward the mess, and on "They are toxic" the camera glides back over about 2 s (eased, like turning back to him), not a quick cut. (T17 F)
- [ ] **Rooftop choice, phone only**: the Recruit/Terminate shot in close on the group (zoom 3.2, Jamie's pick B), centered on them. iPad and desktop unchanged. If too tight, A (2.6). (Roof)
- [ ] **Lab trap run, phone and iPad**: once you have control, the shot holds Brett, Kate and the Escape! card, with about 3 tiles of room round them, following as you run; not pulled out over the whole Lab. Headless at 4x slower: about 55% more frames than without it (340 vs 215 in 25 s). (Trap)
- [ ] **NPC path searches, phone and iPad** (all NPCs): a walking NPC keeps its path 250 ms before searching again; a recruit fleeing an Agent keeps its way to safety 400 ms on the same tile (those searches roughly halved). Fights should look the same. (Paths)
- [ ] **Frame meter** (phone and iPad, npm run phone build only, not the live site): a small "fps · slow" badge at the bottom middle; tap it for the log of slow frames (over 50 ms) with the scene, step and where the time went; Copy, or select the text, or screenshot it. Play the Lab trap and the final battle with it and send the log. (Meter)
- [x] **The Kaiju flash** when the team turns: it now runs on the game's clock (a phone's stall can't eat it: full red for 1.2 s whatever happens), and the Kaiju sheets are loaded during the talk before it. (T8)

#### 18. Lab fight
- [x] **Speed spikes**: the sounds are now pre-rendered on touch (each played as one recorded take, not built from oscillators each time), the Lab's clanks included; traffic lights draw 15 times a second. Final battle frames over 60 ms at 4x: 7 to 2. (T7)

#### 19. Final battle
- [x] **Speed spikes**: the sounds are now pre-rendered on touch (each played as one recorded take, not built from oscillators each time), the Lab's clanks included; traffic lights draw 15 times a second. Final battle frames over 60 ms at 4x: 7 to 2. (T7)

#### 22. On many screens
- [x] **Unlock cards larger** on the phone: 1.7 times the size, about as big against the game as on desktop. (T2)

### iPad
(Checks for the iPad only, unless an item says otherwise. The all-platform items are under Desktop, the touch ones under Mobile; check those on the iPad too.)

#### 7. Peninsula fights, and every fight
- [ ] **Health bars to the right**: they grow toward the screen's right edge, which stays put. (T9)
- [ ] **The HUD's buttons and stick at 90%** of their original size (were 70%). (T12)

#### 8. Street, and 9. Map walks
- [ ] **"Go to the Transit Station"** on the Street once you have control (a notice that cut it off no longer cancels it), and again as you enter the walking Peninsula (each level shows its objective afresh, with no hidden wait). Touch shows objectives only while you have control, one notice at a time. (T11)
- [ ] **No red hurt flash on entering a scene** (phone and iPad): from the ability picker into the walking Lab or a fight, and into the walking Peninsula after the radio call, the screen's edge doesn't flash red. A real hit still flashes it. (T10)

---

## Notes from the playtests (not checks)

Each playtest's list as given, with what was built (newest first); their checks are in the Review checklist above. Then the other notes.

### iPad and phone playthroughs (2026-12-09): not built yet (tagged `T1`-`T20`)
All "NEED". Phone:
- T1. The Peninsula fight after the Aquarium was zoomed out: make sure every fight uses the right zoom.
- T2. Unlock cards too small on the phone: the same size, against the game area, as on desktop.
- T3. The Haunt unlock card on the Rooftop, after the recruit's training fight, sat on the left under the stick: put unlock cards on the right.
- T4. The Lab trap still slows badly, seemingly as the Agents drop in to chase.
- T5. Sewers 2 slows while the player and teammate walk to their talk places (and again to their touch places): profile it.
- T6. "You Lost" could be on one line on the phone (maybe iPad); find the other notices that could ("You have saved the city!").
- T7. The Lab fight and the final battle still slow: smooth at times, then a spike about every 3 s. Profile on an 8x slower machine, with less memory.
- T8. The Kaiju flash on the phone slowed, then lasted only a split second: profile it.

iPad:
- T9. The health bars top right: not at the right edge (too much padding?); anchor them to the right, with a little padding.
- T10. The "Kaiju perimeter" flash: ~0.5 s of it on entering the walking Peninsula after the pre-battle radio call (seen after the Aquarium's Peninsula fight), and on going from the ability picker into fights.
- T11. "Go to the train station" on the Street once control returns, and again entering the walking Peninsula from the Street. Check where notices show on iPad and phone; some may have been removed where they should be.
- T12. The HUD's buttons and stick: back to the original size, then 90% of it.

iPad and phone:
- T13. Tap anywhere to advance once "Continue" shows after the Peninsula fights' "Kaiju Terminated"; on the iPad show "tap to continue".
- T14. The Lab computer's screens: BACK/ESC buttons, and choice buttons on each (eg. the reset screen's Yes and No). Now the only way out is reloading the site.
- T15. Remove the Kaiju count notice; the permanent counter at the top flashes and scales up 10%, then back.
- T16. The avatar select: the whole vats are the select buttons, not just the figures.
- T17. The Street (iPad1 I12, checked and good): a pan-over instead: the shot as before, a slow pan keeping the Agent and team roughly in shot and taking in more of the scene behind, back when the player taps to the line with "toxic" in it. A "looksy", as if glancing over with the Agent's nod to the scene behind him.

All platforms:
- T18. Remove the close zoom for the Haunt power's ghost tile status targeting the player, on any level. Keep the Rooftop's ghost-phase ring zoom as it is now.
- T19. The ragdolls have "threads" of the sprite sheet trailing behind them (like a coat's belt): find why and remove them.
- T20. Spike's training: the battle music starts the moment the training opens (the player and Spike in the station together), not after the speech balloon; not during the talk before training is chosen.

### iPad playtest 1 (2026-12-07, iPad playthrough): iPad only unless an item says otherwise. Built 70c2d74 on feature/ipad-playtest-1, awaiting checks (tagged `iPad1`)
Built notes: I2 shrinks the stick, passives and powers (not the menu or health). I6: the tablet's tiles were a phone's 30 px on a screen twice as tall; now 60. I7's lines are drafts (`pickerLines.ts`). I12 is touch only (on desktop the Street is seen whole). I14 not seen on a device. I18: the profile showed the flee search (whole board each time) and the chase path searched twice per tick; both fixed, plus NPC cast sounds spaced 200 ms on touch.
Jamie's screenshots: `Downloads/12-07-26-ipad-playtest-kaiju-city` (IMG_0029-0037). Progress code mock-ups: `OneDrive/Documents/AffinityFiles/KaijuCity/ProgressCodeScreenAlignmentTouch/EXPORTS`.
- I1 (0029). The selected-ability counter: right and slightly up, into the frame; its gap to the window's top twice its gap to the window's left (2:1).
- I2 (0030). The HUD: down by about half an inch and shrunk to 70%, the joystick and the power buttons kept at the same distance from the screen's left and right edges (not drawn inward; placed for thumbs).
- I3 (0031, 0036). All platforms: the progress code screen as in the two mock-ups (short and long codes): "Progress code:" larger, the code larger, room between them, the whole a little higher.
- I4 (0032). All platforms: Ghost Girl faces down (toward the camera) in the cutscene before her training fight. Before her recruit fight she still faces up.
- I5 (0033). All platforms: the Lab picker in the walking Lab before the Lab trap only: the teammate speaks in the dialogue panel (their picture and name), with the same lines the Agent has. Agent Smith is missing there.
- I6 (0035). Mobile and iPad: check the camera in the Lab fight, the Aquarium recruit fight and every Peninsula fight; it seems too far out. Fine if it's only the extra teammates in shot. Desktop feels right.
- I7 (0037). All platforms: the ability picker (character setup and the walking Lab): with no offensive power picked, the panel's speaker asks the player to reconsider; maybe a joke about being a pacifist.
- I8. Mobile and iPad: a permanent Kaiju counter right of the menu button, left of the health bars, styled as the Kaiju counter notice (which stays too); fixed in place relative to the menu button and the screen as the health bars change, with room on both sides.
- I9. All platforms: the recruited and terminated music: each choice plays a random track, not repeated within a playthrough (Terminated 3, 4, 5; Recruited 3, 5, 7). In React state only; New Game makes them all available again.
- I10. Touch: HUD selection #5 the default for phones and tablets, in the built app.
- I11. Touch (iPad and phone): the portrait-orientation warning shows on the iPad too.
- I12. Touch: the Street: zoom out to the whole street during the Agent's talk (above all "you made a mess"), back in to the usual zoom and focus when he starts "Speaking of which...".
- I13. All platforms: the player hit: the Kaiju alert's border flash (as on the radio alerts) for 1 s after each hit, so continuous while hit every second; no alert sound. Desktop: on the main monitor's edges; touch: on the whole screen's edges.
- I14. iPad (maybe phone): Ghost Girl's ragdoll in her recruit fight wasn't ghostly white.
- I15. iPad and phone (maybe desktop): the red flash over the teammates' Kaiju turn is too short: the sprite swap shows. Longer.
- I16. All platforms: the final battle against the teammates turned Kaiju: won when all of them are dead, not just the teammate.
- I17. All platforms: Quit on a lost fight's screen goes back to the menu, not the landing (seen after losing Peninsula 1). Only the Quit on the monitor border, with the menu open, goes to the landing.
- I18. Touch: the Lab fight (worst) and the Aquarium fights still slow and stutter. Maybe a bug in pathing to NPCs that can't be reached.

### Mobile playtest 7 (2026-12-07, iPhone playthrough; all high): built on feature/mobile-playtest-7, awaiting checks (tagged `MP7`)
Jamie's screenshots: `OneDrive/Pictures/Screenshots/kaiju-city-mobile-playtest-12-06-26`.
- M99. The camera: the first Peninsula fight looks more zoomed out than the second (the second looks right). Is it the number of recruits? Check the code.
- M100. The objective notice showed on the walking Rooftop before Ghost Girl's training. Objective notices only on the walking Peninsula and the walking Lab.
- M101. "Do Training" on the walking Peninsula didn't start Ghost Girl's training: it went back to the walking Peninsula, as "Back to map" does. Every "Do Training" card should start that scene's training.
- M102. All the ragdoll avatars are cut off or mangled (the screenshots).
- M103. The Mermaid's speech bubble upstairs ("..., my beauties!"), after her teleport and before the flood: sometimes cut off by the frame's top edge, sometimes not.
- M104. Still some slowdowns: the Peninsula's Kaiju fights, the Aquarium (most in the flood), the Lab fight, and the final battle with many recruits. Intermittent, and heard in the music (some notes louder and slower during a slowdown).
- Built:
  - M99: the code gives both fights the same camera (recruits only pull it out a little, and on a phone the tile size floor holds it). The difference was Peninsula 1's arrival: its pull-in used the desktop's zoom, wider than a phone's fight zoom, until the controls came. On touch it now ends at the fight's zoom. Measured headless at phone size: both fights play at the same zoom.
  - M100: on a walking scene, the objective's title and sound only on the walking Peninsula and the Lab's walking scenes.
  - M101: every door sign sent "out" when tapped; "Do Training" now starts the training.
  - M102: the ragdoll parts now pin the sheet to its own size, as M80 did for the living sprites (the phone drew it smaller, so every part was cut from the wrong place).
  - M103: a balloon near the top of the shot slides down inside it (as they already slid in from the sides). Not seen headless yet.
  - M104: the music looks 0.4 s ahead (was 0.15) and leaves out notes already late, so a stall no longer piles notes up. Path searches: each tile's neighbours kept, and number keys in the search; in the flood (headless, CPU slowed 4x) the median frame went from 279 ms to 188 ms. Intermittent slowdowns may remain.

### Playtest 50 (2026-12-07, desktop; all high): built; most checked, the rest in the Review checklist, Desktop, tagged `50.n`
Jamie's video: `Videos/Screen Recordings/Recording 2026-12-07 020611.mp4` (Quit and Continue).
1. The Lab picker: Stompy's "Hi, I'm Stompy" still doesn't show on the first visit (48.4, 49.7).
2. Spike's recruit fight and his training fight: no passive on his Overgrowth (just him, just those two): his +1 health each time he uses it makes hits seem to miss.
3. Remove the Teleport nova from the game: it doesn't look right.
4. "Unlock code:" then the code on a new line under it (desktop too).
5. Quit during play: the monitor still leaves the centre on the way to the start screen (49.4).
6. Continue: still a fade over the whole browser window (49.9). The apartment should be in the shot all the time: in the video the scene goes in and out of the frame with fades to black and pans.
7. Charmed (the player or any teammate): question marks on the desktop HUD's power buttons too, as on mobile (M90).
8. Spike's choice (recruit or terminate): his fight's battle music carries on into the dialogue and the choice after the fight (no pre-battle music before it, as now).
9. The Aquarium after the tanks break: a school of fish still shows in the drained tank (circled in Jamie's screenshot): find them, in the background or a layer over it, and remove them.

What was built:
- 50.1: the Lab picker opens with your three powers picked, so the side screen showed the class, and Stompy waited unseen. He's on the screen now until "Pick three abilities" is said.
- 50.2: a rival setting, `passivesOff`; Spike's is `['wood']`, kept for his training, cleared for sparring.
- 50.3: the nova's drawing removed; the slow-down for an enemy's teleport near you stays.
- 50.4: Jamie meant the progress code (done in the follow-ups); the unlock code went back to one line, a little lower (top 7.5cqw to 9cqw), off the monitor's top border.
- 50.5: Quit remade the game page, and the new one slid its monitor in from the side, the room with it. A Quit's restart now leaves it in place.
- 50.6: Continue skipped the picker, and nothing was drawn until the first scene loaded. The room and a blank monitor are drawn there now.
- 50.7: every HUD whose character is charmed shows "?", in lilac.
- 50.8: the Subway's fight music now plays on through his recruit scene, if the fight was on.
- Follow-ups (50 F): the start screen's logo, with Continue showing, moved down to Jamie's line (top 22.5% to 27.3%); the progress code under its label on the desktop too.
- 50.9: the fish were in the broken-glass frames (`glass/left2-4,5` and `glass/right2-3,4,5`), in the narrow panes past each glass corner. They were painted over from the shattered picture.

### Mobile playtest 6 (2026-12-07, iPhone 4.7" (1334x750 screenshots: SE 2nd/3rd gen or 8, 2-3 GB), via npm run phone; all high; mobile only unless noted; branch feature/mobile-playtest-6, off feature/m38-camera): built but M83 (open); M87/M94/M97 to check; please check (Review checklist, Mobile, tagged `MP6`)
Jamie's photos: Downloads/12-07-26-mobile-playthrough-kaiju-city (IMG 9580-9615).
- M76. Repeated crash during the landing's zoom-in, as the apartment picture shows ("A problem repeatedly occurred", IMG 9580).
- M77. No character bios in the Agent's dialogue panel on the avatar select, and no hover effects there, on mobile.
- M78. No health bars during the teammate's intro in the first Peninsula fight.
- M79. The menu lost the controls and other dropdown options: the built app (npm run phone) should have them on mobile, as agreed (IMG 9605).
- M80. Sprites off: the Street's Agent sheet repeating and off-centre (shifted up), the background hazmat workers shifted up, Ghost Girl in her fight, Spike in the Subway. (Second playthrough: the Street's fixed themselves.)
- M81. Ghost Girl's two screams: a little quieter, the highest pitch not so high: less grating, toned down, more one note.
- M82. The Mermaid's and Ghost Girl's screams before the teleports and phase changes always play (as the button sound); the Mermaid's didn't.
- M83. Another crash on the walking Peninsula right after the Peninsula fight after the Aquarium (the same spot as M68).
- M84. No hover effects on the mobile New Game and Continue buttons; the press effect stays.
- M85. The passive's smoke sits a little right of its icon: check once, and confirm it's aligned (or as close as the gif allows).
- M86. The dialogue panel's text: the top padding is right, but while the text types it sits higher, then drops once it's all in. No jump.
- M87. The Lab fight still slows: profile it.
- M88. The progress code on its own line under its label ("Progress code:" / "Unlock code:", then the code).
- M89. The final dialogue: no running in place: turn inward when they should, stop (idle), then the dialogue goes on; the same for facing the camera and transforming.
- M90. Charmed (the power switch), the player's power icons and passives show question marks.
- M91. After winning the game: the unlock code bottom and larger; the notification starts 2/5 down, the code 4/5 down, the code half the notification's height (IMG 9608).
- M92. (desktop and mobile) Still "Continue" after winning the game (with Safari's data cleared first).
- M93. The first radio call: its first 2-3 s are slow.
- M94. The first Peninsula fight noticeably slower than in the first playthrough: a leak?
- M95. "Kaiju Terminated" larger, with room between it and the button below; the two still centred as a group (IMG 9612).
- M96. The Lab: the objective ticker higher, between the menu button and the Lab's click labels (IMG 9615).
- M97. The Subway slowed noticeably (the phone under 20% battery: maybe that).
- M98. (M38) The camera keeps the teammate and recruits in shot on phones too, as on desktop (Jamie: yes, try it).

Built: M77-M79, M84-M86, M88-M92, M95, M96, M98 (87c1c0c). Then:
- M81: both of Ghost Girl's screams remade (scratchpad soften.py): held to one note (her pitch's swings cut to 30%, octave slips ignored), 3 semitones lower (her top went from ~1185 and ~1740 Hz to ~870 and ~910), the shrill band around 2 kHz cut ~8 dB, the very top rolled off, the loud parts evened out, ~4-5 dB quieter. Same files (public/sounds/ghost-scream-1/2.wav); the originals are in git.
- M82: the Mermaid's "Stop!!!" and Ghost Girl's screams play past the phone's cap of 8 sounds at once (as the panel button's click does), so a busy moment can't drop them.
- M76 (likely fix, not seen on an iPhone): the landing's zoom hides each picture once the next has wholly taken over. The city went on growing under the window and the room, to ~57x, a third full-screen layer drawn huge, just as the room came in. Now there are never more than two.
- M80 (likely fix): each character sheet is drawn at its own size, pinned (sheetSizes.js). They were drawn at whatever size the picture came in at; a phone short of memory can draw a big picture smaller, and then every frame lands off (smaller, shifted up, the sheet repeating), as in IMG 9588 vs 9613.
- M93: the music's hall (its reverb) is made once and shared by every theme. Each theme was building ~half a million random samples and a new convolver as it started, and the browser readies a convolver all at once: under a 4x slowed CPU, the radio call's worst stall went from 747 to 188 ms, and its frames from ~18 to ~12 ms (the old themes' halls had gone on running). The sound effects' rooms are made once too.
- M87, M94, M97: not profiled on their own (headless, the Lab walk already runs at ~6 ms a frame). The shared hall may help all three: every theme change (each fight, the Lab, the calls) had added a hall still running. Please check on the phone.
- M83 (the night map walk to the Lab, as M68): open. It uses the same pictures as the Peninsula fight, which doesn't crash; no cause found in the code. If M76's fix holds, memory is the likely suspect here too.

### Mobile playtest 5 (2026-12-06 eve, iPhone playthrough; all high; mobile only unless noted; branch feature/mobile-playtest-5): in progress
Jamie's screenshots: the final dialog (IMG 9579 a recruit's line; Kate, Bob, Brett "Its protectors...", "That's the last of them...").
- M60. No hover effects on touch: the avatar select's vats (sparks, the label's color and effects, the bios) and the power buttons (a deselected power keeps the hover look, so it seems still picked).
- M61. The first Peninsula's intro: the passive icons still show while the joystick and power buttons are hidden: hide them too.
- M62. Hide the joystick on the progress code screens (leaving the Street, and every other one).
- M63. The dialogue panel button's sound didn't play in Spike's intro scene before his recruit fight. It must play in every scene ("almost addictive").
- M64. Rooftop recruit fight: still slows, it seems with the teleports or the phase changes (the start of a phase with its ghosts). Ghost Girl's final form still isn't a ghost (M49 didn't fix it).
- M65. The temporary health notice: fine full-screen, but when the teammate's dialogue panel opens it's pushed far left and wraps. On mobile: show it 1 s longer, fade it over 0.5 s, then open the dialogue.
- M66. Rooftop: Do Training still gets triggered by accident after a fight. Put the team on the left building after a fight, where they stand when they arrive from the walking Peninsula.
- M67. Aquarium recruit fight slows; the flood part is unplayable. The tracking tiles' pathing?
- M68. A crash after the Agent's radio call after the Peninsula fight (the call to come to the Lab, for the Lab trap). Jamie: right as the full map walk loaded and showed; Safari's "a problem repeatedly occurred", then a reload. Not reproduced: headless at iPhone size through Peninsula 4, the call, the map walk and the walking Lab, and twice through sections 0-11 in one page: no errors, JS heap flat (~37 MB), audio nodes freed, layers ~30 MB on the map (~150 MB at 3x in the walking Lab). Open.
- M69. Sewers 2, the Kaiju touch: white, then black; during the black, before the Lab, the joystick shows: hide it.
- M70. After the Lab fight's progress code screen, the mobile HUD shows for about 300 ms: hide it.
- M71. Final battle with teammates as Kaiju: the healing seemed to go toward the enemy Kaiju teammates. Check.
- M72. The final dialogue (both): after "Its protectors... I like that" (looking out to sea, good), on "That's the last of them..." Brett and Kate stay in place but turn toward each other; half the recruits turn inward too. Each one who transforms (or speaks a line, as a recruit in IMG 9579) faces south, down the Peninsula, at the camera, for the drama.
- M73. (desktop and mobile) After beating the game, no "Continue": there's nothing to continue. Jamie: the start screen's Continue. Built: the save is cleared (and the game marked beaten) the moment the last fight is won, not only when the title's timer fires, which leaving before it cancelled.
- M74. (desktop) Clear the objective ticker once the recruit's fight is won, so it's empty through the choice. Built.
- M75. (desktop, and mobile) Terminated and Recruited music 25% louder (Terminated 5 sounded very quiet on desktop). Built: both up 25%.
- M38 (from playtest 3), next: the camera.

Built so far: M60-M63, M65, M66, M69-M72 (5fe766b); M64 Ghost Girl's ghost (filter on her own sprite layer, unverified on iPhone) and M64/M67 slowdowns (28c9d77): under a 4x slowed CPU, Rooftop phase start 188 -> 18 ms a frame, Aquarium fight 212 -> 18, flood 394 -> 6. The cause was every AI piece searching for a path to its closest enemy every frame, and a search with no way there (the ghost boss on her own roof) covering the whole board; the flood and tracking tiles were only ~3%. Still to do: M68 crash (not reproduced), M38 (branch feature/m38-camera).

### Other notes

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
