import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import { getSafeArea, safeW } from "./Utils/stage";
import styled, { css, keyframes } from "styled-components";
import { SpeedBlurFilter, slideAway } from "./Components/SlideAway";
import { getZoomBackMs, ZOOM_BACK, ZoomThrough } from "./Components/ZoomThrough";
import { getIsPressPanel, getPressEffect, NeonRow, PressKeyPanel, PressKeyRow, usePressSettings } from "./Components/PressKeyEffects";
import {
  Wrapper,
  ButtonGroup,
  ButtonsWrapper,
  ButtonOutline,
  Button,
  StyledIcon,
  StyledLink,
} from "./Components/StyledComponents";
import { getIsNeonLit, Logo } from "./Components/Logo";
import { COPTER_MS, LandingScene } from "./Components/LandingScene";
import { getIsTunePanel, LandingTuner, loadLandingTune } from "./Components/LandingTuner";
import { getDeviceKind, getIsTouchLayout } from "Utils/device";
import { GlobalSettingsContext } from "Home";
import { IrradiationVat } from "./Game/ReactComponents/IrradiationVat";
import { getAvatarColor, getIsToolOpen, saveAvatarColor } from "./Game/DataClasses/Avatars";
import { PIECES_INFO } from "Utils/gameState";
import { playMusic } from "Utils/music";
import { setReportContext } from "Game/ReportIssue/reportClient";
import { setSoundScene } from "Utils/soundVolumes";

/*
  The landing screen (Jamie, playtest 21, until the UI epic's mock-ups): the logo, and "[Press any key]" at five sixths
  of the way down, a line either side of it from a seventh in from each edge. Purple pink, with pink
  ghosts of itself sliding off behind it and fading. Any key or a click: the logo slides off left, the words and lines
  flash white and fade, and the game goes on.
*/
// trailSeconds: 3 (was 6, livelier: Jamie)
// trailSeconds 5 (slower again: Jamie, playtest 22); confirmMs: the confirm's blinks, white and slow fade, which runs on
// under the clouds as they come
// (topShare: lower, Jamie 2026-11-19; was 0.68)
const PRESS_KEY = { topShare: 0.84, leaveMs: 1500, confirmMs: 750, /* (gone by the zoom's middle: Jamie; was 2800) */ trailSeconds: 6.5, color: "#e25cff", trailColor: "#80EF80" }; // the trail: the character select's green (Jamie, 2026-11-14; was pink #ff5cc8)

