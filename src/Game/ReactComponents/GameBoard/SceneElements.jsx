import React, { useEffect, useMemo, useRef, useState } from "react";
import { getIsSameSceneProps } from "./sceneProps";
import { getScreenPicture } from "Components/CrtPower";
import { showNames } from "Game/DataClasses/characterNames";
import { createPortal } from "react-dom";
import styled, { css, keyframes } from "styled-components";
import { getSortZIndex } from "Game/DataClasses/Levels/levels";
import { getIsTouchLayout } from "Utils/device";
import { getSpeechMs, SPEECH_TIMING } from "Game/DataClasses/speechTiming";

/*
  Moving art in a level. Each level's 'sceneElements', in levels.ts, hold the look-and-feel numbers.
*/
const PART_TRANSFORM = {
  seconds: 3.4,
  swaps: 26, // how many times it changes frame, faster and faster
  brightness: 4,
  scale: 1.12,
  flashSeconds: 1.5 // the screen's flash fades over this long
};

// the sewer's finale: every part transforms at once, and its glow swells until the scene fades to white
const PART_CRESCENDO = {
  seconds: 7,
  glowSize: 1.5, // as a multiple of the part's longest side
  glowScale: 3,
  brightness: 2.5,
  whiteoutDelaySeconds: 5,
  whiteoutSeconds: 3
};

const spriteFrames = keyframes`
  from { background-position-x: var(--from-x); }
  to { background-position-x: var(--to-x); }
`;

const lightPulse = keyframes`
  0%, 100% { opacity: var(--low-opacity); }
  50% { opacity: var(--high-opacity); }
`;

// uneven, so it catches the eye the way a steady pulse doesn't
const unevenPulse = keyframes`
  0%, 100% { opacity: var(--low-opacity); }
  12% { opacity: var(--high-opacity); }
  20% { opacity: calc(var(--low-opacity) + 0.2); }
  34% { opacity: var(--high-opacity); }
  58% { opacity: var(--low-opacity); }
  64% { opacity: calc(var(--high-opacity) - 0.15); }
  70% { opacity: calc(var(--low-opacity) + 0.1); }
  84% { opacity: var(--high-opacity); }
`;

// a slow rise out of the dark, a held breath, a slow fall, then a long rest
const hauntingFade = keyframes`
  0%, 20%, 100% { opacity: var(--low-opacity); }
  52%, 62% { opacity: var(--high-opacity); }
`;

const fishLeap = keyframes`
  0% { opacity: 0; transform: translate(var(--from-x), var(--from-y)) scale(0.5); }
  12% { opacity: 1; }
  55% { transform: translate(calc(var(--from-x) * 0.4), calc(var(--from-y) * 0.4 - 50px)) scale(0.85); }
  100% { opacity: 1; transform: translate(0, 0) scale(1); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const mothFlutter = keyframes`
  0%, 100% { transform: translate(0, 0) scaleX(var(--flip)); }
  25% { transform: translate(14px, -9px) scaleX(var(--flip)); }
  45% { transform: translate(-7px, -15px) scaleX(calc(var(--flip) * -1)); }
  70% { transform: translate(-12px, 6px) scaleX(calc(var(--flip) * -1)); }
  85% { transform: translate(8px, 9px) scaleX(var(--flip)); }
`;

// the part flips between its frames, faster and faster, including its single color frame
const getTransformFrames = () => {
  const stops = Array.from({ length: PART_TRANSFORM.swaps }, (_, swap) => {
    const percent = (1 - (1 - swap / PART_TRANSFORM.swaps) ** 2) * 100;
    return `${percent.toFixed(2)}% { background-position-x: calc(var(--frame-width) * ${-(swap % 3)}); }`;
  });
  return keyframes`${stops.join("\n")}`;
};
const transformFrames = getTransformFrames();

const transformSwell = keyframes`
  0% { filter: brightness(1); transform: scale(1); opacity: 1; }
  88% { filter: brightness(${PART_TRANSFORM.brightness}); transform: scale(${PART_TRANSFORM.scale}); opacity: 1; }
  100% { filter: brightness(${PART_TRANSFORM.brightness * 2}); transform: scale(${PART_TRANSFORM.scale * 1.1}); opacity: 0; }
`;

const flashPercent = (PART_TRANSFORM.seconds * 0.9 / (PART_TRANSFORM.seconds + PART_TRANSFORM.flashSeconds)) * 100;
const screenFlash = keyframes`
  0% { opacity: 0; }
  ${flashPercent - 3}% { opacity: 0; }
  ${flashPercent}% { opacity: 1; }
  100% { opacity: 0; }
`;

const crescendoSwell = keyframes`
  from { filter: brightness(1); }
  to { filter: brightness(${PART_CRESCENDO.brightness}); }
