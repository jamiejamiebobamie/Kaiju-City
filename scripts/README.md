# scripts/

Helper scripts. None of them are part of the game: the game is built from `src/` and `public/`. Run them from the repo's root.

## Used by every build

| Script | What it does |
|---|---|
| `assetManifest.mjs` | Writes `src/assetManifest.json`, the list of every picture and sound in `public/` for the two loaders (the landing's and the game's), so nothing pops in mid-game. Runs before every `npm run dev` and `npm run build`, or by hand: `npm run assets`. |

## Dev tools (not mentioned in the main README)

| Script | What it does |
|---|---|
| `before-ai.mjs` | `npm run before-ai`: builds and serves the game as it was before the work with Claude (tag `before-claude-master`), on `localhost:4180` and the network, for the before/after video. The first run copies that version out of git into `.before-ai/` (not in git) and builds it; later runs reuse it. `npm run before-ai -- --rebuild` builds it again. |
| `layoutBaseline.mjs` | From the layout work (2026-11): drives Edge headless to each game state and shoots every UI layer over black and over white, so a layout change can be compared with how it was. Its shots go to `.layout-baseline/` (not in git). `node scripts/layoutBaseline.mjs <outDir> <url> <steps.json>` |

## Image scripts (one-off, already run)

Python (Pillow; some OpenCV or fontTools) scripts that made pictures now in `public/` or data in `src/`. Each file's top comment says what it made and how to run it again.

| Script | Made |
|---|---|
| `apartmentParts.py`, `apartmentCleanBase.py`, `apartmentCapture.mjs` + `apartmentCaptureSteps.json`, `apartmentMatte.py` | The apartment mock-up tool's (`/apartment`) parts, clean base and UI layers, in `public/apartment-scene/`. |
| `apartmentComposite.py`, `apartmentFront.py`, `apartmentWindow.py` | The final room (`public/zoom-scene/3-room.png`), what stands in front of the monitor (`3-room-front.png`) and the room seen through the landing's window. |
| `landingJoiner.py`, `landingKaiju.py` (+ `assets/landing-skyline.png`) | The landing's joiner under the logo's skyline, and the Kaiju in the water with their fire. |
| `kaijuGlyphs.py` | The title's letters as SVG paths (`src/Components/data/kaijuGlyphs.json`), for the moving border round "Kaiju". |
| `labWindowView.py` | The Lab window's night view of the Peninsula, with its roads and water glints. |
| `peninsulaBridge.py`, `peninsulaDay.py` | The Peninsula's east bridge past the map's edge, and the walking Peninsula in daytime. |
| `makeIcons.py` | The site's icons (favicon, app icons, `site.webmanifest`) from the icon tool's (`/icon`) export. |
