import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getSavedVolume, saveVolume } from "Game/DataClasses/saveGame";
import styled, { css, keyframes } from "styled-components";
import { WIDE_SHOT } from "Game/DataClasses/Camera";
import SAVED_WINDOW from "Game/DataClasses/playWindow.json";
import { APARTMENT_TRIAL } from "Game/DataClasses/apartmentTrial";
import { CrtScreen } from "Components/CrtPower";
import { GLITCH_SECONDS, glitchEdge, glitchSlices } from "Components/glitchKeyframes";
import { setAudioVolume } from "Utils/audio";
import { getMonitorLookVars, MONITOR_LOOK, MONITOR_PREVIEW, SAMPLE_OBJECTIVE, useMonitorLook } from "./monitorLook";

/*
  A dev tool for trying out smaller play areas: the part of the game frame the board fills.
  Its edges are fractions of the frame. Tiles stay the same size, so a smaller window shows less of the level.
*/
const WINDOW_LOOK = {
  minSize: 0.25, // the smallest the window can get, as a fraction of the frame
  handleSize: 1.4, // in cqw
  handleColor: "#ffd24a"
};


export const FULL_WINDOW = { left: 0, top: 0, right: 1, bottom: 1 };

// a little taller than it is wide, with a margin above and below, on a 16:9 frame.
// left of the middle: with the HUDs beside it, the two are centered together.
export const PORTRAIT_WINDOW = { left: 0.157, top: 0.04, right: 0.623, bottom: 0.96 };

/*
  The screen's design box (Jamie, 2026-11-25; layout phase 2): today's screen shape (the saved playWindow's, on the 16:9
  frame), at the screen's full height, in its middle. The views that fill the screen (the start screen's logo and buttons,
  the avatar select, the picker, the color vat, the Lab computer, the end screen, the credits) are laid out in it, so a
  wider screen (?screen=, the apartment's 1.253) shows them at the same size and place, with more round them: their
  backgrounds and the playfield fill the whole screen. On today's screen it is the screen exactly.
  (Not a container: what inside is sized from the game frame (cqw) stays so; what is sized from its box (%, its own
  container) gets this box.)
*/
export const SCREEN_DESIGN = { aspect: ((SAVED_WINDOW.right - SAVED_WINDOW.left) * 16) / ((SAVED_WINDOW.bottom - SAVED_WINDOW.top) * 9) };
export const DesignBox = styled.div`
  position: absolute;
  inset: 0;
  margin: auto;
  height: 100%;
  aspect-ratio: ${SCREEN_DESIGN.aspect};
  max-width: 100%;
`;

// a convenience for testing sizes: the game runs the same without it
// the window as Adjust window last left it, from the repo's own file: hard-coded as soon as it is saved
/*
  Trying another screen shape (Jamie, 2026-11-24; dev only): ?screen=1.253 in the address, the monitor's casing (the
  screen and its border) that many times as wide as it's tall, for this visit only, never saved. The screen keeps its
  height and its left edge; the border stays TV_LOOK.casingWidth. (On a 16:9 frame, as the game's is.)
*/
export const getTrialScreenShape = () => {
  const shape = import.meta.env.DEV && typeof window != "undefined" ? Number(new URLSearchParams(window.location.search).get("screen")) : 0;
  if (shape > 0.3 && shape < 4) return shape;
  return APARTMENT_TRIAL && APARTMENT_TRIAL.monitor.aspect ? APARTMENT_TRIAL.monitor.aspect : undefined; // (the apartment layout's: layout phase 3)
};
// ?apartment: each camera's place across the screen, as a share of the frame's width ('alone': the centered monitor's)
export const getTrialCameraShift = isSide => {
  if (!APARTMENT_TRIAL) return 0;
  const { dx = 0 } = APARTMENT_TRIAL.cameras[isSide ? "side" : "alone"] || {};
  return dx / 1920;
};
// and the whole view zoomed out (Jamie, 2026-11-24; dev only): ?zoom=0.85, the game frame (the monitor, the side elements
// and all) that much of its size, in the middle of the screen; the room round it follows the casing, so more of it shows
export const getTrialViewZoom = () => {
  const zoom = import.meta.env.DEV && typeof window != "undefined" ? Number(new URLSearchParams(window.location.search).get("zoom")) : 0;
  if (zoom >= 0.3 && zoom <= 1) return zoom;
  return APARTMENT_TRIAL ? APARTMENT_TRIAL.screenZoom : 1; // (the apartment layout's: layout phase 3)
};
const getTrialWindow = (saved, shape) => {
  // the casing's borders, as shares of the frame's width: both sides across, the top and the bottom down
  const across = (2 * TV_LOOK.casingSide) / 100;
  const down = (TV_LOOK.casingWidth + TV_LOOK.casingBottom) / 100;
  // (the thicker side and bottom borders kept inside the game frame, which clips: the screen in from the left by the side
  // border's extra, and its bottom up by the bottom border's, so the casing's outer edges stay where they were when the
  // border was casingWidth all round. Jamie, 2026-11-25: the left border looked thinner, cut off by the frame)
  const extraSide = (TV_LOOK.casingSide - TV_LOOK.casingWidth) / 100;
  const extraBottom = ((TV_LOOK.casingBottom - TV_LOOK.casingWidth) / 100) * (16 / 9); // (as a share of the frame's height)
  const bottom = saved.bottom - extraBottom;
  const heightInWidths = (bottom - saved.top) * (9 / 16);
  const width = shape * (heightInWidths + down) - across;
  // (?apartment: the side elements' camera moved across as in the layout)
  const left = saved.left + getTrialCameraShift(true) + extraSide;
  return { ...saved, left, bottom, right: Math.min(0.995, left + width) };
};
export const loadPlayWindow = () => {
  const shape = getTrialScreenShape();
  return shape ? getTrialWindow({ ...SAVED_WINDOW }, shape) : { ...SAVED_WINDOW };
};

// on the dev server, a moment after the last change, the new shape is written over that file
let saveTimeout;
export const savePlayWindow = playWindow => {
  if (!import.meta.env.DEV || getTrialScreenShape()) return; // (a trial shape is never saved)
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    fetch("/__play-window/save", { method: "POST", body: JSON.stringify(playWindow) }).catch(() => {
      // the window just won't be saved
    });
  }, 500);
};

const Window = styled.div`
  position: absolute;
  cursor: default; /* (the usual pointer on the screen; its border, which lets the mouse through, and the room round it
    have the eye, but for the buttons' hand: Utils/eyeCursor. Jamie, 2026-11-25) */
  z-index: 5; /* (the whole monitor over the hinged side units and their arms, which sit behind it: Jamie, playtest 29) */
  background: #000; /* (the room behind the monitor never shows through its screen: Jamie) */
`;

const Outline = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483646;
  pointer-events: none;
  outline: 0.15cqw dashed ${WINDOW_LOOK.handleColor};
`;

// an 80s-90s television around the window: a thick plastic casing, a rounded glass screen, scan lines and a rolling bar
export const TV_LOOK = {
  casingWidth: 3.2, // in cqw, the top's (chunkier, more 80s: Jamie, playtest 29; was 2.6. The screen itself unchanged)
  // the sides and the bottom thicker (Jamie, 2026-11-25: room for the speaker grilles and the volume buttons; a step
  // toward the casing's coming redesign). Was 3.2 all round
  casingSide: 4.6,
  casingBottom: 5.2,
  casingRadius: 2.7, // (a little squarer: was 3.2)
  screenRadius: 1.8,
  // (Jamie, 2026-12-01 mock-ups: warmer and a touch lighter, as the room lights it; was #1d1b1a and #4a4542)
  casing: "#2a2423",
  casingLight: "#5a514c",
  scanLineOpacity: 0.16,
  vignetteOpacity: 0.5,
  rollSeconds: 7, // the bright bar's trip down the screen
  rollOpacity: 0.06,
  // (Jamie, 2026-12-01 mock-ups) the lower part of the casing's sides steps in, below the speaker grilles
  stepIn: 0.9
};

/*
  The room's light on the plastic (Jamie, 2026-12-01, the mock-ups' "3D" color): the desk lamp's green from the upper
  left, as a specular edge where the casing turns toward it and a faint spill across it; the black light's purple from
  the back right, an ambient fill and a dim edge on the far sides. The same light on the side monitor and the console,
  so they all sit in the one room ('strength': less of the lamp's green, further from it).
*/
export const ROOM_LIGHT = { green: "130, 255, 115", purple: "165, 85, 235" };
// (the black light's purple: along the right side as it was, softer along the bottom, where it was too vivid. Jamie,
// playtest 46; one shadow at 0.38 for both before)
export const getRoomRim = (strength = 1) =>
  `inset 0.2cqw 0.2cqw 0.14cqw -0.04cqw rgba(${ROOM_LIGHT.green}, ${(0.5 * strength).toFixed(2)}), inset -0.18cqw 0 0.22cqw -0.05cqw rgba(${ROOM_LIGHT.purple}, 0.38), inset 0 -0.16cqw 0.3cqw -0.06cqw rgba(${ROOM_LIGHT.purple}, 0.17)`;

/*
  The hologram projector (Jamie, playtest 33): a round lens on the right border's face, low down.
  (Jamie, 2026-12-01 mock-ups) bigger, in a round housing that bulges past the casing's edge; a holo grid behind its
  glass: dark while the projector's off, its green grid lit while it's on (the dialogue panel's hologram showing: the
  panel sets data-holo-on on the page), glitching as the panel does.
*/
// ('clearCqw': its housing kept this far off the screen's edge, so it doesn't break the inner edge: Jamie's mock-up, playtest
// 46; it bulges out past the casing's stepped-in lower side instead. 'outCqw': its middle, out from the screen's edge)
export const HOLO_DOME = { down: 0.78, radiusCqw: 1.75, housingCqw: 2.9, clearCqw: 0.35 };
HOLO_DOME.outCqw = HOLO_DOME.housingCqw + HOLO_DOME.clearCqw;
const LensGlitch = styled.span`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  animation-duration: ${GLITCH_SECONDS}s;
  animation-iteration-count: infinite;
  animation-timing-function: steps(1, end);
  animation-name: ${props => props.$isEdge ? glitchEdge : glitchSlices};
  ${props => props.$isEdge
    ? css`border: 0.12cqw solid rgba(255, 60, 190, 0.6); box-shadow: 0.2cqw 0 0 rgba(60, 200, 255, 0.4);`
    : css`background: linear-gradient(to right, rgba(255, 60, 190, 0.35), rgba(109, 255, 160, 0.45) 35%, rgba(60, 200, 255, 0.4));`}
  :root:not([data-holo-on]) & { display: none; }
