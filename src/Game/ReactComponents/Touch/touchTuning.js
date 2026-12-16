import { useEffect, useState } from "react";
import saved from "./touchTuning.json";
import { TOUCH_DIALOGUE, TOUCH_VAT } from "./touchLayouts";
import { getIsDeviceForced } from "Utils/device";

/*
  Per-device tuning (Jamie, 2026-11-28; mobile step 3): four presets by screen size, not by brand. The size is the
  screen's short side in CSS pixels (its height, held sideways), from what people use today (StatCounter, mid 2026:
  414x896, 360x800, 390x844, 393x873, 384x832, 375x812 lead; this year's iPhones are 402, 420 and 440 across).
  The iPhone SE (375 x 667) is a small phone with a 16:9 screen, narrower than the rest.
*/
export const DEVICE_PRESETS = [
  { id: "smallPhone", label: "Small phone", maxShortPx: 380, examples: "360 Androids, iPhone mini/SE/X (375)" },
  { id: "phone", label: "Standard phone", maxShortPx: 411, examples: "iPhone 12-17 (390-402), most Androids (384-393)" },
  { id: "largePhone", label: "Large phone", maxShortPx: 600, examples: "iPhone XR/11 (414), Plus/Air/Pro Max (420-440), big Androids (412)" },
  // (the HUD's sizes are shares of the screen's height: on a tablet's tall screen they'd be far bigger than a thumb
  // needs, so it starts smaller: 'hudScale', under any tuning)
  // ('thumbScale', 'thumbDropPx': the stick and the power buttons smaller again and lower, each kept as far from its side
  // of the screen as it was, where the thumbs are: getThumbAnchoredLayout. Jamie, iPad playtest 1, I2: 70%, half an inch
  // down; an iPad's CSS inch is about 132 px. Then 90%: Jamie, 2026-12-09, T12, "back to original size, then 90%")
  // (then back to 100%, and the stick's middle at 13.3% across and 78% down, where IMG 0042 has it: Jamie, 2026-12-10, U6.
  // 'stickCentre': its passives move with it)
  // ('defaults': its own starting tuning. A tablet's tiles at least 60 px, not a phone's 30: its screen is twice as tall,
  // so the fights showed about the whole level. Jamie, iPad playtest 1, I6)
  { id: "tablet", label: "Tablet", maxShortPx: Infinity, examples: "iPad mini (744), iPad/Air/Pro 11 (810-834), Pro 13 (1024)", hudScale: 0.6, thumbScale: 1, thumbDropPx: 66, stickCentre: { x: 0.133, y: 0.78 }, defaults: { minTilePx: 60 } }
];

const PRESET_KEY = "kaiju-touch-preset";
const LOCAL_KEY = "kaiju-touch-tuning"; // (a phone's own, when it can't save into the game: a built game)

// the screen's short side: the real screen's on a phone or tablet; the window's when forced in dev on a PC
export const getShortSidePx = () => {
  if (typeof window == "undefined") return 400;
  if (getIsDeviceForced()) return Math.min(window.innerWidth, window.innerHeight);
  return Math.min(window.screen.width, window.screen.height);
};
/*
  Worked out once, and again only when the window's size or the override changes (Jamie, 2026-12-09, T4: read on every
  render of the game and the touch HUD, the window's size, read just after the board's changes, made the browser lay the
  page out again each time: in the Lab trap's chase, a profile's biggest single cost)
*/
let cachedPresetId;
let cachedWindowSize;
if (typeof window != "undefined") ["resize", "orientationchange"].forEach(type => window.addEventListener(type, () => { cachedPresetId = undefined; cachedWindowSize = undefined; }));
// the window's size, read once a resize (the touch HUD's every render: as above)
export const getWindowSize = () => cachedWindowSize ??= typeof window != "undefined" ? { width: window.innerWidth, height: window.innerHeight } : { width: 1422, height: 800 };
export const getDevicePresetId = () => {
  if (cachedPresetId) return cachedPresetId;
  // (?preset=: one visit at that size, kept nowhere: the /notices tool's frames, so they never change this browser's own)
  const fromAddress = typeof window != "undefined" && new URLSearchParams(window.location.search).get("preset");
  if (DEVICE_PRESETS.some(({ id }) => id == fromAddress)) return (cachedPresetId = fromAddress);
  const forced = typeof window != "undefined" && window.localStorage.getItem(PRESET_KEY);
  if (DEVICE_PRESETS.some(({ id }) => id == forced)) return (cachedPresetId = forced);
  const short = getShortSidePx();
  return (cachedPresetId = DEVICE_PRESETS.find(({ maxShortPx }) => short < maxShortPx).id);
};
export const getDevicePreset = () => DEVICE_PRESETS.find(({ id }) => id == getDevicePresetId());
// (the tuning menu's: see each preset on this screen, or "auto")
export const setDevicePresetOverride = id => {
  cachedPresetId = undefined;
  if (DEVICE_PRESETS.some(preset => preset.id == id)) window.localStorage.setItem(PRESET_KEY, id);
  else window.localStorage.removeItem(PRESET_KEY);
  notify();
};

