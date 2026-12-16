import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { TileHierarchy } from "./TileHierarchy";

/*
  The controls card (Jamie, 2026-12-13): his two keyboard pictures side by side on the main monitor, the keys to press
  in yellow, each labelled here. Hovered, a picture grows and moves in toward the monitor's middle; the other shrinks
  and moves out to its edge; off it, both slide back. "Confirm" (or Enter) closes it.
  '123': the usual three powers (WASD and the numpad's 1 to 3, or the number row's 1 to 3 and the arrows).
  '10': the player's Kaiju at the end, all ten powers (the numpad's, or the number row's).
  Desktop only: a touch screen has its own controls (Game: openControls, isControlsCardShown).
*/

// the pictures' own size: each label is placed by the pixel it sits on, as a share of these
const PICTURE = { width: 1813, height: 597 };

// each yellow key's middle, in the pictures' pixels (they are the same keyboard, from the same place, in all four)
const DIGIT_XS = [307, 382, 458, 535, 612, 690, 768, 846, 925, 1003];
const KEY_SPOTS = {
  ...Object.fromEntries("1234567890".split("").map((label, k) => [`Digit${label}`, { label, x: DIGIT_XS[k], y: 160 }])),
  KeyW: { label: "W", x: 412, y: 228 },
  KeyA: { label: "A", x: 322, y: 297 },
  KeyS: { label: "S", x: 405, y: 297 },
  KeyD: { label: "D", x: 488, y: 297 },
  // (the arrows as carets: a triangle character became an emoji on some screens. Jamie, playtest 44)
  ArrowUp: { caret: "up", x: 1560, y: 362 },
  ArrowLeft: { caret: "left", x: 1505, y: 452 },
  ArrowDown: { caret: "down", x: 1598, y: 452 },
  ArrowRight: { caret: "right", x: 1692, y: 452 },
  // the numpad, a little further right each row down: the keyboard is seen at an angle
  ...Object.fromEntries([[7, 8, 9], [4, 5, 6], [1, 2, 3]].flatMap((row, r) => row.map((n, c) => [`Numpad${n}`, { label: `${n}`, x: 1395 + r * 15 + c * 78, y: [85, 148, 213][r] }]))),
  Numpad0: { label: "0", x: 1480, y: 275 }
};

const DIGITS = "1234567890".split("");
const ARROWS = ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"];
const WASD = ["KeyW", "KeyA", "KeyS", "KeyD"];

export const CONTROLS_CARDS = {
  "123": [
    { src: "/controls/WASD123.png", alt: "W A S D to move, the numpad's 1, 2 and 3 for your powers", keys: [...WASD, "Numpad1", "Numpad2", "Numpad3"] },
    { src: "/controls/Arrows123.png", alt: "The number keys 1, 2 and 3 for your powers, the arrow keys to move", keys: ["Digit1", "Digit2", "Digit3", ...ARROWS] }
  ],
  "10": [
    { src: "/controls/WASD10.png", alt: "W A S D to move, the numpad's 0 to 9 for your ten powers", keys: [...WASD, ...DIGITS.map(n => `Numpad${n}`)] },
    { src: "/controls/Arrows10.png", alt: "The number keys 1 to 0 for your ten powers, the arrow keys to move", keys: [...DIGITS.map(n => `Digit${n}`), ...ARROWS] }
  ]
};

// where each picture sits, as shares of the row's width: at rest, and with one hovered (Jamie: the gaps kept, never
// touching each other or the monitor's edge)
const LAYOUT = {
  edge: 5.5, // the gap at each side of the screen, in % of the row (clear of the casing's inner edge)
  gap: 4, // between the two
  restWidth: 42.5,
  bigWidth: 60,
  smallWidth: 25,
  tinyWidth: 30 // (both, side by side, while the tile row is hovered)
};
const getPlace = (index, hovered) => {
  const { edge, gap, restWidth, bigWidth, smallWidth, tinyWidth } = LAYOUT;
  if (hovered === null) return index == 0 ? { left: 50 - gap / 2 - restWidth, width: restWidth } : { left: 50 + gap / 2, width: restWidth };
  if (hovered == TILES) return index == 0 ? { left: 50 - gap / 2 - tinyWidth, width: tinyWidth } : { left: 50 + gap / 2, width: tinyWidth };
  const isBig = index == hovered;
  const width = isBig ? bigWidth : smallWidth;
  // the small one out at its edge; the big one beside it, the gap between
  if (index == 0) return { left: isBig ? 100 - edge - smallWidth - gap - bigWidth : edge, width };
  return { left: isBig ? edge + smallWidth + gap : 100 - edge - smallWidth, width };
};