`;
const LensGrid = styled.span`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 300ms;
  background:
    radial-gradient(circle at 50% 50%, transparent 35%, rgba(0, 0, 0, 0.75) 100%),
    repeating-linear-gradient(to right, rgba(${ROOM_LIGHT.green}, 0.75) 0 0.08cqw, transparent 0.08cqw 0.5cqw),
    repeating-linear-gradient(to bottom, rgba(${ROOM_LIGHT.green}, 0.75) 0 0.08cqw, transparent 0.08cqw 0.5cqw),
    radial-gradient(circle at 50% 50%, rgba(60, 200, 90, 0.35), rgba(10, 50, 20, 0.6) 70%);
  :root[data-holo-on] & { opacity: 1; }
`;
const ProjectorDome = styled.div`
  position: absolute;
  left: calc(100% + ${HOLO_DOME.outCqw}cqw - ${HOLO_DOME.radiusCqw}cqw);
  top: calc(${HOLO_DOME.down * 100}% - ${HOLO_DOME.radiusCqw}cqw);
  width: ${HOLO_DOME.radiusCqw * 2}cqw;
  height: ${HOLO_DOME.radiusCqw * 2}cqw;
  z-index: 2147483002; /* (over the casing, as the siren and buttons are) */
  pointer-events: none;
  border-radius: 50%;
  /* off: dark glass, the grid behind it unlit */
  background:
    repeating-linear-gradient(to right, rgba(${ROOM_LIGHT.green}, 0.07) 0 0.08cqw, transparent 0.08cqw 0.5cqw),
    repeating-linear-gradient(to bottom, rgba(${ROOM_LIGHT.green}, 0.07) 0 0.08cqw, transparent 0.08cqw 0.5cqw),
    radial-gradient(circle at 50% 50%, #0e1410 0%, #050806 62%, #000 100%);
  box-shadow: 0 0 0 0.14cqw #0a0a0a, 0 0 0 0.26cqw #4a4542, inset 0 0.2cqw 0.4cqw rgba(0, 0, 0, 0.9);
  transition: box-shadow 300ms;
  /* the glint on its glass, over the grid */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(circle at 34% 30%, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.12) 9%, transparent 18%);
  }
  :root[data-holo-on] & {
    box-shadow: 0 0 0 0.14cqw #0a0a0a, 0 0 0 0.26cqw #4a4542, inset 0 0 0.4cqw rgba(${ROOM_LIGHT.green}, 0.8), 0 0 0.9cqw rgba(${ROOM_LIGHT.green}, 0.55);
  }
