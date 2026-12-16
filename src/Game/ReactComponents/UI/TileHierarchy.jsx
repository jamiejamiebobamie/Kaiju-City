import React from "react";
import styled, { keyframes } from "styled-components";
import { TILE_STATUS_RANKS, TILE_STATUSES_AND_ABILITY_DATA } from "Utils/gameState";

/*
  The tile-status hierarchy (Jamie, 2026-12-14): which power takes a tile when two meet on it. In play it was never
  shown, only learnt by playing; here it is, on the controls card (desktop) and the touch menu's Info. A row of tiles as
  the board draws them, weakest on the left, each overwriting all those on its left (TILE_STATUS_RANKS: the lowest
  rank wins; the same rank, at random), Teleport's portals last on the right: nothing takes them.
  Only the powers a player can have: not Water (no longer a power), nor the bosses' ghosts, sea creatures and flood.
  Fire's tile fades between the player's fire and the Kaiju's (same rank): 2s each way, held 1s at each.
*/
const POWERS = ["love", "bubble", "wink", "death", "lightning", "ice", "metal", "fire", "wood"];
const PORTAL = "glass";

const byElement = element => TILE_STATUSES_AND_ABILITY_DATA.find(data => data.element == element);
const toTile = data => ({ element: data.element, name: data.activeName, icon: data.activeIcon, color: data.color });
export const TILE_HIERARCHY = [...POWERS.map(byElement).filter(Boolean)
  .sort((a, b) => TILE_STATUS_RANKS[b.appliedStatus] - TILE_STATUS_RANKS[a.appliedStatus]), byElement(PORTAL)].map(toTile);
const FIRE_COLORS = [byElement("fire").color, byElement("kaijuFire").color];

export const TILE_HIERARCHY_TEXT = {
  heading: "tile status hierarchy",
  note: "a status on the right overwrites all those on its left"
};

const HEX_WIDTH = 7.6;
const HEX_HEIGHT = HEX_WIDTH / 1.1547;

// sized in its own width (container units): it scales as one, whatever box it's given
const Root = styled.div`
  container-type: inline-size;
  width: 100%;
  font-family: gameboy;
  color: #e6e8ec;
  text-align: center;
  user-select: none;
`;
// inside the container, so cqw is the row's own width. Above: a quarter of a hex's height; below: half that
const Inner = styled.div`
  padding: ${HEX_HEIGHT / 4}cqw 0 ${HEX_HEIGHT / 8}cqw;
`;
const Heading = styled.div`
  font-size: 3.1cqw;
  letter-spacing: 0.2cqw;
  margin-bottom: 1.6cqw;
`;
const Tiles = styled.div`
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 1.1cqw;
`;
const Tile = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: ${HEX_WIDTH}cqw;
`;
// a hexagon as the board draws one: the power's color, its icon outlined in black with a glow of its color
const Hex = styled.div`
  position: relative;
  width: ${HEX_WIDTH}cqw;
  aspect-ratio: 1.1547;
  clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
  display: flex;
  align-items: center;
  justify-content: center;
  i {
    font-size: 3.6cqw;
    color: var(--icon);
    -webkit-text-stroke: 0.25cqw black;
    paint-order: stroke fill;
    filter: drop-shadow(0 0 0.5cqw var(--icon));
  }
`;
const tint = color => `color-mix(in srgb, ${color} 38%, #0b1420)`;
// fire: the player's and the Kaiju's, 2s from one to the other, held 1s, 2s back, held 1s (Jamie, 2026-12-14)
const FIRE_CYCLE = `6s ease-in-out infinite`;
const fireStops = (at0, at1) => [0, 33.333, 50, 83.333, 100].map((at, k) => `${at}% { ${[at0, at1, at1, at0, at0][k]} }`).join("\n");
const fireFade = keyframes`
  ${fireStops(`background: ${tint(FIRE_COLORS[0])}; box-shadow: inset 0 0 1.4cqw ${FIRE_COLORS[0]};`, `background: ${tint(FIRE_COLORS[1])}; box-shadow: inset 0 0 1.4cqw ${FIRE_COLORS[1]};`)}
`;
const FireHex = styled(Hex)`
  animation: ${fireFade} ${FIRE_CYCLE};
  i { filter: drop-shadow(0 0 0.5cqw currentColor); }
`;
const fireIconFade = keyframes`
  ${fireStops(`color: ${FIRE_COLORS[0]};`, `color: ${FIRE_COLORS[1]};`)}
`;
const FireIconHolder = styled.span`
  display: contents;
  i { animation: ${fireIconFade} ${FIRE_CYCLE}; }
`;
const Note = styled.div`
  margin-top: 1.4cqw;
  font-size: 1.5cqw;
  color: #8d96a0;
`;

const TileFace = ({ tile }) => (
  <Tile title={tile.name}>
    {tile.element == "fire"
      ? <FireHex><FireIconHolder><i className={`fa ${tile.icon}`} aria-hidden="true" /></FireIconHolder></FireHex>
      : <Hex style={{ "--icon": tile.color, background: tint(tile.color), boxShadow: `inset 0 0 1.4cqw ${tile.color}` }}>
        <i className={`fa ${tile.icon}`} aria-hidden="true" />
      </Hex>}
  </Tile>
);

// ('titleUp', 'noteDown': the /notices tool's, in % of the screen's height: the heading moved up from the tiles, the line
// under them moved down, the tiles kept where they are. Jamie, 2026-12-16)
export const TileHierarchy = ({ style = undefined, titleUp = 0, noteDown = 0 }) => (
  <Root style={style} data-tile-hierarchy><Inner>
    <Heading style={titleUp ? { translate: `0 -${titleUp}cqh` } : undefined}>{TILE_HIERARCHY_TEXT.heading}</Heading>
    <Tiles>
      {TILE_HIERARCHY.map(tile => <TileFace key={tile.element} tile={tile} />)}
    </Tiles>
    <Note style={noteDown ? { translate: `0 ${noteDown}cqh` } : undefined}>{TILE_HIERARCHY_TEXT.note}</Note>
  </Inner></Root>
);
