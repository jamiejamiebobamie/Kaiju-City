# src/Components/

The landing, the zoom into the apartment, the room and the shared screen pieces. Two files here also hold dev-only tools; the built game leaves both panels out.

| Dev tool | Where | What it does |
|---|---|---|
| Press-key effects panel | `PressKeyEffects.jsx`; open the landing with `?press=mix` (dev server only) | The "[Press any key]" effects (neon, HUD lock-on, blink, marquee chase, zoom echo) all at once, with a panel to switch each one off and tune its numbers. `?press=<id>` shows just one. Without it, the landing uses the tuned mix in `PRESS_DEFAULTS`. |
| Landing tuner | `LandingTuner.jsx`; open the landing with `?tune` (dev server only) | A slider for every piece of the landing scene (the joiner, the Kaiju and their fire, the moon, the lights, the zoom). "Copy values" puts them on the clipboard to paste into `LANDING_TUNE_DEFAULTS`, which the game uses. In the main README's tools table. |
