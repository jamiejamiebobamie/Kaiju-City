import { getIsTuning } from "Utils/device";
/*
  The touch HUD's layouts (Jamie, 2026-11-28): Jamie's three mock-ups (TouchMockup_view1-3 / blockout1-3, OneDrive
  KaijuCity/TouchMockup/EXPORTS) and Claude's own, to play each and pick. Switch in the touch menu (dev).

  Each thing's middle: 'x' a share of the screen's width, 'y' of its height (the safe area: inside a phone's notch and
  rounded corners); 'size' its diameter (or height) as a share of the screen's height, so a thumb's reach stays the same
  on a wider phone. 'health': the row's left and right edges (x), its middle (y) and height. 'ticker': the band the
  objective runs across, its left and right edges, middle and text height. 'extras': where a Kaiju's powers past the
  first three go (the final fight), each its own spot (the vine: VINE_5).
  (Measured from the 848 x 465 mock-up exports.)
*/
const MENU = { x: 0.045, y: 0.085, size: 0.11 };
/*
  A Kaiju's powers past the first three (the final fight: 4 to 9, then 0), like berries along a vine (Jamie, live-site
  playtest, 14): out of the power triangle (the buds) from beside power 1, up and over them to the right edge, under the
  health. Each its own size: 4, the nearest the thumb, the biggest; all smaller than 1 to 3, bigger than the old row's
  (0.12), and clear of each other and of the buds by a gap. Measured on the iPhone SE (667 x 375) for layout 5's
  triangle; each device's placed with the HUD tool (Place HUD: drag a berry, - and + to size it).
*/
const VINE_5 = [
  { x: 0.651, y: 0.742, size: 0.15 },
  { x: 0.607, y: 0.592, size: 0.145 },
  { x: 0.688, y: 0.508, size: 0.14 },
  { x: 0.704, y: 0.347, size: 0.14 },
  { x: 0.794, y: 0.373, size: 0.135 },
  { x: 0.857, y: 0.262, size: 0.135 },
  { x: 0.925, y: 0.355, size: 0.13 }
];
/*
  Each berry kept where it is from power 1 in screen heights ('dxh': across, as the HUD's sizes are), not in shares of the
  width: on an iPad's narrower screen, shares drew the vine in against the buds and the berries onto each other. (The
  other layouts' triangles sit elsewhere: the vine moved by as much as their power 1 is from layout 5's.)
*/
const SE_ASPECT = 667 / 375;
const getVineBeside = powers => VINE_5.map(({ x, y, size }) => ({ x: powers[0].x, dxh: (x - 0.767) * SE_ASPECT, y: y + powers[0].y - 0.753, dyh: 0, size }));
// dots on an arc just outside the stick's ring: each at 'degrees' (90 straight up), 'gap' clear of the ring (heights)
const getStickArc = (stick, { size, gap, degrees }) => {
  const radius = stick.size / 2 + size / 2 + gap;
  return degrees.map(angle => ({
    x: stick.x, y: stick.y, size,
    dxh: radius * Math.cos((angle * Math.PI) / 180),
    dyh: -radius * Math.sin((angle * Math.PI) / 180)
  }));
};
const STICK_5 = { x: 0.159, y: 0.731, size: 0.44, knob: 0.18 };

