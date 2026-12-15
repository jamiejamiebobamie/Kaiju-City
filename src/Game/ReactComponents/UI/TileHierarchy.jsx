import React from "react";
import styled from "styled-components";
import { TILE_STATUS_RANKS, TILE_STATUSES_AND_ABILITY_DATA } from "Utils/gameState";

/*
  The tile-status hierarchy (Jamie, 2026-12-14): which power takes a tile when two meet on it. In play it was never
  shown, only learnt by playing; here it is, on the controls card (desktop) and the touch menu's Info. A row of tiles as
  the board draws them, strongest on the left, each taking a tile from any to its right (TILE_STATUS_RANKS: the lowest
  rank wins; the same rank, at random). Teleport's portals off to the right on their own: nothing takes them.
  Only the powers a player can have: not Water (no longer a power), nor the bosses' ghosts, sea creatures and flood.
*/
const POWERS = ["love", "bubble", "wink", "death", "lightning", "ice", "metal", "fire", "wood"];
const PORTAL = "glass";

const byElement = element => TILE_STATUSES_AND_ABILITY_DATA.find(data => data.element == element);
const toTile = data => ({ element: data.element, name: data.activeName, icon: data.activeIcon, color: data.color });
export const TILE_HIERARCHY = POWERS.map(byElement).filter(Boolean)
  .sort((a, b) => TILE_STATUS_RANKS[a.appliedStatus] - TILE_STATUS_RANKS[b.appliedStatus]).map(toTile);
export const TILE_HIERARCHY_PORTAL = toTile(byElement(PORTAL));

export const TILE_HIERARCHY_TEXT = {
  heading: "Which power takes a tile",
  note: "Each takes a tile from any to its right. Portals are never taken."
};

// sized in its own width (container units): it scales as one, whatever box it's given
const Root = styled.div`
  container-type: inline-size;
  width: 100%;
  font-family: gameboy;
  color: #e6e8ec;
  text-align: center;
  user-select: none;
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
const Group = styled.div`
  display: flex;
  gap: 1.1cqw;
`;
// the gap before the portal: it stands apart
const PortalGroup = styled(Group)`
  margin-left: 4.5cqw;
`;
const Tile = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 7.6cqw;
`;
// a hexagon as the board draws one: the power's color, its icon outlined in black with a glow of its color
const Hex = styled.div`
  position: relative;
  width: 7.6cqw;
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
const Note = styled.div`
  margin-top: 1.4cqw;
  font-size: 1.5cqw;
  color: #8d96a0;
`;

const TileFace = ({ tile }) => (
  <Tile title={tile.name}>
    <Hex style={{ "--icon": tile.color, background: `color-mix(in srgb, ${tile.color} 38%, #0b1420)`, boxShadow: `inset 0 0 1.4cqw ${tile.color}` }}>
      <i className={`fa ${tile.icon}`} aria-hidden="true" />
    </Hex>
  </Tile>
);

export const TileHierarchy = ({ style = undefined }) => (
  <Root style={style} data-tile-hierarchy>
    <Heading>{TILE_HIERARCHY_TEXT.heading}</Heading>
    <Tiles>
      <Group>{TILE_HIERARCHY.map(tile => <TileFace key={tile.element} tile={tile} />)}</Group>
      <PortalGroup><TileFace tile={TILE_HIERARCHY_PORTAL} /></PortalGroup>
    </Tiles>
    <Note>{TILE_HIERARCHY_TEXT.note}</Note>
  </Root>
);
