import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import styled, { css, keyframes } from "styled-components";

/*
  A monitor's power (Jamie, 2026-11-14: "sell" the Kaiju-Vision monitor). Before it is first switched on the screen
  is dead: black glass with a faint reflection. Switched on, the picture opens like an old TV, the same as the
  doodads' switch-on: a dot, a bright line across, then the whole picture. Switched off: the picture squashes to a
  bright line, the line to a dot, a sparkle flares on it, and the glass is dead again.
*/
export const CRT = { onMs: 650, offMs: 700 };

const crtOn = keyframes`
  0% { transform: scale(0.01, 0.006); filter: brightness(5); opacity: 1; }
  30% { transform: scale(1.02, 0.006); filter: brightness(4); }
  60% { transform: scale(1, 1); filter: brightness(1.8); }
  100% { transform: scale(1, 1); filter: brightness(1); }
`;

const crtOff = keyframes`
  0% { transform: scale(1, 1); filter: brightness(1); opacity: 1; }
  35% { transform: scale(1.02, 0.006); filter: brightness(3); opacity: 1; }
  62% { transform: scale(0.01, 0.006); filter: brightness(5); opacity: 1; }
  72%, 100% { transform: scale(0, 0); opacity: 0; }
`;

const sparkle = keyframes`
  0%, 55% { opacity: 0; transform: translate(-50%, -50%) scale(0.2) rotate(0deg); }
  68% { opacity: 1; transform: translate(-50%, -50%) scale(1.3) rotate(25deg); }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(0) rotate(70deg); }
`;

// the picture: hidden while dead, opening or closing as the power comes and goes
export const PoweredPicture = styled.div`
  position: absolute;
  inset: 0;
  ${props => props.$isClipped && css`overflow: hidden; border-radius: inherit;`}
  /* (in a casing: all the picture, however high its own layers, under the casing, its tabs and the siren: the unlock cards,
     the fades to black, the Lab's computer were over them. Jamie, playtest 46) */
  ${props => props.$isUnderCasing && css`z-index: 0;`}
  /* (not visibility: a child setting its own visibility would show through the dead glass. Jamie found the avatar
     select's words showing before the switch-on) */
  ${props => props.$state == "dead" && css`opacity: 0; pointer-events: none;`}
  ${props => props.$state == "turningOn" && css`animation: ${crtOn} ${CRT.onMs}ms ease-out both;`}
  ${props => props.$state == "turningOff" && css`animation: ${crtOff} ${CRT.offMs}ms ease-in forwards;`}
`;

/*
  Off must look darker than on (Jamie, 2026-11-15: the dead glass was brighter than the powered picture, so switching
  on made the screen go darker). Dead: near black, only a faint reflection. On: the reflection, and a faint glow of
  lit phosphor from the middle over the picture, so switching on brightens it.
*/
const REFLECTION = opacity => `linear-gradient(125deg, transparent 20%, rgba(255, 255, 255, ${opacity}) 32%, transparent 44%)`;