/*
  Embers (Jamie): glowing purple pixels drifting down all over the landing page, swaying as they fall and flickering,
  like the embers after the Erdtree burns in Elden Ring. low-res squares, set once so they don't jump about.
*/
const EMBERS = { count: 70, colors: ["#b04cff", "#d06bff", "#8a2be2", "#e59bff"] };
const EMBER_LIST = Array.from({ length: EMBERS.count }, (_, k) => {
  const random = n => ((Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; // the same each load
  return {
    left: `${random(1) * 160}vw`, // past the right edge too: they blow in from there
    size: [2, 3, 3, 4, 5][Math.floor(random(2) * 5)],
    color: EMBERS.colors[Math.floor(random(3) * EMBERS.colors.length)],
    seconds: 6 + random(4) * 7,
    delay: -random(5) * 13, // already blowing when the page opens
    sway: `${(random(6) - 0.5) * 70}px`,
    drift: `${-(55 + random(8) * 45)}vw`, // how far left the wind takes it on the way down
    rise: `${random(9) < 0.35 ? 8 + random(10) * 22 : 0}vh`, // a third of them lifted by the gusts, each its own amount (Jamie)
    flicker: 0.8 + random(7) * 1.6
  };
});

// blown left on a slant, in gusts: quick sweeps, then a lull where it hangs and wavers (Jamie: not snow). with a --rise,
// the gusts lift it back up a while before it sinks on
const emberFall = keyframes`
  0% { transform: translate(0, -5vh); }
  18% { transform: translate(calc(var(--drift) * 0.32), calc(14vh + var(--sway) - var(--rise))); }
  30% { transform: translate(calc(var(--drift) * 0.38), calc(24vh - var(--rise) * 0.6)); }
  52% { transform: translate(calc(var(--drift) * 0.66), calc(50vh - var(--sway) - var(--rise) * 1.2)); }
  64% { transform: translate(calc(var(--drift) * 0.72), calc(60vh - var(--rise) * 0.5)); }
  86% { transform: translate(calc(var(--drift) * 0.94), calc(88vh + var(--sway))); }
  100% { transform: translate(var(--drift), 106vh); }
`;

const emberFlicker = keyframes`
  0%, 100% { opacity: 0.9; }
  30% { opacity: 0.35; }
  55% { opacity: 1; }
  80% { opacity: 0.5; }
`;

const EmberField = styled.div`
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
`;

const Ember = styled.span`
  position: absolute;
  top: 0;
  image-rendering: pixelated;
  animation: ${emberFall} var(--fall) linear var(--delay) infinite, ${emberFlicker} var(--flicker) steps(3) infinite;
`;

const Embers = () => (
  <EmberField>
    {EMBER_LIST.map(({ left, size, color, seconds, delay, sway, flicker, drift, rise }, k) => (
      <Ember key={k} style={{
        left, width: `${size}px`, height: `${size}px`, background: color,
        // a short glow trailing up and right, the way it came
        boxShadow: `0 0 ${size * 2}px ${color}, ${size}px ${-size * 0.6}px ${size}px ${color}, ${size * 2.2}px ${-size * 1.3}px ${size * 1.5}px rgba(176, 76, 255, 0.35)`,
        "--fall": `${seconds}s`, "--delay": `${delay}s`, "--sway": sway, "--flicker": `${flicker}s`, "--drift": drift, "--rise": rise
      }} />
    ))}
  </EmberField>
);

/*
  Leaving (Jamie, playtest 22): a parallax, each layer sliding off left at its own speed as if at its own depth, nearer
  ones faster: the title, then the skyline, then the Kaiju behind it, then the embers. once moving, a sideways speed
  blur (#speedBlur, a blur along x only).
*/
const SLIDE = { ms: PRESS_KEY.leaveMs * 0.9, title: "-170vw", skyline: "-120vw", kaiju: "-90vw", embers: "-45vw" };
// the logo's own layers: its title, the skyline image, the Kaiju walking behind the buildings
const layerSlide = (distance, isOn) => isOn && css`animation: ${slideAway(distance)} ${SLIDE.ms}ms ease-in forwards;`;

/*
  Leaving (Jamie, 2026-11-15: trying something new): an extreme zoom into one of the city's buildings, the cloud
  transition at its end. Later, with Jamie's pictures: the clouds part on a closer city, a lit apartment window, and the
  camera goes in through it to the room that holds the Kaiju-Vision monitor (the player plays in an apartment in this
  city). The skyline zooms toward the pink dot Jamie marked ('spot': shares across and down the skyline picture,
  found from its building lights); the title and the walking Kaiju still slide off left in parallax (Jamie).
*/
const CITY_ZOOM = { ms: PRESS_KEY.leaveMs, scale: 18, spot: { x: 0.692, y: 0.413 } };
// the way back (Leave: Jamie): the skyline zooms back out of the city, from where the zoom went in, as the city fades
// (Jamie, 2026-12-09: it seemed to hold ~0.7 s on the city's close-up. A scale tweened straight from 18 to 1 barely
// changes the picture at first (18 to 12 is a small step in how close it looks), so it's stepped as its log: an even
// pull, quick at first, carrying on the room's pull back, easing to a stop. Run with a linear timing)
const ZOOM_OUT_STEPS = 16;
const zoomOutOfCity = keyframes`
  ${[...Array(ZOOM_OUT_STEPS + 1).keys()].map(k => {
    const p = k / ZOOM_OUT_STEPS;
    const scale = Math.exp(Math.log(18) * Math.pow(1 - p, 2));
    const blur = Math.max(0, 1.5 * (1 - p / 0.3));
    return `${(p * 100).toFixed(2)}% { transform: scale(${scale.toFixed(4)}); filter: blur(${blur.toFixed(2)}px); }`;
  }).join("\n  ")}
`;

const zoomIntoCity = keyframes`
  from { transform: scale(1); filter: blur(0); }
  70% { filter: blur(0); }
  to { transform: scale(${CITY_ZOOM.scale}); filter: blur(1.5px); }
`;

// the logo's size on the landing (Jamie, 2026-11-18, by his mock-up): 1.2 times at his window (1908 x 915), and with
// the window from there (the Peninsula behind it, LandingScene, is drawn to match it)
const LOGO_SIZE = { scale: 1.2, window: { width: 1908, height: 915 } };
// the logo's title, skyline and joiner raised a little over the Peninsula (Jamie, round 5; logo px), not its Kaiju
const LOGO_LIFT = 12;
// the scene's cycle: the first event so long after the landing shows, then this quiet between events
// the base joiner's box and its trapezoid (its top and bottom widths, both about its middle), as css variables
const getBaseJoinerShape = ({ middle, topWidth, bottomWidth }) => {
  const widest = Math.max(topWidth, bottomWidth);
  const inset = width => `${((widest - width) / 2).toFixed(1)}px`;
  const out = width => `${((widest + width) / 2).toFixed(1)}px`;
  return {
    "--base-joiner-left": `${middle - widest / 2}px`,
    "--base-joiner-width": `${widest}px`,
    "--base-joiner-shape": `polygon(${inset(topWidth)} 0, ${out(topWidth)} 0, ${out(bottomWidth)} 100%, ${inset(bottomWidth)} 100%)`
  };
};
// (the event starts as the buoy's lamp turns to the viewer, the Kaiju fading in. The whole scene flashing white with a
// sun star, and then a flare on the buoy, both tried and taken out: Jamie, 2026-11-19; LandingFlash.jsx kept)
const LANDING_CYCLE = { everyFacing: 3, startMs: 0, fadeMs: 1500, embersMs: 2200, kaijuOutMs: 700 /* (1 s after both have breathed their fire (their flames die away over 0.3 s first): Jamie; was 2 s, then 1 s from the end of that) */, kaijuFadeMs: 1500 };

/*
  The landing's intro (Jamie, 2026-11-19), the first time it shows in a visit: all black but the logo and the skyline,
  at a tenth of their brightness (on black, so dim and ill-defined); "Kaiju" flickers on in neon; then "City", the
  skyline and its spotlights come up to full, the walking Kaiju fading in at the left as they do; at full, "City"'s sheen
  flashes and the rest of the scene fades in (opacity); then "[Press any key]" (opacity), and only once it's fully shown
  does a key or a click do anything.
  Its stages: 0 dark (the neon coming on), 1 the city coming up, 2 lit (the sheen; a beat, then the scene fading in),
  3 [Press any key], 4 ready.
*/
// (Jamie: the neon's wait halved, the logo's fade-in came too late; that time a beat ('holdMs') with the logo, the
// walking Kaiju and the skyline alone, lit, before the scene fades in, over 5 s; [Press any key] after it. The water
// Kaiju keep their own timing: the buoy's third turn to the viewer)
// (Jamie, spread out: the neon's turn-on 2.5 s (Logo's BORDER.onSeconds); 1.5 s into it the city's parts start up, over 2 s)
const INTRO = { neonMs: 1500, cityMs: 2000, holdMs: 1200, sceneMs: 2500 /* (halved: Jamie; was 5 s) */, pressMs: 900, dim: 0.1 };
const SCENE_AT_MS = INTRO.neonMs + INTRO.cityMs + INTRO.holdMs;
const getIntroStyle = stage => css`
  & img[data-landing-logo], & > div > :first-child > p:nth-child(2), & [data-base-joiner], & [data-spotlights] {
    transition: filter ${INTRO.cityMs}ms ease-in-out, opacity ${INTRO.cityMs}ms ease-in-out;
  }
  ${stage < 1 && css`
    & img[data-landing-logo] { filter: brightness(${INTRO.dim}) saturate(1.045) drop-shadow(1px -1px 0 rgba(140, 160, 215, 0)) drop-shadow(0 0 5px rgba(240, 170, 100, 0)) drop-shadow(0 0 16px rgba(230, 140, 80, 0)); }
    & > div > :first-child > p:nth-child(2) { filter: brightness(${INTRO.dim}) drop-shadow(0 0 4px rgba(200, 90, 255, 0)) drop-shadow(0 0 14px rgba(160, 50, 240, 0)); }
    & [data-base-joiner] { filter: brightness(${INTRO.dim}); }
    & [data-spotlights] { opacity: 0; }
    & [data-walk] { animation-play-state: paused; }
  `}
  ${stage >= 1 && css`& [data-base-joiner] { filter: brightness(1); }`}
  ${stage < 2 && css`& > div > :first-child > p:nth-child(2)::after { animation: none; opacity: 0; }`}
`;

// (from the stage's safe area, not the window: layout phase 1, 1B. The same at Jamie's window, where the window's
// height was the smaller share; was the window's width and height)
const getLogoScale = () => LOGO_SIZE.scale * getSafeArea().height / LOGO_SIZE.window.height;

// the Peninsula behind the logo (LandingScene) zooms with the skyline, about the same spot: its vanishing point
const getSceneZoom = (isLeaving, isZoomingBack) => isLeaving
  ? css`animation: ${zoomIntoCity} ${CITY_ZOOM.ms}ms cubic-bezier(0.6, 0, 0.9, 0.35) forwards;`
  : isZoomingBack ? css`animation: ${zoomOutOfCity} ${CITY_ZOOM.ms}ms linear ${getZoomBackMs() - 450}ms both;` : undefined;

// the sheen's sweep, then its rest before the next (Jamie: 2.5 s between)
const CITY_SHEEN = { sweepMs: 1100, restMs: 2500 };
const citySheen = keyframes`
  0% { background-position: 100% 100%; }
  ${(CITY_SHEEN.sweepMs / (CITY_SHEEN.sweepMs + CITY_SHEEN.restMs)) * 100}% { background-position: 0% 0%; }
  100% { background-position: 0% 0%; }
`;

/*
  A phone's framing of the landing (Jamie, mobile playtest 3, M35; the tuner's mobile settings): the shot zoomed about
  the screen's middle and moved (shares of the safe area). Off: no box of its own, so the desktop is as it was.
*/
const MobileFrame = styled.div`
  ${props => props.$isOn ? css`position: fixed; inset: 0; transform-origin: 50% 50%;` : css`display: contents;`}
`;
// the logo block's, the title's and the walking Kaiju's (x, y: shares of the screen; in the logo's own px inside it)
const getMobileLogoVars = (tune, logoScale) => {
  const { width, height } = getSafeArea();
  const inLogo = logoScale * tune.mobileLogo.scale;
  return {
    "--logo-x": `${width * tune.mobileLogo.x}px`, "--logo-y": `${height * tune.mobileLogo.y}px`,
    "--title-scale": tune.mobileTitle.scale, "--title-x": `${(width * tune.mobileTitle.x) / inLogo}px`, "--title-y": `${(height * tune.mobileTitle.y) / inLogo}px`,
    "--walk-scale": tune.mobileWalker.scale, "--walk-x": `${(width * tune.mobileWalker.x) / inLogo}px`, "--walk-y": `${(height * tune.mobileWalker.y) / inLogo}px`
  };
};
// the logo block's move and size, in screen px (in the frame, so times its zoom), for the picture to leave out
const getLogoUndo = tune => {
  const { width, height } = getSafeArea();
  return { scale: tune.mobileLogo.scale, x: width * tune.mobileLogo.x * tune.mobileFrame.zoom, y: height * tune.mobileLogo.y * tune.mobileFrame.zoom };
};
const getFrameStyle = ({ zoom, x, y }) => ({ transform: `translate(calc(var(--safe-w) * ${x}), calc(var(--safe-h) * ${y})) scale(${zoom})` });

const SceneSlide = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  /* (back from the game: the walking Kaiju held off, unseen, till the skyline has zoomed back out, then its walk from the
     start, fading in at the left. It isn't in the zoom: it showed at full size over the zoomed-in city. Jamie, 2026-11-25) */
  & [data-walk] { ${props => props.$isWalkHeld && css`animation: none; opacity: 0;`} }
  /* the title and the Kaiju slide off left in parallax; the skyline zooms into the city (the embers fade) */
  & > div > :first-child { ${props => layerSlide(SLIDE.title, props.$isLeaving)} }
  /* (a phone's title: its own size and place, the tuner's mobileTitle; with the title's own scale(1.5), Title. M35) */
  ${props => props.$isMobile && css`& > div > :first-child { transform: translate(var(--title-x), var(--title-y)) scale(calc(1.5 * var(--title-scale))); }`}
  /* (a phone's logo block moved (its size: --logo-scale), and its walking Kaiju sized and moved on its own, by margins
     and 'scale': its walk and its leaving slide use transform and translate. M35) */
  ${props => props.$isMobile && css`
    & > div { translate: var(--logo-x) var(--logo-y); }
    & [data-walk] { scale: var(--walk-scale); margin-left: var(--walk-x); margin-top: var(--walk-y); }
  `}
  & img, & [data-spotlights], & [data-base-joiner] { ${props => props.$isLeaving && css`
    transform-origin: ${CITY_ZOOM.spot.x * 100}% ${CITY_ZOOM.spot.y * 100}%;
    animation: ${zoomIntoCity} ${CITY_ZOOM.ms}ms cubic-bezier(0.6, 0, 0.9, 0.35) forwards;
  `} }
  & img, & [data-spotlights], & [data-base-joiner] { ${props => props.$isZoomingBack && !props.$isLeaving && css`
    transform-origin: ${CITY_ZOOM.spot.x * 100}% ${CITY_ZOOM.spot.y * 100}%;
    animation: ${zoomOutOfCity} ${CITY_ZOOM.ms}ms linear ${getZoomBackMs() - 450}ms both;
  `} }
  /* the skyline's buildings rimmed by the moon, as the far land masses are (Jamie, round 6: up and right, the moon's side) */
  & img[data-landing-logo] { filter: drop-shadow(1px -1px 0 rgba(140, 160, 215, 0.5)); }
  /* (Jamie, 2026-11-19: the title first, the skyline second, the moon after them) the skyline lit from within, glowing;
     the title's purple glowing */
  /* (then turned down: the skyline's to 0.3 of that, the title's to 0.4: Jamie) */
  & img[data-landing-logo] { filter: brightness(1.09) saturate(1.045) drop-shadow(1px -1px 0 rgba(140, 160, 215, 0.5)) drop-shadow(0 0 5px rgba(240, 170, 100, 0.165)) drop-shadow(0 0 16px rgba(230, 140, 80, 0.09)); }
  /* (Jamie, 2026-11-19: no glow on "Kaiju", nor its own outline: its live border, offset outward, instead; "City" glows) */
  & > div > :first-child > p:nth-child(2) { filter: brightness(1.08) drop-shadow(0 0 4px rgba(200, 90, 255, 0.36)) drop-shadow(0 0 14px rgba(160, 50, 240, 0.22)); }
  & > div > :first-child > p:first-child { -webkit-text-stroke: 0 transparent; filter: none; }
  /* (its letters spaced wider, so the offset border shows between them: Jamie; its black copy behind spaced alike) */
  & > div > :first-child > p:first-child, & > div > :first-child > p:nth-child(3) { letter-spacing: 8px; }
  /* (and "City" moved right by half what that widened "Kaiju", centred under it again: Jamie) */
  & > div > :first-child > p:nth-child(2) { margin-left: 16px; position: relative; }
  /* a metallic sheen across "City", from its top left to its bottom right, every so often (Jamie, 2026-11-19) */
  & > div > :first-child > p:nth-child(2)::after {
    content: "City";
    position: absolute;
    inset: 0;
    color: transparent;
    -webkit-text-stroke: 0;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0) 0 40%, rgba(235, 225, 255, 0.35) 45%, rgba(255, 255, 255, 0.9) 50%, rgba(235, 225, 255, 0.35) 55%, rgba(255, 255, 255, 0) 60% 100%);
    background-size: 260% 260%;
    -webkit-background-clip: text;
    background-clip: text;
    animation: ${citySheen} ${CITY_SHEEN.sweepMs + CITY_SHEEN.restMs}ms ease-in-out infinite;
  }
  /* the Kaiju keeps its walk and its own glow: it slides by 'translate' alone */
  & > div > :nth-child(n + 3):not(img) { ${props => props.$isLeaving && css`transition: translate ${SLIDE.ms}ms ease-in; translate: ${SLIDE.kaiju} 0;`} }
  ${props => props.$intro < 4 && getIntroStyle(props.$intro)}
