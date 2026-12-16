import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styled, { css, keyframes } from "styled-components";
import { ICON_LOOKUP as PASSIVE_ICONS } from "Utils/gameState";
import { TileHierarchy } from "Game/ReactComponents/UI/TileHierarchy";
import { ACTIVE_ICONS, LOADER_ICON, getSmokeBox } from "Game/ReactComponents/UI/Hud/Hud";
import { HUD_LOOK } from "Game/ReactComponents/UI/Hud/hudSpec";
import { onVolumeChange, VOLUME_LEVEL, stepVolume } from "Game/ReactComponents/GameBoard/PlayWindow";
import { DEVICE_KINDS, getDeviceKind, getIsDeviceForced, setDeviceOverride, getIsTuning } from "Utils/device";
import { TICKER, TOUCH_LAYOUTS, TOUCH_LAYOUT_IDS } from "./touchLayouts";
import { useSnapshot } from "valtio";
import { reportStore } from "Game/ReportIssue/reportClient";
import { getNoticeDy, getNoticePreviewStyle, noticeStore, useNoticeLook, useNoticePreview } from "Game/ReactComponents/Notices/noticeLooks";
import { ReportIssueButton, ReportIssueForm } from "Game/ReportIssue/ReportIssue";
import { DEVICE_PRESETS, HUD_GROUPS, HUD_GROUP_LABELS, getDevicePresetId, setBerryTuning, getGroupMiddle, getShortSidePx, getStickMovedLayout, setTouchHudCover, getThumbAnchoredLayout, getTunedLayout, getWindowSize, saveTouchTuning, getHasLocalTuning, forgetLocalTuning, setDevicePresetOverride, PRESET_SCREENS, getPresetLayout, getVineFromId, getVineMovedOnto, setVineFromId, setHudGroupTuning, updatePresetTuning, useTouchTuning } from "./touchTuning";

/*
  The touch HUD (Jamie, 2026-11-28; mobile): the game fills the screen, and over it a virtual stick on the left, the
  powers on the right, the health and the passives, the objective running across the top, and one menu button. All
  clear "Liquid Glass". Placed from touchLayouts.js.
*/

// ---- the look: Liquid Glass, clear, the scene showing through it bent and brightened ----
export const LIQUID_GLASS = css`
  background:
    radial-gradient(120% 90% at 30% 12%, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.07) 42%, rgba(255, 255, 255, 0.02) 70%, rgba(255, 255, 255, 0.12));
  -webkit-backdrop-filter: blur(9px) saturate(1.7) brightness(1.1);
  backdrop-filter: blur(9px) saturate(1.7) brightness(1.1);
  border: 1px solid rgba(255, 255, 255, 0.42);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.6),
    inset 0 -3px 8px rgba(0, 0, 0, 0.22),
    inset 0 0 14px rgba(255, 255, 255, 0.08),
    0 6px 18px rgba(0, 0, 0, 0.35);
`;

// the same glass without the live blur of what's behind it (Jamie, mobile playtest 1: the game slowed on an iPhone; each
// blur is redone every frame as the game moves under it). For the small pieces: the knob, the capsules, the passives
export const LIQUID_GLASS_LITE = css`
  background:
    radial-gradient(120% 90% at 30% 12%, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0.1) 42%, rgba(200, 220, 255, 0.06) 70%, rgba(255, 255, 255, 0.16)),
    rgba(20, 26, 38, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.42);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.6),
    inset 0 -3px 8px rgba(0, 0, 0, 0.22),
    0 4px 12px rgba(0, 0, 0, 0.35);
`;

// a thing's place: its middle at (x, y) of the safe area, 'size' of its height across (round things)
// ('dxh', 'dyh': a further offset in screen heights, so a ring round the stick stays round on any width. M43)
const placeRound = ({ x, y, size, dxh = 0, dyh = 0 }) => ({
  left: dxh ? `calc(${x * 100}cqw + ${dxh * 100}cqh)` : `${x * 100}cqw`,
  top: `${(y + dyh) * 100}cqh`,
  width: `${size * 100}cqh`,
  height: `${size * 100}cqh`
});

// the whole screen, inside the notch and the rounded corners; its own size for what's placed in it
const Layer = styled.div`
  position: fixed;
  inset: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
  z-index: 2147483600;
  pointer-events: none;
  container-type: size;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
`;

/*
  The menu's own layer (Jamie, live-site playtest): over everything on the page but the turn-your-phone cover. Inside the
  HUD's layer it could never be higher than the HUD itself, under the dialogue panel and the vat's color picker, which
  sit above the HUD. The same box as the HUD's (its sizes are shares of it), on the page itself.
*/
export const MENU_LAYER_Z = 2147483646;
const MenuLayer = styled(Layer)`
  z-index: ${MENU_LAYER_Z};
`;

const Round = styled.div`
  position: absolute;
  translate: -50% -50%;
  border-radius: 50%;
  box-sizing: border-box;
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const fadeAway = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
const END_FADE_MS = 600; // (the fight won or lost: the stick and the buttons fade away. Jamie, playtest 43)
const Group = styled.div`
  display: contents;
  & > * { animation: ${props => props.$isFading ? fadeAway : fadeIn} ${props => props.$isFading ? END_FADE_MS : 300}ms ease-out both; }
  ${props => props.$isFading ? "& > * { pointer-events: none !important; }" : ""}
`;

// ---- the stick ----
const STICK = { deadZone: 0.22, hitScale: 1.35 };
const SECTOR_DIRS = ["right", "up right", "up", "up left", "left", "down left", "down", "down right"];
// the knob's push (x right, y down, each -1 to 1) as one of the eight directions the keys give
export const getStickDir = (x, y) => {
  if (Math.hypot(x, y) < STICK.deadZone) return "idle";
  const angle = (Math.atan2(-y, x) * 180) / Math.PI;
  return SECTOR_DIRS[((Math.round(angle / 45) % 8) + 8) % 8];
};

/*
  (Jamie, mobile playtest 3, M44: see-through, a light frost, not the Liquid Glass that hid what was under it. No blur of
  what's behind: a faint white wash, a touch stronger toward the rim, so the scene shows through it as it is)
*/
const StickBase = styled(Round)`
  pointer-events: auto;
  touch-action: none;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.06) 45%, rgba(255, 255, 255, 0.14) 85%, rgba(255, 255, 255, 0.2));
  border: 2px solid rgba(255, 255, 255, 0.55);
  box-shadow: inset 0 1.5px 1px rgba(255, 255, 255, 0.35), 0 2px 8px rgba(0, 0, 0, 0.18);
  /* (the hit area round it: a thumb that lands just outside the ring still takes the stick) */
  &::before {
    content: "";
    position: absolute;
    inset: ${-((STICK.hitScale - 1) / 2) * 100}%;
    border-radius: 50%;
  }
`;
const StickKnob = styled(Round)`
  ${LIQUID_GLASS_LITE}
  background: radial-gradient(110% 90% at 35% 25%, rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0.4) 55%, rgba(255, 255, 255, 0.28));
  transition: ${props => props.$isHeld ? "none" : "transform 160ms ease-out"};
  pointer-events: none;
