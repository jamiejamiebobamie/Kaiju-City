import React, { useEffect, useState } from "react";
import { getIsSamePiece } from "./pieceProps";
import styled, { css, keyframes } from "styled-components";
import { GAME_TICK } from "Utils/gameState";
import { getTorsoSpot, LIMBS } from "Game/DataClasses/Ragdoll";
import { getSheetBackgroundSize } from "./sheetSizes";

// the body moves once a game tick: easing between ticks keeps a thrown body smooth
const TICK_EASE = `${GAME_TICK.pieceMs}ms linear`;

/*
  A thrown body, cut from the avatar's own standing frame: a torso, a head, two arms and two legs.
  Each part turns about its joint on the torso, so the limbs flop as the body flies and lands.
*/
const FRAME = {
  width: 152,
  height: 200,
  idleDownY: 500, // the standing, facing-down frame in every sheet
  scale: 0.4, // as the living sprite is drawn
  glowPx: 8
};

// the figure in each avatar's standing frame, in frame pixels: left, top, right, bottom
const FIGURE_BOXES = {
  guy: [49, 10, 112, 145],
  girl: [39, 10, 105, 142],
  punk: [50, 2, 114, 141],
  black_female: [47, 6, 109, 145],
  mermaid: [42, 7, 103, 139],
  agent: [47, 2, 109, 140],
  hazmat: [38, 7, 105, 144]
};

// each part as a fraction of the figure: its box, and the joint it hangs from on the torso
const PARTS = {
  torso: { box: [0.21, 0.19, 0.81, 0.61], joint: [0.51, 0.40] },
  head: { box: [0.27, 0, 0.75, 0.21], joint: [0.51, 0.21] },
  // (in two since playtest 34: the upper arm and the forearm, from the elbow; the thigh and the shin, from the knee)
  // (the arms' boxes kept off the torso's sides: they reached into it, and a strip of the jacket's side and hip swung out
  // with each forearm, like a coat's belt. Jamie, 2026-12-09, T19)
  armLeft: { box: [0, 0.21, 0.25, 0.45], joint: [0.24, 0.24] },
  forearmLeft: { box: [0, 0.43, 0.2, 0.67], joint: [0.14, 0.44] },
  armRight: { box: [0.75, 0.21, 1, 0.45], joint: [0.78, 0.24] },
  forearmRight: { box: [0.8, 0.43, 1, 0.67], joint: [0.86, 0.44] },
  legLeft: { box: [0.21, 0.58, 0.52, 0.81], joint: [0.37, 0.59] },
  shinLeft: { box: [0.21, 0.79, 0.52, 1], joint: [0.36, 0.8] },
  legRight: { box: [0.49, 0.58, 0.81, 0.81], joint: [0.65, 0.59] },
  shinRight: { box: [0.49, 0.79, 0.81, 1], joint: [0.66, 0.8] }
};
const LOWER_OF = { armLeft: "forearmLeft", armRight: "forearmRight", legLeft: "shinLeft", legRight: "shinRight" };

const Wrapper = styled.i`
  display: block;
  position: absolute;
  pointer-events: none;
`;

const Part = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  width: ${FRAME.width}px;
  height: ${FRAME.height}px;
  background-position: 0 -${FRAME.idleDownY}px;
`;

// fallback, before a body is thrown: the old lying-down art
const StillBody = styled.div`
  width: 70px;
  height: 70px;
  margin: -35px 0 0 -35px;
  background-position: center;
  background-repeat: no-repeat;
  background-size: 70px 70px;
`;

const getFigure = avatar => FIGURE_BOXES[avatar] || FIGURE_BOXES.guy;

// a spot in the figure, as a fraction of it, in frame pixels
const toFrame = (avatar, [fx, fy]) => {
  const [left, top, right, bottom] = getFigure(avatar);
  return { x: left + fx * (right - left), y: top + fy * (bottom - top) };
};

const getClip = (avatar, box) => {
  const from = toFrame(avatar, [box[0], box[1]]);
  const to = toFrame(avatar, [box[2], box[3]]);
  return `inset(${from.y}px ${FRAME.width - to.x}px ${FRAME.height - to.y}px ${from.x}px)`;
};

// a ghost's parts: each one turned white itself, and the white glow round the whole figure (on an iPad, the filter on the
// figure as a whole wasn't drawn: Ghost Girl's body was her own colors. Jamie, iPad playtest 1, I14)
const GHOST_PART_FILTER = "grayscale(1) contrast(0.4) brightness(3.2)";
const GHOST_GLOW = "drop-shadow(0 0 4px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 10px rgba(220, 230, 255, 0.8))";

/*
  A kneeling recruit in the final battle, about to turn (Jamie, live-site playtest): their glow the Kaiju's purple,
  pulsing bright like a ticking time bomb. 'beatMs' one tick; 'restPx'/'peakPx' the glow's size between and at a tick
  (FRAME.glowPx is a body's usual), 'peakBrightness' how bright the figure flashes with it.
*/
export const KNEEL_TICK = { beatMs: 500, restPx: 6, peakPx: 18, peakBrightness: 1.5 };
const kneelTick = color => keyframes`
  0%, 55%, 100% { filter: drop-shadow(0 0 ${KNEEL_TICK.restPx}px ${color}); }
  12% { filter: brightness(${KNEEL_TICK.peakBrightness}) drop-shadow(0 0 ${KNEEL_TICK.peakPx}px ${color}) drop-shadow(0 0 ${KNEEL_TICK.peakPx / 2}px ${color}); }