`;
const HoloLens = () => (
  <ProjectorDome data-holo-dome aria-hidden="true">
    <LensGrid />
    <LensGlitch />
    <LensGlitch $isEdge />
  </ProjectorDome>
);

// (each side its own thickness: TV_LOOK.casingWidth the top's, casingSide, casingBottom)
const CASING_INSET = `-${TV_LOOK.casingWidth}cqw -${TV_LOOK.casingSide}cqw -${TV_LOOK.casingBottom}cqw`;
const CASING_WIDTHS = `${TV_LOOK.casingWidth}cqw ${TV_LOOK.casingSide}cqw ${TV_LOOK.casingBottom}cqw`;

/*
  The casing as one piece (Jamie, 2026-12-01: the tabs looked like separate parts): the border, the tabs reaching onto
  the screen (round the buttons, the ticker and the siren) and the lens's housing are drawn in one body, under one
  outline and one shadow; the shadow falls in onto the screen along the whole inner edge, tabs and all. The parts take
  the border's own plastic, lined up with it (getPartMaterial), so no seam shows where they meet.
*/
const CasingBody = styled.div`
  position: absolute;
  inset: ${CASING_INSET};
  z-index: 2147483000;
  pointer-events: none;
  filter: drop-shadow(0 0 0.07cqw #070606) drop-shadow(0 0.45cqw 0.7cqw rgba(0, 0, 0, 0.72));
`;
// the border's ring, its lower sides stepped in (a clip-path set from its size)
const CasingShape = styled.div`
  position: absolute;
  inset: 0;
`;
const TvCasing = styled.div`
  position: absolute;
  inset: 0;
  border: solid ${TV_LOOK.casing};
  border-width: ${CASING_WIDTHS};
  border-radius: ${TV_LOOK.casingRadius}cqw;
`;

/*
  The casing's plastic (Jamie, 2026-11-15: it looked flat): lit from above, so a little lighter along the top and
  darker toward the bottom; a soft diagonal sheen across it; and a fine grain, like molded plastic. It IS the casing's
  ring (its own color under it all), drawn over the corners' fill; not over the screen. (Its first try lay under the
  corners' fill, with a light grain: a border round the border. Jamie)
  (Jamie, 2026-12-01) and the room's light on it: the lamp's green spilling in from the upper left, the black light's
  purple from the right.
*/
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.3' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.07'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>")`;
const SHEEN_LAYERS = [
  // (faint: the mock-ups' casing is an even warm brown, the colors mostly at its edges: getRoomRim)
  `radial-gradient(ellipse 45% 60% at 0% 0%, rgba(${ROOM_LIGHT.green}, 0.05), transparent 70%)`,
  `linear-gradient(to left, rgba(${ROOM_LIGHT.purple}, 0.05), transparent 40%)`,
  "linear-gradient(125deg, transparent 30%, rgba(255, 255, 255, 0.06) 40%, rgba(255, 255, 255, 0.02) 46%, transparent 54%)",
  "linear-gradient(to bottom, rgba(255, 255, 255, 0.06), transparent 25%, transparent 65%, rgba(0, 0, 0, 0.3))",
  GRAIN
];
export const CASING_SHEEN = `
  background: ${SHEEN_LAYERS.join(", ")}, ${TV_LOOK.casing};
  background-size: ${SHEEN_LAYERS.map(layer => layer == GRAIN ? "120px 120px" : "auto").join(", ")}, auto;
`;
// the same plastic on a part at (x, y) in the casing's box (cqw), each layer as big as the box and moved with it
const getPartMaterial = (box, x, y) => ({
  backgroundColor: TV_LOOK.casing,
  backgroundImage: SHEEN_LAYERS.join(", "),
  backgroundSize: SHEEN_LAYERS.map(layer => layer == GRAIN ? "120px 120px" : `${box.width}cqw ${box.height}cqw`).join(", "),
  backgroundPosition: SHEEN_LAYERS.map(() => `${-x}cqw ${-y}cqw`).join(", "),
  backgroundRepeat: SHEEN_LAYERS.map(layer => layer == GRAIN ? "repeat" : "no-repeat").join(", ")
});

const CasingSheen = styled.div`
  position: absolute;
  inset: 0;
  padding: ${CASING_WIDTHS};
  border-radius: ${TV_LOOK.casingRadius}cqw;
  ${CASING_SHEEN}
  /* the ring only: the whole box, less its middle (the screen) */
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
`;
// the room's light along the casing's outer edges (getRoomRim)
const RoomRim = styled.div`
  position: absolute;
  inset: 0;
  border-radius: ${TV_LOOK.casingRadius}cqw;
  box-shadow: ${getRoomRim()};
`;

// the glass's darker edge, in its rounded corners (its box: the screen's, in the casing's). The corners outside the
// rounded glass are casing: CasingParts fills them with the border's own plastic (a flat fill showed as a patch once the
// room's light was on it)
const ScreenCorners = styled.div`
  position: absolute;
  inset: ${CASING_WIDTHS};
  border-radius: ${TV_LOOK.screenRadius}cqw;
  box-shadow: inset 0 0 1.5cqw rgba(0, 0, 0, 0.9);
`;

// a part of the casing (a tab, the lens's housing, a fillet), placed and given its plastic in CasingParts
const CasingPart = styled.div`
  position: absolute;
`;
// where a tab meets the screen's edge, a little concave curve fills the corner, so the tab grows out of the border
const FILLET_CQW = 0.6;
// how far a part reaches back over the border it grows from (no seam where their edges would meet)
const OVERLAP_CQW = 0.12;
// a tab's side where it crosses the screen's edge: in from its widest by this much (its bottom corners round, 'radius';
// 'below': how far it reaches onto the screen)
const getEdgeInset = (radius, below) => below >= radius ? 0 : radius - Math.sqrt(Math.max(0, radius * radius - (radius - below) * (radius - below)));

/*
  The parts, from the screen's size and the monitor's proportions (MONITOR_LOOK), in the casing's box ('box', cqw):
  the buttons' tab (its size measured: 'buttonsBox'), the ticker's, the siren's round one, the lens's housing.
*/
const CasingParts = ({ box, screen, buttonsBox }) => {
  const { casingSide: side, casingWidth: topWidth } = TV_LOOK;
  const { ticker, siren } = MONITOR_LOOK;
  const parts = [];
  const addTab = (key, x, y, width, height, radius) => {
    parts.push(<CasingPart key={key} style={{ left: `${side + x}cqw`, top: `${topWidth + y}cqw`, width: `${width}cqw`, height: `${height}cqw`, borderRadius: `${radius}cqw`, ...getPartMaterial(box, side + x, topWidth + y) }} />);
    // its fillets, where it comes down past the screen's top edge
    const below = y + height;
    if (below <= 0.05) return;
    const size = Math.min(FILLET_CQW, below);
    const inset = getEdgeInset(radius, below);
    [[x + inset - size, "0 100%"], [x + width - inset, "100% 100%"]].forEach(([fx, at], k) => {
      // (not inside a screen corner's curve: two curves meeting there left a spike)
      if (fx < TV_LOOK.screenRadius || fx + size > screen.width - TV_LOOK.screenRadius) return;
      const mask = `radial-gradient(circle ${size}cqw at ${at}, transparent 98%, #000 100%)`;
      parts.push(<CasingPart key={`${key}-fillet-${k}`} style={{ left: `${side + fx}cqw`, top: `${topWidth - OVERLAP_CQW}cqw`, width: `${size}cqw`, height: `${size + OVERLAP_CQW}cqw`, WebkitMaskImage: mask, maskImage: mask, ...getPartMaterial(box, side + fx, topWidth - OVERLAP_CQW) }} />);
    });
  };
  // the screen's four corners outside its rounded glass: squares with a quarter circle cut from them
  // (each a hair bigger, out over the border: two edges meeting on one line left a faint seam)
  const r = TV_LOOK.screenRadius;
  const e = OVERLAP_CQW;
  [[-e, -e, "100% 100%"], [screen.width - r, -e, "0 100%"], [-e, screen.height - r, "100% 0"], [screen.width - r, screen.height - r, "0 0"]].forEach(([cx, cy, at], k) => {
    const mask = `radial-gradient(circle ${r}cqw at ${at}, transparent 98%, #000 100%)`;
    parts.push(<CasingPart key={`corner-${k}`} style={{ left: `${side + cx}cqw`, top: `${topWidth + cy}cqw`, width: `${r + e}cqw`, height: `${r + e}cqw`, WebkitMaskImage: mask, maskImage: mask, ...getPartMaterial(box, side + cx, topWidth + cy) }} />);
  });
  if (buttonsBox) addTab("buttons", buttonsBox.x, buttonsBox.y, buttonsBox.width, buttonsBox.height, 0.35 + MONITOR_LOOK.buttons.pad);
  const tickerHeight = ticker.height + 2 * ticker.pad;
  addTab("ticker", screen.width - ticker.right - ticker.width - ticker.pad, ticker.top - ticker.pad, ticker.width + 2 * ticker.pad, tickerHeight, tickerHeight / 2);
  // the round ones: the siren's, and the lens's housing
  const addRound = (key, cx, cy, radius, extra = {}) => {
    const x = cx - radius, y = cy - radius;
    parts.push(<CasingPart key={key} style={{ left: `${x}cqw`, top: `${y}cqw`, width: `${2 * radius}cqw`, height: `${2 * radius}cqw`, borderRadius: "50%", ...getPartMaterial(box, x, y), ...extra }} />);
  };
  addRound("siren", side + screen.width - siren.right, topWidth + screen.height - siren.bottom, siren.size / 2 + siren.pad);
  // (the black light's purple along its outer side, as on the right speaker's tab above it: Jamie, playtest 46)
  addRound("lens", side + screen.width + HOLO_DOME.outCqw, topWidth + screen.height * HOLO_DOME.down, HOLO_DOME.housingCqw, { boxShadow: `inset -0.18cqw 0 0.22cqw -0.05cqw rgba(${ROOM_LIGHT.purple}, 0.38)` });
  return parts;
};

// where the lower sides step in: a little below the speaker grilles (in the casing's box, cqw)
const getStepY = screen => TV_LOOK.casingWidth + (screen.height * HOLO_DOME.down - HOLO_DOME.radiusCqw + SPEAKER.heightCqw) / 2 + 1;
// and where they step out again, a little above the grilles: the speakers stand out from the casing as tabs, its sides
// above them stepped in too (Jamie's mock-up, playtest 46)
const getTopStepY = screen => TV_LOOK.casingWidth + (screen.height * HOLO_DOME.down - HOLO_DOME.radiusCqw - SPEAKER.heightCqw) / 2 - 1;
// the casing's ring, its sides stepped in above and below the speakers (TV_LOOK.stepIn), with a short slant at each step
// (Jamie, 2026-12-01 mock-ups; the top step: playtest 46)
const getStepClip = (box, screen) => {
  const s = TV_LOOK.stepIn;
  const y = getStepY(screen);
  const t = getTopStepY(screen);
  const { width: w, height: h } = box;
  return `polygon(${s}cqw 0, ${w - s}cqw 0, ${w - s}cqw ${t - s}cqw, ${w}cqw ${t}cqw, ${w}cqw ${y}cqw, ${w - s}cqw ${y + s}cqw, ${w - s}cqw ${h}cqw, ${s}cqw ${h}cqw, ${s}cqw ${y + s}cqw, 0 ${y}cqw, 0 ${t}cqw, ${s}cqw ${t - s}cqw)`;
};
// the room's light along the stepped-in sides above the speakers (the ring's own rim is cut off there): the lamp's green on
// the left, the black light's purple on the right
const getUpperRimStyles = (box, screen) => {
  const { stepIn: s, casingRadius } = TV_LOOK;
  const height = getTopStepY(screen) - s + 1;
  const common = { position: "absolute", top: 0, width: `${casingRadius}cqw`, height: `${height}cqw`, clipPath: "inset(0 0 1cqw 0)" };
  return [
    { ...common, left: `${s}cqw`, borderTopLeftRadius: `${casingRadius - s}cqw`, boxShadow: `inset 0.2cqw 0 0.14cqw -0.04cqw rgba(${ROOM_LIGHT.green}, 0.5)` },
    { ...common, left: `${box.width - s - casingRadius}cqw`, borderTopRightRadius: `${casingRadius - s}cqw`, boxShadow: `inset -0.18cqw 0 0.22cqw -0.05cqw rgba(${ROOM_LIGHT.purple}, 0.38)` }
  ];
};
// the lamp's green along the stepped-in lower left edge (the ring's own rim is cut off there)
const getLowerRimStyle = (box, screen) => {
  const { stepIn: s, casingRadius } = TV_LOOK;
  // (begun a little above the step and that part clipped away: the inset light's blur along its top edge drew a line
  // across the casing at the step. Jamie, playtest 46, by the left speaker)
  const y = getStepY(screen) + s - 1;
  return { position: "absolute", left: `${s}cqw`, top: `${y}cqw`, width: `${casingRadius}cqw`, height: `${box.height - y}cqw`, borderBottomLeftRadius: `${casingRadius - s}cqw`, boxShadow: `inset 0.2cqw 0 0.14cqw -0.04cqw rgba(${ROOM_LIGHT.green}, 0.5)`, clipPath: "inset(1cqw 0 0 0)" };
};

const roll = keyframes`
  from { top: -15%; }
  to { top: 100%; }
`;

// over the picture: fine scan lines and a darker edge, as on curved glass
const ScreenGlass = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482990;
  overflow: hidden;
  pointer-events: none;
  border-radius: ${TV_LOOK.screenRadius}cqw;
  background:
    radial-gradient(ellipse at center, transparent 58%, rgba(0, 0, 0, ${TV_LOOK.vignetteOpacity}) 100%),
    repeating-linear-gradient(to bottom, rgba(0, 0, 0, ${TV_LOOK.scanLineOpacity}) 0 1px, transparent 1px 3px);
`;

const RollingBar = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  height: 15%;
  background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, ${TV_LOOK.rollOpacity}), transparent);
  animation: ${roll} ${TV_LOOK.rollSeconds}s linear infinite;
`;

/*
  The Kaiju siren (Jamie, 2026-12-01 mock-ups and reference): a police beacon on the screen's bottom right corner,
  breaking the casing's inner edge, set in a round tab of the casing (CasingParts). A CYLINDER of red glass standing
  out of the casing toward the viewer, not a ball (Jamie): its flat top seen nearly end-on, and, as it's low and to
  the right of the eye, a sliver of its side showing up and to the left. Inside: a bulb, and a mirror behind it that
  turns in place. On (whenever the border flashes red: a Kaiju fight, the Agent's radio call with Kaiju coming), the
  mirror turns, its beam sweeping round inside the glass and out across the casing, and the glass flashes with the
  border's beat (Jamie liked the stand-in's flash). Size, place, color and brightness: MONITOR_LOOK.siren.
*/
const SIREN_SECONDS = 1.1; // the same beat as the border's pulse; one turn of the mirror
const SIREN_DEPTH = 0.11; // how much of the cylinder's side shows, as a share of its size
const sirenFlash = keyframes`
  0%, 100% { filter: brightness(1); box-shadow: 0 0 0 transparent; }
  50% { filter: brightness(1.8); box-shadow: 0 0 calc(var(--siren-size) * 0.35) rgba(255, 40, 40, 0.7); }
`;
const sirenSpin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;
const SirenBox = styled.div`
  position: absolute;
  z-index: 2147483002;
  pointer-events: none;
`;
// the glass and all, dimmed by its brightness (the beam isn't: it's light)
const SirenBody = styled.div`
  position: absolute;
  inset: 0;
  filter: brightness(var(--siren-bright));
`;
// the rubber ring it stands in
const SirenGasket = styled.div`
  position: absolute;
  inset: -4%;
  border-radius: 50%;
  background: radial-gradient(circle, #050505 60%, #1a1717 72%, #0b0a0a 100%);
  box-shadow: inset 0 0.1cqw 0.15cqw rgba(255, 255, 255, 0.08);
`;
/*
  The cylinder's side: the outline round its base and its top (the hull of the two circles), shaded across as round
  glass is, with a bright line down it. It tapers (Jamie, playtest 46): the top's radius SIREN_TAPER of the base's, so
  the red casing narrows toward the viewer and its side shows all round, most up and to the left.
*/
const SIREN_TAPER = 0.8;
// the hull's path in a 100 x 100 box (the base: the whole box)
const getSirenHullPath = () => {
  const r1 = 50, r2 = 50 * SIREN_TAPER;
  const lean = (SIREN_DEPTH * 100) / Math.SQRT2;
  const c1 = [50, 50], c2 = [50 + lean, 50 + lean];
  const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  if (d <= r1 - r2) return `M 0 50 A 50 50 0 1 0 100 50 A 50 50 0 1 0 0 50 Z`;
  const toward = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]);
  const spread = Math.acos((r1 - r2) / d);
  const at = (c, r, angle) => `${(c[0] + r * Math.cos(angle)).toFixed(2)} ${(c[1] + r * Math.sin(angle)).toFixed(2)}`;
  const a = toward + spread, b = toward - spread;
  return `M ${at(c1, r1, a)} L ${at(c2, r2, a)} A ${r2} ${r2} 0 0 0 ${at(c2, r2, b)} L ${at(c1, r1, b)} A ${r1} ${r1} 0 1 0 ${at(c1, r1, a)} Z`;
};
const SIREN_HULL = getSirenHullPath();
const SirenWallSvg = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
`;
const SirenWall = () => (
  <SirenWallSvg viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs>
      {/* (across the axis, which leans to the lower right: so from the lower left to the upper right) */}
      <linearGradient id="siren-wall-shade" x1="15" y1="85" x2="85" y2="15" gradientUnits="userSpaceOnUse">
        <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--siren-color) 45%, black)" }} />
        <stop offset="0.42" style={{ stopColor: "color-mix(in srgb, var(--siren-color) 90%, black)" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--siren-color) 35%, black)" }} />
      </linearGradient>
      <linearGradient id="siren-wall-glint" x1="15" y1="85" x2="85" y2="15" gradientUnits="userSpaceOnUse">
        <stop offset="0.2" stopColor="rgb(255, 220, 210)" stopOpacity="0" />
        <stop offset="0.27" stopColor="rgb(255, 220, 210)" stopOpacity="0.28" />
        <stop offset="0.34" stopColor="rgb(255, 220, 210)" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={SIREN_HULL} fill="url(#siren-wall-shade)" stroke="rgba(0, 0, 0, 0.5)" strokeWidth="1.2" />
    <path d={SIREN_HULL} fill="url(#siren-wall-glint)" />
  </SirenWallSvg>
);
// its flat top, toward the viewer: see-through red, flat (not a ball's shading), fine fresnel rings, a straight glint
const SirenTop = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  overflow: hidden;
  background: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--siren-color) 92%, white), var(--siren-color) 60%, color-mix(in srgb, var(--siren-color) 70%, black));
  box-shadow: inset 0 0 0 0.12cqw color-mix(in srgb, var(--siren-color) 50%, black), inset 0 0 calc(var(--siren-size) * 0.08) rgba(0, 0, 0, 0.45);
  ${props => props.$isOn && css`animation: ${sirenFlash} ${SIREN_SECONDS}s ease-in-out infinite;`}
`;
// inside: the mirror, a curved dish behind the bulb, turning when on
const SirenMirror = styled.div`
  position: absolute;
  inset: 18%;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 50%, transparent 38%, rgba(235, 225, 225, 0.5) 41%, rgba(120, 100, 100, 0.45) 56%, transparent 60%);
  clip-path: inset(0 55% 0 0);
  ${props => props.$isOn && css`animation: ${sirenSpin} ${SIREN_SECONDS}s linear infinite;`}
`;
const SirenBulb = styled.div`
  position: absolute;
  inset: 42%;
  border-radius: 50%;
  background: ${props => props.$isOn ? "radial-gradient(circle, #fff6ee, #ffb0a0 60%, #ff5040)" : "radial-gradient(circle, #6a2020, #2a0808)"};
  box-shadow: ${props => props.$isOn ? "0 0 0.6cqw 0.2cqw rgba(255, 150, 130, 0.8)" : "none"};
`;
// the glass over it all: fresnel rings and the glint
const SirenGlass = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background:
    linear-gradient(118deg, transparent 20%, rgba(255, 255, 255, 0.34) 25%, rgba(255, 255, 255, 0.1) 31%, transparent 35%),
    repeating-radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.07) 0 0.05cqw, transparent 0.05cqw 0.42cqw),
    color-mix(in srgb, var(--siren-color) 30%, transparent);
