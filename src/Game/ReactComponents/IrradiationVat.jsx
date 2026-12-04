import React, { useEffect, useRef, useState } from "react";
import { DesignBox } from "./GameBoard/PlayWindow";
import { createPortal } from "react-dom";
import { PlayConsole, SideFrame, FLY_OFF } from "./AbilityPicker";
import styled, { keyframes } from "styled-components";
import { PIECES_INFO } from "Utils/gameState";
import { SpeechBalloon } from "Game/ReactComponents/GameBoard/SceneElements";
import { getDialogueLine } from "Game/DataClasses/Dialogue/dialogue";
import { DIRECTIVE_COLOR, directivePulse } from "./AvatarChoice";
import { ElectricArcs } from "./ElectricArcs";
import { playSfx, SOUND_REVIEW } from "Utils/sfx";
import { DEFAULT_GIRL_SCREAM, getSampleMs, loadSamples, playSample } from "Utils/sampleSfx";
import { setAmbience } from "Utils/ambience";

// what the Lab Tech says as the color takes (Dialogue/dialogue.json)
const VAT_PRAISE = getDialogueLine('labIntro.vatPraise');

/*
  The Lab's color screen. The avatar hangs over a vat of light. Pick a color, and irradiate them:
  they are lowered in, and come back up glowing that color.
*/
const VAT_LOOK = {
  dunkMs: 900,
  holdMs: 500,
  praiseMs: 2800, // how long the off-screen voice's words stay up
  praiseBaseWidth: 1600, // the screen width its balloon is drawn for
  praiseScale: 1.8, // and this much bigger than that
  praisePan: "-7%" // the scene slides left as they speak: they are off to the right
};

/*
  The dunk's voices (Jamie, 2026-12-01, recorded sounds: Utils/sampleSfx): the avatar screams as they touch the fluid
  ('touchMs' into the dip: its feet reach the brim about halfway down), Girl's higher ('girlRate'). Once they're back up
  and the scream is over, the Lab Tech's "wow", a short or a long one at random.
*/
const VAT_VOICES = { touchMs: 450, girlRate: 1.25, wows: ["lab-tech-wow-short", "lab-tech-wow-long"], screamGain: 0.9, wowGain: 1 };
// (Girl's: the take picked at /sounds, pitched up with the voice kept: Jamie, 2026-12-04; its volume edit)
const getGirlScream = () => (SOUND_REVIEW["vat-scream-girl"] || {}).clip || DEFAULT_GIRL_SCREAM;
const getScream = avatar => {
  if (avatar != "girl") return { id: "vat-scream", rate: 1, gain: VAT_VOICES.screamGain };
  const id = getGirlScream();
  const edits = ((SOUND_REVIEW["vat-scream-girl"] || {}).edits || {})[id] || {};
  return { id, rate: 1, gain: VAT_VOICES.screamGain * Math.pow(10, (edits.volume || 0) / 20) };
};
// when the wow comes, from the dip's start (ms)
const getWowAt = avatar => Math.max(VAT_LOOK.dunkMs * 2 + VAT_LOOK.holdMs, VAT_VOICES.touchMs + getSampleMs(getScream(avatar).id, 1));

const hsvToHex = (hue, saturation, value) => {
  const getChannel = shift => {
    const k = (shift + hue / 60) % 6;
    const channel = value - value * saturation * Math.max(Math.min(k, 4 - k, 1), 0);
    return Math.round(channel * 255).toString(16).padStart(2, "0");
  };
  return `#${getChannel(5)}${getChannel(3)}${getChannel(1)}`;
};

const hexToHsv = hex => {
  const [r, g, b] = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const hue = !range ? 0 : max == r ? ((g - b) / range + 6) % 6 : max == g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { hue: Math.round(hue * 60), saturation: max ? range / max : 0, value: max };
};