`;

const Joystick = ({ spot, onDir }) => {
  const baseRef = useRef(null);
  const pointer = useRef(undefined);
  const lastDir = useRef("idle");
  const [push, setPush] = useState({ x: 0, y: 0 });
  const send = dir => {
    if (dir == lastDir.current) return;
    lastDir.current = dir;
    onDir(dir);
  };
  // (let go when it goes: no direction left held)
  useEffect(() => () => { if (lastDir.current != "idle") onDir("idle"); }, []);
  const follow = ({ clientX, clientY }) => {
    const box = baseRef.current.getBoundingClientRect();
    const radius = box.width / 2;
    let x = (clientX - (box.left + radius)) / radius;
    let y = (clientY - (box.top + radius)) / radius;
    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    setPush({ x, y });
    send(getStickDir(x, y));
  };
  const release = event => {
    if (event.pointerId != pointer.current) return;
    pointer.current = undefined;
    setPush({ x: 0, y: 0 });
    send("idle");
  };
  const travel = ((spot.size - spot.knob) / 2) * 100; // cqh the knob's middle may move
  return (
    <>
      <StickBase
        ref={baseRef}
        aria-label="Move"
        style={placeRound(spot)}
        onPointerDown={event => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer.current = event.pointerId;
          follow(event);
        }}
        onPointerMove={event => event.pointerId == pointer.current && follow(event)}
        onPointerUp={release}
        onPointerCancel={release}
      />
      <StickKnob $isHeld={pointer.current !== undefined} style={{ ...placeRound({ x: spot.x, y: spot.y, size: spot.knob }), transform: `translate(${push.x * travel}cqh, ${push.y * travel}cqh)` }} />
    </>
  );
};

// ---- a power ----
const PowerGlass = styled(Round)`
  pointer-events: auto;
  touch-action: none;
  ${LIQUID_GLASS}
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  transition: transform 90ms ease-out, filter 150ms;
  ${props => props.$isPressed && css`transform: scale(0.9);`}
  ${props => props.$isWaiting && css`filter: saturate(0.5) brightness(0.8);`}
`;
// the power's color, a ring inside the glass (the mock-ups)
const PowerRing = styled.div`
  position: absolute;
  inset: 9%;
  border-radius: 50%;
  border: solid var(--color);
  border-width: var(--ring);
  background: radial-gradient(circle, rgba(6, 10, 18, 0.55), rgba(6, 10, 18, 0.3));
  box-shadow: 0 0 calc(var(--ring) * 1.4) var(--color), inset 0 0 calc(var(--ring) * 1.2) var(--color);
`;
const PowerIcon = styled.i`
  position: relative;
  color: var(--color);
  filter: drop-shadow(0 0 0.6cqh var(--color));
`;
const sweep = keyframes`
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -100; }
`;
// the cooldown: a dark wedge over it that sweeps away
const CooldownSweep = styled.svg`
  position: absolute;
  inset: 9%;
  width: 82%;
  height: 82%;
  transform: rotate(-90deg) scaleY(-1);
  pointer-events: none;
  circle {
    animation: ${sweep} linear forwards;
  }
`;
// 'isMasked': the player charmed, their keys scrambled: a question mark, in no power's color (Jamie, mobile playtest 6, M90)
const MASKED = { icon: "fa-question", color: "#c9b8ff" };
const PowerButton = ({ spot, ability, isPaused, onPress, isMasked = false }) => {
  const { element, cooldownTime, accTime, isOnCooldown, activeName } = ability;
  const color = isMasked ? MASKED.color : ability.color;
  const [isPressed, setIsPressed] = useState(false);
  const sizeCqh = spot.size * 100;
  return (
    <PowerGlass
      aria-label={isMasked ? "Unknown power" : activeName || element}
      $isPressed={isPressed}
      $isWaiting={isOnCooldown}
      style={{ ...placeRound(spot), "--color": color, "--ring": `${sizeCqh * 0.07}cqh` }}
      onPointerDown={event => {
        event.preventDefault();
        setIsPressed(true);
        if (navigator.vibrate) navigator.vibrate(8);
        onPress();
      }}
      onPointerUp={() => setIsPressed(false)}
      onPointerCancel={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
    >
      <PowerRing />
      <PowerIcon className={`fa ${isOnCooldown ? LOADER_ICON : isMasked ? MASKED.icon : ACTIVE_ICONS[element] || "fa-circle"}`} style={{ fontSize: `${sizeCqh * 0.34}cqh` }} />
      {isOnCooldown && (
        <CooldownSweep key={accTime || 0} viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(0, 0, 0, 0.55)" strokeWidth="50" pathLength="100" strokeDasharray="100" style={{ animationDuration: `${cooldownTime}ms`, animationPlayState: isPaused ? "paused" : "running" }} />
        </CooldownSweep>
      )}
    </PowerGlass>
  );
};

// ---- the health: glass capsules, filled red ----
const HealthRow = styled.div`
  position: absolute;
  translate: 0 -50%;
  display: flex;
  align-items: center;
  gap: 2.5%;
`;
const Capsule = styled.div`
  flex: 1 1 0;
  height: 100%;
  border-radius: 999px;
  ${LIQUID_GLASS_LITE}
  position: relative;
  overflow: hidden;
  &::after {
    content: "";
    position: absolute;
    inset: 14% 4%;
    border-radius: 999px;
    background: linear-gradient(180deg, var(--from), var(--to));
    box-shadow: 0 0 1cqh var(--from);
  }
`;
const HealthCount = styled.span`
  font-family: gameboy;
  color: #ffe0e0;
  text-shadow: 1px 1px 0 black, 0 0 4px #ff2a3c;
  white-space: nowrap;
