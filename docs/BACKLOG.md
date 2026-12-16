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

Last updated: 2026-12-16.

---

## Tools (dev only)

Start the dev server with `npm run dev`, then open the address in the browser (`localhost:5173`). None of these are in the built game. Ordered by what's still open; tools with nothing open are at the bottom.

| Tool | Where | What it's for, and how | For what's still open |
|---|---|---|---|
| Final battle, battle only | `/game?level=kaijuFight` (or `?section=kaijuFight`); in the phone build too (`npm run phone`, then the Network address + `/game?level=kaijuFight`) | Straight into the last fight as a Kaiju: Brett, 1 Fire, 2 Bubble, 3 Lightning, every power on 4 to 0; Kate's Kaiju and 0 to 4 recruit Kaiju against you. No boot, avatar select or picker. Try again restarts it the same way. | The three-sided final battle, Kaiju Teleport and portals, the vine (4-0) on each size |
| Final battle, full story scene | `/game?section=final` | The story's final battle with all its scenes (the dev list's "18. Final battle"): the Agent's words, the teammate's turn, the fight, the recruits and the player turning. Brett, 1 Fire, 2 Bubble, 3 Lightning, no avatar select or picker. 0 to 4 recruits at random, drawn again each time. | The three-sided final battle, the turned HUDs (Kaiju face, then off), the unlock code at the end |
| Memorial preview | `/game?memorial=2` (0 to 4) | The credits' "To those we lost..." held on the monitor, with that many recruits (0 to 4) plus Kate and Agent Smith, as at the end of the finale: no HUDs, dialogue panel, end card, touch controls or dev tools, and the fight behind it held. Inspect the heading (`data-lost-heading`) to try sizes in the browser. | The memorial's look on each device (Review checklist) |
| Game dev panel | `/game`, the "dev" button (F2) | Jump to any level, skip scenes, unlock everything, sparring numbers, the shaky cam, permadeath, Character names and more. F2 hides or shows it. | The whole Review checklist |
| Monitor (dev) panel | `/game`, top right ("◀ to the left" moves it) | The monitor's proportions: the inner border, the buttons' and ticker's tabs, the siren's size, place and color. Save writes monitorLook.json. | Monitor mock-ups, the speaker tabs and hologram sphere (feature/monitor-edge) |
| Notices tool | `/notices` (also linked from the game's dev panel) | Every notice on every device it shows on, set over the game as that device shows it. **The list**: each device's notices (a green ✓ on each one confirmed); the frame on the right is the game at that device's size and layout (the last fight, held), with the notice held in it. Only a device change reloads the frame. **Example**: small or large (the shortest and longest words the game shows now; kept per notice). **Same as…**: this device follows another device's size and heights for this notice, until you change something here. **Size**, **Wrap** (wrap or 1-line, as the game draws it until you pick), **Height** (in % of the screen's height, down is +): the group's, then each part's from where the group is (a title and its Continue button, the last win's title and its unlock code, the Info row and "Tap to close"). The tile rows (Controls on desktop, Info on touch) also have **Room above** and **Room below** (round the whole row), **Title up** (the heading off the tiles) and **Note down** (the line under them). The progress code: a size and height for the whole, then **"Progress code:"** and **the code** each with their own. **Objective (smoke), walking Lab**: the phone objective as it sits in the walking Lab (higher); the phone objective's size and wrap until set here. On touch devices, **In the frame: HUD / background** hide the touch controls or turn the game behind black. ↺ puts a value back as built. **Save** writes every change (noticeLooks.json). **Confirm** marks this notice on this device done (a change after takes it back). **Submit** (once all 59 are confirmed) saves and makes the mock-ups. | Fix the notices with the notice tool (End of Project Items) |
| Notice mock-ups | `/notices`, Submit; or `node scripts/noticeMockups.mjs media/notice-mockups/<name> http://localhost:5173` | Headless Edge (its own profile) opens the game at each device's size and takes every notice, small and large example, as saved: `media/notice-mockups/<date-time>/`, one picture each (`<device>-<notice>-<example>.png`), README.md listing them, log.txt. About 2 minutes. | Jamie's review of the notices |
| Sound (dev) panel | `/game`, bottom left | The music style for every theme, music or effects off, each sound's volume for this scene, a verdict on what's playing. | Sound and music checks (Review checklist) |
| Music review | `/music` | Hear every theme in each style (8-bit, not 8-bit, 80s synthwave, Noir); mark each, and pick the style the game uses ("Use"). | Synthwave listen, the title's Noir take and the radar's dance take |
| Sound review | `/sounds` | Hear every sound effect (the recordings too); mark each Approve, Redo (with a note) or Cut. Verdicts save to soundReview.json. | The recorded sounds (Kaiju roars and death, screams, siren, sonar, the crossing bell) |
| Dialogue viewer | `/dialogue` | Every line of the story in play order. Read, edit and tag lines; edits save to the dialogue file. | Review the dialogue polish (Other open lists); the Hazmat crew lines and "No point in going there..." |
| Device preview | `/game?device=phone` (or `tablet`, `desktop`) | The game laid out as that device would have it, on the PC. | Mobile checklist, iPad checks |
| Place HUD (touch) | On a phone or tablet, in a level: the touch menu, "Place HUD" | Move and size each touch HUD group for this screen size, its zoom and panel widths; save into the game (with `npm run dev -- --host`). The "Vine 4-0" group moves and sizes powers 4 to 0 together; drag a single berry (labelled 4 to 9, 0) to place it, and size it on its own. Each screen size (tablet, large phone, phone, small phone) keeps its own; on the PC, pick the size in the menu's preset list. | Mobile checklist, iPad checks |
| Forget HUD placement (touch) | On a phone or tablet: the touch menu, "Forget this device's HUD placement" (only when this device has its own saved) | A Place HUD save that couldn't go into the game (as in `npm run phone`) stays on the device and overrides the game's placement for good; this drops it, back to the game's. | Tablet: power 1 over power 2 (P15) |
| Phone build crash reports | `media/crash-reports/` on the PC running `npm run phone` | A crash report from the phone build (a script error, or the page cut off and reloaded) is saved there as a text file, one per report, named by time: where it was, the device, the screen. The live site's still go to Netlify. | Phone crashes (P15), the iPhone SE checks |
| Memory walk | `node scripts/memwalk.mjs out.json` (dev server on port 5199: `npx vite --port 5199`) | Headless Edge at a phone's size plays through every section and samples memory in each (JS heap, page elements, timers, canvases, Edge's processes), then the Lab and final battles fresh, to compare. Results so far: `media/memory-4a/`. | Phone memory (P15, phase 4) |
| Phone build | `npm run phone`, then the "Network" address on the phone | The built game, served to phones and tablets on the same Wi-Fi. | Mobile checklist, iPad checks |
| Before-AI build | `npm run before-ai`, then `localhost:4180` (or the "Network" address it prints, on a phone) | The game as it was before the work with Claude (tag `before-claude-master`, 2f0d0ee), built and served like the phone build. The first run copies it out of git into `.before-ai/` and builds it; later runs reuse that. `npm run before-ai -- --rebuild` builds it afresh. | Before/after video (End of Project) |
| Landing tuner | `/?tune` | On the landing: place the joiner, the Kaiju and their fire, the moon and more. "Copy values" puts them on the clipboard. `?tune=off` turns it off. | The landing zoom and iris checks |
| Apartment mock-up | `/apartment` | Place the room, the monitor and the things on the desk by hand, and copy the values out. | Apartment room, the window's little monitor (End of Project) |
| Icon tool | `/icon` | Make the browser tab and app icons, and save them into the game. | Tab icon, waiting on your tick |
| Level editor | `/level-editor` | Lay out a level's tiles, links and scene pieces. Pick a level, paint or erase tiles, save into the game's files. | (none open) |
| Class review | `/classes` | Name each power combo's class: cycle the combos, pick from the name options, confirm; progress saves. | (none open) |
| Press-key effects | `/?press=mix` | On the start screen: the "[Press any key]" effects side by side. | (none open) |

