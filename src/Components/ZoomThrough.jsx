import React, { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { ROOM, ROOM_HANDOFF, RoomExtras, RoomMonitor } from "./RoomScene";
import { getTrialViewZoom } from "Game/ReactComponents/GameBoard/PlayWindow";
import { getSafeArea } from "Utils/stage";
import { getIsTouchLayout } from "Utils/device";
import { DeadGlass } from "./CrtPower";

// Leave (Jamie): the way back to the landing is the zoom backwards, quicker; set before the landing shows
// 'fromView': the room's box (px) as the game page's pull-back left it, the way back blending on from there
// (Jamie, playtest 47: the way back is one steady pull with an ease-in, no hold in the room: 'ms' long, its zoom (as a
// log) going as 1 - t^'easePower', slow in the room at first and quick through the city's close-up at the end)
// (Jamie, playtest 49: the city's close-up lingered at the end, with the title showing over it: the city's part is
// 'cityMs' of it now, carrying on at the pace the pull had and speeding up through it)
export const ZOOM_BACK = { isPending: false, speed: 1.7, cityFadeMs: 500, fromView: undefined, blendMs: 700, ms: 4200, easePower: 2.2, cityMs: 700 };
// the way back's zoom (as a log) at a time: the room and the window eased in, then the city in its own 'cityMs'
const getZoomBackAt = (elapsed, totalSpan, citySpan) => {
  const firstMs = ZOOM_BACK.ms - ZOOM_BACK.cityMs;
  const outer = totalSpan - citySpan;
  if (elapsed < firstMs) return citySpan + outer * (1 - Math.pow(elapsed / firstMs, ZOOM_BACK.easePower));
  const v = Math.min(1, (elapsed - firstMs) / ZOOM_BACK.cityMs);
  const carried = Math.min(citySpan, (outer * ZOOM_BACK.easePower / firstMs) * ZOOM_BACK.cityMs); // (the pace it had, over the city's time)
  return citySpan - carried * v - (citySpan - carried) * v * v;
};

/*
  The landing's extreme zoom (Jamie, 2026-11-16): after the logo's zoom and the clouds, one camera push through three
  pictures, each zooming and blending into the next: the city (into Jamie's lit window), the window (into its top two
  panes), then the room behind them, where it stops: the monitor's spot right of the lamp, the clock and the coffee in
  shot (the game page then puts the monitor there: RoomScene).
  The push is one zoom, counted in its log (so it feels steady). Each picture takes over at the zoom where its first
  view matches the last one's end: 'span', its own zoom (as a log) to its 'target' (shares of the picture), which moves
  to the screen's middle as it zooms. A picture blends in over 'blendSpan' of zoom before it takes over, its edges
  feathered (a soft oval) so its rectangle never shows, opening up as it takes over (Jamie: a blend by their alphas).
*/
export const ZOOM_THROUGH = {
  fadeInMs: 450, // the first picture, as the clouds sweep past
  blendSpan: 0.8,
  pictures: [
    // Jamie's window: the lit four-pane one in the grey tower, middle (about 26 px of 1365 wide)
    { src: "/zoom-scene/1-city.png", target: { x: 727 / 1365, y: 430 / 768 }, span: Math.log(20), ms: 3000 }, // (eases in: longer, was 2200)
    // the top two panes: just where the room picture is in them (scripts/apartmentWindow.py: its top left at 449, 157,
    // at 0.348), so the room takes over seamlessly (layout phase 3; was 0.511, 0.337, a little above the old drawing)
    // 'inner': the next picture's place in this one (its top left, as shares; its size, as a share): while the next
    // blends in, it's held exactly there, so the two never slide past each other (Jamie, layout phase 3)
    { src: "/zoom-scene/2-window.png", target: { x: (449 + 1365 * 0.348 / 2) / 1365, y: (157 + 768 * 0.348 / 2) / 768 }, span: Math.log(1 / 0.348), ms: 700 /* (Jamie, 2026-11-27: the push seemed to slow from the city into the window. At 1200 ms its pace was below the city's, so the city sped up, then slowed into it; at 700 the city only speeds up into it) */, inner: { x: 449 / 1365, y: 157 / 768, scale: 0.348 } },
    // to the monitor's spot (worked out for the screen). (Jamie, 2026-11-24: a long, slow, steady push in, to take in the
    // room: was 1.5 s. The way back keeps its quick 'backMs')
    // (the way back from the game too: the whole push backwards, ~5 s, on the room's picture with its own monitor, not the
    // live one. Jamie, 2026-11-25; was a quick 'backMs' of 1500, sped up)
    // (Jamie, playtest 45: it held too long at the end: 1.5 s shorter, was 5500; the way back as it was)
    { src: ROOM.src, target: undefined, span: undefined, ms: 4000, backMs: 5500 * 1.7, isBackAsIn: true }
  ],
  // the room's push: in at the window's pace (the first 'catch' of its zoom in the first moments), then a slow, steady
  // glide that eases to a stop at the monitor
  roomEase: { catch: 0.4, catchPower: 6, glidePower: 1.6 },
  size: ROOM.size
};

// ('isBack': the way back, with each picture's 'backMs' where it has one)
// the black light's stutters in the push into the room (Jamie, 2026-11-25): when, from the zoom's start (ms into the
// room's own push, which starts once the city and the window are done)
const ROOM_FLICKERS_MS = [600, 1800, 3000]; // (in the shorter push: playtest 45; was 700, 2400, 4000)
const getRoomFlickersMs = startMs => {
  const roomStart = startMs + ZOOM_THROUGH.pictures.slice(0, -1).reduce((sum, { ms }) => sum + ms, 0);
  return ROOM_FLICKERS_MS.map(ms => roomStart + ms);
};
const getPushMs = (isBack = false) => ZOOM_THROUGH.pictures.reduce((sum, { ms, backMs }) => sum + (isBack && backMs ? backMs : ms), 0);
// the way back's length, and when its city has faded (the landing's skyline zooms back out from there: MainMenu)
export const getZoomBackMs = () => ZOOM_BACK.ms;
export const getZoomThroughMs = startMs => startMs + getPushMs();

/*
  The room's last view: as the game page will have it, the monitor (about 0.8 of the screen's height, in its middle)
  standing in its spot. In the pictures' frame (it covers the screen): its zoom, and the picture's point at the middle.
*/
/*
  A touch screen's (Jamie, playtest 44): on past the monitor's spot, into the room picture's own monitor until its dark
  screen fills the view ('screenShare': the screen's share of the monitor's height), then black, then the game's start
  screen. No live monitor over it.
*/
/*
  (Jamie, mobile playtest 3, M36: tighter, the room picture's screen alone, no casing, then a fade to what the start
  screen opens on: its turn-on starts from the dead glass (CrtPower's DeadGlass), so the fade ends on that)
  'screen': the room picture's screen (its px, just inside the dark rim), which ends up covering the view
*/
export const TOUCH_ZOOM_END = { screen: { left: 340, top: 250, right: 755, bottom: 560 }, blackMs: 600 };
const getRoomEnd = (isTouch = false) => {
  // (the monitor's height from the stage's safe area, as the game frame's is: layout phase 1; the same at the reference
  // window. The pictures still cover the whole window)
  const screen = { width: window.innerWidth, height: window.innerHeight };
  const safeHeight = getSafeArea().height;
  const frameWidth = Math.max(screen.width, screen.height * (ROOM.size.width / ROOM.size.height));
  const glass = TOUCH_ZOOM_END.screen;
  const k = isTouch
    ? Math.max(screen.width / (glass.right - glass.left), screen.height / (glass.bottom - glass.top)) // (covering the view)
    : (0.8 * getTrialViewZoom() * safeHeight) / ROOM.monitor.height; // screen px for the picture's px (smaller with ?zoom=)
  const zoom = (k * ROOM.size.width) / frameWidth;
  const middle = isTouch
    ? { x: (glass.left + glass.right) / 2, y: (glass.top + glass.bottom) / 2 }
    : { x: ROOM.monitor.centerX, y: ROOM.monitor.bottom - ROOM.monitor.height / 2 };
  return { span: Math.log(Math.max(zoom, 1.05)), target: { x: middle.x / ROOM.size.width, y: middle.y / ROOM.size.height } };
};

const ROOM_EDGE_SHARE = 2.5; // (as RoomScene's ROOM_EDGE_FADE, in %)
const smooth = x => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

const zoomToBlack = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const ToBlack = styled.div`
  position: absolute;
  inset: 0;
  z-index: 5;
  animation: ${zoomToBlack} ${TOUCH_ZOOM_END.blackMs}ms ease-in both;
`;
const Stage = styled.div`
  position: fixed;
  inset: 0;
  z-index: 15;
  overflow: hidden;
  pointer-events: none;
`;

// the pictures' frame: their shape, covering the screen, centered
const Frame = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: max(100vw, calc(100vh * ${ZOOM_THROUGH.size.width / ZOOM_THROUGH.size.height}));
  aspect-ratio: ${ZOOM_THROUGH.size.width} / ${ZOOM_THROUGH.size.height};
  transform: translate(-50%, -50%);
`;

const Picture = styled.div`
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
  opacity: 0;
  background-size: 100% 100%;
  image-rendering: pixelated;
  will-change: transform, opacity;
`;

/*
  The zoom's clouds (Jamie, after the Simpsons' opening): a few, quick and sparse, sweeping in from both sides and on
  past the camera as it zooms, adding detail to the logo's city as it comes, a little distraction as the logo fades out
  and the city's picture fades in. Not the cloud transition (they never cover the screen). Each: its side, its height
  (share of the screen), its size (vh), its delay.
*/
const CLOUDS = {
  ms: 1100,
  startMs: 650, // after the key
  puffs: [
    { side: -1, y: 0.2, size: 20, delay: 0 }, { side: 1, y: 0.3, size: 24, delay: 60 },
    { side: -1, y: 0.72, size: 26, delay: 120 }, { side: 1, y: 0.78, size: 20, delay: 170 },
    { side: -1, y: 0.46, size: 16, delay: 220 }, { side: 1, y: 0.08, size: 18, delay: 260 }
  ]
};
const sweep = keyframes`
  0% { transform: translate(calc(var(--side) * 70vw), 0) scale(0.6); opacity: 0; }
  25% { opacity: 0.8; }
  60% { opacity: 0.7; }
  100% { transform: translate(calc(var(--side) * 30vw), 0) scale(2); opacity: 0; }
`;
const Puff = styled.div`
  position: absolute;
  left: 50%;
  aspect-ratio: 2 / 1;
  margin-left: calc(var(--size) * -1);
  margin-top: calc(var(--size) * -0.5);
  /* a pixel-edged cloud: a few round lobes, white to a lavender underside */
  background:
    radial-gradient(circle at 30% 60%, #f4f0ff 0 28%, transparent 29%),
    radial-gradient(circle at 52% 42%, #ffffff 0 30%, transparent 31%),
    radial-gradient(circle at 72% 62%, #ebe4ff 0 25%, transparent 26%),
    radial-gradient(ellipse 48% 22% at 50% 78%, #c9bde8 0 98%, transparent 100%);
  image-rendering: pixelated;
  filter: drop-shadow(0 calc(var(--safe-h) * 0.006) 0 rgba(120, 96, 170, 0.45));
  opacity: 0;
  animation: ${sweep} ${CLOUDS.ms}ms cubic-bezier(0.3, 0, 0.6, 1) forwards;
`;
// 'isReverse': the way back, the sweep played backwards (from by the camera out to the sides), from 'startMs'
const Clouds = ({ isReverse = false, startMs = CLOUDS.startMs }) => (
  <>
    {CLOUDS.puffs.map(({ side, y, size, delay }, k) => (
      <Puff key={k} style={{ top: `${y * 100}%`, width: `calc(var(--safe-h) * ${size * 2 / 100})`, "--size": `calc(var(--safe-h) * ${size / 100})`, "--side": side, animationDelay: `${startMs + delay}ms`, animationDirection: isReverse ? "reverse" : undefined, animationFillMode: isReverse ? "both" : undefined }} />
    ))}
  </>
);

// 'startMs': when the push starts after the key (as the clouds sweep past); 'onDone': it's over, in the room
// 'isReverse': backwards, from the room out to the city, which then fades away to the landing
export const ZoomThrough = ({ isOn, startMs, onDone, isReverse = false }) => {
  const refs = useRef([]);
  const isTouchIn = getIsTouchLayout() && !isReverse;
  const [isBlack, setIsBlack] = useState(false);
  const frameRef = useRef(null);
  useEffect(() => {
    if (!isOn) return;
    const fromView = isReverse ? ZOOM_BACK.fromView : undefined;
    ZOOM_BACK.fromView = undefined;
    const room = getRoomEnd(isTouchIn);
    const pictures = ZOOM_THROUGH.pictures
      .map(picture => picture.span === undefined ? { ...picture, ...room } : picture)
      .map(picture => (isReverse && picture.backMs ? { ...picture, ms: picture.backMs } : picture));
    const pushMs = getPushMs(isReverse);
    // the zoom (as a log) at a time into the push: each picture's span in its own time, steady; the last eases to a stop
    const getZoomAt = ms => {
      let zoom = 0;
      let left = ms;
      for (const [k, { span, ms: own }] of pictures.entries()) {
        if (left >= own) {
          zoom += span;
          left -= own;
          continue;
        }
        const share = left / own;
        // the first eases in (Jamie, playtest 29: a slow, dramatic start), speeding up to just the next one's pace as it
        // hands over: a cubic with no speed at its start and the next picture's at its end
        if (k == 0 && pictures.length > 1) {
          const next = pictures[1];
          const endSlope = Math.max(0.2, Math.min(2.8, ((next.span / next.ms) * own) / span));
          return zoom + span * ((3 - endSlope) * share * share + (endSlope - 2) * share * share * share);
        }
        if (k == pictures.length - 1 && (!isReverse || pictures[k].isBackAsIn)) {
          const { catch: caught, glidePower } = ZOOM_THROUGH.roomEase;
          // (its catch starts at just the window's pace, whatever the room's span on this screen: no step down. Jamie,
          // 2026-11-27)
          const before = pictures[k - 1];
          const catchPower = before ? Math.max(1.5, ((before.span / before.ms) * own / span - (1 - caught) * glidePower) / caught) : ZOOM_THROUGH.roomEase.catchPower;
          return zoom + span * (caught * (1 - Math.pow(1 - share, catchPower)) + (1 - caught) * (1 - Math.pow(1 - share, glidePower)));
        }
        return zoom + span * (k == pictures.length - 1 ? 1 - Math.pow(1 - share, 2) : share);
      }
      return zoom;
    };
    const totalSpan = pictures.reduce((sum, { span }) => sum + span, 0);
    /*
      (a phone's or tablet's: the city and the window drawn by their backgrounds, each picture's box kept the screen's
      size, and not by scaling the box. Scaled 20x, the city's box, and the window's feathered mask, were layers many
      times the screen's size, and an iPhone SE's tab gave out in the zoom: Jamie, live-site playtest 11. The room keeps
      its scale: the monitor, lights and clock are in it.) 'frameSize': the pictures' box in pixels, kept on a resize
    */
    const isBackgroundZoom = getIsTouchLayout();
    const frameSize = { width: 0, height: 0 };
    const measureFrame = () => {
      const box = frameRef.current && frameRef.current.getBoundingClientRect();
      if (box) Object.assign(frameSize, { width: box.width, height: box.height });
    };
    measureFrame();
    window.addEventListener("resize", measureFrame);
    const start = performance.now();
    let frameId;
    let blackTimer;
    let isDone = false;
    const run = () => {
      const elapsed = performance.now() - start;
      // (the way back: the time left, and its own zoom, one ease-in from the room out to the city: playtest 47)
      const into = isReverse ? Math.max(0, ZOOM_BACK.ms - elapsed) : Math.max(0, elapsed - startMs);
      const zoom = isReverse ? getZoomBackAt(elapsed, totalSpan, pictures[0].span) : getZoomAt(Math.min(into, pushMs));
      let before = 0;
      let lastView; // (the picture before's, this frame)
      let coveredBelow = 0; // (the last picture to have taken over: those before it are wholly under it)
      pictures.forEach(({ target, span }, k) => {
        const element = refs.current[k];
        const own = zoom - before; // this picture's own zoom, as a log
        before += span;
        if (!element) return;
        const scale = Math.exp(own);
        const share = Math.max(0, Math.min(1, own / span));
        const focus = { x: 0.5 + (target.x - 0.5) * share, y: 0.5 + (target.y - 0.5) * share };
        let view = { x: 0.5 - scale * focus.x, y: 0.5 - scale * focus.y, scale };
        // (blending in, before it takes over: held where it is in the picture before, if that says where)
        const inner = k > 0 && pictures[k - 1].inner;
        if (inner && own < 0 && lastView) view = { x: lastView.x + lastView.scale * inner.x, y: lastView.y + lastView.scale * inner.y, scale: lastView.scale * inner.scale };
        lastView = view;
        // backwards, the room starts where the game page left it and blends onto the way back's path
        if (fromView && k == pictures.length - 1 && frameRef.current) {
          const frame = frameRef.current.getBoundingClientRect();
          const from = { x: (fromView.left - frame.left) / frame.width, y: (fromView.top - frame.top) / frame.height, scale: fromView.width / frame.width };
          const t = smooth(elapsed / ZOOM_BACK.blendMs);
          view = { x: from.x + (view.x - from.x) * t, y: from.y + (view.y - from.y) * t, scale: from.scale + (view.scale - from.scale) * t };
        }
        const isDrawnByBackground = isBackgroundZoom && k < pictures.length - 1;
        if (isDrawnByBackground) {
          // (the same picture, the same place: its background the size and at the spot the scaled box would have been)
          const size = `${view.scale * 100}% ${view.scale * 100}%`;
          const at = `${view.x * frameSize.width}px ${view.y * frameSize.height}px`;
          element.style.transform = "none";
          element.style.backgroundSize = size;
          element.style.backgroundPosition = at;
          element.style.backgroundRepeat = "no-repeat";
          // (its feathered mask, as it blends in, on the picture and not the screen)
          element.style.maskSize = element.style.webkitMaskSize = size;
          element.style.maskPosition = element.style.webkitMaskPosition = at;
          element.style.maskRepeat = element.style.webkitMaskRepeat = "no-repeat";
        } else element.style.transform = `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.scale})`;
        if (k == 0) {
          element.style.opacity = String(isReverse
            ? smooth(into / ZOOM_BACK.cityFadeMs)
            : elapsed >= startMs ? smooth((elapsed - startMs) / ZOOM_THROUGH.fadeInMs) : 0);
          return;
        }
        // backwards, the room starts as dark as it was behind the monitor and brightens as it pulls away
        if (isReverse && k == pictures.length - 1) element.style.filter = `brightness(${ROOM.brightness + (1 - ROOM.brightness) * smooth(elapsed / 700)})`;
        const blend = smooth((own + ZOOM_THROUGH.blendSpan) / ZOOM_THROUGH.blendSpan);
        element.style.opacity = String(blend);
        // feathered while it blends in: a soft oval, opening to the whole picture as it takes over
        const mask = blend < 1 ? `radial-gradient(ellipse 75% 75% at 50% 50%, black ${30 + 70 * blend}%, transparent 100%)` : "none";
        // (once the room has taken over, its edges fade to black, as the game page's room's do: where the room doesn't
        // reach the screen's edge (a wide window), the dark shows, not the pictures before it. Jamie, 2026-11-27)
        const isRoomOver = k == pictures.length - 1 && blend >= 1;
        const edgeMask = `linear-gradient(to right, transparent, black ${ROOM_EDGE_SHARE}%, black ${100 - ROOM_EDGE_SHARE}%, transparent), linear-gradient(to bottom, transparent, black ${ROOM_EDGE_SHARE}%, black ${100 - ROOM_EDGE_SHARE}%, transparent)`;
        element.style.maskImage = isRoomOver ? edgeMask : mask;
        element.style.webkitMaskImage = isRoomOver ? edgeMask : mask;
        element.style.maskComposite = isRoomOver ? "intersect" : "";
        element.style.webkitMaskComposite = isRoomOver ? "source-in" : "";
        if (blend >= 1) coveredBelow = k;
        if (k == pictures.length - 1 && frameRef.current) frameRef.current.parentElement.style.background = isRoomOver ? "black" : "";
      });
      // a picture wholly under one that has taken over is hidden: it would go on growing (the city to ~57x as the room
      // comes in), a third full-screen layer drawn at a huge size, and an iPhone's tab gave out there (Jamie, mobile
      // playtest 6, M76: "a problem repeatedly occurred" as the room showed)
      refs.current.forEach((element, k) => { if (element) element.style.visibility = k < coveredBelow ? "hidden" : ""; });
      if (isReverse) {
        if (into > 0) frameId = requestAnimationFrame(run);
        else if (!isDone) {
          isDone = true;
          onDone && onDone();
        }
      } else if (into < pushMs) {
        frameId = requestAnimationFrame(run);
      } else if (!isDone && isTouchIn) {
        // (touch: black, then on: TOUCH_ZOOM_END)
        isDone = true;
        setIsBlack(true);
        blackTimer = setTimeout(() => onDone && onDone(), TOUCH_ZOOM_END.blackMs);
      } else if (!isDone) {
        isDone = true;
        // where the room is on the screen now, for the game page to start from
        const last = refs.current[pictures.length - 1];
        if (last) {
          const box = last.getBoundingClientRect();
          ROOM_HANDOFF.view = { left: box.left, top: box.top, width: box.width };
        }
        onDone && onDone();
      }
    };
    frameId = requestAnimationFrame(run);
    return () => { cancelAnimationFrame(frameId); clearTimeout(blackTimer); window.removeEventListener("resize", measureFrame); };
  }, [isOn]);

  if (!isOn) return null;
  return (
    <Stage aria-hidden="true">
      <Frame ref={frameRef}>
        {ZOOM_THROUGH.pictures.map(({ src }, k) => (
          <Picture key={src} ref={element => { refs.current[k] = element; }} style={{ backgroundImage: `url(${src})` }}>
            {k == ZOOM_THROUGH.pictures.length - 1 && <><RoomExtras blackLightBurstsAtMs={isReverse ? [] : getRoomFlickersMs(startMs)} />{!isTouchIn && <RoomMonitor />}</>}
          </Picture>
        ))}
      </Frame>
      {isReverse ? <Clouds isReverse startMs={getZoomBackMs() - 650} /> : <Clouds />}
      {isBlack && <ToBlack><DeadGlass /></ToBlack>}
    </Stage>
  );
};