`;
// the beam: inside the glass, from the bulb out, turning with the mirror (not dimmed: it's light)
const SirenBeam = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  mix-blend-mode: screen;
  /* (a broad fan off the mirror, brightest in its middle, not a thin radar line) */
  background:
    radial-gradient(circle at 50% 50%, rgba(255, 235, 225, 0.5) 0 12%, transparent 30%),
    conic-gradient(from 35deg at 50% 50%, transparent 0deg, rgba(255, 170, 150, 0.45) 25deg, rgba(255, 230, 215, 0.85) 55deg, rgba(255, 170, 150, 0.45) 85deg, transparent 110deg 360deg);
  animation: ${sirenSpin} ${SIREN_SECONDS}s linear infinite;
`;
// and out across the casing round it
const SirenSweep = styled.div`
  position: absolute;
  inset: -65%;
  border-radius: 50%;
  mix-blend-mode: screen;
  background: conic-gradient(from 35deg at 50% 50%, transparent 0deg, rgba(255, 50, 40, 0.5) 55deg, transparent 110deg 360deg);
  -webkit-mask-image: radial-gradient(circle, transparent 28%, #000 32%, transparent 72%);
  mask-image: radial-gradient(circle, transparent 28%, #000 32%, transparent 72%);
  animation: ${sirenSpin} ${SIREN_SECONDS}s linear infinite;
`;
const KaijuSiren = ({ isOn }) => {
  const { size, right, bottom, color, brightness } = MONITOR_LOOK.siren;
  const shift = (SIREN_DEPTH * size) / Math.SQRT2; // the top stands out toward the lower right of its base
  // (and is smaller than it: the taper)
  const top = { transform: `translate(${shift}cqw, ${shift}cqw) scale(${SIREN_TAPER})` };
  return (
    <SirenBox aria-hidden="true" style={{ width: `${size}cqw`, height: `${size}cqw`, right: `${right - size / 2}cqw`, bottom: `${bottom - size / 2}cqw`, "--siren-color": color, "--siren-bright": brightness, "--siren-size": `${size}cqw` }}>
      <SirenBody>
        <SirenGasket />
        <SirenWall />
        <SirenTop $isOn={isOn} style={top}>
          <SirenMirror $isOn={isOn} />
          <SirenBulb $isOn={isOn} />
          <SirenGlass />
        </SirenTop>
      </SirenBody>
      {isOn && (
        <>
          <SirenBeam style={top} />
          <SirenSweep style={top} />
        </>
      )}
    </SirenBox>
  );
};