/*
  A preset's tuning: { hud: { [layoutId]: { [group]: { dx, dy, scale } } }, minTilePx, dialogueShare, vatShare }.
  'dx', 'dy': a share of the screen's width and height; 'scale' about the group's own middle. Anything left out is the
  layout's own (touchLayouts.js) and the defaults below.
*/
// 'fightCamera' (Jamie, M38): "follow", the desktop's camera in a fight (easing out for the enemy, leaning its way, the
// steadicam), with the touch tuning (CAMERA.touch); "fixed", playtest 44's one zoom on the player (TOUCH_BATTLE_CAMERA)
export const TUNING_DEFAULTS = { minTilePx: 30, dialogueShare: 0.38, vatShare: 0.45, fightCamera: "follow" };
export const HUD_GROUPS = ["joystick", "powers", "passives", "health", "menu", "ticker", "extras"];
export const HUD_GROUP_LABELS = { joystick: "Stick", powers: "Powers", passives: "Passives", health: "Health", menu: "Menu", ticker: "Objective", extras: "Vine 4-0" };

const readLocal = () => {
  try { return JSON.parse(window.localStorage.getItem(LOCAL_KEY) || "null"); } catch { return null; }
};
let tuning = { presets: { ...(saved.presets || {}), ...((typeof window != "undefined" && readLocal()) || {}).presets } };
let version = 0;
const listeners = new Set();
const notify = () => {
  version += 1;
  applyShares();
  listeners.forEach(listener => listener());
};

export const getPresetTuning = (presetId = getDevicePresetId()) => ({ ...TUNING_DEFAULTS, ...((DEVICE_PRESETS.find(({ id }) => id == presetId) || {}).defaults || {}), hud: {}, ...(tuning.presets[presetId] || {}) });
// the panels' widths, kept on the shared settings the game reads
const applyShares = () => {
  const { dialogueShare, vatShare } = getPresetTuning();
  TOUCH_DIALOGUE.share = dialogueShare;
  TOUCH_VAT.share = vatShare;
};
if (typeof window != "undefined") applyShares();

// a change to this screen's preset (the placement tool's)
export const updatePresetTuning = change => {
  const id = getDevicePresetId();
  const current = getPresetTuning(id);
  tuning = { presets: { ...tuning.presets, [id]: { ...current, ...change(current) } } };
  notify();
};
/*
  One berry on the vine (a Kaiju's power past the third, 'index' 0 for power 4): its own move ('dx', 'dy', shares of the
  screen's width and height) and size ('scale'), on top of the vine's as a whole (Jamie, live-site playtest, 14). Kept
  in the preset's 'hud[layoutId].berries'.
*/
export const setBerryTuning = (layoutId, index, change) => updatePresetTuning(current => {
  const forLayout = current.hud[layoutId] || {};
  const berries = [...(forLayout.berries || [])];
  const now = { dx: 0, dy: 0, scale: 1, ...(berries[index] || {}) };
  berries[index] = { ...now, ...change(now) };
  return { hud: { ...current.hud, [layoutId]: { ...forLayout, berries } } };
});
export const setHudGroupTuning = (layoutId, group, change) => updatePresetTuning(current => {
  const forLayout = current.hud[layoutId] || {};
  const now = { dx: 0, dy: 0, scale: 1, ...(forLayout[group] || {}) };
  return { hud: { ...current.hud, [layoutId]: { ...forLayout, [group]: { ...now, ...change(now) } } } };
});

