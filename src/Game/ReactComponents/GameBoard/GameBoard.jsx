import { getIsTouchLayout } from "Utils/device";
import { holdSceneSheets } from "Utils/assetLoader";
import { TOUCH_HUD_COVER } from "Game/ReactComponents/Touch/touchTuning";
import { getNoticeLayer, getScreenPicture } from "Components/CrtPower";
import { showNames } from "Game/DataClasses/characterNames";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import styled, { css, keyframes } from "styled-components";
import { DeadPlayer } from "./Pieces/DeadPlayerPiece";
import { TrafficLights } from "./TrafficLights";
import { ExplodingKaiju } from "./Pieces/ExplodingKaijuPiece";
import { PauseModal } from "./PauseModal";
import { getIsDialogueLog } from "Game/DataClasses/DialogueLog";
import { GameBoardPieceComponent, HOLOGRAM } from 'Game/ReactComponents/GameBoard/Pieces/GameBoardPieceComponent'
import { SCREEN_DESIGN } from 'Game/ReactComponents/GameBoard/PlayWindow';
import { getSpeechScreenBox, PagedSpeechBalloon, SpeechBalloon } from 'Game/ReactComponents/GameBoard/SceneElements';
import { TileCanvas } from 'Game/ReactComponents/GameBoard/Tile/TileCanvas';
import { SceneElements, getActiveHotspots } from 'Game/ReactComponents/GameBoard/SceneElements';
import { CHARACTER_FEET, CHARACTER_HEIGHT_PX, EXIT_OPEN_PHASE, getSortZIndex, getTileTone, MAP_LABEL, MAP_LABELS, PENINSULA } from 'Game/DataClasses/Levels/levels';
import { getIsSiteLocked } from 'Game/Multiplayer/multiplayerMatch';
import { WakeCanvas } from 'Game/ReactComponents/GameBoard/WakeCanvas';
import { Camera, CAMERA, getCloseZoom, getFitZoom, TOUCH_BATTLE_CAMERA, TOUCH_FOLLOW, WIDE_SHOT } from 'Game/DataClasses/Camera';
import { CUTSCENE } from 'Game/DataClasses/GameManager';
import { SpeechBubbleScale } from 'Game/ReactComponents/GameBoard/recruitLook';
import { getHexRadius } from 'Game/DataClasses/GameBoard/hexGrid';
import { BADGE_HEADS } from './badgeHeads';
import { PIECES_INFO } from 'Utils/gameState';
import { startRagdoll } from 'Game/DataClasses/Ragdoll';
import { GiantKaijuLayer, GiantMeters } from './GiantKaijuLayer';
import { useNoticeLook, useNoticePreview, withNoticeLook, withNoticeShift } from 'Game/ReactComponents/Notices/noticeLooks';