---

## End of Project Items

- [ ] **Live-site playtest round** (Jamie, 2026-12-13): one more round of playtests on the live site, on each platform (desktop, phone, iPad), including sending a report with Report Issue.
  - Found in it (Jamie, iPhone SE 2nd gen and desktop, 2026-12-13), on branch `feature/live-site-playtest`:
    - [x] 2. Teleport: no hit on landing from the fire on the tile left behind (built and tested)
    - [x] 4. Final battle opening: the powers no longer cleared away in its first 1.5 s (built and tested)
    - [x] 6. Touch menu over the dialogue panel and the vat's color picker (built)
    - [x] 7. Touch menu button, bottom left, on the avatar select and the picker; the title moved clear of it (built)
    - [x] 8. Lab trap: "Escape the Lab" only once the chase's words are said, every platform (built and tested)
    - [x] 1. Final battle: no Charm for the teammate's Kaiju (Summer keeps hers; the player's Kaiju always has it) (built and tested)
    - [x] 3. Final battle: only the teammate turns at the start; recruits turn where they fall (2 s window, reset per fall, 4 s cap, kneeling ragdoll meanwhile); the player turns only on dying as a human; win = every Kaiju down; death as a Kaiju = You Lost and Retry (built and tested; the kneel pose and its timings in FINAL_TURN, GameManager.js)
    - [x] 14. Touch HUD: powers 4-0 as "berries along a vine" up the right side; sizes per power; placed in the HUD tool per tablet, large phone, small phone (built and tested: the vine arches from beside power 1 up over the buds; Place HUD drags and sizes each berry per screen size)
    - [x] 5. Notice-size tool (every notice, its own background, wrap or not, per device, a number box, same across screens); 10. "You have saved the city!" set with it. Built: the Notices (dev) panel (desktop: with the dev panels; touch: the menu's "Notice sizes"), saved to Notices/noticeLooks.json
    - [x] 9. NPCs keep out from under the touch HUD in every touch fight (not the walking scenes)
    - [ ] 11. Phone crashes at the landing zoom: lighter layers on phones; a crash report sent by itself on the reload after
      > Claude: built on feature/live-site-phone (fd8516f, 498b812): the crash report sends by itself (a page cut off mid-scene reports where it was on its reload; script errors too; at most 2 a visit; only on the live site). The zoom on phones now keeps each picture the screen's size (it was scaled up to 20x). Needs your iPhone SE to confirm: the zoom no longer crashes.
    - [ ] 12. Sewer 2 touch scene glitch and lost music: lighter effects on phones; music restarts
      > Claude: built (e40c828): sound that stops comes back by itself (a held or interrupted sound restarts while the page shows; a broken one is made anew, with the music and loops restarted). Sewer 2's climax is lighter on touch (no brightness filters animated each frame, no glow blending). Needs your iPhone SE to confirm.
    - [ ] 13. Lab battle and final battle slow on phones: profile, then fix
      > Claude: built (951f506): in a fight, fading smoke and icon ghosts had the whole board's tiles repainted every frame; on touch they now repaint at most 20 times a second. Lab fight at phone speed (production build, 4x slower CPU): 16 to 25 fps, frames over 50 ms 111 to 73. The final battle measured smooth (70+ fps). Needs your iPhone SE to confirm.

- [ ] **Final battle tuning ideas** (Jamie, 2026-12-14): noted only, not built. Decide after playing `/game?level=kaijuFight` a bunch. Final fight only, only for the player's opponents (the teammate's and recruits' sides, human or Kaiju):
  - Ghost tiles clear after one hit on an enemy.
  - Healing tiles clear after one use by self or an ally.
  - Kaiju opponents' Teleport cooldown doubled.

- [ ] **Fix the dialogue** (Jamie, 2026-12-15, Jamie's to do): with `/dialogue`, fix awkward lines and how the changing lines (names, recruits, choices) sit beside the fixed ones.

- [ ] **Playtest-tune the final battle** (Jamie, 2026-12-15, Jamie's to do): with `/game?level=kaijuFight`, on mobile, tablet and desktop. On mobile: check whether the lag is there with only the final battle played (no earlier game first).

- [ ] **Fix the notices with the notice tool** (Jamie, 2026-12-15, Jamie's to do): vertical placement and sizing of the notices Jamie changed. The tool is built: `/notices` (Tools).

- [ ] **Share on Instagram** (Jamie, 2026-12-12): post the game.

- [ ] **Share on LinkedIn** (Jamie, 2026-12-12): post the game.

---

## Review checklist

Feature branch `feature/three-sides` (2026-12-14 and 2026-12-15); the 2026-12-15 playthrough's fixes on `feature/playthrough-12-15` (2026-12-16, tagged `P15`). Dev URLs are in Tools at the top.

### Desktop (and all devices)

- [ ] Any time: switch tabs or hide the window, the music stops; back, it goes on (no slow, broken music)
- [ ] Picker: keys 1-3 go attacks, then defenses, then utility; same kind: shorter cooldown first, then by name
- [ ] Clicking a scene card ("Do Training", "Exit", the Lab's cards): it blinks twice, then acts
- [ ] Controls screen: heading reads "Hover for info"
- [ ] Controls screen: pointer (hand) over the keyboard pictures and the tile row
- [x] Controls screen (first fight): "tile status hierarchy" row under the keyboard pictures, room above and below
- [x] Controls: order reads Overgrowth, Wildfire, Aegis, Ice Slice, Discharge, Haunt, Charm, Dispel, Heal, Escape (portal), no gap
- [x] Controls: fire hex fades orange to purple (2s), holds 1s, back, holds 1s
- [x] Controls: hover a picture, the row shrinks as one
- [x] Controls: hover the row, it grows upward, both pictures shrink evenly, Confirm doesn't move
- [ ] Charmed (anyone, any fight): a pink winking face over the head, drawn like Spurned's red frown
- [x] Final battle (`?section=final`): 0 to 4 random recruits each time
- [ ] After Kate's "My hands... they're burning": panel shuts, HUDs fly in (you, Kate as herself, the recruits)
- [ ] "Aghgh!! Must... destroy!": a balloon over Kate, the camera on her and it
- [ ] "No, stay with me...": a balloon over you, the camera on you and it
- [ ] The flash: Kate's HUD fades to the Kaiju face, about 2s, flies off; the recruits' HUDs move up
- [x] Teammate turns: their HUD shows the Kaiju face, then flies off right
- [ ] Recruit falls: kneels where they fell (purple ticking glow); the fight goes on 3s
- [ ] Another recruit falls in those 3s: the wait is 5s from the first, no longer
- [ ] Then the fight pauses: each says their line in a balloon over them, one at a time, no key to press, no dialogue panel
- [ ] After each line: red flash, they're a Kaiju in their own color, their HUD face fades to the Kaiju's (HUDs up through the scene)
- [ ] Their powers' tiles: the Kaiju side's purple (Kate's Kaiju's too)
- [ ] Last one turned: a beat (1.5s), their HUDs fly off, and only then the fight goes on
- [ ] Kate's Kaiju: 20 health plus 5 (P15: was 10) for each recruit standing as she turns; speed 3; a power every 1.5s, each waiting 7s
- [ ] Kate's Kaiju: uses any of her powers (defenses too), casts in the opening slow motion, and may Teleport away; far off, she Teleports in, landing 4 tiles short
- [ ] Recruit Kaijus: 5 health, speed 5, each power waiting 4s
- [ ] The memorial (`/game?memorial=0` to `4`): one row for 2 to 4 faces, lower in the frame; two rows for 5 or 6
- [ ] You fall and turn: dialogue panel shut and empty until after the red flash
- [ ] Then the panel opens with only your words, your Kaiju on screen
- [ ] Your HUD shows the Kaiju face
- [ ] Recruits still human after you turn: a third side (own colors, health over heads); their HUDs fly off
- [ ] Every Kaiju (yours, teammate's, recruits') teleports and goes through portals
- [ ] Your hidden human body: nobody aims at it
- [ ] Win: "Unlock code: Kaiju" at the bottom of the screen, one line
- [ ] Battle only (`?level=kaijuFight` or `?section=kaijuFight`): from just after Kate's turn, her HUD gone; Brett and 0 to 4 recruits as themselves, spread as the scene leaves them
- [ ] Battle only: win shows "Kaiju Terminated" and Play again (no credits); Play again and Try again restart it
- [ ] P15 Final battle: a recruit's balloon and their Kaiju come up on the tile where they knelt
- [ ] P15 Final battle: a hidden kneeling recruit uses no powers
- [ ] P15 Final battle: Kate's Kaiju and the recruits' never Teleport with you 2 tiles or nearer (no portal walk from walking into their wormhole)
- [ ] P15 Final battle: Kate's Kaiju never Heals (Bob's Kaiju, in his own fight, still does)
- [ ] P15 Zora's fight, last phase: the ghost takes 4 blows (4 capsules over her head)
- [ ] P15 Notices tool (`/notices`): pick each device and notice; the frame changes size with the device, the notice moves and sizes as you drag; Same as…, Save, Confirm (✓ in the corner and in the list), Submit once all are confirmed
- [ ] P15 Notices tool: every Height slider moves its notice (they did nothing on most notices with no offset of their own); Train incoming! shows on every device
- [ ] P15 Notices tool on a touch device: HUD and background switches; the walking Lab objective; Title up / Note down on the tile rows; the progress code's two parts
- [ ] P15 Notice mock-ups: after Submit, `media/notice-mockups/<date-time>/` has every notice on every device, small and large
- [ ] P15 The notices in the game as set in the tool (the last win's unlock code as before: it moved into the "Last win" group)
- [ ] P15 Touch last win: "You have saved the city!" and its unlock code wrap at the whole screen's width (one line on a phone at x2.23), the same size as set in the tool
- [ ] P15 Take-over (the one you play goes down): "Now playing as ..." comes up 1.5 s before the camera moves to the next one; touch: no stick from the death till you have the new one (about 6 s), the menu button stays
- [ ] P15 Touch, playing as Bob after a take-over: 1 Aegis, Wildfire on the biggest button (2), 3 Dispel, Heal on the small button where 7 is in the 10-power HUD; each press does its own power
- [ ] After the credits' "Thanks for playing!": black, then "To those we lost..." over the faces of the dead recruits, Kate, the Agent

### Mobile

- [ ] Menu: Quit is the last button (dev tools only after it)
- [ ] Menu: "Info" opens the tile row; a tap anywhere closes it ("Tap to close")
- [ ] Fight end ("Kaiju Terminated", "You Lost") and reward notices: higher, at your line
- [ ] Final battle, 10 powers: the small phone's vine on every phone size
- [ ] Standard and large phones: Fire (power 1) snug to powers 2 and 3, leaf and plus not touching it
- [ ] Ending: title at your line, unlock code the same distance under it, one line
- [ ] Ending: no HUD, no stick or buttons
- [ ] Dev menu: "Vine 4-0" shows each size's vine on this screen
- [ ] P15 Landing (every phone): tap to start, "Tap to start" flashes, the landing fades to black (no zoom), then the monitor's start screen
- [ ] P15 Leaving the game (every phone; after the credits): no zoom back out, the landing fades in from black
- [ ] P15 Touch notices over the HUD ("Now playing as", the training reward, power unlocked and recruit cards, Train incoming!, Buffering): drawn over the stick and power buttons, and a tap on a button under one still works
- [ ] P15 Walking Lab (phone): the objective where it was, at the size you set for the phone objective
- [ ] P15 Sewer 2 (every phone): after "Agent Smith, we're coming for you.", the two walk up to the parts and the teammate turns to touch the eye; no flashing parts or glows: the scene fades to white, then the Lab battle's words, the sound still on
- [ ] P15 Phone build: `/game?level=kaijuFight` opens the final battle on its own; check the lag there
- [ ] P15 Phone build: a crash, if any, shows up in `media/crash-reports/` on the PC
- [ ] P15 Memory (every phone): a whole playthrough with no missing backgrounds or portraits, no lost sound, no crash (Walking Lab, Sewer 1 and 2, the Lab battle, the final battle)
- [ ] P15 Memory: each scene's people sharp from the first frame (not blurry a moment), the Agents, the recruits and the Kaiju too
- [ ] P15 Memory: the final battle's turns: the recruits' Kaiju and Kate's sharp as they appear
- [ ] P15 Memory: the lag in the Lab battle and the final battle, better or the same (tell me which)
- [ ] P15 Spike (Subway recruit fight and training): never teleports or runs into the bottom corners under the HUD

### Tablet

- [ ] Menu: Quit is the last button
- [ ] Menu: "Info" opens the tile row; a tap anywhere closes it
- [ ] Fight end and reward notices: higher, at your line
- [ ] Final battle, 10 powers: the small phone's vine, leaf (6) and plus (0) moved to the right
- [ ] Fire (power 1) not touching Lightning
- [ ] P15 Spike (Subway recruit fight and training): never teleports or runs into the bottom corners under the HUD
- [ ] P15 Power 1 not over power 2 in a 3-power fight (if it still is: touch menu, "Forget this device's HUD placement")
- [ ] P15 10 powers: no button touching another
- [ ] P15 Landing and Sewer 2: the zoom and the parts' climax as before (the skips are phones only)
- [ ] Ending: title at your line, unlock code the same distance under it, one line

---

## Notes from the playtests (not checks)

Each playtest's list as given, with what was built (newest first); their checks were in the Review checklist (moved to DONE.md, 2026-12-13). Then the other notes.

### Desktop, phone and iPad playthroughs (2026-12-10): U2-U8 and U10 built on feature/playthroughs-u; U9 built on feature/radio-deaths (lines await Jamie's OK); U11+ the existing backlog
Numbered as Claude's ordered list in chat (U1 was the commit of feature/fight-performance).
- U2. The red hurt flash still showed going from the Lab picker back into the Lab, and into the Peninsula fight after the recruit fight and radio call (iPad, maybe phone).
- U3. Desktop: the HUDs flew in at the top right and straight back out as the panel opened for the talk before the teammate's Kaiju turn. No HUDs until the fight needs them.
- U4. Phone: the music cut out after Sewer 2's glow cutscene, just before the Lab fight; it didn't come back even after a refresh. Not on the iPad. (Jamie, 2026-12-10: all sound went out, not only the music; Safari wasn't closed. It seemed like the iPhone struggling (memory, loaded media). On hold: Jamie reports if it happens again. Claude's idea if it does: an audio watchdog that rebuilds a stuck sound engine on the next tap; closing the tab is the test.)
- U5. Touch: pause the game while the "turn sideways" card shows.
- U6. iPad HUD back to 100%; iPad stick where IMG 0042 has it (iPhone unchanged); phone end titles on one line (iPad unchanged); the Rooftop choice framing A on the phone; the Kaiju counter's flash with a readable inside.
- U7. Touch: show that a scene card was tapped (the walking Lab's cards, exit cards, Do Training) by flashing it.
- U8. Touch: discourage NPCs from the bottom-left and bottom-right corners in the Subway's recruit fight, training and sparring (the HUD is there; the bottom middle is fine). Then (Jamie): measure each device's HUD area (stick and power buttons) for it.
- U9. Radio call lines about deaths: built on feature/radio-deaths (2026-12-10). One shared scene, radio.deaths (23 new lines, two takes for each case: one recruit, several, the last of them, you, the teammate, both), placed by a marker line ('insert') in the six calls after a fight. Said only with recruit permadeath on, after a fight won (a wipe's retry is the one that counts). The recruits' lines come before the two's. Each call with deaths moves on to the next take. In /dialogue: ★ and a purple tint on lines Claude added (any 'original: ""' line).
- U10. Phone: profile the Recruited and Terminated scenes (the music and the screen slow down); the Lab trap, Lab fight and final battle still slow (Sewer 2 fixed). The iPad's playthrough wasn't noticeably slow (IMG 0041).
- Built:
  - U2: the touch edge (and the desktop's monitor edge) stayed in the page after a hit, so whenever the game's view was drawn afresh its flash played again. It's only there while it flashes now.
  - U3: the last level with no Kaiju starts its talk on its first tick; until then the HUDs read it as a cutscene already (getIsFinalTurnDue).
  - U5: the game loop holds while a phone or tablet is upright (no catching up after), and a radio call pauses.
  - U6: tablet thumbScale 1 and a stickCentre (touchTuning.js); Place HUD's stick move is overridden on the iPad by that spot. Phone titles: one line when there's no break written in.
  - U7: TAP_FLASH (SceneElements.jsx): 280 ms, two blinks to 25%; a second tap during it does nothing.
  - U8: the touch HUD records its stick and power-button boxes (TOUCH_HUD_COVER, a little margin); in a Subway fight the board checks every 0.3 s which tiles' feet are inside them on screen; those cost 8 more to path through and no NPC picks one as a spot to run to.
  - U10: the choice word (ChoiceConfirm) measured once and memoized; then (Jamie: the board has nothing to update once the choice is made) the game's per-tick board redraw and UI publish skipped from the choice till the scene goes (not in multiplayer). Profiled headless at phone size, 4x slower, the Subway: Recruited 61 to 12 ms median, Terminated 43 to 24. Then: the six choice takes (recruitedTake3/5/7, terminatedTake3/4/5, cyber style) pre-recorded to MP3s in public/sounds/music (src/Utils/musicRecordings.json lists them). Both tracks load at the start of the choice, and the picked one plays from the file; a take whose style no longer matches plays live. Rendering in the browser at the time was tried first: too slow (5-12 s a track, blocking the page). The music now starts on the tap (46 ms at 4x slower, was about 0.8 s), and the ticks stop on the tap. The word's render is split off the tap (startTransition): longest frame 109-182 ms at 4x slower (was 225-455). Drawn in one go, it appears sooner (about 0.25 s at 4x) but the long frame comes back (291-370 ms). Re-recording a take: the scratchpad's rendermusic.mjs (headless Edge) plus an MP3 encoder; ask Claude.
  - U4: not reproduced: headless Edge can't play sound without a real tap, and a reload's Continue into the Lab fight starts its music normally in the code. No theme volume is 0. It not coming back after a refresh points at iOS's audio, not the game: Safari's audio can stay silent until Safari is closed and reopened.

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

### Board refactor (2026-12-10, feature/board-refactor): measured in every section of the story
- What changed: the pieces, bodies and Kaiju deaths are memoized (React.memo with a by-value test of their props, Pieces/pieceProps.js): the board still re-renders after each game tick (about 9 a second), but a piece whose props are the same isn't drawn again. A ragdoll's body is the same object once it lies still, so it stops redrawing. The tile canvas works out what each tile shows first and repaints only when that, the player's light, or anything animating (portals, the ghost ring, holo fire, fades, the class battle's rings) has changed.
- How measured: headless Edge at phone size (844x390, touch), CPU 4x slower, the production build; each section loaded from a save, played into until play starts, everyone unhurtable, 8 s of frames. Fights are random, so the light scenes were run 2-3 times each; the heavy ones 2-3 times.
- Median frame, before to after (ms): Peninsula 1 6-14 to 14-24 (noise: re-runs 14.4 vs 13.6); Street 6 to 6; Map to Subway 6 to 6; Subway 12-18 to 15-16 (one 54 outlier); Peninsula 2 12 to 17; Map to Rooftop 6 to 8; Rooftop 18 to 9; Peninsula 3 12-20 to 14-18; Map to Aquarium 6 to 11; Aquarium 49 to 23; Peninsula 4 37 to 17; Map to Lab 6 to 12; Lab walk 12 to 10; Lab trap 61/28 to 20/27 (frames over 50 ms 64/54 to 16/30); Sewer 1 12 to 8; Lab fight 85/51/55 to 42/33/40; final battle 24 to 14. (The walks' 6 to 8-12: the frame meter's rounding at 4x, frames at 6.1/12.1 ms; no frames over 50 ms either way.)
- Not done: the board itself (its camera and layout work) still runs every tick, and in a busy fight the tiles change most ticks anyway (the tint under each moving piece), so the tile canvas still repaints often there. The scene elements and the level's still layers were left for a second pass (below: Board layers).

### Board layers (2026-12-11, feature/board-layers): the second pass
- What changed: the scene elements (the things you can click, walk into or read, SceneElements.jsx) are memoized with a by-value test of their props (sceneProps.js: the locked sites compared by value; the level's element list is rebuilt when walk sites change, so it compares as new only then). The still layers of a level (its water, background layers, traffic lights and foreground) are made once per level and pause, not every tick; the tile and wake canvases are memoized too.
- How measured: as above (phone size, 4x slower, production build), the board refactor's build against this one, alternating on each scene, 2 rounds, 7 heavy scenes. The machine wasn't idle (frames 2-5x slower than the board refactor's runs, the same scene varying 2x between rounds), so the numbers are noisy: no scene got worse, the final battle got better both rounds (frames over 50 ms 18/25 to 10/9, p90 49/55 to 42/37 ms), the rest within the noise. Worth a re-run on a quiet machine if the phone still stutters.

