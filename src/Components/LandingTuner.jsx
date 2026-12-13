import React, { useState } from "react";
import styled from "styled-components";
import { getIsTouchLayout } from "Utils/device";

/*
  The landing's tuner (dev, Jamie 2026-11-18): open the landing with ?tune to place the joiner's two parts up or down
  (together and each on its own) and to place and size the moon and its reflection, live. Its values are kept in this
  browser while ?tune is on (without it, the landing uses the defaults below); "Copy values" puts them on the clipboard
  to paste back to Claude, who makes them the defaults. A click or a key on the panel does not start the game.
    joiner: logo px down (negative: up): 'both' moves the two together, 'band' the blue-to-black band and its threads,
      'glow' the yellow under it
    moon, reflection: the Peninsula picture's px (its horizon is row 403): middle x, y, and radius; the moon's dark
      side's light (earthshine: 0 the sky's colour) and the glow round it (shares)
    cityscape: logo px down (negative: up): the skyline (with its spotlights and joiner) over the Peninsula, which
      stays put; the title and the Kaiju don't move
    pressKey: "[Press any key]"'s height, as a share of the window's (0 the top, 1 the bottom)
    baseJoiner: the skyline's base blue carried down over its feet: its top and height, its middle across, its top's and
      its bottom's widths (logo px), where its fade begins (a share of its height, solid above it) and its opacity
    kaijuLeft, kaijuRight: the Kaiju in the water (the Peninsula picture's px): x its legs' middle, y the waterline at
      it, its height out of the water, waterRow where on its body the water starts (its frame's row: feet at 380);
      its fire: fireX, fireY moved off its mouth (px, as it faces right: mirrored on the right one), fireScale,
      fireAngle (degrees from upright); kaiju.show (a toggle, on by default with ?tune): both held still, mid-breath
      of fire, to set them
    buoy: its foot on the water (the picture's px) and its size; "Flash now" sets an event off without waiting
  For mobile (Jamie, mobile playtest 3, M35: the logo too small beside "[Tap to start]"; his mock-up
  KaijuCity/mobile-landing-mockup): a phone (or ?device=phone) has its own copy of every setting, kept and defaulted
  apart from the desktop's (MOBILE_LANDING_TUNE_DEFAULTS), so a change there never touches the desktop (Jamie). Its panel
  shows them all (but pressKey: mobilePrompt instead), and these of its own (x, y: shares of the screen):
    mobileFrame: the whole shot (the Peninsula, the skyline, the title, the Kaiju) zoomed about the screen's middle and
      moved: the crop
    mobileScene: the Peninsula picture alone, on top of that (zoom about its middle)
    mobileLogo: the logo's block: the skyline with its spotlights and joiner, the title and the walking Kaiju together
    mobileTitle: "Kaiju City" alone, on top of that
    mobileWalker: the walking Kaiju (and its smoke) alone, on top of that
    mobilePrompt: "[Tap to start]": its height (as pressKey's top) and its scale
  On a phone the panel folds away ("Hide"), and "Copy values" shows them to copy where the clipboard can't be used.
*/
// (Jamie's, 2026-11-18)
export const LANDING_TUNE_DEFAULTS = {
  joiner: { both: -4.5, band: 0, glow: -1 },
  moon: { x: 992, y: 357, radius: 30, darkSide: 0.03, glow: 0.55 },
  reflection: { x: 1039, y: 464, radius: 36 },
  cityscape: { y: 4 },
  pressKey: { top: 0.655 },
  baseJoiner: { top: 194.5, height: 10.5, middle: 292.5, topWidth: 506, bottomWidth: 678, solid: 0.58, opacity: 0.81 },
  kaijuLeft: { x: 510, y: 533, height: 151, waterRow: 286, fireX: 0, fireY: -9.5, fireScale: 1, fireAngle: 52 },
  kaijuRight: { x: 1101, y: 570, height: 173, waterRow: 298, fireX: 0, fireY: -12, fireScale: 1, fireAngle: 52 },
  kaiju: { show: 0 }, // (on with ?tune: loadLandingTune)
  buoy: { x: 582, y: 448, size: 1 },
  // (a first go from Jamie's mock-up, to tune on the phone)
  mobileFrame: { zoom: 1, x: 0, y: 0 },
  mobileScene: { zoom: 1, x: 0, y: 0 },
  mobileLogo: { scale: 1, x: 0, y: 0 },
  mobileTitle: { scale: 1.3, x: 0, y: -0.02 },
  mobileWalker: { scale: 1, x: 0, y: 0 },
  mobilePrompt: { top: 0.8, scale: 0.8 }
};
export const MOBILE_TUNE_GROUPS = ["mobileFrame", "mobileScene", "mobileLogo", "mobileTitle", "mobileWalker", "mobilePrompt"];
// (the desktop's settings, but the phone's own: Jamie's values from the phone go here, desktop untouched)
// (Jamie's second go on the phone, 2026-12-05)
const MOBILE_CHANGES = {
  moon: { x: 892, y: 371, radius: 32 },
  reflection: { x: 908, y: 464, radius: 32 },
  baseJoiner: { top: 197 },
  kaijuLeft: { x: 650, y: 454, height: 104 },
  kaijuRight: { x: 938, y: 470, height: 110 },
  buoy: { x: 640, y: 435, size: 0.5 },
  mobileFrame: { zoom: 1, x: 0, y: 0.14 },
  mobileScene: { zoom: 1.75, x: 0, y: 0.14 },
  mobileLogo: { scale: 1.77, x: 0, y: -0.065 },
  mobileTitle: { scale: 1, x: 0, y: 0.02 },
  mobileWalker: { scale: 0.9, x: 0, y: 0.008 },
  mobilePrompt: { top: 0.73, scale: 0.8 }
};
export const MOBILE_LANDING_TUNE_DEFAULTS = Object.fromEntries(Object.entries(LANDING_TUNE_DEFAULTS).map(([group, values]) => [group, { ...values, ...(MOBILE_CHANGES[group] || {}) }]));
// a phone's panel: everything but the desktop's prompt height (mobilePrompt has its own)
const getIsShown = (group, isMobile) => (isMobile ? group != "pressKey" : !MOBILE_TUNE_GROUPS.includes(group));
const RANGES = {
  joiner: { both: [-20, 20, 0.5], band: [-20, 20, 0.5], glow: [-20, 20, 0.5] },
  moon: { x: [600, 1700, 1], y: [120, 400, 1], radius: [8, 90, 1], darkSide: [0, 1.2, 0.01], glow: [0, 1.5, 0.01] },
  reflection: { x: [600, 1700, 1], y: [405, 760, 1], radius: [6, 70, 1] },
  cityscape: { y: [-30, 30, 0.5] },
  pressKey: { top: [0.5, 0.97, 0.005] },
  baseJoiner: { top: [150, 240, 0.5], height: [2, 60, 0.5], middle: [200, 400, 0.5], topWidth: [100, 700, 1], bottomWidth: [100, 700, 1], solid: [0, 1, 0.01], opacity: [0, 1, 0.01] },
  kaijuLeft: { x: [300, 1500, 1], y: [404, 760, 1], height: [20, 220, 1], waterRow: [150, 380, 1], fireX: [-60, 60, 0.5], fireY: [-60, 60, 0.5], fireScale: [0.2, 3, 0.05], fireAngle: [-30, 120, 1] },
  kaijuRight: { x: [300, 1500, 1], y: [404, 760, 1], height: [20, 220, 1], waterRow: [150, 380, 1], fireX: [-60, 60, 0.5], fireY: [-60, 60, 0.5], fireScale: [0.2, 3, 0.05], fireAngle: [-30, 120, 1] },
  kaiju: { show: [0, 1, 1] }, // (a 0 to 1 by 1: a checkbox)
  buoy: { x: [300, 1500, 1], y: [404, 760, 1], size: [0.5, 3, 0.05] },
  mobileFrame: { zoom: [0.5, 2.5, 0.01], x: [-0.5, 0.5, 0.005], y: [-0.5, 0.5, 0.005] },
  mobileScene: { zoom: [0.5, 2.5, 0.01], x: [-0.5, 0.5, 0.005], y: [-0.5, 0.5, 0.005] },
  mobileLogo: { scale: [0.3, 3, 0.01], x: [-0.5, 0.5, 0.005], y: [-0.5, 0.5, 0.005] },
  mobileTitle: { scale: [0.3, 3, 0.01], x: [-0.5, 0.5, 0.005], y: [-0.5, 0.5, 0.005] },
  mobileWalker: { scale: [0.3, 3, 0.01], x: [-0.5, 0.5, 0.005], y: [-0.5, 0.5, 0.005] },
  mobilePrompt: { top: [0.3, 0.97, 0.005], scale: [0.3, 2, 0.01] }
};
const STORE_KEY = "kaiju-landing-tune";
const MOBILE_STORE_KEY = "kaiju-landing-tune-mobile"; // (a phone's own: its changes never reach the desktop's)
const getStoreKey = () => (getIsTouchLayout() ? MOBILE_STORE_KEY : STORE_KEY);