/*
  A mock-up toward the casing's redesign (Jamie, 2026-11-25; early-90s TV / monitor):
  - speaker grilles in both side borders: rows of round holes punched into the plastic, each dark inside, shadowed
    under its top lip and catching a little light on its bottom one, so they read as holes, not dots;
  - volume buttons in the bottom border, toward the right: two round, domed buttons, "-" on the left and "+" on the
    right, faded white, and between them on the casing a faded speaker icon. They press in, and do nothing yet.
*/
/*
  (Jamie, 2026-11-25, after the first try's straight grid: curved and flowing, as late-90s monitors' grilles) slanted,
  angular slots set along a curve: the column bows, swelling in the middle and tapering to a point at both ends, each
  row a little offset from the last, the slots smaller toward the ends. Mirrored on the left. Each slot: a light lip
  under it, the dark hole, darker at its top (in shadow under the plastic).
*/
// (Jamie, 2026-11-25, fourth try: both long sides straight, parallel to the screen; the outer side runs lower than
// the inner; the bottom a straight slant from the inner side's bottom down to the outer side's, at 'bottomAngle' to the
// monitor's bottom edge; whole slots, so that slant steps, jagged) 'top': where it starts, of the screen's height (its
// low point ends above the hologram lens on the right, at HOLO_DOME.down)
const SPEAKER = { widthCqw: 3.4, heightCqw: 27, rows: 26, slot: 13, thickness: 0.55, slant: 0.32, gap: 1.6, inner: 6, bottomAngle: 35 };
const SPEAKER_SLOTS = (() => {
  const slots = [];
  const { rows, slot, thickness, slant, gap, inner, bottomAngle } = SPEAKER;
  const width = 100;
  const height = (100 * SPEAKER.heightCqw) / SPEAKER.widthCqw;
  const step = slot * gap;
  const columns = Math.floor((width - inner - 4 - slot) / step) + 1;
  const firstX = inner + slot / 2 + slot * slant;
  const lastX = firstX + (columns - 1) * step;
  // the bottom's slant: the outer side's bottom at the last row, the inner side's higher by the angle
  const rise = Math.tan((bottomAngle * Math.PI) / 180);
  const rowStep = height / rows;
  const outerBottom = height - rowStep / 2;
  const smooth = t => t * t * (3 - 2 * t);
  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * rowStep;
    // the top rounds in over its first rows, from the inner side out
    const cap = smooth(Math.min(1, (row + 1) / 3));
    for (let column = 0; column < columns; column++) {
      const x = firstX + column * step;
      if (column > (columns - 1) * cap + 0.01) continue;
      // below the slant (the line from the inner bottom down to the outer bottom): no slot
      const slantY = outerBottom - (lastX - x) * rise;
      if (y > slantY + rowStep * 0.35) continue;
      slots.push({ x, y, length: slot, thickness: slot * thickness, slant: slant * slot });
    }
  }
  return { slots, width, height };
})();
// (Jamie, 2026-11-25: up, with even room above it, to the top border, and below it, to the hologram lens on the right
// border: the space between the screen's top and the lens's top, less the grille, split in two; 'top' no longer used)
const SpeakerBox = styled.svg`
  position: absolute;
  top: calc((${HOLO_DOME.down * 100}% - ${HOLO_DOME.radiusCqw}cqw - ${SPEAKER.heightCqw}cqw) / 2);
  width: ${SPEAKER.widthCqw}cqw;
  height: ${SPEAKER.heightCqw}cqw;
  z-index: 2147483002;
  pointer-events: none;
  overflow: visible;
`;
// one slot: a slanted, rounded parallelogram, as the plastic was punched
const getSlotPath = ({ x, y, length, thickness, slant }) => {
  const halfLength = length / 2;
  const halfThickness = thickness / 2;
  return `M${x - halfLength + slant} ${y - halfThickness} L${x + halfLength + slant} ${y - halfThickness} L${x + halfLength - slant} ${y + halfThickness} L${x - halfLength - slant} ${y + halfThickness} Z`;
};
const SpeakerGrille = ({ isMirrored = false, style = undefined }) => (
  <SpeakerBox viewBox={`0 0 ${SPEAKER_SLOTS.width} ${SPEAKER_SLOTS.height}`} preserveAspectRatio="none" style={{ ...style, transform: isMirrored ? "scaleX(-1)" : undefined }} aria-hidden="true">
    <defs>
      <linearGradient id="speakerHole" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" />
        <stop offset="0.6" stopColor="#060505" />
        <stop offset="1" stopColor="#151313" />
      </linearGradient>
    </defs>
    {/* the lips: a faint light edge just under each slot */}
    {SPEAKER_SLOTS.slots.map((slot, k) => <path key={`lip ${k}`} d={getSlotPath({ ...slot, y: slot.y + 1.6 })} fill="rgba(255, 250, 240, 0.1)" strokeLinejoin="round" stroke="rgba(255, 250, 240, 0.1)" strokeWidth="1.2" />)}
    {SPEAKER_SLOTS.slots.map((slot, k) => <path key={k} d={getSlotPath(slot)} fill="url(#speakerHole)" strokeLinejoin="round" stroke="#030303" strokeWidth="1.4" />)}
  </SpeakerBox>
);
// (Jamie, 2026-11-25: at the left of the bottom border, over-sized; they start just right of the room's Kaiju Kola can,
// which stands in front of the casing's bottom left corner: it reaches about 5.6cqw in from the screen's left edge)
// ('liftCqw': up from the bottom border's middle, to the middle of its lit part: its foot shades dark. Jamie, 2026-11-25)
// (Jamie, 2026-11-25: a little smaller, 2.3, was 2.7)
const VOLUME = { buttonCqw: 2.3, gapCqw: 3.2, leftCqw: 7, liftCqw: 0.5, craterShare: 0.62 };
const VolumeBox = styled.div`
  position: absolute;
  left: ${VOLUME.leftCqw}cqw;
  bottom: calc(-${TV_LOOK.casingBottom / 2}cqw - ${VOLUME.buttonCqw / 2}cqw + ${VOLUME.liftCqw}cqw);
  z-index: 2147483002;
  display: flex;
  align-items: center;
  gap: ${VOLUME.gapCqw / 2}cqw;
`;
/*
  A button (Jamie, 2026-11-25, its second look): a flat ring flush with the casing's face, only a fine dark seam round
  it where it's set in; in its middle a shallow crater, going in. The light comes from above and to the left, so the
  crater's top left wall is in shadow and its bottom right wall catches a little light; its floor, a touch lighter.
  Pressed, the whole button sinks a hair and the crater's shadow deepens.
*/
const VolumeButton = styled.button`
  position: relative;
  width: ${VOLUME.buttonCqw}cqw;
  height: ${VOLUME.buttonCqw}cqw;
  padding: 0;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  background: ${TV_LOOK.casing};
  box-shadow:
    0 0 0 0.07cqw #090808,
    0 0.05cqw 0 0.07cqw rgba(255, 250, 240, 0.04),
    inset 0 0.05cqw 0 rgba(255, 250, 240, 0.045);
  &:active {
    box-shadow: 0 0 0 0.07cqw #090808, inset 0 0.08cqw 0.12cqw rgba(0, 0, 0, 0.5);
  }
  &:active > span {
    box-shadow:
      inset 0.14cqw 0.2cqw 0.32cqw rgba(0, 0, 0, 0.85),
      inset -0.05cqw -0.06cqw 0.08cqw rgba(255, 250, 240, 0.035);
  }
`;
const Crater = styled.span`
  position: absolute;
  inset: ${((1 - VOLUME.craterShare) / 2) * 100}%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 58% 62%, #24211f 0%, #1c1a19 55%, #171514 100%);
  box-shadow:
    inset 0.1cqw 0.14cqw 0.22cqw rgba(0, 0, 0, 0.7),
    inset -0.05cqw -0.06cqw 0.08cqw rgba(255, 250, 240, 0.05);
  & svg {
    width: 80%;
    height: 80%;
  }
`;
/*
  The worn white print (Jamie, 2026-11-25): chipped and peeled in clean-edged bits, the way old paint lifts off plastic,
  but still easy to read. Each mark has its own chips: dark shapes cut out of it (an SVG mask).
*/
const WORN_PRINT = "rgba(232, 227, 218, 0.42)";
const Chips = ({ id, chips }) => (
  <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
    <rect width="20" height="20" fill="white" />
    {chips.map((points, k) => <polygon key={k} points={points} fill="black" />)}
  </mask>
);
// the minus and the plus: bars the same size and weight, in the middle of a 20 x 20 box
const VolumeGlyph = ({ isPlus }) => {
  const id = isPlus ? "wornPlus" : "wornMinus";
  const chips = isPlus
    ? ["3.6,8.2 6,8.2 4.9,10.1", "12.6,12 16.4,12 16.4,10.4 14.2,10.7", "8.2,3.6 10.4,3.6 8.9,5.8", "10.2,14.4 11.8,13.8 11.8,16.4 10.4,16.4"]
    : ["3.6,8.2 5.9,8.2 4.6,10.2 3.6,10.3", "11,12 14,12 12.3,10.6", "14.8,8.2 16.4,8.2 16.4,10"];
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <defs><Chips id={id} chips={chips} /></defs>
      <g mask={`url(#${id})`} fill={WORN_PRINT}>
        <rect x="4" y="8.6" width="12" height="2.8" rx="0.3" />
        {isPlus && <rect x="8.6" y="4" width="2.8" height="12" rx="0.3" />}
      </g>
    </svg>
  );
};
const VolumeIcon = () => (
  <svg viewBox="0 0 16 12" style={{ width: "2.1cqw", height: "1.6cqw" }} aria-hidden="true">
    <defs>
      <mask id="wornSpeaker" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="12">
        <rect width="16" height="12" fill="white" />
        <polygon points="1,4 2.4,4 1.6,5.3 1,5.4" fill="black" />
        <polygon points="6.2,9.4 8,9.9 8,11 7,11" fill="black" />
        <polygon points="12.5,4.2 13.6,3.8 14,5.4" fill="black" />
        <polygon points="10.2,7.4 11,6.9 11.2,8.2" fill="black" />
      </mask>
    </defs>
    <g mask="url(#wornSpeaker)">
      <path d="M1 4h3l4-3v10L4 8H1z" fill={WORN_PRINT} />
      <path d="M10 3.5q2 2.5 0 5M12 1.8q3.5 4.2 0 8.4" fill="none" stroke={WORN_PRINT} strokeWidth="1.1" strokeLinecap="round" />
    </g>
  </svg>
);
/*
  The volume (Jamie, 2026-11-25): the -/+ buttons step it, and the screen shows it as a 90s TV did: a row of solid green
  bars along the screen's lower part, left the least, right the most, the ones it's at lit, the rest dim; over everything
  on the screen (the pause words too), for a few moments after the last press. 'VOLUME_LEVEL.value' is for the sound
  system to come (0 to 'steps').
*/
/*
  (Jamie, playtest 44) One volume for everything (the master level the music, the sound effects and the loops all pass
  through: Utils/audio), shared by the monitor's -/+ and the touch menu's, and kept on the device ('VOLUME_KEY'), so a
  Quit, a reload or the next visit keeps it
*/
// (in the save now: Game/DataClasses/saveGame.ts, Jamie 2026-12-03; it had its own entry, "kaiju-volume")
const readSavedVolume = () => getSavedVolume();
export const VOLUME_LEVEL = { value: 10, steps: 16, shownMs: 2200 };
if (typeof window != "undefined" && readSavedVolume() !== undefined) {
  VOLUME_LEVEL.value = Math.max(0, Math.min(VOLUME_LEVEL.steps, readSavedVolume()));
  setAudioVolume(VOLUME_LEVEL.value / VOLUME_LEVEL.steps);
}
const volumeListeners = new Set();
// told each change, from either control (the touch menu's meter keeps up with the monitor's buttons)
export const onVolumeChange = listener => {
  volumeListeners.add(listener);
  return () => volumeListeners.delete(listener);
};
export const stepVolume = by => {
  VOLUME_LEVEL.value = Math.max(0, Math.min(VOLUME_LEVEL.steps, VOLUME_LEVEL.value + by));
  setAudioVolume(VOLUME_LEVEL.value / VOLUME_LEVEL.steps); // (the sound effects', the music's and the loops' volume: Utils/audio)
  saveVolume(VOLUME_LEVEL.value);
  volumeListeners.forEach(listener => listener());
};
const VolumeControls = () => (
  <VolumeBox>
    <VolumeButton type="button" aria-label="Volume down" tabIndex={-1} onClick={() => stepVolume(-1)}><Crater><VolumeGlyph /></Crater></VolumeButton>
    <VolumeIcon />
    <VolumeButton type="button" aria-label="Volume up" tabIndex={-1} onClick={() => stepVolume(1)}><Crater><VolumeGlyph isPlus /></Crater></VolumeButton>
  </VolumeBox>
);
const VOLUME_GREEN = "#3dff4a";
const VolumeShown = styled.div`
  position: absolute;
  left: 50%;
  bottom: 16%; /* (higher and bigger: Jamie, 2026-11-25; was 9%) */
  translate: -50% 0;
  z-index: 2147483647; /* (over everything on the screen) */
  pointer-events: none;
  display: flex;
  align-items: flex-end;
  gap: 1.2cqw;
  font-family: gameboy;
  font-size: 1.9cqw;
  letter-spacing: 0.15cqw;
  color: ${VOLUME_GREEN};
  filter: drop-shadow(0 0 0.06cqw black) drop-shadow(0.12cqw 0.12cqw 0 rgba(0, 0, 0, 0.75));
`;
const VolumeBars = styled.div`
  display: flex;
  gap: 0.42cqw;
`;
const VolumeBar = styled.div`
  width: 1.45cqw;
  height: 2.9cqw;
  background: ${props => props.$isOn ? VOLUME_GREEN : "rgba(61, 255, 74, 0.16)"};
  box-shadow: ${props => props.$isOn ? "none" : "inset 0 0 0 0.12cqw rgba(61, 255, 74, 0.45)"};
`;
const VolumeDisplay = () => {
  const [shownValue, setShownValue] = useState(undefined);
  useEffect(() => {
    let timeout;
    const onChange = () => {
      setShownValue(VOLUME_LEVEL.value);
      clearTimeout(timeout);
      timeout = setTimeout(() => setShownValue(undefined), VOLUME_LEVEL.shownMs);
    };
    volumeListeners.add(onChange);
    return () => {
      volumeListeners.delete(onChange);
      clearTimeout(timeout);
    };
  }, []);
  if (shownValue === undefined) return null;
  return (
    <VolumeShown aria-live="polite" aria-label={`Volume ${shownValue}`}>
      <span>VOLUME</span>
      <VolumeBars>
        {Array.from({ length: VOLUME_LEVEL.steps }, (_, k) => <VolumeBar key={k} $isOn={k < shownValue} />)}
      </VolumeBars>
    </VolumeShown>
  );
};