`;

const glowSwell = keyframes`
  from { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
  to { opacity: 1; transform: translate(-50%, -50%) scale(${PART_CRESCENDO.glowScale}); }
`;

const ImageElement = styled.img`
  position: absolute;
  pointer-events: none;
`;

const FadingImageElement = styled(ImageElement)`
  animation-name: ${fadeIn};
  animation-fill-mode: both;
`;

const SpriteElement = styled.div`
  position: absolute;
  pointer-events: none;
  background-repeat: no-repeat;
  animation-name: ${spriteFrames};
  animation-iteration-count: infinite;
`;

const MothElement = styled.div`
  position: absolute;
  pointer-events: none;
  background-repeat: no-repeat;
  animation-name: ${spriteFrames}, ${mothFlutter};
  animation-duration: var(--wing-seconds), var(--flutter-seconds);
  animation-timing-function: steps(var(--frames)), ease-in-out;
  animation-iteration-count: infinite;
`;

const PulsingImageElement = styled(ImageElement)`
  animation-name: ${props => props.$isHaunting ? hauntingFade : props.$isUneven ? unevenPulse : lightPulse};
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
`;

const LightElement = styled.div`
  position: absolute;
  pointer-events: none;
  animation: ${lightPulse} ease-in-out infinite;
`;

const FishLeap = styled.div`
  position: absolute;
  pointer-events: none;
  animation: ${fishLeap} 0.8s ease-out both;
`;

const CanvasElement = styled.canvas`
  position: absolute;
  pointer-events: none;
`;

// (on a phone, a layer of its own, as the people are (IS_OWN_LAYER): Safari sorted the two kinds of layer unevenly, and
// Zora flickered behind the Rooftop's Kaiju head in her scene, in front of it by her place. Jamie, mobile playtest 2, M32)
const IS_PART_OWN_LAYER = getIsTouchLayout();
const PartFrame = styled.div`
  position: absolute;
  pointer-events: none;
  transition: filter 4s ease-in;
  ${IS_PART_OWN_LAYER ? "transform: translateZ(0);" : ""}
`;

const PartLayer = styled.div`
  position: absolute;
  inset: 0;
  background-repeat: no-repeat;
`;

const PartGlow = styled(PartLayer)`
  animation-name: ${lightPulse};
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  --low-opacity: 0;
  --high-opacity: 1;
`;

const PartTransforming = styled(PartLayer)`
  animation-name: ${transformFrames}, ${transformSwell};
  animation-duration: ${PART_TRANSFORM.seconds}s;
  animation-timing-function: step-end, linear;
  animation-fill-mode: forwards;
`;

/*
  (a phone's or tablet's climax: lighter, Jamie, live-site playtest 12. An iPhone SE froze in it, and its music stopped:
  six parts' brightness filters redrawn every frame, and their glows swelling to three times their size blended 'screen'
  over the scene, all as the camera moved. On touch the parts swap their frames with no filter, and the glows swell
  unblended: their own bright colors over the dark sewer, then the white fades in as before)
*/
const IS_LIGHT_CRESCENDO = getIsTouchLayout();
const PartCrescendoFrames = styled(PartLayer)`
  animation-name: ${IS_LIGHT_CRESCENDO ? transformFrames : css`${transformFrames}, ${crescendoSwell}`};
  animation-duration: ${PART_CRESCENDO.seconds}s;
  animation-timing-function: step-end, ease-in;
  animation-fill-mode: forwards;
`;

const PartGlowSwell = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  border-radius: 50%;
  mix-blend-mode: ${IS_LIGHT_CRESCENDO ? "normal" : "screen"};
  animation: ${glowSwell} ${PART_CRESCENDO.seconds}s ease-in forwards;
`;

// over the whole monitor screen, and only the screen: everything in the game stays inside it
const ScreenFlash = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482995;
  border-radius: 1.8cqw;
  pointer-events: none;
  opacity: 0;
  animation: ${screenFlash} ${PART_TRANSFORM.seconds + PART_TRANSFORM.flashSeconds}s linear forwards;
`;

// reaches past the scene so it also covers the part glows that spill over the edges
// (a phone's: only a little past the scene's edges, where its camera may show. Its white reaching 100vmax all round
// made a layer of about 3100 x 2500 px as it faded in, some 260 MB at an iPhone's pixel density: Safari reloaded the
// page at Sewer 2's touch. Jamie, mobile playtest 4, M51)
const WhiteoutElement = styled.div`
  position: absolute;
  pointer-events: none;
  background: white;
  box-shadow: 0 0 0 ${getIsTouchLayout() ? "120px" : "100vmax"} white;
`;

const loadImage = src => new Promise(resolve => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.src = src;
});

// plays 'enter', repeats 'loop' while active, then plays 'exit'. one canvas, as large images swap cleanly on it.
const SequenceCanvas = ({ element, isActive, isPaused, style }) => {
  const canvasRef = useRef(null);
  const isActiveRef = useRef(isActive);
  const isPausedRef = useRef(isPaused);
  isActiveRef.current = isActive;
  isPausedRef.current = isPaused;
  const { enter, loop, exit, fps, width, height, startDelayMs = 0 } = element;

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    let frameRef;
    let isCancelled = false;
    Promise.all([enter, loop, exit].map(srcs => Promise.all(srcs.map(loadImage)))).then(([enterFrames, loopFrames, exitFrames]) => {
      if (isCancelled) return;
      let part = "off";
      let frame = 0;
      let lastFrameMs = 0;
      let activeSinceMs = undefined;

      const show = image => {
        ctx.clearRect(0, 0, width, height);
        if (image) ctx.drawImage(image, 0, 0, width, height);
      };

      const step = nowMs => {
        if (!isActiveRef.current) activeSinceMs = undefined;
        else if (activeSinceMs === undefined) activeSinceMs = nowMs;

        if (part == "off" && activeSinceMs !== undefined && nowMs - activeSinceMs >= startDelayMs) {
          part = "enter";
          frame = 0;
        } else if ((part == "enter" || part == "loop") && !isActiveRef.current) {
          part = "exit";
          frame = 0;
        }
        if (part == "enter") {
          show(enterFrames[frame++]);
          if (frame == enterFrames.length) { part = "loop"; frame = 0; }
        } else if (part == "loop") {
          show(loopFrames[frame]);
          frame = (frame + 1) % loopFrames.length;
        } else if (part == "exit") {
          show(exitFrames[frame++]);
          if (frame > exitFrames.length) part = "off";
        }
      };

      const tick = nowMs => {
        if (!isPausedRef.current && nowMs - lastFrameMs >= 1000 / fps) {
          lastFrameMs = nowMs;
          step(nowMs);
        }
        frameRef = requestAnimationFrame(tick);
      };
      frameRef = requestAnimationFrame(tick);
    });
    return () => {
      isCancelled = true;
      cancelAnimationFrame(frameRef);
    };
  }, [element]);

  return <CanvasElement ref={canvasRef} width={width} height={height} style={style} />;
};

/*
  A glowing Kaiju part. Its first two frames fade through each other.
  Touched, it runs through all of its frames, flares, and is gone.
*/
// 'isSettled': drawn fresh partway through the fight (the split screen's second view): a part already touched is just gone, with no flash
// 'isCopy': a piece of it drawn over a foreground layer (overFront): the screen flashes once, for the part itself
const KaijuPart = ({ element, activePhases, style, isSettled = false, isCopy = false, isGlowMerged = false }) => {
  const { src, width, height, seconds, delaySeconds = 0, touchPhase, brightPhase, flashColor, glowColor } = element;
  const isTouched = !!touchPhase && activePhases.includes(touchPhase);
  const isBright = !!brightPhase && activePhases.includes(brightPhase);
  const [isGone, setIsGone] = useState(isSettled && isTouched);
  useEffect(() => setIsGone(isSettled && isTouched), [isTouched]);

  const layerStyle = {
    backgroundImage: `url(${src})`,
    "--frame-width": `${width}px`,
    width: `${width}px`,
    height: `${height}px`
  };
  const glowSize = Math.max(width, height) * PART_CRESCENDO.glowSize;

  const getPart = () => {
    if (isBright) return <PartCrescendoFrames style={layerStyle} />;
    if (isTouched) return <PartTransforming style={layerStyle} onAnimationEnd={e => e.animationName == transformSwell.getName() && setIsGone(true)} />;
    return <>
      <PartLayer style={layerStyle} />
      {!isGlowMerged && <PartGlow style={{
        ...layerStyle,
        backgroundPositionX: `${-width}px`,
        animationDuration: `${seconds}s`,
        animationDelay: `${delaySeconds}s`,
        animationPlayState: style.animationPlayState
      }} />}
    </>;
  };

  return (
    <>
      {!isGone && <PartFrame style={style}>{getPart()}</PartFrame>}
      {/* the glows go one layer up, over every part: so each part fades into the others' light, the last one too (Sewer 2's claw) */}
      {isBright && (
        <PartFrame style={{ ...style, zIndex: (style.zIndex || 0) + 1 }}>
          <PartGlowSwell style={{
            width: `${glowSize}px`,
            height: `${glowSize}px`,
            background: `radial-gradient(circle, ${glowColor} 0%, ${glowColor} 25%, transparent 70%)`
          }} />
        </PartFrame>
      )}
      {isTouched && !isSettled && !isCopy && !!flashColor && createPortal(<ScreenFlash style={{ background: flashColor }} />, getScreenPicture())}
    </>
  );
};

/*
  Sewer 2 on a touch screen (T5): its six parts' glows drawn into one picture, at half size, pulsing as one layer, not six
  big copies over the parts (each its own layer to redraw as the camera moves). While someone walks it holds at half
  glow; once it has pulsed, a later walk holds it where it is, so it never jumps.
*/
const MERGED_GLOW = { scale: 0.5, heldOpacity: 0.5 };

const MergedGlowCanvas = styled.canvas`
  position: absolute;
  pointer-events: none;
  animation-name: ${lightPulse};
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  --low-opacity: 0;
  --high-opacity: 1;
  transform: translateZ(0);
`;

const getMergedGlowBox = parts => {
  const left = Math.min(...parts.map(({ x }) => x));
  const top = Math.min(...parts.map(({ y }) => y));
  const right = Math.max(...parts.map(({ x, width }) => x + width));
  const bottom = Math.max(...parts.map(({ y, height }) => y + height));
  return { left, top, width: right - left, height: bottom - top };
};

const MergedPartGlow = ({ parts, isHeld, isPaused, zIndex }) => {
  const canvasRef = useRef(null);
  const hasPulsed = useRef(false);
  const box = getMergedGlowBox(parts);
  useEffect(() => {
    let isCancelled = false;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    // each part's glow is its sheet's second frame; the sheet is drawn at the part's size, so its frames are 'width' wide
    parts.forEach(({ src, x, y, width, height }) => {
      const image = new Image();
      image.onload = () => {
        if (isCancelled) return;
        const ratio = image.naturalHeight / height;
        context.drawImage(image, width * ratio, 0, width * ratio, height * ratio,
          (x - box.left) * MERGED_GLOW.scale, (y - box.top) * MERGED_GLOW.scale, width * MERGED_GLOW.scale, height * MERGED_GLOW.scale);
      };
      image.src = src;
    });
    return () => { isCancelled = true; };
  }, [parts]);

  const seconds = parts[0].seconds;
  const isStill = isHeld && !hasPulsed.current;
  if (!isHeld) hasPulsed.current = true;
  return <MergedGlowCanvas ref={canvasRef} width={Math.ceil(box.width * MERGED_GLOW.scale)} height={Math.ceil(box.height * MERGED_GLOW.scale)} style={{
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    zIndex,
    // (from the still half glow, the pulse picks up at half glow too: a quarter of the way through its beat)
    animationName: isStill ? "none" : undefined,
    opacity: isPaused ? 0 : isStill ? MERGED_GLOW.heldOpacity : undefined,
    animationDuration: `${seconds}s`,
    animationDelay: `${-seconds / 4}s`,
    animationPlayState: isHeld || isPaused ? "paused" : "running"
  }} />;
};

// a sweeper swaps between the broom's two poses, to one side and then the other
const SWEEP_LOOK = {
  poses: ['/levels/npcs/hazmatBroomLeft.png', '/levels/npcs/hazmatBroomRight.png'],
  // where the boots are in each pose's image, in its pixels: each pose is placed by them, so the feet stay put as they swap
  poseFeet: {
    '/levels/npcs/hazmatBroomLeft.png': { width: 64, height: 103, feetX: 44.5, feetY: 93 },
    '/levels/npcs/hazmatBroomRight.png': { width: 63, height: 110, feetX: 19, feetY: 91 }
  },
  strokeSeconds: 0.55 // each pose is held this long
};

const sweepSwap = keyframes`
  0%, 49.9% { opacity: 1; }
  50%, 100% { opacity: 0; }
`;

// a recruit's glowing outline comes on when they touch a Kaiju part
const NpcElement = styled(ImageElement)`
  transform: translateX(-50%);
  transform-origin: 50% 100%;
  transition: filter 0.8s;
`;

// each pose is on for one stroke and off for the next. the second starts a stroke later, so only one shows at a time.
const SweepPoseElement = styled(NpcElement)`
  animation: ${sweepSwap} ${SWEEP_LOOK.strokeSeconds * 2}s step-end infinite;
`;

const SPEECH_LOOK = {
  pixel: 4, // the size of one art pixel, in scene pixels
  cornerSteps: 3,
  outlineColor: "#101018",
  fillColor: "#fbfbf0",
  labelColor: "#ffe600",
  width: 470,
  tailOffset: 59, // from where the balloon is placed to the tip of its tail
  flippedTailOffset: 103
};

const speechPop = keyframes`
  0% { transform: translate(-22%, -100%) scale(0.6); }
  60% { transform: translate(-22%, -100%) scale(1.08); }
  100% { transform: translate(-22%, -100%) scale(1); }
`;

// placed and sized from outside: the pop inside of it has its own transform
const SpeechAnchor = styled.div`
  position: absolute;
  width: 0;
  height: 0;
  pointer-events: none;
  transform-origin: 0 0;
`;

const SpeechBubbleElement = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  width: ${SPEECH_LOOK.width}px;
  pointer-events: none;
  transform-origin: 22% 100%;
  animation: ${speechPop} 0.24s steps(3) both;
`;

const SpeechLayer = styled.div`
  position: absolute;
  inset: 0;
`;

const SpeechContent = styled.div`
  position: relative;
  padding: 26px 20px 20px;
  font-family: gameboy;
  font-size: 27px;
  line-height: 1.45;
  text-transform: uppercase;
  color: ${SPEECH_LOOK.outlineColor};
`;

const SpeechLabel = styled.div`
  position: absolute;
  left: 14px;
  top: -14px;
  padding: 5px 9px;
  font-family: gameboy;
  font-size: 13px;
  color: ${SPEECH_LOOK.outlineColor};
  background: ${SPEECH_LOOK.labelColor};
  border: ${SPEECH_LOOK.pixel}px solid ${SPEECH_LOOK.outlineColor};
`;

const SpeechTail = styled.div`
  position: absolute;
  left: 44px;
  top: calc(100% - ${SPEECH_LOOK.pixel}px);
  width: 36px;
  height: 32px;
`;

// a shape with stair-stepped corners, like pixel art. 'inset' pulls it in from the box it fills.
const getPixelBox = inset => {
  const { pixel, cornerSteps } = SPEECH_LOOK;
  const near = value => `${inset + value}px`;
  const far = value => `calc(100% - ${inset + value}px)`;
  const stair = Array.from({ length: cornerSteps }, (_, step) => [
    [step * pixel, (cornerSteps - step) * pixel],
    [(step + 1) * pixel, (cornerSteps - step) * pixel]
  ]).flat();
  stair.push([cornerSteps * pixel, 0]);
  const corner = (getX, getY, points) => points.map(([x, y]) => `${getX(x)} ${getY(y)}`);
  return `polygon(${[
    ...corner(near, near, stair),
    ...corner(far, near, [...stair].reverse()),
    ...corner(far, far, stair),
    ...corner(near, far, [...stair].reverse())
  ].join(", ")})`;
};

// a stepped wedge pointing down at whoever is talking
const getPixelTail = inset => {
  const steps = [[0, 0], [100, 0], [100, 25], [75, 25], [75, 50], [50, 50], [50, 75], [25, 75], [25, 100], [0, 100]];
  return `polygon(${steps.map(([x, y]) => `calc(${x}% ${x > 50 ? "-" : "+"} ${inset}px) calc(${y}% ${y > 50 ? "-" : "+"} ${inset}px)`).join(", ")})`;
};

// the letters still to come take up their space, so the words don't jump to a new line as they type
const TypedText = ({ text }) => {
  const [letterCount, setLetterCount] = useState(0);

  useEffect(() => {
    setLetterCount(0);
    const interval = setInterval(() => setLetterCount(count => {
      if (count >= text.length) clearInterval(interval);
      return count + 1;
    }), SPEECH_TIMING.typeMsPerLetter);
    return () => clearInterval(interval);
  }, [text]);

  return <>{text.slice(0, letterCount)}<span style={{ visibility: "hidden" }}>{text.slice(letterCount)}</span></>;
};

// where a balloon reaches on screen, from the spot its tail points at, in screen pixels at 'screenScale'.
// the camera uses it to keep the whole balloon in the shot.
const SPEECH_FIT = { lineChars: 15, linePx: 39, paddingPx: 46, popShift: 0.22 };
export const getSpeechScreenBox = ({ text, lines, isFlipped = false }, screenScale) => {
  const { width, tailOffset, flippedTailOffset } = SPEECH_LOOK;
  if (!text) text = lines.reduce((longest, line) => line.length > longest.length ? line : longest, "");
  const height = SPEECH_FIT.paddingPx + Math.ceil(text.length / SPEECH_FIT.lineChars) * SPEECH_FIT.linePx;
  const left = (isFlipped ? flippedTailOffset + 80 - width : tailOffset) - width * SPEECH_FIT.popShift;
  return { left: left * screenScale, right: (left + width) * screenScale, top: (-32 - height) * screenScale, bottom: -32 * screenScale };
};

// after Jet Set Radio Future's comic balloons, drawn in pixels
// soft edges: the element fades out over its last 'px' on every side, so a cut-out blends into the scene around it
const getFeatherMask = px => {
  const fade = side => `linear-gradient(to ${side}, transparent 0, black ${px}px, black calc(100% - ${px}px), transparent 100%)`;
  const mask = `${fade("right")}, ${fade("bottom")}`;
  return { WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: "source-in", maskComposite: "intersect" };
};

export const SpeechBalloon = ({ name, text, x, y, zIndex, scale = 1, isFlipped = false }) => {
  const { pixel, outlineColor, fillColor, tailOffset, flippedTailOffset } = SPEECH_LOOK;
  const getLayer = (background, shape) => <SpeechLayer style={{ background, clipPath: shape }} />;
  return (
    <SpeechAnchor style={{ left: `${x + (isFlipped ? flippedTailOffset : tailOffset) * scale}px`, top: `${y - 32 * scale}px`, zIndex, transform: `scale(${scale})` }}>
      <SpeechBubbleElement key={text} style={isFlipped ? { left: `${80 - SPEECH_LOOK.width}px` } : undefined}>
        {getLayer(outlineColor, getPixelBox(0))}
        {getLayer(fillColor, getPixelBox(pixel))}
        {/* flipped, the tail is mirrored too: it leans out to the right, toward a speaker off that side */}
        <SpeechTail style={isFlipped ? { left: "auto", right: "44px", transform: "scaleX(-1)" } : undefined}>
          {getLayer(outlineColor, getPixelTail(0))}
          {getLayer(fillColor, getPixelTail(pixel))}
        </SpeechTail>
        <SpeechLabel>{showNames(name)}</SpeechLabel>
        <SpeechContent><TypedText text={showNames(text)} /></SpeechContent>
      </SpeechBubbleElement>
    </SpeechAnchor>
  );
};

// words a page at a time: each page held for as long as it takes to read, then round again
export const PagedSpeechBalloon = ({ lines, ...props }) => {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const timeoutRef = setTimeout(() => setLineIndex((lineIndex + 1) % lines.length), getSpeechMs(lines[lineIndex]));
    return () => clearTimeout(timeoutRef);
  }, [lines, lineIndex]);

  return <SpeechBalloon {...props} text={lines[lineIndex % lines.length]} />;
};