// where the fluid spills over the brim of the vat, in percent of the screen
const DRIPS = [[23, 1, 9, 2.3], [31, 0.7, 14, 3.1], [38, 1.3, 7, 1.9], [47, 0.8, 16, 3.7], [56, 1.1, 10, 2.6], [63, 0.7, 13, 3.3], [71, 1.2, 8, 2.1], [76, 0.8, 12, 2.9]];
const BUBBLES = [[25, 0.9, 1.7, 0], [33, 0.6, 2.3, 0.8], [41, 1.1, 1.9, 0.3], [50, 0.7, 2.6, 1.2], [58, 1, 2.1, 0.5], [66, 0.6, 1.8, 1.5], [74, 0.9, 2.4, 0.2]];
const FOAM = Array.from({ length: 30 }, (_, n) => [21 + n * 1.97, 0.7 + (n * 7 % 5) * 0.16]);

const dripFall = keyframes`
  0% { transform: scaleY(0.25); }
  70% { transform: scaleY(1); }
  100% { transform: scaleY(0.8); }
`;

const bubbleRise = keyframes`
  0% { transform: translateY(0) scale(0.6); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translateY(-14cqh) scale(1.1); opacity: 0; }
`;

const foamBob = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-0.35cqw); }
`;

const Drip = styled.div`
  position: absolute;
  top: 71%;
  transform-origin: 50% 0;
  background: var(--vat-color);
  box-shadow: inset 0.15cqw 0 0 rgba(255, 255, 255, 0.4);
  animation: ${dripFall} ease-in-out infinite alternate;
`;

const Bubble = styled.div`
  position: absolute;
  top: 70%;
  background: var(--vat-color);
  box-shadow: inset 0.12cqw 0.12cqw 0 rgba(255, 255, 255, 0.7);
  animation: ${bubbleRise} linear infinite;
`;

const Foam = styled.div`
  position: absolute;
  top: 69.6%;
  background: var(--vat-color);
  box-shadow: inset 0.1cqw 0.1cqw 0 rgba(255, 255, 255, 0.6);
  animation: ${foamBob} 1.3s ease-in-out infinite;
`;

const beamFlicker = keyframes`
  0%, 100% { opacity: 0.9; }
  40% { opacity: 1; }
  70% { opacity: 0.8; }
`;

// on the monitor's screen, like everything in the game. sizes are fractions of the screen (cqw, cqh).
const Page = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482980;
  border-radius: 1.8cqw;
  overflow: hidden;
  background: black;
  font-family: gameboy;
  color: #d9dade;
`;

const Layer = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

// straight, hard edged beams rising out of the vat
const Beams = styled.div`
  position: absolute;
  left: 22%;
  right: 22%;
  top: 42%;
  height: 36%;
  pointer-events: none;
  mix-blend-mode: screen;
  background:
    repeating-linear-gradient(90deg, var(--vat-color) 0 0.5cqw, transparent 0.5cqw 1.1cqw, var(--vat-color) 1.1cqw 1.3cqw, transparent 1.3cqw 3.2cqw);
  -webkit-mask-image: linear-gradient(to top, black 10%, transparent 100%);
  mask-image: linear-gradient(to top, black 10%, transparent 100%);
  animation: ${beamFlicker} 0.3s steps(3) infinite;
`;

const Glow = styled.div`
  position: absolute;
  left: 12%;
  right: 12%;
  top: 48%;
  height: 40%;
  pointer-events: none;
  mix-blend-mode: screen;
  background: radial-gradient(closest-side, var(--vat-color), transparent);
`;

const Hanging = styled.div`
  position: absolute;
  left: 50%;
  top: 0;
  width: 0;
  height: 60%;
  transition: transform ${VAT_LOOK.dunkMs}ms ease-in-out;
`;

const Cable = styled.div`
  position: absolute;
  left: -0.15cqw;
  bottom: 12cqw;
  width: 0.3cqw;
  height: 100cqh;
  background: linear-gradient(90deg, #1b1c20, #6a6d74, #1b1c20);
`;

// (sized from the screen, so the whole of them hangs in view, the cable above their head: Jamie, playtest 40. It was
// twice its sprite's px, which put their head past the screen's top in a smaller window)
const FIGURE = { shareOfHeight: 0.5, frameHeight: 230 };
const Figure = styled.div`
  position: absolute;
  left: -76px;
  bottom: -2cqw;
  width: 152px;
  height: 230px;
  transform: scale(var(--figure-scale, 2));
  transform-origin: 50% 100%;
  background-position: 0 -460px;
  background-repeat: no-repeat;
`;