`;
const TickingGlow = styled.div`
  animation: ${props => kneelTick(props.$color)} ${KNEEL_TICK.beatMs}ms ease-out infinite;
`;

const RagdollParts = ({ avatar, spriteSheetSrc, body, color, isGhost = false }) => {
  const torso = toFrame(avatar, PARTS.torso.joint);
  const ease = body.easeMs ? `transform ${body.easeMs}ms ease-in-out` : body.isResting ? "transform 200ms ease-out" : `transform ${TICK_EASE}`;
  const drawPart = (id, angle = 0) => {
    const joint = toFrame(avatar, PARTS[id].joint);
    return (
      <Part key={id} style={{
        backgroundImage: `url(${spriteSheetSrc})`,
        // (the sheet pinned to its own size, as the living sprites are: on an iPhone it was drawn smaller, and every part was
        // cut from the wrong place, the bodies mangled. Jamie, mobile playtest 7, M102; the sprites' fix was M80)
        backgroundSize: getSheetBackgroundSize(spriteSheetSrc),
        backgroundRepeat: "no-repeat",
        clipPath: getClip(avatar, PARTS[id].box),
        filter: isGhost ? GHOST_PART_FILTER : undefined,
        transformOrigin: `${joint.x}px ${joint.y}px`,
        transform: `rotate(${angle}deg)`,
        transition: ease
      }} />
    );
  };
  // the arms and legs behind the torso, the head in front
  const limbs = LIMBS.map((limb, k) => ({ ...limb, angle: body.limbs[k] ? body.limbs[k].angle : 0 }));
  const getLimb = id => limbs.find(limb => limb.id == id);
  const Glow = body.isTicking && !isGhost ? TickingGlow : "div";
  return (
    <Glow $color={color} style={{ transform: `rotate(${body.angle}deg)`, transition: ease, filter: isGhost ? GHOST_GLOW : `drop-shadow(0 0 ${FRAME.glowPx}px ${color})` }}>
      <div style={{ position: "absolute", transformOrigin: "0 0", transform: `scale(${FRAME.scale}) translate(${-torso.x}px, ${-torso.y}px)` }}>
        {["armLeft", "armRight", "legLeft", "legRight"].map(id => {
          // the upper part turns at its joint, and the lower one with it, turning again at the elbow or knee
          const joint = toFrame(avatar, PARTS[id].joint);
          const lower = LOWER_OF[id];
          return (
            <div key={id} style={{ position: "absolute", left: 0, top: 0, width: FRAME.width, height: FRAME.height, transformOrigin: `${joint.x}px ${joint.y}px`, transform: `rotate(${getLimb(id).angle}deg)`, transition: ease }}>
              {/* ('isShinsBehind': the shins drawn behind the thighs, the kneel's, folded under them. Jamie, live-site playtest) */}
              {body.isShinsBehind && id.startsWith("leg") && drawPart(lower, (getLimb(lower) || { angle: 0 }).angle)}
              {drawPart(id)}
              {!(body.isShinsBehind && id.startsWith("leg")) && drawPart(lower, (getLimb(lower) || { angle: 0 }).angle)}
            </div>
          );
        })}
        {drawPart("torso")}
        {drawPart("head", getLimb("head").angle)}
      </div>
    </Glow>
  );
};

// the ghost boss's body (Jamie): a ghost's, as her living ghost form is drawn (GameBoardPieceComponent's GhostForm)
const GHOST_FILTER = "grayscale(1) contrast(0.4) brightness(3.2) drop-shadow(0 0 4px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 10px rgba(220, 230, 255, 0.8))";
// at the choice (Jamie): the ghost rises up off her, its arms and legs hanging down as it lifts, and fades away,
// and she lies beneath it as herself
const GHOST_RISE = { delayMs: 600, riseMs: 2600, rowsUp: 1.1, droopMs: 1400 };

const ghostRise = keyframes`
  0% { transform: translateY(0); opacity: 0.75; }
  60% { opacity: 0.55; }
  100% { transform: translateY(-${GHOST_RISE.rowsUp * 40}px); opacity: 0; }