const SpeechBubble = ({ element, style }) => {
  const { lines, x, y } = element;
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const timeoutRef = setTimeout(() => setLineIndex((lineIndex + 1) % lines.length), getSpeechMs(lines[lineIndex]));
    return () => clearTimeout(timeoutRef);
  }, [lines, lineIndex]);

  if (style.opacity === 0) return null; // paused: only the word "Paused" shows
  return <SpeechBalloon name={element.name || "Agent"} text={lines[lineIndex]} x={x} y={y} zIndex={style.zIndex} />;
};

const doorPulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 4px #101018, 0 0 12px white; }
  50% { box-shadow: 0 0 0 4px #101018, 0 0 30px white; }
`;

/*
  A tap on a sign or a label, on a phone or tablet (Jamie, 2026-12-10, U7): it blinks twice, so the tap is seen to have
  been taken, and what it does follows once the blink's done. A click on desktop too (Jamie, 2026-12-14; it was at once).
*/
export const TAP_FLASH = { ms: 280, blinks: 2, lowOpacity: 0.25 };
const tapFlash = keyframes`
  0%, 50%, 100% { opacity: 1; }
  25%, 75% { opacity: ${TAP_FLASH.lowOpacity}; }
`;
const tapFlashCss = css`animation: ${tapFlash} ${TAP_FLASH.ms}ms linear;`;

const DoorElement = styled.button`
  position: absolute;
  pointer-events: none;
  border: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  transform: translate(-50%, -100%);
  font-family: gameboy;
  font-size: 16px;
  white-space: nowrap;
  color: #101018;
  background: ${SPEECH_LOOK.fillColor};
  animation: ${doorPulse} 1.6s ease-in-out infinite;
  ${props => props.$isFlashing && css`animation: ${doorPulse} 1.6s ease-in-out infinite, ${tapFlash} ${TAP_FLASH.ms}ms linear;`}
`;

const DoorIcon = styled.i`
  font-size: 38px;
`;

const WALKER_LOOK = {
  cellWidth: 1673 / 11,
  cellHeight: 230,
  feetX: 77, // the middle of the feet, in a cell
  feetY: 180,
  figureHeight: 138,
  rightRow: 1,
  leftRow: 3,
  frames: 10,
  fps: 10
};

const WalkerSprite = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  transform-origin: 0 0;
`;

// runs along its route and idles at each spot that isn't marked to pass through.
// moved here each frame, as its size and its place in the draw order change with the depth of the scene.
const WalkerElement = ({ element, level, isPaused }) => {
  const { src, route, runSpeed, idleSeconds } = element;
  const ref = useRef(null);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  useEffect(() => {
    const { cellWidth, cellHeight, feetX, feetY, figureHeight, rightRow, leftRow, frames, fps } = WALKER_LOOK;
    // each leg: run to the next spot, at a steady speed, then idle there unless it is passed through
    const legs = route.map((start, k) => {
      const end = route[(k + 1) % route.length];
      const runSeconds = Math.hypot(end[0] - start[0], end[1] - start[1]) / runSpeed;
      return { start, end, runSeconds, seconds: runSeconds + (end[3] ? 0 : idleSeconds) };
    });
    const loopSeconds = legs.reduce((total, { seconds }) => total + seconds, 0);
    let frameRef;
    const draw = nowMs => {
      frameRef = requestAnimationFrame(draw);
      if (isPausedRef.current || !ref.current) return;
      let legTime = (nowMs / 1000) % loopSeconds;
      let legIndex = 0;
      while (legIndex < legs.length - 1 && legTime >= legs[legIndex].seconds) {
        legTime -= legs[legIndex].seconds;
        legIndex += 1;
      }
      const { start, end, runSeconds } = legs[legIndex];
      const isRunning = legTime < runSeconds;
      const progress = Math.min(legTime / runSeconds, 1);
      const [x, y, height] = start.map((value, n) => value + (end[n] - value) * progress);
      const frame = isRunning ? 1 + Math.floor((nowMs / 1000) * fps) % frames : 0;
      const scale = height / figureHeight;
      ref.current.style.transform = `translate(${x - feetX * scale}px, ${y - feetY * scale}px) scale(${scale})`;
      ref.current.style.backgroundPosition = `${-frame * cellWidth}px ${-(end[0] > start[0] ? rightRow : leftRow) * cellHeight}px`;
      ref.current.style.zIndex = getSortZIndex(level, y);
    };
    frameRef = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameRef);
  }, [element, level]);

  return <WalkerSprite ref={ref} style={{ width: `${WALKER_LOOK.cellWidth}px`, height: `${WALKER_LOOK.cellHeight}px`, backgroundImage: `url(${src})`, zIndex: getSortZIndex(level, route[0][1]) }} />;
};