const ROW_HEIGHT = (LAYOUT.bigWidth * PICTURE.height) / PICTURE.width; // in % of the row's width: room for the big one

/*
  The tile hierarchy's row under the pictures (Jamie, 2026-12-14), hovered as they are: a picture hovered, it shrinks as
  one; the row hovered, it grows (upward) and both pictures shrink, every one kept to its own proportions. The pictures'
  row gives up as much height as the tile row takes, so the whole stays put and "Confirm" never moves.
*/
const TILES = "tiles";
const TILES_WIDTH = { rest: 70, small: 52, big: 86 }; // in % of the row's width
const TILES_HEIGHT_SHARE = 0.185; // the tile row's height, as a share of its width (TileHierarchy's sizes, with its padding above and below)
const ROWS_HEIGHT = ROW_HEIGHT + TILES_WIDTH.rest * TILES_HEIGHT_SHARE; // the two rows' height together, always
const getTilesWidth = hovered => hovered === null ? TILES_WIDTH.rest : hovered == TILES ? TILES_WIDTH.big : TILES_WIDTH.small;
const getRowHeight = hovered => Math.max(ROWS_HEIGHT - getTilesWidth(hovered) * TILES_HEIGHT_SHARE, (LAYOUT.tinyWidth * PICTURE.height) / PICTURE.width);

// in the main monitor's screen, under its casing, glass and knob as the game is (Jamie, 2026-12-13: it sat over the
// monitor); the casing's buttons stay in reach (Controls, pressed again, does nothing: Game's openControls)
const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483647;
  container-type: size;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4.5cqh;
  font-family: gameboy;
  color: #e6e8ec;
  background: rgba(4, 6, 8, 0.86);
  user-select: none;
`;

const Heading = styled.div`
  font-size: 3.2cqw;
  letter-spacing: 0.3cqw;
`;

const Row = styled.div`
  position: relative;
  width: 100%;
  height: 0;
  transition: padding-bottom 0.35s ease;
`;
// (the pictures and the tile row: a pointer, as they grow on hover: Jamie, 2026-12-15)
const TilesRow = styled.div`
  cursor: pointer;
  transition: width 0.35s ease;