// the room, which slides a little as the off-screen voice speaks
const Scene = styled.div`
  position: absolute;
  inset: 0;
  transition: transform 0.7s ease-in-out;
`;
// (the vat in the screen's design box: today's size on a wider screen; the room's back wall mirrored out to the sides,
// a little darker, the vat itself only in the middle. Layout phase 2; the Page was the container, the whole screen)
const VatBox = styled(DesignBox)`
  container-type: size;
`;
const VAT_SIDES = { brightness: 0.6 };

/*
  On the vat (Jamie, playtest 33): midway between the end of the longest drip (DRIPS: from 71%, 16% long, so 87%) and
  the screen's bottom, in the avatar select's directive color, its glow pulsing every 1.5 s as "Choose your
  character" does. It rides the room as it slides.
*/
const LONGEST_DRIP_END = 71 + Math.max(...DRIPS.map(([, , height]) => height));
const Heading = styled.div`
  position: absolute;
  top: ${(LONGEST_DRIP_END + 100) / 2}%;
  left: 0;
  right: 0;
  transform: translateY(-50%) translateY(-2.6cqw); /* (higher: Jamie, playtest 39, and 2026-11-25; was -1.2cqw) */
  font-size: 3.5cqw; /* (bigger: Jamie, playtests 34 and 39, and 2026-11-25; was 1.6, then 2.3, then 2.9) */
  letter-spacing: 0.15cqw;
  text-align: center;
  color: ${DIRECTIVE_COLOR};
  animation: ${directivePulse} 1.5s ease-in-out infinite;
  pointer-events: none;
`;

// from someone off to the right
const PraiseSpot = styled.div`
  position: absolute;
  left: 86%;
  top: 46%;
  width: 0;
  height: 0;
`;

// the picker, on the side monitor's screen (Jamie, playtest 25: the same set as beside the power picker)
const Panel = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1cqw;
  padding: 1.4cqw 1.6cqw;
  box-sizing: border-box;
  font-family: gameboy;
  background: #050607;
`;

const PanelTitle = styled.div`
  font-size: 0.85cqw;
  letter-spacing: 0.08cqw;
  color: #ffd24a;
`;

// (under the main monitor, which is z 5 in the frame, as beside the power picker: Jamie, playtest 34, they were over it)
const SideUnits = styled.div`
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  & > * { pointer-events: auto; }
`;

const Picker = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1cqw;
`;

const ColorField = styled.div`
  position: relative;
  height: 15cqw;
  cursor: crosshair;
  touch-action: none;
  background: linear-gradient(to top, black, transparent), linear-gradient(to right, white, transparent);
`;

const Cursor = styled.div`
  position: absolute;
  width: 0.7cqw;
  height: 0.7cqw;
  transform: translate(-50%, -50%);
  border: 0.12cqw solid white;
  border-radius: 50%;
  box-shadow: 0 0 0 0.08cqw black;
  pointer-events: none;
`;

const HueSlider = styled.input`
  width: 100%;
  height: 1.6cqw;
  margin: 0;
  -webkit-appearance: none;
  appearance: none;
  background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
`;

const HexInput = styled.input`
  padding: 0.5cqw;
  font-family: gameboy;
  font-size: 1.1cqw;
  color: #d9dade;
  background: #111214;
  border: 0.1cqw solid #5a5d64;
`;