const hotspotPulse = keyframes`
  0%, 100% { filter: drop-shadow(0 0 2px white); }
  50% { filter: drop-shadow(0 0 9px white) drop-shadow(0 0 3px white); }
`;

const HotspotOutline = styled.img`
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: pixelated;
  animation: ${hotspotPulse} 1.6s ease-in-out infinite;
`;
// (just the part of the picture with the outline in it, 'outlineBox': the pulse's glow redrawn over that much only. Jamie,
// mobile playtest 3, M40: the Lab's three scene-sized pulsing pictures, the walking Lab crashing a phone. The picture
// is the scene's size, so its shares of the scene are shares of the picture)
const OUTLINE_ART = { width: 1408, height: 768 };
const CroppedOutline = styled.div`
  position: absolute;
  pointer-events: none;
  background-repeat: no-repeat;
  image-rendering: pixelated;
  animation: ${hotspotPulse} 1.6s ease-in-out infinite;
`;
const getCroppedOutlineStyle = (src, { x, y, width, height }) => ({
  left: `${(x / OUTLINE_ART.width) * 100}%`,
  top: `${(y / OUTLINE_ART.height) * 100}%`,
  width: `${(width / OUTLINE_ART.width) * 100}%`,
  height: `${(height / OUTLINE_ART.height) * 100}%`,
  backgroundImage: `url(${src})`,
  backgroundSize: `${(OUTLINE_ART.width / width) * 100}% ${(OUTLINE_ART.height / height) * 100}%`,
  backgroundPosition: `${(x / (OUTLINE_ART.width - width)) * 100}% ${(y / (OUTLINE_ART.height - height)) * 100}%`
});