`;

const Picture = styled.div`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  aspect-ratio: ${PICTURE.width} / ${PICTURE.height};
  container-type: inline-size;
  cursor: pointer;
  transition: left 0.35s ease, width 0.35s ease;
  img {
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
`;

// a key's label, over its yellow key: dark on the yellow, lit at its edge so it still reads under a see-through hand
const KeyLabel = styled.span`
  position: absolute;
  transform: translate(-50%, -50%);
  font-size: 3.2cqw;
  line-height: 1;
  color: #15130a;
  text-shadow: 0 0 0.35cqw rgba(255, 244, 150, 0.95), 0 0 0.12cqw rgba(255, 244, 150, 0.95);
  pointer-events: none;
`;

const ConfirmButton = styled.button`
  padding: 1.4cqw 4.6cqw;
  font-family: gameboy;
  font-size: 2.7cqw;
  letter-spacing: 0.3cqw;
  color: #04140b;
  background: #6dffa0;
  border: none;
  cursor: pointer;
  box-shadow: 0 0 1.8cqw rgba(109, 255, 160, 0.6);
  transition: background 0.12s ease, box-shadow 0.12s ease, transform 0.08s ease;
  &:hover {
    background: #a8ffc6;
    box-shadow: 0 0 3cqw rgba(109, 255, 160, 0.9);
  }
  &:active {
    transform: scale(0.94);
    background: #ffffff;
    box-shadow: 0 0 1cqw rgba(109, 255, 160, 0.9);
  }
`;

// the tile row's look (its own width multiplied, the move, the room above and below: cqh, the monitor screen's height)
export const getTileRowLook = (look, style) => {
  if (!look) return style;
  const { scale = 1, dy = 0, padTop = 0, padBottom = 0 } = look;
  return {
    ...style,
    ...(scale != 1 ? { width: `calc(${style.width} * ${scale})` } : {}),
    ...(dy ? { translate: `0 ${dy}cqh` } : {}),
    ...(padTop ? { paddingTop: `${padTop}cqh` } : {}),
    ...(padBottom ? { paddingBottom: `${padBottom}cqh` } : {})
  };
};

const Keyboard = ({ src, alt, keys, place, onEnter, onLeave }) => (
  <Picture style={{ left: `${place.left}%`, width: `${place.width}%` }} onMouseEnter={onEnter} onMouseLeave={onLeave}>
    <img src={src} alt={alt} draggable={false} />
    {keys.map(code => {
      const { label, caret, x, y } = KEY_SPOTS[code];
      return (
        <KeyLabel key={code} style={{ left: `${(x / PICTURE.width) * 100}%`, top: `${(y / PICTURE.height) * 100}%` }}>
          {caret ? <i className={`fa fa-caret-${caret}`} aria-hidden="true" /> : label}
        </KeyLabel>
      );
    })}
  </Picture>
);

// "[ENTER]" beside "Confirm", as on the dialogue panel's green buttons (DialogueLogPanel's EnterKey): Enter closes the card
// (Game's Enter handler presses the card's [data-enter] first). gameboy has no brackets: these are a monospace's
const EnterKey = styled.span`
  margin-left: 0.8em;
  color: #c24f00;
`;
const Bracket = styled.span`
  font-family: "Courier New", Courier, monospace;
  font-weight: bold;
  font-size: 1.4em;
  line-height: 0;
`;

// 'kind': '123' or '10' (CONTROLS_CARDS). 'look': the tile row's, from the /notices tool (noticeLooks: tileRowDesktop):
// its width multiplied, moved up or down, and room added above and below (in % of the screen's height)
export const ControlsOverlay = ({ kind = "123", onClose, look = undefined }) => {
  const [hovered, setHovered] = useState(null);
  // the screen's picture, under the casing (CrtScreen's [data-screen-picture]): found from where the card is put, in the
  // monitor's frame. Until then (and with no monitor), it stays where it is put.
  const anchorRef = useRef(null);
  const [screen, setScreen] = useState(undefined); // undefined: not looked yet; false: no monitor
  useLayoutEffect(() => {
    const frame = anchorRef.current && anchorRef.current.parentElement;
    setScreen((frame && frame.querySelector("[data-play-screen] [data-screen-picture]")) || false);
  }, []);
  const cards = CONTROLS_CARDS[kind] || CONTROLS_CARDS["123"];
  const card = (
    <Backdrop data-controls-card={kind}>
      <Heading>Hover for info</Heading>
      <Row style={{ paddingBottom: `${getRowHeight(hovered)}%` }}>
        {cards.map((card, index) => (
          <Keyboard key={card.src} {...card} place={getPlace(index, hovered)} onEnter={() => setHovered(index)} onLeave={() => setHovered(null)} />
        ))}
      </Row>
      <TilesRow data-notice="tileRowDesktop" style={getTileRowLook(look, { width: `${getTilesWidth(hovered)}%` })} onMouseEnter={() => setHovered(TILES)} onMouseLeave={() => setHovered(null)}>
        <TileHierarchy titleUp={(look && look.titleUp) || 0} noteDown={(look && look.noteDown) || 0} />
      </TilesRow>
      <ConfirmButton type="button" data-enter onClick={onClose}>Confirm<EnterKey><Bracket>[</Bracket>ENTER<Bracket>]</Bracket></EnterKey></ConfirmButton>
    </Backdrop>
  );
  return (
    <>
      <span ref={anchorRef} hidden />
      {screen ? createPortal(card, screen) : screen === false ? card : null}
    </>
  );
};