`;

const EmberSlide = styled.div`
  position: fixed;
  inset: 0;
  pointer-events: none;
  transition: opacity ${CITY_ZOOM.ms * 0.4}ms ease-out;
  ${props => props.$isLeaving && css`opacity: 0;`}
`;

// confirmed (Jamie, playtest 22): two slow blinks, then white, then it fades
const WHITE = "brightness(4) saturate(0) drop-shadow(0 0 6px white)";
const leaveFlash = keyframes`
  0% { opacity: 1; filter: none; }
  7% { opacity: 0; filter: none; }
  14% { opacity: 1; filter: none; }
  21% { opacity: 0; filter: none; }
  28% { opacity: 1; filter: ${WHITE}; }
  55% { opacity: 1; filter: ${WHITE}; }
  100% { opacity: 0; filter: ${WHITE}; }
`;

const PressAnyKey = styled.div`
  position: fixed;
  left: calc(100vw / 7);
  right: calc(100vw / 7);
  top: calc(var(--safe-y) + var(--safe-h) * ${PRESS_KEY.topShare}); /* raised for now (was 5/6): lower again once there's more on the page (Jamie). (the safe area's, layout phase 1; was the window's) */
  transform: translateY(-50%);
  z-index: 20;
  display: flex;
  align-items: center;
  gap: ${safeW(0.029354)}; /* (2.5% of the window's width at the reference window, from the safe area: layout phase 1) */
  pointer-events: none;
  ${props => props.$isLeaving && css`animation: ${leaveFlash} ${PRESS_KEY.confirmMs}ms linear forwards;`}
