import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import { DIALOGUE } from "Game/DataClasses/DialogueLog";
import { playSfx } from "Utils/sfx";
import { getIsTouchLayout } from "Utils/device";

// each speaker's talk blip as their line types out (Jamie, 2026-11-26: Utils/sfx.js "Talk blips")
const BLIP_VOICES = { guy: "guy", girl: "girl", punk: "punk", black_female: "ghost", mermaid: "mermaid", agent: "agent" };
const getBlip = avatar => `blip-${BLIP_VOICES[avatar] || "other"}-one`;

/*
  The dialogue log, beside the monitor: a floating green hologram, after Disco Elysium's.
  Each line is a chunk under the last, and the log keeps scrolled down to the newest as it types out.
  When the speaker changes, their CRT portrait and name head the chunk, as a block of their own above the words.
  When a line waits (Click through), a Continue bar shows: a click, or any key, moves on.
*/
const LOG_LOOK = {
  green: "#6dffa0",
  dim: "rgba(109, 255, 160, 0.55)",
  names: { agent: "#e6f3ff", teammate: "#ffd24a", player: "#7ec8ff", other: "#ff8fd8" }, // the Agent in silver: green on green was hard to read
  portraitFilter: "sepia(1) hue-rotate(75deg) saturate(1.6) brightness(1.05)",
  flickerSeconds: 4.3
};

const flicker = keyframes`
  0%, 100% { opacity: 0.96; }
  47% { opacity: 0.96; }
  48% { opacity: 0.8; }
  49% { opacity: 0.98; }
  73% { opacity: 0.9; }
`;

const drift = keyframes`
  from { background-position: 0 0; }
  to { background-position: 0 6cqw; }
`;

// it builds in 0.75 s, and the words start once it has.
// it comes apart as before, its strips floating up, but right to left and quicker, and in perspective:
// each strip tips back as it rises, so the ones that go highest look farthest away
const PANEL_MOTION = { buildMs: 750, pieceMs: 480, strips: 9, staggerMs: 45, blocks: 16, tiltDegrees: 6, tipDegrees: 35 };
/*
  The projector's opening (Jamie, playtest 42; not on touch, which has no projector): the panel waits for the monitor to
  slide aside ('startDelayMs'), then the beam sputters to life, the panel sputtering with it, the two together, until
  both are fully on ('sputterMs'). Then the words.
*/
export const PROJECTOR_OPEN = { sputterMs: 900 };
const sputter = keyframes`
  0% { opacity: 0; }
  8% { opacity: 0.75; }
  14% { opacity: 0.05; }
  26% { opacity: 0.4; }
  31% { opacity: 0; }
  45% { opacity: 0.9; }
  52% { opacity: 0.15; }
  62% { opacity: 1; }
  70% { opacity: 0.45; }
  78% { opacity: 1; }
  100% { opacity: 1; }
`;
const SputterWrap = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2147483639;
  animation: ${sputter} ${PROJECTOR_OPEN.sputterMs}ms steps(1, end) backwards;
`;
export const BREAK_TOTAL_MS = PANEL_MOTION.pieceMs + (PANEL_MOTION.strips - 1) * PANEL_MOTION.staggerMs;

// it builds out from the screen's edge: revealed left to right
// built, it opens a little past its edges: the green bars sit outside it (BAR_GAP)
const buildOut = keyframes`
  from { clip-path: inset(-3cqw 100% -3cqw 0); }
  to { clip-path: inset(-3cqw -1cqw -3cqw -1cqw); }
`;

/*
  A touch screen's (Jamie, playtest 44: the build and the break slowed a phone down): a quick slide and fade in, a quick
  fade out; no blocks, strips or projector. The glitch stays.
*/
export const SIMPLE_PANEL = { inMs: 220, outMs: 200 };
const simpleIn = keyframes`
  from { opacity: 0; transform: translateX(4%); }
  to { opacity: 1; transform: none; }
`;
const simpleOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

// and comes apart: the whole panel goes as its strips float off
const breakAway = keyframes`
  0% { opacity: 1; }
  25% { opacity: 0; }
  100% { opacity: 0; }
`;

// a glitch in its background now and then (Jamie, 2026-11-24): quick, uneven cuts (his Batman Beyond reference), never
// on the words: slices of the rectangle thrown sideways in a split of color, and its edge doubled, for a blink each
const GLITCH_SECONDS = 8; // (a third less often: Jamie, playtest 45; was 5.3)
const glitchSlices = keyframes`
  0% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 100% 0); }
  61% { opacity: 1; transform: translateX(-1.2cqw); clip-path: inset(22% 0 70% 0); }
  61.8% { opacity: 1; transform: translateX(0.9cqw); clip-path: inset(58% 0 30% 0); }
  62.4% { opacity: 1; transform: translateX(-0.5cqw); clip-path: inset(12% 0 84% 0); }
  63% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 100% 0); }
  87% { opacity: 1; transform: translateX(1.4cqw); clip-path: inset(74% 0 18% 0); }
  87.7% { opacity: 1; transform: translateX(-0.7cqw); clip-path: inset(40% 0 52% 0); }
  88.3% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 100% 0); }
  100% { opacity: 0; }
`;
const glitchEdge = keyframes`
  0% { opacity: 0; transform: translate(0, 0); }
  61% { opacity: 1; transform: translate(0.5cqw, -0.2cqw); }
  62.4% { opacity: 1; transform: translate(-0.4cqw, 0.15cqw); }
  63% { opacity: 0; transform: translate(0, 0); }
  87% { opacity: 1; transform: translate(-0.6cqw, 0); }
  88.3% { opacity: 0; transform: translate(0, 0); }
  100% { opacity: 0; }