// "Battle!": where the screen meets the casing, a red glow pulses like a siren
const sirenPulse = keyframes`
  0%, 100% { opacity: 0.25; }
  50% { opacity: 1; }
`;

const SirenEdge = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482995;
  pointer-events: none;
  border-radius: ${TV_LOOK.screenRadius}cqw;
  box-shadow: inset 0 0 1.6cqw 0.35cqw rgba(255, 20, 50, 0.85), inset 0 0 0.25cqw 0.12cqw #ff2a4d;
  animation: ${sirenPulse} 1.1s ease-in-out infinite;
`;

/*
  The player hit (Jamie, iPad playtest 1, I13): the alarm's red edge, once, for a second after each hit (a hit a second
  keeps it going). No sound. 'HitEdge' on the monitor's screen; 'TouchHitEdge' round a phone's or tablet's whole screen.
*/
export const HIT_FLASH_MS = 1000;
const hitFlash = keyframes`
  0% { opacity: 0; }
  15% { opacity: 1; }
  55% { opacity: 0.85; }
  100% { opacity: 0; }
`;
const HitEdge = styled(SirenEdge)`
  animation: ${hitFlash} ${HIT_FLASH_MS}ms ease-out forwards;
`;
export const TouchHitEdge = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2147483100;
  pointer-events: none;
  box-shadow: inset 0 0 6vmin 1.4vmin rgba(255, 20, 50, 0.85), inset 0 0 1vmin 0.5vmin #ff2a4d;
  animation: ${hitFlash} ${HIT_FLASH_MS}ms ease-out forwards;
`;