// the dead screen: near-black glass, a faint reflection across it
export const DeadGlass = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background:
    ${REFLECTION(0.03)},
    radial-gradient(ellipse at 35% 30%, #08090a, #020203 70%);
`;

// the same reflection kept over the picture once it's on (Jamie: the avatar select and the power picker)
const glowUp = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Glare = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482985; /* over the picture's own layers, under the monitor's glass and casing */
  pointer-events: none;
  border-radius: inherit;
  background:
    ${REFLECTION(0.05)},
    radial-gradient(ellipse at 50% 45%, rgba(170, 190, 210, 0.07), transparent 70%);
  mix-blend-mode: screen;
  animation: ${glowUp} ${CRT.onMs}ms ease-out both;
`;

const Sparkle = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0;
  height: 0;
  pointer-events: none;
  opacity: 0;
  animation: ${sparkle} ${CRT.offMs}ms linear forwards;
  box-shadow: 0 0 1cqw 0.6cqw white, 0 0 2.5cqw 1.2cqw #80EF80;
  &::before, &::after {
    content: '';
    position: absolute;
    left: -6cqw;
    top: -0.2cqw;
    width: 12cqw;
    height: 0.4cqw;
    background: radial-gradient(closest-side, white, #80EF80 45%, transparent);
  }
  &::after { transform: rotate(90deg); }
`;

// the power's state from on/off: a first 'off' is dead (no switch-off), and a first 'on' is simply on
export const useCrtPower = isOn => {
  const [state, setState] = useState(isOn ? "on" : "dead");
  const last = useRef(isOn); // (a change only: React's StrictMode runs this twice on mount)
  useLayoutEffect(() => {
    if (last.current === isOn) return;
    last.current = isOn;
    // (no sound either way: the power-on's taken out in playtest 46, the switch-off's in playtest 47, everywhere. Jamie)
    if (isOn) {
      setState("turningOn");
      const timeout = setTimeout(() => setState("on"), CRT.onMs);
      return () => clearTimeout(timeout);
    }
    setState("turningOff");
    const timeout = setTimeout(() => setState("dead"), CRT.offMs);
    return () => clearTimeout(timeout);
  }, [isOn]);
  return state;
};

// where what's on the monitor's screen goes: its picture (under its casing, ticker and buttons), else the screen, else the
// page (Jamie, 2026-12-04: the credits were over the casing's buttons)
export const getScreenPicture = () => document.querySelector("[data-play-screen] > [data-screen-picture]") || document.querySelector("[data-play-screen]") || document.body;
// a screen's picture, behind dead glass until it is switched on
// 'hasGlare': the glass's reflection stays over the picture once it's on
// 'isUnderCasing': the picture a layer of its own, under the casing round it
export const CrtScreen = ({ isOn, isClipped = false, hasGlare = false, isUnderCasing = false, children }) => {
  const state = useCrtPower(isOn);
  return (
    <>
      {state != "on" && <DeadGlass />}
      <PoweredPicture data-screen-picture $state={state} $isClipped={isClipped} $isUnderCasing={isUnderCasing}>{children}</PoweredPicture>
      {state == "turningOff" && <Sparkle />}
      {hasGlare && state != "dead" && <Glare />}
    </>
  );
};

// fits a fixed-size design (width x height, in px) into its parent, centered, scaled to fit
// (measured before it's first drawn, and hidden until its parent has a size: on a phone the avatar select showed a frame
// at the design's own size, the avatars big and beside their tanks, before it fit. Jamie, mobile playtest 4, M57)
export const ScaleToFit = ({ width, height, children }) => {
  const ref = useRef(null);
  const [scale, setScale] = useState(undefined);
  useLayoutEffect(() => {
    const parent = ref.current && ref.current.parentElement;
    if (!parent) return;
    const fit = () => {
      const fitted = Math.min(parent.clientWidth / width, parent.clientHeight / height);
      if (fitted > 0) setScale(fitted);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [width, height]);
  return (
    <div ref={ref} style={{ position: "absolute", left: "50%", top: "50%", width, height, transform: `translate(-50%, -50%) scale(${scale || 1})`, opacity: scale ? undefined : 0 }}>
      {children}
    </div>
  );
};

/*
  Touch (Jamie, 2026-12-16): the notices that come up mid-play over the touch HUD's controls, never under them, and never
  in the way of a tap (no pointer events at all). A fixed layer just above the HUD's ('TOUCH_NOTICE_Z'), kept on the
  screen's picture: an outer box on the picture's own size container (the box its notices' cqw and cqh are of), and in
  it a box where the picture is (the one their % are of), so each notice is drawn as big and where it was.
*/
const TOUCH_NOTICE_Z = 2147483601; // (the touch HUD's layer: 2147483600)
const NoticeLayerOuter = styled.div`
  position: fixed;
  z-index: ${TOUCH_NOTICE_Z};
  pointer-events: none;
  container-type: size;
  & * { pointer-events: none !important; }
`;
const NoticeLayerInner = styled.div`
  position: absolute;
`;
const findSizeContainer = element => {
  for (let at = element; at && at != document.body; at = at.parentElement) {
    // (cqw: the nearest container of either kind; the notices are sized in cqw)
    if (["size", "inline-size"].includes(getComputedStyle(at).containerType)) return at;
  }
  return document.documentElement;
};
export const TouchNoticeLayer = () => {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  useEffect(() => {
    const place = () => {
      const picture = getScreenPicture();
      const outer = outerRef.current, inner = innerRef.current;
      if (!picture || !outer || !inner) return;
      const box = findSizeContainer(picture).getBoundingClientRect();
      const own = picture.getBoundingClientRect();
      Object.assign(outer.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
      Object.assign(inner.style, { left: `${own.left - box.left}px`, top: `${own.top - box.top}px`, width: `${own.width}px`, height: `${own.height}px` });
    };
    place();
    // (the picture's box moves with the layout: checked now and then, and on any resize)
    const timer = setInterval(place, 500);
    window.addEventListener("resize", place);
    return () => { clearInterval(timer); window.removeEventListener("resize", place); };
  }, []);
  return <NoticeLayerOuter ref={outerRef}><NoticeLayerInner ref={innerRef} data-touch-notice-layer /></NoticeLayerOuter>;
};
// where a notice that comes up mid-play goes: on touch, that layer (once it's there); otherwise the screen's picture
export const getNoticeLayer = isTouch => (isTouch && document.querySelector("[data-touch-notice-layer]")) || getScreenPicture();