const HotspotElement = styled.button`
  position: absolute;
  padding: 0;
  cursor: pointer;
  background: none;
  border: 0;
`;

// a label is kept inside the scene: a tank at the art's very edge would push half of it off
const LABEL_LETTER_PX = 16; // the pixel font at 18px, with its spacing and the plate's padding
const getLabelX = (x, label = "", worldWidth) => {
  const half = (label.length * LABEL_LETTER_PX + 24) / 2 + 8;
  return Math.min(Math.max(x, half), worldWidth - half);
};

// the pieces start at 20001 (GameBoardPieceComponent): just under them
const HOTSPOT_OUTLINE_Z = 20000;
// the signs to walk to ("Exit", "Do Training") and the hotspots' labels: under everyone, so the player shows over them (Jamie, playtest 18)
const SIGN_Z = 20000;

// a walking scene's hotspots in view, in order: each has a number, and its number key clicks it (Jamie)
// ('isDesktopOnly': not on a phone or tablet, the Lab's computer: Jamie, playtest 43)
export const getActiveHotspots = (level, activePhases) => (level.sceneElements || []).filter(({ type, phase, hidePhase, isDesktopOnly }) =>
  type == "hotspot" && (!phase || activePhases.includes(phase)) && !(hidePhase && activePhases.includes(hidePhase)) && !(isDesktopOnly && getIsTouchLayout()));

