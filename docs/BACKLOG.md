# Kaiju City: backlog and playtest checklist

A shared list between Jamie and Claude. Claude reads it at the start of each session and keeps it up to date.

**How to use it**
- Tick a checklist box when an item is confirmed: `- [x]`.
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
| Game dev panel | `/game`, the "dev" button (F2) | Jump to any level, skip scenes, unlock everything, sparring numbers, the shaky cam, permadeath, Character names and more. F2 hides or shows it. | Every playtest checklist (46, 45, 44, 43, 42, 41) |
| Monitor (dev) panel | `/game`, top right ("◀ to the left" moves it) | The monitor's proportions: the inner border, the buttons' and ticker's tabs, the siren's size, place and color. Save writes monitorLook.json. | Monitor mock-ups (MEDIUM 1), the speaker tabs and hologram sphere (feature/monitor-edge) |
| Sound (dev) panel | `/game`, bottom left | The music style for every theme, music or effects off, each sound's volume for this scene, a verdict on what's playing. | Sound checks (LOW 2), playtest 46's sounds and music |
| Music review | `/music` | Hear every theme in each style (8-bit, not 8-bit, 80s synthwave, Noir); mark each, and pick the style the game uses ("Use"). | Synthwave listen (MEDIUM 5), the title's Noir take and the radar's dance take (playtest 46) |
| Sound review | `/sounds` | Hear every sound effect (the recordings too); mark each Approve, Redo (with a note) or Cut. Verdicts save to soundReview.json. | Playtest 46's recorded sounds (Kaiju roars and death, screams, siren, sonar, the crossing bell) |
| Dialogue viewer | `/dialogue` | Every line of the story in play order. Read, edit and tag lines; edits save to the dialogue file. | Review the dialogue polish (Other open lists); the Hazmat crew lines and "No point in going there..." (playtest 46) |
| Device preview | `/game?device=phone` (or `tablet`, `desktop`) | The game laid out as that device would have it, on the PC. | Mobile layout (MEDIUM 2), iPad test (MEDIUM 6) |
| Place HUD (touch) | On a phone or tablet, in a level: the touch menu, "Place HUD" | Move and size each touch HUD group for this screen size, its zoom and panel widths; save into the game (with `npm run dev -- --host`). | Mobile layout (MEDIUM 2), iPad test (MEDIUM 6) |
| Phone build | `npm run phone`, then the "Network" address on the phone | The built game, served to phones and tablets on the same Wi-Fi. | Mobile checklist, iPad test (MEDIUM 6) |
| Landing tuner | `/?tune` | On the landing: place the joiner, the Kaiju and their fire, the moon and more. "Copy values" puts them on the clipboard. `?tune=off` turns it off. | The landing zoom check (MEDIUM 4), the landing's iris (playtest 46) |
| Apartment mock-up | `/apartment` | Place the room, the monitor and the things on the desk by hand, and copy the values out. | Apartment room (HIGH 3), the window's little monitor (LOW 8) |
| Icon tool | `/icon` | Make the browser tab and app icons, and save them into the game. | Tab icon, waiting on your tick (MEDIUM 3) |
| Level editor | `/level-editor` | Lay out a level's tiles, links and scene pieces. Pick a level, paint or erase tiles, save into the game's files. | (none open) |
| Class review | `/classes` | Name each power combo's class: cycle the combos, pick from the name options, confirm; progress saves. | (none open) |
| Press-key effects | `/?press=mix` | On the start screen: the "[Press any key]" effects side by side. | (none open) |
---

## Backlog

### HIGH
1. Check the playtest 41 list (below), and the items still open from 39 + 40.
2. HUD drawing area too small: the HUDs get cut off on the right (and maybe the bottom) when they bob around and when they crash and burn. The right side is worth fixing; the bottom maybe not.
   > Claude (2026-11-25): fixed, please check. It wasn't the HUDs' own canvas (it has 700 px of room all round) but the game frame: it clipped everything at its edges, a line from before the apartment, now in the middle of the room. The frame no longer clips, so the HUDs can bob and crash past it (right and bottom both), as can the console flying off and anything else crossing it. Checked: the start screen, avatar select, the picker, the console flying off, the HUDs flying in, a fight.
3. Apartment room: built, waiting on Jamie's playtest.
4. Playtest 42's bugs (below): built, please check.
5. Playtest 43 (below): built, please check.
6. Playtest 44 (below): built, please check.
7. Playtest 45 (below): built, please check (item 21 needs your repro).
8. Playtest 46 (below): built, please check.