`;
const HEALTH_SHOWN = 6; // more than this: one capsule and its count
const Health = ({ spot, lives = 0, modifier = 0 }) => {
  const { from, to, bonus, lost } = HUD_LOOK.health;
  const shown = Math.max(0, modifier > 0 ? lives + modifier : lives);
  const colorsOf = index => modifier > 0 && index + 1 > lives ? bonus
    : modifier < 0 && index + 1 > lives + modifier ? lost
    : [from, to];
  const style = { left: `${spot.left * 100}cqw`, width: `${(spot.right - spot.left) * 100}cqw`, top: `${spot.y * 100}cqh`, height: `${spot.size * 100}cqh` };
  if (shown > HEALTH_SHOWN) {
    return (
      <HealthRow style={{ ...style, justifyContent: "flex-end" }}>
        <Capsule style={{ flex: "0 0 22%", "--from": from, "--to": to }} />
        <HealthCount style={{ fontSize: `${spot.size * 70}cqh` }}>x{lives + modifier}</HealthCount>
      </HealthRow>
    );
  }
  // (four or fewer keep their mock-up width, the lost ones gone from the left, so the row stays against the right edge)
  return (
    <HealthRow style={{ ...style, justifyContent: "flex-end" }}>
      {Array.from({ length: Math.max(shown, 0) }, (_, index) => {
        const [a, b] = colorsOf(index);
        return <Capsule key={index} style={{ flex: shown <= 4 ? "0 0 23%" : "1 1 0", "--from": a, "--to": b }} />;
      })}
    </HealthRow>
  );
};

// ---- a passive: a glass dot, dim until it has worked; its smoke rising each time it works ----
const PassiveDot = styled(Round)`
  ${LIQUID_GLASS_LITE}
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  color: var(--color);
  filter: brightness(${props => props.$isLit ? 1 : HUD_LOOK.passiveDim});
  transition: filter 0.2s;
  &::before {
    content: "";
    position: absolute;
    inset: 12%;
    border-radius: 50%;
    background: var(--color);
    opacity: ${props => props.$isLit ? 0.85 : 0.45};
  }
  i { position: relative; color: #152642; }
`;
/*
  The smoke's ring drifts right as it plays (in the sheet itself: each frame's ring from 0.45 of the frame's width to 0.535,
  measured), so it ended off its icon (Jamie, mobile playtest 6, M85). Each frame is moved back by its own drift, so its
  ring stays on the icon's middle (HUD_LOOK.smoke.hollow.x).
*/
const SMOKE_RING_X = [0.453, 0.466, 0.472, 0.462, 0.488, 0.495, 0.502, 0.512, 0.526, 0.523, 0.535];
const smokeSteady = keyframes`${SMOKE_RING_X.map((x, k) => `${(k / (SMOKE_RING_X.length - 1)) * 100}% { translate: ${((HUD_LOOK.smoke.hollow.x - x) * 100).toFixed(1)}% 0; }`).join(" ")}`;
const smokePlay = keyframes`
  0% { opacity: 1; -webkit-mask-position: 0 0; mask-position: 0 0; }
  90% { opacity: 1; }
  100% { opacity: 0; -webkit-mask-position: 100% 0; mask-position: 100% 0; }
`;
const Smoke = styled.div`
  position: absolute;
  background: var(--color);
  -webkit-mask: url(${HUD_LOOK.smoke.src}) 0 0 / ${HUD_LOOK.smoke.frames * 100}% 100% no-repeat;
  mask: url(${HUD_LOOK.smoke.src}) 0 0 / ${HUD_LOOK.smoke.frames * 100}% 100% no-repeat;
  pointer-events: none;
  animation: ${smokePlay} ${HUD_LOOK.smoke.ms}ms steps(${HUD_LOOK.smoke.frames - 1}) forwards, ${smokeSteady} ${HUD_LOOK.smoke.ms}ms step-end forwards;
`;
// (the smoke's box, as shares of the dot: the same size, its ring's hollow on the dot's middle. M42)
const SMOKE_BOX = (() => {
  const { width, height } = getSmokeBox({ x: 0, y: 0, width: 100, height: 100 });
  const { hollow } = HUD_LOOK.smoke;
  return { x: 50 - width * hollow.x, y: 50 - height * hollow.y, width, height };
})();
const Passive = ({ spot, ability, isMasked = false }) => {
  const { element, isPassiveApplied, accTime, passiveName } = ability;
  const color = isMasked ? MASKED.color : ability.color;
  const [smokeKey, setSmokeKey] = useState(0);
  useEffect(() => {
    if (!isPassiveApplied) return;
    setSmokeKey(key => Math.abs(key) + 1);
    const done = setTimeout(() => setSmokeKey(key => -Math.abs(key)), HUD_LOOK.smoke.ms + 50);
    return () => clearTimeout(done);
  }, [isPassiveApplied, accTime]);
  return (
    <PassiveDot $isLit={!!isPassiveApplied} aria-label={isMasked ? "Unknown passive" : passiveName || element} style={{ ...placeRound(spot), "--color": color, fontSize: `${spot.size * 50}cqh` }}>
      <i className={`fa ${isMasked ? MASKED.icon : PASSIVE_ICONS[element] || "fa-circle"}`} />
      {smokeKey > 0 && <Smoke key={smokeKey} style={{ left: `${SMOKE_BOX.x}%`, top: `${SMOKE_BOX.y}%`, width: `${SMOKE_BOX.width}%`, height: `${SMOKE_BOX.height}%`, "--color": color }} />}
    </PassiveDot>
  );
};

// ---- the objective: smoke that condenses into the words, holds, and drifts apart, now and then ----
const SmokeLine = styled.div`
  position: absolute;
  translate: 0 -50%;
  display: flex;
  justify-content: center;
  align-items: center;
  white-space: pre;
  pointer-events: none;
  z-index: 50; /* (over the stick and the buttons: Jamie, playtest 43) */
`;
// (Jamie, playtest 44) a dark haze behind the words, for bright scenes: there as they form, gone as they drift off
const mistLife = keyframes`
  0% { opacity: 0; }
  20%, 75% { opacity: 1; }
  100% { opacity: 0; }
`;
const Mist = styled.div`
  position: absolute;
  left: 4%;
  right: 4%;
  top: -60%;
  bottom: -60%;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, ${TICKER.mist.opacity}) 0%, rgba(0, 0, 0, ${TICKER.mist.opacity * 0.6}) 45%, transparent 72%);
  filter: blur(${TICKER.mist.blurCqh}cqh);
  animation: ${mistLife} var(--mist-ms) ease-in-out both;
`;
// (a black outline all round, for bright scenes: Jamie, playtest 43)
const OUTLINE = "0.18cqh 0 0 black, -0.18cqh 0 0 black, 0 0.18cqh 0 black, 0 -0.18cqh 0 black, 0.13cqh 0.13cqh 0 black, -0.13cqh 0.13cqh 0 black, 0.13cqh -0.13cqh 0 black, -0.13cqh -0.13cqh 0 black";
const SmokeLetter = styled.span`
  display: inline-block;
  font-family: gameboy;
  letter-spacing: 0.2em;
  color: #71ff71;
  text-shadow: ${OUTLINE}, 0 0 0.6cqh #2dff6a, 0 0 1.4cqh rgba(45, 255, 106, 0.6);