`;

/*
  A second glitch (Jamie, playtest 38: Spider-Verse, Jet Set Radio Future): funky and many-colored, at random times, a
  few quick frames each: the panel's rectangle warps out of square (its corners and an edge jagged), misprinted copies
  of it in magenta, cyan and yellow slip off register, a patch of halftone dots flashes. Small, behind the words.
*/
const POP = { everyMs: [1350, 6300], // (a third less often: Jamie, playtest 45; was 900 to 4200)
  frames: [2, 4], frameMs: [55, 95], warpPct: 2.6, slipCqw: 0.55, colors: ["#ff2fb4", "#21e0ff", "#ffe23d", "#7d5cff"] };
const pick = ([low, high]) => low + Math.random() * (high - low);
const jitter = amount => (Math.random() - 0.5) * 2 * amount;
// the rectangle out of square: each corner nudged, and one edge with a jag cut in
const getWarp = () => {
  const w = POP.warpPct;
  const corners = [[jitter(w), jitter(w)], [100 + jitter(w), jitter(w)], [100 + jitter(w), 100 + jitter(w)], [jitter(w), 100 + jitter(w)]];
  const edge = Math.floor(Math.random() * 4);
  const at = 20 + Math.random() * 60;
  const depth = (1 + Math.random() * 2.5) * (Math.random() < 0.5 ? 1 : -1);
  const jag = [[at, depth], [at + 3 + Math.random() * 5, 0]];
  const points = [];
  corners.forEach((corner, k) => {
    points.push(corner);
    if (k != edge) return;
    jag.forEach(([along, out]) => {
      // along the edge from this corner to the next
      const next = corners[(k + 1) % 4];
      const x = corner[0] + (next[0] - corner[0]) * along / 100, y = corner[1] + (next[1] - corner[1]) * along / 100;
      points.push(k % 2 == 0 ? [x, y - out] : [x + out, y]);
    });
  });
  return `polygon(${points.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(", ")})`;
};
const PopLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  mix-blend-mode: screen;
`;
const PopGlitch = () => {
  const [frame, setFrame] = useState(null);
  useEffect(() => {
    let timeout;
    const burst = () => {
      let left = Math.round(pick(POP.frames));
      const step = () => {
        if (left-- <= 0) {
          setFrame(null);
          timeout = setTimeout(burst, pick(POP.everyMs));
          return;
        }
        const colors = [...POP.colors].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
        setFrame({
          copies: colors.map(color => ({ color, clip: getWarp(), x: jitter(POP.slipCqw), y: jitter(POP.slipCqw * 0.5) })),
          dots: Math.random() < 0.6 ? { left: Math.random() * 70, top: Math.random() * 80, width: 15 + Math.random() * 25, height: 6 + Math.random() * 12, color: colors[0] } : null
        });
        timeout = setTimeout(step, pick(POP.frameMs));
      };
      step();
    };
    timeout = setTimeout(burst, pick(POP.everyMs));
    return () => clearTimeout(timeout);
  }, []);
  if (!frame) return null;
  return (
    <>
      {frame.copies.map(({ color, clip, x, y }, k) => (
        <PopLayer key={k} style={{ clipPath: clip, transform: `translate(${x}cqw, ${y}cqw)`, background: `linear-gradient(${k * 70}deg, ${color}55, transparent 70%)`, boxShadow: `inset 0 0 0 0.15cqw ${color}` }} />
      ))}
      {frame.dots && (
        <PopLayer style={{ inset: "auto", left: `${frame.dots.left}%`, top: `${frame.dots.top}%`, width: `${frame.dots.width}%`, height: `${frame.dots.height}%`, background: `radial-gradient(circle, ${frame.dots.color} 0 34%, transparent 38%) 0 0 / 0.5cqw 0.5cqw` }} />
      )}
    </>
  );
};

// (Jamie, playtest 34: further right, so the projector's cone has room to spread; was 6)
const PANEL_RIGHT_CQW = 3.5;
// (its place can be set from outside: the touch layout's, on the right of a phone's screen, sets --log-top, --log-bottom,
// --log-right and --log-width, and --log-cone: none, with no projector there. Jamie, 2026-11-28)
const Panel = styled.div`
  position: absolute;
  top: var(--log-top, 6cqw);
  bottom: var(--log-bottom, 6cqw);
  right: var(--log-right, ${PANEL_RIGHT_CQW}cqw);
  width: var(--log-width, 27cqw);
  z-index: 2147483640;
  display: flex;
  flex-direction: column;
  font-family: gameboy;
  color: ${LOG_LOOK.green};
  background:
    repeating-linear-gradient(to bottom, rgba(109, 255, 160, 0.05) 0 1px, transparent 1px 4px),
    linear-gradient(to right, rgba(4, 30, 16, 0.72), rgba(4, 22, 12, 0.5));
  border: 0.15cqw solid ${LOG_LOOK.dim}; /* (all round now, set off from the room: Jamie, playtest 26) */
  box-shadow: -0.4cqw 0 1.6cqw rgba(60, 255, 140, 0.18), inset 0.4cqw 0 1.2cqw rgba(60, 255, 140, 0.08);
  text-shadow: 0 0 0.4cqw rgba(109, 255, 160, 0.7);
  animation: ${flicker} ${LOG_LOOK.flickerSeconds}s linear infinite, ${drift} 3s linear infinite,
    ${props => props.$isSimple ? (props.$isClosing ? simpleOut : simpleIn) : props.$isClosing ? breakAway : props.$isProjected ? sputter : buildOut} ${props => props.$isSimple ? (props.$isClosing ? SIMPLE_PANEL.outMs : SIMPLE_PANEL.inMs) : props.$isClosing ? 400 : props.$isProjected ? PROJECTOR_OPEN.sputterMs : PANEL_MOTION.buildMs}ms ${props => props.$isProjected && !props.$isClosing && !props.$isSimple ? "steps(1, end) backwards" : "ease-out both"};
  pointer-events: ${props => props.$isClosing ? "none" : "auto"};
  /* the glitch: behind the words (the panel's own stacking, under its content) */
  &::before, &::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    opacity: 0;
    animation-duration: ${GLITCH_SECONDS}s;
    animation-iteration-count: infinite;
    animation-timing-function: steps(1, end);
  }
  &::before {
    background: linear-gradient(to right, rgba(255, 60, 190, 0.28), rgba(109, 255, 160, 0.34) 35%, rgba(60, 200, 255, 0.3));
    animation-name: ${glitchSlices};
  }
  &::after {
    inset: -0.15cqw;
    border: 0.15cqw solid rgba(255, 60, 190, 0.55);
    box-shadow: 0.3cqw 0 0 rgba(60, 200, 255, 0.35);
    animation-name: ${glitchEdge};
  }
  ${props => props.$isClosing && css`&::before, &::after { display: none; }`}
`;