// saved into the game's own file through the dev server (npm run dev -- --host); otherwise kept on this device only
export const saveTouchTuning = async () => {
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(tuning));
  try {
    const response = await fetch("/__touch-tuning/save", { method: "POST", body: JSON.stringify(tuning) });
    if (!response.ok) throw new Error(await response.text());
    window.localStorage.removeItem(LOCAL_KEY); // (in the game now: the file's the one to go by)
    return "Saved into the game";
  } catch {
    return "Saved on this device only: run npm run dev -- --host to save into the game";
  }
};

/*
  This device's own saved placement (Place HUD's Save in a built game, as 'npm run phone') overrides the game's for good,
  so later changes to the game's don't reach it: the iPad's power 1 was drawn where the game had it before 2026-12-14
  (Jamie, 2026-12-15 playthrough). Forgetting it goes back to the game's own (touchTuning.json).
*/
export const getHasLocalTuning = () => typeof window != "undefined" && !!readLocal();
export const forgetLocalTuning = () => {
  window.localStorage.removeItem(LOCAL_KEY);
  tuning = { presets: { ...(saved.presets || {}) } };
  notify();
};

// redraws on any change: the tool's, a preset forced
export const useTouchTuning = () => {
  const [, setVersion] = useState(version);
  useEffect(() => {
    const listener = () => setVersion(version);
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }, []);
  return { preset: getDevicePreset(), tuning: getPresetTuning(), version };
};

// a group's middle, in the layout's shares (x of the width, y of the height)
export const getGroupMiddle = (layout, group) => {
  const spot = layout[group];
  if (!spot) return undefined;
  if (Array.isArray(spot)) return { x: spot.reduce((sum, { x }) => sum + x, 0) / spot.length, y: spot.reduce((sum, { y }) => sum + y, 0) / spot.length };
  if (spot.left !== undefined) return { x: (spot.left + spot.right) / 2, y: spot.y };
  if (spot.right !== undefined) return { x: (spot.x + spot.right) / 2, y: spot.y };
  return { x: spot.x, y: spot.y };
};

/*
  The layout with this preset's moves and sizes on it. A group grows about its own middle: its parts' sizes and their
  spread both scale ('aspect': the screen's width over its height, so a spread across stays round).
*/
export const getTunedLayout = (layout, hudTuning = {}, baseScale = 1) => {
  const tuned = { ...layout };
  HUD_GROUPS.forEach(group => {
    const change = hudTuning[group] || {};
    if (!layout[group] || (!hudTuning[group] && baseScale == 1)) return;
    const { dx = 0, dy = 0 } = change;
    const scale = (change.scale ?? 1) * baseScale;
    // (the health row shrinks toward its right end, so it stays against the screen's right side: on a tablet's smaller
    // HUD it drew in from the edge. Jamie, 2026-12-09, T9)
    // (the vine grows and shrinks about the power triangle's middle, so it stays beside the buds: on a tablet's smaller
    // HUD, about its own middle, it drifted off them)
    const groupMiddle = getGroupMiddle(layout, group == "extras" && layout.powers ? "powers" : group);
    const middle = group == "health" && layout.health.right !== undefined ? { ...groupMiddle, x: layout.health.right } : groupMiddle;
    const moveX = x => middle.x + (x - middle.x) * scale + dx;
    const moveY = y => middle.y + (y - middle.y) * scale + dy;
    const spot = layout[group];
    const tuneOne = one => {
      const next = { ...one, y: moveY(one.y), size: one.size * scale, ...(one.dxh !== undefined ? { dxh: one.dxh * scale, dyh: one.dyh * scale } : {}) };
      if (one.left !== undefined) return { ...next, left: moveX(one.left), right: moveX(one.right) };
      if (one.right !== undefined) return { ...next, x: moveX(one.x), right: moveX(one.right) };
      return { ...next, x: moveX(one.x), ...(one.knob ? { knob: one.knob * scale } : {}) };
    };
    tuned[group] = Array.isArray(spot) ? spot.map(tuneOne) : tuneOne(spot);
  });
  // each power button's own move ('buds': dx, dy, shares of the screen's width and height). Positions are width shares and
  // sizes height shares, so on a wide phone the triangle spread out sideways: Fire (power 1) stood off from 2 and 3
  // (Jamie, 2026-12-14: placed as on the small phone, the standard and large phones')
  if (Array.isArray(tuned.powers) && hudTuning.buds) {
    tuned.powers = tuned.powers.map((one, k) => {
      const own = hudTuning.buds[k];
      return own ? { ...one, x: one.x + (own.dx || 0), y: one.y + (own.dy || 0) } : one;
    });
  }
  // each berry's own move and size (setBerryTuning)
  if (Array.isArray(tuned.extras) && hudTuning.berries) {
    tuned.extras = tuned.extras.map((one, k) => {
      const own = hudTuning.berries[k];
      return own ? { ...one, x: one.x + (own.dx || 0), y: one.y + (own.dy || 0), size: one.size * (own.scale ?? 1) } : one;
    });
  }
  return tuned;
};

