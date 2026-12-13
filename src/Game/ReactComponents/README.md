# src/Game/ReactComponents/

The game's screens and UI. The dev-only tools here only run on the dev server (`npm run dev`); none of them are in the built game.

| Dev tool | Where | What it does |
|---|---|---|
| Monitor (dev) panel | `MonitorLookPanel.jsx`; in `/game`, top right ("◀ to the left" moves it; hidden with the dev options, F2) | The monitor's proportions, tuned on the game's own monitor: the Pause, Controls and Quit buttons' tab, the objective ticker, the Kaiju siren, and how much casing shows round each (the inner border). All in cqw of the game frame. Save writes `GameBoard/monitorLook.json`, which the game reads. |
| Sound (dev) panel | `AudioDevPanel.jsx`; in `/game`, bottom left | The music style for each theme, music or effects off, each sound's volume in this scene, and a verdict on what's playing. |
| Music review | `MusicReview/`; `/music` | Every theme in each style, with a verdict; "Use" picks the style the game plays (`musicReview.json`, read by `Utils/music.js`). |
| Sound review | `SoundReview/`; `/sounds` | Every sound effect, with Approve, Redo (and a note) or Cut (`soundReview.json`, read by `Utils/sfx.js`). |
| Dialogue viewer | `Dialogue/`; `/dialogue` | The whole story in play order; edit and tag lines in place. |
| Class review | `ClassReview/`; `/classes` | Names each power combination's class from suggested names. |
| Level editor | `Levels/`; `/level-editor`, and the tile editor in `/game` | Lines the hex grid up over a level's art; paints walkable tiles, stairs and portals; saves into `DataClasses/Levels/data`. |
| Apartment mock-up | `ApartmentMockup/`; `/apartment` | Places the room's parts round the monitor by hand. Its layout (`mockup.json`) is read by the game. |
| Icon tool | `IconTool/`; `/icon` | Frames the Kaiju for the tab and app icons (then `scripts/makeIcons.py`). |

The main README's "The tools behind it" covers most of these; the Monitor (dev) panel is only described here.