// 'backLabel': its way out (multiplayer's: Ready, after picking the color)
// 'isReadyMain' (multiplayer): Ready is the console's main button, lit and wired, Dunk beside it (Jamie)
// 'isDunkReady' (multiplayer's matches: Jamie): Ready alone, centred and pulsing; it dunks them (their color as it is,
// changed or not) and then goes on; no glow on them till they're dunked
// 'actions' (multiplayer's, before a match: Jamie, mp playtest 2): the side units stay where they are from the picker,
// the color on the side monitor's screen as it switches over, the console's Play the vat's (it dunks them and goes on);
// 'actions.current' is given { play } for it, 'onBusy' told when it can't be pressed. Leaving: 'onClose' at once (the
// game flies the side units off)
// a touch screen's color panel (mobile step 2: in the Agent's panel, between his words and its button; Jamie): no
// title, no hex field, the square filling the room and a thick hue strip to drag
const TOUCH_PICKER = { hueDvh: 6, thumbDvh: 7.5 };
/*
  (Jamie, playtest 43) the touch shot: in closer, from the bottom (the bottom's as it was), so about a head and a half
  of rope shows over them; the vat lit round its edge in white, set off from the dark room
*/
const TOUCH_SHOT = { scale: 1.21, vatGlow: "drop-shadow(0 0 0.5cqw rgba(255, 255, 255, 0.75)) drop-shadow(0 0 1.6cqw rgba(255, 255, 255, 0.35))" };
const TouchPanel = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 2dvh;
  & > div:first-child { flex: 1; height: auto; min-height: 0; }
  input[type="range"] {
    height: ${TOUCH_PICKER.hueDvh}dvh;
    border-radius: 1dvh;
    touch-action: none;
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: ${TOUCH_PICKER.thumbDvh * 0.6}dvh;
    height: ${TOUCH_PICKER.thumbDvh}dvh;
    border-radius: 0.8dvh;
    background: transparent;
    border: 0.6dvh solid white;
    box-shadow: 0 0 0 0.3dvh black;
  }
  input[type="range"]::-moz-range-thumb {
    width: ${TOUCH_PICKER.thumbDvh * 0.6}dvh;
    height: ${TOUCH_PICKER.thumbDvh}dvh;
    border-radius: 0.8dvh;
    background: transparent;
    border: 0.6dvh solid white;
  }