export const TOUCH_LAYOUTS = {
  1: {
    name: "1. Row of powers, health below",
    menu: MENU,
    joystick: { x: 0.2, y: 0.727, size: 0.41, knob: 0.17 },
    powers: [{ x: 0.566, y: 0.72, size: 0.232 }, { x: 0.729, y: 0.72, size: 0.232 }, { x: 0.894, y: 0.72, size: 0.232 }],
    health: { left: 0.515, right: 0.958, y: 0.905, size: 0.052 },
    passives: [{ x: 0.065, y: 0.645, size: 0.086 }, { x: 0.1, y: 0.538, size: 0.086 }, { x: 0.153, y: 0.477, size: 0.086 }],
    ticker: { left: 0.1, right: 0.975, y: 0.086, size: 0.075 }
  },
  2: {
    name: "2. Power cluster, health top right",
    menu: MENU,
    joystick: { x: 0.2, y: 0.727, size: 0.41, knob: 0.17 },
    powers: [{ x: 0.696, y: 0.828, size: 0.215 }, { x: 0.851, y: 0.785, size: 0.269 }, { x: 0.896, y: 0.516, size: 0.198 }],
    health: { left: 0.525, right: 0.967, y: 0.082, size: 0.052 },
    passives: [{ x: 0.065, y: 0.645, size: 0.086 }, { x: 0.1, y: 0.538, size: 0.086 }, { x: 0.153, y: 0.477, size: 0.086 }],
    ticker: { left: 0.1, right: 0.49, y: 0.082, size: 0.05 }
  },
  3: {
    name: "3. Power triangle, passives by the stick",
    menu: MENU,
    joystick: { x: 0.159, y: 0.731, size: 0.44, knob: 0.18 },
    powers: [{ x: 0.767, y: 0.753, size: 0.237 }, { x: 0.89, y: 0.57, size: 0.258 }, { x: 0.902, y: 0.828, size: 0.226 }],
    health: { left: 0.525, right: 0.967, y: 0.082, size: 0.052 },
    passives: [{ x: 0.313, y: 0.645, size: 0.086 }, { x: 0.316, y: 0.785, size: 0.086 }, { x: 0.283, y: 0.903, size: 0.086 }],
    ticker: { left: 0.1, right: 0.49, y: 0.082, size: 0.05 }
  },
  /*
    Claude's (from Jamie's words: health along the bottom right, the passives above it, the powers above those and a
    little left, the stick further left). The powers on an arc the right thumb sweeps from its rest in the corner: the
    first, the biggest, nearest the thumb's natural spot; the passives a quiet row over the health, where their smoke
    rises into open space; the stick low and wide on the left; the objective centered at the top, out of both thumbs' way.
  */
  4: {
    name: "4. Claude's: thumb arc",
    menu: MENU,
    joystick: { x: 0.14, y: 0.7, size: 0.42, knob: 0.17 },
    powers: [{ x: 0.67, y: 0.7, size: 0.24 }, { x: 0.775, y: 0.52, size: 0.21 }, { x: 0.915, y: 0.56, size: 0.22 }],
    health: { left: 0.64, right: 0.965, y: 0.93, size: 0.045 },
    passives: [{ x: 0.79, y: 0.83, size: 0.07 }, { x: 0.85, y: 0.83, size: 0.07 }, { x: 0.91, y: 0.83, size: 0.07 }],
    ticker: { left: 0.12, right: 0.88, y: 0.075, size: 0.06 }
  },
  // (Jamie, mobile playtest 3, M43) layout 3, but the passives in an arc over the top of the stick's ring, upright
  5: {
    name: "5. Passives over the stick",
    menu: MENU,
    joystick: STICK_5,
    powers: [{ x: 0.767, y: 0.753, size: 0.237 }, { x: 0.89, y: 0.57, size: 0.258 }, { x: 0.902, y: 0.828, size: 0.226 }],
    health: { left: 0.525, right: 0.967, y: 0.082, size: 0.052 },
    passives: getStickArc(STICK_5, { size: 0.086, gap: 0.025, degrees: [125, 90, 55] }),
    ticker: { left: 0.1, right: 0.49, y: 0.082, size: 0.05 }
  }
};

// each layout's vine (VINE_5), beside its own power 1
Object.values(TOUCH_LAYOUTS).forEach(layout => { layout.extras = getVineBeside(layout.powers); });

export const TOUCH_LAYOUT_IDS = Object.keys(TOUCH_LAYOUTS);
const LAYOUT_KEY = "kaiju-touch-layout";
// (Jamie, iPad playtest 1, I10: #5 the touch HUD for phones and tablets. Another one picked in the touch menu only
// while tuning, where the picker shows: a choice saved then doesn't follow the player into the real game)
export const DEFAULT_TOUCH_LAYOUT_ID = "5";
export const getTouchLayoutId = () => {
  const saved = typeof window != "undefined" && getIsTuning() && window.localStorage.getItem(LAYOUT_KEY);
  return saved && TOUCH_LAYOUTS[saved] ? saved : DEFAULT_TOUCH_LAYOUT_ID;
};
export const saveTouchLayoutId = id => window.localStorage.setItem(LAYOUT_KEY, id);

/*
  The objective, across the top now and then (Jamie: no strip, just the words, every 5 to 10 s; to tune). Then (mobile
  playtest 1): no longer run across, but smoke that condenses into the words, holds a beat, and drifts apart.
  'condenseMs' and 'fadeMs' the smoke's, 'holdMs' the words' (plus 'msPerChar' each, for longer ones), 'gapMs' till the
  next; 'scatter' how far each letter drifts, in letter heights.
*/
// (Jamie, playtest 43: in the middle of the screen, over the HUD, once every 10 s, start to start ('everyMs'); a black
// outline, and the words blinking bright 'blinks' times once they've formed)
/*
  (Jamie, playtest 44) The objective on a touch screen: shown once as it changes ("the objective notification"), and
  again every 'everyMs' only where 'isRepeating' (the map walks and the walking Lab: "the ticker"). Never over another
  notice: it waits its turn. A little above the middle, over a dark haze ('mist').
*/
export const TICKER = { everyMs: 20000, condenseMs: 1100, holdMs: 1600, msPerChar: 45, fadeMs: 1500, scatter: 0.9, center: { left: 0.06, right: 0.94, y: 0.36 }, blinks: 3, blinkMs: 320, mist: { opacity: 0.6, blurCqh: 3 } };

// the dialogue panel on the right, the game pushed over beside it (Jamie: the view shrinks, not its content)
export const TOUCH_DIALOGUE = { share: 0.38 };
// the Lab's color vat: the Agent's panel wider, the color picker inside it (Jamie, 2026-11-28); 'pickerDvh' the
// picker's height in it
export const TOUCH_VAT = { share: 0.45, pickerDvh: 64 }; // (the whole panel the picker's, but its button: Jamie, playtest 43; was 30)