/*
  The thumbs' controls smaller and lower, but no further from the screen's sides (Jamie, iPad playtest 1, I2): the stick
  and its passives shrink toward the stick's outer (left) edge, the power buttons toward their outer (right) edge, so each
  stays where a thumb finds it; then both move down 'dropShare' of the screen's height. 'aspect': the screen's width over
  its height (sizes are shares of the height, places of the width).
*/
export const getThumbAnchoredLayout = (layout, { scale = 1, dropShare = 0, aspect = 16 / 9 }) => {
  if (scale == 1 && !dropShare) return layout;
  const halfWidth = size => size / aspect / 2;
  const toward = (one, anchor) => ({
    ...one,
    x: anchor.x + (one.x - anchor.x) * scale,
    y: anchor.y + (one.y - anchor.y) * scale + dropShare,
    size: one.size * scale,
    ...(one.knob ? { knob: one.knob * scale } : {}),
    ...(one.dxh !== undefined ? { dxh: one.dxh * scale, dyh: one.dyh * scale } : {})
  });
  const tuned = { ...layout };
  const stick = layout.joystick;
  if (stick) {
    const anchor = { x: stick.x - halfWidth(stick.size), y: stick.y };
    tuned.joystick = toward(stick, anchor);
    if (Array.isArray(layout.passives)) tuned.passives = layout.passives.map(one => toward(one, anchor));
  }
  if (Array.isArray(layout.powers) && layout.powers.length) {
    const right = Math.max(...layout.powers.map(({ x, size }) => x + halfWidth(size)));
    const anchor = { x: right, y: layout.powers.reduce((sum, { y }) => sum + y, 0) / layout.powers.length };
    tuned.powers = layout.powers.map(one => toward(one, anchor));
    // (the vine with them: Jamie, live-site playtest, 14)
    if (Array.isArray(layout.extras)) tuned.extras = layout.extras.map(one => toward(one, anchor));
  }
  return tuned;
};

// the stick's middle moved to a set spot (shares of the screen's width and height), its passives with it (U6: the iPad)
export const getStickMovedLayout = (layout, centre) => {
  if (!centre || !layout.joystick) return layout;
  const dx = centre.x - layout.joystick.x;
  const dy = centre.y - layout.joystick.y;
  const move = one => ({ ...one, x: one.x + dx, y: one.y + dy });
  return { ...layout, joystick: move(layout.joystick), ...(Array.isArray(layout.passives) ? { passives: layout.passives.map(move) } : {}) };
};