// the game's buttons, set into the top of the casing like a TV's own buttons (back at the top: Jamie, 2026-11-25, after
// trying them along the bottom)
// (Jamie, 2026-12-01 mock-ups: the buttons top left and the ticker top right, each on its own tab: BezelButtons only
// holds them, over the whole screen)
const BezelButtons = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483002;
  pointer-events: none;
`;
// (their tabs of casing are drawn in the casing's body: CasingParts; these only place what sits on them)
export const ButtonTab = styled.div.attrs({ "data-button-tab": "" })`
  position: absolute;
  z-index: 0;
  left: calc(var(--mb-left) - var(--mb-pad));
  top: calc(var(--mb-top) - var(--mb-pad));
  padding: var(--mb-pad);
  display: flex;
  gap: 0.6cqw;
  pointer-events: auto;
  /* (the window open wide: no casing, the buttons over the picture's top left) */
  [data-open] & {
    left: 1cqw;
    top: 1cqw;
    padding: 0;
  }
`;
export const TickerTab = styled.div`
  position: absolute;
  z-index: 0;
  right: calc(var(--mt-right) - var(--mt-pad));
  top: calc(var(--mt-top) - var(--mt-pad));
  padding: var(--mt-pad);
  pointer-events: auto;
`;

// set into the casing beside the buttons, like a clock radio's display
export const BezelDisplay = styled.div`
  padding: 0.2cqw 0.8cqw;
  font-family: gameboy;
  font-size: 0.85cqw;
  letter-spacing: 0.15cqw;
  white-space: nowrap;
  color: #71ff71;
  text-shadow: 0 0 0.35cqw rgba(113, 255, 113, 0.8);
  background: linear-gradient(to bottom, #020803, #0a170c);
  border: 0.1cqw solid #050505;
  border-radius: 0.25cqw;
  box-shadow: inset 0 0.12cqw 0.3cqw black, 0 0.08cqw 0 ${TV_LOOK.casingLight};
`;

// a Kaiju down (Jamie, playtest 18): a green glow pulses round the count's display for a moment, as the red one does
// round the screen while they come (not a +1 rising from it any more)
const KILL_GLOW = { seconds: 2, pulses: 3 };

const killPulse = keyframes`
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
`;

const KillGlow = styled.span`
  position: absolute;
  inset: -0.12cqw;
  pointer-events: none;
  border-radius: var(--glow-radius, 0.35cqw); /* (the ticker's: round ended) */
  box-shadow: 0 0 0.9cqw 0.25cqw rgba(60, 255, 90, 0.85), inset 0 0 0.5cqw 0.1cqw rgba(60, 255, 90, 0.7), 0 0 0 0.1cqw #3cff5a;
  animation: ${killPulse} ${KILL_GLOW.seconds / KILL_GLOW.pulses}s ease-in-out ${KILL_GLOW.pulses} forwards;
`;

// a new key each time the count goes up, so the glow plays again; it goes once it has played
const useKillGlow = (count, isOn = true) => {
  const [glowKey, setGlowKey] = useState(undefined);
  const lastCount = useRef(count);
  useEffect(() => {
    if (isOn && count > lastCount.current) setGlowKey(count);
    lastCount.current = count;
  }, [count, isOn]);
  useEffect(() => {
    if (glowKey === undefined) return;
    const timeout = setTimeout(() => setGlowKey(undefined), KILL_GLOW.seconds * 1000);
    return () => clearTimeout(timeout);
  }, [glowKey]);
  return glowKey;
};

const CounterHolder = styled.div`
  position: relative;
`;

export const KaijuCounter = ({ count, toWin, style = undefined }) => {
  const glowKey = useKillGlow(count);
  return (
    <CounterHolder style={style}>
      <BezelDisplay>{`KAIJU ${String(count).padStart(2, "0")}/${toWin}`}</BezelDisplay>
      {glowKey !== undefined && <KillGlow key={glowKey} />}
    </CounterHolder>
  );
};

// the objective's display in the casing (Jamie): it is always there; the objective runs across it, right to left
// (its size: MONITOR_LOOK.ticker, Jamie's 2026-12-01 mock-ups: longer, taller, round ended, bigger words)
const OBJECTIVE_TICKER = { pxPerSecond: 7 }; // how fast it runs, in cqw a second

const tickerRun = keyframes`
  from { transform: translateX(var(--from)); }
  to { transform: translateX(var(--to)); }
`;

const TickerDisplay = styled(BezelDisplay)`
  position: relative;
  box-sizing: border-box;
  width: var(--mt-width);
  height: var(--mt-height);
  padding: 0 calc(var(--mt-height) * 0.4);
  font-size: var(--mt-font);
  line-height: var(--mt-height);
  border-radius: calc(var(--mt-height) / 2);
  overflow: hidden;
  text-align: center;
  text-shadow: 0 0 calc(var(--mt-font) * 0.45) rgba(113, 255, 113, 0.85);
`;

// (from the display's left edge, out past its own whole width, however long: Jamie, 2026-12-04, "Defeat Aquarium Worker
// Summer" must run all the way through)
const TickerText = styled.span`
  position: absolute;
  left: 0;
  top: 0;
  display: inline-block;
  white-space: nowrap;
  animation: ${tickerRun} linear infinite;
`;

/*
  The ticker's glow (Jamie, playtest 46: it glowed outside the ticker): from inside, at the capsule's edge, where it meets
  the casing, as if a ring of LEDs behind its rim lit up; it flashes when the Kaiju count goes up, and when a new
  objective comes onto it.
*/
const TickerGlow = styled.span`
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  border-radius: calc(var(--mt-height) / 2);
  mix-blend-mode: screen;
  box-shadow:
    inset 0 0 0 0.12cqw rgba(120, 255, 140, 0.95),
    inset 0 0 0.35cqw 0.12cqw rgba(60, 255, 90, 0.85),
    inset 0 0 1.1cqw 0.2cqw rgba(60, 255, 90, 0.45);
  animation: ${killPulse} ${KILL_GLOW.seconds / KILL_GLOW.pulses}s ease-in-out ${KILL_GLOW.pulses} forwards;
`;
// a new key whenever a new objective comes onto the ticker (not the first, as the scene opens)
const useNewTextGlow = text => {
  const [glowKey, setGlowKey] = useState(undefined);
  const last = useRef(text);
  useEffect(() => {
    if (text && last.current && text != last.current) setGlowKey(`${text} ${Date.now()}`);
    last.current = text || last.current;
  }, [text]);
  useEffect(() => {
    if (glowKey === undefined) return;
    const timeout = setTimeout(() => setGlowKey(undefined), KILL_GLOW.seconds * 1000);
    return () => clearTimeout(timeout);
  }, [glowKey]);
  return glowKey;
};

// 'text': the objective ('' for none: the display stays, empty). 'isKaijuCount': the Kaiju count, as before.
export const ObjectiveTicker = ({ text: objective, isKaijuCount, count, toWin }) => {
  useMonitorLook();
  const countGlowKey = useKillGlow(count, isKaijuCount);
  const textGlowKey = useNewTextGlow(objective);
  const glowKey = countGlowKey !== undefined ? `count ${countGlowKey}` : textGlowKey;
  // (the Monitor (dev) panel's sample, on an empty ticker)
  const text = objective || (MONITOR_PREVIEW.isSampleText ? SAMPLE_OBJECTIVE : "");
  const { width, font } = MONITOR_LOOK.ticker;
  // from just past the right edge to just past the left one: the run's length, in cqw (a gameboy letter is about its
  // size wide, and the spacing)
  const textCqw = text.length * (font + 0.15) + 2;
  const seconds = (width + textCqw) / OBJECTIVE_TICKER.pxPerSecond;
  return (
    <CounterHolder style={{ "--glow-radius": "calc(var(--mt-height) / 2)" }}>
      <TickerDisplay>
        {isKaijuCount
          ? `KAIJU ${String(count).padStart(2, "0")}/${toWin}`
          : text && <TickerText key={`${text} ${width} ${font}`} style={{ "--from": `${width}cqw`, "--to": "-100%", animationDuration: `${seconds}s` }}>{text.toUpperCase()}</TickerText>}
      </TickerDisplay>
      {glowKey !== undefined && <TickerGlow key={glowKey} />}
    </CounterHolder>
  );
};

/*
  Every button on the monitors and consoles is rubber (Jamie, 2026-11-15): matte and soft-edged, a separate part set
  through a hole in the casing, so a thin black gap shows all round it. Pressed, it sinks into the hole.
*/
export const RUBBER_BUTTON = `
  color: #b3ada7;
  background: linear-gradient(to bottom, #2b2b2d, #1a1a1c);
  border: none;
  box-shadow:
    0 0 0 0.18cqw #020202,
    inset 0 0.1cqw 0.06cqw rgba(255, 255, 255, 0.1),
    inset 0 -0.15cqw 0.25cqw rgba(0, 0, 0, 0.55);
  &:hover:not(:disabled) {
    color: #ece6e0;
  }
  &:active:not(:disabled) {
    transform: translateY(0.08cqw) scale(0.98);
    box-shadow: 0 0 0 0.18cqw #020202, inset 0 0.15cqw 0.3cqw rgba(0, 0, 0, 0.75);
  }
`;

export const BezelButton = styled.button`
  padding: 0.25cqw 0.8cqw;
  font-family: gameboy;
  font-size: 0.75cqw;
  letter-spacing: 0.1cqw;
  cursor: pointer;
  border-radius: 0.35cqw;
  ${RUBBER_BUTTON}
  /* nothing it can do here now (Jamie, playtest 23) */
  &:disabled {
    cursor: default;
    opacity: 0.4;
  }
`;

const Handle = styled.div`
  position: absolute;
  z-index: 2147483647;
  width: ${WINDOW_LOOK.handleSize}cqw;
  height: ${WINDOW_LOOK.handleSize}cqw;
  border-radius: 50%;
  background: ${WINDOW_LOOK.handleColor};
  border: 0.15cqw solid black;
  touch-action: none;
`;

// where each handle sits on the window, and which edges it moves
const HANDLES = [
  { id: "top-left", x: 0, y: 0, edges: ["left", "top"], cursor: "nwse-resize" },
  { id: "top", x: 0.5, y: 0, edges: ["top"], cursor: "ns-resize" },
  { id: "top-right", x: 1, y: 0, edges: ["right", "top"], cursor: "nesw-resize" },
  { id: "right", x: 1, y: 0.5, edges: ["right"], cursor: "ew-resize" },
  { id: "bottom-right", x: 1, y: 1, edges: ["right", "bottom"], cursor: "nwse-resize" },
  { id: "bottom", x: 0.5, y: 1, edges: ["bottom"], cursor: "ns-resize" },
  { id: "bottom-left", x: 0, y: 1, edges: ["left", "bottom"], cursor: "nesw-resize" },
  { id: "left", x: 0, y: 0.5, edges: ["left"], cursor: "ew-resize" }
];

const clamp = (value, min, max) => Math.max(Math.min(value, max), min);

const moveEdge = (playWindow, edge, { x, y }) => {
  const { minSize } = WINDOW_LOOK;
  const { left, top, right, bottom } = playWindow;
  switch (edge) {
    case "left": return { ...playWindow, left: clamp(x, 0, right - minSize) };
    case "right": return { ...playWindow, right: clamp(x, left + minSize, 1) };
    case "top": return { ...playWindow, top: clamp(y, 0, bottom - minSize) };
    default: return { ...playWindow, bottom: clamp(y, top + minSize, 1) };
  }
};

// kept inside of the window, so a handle on the edge of the frame can still be grabbed
const getHandleSpot = fraction => `calc(${fraction * 100}% - ${fraction * WINDOW_LOOK.handleSize}cqw)`;

// 'playWindow' is the window as set. 'isOpen' opens it up to the whole frame for a wide shot.
// 'buttons' sit on the casing. with the window open there is no casing, and they show over the picture.
// 'isSiren': the red alarm glow around the screen, for a Kaiju fight
// 'isPoweredOn' (Jamie, 2026-11-14): off, the screen is dead glass; switched on or off, the picture opens or closes like an
// old TV's. 'isClipped': the picture kept inside the glass (the screens before the game: they slide about in it)
// 'isBare' (the touch layout, Jamie 2026-11-28): no casing, glass or bezel round it, its own shape kept (the dialogue panel
// pushes it over)
export const PlayWindow = ({ playWindow, setPlayWindow, isAdjusting, isOpen, isBare = false, isCut = false, buttons = null, isSiren = false, hitKey = 0, isPoweredOn = true, isClipped = false, hasGlare = false, children }) => {
  const windowRef = useRef(null);
  const { left, top, right, bottom } = isOpen ? FULL_WINDOW : playWindow;
  const isCased = !isOpen && !isBare;
  const lookVersion = useMonitorLook(); // (its proportions change live from the Monitor (dev) panel)
  // the screen and the casing's box, in cqw (the cased monitor is on the 16:9 game frame)
  const screen = { width: (right - left) * 100, height: (bottom - top) * 100 * (9 / 16) };
  const casingBox = { width: screen.width + 2 * TV_LOOK.casingSide, height: screen.height + TV_LOOK.casingWidth + TV_LOOK.casingBottom };
  // the buttons' tab: its size as laid out (their words decide it), in cqw from the screen's top left
  const [buttonsBox, setButtonsBox] = useState(undefined);
  useLayoutEffect(() => {
    const element = windowRef.current && windowRef.current.querySelector("[data-button-tab]");
    const frame = windowRef.current && windowRef.current.parentElement;
    if (!element || !frame || !frame.offsetWidth) return;
    const measure = () => {
      const cqw = frame.offsetWidth / 100;
      const next = { x: element.offsetLeft / cqw, y: element.offsetTop / cqw, width: element.offsetWidth / cqw, height: element.offsetHeight / cqw };
      setButtonsBox(last => last && ["x", "y", "width", "height"].every(key => Math.abs(last[key] - next[key]) < 0.01) ? last : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [isCased, !!buttons, lookVersion]);

  const dragHandle = ({ clientX, clientY, buttons }, { edges }) => {
    if (!buttons) return;
    const frame = windowRef.current.parentElement.getBoundingClientRect();
    const spot = { x: (clientX - frame.left) / frame.width, y: (clientY - frame.top) / frame.height };
    setPlayWindow(edges.reduce((next, edge) => moveEdge(next, edge, spot), playWindow));
  };

  return (
    <Window ref={windowRef} data-play-screen style={{
      left: `${left * 100}%`,
      top: `${top * 100}%`,
      width: `${(right - left) * 100}%`,
      height: `${(bottom - top) * 100}%`,
      // (the screen's share of the frame's width, for what's sized to the screen in the frame's cqw: the notices. Jamie, 2026-11-25)
      "--screen-share": right - left,
      ...getMonitorLookVars(),
      borderRadius: isBare ? 0 : `${TV_LOOK.screenRadius}cqw`,
      transition: isAdjusting || isCut ? "none" : `left ${WIDE_SHOT.pullMs}ms ease-in-out, top ${WIDE_SHOT.pullMs}ms ease-in-out, width ${WIDE_SHOT.pullMs}ms ease-in-out, height ${WIDE_SHOT.pullMs}ms ease-in-out`
    }}>
      <CrtScreen isOn={isPoweredOn} isClipped={isClipped} hasGlare={hasGlare} isUnderCasing={isCased}>{children}</CrtScreen>
      {isCased && <VolumeDisplay />}
      {isSiren && isCased && <SirenEdge />}
      {hitKey > 0 && isCased && <HitEdge key={hitKey} />}
      {!isBare && <ScreenGlass><RollingBar /></ScreenGlass>}
      {isCased && (
        <>
          <CasingBody>
            <CasingShape style={{ clipPath: getStepClip(casingBox, screen) }}>
              <TvCasing data-tv-casing />
              <ScreenCorners />
              <CasingSheen />
              <RoomRim />
              <div style={getLowerRimStyle(casingBox, screen)} />
              {getUpperRimStyles(casingBox, screen).map((style, k) => <div key={k} style={style} />)}
            </CasingShape>
            <CasingParts box={casingBox} screen={screen} buttonsBox={buttons ? buttonsBox : undefined} />
          </CasingBody>
          <HoloLens />
          {/* (no "KAIJU-VISION" on it any more: Jamie, 2026-11-25) */}
          <SpeakerGrille isMirrored style={{ left: `calc(-${TV_LOOK.casingSide / 2}cqw - ${SPEAKER.widthCqw / 2}cqw)` }} />
          <SpeakerGrille style={{ right: `calc(-${TV_LOOK.casingSide / 2}cqw - ${SPEAKER.widthCqw / 2}cqw)` }} />
          <VolumeControls />
          <KaijuSiren isOn={isSiren || MONITOR_PREVIEW.isSirenOn} />
        </>
      )}
      {buttons && <BezelButtons data-open={isCased ? undefined : ""}>{buttons}</BezelButtons>}
      {isAdjusting && <Outline />}
      {isAdjusting && HANDLES.map(handle => (
        <Handle
          key={handle.id}
          aria-label={`Resize ${handle.id}`}
          style={{ left: getHandleSpot(handle.x), top: getHandleSpot(handle.y), cursor: handle.cursor }}
          onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={e => dragHandle(e, handle)}
        />
      ))}
    </Window>
  );
};