`;

// back from the monitor at the end of the game (Jamie, 2026-11-14): the view shifts right, so the landing slides in
// from the right
const LANDING_SHIFT_MS = 950;
const landingShiftIn = keyframes`
  from { transform: translateX(105%); }
  to { transform: translateX(0); }
`;

// the slide is on a layer the window's size, and leaves no transform behind when done (Jamie, playtest 26: after a win,
// "[Press any key]" sat off-center with its side bars gone: the 750px box kept a transform, so the fixed row was placed,
// and cut, by that box instead of the window)
const ShiftLayer = styled.div`
  display: contents;
  ${props => props.$isShiftingIn && css`
    display: block;
    position: fixed;
    inset: 0;
    animation: ${landingShiftIn} ${LANDING_SHIFT_MS}ms cubic-bezier(0.2, 0.7, 0.3, 1) backwards;
  `}
`;

// the city's first picture comes up as the zoom's own clouds sweep past (ZoomThrough), the logo's zoom ending under them
const ZOOM_START_MS = 1250;
/*
  Phones skip the zoom into the room (Jamie, 2026-12-15 playthrough: it still crashed the iPhone, Safari reloading the
  page): "[Press any key]" flashes as ever, the landing fades to black, and the game opens on the monitor's first view.
  Every phone, never a tablet or a desktop ('?device=phone' to see it on the PC). Leave's zoom back out too (Jamie,
  2026-12-16): the landing fades in from black instead.
*/
export const PHONE_SKIP_ZOOM = { delayMs: 350, fadeMs: 900, holdMs: 300, backMs: 900 };
const getIsZoomSkipped = () => getDeviceKind() == "phone";
const phoneFade = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const phoneFadeOut = keyframes`from { opacity: 1; } to { opacity: 0; }`;
const PhoneFadeIn = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  background: black;
  pointer-events: none;
  animation: ${phoneFadeOut} ${PHONE_SKIP_ZOOM.backMs}ms ease-out both;
`;
const PhoneFade = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  background: black;
  pointer-events: none;
  animation: ${phoneFade} ${PHONE_SKIP_ZOOM.fadeMs}ms ease-in ${PHONE_SKIP_ZOOM.delayMs}ms both;