// a body lying where it fell, not laid out straight (Jamie, 2026-12-12: the limbs were so even it looked like the standing
// sprite): each part a little off line, the left and right sides apart, within these ranges (degrees; the head, arms and
// legs from the torso, the forearms and shins from them, as LIMBS orders them). The same person lies the same way each time
// (a positive angle swings a hanging part to the screen's left: the left arm and leg out, the right ones in, and the arms
// drawn behind the torso, so an arm swung in hides: Claude, 2026-12-12)
const LYING_POSE = [[-12, 12], [18, 46], [-40, -14], [3, 16], [-18, -4], [-30, 4], [-4, 34], [-6, 22], [-26, 4]];
// the body not quite level, its head a little up the screen: further off, so the tilt (LYING_TILT) draws it smaller
const LYING_ANGLE = [74, 84];
const getSeeded = text => {
  let seed = [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 2166136261);
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// some lie as their character would (Jamie, 2026-12-12: "the poses should reflect their vibes"): the body's angle, then
// each part as LIMBS orders them: head, upper arms (left, right), upper legs (left, right), forearms, shins. 'Left' is
// the sprite's left: the character's right side, the top one as they lie. Spike's is the seeded one (Jamie: keep it).
// (Jamie picked the second of two takes for each, 2026-12-12)
const LYING_POSES = {
  // Summer: girly, a sloppy knocked-out princess: her right arm along her side, her left out about 20 degrees, bent at
  // the elbow; her legs together
  mermaid: { angle: 78, limbs: [-10, 5, -21, 4, -2, -6, -16, -14, 2] },
  // Zora: punk, jeans and boots: her right arm in close (it was out over the graves), her left as it was, the boots
  // crossed at the ankles
  black_female: { angle: 77, limbs: [6, 4, -34, -4, 6, 10, 29, -6, 4] }
};
const getLyingLimbs = avatar => {
  const pose = LYING_POSES[avatar];
  if (pose) return { angle: pose.angle, limbs: pose.limbs.map(angle => ({ angle, swing: 0 })) };
  const random = getSeeded(avatar || "body");
  return { angle: LYING_ANGLE[0] + random() * (LYING_ANGLE[1] - LYING_ANGLE[0]), limbs: LYING_POSE.map(([low, high]) => ({ angle: low + random() * (high - low), swing: 0 })) };
};

// a body lying at rest where its feet were: on its side, still
const getRestingBody = ({ x, y, avatar }, pieceScale, rowPx) => ({
  ...startRagdoll({ x: x - CHARACTER_FEET.x * pieceScale - CHARACTER_FEET.leftShift, y: y - CHARACTER_FEET.y * pieceScale }, { x: 0, y: 0 }, rowPx),
  vx: 0, vy: 0, vHeight: 0, spin: 0, isResting: true,
  ...getLyingLimbs(avatar)
});

// the first fight swirling away into the Street (Jamie): the map spins, zooms and blurs into the dark
const boardSwirl = keyframes`
  from { transform: rotate(0deg) scale(1); filter: blur(0); opacity: 1; }
  to { transform: rotate(540deg) scale(2.6); filter: blur(12px); opacity: 0; }
`;

const Board = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  /* no pointer over the play, where nothing can be clicked (Jamie); the scene's buttons and hotspots set their own */
  cursor: none;
  touch-action: manipulation;
  & button, & [data-scene-button] { cursor: pointer; }
  ${props => props.$isSwirling && css`animation: ${boardSwirl} 1.3s ease-in forwards;`}
`;

// a train rattling through. sized a little over the view, so its edges never show.
const trainRumble = keyframes`
  0%, 100% { transform: scale(1.012) translate(0.12%, 0.18%); }
  14% { transform: scale(1.012) translate(-0.16%, -0.1%); }
  29% { transform: scale(1.012) translate(0.1%, -0.2%); }
  43% { transform: scale(1.012) translate(-0.1%, 0.2%); }
  57% { transform: scale(1.012) translate(0.18%, 0.06%); }
  71% { transform: scale(1.012) translate(-0.18%, 0.12%); }
  86% { transform: scale(1.012) translate(0.06%, -0.16%); }
`;

const SceneShake = styled.div`
  position: absolute;
  inset: 0;
  ${props => props.$isShaking && css`animation: ${trainRumble} 0.32s linear infinite;`}
`;

// the level. the camera moves and scales this.
const World = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  transition: transform ${CAMERA.panTransitionMs}ms linear;
`;

const WorldContent = styled.div`
  position: absolute;
`;

// the split screen (the ghost boss's scream): each half of the view has its own camera on one of the team
const ViewPane = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  overflow: hidden;
`;

const SplitBar = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 6px;
  margin-left: -3px;
  background: #050507;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.35), 0 0 12px rgba(0, 0, 0, 0.8);
  z-index: 2147482500;
  pointer-events: none;
`;

// the ghost boss's scream: a red flash, and under it the team is somewhere else
const SCREAM_FLASH = { color: "#ff1a0d", seconds: 1.6 };
const screamFlash = keyframes`
  0% { opacity: 0; }
  22% { opacity: 1; }
  36% { opacity: 1; }
  100% { opacity: 0; }
`;
/*
  A turn into a Kaiju (the final battle's): the flash comes up as quickly, then stays full red for 'holdSeconds' before it
  fades. The sheets change at its peak, and on a phone or an iPad the new one could still be coming in as the short
  flash faded, the swap seen (Jamie, iPad playtest 1, I15)
*/
/*
  (Jamie, iPad and phone playthroughs, T8) it runs on the game's clock (GameManager's longFlashMs), not the screen's: a
  phone's stall at the swap froze the game but not a CSS animation, and only the flash's last moment was seen
*/
const LONG_FLASH = { inSeconds: 0.35, holdSeconds: 1.2, outSeconds: 1 };
export const getLongFlashOpacity = ms => {
  const { inSeconds, holdSeconds, outSeconds } = LONG_FLASH;
  const seconds = ms / 1000;
  if (seconds < inSeconds) return seconds / inSeconds;
  if (seconds < inSeconds + holdSeconds) return 1;
  const out = (seconds - inSeconds - holdSeconds) / outSeconds;
  return out >= 1 ? 0 : 1 - (1 - (1 - out) * (1 - out)); // (ease-out, as the CSS one was)
};
/*
  (T8) the Kaiju sheets, decoded on the turn's words: in the last fight no Kaiju has stood yet, and a phone decoded both
  big sheets at the flash's peak, as they all turned. Each drawn tiny and all but clear, so the browser decodes it now
*/
const KAIJU_FIRE_SHEET = "spritesheet/kaiju_sprite_FIRE1.png"; // (a Kaiju's breathing fire: GameBoardPieceComponent)
const WARM_SHEETS = ["spritesheet/kaiju_sprite2.png", KAIJU_FIRE_SHEET, "spritesheet/burning_kaiju_sprite.png"];
const WarmSheet = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  width: 4px;
  height: 4px;
  opacity: 0.01;
  pointer-events: none;
  background-size: 4px 4px;
`;
const ScreamFlash = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482995;
  border-radius: 1.8cqw;
  pointer-events: none;
  opacity: 0;
  background: ${SCREAM_FLASH.color};
  ${props => !props.$isLong && css`animation: ${screamFlash} ${SCREAM_FLASH.seconds}s ease-out forwards;`}
`;

const LevelLayer = styled.img`
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  transition: opacity 2s;
`;

// points at an enemy outside of the view, like a compass needle. bigger means closer.
const CARET_LOOK = {
  rim: "#f6efd9",
  rimWidth: 6, // in the caret's own 100 x 100 drawing
  centerLineWidth: 4,
  shadeOpacity: 0.35 // one half of the needle is darker, as on a compass rose
};

const EdgeCaret = styled.svg`
  position: absolute;
  z-index: 2147483000;
  overflow: visible;
  pointer-events: none;
  filter: drop-shadow(0 0 2px black);
`;

// what a caret points at, shown at its base: a map site's icon, or a badge for an enemy coming in
const CARET_INFO = {
  iconHeight: 2.6, // a site icon, in caret sizes
  badgeSize: 2.4, // an off-screen enemy's badge, across, in caret sizes
  caretBase: 0.5, // from the caret's middle to its base, in caret sizes
  badgeGap: 0.15, // between the caret's base and the badge
  badgeBodyShare: 0.55, // how much of the body shows down the badge: the head and shoulders
  badgeHeadY: 0.36, // the middle of the head, down the badge
  inset: 1.3, // how far in from the caret, past it, in caret sizes
  nearTiles: 12, // an incoming enemy this close gets a window even with others on the board: about as far as the tiles show
  maxWindows: 2,
  green: "#6dffa0",
  // a site's caret icon and word shrink with distance (Jamie, playtest 18): the nearest is the usual size, and each one
  // further off is smaller by this much a tile, down to 'minSiteScale'
  siteScalePerTile: 0.012,
  minSiteScale: 0.55,
  // a touch screen's (Jamie, mobile playtest 1): every caret one size, smaller, whatever the distance, as a share of the
  // view's height; a site's icon in a round frame, as an incoming Kaiju's badge, its word over or under the circle
  touchCaretSize: 0.045,
  touchSiteRing: 2.3, // the frame, across, in caret sizes
  touchSiteIcon: 0.72 // the icon, as a share of the frame
};

// the Subway's warning: while its lights flash and both are out of shot, two comic-book panels at the top show them
const TRAIN_LOOK = {
  phase: "trainLights",
  warningPhase: "trainWarning", // the lights before the train comes, not after it has gone
  sheetFrames: 3, // off, then the two flashing frames
  flashSeconds: 1 // both frames, at the lights' own 2 frames a second
};

const lightFlash = keyframes`
  from { background-position: 50% 0; }
  to { background-position: 150% 0; }
`;

const LightInsets = styled.div`
  position: absolute;
  top: 2cqw;
  left: 0;
  right: 0;
  z-index: 2147483002;
  display: flex;
  justify-content: space-between;
  padding: 0 4cqw;
  pointer-events: none;
`;

// a panel cut from a comic: thick black edge, a white border, tilted a little, with halftone dots behind the light
const LightInset = styled.div`
  width: 7cqw;
  height: 9cqw;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle, rgba(255, 60, 60, 0.35) 1px, transparent 1.5px) 0 0 / 0.6cqw 0.6cqw, #1a0d10;
  border: 0.35cqw solid white;
  outline: 0.25cqw solid black;
  box-shadow: 0.5cqw 0.5cqw 0 black;
  transform: rotate(var(--tilt));
  animation: ${keyframes`from { transform: rotate(var(--tilt)) scale(0.4); opacity: 0; } to { transform: rotate(var(--tilt)) scale(1); opacity: 1; }`} 0.25s ease-out both;
`;

const LightSprite = styled.div`
  width: 4.4cqw;
  height: 8.6cqw;
  background-size: ${TRAIN_LOOK.sheetFrames * 100}% 100%;
  background-repeat: no-repeat;
  image-rendering: pixelated;
  filter: drop-shadow(0 0 0.8cqw #ff3030);
  animation: ${lightFlash} ${TRAIN_LOOK.flashSeconds}s steps(2) infinite;
`;

const trainTitleIn = keyframes`
  0% { transform: scale(0.2); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
`;

const trainTitlePulse = keyframes`
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.35); }
`;

// styled like the fight's end title, in purple with acid green-yellow
const TrainTitle = styled.div`
  position: absolute;
  top: 14cqw;
  left: 0;
  right: 0;
  z-index: 2147483003;
  text-align: center;
  pointer-events: none;
  font-family: gameboy;
  font-size: 2.5cqw;
  white-space: nowrap;
  text-transform: uppercase;
  color: #a03cff;
  -webkit-text-stroke: 0.12cqw #d8ff3a;
  text-shadow:
    0 0 0.6cqw #c8ff2a,
    -0.12cqw 0.12cqw 0 #5a14a0, -0.24cqw 0.24cqw 0 #4a1088, -0.36cqw 0.36cqw 0 #3a0c6e, -0.48cqw 0.48cqw 0 #2a0852,
    -0.6cqw 0.6cqw 0 #1a0436, -0.72cqw 0.72cqw 0 black, -0.9cqw 0.9cqw 0.6cqw rgba(0, 0, 0, 0.8),
    0 0 2.5cqw #b6ff00;
  animation: ${trainTitleIn} 0.5s ease-out both, ${trainTitlePulse} 0.5s ease-in-out 0.5s infinite;
`;

// in a walking scene that fills the monitor, the camera leans toward what the player is nearing
const COVER_LOOK = {
  nearRows: 9.5, // it starts to lean this close: from the middle of the Lab, the side tanks start to come in
  fullShare: 0.45, // and leans all the way once this much nearer
  margin: 0.06, // of the view, kept clear around the player and the spot
  labelHalfWidthPx: 90, // a hotspot's label is about this wide either side of its middle
  edgePanStep: 0.12 // a level's 'coverPanLeftX': how far the pan to the left edge eases in (or out) each update
};

// a scene's hotspots (where their labels are) and, once open, its way out
const getCoverSights = (level, activePhases) => [
  ...getActiveHotspots(level, activePhases).map(({ x, y, width, labelY }) => ({ x: x + width / 2, y: labelY ?? y })),
  ...(level.exit && activePhases.includes(EXIT_OPEN_PHASE) ? [level.exit.spot] : [])
];

const CaretLabel = styled.div`
  position: absolute;
  z-index: 2147483001;
  pointer-events: none;
  font-family: gameboy;
  text-transform: uppercase;
  white-space: nowrap;
  color: #f2f6ff;
  text-shadow: -1px -1px 0 black, 1px -1px 0 black, -1px 1px 0 black, 1px 1px 0 black, 0 0 4px black;
`;

// a site's icon on a touch screen: in a round frame (as CaretBadge, without its flicker)
const CaretSiteRing = styled.div`
  position: absolute;
  z-index: 2147483001;
  pointer-events: none;
  translate: -50% -50%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 50% 40%, #0f3a22, #04140b 75%);
  border: 2px solid var(--ring);
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.75), 0 0 8px var(--ring);
  img {
    image-rendering: pixelated;
    object-fit: contain;
    filter: drop-shadow(0 0 2px var(--glow));
  }
`;

const CaretIcon = styled.img`
  position: absolute;
  z-index: 2147483001;
  pointer-events: none;
  image-rendering: pixelated;
  filter: drop-shadow(0 0 3px black) drop-shadow(0 0 6px var(--glow));
  translate: -50% -50%;
`;

// an enemy off the screen, in a round badge docked to its caret: their head and shoulders behind green glass.
// framed like the recruit-call buttons and the map icons, so it reads as part of the screen, not a piece on the board.
const badgeFlicker = keyframes`
  0%, 100% { opacity: 1; }
  41% { opacity: 1; }
  42% { opacity: 0.75; }
  44% { opacity: 1; }
`;

const badgeScan = keyframes`
  from { background-position: 0 -40%, 0 0, 0 0; }
  to { background-position: 0 140%, 0 0, 0 0; }
`;

// it runs through its own frames as the piece moves: the same walk as on the board
const badgeFrames = keyframes`
  from { background-position-x: var(--from-x); }
  to { background-position-x: var(--to-x); }
`;

const BadgeSprite = styled.div`
  position: absolute;
  inset: 0;
  background-repeat: no-repeat;
  image-rendering: pixelated;
  &[data-moving] {
    animation: ${badgeFrames} 1s steps(10) infinite;
  }
`;

const CaretBadge = styled.div`
  position: absolute;
  z-index: 2147483001;
  pointer-events: none;
  translate: -50% -50%;
  border-radius: 50%;
  overflow: hidden;
  background: radial-gradient(circle at 50% 40%, #0f3a22, #04140b 75%);
  border: 2px solid var(--ring);
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.75), 0 0 8px var(--ring);
  animation: ${badgeFlicker} 3.1s steps(1) infinite;
  /* the glass over them: a band of light rolling down, fine scan lines, and green at the rim */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background:
      linear-gradient(to bottom, transparent, rgba(200, 255, 220, 0.35) 50%, transparent) 0 0 / 100% 30% no-repeat,
      repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.25) 0 1px, transparent 1px 3px),
      radial-gradient(circle, transparent 48%, rgba(109, 255, 160, 0.45) 100%);
    animation: ${badgeScan} 2.4s linear infinite;
  }
`;

// the play window's size, while it is being adjusted
const WindowSize = styled.div`
  position: absolute;
  left: 50%;
  bottom: 1cqw;
  transform: translateX(-50%);
  z-index: 2147483001;
  padding: 0.3cqw 0.8cqw;
  border-radius: 0.4cqw;
  font-size: 1.2cqw;
  white-space: nowrap;
  pointer-events: none;
  color: #ffd24a;
  background: rgba(0, 0, 0, 0.75);
`;

const CHARM_COLOR = "#ff7ad9";
const RECRUIT_BODY_SIZE = 70; // at a 'pieceScale' of 1: the body then lies about as long as a character stands tall
const RECRUIT_LOOK_LEAN = 0.08; // how far the choice's camera leans with the mouse

// a shot with words in it keeps the whole balloon and the spot in view
const SHOT_FIT = {
  margin: 0.06, // room kept around them, as a fraction of the view
  feetRoomPx: 40, // the spot is usually someone's feet: a little floor under them too
  zoomStep: 0.94, // it pulls out this much at a time until everything fits
  maxSteps: 30
};
const RECRUIT_PROMPT_SHIFT = 130; // to the right of the player, clear of the teammate's words

const WinDimmer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: rgba(0, 0, 0, 0.62);
  transition: opacity 1s;
`;

/*
  Recruited or Terminated (Jamie, playtest 33): the one it is said of lies over the wash, under a spotlight from
  somewhere above (a soft cone down onto them, and a squashed pool of light round the body), so the word lands on
  them. A copy of the body in a layer of its own, over the wash and its effects, under the word, moved by the world's
  own camera every frame.
*/
const SPOT = { poolRows: [3.2, 1.1], coneTopRows: 1.2, coneRows: 9, color: "255, 246, 220" };
const spotIn = keyframes`
  0% { opacity: 0; }
  30% { opacity: 1; }
  38% { opacity: 0.55; }
  46% { opacity: 1; }
  100% { opacity: 1; }
`;
const SpotLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482430;
  overflow: hidden;
  pointer-events: none;
`;
const SpotWorld = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
`;
const SpotLight = styled.div`
  position: absolute;
  pointer-events: none;
  animation: ${spotIn} 700ms ease-out both;
`;
const SpotlitBody = ({ worldRef, world, children, at, rowPx }) => {
  const ref = useRef(null);
  useEffect(() => {
    let frameId;
    const follow = () => {
      if (ref.current && worldRef.current) {
        ref.current.style.transform = worldRef.current.style.transform;
        ref.current.style.transition = worldRef.current.style.transition;
      }
      frameId = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frameId);
  }, []);
  const [poolW, poolH] = SPOT.poolRows.map(rows => rows * rowPx);
  const coneH = SPOT.coneRows * rowPx;
  return (
    <SpotLayer aria-hidden="true">
      <SpotWorld ref={ref} style={{ width: `${world.width}px`, height: `${world.height}px` }}>
        {/* the cone, narrow up high and as wide as the pool where it lands. its bottom the pool's far curve, soft
            (Jamie, 2026-11-24: it ended in a hard flat line): down to the pool's front edge, masked by the pool's
            ellipse there, and fading out above it at the sides */}
        {(() => {
          const height = coneH + poolH / 2;
          const topShare = (SPOT.coneTopRows * rowPx * 50) / poolW;
          const mask = `linear-gradient(to bottom, black ${coneH - poolH * 0.6}px, transparent ${coneH}px), radial-gradient(ellipse ${poolW / 2}px ${poolH / 2}px at 50% ${coneH}px, black 55%, transparent 100%)`;
          return (
            <SpotLight style={{
              left: at.x - poolW / 2, top: at.y - coneH, width: poolW, height,
              clipPath: `polygon(${50 - topShare}% 0, ${50 + topShare}% 0, 100% 100%, 0 100%)`,
              background: `linear-gradient(to bottom, rgba(${SPOT.color}, 0), rgba(${SPOT.color}, 0.16) ${70 * coneH / height}%, rgba(${SPOT.color}, 0.26) ${100 * coneH / height}%)`,
              WebkitMaskImage: mask, maskImage: mask,
              filter: "blur(2px)", mixBlendMode: "screen"
            }} />
          );
        })()}
        {/* the pool on the ground */}
        <SpotLight style={{
          left: at.x - poolW / 2, top: at.y - poolH / 2, width: poolW, height: poolH, borderRadius: "50%",
          background: `radial-gradient(ellipse closest-side, rgba(${SPOT.color}, 0.85), rgba(${SPOT.color}, 0.5) 60%, rgba(${SPOT.color}, 0) 100%)`,
          mixBlendMode: "screen"
        }} />
        {children}
      </SpotWorld>
    </SpotLayer>
  );
};

// lying where they fell
const RecruitBody = styled.img`
  position: absolute;
  z-index: 19000;
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const RecruitPrompt = styled.div`
  position: absolute;
  z-index: 2147482500;
  display: flex;
  gap: 16px;
  transform-origin: 50% 100%;
`;

// the choice locks in: both buttons go, the chosen word flies to the middle and grows,
// the screen washes over in its color, and the word finishes itself in milk white
const RECRUIT_LOOK = {
  recruit: { button: "#2f7d57", wash: "rgba(38, 120, 52, 0.88)", suffix: "ED" }, // leaf green
  terminate: { button: "#a01230", wash: "rgba(120, 0, 12, 0.88)", suffix: "D" }, // blood red
  milk: "#f6f1e1",
  fadeMs: 250,
  flyMs: 900,
  washMs: 1200,
  suffixDelayMs: 1000,
  wordPx: 96, // the word's size in the middle of the screen, at most
  letterWidth: 1 // a letter's width in the pixel font, as a share of its size
};

const RecruitButton = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  /* (a touch screen's much taller: Jamie, mobile playtest 1) */
  padding: var(--recruit-button-padding, 12px 22px);
  font-family: gameboy;
  font-size: var(--recruit-button-text, 22px);
  cursor: pointer;
  color: #fbfbf0;
  background: ${props => RECRUIT_LOOK[props.$choice].button};
  border: 4px solid #101018;
  box-shadow: 0 4px 0 #101018;
  opacity: ${props => props.$isGone ? 0 : 1};
  pointer-events: ${props => props.$isGone ? "none" : "auto"};
  transition: opacity ${RECRUIT_LOOK.fadeMs}ms;
  &:hover {
    filter: brightness(1.3);
  }
`;

const washIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const ChoiceWash = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482400;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  animation: ${washIn} ${RECRUIT_LOOK.washMs}ms ease-in both;
`;

// from where the button was to the middle, growing as it goes
const wordFly = keyframes`
  from { transform: translate(var(--from-x), var(--from-y)) scale(var(--from-scale)); color: #fbfbf0; }
  to { transform: translate(0, 0) scale(1); color: ${RECRUIT_LOOK.milk}; }
`;

const ChoiceWord = styled.div`
  position: absolute;
  z-index: 2147482450;
  left: 50%;
  top: 50%;
  margin: 0;
  font-family: gameboy;
  white-space: nowrap;
  pointer-events: none;
  text-shadow: 0 6px 0 #101018;
  translate: -50% -50%;
  animation: ${wordFly} ${RECRUIT_LOOK.flyMs}ms cubic-bezier(0.3, 0, 0.2, 1) both;
`;

const suffixArrive = keyframes`
  from { opacity: 0; transform: scale(1.8); }
  to { opacity: 1; transform: scale(1); }
`;

const ChoiceSuffix = styled.span`
  display: inline-block;
  animation: ${suffixArrive} 0.3s ease-out ${RECRUIT_LOOK.suffixDelayMs}ms both;
`;

const CHOICE_WORDS = { recruit: "Recruit", terminate: "Terminate" };

// 1 Recruit, 2 Terminate: the number keys choose too (no brackets: the pixel font has none)
const CHOICE_KEYS = { recruit: 1, terminate: 2 };

export const ChoiceButton = ({ choice, recruitChoice, onChooseRecruit }) => (
  <RecruitButton data-choice-key={recruitChoice ? undefined : CHOICE_KEYS[choice]} $choice={choice} $isGone={!!recruitChoice} onClick={event => onChooseRecruit(choice, event.currentTarget.getBoundingClientRect())}>
    <span>{CHOICE_WORDS[choice]}</span><span style={{ display: "var(--log-key-display, inline)" }}>{CHOICE_KEYS[choice]}</span>
  </RecruitButton>
);

// the choice's last word needs energy: RECRUITED dances over green warp lines streaming upward;
// TERMINATED lurches from corner to corner, bursting bigger or smaller each time it lands, over a blood bag's rising air bubbles
const CHOICE_FX = {
  warpLines: 26,
  bubbles: 22,
  hopEverySeconds: 1.4, // RECRUITED's letters hop as a wave through the word this often (SpellCraft's "You Won", sped up)
  hopSeconds: 0.9,
  hopStagger: 0.07,
  lurchSeconds: 4.8, // TERMINATED's trip round its stops: long enough at each to read it
  // TERMINATED's stops: which way from the middle, and how big it bursts there. each stop goes only as far as the word still fits.
  // its size changes along the way with where it goes, so no part of it leaves the screen; it pops as it lands ('pop': grow or shrink)
  lurchStops: [{ x: -1, y: -0.8, scale: 1.3, pop: 1.18 }, { x: 0.8, y: -1, scale: 0.72, pop: 0.82 }, { x: 0.7, y: 0.9, scale: 1.15, pop: 1.18 }],
  burstPeak: 1.55, // the biggest it gets anywhere: 1.3 with its pop
  edgeMargin: 0.04 // kept clear at the screen's edge, of its width
};

const warpStreak = keyframes`
  from { transform: translateY(110%); opacity: 0; }
  15% { opacity: 1; }
  to { transform: translateY(-130%); opacity: 0; }
`;

const WarpLine = styled.span`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 0.25%;
  background: linear-gradient(to top, transparent, rgba(160, 255, 170, 0.9) 45%, rgba(220, 255, 220, 1) 50%, transparent 70%);
  filter: drop-shadow(0 0 4px #6dff8a);
  animation: ${warpStreak} var(--seconds) linear var(--delay) infinite;
`;

const bubbleRise = keyframes`
  from { transform: translate(0, 0); opacity: 0; }
  10% { opacity: 1; }
  50% { transform: translate(var(--sway), -55cqh); }
  to { transform: translate(calc(var(--sway) * -0.6), -115cqh); opacity: 0.8; }
`;

// an air bubble in the bag: clear, with a soft dark rim and a glint
const Bubble = styled.span`
  position: absolute;
  bottom: -12%;
  width: var(--size);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid rgba(20, 0, 4, 0.55);
  background: radial-gradient(circle at 32% 30%, rgba(255, 210, 215, 0.45) 0 12%, rgba(255, 160, 170, 0.08) 13% 60%, rgba(60, 0, 8, 0.12));
  animation: ${bubbleRise} var(--seconds) ease-in var(--delay) infinite;
`;

const EffectLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482420;
  overflow: hidden;
  pointer-events: none;
  container-type: size;
`;

// each letter jumps and turns a full circle on its own upright axis as it goes up and comes down, like someone spinning as they jump
const getHopAt = share => (100 - CHOICE_FX.hopSeconds / CHOICE_FX.hopEverySeconds * share).toFixed(1);
const letterHop = keyframes`
  0%, ${getHopAt(100)}% { transform: translate(0, 0) rotateY(0deg) scale(1, 1); }
  ${getHopAt(85)}% { transform: translate(0, 0.04em) rotateY(0deg) scale(1.08, 0.9); }
  ${getHopAt(62)}% { transform: translate(0, -0.38em) rotateY(180deg) scale(0.95, 1.08); }
  ${getHopAt(40)}% { transform: translate(0, -0.1em) rotateY(330deg) scale(1, 1); }
  ${getHopAt(28)}% { transform: translate(0, 0.06em) rotateY(360deg) scale(1.1, 0.9); }
  ${getHopAt(14)}% { transform: translate(0, -0.03em) rotateY(360deg) scale(0.98, 1.02); }
  100% { transform: translate(0, 0) rotateY(360deg) scale(1, 1); }
`;

const HopLetter = styled.span`
  display: inline-block;
  transform-origin: 50% 85%;
  white-space: pre;
  animation: ${letterHop} ${CHOICE_FX.hopEverySeconds}s ease-in-out var(--delay) infinite;
`;

// round its stops, uneven: in from the middle, to the top left, the top right, the bottom right, and round again.
// position and size move together, so the word is the size of where it's going as it gets there, then pops on landing.
const lurch = keyframes`
  0% { transform: translate(0, 0) scale(1); }
  18% { transform: translate(var(--x1), var(--y1)) scale(var(--s1)); }
  20% { transform: translate(var(--x1), var(--y1)) scale(var(--p1)); }
  23%, 30% { transform: translate(var(--x1), var(--y1)) scale(var(--s1)); }
  48% { transform: translate(var(--x2), var(--y2)) scale(var(--s2)); }
  50% { transform: translate(var(--x2), var(--y2)) scale(var(--p2)); }
  53%, 60% { transform: translate(var(--x2), var(--y2)) scale(var(--s2)); }
  78% { transform: translate(var(--x3), var(--y3)) scale(var(--s3)); }
  80% { transform: translate(var(--x3), var(--y3)) scale(var(--p3)); }
  83%, 90% { transform: translate(var(--x3), var(--y3)) scale(var(--s3)); }
  100% { transform: translate(0, 0) scale(1); }
`;

const Lurch = styled.div`
  animation: ${lurch} ${CHOICE_FX.lurchSeconds}s cubic-bezier(0.7, 0, 0.3, 1) ${RECRUIT_LOOK.flyMs}ms infinite;
`;

// fixed once, so the streaks and bubbles don't jump about between renders
const WARP_LINES = Array.from({ length: CHOICE_FX.warpLines }, (_, k) => ({ left: `${(k * 37) % 100}%`, seconds: `${0.45 + ((k * 13) % 7) * 0.08}s`, delay: `${-((k * 29) % 11) * 0.1}s` }));
const BUBBLES = Array.from({ length: CHOICE_FX.bubbles }, (_, k) => ({
  left: `${(k * 41) % 96}%`, size: `${2 + ((k * 7) % 6)}cqw`, seconds: `${3 + ((k * 11) % 5) * 0.6}s`, delay: `${-((k * 17) % 9) * 0.45}s`, sway: `${((k % 5) - 2) * 1.5}cqw`
}));

// 'from': where the pressed button was on the page, so the word starts there
// ('isCardsUp': the unlock cards are showing, at the bottom right: TERMINATED keeps to the upper half, clear of them; the
// whole screen again once they're gone. Jamie, 2026-12-04)
/*
  (Measured once, and drawn again only when its own props change: it was redrawn, and the board measured, on every game
  tick, the page laid out again each time; about a tenth of a phone's time in the scene. Jamie, 2026-12-10, U10)
*/
const ChoiceConfirm = React.memo(({ choice, from, board, isCardsUp = false }) => {
  const [boardBox] = useState(() => board.getBoundingClientRect());
  const fromX = from ? from.left + from.width / 2 - (boardBox.left + boardBox.width / 2) : 0;
  // (Recruited higher, clear of the spotlit body below it: Jamie, playtest 34. Terminated lurches round the screen)
  const wordTop = choice == "recruit" ? 0.34 : 0.5;
  const fromY = from ? from.top + from.height / 2 - (boardBox.top + boardBox.height * wordTop) : 0;
  // as big as it was made, unless the word with its ending would not fit across the screen
  const word = CHOICE_WORDS[choice] + RECRUIT_LOOK[choice].suffix;
  const wordPx = Math.min(RECRUIT_LOOK.wordPx, (boardBox.width * 0.9) / (word.length * RECRUIT_LOOK.letterWidth));
  // TERMINATED grows past its fitted size at its stops: it is sized so even its biggest burst fits across
  const sizePx = choice == "terminate" ? Math.min(wordPx, (boardBox.width * (1 - CHOICE_FX.edgeMargin * 2)) / (word.length * RECRUIT_LOOK.letterWidth * CHOICE_FX.burstPeak)) : wordPx;
  // how far each stop goes: to the edge of the screen, less the word's own size there, so all of it stays readable
  // (the biggest it gets at a stop is with its pop; on the way it is between the two stops' sizes, so it fits there too)
  const lurchSpots = Object.fromEntries(CHOICE_FX.lurchStops.flatMap(({ x, y, scale, pop }, k) => {
    const biggest = scale * Math.max(pop, 1);
    const margin = boardBox.width * CHOICE_FX.edgeMargin;
    const freeX = Math.max((boardBox.width - word.length * RECRUIT_LOOK.letterWidth * sizePx * biggest) / 2 - margin, 0);
    const freeY = Math.max((boardBox.height - sizePx * 1.3 * biggest) / 2 - margin, 0) * (isCardsUp ? 0.5 : 1);
    return [[`--x${k + 1}`, `${x * freeX}px`], [`--y${k + 1}`, `${y * freeY}px`], [`--s${k + 1}`, scale], [`--p${k + 1}`, scale * pop]];
  }));
  const fromScale = from ? Math.min(from.height / (sizePx * 1.6), 1) : 0.3;
  // (with the cards up: the middle of its run moved a quarter of the screen up)
  const upShiftPx = Math.max((boardBox.height - sizePx * 1.3) / 4, 0);
  const letters = (CHOICE_WORDS[choice].toUpperCase() + RECRUIT_LOOK[choice].suffix).split("");
  const base = CHOICE_WORDS[choice].length;
  return (
    <>
      <ChoiceWash style={{ background: RECRUIT_LOOK[choice].wash }} />
      <EffectLayer>
        {choice == "recruit"
          ? WARP_LINES.map(({ left, seconds, delay }, k) => <WarpLine key={k} style={{ left, "--seconds": seconds, "--delay": delay }} />)
          : BUBBLES.map(({ left, size, seconds, delay, sway }, k) => <Bubble key={k} style={{ left, "--size": size, "--seconds": seconds, "--delay": delay, "--sway": sway }} />)}
      </EffectLayer>
      {choice == "terminate" && <GoodNight />}
      <EffectLayer style={{ zIndex: 2147482450 }}>
        <ChoiceWord style={{ top: `${wordTop * 100}%`, fontSize: `${sizePx}px`, "--from-x": `${fromX}px`, "--from-y": `${fromY}px`, "--from-scale": fromScale }}>
          {choice == "recruit" ? letters.map((letter, k) => {
            const hop = <HopLetter key={k} style={{ "--delay": `${RECRUIT_LOOK.flyMs / 1000 + k * CHOICE_FX.hopStagger}s` }}>{letter}</HopLetter>;
            return k < base ? hop : <ChoiceSuffix key={k}>{hop}</ChoiceSuffix>;
          }) : (
            <Lurch style={lurchSpots}><div style={{ transition: "transform 0.6s ease-in-out", transform: isCardsUp ? `translateY(-${upShiftPx}px)` : "none" }}>{CHOICE_WORDS[choice].toUpperCase()}<ChoiceSuffix>{RECRUIT_LOOK[choice].suffix}</ChoiceSuffix></div></Lurch>
          )}
        </ChoiceWord>
      </EffectLayer>
    </>
  );
});
/*
  Terminate's good night (Jamie, playtest 46): from 1.5 s into TERMINATED, everything on the screen fades to black (the
  red, the bubbles, the spotlight, the scene, the team and the one terminated) by the time the unlock cards come (5 s,
  RECRUIT_TIMING.confirmMs); only the word goes on, over the dark. Downbeat, ominous: a dark choice.
*/
const GOOD_NIGHT = { delayMs: 1500, untilMs: 5000 };
const goodNight = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const GoodNight = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482445; /* (over the wash, the bubbles and the spotlit body; under the word) */
  pointer-events: none;
  background: black;
  animation: ${goodNight} ${GOOD_NIGHT.untilMs - GOOD_NIGHT.delayMs}ms ease-in ${GOOD_NIGHT.delayMs}ms both;
`;
const PARTS_CLIMAX_FADE_SECONDS = 2.5;

const getIsEnemyInPlay = (player, piece) => piece.getTeamIndex() != player.getTeamIndex() && !piece.isDead && piece.isOnTiles;

/*
  What the enemy zoom can look toward, each as { key, charLocation, isChasing }: enemies on the board, and
  (GameManager.getCameraThreats) the powers chasing the player and the ghost boss's launched ghosts coming for them
  ('isChasing': these come first), and Kaiju not yet on the board but near.
*/
const getEnemyTargets = (player, gameManager) => [
  ...gameManager.getPieces()
    .filter(piece => getIsEnemyInPlay(player, piece) && !(gameManager.getIsCameraKeptOff && gameManager.getIsCameraKeptOff(player, piece)))
    .map(piece => ({ key: `piece ${piece.pieceIndex}`, charLocation: piece.charLocation })),
  ...(gameManager.getCameraThreats ? gameManager.getCameraThreats(player) : [])
];

const getClosestTarget = (player, targets) => {
  const getDistance = ({ charLocation: { x, y } }) => Math.hypot(x - player.charLocation.x, y - player.charLocation.y);
  return targets.reduce((closest, target) => !closest || getDistance(target) < getDistance(closest) ? target : closest, undefined);
};

// the enemy zoom keeps to one enemy: another must be clearly closer, for a while, before the camera turns to them
const ENEMY_FOCUS = {
  closerBy: 0.3, // the new enemy is this much closer, as a share of the current one's distance
  holdMs: 800 // and stays that way this long
};

// the targets are made fresh each update: one is followed by its key.
// anything chasing the player comes first (Jamie): the camera goes to it at once, and the enemies wait until it is gone.
// (the Peninsula's Kaiju fights: quicker to turn to the nearest Kaiju, in the water or on the land: Jamie, playtest 45)
const KAIJU_FOCUS = { closerBy: 0.12, holdMs: 300 };
const makeEnemyFocus = (focus = ENEMY_FOCUS) => {
  let currentKey;
  let challengerKey;
  let challengerSinceMs = 0;
  return (player, allTargets, nowMs) => {
    const chasing = allTargets.filter(({ isChasing }) => isChasing);
    const targets = chasing.length ? chasing : allTargets;
    const closest = getClosestTarget(player, targets);
    const current = targets.find(({ key }) => key == currentKey);
    if (!current || !closest) {
      currentKey = closest && closest.key;
      challengerKey = undefined;
      return closest;
    }
    const getDistance = ({ charLocation: { x, y } }) => Math.hypot(x - player.charLocation.x, y - player.charLocation.y);
    const isClearlyCloser = closest.key != current.key && getDistance(closest) < getDistance(current) * (1 - focus.closerBy);
    if (!isClearlyCloser) {
      challengerKey = undefined;
    } else if (closest.key != challengerKey) {
      challengerKey = closest.key;
      challengerSinceMs = nowMs;
    } else if (nowMs - challengerSinceMs >= focus.holdMs) {
      currentKey = closest.key;
      challengerKey = undefined;
      return closest;
    }
    return current;
  };
};


// (a Kaiju's roar: once it's this many tiles inside the camera's view, the first time. Jamie, playtest 46)
const KAIJU_ROAR = { tilesIn: 2 };
// (the teleport nova, a ring and sparks where a teleport lands, is gone: Jamie, playtest 50)

// the Agent's ray: a flickering beam from him to each of the team
const rayFlicker = keyframes`
  0%, 100% { opacity: 0.95; }
  30% { opacity: 0.55; }
  60% { opacity: 1; }
`;

const RayBeams = styled.svg`
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2147481000;
  overflow: visible;
  pointer-events: none;
  animation: ${rayFlicker} 0.18s steps(2) infinite;
`;

const MOVEMENT_KEYS = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"];

// (the touch layout's, Utils/device: a phone or tablet, or one forced in dev. Jamie, 2026-11-28; was any coarse pointer)
const getIsTouchScreen = () => getIsTouchLayout();

// 'isCurtained': the credits are over the screen: nothing of the game's own shows over them (Jamie, playtest 21)
// 'viewHexes': seen this many hexes across, following the player (the class battle's: Jamie, playtest 26); 'kaijuFade':
// { from, to } in tiles from the player: Kaiju farther than 'to' are unseen, nearer than 'from' whole
const VIEW_LIFT_ROWS = 0.7;
/*
  A walking scene's zoom, filling the screen (Jamie, 2026-11-25; layout phase 2): from today's screen shape (the design
  box's), so a wider screen shows more of the scene at today's size. Only where the scene isn't wide enough to fill the
  wider screen does it zoom in, so there's never empty space past its edge. (It was the whole screen's width: a wider
  screen zoomed in.)
*/
const getCoverZoom = ({ viewWidth, viewHeight }, world) => {
  const designWidth = Math.min(viewWidth, viewHeight * SCREEN_DESIGN.aspect);
  return Math.max(designWidth / world.width, viewHeight / world.height, viewWidth / world.width);
};

/*
  The canvases draw themselves, on the game's own ticks (they subscribe to the board): the board's redraw each tick only
  needs to reach them when their props change (board layers, 2026-12-10).
*/
const SteadyTileCanvas = React.memo(TileCanvas);
const SteadyWakeCanvas = React.memo(WakeCanvas);

// 'isPreview': the class battle's board (Jamie, playtest 29): no health bars, no status icons, no off-screen markers
const WATER_REACH_PX = 4000;
export const GameBoard = ({ minTouchTilePx = undefined, isFixedTouchCamera = false, isPreview = false, viewHexes = undefined, kaijuFade = undefined, isCurtained = false, controlMarker = "outline", speakingLineLength = 0, isSwirling = false, speakingPieceIndex = undefined, choiceFromRef = undefined, isWindowOpen = true, isPaused, gameManager, level, activePhases, isWholeScene, playWindow, isShowingWindowSize, isEditingTiles, isMouseLook, isEnemyZoom, isSlowMotion, isTeamColors, speech, recruitScene, recruitChoice, onChooseRecruit, onHotspot, isCardsUp = false }) => {
  // redraws the pieces when the game updates. the tiles draw themselves.
  useSyncExternalStore(gameManager.subscribeToBoard, gameManager.getBoardRevision);
  // "Train incoming!"'s size and wrap, and its preview, from the Notices tool (Jamie, live-site playtest, 5)
  const trainLook = useNoticeLook("train", getIsTouchLayout());
  const noticePreview = useNoticePreview("train");
  const trainPreview = isPreview ? undefined : noticePreview;
  const pieces = gameManager.getPieces();
  /*
    (phones, phase 4b: Jamie's 2026-12-15 playthrough) the big sheets this scene draws, held decoded; the rest let go
    (assetLoader holdSceneSheets). Everyone on the board, the people standing in the scene, the fallen; a Kaiju's fire
    sheet with its own. Kept up to date as the board changes (a recruit turned Kaiju, someone joining)
  */
  const sceneSheetKey = isPreview ? "" : [...new Set([...pieces, ...(gameManager.extras || []), ...(gameManager.followers || []), ...gameManager.getDeathPieces()]
    .flatMap(piece => piece && piece.spriteSheetSrc ? [piece.spriteSheetSrc, ...(piece.spriteSheetSrc.includes("kaiju_sprite") ? [KAIJU_FIRE_SHEET] : [])] : []))]
    .sort().join("|");
  useEffect(() => { if (sceneSheetKey) holdSceneSheets(sceneSheetKey.split("|")); }, [sceneSheetKey]);
  // Sewer 2's climax, the parts' blinding light: the tiles and the people fade back into it (Jamie)

  const boardRef = useRef(null);
  const ownChoiceFrom = useRef(undefined); // where the pressed Recruit or Terminate button was
  const choiceFrom = choiceFromRef || ownChoiceFrom; // with the log, the buttons are on it, and the game says where
  const chooseRecruit = (choice, buttonBox) => {
    if (recruitChoice) return;
    choiceFrom.current = buttonBox;
    onChooseRecruit(choice);
  };
  const worldRef = useRef(null);
  const rightWorldRef = useRef(null); // the right half of a split screen
  const mouseAim = useRef({ x: 0, y: 0 }); // where the mouse is in the view: -1 to 1, with 0 in the middle
  const [frame, setFrame] = useState({ width: 1, height: 1 });
  const isFrameMeasured = frame.width > 1;
  const { grid, world, contentOffset, pieceScale } = level;
  const getWorldLocation = ({ x, y }) => ({ x: x + contentOffset.x, y: y + contentOffset.y });

  useLayoutEffect(() => {
    const gameFrame = boardRef.current.closest("[data-game-frame]");
    const measure = () => setFrame({ width: gameFrame.clientWidth, height: gameFrame.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(gameFrame);
    return () => observer.disconnect();
  }, []);

  // the cameras work from the frame, which holds still while the window opens for a wide shot
  const worldSizes = { worldWidth: world.width, worldHeight: world.height };
  const windowWidth = frame.width * (playWindow.right - playWindow.left);
  const windowHeight = frame.height * (playWindow.bottom - playWindow.top);

  const closeCamera = useMemo(() => {
    const sizes = { ...worldSizes, viewWidth: windowWidth, viewHeight: windowHeight };
    // (a touch screen's fights: one fixed zoom, the player in the middle: TOUCH_BATTLE_CAMERA. Jamie, playtest 44)
    // (Jamie, M38: now the desktop's camera, eased for touch; the fixed one only when chosen in the tuning bar)
    const isFixed = isFixedTouchCamera && getIsTouchScreen() && !viewHexes && !isWholeScene && !level.isWalkingLevel;
    if (isFixed && windowHeight > 0) {
      // (the Peninsula's fights: the map walks' zoom, on the same ground: people as big as there. Jamie, mobile playtest 2,
      // M34: IMG_9499 "a good zoom for them on mobile"; the fights were further out, about 24 tile rows down the screen
      // to the walk's 18)
      const isPeninsulaFight = level.world.width == PENINSULA.world.width && level.world.height == PENINSULA.world.height;
      const zoom = isPeninsulaFight
        ? getCloseZoom({ ...worldSizes, viewWidth: frame.width, viewHeight: frame.height, hexWidthPx: getHexRadius(grid) * 2, cameraZoom: level.cameraZoom, isTouch: true, minTouchTilePx })
        : windowHeight / (2 * TOUCH_BATTLE_CAMERA.tilesToEdge * grid.rowStep * grid.scale);
      const cover = Math.max(windowWidth / world.width, windowHeight / world.height); // (no further out than the level fills the view)
      return new Camera({ ...sizes, isTouch: true, isFixed: true, zoom: Math.max(zoom, cover) });
    }
    return new Camera({
      ...sizes,
      isTouch: getIsTouchScreen() && !viewHexes, // (CAMERA.touch: not the class battle's steadicam)
      // zoomed for the whole frame: a smaller window shows less of the level, with tiles at the same size
      zoom: viewHexes ? sizes.viewWidth / (viewHexes * grid.colStep * grid.scale) : isWholeScene ? getFitZoom(sizes) : getCloseZoom({
        ...worldSizes,
        viewWidth: frame.width,
        viewHeight: frame.height,
        hexWidthPx: getHexRadius(grid) * 2,
        cameraZoom: level.cameraZoom,
        isTouch: getIsTouchScreen(),
        minTouchTilePx // (each screen size's own: touchTuning.js)
      })
    });
  }, [level, frame, isWholeScene, playWindow, viewHexes, minTouchTilePx, isFixedTouchCamera]);
  // what the play camera shows round the player, in tiles to the nearer edge: the allies' leash at its widest
  // (GameManager's ALLY_LEASH. Jamie, 2026-11-25)
  useEffect(() => {
    if (!gameManager || !gameManager.setViewTileRadius || !closeCamera.zoom) return;
    const across = windowWidth / closeCamera.zoom / 2 / (grid.colStep * grid.scale);
    const down = windowHeight / closeCamera.zoom / 2 / (grid.colStep * grid.scale); // (the leash counts in column widths)
    gameManager.setViewTileRadius(Math.min(across, down));
  }, [gameManager, closeCamera]);

  // the window opens up to the whole frame for wide shots, unless the monitor always stays: then every shot is framed inside it
  const shotView = isWindowOpen ? { viewWidth: frame.width, viewHeight: frame.height } : { viewWidth: windowWidth, viewHeight: windowHeight };

  const wideCamera = useMemo(() => {
    const sizes = { ...worldSizes, ...shotView };
    const camera = new Camera({ ...sizes, zoom: getFitZoom(sizes) });
    camera.centerOn({ x: world.width / 2, y: world.height / 2 });
    return camera;
  }, [level, frame, isWindowOpen, playWindow]);

  // in the monitor, a walking scene fills the screen and follows the player: seen whole, a wide scene is a thin strip.
  // its first shot (and any wide shot) still shows the whole scene.
  const coverCamera = useMemo(() => {
    const sizes = { ...worldSizes, ...shotView };
    return new Camera({ ...sizes, zoom: getCoverZoom(shotView, world) });
  }, [level, frame, isWindowOpen, playWindow]);
  const getIsCoverScene = () => level.isWalkingLevel && !level.isMapWalk && !isWindowOpen && !gameManager.getIsWideShot();

  // walking scenes are made to be seen whole, unless the monitor always stays
  const getIsWholeLevelInView = () => (level.isWalkingLevel && !level.isMapWalk && isWindowOpen) || gameManager.getIsWideShot();
  const isWideShot = getIsWholeLevelInView();
  const camera = isWideShot ? wideCamera : closeCamera;

  // the camera for a cutscene's shot: it looks at a spot, and can lean with the mouse
  const fullFrameSizes = { worldWidth: world.width, worldHeight: world.height, ...shotView };
  // with words on screen, the shot looks between the spot and the balloon, and pulls out until both fit
  const speechRef = useRef(speech);
  speechRef.current = speech; // the camera's loop is set up once, and reads the words from here
  const getShotFraming = ({ point, zoomScale, isCover, isPeninsulaSized = false, isPlayZoom = false, isPlayZoomOnTouch = false, box: fitBox = undefined }) => {
    // 'isPlayZoom': the zoom the fight is played at (the portal walk's pan between its two ends)
    // 'isPlayZoomOnTouch': the same, on a touch screen only (the first fight's arrival: on a phone the play camera sits closer
    // than the scene's own zoom, so the arrival looked further out than the fight. Jamie, mobile playtest 7, M99)
    if (isPlayZoom || (isPlayZoomOnTouch && getIsTouchScreen())) return { zoom: closeCamera.zoom, center: point };
    // 'box': a shot that fits a box (the Lab trap's chase on a touch screen: the player, the teammate and the exit), no
    // closer than play
    if (fitBox) {
      const boxZoom = Math.min(shotView.viewWidth / Math.max(fitBox.right - fitBox.left, 1), shotView.viewHeight / Math.max(fitBox.bottom - fitBox.top, 1));
      return { zoom: Math.min(boxZoom, closeCamera.zoom), center: { x: (fitBox.left + fitBox.right) / 2, y: (fitBox.top + fitBox.bottom) / 2 } };
    }
    // 'isPeninsulaSized': the zoom that makes people as big on screen as this shot would at the Peninsula
    const fitZoom = isPeninsulaSized
      ? getFitZoom({ ...shotView, worldWidth: PENINSULA.world.width, worldHeight: PENINSULA.world.height }) * PENINSULA.pieceScale / level.pieceScale
      : getFitZoom(fullFrameSizes);
    const coverZoom = getCoverZoom(shotView, world);
    let zoom = (isCover ? coverZoom : fitZoom) * zoomScale;
    const speech = speechRef.current;
    // a shot on two people (the ghost boss's scream) has no words of its own to make room for
    if (!point) return { zoom, center: undefined };
    if (!speech || speech.isLogged) return { zoom, center: point }; // words in the log take no room in the shot
    const box = getSpeechScreenBox(speech, SpeechBubbleScale);
    const usedWidth = shotView.viewWidth * (1 - SHOT_FIT.margin * 2);
    const usedHeight = shotView.viewHeight * (1 - SHOT_FIT.margin * 2);
    let center = point;
    for (let step = 0; step < SHOT_FIT.maxSteps; step += 1) {
      const left = Math.min(point.x, speech.x + box.left / zoom);
      const right = Math.max(point.x, speech.x + box.right / zoom);
      const top = Math.min(point.y, speech.y + box.top / zoom);
      const bottom = Math.max(point.y + SHOT_FIT.feetRoomPx, speech.y + box.bottom / zoom);
      center = { x: (left + right) / 2, y: (top + bottom) / 2 };
      const isFitting = (right - left) * zoom <= usedWidth && (bottom - top) * zoom <= usedHeight;
      if (isFitting || zoom <= fitZoom) break;
      zoom = Math.max(zoom * SHOT_FIT.zoomStep, fitZoom);
    }
    return { zoom, center };
  };

  const SHOT_KEEP_MARGIN = 0.15; // (a 'keepInView' spot: this share of the view's width in from its side)
  const getShotCamera = shot => {
    const { zoom, center } = getShotFraming(shot);
    const shotCamera = new Camera({ ...fullFrameSizes, zoom });
    const lean = shot.isFollowingMouse ? shotView.viewWidth / shotCamera.zoom * RECRUIT_LOOK_LEAN : 0;
    let x = center.x + mouseAim.current.x * lean;
    // 'keepInView': a spot kept inside the shot, a margin in from its sides (the Street's Agent, as the look-about pans
    // away from him: he was cut in half by the left edge. Jamie, 2026-12-10)
    if (shot.keepInView) {
      const viewWidth = shotView.viewWidth / shotCamera.zoom;
      const margin = viewWidth * SHOT_KEEP_MARGIN;
      x = Math.min(Math.max(x, shot.keepInView.x - viewWidth / 2 + margin), shot.keepInView.x + viewWidth / 2 - margin);
    }
    shotCamera.centerOn({ x, y: center.y + mouseAim.current.y * lean });
    return shotCamera;
  };

  /*
    A shot on two people ('pair'): one shot on both if they fit at its zoom, or the view split down the middle,
    one of them in each half. 'isSeam': they are now side by side, and the halves show the two sides of one shot,
    so the bar can go and nothing moves. returns { single } or { left, right }.
  */
  const wasPairSplit = useRef(false);
  const getPairCameras = shot => {
    const [a, b] = shot.pair;
    const { zoom } = getShotFraming({ point: a, zoomScale: shot.zoomScale, isPeninsulaSized: shot.isPeninsulaSized });
    const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const isFitting = Math.abs(b.x - a.x) * zoom <= shotView.viewWidth * (1 - SHOT_FIT.margin * 2) && Math.abs(b.y - a.y) * zoom <= shotView.viewHeight * (1 - SHOT_FIT.margin * 2);
    const isSplit = shot.isSeam ? wasPairSplit.current : !isFitting;
    if (!shot.isSeam) wasPairSplit.current = isSplit;
    if (!isSplit) {
      const single = new Camera({ ...fullFrameSizes, zoom });
      single.centerOn(middle);
      return { single };
    }
    const half = { ...fullFrameSizes, viewWidth: shotView.viewWidth / 2, zoom };
    const left = new Camera(half);
    const right = new Camera(half);
    const quarter = shotView.viewWidth / 4 / zoom;
    left.centerOn(shot.isSeam ? { x: middle.x - quarter, y: middle.y } : a);
    right.centerOn(shot.isSeam ? { x: middle.x + quarter, y: middle.y } : b);
    return { left, right };
  };

  /*
    Every fight on a phone or tablet, not the walking scenes (the Subway's first, Jamie, 2026-12-10, U8; all, live-site playtest 9): every 300 ms, the walkable tiles that are under the
    touch HUD's stick or power buttons on the screen now (TOUCH_HUD_COVER, each device's own), handed to the game, which
    keeps its NPCs out of them. Measured on the screen, so whatever the camera does, it's where the HUD really is.
  */
  useEffect(() => {
    if (isPreview || !getIsTouchLayout() || !gameManager.getIsHudCornerLevel || !gameManager.getIsHudCornerLevel()) return;
    const board = gameManager.gameBoardManager;
    const measure = () => {
      const world = worldRef.current;
      if (!world || !world.offsetWidth) return;
      const box = world.getBoundingClientRect();
      const scale = box.width / world.offsetWidth;
      const { innerWidth: width, innerHeight: height } = window;
      const rects = TOUCH_HUD_COVER.rects;
      const keys = new Set();
      board.walkableTiles.forEach(tile => {
        const spot = getWorldLocation(board.getCharXAndYFromTileIndex(tile));
        const x = (box.left + spot.x * scale) / width;
        const y = (box.top + spot.y * scale) / height;
        if (rects.some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) keys.add(tile.i * 65536 + tile.j);
      });
      if (import.meta.env.DEV) window.__hudCover = { rects, keys: [...keys] }; // (dev only: scripted browser checks)
      gameManager.setHudCoverKeys(keys);
    };
    measure();
    const timer = setInterval(measure, 300);
    return () => { clearInterval(timer); gameManager.setHudCoverKeys(undefined); };
  }, [gameManager, level, isPreview]);

  useEffect(() => {
    let wasWideShot = getIsWholeLevelInView();
    let lastShot = undefined;
    let pullEndMs = 0;
    let pullMs = WIDE_SHOT.pullMs;
    let pullEase = "ease-in-out";
    let isCutting = false; // the camera is already there when the shot starts
    const pickEnemy = makeEnemyFocus(level.kaijuEntry ? KAIJU_FOCUS : ENEMY_FOCUS);
    let leftPanShare = 0; // the walking scene's pan to its left edge (level.coverPanLeftX), eased in and out
    let rightPanShare = 0; // the same to its right edge (level.coverPanRightX)
    let talkShare = 0; // the walking scene's look along a talk (getTalkLookSpot), eased in and out
    let lastTalkSpot;
    /*
      The phone's smooth follow (Jamie, mobile playtest 2, M26: the camera lurched, stopping and starting). The game moves
      the camera only on its ticks (about 9 a second), and each restarted the World's 200 ms glide, so the pan's speed
      jumped. On touch, the camera's spot is a target instead, and the view eases toward it every frame
      (TOUCH_FOLLOW.tauMs). Cutscene shots and the wide shot keep their own glides.
    */
    const isSmoothed = getIsTouchScreen() && !viewHexes;
    const smooth = { shown: undefined, target: undefined, frame: undefined, lastMs: undefined, glide: undefined };
    const writeShown = () => {
      const { x, y, zoom } = smooth.shown;
      worldRef.current.style.transform = `scale(${zoom}) translate(${-x}px, ${-y}px)`;
    };
    const stepSmooth = (nowMs) => {
      smooth.frame = undefined;
      if (!smooth.target || !smooth.shown || !worldRef.current) return;
      const ms = Math.min(smooth.lastMs === undefined ? 16 : nowMs - smooth.lastMs, 50);
      smooth.lastMs = nowMs;
      const share = 1 - Math.exp(-ms / TOUCH_FOLLOW.tauMs);
      const { shown, target, glide } = smooth;
      if (glide) {
        // (a slow glide back, eased in and out, toward where the camera would be now: a glance back to the speaker)
        const t = Math.min((nowMs - glide.startMs) / glide.ms, 1);
        const eased = t * t * (3 - 2 * t);
        ["x", "y", "zoom"].forEach(key => { shown[key] = glide.from[key] + (target[key] - glide.from[key]) * eased; });
        if (t >= 1) smooth.glide = undefined;
      } else {
        shown.x += (target.x - shown.x) * share;
        shown.y += (target.y - shown.y) * share;
        shown.zoom += (target.zoom - shown.zoom) * share;
      }
      const isThere = !smooth.glide && Math.abs(target.x - shown.x) < 0.05 && Math.abs(target.y - shown.y) < 0.05 && Math.abs(target.zoom - shown.zoom) < 0.0005;
      if (isThere) Object.assign(shown, target);
      writeShown();
      if (!isThere) smooth.frame = requestAnimationFrame(stepSmooth);
      else smooth.lastMs = undefined;
    };
    // (the camera's spot, eased toward; 'isSnap': straight there, as after a cut)
    const followSmoothly = (camera, isSnap = false) => {
      smooth.target = { x: camera.x, y: camera.y, zoom: camera.zoom };
      worldRef.current.style.transition = "none";
      if (!smooth.shown || isSnap) {
        smooth.shown = { ...smooth.target };
        writeShown();
        return;
      }
      if (smooth.frame === undefined) smooth.frame = requestAnimationFrame(stepSmooth);
    };
    // (a shot or the wide view took over: the next follow starts from where that left the view)
    const leaveSmooth = (camera) => {
      if (smooth.frame !== undefined) cancelAnimationFrame(smooth.frame);
      smooth.frame = undefined;
      smooth.lastMs = undefined;
      smooth.shown = camera ? { x: camera.x, y: camera.y, zoom: camera.zoom } : undefined;
    };
    const moveCamera = () => {
      const player = gameManager.getFocusPiece();
      if (!player || !worldRef.current) return;
      const shot = gameManager.getCameraShot();
      const isWide = getIsWholeLevelInView();
      const nowMs = performance.now();
      if (isWide != wasWideShot || shot != lastShot) {
        if (lastShot && !shot) closeCamera.centerOn(getWorldLocation(player.charLocation));
        // a shot with 'returnMs' ends (the Street's look-about, on a touch screen): from where the view is now, even part
        // way through the pan out, a slow glide back, not the follow's quick catch-up (it read as a cut: Jamie, 2026-12-10)
        if (lastShot && !shot && lastShot.returnMs && isSmoothed && worldRef.current) {
          const matrix = new DOMMatrixReadOnly(getComputedStyle(worldRef.current).transform);
          if (matrix.a > 0) {
            smooth.shown = { zoom: matrix.a, x: -matrix.e / matrix.a, y: -matrix.f / matrix.a };
            smooth.glide = { from: { ...smooth.shown }, startMs: nowMs, ms: lastShot.returnMs };
          }
        }
        wasWideShot = isWide;
        lastShot = shot;
        pullMs = shot && shot.panMs || WIDE_SHOT.pullMs;
        pullEase = shot && shot.ease || "ease-in-out";
        pullEndMs = shot && shot.isCut ? 0 : nowMs + pullMs;
        isCutting = !!shot && !!shot.isCut;
      }
      const isFollowingMouse = !!shot && shot.isFollowingMouse && nowMs >= pullEndMs;
      worldRef.current.style.transition = isCutting ? "none" : isFollowingMouse ? `transform ${CAMERA.panTransitionMs}ms linear` : nowMs < pullEndMs ? `transform ${pullMs}ms ${pullEase}` : "";
      isCutting = false;
      if (shot && shot.pair) {
        leaveSmooth();
        const { single, left, right } = getPairCameras(shot);
        worldRef.current.style.transform = (single || left).getTransform();
        if (right && rightWorldRef.current) rightWorldRef.current.style.transform = right.getTransform();
        return;
      }
      if (shot && !shot.isWide) {
        const shotCamera = getShotCamera(shot);
        // ('isLive': a shot that moves with play, eased as the touch screen's follow is, not a pan to a still spot)
        if (shot.isLive && isSmoothed) {
          followSmoothly(shotCamera);
          return;
        }
        leaveSmooth(shotCamera);
        worldRef.current.style.transform = shotCamera.getTransform();
        return;
      }
      if (getIsCoverScene()) {
        // the view slides across the scene as the player does: at its left edge, the scene's left edge shows, and so on,
        // so whatever is at the sides (the Lab's tanks and their labels) comes into view as the player heads that way
        const viewWidth = shotView.viewWidth / coverCamera.zoom;
        const viewHeight = shotView.viewHeight / coverCamera.zoom;
        const { x, y } = getWorldLocation(player.charLocation);
        const across = (value, size, view) => view / 2 + Math.min(Math.max(value / size, 0), 1) * (size - view);
        let center = { x: across(x, world.width, viewWidth), y: across(y, world.height, viewHeight) };
        // nearing something to use (a hotspot and its label, or the open way out), the view leans toward it:
        // it looks between the two, with both on screen where they fit
        const tileRowPx = grid.rowStep * grid.scale;
        const sights = getCoverSights(level, gameManager.getActivePhases()).map(getWorldLocation);
        const nearest = sights.map(spot => ({ spot, distance: Math.hypot(spot.x - x, spot.y - y) })).sort((a, b) => a.distance - b.distance)[0];
        const nearPx = COVER_LOOK.nearRows * tileRowPx;
        if (nearest && nearest.distance < nearPx) {
          const weight = Math.min((nearPx - nearest.distance) / (nearPx * (1 - COVER_LOOK.fullShare)), 1);
          const { spot } = nearest;
          const fit = (value, a, b, view, margin) => {
            const low = Math.max(a, b) - view / 2 + margin;
            const high = Math.min(a, b) + view / 2 - margin;
            return low <= high ? Math.min(Math.max(value, low), high) : value;
          };
          const between = {
            x: fit((x + spot.x) / 2, x, spot.x, viewWidth, viewWidth * COVER_LOOK.margin + COVER_LOOK.labelHalfWidthPx),
            y: fit((y + spot.y) / 2, y - tileRowPx * 2, spot.y, viewHeight, viewHeight * COVER_LOOK.margin)
          };
          center = { x: center.x + (between.x - center.x) * weight, y: center.y + (between.y - center.y) * weight };
        }
        // a talk the camera looks along (the Agent's nervous answer: Jamie, 2026-11-24): the middle between the player
        // and the speaker, across, kept as the player moves; no edge pans meanwhile
        const talkSpot = gameManager.getTalkLookSpot && gameManager.getTalkLookSpot();
        if (talkSpot) lastTalkSpot = talkSpot;
        talkShare = Math.min(Math.max(talkShare + (talkSpot ? 1 : -1) * COVER_LOOK.edgePanStep, 0), 1);
        if (talkShare > 0 && lastTalkSpot) {
          const spot = getWorldLocation(lastTalkSpot);
          const eased = talkShare * talkShare * (3 - 2 * talkShare);
          center = { ...center, x: center.x + ((x + spot.x) / 2 - center.x) * eased };
        }
        // past a level's 'coverPanLeftX', the view goes all the way to the scene's left edge (Jamie: the Lab's
        // "Change powers" label in view before the player has walked all the way over)
        if (level.coverPanLeftX !== undefined) {
          const isLeft = !talkSpot && x <= level.coverPanLeftX;
          leftPanShare = Math.min(Math.max(leftPanShare + (isLeft ? 1 : -1) * COVER_LOOK.edgePanStep, 0), 1);
          const eased = leftPanShare * leftPanShare * (3 - 2 * leftPanShare);
          center = { ...center, x: center.x + (viewWidth / 2 - center.x) * eased };
        }
        // and to the right edge past 'coverPanRightX' (Jamie, playtest 18: the Lab's "Choose color" label whole)
        if (level.coverPanRightX !== undefined) {
          const isRight = !talkSpot && x >= level.coverPanRightX;
          rightPanShare = Math.min(Math.max(rightPanShare + (isRight ? 1 : -1) * COVER_LOOK.edgePanStep, 0), 1);
          const eased = rightPanShare * rightPanShare * (3 - 2 * rightPanShare);
          center = { ...center, x: center.x + (world.width - viewWidth / 2 - center.x) * eased };
        }
        const keepIn = (value, size, view) => view >= size ? size / 2 : Math.min(Math.max(value, view / 2), size - view / 2);
        coverCamera.centerOn({ x: keepIn(center.x, world.width, viewWidth), y: keepIn(center.y, world.height, viewHeight) });
        if (isSmoothed) followSmoothly(coverCamera);
        else worldRef.current.style.transform = coverCamera.getTransform();
        return;
      }
      if (!isWide) {
        // the keys are in charge when the mouse's hover is hidden
        const isLooking = isMouseLook && !!gameManager.getHoveredTileIndex();
        // (a portal's or a stairway's end within 5 tiles first: the camera shows it with the player, so it can be
        // walked into. Jamie, 2026-11-24)
        const way = isEnemyZoom && gameManager.getCameraWay ? gameManager.getCameraWay(player) : undefined;
        const closestEnemy = way || (isEnemyZoom ? pickEnemy(player, getEnemyTargets(player, gameManager), nowMs) : undefined);
        // (the class battle's view, about the avatar's middle rather than its feet: its head was cut off). A steadicam
        // locked on it: dead center every frame, no easing, no leaning (Jamie, playtest 27)
        const lookAt = getWorldLocation(player.charLocation);
        if (viewHexes) {
          // on the middle of its sprite as drawn (a piece hangs down and right of its spot: it sat off center)
          const element = worldRef.current.querySelector(`[data-piece-index="${player.pieceIndex}"]`);
          const middle = element
            ? getWorldLocation({ x: player.charLocation.x + 3.5 + (element.offsetWidth * pieceScale) / 2, y: player.charLocation.y + (element.offsetHeight * pieceScale) / 2 })
            : { ...lookAt, y: lookAt.y - VIEW_LIFT_ROWS * grid.rowStep * grid.scale };
          closeCamera.centerOn(middle);
          // ("none": an empty value fell back to the World's own transform transition, so the camera eased after the
          // avatar, off center, and slid in from the top left at first: Jamie, playtest 28)
          worldRef.current.style.transition = "none";
          worldRef.current.style.transform = closeCamera.getTransform();
          return;
        }
        closeCamera.lookToward(
          lookAt,
          isLooking ? mouseAim.current : { x: 0, y: 0 },
          closestEnemy ? getWorldLocation(closestEnemy.charLocation) : undefined,
          !!closestEnemy && !!closestEnemy.isTense && (closestEnemy.tenseZoom || true), // a sea creature after the player: in tighter and quicker (a ghost: a little: 'tenseZoom')
          gameManager.getPlayZoomShare ? gameManager.getPlayZoomShare() : 1,
          !!way && closestEnemy == way, // (a way across: as close as for a sea creature: Jamie, playtest 39)
          // the teammate and the recruits, kept in the shot as best it can (Jamie, playtest 43)
          gameManager.getPieces()
            .filter(piece => piece != player && !piece.isDead && piece.isOnTiles && piece.isVisible !== false && piece.getTeamIndex() == player.getTeamIndex() && !piece.kaijuBody && piece.charLocation)
            .map(piece => getWorldLocation(piece.charLocation))
        );
      }
      // a Kaiju roars the first time it's on the screen, 2 tiles into the shot (Jamie, playtest 46)
      if (gameManager.onKaijuSeen) {
        const camera = isWide ? wideCamera : closeCamera;
        const inset = KAIJU_ROAR.tilesIn * grid.colStep * grid.scale;
        gameManager.getPieces().forEach(piece => {
          if (piece.avatar != "kaiju" || piece.hasRoared || piece.isDead || piece.isVisible === false || !piece.charLocation) return;
          const { x, y } = getWorldLocation(piece.charLocation);
          if (x > camera.x + inset && x < camera.x + camera.viewWidth - inset && y > camera.y + inset && y < camera.y + camera.viewHeight - inset) gameManager.onKaijuSeen(piece);
        });
      }
      if (isSmoothed && !isWide) followSmoothly(closeCamera);
      else {
        if (isWide) leaveSmooth(wideCamera);
        worldRef.current.style.transform = (isWide ? wideCamera : closeCamera).getTransform();
      }
    };
    closeCamera.centerOn(getWorldLocation(gameManager.getFocusPiece().charLocation));
    coverCamera.centerOn(getWorldLocation(gameManager.getFocusPiece().charLocation));
    moveCamera();
    const unsubscribe = gameManager.subscribeToBoard(moveCamera);
    return () => {
      unsubscribe();
      if (smooth.frame !== undefined) cancelAnimationFrame(smooth.frame);
    };
  }, [gameManager, closeCamera, wideCamera, coverCamera, isMouseLook, isEnemyZoom]);

  // everything animated plays in slow motion once the match is won
  // once a fight is over, the game eases into slow motion: the animations follow its speed
  const slowRate = isSlowMotion ? "outcome" : gameManager.isChaseSlowed ? (gameManager.chaseSlowFactor || CUTSCENE.chaseSlowSpeed) : undefined;
  useEffect(() => {
    if (!slowRate) return;
    const getRate = () => slowRate == "outcome" ? gameManager.getTimeScale() : slowRate;
    // transitions are left alone: the camera's pull and the bodies' easing between ticks already run on game time
    const getIsTransition = animation => typeof CSSTransition != "undefined" && animation instanceof CSSTransition;
    const setRate = rate => worldRef.current && worldRef.current.getAnimations({ subtree: true }).forEach(animation => {
      // (only those not at it already: setting it each time, unchanged, had the page restyle 10 times a second. U10)
      if (!getIsTransition(animation) && Math.abs(animation.playbackRate - rate) > 0.001) animation.playbackRate = rate;
    });
    const interval = setInterval(() => setRate(getRate()), 100);
    setRate(getRate());
    return () => {
      clearInterval(interval);
      setRate(1);
    };
  }, [slowRate]);

  const focusPiece = pieces.length ? gameManager.getFocusPiece() : undefined;
  // a battleground already won has no glow on the map, so its caret's icon has none either
  // (co-op's guest: the places not open to them are grey: Jamie)
  // (no caret for a site greyed out on the map: won with nothing left there, or not open to co-op's guest. Jamie, 2026-12-04)
  const siteTargets = (level.sites || []).filter(site => !site.isIdle && !(gameManager.isCoopGuest && getIsSiteLocked(site, gameManager.coopWaitShown))).map(site => ({ key: `${site.spot.x} ${site.spot.y}`, color: site.color, charLocation: site.spot, icon: site.icon, isGlowing: !site.visitLevelId, isLocked: !!gameManager.isCoopGuest && getIsSiteLocked(site, gameManager.coopWaitShown) }));
  // in a walking scene that fills the monitor, a caret points the way out once it is open (Sewer 1's "Deeper")
  const isCoverScene = getIsCoverScene();
  const caretCamera = isCoverScene ? coverCamera : closeCamera;
  const exitTargets = level.exit && activePhases.includes(EXIT_OPEN_PHASE) ? [{ key: "exit", color: "white", charLocation: level.exit.spot }] : [];
  const tilePx = grid.rowStep * grid.scale;
  const isTouchCarets = getIsTouchScreen();
  const getSizedCaret = caret => caret && isTouchCarets ? { ...caret, size: windowHeight * CARET_INFO.touchCaretSize } : caret;
  const caretTargets = (isWideShot || !focusPiece ? [] : (isCoverScene ? exitTargets : [
    ...pieces
      .filter(p => p.getTeamIndex() != focusPiece.getTeamIndex() && !p.isDead)
      .map(p => ({ key: p.pieceIndex, color: p.color, charLocation: p.charLocation, piece: p })),
    ...siteTargets
  ]))
    .map(target => ({
      ...target,
      caret: getSizedCaret(caretCamera.getEdgeCaret(getWorldLocation(target.charLocation), getWorldLocation(focusPiece.charLocation), tilePx)),
      tiles: Math.hypot(target.charLocation.x - focusPiece.charLocation.x, target.charLocation.y - focusPiece.charLocation.y) / tilePx
    }));
  // a badge for an enemy off the screen: when no other is on the board in view, or when it comes in close.
  // at most two, the closest.
  // the Subway's signal lights, flashing: shown in panels when neither is in shot
  const signalLights = (level.sceneElements || []).filter(({ phase }) => phase == TRAIN_LOOK.phase);
  const isTrainWarning = activePhases.includes(TRAIN_LOOK.phase);
  // the cutouts of the lights only while a train is coming, not after one has gone (the lights still flash then)
  const isLightsOutOfShot = activePhases.includes(TRAIN_LOOK.warningPhase) && !isWideShot && !!focusPiece && signalLights.length > 0 && signalLights.every(({ x, y, width, height }) =>
    !!caretCamera.getEdgeCaret(getWorldLocation({ x: x + width / 2, y: y + height / 2 }), getWorldLocation(focusPiece.charLocation), tilePx));
  // (touch: over the HUD's controls, never taking a tap: CrtPower's TouchNoticeLayer. Jamie, 2026-12-16)
  const onTouchNoticeLayer = node => getIsTouchLayout() ? createPortal(node, getNoticeLayer(true)) : node;
  const trainWarning = (isTrainWarning || !!trainPreview) && ( // (the /notices tool's preview: over any scene)
    <>
      {(activePhases.includes(TRAIN_LOOK.warningPhase) || trainPreview) && onTouchNoticeLayer(<TrainTitle data-notice={trainPreview ? "train" : undefined} style={withNoticeShift(trainLook, withNoticeLook(trainLook, undefined, "2.5cqw"))}>{trainPreview ? trainPreview.text : "Train incoming!"}</TrainTitle>)}
      {isLightsOutOfShot && (
        <LightInsets>
          {signalLights.map(({ id, src }, k) => (
            <LightInset key={id} style={{ "--tilt": `${k % 2 ? 4 : -4}deg` }}>
              <LightSprite style={{ backgroundImage: `url(${src})` }} />
            </LightInset>
          ))}
        </LightInsets>
      )}
    </>
  );
  const enemiesInView = caretTargets.filter(({ piece, caret }) => piece && !caret && piece.isOnTiles);
  const windowKeys = new Set(caretTargets
    .filter(({ piece, caret, tiles }) => piece && caret && (!enemiesInView.length || tiles <= CARET_INFO.nearTiles))
    .sort((a, b) => a.tiles - b.tiles)
    .slice(0, CARET_INFO.maxWindows)
    .map(({ key }) => key));
  const getInward = ({ left, top, size, degrees }, distance) => ({
    x: left - Math.cos(degrees * Math.PI / 180) * size * distance,
    y: top - Math.sin(degrees * Math.PI / 180) * size * distance
  });
  const nearestSiteTiles = Math.min(...caretTargets.filter(({ icon, caret }) => icon && caret).map(({ tiles }) => tiles));
  const getSiteScale = tiles => Math.max(1 - (tiles - nearestSiteTiles) * CARET_INFO.siteScalePerTile, CARET_INFO.minSiteScale);
  const edgeCarets = caretTargets
    .filter(({ caret }) => !!caret)
    .map(({ key, color, icon, piece, caret, isGlowing, isLocked, tiles }) => (
      <React.Fragment key={key}>
        {icon && (() => {
          const siteScale = isTouchCarets ? 1 : getSiteScale(tiles);
          const spot = getInward(caret, isTouchCarets ? CARET_INFO.caretBase + CARET_INFO.badgeGap + CARET_INFO.touchSiteRing / 2 : CARET_INFO.inset);
          const iconHeight = caret.size * (isTouchCarets ? CARET_INFO.touchSiteRing : CARET_INFO.iconHeight) * siteScale;
          // over the icon in the screen's lower half, where a word under it would be off the screen (Jamie, playtest 18)
          const isOver = MAP_LABEL.position == "top" || spot.y > (boardRef.current ? boardRef.current.clientHeight : 0) / 2;
          return (
            <>
              {isTouchCarets
                ? (
                  <CaretSiteRing style={{ left: `${spot.x}px`, top: `${spot.y}px`, width: `${iconHeight}px`, height: `${iconHeight}px`, "--ring": isLocked ? "#777" : color || CARET_INFO.green, "--glow": isGlowing && !isLocked ? color : "transparent", filter: isLocked ? "grayscale(1) brightness(0.7)" : undefined }}>
                    <img src={`/levels/map/${icon}.png`} alt="" style={{ width: `${iconHeight * CARET_INFO.touchSiteIcon}px`, height: `${iconHeight * CARET_INFO.touchSiteIcon}px` }} />
                  </CaretSiteRing>
                )
                : <CaretIcon src={`/levels/map/${icon}.png`} style={{ left: `${spot.x}px`, top: `${spot.y}px`, height: `${iconHeight}px`, "--glow": isGlowing && !isLocked ? color : "transparent", filter: isLocked ? "grayscale(1) brightness(0.7)" : undefined }} />}
              {/* its word, as on the map (MAP_LABELS) */}
              <CaretLabel style={{ left: `${spot.x}px`, top: `${spot.y + (isOver ? -1 : 1) * (iconHeight / 2 + 2)}px`, transform: `translate(-50%, ${isOver ? "-100%" : "0"})`, fontSize: `${Math.max(caret.size * (isTouchCarets ? 0.5 : 0.45) * siteScale, 7)}px` }}>{MAP_LABELS[icon] || icon}</CaretLabel>
            </>
          );
        })()}
        {windowKeys.has(key) && (() => {
          // docked to the caret: a hair's gap after the caret's base, then the badge
          const size = caret.size * CARET_INFO.badgeSize;
          const spot = getInward(caret, CARET_INFO.caretBase + CARET_INFO.badgeGap + CARET_INFO.badgeSize / 2);
          // the sheet itself, cropped to the head and shoulders: the head in the middle, whichever way they face (BADGE_HEADS)
          const heads = BADGE_HEADS[piece.spriteSheetSrc];
          const facing = piece.dir && piece.dir != 'idle' ? piece.dir : piece.getFacingDir();
          const head = heads && (heads.dirs[facing] || heads.dirs.down);
          return (
            <CaretBadge style={{ left: `${spot.x}px`, top: `${spot.y}px`, width: `${size}px`, height: `${size}px`, "--ring": (PIECES_INFO[piece.avatar] || {}).color || CARET_INFO.green }}>
              {head && (() => {
                const zoom = size / (heads.bodyH * CARET_INFO.badgeBodyShare);
                // the head was measured on the walk's second frame; a Kaiju's walk starts a frame earlier than a person's
                const frameW = heads.sheetW / heads.columns * zoom;
                const x = size / 2 - head.x * zoom;
                const fromX = x + (piece.avatar == 'kaiju' ? frameW : 0);
                const isMoving = !!piece.dir && piece.dir != 'idle';
                return <BadgeSprite data-moving={isMoving ? "" : undefined} style={{
                  backgroundImage: `url(${piece.spriteSheetSrc})`,
                  backgroundSize: `${heads.sheetW * zoom}px ${heads.sheetH * zoom}px`,
                  backgroundPosition: `${x}px ${size * CARET_INFO.badgeHeadY - (head.y + heads.bodyH * 0.1) * zoom}px`,
                  "--from-x": `${fromX}px`,
                  "--to-x": `${fromX - 10 * frameW}px`
                }} />;
              })()}
            </CaretBadge>
          );
        })()}
        {renderCaret(color, caret)}
      </React.Fragment>
    ));
  function renderCaret(color, { left, top, size, degrees }) {
    return (
      <EdgeCaret viewBox="0 0 100 100" style={{
        left: `${left - size / 2}px`,
        top: `${top - size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
        transform: `rotate(${degrees}deg)`
      }}>
        <path d="M100 50 L0 10 L24 50 L0 90 Z" fill={color} />
        <path d="M100 50 L24 50 L0 90 Z" fill="black" opacity={CARET_LOOK.shadeOpacity} />
        <path d="M100 50 L0 10 L24 50 L0 90 Z" fill="none" stroke={CARET_LOOK.rim} strokeWidth={CARET_LOOK.rimWidth} strokeLinejoin="round" />
        <path d="M100 50 L24 50" stroke={CARET_LOOK.rim} strokeWidth={CARET_LOOK.centerLineWidth} />
      </EdgeCaret>
    );
  }

  // the keys move and use powers. the mouse only looks around, and clicks scene objects and buttons.
  const handleMouseMove = e => {
    if (getIsTouchScreen()) return;
    const board = boardRef.current.getBoundingClientRect();
    const getAim = (spot, start, size) => Math.max(Math.min(((spot - start) / size) * 2 - 1, 1), -1);
    mouseAim.current = { x: getAim(e.clientX, board.left, board.width), y: getAim(e.clientY, board.top, board.height) };
  };

  const handleMouseLeave = () => {
    mouseAim.current = { x: 0, y: 0 };
  };

  const mouseHandlers = useRef(null);
  mouseHandlers.current = { handleMouseMove, handleMouseLeave };

  // the mouse counts everywhere on the page, so the empty area around a small play window still aims
  const isChoosingRef = useRef(false);
  isChoosingRef.current = !!recruitScene;
  // the pointer stays over the screen while paused, and in a scene with things to click (the walking Lab) (Jamie, playtest 18)
  const isCursorKept = !!isPaused || getActiveHotspots(level, activePhases).length > 0;
  const isCursorKeptRef = useRef(false);
  // the floating words and numbers are drawn on the game's frame: it is marked so they hide while paused or behind the credits
  useEffect(() => {
    const frame = boardRef.current && boardRef.current.closest("[data-game-frame]");
    if (frame) frame.dataset.curtained = String(!!isPaused || isCurtained);
  }, [isPaused, isCurtained]);
  isCursorKeptRef.current = isCursorKept;
  const getBoardCursor = () => isChoosingRef.current ? "pointer" : isCursorKeptRef.current ? "default" : "";
  useEffect(() => {
    if (boardRef.current) boardRef.current.style.cursor = getBoardCursor();
    if (isCursorKept) document.body.style.cursor = "";
  }, [isCursorKept]);
  useEffect(() => {
    const move = e => {
      document.body.style.cursor = "";
      if (boardRef.current) boardRef.current.style.cursor = getBoardCursor();
      mouseHandlers.current.handleMouseMove(e);
    };
    // browsers can't move the cursor, so it hides while the keys are in charge. not at the Recruit or Terminate choice: the hand stays there.
    const hideCursor = ({ code }) => {
      if (!MOVEMENT_KEYS.includes(code) || isChoosingRef.current || isCursorKeptRef.current) return;
      document.body.style.cursor = "none";
      if (boardRef.current) boardRef.current.style.cursor = "none";
    };
    const leave = () => mouseHandlers.current.handleMouseLeave();
    document.addEventListener("mousemove", move);
    document.addEventListener("keydown", hideCursor);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("keydown", hideCursor);
      document.body.style.cursor = "";
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);

  const getKaijuFade = piece => {
    const focus = gameManager.getFocusPiece();
    if (!focus || !focus.charLocation) return 1;
    const tiles = Math.hypot(piece.charLocation.x - focus.charLocation.x, piece.charLocation.y - focus.charLocation.y) / (grid.colStep * grid.scale);
    return Math.max(0, Math.min(1, (kaijuFade.to - tiles) / (kaijuFade.to - kaijuFade.from)));
  };
  const piecesComponents = pieces.map(p =>
    <GameBoardPieceComponent
      key={p.pieceIndex}
      zIndex={p.introZIndex ?? p.getZIndex()}
      charLocation={p.charLocation}
      avatar={p.avatar}
      color={p.isPlain ? "transparent" : isPreview && p.avatar == "kaiju" ? HOLOGRAM.halo : p.isCharmed ? CHARM_COLOR : p.color}
      isVisible={p.isVisible}
      isHealed={p.isHealed}
      isCharmed={p.isCharmed}
      isTeleported={p.isTeleported}
      isFalling={p.isFalling}
      dir={p.dir}
      facingDir={p.getFacingDir()}
      pieceScale={pieceScale * (p.perspectiveScale || 1)}
      spriteSheetSrc={p.spriteSheetSrc}
      lives={Math.max(p.lives + Math.min(p.livesModifier || 0, 0), 0)}
      hitLives={p.lives - (p.absorbedHits || 0)} // (less each hit a passive's extra health took: those show too) the health that hits and heals change: the numbers and the shake follow this, not a passive's // a passive that costs health (Haunt's Lichdom) shows on the bar: at none, they are down
      isGoingToSpewFire={p.isGoingToSpewFire}
      isShowHealthBarOnComponent={!isPreview && p.isShowHealthBarOnComponent}
      isQuiet={!!recruitScene}
      isSpeaking={p.pieceIndex === speakingPieceIndex}
      speakingLineLength={speakingLineLength}
      isGhostForm={!!p.isGhostForm}
      isHologram={isPreview && p.avatar == "kaiju"} // (the class battle's: a holo-sim. Jamie, 2026-11-24)
      portalMask={p.portalMask}
      isOnBoard={p.isOnTiles !== false}
      isRewardPulse={!!p.getIsRewardPulse && p.getIsRewardPulse()}
      isFaded={false} // (Sewer 2's touch: no fade of their own; the scene's white covers them. Jamie, playtest 20)
      opacity={kaijuFade && p.avatar == 'kaiju' ? getKaijuFade(p) : undefined}
      pieceIndex={p.pieceIndex}
      statusEffects={!isPreview && p.getStatusEffects && p.isVisible && !p.isDead ? p.getStatusEffects(gameManager.gameBoardPiecesManager.getPlayerTeamIndex()) : []}
      cleanSlateCount={p.cleanSlateCount || 0}
      isPlayer={p === gameManager.gameBoardPiecesManager.getPlayerPiece()}
      controlMarker={controlMarker != "none" && !p.isNpc && !p.isDead && p.isOnTiles ? controlMarker : undefined}
    />
  );

  const currentShot = gameManager.getCameraShot();
  const pairCameras = currentShot && currentShot.pair ? getPairCameras(currentShot) : undefined;
  const splitCameras = pairCameras && pairCameras.right ? pairCameras : undefined;
  // the zoom the balloons are drawn for: the shot's, the follow camera's in a scene that fills the monitor, or the whole scene's
  // (in play, with no shot of its own: the camera actually in use. It was the whole scene's zoom, so with the close
  // camera on, a balloon came out huge and off-center: Jamie, playtest 25)
  const shotZoom = currentShot && !currentShot.isWide ? getShotFraming(currentShot).zoom
    : getIsCoverScene() ? coverCamera.zoom
    : recruitScene ? getFitZoom(fullFrameSizes) * (recruitScene.shot.zoomScale || 1)
    : (isWideShot ? wideCamera : closeCamera).zoom;
  const overlayScale = SpeechBubbleScale / shotZoom;

  // a balloon is kept inside the scene: near an edge, it slides in (the tail still starts from the same spot on it)
  // (on a phone, inside what's on the screen, not the scene's own edges: the Peninsula is narrower than a phone's screen,
  // and Kate's "Heads-up, teammate" was pushed off her, its tail with it, to stay over the map. Jamie, mobile playtest 3,
  // M39)
  const getSpeechCamera = () => currentShot && !currentShot.isWide && !currentShot.pair ? getShotCamera(currentShot) : isWideShot ? wideCamera : getIsCoverScene() ? coverCamera : closeCamera;
  const getSpeechBounds = () => {
    if (!getIsTouchScreen()) return { lo: 0, hi: world.width };
    const shotCamera = getSpeechCamera();
    return { lo: shotCamera.x, hi: shotCamera.x + shotView.viewWidth / shotCamera.zoom };
  };
  // and down from the top: a balloon over someone near the top of the scene went past the shot's top edge, the camera
  // kept to the scene (the Mermaid's "Attack the invaders, my beauties!" up on the Aquarium's top floor, cut off at times.
  // Jamie, mobile playtest 7, M103). Its tail still points down from the same spot on it
  const getSpeechY = currentSpeech => {
    const box = getSpeechScreenBox(currentSpeech, overlayScale);
    const top = getIsTouchScreen() ? getSpeechCamera().y : 0;
    const view = getIsTouchScreen() ? shotView.viewHeight / getSpeechCamera().zoom : world.height;
    return currentSpeech.y + Math.max(top + view * 0.03 - (currentSpeech.y + box.top), 0);
  };
  const getSpeechSlide = currentSpeech => {
    const box = getSpeechScreenBox(currentSpeech, overlayScale);
    const { lo, hi } = getSpeechBounds();
    const margin = (hi - lo) * 0.02;
    const pastLeft = Math.max(lo + margin - (currentSpeech.x + box.left), 0);
    const pastRight = Math.max(currentSpeech.x + box.right - (hi - margin), 0);
    return pastLeft - pastRight;
  };
  const getSpeechX = currentSpeech => currentSpeech.x + getSpeechSlide(currentSpeech);
  // (a phone's balloons are big for the scene: one sliding in took its tail well off the speaker, as Kate's "Heads-up,
  // teammate" did. There it opens whichever way it slides least. Jamie, mobile playtest 2, M28)
  const getTouchFacedSpeech = currentSpeech => {
    if (!currentSpeech || !getIsTouchScreen()) return currentSpeech;
    const other = { ...currentSpeech, isFlipped: !currentSpeech.isFlipped };
    return Math.abs(getSpeechSlide(other)) < Math.abs(getSpeechSlide(currentSpeech)) ? other : currentSpeech;
  };

  /*
    A body sorts with the living by where it lies (Jamie, mp playtest 3): under one standing in front of it, over one
    behind it (it was under them all); a step under one on its own tile. Still over the tiles and their statuses (the
    tile canvas, far below). The Aquarium's: never under its tank either.
  */
  const getBodyZ = location => {
    const sorted = 20001 + gameManager.gameBoardManager.getZIndexAtLocation(location) - 1;
    return level.bodiesOverSortY !== undefined ? Math.max(sorted, getSortZIndex(level, level.bodiesOverSortY) + 1) : sorted;
  };
  const deathPiecesComponents = recruitScene ? [] : gameManager.getDeathPieces().map(death => {
    const { key, avatar, charLocation, color, zIndex, body } = death;
    return avatar == 'kaiju' ?
      <ExplodingKaiju key={key} charLocation={charLocation} color={color} zIndex={zIndex} isHologram={isPreview} />
      : <DeadPlayer key={key} avatar={avatar} pieceScale={pieceScale} charLocation={charLocation} body={body} spriteSheetSrc={death.spriteSheetSrc} color={color} zIndex={zIndex} ghost={death.isGhostForm ? "ghost" : undefined} bodyZ={getBodyZ(body || charLocation)} />;
  });

  /*
    The parts of the world that hold still all scene (board layers, 2026-12-10): the sea round the picture, the picture's
    layers, the window traffic and the foreground. Made once per level (and on pause), so each game tick's redraw of the
    board skips them whole: before, every tick rebuilt them, and React compared each one again.
  */
  // (the scene's hotspot handler, one function all scene: the game hands a new one each render, and SceneElements,
  // memoized, would redraw for it every tick. It calls whichever the game handed last)
  const hotspotRef = useRef(onHotspot);
  hotspotRef.current = onHotspot;
  const onSteadyHotspot = useCallback(action => hotspotRef.current && hotspotRef.current(action), []);

  const waterLayer = useMemo(() => level.waterTile && (
    <div style={{ position: "absolute", left: -WATER_REACH_PX, top: -WATER_REACH_PX, width: world.width + 2 * WATER_REACH_PX, height: world.height + 2 * WATER_REACH_PX, zIndex: -6, pointerEvents: "none", backgroundImage: `url(${level.waterTile.src})` /* (smoothed as the map is, so zoomed out its specks blur as the map's do: Jamie, playtest 34) */, backgroundSize: `${level.waterTile.size * (world.width / level.waterTile.ofWidth)}px`, backgroundPosition: `${WATER_REACH_PX}px ${WATER_REACH_PX}px`, opacity: isPaused ? 0 : 1 }} />
  ), [level, world, isPaused]);
  const trafficLayer = useMemo(() => level.windowTraffic && <TrafficLights paths={level.windowTraffic.paths} glints={level.windowTraffic.glints} width={world.width} height={world.height} zIndex={level.windowTraffic.zIndex} opacity={level.windowTraffic.opacity} />, [level, world]);

  const foregroundLayers = useMemo(() => level.foregroundLayers.map(({ src, x, y, width, height, sortY }) => (
    <LevelLayer
      key={src}
      src={src}
      style={{ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, zIndex: getSortZIndex(level, sortY), opacity: isPaused ? 0 : 1 }}
    />
  )), [level, isPaused]);

  const levelLayers = useMemo(() => level.layers.map(({ src, zIndex, box }) => {
    const k = box ? world.width / box.ofWidth : 1;
    return (
      <LevelLayer
        key={src}
        src={src}
        style={{ zIndex, ...(box ? { left: `${box.x * k}px`, top: `${box.y * k}px`, width: `${box.width * k}px`, height: `${box.height * k}px` } : { width: `${world.width}px`, height: `${world.height}px` }), opacity: isPaused ? 0 : 1 }}
      />
    );
  }), [level, world, isPaused]);

  // the beaten one, lying there (and over the Recruited or Terminated wash, spotlit: SpotlitBody)
  const renderRecruitBody = (isSpotlit = false) => (recruitScene.body.spriteSheetSrc ? (
          // their own sprite, lying still on their side: the same body a ragdoll comes to rest as
          <DeadPlayer
            avatar={recruitScene.body.avatar}
            pieceScale={pieceScale}
            spriteSheetSrc={recruitScene.body.spriteSheetSrc}
            color={recruitScene.body.color}
            zIndex={getSortZIndex(level, recruitScene.body.y) - 20001}
            body={getRestingBody(recruitScene.body, pieceScale, grid.rowStep * grid.scale)}
            ghost={recruitScene.body.isGhostForm && !isSpotlit ? "toBody" : undefined} // her ghost blinks away, and she lies there as herself
            isTilted // (lying back on the ground, its far side receding: Jamie, 2026-12-12)
          />
        ) : <RecruitBody src={`/levels/dead/${recruitScene.body.avatar}.png`} style={{
          left: `${recruitScene.body.x}px`,
          top: `${recruitScene.body.y}px`,
          height: `${pieceScale * RECRUIT_BODY_SIZE}px`
        }} />);

  // the world, drawn once, or twice for a split screen: the second copy has no words or buttons on it
  const renderWorld = isMain => (
    <World ref={isMain ? worldRef : rightWorldRef} data-game-world={isMain ? "" : undefined} style={{ width: `${world.width}px`, height: `${world.height}px`, opacity: isPaused ? 0 : 1, transition: "opacity 0.3s", ...(!isMain && splitCameras ? { transform: splitCameras.right.getTransform() } : {}) }}>
        {/* the sea past the picture's edges (Jamie, playtest 32: the Peninsula's wide shot showed black at its sides):
            its water as a repeating tile, under the picture, far out round it, moving with the world */}
        {waterLayer}
        {levelLayers}
        {trafficLayer}
        {foregroundLayers}
        <SceneElements level={level} activePhases={activePhases} isPaused={isPaused} onHotspot={onSteadyHotspot} isDialogueLog={getIsDialogueLog()} isSettled={!isMain || !!gameManager.isRetry}
          isGlowHeld={getIsTouchLayout() && gameManager.getIsWalkStep()}
          isTouchLayout={getIsTouchLayout()} // (unused inside: it redraws if the device kind changes, as a dev switch does)
          lockedSites={gameManager.isCoopGuest ? (level.sites || []).filter(site => getIsSiteLocked(site, gameManager.coopWaitShown)).map(site => site.icon) : []} />
        {isSlowMotion && !recruitScene && <WinDimmer />}
        {recruitScene && renderRecruitBody()}
        {isMain && recruitScene && !getIsDialogueLog() && (
          <RecruitPrompt style={{ left: `${recruitScene.prompt.x}px`, top: `${recruitScene.prompt.y}px`, transform: `translate(-50%, -100%) scale(${overlayScale}) translateX(${RECRUIT_PROMPT_SHIFT}px)` }}>
            <ChoiceButton choice="recruit" recruitChoice={recruitChoice} onChooseRecruit={chooseRecruit} />
            <ChoiceButton choice="terminate" recruitChoice={recruitChoice} onChooseRecruit={chooseRecruit} />
          </RecruitPrompt>
        )}
        {gameManager.getRayBeam() && (() => {
          const { from, color, targets } = gameManager.getRayBeam();
          return (
            <RayBeams width={world.width} height={world.height}>
              {targets.map(({ x, y }, k) => (
                <g key={k}>
                  <line x1={from.x} y1={from.y} x2={x} y2={y} stroke={color} strokeWidth={18} strokeOpacity={0.35} strokeLinecap="round" />
                  <line x1={from.x} y1={from.y} x2={x} y2={y} stroke="white" strokeWidth={5} strokeLinecap="round" />
                  <circle cx={x} cy={y} r={26} fill={color} fillOpacity={0.45} />
                </g>
              ))}
              <circle cx={from.x} cy={from.y} r={16} fill="white" />
            </RayBeams>
          );
        })()}
        {isMain && speech && !isPaused && !speech.isLogged && (speech => speech.lines
          ? <PagedSpeechBalloon name={showNames(speech.name)} lines={speech.lines} x={getSpeechX(speech)} y={getSpeechY(speech)} isFlipped={speech.isFlipped} zIndex={2147482000} scale={overlayScale} />
          : <SpeechBalloon name={showNames(speech.name)} text={showNames(speech.text)} x={getSpeechX(speech)} y={getSpeechY(speech)} isFlipped={speech.isFlipped} zIndex={2147482000} scale={overlayScale} />)(getTouchFacedSpeech(speech))}
        <WorldContent style={{ left: `${contentOffset.x}px`, top: `${contentOffset.y}px` }}>
          {/* canvases are sized from the zoom, which means nothing until the frame has been measured */}
          {isFrameMeasured && <SteadyTileCanvas gameManager={gameManager} level={level} tone={getTileTone(level, activePhases)} isVisible={!isPaused && !isEditingTiles} zoom={closeCamera.zoom} isTeamColors={isTeamColors} isHologramFire={isPreview} />}
          {isFrameMeasured && <SteadyWakeCanvas gameManager={gameManager} level={level} zoom={closeCamera.zoom} isActive={(!!level.flood && activePhases.includes(level.flood.phase)) || !!level.wakes} />}
          {piecesComponents}
          {deathPiecesComponents}
          <GiantKaijuLayer gameManager={gameManager} level={level} />
        </WorldContent>
      </World>
  );

  return (
    <Board
      ref={boardRef}
      $isSwirling={isSwirling}
      style={recruitScene ? { cursor: "pointer" } : undefined}>
      {isPaused && <PauseModal />}
      {/* (not on a touch screen: hard to follow, and slow there. Jamie, mobile playtest 1) */}
      <SceneShake $isShaking={!isPaused && !getIsTouchScreen() && level.shakePhases.some(id => activePhases.includes(id))}>
      {/* paused: the whole scene fades, and only the word "Paused" shows */}
      <ViewPane style={{ left: 0, width: splitCameras ? "50%" : "100%" }}>
        {renderWorld(true)}
      </ViewPane>
      {splitCameras && <ViewPane style={{ left: "50%", width: "50%" }}>{renderWorld(false)}</ViewPane>}
      {splitCameras && <SplitBar />}
      </SceneShake>
      {gameManager.finalTurnState == 'turning' && WARM_SHEETS.map(src => <WarmSheet key={src} style={{ backgroundImage: `url(${src})` }} />)}
      {gameManager.ghostFlashCount > 0 && createPortal(<ScreamFlash key={gameManager.ghostFlashCount} $isLong={!!gameManager.isGhostFlashLong} style={{ background: (level && level.rival && level.rival.screamFlashColor) || SCREAM_FLASH.color, ...(gameManager.isGhostFlashLong ? { opacity: getLongFlashOpacity(gameManager.longFlashMs) } : {}) }} />, getScreenPicture())}
      {recruitScene && recruitChoice && <ChoiceConfirm choice={recruitChoice} from={choiceFrom.current} board={boardRef.current} isCardsUp={isCardsUp} />}
      {recruitScene && recruitChoice && (
        <SpotlitBody worldRef={worldRef} world={world} at={{ x: recruitScene.body.x, y: recruitScene.body.y - grid.rowStep * grid.scale * 0.3 }} rowPx={grid.rowStep * grid.scale}>
          {renderRecruitBody(true)}
        </SpotlitBody>
      )}
      {!isPaused && !isCurtained && !isPreview && edgeCarets}
      {!isPaused && !isCurtained && <GiantMeters gameManager={gameManager} />}
      {!isPaused && !isCurtained && trainWarning}
      {isShowingWindowSize && (
        <WindowSize>
          {Math.round((playWindow.right - playWindow.left) * 100)}% x {Math.round((playWindow.bottom - playWindow.top) * 100)}% of the frame:
          {" "}{Math.floor(windowWidth / (grid.colStep * grid.scale * closeCamera.zoom))} x {Math.floor(windowHeight / (grid.rowStep * grid.scale * closeCamera.zoom))} tiles in view
        </WindowSize>
      )}
    </Board>
  );
};