`;
const blinkGlow = keyframes`
  0%, 100% { color: #71ff71; text-shadow: ${OUTLINE}, 0 0 0.6cqh #2dff6a, 0 0 1.4cqh rgba(45, 255, 106, 0.6); }
  50% { color: #e4ffe4; text-shadow: ${OUTLINE}, 0 0 1cqh #b4ffc8, 0 0 2.6cqh #2dff6a, 0 0 4.5cqh rgba(45, 255, 106, 0.8); }
`;
const condense = keyframes`
  from { opacity: 0; filter: blur(var(--blur)); transform: translate(var(--from-x), var(--from-y)) scale(1.7); }
  to { opacity: 1; filter: blur(0); transform: none; }
`;
const dissipate = keyframes`
  from { opacity: 1; filter: blur(0); transform: none; }
  to { opacity: 0; filter: blur(var(--blur)); transform: translate(var(--to-x), var(--to-y)) scale(1.8); }
`;
const Puff = styled(SmokeLetter)`
  animation:
    ${condense} var(--condense-ms) cubic-bezier(0.2, 0.7, 0.3, 1) var(--delay) both,
    ${dissipate} var(--fade-ms) ease-in var(--fade-delay) forwards,
    ${blinkGlow} ${TICKER.blinkMs}ms ease-in-out var(--blink-delay) ${TICKER.blinks};
`;
// a steady random number for each letter of each showing
const getJitter = (seed, k, salt) => {
  const x = Math.sin(seed * 12.9898 + k * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
};
// 'isRepeating': again every TICKER.everyMs (the map walks, the walking Lab); 'isHeld': another notice is up, so it waits;
// 'sceneKey': a new scene shows it afresh, the same words or not
// 'top': its own height down the screen, in place of TICKER.center's (the walking Lab's: above its click labels, M96)
const TICKER_REOWED_WAIT_MS = 800;
// 'isEnded': the fight is over (a showing cut off then is not owed again)
/*
  The smoke words' look from the Notices tool (Jamie, live-site playtest, 5 and 10): 'scale' on their size; 'wrap' lets
  them onto more lines, a word at a time (each word's letters kept together); 'nowrap' and 'auto' one line, as built.
*/
const getTickerLineStyle = (look, spot, sizeCqh) => ({
  left: `${spot.left * 100}cqw`,
  width: `${(spot.right - spot.left) * 100}cqw`,
  top: `${spot.y * 100}cqh`,
  ...(look.wrap == "wrap" ? { flexWrap: "wrap", whiteSpace: "pre", rowGap: `${sizeCqh * 0.2}cqh` } : { height: `${sizeCqh * 1.4}cqh` })
});
const groupTickerWords = (look, letters, renderLetter) => {
  if (look.wrap != "wrap") return letters.map(renderLetter);
  const words = [];
  letters.forEach((letter, k) => {
    if (letter == " " || !words.length || words[words.length - 1].isSpace) words.push({ isSpace: letter == " ", items: [] });
    words[words.length - 1].items.push(renderLetter(letter, k));
  });
  return words.map((word, k) => <span key={`word ${k}`} style={{ display: "inline-flex" }}>{word.items}</span>);
};
// a notice moved up or down by the /notices tool (its look's 'dy', in % of the screen's height; 'itemId': a part of it)
const getTouchNoticeShift = (look, itemId = undefined, baseY = "0px") => { const dy = getNoticeDy(look, itemId); return dy ? { translate: `0 calc(${baseY} + ${dy}dvh)` } : {}; };
// the walking Lab's objective: higher, between the menu button and the Lab's click labels (Jamie, mobile playtest 6, M96)
export const TICKER_LAB_TOP = 0.155;
// the tool's preview: the words formed and held, in their haze
const TickerPreview = ({ spot, top = undefined }) => {
  const field = useNoticePreview("touchObjective");
  const lab = useNoticePreview("touchObjectiveLab");
  const fieldLook = useNoticeLook("touchObjective", true);
  const labLook = useNoticeLook("touchObjectiveLab", true);
  const preview = lab || field;
  const look = lab ? labLook : fieldLook;
  if (lab) top = TICKER_LAB_TOP; // (the walking Lab's: shown at its own spot, over any scene)
  if (!preview) return null;
  const sizeCqh = spot.size * 100 * look.scale;
  const at = { ...spot, ...TICKER.center, ...(top !== undefined ? { y: top } : {}) };
  return (
    <SmokeLine data-notice={lab ? "touchObjectiveLab" : "touchObjective"} style={{ ...getTickerLineStyle(look, at, sizeCqh), ...getTouchNoticeShift(look, undefined, "-50%") }} data-notice-wrap={look.wrap == "wrap" ? "wrap" : "nowrap"}>
      <Mist style={{ "--mist-ms": "1000ms", ...getNoticePreviewStyle(500) }} />
      {groupTickerWords(look, [...preview.text], (letter, k) => <SmokeLetter key={k} style={{ fontSize: `${sizeCqh}cqh`, lineHeight: `${sizeCqh * 1.4}cqh` }}>{letter == " " ? "\u00a0" : letter}</SmokeLetter>)}
    </SmokeLine>
  );
};
const Ticker = ({ spot, text, isPaused, isRepeating = false, isHeld = false, sceneKey = undefined, top = undefined, isEnded = false }) => {
  const fieldLook = useNoticeLook("touchObjective", true);
  const labLook = useNoticeLook("touchObjectiveLab", true);
  const look = top === TICKER_LAB_TOP ? labLook : fieldLook; // (the walking Lab's own, from the /notices tool: Jamie, 2026-12-16)
  const [run, setRun] = useState(0);
  const [isShowing, setIsShowing] = useState(false);
  const isDue = useRef(false); // (a showing owed: new words, or the repeat's time come round, waiting for the way to be clear)
  const holdMs = TICKER.holdMs + (text || "").length * TICKER.msPerChar;
  const showMs = TICKER.condenseMs + holdMs + TICKER.fadeMs;
  const isHeldRef = useRef(isHeld);
  isHeldRef.current = isHeld || isPaused;
  const isCutOff = useRef(false); // (the owed showing is one a notice cut off)
  const start = () => {
    if (isHeldRef.current) return;
    isDue.current = false;
    isCutOff.current = false;
    setRun(count => count + 1);
    setIsShowing(true);
  };
  // new words (or a new scene): owed once; then, repeating, owed again each everyMs
  useEffect(() => {
    if (!text) return;
    isDue.current = true;
    isCutOff.current = false;
    start();
    if (!isRepeating) return;
    const interval = setInterval(() => { isDue.current = true; start(); }, Math.max(TICKER.everyMs, showMs + 500));
    return () => clearInterval(interval);
  }, [text, showMs, isRepeating, sceneKey]);
  // the way clear again: a showing owed goes now (one cut off, a moment later: new words may be coming with the control
  // back, and they go instead, not the old ones for an instant first)
  useEffect(() => {
    if (isHeld || isPaused || !isDue.current || !text) return;
    if (!isCutOff.current) return start();
    const timer = setTimeout(() => { if (isDue.current) start(); }, TICKER_REOWED_WAIT_MS);
    return () => clearTimeout(timer);
  }, [isHeld, isPaused]);
  // (a notice come up while it shows: it goes at once. Jamie, mobile playtest 2, M30: the count ran across "Kaiju
  // Terminated"). Owed again once the way is clear, unless the fight is over (Jamie, 2026-12-09, T11: the Street's "Go to
  // the Transit Station" was cut off by the Agent's card and never came back)
  useEffect(() => {
    if (!isHeld || !isShowing) return;
    setIsShowing(false);
    if (!isEnded) { isDue.current = true; isCutOff.current = true; }
  }, [isHeld]);
  useEffect(() => {
    if (!isShowing) return;
    const timer = setTimeout(() => setIsShowing(false), showMs + 200);
    return () => clearTimeout(timer);
  }, [run]);
  if (!text || !run || !isShowing) return null;
  const sizeCqh = spot.size * 100 * look.scale;
  spot = { ...spot, ...TICKER.center, ...(top !== undefined ? { y: top } : {}) }; // (the middle of the screen, whatever the layout: Jamie, playtest 43)
  const letters = [...text];
  return (
    <SmokeLine key={run} style={{ ...getTickerLineStyle(look, spot, sizeCqh), ...getTouchNoticeShift(look, undefined, "-50%") }}>
      <Mist style={{ "--mist-ms": `${showMs}ms`, animationPlayState: isPaused ? "paused" : "running" }} />
      {groupTickerWords(look, letters, (letter, k) => {
        const spread = TICKER.scatter * sizeCqh;
        const jitter = salt => getJitter(run, k, salt) * 2 - 1;
        // (the middle first, out to the ends, a little at random)
        const fromMiddle = Math.abs(k - (letters.length - 1) / 2) / Math.max(1, letters.length / 2);
        const delay = (fromMiddle * 0.35 + getJitter(run, k, 5) * 0.25) * TICKER.condenseMs * 0.6;
        const fadeDelay = TICKER.condenseMs + holdMs + getJitter(run, k, 6) * TICKER.fadeMs * 0.3;
        return (
          <Puff key={k} style={{
            fontSize: `${sizeCqh}cqh`,
            lineHeight: `${sizeCqh * 1.4}cqh`,
            "--blur": `${sizeCqh * 0.35}cqh`,
            "--from-x": `${jitter(1) * spread}cqh`,
            "--from-y": `${jitter(2) * spread * 0.6}cqh`,
            "--to-x": `${jitter(3) * spread * 1.3}cqh`,
            "--to-y": `${-(0.4 + getJitter(run, k, 4)) * spread}cqh`,
            "--condense-ms": `${TICKER.condenseMs * 0.7}ms`,
            "--fade-ms": `${TICKER.fadeMs * 0.7}ms`,
            "--delay": `${delay}ms`,
            "--fade-delay": `${fadeDelay}ms`,
            "--blink-delay": `${TICKER.condenseMs}ms`, // (all together, once every letter has formed)
            animationPlayState: isPaused ? "paused" : "running"
          }}>{letter == " " ? " " : letter}</Puff>
        );
      })}
    </SmokeLine>
  );
};

// ---- the Kaiju count, always there in a Kaiju fight (Jamie, iPad playtest 1, I8): right of the menu button, in the
// notice's green letters (the count's notice went: T15). Placed from the menu, not the health, so it stays put as health changes ----
const KAIJU_COUNTER = { gapH: 0.025, sizeH: 0.04 }; // its gap from the menu button, its letters' size (screen heights)
const CounterLine = styled(SmokeLetter)`
  position: absolute;
  translate: 0 -50%;
  box-sizing: border-box;
  letter-spacing: 0.1em;
  white-space: nowrap;
  pointer-events: none;
  z-index: 40;
`;
// (a Kaiju down: no notice now; the counter blinks and grows 10% for a moment, then back. Jamie, 2026-12-09, T15)
// (showier, a mobile game's "buzz": it pops up big with a bounce, flashes white-hot in a bright glow, holds, flickers,
// then eases back down. Jamie, 2026-12-10)
const COUNT_PULSE_MS = 1900;
/*
  (the letters' insides stay the counter's own green, with its dark outline, while the glow round them goes white-hot:
  full white letters couldn't be read at the flash's peak. Jamie, 2026-12-10, U6)
*/
const COUNT_GLOW = `${OUTLINE}, 0 0 0.2em #fff, 0 0 0.45em #fff, 0 0 0.8em #eaff6a, 0 0 1.4em #4dff88, 0 0 2.2em #4dff88`;
const COUNT_GLOW_SOFT = `${OUTLINE}, 0 0 0.3em #fff6a8, 0 0 0.9em #4dff88, 0 0 1.6em rgba(77, 255, 136, 0.7)`;
const countPulse = keyframes`
  0% { scale: 1; }
  7% { scale: 1.95; text-shadow: ${COUNT_GLOW}; }
  13% { scale: 1.55; }
  19% { scale: 1.75; text-shadow: ${COUNT_GLOW}; }
  26% { scale: 1.65; text-shadow: ${COUNT_GLOW_SOFT}; }
  33% { scale: 1.7; text-shadow: ${COUNT_GLOW}; }
  40% { text-shadow: ${COUNT_GLOW_SOFT}; }
  47% { text-shadow: ${COUNT_GLOW}; }
  62% { scale: 1.65; text-shadow: ${COUNT_GLOW}; }
  100% { scale: 1; }
`;
const CountText = styled.span`
  display: inline-block;
  transform-origin: center;
  ${props => props.$isPulsing && css`animation: ${countPulse} ${COUNT_PULSE_MS}ms ease-out; position: relative; z-index: 1;`}
`;
const useCountPulse = text => {
  const [pulseKey, setPulseKey] = useState(0);
  const last = useRef(text);
  useEffect(() => {
    if (last.current !== undefined && text != last.current) setPulseKey(key => key + 1);
    last.current = text;
  }, [text]);
  return pulseKey;
};
// (centered in the room between the menu button and the health row, when the health is up beside it: Jamie, 2026-12-08.
// The health row's own slot, not its capsules, so it holds still as health changes. Otherwise, just right of the menu)
const KaijuCountLine = ({ menuSpot, healthSpot, text }) => {
  const pulseKey = useCountPulse(text);
  const look = useNoticeLook("kaijuCount", true);
  const menuRight = `calc(${menuSpot.x * 100}cqw + ${(menuSpot.size / 2) * 100}cqh)`;
  const isBeside = !!healthSpot && Math.abs(healthSpot.y - menuSpot.y) < 0.08;
  const common = { ...getTouchNoticeShift(look, undefined, "-50%"), top: `${menuSpot.y * 100}cqh`, fontSize: `${KAIJU_COUNTER.sizeH * 100 * look.scale}cqh`, lineHeight: 1, ...(look.wrap == "wrap" ? { whiteSpace: "normal" } : {}) };
  const shown = <CountText key={pulseKey} $isPulsing={pulseKey > 0}>{text}</CountText>;
  return isBeside
    ? <CounterLine data-notice="kaijuCount" data-notice-wrap={look.wrap == "wrap" ? "wrap" : "nowrap"} style={{ ...common, left: menuRight, width: `calc(${healthSpot.left * 100}cqw - ${menuRight})`, textAlign: "center", paddingLeft: "0.1em" /* (its letter-spacing's trailing gap, evened) */ }}>{shown}</CounterLine>
    : <CounterLine data-notice="kaijuCount" data-notice-wrap={look.wrap == "wrap" ? "wrap" : "nowrap"} style={{ ...common, left: `calc(${menuRight} + ${KAIJU_COUNTER.gapH * 100}cqh)` }}>{shown}</CounterLine>;
};

// ---- the menu: one button, a glass sheet with Resume, Controls, the volume and Quit ----
const MenuButton = styled(Round)`
  pointer-events: auto;
  ${LIQUID_GLASS}
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14%;
  span {
    width: 46%;
    height: 7%;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.9);
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.4);
  }
`;
const Shade = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2147483610;
  pointer-events: auto;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${fadeIn} 200ms ease-out both;
`;
const Sheet = styled.div`
  ${LIQUID_GLASS}
  border-radius: 6cqh;
  padding: 4cqh 5cqh;
  display: flex;
  flex-direction: column;
  gap: 2.6cqh;
  min-width: 46cqh;
  max-height: 86cqh;
  overflow-y: auto;
  font-family: gameboy;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
`;
export const GlassButton = styled.button`
  ${LIQUID_GLASS}
  border-radius: 999px;
  padding: 2.4cqh 4cqh;
  font-family: gameboy;
  font-size: 4.2cqh;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
  cursor: pointer;
  touch-action: manipulation;
  &:active { transform: scale(0.96); }
`;
const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 3cqh;
  font-size: 3.6cqh;
  select { font-size: 3.2cqh; max-width: 60cqh; }
`;
const VolumeMeter = styled.div`
  flex: 1;
  height: 2.2cqh;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.15);
  overflow: hidden;
  div { height: 100%; background: linear-gradient(to right, #2dff6a, #c8ff6a); }
`;

/*
  The menu's Info (Jamie, 2026-12-14): the tile hierarchy (which power takes a tile), as the desktop's controls card has
  it, over the game; a tap anywhere closes it, back to the menu. "Tap to close" as an end's "Tap to continue" is drawn
  (Game's EndButton, TOUCH_END.button: "Kaiju Terminated").
*/
const InfoLayer = styled.div`
  position: fixed;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9dvh;
  background: rgba(4, 6, 8, 0.97);
`;
const TapToClose = styled.div`
  position: absolute;
  bottom: 10dvh;
  font-family: gameboy;
  font-size: 4.6dvh;
  padding: 2.6dvh 5dvh;
  color: #fbfbf0;
  background: #5c0013;
  border: 0.6dvh solid #ff5c8a;
`;
// (the row's size, height and room above and below, and "Tap to close"'s height: the /notices tool's, tileRowTouch)
const Info = ({ onClose }) => {
  const look = useNoticeLook("tileRowTouch", true);
  const { scale = 1, padTop = 0, padBottom = 0, titleUp = 0, noteDown = 0 } = look;
  return (
    <InfoLayer data-touch-info onPointerDown={event => { event.stopPropagation(); onClose(); }}>
      <TileHierarchy titleUp={titleUp} noteDown={noteDown} style={{ width: scale != 1 ? `calc(min(88vw, 190dvh) * ${scale})` : "min(88vw, 190dvh)", marginBottom: "14dvh", boxSizing: "content-box", ...(padTop ? { paddingTop: `${padTop}dvh` } : {}), ...(padBottom ? { paddingBottom: `${padBottom}dvh` } : {}), ...getTouchNoticeShift(look, "row") }} />
      <TapToClose style={getTouchNoticeShift(look, "close")}>Tap to close</TapToClose>
    </InfoLayer>
  );
};
// the /notices tool's preview of it, over the game
const InfoPreview = () => useNoticePreview("tileRowTouch") ? <Info onClose={() => {}} /> : null;

const Menu = ({ onClose, onControls, onQuit, canPause, layoutId, onLayout, onPlace = undefined }) => {
  const [volume, setVolume] = useState(VOLUME_LEVEL.value);
  const [isInfo, setIsInfo] = useState(false);
  const { isFormOpen } = useSnapshot(reportStore);
  useEffect(() => () => { reportStore.isFormOpen = false; }, []); // (the menu closed: the form with it)
  // (the one volume: the monitor's buttons and this meter always agree. Jamie, playtest 44)
  useEffect(() => onVolumeChange(() => setVolume(VOLUME_LEVEL.value)), []);
  const step = by => stepVolume(by);
  return (
    <Shade onPointerDown={event => event.target == event.currentTarget && (isFormOpen ? (reportStore.isFormOpen = false) : onClose())}>
      {/* Report Issue (Jamie, 2026-12-03): its form in the sheet's place; the button only when a report is open today */}
      {isFormOpen ? <Sheet><ReportIssueForm isTouch /></Sheet> : <Sheet>
        <GlassButton onClick={onClose}>{canPause ? "Resume" : "Back"}</GlassButton>
        {/* (no Controls on touch: Jamie, 2026-11-28) */}
        <Row>
          <GlassButton aria-label="Volume down" style={{ padding: "1.6cqh 3.4cqh" }} onClick={() => step(-1)}>-</GlassButton>
          <VolumeMeter><div style={{ width: `${(volume / VOLUME_LEVEL.steps) * 100}%` }} /></VolumeMeter>
          <GlassButton aria-label="Volume up" style={{ padding: "1.6cqh 3.4cqh" }} onClick={() => step(1)}>+</GlassButton>
        </Row>
        <GlassButton onClick={() => setIsInfo(true)}>Info</GlassButton>
        <ReportIssueButton as={GlassButton} isTouch style={{ fontSize: "3.2cqh", padding: "1.8cqh 3.4cqh" }} />
        {/* (Quit last, under the rest: only the dev-build tools after it. Jamie, 2026-12-14) */}
        <GlassButton onClick={() => { onClose(); onQuit(); }}>Quit</GlassButton>
        {getIsTuning() && (
          <>
            <Row>
              HUD
              <select value={layoutId} onChange={event => onLayout(event.target.value)}>
                {TOUCH_LAYOUT_IDS.map(id => <option key={id} value={id}>{TOUCH_LAYOUTS[id].name}</option>)}
              </select>
            </Row>
            <DeviceSelect />
            <PresetSelect />
            <VineFromSelect />
            {onPlace && <GlassButton onClick={onPlace}>Place HUD</GlassButton>}
            <ForgetPlacementButton />
          </>
        )}
      </Sheet>}
      {isInfo && <Info onClose={() => setIsInfo(false)} />}
    </Shade>
  );
};

// tuning: drop this device's own saved HUD placement for the game's (touchTuning.js forgetLocalTuning); only with one saved
export const ForgetPlacementButton = () => {
  useTouchTuning(); // (redrawn on a change)
  if (!getHasLocalTuning()) return null;
  return <GlassButton onClick={forgetLocalTuning}>Forget this device's HUD placement</GlassButton>;
};

// tuning: whose vine (powers 4 to 0) this screen shows: its own size's, or another's scaled to these powers 1 to 3
export const VineFromSelect = () => {
  useTouchTuning(); // (redrawn on a change)
  return (
    <Row>
      Vine 4-0
      <select value={getVineFromId() || "own"} onChange={event => setVineFromId(event.target.value)}>
        <option value="own">This size</option>
        {DEVICE_PRESETS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>
    </Row>
  );
};

// tuning: which size's tuning this screen uses ("auto": by its size, touchTuning.js)
export const PresetSelect = () => {
  const { preset } = useTouchTuning();
  const isForced = !!window.localStorage.getItem("kaiju-touch-preset");
  return (
    <Row>
      Size
      <select value={isForced ? preset.id : "auto"} onChange={event => setDevicePresetOverride(event.target.value)}>
        <option value="auto">Auto</option>
        {DEVICE_PRESETS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>
    </Row>
  );
};

/*
  The placement tool (Jamie, 2026-11-28; mobile step 3): the game paused, a handle on each part of the HUD. Drag one to
  move that part; with one chosen, - and + size it. The camera's zoom and the dialogue panel's width too. Each for this
  screen's size (touchTuning.js), saved into the game through the dev server.
*/
const PlacementShade = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: auto;
  background: rgba(0, 0, 0, 0.18);
  touch-action: none;
`;
const Handle = styled.div`
  position: absolute;
  translate: -50% -50%;
  min-width: 9cqh;
  height: 9cqh;
  padding: 0 2cqh;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: gameboy;
  font-size: 2.6cqh;
  white-space: nowrap;
  color: white;
  background: ${props => props.$isChosen ? "rgba(45, 255, 106, 0.55)" : "rgba(20, 30, 50, 0.55)"};
  border: 0.4cqh dashed ${props => props.$isChosen ? "#2dff6a" : "rgba(255, 255, 255, 0.8)"};
  touch-action: none;
  cursor: grab;
`;
const ToolBar = styled.div`
  ${LIQUID_GLASS}
  position: absolute;
  left: 50%;
  translate: -50% 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 1.4cqh 2.4cqh;
  max-width: 92cqw;
  padding: 1.6cqh 3cqh;
  border-radius: 3cqh;
  font-family: gameboy;
  font-size: 2.6cqh;
  color: white;
  pointer-events: auto;
  button { padding: 1.2cqh 2.6cqh; font-size: 2.8cqh; }
`;
const Ghost = styled.div`
  position: absolute;
  translate: -50% -50%;
  box-sizing: border-box;
  border-radius: 50%;
  border: 0.4cqh dashed ${props => props.$isChosen ? "#2dff6a" : "rgba(255, 255, 255, 0.6)"};
  background: ${props => props.$isChosen ? "rgba(45, 255, 106, 0.35)" : "rgba(20, 30, 50, 0.35)"};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: gameboy;
  font-size: 3cqh;
  color: white;
`;
// the vine's berries: powers 4 to 9, then 0 (the keys they're on at a desk)
const BERRY_KEYS = ["4", "5", "6", "7", "8", "9", "0"];
const getBerryIndex = chosen => {
  const match = /^berry (\d+)$/.exec(chosen || "");
  return match ? +match[1] : undefined;
};
const PlacementTool = ({ layout, layoutId, tuning, preset, onDone }) => {
  const layerRef = useRef(null);
  const [chosen, setChosen] = useState("powers");
  const [status, setStatus] = useState("");
  const [barAt, setBarAt] = useState(1); // (the bar's place, out of the way of what's being placed: top, middle, bottom)
  const drag = useRef(undefined);
  const startDrag = (group, event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setChosen(group);
    drag.current = { group, x: event.clientX, y: event.clientY };
  };
  const moveDrag = event => {
    if (!drag.current) return;
    const box = layerRef.current.getBoundingClientRect();
    const { group, x, y } = drag.current;
    const dx = (event.clientX - x) / box.width;
    const dy = (event.clientY - y) / box.height;
    drag.current = { group, x: event.clientX, y: event.clientY };
    const berry = getBerryIndex(group);
    if (berry !== undefined) setBerryTuning(layoutId, berry, now => ({ dx: now.dx + dx, dy: now.dy + dy }));
    else setHudGroupTuning(layoutId, group, now => ({ dx: now.dx + dx, dy: now.dy + dy }));
  };
  const endDrag = () => { drag.current = undefined; };
  // (a berry chosen: that one alone. Jamie, live-site playtest, 14)
  const tuneChosen = change => {
    const berry = getBerryIndex(chosen);
    if (berry !== undefined) setBerryTuning(layoutId, berry, change);
    else setHudGroupTuning(layoutId, chosen, change);
  };
  const resize = by => tuneChosen(now => ({ scale: Math.max(0.4, Math.min(2.5, now.scale * by)) }));
  const reset = () => tuneChosen(() => ({ dx: 0, dy: 0, scale: 1 }));
  const save = async () => {
    setStatus("Saving...");
    setStatus(await saveTouchTuning());
  };
  const extras = layout.extras;
  return (
    <PlacementShade ref={layerRef} data-placement-tool>
      {/* the vine's berries, where a Kaiju's powers 4 to 0 go (the final fight only): each one a ghost to drag and size,
          labelled with its key */}
      {Array.isArray(extras) && extras.map((one, k) => (
        <Ghost key={k} data-berry={k} $isChosen={chosen == `berry ${k}`} style={{ ...placeRound(one), touchAction: "none", cursor: "grab" }}
          onPointerDown={event => startDrag(`berry ${k}`, event)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
          {BERRY_KEYS[k]}
        </Ghost>
      ))}
      {HUD_GROUPS.filter(group => layout[group]).map(group => {
        const middle = getGroupMiddle(layout, group);
        return (
          <Handle key={group} $isChosen={chosen == group} style={{ left: `${middle.x * 100}cqw`, top: `${middle.y * 100}cqh` }}
            onPointerDown={event => startDrag(group, event)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
            {HUD_GROUP_LABELS[group]}
          </Handle>
        );
      })}
      <ToolBar style={{ top: `${[2, 30, 58][barAt]}cqh` }}>
        {/* (no brackets: the pixel font has none) */}
        <span>{preset.label}: {getShortSidePx()} px</span>
        <GlassButton aria-label="Move this bar" onClick={() => setBarAt(at => (at + 1) % 3)}>Move bar</GlassButton>
        <span>{getBerryIndex(chosen) !== undefined ? `Power ${BERRY_KEYS[getBerryIndex(chosen)]}` : HUD_GROUP_LABELS[chosen]}:</span>
        <GlassButton aria-label="Smaller" onClick={() => resize(1 / 1.06)}>-</GlassButton>
        <GlassButton aria-label="Bigger" onClick={() => resize(1.06)}>+</GlassButton>
        <GlassButton onClick={reset}>Reset</GlassButton>
        <span>Zoom:</span>
        <GlassButton aria-label="Zoom out" onClick={() => updatePresetTuning(now => ({ minTilePx: Math.max(14, now.minTilePx - 2) }))}>-</GlassButton>
        <span>{tuning.minTilePx}</span>
        <GlassButton aria-label="Zoom in" onClick={() => updatePresetTuning(now => ({ minTilePx: Math.min(80, now.minTilePx + 2) }))}>+</GlassButton>
        <span>Fight camera:</span>
        <GlassButton aria-label="Fight camera" onClick={() => updatePresetTuning(now => ({ fightCamera: now.fightCamera == "fixed" ? "follow" : "fixed" }))}>{tuning.fightCamera == "fixed" ? "Fixed" : "Follow"}</GlassButton>
        <span>Panel:</span>
        <GlassButton aria-label="Panel narrower" onClick={() => updatePresetTuning(now => ({ dialogueShare: Math.max(0.25, +(now.dialogueShare - 0.02).toFixed(2)) }))}>-</GlassButton>
        <span>{Math.round(tuning.dialogueShare * 100)}%</span>
        <GlassButton aria-label="Panel wider" onClick={() => updatePresetTuning(now => ({ dialogueShare: Math.min(0.55, +(now.dialogueShare + 0.02).toFixed(2)) }))}>+</GlassButton>
        <GlassButton onClick={save}>Save</GlassButton>
        <GlassButton onClick={onDone}>Done</GlassButton>
        {status && <span style={{ flexBasis: "100%", textAlign: "center", fontSize: "2.2cqh" }}>{status}</span>}
      </ToolBar>
    </PlacementShade>
  );
};

// dev: lay the game out as a phone, a tablet or a desktop ("auto": as detected)
export const DeviceSelect = () => (
  <Row>
    Device
    <select value={getIsDeviceForced() ? getDeviceKind() : "auto"} onChange={event => setDeviceOverride(event.target.value)}>
      <option value="auto">Auto</option>
      {DEVICE_KINDS.map(kind => <option key={kind} value={kind}>{kind}</option>)}
    </select>
  </Row>
);

/*
  'pd': the one played as (GameBoardPieceBase.getUiState), or none; 'isHudShowing': its health, powers and passives;
  'isStickShowing': the stick (it walks in a walking level too); 'isPowersShowing': the powers (none in a walking level);
  'objective': the words to run across the top; 'onDir' the stick's direction ('idle', 'up', 'up left'...); 'onPower'
  a power's index pressed; 'menu' { isOpen, onOpen, onClose, onControls, onQuit, canPause }.
*/
// 'isEnded': the fight won or lost: the stick and the buttons fade away and stay gone till the next (Jamie, playtest 43)
// 'isObjectiveRepeating', 'isObjectiveHeld', 'sceneKey': the objective's (Ticker)
// the vine's berry for key 7 (berries: 4 to 9, then 0), where the Hazmat Worker's Heal goes with his Wildfire (Jamie, 2026-12-16)
const BOB_HEAL_BERRY = 3;
export const TouchHud = ({ layoutId, onLayout, pd, isPaused, isHudShowing, isStickShowing, isPowersShowing, objective, onDir, onPower, menu, isEnded = false, isObjectiveRepeating = false, isObjectiveHeld = false, sceneKey = undefined, objectiveTop = undefined, kaijuCount = undefined, isMenuBottomLeft = false }) => {
  const [endStage, setEndStage] = useState(isEnded ? "gone" : "on"); // on, fading, gone
  useEffect(() => {
    if (!isEnded) return setEndStage("on");
    setEndStage(stage => stage == "gone" ? stage : "fading");
    const timer = setTimeout(() => setEndStage("gone"), END_FADE_MS);
    return () => clearTimeout(timer);
  }, [isEnded]);
  const isFading = endStage == "fading";
  if (endStage == "gone") isStickShowing = isHudShowing = false;
  // (this screen's size's moves and sizes on the layout: touchTuning.js)
  const { tuning, preset } = useTouchTuning();
  const tunedLayout = getTunedLayout(TOUCH_LAYOUTS[layoutId] || TOUCH_LAYOUTS[TOUCH_LAYOUT_IDS[0]], tuning.hud[layoutId], preset.hudScale || 1);
  // (a tablet's: the stick and the powers smaller and lower, as far from the sides as before. Jamie, iPad playtest 1, I2)
  const screen = getWindowSize(); // (read once a resize: touchTuning's getWindowSize)
  const thumbLayout = getThumbAnchoredLayout(tunedLayout, {
    scale: preset.thumbScale || 1,
    dropShare: (preset.thumbDropPx || 0) / screen.height,
    aspect: screen.width / screen.height
  });
  const ownLayout = getStickMovedLayout(thumbLayout, preset.stickCentre);
  // (while tuning, another size's vine if one's chosen in the menu: VineFromSelect. The placement tool keeps this size's)
  const vineFromId = getIsTuning() && getVineFromId();
  const layout = vineFromId && vineFromId != preset.id
    ? getVineMovedOnto(ownLayout, screen.width / screen.height, getPresetLayout(TOUCH_LAYOUTS[layoutId] || TOUCH_LAYOUTS[TOUCH_LAYOUT_IDS[0]], layoutId, vineFromId), PRESET_SCREENS[vineFromId].width / PRESET_SCREENS[vineFromId].height)
    : ownLayout;
  const [isPlacing, setIsPlacing] = useState(false);
  const countPreview = useNoticePreview("kaijuCount"); // (the Notices tool's)
  const abilities = (pd && pd.abilities) || [];
  /*
    The Hazmat Worker played as, with Wildfire, his fourth (Jamie, 2026-12-16; mock-up media/bob-fourth-power): his attack
    on the biggest bud, power 2's; Aegis on 1 and Dispel on 3 as they are; Heal on the vine's 7. Every button as big and
    where it is in the 10-power HUD. 'spots': each power's button, by its index (a key's); the rest as ever.
  */
  const isBobFour = !!pd && pd.gender == 'hazmat' && abilities.length == 4;
  const extras = isBobFour ? [] : abilities.slice(3);
  const bobSpots = isBobFour && layout.extras ? [layout.powers[0], layout.extras[BOB_HEAL_BERRY], layout.powers[2], layout.powers[1]] : undefined;
  // (for the NPCs of every touch fight, kept from under the stick and the power buttons: U8, live-site playtest 9. The
  // vine's berries only as many as there are powers past the three)
  setTouchHudCover({ ...layout, extras: bobSpots ? [bobSpots[1]] : (layout.extras || []).slice(0, extras.length) }, screen.width / screen.height);
  const isAlive = pd && !pd.isDead;
  // (no stick, no power buttons either: the talk before a fight showed them, with nothing to press them for. The menu
  // stays. Jamie, mobile playtest 2, M29)
  if (!isStickShowing) isPowersShowing = false;
  const { view: noticeView } = useSnapshot(noticeStore); // (the /notices tool's frame: the HUD's controls hidden, to see the notices alone)
  const isToolHidden = noticeView.isHudHidden;
  return (
    <Layer data-touch-hud>
      {/* ('isMenuBottomLeft': the avatar select's and the picker's, in the bottom left corner, as far from it as the top
          left one is from its corner. Jamie, live-site playtest) */}
      {!menu.isOpen && !isPlacing && !isToolHidden && <MenuButton aria-label="Menu" style={{ ...placeRound(isMenuBottomLeft ? { ...layout.menu, y: 1 - layout.menu.y } : layout.menu), pointerEvents: "auto" }} onClick={menu.onOpen}><span /><span /><span /></MenuButton>}
      {countPreview ? <KaijuCountLine menuSpot={layout.menu} healthSpot={layout.health} text={countPreview.text} />
        : kaijuCount && isHudShowing && !isFading && <KaijuCountLine menuSpot={layout.menu} healthSpot={layout.health} text={kaijuCount} />}
      <Ticker spot={layout.ticker} text={objective} isPaused={isPaused} isRepeating={isObjectiveRepeating} isHeld={isObjectiveHeld} sceneKey={sceneKey} top={objectiveTop} isEnded={isEnded} />
      <TickerPreview spot={layout.ticker} top={objectiveTop} />
      <InfoPreview />
      {isStickShowing && !isToolHidden && <Group $isFading={isFading}><Joystick spot={layout.joystick} onDir={onDir} /></Group>}
      {isHudShowing && isAlive && !isToolHidden && (
        <Group $isFading={isFading}>
          {/* (and the health: none in the talk before the first fight either. Jamie, mobile playtest 6, M78) */}
          {isStickShowing && <Health spot={layout.health} lives={pd.lives} modifier={pd.livesModifier} />}
          {/* (the passives go with the powers: none while there's no stick, the talk before the first fight. Jamie, mobile playtest 5, M61) */}
          {isPowersShowing && abilities.slice(0, layout.passives.length).map((ability, k) => <Passive key={k} spot={layout.passives[k]} ability={ability} isMasked={!!pd.isCharmed} />)}
          {isPowersShowing && bobSpots && abilities.map((ability, k) => (
            <PowerButton key={`bob ${k}`} spot={bobSpots[k]} ability={ability} isPaused={isPaused} onPress={() => onPower(k)} isMasked={!!pd.isCharmed} />
          ))}
          {isPowersShowing && !bobSpots && abilities.slice(0, layout.powers.length).map((ability, k) => (
            <PowerButton key={k} spot={layout.powers[k]} ability={ability} isPaused={isPaused} onPress={() => onPower(k)} isMasked={!!pd.isCharmed} />
          ))}
          {/* a Kaiju's powers past the three (the final fight): berries along a vine up and over the buds (touchLayouts' VINE_5) */}
          {isPowersShowing && extras.slice(0, layout.extras.length).map((ability, k) => (
            <PowerButton key={`extra ${k}`} spot={layout.extras[k]} ability={ability} isPaused={isPaused} onPress={() => onPower(k + 3)} />
          ))}
        </Group>
      )}
      {menu.isOpen && createPortal(<MenuLayer data-touch-menu><Menu {...menu} layoutId={layoutId} onLayout={onLayout} onPlace={menu.onPlaceStart && (() => { setIsPlacing(true); menu.onPlaceStart(); })} /></MenuLayer>, document.body)}
      {isPlacing && <PlacementTool layout={ownLayout} layoutId={layoutId} tuning={tuning} preset={preset} onDone={() => { setIsPlacing(false); menu.onPlaceEnd(); }} />}
    </Layer>
  );
};

// ---- a phone held upright: turn it sideways (Jamie: landscape only on phones) ----
const turn = keyframes`
  0%, 30% { transform: rotate(0deg); }
  60%, 100% { transform: rotate(-90deg); }
`;
const RotateCover = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  background: #000;
  color: #71ff71;
  font-family: gameboy;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6vw;
  text-align: center;
  font-size: 4.6vw;
  padding: 10vw;
  text-shadow: 0 0 6px #2dff6a;
`;
const PhoneShape = styled.div`
  width: 18vw;
  height: 32vw;
  border: 1.2vw solid #71ff71;
  border-radius: 3vw;
  box-shadow: 0 0 12px #2dff6a;
  animation: ${turn} 2.2s ease-in-out infinite alternate;
`;
export const RotatePrompt = ({ kind = "phone" }) => (
  <RotateCover>
    <PhoneShape />
    {`Turn your ${kind == "tablet" ? "tablet" : "phone"} sideways to play`}
  </RotateCover>
);