/*
  Water in a scene's picture brought to life (Jamie, playtest 45): 'points' (scene px) outline it; 'kind' "sea" (the
  Rooftop's far-off sea: light glinting and drifting along the swell) or "tank" (the Aquarium's tanks: caustic light
  rippling over them, and 'bubbles' rising). Over the picture, under everything else; paused with the game.
*/
const WATER_LOOK = {
  sea: { alpha: 0.22, angle: 0, stripePx: 7, gapPx: 26, driftPx: 240, seconds: 9, glints: 26 },
  tank: { alpha: 0.32, angle: 100, stripePx: 9, gapPx: 34, driftPx: 200, seconds: 6, bubbleSeconds: [3, 6] }
};
const waterDrift = keyframes`
  from { background-position: 0 0, 0 0; }
  to { background-position: var(--drift) 0, calc(-1 * var(--drift)) 0; }
`;
const bubbleRise = keyframes`
  0% { transform: translate(0, 0) scale(0.6); opacity: 0; }
  10% { opacity: 0.9; }
  100% { transform: translate(var(--sway), calc(-1 * var(--rise))) scale(1.1); opacity: 0; }
`;
const glintTwinkle = keyframes`
  0%, 100% { opacity: 0; transform: scaleX(0.4); }
  50% { opacity: 1; transform: scaleX(1); }
`;
const WaterBox = styled.div`
  position: absolute;
  overflow: hidden;
  pointer-events: none;
  mix-blend-mode: ${props => props.$isTouch ? "normal" : "screen"}; /* (a phone: not blended, as the scene's 'blend', M45) */
`;
const WaterLight = styled.div`
  position: absolute;
  inset: 0;
  animation: ${waterDrift} var(--seconds) linear infinite;
`;
const WaterBubble = styled.div`
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid rgba(220, 250, 255, 0.85);
  background: radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.05) 60%);
  animation: ${bubbleRise} var(--seconds) ease-in var(--delay) infinite;
`;
/*
  The Rooftop's sea, near the beach (Jamie, playtest 46): the surf rolling in toward the viewer, seen from afar: lines of
  foam rising out of the water a little off the shore, widening as they come in, breaking white on the sand and gone;
  one after another, along the beach. With the wind's drift over it all, and the far waves twinkling.
*/
const SURF = { lines: 18, seconds: [4, 6.5], from: 0.6, to: 0.97 };
// (the run in px written into the keyframes, one set per distance: a var() in them kept the browser from running them off
// the main thread. Mobile playtest 3, M45)
const surfInByRun = new Map();
const getSurfIn = run => {
  if (!surfInByRun.has(run)) surfInByRun.set(run, keyframes`
    0% { transform: translateY(0) scaleX(0.55); opacity: 0; }
    25% { opacity: 0.55; }
    78% { transform: translateY(${run}px) scaleX(1); opacity: 0.9; }
    88% { transform: translateY(${run}px) scaleX(1.12) scaleY(2.2); opacity: 0.75; }
    100% { transform: translateY(${run}px) scaleX(1.2) scaleY(2.6); opacity: 0; }
  `);
  return surfInByRun.get(run);
};
const SurfLine = styled.div`
  position: absolute;
  height: 2px;
  border-radius: 1px;
  background: linear-gradient(to right, transparent, rgba(240, 250, 255, 0.95) 25%, rgba(255, 255, 255, 1) 50%, rgba(240, 250, 255, 0.95) 75%, transparent);
  animation: ${props => getSurfIn(props.$run)} var(--seconds) ease-in var(--delay) infinite;
`;
const SeaGlint = styled.div`
  position: absolute;
  height: 2px;
  border-radius: 1px;
  background: rgba(255, 255, 255, 0.9);
  animation: ${glintTwinkle} var(--seconds) ease-in-out var(--delay) infinite;
`;
const seeded = (k, salt) => {
  const x = Math.sin(k * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/*
  The Aquarium's tanks (Jamie, playtest 46: the stripes and bubbles didn't look right, and are gone): instead, what's in
  them wavers as through water and glass, as the avatars do in the character select's tanks (MonitorLabBackdrop's
  underwater filter): a copy of the scene's picture, cut to the tank's outline, through a slowly shifting ripple. A first
  try from the outlines traced here; if it reaches past the glass, Jamie can mark the tanks' pixels in the picture.
  Not on a touch screen (its frame rate).
*/
const TANK_REFRACTION = { scale: 4, seconds: 7 };
const TankRefractionFilter = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <filter id="tank-refraction" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.014 0.05" numOctaves="2" seed="5" result="ripple">
        <animate attributeName="baseFrequency" dur={`${TANK_REFRACTION.seconds}s`} values="0.014 0.05;0.018 0.06;0.014 0.05" repeatCount="indefinite" />
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="ripple" scale={TANK_REFRACTION.scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
);
const TankRefraction = ({ element, style, level }) => {
  const { points } = element;
  const picture = (level.layers || []).find(layer => !layer.box && layer.src);
  if (!picture || getIsTouchLayout()) return null;
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const box = { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
  const clip = `polygon(${points.map(([x, y]) => `${x - box.left}px ${y - box.top}px`).join(", ")})`;
  return (
    <div style={{ position: "absolute", left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, zIndex: style.zIndex, clipPath: clip, WebkitClipPath: clip, overflow: "hidden", pointerEvents: "none", opacity: style.opacity }}>
      <TankRefractionFilter />
      <img src={picture.src} alt="" style={{ position: "absolute", left: `${-box.left}px`, top: `${-box.top}px`, width: `${level.world.width}px`, height: `${level.world.height}px`, filter: "url(#tank-refraction)", imageRendering: "pixelated" }} />
    </div>
  );
};

const WaterLife = ({ element, style, isPaused }) => {
  const { points, kind = "tank", bubbles = 0 } = element;
  const look = WATER_LOOK[kind];
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const box = { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
  const clip = `polygon(${points.map(([x, y]) => `${((x - box.left) / box.width) * 100}% ${((y - box.top) / box.height) * 100}%`).join(", ")})`;
  const stripes = angle => `repeating-linear-gradient(${angle}deg, transparent 0 ${look.gapPx}px, rgba(200, 245, 255, ${look.alpha}) ${look.gapPx + look.stripePx / 2}px, transparent ${look.gapPx + look.stripePx}px)`;
  const play = isPaused ? "paused" : "running";
  return (
    <WaterBox $isTouch={getIsTouchLayout()} style={{ left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, zIndex: style.zIndex, clipPath: clip, WebkitClipPath: clip, opacity: style.opacity }}>
      {/* (the sea: without the slanted layer drifting right to left, the wind over the water. Jamie, 2026-12-04) */}
      <WaterLight style={{ backgroundImage: kind == "sea" ? stripes(look.angle) : `${stripes(look.angle)}, ${stripes(look.angle + 160)}`, "--drift": `${look.driftPx}px`, "--seconds": `${look.seconds}s`, animationPlayState: play }} />
      {/* (the far waves twinkling: out toward the horizon, smaller the farther: playtest 46) */}
      {kind == "sea" && [...Array(look.glints).keys()].map(k => {
        const far = seeded(k, 2);
        return <SeaGlint key={k} style={{ left: `${seeded(k, 1) * 96}%`, top: `${4 + far * 50}%`, width: `${3 + far * 10 + seeded(k, 3) * 5}px`, "--seconds": `${1.6 + seeded(k, 4) * 2.4}s`, "--delay": `${-seeded(k, 5) * 5}s`, animationPlayState: play }} />;
      })}
      {kind == "sea" && [...Array(SURF.lines).keys()].map(k => {
        const [least, most] = SURF.seconds;
        const seconds = least + seeded(k, 12) * (most - least);
        return <SurfLine key={`surf${k}`} $run={Math.round((SURF.to - SURF.from) * box.height)} style={{ left: `${seeded(k, 13) * 88}%`, top: `${SURF.from * 100}%`, width: `${50 + seeded(k, 14) * 140}px`, "--seconds": `${seconds}s`, "--delay": `${-seeded(k, 15) * seconds}s`, animationPlayState: play }} />;
      })}
      {[...Array(bubbles).keys()].map(k => {
        const size = 3 + seeded(k, 6) * 7;
        const [least, most] = look.bubbleSeconds || [3, 6];
        return <WaterBubble key={k} style={{ left: `${4 + seeded(k, 7) * 92}%`, bottom: "-12px", width: `${size}px`, height: `${size}px`, "--rise": `${box.height * (0.6 + seeded(k, 8) * 0.5)}px`, "--sway": `${(seeded(k, 9) - 0.5) * 30}px`, "--seconds": `${least + seeded(k, 10) * (most - least)}s`, "--delay": `${-seeded(k, 11) * most}s`, animationPlayState: play }} />;
      })}
    </WaterBox>
  );
};

// a map site's one word (MAP_LABELS): small, light, outlined, readable over the map
const MapLabel = styled.div`
  position: absolute;
  transform: translate(-50%, ${props => props.$isOver ? "-100%" : "0"});
  pointer-events: none;
  font-family: gameboy;
  font-size: 11px;
  text-transform: uppercase;
  white-space: nowrap;
  color: #f2f6ff;
  text-shadow: -1px -1px 0 black, 1px -1px 0 black, -1px 1px 0 black, 1px 1px 0 black, 0 0 4px black;
`;

// the number: bigger, black on yellow with a white edge round the digit, so it reads (Jamie, playtest 18)
const HotspotKey = styled.span`
  display: inline-block;
  margin-right: 10px;
  padding: 1px 7px;
  font-size: 26px;
  vertical-align: middle;
  color: #101018;
  background: #ffd23f;
  box-shadow: 1px 1px 0 black;
  text-shadow: -1px -1px 0 white, 1px -1px 0 white, -1px 1px 0 white, 1px 1px 0 white;
`;

const HotspotLabel = styled.div`
  position: absolute;
  transform: translate(-50%, -100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: gameboy;
  font-size: 18px;
  white-space: nowrap;
  cursor: pointer; /* the label clicks too, as its area does (Jamie, playtest 18) */
  z-index: 1;
  color: white;
  /* on a dark plate, so it reads over the bright lab */
  padding: 4px 8px;
  background: rgba(8, 10, 14, 0.82);
  border: 2px solid rgba(255, 255, 255, 0.85);
  box-shadow: 2px 2px 0 black;
  text-shadow: 2px 2px 0 black;
  ${props => props.$isFlashing && tapFlashCss}
`;

// 'isDialogueLog': a scene's speech goes to the log beside the monitor instead
// a phone's idle site icon (M47): darker, less see-through, outlined (four hard shadows, one each way, make the outline)
const IDLE_ICON_OUTLINE = { px: 1.5, color: "#05070d" };
const IDLE_ICON_LOOK = {
  opacity: 0.85,
  filter: `brightness(0.32) ${[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `drop-shadow(${dx * IDLE_ICON_OUTLINE.px}px ${dy * IDLE_ICON_OUTLINE.px}px 0 ${IDLE_ICON_OUTLINE.color})`).join(" ")}`
};

// 'lockedSites': co-op's guest, the map's places not open to them (their icons, glows and mist: grey. Jamie)
// the same parts, the same array: so the merged glow draws its picture once, not on every render
const useMemoParts = parts => useMemo(() => parts, [parts ? parts.map(({ id }) => id).join() : "", parts && parts[0]]);

// (Sewer 2's parts, on a touch screen: their glows merged into one layer, T5)
const getMergedGlowParts = (level, activePhases) => {
  if (!level.mergesPartGlowsOnTouch || !getIsTouchLayout()) return null;
  const parts = level.sceneElements.filter(({ type, phase }) => type == "part" && (!phase || activePhases.includes(phase)));
  // (the finale: each part its own crescendo, as before)
  if (!parts.length || parts.some(({ brightPhase }) => brightPhase && activePhases.includes(brightPhase))) return null;
  return parts;
};

const SceneElementsView = ({ level, activePhases, isPaused, onHotspot, isDialogueLog = false, isSettled = false, lockedSites = [], isGlowHeld = false }) => {
  const mergedGlowParts = getMergedGlowParts(level, activePhases);
  const mergedParts = useMemoParts(mergedGlowParts);
  // (the sign or label being blinked for a tap, and its action held till the blink's done: TAP_FLASH)
  const [flashingId, setFlashingId] = useState(undefined);
  const tapTimer = useRef(undefined);
  useEffect(() => () => clearTimeout(tapTimer.current), []);
  const tapThen = (flashId, action) => {
    if (tapTimer.current) return; // (one tap's blink at a time: a second tap doesn't do it twice)
    setFlashingId(flashId);
    tapTimer.current = setTimeout(() => {
      tapTimer.current = undefined;
      setFlashingId(undefined);
      onHotspot(action);
    }, TAP_FLASH.ms);
  };
  return (
  <>
    {mergedParts && <MergedPartGlow parts={mergedParts} isHeld={isGlowHeld} isPaused={isPaused} zIndex={mergedParts[0].zIndex} />}
    {level.sceneElements.map(element => {
      const {
        id, type, src, phase, x, y, width, height, zIndex, fps, frames, firstFrame = 0, sheetFrames,
        seconds, delaySeconds = 0, lowOpacity, highOpacity, flip = 1, flutterSeconds, blend, dimPhase, fadeSeconds,
        sortY, comesFrom, appearSeconds
      } = element;
      const isActive = !phase || activePhases.includes(phase);
      const isDimmed = !!dimPhase && activePhases.includes(dimPhase);
      // (a phone's: an idle site's icon darker and less see-through, with a dark outline, so it still reads on the map.
      // Jamie, mobile playtest 3, M47)
      const isTouchIdleIcon = element.isIdle && type == "image" && id.endsWith("Icon") && getIsTouchLayout();
      const style = {
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
        opacity: isPaused ? 0 : isTouchIdleIcon ? IDLE_ICON_LOOK.opacity : element.isIdle ? 0.5 : undefined, // (a map site with nothing to do: Jamie, playtest 46)
        // (a phone: drawn over the scene as it is, not blended into it. Safari re-blends a blended layer with everything under
        // it each frame: the Aquarium's rays, the slow fights of mobile playtest 3, M45)
        mixBlendMode: getIsTouchLayout() ? undefined : blend,
        animationPlayState: isPaused ? "paused" : "running",
        zIndex: sortY !== undefined ? getSortZIndex(level, sortY) : zIndex,
        filter: lockedSites.some(icon => id.startsWith(icon)) ? "grayscale(1) brightness(0.7)" : isTouchIdleIcon ? IDLE_ICON_LOOK.filter : element.isIdle ? "brightness(0.45)" : undefined,
        // (a touch screen's map walk: each its own layer, as the avatars, so Safari keeps the sites' icons and words over
        // the tiles' canvas as they come into the shot. Jamie, playtest 44: the tiles showed over them a moment)
        willChange: level.isMapWalk && getIsTouchLayout() ? "transform" : undefined
      };

      // always mounted: a train has to play its way out after its phase ends
      if (type == "sequence") return <SequenceCanvas key={id} element={element} isActive={isActive} isPaused={isPaused} style={element.featherPx ? { ...style, ...getFeatherMask(element.featherPx) } : style} />;
      if (type == "whiteout") {
        return <WhiteoutElement key={id} style={{
          ...style,
          opacity: isActive ? 1 : 0,
          // (its own timing where it has one: Sewer 2's phone ending, a plain fade at once)
          transition: isActive ? `opacity ${fadeSeconds ?? PART_CRESCENDO.whiteoutSeconds}s ease-in ${fadeSeconds !== undefined ? delaySeconds : PART_CRESCENDO.whiteoutDelaySeconds}s` : "none"
        }} />;
      }
      if (!isActive || activePhases.includes(element.hidePhase)) return null;

      const spriteStyle = {
        ...style,
        backgroundImage: `url(${src})`,
        backgroundSize: sheetFrames ? `${sheetFrames * width}px ${height}px` : undefined,
        transform: flip == -1 ? "scaleX(-1)" : undefined,
        "--from-x": `${-firstFrame * width}px`,
        "--to-x": `${-(firstFrame + frames) * width}px`
      };

      if (type == "npc") {
        const isGlowing = activePhases.includes(element.glowPhase);
        const npcStyle = {
          ...style,
          width: "auto",
          top: `${y - height}px`,
          filter: isGlowing ? `drop-shadow(0 0 4px ${element.glowColor}) drop-shadow(0 0 10px ${element.glowColor})` : "none"
        };
        if (!element.isSweeping) return <NpcElement key={id} src={src} style={npcStyle} />;
        // the sweepers start on different poses, so they don't sweep in step
        const otherPose = SWEEP_LOOK.poses.find(pose => pose != src) || src;
        return (
          <React.Fragment key={id}>
            {[src, otherPose].map((pose, k) => {
              const { width, height, feetX, feetY } = SWEEP_LOOK.poseFeet[pose];
              const scale = element.height / feetY; // the figure stands as tall as its spot says, top of the head to the boots
              return (
              <SweepPoseElement key={pose} src={pose} style={{
                ...npcStyle,
                left: `${x - feetX * scale}px`,
                top: `${y - feetY * scale}px`,
                width: `${width * scale}px`,
                height: `${height * scale}px`,
                transform: "none",
                animationDelay: `${-k * SWEEP_LOOK.strokeSeconds}s`,
                animationPlayState: isPaused ? "paused" : "running"
              }} />
              );
            })}
          </React.Fragment>
        );
      }
      if (type == "waterLife") {
        if (!isActive || (element.hidePhase && activePhases.includes(element.hidePhase))) return null;
        return element.kind == "tank" ? <TankRefraction key={id} element={element} style={style} level={level} /> : <WaterLife key={id} element={element} style={style} isPaused={isPaused} />;
      }
      if (type == "walker") return <WalkerElement key={id} element={element} level={level} isPaused={isPaused} />;
      if (type == "hotspot") {
        if (element.isDesktopOnly && getIsTouchLayout()) return null;
        return (
          <React.Fragment key={id}>
            {/* the outline is under everyone standing in the scene; its label stays over them */}
            {element.outline && (element.outlineBox
              ? <CroppedOutline style={{ ...getCroppedOutlineStyle(element.outline, element.outlineBox), zIndex: HOTSPOT_OUTLINE_Z }} />
              : <HotspotOutline src={element.outline} style={{ zIndex: HOTSPOT_OUTLINE_Z }} />)}
            <HotspotLabel data-scene-button $isFlashing={flashingId == id} onClick={() => tapThen(id, element.action)} style={{ left: `${element.labelX || getLabelX(x + width / 2, element.label, level.world.width)}px`, top: `${element.labelY || y - 14}px`, zIndex: SIGN_Z }}>
              <span><HotspotKey>{getActiveHotspots(level, activePhases).indexOf(element) + 1}</HotspotKey>{element.label}</span>
              {/* 'caretX': the label moved aside, its caret kept pointing at this spot (Jamie, playtest 38) */}
              <i className="fa fa-caret-down" style={element.caretX ? { transform: `translateX(${element.caretX - element.labelX}px)` } : undefined} />
            </HotspotLabel>
            <HotspotElement
              data-scene-button
              aria-label={element.label}
              style={{ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, zIndex: style.zIndex, transform: `rotate(${element.rotate || 0}deg)` }}
              onClick={() => tapThen(id, element.action)}
            />
          </React.Fragment>
        );
      }
      // a map site's word, under (or over) its icon
      if (type == "mapLabel") return <MapLabel key={id} $isOver={element.isOver} style={{ left: `${x}px`, top: `${y}px`, zIndex: style.zIndex, willChange: style.willChange, opacity: element.isIdle ? 0.5 : undefined, filter: element.isIdle ? "brightness(0.45)" : undefined }}>{element.text}</MapLabel>;
      if (type == "door") {
        // a sign, and a button too: walking there or a click or tap on it takes the team out (Jamie, playtest 45)
        const signY = element.touchY !== undefined && getIsTouchLayout() ? y + element.touchY - element.y : y;
        // (the "Do Training" sign its own: it went out to the map, as "Back to map" does. Jamie, mobile playtest 7, M101)
        return <DoorElement key={id} as="div" data-exit-sign data-scene-button role="button" $isFlashing={flashingId == id} onClick={() => tapThen(id, id == "training" ? "trainingSign" : "exitSign")} style={{ left: `${x}px`, top: `${signY}px`, zIndex: SIGN_Z, pointerEvents: "auto", cursor: "pointer" }}><DoorIcon className="fa fa-sign-out" />{element.label}</DoorElement>;
      }
      if (type == "speech") return isDialogueLog ? null : <SpeechBubble key={id} element={element} style={style} />;
      if (type == "part") {
        const part = <KaijuPart key={id} element={element} activePhases={activePhases} style={style} isSettled={isSettled} isGlowMerged={!!mergedParts} />;
        if (!element.overFront) return part;
        // where the part overlaps a foreground layer, a copy of that piece of it is drawn over the layer (one or several)
        const fronts = Array.isArray(element.overFront) ? element.overFront : [element.overFront];
        return (
          <React.Fragment key={id}>
            {part}
            {fronts.map(({ box: [left, top, right, bottom], sortY: frontSortY }, k) => {
              const clipPath = `inset(${top - y}px ${x + width - right}px ${y + height - bottom}px ${left - x}px)`;
              return <KaijuPart key={k} element={element} activePhases={activePhases} isSettled={isSettled} isCopy style={{ ...style, zIndex: getSortZIndex(level, frontSortY), clipPath, pointerEvents: "none" }} />;
            })}
          </React.Fragment>
        );
      }
      if (type == "moth") {
        return <MothElement key={id} style={{
          ...spriteStyle,
          transform: undefined,
          "--frames": frames,
          "--flip": flip,
          "--wing-seconds": `${frames / fps}s`,
          "--flutter-seconds": `${flutterSeconds}s`,
          animationDelay: `${delaySeconds}s`
        }} />;
      }
      if (type == "sprite") {
        const sprite = <SpriteElement key={id} style={{
          ...spriteStyle,
          ...(comesFrom ? { left: 0, top: 0, zIndex: undefined } : {}),
          animationDuration: `${frames / fps}s`,
          animationDelay: `${delaySeconds}s`,
          animationTimingFunction: `steps(${frames})`
        }} />;
        if (!comesFrom) return sprite;
        return <FishLeap key={id} style={{
          ...style,
          animationDelay: `${appearSeconds}s`,
          "--from-x": `${comesFrom.x - x - width / 2}px`,
          "--from-y": `${comesFrom.y - y - height / 2}px`
        }}>{sprite}</FishLeap>;
      }
      if (type == "pulse") {
        return <PulsingImageElement key={id} src={src} $isUneven={element.isUneven} $isHaunting={element.isHaunting} style={{
          ...style,
          filter: isDimmed ? "grayscale(0.85) brightness(0.65)" : undefined,
          "--low-opacity": isDimmed ? lowOpacity * 0.5 : lowOpacity,
          "--high-opacity": isDimmed ? highOpacity * 0.5 : highOpacity,
          animationDuration: `${seconds}s`,
          animationDelay: `${delaySeconds}s`
        }} />;
      }
      if (type == "light") {
        return <LightElement key={id} style={{
          ...style,
          background: `radial-gradient(closest-side, ${element.color}, transparent)`,
          "--low-opacity": lowOpacity,
          "--high-opacity": highOpacity,
          animationDuration: `${seconds}s`,
          animationDelay: `${delaySeconds}s`
        }} />;
      }
      if (fadeSeconds) {
        return <FadingImageElement key={id} src={src} style={{ ...style, animationDuration: `${fadeSeconds}s`, animationDelay: `${delaySeconds}s` }} />;
      }
      return <ImageElement key={id} src={src} style={style} />;
    })}
  </>
  );
};

/*
  Redrawn only when what it shows changes (board layers, 2026-12-10): the board redraws on every game tick, and this
  rebuilt every sign, label and Kaiju part each time. 'lockedSites' is a new list each time, so it's compared by its
  names; 'activePhases' is the store's snapshot, the same list until a phase changes.
*/
export const SceneElements = React.memo(SceneElementsView, getIsSameSceneProps);