// the frame the panel's own pieces build and break inside of
const Frame = styled.div`
  position: absolute;
  top: var(--log-top, 6cqw);
  bottom: var(--log-bottom, 6cqw);
  right: var(--log-right, ${PANEL_RIGHT_CQW}cqw);
  width: var(--log-width, 27cqw);
  z-index: 2147483641;
  pointer-events: none;
`;

// the building edge: it sweeps right with the reveal, throwing off glowing blocks
const sweep = keyframes`
  from { left: 0%; opacity: 1; }
  85% { opacity: 1; }
  to { left: 100%; opacity: 0; }
`;

const BuildEdge = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 0.2cqw;
  background: ${LOG_LOOK.green};
  box-shadow: 0 0 1cqw ${LOG_LOOK.green};
  animation: ${sweep} ${PANEL_MOTION.buildMs}ms ease-out both;
`;

// each block springs out from the edge, spreads right, then drifts up as a ghost and is gone
const blockLife = keyframes`
  0% { opacity: 0; transform: translate(0, 0) scale(0.4); }
  20% { opacity: 1; transform: translate(var(--spread), 0) scale(1); }
  100% { opacity: 0; transform: translate(calc(var(--spread) * 1.6), calc(-1 * var(--rise))) scale(0.7); }
`;

const Block = styled.span`
  position: absolute;
  left: 0;
  width: var(--size);
  height: var(--size);
  background: rgba(109, 255, 160, 0.35);
  border: 0.08cqw solid ${LOG_LOOK.green};
  box-shadow: 0 0 0.6cqw rgba(109, 255, 160, 0.7);
  animation: ${blockLife} 0.9s ease-out both;
`;

// coming apart: a strip floats up and away, tipping back into the distance and tilting a little, and fades
const stripFloat = keyframes`
  0% { opacity: 0.9; transform: perspective(40cqw) translate3d(0, 0, 0) rotateX(0deg) rotate(0deg); }
  100% { opacity: 0; transform: perspective(40cqw) translate3d(0, var(--rise), var(--depth)) rotateX(${PANEL_MOTION.tipDegrees}deg) rotate(var(--tilt)); }
`;

const Strip = styled.span`
  position: absolute;
  top: 0;
  bottom: 0;
  background:
    repeating-linear-gradient(to bottom, rgba(109, 255, 160, 0.08) 0 1px, transparent 1px 4px),
    rgba(4, 30, 16, 0.6);
  border-left: 0.08cqw solid rgba(109, 255, 160, 0.4);
  box-shadow: inset 0 0 0.8cqw rgba(60, 255, 140, 0.15);
  transform-origin: 50% 100%;
  animation: ${stripFloat} ${PANEL_MOTION.pieceMs}ms ease-in both;
`;

// fixed once, so the blocks and strips don't jump about between renders
const BLOCKS = Array.from({ length: PANEL_MOTION.blocks }, (_, k) => ({
  top: `${(k * 37) % 96}%`, size: `${0.5 + ((k * 7) % 5) * 0.25}cqw`, spread: `${1 + (k % 4)}cqw`, rise: `${3 + (k % 5) * 1.5}cqw`,
  delay: (k / PANEL_MOTION.blocks) * PANEL_MOTION.buildMs * 0.85
}));
const STRIPS = Array.from({ length: PANEL_MOTION.strips }, (_, k) => {
  const rise = 8 + ((k * 5) % 7) * 2; // in cqw, uneven as before
  return {
    left: `${(k / PANEL_MOTION.strips) * 100}%`, width: `${100 / PANEL_MOTION.strips + 0.3}%`,
    rise: `${-rise}cqw`, depth: `${-rise * 2.5}cqw`, // the higher it goes, the farther back
    tilt: `${((k % 3) - 1) * PANEL_MOTION.tiltDegrees}deg`,
    delay: (PANEL_MOTION.strips - 1 - k) * PANEL_MOTION.staggerMs, // right to left
    zIndex: k
  };
});

const BuildEffect = () => (
  <Frame>
    <BuildEdge>
      {BLOCKS.map(({ top, size, spread, rise, delay }, k) => (
        <Block key={k} style={{ top, "--size": size, "--spread": spread, "--rise": rise, animationDelay: `${delay}ms` }} />
      ))}
    </BuildEdge>
  </Frame>
);

const BreakEffect = () => (
  <Frame>
    {STRIPS.map(({ left, width, rise, depth, tilt, delay, zIndex }, k) => (
      <Strip key={k} style={{ left, width, zIndex, "--rise": rise, "--depth": depth, "--tilt": tilt, animationDelay: `${delay}ms` }} />
    ))}
  </Frame>
);

/*
  The words between two green bars (Jamie, playtest 21, from the UI epic): the one speaking now, their portrait and name,
  stays under the top bar. each new line rises from the bottom bar to just under them; what was said before goes on up,
  under the portrait and name, and into the top bar. scrolling back still shows it.
*/
// the bars stand off the panel, the page showing between (Jamie, playtest 22); the words run between the bars, through
// the gaps, and behind the speaker's portrait and name and the buttons, which stay over them
const BAR_GAP = 1.6; // cqw

const GreenBar = styled.div`
  position: absolute;
  left: 1.4cqw;
  right: 1.4cqw;
  ${props => props.$isTop ? `top: -${BAR_GAP}cqw;` : `bottom: -${BAR_GAP}cqw;`}
  height: 0.35cqw;
  z-index: 3;
  display: none; /* hidden for now (Jamie, playtest 23: they didn't add anything); the layout keeps working without them */
  background: ${LOG_LOOK.green};
  box-shadow: 0 0 0.8cqw ${LOG_LOOK.green}, 0 0 0.25cqw ${LOG_LOOK.green};
