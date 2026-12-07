# Kaiju City: backlog and playtest checklist

A shared list between Jamie and Claude. Claude reads it at the start of each session and keeps it up to date.

**How to use it**
- Every built item waiting on Jamie's look is in the **Review checklist**: Desktop first, then Mobile, each by screen in the order a playthrough reaches them. Tick a box once you've reviewed it: `- [x]`.
- To comment, reply or ask, write an indented line under the item, starting with your name:
  - `> Jamie: ...` for Jamie's notes.
  - `> Claude: ...` for Claude's answers.
- New items can go anywhere. Claude will sort them into place and ask about anything unclear.
- Once Jamie marks an item done, Claude moves it to [DONE.md](DONE.md), into its section there (newest at the top).

**The file's order (Claude keeps it as items are added)**
1. Tools (dev only).
2. Backlog: HIGH, MEDIUM, LOW, STRETCH, END OF PROJECT, then SHELVED.
3. Review checklist: Desktop, then Mobile. A check that applies to both and needs only one look is under Desktop; one that needs a look on each is in both.
4. Notes from the playtests, at the very bottom: each playtest's list as Jamie gave it and what was built (newest first), then the other notes. A new playtest's checks go into the Review checklist, by screen.

Last updated: 2026-12-07.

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
| Device preview | `/game?device=phone` (or `tablet`, `desktop`) | The game laid out as that device would have it, on the PC. | Mobile checklist, iPad test (MEDIUM 1) |
| Place HUD (touch) | On a phone or tablet, in a level: the touch menu, "Place HUD" | Move and size each touch HUD group for this screen size, its zoom and panel widths; save into the game (with `npm run dev -- --host`). | Mobile checklist, iPad test (MEDIUM 1) |
| Phone build | `npm run phone`, then the "Network" address on the phone | The built game, served to phones and tablets on the same Wi-Fi. | Mobile checklist, iPad test (MEDIUM 1) |
| Landing tuner | `/?tune` | On the landing: place the joiner, the Kaiju and their fire, the moon and more. "Copy values" puts them on the clipboard. `?tune=off` turns it off. | The landing zoom and iris checks |
| Apartment mock-up | `/apartment` | Place the room, the monitor and the things on the desk by hand, and copy the values out. | Apartment room, the window's little monitor (LOW 6) |
| Icon tool | `/icon` | Make the browser tab and app icons, and save them into the game. | Tab icon, waiting on your tick |
| Level editor | `/level-editor` | Lay out a level's tiles, links and scene pieces. Pick a level, paint or erase tiles, save into the game's files. | (none open) |
| Class review | `/classes` | Name each power combo's class: cycle the combos, pick from the name options, confirm; progress saves. | (none open) |
| Press-key effects | `/?press=mix` | On the start screen: the "[Press any key]" effects side by side. | (none open) |

---

## Backlog