`;

// 'isTouch' (mobile step 2): the color panel as above; 'onColor': told each color as it's picked (the Agent's panel's
// CANCEL / CONFIRM goes by it); 'actions' then also carries 'leave'
export const IrradiationVat = ({ avatar, startColor, onIrradiate, onClose, backLabel = "Back to Lab", isReadyMain = false, isDunkReady = false, actions = undefined, onBusy = (_isBusy) => {}, isTouch = false, onColor = (_color) => {} }) => {
  const isInPlace = !!actions;
  const [sideScreen, setSideScreen] = useState(null);
  useEffect(() => {
    if (!isInPlace) return;
    let frameId;
    let last = null;
    const find = () => {
      const screen = document.querySelector('[data-side-screen="vat"]');
      if (screen !== last) {
        last = screen;
        setSideScreen(screen);
      }
      frameId = requestAnimationFrame(find);
    };
    find();
    return () => cancelAnimationFrame(frameId);
  }, []);
  const fieldRef = useRef(null);
  // the hanging figure's scale: FIGURE.shareOfHeight of the screen's height
  const sceneRef = useRef(null);
  const [figureScale, setFigureScale] = useState(2);
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || typeof ResizeObserver == "undefined") return;
    const observer = new ResizeObserver(() => setFigureScale((FIGURE.shareOfHeight * scene.clientHeight) / FIGURE.frameHeight));
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);
  const firstColor = startColor || PIECES_INFO[avatar].color; // whatever color they are now
  const [hue, setHue] = useState(() => hexToHsv(firstColor).hue);
  const [spot, setSpot] = useState(() => hexToHsv(firstColor));
  const [color, setColor] = useState(firstColor);
  const [avatarColor, setAvatarColor] = useState(isDunkReady ? undefined : startColor);
  const [isDunked, setIsDunked] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isPraising, setIsPraising] = useState(false);
  // (Jamie, playtest 33: the side units swing away on leaving, as beside the power picker; the screen's fade (450 ms)
  // starts as they go, so they're gone by the time it's black)
  const [isLeaving, setIsLeaving] = useState(false);
  const leave = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    if (isInPlace) onClose();
    else setTimeout(onClose, Math.max(0, FLY_OFF.ms - 450));
  };

  const moveSpot = ({ clientX, clientY, buttons }) => {
    if (!buttons) return;
    const rect = fieldRef.current.getBoundingClientRect();
    const saturation = Math.max(Math.min((clientX - rect.left) / rect.width, 1), 0);
    const value = 1 - Math.max(Math.min((clientY - rect.top) / rect.height, 1), 0);
    setSpot({ saturation, value });
    setColor(hsvToHex(hue, saturation, value));
  };

  const changeHue = nextHue => {
    setHue(nextHue);
    setColor(hsvToHex(nextHue, spot.saturation, spot.value));
  };

  const [isGoing, setIsGoing] = useState(false);
  const dunkThenGo = () => {
    if (isBusy || isLeaving || isGoing) return;
    setIsGoing(true); // (Back off from here on)
    irradiate();
    // (touch: the lab tech's words read in full before it goes: Jamie, playtest 43)
    // (and not before the lab tech's wow has started: Jamie, 2026-12-01)
    setTimeout(leave, Math.max(VAT_LOOK.dunkMs * 2 + VAT_LOOK.holdMs + (isTouch ? VAT_LOOK.praiseMs + 200 : 600), getWowAt(avatar) + 500));
  };
  if (isInPlace) actions.current = { play: dunkThenGo, leave };
  useEffect(() => { onColor(color); }, [color]);
  useEffect(() => { onBusy(isBusy || isLeaving || isGoing); }, [isBusy, isLeaving, isGoing]);
  // the vat bubbling while it's up, and the scream on the dip (Jamie, 2026-11-26)
  useEffect(() => {
    const timer = setInterval(() => setAmbience({ vat: 0.7 }, "vat"), 120);
    return () => { clearInterval(timer); setAmbience({}, "vat"); };
  }, []);
  // the recorded voices, ready before the first dunk
  useEffect(() => { loadSamples(["vat-scream", getGirlScream(), ...VAT_VOICES.wows]); }, []);
  const irradiate = () => {
    // the scream as they touch the fluid (the made one if the recording isn't ready), then the lab tech's wow
    setTimeout(() => {
      const scream = getScream(avatar);
      if (!playSample(scream.id, { rate: scream.rate, gain: scream.gain }) && !playSample("vat-scream", { rate: avatar == "girl" ? VAT_VOICES.girlRate : 1, gain: VAT_VOICES.screamGain })) playSfx("vat-dip-scream");
    }, VAT_VOICES.touchMs);
    const wow = VAT_VOICES.wows[Math.floor(Math.random() * VAT_VOICES.wows.length)];
    setTimeout(() => playSample(wow, { gain: VAT_VOICES.wowGain }), getWowAt(avatar));
    setIsBusy(true);
    setIsDunked(true);
    setIsPraising(false);
    setTimeout(() => {
      setAvatarColor(color);
      onIrradiate(color);
      setIsDunked(false);
    }, VAT_LOOK.dunkMs + VAT_LOOK.holdMs);
    setTimeout(() => {
      setIsBusy(false);
      setIsPraising(true);
    }, VAT_LOOK.dunkMs * 2 + VAT_LOOK.holdMs);
    setTimeout(() => setIsPraising(false), VAT_LOOK.dunkMs * 2 + VAT_LOOK.holdMs + VAT_LOOK.praiseMs);
  };

  const colorPanel = isTouch ? (
      <TouchPanel>
        <ColorField
          ref={fieldRef}
          aria-label="Color"
          style={{ backgroundColor: hsvToHex(hue, 1, 1) }}
          onPointerDown={moveSpot}
          onPointerMove={moveSpot}
        >
          <Cursor style={{ left: `${spot.saturation * 100}%`, top: `${(1 - spot.value) * 100}%`, width: "3dvh", height: "3dvh", borderWidth: "0.5dvh" }} />
        </ColorField>
        <HueSlider aria-label="Hue" type="range" min="0" max="359" value={hue} onChange={e => changeHue(Number(e.target.value))} />
      </TouchPanel>
  ) : (
      <Panel>
        <PanelTitle>Color:</PanelTitle>
        <Picker>
          <ColorField
            ref={fieldRef}
            aria-label="Color"
            style={{ backgroundColor: hsvToHex(hue, 1, 1) }}
            onPointerDown={moveSpot}
            onPointerMove={moveSpot}
          >
            <Cursor style={{ left: `${spot.saturation * 100}%`, top: `${(1 - spot.value) * 100}%` }} />
          </ColorField>
          <HueSlider aria-label="Hue" type="range" min="0" max="359" value={hue} onChange={e => changeHue(Number(e.target.value))} />
          <HexInput aria-label="Hex" value={color} onChange={e => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setColor(e.target.value)}
            onKeyDown={e => { if (e.key == "Escape") { e.stopPropagation(); e.currentTarget.blur(); } }} /* (Esc leaves the box, for the arrow keys' buttons: Jamie, playtest 38) */ />
        </Picker>
      </Panel>
  );
  return createPortal(
    <Page style={{ "--vat-color": color }}>
      <VatBox data-vat-box>
      <Scene ref={sceneRef} style={{ transform: `${isPraising ? `translateX(${VAT_LOOK.praisePan})` : ""}${isTouch ? ` scale(${TOUCH_SHOT.scale})` : ""}` || "none", transformOrigin: "50% 100%", "--figure-scale": figureScale }}>
      <Layer src="/levels/vat-room.png" style={{ left: "-100%", transform: "scaleX(-1)", filter: `brightness(${VAT_SIDES.brightness})` }} />
      <Layer src="/levels/vat-room.png" style={{ left: "100%", transform: "scaleX(-1)", filter: `brightness(${VAT_SIDES.brightness})` }} />
      <Layer src="/levels/vat-room.png" />
      <Beams />
      <Glow />
      <Hanging style={{ transform: isDunked ? "translateY(52cqh)" : "none" }}>
        <Cable />
        <Figure style={{ backgroundImage: `url(/${PIECES_INFO[avatar].spriteSheetSrc})`, filter: avatarColor ? `drop-shadow(0 0 12px ${avatarColor}) drop-shadow(0 0 3px ${avatarColor})` : "none" }} />
      </Hanging>
      <Layer src="/levels/vat-front.png" style={isTouch ? { filter: TOUCH_SHOT.vatGlow } : undefined} />
      {FOAM.map(([left, size], index) => (
        <Foam key={index} style={{ left: `${left}%`, width: `${size}cqw`, height: `${size}cqw`, animationDelay: `${-index * 0.17}s` }} />
      ))}
      {DRIPS.map(([left, width, height, seconds]) => (
        <Drip key={left} style={{ left: `${left}%`, width: `${width}cqw`, height: `${height}%`, animationDuration: `${seconds}s` }} />
      ))}
      {BUBBLES.map(([left, size, seconds, delay]) => (
        <Bubble key={left} style={{ left: `${left}%`, width: `${size}cqw`, height: `${size}cqw`, animationDuration: `${seconds}s`, animationDelay: `${delay}s` }} />
      ))}
      <Heading><ElectricArcs text="Pick Your Color">Pick Your Color</ElectricArcs></Heading>
      </Scene>
      {isPraising && <PraiseSpot><SpeechBalloon name={VAT_PRAISE.name} text={VAT_PRAISE.text} x={0} y={0} isFlipped scale={(document.querySelector("[data-vat-box]") || document.querySelector("[data-play-screen]") || document.body).clientWidth / VAT_LOOK.praiseBaseWidth * VAT_LOOK.praiseScale} /></PraiseSpot>}
      </VatBox>
      {isInPlace ? (sideScreen && createPortal(colorPanel, sideScreen)) : createPortal(<SideUnits>
        <SideFrame isLeaving={isLeaving}>
        {colorPanel}
        </SideFrame>
        {/* Irradiate and Back to Lab on the power picker's console (Jamie, playtest 25) */}
        {isDunkReady
          ? <PlayConsole isReady={!isBusy && !isLeaving} playLabel="Ready" onPlay={dunkThenGo} isLeaving={isLeaving} />
          : isReadyMain
          ? <PlayConsole isReady={!isBusy && !isLeaving} playLabel={backLabel} onPlay={leave} onBack={irradiate} isBackDisabled={isBusy || isLeaving} isLeaving={isLeaving} backLabel="Dunk" />
          : <PlayConsole isReady={!isBusy && !isLeaving} playLabel="Dunk" /* (Jamie, playtest 34: was Irradiate, too big for the console) */ onPlay={irradiate} onBack={leave} isBackDisabled={isBusy || isLeaving} isLeaving={isLeaving} backLabel={backLabel} />}
      </SideUnits>, document.querySelector("[data-game-frame]") || document.body)}
    </Page>,
    document.querySelector("[data-play-screen]") || document.body
  );
};