`;

// over the words (it holds the header): the wheel and touches go through it to them (Jamie, playtest 24: no scrolling back)
const Body = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  pointer-events: none;
`;

// the words start under the header (its height, measured: 'top' set in the render), so older ones leave at its lower
// edge: never seen behind the portrait and name, or above them (Jamie, playtest 23)
const Scroll = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 0;
  overflow-y: auto;
  padding: 0 1.4cqw;
  scrollbar-width: thin;
  scrollbar-color: ${LOG_LOOK.dim} transparent;
`;

// the buttons at the foot: over the words passing behind them
const BottomArea = styled.div`
  position: relative;
  z-index: 2;
  background: linear-gradient(to bottom, rgba(4, 24, 13, 0), rgba(4, 24, 13, 0.97) 0.8cqw);
  padding-top: 0.4cqw;
  &:empty { display: none; }
`;

// the one speaking now, over the words going up behind them
const Header = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0.8cqw;
  z-index: 2;
  padding: 0.8cqw 1.4cqw 0.4cqw;
  pointer-events: none;
`;

// earlier lines up there: a small, faint arrow at the top of the words, pulsing (Jamie, playtest 23)
const morePulse = keyframes`
  0%, 100% { opacity: 0.25; transform: translateY(0); }
  50% { opacity: 0.7; transform: translateY(-0.15cqw); }
`;

const MoreAbove = styled.div`
  position: absolute;
  right: 1.2cqw;
  z-index: 2;
  font-size: 0.9cqw;
  color: ${LOG_LOOK.green};
  pointer-events: none;
  animation: ${morePulse} 1.6s ease-in-out infinite;
`;

const riseFromBar = keyframes`
  from { transform: translateY(6cqw); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const Chunk = styled.div`
  margin-bottom: ${props => props.$isRepeat ? "0.8cqw" : "1.2cqw"};
  opacity: ${props => props.$isOld ? 0.6 : 1};
  transition: opacity 0.4s;
  ${props => props.$isNew ? css`animation: ${riseFromBar} 0.5s ease-out both;` : ""}
`;

// the speaker: portrait and name, a block of their own
const Speaker = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 0.9cqw;
  margin-bottom: 0.6cqw;
`;

const portraitFlicker = keyframes`
  0%, 100% { opacity: 1; }
  31% { opacity: 1; }
  32% { opacity: 0.55; }
  34% { opacity: 1; }
  68% { opacity: 0.85; }
  70% { opacity: 1; }
`;

const scanLine = keyframes`
  from { top: -20%; }
  to { top: 110%; }
`;

// a CRT feed: it flickers, and a bright line rolls slowly down it
// the speaker now (the header): half again as big (Jamie, playtest 23), still leaving room for the longest line whole
const Portrait = styled.div`
  position: relative;
  flex-shrink: 0;
  width: ${props => props.$isLarge ? 9 : 6}cqw;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border: 0.1cqw solid ${LOG_LOOK.dim};
  background: #041a10 center top / cover no-repeat;
  image-rendering: pixelated;
  filter: ${LOG_LOOK.portraitFilter};
  animation: ${portraitFlicker} 3.7s steps(1) infinite;
  &::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    height: 18%;
    background: linear-gradient(to bottom, transparent, rgba(200, 255, 220, 0.35), transparent);
    animation: ${scanLine} 3.2s linear infinite;
  }
`;

// ('--log-text': bigger on a touch screen, about twice: Jamie, mobile playtest 1. Game.tsx's TOUCH_FRAME_STYLE)
const Name = styled.div`
  font-size: calc(${props => props.$isLarge ? 1.6 : 1.15}cqw * var(--log-text, 1));
  padding-left: var(--log-name-pad, 0); /* (a little in from the picture on touch: Jamie, playtest 43) */
  text-transform: uppercase;
  text-shadow: 0 0 0.3cqw black, 0 0 0.5cqw currentColor;
`;

const Words = styled.div`
  font-size: calc(1.25cqw * var(--log-text, 1) * var(--log-fit, 1)); /* ('--log-fit': a touch screen's line made to fit) */
  line-height: 1.55;
`;