// (read as the app loads: the landing's redirect to /home drops the query, and the panel unmounted on the next render)
const IS_TUNING = typeof window != "undefined" && new URLSearchParams(window.location.search).has("tune");
// (dev only: the built game has no tuner, and leaves it out. 2026-12-13)
export const getIsTunePanel = () => import.meta.env.DEV && (IS_TUNING || new URLSearchParams(window.location.search).has("tune"));

const copyDefaults = () => JSON.parse(JSON.stringify(getIsTouchLayout() ? MOBILE_LANDING_TUNE_DEFAULTS : LANDING_TUNE_DEFAULTS));

// (the defaults, or with ?tune, what was last set here; anything unreadable falls back to the defaults)
export const loadLandingTune = () => {
  const tune = copyDefaults();
  if (!getIsTunePanel()) return tune;
  tune.kaiju.show = 1; // (the Kaiju shown held, to set them, unless turned off)
  try {
    const saved = JSON.parse(window.localStorage.getItem(getStoreKey()) || "{}");
    Object.keys(tune).forEach(group => Object.keys(tune[group]).forEach(key => {
      const value = saved[group] && saved[group][key];
      if (typeof value == "number" && isFinite(value)) tune[group][key] = value;
    }));
  } catch (error) { /* (no storage here: the defaults) */ }
  return tune;
};

