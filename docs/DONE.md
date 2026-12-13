# Kaiju City: done

Items Jamie has marked done in [BACKLOG.md](BACKLOG.md) (a ticked `- [x]` box, or a note saying it's done). Claude moves
them here, each under the section it belongs to, the most recently finished at the top of its section, with the date.
A short note of context goes with an item where it helps (what it was, a commit).

---

## Shelved (not built)
(taken off the backlog unbuilt, Jamie, 2026-12-07: the old SHELVED and STRETCH items. Kept here in case they come back)
- (Shelved, not built; 2026-12-12) **Window monitor match**: match the window picture's little monitor to the game's main monitor.
   > Jamie (2026-12-07): match the current HTML monitor's details to the background image: generate a new image, or lay a static HTML monitor image over the apartment scene's monitor in the picture.
   > Claude: not yet placed in Jamie's order.
   > Jamie: please clairfy above question/request/statement... the main monitor is no longer "Kaiju-Vision" but the item is "8" in the order
   > Claude: thanks, it's #8. The item is about the small monitor you see through the apartment's window in the landing zoom picture (2-window.png): it should match the game's main monitor. Its original problem (a white casing there, black in the game) is likely already gone: on 2026-11-25 the window's inside was replaced with the relit apartment, whose monitor is dark. What's left is matching the shape, and the main monitor's casing is about to change in the casing ticket (thicker borders, grilles, volume buttons). Suggest: keep #8, and do it once the casing redesign is final. OK?
   > Jamie: Ok, sounds great.
  > Shelved by Jamie (2026-12-12): moved to done unbuilt.
- (Shelved, not built; 2026-12-07) The trained NPC AI.
- (Shelved, not built; 2026-12-07) Ghost Girl's ghostly comeback.
- (Shelved, not built; 2026-12-07) The settings and ability editor.
- (Shelved, not built; 2026-12-07) Editor links.
- (Shelved, not built; 2026-12-07) A chunkier monitor stand and border.
- (Shelved, not built; 2026-12-07) The ability picker's yellow circuit background.
- (Shelved, not built; 2026-12-07) Refresh the dialogue viewer summaries.
- (Shelved, not built; 2026-12-07) M53 (from mobile playtest 4; on hold since 2026-12-06): at most 3 active on a team (the player, the teammate and 1 recruit); the other recruits wait, in the order recruited, and the next spawns in when an active one dies; the player's control moves down the list if their avatar dies; round recruit badges top left.
- (Shelved, not built; 2026-12-07) A photorealistic landing page (Jamie, 2026-11-28; its own branch). Redo the landing in a photorealistic style, keeping the current scene layout (the Peninsula, the water, the Kaiju, the city lights, the moon).
  > Claude: the scene is code-drawn pixel art in layers now. A photoreal version would most likely be made images (generated or painted) set into the same layers, with the code-driven parts (traffic, lights, buoys, the sea Kaiju) restyled to match. A test of one layer would show what it takes before the rest.
- (Shelved, not built; 2026-12-07) Player hand and drink obstacle (desktop only):
  - The hand drums on the desk; every 2–5 minutes of game time it sips coffee for 5–7 s, blocking part of the view.
  - It only happens while Pause is enabled (fights), and pausing beats it: the sip runs on real time, so it finishes while the game is paused.
  - With a warning before it starts, partial cover, never in the hardest moments, and an off option.
  > Claude: open question: if the player pauses during the warning, does the sip still happen during the pause, or is it skipped?
  > Jamie: yes, sip / hand movement is not main monitor "game content." It cannot be paused by pausing the game on the main monitor. If game content transitions to an unpausible section (like during cutscene, dialogue, or walking scene)... delay transition(?) until sip is complete (do not show "Paused" or anything, just stall the game until sip no longer blocks screen...) user should not notice due to screen being blocked.
  > Claude: got it, noted for the build: the sip is apartment content, so pausing never stops it; a sip that starts always finishes. If the game reaches a part that can't pause (a cutscene, dialogue, a walking scene) during a sip, the game quietly holds just before it, with no "Paused" shown, until the mug is down and the screen is clear.

## Apartment, monitor and camera
(the room behind the monitor, the monitor casing, the camera and cursor)
- (2026-12-10, Desktop, Lab fight) **The camera with a Haunt ghost cast from far off** (eg. at the far left, the team down, the catwalk Agent casting): the view leans toward the ghost but keeps you in the shot; no jump to the right with you off screen (playthrough 39:16, 39:26). (Misc14)
- (2026-12-10, Desktop, On many screens) **No close zoom for a Haunt ghost**: a ghost (the Haunt tile status) targeting you, on any level, doesn't zoom the camera. The Rooftop's ghost-phase ring ghosts still zoom. (T18)
- (2026-12-10, Mobile, Peninsula fights (Peninsula 1 first)) **The fight zoom** (closed: Jamie, 2026-12-10, "may have been nothing"): the Peninsula fight after the Aquarium looked zoomed out. Measured 1.19 on Peninsula 2 and 4 at phone size; with three recruits the team framing pulls out on purpose. (T1)
- (2026-12-10, Mobile, Street) **The Agent's look-about** on the Street: no pull-out; as he says "made a mess!" the camera pans slowly (3.5 s) toward the scene behind him, and pans back as you tap on to "They are toxic". (T17)
- (2026-12-10, Mobile, Sewers) **The Street look-about** (phone and iPad): the Agent stays in the shot as it pans toward the mess, and on "They are toxic" the camera glides back over about 2 s (eased, like turning back to him), not a quick cut. (T17 F)
- (2026-12-10, Mobile, Sewers) **Rooftop choice, phone only**: the Recruit/Terminate shot in close on the group (zoom 3.2, Jamie's pick B), centered on them. iPad and desktop unchanged. If too tight, A (2.6). (Roof)
- (2026-12-10, Mobile, Sewers) **Lab trap run, phone and iPad**: once you have control, the shot holds Brett, Kate and the Escape! card, with about 3 tiles of room round them, following as you run; not pulled out over the whole Lab. Headless at 4x slower: about 55% more frames than without it (340 vs 215 in 25 s). (Trap)
- (2026-12-09, Mobile, Peninsula fights (Peninsula 1 first)) **Peninsula 1's opening**: the pull-in on you (as Kate runs up) ends at the fight's own zoom, the same as Peninsula 2's: no wider shot, then a zoom in as the controls arrive. (MP7 M99)
- (2026-12-09, Mobile, Street) **The Agent's talk**: the camera pulls out to the whole street for his first three lines ("...made a mess!", the Kaiju parts), and back in at "Speaking of which". (iPad1 I12)
- (2026-12-09, iPad, Peninsula fights, and every fight) **Camera**: tablets now start at a phone's framing (tiles at least 60 px, was 30): the Lab fight, the Aquarium recruit fight and every Peninsula fight should look as close as on the phone. Adjust in Place HUD's Zoom if needed. (iPad1 I6)
- (2026-12-07, Desktop, The room and the monitor (seen from the start screen on)) **Quit during play**: the monitor switches off where it is and comes back on there to the start screen. No black window, no slide in from the side, and the room stays in the shot throughout. (49.4, 50.5)
- (2026-12-07, Desktop, The room and the monitor (seen from the start screen on)) **Continue**: the room and the monitor stay up, the screen blank, until the first scene comes on. The whole window never goes black. (49.9, 50.6) > Claude (2026-12-07): if the monitor still jumps from the middle to the side as the radio call starts, tell me: the call has the monitor aside for its panel, and the two are separate screens, so it cuts across rather than slides.
- (2026-12-07, Mobile, Landing and the intro) **Landing**: the zoom into the room, several times: no "a problem repeatedly occurred", and the city, window and room still blend as they did. (MP6 M76)
- (2026-12-07, Mobile, Landing and the intro) **The landing, your values** (your second go is the phone's default now): the title, the skyline, the walking Kaiju, the moon, the sea Kaiju and the buoy where you put them. The picture now places itself the same way live and after a reload (it hadn't followed some sliders while you tuned), so it may need a quick re-tune. (MP3 M35)
- (2026-12-07, Mobile, Landing and the intro) **`?tune` on a phone**: its own copy of every setting (the desktop's untouched); number boxes beside the sliders; Reset all; Hide; Copy values. (MP3 M35)
- (2026-12-07, Mobile, Landing and the intro) **Layering**: the roaring Kaiju over the walking Kaiju and the skyline; the helicopters over the logo; the moon's reflection stops at the Peninsula's shore. (MP3 M35)
- (2026-12-07, Mobile, Landing and the intro) **The landing on your iPhone**: the Peninsula, the moon and its reflection, the roaring Kaiju and the buoy where your tuner mock-up has them (not just the logo, prompt, walking Kaiju and skyline). (MP4 M56)
- (2026-12-07, Mobile, The room and the monitor (the intro's end)) **The intro's end**: the zoom goes on until the room picture's screen alone fills the view (no casing), then it fades to the dark glass and the start screen turns on from it, with no jump. (MP3 M36)
- (2026-12-04) The room and the monitor: The hologram beam: with the look-about: no shifting (measured in the scene's own pixels now) (42 B6)
- (2026-12-04) The room and the monitor: Screen content stays under the casing: unlock cards under the siren, fades to black no longer cover the tabs, ticker or buttons, and the Lab computer no longer covers (46.6, 7, 9)
- (2026-12-03) The coffee steam behind the side units, fading out over the top third of its box (46.23, Misc4, Misc7)
- (2026-12-03) The room's look-about zooms out in the edge bands, edges darken to pure black; no pan or zoom over the side content (Misc6, Misc1)
- (2026-12-03) Monitor phase 2: warmer brown casing with green and purple edge light, sides stepped in under the grilles, tabs/siren ring/lens housing as one piece; no green line at the left speaker; softer purple bottom edge (Mon, 46.4, 46.29)
- (2026-12-03) Siren: a tapered red glass cylinder with a turning mirror and sweeping beam; lens dark at rest, its grid lit and glitching with the hologram (Mon, 46.5)
- (2026-11-25) The black light flickers every 8–20 s, much darker, sometimes dead for a beat; it stutters during the landing's room push
- (2026-11-25) The wavy pixel steam over the mug
- (2026-11-25) The eye cursor over the room and the monitor border; the normal cursor on the screen and side things; the hand on buttons; "not allowed" on disabled buttons
- (2026-11-25) The camera follows the mouse in the side areas and glides home; shaky cam on and off (dev panel)
- (2026-11-25) The monitor re-centres when nothing is beside it (then made quicker: see BACKLOG, playtest 41)
- (2026-11-25) The Kaiju Kola can in front of the casing's corner
- (2026-11-25) Casing mock-up: Pause, Controls, Quit and the ticker at the top left, no "KAIJU-VISION"; thicker sides and bottom; speaker grilles; worn concave volume buttons; the VOLUME bars

## Screens and UI
(the landing and start screen, avatar select and picker, side monitor and console, HUDs, notices and titles)
- (2026-12-10, Desktop, Landing) **Quit back to the landing**: the zoom back out of the apartment goes straight on out of the city's close-up, no ~0.7 s hold on it (playthrough 42:57). Fixed 2026-12-09: the skyline's zoom out is now an even pull. (Misc9)
- (2026-12-10, Desktop, Start screen) **With a save (Continue showing)**: the logo sits lower, its bottom edge about 5% of the screen above Continue (your line). (50 F)
- (2026-12-10, Desktop, Character setup (the ability picker)) **The Agent's "Pick three abilities." on the first visit**: the smaller size (as on later visits), not the larger one crowding the balloon's right side. Fixed 2026-12-09: the balloon measured its words before their font had loaded. (Misc12)
- (2026-12-10, Desktop, Peninsula fights (Peninsula 1 first)) **A lost fight's Quit** (eg. lose Peninsula 1): back to the menu, not the landing. The bezel's Quit with the menu open still goes to the landing. (iPad1 I17)
- (2026-12-10, Desktop, Map walks (the progress code after each milestone)) **A long progress code on desktop** (eg. HAZMAT-MOHAWK-WRAITH-CHARM-CLONE): breaks after a dash onto a second line, inside the monitor; the size unchanged. Phone and iPad: still on one line. (Misc11)
- (2026-12-10, Desktop, Training and sparring (the map's battlegrounds)) **No objective notice on a walking battleground** (the Rooftop before Ghost Girl's training; the Subway's and the Aquarium's too): no title in the middle, no two-note sound. The walking Peninsula and the walking Lab still show theirs; fights unchanged. Desktop and phone alike. (MP7 M100)
- (2026-12-10, Desktop, The walking Lab (the Agent, his computer, the Lab picker, the color vat)) **Stompy's hello on the Lab picker's first visit**: he waits for the side screen to switch on, then "Hi, I'm Stompy!", then "Pick three abilities". It had been said on the screen while it was still dark. (Misc13)
- (2026-12-10, Desktop, The walking Lab (the Agent, his computer, the Lab picker, the color vat)) **Lab picker, first visit**: Stompy shows on the side screen (not the class) and says "Hi, I'm Stompy!", then "Pick three abilities". Feed / Pet / Clean up are off until then. Later visits have no hello. (48.4, 49.7, 50.1)
- (2026-12-10, Mobile, Avatar select) **The whole vat is the button** for its character (phone and iPad): its cap and sides too, not just the glass. (T16)
- (2026-12-10, Mobile, Peninsula fights (Peninsula 1 first)) **Tap anywhere to continue** on "Kaiju Terminated" and the other end titles with only Continue, a second after they come up. The button says "Tap to continue" (phone and iPad). (T13)
- (2026-12-10, Mobile, Peninsula fights (Peninsula 1 first)) **No Kaiju count notice**: the counter by the menu blinks and grows 10% for a moment as a Kaiju goes down, then back. (T15)
- (2026-12-10, Mobile, Peninsula fights (Peninsula 1 first)) **One-line notices** where they fit: "You Lost" on one line, and "You have saved the city!" on one line, sized to fit. "Kaiju Terminated" stays on two lines (M95). (T6)
- (2026-12-10, Mobile, Rooftop) **Unlock cards on the right**, under the health, on phone and iPad (the Haunt card after the training fight was on the left, under the stick). (T3)
- (2026-12-10, Mobile, The walking Lab (the Agent, his computer)) **The terminal's screens on touch** (iPad's Settings): QUIT on the menu, a code box with ENTER and BACK in UNLOCK.EXE, YES, ERASE and NO in RESET.EXE, < PREV, NEXT > and BACK in the file folders. (T14)
- (2026-12-10, Mobile, Sewers) **The Kaiju counter's pulse** (phone and iPad): when the count goes up, the number pops up to nearly twice its size with a bounce, flashes white-hot in a bright green-yellow glow, flickers, holds, then eases back (about 1.9 s). (T15 F)
- (2026-12-10, Mobile, Sewers) **"You Lost" bigger on the phone**: one line, as big as fits across (it had been held to "Terminated"'s size). "Kaiju Terminated" unchanged, two lines. (T6 F)
- (2026-12-10, Mobile, On many screens) **Unlock cards larger** on the phone: 1.7 times the size, about as big against the game as on desktop. (T2)
- (2026-12-10, iPad, Peninsula fights, and every fight) **Health bars to the right**: they grow toward the screen's right edge, which stays put. (T9)
- (2026-12-10, iPad, Peninsula fights, and every fight) **The HUD's buttons and stick at 90%** of their original size (were 70%). (T12)
- (2026-12-10, iPad, Street, and 9. Map walks) **"Go to the Transit Station"** on the Street once you have control (a notice that cut it off no longer cancels it), and again as you enter the walking Peninsula (each level shows its objective afresh, with no hidden wait). Touch shows objectives only while you have control, one notice at a time. (T11)
- (2026-12-10, iPad, Street, and 9. Map walks) **No red hurt flash on entering a scene** (phone and iPad): from the ability picker into the walking Lab or a fight, and into the walking Peninsula after the radio call, the screen's edge doesn't flash red. A real hit still flashes it. (T10)
- (2026-12-09, Desktop, Character setup (the ability picker)) **Three powers with no attack** (eg. Bubble, Metal, Glass): the Agent's line asks you to reconsider, with a pacifist joke. Draft lines in `pickerLines.ts`; change them as you like. Any attack (Ice counts) brings his usual line back. (iPad1 I7)
- (2026-12-09, Desktop, Peninsula fights (Peninsula 1 first)) **The end title alone** ("Kaiju Terminated", "Target Subdued" and the rest, in every fight): no other notice over it, no "Now playing as", count, phase or objective notice. (Misc10)
- (2026-12-09, Desktop, Peninsula fights (Peninsula 1 first)) **Hit**: each hit on you flashes the monitor's edges red for 1 s (steady while you're hit every second); no sound. (iPad1 I13)
- (2026-12-09, Desktop, Map walks (the progress code after each milestone)) **The progress code screen**, against your mock-ups: "Progress code:" larger, the code larger, more room between, the pair a little above the middle. A long code (5 words) shrinks to fit. Not seen in a headless run: please check. (iPad1 I3)
- (2026-12-09, Desktop, The walking Lab (the Agent, his computer, the Lab picker, the color vat)) **The Lab picker before the trap**: no attack picked gives the pacifist line too. (iPad1 I7)
- (2026-12-09, Mobile, Start screen) **Held upright**: the turn-sideways prompt (phone, and now tablet). (iPad1 I11)
- (2026-12-09, Mobile, Start screen) **HUD layout 5** is the default in the built app (`npm run build` or the live site); the dev and phone builds still remember your pick. (iPad1 I10)
- (2026-12-09, Mobile, Start screen) **New campaign starts locked on a phone**: after beating the game (the save gone), Play goes straight in; the first Peninsula fight has no Hazmat Worker and only the starting powers. Continue still brings back what that campaign had opened, and Multiplayer keeps everything. Fixed 2026-12-08: a phone with no campaign saved skipped New Game and came in with everything opened for good. Reproduced and fixed headless. (Misc8)
- (2026-12-09, Mobile, Peninsula fights (Peninsula 1 first)) **Kaiju counter**: always there in a Kaiju fight, right of the menu button, in the notice's green letters; stays put as health changes; the notice still runs too. (iPad1 I8) > Claude (2026-12-08): now centered between the menu button and the health row (equal room both sides, checked on a phone-sized shot).
- (2026-12-09, Mobile, Peninsula fights (Peninsula 1 first)) **Hit**: the whole screen's edges flash red for 1 s after each hit. (iPad1 I13)
- (2026-12-09, Mobile, Peninsula fights (Peninsula 1 first)) **Temporary health notice**: 1 s longer, fades over 0.5 s, then the dialogue (no squeezed, wrapped notice). (MP5 M65)
- (2026-12-09, Mobile, Device sizes, Place HUD and the iPad) **Tablets** start with the HUD at 0.6x. On a 4:3 iPad the camera can show past the Peninsula map's bottom-left corner: worth raising the tablet's Zoom in Place HUD. (Mob 3; the iPad's own checks are in the iPad section below)
- (2026-12-09, iPad, Character setup (the ability picker)) **The ability counter**: in frame, at the top left; its gap to the top about twice its gap to the left. (iPad1 I1)
- (2026-12-09, iPad, Peninsula fights, and every fight) **The HUD**: the stick, the passives and the power buttons at 70%, about half an inch lower, each as far from its side as before. The menu, health and counter unchanged. (iPad1 I2)
- (2026-12-09, iPad, The walking Lab before the trap) **The Lab picker**: your teammate speaks in the panel, with their picture and name, and says the Agent's lines. Only before the trap. (iPad1 I5)
- (2026-12-07, Desktop, Radio calls and the progress code) **The progress code** (after a Peninsula fight): "Progress code:" with the code on the line under it. (50 F)
- (2026-12-07, Mobile, Start screen) **New Game and Continue**: no hover look, only the press. (MP6 M84)
- (2026-12-07, Mobile, Start screen) **With a campaign saved**, a phone shows a full-screen Continue / New Game (not on the monitor); with none, straight on as before. (Saves)
- (2026-12-07, Mobile, Avatar select and the power picker) **Avatar select**: no bios in the Agent's panel, no hover effects. (MP6 M77)
- (2026-12-07, Mobile, Avatar select and the power picker) **Avatar select and picker**: no sparks, label changes or bios from a tap on a vat; a deselected power looks deselected (its info still shows on tap). (MP5 M60)
- (2026-12-07, Mobile, Avatar select and the power picker) **The Agent's panel** on the right, as on the picker: his picture and "Welcome, recruit. Who are you?"; a tapped one's file in it. On to the picker and Back: the panel stays, only its words change; the game beside it slides. (MP3 M37)
- (2026-12-07, Mobile, Avatar select and the power picker) **First load**: the avatars appear already in their vats, no big-then-jump. (MP4 M57)
- (2026-12-07, Mobile, Avatar select and the power picker) **The avatars, select and picker**: no underwater wobble on a phone now (the glow stays). (MP4 M54)
- (2026-12-07, Mobile, Avatar select and the power picker) **Feel**: snappier than before? (The hidden hover doodads are gone on a phone.) (MP4 M54)
- (2026-12-07, Mobile, Radio calls) **First radio call**: its first seconds smooth. (MP6 M93)
- (2026-12-07, Mobile, Finale and credits) **The unlock code**: low and large (the title 2/5 down, the code 4/5). (MP6 M91)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **Menu (npm run phone)**: the controls and dropdowns are there. (MP6 M79)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **Any fight**: the passive's smoke over its icon; charmed, your power icons and passives show "?"; the dialogue's text doesn't drop once it's typed; the camera keeps the teammate and recruits in shot. (MP3 M42, MP6 M85, M90, M86, M98)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **Fights' camera** (M38): the desktop's camera now (easing out for the enemy, leaning its way), tuned for touch; `?tune`'s bar has Fight camera: Follow / Fixed to compare, and Zoom. Smooth enough? (MP5 M38)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **The stick's backing** see-through, a light frost. (MP3 M44)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **HUD layout 5** (menu): the passives in an arc over the stick, upright. (MP3 M43)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **Spike's intro, and every dialogue panel**: the button's click sound on each tap. (MP5 M63)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **Progress code screens**: the code on its own line under its label. (MP6 M88)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **Progress code screens** (leaving the Street, and the rest): no joystick or HUD; after the Lab fight's code, no 300 ms flash of the HUD. (MP5 M62, M70)
- (2026-12-07, Mobile, On many screens (any fight, the menu, the code screens)) **The game off-center after a death** (IMG 9439-9443): the panel's close always ends now. Tell me if it happens again. (44 B2)
- (2026-12-07) Landing: **Quit's zoom back**: the zoomed-in city goes by quicker, not lingering with the title. (49.1)
- (2026-12-07) Landing: **The iris follows a box**, 3 wide by 1 high, as it opens (the box itself unseen); its perspective from the box. (49.2)
- (2026-12-07) The room and the monitor: **Screen content under the casing**: the credits, notices and flashes inside the screen's picture, never over its buttons. (48.15)
- (2026-12-07) Start screen: **After beating the game**, and with no save (Safari's data cleared too): no Continue on the start screen; the same on a phone. (MP5 M73, MP6 M92)
- (2026-12-07) Start screen: **With Continue**: the room at the top used. (49.5)
- (2026-12-07) Start screen: **New Game after KAIJU** (or any unlock code): the campaign has nothing opened by the code: the first picker's powers, the Hazmat Worker, the map's sites as a fresh game. (49.3)
- (2026-12-07) Start screen: **Host / Join**: the logo small and centered, clear of the buttons. (48.17)
- (2026-12-07) On many screens: **Power keys and HUD order**: one of each kind first (attack, defense, utility), the shortest cooldown first; then the seconds; no gaps. (48.6)
- (2026-12-04) Landing: No flash: the Peninsula never shows whole before the iris opens: it's black from the first frame, and the iris is drawn in the same frame the scene shows (47.1)
- (2026-12-04) Landing: The iris opens from the "I" in "Kaiju", not to its right (47.2)
- (2026-12-04) Landing: The iris twinkles and has perspective: each of its points pulls back and forth on its own beat as it opens (47.3, 47 F)
- (2026-12-04) Landing: The iris's dark matches the page: the screen no longer goes blacker just before the iris shows (47 F)
- (2026-12-04) Landing: The title music, "Cyber" (a new take beside Noir, and the game's default for the title now): 132 bpm in D major (47.4)
- (2026-12-04) Landing: After Quit, the helicopters and the Kaiju in the water appear where they belong, with no slide in from off the screen (47.7)
- (2026-12-04) Landing: Quit's zoom back: from the apartment: one steady pull, starting slow in the room and speeding up, no hold (47.8)
- (2026-12-04) Start screen: No ticking: as the Kaiju cascades start (47.5)
- (2026-12-04) Start screen: No screen-off sound: on Quit, or anywhere else (the monitor's switch-off is silent now, as its switch-on is) (47.6)
- (2026-12-04) Start screen: With Continue: the logo smaller and higher, clear of the four buttons (47.14)
- (2026-12-04) Start screen: Controls: is greyed out on the start screen, the avatar select and the picker (47.10)
- (2026-12-04) Start screen: Continue: goes straight to the scene you're continuing (the power picker no longer flashes on the way) (47.15)
- (2026-12-04) Start screen: Eye cursor on Settings' Lab computer: the eye over its desk and the Lab monitor's casing, the normal pointer over its screen (47.11)
- (2026-12-04) Start screen: Continue: back to the start of the section you were on, with your team, powers, recruits, terminations, fallen and temporary health (Saves)
- (2026-12-04) Start screen: Eye cursor: on the Lab computer: over the desk and the Lab monitor's casing (41)
- (2026-12-04) Start screen: Code cards: (after a code like KAIJU): as big as the game's own unlock card, never squeezed (41)
- (2026-12-04) Start screen: Entering a progress code: Settings > UNLOCK.EXE (dashes allowed): "PROGRESS RESTORED (Saves)
- (2026-12-04) Start screen: Reset: Settings > RESET.EXE asks first (Y or N), then erases it all (Saves)
- (2026-12-04) Avatar select: The Agent's label: "AGENT SMITH" (his full name), bigger, at the balloon's top right as your mock-up, a little smaller than his words so both words fit (47.9)
- (2026-12-04) Power picker: The Agent's label: "AGENT SMITH", bigger, as on the avatar select (47.9)
- (2026-12-04) On many screens: Re-centering, with no waiting rules: the monitor centers the moment nothing is beside it, unless the game knows something is coming there (a fight's HUDs after its ope (46.12)
- (2026-12-04) On many screens: (Earlier) re-centring 1 s after the side things go in walking scenes, aside during a fight's opening scene, 5 s otherwise (41)
- (2026-12-04) On many screens: Music changes with the screen: the title on the landing and the start screen (Snd)
- (2026-12-04) On many screens: The music drops under dialogue, speech balloons and radio calls (only a little: 75%, was 35%), and comes back after (Snd, 42 B11)
- (2026-12-04) On many screens: Dialogue: each speaker's blips as their line types (Guy, Girl, Punk Guy, Ghost Girl, the Mermaid, the Agent (Snd)
- (2026-12-04) On many screens: The hologram: shimmer (Snd)
- (2026-12-04) On many screens: Hologram beam: its rising line speeds up once past halfway (45.5)
- (2026-12-04) On many screens: Glitch: on the dialogue panel a third less often (desktop and touch) (45.1)
- (2026-12-04) On many screens: Names: Brett, Kate, Spike, Zora, Summer, Bob, Agent Smith (his clones: "Agent Smiths" (46.28)
- (2026-12-04) On many screens: Draw order: someone a tile behind is drawn behind (46.43)
- (2026-12-04) On many screens: Big notices: ("Defeat Ghost Girl", "Gained +1 temporary health point", objectives) fit inside the screen, centred: no more running onto the border to the right (41)
- (2026-12-04) On many screens: The arrows on buttons: a caret icon in the button's own color, not ▶ (which iPhone drew as an emoji) (44 L5)
- (2026-12-04) On many screens: Sounds: the console's Play! and Back, and the side monitor's round buttons, have their own (Snd)
- (2026-12-04) On many screens: Quit in a game: (anywhere past the start screen: the avatar select, the picker, a fight, a walk): the monitor switches off, then comes back on to its start screen (PLAY) (41)
- (2026-12-03) Landing: the iris from the logo; the Noir title theme (landing and start screen); no walking Kaiju over the zoomed city after Quit; the zoom 1.5 s shorter, no left strip, no slowdown, looked over (46.21, 46.15, Mus 17, 41, 45.4, Misc2)
- (2026-12-03) Start screen: no power-on sound; CRT and boot sounds; the Kaiju cascade; button ticks; one shared volume on the -/+; Continue / New Game after PLAY; Quit back to the landing and booting to the start screen again (46.14, Snd, Misc5, 44 V2, Saves, 41)
- (2026-12-03) Settings → Lab computer: the walking Lab's look, night behind it, no longer over the monitor's inner edge (41, 46.9)
- (2026-12-03) Avatar select: no music till the Agent shows, then his theme on through the picker and vat (kept, no own theme for them); tube, LCD and typewriter sounds; side monitor and console placed; the AGENT label top right; bios layout; focus; the picker by 1.5 s (Misc3, Snd, Mon, 46.22, 41, Mob 2)
- (2026-12-03) Power picker: the Agent's erase-and-type lines on the side monitor; bigger Play/Back; the 0/3 counter placed; the power order; lock-in, combo and Play sounds; focus and blink in sync (46 F, Mon, 46.24, 41, 45.16, Snd)
- (2026-12-03) Start screen: "Single Player" fits inside its button (Chrome); the column of buttons grows to the longest name (playtest 41)
- (2026-12-03) Mobile step 1, all checked: a phone held upright says "Turn your phone sideways to play"; in a level, no room or casing, the game fills the screen; the joystick walks in 8 directions; the three power buttons, their cooldown wedge and ready bead; health capsules and passive dots with smoke; the objective across the top every 7 s; the menu button (Resume, Controls, volume, Quit); dialogue in the right-hand panel with the scene beside it
- (2026-11-25) Landing: the walking Kaiju goes farther out on the left; no Gemini star in the zoom photos; the landing Kaiju's inner-arm lines back to the original
- (2026-11-25) Side console: Back blinks with its rings, Play lit and still; Enter presses the pulsing button
- (2026-11-25) Side monitor: the bio hidden while it switches to Stompy
- (2026-11-25) Class battle: purple hologram Kaiju, explosions and fire tiles
- (2026-11-25) Play goes straight into the match (the "Wild Kaiju have appeared!" page removed)
- (2026-11-25) "KAIJU TERMINATED" and objective notices on one line where they fit
- (2026-11-25) HUD wires: current runs to the monitor, more as you cast; HUDs stay down after a training win
- (2026-11-25) Settings → Lab computer: the desk pans at the screen's edges with the bob; a code's cards, then back to the start screen; no post-it there

## Levels and gameplay
(the Peninsula, Lab, Sewers, Aquarium, Rooftop, final fight; Kaiju, recruits, powers)
- (2026-12-10, Desktop, Training and sparring (the map's battlegrounds)) **Ghost Girl's training**: in the cutscene before it she faces down, toward you. Before her recruit fight she still faces up. (iPad1 I4)
- (2026-12-10, Desktop, On many screens) **Ragdolls without "threads"**: no strips of the sheet trailing from the fallen bodies (the arms' boxes no longer reach into the torso), every platform. (T19)
- (2026-12-10, Mobile, Lab trap) **Speed when the Agents drop in**: the HUD no longer measures the screen on every render (the worst single cost). The chase start's worst frame went from 369 to 259 ms at 4x slower. (T4)
- (2026-12-10, Mobile, Sewers) **Sewer 2's glowing parts** (phone and iPad): the six parts' glows pulse together as one, slightly softer (drawn at half size). While the player and teammate walk in, they hold at a steady half glow and pick up again when the talk starts, with no jump. They still line up on each part, and the finale's blinding light is as before. The walk in should be smoother. (T5)
- (2026-12-10, Mobile, Sewers) **Sewer 2's walk, the ripples** (phone and iPad): the water ripples (walking V's and the rings under anyone standing) no longer rebuild their drawing surface as the camera zooms, draw nothing when there are none, and draw at 1x density (lines a little softer). The walk in should no longer stutter. (T5 F)
- (2026-12-10, Mobile, Sewers) **NPC path searches, phone and iPad** (all NPCs): a walking NPC keeps its path 250 ms before searching again; a recruit fleeing an Agent keeps its way to safety 400 ms on the same tile (those searches roughly halved). Fights should look the same. (Paths)
- (2026-12-10, Mobile, Sewers) **Path searches quicker, every scene and device**: the same paths, found with less work (number keys, no copying). Nothing should look different anywhere. (Fast paths)
- (2026-12-10, Mobile, Sewers) **Crowded fights think less, phone and iPad only** (Lab trap, Lab fight, final battle): NPCs re-think every 250 ms standing (was 125) and 400 ms walking (was 250). Agents and recruits may react a touch later; tell me if the fights feel dull. (Busy think)
- (2026-12-10, Mobile, Sewers) **No pile-up after a slow frame, phone and iPad only** (same three scenes): a slow frame catches up at most two game ticks, not four or five. A struggling phone plays a moment in slight slow motion rather than jumping ahead. (Catch-up)
- (2026-12-10, Mobile, Sewers) **Agent drop, Lab fight**: looks the same; its falling frame stays decoded, and the Agent's sprite is no longer rebuilt as it starts and stops falling. If it still stutters, open the frame meter right after a drop and send the log. (Drop)
- (2026-12-10, Mobile, Sewers) **Lab trap actors, every device**: three real Agents chase only Brett and Kate. The recruits and any extra Agents are set dressing: they square off and fight only each other, the recruits can't be hurt, and the extra Agents never touch Brett or Kate (one extra Agent at most for each recruit). (Actors)
- (2026-12-10, Mobile, Sewers) **Final battle opening**: as the fight starts, 3 s of half-speed slow motion with the green "Stop Kaiju <name>!" title; the teammate's Kaiju and the recruit Kaiju cast nothing in it; your powers work (at full speed). (Opening)
- (2026-12-10, Mobile, Sewers) **Final battle balance**: the teammate's Kaiju has 20 health (yours stays 10) and casts a power every 2 s (was 1.2). The recruit Kaiju have 3 health (was 1), walk at speed 4 (was 2; the teammate's Kaiju 2, you 7) and still cast every 1.2 s: the appetizer. (Final balance)
- (2026-12-10, Mobile, Sewers) **The Kaiju flash** when the team turns: it now runs on the game's clock (a phone's stall can't eat it: full red for 1.2 s whatever happens), and the Kaiju sheets are loaded during the talk before it. (T8)
- (2026-12-10, Mobile, Lab fight) **Speed spikes**: the sounds are now pre-rendered on touch (each played as one recorded take, not built from oscillators each time), the Lab's clanks included; traffic lights draw 15 times a second. Final battle frames over 60 ms at 4x: 7 to 2. (T7)
- (2026-12-09, Desktop, Training and sparring (the map's battlegrounds)) **"Do Training" sign, clicked or tapped**: starts that battleground's training (or sparring), from anywhere in the scene; walking onto it still works; "Back to map" still goes out. Desktop and phone alike. (MP7 M101)
- (2026-12-09, Desktop, Rooftop) **Ghost Girl's ragdoll** in her recruit fight: ghostly white, all parts. (iPad1 I14)
- (2026-12-09, Desktop, Final battle and the final dialogue) **Teammates turned Kaiju**: the red flash over the turn is longer (in 0.35 s, held 1.2 s, out 1 s): the sprite swap is hidden. (iPad1 I15)
- (2026-12-09, Desktop, Final battle and the final dialogue) **Won only when every turned Kaiju is down**, the teammate and each recruit, not the teammate alone. (iPad1 I16)
- (2026-12-09, Mobile, Peninsula fights (Peninsula 1 first)) **Speed** in the Kaiju fights, and the music through any slowdown: no louder, dragging notes. (MP7 M104)
- (2026-12-09, Mobile, Map walks) **M83 (and M68), still open**: the crash on the iPhone as the night map walk to the Lab loads. No cause found yet (see the notes at the bottom). Does it still happen? (MP6 M83)
- (2026-12-09, Mobile, Aquarium) **Speed** (again): the NPCs' flee search no longer walks the whole board each time, the chase path isn't searched twice, and NPC cast sounds are spaced. (iPad1 I18)
- (2026-12-09, Mobile, Aquarium) **Aquarium fight and flood**: playable, smooth. (MP5 M67; MP7 M104: the path searches made quicker)
- (2026-12-09, Mobile, Aquarium) **The Mermaid upstairs**: "Attack the invaders, my beauties!" whole, never cut off by the top edge. (MP7 M103)
- (2026-12-09, Mobile, Lab fight) **Speed**: does it still slow? (MP6 M87; MP7 M104)
- (2026-12-09, Mobile, Final battle and the final dialogue) **Speed with many recruits.** (MP7 M104)
- (2026-12-09, Mobile, Final battle and the final dialogue) **Final battle with teammates as Kaiju**: heals go to your own side. (MP5 M71)
- (2026-12-09, Mobile, On many screens) **Ragdolls**: every fallen body whole (head, arms, legs, the right figure), in every fight and in the recruit choice's spotlight. (MP7 M102)
- (2026-12-09, iPad, Lab fight) **Speed**: the worst one. In a headless run (iPad size, CPU 4x slower) the flee search is gone from the profile and path searches were halved; the closer camera also draws less. (iPad1 I18)
- (2026-12-07, Desktop, Peninsula fights (and any fight)) **Charmed**: the charmed character's own HUD (yours or a teammate's) shows "?" for its powers and passives, and its smoke goes the same lilac. Only that HUD, no one else's. (50.7)
- (2026-12-07, Desktop, Peninsula fights (and any fight)) **A Teleport** (anyone's): no nova, the ring and sparks where it lands. An enemy's near you still slows the fight a moment. (50.3)
- (2026-12-07, Desktop, Subway) **Spike's Overgrowth**: no Healthy passive, so no +1 health when he casts it. Your hits on him land. (50.2)
- (2026-12-07, Desktop, Training and sparring) **Spike's training**: his Overgrowth has no passive here too. Sparring with a teammate is unchanged. (50.2)
- (2026-12-07, Desktop, Aquarium) **After the tanks break**: no school of fish in the narrow panes past the glass corners (the left one, by your circle, and the pink ones on the right). (50.9)
- (2026-12-07, Mobile, Peninsula fights (Peninsula 1 first)) **First Peninsula fight**: no health bars during the teammate's intro; as quick as the first playthrough was. (MP6 M78, M94)
- (2026-12-07, Mobile, Peninsula fights (Peninsula 1 first)) **First Peninsula intro**: no passive icons until the powers show. (MP5 M61)
- (2026-12-07, Mobile, Peninsula fights (Peninsula 1 first)) **Kate's "Heads-up, teammate"**: the tail on Kate. (MP3 M39)
- (2026-12-07, Mobile, Peninsula fights (Peninsula 1 first)) **Fights with several recruits** (Peninsula 4, the walk to the Lab): smoother? The teammates should act the same, just a beat slower to react when standing; with a lot going on, a few sounds may drop. (MP4 M52)
- (2026-12-07, Mobile, Street) **Street (first time through)**: the Agent, the hazmat workers: right size, standing where they should, no sheet repeating. Also Ghost Girl (Rooftop) and Spike (Subway). (MP6 M80)
- (2026-12-07, Mobile, Map walks (the walking Peninsula)) **Map walk to the Lab** (after the Peninsula fight after the Aquarium): no crash as it loads ("a problem repeatedly occurred"). Still open: tell me if it happens again, and when. (MP5 M68, MP6 M83)
- (2026-12-07, Mobile, Map walks (the walking Peninsula)) **The walking Peninsula with several recruits**: still slowing now and then? (MP3 M45)
- (2026-12-07, Mobile, Map walks (the walking Peninsula)) **The Rooftop icon**: no blue dot. (MP3 M41)
- (2026-12-07, Mobile, Map walks (the walking Peninsula)) **A site with nothing to do**: dark, outlined, not see-through. (MP3 M47)
- (2026-12-07, Mobile, Subway) **Subway**: no slowdown (with the battery above 20%). (MP6 M97)
- (2026-12-07, Mobile, Recruit choice and Terminated) **Recruit or Terminate in the game**: Recruited 3 (circuits) or Terminated 5 (drum and bass) plays once, its climax as the cards come in, ending as the screen leaves. (MP4 M59)
- (2026-12-07, Mobile, Training and sparring) **Rooftop after a fight**: the team on the left building, as when arriving from the map; no Do Training by accident. (MP5 M66)
- (2026-12-07, Mobile, Training and sparring) **Rooftop: spar and win**: you come back clear of Do Training. (MP3 M46)
- (2026-12-07, Mobile, Rooftop) **Rooftop**: Ghost Girl's screams quieter, lower, more one note, and heard every time. (MP6 M81, M82)
- (2026-12-07, Mobile, Rooftop) **Rooftop fight**: smooth at the phase changes and teleports; Ghost Girl's final form see-through in the fight. (MP5 M64)
- (2026-12-07, Mobile, Rooftop) **The Aquarium and Rooftop fights**: playable now? (They were unplayable.) The Aquarium's light rays and the Rooftop's sea are drawn without blending on a phone: they should look about the same; tell me if the rays look flat or milky. (MP3 M45)
- (2026-12-07, Mobile, Rooftop) **Ghost Girl's fight**: in her final form she's see-through and ghostly in the battle itself, not only in the decision scene. (MP4 M49)
- (2026-12-07, Mobile, Rooftop) **Rooftop**: no white-noise hiss; the city's low hum stays. (MP4 M50)
- (2026-12-07, Mobile, Rooftop) **Zora in front of the Rooftop's Kaiju head** in her scene, no flicker: the head gets its own layer on a phone, as the people have. A Safari guess, unchecked on an iPhone. (MP2 M32)
- (2026-12-07, Mobile, Aquarium) **Aquarium**: the Mermaid's "Stop!!!" heard every time. (MP6 M82)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **The objective ticker**: under the menu button, above the click labels. (MP6 M96)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **The ticker**: every 20 s here. (44 N2)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **The computer** isn't offered on touch at all; its "ESC" legend works as a tap too (back, or quit from the menu). If the music still stops on its own after the Agent's talk, tell me. (43 P20, P28)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **Lab picker**: CANCEL (red) while nothing's changed, or changed with fewer than three; CONFIRM (green) once one or more differs and three are picked. CANCEL puts the old powers back. (Mob 2)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **Lab picker, the Agent's lines**: "Choose new abilities or keep the ones you have." until a change, then "You're ready to go." (43 P22, P23)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **Lab picker**: the Agent's panel not cut off at the bottom. (43 P21)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **Color vat**: the Agent's panel wider (45%), "Choose your color."; the color square and a thick hue strip inside it between his words and the button; no title, no hex field. CANCEL until the color changes, then CONFIRM, which dunks them and goes back (the button greys out during the dunk). (Mob 2)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **The vat**: lit round its edge in soft white, set off from the dark room. (43 P24)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **Opening the color vat**: no pause as it opens (it held over a second before); smoother inside. (MP4 M54)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **The vat's shot**: about 1.2 times closer from the bottom, so about a head and a half of rope shows above them. The panel has no picture, name or words now: just the color picker, much bigger, and the button. The vat's panel is shorter. (43 P25, P21)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **After the dip**: it waits for the lab tech's line to be read before going back. (43 P26)
- (2026-12-07, Mobile, Sewers) **Sewer 2's Kaiju touch**: no joystick in the white or the black before the Lab. (MP5 M69)
- (2026-12-07, Mobile, Sewers) **Sewers 2, the Kaiju touch**: the white-out plays through with no reload; the white still fills the screen. (MP4 M51)
- (2026-12-07, Mobile, Final battle and the final dialogue) **Final dialogue**: no running in place: they turn, stand still, then it goes on (facing the camera, transforming too). (MP6 M89)
- (2026-12-07, Mobile, Final battle and the final dialogue) **Final dialogue**: Brett and Kate turn to each other on "That's the last of them", half the recruits turn inward, each one transforming or speaking a line faces down the Peninsula. (MP5 M72)
- (2026-12-07, Mobile, Final battle and the final dialogue) **The Kaiju's powers**: all ten on touch: the usual three, and the other seven as a row of smaller buttons across the top right. Is the row fine, or should they sit differently (an arc round the three, a column down the right edge)? Place HUD's "Extra powers" moves and sizes the row. (Mob 4, Mob 1)
- (2026-12-07, Mobile, Final battle and the final dialogue) **"Kaiju Terminated"**: larger, room before its button, the two centred. (MP6 M95)
- (2026-12-07) Peninsula fights: **Progress code screen** after each Peninsula fight: black, 7 s, the code for 5 s of it with 0.5 s fades; Enter skips. (48.12, 49.6)
- (2026-12-07) Street: **Progress code** after the Street (NEON, or HAZMAT with the Hazmat Worker found): the code shows on the blank screen. (Saves, 49.6)
- (2026-12-07) Map walks: **The map's sites** follow the campaign only: the Rooftop open until her training is done, whatever codes were entered. (49.3)
- (2026-12-07) Recruit choice and Terminated: **"Terminated"** never behind the unlock cards. (48.8)
- (2026-12-07) Recruit choice and Terminated: **"Hazmat Bob"** on his card (names on). (48.2)
- (2026-12-07) Recruit choice and Terminated: **Unlock notices** at the top: the code's smaller size, all of them. (48.3)
- (2026-12-07) Rooftop: **Phase ghosts' zoom**: a slight zoom in (x1.15, was x1.6). (48.11)
- (2026-12-07) Aquarium: **The flood**: the glass shatters and the water floods as each panel breaks. (48.9)
- (2026-12-07) Aquarium: **"Defeat Aquarium Worker Summer"**: the notice wraps if it must, the ticker shows all of it. (48.10)
- (2026-12-07) Aquarium: **Tank refraction** only where it belongs (not on the marked parts). (49.10)
- (2026-12-07) The walking Lab: **Tanks 1 and 2**: the left group's middle tank is 1, its right one 2. (49.8)
- (2026-12-07) Lab trap: **The recruit's and teammate's lines**: a pause, the camera in on each speaker in turn, their balloon by them. (49.11)
- (2026-12-07) Lab trap: **"That swanky Agent"** (no "Smith" in that line). (49.12)
- (2026-12-07) Final battle: **Straight from the Lab** to the team on the Peninsula: no radio call, no Kaiju; their words on the Agent gone, then the turn; "Forgive me, Brett." (48.14)
- (2026-12-07) Final battle: **The team spreads out** in the teammate's "we'll be here" line before the turn. (49.13)
- (2026-12-07) Final battle: **The player's Kaiju** says they have every power. (49.14)
- (2026-12-07) Finale and credits: **After the credits**: back to the start screen, Multiplayer unlocking (flicker, flare, NEW). (48.16)
- (2026-12-04) Peninsula 1: the radio call: No sonar and no fire siren: in radio calls (47.12)
- (2026-12-04) Peninsula 1: the radio call: The new alert: with the red light: newlocknew's glassy alert, punched up: two beeps a loop, the second an octave higher with a glint over it, a fuller low under the fi (47.13)
- (2026-12-04) Peninsula 1: the radio call: Radar options swapped: the question first (1 / Enter), "skip, straight to the mission" second (2) (45.3)
- (2026-12-04) Peninsula 1: the radio call: Radar calls: with no alarm, a fast dance version of the map's tune (46.41)
- (2026-12-04) Peninsula 1: the radio call: The radar's red light: the alert sounds with it (47.13 (42 B3)
- (2026-12-04) Peninsula 1: the radio call: Siren in play: on during the Agent's radio call with Kaiju coming (whenever the border flashes red) (Mon)
- (2026-12-04) Peninsula 1: the radio call: Siren: sound: mugwood's, looped, birdsong filtered out: the fights only now (47.12)
- (2026-12-04) Peninsula 1: the radio call: Radio static: under radio calls (Snd)
- (2026-12-04) Peninsula 1: the radio call: The East Bay's hex coastline: follows your yellow pen: down the right edge from the right bridge, bowing out, curving back in at the bottom (41)
- (2026-12-04) Peninsula 1: the radio call: The dialogue panel's opening: it waits for the monitor to slide aside, then the beam and the panel sputter on together, flickering a few times until both are fully on (42 M6)
- (2026-12-04) Peninsula 1: the radio call: The radar call's panel counts as beside the monitor (it moves aside for it) (46.12)
- (2026-12-04) Peninsula fights: Kaiju fight: music (#9), redone: your first take's tune at Punk Guy's tempo (152) with his drums and bass, a stomp in the fills (Mus 9, Snd)
- (2026-12-04) Peninsula fights: No fire siren in the fights: either (2026-12-03): it's gone from the whole game now (47 F; was 42 B2, Mon)
- (2026-12-04) Peninsula fights: HUDs, no electricity: the blue anti-grav glow and its arcs are gone (the likely slowdown) (47.16)
- (2026-12-04) Peninsula fights: HUD drones: jets in and out, a jostle when hit, the malfunction once low, the fall and fireball when one dies (Snd)
- (2026-12-04) Peninsula fights: The HUDs further right, near the frame's edge (Mon)
- (2026-12-04) Peninsula fights: HUD lighting: a thin green edge (upper left) and purple (lower right) (Mon)
- (2026-12-04) Peninsula fights: HUDs: don't shift with the apartment's look-about (placed in the scene's own pixels now) (42 B5)
- (2026-12-04) Peninsula fights: The ticker glows from inside (an LED ring at its edge) when the Kaiju count goes up (46.35)
- (2026-12-04) Peninsula fights: Kaiju roars: 8 clips, random (46.26)
- (2026-12-04) Peninsula fights: Kaiju roars: once each, the first time a Kaiju is on your screen, 2 tiles into the shot (was: as it stepped onto the Peninsula, on screen or not) (46.34)
- (2026-12-04) Peninsula fights: (Earlier) a long, throaty roar as a Kaiju from the sea steps onto the Peninsula (42 M9)
- (2026-12-04) Peninsula fights: Kaiju death: 3 crops of the gut rip, random, in place of the made sound (at /sounds too) (46.27)
- (2026-12-04) Peninsula fights: Fight sounds: each power's cast (yours loudest), hits, KOs and ragdolls, your footsteps, Kaiju stomps, the last blow's slow-motion boom, the win and lose stings, the r (Snd)
- (2026-12-04) Peninsula fights: Passives: silent everywhere (the cast and the passive sounded together) (Misc3)
- (2026-12-04) Peninsula fights: Discharge: a mad scientist's Tesla coil now, in all three styles: a snap, a fluttering buzz, a Jacob's-ladder whine climbing, and bursts of sharp crackle with little f (43 P4)
- (2026-12-04) Peninsula fights: Tiles: fire, water, electric and ghost tiles add their loops, louder the more tiles have them (Snd)
- (2026-12-04) Peninsula fights: The Peninsula's city: sound (Snd)
- (2026-12-04) Peninsula fights: Peninsula camera: leans toward the nearest Kaiju, on the land or still in the water (45.13)
- (2026-12-04) Peninsula fights: The team in the shot: the camera eases out a little for the teammate and recruits (no further than 80% of the usual zoom) and slides to take them in (43 P1)
- (2026-12-04) Peninsula fights: Smoother camera: when it would jerk about (its pan and zoom changing fast over a short while), it steadies: on the player, at 85% of the usual zoom, until it's been ca (45.20)
- (2026-12-04) Peninsula fights: Your own Teleport's portals: no longer pull the camera in close (42 B10, 45.8)
- (2026-12-04) Peninsula fights: The teleport nova shows for your own Teleport (and your team's), squashed flat at the feet (46.2)
- (2026-12-04) Peninsula fights: Allies' teleports: they land at least 3 tiles from you where they can, and don't teleport while within 2 tiles of you unless they're in danger, so their portals aren't (46 F)
- (2026-12-04) Peninsula fights: Plain Kaiju never take Teleport portals (39/40)
- (2026-12-04) Peninsula fights: Respawned Kaiju show no Spurned icon (39/40)
- (2026-12-04) Peninsula fights: With take-over on, the Hazmat Worker, last one standing, is played on as, with Wildfire as a 4th power on his HUD (46.3, 46.46)
- (2026-12-04) Peninsula fights: A Peninsula fight's music: plays on under its win screen and its retry screen (42 B12)
- (2026-12-04) Street: Sleazy Agent: theme (#1) on the Street walk (Mus 1)
- (2026-12-04) Street: The teammate's: theme (#5) at the greeting on the Street (Mus 5)
- (2026-12-04) Street: The Street's sound: a steady traffic hum now (the cars' whoosh gone, as you chose), and the Agent's call (43 P16, Snd)
- (2026-12-04) Street: Hazmat Worker's portrait: in the dialogue panel: rebuilt from your fix ([marked](images/hazmat-portrait-armpits.png), [your fix](images/hazmat-portrait-armpits-FIX.png (46.19)
- (2026-12-04) Street: Draw order: someone a tile behind is drawn behind (the Hazmat Worker over Guy) (46.43)
- (2026-12-04) Street: Exit cards clickable: a click takes you out (the doors' signs, "Go To Peninsula", "Back to map", "Escape!", once open) (45.9)
- (2026-12-04) Map walks: Peninsula map: theme (#14) walking the map between areas (Mus 14)
- (2026-12-04) Map walks: Walking Peninsula in daytime, every map walk but the last (before the Lab): the sea blue (the bays lighter), the land brighter, the city pale, the roads pale grey, t (42 M1)
- (2026-12-04) Map walks: Daytime map: the ground is darker, and the woods' blue edges are green (46.11)
- (2026-12-04) Map walks: Daytime map: the sun's ball blends into its glint (no hard edge), and is centered (45.7)
- (2026-12-04) Map walks: The daytime map's sun: no crescent any more (43 P18)
- (2026-12-04) Map walks: The walking Peninsula's siren: is gone: the city's loop is just its hum now (42 B1)
- (2026-12-04) Map walks: Map sites with nothing to do: are dark at half opacity (46.18)
- (2026-12-04) Map walks: The map walk's battlegrounds: one shows only while there's something to do there: the recruit's training (recruited, along, not fallen, power still closed), or sparrin (42 B13)
- (2026-12-04) Map walks: The teammate's "Heads-up" bubble: flips on the map's right half as every other bubble does, no longer running past the edge (44 B1)
- (2026-12-04) Map walks: The teammate's "Heads-up" balloon: points at the player: placed from where she actually stands now (MP1 M8)
- (2026-12-04) Map walks: The teammate's arrival bubble: on the Peninsula: checked in a simulated arrival, it sits right over the teammate (x 248 of the 450-wide map, a little above them), and (42 also)
- (2026-12-04) Map walks: The monitor re-centers: in walking scenes the moment nothing is beside it (46.12)
- (2026-12-04) Map walks: A new objective's title blinks: as it lands (46.25, 46.35)
- (2026-12-04) Subway: Punk Guy: theme (#2) on the Subway walk and at his intro (Mus 2)
- (2026-12-04) Subway: Subway battle: theme (#6) from the moment the Kaiju part is touched (Mus 6, Snd)
- (2026-12-04) Subway: Battle music: starts once the touch transition is fully over (46.30)
- (2026-12-04) Subway: Sounds: the bell, train, brakes and doors, and its echo on every sound (Snd)
- (2026-12-04) Subway: Crossing bell: a metal "ding ding ding", same timing (made in code from the recording's pitches) (46.31)
- (2026-12-04) Subway: After the Punk touches the eye, the shot is centred on him where he ends up (41)
- (2026-12-04) Subway: Punk Guy: teleports every 16 s in his fight (was 8) (46.1)
- (2026-12-04) Subway: Punk Guy's portal: while his own portal is open, its two ends and the 8 tiles round each push him off (46 F)
- (2026-12-04) Subway: Portals: stay open 8 s (was 6) (46 F)
- (2026-12-04) Subway: NPCs and their own portals: an NPC who teleports can't go through the portal it opened for 2 s (42 also)
- (2026-12-04) Subway: An enemy teleporting: a nova burst where they land (squashed flat at the feet) (45.17, 46.2)
- (2026-12-04) Subway: No more pull-ins at Teleport portals: (the "steering" one (45.8)
- (2026-12-04) Subway: The teammate brings Teleport when you didn't pick it (in place of their third power) (41)
- (2026-12-04) Subway: With a train in, a teammate on a different platform from the Punk teleports over when their Teleport is ready: beside you if you're on his platform, else near him (41)
- (2026-12-04) Subway: Teammate and recruit range: (one-opponent fights): allies keep to your section (platform, roof or floor) and within a radius of you: everything on your screen while th (41)
- (2026-12-04) Subway: Fire on the Punk: the first hit on him shows its "-1" and shake (hits on his Overgrowth bonus health show now) (41)
- (2026-12-04) Subway: Every fight's music: plays on under its win and retry screens (42 also)
- (2026-12-04) Recruit choice and Terminated: The recruit's theme again at the recruit choice (Punk Guy's #2, Ghost Girl's #3, the Mermaid's #4) (Mus 2–4, Snd)
- (2026-12-04) Recruit choice and Terminated: Tile statuses cleared: before each choice scene (the tiles' drawing told, and the field cleared twice more over the next 1.5 s) (45.12)
- (2026-12-04) Recruit choice and Terminated: The first time the teammate says "There's no crew to grow...", if the Hazmat Worker is your only recruit, they add "...And Bob, of course..." and he answers "No offens (46.42)
- (2026-12-04) Recruit choice and Terminated: After a choice: (Recruit / Terminate): the panel goes and the monitor re-centers straight away (45.11, 46.10)
- (2026-12-04) Recruit choice and Terminated: Terminated: from 1.5 s, the whole screen fades to black by 5 s (46.32)
- (2026-12-04) Recruit choice and Terminated: The recruits' join line flips on the screen's right half, as the other bubbles do (44 B1)
- (2026-12-04) Recruit choice and Terminated: Recruit battle's end cards ("Punk Guy recruited!", "Rapid Transit Station unlocked"): lower, still at the right (41)
- (2026-12-04) Recruit choice and Terminated: Unlock cards: at the bottom right (the Subway's too) (42 M4, 46.6)
- (2026-12-04) Recruit choice and Terminated: Unlock cards at the right, unless they'd cover "Back to map" (39/40, 42 M4)
- (2026-12-04) Recruit choice and Terminated: Progress code, over the recruit's cards: Subway `MOHAWK` (recruited) or `THORN` (terminated) (Saves)
- (2026-12-04) Training and sparring: Training and sparring: music: the area's battle theme, lighter (fewer parts) (Mus 13)
- (2026-12-04) Training and sparring: The teammate: theme (#5) at sparring (Mus 5)
- (2026-12-04) Training and sparring: Teammate training: can't cost your temporary health (`SPARRING.isPointsKept`, on) (46.37)
- (2026-12-04) Training and sparring: After a recruit's training: (not sparring): once the recruit's word and the teammate's are said, straight back to the walking Peninsula (42 M5)
- (2026-12-04) Training and sparring: Unlock cards higher: the Mermaid's power after her sparring match (45.2)
- (2026-12-04) Training and sparring: Allies keep to your section and within the shrinking radius of you, as in the recruit fights (41's range rule) (41)
- (2026-12-04) Rooftop: Ghost Girl: theme (#3) on the Rooftop walk and her intro: the new synthwave take at 100 bpm (Mus 3, 42 M7)
- (2026-12-04) Rooftop: Rooftop battle: theme (#7), from the touch (Mus 7, Snd)
- (2026-12-04) Rooftop: Battle music: starts once the touch transition is fully over (46.30)
- (2026-12-04) Rooftop: The Rooftop's wind: a thin, high wind with a faint whistle, and the city's hum far below (it had sounded like waves) (42 B4, Snd)
- (2026-12-04) Rooftop: Ghost Girl's screams: the recording's first for her first teleport, its second for the next (46.39)
- (2026-12-04) Rooftop: Her scream also plays the "turn change" tone (Snd)
- (2026-12-04) Rooftop: Rooftop sea: surf rolls in and breaks along the beach, the far waves twinkle, and the wind's drift stays over both (46.16)
- (2026-12-04) Rooftop: The far-off sea in the background picture moves (walking and the fight): drifting light, glints (45.18)
- (2026-12-04) Rooftop: The teammate always brings Dispel (46.38)
- (2026-12-04) Rooftop: The close-up on an incoming ghost keeps the ghost in the shot (46.13)
- (2026-12-04) Rooftop: Ghosts after the player (Haunt's, the ring's): the same tight, quick zoom as the sea creatures (41)
- (2026-12-04) Rooftop: An enemy teleporting: a nova where she lands (45.17)
- (2026-12-04) Rooftop: Ghost phase: it ends as soon as you step onto her roof (the left building) from the graveyard roof (46 F)
- (2026-12-04) Rooftop: Allies keep to your roof and within the shrinking radius of you (41's range rule) (41)
- (2026-12-04) Rooftop: Unlock cards higher: Ghost Girl's power (45.2, 42 M4)
- (2026-12-04) Rooftop: Progress code, over the cards: `ECTO` (recruited) or `WRAITH` (terminated) (Saves)
- (2026-12-04) Aquarium: The Mermaid: theme (#4) on the Aquarium walk and her intro: 100 bpm, her tune struck in short eighths on a plucky saw over rolling sixteenths and arps, four on the floor (Mus 4, 42 M8)
- (2026-12-04) Aquarium: Aquarium battle: theme (#8), from the touch (Mus 8, Snd)
- (2026-12-04) Aquarium: Battle music: starts once the touch transition is fully over (46.30)
- (2026-12-04) Aquarium: Sounds: the hum, the glass crack, "Stop!!!", the shatter, the flood, sea creatures, the Mermaid's heal (Snd)
- (2026-12-04) Aquarium: Aquarium Worker's scream: AlbertTrepat's, for "Stop!!!" (46.40)
- (2026-12-04) Aquarium: The tanks' animation is gone (46.17)
- (2026-12-04) Aquarium: (Earlier) the tanks moved, more strongly than the character select's: bubbles in the tanks till the glass shatters (45.19)
- (2026-12-04) Aquarium: The Mermaid's touch: her scoot to the tank ends just behind the tank's front glass (her head and shoulders above it), and she turns to face into the tank, reaching in (42 M10)
- (2026-12-04) Aquarium: Her fight: her powers are Charm, Dispel and Ice (no Teleport) (46 F)
- (2026-12-04) Aquarium: The flood: it ends as soon as you go up to the top floor (the water stops and clears, and she comes back down and can be hurt) (46 F)
- (2026-12-04) Aquarium: Up on the walkway or the middle stairs, the ground floor's stairs never pull the camera (46.44, 45.8, 39/40)
- (2026-12-04) Aquarium: The camera looks toward portals and stairs within 5 tiles, with the close zoom (39/40)
- (2026-12-04) Aquarium: Allies keep to your floor and within the shrinking radius of you (41's range rule) (41)
- (2026-12-04) Aquarium: Aquarium Worker portraits: no white between her arms and body (39/40)
- (2026-12-04) Aquarium: Charmed on the stairs: tell Claude which stairs and what was happening if it happens again (39/40)
- (2026-12-04) Aquarium: The choice's ripples: each one standing in the water sends a soft ring out from under their feet every 3 to 5 s, each on their own beat, wider, slower and fainter than (42 M11)
- (2026-12-04) Aquarium: Unlock cards: at the bottom right (the Aquarium choice's place) (42 M4)
- (2026-12-04) Aquarium: Progress code, over the cards: `MER` (recruited) or `CHARM` (terminated) (Saves)
- (2026-12-04) The walking Lab: The Lab: theme (#15) walking (Mus 15, 42 M2)
- (2026-12-04) The walking Lab: Sounds: Lab machines and the vat's bubbling (Snd)
- (2026-12-04) The walking Lab: Check Computer: hidden until the Agent's nervous line (45.6)
- (2026-12-04) The walking Lab: The Agent's computer: no post-it (the password stays as the easter egg) (41)
- (2026-12-04) The walking Lab: Night: behind the Lab computer before the trap (41)
- (2026-12-04) The walking Lab: Eye cursor: on the Lab computer: over the desk and the Lab monitor's casing (41)
- (2026-12-04) The walking Lab: The Lab computer no longer covers the monitor's inner edge (46.9)
- (2026-12-04) The walking Lab: The Agent's ASCII art: the files are .TXT, shown with TYPE (DOS's command for showing a text file), each signed `-A (41)
- (2026-12-04) The walking Lab: Hazmat Worker's portrait: on the Lab computer's files: clear armpits, hands and background (46.19)
- (2026-12-04) The walking Lab: The Lab's power picker: (from the tanks) plays the walking Lab's music, not the Agent's (42 B14)
- (2026-12-04) The walking Lab: Stompy's: chirp, poop, happy and sad on the Lab picker's side monitor (Snd)
- (2026-12-04) The walking Lab: Mousing over the side monitor and console doesn't pan the room on the Lab picker or the vat (Misc1)
- (2026-12-04) The walking Lab: Color vat: Dunk as big as Play, "Back to Lab" small on two lines (Mon)
- (2026-12-04) The walking Lab: Back to Lab, on its own after the dunk, is centered in the console (46.8)
- (2026-12-04) The walking Lab: "Pick Your Color" bigger (3.5, was 2.9) and higher (41)
- (2026-12-04) The walking Lab: Vat voices: the scream as the feet touch the fluid (higher for Girl), then a random short or long "wow" from the Lab Tech once they're up and the scream is over (Mon, Snd)
- (2026-12-04) Lab trap: The Agent's: theme for the showdown talk (#1's sting as he shows) (Mus 1, Snd)
- (2026-12-04) Lab trap: Lab escape: theme (#11) once the Agents fight or chase (Mus 11, Snd)
- (2026-12-04) Lab trap: Sounds: the trap clang, the escape siren (Snd)
- (2026-12-04) Lab trap: Pause in the Agent's trap: once his talk is done (not multiplayer) (45.10)
- (2026-12-04) Lab trap: Exit cards clickable: "Escape!" once open (45.9)
- (2026-12-04) Sewers: The Sewers: theme (#16), dark, dripping and low, swelling as you near the glowing door (Mus 16)
- (2026-12-04) Sewers: Sounds: drips (with echo) and the door's glow (Snd)
- (2026-12-04) Sewers: Sewer 1 with 0 recruits and with 1 recruit (39/40)
- (2026-12-04) Sewers: Sewer 2: wake trails behind walkers and ripples under those standing, as the flooded Aquarium's (45.14)
- (2026-12-04) Lab fight: Lab fight music: is already up when he shouts "Agents, assemble!!", and stays (no scene, such as the teammate's transformation, brings his theme back) (46.45, 42 B7)
- (2026-12-04) Lab fight: Recruits on the catwalk: the team's NPCs go up only while you're up there (42 B8)
- (2026-12-04) Lab fight: The vat-dip scream (Snd)
- (2026-12-04) Final battle: Progress code: as the final battle begins: `CLONE` (Saves)
- (2026-12-04) Final battle: Music: the Kaiju fight, the teammate's slow take as they turn (#5), then the final battle (#10, built on the teammate's theme) (Mus 5, Mus 10, Snd)
- (2026-12-04) Final battle: Tile statuses cleared: before the teammate's turn (45.12)
- (2026-12-04) Final battle: The teammate's Kaiju: goes for your Kaiju (it stood still, aiming at your hidden body) (42 B9)
- (2026-12-04) Final battle: The teammate turned Kaiju doesn't get stuck at your Teleport link (39/40)
- (2026-12-04) Final battle: Lose, then Retry: it starts at the turn spots (39/40)
- (2026-12-04) Final battle: Recruits turn, and "You destroyed the city!" shows (39/40)
- (2026-11-25) Walking Lab: no pause (greyed, Esc does nothing); the Lab computer's desk pans and bobs; behind it the day Peninsula, the mug and steam; VACATION shows "1 of 4"
- (2026-11-25) Colour vat: the avatar hangs fully in view, the cable above its head
- (2026-11-25) Radar call: the right bridge's outline runs out of the top-right corner (the bay outline follows in playtest 41)
- (2026-11-25) Peninsula: the right bridge runs off the screen in the zoomed-out shots, no seam; one recruit says "I'll hold them off!"
- (2026-11-25) Sewers: no pan-out before "What's that glow?"; the glow lights on that line

## Story and dialogue
- (2026-12-09, Desktop, Finale and credits) **The credits** (final pass): fonts now credited (Early GameBoy by LDEJRuff, CC BY-SA 3.0; Green Fuz by Ray Larabie; Metro by Alexey Maslov and Jovanny Lemonad), the sea icons' authors (Lorc and Delapouite), music and sound design, and the libraries. The roll is longer (34 s) to keep the same reading speed. (Credits)
- (2026-12-09, Desktop, Finale and credits) **The unlock code**: on one line as before, a little lower, off the monitor's top border. (50.4)
- (2026-12-04) Finale and credits: "Unlock code: KAIJU" at the top centre, and lower than it was (39/40, 46.20)
- (2026-12-04) Finale and credits: Game beaten: the campaign's cleared (no Continue), what's opened is kept, KAIJU as before (Saves)
- (2026-12-04) Finale and credits: Credits: play the medley of the character themes (#19) (Mus 19, Mus 5, Snd)
- (2026-12-04) Finale and credits: Credits: (and the README): the three vat-voice sounds credited (Mon)

## Multiplayer
- (2026-12-07) Multiplayer: **Color vat**: Dunk as big as Play, "Back to Lab" small on two lines. (Mon)
- (2026-12-04) Multiplayer: The level screen: two rows of three, each card the same height (42 also)

## Tools
(dev tools: the apartment mock-up, the icon tool, the dialogue viewer, the tile editor)
- (2026-12-10, Mobile, Sewers) **Frame meter** (phone and iPad, npm run phone build only, not the live site): a small "fps · slow" badge at the bottom middle; tap it for the log of slow frames (over 50 ms) with the scene, step and where the time went; Copy, or select the text, or screenshot it. Play the Lab trap and the final battle with it and send the log. (Meter)
- (2026-12-04) Dev tools: /music: listen to each theme (MEDIUM 5)
- (2026-12-04) Dev tools: /music: each theme loops (Snd)
- (2026-12-04) Dev tools: More synth and staccato: the staccato lead and arps on the teammate, the Peninsula map, the Rooftop battle, the final battle and the menu theme (42 M8)
- (2026-12-04) Dev tools: /sounds, three styles: each sound has three buttons (8-bit, Synthwave, Realistic) and a "Use" choice, which the game plays (42 M3)
- (2026-12-04) Dev tools: Sound (dev) panel, bottom left on every game screen (hidden with the other dev options, F2 (Snd)
- (2026-12-04) Dev tools: In the panel: the theme playing now, with Approve / Redo / Cut and a note (Snd)
- (2026-12-04) Dev tools: Volumes per scene: (the panel's "Volumes here"): every sound heard in this scene, a row each: a slider 0 to 2 (1 as reviewed), saved for this scene and heard at once (Snd)
- (2026-12-04) Dev tools: "Character names": in the dev options turns the names on or off (46.28)
- (2026-12-04) Dev tools: One save: a single `kaiju-save` entry: the volume, what's opened for Multiplayer (characters, battlegrounds, powers) and Multiplayer itself, and the campaign for Conti (Saves)
- (2026-12-04) Dev tools: The tools list: at the top of this file: tell me if I've left one out (42 M12)

## Music and sound
(the themes, the sound effects and their review)
- (2026-12-10, Desktop, Training and sparring (the map's battlegrounds)) **Spike's training music** starts the moment the training opens (you and Spike in the station together), not after his balloon, and not during the talk before you pick training. (T20)
- (2026-12-09, Desktop, The recruit choice) **The choice's music**: each choice plays one of three tracks at random (Recruited 3, 5, 7; Terminated 3, 4, 5), never the same one twice in a playthrough; New Game makes all of them available again. (iPad1 I9)
- (2026-12-07, Desktop, Subway) **After the fight**: his fight music plays on through his talk and the recruit choice. Silent before the fight, as now. (50.8)
- (2026-12-07, Mobile, Recruit choice and Terminated) **Recruit or Terminate** (any recruit): the new music comes in with RECRUITED or TERMINATED. Terminated's riff lands about 11 s in, by when the cards may already be up. Listen to both whole at /music (Screens): Approve, Redo (with a note) or Cut. (MP3 M48)
- (2026-12-07, Mobile, Recruit choice and Terminated) **/music, Screens**: Terminated 2 (guitar solo) and Recruited 2 (trance): Approve, Redo (with a note) or Cut; the game plays take 1 until you pick. (MP4 M55)
- (2026-12-07, Mobile, The walking Lab (the computer, the Lab picker, the color vat)) **The walking Lab crash** (music stops, tiles blink out, Safari reloads the page): walk around the Lab for a few minutes. The glowing tank outlines should look as before. Most likely it was the phone running out of graphics memory, which is now much lower here. If it still happens, note how long you'd been in the Lab. (MP3 M40, 45.21)
- (2026-12-07) 48.7 (Jamie's note to self): the screams of the Mermaid, Ghost Girl and the dunkers: quieter.
- (2026-12-07) Peninsula fights: **The win sound** goes on into a fanfare, "buhh buhh buh-buhhh!". (48.1)
- (2026-12-07) The walking Lab: **Kate's dunk scream** higher (5 takes at /sounds, Take 1 in the game). (48.5)
- (2026-12-07) Lab fight: **The music** stays on the battle theme (no Agent sting at each drop). (48.13)
- (2026-12-07) /music, Screens: the 11-second Recruited and Terminated takes reviewed; picks Recruited 3 (circuits) and Terminated 5 (drum and bass), in the game (MP4 M59)
- (2026-12-04) Every theme and sound has Jamie's verdict: the "one world" music plan (shared tape sound, Kaiju fight, credits, teammate, final battle, Lab escape, Mermaid, Aquarium battle) and the title's mixer, roar clips and new lead
- (2026-12-04) 1. The shared tape sound: on every theme: played back off one worn tape (a slow wobble, gentle saturation, the top rolled off, a little low warmth, a faint hiss)
- (2026-12-04) 2. Kaiju fight, funkier with DJ scratches: (approved by Jamie 2026-12-03) (Jamie's redo note: "add dj scratches and make it funkier"): 112 bpm with a light swing, a D
- (2026-12-04) 3. Credits, the climax: Update (Jamie, 2026-12-03): the trumpet and the guitar solo taken out, "the track sounds fine without them"
- (2026-12-04) 4. The teammate, a new tune: (approved by Jamie 2026-12-03: "reminds me of an 80's/90's anime… nostalgia-vibes") (Jamie's redo: "a complete re-do… given the references
- (2026-12-04) 4b. The teammate's final turn, riffed from the new tune: (Jamie: "the same techniques/effects" as the old slow take): the new tune slowed to 64 and in D minor (the Kai
- (2026-12-04) 5. Final battle: the horn builds and breaks: (approved by Jamie 2026-12-04 at 150 bpm: "It's perfect") Update (Jamie, 2026-12-04: the fight is quick and chaotic, "make
- (2026-12-04) 6. Lab escape, fuller and more serious: (Jamie: "I like the melody and tone, but… different instruments that feel fuller and more serious? this feels like 2D mario"):
- (2026-12-04) 7. The Mermaid, a saloon piano: (approved by Jamie 2026-12-04: "wonderful!") (Jamie: "Club Baroness" from Phantom Dust, "a piano inside a saloon", an old western saloo
- (2026-12-04) 8-takes. All the Aquarium battle's takes, side by side: (Jamie, 2026-12-04: "share all of these attempts… so i can listen to all of them? I think we're getting farther
- (2026-12-04) 8-take5. Saloon showdown 2: (Jamie, 2026-12-04: take 1 made "more 'honky tonky'… more loose and wilder", with the reference's staccato
- (2026-12-04) The Kaiju's death: crackling fire, five to choose from: (Jamie, 2026-12-04, its /sounds note: "can you make it like crackling fire
- (2026-12-04) The Kaiju's death: five more, short and with no drips: (Jamie, 2026-12-04: "i like 3 and 5… but both have drips… the kaiju exploding outward from his own internal fire
- (2026-12-04) The Kaiju's death: fire 9 in the game, 7 / 8 / 9 switchable: (Jamie, 2026-12-04: "i like 7,8,9, but let's go with 9 for now
- (2026-12-04) Class sting cut: (Jamie, 2026-12-04: "yes, remove"): picking a third power plays the lock-in and the combo's ding only
- (2026-12-04) The tests that failed at random, fixed: (Jamie, 2026-12-04: "yes please"): the long matches ran past 5 s with every file at once (now 30 s for all)
- (2026-12-04) Batch 2026-12-04 (Jamie), to check in play
- (2026-12-04) Kaiju roar and siren: pick and edit at /sounds: (Jamie, 2026-12-04: "the current kaiju siren isn't quite right nor is the kaiju roar… add the clips to the tool… select
- (2026-12-04) 8-chosen. The Aquarium battle is Saloon showdown 1: (Jamie, 2026-12-04, of all the takes: "let's just go with the first one, both the regular and the tense"): the game
- (2026-12-04) 8. Aquarium battle, riffed from the Mermaid: Update 3 (Jamie, 2026-12-04: "still… too computer-y, especially with the rising piano notes that almost sound like rising
- (2026-12-04) Listen with the mixer and send the "To tell Claude" line
- (2026-12-04) Roar clips: hear them at /music (the title, Cyber): radio at bar 3, tape clip at bar 7, slowed under bars 9 to 10, doubled at bar 11, reverse into the big roar at 13,
- (2026-12-04) The new lead: the tune an octave down on the treated tone

## Docs, release and process
(README, video, credits, cleanup)
- (2026-12-13) **Report Issue setup**: switched to Netlify Forms (no third-party service or keys; ff2edf0, master); Jamie turned on form detection and the form's email notification in Netlify.
- (2026-12-13) **Fable pattern review**: Kaiju City and SpellCraft compared (tooling, file sizes, fix rates, workflow), and Kaiju City scanned for bugs (including a lint pass). Findings in `Documents/Code/game-patterns.md` (section 5's day-one setup, section 9 on working together, two new lessons). Fixed: the avatar select's hover listeners piling up (`src/Utils/utils.jsx`); Jamie's /music notes left out of the build (`vite.config.ts`). Added: `CHANGELOG.md`, built from the git history. Found, not fixed: see the changelog's Known issues.
- (2026-12-13) **Workflow doc**: `Documents/Code/game-patterns.md` rewritten as a living doc of Jamie's workflow and preferences with Claude (the playtest loop, the tracking files, his rules, how to report, taste, engineering habits), with the cqw, valtio and performance lessons from SpellCraft and Kaiju City.
- (2026-12-13) **Dev tool cleanup**: every tool kept (Jamie: none removed, as they don't add to the built game). The built game checked: the tools' code isn't in it; the landing tuner (`?tune`) and press-key panel (`?press=mix`) now dev only, so left out; the apartment mock-up's and icon tool's pictures (14 MB) taken out of each build (vite.config.ts). Notes on the tools the README doesn't cover: `scripts/README.md`, `src/Components/README.md`, `src/Game/ReactComponents/README.md`. Removed, unused by the game: `balance-results/` (the November balance sweeps), `REFACTOR_withJavascriptClasses.md`, `public/Background_Wires.png`, `Day_Cloud.png`, `Night_Cloud.png`, `levels/lab-outline-avatars.png`, `models/npc.json` (the training run's notes).
- (2026-12-13) **Controls card inside the screen** (Jamie's playtest: it sat over the monitor): now in the main monitor's screen, under its casing, glass and knob.
- (2026-12-13) **Controls info modal** (the controls card): built on feature/controls-card from Jamie's 4 pictures; desktop only; the 10-power pictures cover all ten power keys (49.15). Taken off the backlog by Jamie (2026-12-13); its checks stay in the Review checklist (`Ctl`).
- (2026-12-12) **README: the phone trailer** linked next to the desktop one at the top (https://www.youtube.com/shorts/8T-mWBqT-FM, 1:02, vertical; a YouTube Short).
- (2026-12-12) **README: the desktop trailer** linked at the top (https://youtu.be/XGx5dFL_vUk, 1:02), with a hidden line ready for the phone trailer (the phone trailer's link stays on the backlog).
- (2026-12-11) **Before/after video**: make the before-AI / after-AI video and upload it to YouTube.
  - [x] First cut (2026-12-08): `C:\Users\jamie\Videos\kaiju-city-before-after-ai.mp4`, 23 s, 1920x1080, silent. "Before AI" (lower left): the `before-claude` tag (2026-08-15), New Game, Ice/Fire/Lightning, the first fight, 9 s. "After AI": today's master, a Peninsula fight with the whole team, 14 s. Both recorded headless with random moves and powers.
  - [x] Second cut (2026-12-08): `C:\Users\jamie\Videos\kaiju-city-me-solo-vs-me-plus-claude-code.mp4`, 2:01, 1920x1080, silent. Top left "Me, solo" / "Me + Claude Code"; bottom "<feature> — Desktop/Mobile" (Jamie approved the captions). Before: master before the Claude work (tag `before-claude-master`, 2f0d0ee): splash, title, ability picker, pre-battle intro, Peninsula fight. After: landing, apartment, monitor boot, character and power select, Peninsula, Street, map, Subway (with the Recruit/Terminate choice), Rooftop ring, Aquarium flood, Lab, Sewers, Lab fight, final battle, phone touch HUD, and a live two-player match.
  - [x] Jamie: watch the second cut; say if it should be shorter for LinkedIn, and whether to add music.
  - [x] Third cut (2026-12-11): `C:\Users\jamie\Videos\kaiju-city-before-after-claude-code.mp4`, 2:31, 1920x1080, with music. Before (39 s, the title theme): Jamie's 2026-12-10 recording, gameplay at 2x, menus at 1x. After (1:45, the credits' cyber take, cut to its bars; the lift on the Subway trains): Jamie's 2026-12-09 playthrough from his WANTS list, mobile and a P1/P2 multiplayer split screen recorded headless, ending on the landing roar. Jamie: watch it and send notes (timestamps from the video).
  - [x] Jamie uploads it to YouTube (and LinkedIn); then link it in the README. (2026-12-11: https://youtu.be/0g7wBV7FJL8, linked at the top of the README and in Before AI, after AI)
- (2026-12-11) **README desktop/phone labels** (Jamie, 2026-12-11): done 2026-12-11: labelled copies `docs/readme/compare-desktop-labeled.jpg` and `compare-phone-labeled.jpg` (the game's pixel font in yellow, bottom left; the originals kept), the README points at them.
- (2026-12-10, Desktop, Whole lists and the live site) **Desktop playtest 50** (2026-12-07): built and nearly all checked; the last few are below, tagged `50.n` and `50 F`. (50)
- (2026-12-10, Desktop, Whole lists and the live site) **iPad playtest 1's shared checks** (2026-12-07, I1-I18, 70c2d74): the all-platform ones below, tagged `iPad1`; the touch ones under Mobile, the iPad's own under iPad. (iPad1)
- (2026-12-10, Desktop, Whole lists and the live site) **The live site**: https://kaiju-city.netlify.app/ opens the game; the README links it with the icon by the title (master 1459a22); direct visits to `/game` and join links work (`public/_redirects`, master 13b9a2f). (Live)
- (2026-12-10, Mobile, Whole lists and open issues) **The iPad and phone playthroughs of 2026-12-09** (T1-T20): built 2026-12-10 (7c32fa0, T10 1654d6b, T5 after); your list is in the notes at the bottom. The touch items are below, the all-platform ones under Desktop, the iPad's own under iPad. (T1)
- (2026-12-10) **README screenshots** (Jamie, 2026-12-07, from the README's "TO CLAUDE" notes; the two text questions are answered and fixed): Taken off the backlog by Jamie (2026-12-10).
  - [x] Landing (done 2026-12-07: Jamie's own shot used; the five takes removed): retake later, with the Kaiju roaring; no intro sparks on the logo and no receding pin-hole at the bottom edge; mind the walking Kaiju's place in the logo. Several takes for Jamie to choose from.
    > Claude (2026-12-07): five takes in `docs/readme/landing-options/` (landing-take-1 to 5: the walking Kaiju over "KA", over "IJ", over "JU", beside the K, left of it). The README uses take 2 for now; tell me which you want and I'll swap it and delete the rest.
  - [x] Power picker: hover "Wildfire" so the side screen shows its active and passive info, not the Agent's line. (Done 2026-12-07.)
  - [x] Desktop vs phone (phone picture retaken 2026-12-08 with the counter centred; on one line at the same height, by matched % widths, 2026-12-08; done 2026-12-07: the same save and fight, Peninsula 2, side by side at the same height; not the same moment, the stretch goal): two pictures of the same Peninsula Kaiju fight under "Desktop and phone", the same height. The phone one shows the touch HUD; the desktop one the apartment and its HUDs. Stretch: the same game state in both (tiles, places, health, passives).
  - [x] Rooftop (done 2026-12-08): the scream's full-scene pull-out at the first ring's start, the six ghosts round the team on the roof, Zora on the crane building: retake "The Rooftop fight, with ghost rings" as the zoomed-out first-phase ring, the ghosts round the player and team on the right building.
    > Claude (2026-12-08): the ghosts did draw all along; the earlier shots were taken after the pull-out, at the close play zoom, where the ring is wider than the view. Taken in a burst from the ring's start; frame 5 (~1.2 s in) is the wide shot.
- (2026-12-09, Mobile, Whole lists and open issues) **Mobile playtest 7** (2026-12-07, iPhone, M99-M104): built, awaiting your look; checks below tagged `MP7`, the list in the notes at the bottom. (MP7)
- (2026-12-07) **Test the site on an iPad**: Jamie's iPad playthrough; its findings are iPad playtest 1 in BACKLOG.
- (2026-12-07) README: final version (brochure, campaign tour with screenshots and clips taken from the game, the tools and what each solved, tech stack, engineering notes, before-AI tags and commits, credits), an MIT LICENSE, the old draft deleted (feature/readme-credits)
- (2026-12-07) In-game credits, final pass: every outside asset checked against its source; fonts, the sea icons' authors, music and sound design and the libraries added; the unused fonts (Bangers, Minotaur) removed (feature/readme-credits)
- (2026-12-07) PNG compression: every in-game PNG compressed as TinyPNG does (Jamie reviewed them all): 179 pictures, 42.7 MB to 14.1 MB (39fa1fc)
- (2026-12-07) Remove old files: everything in OLD-FILES.md, plus src/Tutorial and the unused Peninsula tile tables: 7 + 3 source files, 43 images, ~19 MB off the loaders (8b00304, 253965b)
- (2026-12-07) Check the playtest checklist items (the HIGH item): Jamie went through the desktop list; 30 ticked items moved here, the rest carried on
- (2026-12-03) Sound system: all 94 made sounds approved at /sounds and put in the game; music made in code, 8-bit and not, with a /music review tool (2026-11-26)

## Review checklist (closed 2026-12-13)
(the whole Review checklist, moved here by Jamie's call at the project's close: every check ticked on desktop, phone and iPad; no more checklist items are added)

Everything built and waiting on your look. **Desktop** first, then **Mobile**, then **iPad**. A check that applies to both and needs only one look is under Desktop; one that needs a look on each is in both. Within each, the screens run in the order a playthrough reaches them, numbered the same on both (gaps are screens with nothing to check there now). An item that shows on several screens, or differs between them, is listed on each.

The tag at the end of each item says where it came from: `47.3` is playtest 47's item 3, `46.21` playtest 46's item 21, `46 F` its follow-ups, `44 S1` playtest 44's item S1, `Mob 2` the mobile feature's step 2, `MP1 M6` mobile playtest 1's M6, `Misc2` the misc fixes, `41` and `39/40` the older lists, `Mon` the monitor mock-ups' phase 2, `Saves` the saves, `Mus 1` the proposed music themes, `Snd` the sound system's checks, `iPad1` iPad playtest 1, `MP7` mobile playtest 7, `T1` the iPad and phone playthroughs of 2026-12-09 (built 2026-12-10, T10 fixed after; T1 closed by Jamie; T5 built after, options 1, 2 and 4), `U2` the desktop, phone and iPad playthroughs of 2026-12-10 (numbered as Claude's list in chat; built on feature/playthroughs-u), `Live` the live site, `Down` the beaten recruits' lying pose (2026-12-12), `Ctl` the controls card (2026-12-13).

### Desktop

- [x] **Radio call lines about deaths: read and approve them** (/dialogue): in Peninsula 2, Map to Rooftop, Peninsula 3, Map to Aquarium, Peninsula 4 and Map to Lab, two new branches marked ★ New (purple, starred lines): "recruits lost in the fight before" (one, several with some left, the last of them) and "you or the teammate died" (you, the teammate, both), two takes of each. Approve, edit or Revert each line; move the branches if a call's spot is wrong (they sit after the post-battle comment, before the alarm or the "What's the mission?" choice). (U9)
- [x] **Radio call lines about deaths in the game** (every device): with recruit permadeath on (the default), win a fight where a recruit dies, and the radio call after names them (several: names who's left; the last one: "the last of them"). Win one where you or the teammate died: the Lab-rebuilt lines. Nobody died: the call is as before. A fight lost and won on the retry: only the retry counts. The next call with deaths uses the other take. (U9)
- [x] **Report Issue on desktop** (dev: tick "Report Issue: mock" in the dev options; live: after the setup in End of Project Items): pause a fight (Pause or Esc): under PAUSED, a REPORT ISSUE button. It opens "Describe the issue", the box (focused, 2000 characters), Cancel and a right-aligned Submit. Typing doesn't move the game; Esc in the box closes the form (the game stays paused). Submit: "Sent. Thank you!", the form closes, and the button is gone for the visit. With the mock, "fail" in the text tries the failure message. Not set up, or used today: no button at all. Also over a paused radio call. (Report)
- [x] **Board refactor: nothing left behind on the board** (every device, every scene; built on feature/board-refactor): a piece, a body and a Kaiju's death now redraw only when what they show changes, and the tiles repaint only when what's on them changes. Look for anything that freezes or lingers: a piece not walking, turning, flashing when hit, showing its status icons or "-1"/"Slowed!" words; a ragdoll not falling or not settling; a power's tiles not appearing, not clearing, or their smoke and icon fades not fading; the tint under a piece not following it; the light round the player not following them; portals, the ghost boss's ring and the class battle's rings still moving. (Board)
- [x] **Board layers: the scene's still parts still right** (every device; feature/board-layers): in each level the water, background, foreground and traffic lights show and stay put; pausing still pauses the water's movement; walk sites, doors and signs (the scene elements) still click, highlight and open; a locked site still shows locked and opens once unlocked; the Lab's and the map's sites still show. (Board)

- [x] **The controls card** (desktop): over the main monitor's screen only (the casing and the side unit around it not covered), "HOVER FOR CONTROLS" above two keyboard pictures side by side, CONFIRM below. Every yellow key labelled in the gameboy font, on its key: W A S D and the numpad's 1 2 3 on the left one; the number row's 1 2 3 and the arrows (as carets) on the right. (Ctl)
- [x] **Hovering the pictures** (desktop): hover one and it grows and slides in toward the screen's middle while the other shrinks out to its edge; neither touches the other or the screen's edge. Off it, both slide back. Then the other one the same way. (Ctl)
- [x] **CONFIRM** (desktop): lights up on hover, presses in on click, and closes the card. Esc (or Pause) also closes it; clicking elsewhere does nothing. (Ctl)
- [x] **The Controls button** (desktop, any fight, walk or radio call): opens the same card (the three-power pictures), the game paused under it; pressed again while it's up, nothing happens; CONFIRM and the game goes on. In the final battle once you're the Kaiju: the ten-power pictures instead. (Ctl)

#### 1. Peninsula 1
- [x] **The controls card after the teammate's arrival** (desktop): a new game, the first Peninsula: the teammate runs in and shouts their line; then the card comes up before you have control, the scene held on it. CONFIRM and the fight starts. A retry of the section doesn't show it. (Ctl)

#### 11. The recruit choice (Recruited and Terminated)
- [x] **The beaten recruit lies there naturally** (desktop): at each choice (Spike on the Subway, Zora on the Rooftop, Summer in the Aquarium) the body is tipped back into the floor a little, the far side receding (not flat against the screen), not quite level, each in a pose of their own, as if they fell there, not spread wide: Spike as before; Zora (take B) her right arm (the top one) in close, her boots crossed at the ankles, and she lies a row below the team, off the graves (the team stands where it did); Summer (take B) her right arm along her side, her left out about 20 degrees and bent at the elbow (upper arm and forearm two clear pieces), legs close together. The same person lies the same way every time. Also over Recruited and Terminated (the spotlit body), and Zora's ghost still rises off her. Fight deaths' ragdolls are unchanged. Screengrabs: `media/screens/downed-recruits/` (the take-B ones). (Down)

#### 15. The walking Lab
- [x] **No red hurt flash coming back from the Lab picker** (every platform: the desktop's monitor edge had the same fault): after a hit earlier in the playthrough, back from the picker into the walking Lab, the edge doesn't flash. A real hit still flashes it for a second. (U2)

#### 19. Final battle
- [x] **The ten-power controls card** (desktop): after the teammate turns and your Kaiju's words, the card comes up with the ten-power pictures (WASD and the numpad's 0 to 9; the number row's 1 to 0 and the arrows), before you have your Kaiju. CONFIRM and the fight starts. The Controls button in the fight shows the same. (Ctl)
- [x] **No HUDs before the last talk** (desktop): as the panel opens for the talk before the teammate turns, no HUDs fly in and straight back out; they come in for the fight. (U3)

#### 21. Multiplayer
- [x] **Multiplayer over the live site**: a join link opened on another device joins the match. (Live)
- [x] **Multiplayer match** music (#12, struck): its fights play their battleground's battle theme; its setup reuses the menu music. (Mus 12)

### Mobile

- [x] **Report Issue in the touch menu** (phone and iPad; mock or live as on desktop): the menu (the three lines) has REPORT ISSUE under Quit, only when a report is open today. It opens the glass form in the menu's place; tapping the box brings up the keyboard without zooming the page; tapping outside the form goes back to the menu. Sent: the button's gone. (Report)
- [x] **Board refactor: smoother heavy fights on the phone** (feature/board-refactor): the Lab trap, the Lab fight, the Aquarium, Peninsula 4 and the final battle should feel smoother (headless at phone size, 4x slower: Lab fight median frame 64 to 38 ms, Lab trap 45 to 24, Aquarium 49 to 23, Peninsula 4 37 to 17, final battle 24 to 14). The light scenes are unchanged. And the same look checks as on desktop. (Board)

#### 0. Any screen
- [x] **No controls card on a phone** (phone): the first Peninsula and the final battle go straight on after their words; no keyboard pictures anywhere. (Ctl)
- [x] **Held upright, the game holds** (phone and iPad): turn the device upright mid-fight, mid-walk, in a cutscene or in a radio call: under the "turn sideways" card nothing moves on, and turned back it goes on from the same moment. (Multiplayer doesn't pause.) (U5)

#### 7. Peninsula fights, and every fight
- [x] **"Kaiju Terminated" and "Target Subdued" on one line** (phone only), as big as fits across. The iPad's as before. (U6)
- [x] **The Kaiju counter's flash readable** (phone and iPad): at its brightest the glow round the number goes white-hot, but the letters stay their own green with their dark outline. (U6)
- [x] **No red hurt flash entering the Peninsula fight after a radio call** (phone and iPad, after any hit earlier). (U2)

#### 9. Map walks, and the walking scenes (Street, Peninsula, Rooftop, Subway, Aquarium, the Lab)
- [x] **A tapped card blinks** (phone and iPad): the walking Lab's cards, "Back to map" and the other exit signs, "Do Training": a tap makes it blink twice (about 0.3 s), then it does what it does. Desktop: at once, as before. (U7)

#### 10. Subway fights (the recruit fight, training, sparring with the teammate)
- [x] **NPCs keep out from under the stick and the power buttons** (phone and iPad): Spike, the Hazmat crew and the teammate don't run to or stand under them; the bottom middle is fine. Each device's own HUD is measured on the screen every 0.3 s as the camera moves (headless: 0 of 180 samples under it on the iPad size; on the phone size they still passed through, 27 of 180, often chasing you there). (U8)

#### 11. The recruit choice (Recruited and Terminated)
- [x] **The beaten recruit lies there naturally** (phone): at each choice (Spike on the Subway, Zora on the Rooftop, Summer in the Aquarium) the body is tipped back into the floor a little, the far side receding (not flat against the screen), not quite level, each in a pose of their own, as if they fell there, not spread wide: Spike as before; Zora (take B) her right arm (the top one) in close, her boots crossed at the ankles, and she lies a row below the team, off the graves (the team stands where it did); Summer (take B) her right arm along her side, her left out about 20 degrees and bent at the elbow (upper arm and forearm two clear pieces), legs close together. The same person lies the same way every time. Also over Recruited and Terminated (the spotlit body), and Zora's ghost still rises off her. Fight deaths' ragdolls are unchanged. Screengrabs: `media/screens/downed-recruits/` (the take-B ones). (Down)
- [x] **Smoother** (every device): once you pick, the board isn't redrawn on every game tick (nothing on it changes: Jamie's point), and the big word measures the screen once. At 4x slower (headless, the Subway): Recruited's median frame 61 to 12 ms (frames over 50 ms: 117 to 3); Terminated's 43 to 24 ms (91 to 18). The words, the cards, the fade to black and the call after should look the same. The choice music now plays from recorded files (public/sounds/music, 6 MP3s, about 1.6 MB), so it starts as you tap and can't drag when a frame is busy. Check: the Recruited and Terminated music sound the same as before and keep a steady tempo; it starts on the tap, not after the word. The word now draws without the long hitch (longest frame at 4x slower: 225-455 ms down to 109-182 ms); it may appear a moment after the tap, so check it doesn't feel late. (U10)
- [x] **Choice music in other styles** (every device): if a take's style is changed at /music, that take plays live (synthesized) again, like before, until it's re-recorded. (U10)

#### 13. Rooftop
- [x] **The Recruit/Terminate choice** (phone only): framing A, zoom 2.6 (was B, 3.2). (U6)

### iPad
(Checks for the iPad only, unless an item says otherwise. The all-platform items are under Desktop, the touch ones under Mobile; check those on the iPad too.)

- [x] **No controls card on an iPad** (iPad): the first Peninsula and the final battle go straight on after their words; no keyboard pictures anywhere. (Ctl)

#### 7. Every fight
- [x] **The HUD's buttons and stick at 100%** (were 90%), and the stick where IMG 0042 has it: its middle 13% across and 78% down (its passives move with it). The iPhone's unchanged. (U6)

#### 11. The recruit choice (Recruited and Terminated)
- [x] **The beaten recruit lies there naturally** (iPad): at each choice (Spike on the Subway, Zora on the Rooftop, Summer in the Aquarium) the body is tipped back into the floor a little, the far side receding (not flat against the screen), not quite level, each in a pose of their own, as if they fell there, not spread wide: Spike as before; Zora (take B) her right arm (the top one) in close, her boots crossed at the ankles, and she lies a row below the team, off the graves (the team stands where it did); Summer (take B) her right arm along her side, her left out about 20 degrees and bent at the elbow (upper arm and forearm two clear pieces), legs close together. The same person lies the same way every time. Also over Recruited and Terminated (the spotlit body), and Zora's ghost still rises off her. Fight deaths' ragdolls are unchanged. Screengrabs: `media/screens/downed-recruits/` (the take-B ones). (Down)