const ContinueBar = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1cqw;
  /* (a touch screen's: the panel's whole width at its foot, and taller: Jamie, mobile playtest 1) */
  margin: var(--log-button-margin, 0.6cqw 1.4cqw 0);
  width: var(--log-button-width, auto); /* (touch: the panel's width, less its padding: Jamie, playtest 43) */
  box-sizing: border-box;
  padding: calc(0.55cqw * var(--log-button, 1)) calc(1cqw * var(--log-button-side, 1));
  font-family: gameboy;
  font-size: calc(1.1cqw * var(--log-button, 1));
  letter-spacing: 0.15cqw;
  text-align: left;
  color: #04140b;
  background: ${LOG_LOOK.green};
  border: none;
  cursor: pointer;
  box-shadow: 0 0 0.9cqw rgba(109, 255, 160, 0.6);
  &:hover {
    background: #a8ffc6;
  }
  &:last-child {
    margin-bottom: var(--log-button-last, 1.2cqw);
  }
`;

// the button's arrow: a caret in the words' own color (Jamie, playtest 44: the "▶" became an emoji on a phone)
const NextCaret = () => <i className="fa fa-caret-right" aria-hidden="true" style={{ color: "currentColor", marginLeft: "0.3em" }} />;

// the key that presses a log button: orange, a color no speaker's name uses
// one option: [ENTER] rather than 1 (Jamie). gameboy has no brackets: these are a monospace's
const Bracket = styled.span`
  font-family: "Courier New", Courier, monospace;
  font-weight: bold;
  font-size: 1.4em; /* (as big as the landing's: Jamie, playtest 25) */
  line-height: 0;
`;
const EnterKey = () => <><Bracket>[</Bracket>ENTER<Bracket>]</Bracket></>;

// (none on a touch screen: no keys to press. Jamie, mobile playtest 1: "[ENTER]" was cut off)
const KeyNumber = styled.span`
  color: #c24f00;
  display: var(--log-key-display, inline);
`;

const Footer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6cqw;
  padding: var(--log-footer-padding, 0.6cqw 1.4cqw 1.2cqw);
`;

// 'isRushed': Continue was pressed mid-line: the rest comes in a quick burst (RUSH_STEPS ticks), so it's seen to finish.
// no longer the newest line: it shows whole at once (Jamie, playtest 19: lines kept typing under the next ones)
const RUSH_STEPS = 5;
const TypedText = ({ text, isTyping, isRushed = false, onType, onDone, avatar = undefined }) => {
  const [letters, setLetters] = useState(isTyping ? 0 : text.length);
  useEffect(() => {
    if (!isTyping && letters < text.length) setLetters(text.length);
  }, [isTyping]);
  useEffect(() => {
    if (letters >= text.length) {
      onDone && onDone();
      return;
    }
    const step = isRushed ? Math.ceil((text.length - letters) / RUSH_STEPS) : 1;
    // (a blip every other letter, none on a space or when rushed)
    if (!isRushed && letters % 2 == 0 && text[letters] && text[letters].trim()) playSfx(getBlip(avatar), { gain: 0.7, minGapMs: 30 });
    const timeoutRef = setTimeout(() => setLetters(Math.min(letters + step, text.length)), DIALOGUE.letterMs);
    return () => clearTimeout(timeoutRef);
  }, [letters, text, isRushed]);
  useLayoutEffect(() => { onType && onType(); }, [letters]);
  return <>{text.slice(0, letters)}</>;
};

/*
  'entries': { key, who, name, text, avatar, chain }. A new 'chain' (a fight in between) shows the portrait again.
  'isVisible': hidden in fights, where the HUDs take this space.
  'actions': buttons in place of Continue, for a choice ({ text, onClick, isEnter }), as in a radio call.
  'footer': anything else to choose from, stacked under the words (the Recruit or Terminate buttons).
*/
// 'onClosing': told when it starts and stops coming apart, so the HUDs can wait for it
/*
  The panel's hologram (Jamie, playtest 29): it's projected from a point on the main monitor's side: a green,
  see-through cone of light from there out to the panel's corners, its edges glowing; it opens out from the point as the
  panel builds, and flickers with it.
*/
const HOLO = { apexDown: 0.42, inset: 6, color: "109, 255, 160" };
const holoOpen = keyframes`
  from { transform: scale(0.02); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
`;
const holoFlicker = keyframes`
  0%, 100% { opacity: 1; }
  47% { opacity: 1; }
  48% { opacity: 0.7; }
  50% { opacity: 1; }
  83% { opacity: 0.85; }
  84% { opacity: 1; }
`;
const HoloConeWrap = styled.div`
  display: var(--log-cone, block);
  position: absolute;
  inset: 0;
  z-index: 2147483639;
  pointer-events: none;
  animation: ${holoFlicker} 2.7s steps(1) infinite;
`;
const HoloOpen = styled.g`
  transform-box: view-box;
  animation: ${holoOpen} 450ms ease-out both;
`;
const HoloLayer = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 2147483639;
  pointer-events: none;
  overflow: visible;
`;
// (Jamie, playtest 33: the light comes from the projector dome on the casing, lit while the hologram shows; a bright
// line runs along the cone from the dome to the panel, again and again, the words beamed over)
// (Jamie, playtest 45: past halfway it speeds up: the first half over 65% of the run, the rest in the last 35%)
const beamRun = keyframes`
  0% { transform: scale(0.04); opacity: 0; }
  12% { opacity: 1; }
  65% { transform: scale(0.5); }
  85% { opacity: 1; }
  100% { transform: scale(1); opacity: 0; }
`;
const BeamLine = styled.g`
  transform-box: view-box;
  animation: ${beamRun} 1400ms linear infinite; /* (slower and quieter: Jamie, playtest 35; was 520 ms) */