const saveLandingTune = tune => {
  try { window.localStorage.setItem(getStoreKey(), JSON.stringify(tune)); } catch (error) { /* (not kept) */ }
};

const Panel = styled.div`
  position: fixed;
  ${props => (props.$isLeft ? "left" : "right")}: 10px; /* (moved to either side, to see what's under it: Jamie) */
  bottom: 10px;
  z-index: 50;
  width: 260px;
  max-height: calc(100dvh - 20px);
  overflow-y: auto;
  padding: 8px 10px;
  font: 11px monospace;
  color: #bfe9c8;
  background: rgba(8, 12, 10, 0.9);
  border: 1px solid #2d5a3c;
  cursor: default;
  fieldset { margin: 4px 0; padding: 4px 6px; border: 1px solid #2d5a3c; }
  legend { color: white; }
  label { display: grid; grid-template-columns: 52px 1fr 58px; gap: 6px; align-items: center; }
  input[type="range"] { width: 100%; }
  /* (an exact value typed in: Jamie) */
  input[type="text"] { width: 100%; box-sizing: border-box; font: 11px monospace; color: #bfe9c8; background: #0d1a12; border: 1px solid #2d5a3c; text-align: right; }
  button { margin: 4px 4px 0 0; font: 11px monospace; cursor: pointer; }
`;

const stop = event => event.stopPropagation();