/*
  Another size's vine on this screen (Jamie, 2026-12-14: the touch menu's "Vine 4-0", while tuning, to play each size's
  saved arrangement on any device). Each size's own layout is worked out as it would show on a screen of that size
  ('PRESET_SCREENS'), then each berry is kept where it was from the power triangle's middle, and as big, counted in
  power-button sizes: so it scales up or down with this screen's powers 1 to 3.
*/
export const PRESET_SCREENS = { smallPhone: { width: 667, height: 375 }, phone: { width: 844, height: 390 }, largePhone: { width: 932, height: 430 }, tablet: { width: 1180, height: 820 } };
const VINE_FROM_KEY = "kaiju-vine-from";
export const getVineFromId = () => {
  const id = typeof window != "undefined" && window.localStorage.getItem(VINE_FROM_KEY);
  return DEVICE_PRESETS.some(preset => preset.id == id) ? id : undefined;
};
export const setVineFromId = id => {
  if (DEVICE_PRESETS.some(preset => preset.id == id)) window.localStorage.setItem(VINE_FROM_KEY, id);
  else window.localStorage.removeItem(VINE_FROM_KEY);
  notify();
};
// a layout as one size's tuning shows it on a screen of that size (TouchHud's steps)
export const getPresetLayout = (baseLayout, layoutId, presetId, screen = PRESET_SCREENS[presetId]) => {
  const preset = DEVICE_PRESETS.find(({ id }) => id == presetId);
  const tuned = getTunedLayout(baseLayout, getPresetTuning(presetId).hud[layoutId], preset.hudScale || 1);
  const thumb = getThumbAnchoredLayout(tuned, { scale: preset.thumbScale || 1, dropShare: (preset.thumbDropPx || 0) / screen.height, aspect: screen.width / screen.height });
  return getStickMovedLayout(thumb, preset.stickCentre);
};
// 'layout' (this screen's, 'aspect' its width over height) with the vine of 'source' (another's, 'sourceAspect')
export const getVineMovedOnto = (layout, aspect, source, sourceAspect) => {
  if (!Array.isArray(layout.powers) || !Array.isArray(source.powers) || !Array.isArray(source.extras)) return layout;
  const from = getGroupMiddle(source, "powers");
  const to = getGroupMiddle(layout, "powers");
  const fromUnit = source.powers[0].size;
  const toUnit = layout.powers[0].size;
  const extras = source.extras.map(one => {
    // (in power-button sizes from the triangle's middle: across in screen heights first)
    const across = ((one.x - from.x) * sourceAspect + (one.dxh || 0)) / fromUnit;
    const down = (one.y - from.y + (one.dyh || 0)) / fromUnit;
    return { x: to.x + (across * toUnit) / aspect, y: to.y + down * toUnit, size: (one.size / fromUnit) * toUnit };
  });
  return { ...layout, extras };
};

/*
  Where the stick and the power buttons are on the screen now (Jamie, 2026-12-10, U8): boxes, as shares of the screen's
  width and height, round the stick and round the power buttons (the extra powers too), each a little bigger
  ('marginH', a share of the height). Each device's own: its layout, tuning, iPad's thumb sizes and stick spot, as the
  touch HUD draws them. The board reads it to keep the Subway's NPCs out from under them.
*/
export const TOUCH_HUD_COVER = { rects: [], marginH: 0.04 };
export const setTouchHudCover = (layout, aspect) => {
  // ('dxh', 'dyh': a further offset in screen heights, the vine's berries and the passives' arc)
  const circleBox = ({ x, y, size, dxh = 0, dyh = 0 }) => {
    const middle = { x: x + dxh / aspect, y: y + dyh };
    return { left: middle.x - size / 2 / aspect, right: middle.x + size / 2 / aspect, top: middle.y - size / 2, bottom: middle.y + size / 2 };
  };
  const boxOf = spots => {
    const boxes = spots.filter(Boolean).map(circleBox);
    if (!boxes.length) return undefined;
    const m = TOUCH_HUD_COVER.marginH;
    return {
      left: Math.min(...boxes.map(b => b.left)) - m / aspect,
      right: Math.max(...boxes.map(b => b.right)) + m / aspect,
      top: Math.min(...boxes.map(b => b.top)) - m,
      bottom: Math.max(...boxes.map(b => b.bottom)) + m
    };
  };
  const powers = [...(Array.isArray(layout.powers) ? layout.powers : []), ...(Array.isArray(layout.extras) ? layout.extras : [])].filter(one => one && one.x !== undefined);
  TOUCH_HUD_COVER.rects = [boxOf([layout.joystick]), boxOf(powers)].filter(Boolean);
};