`;

const GhostBody = styled.div`
  ${props => (props.$ghost == "ghost" || props.$ghost == "rising") && css`
    ${!props.$isParts && css`filter: ${GHOST_FILTER};`}
    opacity: 0.7;
  `}
  ${props => props.$ghost == "rising" && css`
    animation: ${ghostRise} ${GHOST_RISE.riseMs}ms ease-in ${GHOST_RISE.delayMs}ms both;
  `}
`;

// the arms and legs drooping down the screen as the ghost lifts (a limb at 0 lies along the torso), but at most
// HANGING_LIMB_DEGREES from it: hanging straight down, a quarter turn, looked broken (Jamie, playtest 23)
const HANGING_LIMB_DEGREES = 35;
const getHangingBody = body => ({
  ...body,
  // (the forearms and shins straight on from the upper parts: they turn with them)
  limbs: body.limbs.map((limb, k) => ({ ...limb, angle: LIMBS[k] && "parent" in LIMBS[k] ? 0 : -Math.sign(body.angle) * Math.min(Math.abs(body.angle), HANGING_LIMB_DEGREES) })),
  easeMs: GHOST_RISE.droopMs
});

// the ghost lifting off the body
// (the living pieces start at 20001: GameBoardPieceComponent)
const BODY_Z = 20000;

const RisingGhost = props => {
  const [isHanging, setIsHanging] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => setIsHanging(true), GHOST_RISE.delayMs);
    return () => clearTimeout(timeout);
  }, []);
  return <DeadPlayer {...props} body={isHanging ? getHangingBody(props.body) : props.body} ghost="rising" />;
};

// a body lying on the ground, seen from the game's raised camera: tipped back into the screen, so its far side (up the
// screen) recedes and it's foreshortened, not stood flat against the glass like the standing sprites (Jamie, 2026-12-12:
// the beaten recruit at the choice looked too flat). 'degrees' the tip back, 'perspectivePx' the eye's distance, in the
// body's own pixels (before the piece's scale)
export const LYING_TILT = { degrees: 32, perspectivePx: 220 };

// 'ghost': "ghost" draws it as a ghost; "toBody": the ghost rises off the person, who lies there as themself
const DeadPlayerView = ({
  charLocation,
  color,
  zIndex,
  avatar,
  pieceScale,
  spriteSheetSrc,
  body,
  ghost = undefined,
  isTilted = false, // (lying back on the ground: LYING_TILT. The recruit choice's body)
  bodyZ = BODY_Z // (a level's own: the Aquarium's, over its tank)
}) => {
  if (ghost == "toBody") {
    const props = { charLocation, color, zIndex, avatar, pieceScale, spriteSheetSrc, body, bodyZ, isTilted };
    return (
      <>
        <DeadPlayer {...props} />
        {body && spriteSheetSrc && <RisingGhost {...props} zIndex={(zIndex || 0) + 1} />}
      </>
    );
  }
  const spot = body ? getTorsoSpot(body, pieceScale) : charLocation;
  return (
    <Wrapper
      data-ragdoll
      style={{
        // a body lies under every living piece, Kaiju and all, over the Kaiju's ashes (19999) (Jamie, playtest 33); a
        // ghost floats, sorted with the living
        zIndex: ghost ? (zIndex || 0) + 20001 : bodyZ,
        left: `${spot.x}px`,
        top: `${spot.y}px`,
        transform: `scale(${pieceScale})${isTilted ? ` perspective(${LYING_TILT.perspectivePx}px) rotateX(${LYING_TILT.degrees}deg)` : ""}`,
        transformOrigin: "0 0",
        transition: body && !body.isResting ? `left ${TICK_EASE}, top ${TICK_EASE}` : "none"
      }}>
      <GhostBody $ghost={ghost} $isParts={!!(body && spriteSheetSrc)}>
        {body && spriteSheetSrc
          ? <RagdollParts avatar={avatar} spriteSheetSrc={spriteSheetSrc} body={body} color={color} isGhost={ghost == "ghost" || ghost == "rising"} />
          : <StillBody style={{ backgroundImage: `url(/levels/dead/${avatar}.png)`, filter: `drop-shadow(0 0 ${FRAME.glowPx}px ${color})` }} />}
      </GhostBody>
    </Wrapper>
  );
};

// drawn again only when what it shows changes (the board refactor: pieceProps.js)
export const DeadPlayer = React.memo(DeadPlayerView, getIsSamePiece);