`;
const HoloCone = ({ panelRef }) => {
  const layerRef = useRef(null);
  const [shape, setShape] = useState(null);
  useEffect(() => {
    document.documentElement.setAttribute("data-holo-on", "");
    playSfx("holo-shimmer", { gain: 0.6, minGapMs: 1500 }); // (the hologram coming up: Jamie, 2026-11-26)
    return () => document.documentElement.removeAttribute("data-holo-on");
  }, []);
  useEffect(() => {
    let frameId;
    let last = "";
    const measure = () => {
      const layer = layerRef.current;
      const panel = panelRef.current;
      const casing = document.querySelector("[data-tv-casing]");
      const dome = document.querySelector("[data-holo-dome]");
      if (layer && panel && casing) {
        // (Jamie, playtest 42: the room's look-about zooms the whole scene; the boxes are as seen, the cone is drawn in
        // the layer's own px inside that zoom: each box measured from the layer's corner, in those px)
        const seen = layer.getBoundingClientRect();
        const holder = layer.parentElement;
        const k = (holder && holder.offsetWidth && seen.width / holder.offsetWidth) || 1;
        const inLayer = box => box && { left: seen.left + (box.left - seen.left) / k, top: seen.top + (box.top - seen.top) / k, right: seen.left + (box.right - seen.left) / k, bottom: seen.top + (box.bottom - seen.top) / k, width: box.width / k, height: box.height / k };
        const l = seen;
        const p = inLayer(panel.getBoundingClientRect());
        const c = inLayer(casing.getBoundingClientRect());
        const d = inLayer(dome && dome.getBoundingClientRect());
        const next = {
          apex: d && d.width > 0 ? { x: d.left - l.left + d.width / 2, y: d.top - l.top + d.height / 2 } : { x: c.right - l.left - HOLO.inset, y: c.top - l.top + c.height * HOLO.apexDown },
          tl: { x: p.left - l.left, y: p.top - l.top }, tr: { x: p.right - l.left, y: p.top - l.top },
          br: { x: p.right - l.left, y: p.bottom - l.top }, bl: { x: p.left - l.left, y: p.bottom - l.top }
        };
        const key = JSON.stringify(next);
        if (key != last) {
          last = key;
          setShape(next);
        }
      }
      frameId = requestAnimationFrame(measure);
    };
    measure();
    return () => cancelAnimationFrame(frameId);
  }, []);
  const pt = ({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`;
  return (
    <HoloLayer ref={layerRef} aria-hidden="true">
      {shape && (
        <>
          <defs>
            <linearGradient id="holoFade" gradientUnits="userSpaceOnUse" x1={shape.apex.x} y1={shape.apex.y} x2={shape.tl.x} y2={shape.apex.y}>
              <stop offset="0" stopColor={`rgba(${HOLO.color}, 0.22)`} /> {/* (dimmer: a detail, not to fight for attention. Jamie, playtest 35; was 0.55 and 0.08) */}
              <stop offset="1" stopColor={`rgba(${HOLO.color}, 0.03)`} />
            </linearGradient>
          </defs>
          <HoloOpen style={{ transformOrigin: `${shape.apex.x}px ${shape.apex.y}px` }}>
            <polygon points={[shape.apex, shape.tl, shape.bl].map(pt).join(" ")} fill="url(#holoFade)" />
            <polygon points={[shape.apex, shape.tl, shape.tr, shape.br, shape.bl].map(pt).join(" ")} fill={`rgba(${HOLO.color}, 0.02)`} />
            <line x1={shape.apex.x} y1={shape.apex.y} x2={shape.tl.x} y2={shape.tl.y} stroke={`rgba(${HOLO.color}, 0.3)`} strokeWidth="1" style={{ filter: `drop-shadow(0 0 2px rgba(${HOLO.color}, 0.5))` }} />
            <line x1={shape.apex.x} y1={shape.apex.y} x2={shape.bl.x} y2={shape.bl.y} stroke={`rgba(${HOLO.color}, 0.3)`} strokeWidth="1" style={{ filter: `drop-shadow(0 0 2px rgba(${HOLO.color}, 0.5))` }} />
            {/* the beam: the cone's far edge, run out from the dome (soft and wide, then a hot white core) */}
            <BeamLine style={{ transformOrigin: `${shape.apex.x}px ${shape.apex.y}px` }}>
              <line x1={shape.tl.x} y1={shape.tl.y} x2={shape.bl.x} y2={shape.bl.y} stroke={`rgba(${HOLO.color}, 0.25)`} strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ filter: "blur(3px)" }} />
              <line x1={shape.tl.x} y1={shape.tl.y} x2={shape.bl.x} y2={shape.bl.y} stroke="rgba(235, 255, 240, 0.7)" strokeWidth="1.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ filter: `drop-shadow(0 0 3px white) drop-shadow(0 0 6px rgb(${HOLO.color}))` }} />
            </BeamLine>
          </HoloOpen>
        </>
      )}
    </HoloLayer>
  );
};