`;

// 'playClouds': the cloud transition, on its own; 'enterRoom': on into the game, in the room (no clouds)
export const MainMenu = ({ handleClickGame, handleClickSettings, playClouds = () => {}, enterRoom = undefined }) => {
  const { selectedAvatar, isLandingShifting, setIsLandingShifting } = useContext(GlobalSettingsContext);
  const [isShiftingIn] = useState(!!isLandingShifting);
  useEffect(() => {
    if (!isShiftingIn) return;
    const settled = setTimeout(() => setIsLandingShifting(false), LANDING_SHIFT_MS);
    return () => clearTimeout(settled);
  }, []);
  // the title theme (Jamie, 2026-11-26): once the page has been clicked or a key pressed (browsers hold sound till then)
  useEffect(() => { setSoundScene("landing"); playMusic("title"); }, []);
  const [toolScreen, setToolScreen] = useState(undefined);
  const [logoScale, setLogoScale] = useState(getLogoScale);
  // the joiner's, the moon's and its reflection's places (?tune: Jamie's panel)
  const [tune, setTune] = useState(loadLandingTune);
  const isMobileTuned = getIsTouchLayout(); // (a phone: the tuner's mobile settings frame the shot. M35)
  // the scene's cycle (Jamie, 2026-11-19): the buoy's lamp turning; every third time it swings into the viewer's eyes,
  // the Kaiju fade in, standing in the water, the helicopters fly in and the embers glow;
  // once the helicopters are gone the Kaiju and embers fade out, and the buoy counts again
  const [event, setEvent] = useState(undefined);
  const [isEventFading, setIsEventFading] = useState(false);
  const [isKaijuFading, setIsKaijuFading] = useState(false);
  const [isEmbersOn, setIsEmbersOn] = useState(false); // (the embers from the Kaiju's first fire till 1 s after it's out: Jamie)
  const cycle = useRef({ count: 0, facings: 0, isBusy: false, timers: [], kaijuDone: 0 });
  const beginEvent = useCallback(() => {
    const now = cycle.current;
    if (now.isBusy) return;
    now.isBusy = true;
    const later = (ms, then) => now.timers.push(setTimeout(then, ms));
    later(LANDING_CYCLE.startMs, () => { now.count += 1; now.kaijuDone = 0; setIsEventFading(false); setIsKaijuFading(false); setIsEmbersOn(false); setEvent(now.count); });
    later(LANDING_CYCLE.startMs + COPTER_MS, () => setIsEventFading(true));
    later(LANDING_CYCLE.startMs + COPTER_MS + LANDING_CYCLE.fadeMs, () => { setEvent(undefined); setIsEventFading(false); now.isBusy = false; now.facings = 0; });
  }, []);
  // both Kaiju done breathing fire (the left first): 2 s, then they fade out, the helicopters flying on (Jamie)
  const onKaijuDone = useCallback(() => {
    const now = cycle.current;
    now.kaijuDone += 1;
    if (now.kaijuDone != 2) return;
    now.timers.push(setTimeout(() => setIsKaijuFading(true), LANDING_CYCLE.kaijuOutMs));
    now.timers.push(setTimeout(() => setIsEmbersOn(false), LANDING_CYCLE.kaijuOutMs));
  }, []);
  const onKaijuFire = useCallback(() => setIsEmbersOn(true), []);
  const onBuoyFacing = useCallback(() => {
    const now = cycle.current;
    if (now.isBusy) return;
    now.facings += 1;
    if (now.facings % LANDING_CYCLE.everyFacing == 0) beginEvent();
  }, [beginEvent]);
  useEffect(() => () => cycle.current.timers.forEach(clearTimeout), []);
  useEffect(() => {
    const onResize = () => setLogoScale(getLogoScale());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  // the intro (only with the neon's first turn-on, and not coming back from the game)
  const [introStage, setIntroStage] = useState(() => (getIsNeonLit() || ZOOM_BACK.isPending || isShiftingIn ? 4 : 0));
  const [isSceneShown, setIsSceneShown] = useState(introStage >= 4);
  const introStageRef = useRef(introStage);
  introStageRef.current = introStage;
  useEffect(() => {
    if (introStage >= 4) return;
    const at = [INTRO.neonMs, INTRO.neonMs + INTRO.cityMs, SCENE_AT_MS + INTRO.sceneMs, SCENE_AT_MS + INTRO.sceneMs + INTRO.pressMs];
    const timers = at.map((ms, k) => setTimeout(() => setIntroStage(k + 1), ms));
    timers.push(setTimeout(() => setIsSceneShown(true), SCENE_AT_MS)); // (the scene, a beat after the city's lit)
    return () => timers.forEach(clearTimeout);
  }, []);
  // "[Press any key]"'s effect, picked with ?press= (Jamie's mock-ups); 'mix' has a panel to switch and tune them
  const [pressEffect] = useState(getPressEffect);
  const [pressSettings, setPressSettings] = usePressSettings(pressEffect);

  // the rest are tools found in the Lab
  const toolButtons = [
    // "Colors" is hidden for now (Jamie, playtest 18)
    // { tool: "colors", label: "Colors", onClick: () => setToolScreen("colors") },
    // "Powers" opens Settings, which returns later with the ability editor
    // { tool: "abilityEditor", label: "Powers", onClick: handleClickSettings }
  ].filter(({ tool }) => getIsToolOpen(tool));

  // any key or a click (Jamie, playtest 21): the scene slides off left, "[Press any key]" flashes white and fades, then on
  const [isLeaving, setIsLeaving] = useState(false);
  // (where a crash report says it was: the landing, or its zoom into the room. Jamie, live-site playtest 11)
  useEffect(() => setReportContext({ scene: isLeaving ? "landing zoom" : "landing", section: undefined }), [isLeaving]);
  // back from the game by Leave: the zoom backwards over the landing, then gone (Jamie)
  // (a phone: no zoom back either, Jamie 2026-12-16: the landing fades in from black, held still: PHONE_SKIP_ZOOM.backMs)
  const [isPhoneBack] = useState(() => ZOOM_BACK.isPending && getIsZoomSkipped());
  const [isZoomingBack, setIsZoomingBack] = useState(() => {
    const isBack = ZOOM_BACK.isPending && !getIsZoomSkipped();
    ZOOM_BACK.isPending = false;
    if (getIsZoomSkipped()) ZOOM_BACK.fromView = undefined;
    return isBack;
  });
  const [isLogoZoomingOut] = useState(isZoomingBack); // (the skyline's zoom back out runs on to its end)
  const [isWalkHeld, setIsWalkHeld] = useState(isZoomingBack);
  useEffect(() => {
    if (!isWalkHeld) return;
    const release = setTimeout(() => setIsWalkHeld(false), getZoomBackMs() - 450 + CITY_ZOOM.ms);
    return () => clearTimeout(release);
  }, []);
  const isZoomingBackRef = useRef(isZoomingBack);
  isZoomingBackRef.current = isZoomingBack;
  const isLeavingRef = useRef(false);
  const [isZoomSkipped] = useState(getIsZoomSkipped);
  // (a phone: the fade to black, a beat of black, then into the game: PHONE_SKIP_ZOOM)
  useEffect(() => {
    if (!isLeaving || !isZoomSkipped) return;
    const done = setTimeout(enterRoom || handleClickGame, PHONE_SKIP_ZOOM.delayMs + PHONE_SKIP_ZOOM.fadeMs + PHONE_SKIP_ZOOM.holdMs);
    return () => clearTimeout(done);
  }, [isLeaving]);
  useEffect(() => {
    const go = () => {
      if (isLeavingRef.current || toolScreen || isZoomingBackRef.current || introStageRef.current < 4) return; // (not till [Press any key] is fully shown)
      isLeavingRef.current = true;
      setIsLeaving(true);
    };
    const onKey = event => { if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) go(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", go);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", go);
    };
  }, [toolScreen]);

  // the whole landing page clicks through: the hand cursor everywhere on it (Jamie)
  useEffect(() => {
    document.body.style.cursor = "pointer";
    return () => { document.body.style.cursor = ""; };
  }, []);

  // (the "New Game" button is gone: any key starts it. Jamie, playtest 21)
  const navButtons = (<ButtonGroup>
    {/* Settings returns with multiplayer, as a stretch goal */}
    {/* the player is the guy or the girl, chosen when a new game starts */}
    {toolButtons.map(({ label, onClick }) => (
      <ButtonsWrapper key={label}>
        <Button onClick={onClick}>
          <ButtonOutline zIndex={1} />
          {label}
        </Button>
      </ButtonsWrapper>
    ))}
    {/* <ButtonsWrapper>
      <Button>
        <ButtonOutline zIndex={1} color={"black"} />
        <StyledLink></StyledLink>
        <StyledLink
          target="_blank"
          href="https://github.com/jamiejamiebobamie/kaiju-game-flow"
          rel="noreferrer"
        >
          Code
          <StyledIcon className="fa fa-github-alt" />
        </StyledLink>
      </Button>
    </ButtonsWrapper> */}
  </ButtonGroup>);

  return <Wrapper>
    <ShiftLayer $isShiftingIn={isShiftingIn && isLandingShifting}>
    <SpeedBlurFilter />
    <MobileFrame $isOn={isMobileTuned} style={isMobileTuned ? getFrameStyle(tune.mobileFrame) : undefined}>
    <LandingScene spot={CITY_ZOOM.spot} zoom={getSceneZoom(isLeaving && !isZoomSkipped, isLogoZoomingOut)} isBack={isLogoZoomingOut} logoScale={logoScale} lift={LOGO_LIFT - tune.cityscape.y} tune={tune} event={event} isEventFading={isEventFading} onBuoyFacing={onBuoyFacing} isKaijuFading={isKaijuFading} onKaijuDone={onKaijuDone} onKaijuFire={onKaijuFire} isHidden={!isSceneShown} fadeMs={INTRO.sceneMs} stageStyle={isMobileTuned ? { ...getFrameStyle(tune.mobileScene), transformOrigin: "50% 50%" } : undefined} logoUndo={isMobileTuned ? getLogoUndo(tune) : undefined} />
    <EmberSlide $isLeaving={isLeaving && !isZoomSkipped} style={isLeaving ? undefined : { opacity: event === undefined || isEventFading || !isEmbersOn ? 0 : 1, transition: `opacity ${LANDING_CYCLE.embersMs}ms ease-in-out` }}><Embers /></EmberSlide>
    <SceneSlide $isMobile={isMobileTuned} $isLeaving={isLeaving && !isZoomSkipped} $isZoomingBack={isLogoZoomingOut} $isWalkHeld={isWalkHeld} $intro={introStage} style={{ "--logo-scale": logoScale * (isMobileTuned ? tune.mobileLogo.scale : 1), "--logo-lift": `${LOGO_LIFT}px`, "--joiner-both": `${tune.joiner.both}px`, "--joiner-band": `${tune.joiner.band}px`, "--joiner-glow": `${tune.joiner.glow}px`, "--skyline-y": `${tune.cityscape.y}px`, "--base-joiner-top": `${tune.baseJoiner.top}px`, "--base-joiner-height": `${tune.baseJoiner.height}px`, ...getBaseJoinerShape(tune.baseJoiner), "--base-joiner-solid": `${tune.baseJoiner.solid * 100}%`, "--base-joiner-opacity": tune.baseJoiner.opacity, ...(isMobileTuned ? getMobileLogoVars(tune, logoScale) : {}) }}><Logo spotlights circuit baseJoiner /></SceneSlide></MobileFrame>{/* (the joiner off, to see it without: Jamie, 2026-11-19; <Logo joiner spotlights /> brings it back) */}
    {isZoomSkipped ? isLeaving && <PhoneFade /> : <ZoomThrough isOn={isLeaving} startMs={ZOOM_START_MS} onDone={enterRoom || handleClickGame} />}
    {isZoomingBack && <ZoomThrough isOn isReverse startMs={0} onDone={() => setIsZoomingBack(false)} />}
    {isPhoneBack && <PhoneFadeIn />}
    <PressAnyKey $isLeaving={isLeaving} style={{ top: `calc(var(--safe-y) + var(--safe-h) * ${isMobileTuned ? tune.mobilePrompt.top : tune.pressKey.top})`, scale: isMobileTuned ? `${tune.mobilePrompt.scale}` : undefined, opacity: isZoomingBack || introStage < 3 ? 0 : undefined, transition: introStage < 4 ? `opacity ${INTRO.pressMs}ms ease-in-out` : "opacity 600ms ease-out" }}>
      {pressEffect == "neon" ? <NeonRow isLeaving={isLeaving} /> : <PressKeyRow settings={pressSettings} isLeaving={isLeaving} />}
    </PressAnyKey>
    </ShiftLayer>
    {navButtons}
    {import.meta.env.DEV && getIsPressPanel() && <PressKeyPanel settings={pressSettings} setSettings={setPressSettings} />}
    {import.meta.env.DEV && getIsTunePanel() && <LandingTuner tune={tune} setTune={setTune} onFlash={beginEvent} />}
    {toolScreen == "colors" && <IrradiationVat avatar={selectedAvatar} startColor={getAvatarColor(selectedAvatar) || PIECES_INFO[selectedAvatar].color} onIrradiate={color => saveAvatarColor(selectedAvatar, color)} onClose={() => setToolScreen(undefined)} />}
  </Wrapper>
}