// an exact value typed in (Jamie): its own text while typed ("-", "0." on the way to a number), set once it reads as one
// (past the slider's ends too); Enter or leaving it shows the value in use again
const NumberBox = ({ value, step, onValue }) => {
  const [draft, setDraft] = useState(undefined);
  const commit = () => setDraft(undefined);
  return (
    <input
      type="text"
      inputMode="decimal"
      value={draft ?? String(value)}
      onFocus={event => event.target.select()}
      onChange={event => {
        const text = event.target.value;
        setDraft(text);
        const number = Number(text);
        if (text.trim() !== "" && isFinite(number)) onValue(number);
      }}
      onBlur={commit}
      onKeyDown={event => {
        if (event.key == "Enter") commit();
        if (event.key == "ArrowUp" || event.key == "ArrowDown") {
          event.preventDefault();
          setDraft(undefined);
          onValue(+(value + (event.key == "ArrowUp" ? step : -step)).toFixed(4));
        }
      }}
    />
  );
};
const SIDE_KEY = "kaiju-landing-tune-side";
const getIsLeftSaved = () => {
  try { return window.localStorage.getItem(SIDE_KEY) == "left"; } catch (error) { return false; }
};

export const LandingTuner = ({ tune, setTune, onFlash = undefined }) => {
  const set = (group, key, value) => setTune(all => {
    const next = { ...all, [group]: { ...all[group], [key]: value } };
    saveLandingTune(next);
    return next;
  });
  const [isLeft, setIsLeft] = useState(getIsLeftSaved);
  const moveSide = () => {
    const next = !isLeft;
    setIsLeft(next);
    try { window.localStorage.setItem(SIDE_KEY, next ? "left" : "right"); } catch (error) { /* (not kept) */ }
  };
  const reset = () => {
    const next = copyDefaults();
    saveLandingTune(next);
    setTune(next);
  };
  // (a phone: only the mobile settings, and the panel can fold away to see the whole shot)
  const isMobile = getIsTouchLayout();
  const [isFolded, setIsFolded] = useState(false);
  const copyValues = () => {
    const text = JSON.stringify(tune);
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text);
    else window.prompt("Copy these values", text); // (a phone on the local address: no clipboard there)
  };
  if (isFolded) return <Panel $isLeft={isLeft} style={{ width: "auto" }} onClick={stop} onPointerDown={stop} aria-label="Landing tuner"><button onClick={() => setIsFolded(false)}>Tune</button></Panel>;
  return (
    <Panel $isLeft={isLeft} onClick={stop} onPointerDown={stop} onKeyDown={stop} onKeyUp={stop} aria-label="Landing tuner">
      <div>{isMobile ? "Mobile: the phone's own settings (the desktop's untouched)" : "Desktop (?device=phone for the mobile settings)"}</div>
      {Object.entries(RANGES).filter(([group]) => getIsShown(group, isMobile)).map(([group, keys]) => (
        <fieldset key={group}>
          <legend>{group}</legend>
          {Object.entries(keys).map(([key, [low, high, step]]) => (
            <label key={key}>
              {key}
              {low == 0 && high == 1 && step == 1 ? <input type="checkbox" checked={tune[group][key] > 0} onChange={event => set(group, key, event.target.checked ? 1 : 0)} /> : <input type="range" min={low} max={high} step={step} value={tune[group][key]} onChange={event => set(group, key, Number(event.target.value))} />}
              <NumberBox value={tune[group][key]} step={step} onValue={value => set(group, key, value)} />
            </label>
          ))}
        </fieldset>
      ))}
      <button onClick={copyValues}>Copy values</button>
      {isMobile && <button onClick={() => setIsFolded(true)}>Hide</button>}
      <button onClick={moveSide}>{isLeft ? "Move right →" : "← Move left"}</button>
      <button onClick={() => window.confirm(isMobile ? "Reset all the phone's values?" : "Reset all the values?") && reset()}>Reset all</button>
      {onFlash && <button onClick={onFlash}>Flash now</button>}
    </Panel>
  );
};