// 'isProjected': the projector's opening (not touch); 'startDelayMs': as it opens, how long to wait first (the monitor sliding aside)
export const DialogueLogPanel = ({ entries, isWaiting, isVisible, onContinue, actions = [], footer = null, onClosing = undefined, onBuilt = undefined, isProjected = false, startDelayMs = 0, isWordless = false, isDesktopLook = false }) => {
  const scrollRef = useRef(null);
  const panelRef = useRef(null);
  // Continue (Enter, 1, a click) while the newest line still types: it finishes the line first; the next press goes on
  // (Jamie, playtest 19)
  const newestKey = entries.length ? entries[entries.length - 1].key : undefined;
  const [doneKey, setDoneKey] = useState(undefined);
  const [rushedKey, setRushedKey] = useState(undefined);
  const handleContinue = () => {
    if (newestKey !== undefined && doneKey !== newestKey) {
      setRushedKey(newestKey);
      return;
    }
    onContinue();
  };
  // the newest line goes to just under the speaker's portrait and name, and its end stays in view as it types out,
  // unless the player has scrolled to read back (wheel or touch), till the next line
  const headerRef = useRef(null);
  const newestRef = useRef(null);
  const bottomRef = useRef(null);
  // the words' room: from under the header (measured from the scroll's own top, which is up in the gap) to over the buttons
  const getRoom = () => {
    const scroll = scrollRef.current;
    if (!scroll) return { top: 0, bottom: 0 };
    const box = scroll.getBoundingClientRect();
    const header = headerRef.current ? headerRef.current.getBoundingClientRect().bottom - box.top : 0;
    const buttons = bottomRef.current && bottomRef.current.offsetHeight ? box.bottom - bottomRef.current.getBoundingClientRect().top : 0;
    return { top: Math.max(header, 0), bottom: Math.max(buttons, 0) };
  };
  const [spacerPx, setSpacerPx] = useState(0);
  const [headerPx, setHeaderPx] = useState(0); // where the words' room starts, down from the scroll's top (0 now: it starts under the header)
  const [headerHeight, setHeaderHeight] = useState(0); // the scroll starts this far down: under the header
  const [isMoreAbove, setIsMoreAbove] = useState(false); // earlier lines scrolled up out of view
  const isFollowing = useRef(true);
  const followNewest = (isSmooth = false) => {
    const scroll = scrollRef.current;
    const newest = newestRef.current;
    if (!scroll || !newest || !isFollowing.current) return;
    const room = getRoom();
    const gap = parseFloat(getComputedStyle(scroll).paddingTop) || 0; // a little room under the header, kept (playtest 23)
    const top = Math.max(newest.offsetTop - room.top - gap, 0);
    const bottom = newest.offsetTop + newest.offsetHeight - (scroll.clientHeight - room.bottom) + 8; // a long line: its end in view
    const target = Math.max(top, bottom);
    if (Math.abs(scroll.scrollTop - target) < 2) return;
    scroll.scrollTo({ top: target, behavior: isSmooth ? "smooth" : "auto" });
  };
  const keepAtBottom = () => followNewest(false);
  // sizes: the spacer that lets the newest line reach the top, and the header's height (same values: no new render)
  // the spacer: just enough for the newest line to reach the header, no more (Jamie, playtest 22: scrolling down went on
  // past the words into nothing)
  useLayoutEffect(() => {
    const room = getRoom();
    const newest = newestRef.current ? newestRef.current.offsetHeight : 0;
    if (scrollRef.current) setSpacerPx(Math.max(scrollRef.current.clientHeight - room.top - newest - 12, 0));
    setHeaderPx(Math.round(room.top));
    if (headerRef.current) setHeaderHeight(headerRef.current.offsetHeight);
    if (scrollRef.current) setIsMoreAbove(scrollRef.current.scrollTop > 2);
  });
  useLayoutEffect(() => {
    isFollowing.current = true;
    followNewest(true);
  }, [entries.length, headerPx, headerHeight]);
  /*
    A touch screen's newest line always whole in the panel, no scrolling (Jamie, playtest 44): too tall for the room
    under the speaker, its words go a step smaller, and again, down to 'FIT.least' of their size
  */
  const FIT = { step: 0.9, least: 0.6 };
  const [fitScale, setFitScale] = useState(1);
  useLayoutEffect(() => { setFitScale(1); }, [newestKey]);
  useLayoutEffect(() => {
    if (!getIsTouchLayout() || !isBuilt) return;
    const scroll = scrollRef.current;
    const newest = newestRef.current;
    if (!scroll || !newest) return;
    const room = getRoom();
    const gap = parseFloat(getComputedStyle(scroll).paddingTop) || 0;
    const roomPx = scroll.clientHeight - room.top - room.bottom - gap - 8;
    if (newest.offsetHeight > roomPx && fitScale > FIT.least) setFitScale(scale => Math.max(FIT.least, scale * FIT.step));
  });

  // where the newest speaker's run of lines starts (the same speaker, back from the newest)
  const getIsSameSpeaker = (a, b) => !!a && !!b && a.name == b.name && a.avatar == b.avatar && a.chain == b.chain;
  let headerRunStart = entries.length - 1;
  while (headerRunStart > 0 && getIsSameSpeaker(entries[headerRunStart - 1], entries[headerRunStart])) headerRunStart -= 1;

  // it builds itself when it opens, and comes apart when it closes
  const isShown = !!entries.length && isVisible;
  const [isClosing, setIsClosing] = useState(false);
  const [isBuilt, setIsBuilt] = useState(false); // the words wait for the panel to finish building
  const wasShown = useRef(false);
  const [isWaitingToOpen, setIsWaitingToOpen] = useState(false);
  const isSimple = getIsTouchLayout() && isProjected === false && !isDesktopLook; // (a touch screen's: SIMPLE_PANEL)
  const startDelayRef = useRef(startDelayMs);
  startDelayRef.current = startDelayMs; // (as it was when the panel was asked for, on the render that shows it)
  useEffect(() => { onBuilt && onBuilt(isBuilt); }, [isBuilt]); // the words are showing: whoever says them can start to shake
  useEffect(() => {
    if (wasShown.current && !isShown) {
      setIsClosing(true);
      setIsBuilt(false);
      onClosing && onClosing(true);
      const timeoutRef = setTimeout(() => { setIsClosing(false); onClosing && onClosing(false); }, isSimple ? SIMPLE_PANEL.outMs + 50 : BREAK_TOTAL_MS + 100);
      wasShown.current = isShown;
      // (cut short, by the panel being asked for again mid-close: the close still ends. Jamie, playtest 44: its timer was
      // cleared and "closing" never ended, so a phone's game stayed squeezed beside an empty panel's room)
      return () => {
        clearTimeout(timeoutRef);
        setIsClosing(false);
        onClosing && onClosing(false);
      };
    }
    wasShown.current = isShown;
    if (!isShown) return;
    setIsClosing(false);
    if (!isProjected || isSimple) {
      const timeoutRef = setTimeout(() => setIsBuilt(true), isSimple ? SIMPLE_PANEL.inMs : PANEL_MOTION.buildMs);
      return () => clearTimeout(timeoutRef);
    }
    // (the projector: wait for the monitor, then the sputter, then the words)
    const wait = startDelayRef.current;
    setIsWaitingToOpen(wait > 0);
    const timers = [
      setTimeout(() => setIsWaitingToOpen(false), wait),
      setTimeout(() => setIsBuilt(true), wait + PROJECTOR_OPEN.sputterMs)
    ];
    return () => timers.forEach(clearTimeout);
  }, [isShown]);

  if (!isShown && !isClosing) return null;
  if (isWaitingToOpen && !isClosing) return null;
  if (isClosing) return isSimple ? <Panel $isClosing $isSimple /> : <><Panel $isClosing /><BreakEffect /></>;
  return (
    <>
    {!isProjected && !isSimple && <BuildEffect />}
    {isSimple ? null : isProjected ? <SputterWrap><HoloConeWrap><HoloCone panelRef={panelRef} /></HoloConeWrap></SputterWrap> : <HoloConeWrap><HoloCone panelRef={panelRef} /></HoloConeWrap>}
    <Panel ref={panelRef} $isProjected={isProjected} $isSimple={isSimple} style={{ "--log-fit": fitScale }} onClick={() => isWaiting && handleContinue()}>
      <PopGlitch />
      <GreenBar $isTop />
      <Scroll ref={scrollRef} hidden={isWordless} style={{ top: `calc(${headerHeight}px + 0.8cqw + var(--log-words-gap, 0px))`, paddingTop: 0 }} /* (the gap under the speaker isn't the scroll's: the line before peeked into it. Jamie, playtest 44) */ onScroll={({ currentTarget }) => setIsMoreAbove(currentTarget.scrollTop > 2)} onWheel={() => { isFollowing.current = false; }} onTouchMove={() => { isFollowing.current = false; }}>
        {isBuilt && entries.map(({ key, who, name, text, avatar, chain }, index) => {
          const last = entries[index - 1];
          const isNewest = index == entries.length - 1;
          // the newest speaker's run of lines: their portrait is the header's, not shown again in the words (playtest 22)
          const isInHeaderRun = index >= headerRunStart;
          const isRepeat = !!last && last.name == name && last.avatar == avatar && last.chain == chain;
          return (
            <Chunk key={key} ref={isNewest ? newestRef : undefined} $isOld={!isNewest} $isNew={isNewest} $isRepeat={isRepeat}>
              {/* the newest one's speaker is in the header above */}
              {!isRepeat && !isInHeaderRun && (
                <Speaker>
                  <Portrait style={{ backgroundImage: avatar ? `url(/levels/portraits/${avatar}.png)` : undefined }} />
                  <Name style={{ color: LOG_LOOK.names[who] || LOG_LOOK.names.other }}>{name}</Name>
                </Speaker>
              )}
              <Words>
                <TypedText text={text} avatar={avatar} isTyping={isNewest} isRushed={rushedKey === key} onType={keepAtBottom} onDone={() => setDoneKey(key)} />
              </Words>
            </Chunk>
          );
        })}
        <div style={{ height: `${spacerPx}px` }} />
      </Scroll>
      <Body>
        {isMoreAbove && <MoreAbove style={{ top: `${headerHeight + 2}px` }}>&#9650;</MoreAbove>}
        {isBuilt && entries.length > 0 && !isWordless && (() => {
          const { who, name, avatar } = entries[entries.length - 1];
          return (
            <Header ref={headerRef}>
              <Speaker style={{ marginBottom: 0 }}>
                <Portrait $isLarge style={{ backgroundImage: avatar ? `url(/levels/portraits/${avatar}.png)` : undefined }} />
                <Name $isLarge style={{ color: LOG_LOOK.names[who] || LOG_LOOK.names.other }}>{name}</Name>
              </Speaker>
            </Header>
          );
        })()}
      </Body>
      <BottomArea ref={bottomRef}>
      {isBuilt && isWaiting && !actions.length && <ContinueBar data-enter data-log-continue data-choice-key={1} onClick={event => { event.stopPropagation(); handleContinue(); }}><span>Continue <NextCaret /></span><KeyNumber><EnterKey /></KeyNumber></ContinueBar>}
      {isBuilt && actions.map(({ text, onClick, isEnter }, index) => (
        <ContinueBar key={text} data-enter={isEnter ? "" : undefined} data-choice-key={index + 1} onClick={event => { event.stopPropagation(); onClick(); }}><span>{text} <NextCaret /></span><KeyNumber>{actions.length == 1 ? <EnterKey /> : index + 1}</KeyNumber></ContinueBar>
      ))}
      {isBuilt && footer && <Footer onClick={event => event.stopPropagation()}>{footer}</Footer>}
      </BottomArea>
      <GreenBar />
    </Panel>
    </>
  );
};