### MEDIUM
1. Main monitor and side tech mock-ups: Jamie makes the mock-ups (monitor casing, side monitor and console scales), then Claude matches the code to them. The casing mock-up of 2026-11-25 (thicker border, grilles, volume buttons) builds toward this.
   > Claude (2026-12-01): mock-ups in (UI_main_monitor/EXPORTS); now HIGH, on `feature/monitor-mockups`. **Phase 1 built: the Monitor (dev) panel** on the game page (top right; "◀ to the left" moves it). Tune the inner border, the buttons, the ticker and the siren stand-in, then Save. Phase 2 (lighting, casing shape, holo grid, turning siren, side column, bios, Agent's label) waits for your go.
   > Jamie: layout saved; go for phase 2.
   > Claude (2026-12-01): **Phase 2 built (97e3b1a), please check:**
   - [ ] **Start screen:** the casing is warmer brown, with the lamp's green along its top and left edges and a dim purple on the right. Its lower sides step in under the grilles. The buttons' and ticker's tabs, the siren's ring and the lens's housing look like one piece with the border (no seams or separate shadows).
   - [ ] **Siren:** a red glass cylinder (flat top, a sliver of its side at the upper left), not a ball. Monitor (dev) panel > "Show it on": the mirror inside turns, the beam sweeps inside and across the casing, and the glass flashes.
   - [ ] **Siren in play:** on during the Agent's radio call with Kaiju coming and in the Peninsula fights (whenever the border flashes red).
   - [ ] **Lens:** dark at rest; when the dialogue hologram is on, its green grid lights and glitches like the panel. (You said you have another effect in mind: this is the panel's glitch, to compare against.)
   - [ ] **Avatar select:** the side monitor further right (flush with the frame's edge) and a little lower; the console bigger, its right edge lined up; the wires still plug in. The Agent's balloon has an "AGENT" label in its green.
   - [ ] **Bios (hover Guy, Girl):** portrait, name, Subject 0X; Status: Active; bio; Cyborg. Even gaps, no hole under a short bio.
   - [ ] **Picker:** Play/Back bigger, matching the console.
   - [ ] **Color vat (Lab, and multiplayer):** Dunk as big as Play, "Back to Lab" small on two lines. (I couldn't reach the vat in my automated run, so this one is unchecked.)
   - [ ] **Fight:** the HUDs further right, near the frame's edge; the dialogue panel 1cqw right and a little lower.
   - [ ] **HUD lighting:** a thin green edge (upper left) and purple (lower right). Keep it or drop it? Add `?hudLight=0` to the address to see it without.
   > Claude (2026-12-01, 6d4df42), after your sounds and phone bugs:
   - [ ] **Vat voices:** the scream as the feet touch the fluid (higher for Girl), then a random short or long "wow" from the Lab Tech once they're up and the scream is over. If the scream starts too early or late, it's one number (`VAT_VOICES.touchMs`, 450 ms).
   - [ ] **Credits and README:** the three sounds credited. Note: freesound lists all three as CC0 (public domain), not CC BY, so the credit is a courtesy, not required.
   - [ ] **Phone, radio call:** the answers and Go! show across the foot of the radar. They had been under the radar since playtest 44.
   - [ ] **Phone, avatar select:** the Agent's words fit inside his balloon.
2. Mobile and responsive layout, one feature:
   - breakpoints and a placement tool (layout phase 4);
   - cqw sizing on all the UI;
   - iPad and iPhone sizing;
   - controls: a virtual joystick on the left and three ability buttons on the right, all clear "Liquid Glass";
   - framing: the apartment only during the landing zoom, then a tighter game frame without the monitor and side elements, and no drink mechanic.
   > Claude (2026-11-28): agreed with Jamie and started on `feature/mobile`. Four steps: (1) touch mode, full-screen game and the touch HUD; (2) the screens before a level; (3) the placement tool and per-device tuning (playWindow.json needs a section per device); (4) polish. **Step 1 built, please check** (on your phone: run `npm run dev -- --host` and open the Network address it prints; or on the PC add `?device=phone` to the address, or pick Device in the touch menu):
   - (Step 1's checks, all ticked: moved to DONE.md, 2026-12-03.)
   > Claude (2026-11-28): Jamie's iPhone playtest of step 1 is built; everything to check is in the **Mobile feature checklist** below, which grows with each step. Jamie playtests once all steps are done.
   - Known for later steps: the screens before a level (start, avatar select, picker, vat) still show the monitor; the whole-scene shots in cutscenes leave black at the side (a phone is wider than the scenes); the camera can put the player near the joystick.
3. Tab icon (favicon):
   - The roaring right-hand landing Kaiju (facing left, silhouette) with the purple lo-fi fire mid-spew.
   - A tool for it: a static mid-spew Kaiju and fire; rescale and place both; a framing circle Jamie sizes and places; an inner circle where a fade starts, fully clear by the outer circle; export.
   - Then Claude makes the icon set as for SpellCraft (../QuickCast): favicon.ico (16/32/48), favicon-32, apple-touch 180, icon-192, icon-512, a webmanifest, loaded with the first loader.
   > Claude (2026-11-25): the tool is built: open `localhost:5180/icon` (dev server). Pick Kaiju, Fire or Circle; drag to move, mouse wheel to scale; sliders for everything. Previews at 16, 32, 48 (on a dark tab, a light tab and clear) and 180. **Save** keeps your settings (iconTool.json); **Export 1024 px** downloads the image and writes it to `public/icon-source/kaiju-icon.png`. When you're happy with it, tell me and I'll run `scripts/makeIcons.py` (ready) to make the icon set and add the tags to index.html.
   > Claude (2026-11-25): made from your final export: favicon.ico (16, 32, 48), favicon-32.png, apple-touch-icon.png (180), icon-192.png, icon-512.png and site.webmanifest in `public/`, and the tags in index.html. Tick this item when you've seen it in the tab and I'll move it to DONE.md.
4. The zoom in from the landing, its issues (Jamie, 2026-11-26). Fixed 2026-11-27: see Misc2 below.
   - [ ] On the left side of the apartment's slow zoom in, duplicate pictures of the apartment scene show, not lined up with each other.
   - [ ] From the cityscape to the apartment's outside shot, the site seems to slow down. It may be the effect itself; to check whether it's dropping frames.
   - [ ] There may be other issues. Claude: remind Jamie to look the whole zoom over for others when this item comes up.
5. 80s synthwave music (Jamie, 2026-11-28; its own branch). Re-theme the current music as 80s synthwave: keep the tracks Jamie likes (most of them) and change their sound, and rewrite any that don't carry over.
   > Claude: doable in the same code-made music system: a third style beside "8-bit" and "synth", with gated-reverb drums, detuned saw pads and leads, arpeggiated bass, chorus and a big hall. Each theme keeps its tune and chords; the ones that don't suit it (likely the punk and Kaiju fight, at 152 bpm) get new parts. You'd review them on /music as now.
   > Claude (2026-11-28): **built on `feature/synthwave`, please listen at /music** (run `npm run dev`, open `localhost:5173/music`). "80s synthwave" is now the first button on every theme, and the game's own style for every theme you haven't picked another for (it was 8-bit). The tunes and chords are all yours; the sound is new: detuned saw leads with a long echo, brass stabs, wide chorused pads under the chords, a rolling or pumping bass, plucky arpeggios, a punchy kick, the gated-reverb snare and big falling toms, in a large hall. Each theme has a flavor (shown after its description):
   - **Outrun** (warm, driving, a night drive): the teammate (four on the floor, a pumping bass), the Peninsula map (a little faster, 104), the title (epic: its low line now synth brass), the Agent (noir: a gated backbeat in place of the rim clicks, less swing), the avatar select/picker theme (unused).
   - **Darksynth** (heavy, menacing): Punk Guy and the Kaiju fight (same tempo and drums you liked, a rolling sixteenth bass, a growling saw on the power chords, a tom roll into a crash in the Kaiju fight's fill), the Subway, Rooftop, Aquarium and final battles, the Lab escape.
   - **Dreamwave** (soft, hazy): Ghost Girl (a glassy bell for the music box), the Mermaid (a soft half-time beat added), the teammate's slow take, the Lab, the Sewers.
   - Measured: as loud as the other styles, no clipping. In the game the Sound (dev) panel's Style has "all 80s synthwave" too.
   - [ ] Listen to each at /music; Approve, Redo (say what to change) or Cut, as before. If one should stay 8-bit or "not 8-bit", pick it under "Use".
6. **Test the site on an iPad** (Jamie, 2026-12-01). The iPad needs its own zoom, scale and wrapper aspect ratio (noted earlier); check the touch layout, the HUDs, the dialogue panel and the radar's buttons there.
7. **Backlog clean-up** (Jamie, 2026-12-01; MEDIUM):
   - remove the items that are done (into DONE.md, as usual);
   - move a tool tied only to done items to the bottom of the Tools table;
   - add a column to the Tools table showing which remaining items each tool is for, naming the feature.
   > Claude (2026-12-03): done, please check. Only ticked boxes moved (mobile step 1's eight, and the sound system's three): everything else is built but waiting on your check, so it stays. The Tools table has the new column, ordered by what's still open; the Level editor, Class review and Press-key effects have nothing open and sit at the bottom. The Monitor (dev) panel was missing from it and is in now.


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
   > Claude (2026-12-03): **built on `feature/saves` (d139dd0), please check.** In the dev build, untick **Fresh visit** in the dev panel to test it (it's on by default: nothing kept between visits, so each playtest starts as a first-time player; the built game always saves).
   - [ ] **One save:** a single `kaiju-save` entry: the volume, what's opened for Multiplayer (characters, battlegrounds, powers) and Multiplayer itself, and the campaign for Continue. It's versioned and checked piece by piece: anything damaged is ignored, never a crash.
   - [ ] **Start screen:** after PLAY, **Continue** (only with a campaign saved) and **New Game**, with Multiplayer and Settings. On a phone, with a campaign saved, a full-screen Continue / New Game (not on the monitor); with none, straight on as before.
   - [ ] **Continue:** back to the start of the section you were on, with your team, powers, recruits, terminations, fallen and temporary health. Checked: a New Game saved, a reload, Continue went straight back to Peninsula 1's radio call.
   - [ ] **Progress codes:** in red at the top, as the final unlock code: after leaving the Street (`NEON`, or `HAZMAT` if you found the Hazmat Worker), over each recruit's cards (Subway `MOHAWK`/`THORN`, Rooftop `ECTO`/`WRAITH`, Aquarium `MER`/`CHARM`), and as the final battle begins (`CLONE`). They join with dashes, e.g. `HAZMAT-MOHAWK-WRAITH`.
   - [ ] **Entering a code:** Settings > UNLOCK.EXE (dashes allowed): "PROGRESS RESTORED. CHOOSE CONTINUE.", with cards for what it opened. Continue then goes through the avatar select and the picker (a code has no team or powers in it), then into its section.
   - [ ] **Reset:** Settings > RESET.EXE asks first (Y or N), then erases it all.
   - [ ] **Game beaten:** the campaign's cleared (no Continue), what's opened is kept, KAIJU as before.
2. Sound system: 42 proposed effects waiting on Jamie's review. The volume buttons and bars exist for it (`VOLUME_LEVEL` in PlayWindow.jsx).
   > Claude (2026-11-25): built for your review at **/sounds** (dev server): 94 sounds, all made in code (no files). The landing's and the shelved final battle's are left out, and so is music. Each has where it plays, a Play button, Approve / Redo / Cut and a note; your verdicts save to `src/Game/ReactComponents/SoundReview/soundReview.json`. Nothing plays in the game yet.
   - (The review, putting the sounds in and the music question, all ticked: moved to DONE.md, 2026-12-03.)
   - **Music: the proposed themes, held for your confirmation (2026-11-26).** Strike any, add any, and say 8-bit or not where you have a view. Each is an original loop; the place it plays is in brackets.
     - Character themes (each shared with that area's walking level, as you said):
       - [ ] 1. **Sleazy Agent**: slinky and creeping, swung walking bass, sly sliding lead. (The Street walk; a ~4 s sting of it whenever an Agent shows: the Lab showdown, the Agents dropping in, the radio calls.)
       - [ ] 2. **Punk Guy**: fast, scrappy, driving. (The Subway walk, his intro and his recruit choice.)
       - [ ] 3. **Ghost Girl**: eerie and lonely, a music-box feel, echo. (The Rooftop walk, her intro and recruit choice.)
       - [ ] 4. **The Mermaid**: flowing and dreamy, watery arpeggios. (The Aquarium walk, her intro and recruit choice.)
       - [ ] 5. **The teammate** (optional): warm and hopeful, the friend's theme. (The greeting on the Street, sparring, and a sad, slow take for the final turn.)
     - Battle themes (tense, different from the area's walking theme):
       - [ ] 6. **Subway battle**: urgent, with the train's rhythm in the drums. (Punk Guy's fight.)
       - [ ] 7. **Rooftop battle**: tense and haunted; it gets more intense when the ghost rings start. (Ghost Girl's fight.)
       - [ ] 8. **Aquarium battle**: pressing and heavy; it builds when the glass breaks and the water runs. (The Mermaid's fight.)
       - [ ] 9. **Kaiju fight**: big and stompy, heavy bass. (The Peninsula fights against the Kaiju from the sea.)
       - [ ] 10. **Final battle**: the boss theme, tragic and fierce, built on the teammate's theme if 5 stays. (The teammate turned Kaiju.)
       - [ ] 11. **Lab escape**: a chase, fast and alarmed. (The trap and the Agents chasing.)
       - [ ] 12. **Multiplayer match**: competitive, upbeat and energetic.
       - [ ] 13. **Training and sparring**: the area's battle theme, lighter (fewer parts). Or one shared training theme? Your call.
     - Places:
       - [ ] 14. **Peninsula map**: a travel theme, with a radar-blip feel. (Walking the radar map between areas.)
       - [ ] 15. **The Lab**: cold, humming, uneasy. (The Lab walk, the vat, the class battle preview.)
       - [ ] 16. **The Sewers**: dark, dripping and low, swelling as you near the glowing door. (Both Sewers levels; the whiteout climb at the end gets a rise of its own.)
     - Screens and moments:
       - [ ] 17. **Start screen**: the game's title theme. (The monitor's PLAY screen. Should the landing get it too?)
       - [ ] 18. **Avatar select and picker**: calm and curious, so you can think. (A quieter take of 17?)
       - [ ] 19. **Credits**: a medley of the character themes.
     - Not on the list: win and lose (the approved win/lose stings cover them). Cutscenes and dialogue keep the scene's music, turned down under the words.
   > Jamie (2026-11-26): both versions of each (8-bit and not); keep #5; #13 yes (lighter battle versions); multiplayer needs no theme of its own (its setup reuses the menu music); the landing plays the title too.
   > Claude (2026-11-26): all built. #12 struck: multiplayer fights play their battleground's battle theme. #14 (the Peninsula map) kept; strike it if you meant that one. Sparring plays the lighter battle, like training. The teammate's own theme (#5) now plays only in the credits; its slow take plays at the final turn, and the final battle is built on it. Where else should #5 play?
   - [ ] Jamie: go through **/music** (dev server). Each theme loops; play it as 8-bit and as not 8-bit, then pick "Use" for the game, and Approve / Redo / Cut with a note. Battles also play "Light"; Rooftop, Aquarium and Sewers have "Tense"; the Agent has its 4 s sting. Until you pick, the game plays 8-bit.
   - Built 2026-11-26, to check in your next playtest:
     - [ ] Music changes with the screen: the title on the landing (after your first click or key) and on the monitor's start screen; the calm take on the avatar select, picker and vat; each level's own (see the list above).
     - [ ] A recruit's area: their theme on the walk and at their intro, the battle theme from the moment the Kaiju part is touched, their theme again at the recruit choice. Rooftop gets tenser with the ghost rings, the Aquarium once the glass breaks.
     - [ ] The Lab: its theme walking; the Agent's theme for the showdown talk; the Lab escape once the Agents fight or chase. Each Agent dropping in plays the Agent's 4 s sting over the music.
     - [ ] Final fight: Kaiju fight, the teammate's slow take as they turn, then the final battle. Credits play the medley.
     - [ ] The music drops under dialogue, speech balloons and radio calls, and comes back after; it fades for the win and lose stings.
     - [ ] The volume buttons on the monitor set the music, the sounds and the loops together.
     - [ ] Sounds: every button ticks on hover and clicks; the console's Play! and Back, and the side monitor's round buttons, have their own; arrows on the console tick.
     - [ ] Monitor: CRT on/off, boot ticks as the matrix cascades, LCD beeps as the side monitor's words change, the bios' typewriter, Stompy's chirp, poop, happy and sad, the room's tubes clunking on, the hologram shimmer.
     - [ ] Picker: the lock-in clunk on each power; the third adds the combo ding and the class sting; Play! and the side units' whoosh as they fly off.
     - [ ] HUD drones: jets in and out, a jostle when hit, the malfunction once low, the fall and fireball when one dies.
     - [ ] Fights: each power's cast (yours loudest), passives, hits, KOs and ragdolls, your footsteps, Kaiju stomps, the last blow's slow-motion boom, the win and lose stings, the retry's hit on Try again, the new-objective notes, the unlock ding (the original, for unlocks and the reward and recruit cards; the other take cut, as you said).
     - [ ] Dialogue: each speaker's blips as their line types (Guy, Girl, Punk Guy, Ghost Girl, the Mermaid, the Agent; others share one), radio static under radio calls.
     - [ ] Levels: the Subway's bell, train, brakes and doors, and its echo on every sound; Rooftop wind, Ghost Girl's scream and the rings; Aquarium hum, the glass crack, "Stop!!!", the shatter, the flood, sea creatures, the Mermaid's heal; Lab machines and the vat's bubbling, the trap clang, the escape siren, the vat-dip scream; Sewers drips (with echo) and the door's glow; the Street's cars and the Agent's call; the Peninsula's city.
     - [ ] Tiles: fire, water, electric and ghost tiles add their loops, louder the more tiles have them.
     - [ ] Boss phase changes (Ghost Girl's scream, the Mermaid's "Stop!!!") also play the "turn change" tone.
   > Jamie (2026-11-26): a dev option for 8-bit or not; dev toggles for music and sound effects; approve or redo music and sounds in the game with a comment box; redo the Kaiju fight; the volume controls hooked up.
   - Built 2026-11-26 (later), to check tomorrow:
     - [ ] **Sound (dev) panel**, bottom left on every game screen (hidden with the other dev options, F2; "hide" folds it): Music and Sound effects switches (the second takes the loops too); Style: each theme's /music pick, all 8-bit, or all not 8-bit (the theme playing switches over at once).
     - [ ] In the panel: the theme playing now, with Approve / Redo / Cut and a note; below it a sound you've heard (pick another from the list of recent ones), the same. They save into the same files as /music and /sounds, so I'll see them either way.
     - [ ] **Kaiju fight, redone**: your first take's tune at Punk Guy's tempo (152) with his drums and bass, a stomp in the fills. Its verdict is cleared for you to listen again (/music, or in a Peninsula fight).
     - [ ] The monitor's volume -/+ set the music, the sounds and the loops together, on the start screen, the avatar select, the picker and in every level (checked: 3 steps down took it from 10 to 7 of 16).
     - [ ] **Volumes per scene** (the Sound (dev) panel's bottom part, "Volumes here"): every sound heard in this scene, a row each (the theme, the loops, the sound effects): a slider 0 to 2 (1 as reviewed), saved for this scene as you move it and heard at once; ▶ on a sound effect plays it over and over (■ stops). A sound you've set in an earlier scene starts at that value in a new scene; one set nowhere at 1. ⚠ (hover for the numbers) marks a sound whose volume differs a lot (2x or more) between scenes; the list is also kept in `src/Game/DataClasses/soundVolumes.json` ("differences"). Scenes: each level (its walk and its fight apart), "start", "menu" and "landing".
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

## Playtest 46 (2026-12-01, `feature/playtest-46`): all high, built: please check

Status: `[b]` built (please check), `[x]` checked by you. Numbers are the list's (your two messages, 1–46).

### Landing and the room
- [b] 21. The Peninsula opens as an **iris** from the logo: a squashed, ragged asterisk with a soft edge, no fade.
- [b] 15. The **title theme in a new genre, Noir** (dark film score): "bum bum bummm", pause, "bum bum bummm", a recorded Kaiju roar, then a lament. The other styles are untouched; at /music it shows as the title's style, and can be switched back.
- [b] 14. **No power-on sound** anywhere (the power-off sound stays).
- [b] 23. The **coffee steam** is back behind the side units.

### The monitor
- [b] 4. No **green line** at the left speaker's step.
- [b] 5. The **siren** tapers: the top is narrower than the base.
- [b] 6, 7, 9. **Screen content stays under the casing**: unlock cards under the siren, fades to black no longer cover the tabs, ticker or buttons, and the Lab computer no longer covers the inner edge.
- [b] 29. The **purple along the bottom edge** is softer.
- [b] 35. The **ticker glows from inside** (an LED ring at its edge) when the Kaiju count goes up, and when a new objective comes onto it.
- [b] 25. A new objective's **title blinks** as it lands; the ticker waits until it's gone before showing the new objective.
- [b] 20. The **unlock code** is lower.

### Avatar select, picker and vat
- [b] 22. The Agent's **name label** sits at the balloon's top right.
- [b] 24. The **0/3 counter** is where your picture put it.
- [b] 8. **Back to Lab**, on its own after the dunk, is centered in the console.

### Names (28)
- [b] **Brett, Kate, Spike, Zora, Summer, Bob, Agent Smith** (his clones: "Agent Smiths"; "Smith" on his balloon's label) everywhere words are shown: dialogue, labels, cards, titles, bios, the Lab computer, the tanks' names.
- [b] Turn them on or off with **"Character names"** in the dev options. It's saved to `src/Game/DataClasses/characterNames.json` (on), and the page reloads.

### Sounds (all from your downloads, trimmed; credited in the README and the end credits)
- [b] 26. **Kaiju roars**: 8 clips, random.
- [b] 27. **Kaiju death**: 3 crops of the gut rip, random, in place of the made sound (you can hear them at /sounds too).
- [b] 33. **Siren**: mugwood's, looped, birdsong filtered out.
- [b] 39. **Ghost Girl's screams**: the recording's first for her first teleport, its second for the next.
- [b] 40. **Aquarium Worker's scream**: AlbertTrepat's, for "Stop!!!".
- [b] 31. **Crossing bell**: a metal "ding ding ding", same timing. (The recording's bell rings without single strikes to cut out, so it's made in code from that bell's pitches; the recording isn't used, so it isn't credited.)
- [b] 41. **Radar calls**: the sonar pinging throughout; with no alarm, a fast dance version of the map's tune.
- [b] 30. **Battle music** starts once the touch transition is fully over.
- [b] 45. **Lab fight music** is already up when he shouts "Agents, assemble!!".

### Fights
- [b] 1. **Punk Guy** teleports every 16 s in his fight (was 8).
- [b] 2. The **teleport nova** is squashed flat at the feet, and shows for your own Teleport (and your team's) too.
- [b] 3, 46. With take-over on, the **Hazmat Worker, last one standing**, is played on as, with **Wildfire** as a 4th power on his HUD. (Off, he alone is still a loss.)
- [b] 38. **Rooftop**: the teammate always brings Dispel; their line only when you don't have it.
- [b] 13. **Rooftop**: the close-up on an incoming ghost keeps the ghost in the shot.
- [b] 43. **Draw order**: someone a tile behind is drawn behind (the Hazmat Worker over Guy).
- [b] 36. **HUDs** lift on a blue **anti-grav glow with electric arcs** under their hulls; **steam** bursts only when they move sideways.
- [b] 12. **Re-centering, with no waiting rules** (your follow-up): the monitor centers the moment nothing is beside it, unless the game knows something is coming there (a fight's HUDs after its opening scene, or lines on their way to the panel); anything beside it moves it aside at once. The 5 s wait is gone. With no HUDs left (the team down), it centers straight away. The radar call's panel now counts as beside it.
  > Claude: checked with two scripted runs through the campaign (fights won, choices made, sections skipped): no flip-flops. The one quick center-then-aside was the end-of-fight title (centered, nothing beside it) followed by the radar call when Continue was pressed: player-paced, so left as is.

### Walking, choices and the map
- [b] 10. After a choice closes the panel in a walking scene, the monitor **re-centers** straight away (the rule in 12).
- [b] 18. **Map sites with nothing to do** are dark at half opacity; walking onto one, the teammate says "No point in going there...".
- [b] 11. **Daytime map**: the ground is darker, and the woods' blue edges are green.
- [b] 42. Choice scenes: the first time the teammate says "There's no crew to grow...", if the Hazmat Worker is your only recruit, they add "...And Bob, of course..." and he answers "No offense taken." (Once, ever. Both lines are in /dialogue to edit.)
- [b] 32. **Terminated**: from 1.5 s, the whole screen fades to black by 5 s; only the word stays, over the cards too.
- [b] 37. **Teammate training** can't cost your temporary health (`SPARRING.isPointsKept`, on).
- [b] 44. **Aquarium**: up on the walkway or the middle stairs, the ground floor's stairs never pull the camera.

### Aquarium, Rooftop and portraits
- [b] 17. The Aquarium's tank animation is gone. In its place, **what's in the tanks wavers** as through water and glass (the character select's ripple), cut to traced outlines (desktop only). If it reaches past the glass, an image marking the tanks' pixels would sharpen it.
- [b] 16. **Rooftop sea**: surf rolls in and breaks along the beach, the far waves twinkle, and the wind's drift stays over both.
- [b] 19. **Hazmat Worker's portrait**: rebuilt from your fix ([marked](images/hazmat-portrait-armpits.png), [your fix](images/hazmat-portrait-armpits-FIX.png)): the armpits and the gaps by his hands are clear, and so is the background now (only his body is opaque; the dialogue panel's dark green shows behind him). Check him in the dialogue panel and on the Lab computer's files.

### Answered here
- [b] 34. **Kaiju roars**: once each, the first time a Kaiju is on your screen, 2 tiles into the shot (was: as it stepped onto the Peninsula, on screen or not). Not your own Kaiju in the final fight.

### Follow-ups (2026-12-03, 2bdb255)
- [b] **Aquarium Worker's fight**: her powers are Charm, Dispel and Ice (no Teleport). She stays within 15 tiles of you: her paths stop at that edge, she picks her escape and roam spots inside it, and if she's outside she walks back only to its edge. Not during the flood. (Her roaming is unchanged, to see what the leash does first.)
- [b] **Aquarium flood**: it ends as soon as you go up to the top floor (the water stops and clears, and she comes back down and can be hurt).
- [b] **Rooftop ghost phase**: it ends as soon as you step onto her roof (the left building) from the graveyard roof.
- [b] **Punk Guy's fight**: while his own portal is open, its two ends and the 8 tiles round each push him off. Fleeing someone too close and getting off the tracks for a train always come first. He drops no ivy while he's in that ring. It ends with the portal (8 s, or as soon as someone follows him through).
- [b] **Portals** stay open 8 s (was 6).
- [b] **Allies' teleports** (the Peninsula fights especially): they land at least 3 tiles from you where they can, and don't teleport while within 2 tiles of you unless they're in danger, so their portals aren't underfoot. With nowhere else to go, they go where they would have.
- [b] **Desktop setup picker**: the side monitor shows the Agent saying "Pick three abilities." (written out, as on the other screens), then "You're ready to go." only at 3/3 (back to "Pick three abilities." if you drop one); each change erases the line letter by letter and types the new one in; hovering a power shows its details there. No Stompy and no class preview: those are the walking Lab's picker's. His "SMITH" label shows on his balloon (desktop), and on mobile his name shows on his panel and on the avatar select's screen.

---

## Playtest 45 (2026-11-28 night, `feature/playtest-45`): all high, in order of cost (smallest first)

Status: `[ ]` to build, `[b]` built (please check), `[x]` checked by you. If a session is cut off, the next one picks up at the first `[ ]`.

1. [b] **Glitch** on the dialogue panel a third less often (desktop and touch).
2. [b] **Unlock cards higher**: Ghost Girl's power (Rooftop), the Mermaid's power after her sparring match.
3. [b] **Radar options swapped**: the question first (1 / Enter), "skip, straight to the mission" second (2). Recruit / Terminate stay as they are.
4. [b] **Landing zoom**: ends about 1.5 s sooner in the apartment (desktop).
5. [b] **Hologram beam**: its rising line speeds up once past halfway.
6. [b] **Check Computer** hidden in the walking Lab until the Agent's nervous line (desktop).
   > Claude: it shows once his answer's been said through. (While he says it, "What is this?" stays shown as before.)
7. [b] **Daytime map**: the sun's ball blends into its glint (no hard edge), and is centered; the blue parts of the land tan (pastel / oyster).
8. [b] **No more pull-ins at Teleport portals** (the "steering" one; going through stays). **The Aquarium's ground-floor stairs** no longer pull the camera in while you're upstairs.
9. [b] **Exit cards clickable** (touch and desktop): a click or tap takes you out.
   > Claude: the doors' signs ("Back to map", "Go To Peninsula", "Escape!"), once open. A map walk's sites still need walking to.
10. [b] **Pause in the Agent's trap** once his talk is done (not multiplayer).
11. [b] **After a choice** (Recruit / Terminate): the panel goes and the camera re-centers (desktop).
12. [b] **Tile statuses cleared** before each choice scene, and before the teammate's turn in the last Peninsula fight.
   > Claude: they were cleared before the choice already, but the tiles' drawing wasn't told, so they stayed on screen; and a power still spreading could put some back. Now it's told, and the field's cleared twice more over the next 1.5 s.
13. [b] **Peninsula camera**: leans toward the nearest Kaiju, on the land or still in the water.
14. [b] **Sewer 2**: wake trails behind walkers and ripples under those standing, as the flooded Aquarium's.
15. [b] **Touch picker**: the ability buttons blink round clockwise as the Agent says "Pick 3 abilities."
16. [b] **Power order** (all platforms): 1 the main attack, 2 the next (attack, defense or utility), 3 the rest; attack, then defense, then utility, in the order picked, so the buttons stay put between loadouts.
17. [b] **An enemy teleporting** (a power or a portal, not the stairs): a nova burst where they land; within 7 tiles of you and on screen, 2.4 s of slow motion.
18. [b] **Rooftop**: the far-off sea in the background picture moves (walking and the fight).
19. [b] **Aquarium**: the tanks in the background picture move, as the character select's tanks do, more strongly (walking and the fight).
   > Claude (18, 19): drifting light, glints on the sea, bubbles in the tanks (till the glass shatters). Placed from the pictures' pixels, not yet seen running: tell me if any sits off the water. Tuning: `WATER_LOOK` in GameBoard/SceneElements.jsx; the shapes in levels.ts ('seaLife', 'tankLife').
20. [b] **Smoother camera** (desktop): when it would jerk about (its pan and zoom changing fast over a short while), it steadies: on the player, zoomed out to a set limit, until things calm down.
   > Claude: it keeps a running average of how fast its wanted lean and zoom change (over about 0.7 s). Past a threshold it eases onto you, at 85% of the usual zoom, and holds there till it's been calm for 1.5 s. Tuning: `STEADY_CAMERA` in DataClasses/Camera.ts (enterAt, leaveAt, holdMs, zoomOut).
21. [ ] **The walking Lab after the Street** (touch, before playtest 44's changes): a game-stopping bug, needed a reload. To find.
   > Claude: not found yet. Playtest 43 took away the likeliest cause on touch (the Agent's computer, which a phone couldn't leave). If it happens again on the newest build, please note what was on screen and the last thing you tapped (a screenshot helps most).
   > Jamie (2026-11-28): it happened on entering the walking Lab, with no computer interaction. May be fixed; will playtest.

## Playtest 44 (2026-11-28 evening, `feature/playtest-44`): all high, built: please check

Mobile only unless it says so.

**Speed** (the slowdowns you saw):
- [ ] **S1. Fights: a fixed camera.** One zoom, 10 tile rows from you to the top and bottom of the screen, and you in the middle. At a level's edge it stops and you walk on toward the side. No easing out for enemies, no looks at portals, stairs or sea creatures. Cutscenes still have their own shots. Tuning: `TOUCH_BATTLE_CAMERA.tilesToEdge` in DataClasses/Camera.ts. The allies' leash follows it (10 tiles).
- [ ] **S2. The dialogue panel opens and closes simply**: a quick slide and fade in, a quick fade out (no building blocks, strips or projector). The glitch stays.
- [ ] **S3. The character select fades in from black** (no tube lights, lit avatars or arcs).
- [ ] **S4. Character select and picker: a plain slide.** The picker slides in from the right; Back slides the select in from the left. No zoom onto the chosen tank.

**Notifications:**
- [ ] **N1. The objective**: shown once each time it changes (the green smoke words), a little higher than before (Punk Guy's, as your mock-up), over a dark haze. The desktop's objective title at the top is off on touch.
- [ ] **N2. The ticker** (the objective again and again): only on the map walks and in the walking Lab, every 20 s.
- [ ] **N3. One at a time, in order**: the objective waits while a match outcome, unlock cards, a reward or take-over notice is up, or while you're not in control, and shows once they're gone.
- [ ] **N4. Outcome titles** ("Kaiju Terminated", "You Lost") back in the middle, bigger, with more room above the buttons.
- [ ] **N5. Training and sparring results** ("Gained +1 temporary health point"): in the middle, bigger, held 5 s.

**Screens:**
- [ ] **L1. The intro from the landing**: the zoom goes on into the room picture's own monitor (no live monitor over it) until its dark screen fills the view, fades to black, and the game opens on its start screen. PLAY waits for you, as after Quit.
- [ ] **L2. The Agent's screen on the character select**: its size as it was, but behind the tanks (its sides cut away where the tanks stand in front of it); his picture and words fit in what shows.
- [ ] **L3. The dialogue panel**: more room above the words, as your mock-up. Each new line is made a step smaller if it wouldn't fit, so no line needs scrolling. The gap under the speaker isn't part of the scrolling words any more, so the line before doesn't peek out under the name (your message).
- [ ] **L4. The radar's answers and Go!**: a column of buttons across the foot of the radar, not in the panel.
- [ ] **L5. The arrows on buttons** (all platforms): a caret icon in the button's own color, not ▶, which iPhone drew as an emoji.
- [ ] **L6. The Subway after sparring**: the team comes back in the middle, not behind the stick (you said you'll come back to NPCs and the stick later).

**Bugs:**
- [ ] **B1. The teammate's "Heads-up" bubble** (desktop too): it didn't flip on the map's right half as every other bubble does, ran past the edge, and was pushed back inside, its tail and all, well off the speaker. It flips now. The same fix on the recruits' join line.
- [ ] **B2. The game off-center after a death** (IMG 9439-9443): the play area stayed squeezed as if the panel were open. Likely the panel's close being cut short (asked for again mid-close), which left it "closing" for good. It always ends now. Tell me if it happens again.
- [ ] **B3. Tiles over the map walk's icons** for a moment: the icons and their words have their own layers on touch now, as the avatars do.
- [ ] **B4. The landing's Kaiju outlines**: they were 0.6 px, gone to nothing at a phone's size. 1.8 px on touch now; they show in phone mode here.
- [ ] **B5. The training and sparring opening**: in close on the partner as they speak, not the whole battleground.
- [ ] **B6. After a recruit's fight, training or sparring**: the ragdoll's slow-motion shot holds 3 s before anything goes on.

**Look:**
- [ ] **V1. The sun**: a paler, brighter ball in the middle, half the glint's size; the glint round it as it was.
- [ ] **V2. The volume** (all platforms, your message): one volume for everything (music, effects, the loops), shared by the monitor's -/+ and the touch menu's (its meter keeps up with either), and kept on the device.

**Your question: the blurry Peninsula (IMG 9457, 9459).** Probably not the battery level itself, but Low Power Mode (which iPhone turns on near 20%) slows the graphics, and Safari then keeps a low-resolution copy of the zoomed scene. The camera's zoom changes made it worse: Safari redraws the scene sharply only when it settles. The fixed fight camera (S1) means the zoom no longer changes. If it's still blurry with Low Power Mode off, tell me.

## Playtest 43 (2026-11-28, `feature/playtest-43`): all high, built: please check

Your playtest stopped in the walking Lab. Items are in your order; "touch" means phones and tablets.

- [ ] **P1. The team in the shot.**
  - Desktop: the camera eases out a little for the teammate and recruits (no further than 80% of the usual zoom) and slides to take them in. Tuning: `CAMERA.allies` in DataClasses/Camera.ts.
  - Touch: the camera stays on the player, as you liked it.
  - The allies' leash, every fight now (the Peninsula's, the Lab fight and the trap too, not only the recruits'): at most what the play camera shows round the player at its usual zoom (to the screen's nearer edge), so on that zoom they're on screen. In close-ups the camera's tighter, so they can be off it there. In a recruit's fight it still tightens toward 5 tiles when the recruit's far off.
  > Claude: **Reminder (you asked):** come back to the desktop camera: keep its zoom-out and slide for the team, or go back to following the player only, as on touch.
- [ ] **P2. Kaiju fire outlines on touch.** The outline is a layer inside the sprite's glow, which iPhone Safari is known to skip repainting. It has its own layer on touch now. I couldn't check this on an iPhone: tell me if it still doesn't show.
- [ ] **P3. The cut into the apartment on touch.** The room picture behind the monitor (and what's in front of it) is now decoded during loading, as the sprite sheets are, so it should be there at the hand-off rather than black. Also unchecked on an iPhone.
- [ ] **P4. Discharge**: a mad scientist's Tesla coil now, in all three styles: a snap, a fluttering buzz, a Jacob's-ladder whine climbing, and bursts of sharp crackle with little falling zaps. The electrified tiles' realistic take uses the same crackle. /sounds.
- **P5. The menu's dropdowns in `npm run phone`**: not a bug. The built game hides the tuning tools (the HUD layout, the screen-size preset, Place HUD). On the phone, open the game once with `?tune` on the address (for example `http://<your PC's address>:4173/game?tune`) and they show from then on; `?tune=off` hides them again.
- [ ] **P6. The dialogue panel's buttons on touch** (the radar's GO! included): the panel's whole width, with room left, right, above and below.
- [ ] **P8. The touch intro**: no Kaiju rain behind PLAY on touch any more, so the auto-play should keep pace.
- [ ] **P9. The Agent's screen on the avatar select (touch)**: narrower, so it sits in the gap between the two tanks instead of over their glass. Its words are the same size.
- [ ] **P10, P11. The avatar select to the picker (touch)**: the screen's box now changes size at once rather than sliding. Mid-slide, the picker's avatar and the tank behind it came apart, since they're placed by different rules. The camera's move onto the avatar still plays.
- [ ] **P12. The dialogue panel on touch**: words and names a quarter smaller, a gap under the speaker's picture and name, and the name a little in from the picture.
- [ ] **P13. The win and lose screens (touch)**: the stick and the buttons fade away as the fight's decided, and stay gone till the next fight.
- [ ] **P14.** Their buttons are much bigger, and the title's middle is 3/7 of the way down (it was the middle).
- [ ] **P15, P19. The objective smoke (touch)**: in the middle of the screen, over the stick and the buttons, once every 10 s. It has a black outline, and the words blink bright three times once formed. Tuning: `TICKER` in Touch/touchLayouts.js.
- [ ] **P16. The Street's whoosh** was cars passing, in the Street's background sound. Gone: a steady traffic hum now, as you chose. (The Rooftop's "waves" were its wind, changed in playtest 42.)
- [ ] **P17. The Street's exit sign (touch)**: up level with the van's roof.
- [ ] **P18. The daytime map's sun**: no crescent any more. The glint goes by how near the middle each speck is, all in the sun's yellow.
- [ ] **P20, P28. The walking Lab's stopped music, vanished tiles, and the computer you couldn't leave.** After the Agent's line, "Check Computer" shows; tapping it slides the Lab away (the tiles go) to the Agent's computer, which could only be left with the Esc key. Now:
  - the computer isn't offered on touch at all (P27);
  - its "ESC" legend works as a tap too: back, or quit from the menu.
  - If the music still stops on its own after the Agent's talk, tell me: I couldn't find another cause.
- [ ] **P21. The Agent's panel cut off at the bottom** on the picker and the vat: it fits in Chrome's phone mode here, so it's likely iPhone Safari's own screen height. The vat's panel is shorter now (P25). If the picker's still cut off, a screenshot would help.
- [ ] **P22, P23. The Agent's lines on the picker.** In the Lab: "Choose new abilities or keep the ones you have." until a change, then "You're ready to go." The first picker says "Pick 3 abilities." then "You're ready to go."
- [ ] **P24. The vat (touch)**: lit round its edge in soft white, set off from the dark room.
- [ ] **P25. The vat's shot (touch)**: in about 1.2 times closer from the bottom (the bottom as it was), so about a head and a half of rope shows above them. The panel has no picture, name or words now: just the color picker, much bigger, and the button.
- [ ] **P26. After the dip (touch)**: it waits for the lab tech's line to be read before going back.

## Playtest 42 (2026-11-28, `feature/playtest-42`): bugs high, the rest medium

Your answers: bugs first, the rest medium; sound effects get two new styles each (synthwave and more realistic), picked per sound at /sounds; every theme but the ones you like (Agent, Punk Guy, Mermaid battle, Sewers) gets more synth and staccato; every walking Peninsula is daytime but the last one, before the Lab.

### Bugs, built: please check
- [ ] **B1. The walking Peninsula's siren.** The city's background loop had a far siren built in, so it wailed on every map walk. The city is just its hum now; the siren is its own loop, in the Kaiju fights only.
- [ ] **B2. The siren is a fire engine's now**, not a police car's: a mechanical wail, two tones a minor third apart, winding slowly up and down. Tuning: `siren` in Utils/ambience.js.
- [ ] **B3. The radar's red light:** the siren wails with it, and the Kaiju fight's music fades in (3 s) and carries on into the fight. Before the red light, no music.
- [ ] **B4. The Rooftop's "waves":** it was the wind loop (a slow swell in the low mids). Now a thin, high wind with a faint whistle, and the city's hum far below.
- [ ] **B5. HUDs shifting** with the apartment's look-about: they were placed from on-screen boxes, which the zoom-out shrinks, inside the zoom itself. Measured in the scene's own pixels now. The HUD fireballs too.
- [ ] **B6. The hologram beam** with the look-about: the same fix.
- [ ] **B7. The Agent's theme mid-battle in the Lab:** any scene in that fight (the teammate's transformation, for one) brought his theme back. Now the battle music starts on "Agents, assemble!!" and stays.
- [ ] **B8. Recruits on the catwalk:** they could follow the Agent up whenever. Now the team's NPCs go up only while you're up there; one already up can still walk back down.
- [ ] **B9. The teammate's Kaiju standing still in the final fight:** it was going for your real body, hidden while you play as your Kaiju (the game kept putting it back "on the tiles"), so it stood where you turned and aimed there. It goes for your Kaiju now. A test covers it.
- [ ] **B10. Your own Teleport's portals** no longer pull the camera in close (mobile M5, put back). The bosses' portals and the stairs still do.
- [ ] **B11. Music under dialogue** turned down only a little now (75%, was 35%).
- [ ] **B12. A Peninsula fight's music** plays on under its win screen and its retry screen. (Other fights still fade out for the sting: say if you want them the same.)
- [ ] **B13. The map walk's battlegrounds:** one shows only while there's something to do there: the recruit's training (recruited, along, not fallen, power still closed), or sparring (the recruit terminated, or fallen: it shows again then) while there's health to win. Not shown, it can't be entered.
- [ ] **B14. The Lab's power picker** (from the tanks) plays the walking Lab's music, not the Agent's.

### Medium, built 2026-11-28: please check
- [ ] **M1. Walking Peninsula in daytime**, every map walk but the last (before the Lab): the sea blue (the bays lighter), the land brighter, the city pale, the roads pale grey, the foam white, and the moon's reflection now the sun's glint. A recolor of Map.gif, its sea tile and the east bridge, frame by frame (`scripts/peninsulaDay.py`, which made Map-day.gif and the two others). The battles and the radar stay at night.
- [ ] **M2. The walking Lab's music**: a new synthwave take, 122 bpm, bright and bouncing (a gnomes' workshop): mallets hopping over a sly minor tune with a chromatic turn, a bouncing bass, sixteenth arps, brass stabs off the beat, tick-tock claps. The Lab's power picker plays it too (B14). /music, "The Lab".
- [ ] **M3. Sound effects in three styles.** At /sounds each sound now has three buttons (8-bit, Synthwave, Realistic) and a "Use" choice, which the game plays.
  - Synthwave: every sound gets one. By default it's the sound itself on detuned, filtered saws through an echo and a big hall; the Kaiju roar, Wildfire, Discharge and Escape have their own.
  - Realistic: 35 sounds have one: the powers, the hits, falls and footsteps, the Kaiju, the tiles, the trap, the train, the alarm, the switches, the tubes, the CRT and the drones. Where there isn't one yet, the button is greyed out; tell me which others you want.
  - Wildfire has much more crackle and popping, Discharge is a lightning bolt (a crack, then branches crackling out and thinning; thunder in the realistic one), and Escape is a warp drive (spool-up, a rising whine and rush, then the jump's boom), in every style.
  - Your 8-bit verdicts stay; "Use" defaults to 8-bit until you pick. The Sound (dev) panel has "Effects:" to hear all of one style in the game.
  - Checked: all 226 renders (each sound in each style) play with no errors, at levels close to their 8-bit ones.
- [ ] **M4. Unlock cards** at the bottom right everywhere (the Aquarium choice's place), the Subway's too; on the Rooftop, the bottom left (Haunt's card after her training). Over an exit sign they still move to the middle.
- [ ] **M5. After a recruit's training** (not sparring): once the recruit's word and the teammate's are said, straight back to the walking Peninsula.
- [ ] **M6. The dialogue panel's opening** (not on touch): it waits for the monitor to slide aside, then the beam and the panel sputter on together, flickering a few times until both are fully on (0.9 s, about 1.6 s with the slide), then the words. Tuning: `PROJECTOR_OPEN` and the `sputter` steps in DialogueLogPanel.jsx.
- [ ] **M7. Ghost Girl's theme**: a new synthwave take at 100 bpm. Dark funk (a slap bass, a clav's syncopated stabs, funk drums with ghost hits) under a string section holding the chords, her tune on top.
- [ ] **M8. More synth and staccato.** The Mermaid's pre-battle theme first: 100 bpm, her tune struck in short eighths on a plucky saw over rolling sixteenths and arps, four on the floor. Then the same staccato lead and arps on the teammate, the Peninsula map, the Rooftop battle, the final battle and the menu theme. The title gets sixteenth arps and a rolling bass under its brass. The battles lose the wide dreamy pad. Left as they were: the Agent, Punk Guy, the Mermaid battle and the Sewers. All of them render with no errors and at the usual levels.
- [ ] **M9. Kaiju roars**: a long, throaty roar as a Kaiju from the sea steps onto the Peninsula; an explosion and a last roar falling away as any Kaiju dies (in place of the knock-out and flop).
- [ ] **M10. The Mermaid's touch**: her scoot to the tank goes further in, ending just behind the tank's front glass (the glass over her, her head and shoulders above it), and she turns to face into the tank, reaching in. After the touch she's back in front, facing us, for the fight. Tuning: `touchReach` in her level settings.
- [ ] **M11. The Aquarium choice's ripples**: each one standing in the water sends a soft ring out from under their feet every 3 to 5 s, each on their own beat, wider, slower and fainter than the wake's. Tuning: `WAKE_LOOK.still` in WakeCanvas.jsx.
- [ ] **M12. The tools list**: at the top of this file now. Tell me if I've left one out.

### Also from your 2026-11-28 notes: please check
- [ ] **Every fight's music** plays on under its win and retry screens now, not just the Peninsula's.
- [ ] **NPCs and their own portals**: an NPC who teleports can't go through the portal it opened for 2 s; it waits at its end. (Only the step through waits, not their paths: blocking the paths too made the teammate stray off its leash in the tests.)
- [ ] **The multiplayer level screen**: two rows of three, each card the same height.
- [ ] **The teammate's arrival bubble** on the Peninsula: I checked it in a simulated arrival. It sits right over the teammate (x 248 of the 450-wide map, a little above them), and they stop near the middle of the Peninsula, so it can look centered. If it's away from them on your screen, send me a screenshot. An old build would be from `npm run phone` (it serves the last build).

## Mobile feature checklist (`feature/mobile`): check once all steps are done

Jamie will playtest when all four steps are built. Everything that needs checking on a phone goes here.

### The steps
1. Touch mode, the full-screen game, the touch HUD. **Built** (plus mobile playtest 1, below).
2. The screens before a level, on touch. **Built** (checks below). Jamie's spec (2026-11-28):
   - **Start screen**: on a phone, PLAY goes straight on to single player: no mode screen (no Multiplayer yet; Settings there is only for unlocks). An iPad keeps the mode screen (Jamie). **Built.**
   - **Avatar select**: the main monitor's content; behind the tanks, in the middle of the scene, the Agent's side-monitor content, as if on a screen behind and between the two characters; no side console content; tapping a character goes on to the next screen.
   - **Power picker** (from avatar select): the Agent's dialogue panel on the right (as the Street's talk), the picker on the left. Fewer than 3 picked: the Agent says "Pick 3 abilities" (no Stompy). One button at the panel's foot, colored as Recruit/Terminate: "BACK" until 3 are picked, then "PLAY".
   - **Power picker in the Lab**: the same screen. One button: "CANCEL" (red, as Terminate) while nothing has changed, or while changed but fewer than 3 picked; "CONFIRM" (green) once 1+ is different and 3 are picked. The one button fades between the colors, and new words type in letter by letter.
   - **Color vat**: the Agent's panel, "Choose your color"; the same CANCEL/CONFIRM button. The color picker in its own window, a third over the monitor's content and two thirds over the panel, above the button, clear of the hanging avatar, the vat's drips, the Agent's words and the button. No picker buttons or hex field: just the hue strip and the color square, big enough to use. Then (Jamie, ok'd): the picker entirely inside the panel, between the Agent's words and the button, the panel widened to about 45% on this screen only, so it never covers the avatar or the drips.
   - **Menu**: no Controls button on touch. **Built.**
   - **Avatar select to the picker** (desktop too, Jamie: yes): the labels' flash 0.9 s (was 1.5), the slide 0.6 s (was 1.1), so the picker comes up by 1.5 s. **Built.**
3. Placement tool and per-device tuning (**built**, checks below): four presets by screen size, not by brand (Jamie, 2026-11-28: yes): small phone (landscape height under ~380 px), standard phone (~380–415), large phone (~416–460), tablet (600+), each checked against the devices people actually use today; playWindow.json gets a section per preset. The iPhone SE's 16:9 gets a look of its own.
4. Polish (tap to start, performance, the final fight's extra powers, anything left). **Built** (checks below).

### Step 4, built: please check
- [ ] **"[Tap to start]"** on the landing on a touch screen (was "[Press any key]"); a tap starts it.
- [ ] **The final fight's Kaiju**: all ten powers on touch: the usual three, and the other seven as a row of smaller buttons across the top right. Is the row fine, or should they sit differently (an arc round the three, a column down the right edge)? Place HUD's "Extra powers" moves and sizes the row.
- Performance: done in mobile playtest 1's fixes (the tile icons, one draw a frame, the idle explosion canvas, the lighter glass). Test it on `npm run phone` (the built game), which skips React's slow development mode.
- Known, left as they are: on a phone the avatar select and the picker leave thin dark bands at their sides (their scene is drawn for a 16:9 screen; a phone is wider); cutscenes' whole-scene shots leave black at the sides for the same reason. Say if either bothers you on the phone.

### Step 3, built: please check
- [ ] **The four sizes**: small phone (short side under 380 px: the 360 Androids, iPhone mini/SE/X at 375), standard phone (380-410: iPhone 12-17, most Androids at 384-393), large phone (411-599: iPhone XR/11 at 414, the most common phone screen; Plus/Air/Pro Max at 420-440; big Androids at 412), tablet (600 up: iPads). From StatCounter's mid-2026 figures (414x896, 360x800, 390x844, 393x873, 384x832 and 375x812 lead) and this year's iPhone sizes. The menu's **Size** picks one by hand to see it on any screen ("Auto" goes by the screen).
- [ ] **Place HUD** (in the touch menu, in a fight): the game holds with its scene still showing, and each part of the HUD gets a handle (Stick, Powers, Passives, Health, Menu, Objective, Extra powers: three dashed circles where a Kaiju's extra powers go). Drag a handle to move that part; - and + size the chosen one; Reset puts it back. **Zoom** (the camera's closest, as the smallest tile in px: lower shows more) and **Panel** (the dialogue panel's width) for this size too. **Move bar** shifts the bar to the top, middle or bottom, out of the way. **Save** writes it into the game (Touch/touchTuning.json) when the phone is on `npm run dev -- --host`; on `npm run phone` it's kept on that phone only, and says so. Each layout (1-4) keeps its own placement per size.
- [ ] **Tablets** start with the HUD at 0.6x (its sizes go by the screen's height, so on an iPad it was far bigger than a thumb needs). On a 4:3 iPad the camera can show past the Peninsula map's bottom-left corner: worth raising the tablet's Zoom in Place HUD.
- Note: playWindow.json's "section per device" (a note from before) isn't needed: on touch there's no monitor window; each size's tuning is in touchTuning.json instead.

### Step 2, built: please check
- [ ] **The intro** (Jamie, 2026-11-28): tap the landing; the zoom ends in the apartment on the computer's live screen (as on a desktop); PLAY presses itself; the avatar select opens on the computer and its lights come on; then a quick fade from black to the phone layout. No taps count until the cut. Tuning: `TOUCH_INTRO` in Utils/device.js (PLAY after 1.1 s; the avatar select held 6.2 s; the cut 0.45 s).
- [ ] **Start screen**: on a phone, no mode screen (straight on to single player); an iPad keeps it.
- [ ] **Avatar select**: the whole screen; the Agent's screen (his "who are you", the chosen one's file) behind and between the two characters; no side monitor or console; tapping a character goes on.
- [ ] **Avatar select to the picker**: by 1.5 s now (labels 0.9 s, slide 0.6 s), desktop too.
- [ ] **Power picker**: the picker on the left, the Agent's panel on the right: "Pick 3 abilities." while fewer are picked. The button: BACK (red) until three, then PLAY (green); it fades between the colors and types the new word in. The pendants 1.7x bigger, no key numbers. **Your call:** with three picked the Agent says "Ready when you are." (my line, as a stand-in: change it or say none).
- [ ] **Power picker from the Lab**: CANCEL (red) while nothing's changed, or changed with fewer than three; CONFIRM (green) once one or more differs and three are picked. CANCEL puts the old powers back.
- [ ] **Color vat (the Lab's)**: the Agent's panel wider (45%), "Choose your color."; the color square and a thick hue strip inside it between his words and the button; no title, no hex field. CANCEL until the color changes, then CONFIRM, which dunks them and goes back (the button greys out during the dunk).
- [ ] **Menu**: no Controls on touch.
- **Open question**: the powers' details (what each does, "Recommended") were on the side monitor; on a phone they're nowhere now. Show the tapped power's details in the Agent's panel? (asked in chat)
- Known: the avatar select and the picker don't quite fill a phone's width (thin dark bands at the sides): step 3's tuning.

### Step 1, still open
- [ ] HUD layouts: menu > HUD: 1, 2, 3 (your mock-ups) and 4 (Claude's thumb arc). Which feels right?
- [ ] A Kaiju's powers past three (final fight): a row of smaller buttons across the top right.

### Mobile playtest 1 (2026-11-28, iPhone): built

**First, test with the fast build.** The dev server (`npm run dev`) runs React's slow development mode; on the phone that was a big part of the slowdown. Run `npm run phone` (it builds, then serves the build on your network) and open the Network address it prints, adding `?tune` once (e.g. `http://192.168.x.x:4173/?tune`) so the HUD and Device switches stay in the menu. `npm run dev -- --host` still works for quick looks.

- [ ] **M6, M18, M21. Tile statuses and the frame rate** (your biggest concern).
  - The statuses weren't really duplicating. Measured on the same fight, the game spreads them the same on the phone as on the PC. What you saw: each power icon leaves a fading "ghost" where it was, and at a low frame rate those ghosts pile up, so it looks like 3 rows of fire and denser lightning.
  - The slowdown: every status icon was drawn as glowing text with a canvas blur, on every frame, and twice in one frame while ghosts faded. iPhones are slow at canvas blur. Now each icon is drawn once and copied, and the tiles redraw at most once a frame.
  - Also: the HUD explosions' full-screen canvas no longer clears itself every frame when nothing is exploding; the small touch pieces (capsules, passives, knob) no longer blur the game behind them (the stick, the powers and the menu still do).
  - If it still drags, tell me where (which scene, how many statuses) and I'll keep going.
- [ ] **M17. Train station shake**: off on touch screens.
- [ ] **M1. The HUD and Device selects** now open on iPhone (a click handler took the focus off them, which closed the picker).
- [ ] **M25. Music on iPhone.** The ring/silent switch mutes web sound on iPhones unless the page asks for "playback" sound; Spellcraft plays an `<audio>` file, which does that, so this game's sound came on after it. The game now asks for playback (and on older iOS plays a silent loop to do the same), and retries starting sound on each tap.
- [ ] **M2. The landing's left and right Kaiju**: their purple outline moved onto a holder outside the waterline cut, where Safari had dropped it.
- [ ] **M3. Radio call**: the radar in its own window on the left beside the panel, as the Street's talk, centered on the Peninsula.
- [ ] **M4. Dialogue text** about twice the size (1.9x) on touch: names and words.
- [ ] **M14. Continue**: the panel's whole width at its foot, taller, bigger text; no "[ENTER]" on touch (no keyboard).
- [ ] **M23. Recruit / Terminate**: much taller on touch; no key numbers.
- [ ] **M24. After the choice**: the panel goes at once and the result plays full screen.
- [ ] **M13, M22. Objective**: no longer runs across. Each letter condenses out of a puff of smoke (middle first), holds a beat, then drifts up and apart. Every 7 s; tune `TICKER` in Touch/touchLayouts.js. Shown only while you're in control: not during dialogue, cutscenes, the choice, the Lab's screens or the end (your note).
- [ ] **M20. The dots** on the power buttons are gone.
- **M5. Teleport zoom**: undone at your request (the camera still zooms in close near your own Teleport's wormholes, as before). Nothing to check.
- [ ] **M9, M10, M15, M19. Touch camera**:
  - Wider: the touch minimum tile size was 50 px (set for tapping tiles, which we dropped for the joystick); now 30. That covers the walking Peninsula too.
  - The player is kept near the middle, a little above it (clear of the stick and buttons along the bottom), with more room round the player and the Kaiju, less lean toward the Kaiju, and the zoom changing at less than half the speed, so it shouldn't bump about. Tuning: `CAMERA.touch` in DataClasses/Camera.ts.
- [ ] **M7. Street exit sign** raised clear of the stick on touch.
- [ ] **M16. Location carets** on touch: one fixed, smaller size; each site's icon in a round frame like the incoming Kaiju badges; its word above or below the circle. (Desktop unchanged; say if you want it there too.)
- [ ] **M8. The teammate's "Heads-up" balloon** pointed at the player: it was aimed at her planned stop, and spacing moves her a tile over. It's placed from where she actually stands now (desktop too).
- [ ] **M11. Blurry avatars on the Street's first load**: the loader now fully decodes the sprite sheets and keeps them, so the phone doesn't decode them the first time they're shown. Not something I can see headless: tell me if it still happens.
- [ ] **M12. Tiles over the avatars** while walking: not in desktop browsers, so it looks like Safari's layer order; on touch each avatar is its own layer now, which Safari keeps above the tiles. Also not checkable headless: tell me if it still happens.

## Misc fixes (2026-11-27): please check

- [ ] **Misc1. The room's camera pan over the side content.** Mousing over (or near) the side monitor and the console no longer pans the room on the avatar select, the power picker and the color vat. It goes back to its usual place there; the bands past them, at the window's edge, still pan. The dev panel is the same.
- [ ] **Misc2. The landing zoom.**
  - The far-left strip: the room's push showed the pictures before it (the window's) down the left edge, where the room doesn't reach on a wide window. Now they're hidden once the room has taken over, and its edges fade to dark, as the game page's room does.
  - The slowdown: not dropped frames (measured headless: steady). The zoom's own pace dipped. The city's push sped up, then slowed into the window shot, whose pace was slower. The window shot is now quicker (1.2 s to 0.7 s), so the city only ever speeds up into it, and the room's push starts at the window's pace. If it still seems to slow on your machine, tell me and I'll measure it there.
  - **Reminder (you asked):** look the whole zoom over for any other issues.
- [ ] **Misc3. Your sound and music notes.**
  - Passives: silent everywhere (the cast and the passive sounded together). The sounds are kept: `IS_PASSIVE_SFX_ON` in GameBoardPieceAbility.js, set to `true`, brings them back.
  - Title theme, redone to be dramatic: slower (92), huge held chords, a heroic tune with wide leaps over a low brass line, timpani-like toms rolling into crashes. Listen at /music or on the start screen.
  - Avatar select: no music while the lights and the tanks come up; the Sleazy Agent's theme starts as he shows on the side monitor, and plays on through the picker and the vat. (The calm "menu" theme isn't used now.) Should the picker and the vat have their own music, or keep his?
- [ ] **Misc4. The coffee's steam** rises in front of the side monitor and console now; the mug stays where it is. (On the game page; in the landing's zoom it stays in the room picture, behind nothing.)
- [ ] **Misc5. The start screen's cascade: Kaiju, not 1s and 0s.** Flat neon Kaiju silhouettes (Stompy's sprite sheet, each frame trimmed to its figure): at each column's head, random frames flash bright; the one showing as the head moves on burns into that spot, purple, and fades there as a phantom. Then, as you asked: larger (22 columns, was 33), more cascades (two falling in each column at once, and back sooner), a third slower, and the trails fade all the way to black (no faint ghosts left). Then only the Kaiju walking toward you (down the screen): at each head its walk steps on in order, no random poses.
- [ ] **Misc6. The room's look-about pulls back too.** With the mouse in an edge band (where it pans), the view also zooms out, slowly, building speed as the pan does (about 3 s all the way), as far as the apartment picture still covers the window; it eases back in as the mouse leaves the band. The further into the band, the further out. All the way out, the whole picture shows, so there's no more to pan. Over the side content (Misc1) it doesn't zoom either. Tuning: `CAMERA_TUNING.zoomOut` in Utils/camera.js. Then, as you asked: the room's edges darken to black (about the outer 9% across, 8% down) before they fade out, and past them is pure black (was a dark grey, #0b0c0e, that read as a color); the things in front of the monitor fade out over the same edges. Tuning: `ROOM_EDGE_DARK` in Components/RoomScene.jsx.

- [ ] **Misc7. The coffee's steam** fades out over the top third of its box as it rises, rather than being cut off at the box's edge (Jamie, 2026-11-28). In the room and in the landing's zoom. Tuning: `STEAM.topFade` in Components/RoomScene.jsx.

## Playtest 41 (2026-11-25 evening): your chat list and your notes above

### Built: please check
- [X] Start screen: "Single Player" fits inside its button (Chrome). The column of buttons now grows to the longest name.
- [ ] Big notices ("Defeat Ghost Girl", "Gained +1 temporary health point", objectives) fit inside the screen, centred: no more running onto the border to the right. Cause: they were sized to the whole game frame, which is wider than the screen since the casing grew.
- [ ] Recruit battle's end cards ("Punk Guy recruited!", "Rapid Transit Station unlocked"): lower, still at the right.
- [ ] Lab computer's code cards (after a code like KAIJU): as big as the game's own unlock card, never squeezed; as many per batch as fit the screen, batch after batch; a smaller indent on the right. Cause: their height was a share of the browser window, not the screen, so a full batch got squashed.
- [ ] Power picker: "3/3" closer to the left edge.
- [ ] Subway: after the Punk touches the eye, the shot is centred on him where he ends up (it was aimed where he stood before his scoot to the eye).
- [ ] Subway: the teammate brings Teleport when you didn't pick it (in place of their third power).
- [ ] Subway: with a train in, a teammate on a different platform from the Punk teleports over when their Teleport is ready: beside you if you're on his platform, else near him.
- [ ] Fire on the Punk: the first hit on him now shows its "-1" and shake. See the note.
  > Claude: the earlier check (playtest 34) missed this. The Punk's Overgrowth passive gives him +1 bonus health. The first hit takes that point, and his bar, the "-1" and the shake all followed only his base health, so the hit looked like a miss. Fire is often the first thing to reach him. Fixed: hits on bonus health now show. Also by design: his Aegis (Metal) shield tiles block Fire (Shield ranks above Fire when they meet), so Fire into his shield does nothing. Tell me if you'd rather Fire burned through Aegis.
- [ ] Ghosts after the player (Haunt's, the Rooftop ring's): the same tight, quick zoom as the sea creatures.
- [ ] Re-centring: in walking scenes the monitor centres 1 s after the side things go (just long enough for them to fly off). Before a fight, while its opening scene plays, it stays aside, because the HUDs come next. Other cases keep the 5 s.
- [ ] Lab computer: no post-it (the password stays as the easter egg). The VACATION key hint says "files", not "photos".
- [ ] Colour vat: "Pick Your Color" bigger (3.5, was 2.9) and higher. Tell me if it's too close to the edges.

### Built 2026-11-25 (late), from your answers: please check
- [ ] **Quit in a game** (anywhere past the start screen: the avatar select, the picker, a fight, a walk): the monitor switches off, then comes back on to its start screen (PLAY). The game starts afresh: nothing chosen is kept; the unlocks stay.
- [ ] **Quit on the start screen** goes back to the landing:
  - the monitor switches off where it stands, with no more pull-back of the live monitor;
  - the room's picture (its own monitor in it) takes over;
  - its whole ~5 s push runs backwards, then the window and the city.
- [ ] Back in after that: the monitor boots to its start screen (it went straight to the avatar select).
- [ ] Back on the landing, the walking Kaiju no longer shows at full size over the zoomed-in city. It waits till the skyline has zoomed back out, then starts its walk, fading in at the left.
- [ ] **Settings → Lab computer** looks like the walking Lab's: the window, sill, wall and mug, no clock or post-it. Settings keeps its short menu.
- [ ] **Night** behind the Lab computer: from Settings always, and from the walking Lab before the trap. Other times it's day, as before.
- [ ] **Eye cursor** in both Lab computer views: over the desk and the Lab monitor's casing; the normal pointer over its screen.
- [ ] **Avatar select / picker focus:**
  - Switching screens (either way) lets go of the focus: nothing blinks on arrival, unless Play is ready.
  - Picking the third power focuses Play (Back let go).
  - Arrowing to Back: only Back blinks; Play stays lit, still.
  - The words' blink and the rings' pulse run on one clock, in sync.
  - Back to the avatars and forward again with 3 picked: Play focused and blinking.
- [ ] **Radar:** the East Bay's hex coastline follows your yellow pen: down the right edge from the right bridge, bowing out, curving back in at the bottom. The land to its right goes on off the screen. Fine-tune it in the level editor (Edit tiles, radar) if needed.
- [ ] **The Agent's ASCII art:** the files are .TXT, shown with TYPE (DOS's command for showing a text file), each signed `-A. '84` in its bottom-right corner.
- [ ] **Teammate and recruit range** (recruit battles with one opponent: the Subway, Rooftop and Aquarium fights, training and sparring):
  - Allies keep to your section (platform, roof or floor) and within a radius of you.
  - The radius is everything on your screen while the opponent is on screen, shrinking to 5 tiles by the time they're twice that far away.
  - Allies' Teleports land inside it too.
  - In the Subway, the teammate teleports over to your platform when a train has you apart.
  - **On the attack:** you and the teammate on one platform, Punk Guy cut off on another by the train: the teammate teleports beside him, and the portal it leaves by you stays open (~6 s) for you to follow through. It's off the leash while that portal's open; once you're through (or it shuts), the leash is back.
  - The last hit can still be anyone's, as you said.

### Still open from playtests 39 + 40
- [ ] Unlock cards at the right, unless they'd cover "Back to map".
- [ ] Plain Kaiju never take Teleport portals.
- [ ] Respawned Kaiju show no Spurned icon.
- [ ] Final fight: the teammate turned Kaiju doesn't get stuck at your Teleport link.
- [ ] Final fight: lose, then Retry: it starts at the turn spots.
- [ ] Final fight: recruits turn, and "You destroyed the city!" shows.
- [ ] Finale: "Unlock code: KAIJU" at the top centre.
- [ ] Sewer 1 with 0 recruits and with 1 recruit.
- [ ] Aquarium upstairs: no pan-in toward the ground floor's stairs.
- [ ] Aquarium: the camera looks toward portals and stairs within 5 tiles, with the close zoom.
- [ ] Aquarium Worker portraits: no white between her arms and body.
- [ ] Charmed on the stairs: tell Claude which stairs and what was happening if it happens again.

(Your ticked items from playtests 39 + 40 are in [DONE.md](DONE.md).)

---

## Done
Moved to [DONE.md](DONE.md).