### HIGH
1. **Desktop playtest 50** (Jamie, 2026-12-07): built on `feature/playtest-50`. Its checks are in the Review checklist, Desktop, tagged `50.n`; the list and what was built are in the notes at the bottom.
2. **README** (feature): final draft built on `feature/readme-credits` (2026-12-07), awaiting Jamie's review. It replaces README.md; the old draft, [README-draft.md](README-draft.md), can go once you're happy.
   - Top: a brochure (synopsis, features, a campaign tour) with screenshots and three clips taken from the game by headless Edge. Middle: the tools and what each solved. Bottom: tech stack, engineering notes, how to run it, the before-AI tags and commits, credits.
   - Still open: the trailer and the before/after video links (Claude will remind you once the video is made, LOW 1); a LICENSE file (the README says there's none yet).
3. **In-game credits** (feature): final pass built on `feature/readme-credits` (2026-12-07), awaiting Jamie's look (Review checklist, Desktop, 20). Every outside asset was checked against its source; the README's credits match.
4. **Test the site on an iPad** (Jamie, 2026-12-01). The iPad needs its own zoom, scale and wrapper aspect ratio (noted earlier); check the touch layout, the HUDs, the dialogue panel and the radar's buttons there.
5. A controls info modal with an image, for mobile and desktop, replacing the current pop-up.
   - [ ] The image shows all ten number keys (1–9 and 0) as power keys. (49.15)
6. Match the window picture's little monitor to the game's main monitor.
   > Jamie (2026-12-07): match the current HTML monitor's details to the background image: generate a new image, or lay a static HTML monitor image over the apartment scene's monitor in the picture.
   > Claude: not yet placed in Jamie's order.
   > Jamie: please clairfy above question/request/statement... the main monitor is no longer "Kaiju-Vision" but the item is "8" in the order
   > Claude: thanks, it's #8. The item is about the small monitor you see through the apartment's window in the landing zoom picture (2-window.png): it should match the game's main monitor. Its original problem (a white casing there, black in the game) is likely already gone: on 2026-11-25 the window's inside was replaced with the relit apartment, whose monitor is dark. What's left is matching the shape, and the main monitor's casing is about to change in the casing ticket (thicker borders, grilles, volume buttons). Suggest: keep #8, and do it once the casing redesign is final. OK?
   > Jamie: Ok, sounds great.
7. **Open from the playtests:** M83 (and M68): the crash as the night map walk to the Lab loads, on the iPhone. No cause found yet (see the notes at the bottom).

### MEDIUM
(none)

### LOW (Jamie's order, before merging to master)
1. Make the before-AI / after-AI video and upload it to YouTube.

### STRETCH
(none: moved to SHELVED, Jamie, 2026-12-07)

### END OF PROJECT
- **Remove the dev tools no longer needed** (Jamie, 2026-12-07), their code and their files: first the apartment mock-up tool (`/apartment`, `public/apartment-scene/`, about 40 pictures). Claude lists the tools from the Tools table with what each still serves; Jamie picks which go. Each is checked first so the game doesn't use any of its files (some started as tool pictures).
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

### SHELVED
- The trained NPC AI.
- Ghost Girl's ghostly comeback.
- The settings and ability editor.
- Editor links.
- A chunkier monitor stand and border.
- The ability picker's yellow circuit background.
- Refresh the dialogue viewer summaries.
- M53 (from mobile playtest 4; on hold since 2026-12-06): at most 3 active on a team (the player, the teammate and 1 recruit); the other recruits wait, in the order recruited, and the next spawns in when an active one dies; the player's control moves down the list if their avatar dies; round recruit badges top left.
- A photorealistic landing page (Jamie, 2026-11-28; its own branch). Redo the landing in a photorealistic style, keeping the current scene layout (the Peninsula, the water, the Kaiju, the city lights, the moon).
  > Claude: the scene is code-drawn pixel art in layers now. A photoreal version would most likely be made images (generated or painted) set into the same layers, with the code-driven parts (traffic, lights, buoys, the sea Kaiju) restyled to match. A test of one layer would show what it takes before the rest.
- Player hand and drink obstacle (desktop only):
  - The hand drums on the desk; every 2–5 minutes of game time it sips coffee for 5–7 s, blocking part of the view.
  - It only happens while Pause is enabled (fights), and pausing beats it: the sip runs on real time, so it finishes while the game is paused.
  - With a warning before it starts, partial cover, never in the hardest moments, and an off option.
  > Claude: open question: if the player pauses during the warning, does the sip still happen during the pause, or is it skipped?
  > Jamie: yes, sip / hand movement is not main monitor "game content." It cannot be paused by pausing the game on the main monitor. If game content transitions to an unpausible section (like during cutscene, dialogue, or walking scene)... delay transition(?) until sip is complete (do not show "Paused" or anything, just stall the game until sip no longer blocks screen...) user should not notice due to screen being blocked.
  > Claude: got it, noted for the build: the sip is apartment content, so pausing never stops it; a sip that starts always finishes. If the game reaches a part that can't pause (a cutscene, dialogue, a walking scene) during a sip, the game quietly holds just before it, with no "Paused" shown, until the mug is down and the screen is clear.

---

## Review checklist

Everything built and waiting on your look. **Desktop** first, then **Mobile**. A check that applies to both and needs only one look is under Desktop; one that needs a look on each is in both. Within each, the screens run in the order a playthrough reaches them, numbered the same on both (gaps are screens with nothing to check there now). An item that shows on several screens, or differs between them, is listed on each.

The tag at the end of each item says where it came from: `47.3` is playtest 47's item 3, `46.21` playtest 46's item 21, `46 F` its follow-ups, `44 S1` playtest 44's item S1, `Mob 2` the mobile feature's step 2, `MP1 M6` mobile playtest 1's M6, `Misc2` the misc fixes, `41` and `39/40` the older lists, `Mon` the monitor mock-ups' phase 2 (MEDIUM 1), `Saves` the saves (LOW 1), `Mus 1` the proposed music themes (LOW 2), `Snd` the sound system's checks (LOW 2).

### Desktop

#### 2. The room and the monitor (seen from the start screen on)
- [ ] **Quit during play**: the monitor switches off where it is and comes back on there to the start screen. No black window, no slide in from the side, and the room stays in the shot throughout. (49.4, 50.5)
- [ ] **Continue**: the room and the monitor stay up, the screen blank, until the first scene comes on. The whole window never goes black. (49.9, 50.6)
  > Claude (2026-12-07): if the monitor still jumps from the middle to the side as the radio call starts, tell me: the call has the monitor aside for its panel, and the two are separate screens, so it cuts across rather than slides.

#### 3. Start screen
- [ ] **With a save (Continue showing)**: the logo sits lower, its bottom edge about 5% of the screen above Continue (your line). (50 F)

#### 6. Radio calls and the progress code
- [ ] **The progress code** (after a Peninsula fight): "Progress code:" with the code on the line under it. (50 F)

#### 7. Peninsula fights (and any fight)
- [ ] **Charmed**: the charmed character's own HUD (yours or a teammate's) shows "?" for its powers and passives, and its smoke goes the same lilac. Only that HUD, no one else's. (50.7)
- [ ] **A Teleport** (anyone's): no nova, the ring and sparks where it lands. An enemy's near you still slows the fight a moment. (50.3)

#### 10. Subway
- [ ] **Spike's Overgrowth**: no Healthy passive, so no +1 health when he casts it. Your hits on him land. (50.2)
- [ ] **After the fight**: his fight music plays on through his talk and the recruit choice. Silent before the fight, as now. (50.8)

#### 12. Training and sparring
- [ ] **Spike's training**: his Overgrowth has no passive here too. Sparring with a teammate is unchanged. (50.2)

#### 14. Aquarium
- [ ] **After the tanks break**: no school of fish in the narrow panes past the glass corners (the left one, by your circle, and the pink ones on the right). (50.9)

#### 15. The walking Lab (the Agent, his computer, the Lab picker, the color vat)
- [ ] **Lab picker, first visit**: Stompy shows on the side screen (not the class) and says "Hi, I'm Stompy!", then "Pick three abilities". Feed / Pet / Clean up are off until then. Later visits have no hello. (48.4, 49.7, 50.1)

#### 20. Finale and credits
- [ ] **The credits** (final pass): fonts now credited (Early GameBoy by LDEJRuff, CC BY-SA 3.0; Green Fuz by Ray Larabie; Metro by Alexey Maslov and Jovanny Lemonad), the sea icons' authors (Lorc and Delapouite), music and sound design, and the libraries. The roll is longer (34 s) to keep the same reading speed. (Credits)
- [ ] **The unlock code**: on one line as before, a little lower, off the monitor's top border. (50.4)

#### 21. Multiplayer
- [ ] **Multiplayer match** music (#12, struck): its fights play their battleground's battle theme; its setup reuses the menu music. (Mus 12)

### Mobile

#### 1. Landing and the intro
- [ ] **Landing**: the zoom into the room, several times: no "a problem repeatedly occurred", and the city, window and room still blend as they did. (MP6 M76)
- [ ] **The landing, your values** (your second go is the phone's default now): the title, the skyline, the walking Kaiju, the moon, the sea Kaiju and the buoy where you put them. The picture now places itself the same way live and after a reload (it hadn't followed some sliders while you tuned), so it may need a quick re-tune. (MP3 M35)
- [ ] **`?tune` on a phone**: its own copy of every setting (the desktop's untouched); number boxes beside the sliders; Reset all; Hide; Copy values. (MP3 M35)
- [ ] **Layering**: the roaring Kaiju over the walking Kaiju and the skyline; the helicopters over the logo; the moon's reflection stops at the Peninsula's shore. (MP3 M35)
- [ ] **The landing on your iPhone**: the Peninsula, the moon and its reflection, the roaring Kaiju and the buoy where your tuner mock-up has them (not just the logo, prompt, walking Kaiju and skyline). (MP4 M56)

#### 2. The room and the monitor (the intro's end)
- [ ] **The intro's end**: the zoom goes on until the room picture's screen alone fills the view (no casing), then it fades to the dark glass and the start screen turns on from it, with no jump. (MP3 M36)

#### 3. Start screen
- [ ] **New Game and Continue**: no hover look, only the press. (MP6 M84)
- [ ] **With a campaign saved**, a phone shows a full-screen Continue / New Game (not on the monitor); with none, straight on as before. (Saves)

#### 4. Avatar select and the power picker
- [ ] **Avatar select**: no bios in the Agent's panel, no hover effects. (MP6 M77)
- [ ] **Avatar select and picker**: no sparks, label changes or bios from a tap on a vat; a deselected power looks deselected (its info still shows on tap). (MP5 M60)
- [ ] **The Agent's panel** on the right, as on the picker: his picture and "Welcome, recruit. Who are you?"; a tapped one's file in it. On to the picker and Back: the panel stays, only its words change; the game beside it slides. (MP3 M37)
- [ ] **First load**: the avatars appear already in their vats, no big-then-jump. (MP4 M57)
- [ ] **The avatars, select and picker**: no underwater wobble on a phone now (the glow stays). (MP4 M54)
- [ ] **Feel**: snappier than before? (The hidden hover doodads are gone on a phone.) (MP4 M54)

#### 6. Radio calls
- [ ] **First radio call**: its first seconds smooth. (MP6 M93)

#### 7. Peninsula fights (Peninsula 1 first)
- [ ] **First Peninsula fight**: no health bars during the teammate's intro; as quick as the first playthrough was. (MP6 M78, M94)
- [ ] **First Peninsula intro**: no passive icons until the powers show. (MP5 M61)
- [ ] **Temporary health notice**: 1 s longer, fades over 0.5 s, then the dialogue (no squeezed, wrapped notice). (MP5 M65)
- [ ] **Kate's "Heads-up, teammate"**: the tail on Kate. (MP3 M39)
- [ ] **Fights with several recruits** (Peninsula 4, the walk to the Lab): smoother? The teammates should act the same, just a beat slower to react when standing; with a lot going on, a few sounds may drop. (MP4 M52)

#### 8. Street
- [ ] **Street (first time through)**: the Agent, the hazmat workers: right size, standing where they should, no sheet repeating. Also Ghost Girl (Rooftop) and Spike (Subway). (MP6 M80)

#### 9. Map walks (the walking Peninsula)
- [ ] **Map walk to the Lab** (after the Peninsula fight after the Aquarium): no crash as it loads ("a problem repeatedly occurred"). Still open: tell me if it happens again, and when. (MP5 M68, MP6 M83)
- [ ] **The walking Peninsula with several recruits**: still slowing now and then? (MP3 M45)
- [ ] **The Rooftop icon**: no blue dot. (MP3 M41)
- [ ] **A site with nothing to do**: dark, outlined, not see-through. (MP3 M47)

#### 10. Subway
- [ ] **Subway**: no slowdown (with the battery above 20%). (MP6 M97)

#### 11. Recruit choice and Terminated
- [ ] **Recruit or Terminate** (any recruit): the new music comes in with RECRUITED or TERMINATED. Terminated's riff lands about 11 s in, by when the cards may already be up. Listen to both whole at /music (Screens): Approve, Redo (with a note) or Cut. (MP3 M48)
- [ ] **/music, Screens**: Terminated 2 (guitar solo) and Recruited 2 (trance): Approve, Redo (with a note) or Cut; the game plays take 1 until you pick. (MP4 M55)
- [ ] **Recruit or Terminate in the game**: Recruited 3 (circuits) or Terminated 5 (drum and bass) plays once, its climax as the cards come in, ending as the screen leaves. (MP4 M59)

#### 12. Training and sparring
- [ ] **Rooftop after a fight**: the team on the left building, as when arriving from the map; no Do Training by accident. (MP5 M66)
- [ ] **Rooftop: spar and win**: you come back clear of Do Training. (MP3 M46)

#### 13. Rooftop
- [ ] **Rooftop**: Ghost Girl's screams quieter, lower, more one note, and heard every time. (MP6 M81, M82)
- [ ] **Rooftop fight**: smooth at the phase changes and teleports; Ghost Girl's final form see-through in the fight. (MP5 M64)
- [ ] **The Aquarium and Rooftop fights**: playable now? (They were unplayable.) The Aquarium's light rays and the Rooftop's sea are drawn without blending on a phone: they should look about the same; tell me if the rays look flat or milky. (MP3 M45)
- [ ] **Ghost Girl's fight**: in her final form she's see-through and ghostly in the battle itself, not only in the decision scene. (MP4 M49)
- [ ] **Rooftop**: no white-noise hiss; the city's low hum stays. (MP4 M50)
- [ ] **Zora in front of the Rooftop's Kaiju head** in her scene, no flicker: the head gets its own layer on a phone, as the people have. A Safari guess, unchecked on an iPhone. (MP2 M32)

#### 14. Aquarium
- [ ] **Aquarium**: the Mermaid's "Stop!!!" heard every time. (MP6 M82)
- [ ] **Aquarium fight and flood**: playable, smooth. (MP5 M67)

#### 15. The walking Lab (the computer, the Lab picker, the color vat)
- [ ] **The objective ticker**: under the menu button, above the click labels. (MP6 M96)
- [ ] **The walking Lab crash** (music stops, tiles blink out, Safari reloads the page): walk around the Lab for a few minutes. The glowing tank outlines should look as before. Most likely it was the phone running out of graphics memory, which is now much lower here. If it still happens, note how long you'd been in the Lab. (MP3 M40, 45.21)
- [ ] **The ticker**: every 20 s here. (44 N2)
- [ ] **The computer** isn't offered on touch at all; its "ESC" legend works as a tap too (back, or quit from the menu). If the music still stops on its own after the Agent's talk, tell me. (43 P20, P28)
- [ ] **Lab picker**: CANCEL (red) while nothing's changed, or changed with fewer than three; CONFIRM (green) once one or more differs and three are picked. CANCEL puts the old powers back. (Mob 2)
- [ ] **Lab picker, the Agent's lines**: "Choose new abilities or keep the ones you have." until a change, then "You're ready to go." (43 P22, P23)
- [ ] **Lab picker**: the Agent's panel not cut off at the bottom. (43 P21)
- [ ] **Color vat**: the Agent's panel wider (45%), "Choose your color."; the color square and a thick hue strip inside it between his words and the button; no title, no hex field. CANCEL until the color changes, then CONFIRM, which dunks them and goes back (the button greys out during the dunk). (Mob 2)
- [ ] **The vat**: lit round its edge in soft white, set off from the dark room. (43 P24)
- [ ] **Opening the color vat**: no pause as it opens (it held over a second before); smoother inside. (MP4 M54)
- [ ] **The vat's shot**: about 1.2 times closer from the bottom, so about a head and a half of rope shows above them. The panel has no picture, name or words now: just the color picker, much bigger, and the button. The vat's panel is shorter. (43 P25, P21)
- [ ] **After the dip**: it waits for the lab tech's line to be read before going back. (43 P26)

#### 17. Sewers
- [ ] **Sewer 2's Kaiju touch**: no joystick in the white or the black before the Lab. (MP5 M69)
- [ ] **Sewers 2, the Kaiju touch**: the white-out plays through with no reload; the white still fills the screen. (MP4 M51)

#### 18. Lab fight
- [ ] **Speed**: does it still slow? (MP6 M87)

#### 19. Final battle and the final dialogue
- [ ] **Final dialogue**: no running in place: they turn, stand still, then it goes on (facing the camera, transforming too). (MP6 M89)
- [ ] **Final dialogue**: Brett and Kate turn to each other on "That's the last of them", half the recruits turn inward, each one transforming or speaking a line faces down the Peninsula. (MP5 M72)
- [ ] **Final battle with teammates as Kaiju**: heals go to your own side. (MP5 M71)
- [ ] **The Kaiju's powers**: all ten on touch: the usual three, and the other seven as a row of smaller buttons across the top right. Is the row fine, or should they sit differently (an arc round the three, a column down the right edge)? Place HUD's "Extra powers" moves and sizes the row. (Mob 4, Mob 1)
- [ ] **"Kaiju Terminated"**: larger, room before its button, the two centred. (MP6 M95)

#### 20. Finale and credits
- [ ] **The unlock code**: low and large (the title 2/5 down, the code 4/5). (MP6 M91)

#### 22. On many screens (any fight, the menu, the code screens)
- [ ] **Menu (npm run phone)**: the controls and dropdowns are there. (MP6 M79)
- [ ] **Any fight**: the passive's smoke over its icon; charmed, your power icons and passives show "?"; the dialogue's text doesn't drop once it's typed; the camera keeps the teammate and recruits in shot. (MP3 M42, MP6 M85, M90, M86, M98)
- [ ] **Fights' camera** (M38): the desktop's camera now (easing out for the enemy, leaning its way), tuned for touch; `?tune`'s bar has Fight camera: Follow / Fixed to compare, and Zoom. Smooth enough? (MP5 M38)
- [ ] **The stick's backing** see-through, a light frost. (MP3 M44)
- [ ] **HUD layout 5** (menu): the passives in an arc over the stick, upright. (MP3 M43)
- [ ] **Spike's intro, and every dialogue panel**: the button's click sound on each tap. (MP5 M63)
- [ ] **Progress code screens**: the code on its own line under its label. (MP6 M88)
- [ ] **Progress code screens** (leaving the Street, and the rest): no joystick or HUD; after the Lab fight's code, no 300 ms flash of the HUD. (MP5 M62, M70)
- [ ] **The game off-center after a death** (IMG 9439-9443): the panel's close always ends now. Tell me if it happens again. (44 B2)

#### 23. Device sizes, Place HUD and the iPad
- [ ] **Tablets** start with the HUD at 0.6x. On a 4:3 iPad the camera can show past the Peninsula map's bottom-left corner: worth raising the tablet's Zoom in Place HUD. (Mob 3; see MEDIUM 1, the iPad test)

---

## Notes from the playtests (not checks)

Each playtest's list as given, with what was built (newest first); their checks are in the Review checklist above. Then the other notes.

### Playtest 50 (2026-12-07, desktop; all high): built on `feature/playtest-50`, please check (Review checklist, Desktop, tagged `50.n`)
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

### Mobile playtest 4 (2026-12-06, iPhone playthrough; all high; mobile only unless noted): built but M53 (waits on Jamie), please check (Review checklist, Mobile, tagged `MP4`)
- M49. Ghost Girl's formal form wasn't a ghost in her battle, but became one in the decision scene (as the ghost avatar rises). A delay of the effect on an iPhone? (built: not a delay, most likely: in the fight her ghost look (a filter) was on the same box as her drift animation, which a phone puts on a layer of its own, where Safari can drop that filter; the drift and the look are on separate boxes now. Can't be tried on an iPhone here: please check)
- M50. Rooftop: remove the white noise (the traffic or the waves); it doesn't work. (built: the Rooftop's "wind" loop, a high hiss of white noise, is off; the city's low hum stays. On the desktop too: Jamie, off everywhere)
- M51. Crash in Sewers 2 during the Kaiju touch transition. (built: the white-out's white reached a screen's size past the scene all round, so as it faded in it was a layer of about 3100 x 2500 px, some 260 MB at an iPhone's pixel density, on top of the parts' growing glows: Safari reloads the page. On a phone it reaches 120 px past the scene now. Measured at the climax: 460 to 256 MB)
- M52. Profile the walking Peninsula's occasional slowdown: is it the number of avatars on screen? (Jamie didn't recruit Bob, Spike or Summer this run; the slowdowns were fewer. The Lab didn't crash.) Confirm before M53. (profiled: yes, it's the number on screen. The walk to the Lab with all four recruits: frames twice as long when walking, 15 stalls over 50 ms against none without them; in Peninsula 4, with them the fight ran at about 12 frames a second (under the phone-speed throttle), without them smoothly. The cost is each AI teammate's: re-planning its path every frame while it stands, the search of the whole board for a safe tile when it's too close to an enemy, and the sounds built for every power it uses. Jamie said go: on a phone, an AI teammate standing still now thinks again about 8 times a second, not every frame (walking, it still re-plans at every tile), and at most 8 sounds at once (14 on the desktop))
- M53. (ON HOLD, Jamie 2026-12-06) At most 3 active on a team (the player, the teammate and 1 recruit); the other recruits wait, in the order recruited (Bob, Spike, Zora, Summer), and the next one spawns in when an active one dies. If the player's avatar dies, the player's control moves down the list. Round recruit badges top left (right of the menu icon, left of the health capsules).
- M54. Profile avatar select, the ability picker and the color picker: they feel slow for what's on screen. The color picker has a noticeable delay coming from the Lab: is something loading? (built: the color vat: Kate's dunk scream was pitch-shifted all at once as the vat opened, holding the page still over a second; it's made in slices now (the same sound). The Lab kept drawing behind the vat, its window traffic every frame: hidden and held while the vat or the computer is up. Inside the vat frames 48 to 30 ms. The avatar select: the hover doodads were mounted and animating unseen (a phone never hovers): only while hovered now; 24 to 18 ms. The picker shares the avatars' animated underwater ripple, an SVG filter, costly on an iPhone: Jamie: off on a phone, done: the avatars there are without the ripple)
- M55. Music: a second rendition of each as another option at /music (both sound too video-game). Terminated: 80s/90s guitar solo, downbeat, the guitar saying how gnarly-bad and rough what just happened was. Recruited: more trance, dance. (built: at /music, Screens: "Terminated 2 (80s/90s guitar solo)": an overdriven lead guitar (new: an amp's drive in the synth) bending and wailing over power chords rung out in half time, Em C D B, a held bend shaking at bar 5, a run down the neck at bar 7, sinking onto a low E; "Recruited 2 (trance)": 138 bpm, gated supersaw chords, a plucked arpeggio and the "aah" voice in the breakdown, a snare build and roll, then the drop: four on the floor, the offbeat bass, the supersaw anthem over C#m A E B. Both as loud as take 1 (offline renders). The game plays take 1 until Jamie picks)
- M56. Landing on a phone (Jamie's iPhone screenshots vs the mock-up made with the tuner in Edge's iPhone SE view): the logo, "[Tap to start]", the walking Kaiju and the skyline are right; the Peninsula, the moon, the reflection, the roaring Kaiju and the buoy are not placed as tuned. (built: the picture's placement (my M35 change) measured the logo inside the picture's own phone framing, which undid that framing's zoom (1.75) and move. Measured without it now: the picture matches Jamie's mock-up within a pixel at 667 x 375)
- M57. Avatar select's first load: the avatars show large and beside their vats, then jump into them. Fix it, or hold the screen ~0.5 s before revealing. (built: the underlying issue: the select's fit-to-screen started at full design size and fit itself only after the first frame was drawn; it fits before it's drawn now, and stays unseen until the screen has a size)
- M58. Next after these: M38, the camera.
- M59. (Jamie, 2026-12-06) Five more takes each of Terminated and Recruited, made for the screen's length (about 11.3 s from the choice to leaving), each a whole arc: intro, rising action, climax, denouement. Terminated: harsh, downbeat, rough, industrial, dog-eat-dog. Recruited: light, happy, coming together, circuits. The Hackers intro the main guide for the style. (built: at /music, Screens, Terminated 3-7 and Recruited 3-7, each played once (not looped), 11.2-11.5 s, the climax landing about when the cards come in (5-6 s). Terminated 3 industrial machine (130 bpm), 4 big beat with a guitar riff (152), 5 drum and bass with a reese (174), 6 doom grind (108), 7 EBM march with the game's tape lead (132); Recruited 3 circuits coming together, one part joining each bar (130), 4 rave breakbeat with the rave piano (152), 5 liquid drum and bass (174), 6 piano and voice, the reference's closest (108), 7 piano house (128). New sounds: an acid line, hoover, reese, circuit bleeps, an organ, a crushed guitar; drums: a distorted kick, metal clangs, steam, risers. Each bar's loudness measured to check the arc; all as loud as takes 1 and 2. The game plays take 1 until Jamie picks) Jamie's picks (2026-12-06): Recruited 3 (circuits) and Terminated 5 (drum and bass), now in the game; 3 and 4 of Terminated also approved.

### Mobile playtest 3 (2026-12-05, iPhone; all high; mobile only): all built but M38 (on hold), please check (Review checklist, Mobile, tagged `MP3`)
Jamie's screenshots: `Downloads/kaiju-mobile-playtest-12-05-26`; music reference: `Downloads/Recruited-Terminated-Hackers-Movie-Intro-Inspo.m4a`.
- M35. Landing: the logo too small beside "[Tap to start]" (Jamie's mock-up: `KaijuCity/mobile-landing-mockup/EXPORTS/mobile-landing-mockup.png`). Jamie: a "for mobile" setting in the landing tuner, to frame the shot and place and size everything, the Peninsula too. (built: on a phone the tuner has its own copy of every setting (the desktop's untouched), plus the frame, the Peninsula, the logo block, the title, the walking Kaiju and the prompt; number boxes beside the sliders; Reset all. A first go from the mock-up; Jamie to tune and send the values. An iPad option maybe later: Jamie to say)
- M36. The intro: in tighter on the room picture's monitor, and fade to the PLAY screen's background color, so the picture and the PLAY screen meet seamlessly. (built: the zoom ends with the picture's screen alone covering the view, no casing, then fades to the dead glass the start screen's turn-on opens from)
- M37. Avatar select: the Agent's side panel as on the picker (his picture and words were tiny on the screen between the tanks). Select to picker and back (forward and Back): only the game content changes; the panel stays and its line updates (IMG_9538 to IMG_9422). (built: "Welcome, recruit. Who are you?", or the tapped one's file; no button on the select; the small screen between the tanks gone)
- M38. Fights: bring the desktop camera back to mobile (the mobile controls cover a lot of the screen), then mobile-only tweaks. ON HOLD (Jamie: hold the camera changes for now).
- M39. Kate's "Heads-up, teammate" balloon: still off center (IMG_9495). (built: on a phone, balloons stay inside what's on the screen, not the map's edges; the Peninsula is narrower than a phone's screen)
- M40. The walking Lab's game-stopping bug (45.21) again: music stops, the tiles blink out, the game seems paused with no "Paused" (IMG_9561: Safari's "This webpage was reloaded because a problem occurred"). (built: most likely the phone running out of graphics memory. The Lab's three glowing tank outlines were each a scene-sized picture with an animated glow; now each is cut to its tank. Also, the landing's finished fade no longer holds the whole page, game included, as one fading layer. Measured layer memory at an iPhone's pixel density: the walking Lab's down by about a third)
- M41. Map: a small blue dot on the skyscraper (Rooftop) icon, upper left (IMG_9560): remove it. (built: the teal disc behind the towers taken out of the icon, the tower's top outlined)
- M42. The passive's smoke/steam isn't centered on the passive icons on mobile (IMG_9559): center its hollow on them. (built: its hollow measured in the sprite sheet; it sat low)
- M43. A 5th mobile HUD in the menu's list: the passives in an arc over the top of the joystick's outer ring (as round the picture now, but on top), facing up. (built: "5. Passives over the stick", layout 3's powers)
- M44. The joystick's backing: see-through (a light frost), not Liquid Glass hiding what's under it. (built: a faint white wash, no blur)
- M45. Slow fights: the Aquarium and Rooftop recruit fights are unplayable (IMG_9558, IMG_9557); the walking Peninsula with several recruits slows now and then. (built: on a phone, no blend modes in the scene (the Aquarium's light rays, the Rooftop's sea: Safari re-blends them with everything under them every frame), no full-screen HUD-explosion canvas (the desktop HUD's only), the landing fade let go of the page, the Rooftop surf's animation able to run off the main thread. Layer memory at an iPhone's density: Rooftop 248 to 87 MB, Aquarium 233 to 141 MB. Edge's phone emulation never showed the slowness, so the iPhone is the real test. The walking Peninsula's occasional slowdown not looked at separately yet)
- M46. After a match ends, never place the player on an exit card: the Rooftop sparring put them in the middle, on "Do Training", a loop out only by losing (IMG_9552). All maps. (built: back from a fight or a site, the team starts clear of Do Training and the way out; a test)
- M47. Disabled map icons: a dark outline, darker, less see-through (IMG_9541). (built)
- M48. Music for the "Recruited" and "Terminated" screens, after the Hackers intro (Jamie's recording; ignore the camera flashes). Terminated: harsh, sad, gnarly; the clip's start to 15 s, the riff or reverb at 11 s ("woah, harsh"). Recruited: togetherness, 90s rave, rising action, light pouring from above, god rays, nirvana, "the god head peeking into the material plane"; the clip from 20 s on (piano, an angelic woman's voice). (built: two new themes at /music, Screens, played once the choice is made, under the word and the unlock cards. In E at 128 bpm, the recording's key and tempo (measured), in the game's cyber sound. Terminated: a low drone, the tape lead falling slowly (the F rubbing on the E), half-time doom; a reversed roar swells into bar 7, at 11.25 s, where a growling riff with a tritone and a crash land; then it rings out. Recruited: shimmering bells, a new sung "aah" voice rising through E C#m A B / E G#m A B, a 90s rave piano from bar 3, the build, then four on the floor and the octave bass from bar 5 (it rises from -33 to -21 dB). Both as loud as the battles)
- Note (Jamie): the plain slide to the picker (44 S4, 43 P10/P11) doesn't show on Jamie's old iPhone; that's OK.
Checks: in the Review checklist, Mobile, tagged `MP3`.

### Mobile playtest 2 (2026-12-05, iPhone; all high; mobile only): built, please check (Review checklist, Mobile, tagged `MP2`)
Jamie's screenshots: `Downloads/kaiju-mobile-playtest-12-04-26` (the file names are the notes).
- M26. The camera lurches: it reaches the player but stops and starts on the way. Smooth its follow (maybe the follow logic is too strict, or the Kaiju still pull the zoom or pan).
- M27. Stutter in fights, and on screens with almost nothing on them (the landing's PLAY screen too).
- M28. Kate's balloon ("Heads-up, teammate. Here they come!") isn't lined up with her.
- M29. With no joystick (the Peninsula talk before a fight), hide the power and help buttons; the menu button stays.
- M30. Hide the ticker ("KAIJU 10/20") while an objective notice ("KAIJU TERMINATED") shows.
- M31. Avatar select: a tighter shot, on the two tanks.
- M32. Zora flickers under the Kaiju's head in her cutscene before her fight (Safari layering).
- M33. The radar call: a lone button (GO!) goes back in the panel at the bottom; only groups of 2+ long buttons stay on the radar map, as now.
- M34. Peninsula fights: keep the zoom in IMG_9499 (a good zoom for them on mobile).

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
