import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import { getHexRadius, getPerimeterEdges, getTileCenter } from "Game/DataClasses/GameBoard/hexGrid";
import { EXIT_OPEN_PHASE } from "Game/DataClasses/Levels/levels";
import { AQUARIUM_FLOOD } from "Game/DataClasses/AquariumFlood";
import { TILE_DIRS, TILE_DIR_NORM_VECS } from "Utils/gameState";
import { getIsTouchLayout } from "Utils/device";

/*
  Draws every tile on one canvas: a React component per tile cannot keep up with larger levels.
  Look-and-feel numbers for the tiles are all here.
*/
const TILE_LOOK = {
  // the grid: one thin line, the same width on screen at every tile size. the level's tone sets its colors.
  lineWidth: 1.2, // in screen pixels
  casingWidth: 3, // in screen pixels. the second line beside it, so tiles read on any floor.
  // the grid fades with distance from the player. colored tiles never do.
  fadeStartTiles: 5,
  fadeEndTiles: 13,
  fadeMinOpacity: 0.12, // the grid never quite vanishes, so the walkable floor can still be found
  fadeMaskScale: 0.25, // the fade is soft, so it can be worked out on a much smaller canvas
  hoverFadeStartTiles: 0.5, // the grid also shows around the tile under the mouse: that tile fully, then falling away
  hoverFadeEndTiles: 3,
  siteFadeStartTiles: 2, // the tiles around a site on the map always show
  siteFadeEndTiles: 4,
  exitFadeStartTiles: 3, // the tiles around an open exit show too, so the way out can be seen
  exitFadeEndTiles: 4,
  // a hard line along the edge of the walkable tiles, which comes into view as the player gets close
  perimeterColor: "255, 255, 255", // r, g, b: the same on every level
  perimeterOpacity: 0.8, // at its strongest, right beside the player
  perimeterWidth: 4, // in screen pixels
  perimeterFullTiles: 2,
  perimeterHiddenTiles: 7,
  statusTintOpacity: 0.62,
  statusRimOpacity: 0.95,
  statusBackingOpacity: 0.35, // darkens the floor under status tiles, so they stand out on any floor
  highlightGrey: 0.55, // how far the player's color is washed out, for their path
  highlightLight: 0.3,
  highlightTintOpacity: 0.34,
  pieceTintOpacity: 0.3,
  softRimOpacity: 0.6,
  // tiles linked to another tile
  linkColor: "#9b7bff",
  linkTintOpacity: 0.5,
  // a Teleport's wormhole: Teleport's color, pulsing, and fading out as it closes
  wormholeColor: "#8a2be2",
  wormholePulseSeconds: 0.6,
  wormholeFadeMs: 1500, // over its last moments
  isPathShown: false, // the tile the player is heading to, lit: off for now (Jamie, playtest 23; true brings it back)
  // goal tiles: a glowing light shines upward from the tile
  goalColor: "#ffd24a",
  goalPulseSeconds: 1.4,
  goalMinOpacity: 0.55,
  goalBeamHeight: 7, // as a multiple of the hexagon's radius
  goalBeamTopWidth: 0.55, // as a fraction of the beam's width at the tile
  iconOutlineColor: "black",
  iconOutlineWidth: 2.5,
  iconSizeRatio: 0.55, // icon height, as a fraction of the hexagon's radius * 2
  iconGlow: 7, // each icon glows in its power's color
  baseHexRadius: 12.6, // line widths are set for hexagons of this size, and scale with them
  maxPixelRatio: 1.5,
  // on a phone or tablet the tiles are painted at most 20 times a second (live-site playtest 13: a fight's fading
  // smoke and icon ghosts had them repainted every frame, a full board each time, and the Lab fight crawled on an
  // iPhone). The game changes them about 9 times a second, so only the fades are a little less smooth.
  touchFrameMs: 1000 / 20,
  fadeSeconds: 2,
  // a status burning out at the edge of the map: it darkens to smoke, then fades fast once it is gone
  smokeColor: "#5e5246", // a warm grey-brown, not black
  smokeFadeMs: 350,
  // where a status moves on, its icon leaves a fading ghost in the power's own color
  iconGhostOpacity: 0.22, // faint, so a ghost is never taken for the power itself
  iconGhostMs: 350,
  floodColor: "#3c7fde", // the Aquarium's flood: Water's own color and icon
  floodOpacity: 0.85,
  phaseGhostColor: "#f8f8ff", // the ghost boss's ring
  phaseGhostEdge: "rgba(248, 248, 255, 0.75)", // a tile that is only there while a ghost is on it
  phaseGhostShake: 3 // how far the next ghost to launch jitters, in pixels
};

// any css color as [r, g, b]: the canvas turns names like 'tomato' into hex
const colorCanvas = document.createElement("canvas").getContext("2d");
const getRgb = color => {
  colorCanvas.fillStyle = color;
  const hex = colorCanvas.fillStyle;
  return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
};

// from one color to another, 'amount' of the way: in steps, so colored tiles still share a few sprites
const SMOKE_STEPS = 6;
const mixColors = (from, to, amount) => {
  const step = Math.round(Math.min(Math.max(amount, 0), 1) * SMOKE_STEPS) / SMOKE_STEPS;
  const [a, b] = [getRgb(from), getRgb(to)];
  return `#${a.map((channel, k) => Math.round(channel + (b[k] - channel) * step).toString(16).padStart(2, "0")).join("")}`;
};

// smoke darkens as its count runs down
const getSmokeColor = (tile, color) => {
  const startCount = Math.max(tile.getTileStatus().bounceCountResetVal, 1);
  return mixColors(color, TILE_LOOK.smokeColor, 1 - tile.getCurrCount() / startCount);
};

const StyledCanvas = styled.canvas`
  position: absolute;
  left: 0;
  top: 0;
  z-index: 1;
  pointer-events: none;
  transition: opacity ${TILE_LOOK.fadeSeconds}s;
`;

// from the grid's own spacing, so neighboring tiles share their edges exactly at any scale
const getTileShape = grid => ({
  halfWidth: (grid.colStep * grid.scale * 2) / 3,
  halfHeight: (grid.rowStep * grid.scale) / 2
});

// clockwise from the right-hand corner
const getTileCorners = ({ x, y }, { halfWidth, halfHeight }) => [
  { x: x + halfWidth, y },
  { x: x + halfWidth / 2, y: y + halfHeight },
  { x: x - halfWidth / 2, y: y + halfHeight },
  { x: x - halfWidth, y },
  { x: x - halfWidth / 2, y: y - halfHeight },
  { x: x + halfWidth / 2, y: y - halfHeight }
];

const traceTile = (ctx, center, shape) => {
  getTileCorners(center, shape).forEach(({ x, y }, corner) => corner ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
};

// one colored tile, kept on its own canvas: tiles of the same look share it
const makeTileSprite = ({ shape, pixelRatio, zoom, tint, tintOpacity, rimOpacity, backingOpacity = 0 }) => {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = Math.ceil((shape.halfWidth * 2 + TILE_LOOK.casingWidth / zoom) * pixelRatio);
  const ctx = sprite.getContext("2d");
  ctx.scale(pixelRatio, pixelRatio);
  const size = sprite.width / pixelRatio;
  const middle = { x: size / 2, y: size / 2 };

  const fillTile = (fillStyle, opacity) => {
    ctx.beginPath();
    traceTile(ctx, middle, shape);
    ctx.fillStyle = fillStyle;
    ctx.globalAlpha = opacity;
    ctx.fill();
  };

  if (backingOpacity) fillTile("black", backingOpacity);
  fillTile(tint, tintOpacity);

  ctx.beginPath();
  traceTile(ctx, middle, shape);
  ctx.strokeStyle = tint;
  ctx.globalAlpha = rimOpacity;
  ctx.lineWidth = TILE_LOOK.lineWidth / zoom;
  ctx.stroke();
  return { sprite, size };
};

// font awesome keeps each icon's character in its css, eg. '.fa-tint' -> '\f043'
const iconGlyphs = {};
const getIconGlyph = iconClass => {
  if (iconGlyphs[iconClass] === undefined) {
    const element = document.createElement("i");
    element.className = `fa ${iconClass}`;
    element.style.position = "absolute";
    element.style.visibility = "hidden";
    document.body.appendChild(element);
    iconGlyphs[iconClass] = getComputedStyle(element, "::before").content.replace(/["']/g, "");
    document.body.removeChild(element);
  }
  return iconGlyphs[iconClass];
};

// on whole device pixels, so every tile's lines come out the same
const drawSprite = (ctx, { sprite, size }, { x, y }, pixelRatio) => {
  const snap = value => Math.round(value * pixelRatio) / pixelRatio;
  ctx.drawImage(sprite, snap(x - size / 2), snap(y - size / 2), size, size);
};

// a portal over each end of a link or a wormhole: an upright oval, light purple at its rim, dark purple within,
// with strands of light swirling into the middle like a tornado seen from above
const PORTAL_LOOK = {
  width: 0.62, // half its width and height, as fractions of a hex's radius
  height: 1.05,
  rimColor: "#d7b4ff",
  outerColor: "#a970ff",
  innerColor: "#1c0433",
  strands: 6,
  strandColor: "rgba(226, 200, 255, 0.85)",
  turnSeconds: 2.4, // one full turn of the swirl
  lift: 0.55 // how far above the tile's middle it hangs, as a fraction of a hex's radius
};

const drawPortal = (ctx, { x, y }, radius, opacity = 1) => {
  const halfWidth = radius * PORTAL_LOOK.width;
  const halfHeight = radius * PORTAL_LOOK.height;
  const cy = y - radius * PORTAL_LOOK.lift;
  const turn = (performance.now() / 1000 / PORTAL_LOOK.turnSeconds) * Math.PI * 2;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, cy);
  ctx.scale(halfWidth, halfHeight); // a circle of radius 1, stretched upright
  const depth = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
  depth.addColorStop(0, PORTAL_LOOK.innerColor);
  depth.addColorStop(0.55, "#3b0a66");
  depth.addColorStop(0.85, PORTAL_LOOK.outerColor);
  depth.addColorStop(1, PORTAL_LOOK.rimColor);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = depth;
  ctx.fill();
  // the strands: each spirals in from the rim, turning as it goes, and the whole swirl turns
  ctx.lineCap = "round";
  for (let k = 0; k < PORTAL_LOOK.strands; k++) {
    const start = turn + (k / PORTAL_LOOK.strands) * Math.PI * 2;
    ctx.beginPath();
    for (let step = 0; step <= 16; step++) {
      const t = step / 16;
      const r = 0.95 * (1 - t);
      const angle = start + t * Math.PI * 1.6;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (step == 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = PORTAL_LOOK.strandColor;
    ctx.lineWidth = 0.07;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.strokeStyle = PORTAL_LOOK.rimColor;
  ctx.lineWidth = 0.08;
  ctx.stroke();
  ctx.restore();
};

const drawGoalBeam = (ctx, { x, y }, radius) => {
  const height = radius * TILE_LOOK.goalBeamHeight;
  const topHalfWidth = radius * TILE_LOOK.goalBeamTopWidth;
  const light = ctx.createLinearGradient(0, y, 0, y - height);
  light.addColorStop(0, TILE_LOOK.goalColor);
  light.addColorStop(1, "rgba(255, 210, 74, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(x - radius, y);
  ctx.lineTo(x - topHalfWidth, y - height);
  ctx.lineTo(x + topHalfWidth, y - height);
  ctx.lineTo(x + radius, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// toward grey, then toward white, so that even a dark color reads on the map
const getHighlightColor = hex => {
  const channels = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
  const grey = channels.reduce((total, channel) => total + channel, 0) / 3;
  const washOut = channel => {
    const greyed = channel + (grey - channel) * TILE_LOOK.highlightGrey;
    return Math.round(greyed + (255 - greyed) * TILE_LOOK.highlightLight).toString(16).padStart(2, "0");
  };
  return `#${channels.map(washOut).join("")}`;
};

const drawIcon = (ctx, { iconClass, rotation }, center, radius, color, lineScale) => {
  if (!iconClass) return;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.font = `${radius * 2 * TILE_LOOK.iconSizeRatio}px FontAwesome`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // the glow goes around the outline too, so it shows past the black edge
  ctx.shadowColor = color;
  ctx.shadowBlur = TILE_LOOK.iconGlow * lineScale;
  ctx.strokeStyle = TILE_LOOK.iconOutlineColor;
  ctx.lineWidth = TILE_LOOK.iconOutlineWidth * lineScale;
  ctx.lineJoin = "round";
  ctx.strokeText(getIconGlyph(iconClass), 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(getIconGlyph(iconClass), 0, 0);
  if (iconClass == "fa-two-hearts") {
    // a little heart beside the big one
    ctx.font = `${radius * TILE_LOOK.iconSizeRatio * 1.1}px FontAwesome`;
    ctx.strokeText(getIconGlyph(iconClass), radius * 0.55, -radius * 0.4);
    ctx.fillText(getIconGlyph(iconClass), radius * 0.55, -radius * 0.4);
  }
  ctx.restore();
};

/*
  An icon with its glow and outline, drawn once per power and color and then copied onto each frame (Jamie, mobile
  playtest 1: the game slowed with many statuses on an iPhone. A canvas blur per icon per frame was the cost there).
  Only once the icon font has loaded, so a blank icon is never kept.
*/
const makeIconSprite = (iconClass, color, radius, lineScale, pixelRatio) => {
  const pad = (TILE_LOOK.iconGlow * 2 + TILE_LOOK.iconOutlineWidth) * lineScale;
  const size = radius * 2.6 + pad * 2; // (room for the second heart beside the first)
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = Math.ceil(size * pixelRatio);
  const ctx = sprite.getContext("2d");
  ctx.scale(pixelRatio, pixelRatio);
  drawIcon(ctx, { iconClass, rotation: 0 }, { x: size / 2, y: size / 2 }, radius, color, lineScale);
  return { sprite, size };
};
let isIconFontReady = false;
const getIsIconFontReady = () => {
  isIconFontReady = isIconFontReady || !document.fonts || document.fonts.check("20px FontAwesome");
  return isIconFontReady;
};

const getLineScale = grid => getHexRadius(grid) / TILE_LOOK.baseHexRadius;

// the Aquarium's sea creatures: Game Icons' sea shapes (public/icons/sea, CC BY 3.0), each in its own color
const seaImages = {};
const seaTinted = {};
const getSeaIcon = (name, color, onLoad) => {
  const key = `${name} ${color}`;
  if (seaTinted[key]) return seaTinted[key];
  if (!seaImages[name]) {
    seaImages[name] = new Image();
    seaImages[name].onload = onLoad;
    seaImages[name].src = `/icons/sea/${name}.svg`;
  }
  const image = seaImages[name];
  if (!image.complete || !image.naturalWidth) return undefined;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const tintCtx = canvas.getContext("2d");
  tintCtx.drawImage(image, 0, 0, size, size);
  tintCtx.globalCompositeOperation = "source-in";
  tintCtx.fillStyle = color;
  tintCtx.fillRect(0, 0, size, size);
  seaTinted[key] = canvas;
  return canvas;
};
// how a sea creature is drawn going 'dirs' (its tile's): its head leads, and one seen from the side is mirrored going left
// rather than turned upside down (AQUARIUM_FLOOD.ghostPoses)
const getSeaPose = (name, dirs) => {
  const pose = AQUARIUM_FLOOD.ghostPoses[name] || { turn: "none", head: 0 };
  const index = TILE_DIRS.indexOf((dirs || [])[0]);
  if (pose.turn == "none" || index < 0) return { rotation: 0, isMirrored: false };
  const { x, y } = TILE_DIR_NORM_VECS[index];
  const heading = (Math.atan2(y, x) * 180) / Math.PI;
  const isMirrored = pose.turn != "free" && x < -0.01;
  if (pose.turn == "mirror") return { rotation: 0, isMirrored };
  if (pose.turn == "free") return { rotation: heading - pose.head, isMirrored: false };
  // mirrored, its head points the other way: 180 less its own angle
  return { rotation: heading - (isMirrored ? 180 - pose.head : pose.head), isMirrored };
};

const drawSeaIcon = (ctx, name, color, center, radius, lineScale, redraw, { rotation = 0, isMirrored = false } = {}) => {
  const icon = getSeaIcon(name, color, redraw);
  if (!icon) return;
  const size = radius * 2 * TILE_LOOK.iconSizeRatio * 1.25;
  ctx.save();
  ctx.shadowColor = "black";
  ctx.shadowBlur = 3 * lineScale;
  // turned the way it swims
  ctx.translate(center.x, center.y);
  ctx.rotate((rotation * Math.PI) / 180);
  if (isMirrored) ctx.scale(-1, 1);
  ctx.drawImage(icon, -size / 2, -size / 2, size, size);
  ctx.restore();
};

/*
  The class battle's Kaiju fire (Jamie, 2026-11-25): a holo-sim's, as its Kaiju are (HOLOGRAM): in the Kaiju's green,
  shaded with scanlines, flickering a little, each tile on its own (now and then one dims for a moment).
  (Turned up: hard to see. Jamie; was 0.62 +- 0.25, dropping to 0.15 7% of the time, lines 0.45)
*/
const HOLO_FIRE = { color: "#c99bff", /* (purple, as the hologram Kaiju: Jamie, 2026-11-25) */ lineEvery: 3, lineAlpha: 0.22, flickerMs: 90, dropChance: 0.03, opacity: 0.9, swing: 0.08, dropTo: 0.45 };
const getHoloFireAlpha = (key, now) => {
  const step = Math.floor(now / HOLO_FIRE.flickerMs);
  let hash = step * 2654435761;
  for (let k = 0; k < key.length; k++) hash = Math.imul(hash ^ key.charCodeAt(k), 2246822519);
  const random = ((hash >>> 0) % 1000) / 1000;
  return random < HOLO_FIRE.dropChance ? HOLO_FIRE.dropTo : Math.min(1, HOLO_FIRE.opacity + HOLO_FIRE.swing * Math.sin(now / 170 + key.length * 1.7 + key.charCodeAt(0)));
};

// (how many frames were actually painted: the board refactor's measurements read it, window.__tileDraws in dev)
export const DRAW_COUNT = { drawn: 0 };
if (import.meta.env.DEV && typeof window != "undefined") window.__tileDraws = DRAW_COUNT;

export const TileCanvas = ({ gameManager, level, tone, isVisible, zoom, isTeamColors = false, fadeSeconds = undefined, isHologramFire = false }) => {
  const canvasRef = useRef(null);
  const { grid, world, contentOffset } = level;
  const width = world.width - contentOffset.x;
  const height = world.height - contentOffset.y;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pixelRatio = Math.min((window.devicePixelRatio || 1) * zoom, TILE_LOOK.maxPixelRatio);
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    ctx.scale(pixelRatio, pixelRatio);

    const radius = getHexRadius(grid);
    const lineScale = getLineScale(grid);
    const shape = getTileShape(grid);

    // colored tiles are made once per color
    const sprites = {};
    const getSprite = (key, look) => {
      sprites[key] = sprites[key] || makeTileSprite({ shape, pixelRatio, zoom, ...look });
      return sprites[key];
    };
    const getStatusSprite = color => getSprite(`status ${color}`, {
      tint: color,
      tintOpacity: TILE_LOOK.statusTintOpacity,
      rimOpacity: TILE_LOOK.statusRimOpacity,
      backingOpacity: TILE_LOOK.statusBackingOpacity
    });
    const iconSprites = {};
    const drawIconSprite = (icon, center, color) => {
      if (!icon.iconClass) return;
      if (!getIsIconFontReady()) return drawIcon(ctx, icon, center, radius, color, lineScale);
      const key = `${icon.iconClass} ${color}`;
      iconSprites[key] = iconSprites[key] || makeIconSprite(icon.iconClass, color, radius, lineScale, pixelRatio);
      const { sprite, size } = iconSprites[key];
      ctx.save();
      ctx.translate(center.x, center.y);
      if (icon.rotation) ctx.rotate((icon.rotation * Math.PI) / 180);
      ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
      ctx.restore();
    };
    const getSoftSprite = (color, tintOpacity) => getSprite(`soft ${color}`, {
      tint: color,
      tintOpacity,
      rimOpacity: TILE_LOOK.softRimOpacity
    });

    // empty tiles never change, so they are drawn once and copied onto each frame
    const emptyTiles = document.createElement("canvas");
    emptyTiles.width = canvas.width;
    emptyTiles.height = canvas.height;
    const emptyTilesCtx = emptyTiles.getContext("2d");
    emptyTilesCtx.scale(pixelRatio, pixelRatio);
    let drawnWalkableRevision = gameManager.getWalkableRevision();
    let perimeter = new Path2D();
    const strokeGrid = (color, opacity, lineWidth) => {
      emptyTilesCtx.strokeStyle = color;
      emptyTilesCtx.globalAlpha = opacity;
      emptyTilesCtx.lineWidth = lineWidth / zoom;
      emptyTilesCtx.stroke();
    };
    const drawEmptyTiles = () => {
      emptyTilesCtx.clearRect(0, 0, width, height);
      // one path for the whole grid: an edge shared by two tiles is only drawn once
      emptyTilesCtx.beginPath();
      gameManager.getTiles().filter(tile => tile.getIsVisible()).forEach(tile => {
        traceTile(emptyTilesCtx, getTileCenter(grid, tile.tileIndex), shape);
      });
      emptyTilesCtx.lineJoin = "round";
      emptyTilesCtx.fillStyle = tone.line;
      emptyTilesCtx.globalAlpha = tone.fillOpacity;
      emptyTilesCtx.fill();
      strokeGrid(tone.casing, tone.casingOpacity, TILE_LOOK.casingWidth);
      strokeGrid(tone.line, tone.lineOpacity, TILE_LOOK.lineWidth);
      emptyTilesCtx.globalAlpha = 1;

      // one path, so the line stays one even color where its pieces meet
      perimeter = new Path2D();
      getPerimeterEdges(gameManager.getTiles().filter(tile => tile.getIsVisible()).map(tile => tile.tileIndex)).forEach(({ tile, edge }) => {
        const corners = getTileCorners(getTileCenter(grid, tile), shape);
        const from = corners[edge];
        const to = corners[(edge + 1) % 6];
        perimeter.moveTo(from.x, from.y);
        perimeter.lineTo(to.x, to.y);
      });
    };

    const tileSize = grid.rowStep * grid.scale;
    const getPlayerCenter = () => {
      const { x, y } = gameManager.getFocusPiece().charLocation;
      return { x: x - grid.charOffsetX * grid.scale, y: y - grid.charOffsetY * grid.scale };
    };

    // how much of the grid shows at each spot: lights add up, so the grid shows around the player and the mouse at once
    const fadeMask = document.createElement("canvas");
    fadeMask.width = Math.ceil(width * TILE_LOOK.fadeMaskScale);
    fadeMask.height = Math.ceil(height * TILE_LOOK.fadeMaskScale);
    const fadeMaskCtx = fadeMask.getContext("2d");
    fadeMaskCtx.scale(TILE_LOOK.fadeMaskScale, TILE_LOOK.fadeMaskScale);
    const addLight = ({ x, y }, startTiles, endTiles) => {
      const light = fadeMaskCtx.createRadialGradient(x, y, startTiles * tileSize, x, y, endTiles * tileSize);
      light.addColorStop(0, "rgba(0, 0, 0, 1)");
      light.addColorStop(1, "rgba(0, 0, 0, 0)");
      fadeMaskCtx.fillStyle = light;
      fadeMaskCtx.beginPath();
      fadeMaskCtx.arc(x, y, endTiles * tileSize, 0, Math.PI * 2);
      fadeMaskCtx.fill();
    };

    let ringExtras = []; // (the class battle's ring tiles past the board's edge: { tile, opacity })
    const fadeGrid = playerCenter => {
      fadeMaskCtx.globalCompositeOperation = "source-over";
      fadeMaskCtx.clearRect(0, 0, width, height);
      fadeMaskCtx.fillStyle = `rgba(0, 0, 0, ${TILE_LOOK.fadeMinOpacity})`;
      fadeMaskCtx.fillRect(0, 0, width, height);
      fadeMaskCtx.globalCompositeOperation = "lighter";
      // 'hexRings' (the class battle's: Jamie, playtest 27): no light, but rings of whole tiles round the player's,
      // each its own opacity (the player's tile and its six neighbors, then the next ring), none beyond
      if (level.hexRings) {
        fadeMaskCtx.globalCompositeOperation = "source-over";
        fadeMaskCtx.clearRect(0, 0, width, height);
        const board = gameManager.gameBoardManager;
        const keyOf = ({ i, j }) => `${i} ${j}`;
        // round the player, and round each Kaiju on the board (Jamie, playtest 28)
        // (past the board's edge too: those tiles are drawn as outlines on their own, so the grid seems to go on: Jamie,
        // playtest 29. The board's own tiles show through the mask)
        const ringsAround = center => {
          let ring = [center];
          const seen = new Set(ring.map(keyOf));
          level.hexRings.forEach((opacity, n) => {
            if (n > 0) {
              ring = ring.flatMap(tile => board.getNeighborTiles(tile)).filter(tile => {
                if (seen.has(keyOf(tile))) return false;
                seen.add(keyOf(tile));
                return true;
              });
            }
            // (the first ring holds the tile itself and its neighbors: both full)
            const tiles = n == 0 ? [...ring, ...board.getNeighborTiles(ring[0])] : ring;
            if (n == 0) tiles.forEach(tile => seen.add(keyOf(tile)));
            if (n == 0) ring = tiles;
            tiles.filter(tile => !board.getIsInBounds(tile)).forEach(tile => ringExtras.push({ tile, opacity }));
            fadeMaskCtx.fillStyle = `rgba(0, 0, 0, ${opacity})`;
            tiles.filter(board.getIsInBounds).forEach(tile => {
              fadeMaskCtx.beginPath();
              traceTile(fadeMaskCtx, getTileCenter(grid, tile), shape);
              fadeMaskCtx.fill();
            });
          });
        };
        ringExtras = [];
        ringsAround(gameManager.getFocusPiece().getTileIndex());
        gameManager.getPieces().filter(piece => piece.avatar == "kaiju" && !piece.isDead && piece.isOnTiles !== false && piece.getTileIndex()).forEach(piece => {
          const tile = piece.getTileIndex();
          if (board.getIsInBounds(tile)) ringsAround(tile);
        });
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(fadeMask, 0, 0, width, height);
        ctx.globalCompositeOperation = "source-over";
        return;
      }
      addLight(playerCenter, TILE_LOOK.fadeStartTiles, TILE_LOOK.fadeEndTiles);
      const hoveredTile = gameManager.getHoveredTileIndex();
      if (hoveredTile) addLight(getTileCenter(grid, hoveredTile), TILE_LOOK.hoverFadeStartTiles, TILE_LOOK.hoverFadeEndTiles);
      (level.sites || []).forEach(({ spot }) => addLight(spot, TILE_LOOK.siteFadeStartTiles, TILE_LOOK.siteFadeEndTiles));
      if (level.exit && gameManager.getActivePhases().includes(EXIT_OPEN_PHASE)) addLight(level.exit.spot, TILE_LOOK.exitFadeStartTiles, TILE_LOOK.exitFadeEndTiles);

      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(fadeMask, 0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
    };

    const drawPerimeter = ({ x, y }) => {
      const { perimeterColor, perimeterFullTiles, perimeterHiddenTiles } = TILE_LOOK;
      const fade = ctx.createRadialGradient(x, y, perimeterFullTiles * tileSize, x, y, perimeterHiddenTiles * tileSize);
      fade.addColorStop(0, `rgba(${perimeterColor}, ${TILE_LOOK.perimeterOpacity})`);
      fade.addColorStop(1, `rgba(${perimeterColor}, 0)`);
      ctx.strokeStyle = fade;
      ctx.lineWidth = TILE_LOOK.perimeterWidth / zoom;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke(perimeter);
    };

    drawEmptyTiles();

    /*
      What was on the tiles last time, and what is still fading from tiles it has left, by tile.
      Smoke that has gone out fades fast. An icon that has moved on leaves a ghost of itself.
    */
    let smokeTiles = new Map(); // { center, color }
    let iconTiles = new Map(); // { center, icon, color }
    const smokeFades = new Map();
    const iconGhosts = new Map();
    let fadeFrame = undefined;
    const frameMs = getIsTouchLayout() ? TILE_LOOK.touchFrameMs : 0;
    let lastFrameMs = -Infinity;
    const onFrame = () => {
      const nowMs = performance.now();
      if (nowMs - lastFrameMs < frameMs) {
        fadeFrame = requestAnimationFrame(onFrame);
        return;
      }
      fadeFrame = undefined;
      lastFrameMs = nowMs;
      draw();
    };
    const requestDraw = () => {
      if (fadeFrame === undefined) fadeFrame = requestAnimationFrame(onFrame);
    };
    const drawFades = () => {
      const nowMs = performance.now();
      const getOpacity = (fades, key, startMs, fadeMs) => {
        const opacity = 1 - (nowMs - startMs) / fadeMs;
        if (opacity <= 0) fades.delete(key);
        return opacity;
      };
      smokeFades.forEach(({ center, color, startMs }, key) => {
        const opacity = getOpacity(smokeFades, key, startMs, TILE_LOOK.smokeFadeMs);
        if (opacity <= 0) return;
        ctx.globalAlpha = opacity;
        drawSprite(ctx, getStatusSprite(color), center, pixelRatio);
      });
      iconGhosts.forEach(({ center, icon, color, startMs }, key) => {
        const opacity = getOpacity(iconGhosts, key, startMs, TILE_LOOK.iconGhostMs);
        if (opacity <= 0) return;
        ctx.globalAlpha = opacity * TILE_LOOK.iconGhostOpacity;
        drawIconSprite(icon, center, color);
      });
      ctx.globalAlpha = 1;
      // the fades are quicker than the game's ticks, so they draw on their own frames while they last
      if (smokeFades.size || iconGhosts.size) requestDraw();
    };

    // what is gone since last time starts to fade
    const startFades = (lastTiles, nextTiles, fades) => {
      lastTiles.forEach((last, key) => {
        if (!nextTiles.has(key)) fades.set(key, { ...last, startMs: performance.now() });
      });
    };

    /*
      A frame is painted only when something on the tiles would look different (the board refactor, Jamie 2026-12-10):
      the game asks for a draw after every tick, about 9 a second, and in a calm moment (a walk, a fight between casts)
      nothing on the tiles has changed. What each tile shows is worked out first; if that, the player's light and the
      rest match the last frame's, and nothing is animating on its own (portals, goal pulses, the boss's ghost ring, holo
      fire, fades), the last frame stays. 'isForced': redraw anyway (the icon font or a sea icon's picture just loaded).
    */
    let lastSignature = undefined;
    const draw = (isForced = false) => {
      if (drawnWalkableRevision != gameManager.getWalkableRevision()) {
        drawnWalkableRevision = gameManager.getWalkableRevision();
        drawEmptyTiles();
        isForced = true;
      }
      // (a board with no size yet, as the class battle's before its box is measured: nothing to draw. Drawing a
      // 0-sized canvas threw and blanked the avatar select: Jamie, playtest 27)
      if (!emptyTiles.width || !emptyTiles.height || !width || !height) {
        ctx.clearRect(0, 0, width, height);
        lastSignature = undefined;
        return;
      }
      const playerCenter = getPlayerCenter();
      const colorLookup = gameManager.getPieceColorsLookup();
      // a downed player has no path or hovered tile to show
      const isPlayerUp = !gameManager.getPieces()[0]?.isDead && !gameManager.recruitScene;
      const nextSmokeTiles = new Map();
      const nextIconTiles = new Map();
      const tileDraws = [];
      gameManager.getActiveTiles().forEach(tile => {
        const key = `${tile.tileIndex.i} ${tile.tileIndex.j}`;
        const powerColor = tile.getColor();
        // only powers that hurt take their side's color; the rest keep their own
        const isHarmful = tile.getTileStatus()?.getDmgAmt() > 0;
        const teamColor = isTeamColors && powerColor && isHarmful && !tile.teleportTileStatus ? gameManager.getStatusTeamColor(tile.cast.casterIndex, tile.teamIndex) : undefined;
        const isHoloFire = isHologramFire && tile.getTileStatus()?.getAppliedStatus?.() == "isOnKaijuFire";
        const statusColor = isHoloFire ? HOLO_FIRE.color : teamColor || powerColor;
        const isSmoke = !!statusColor && tile.cast.isSmoke && !tile.teleportTileStatus;
        const color = isSmoke ? getSmokeColor(tile, statusColor) : statusColor;
        // the icon keeps its power's color on a team-colored tile, so the power can always be told
        const iconColor = isHoloFire ? HOLO_FIRE.color : isSmoke ? getSmokeColor(tile, powerColor) : powerColor;
        const center = getTileCenter(grid, tile.tileIndex);
        if (isSmoke) nextSmokeTiles.set(key, { center, color });
        const pieceColor = colorLookup[key];
        const isHighlighted = TILE_LOOK.isPathShown && tile.getIsHighlighted() && isPlayerUp;
        if (!color && !isHighlighted && !pieceColor) return;
        const icon = color ? { iconClass: tile.getActiveIcon(), rotation: tile.getRotation() } : undefined;
        const isTeleport = !!tile.teleportTileStatus;
        if (color && icon.iconClass && !isTeleport) nextIconTiles.set(key, { center, icon, color: iconColor });
        const seaIcon = color ? tile.cast.seaIcon : undefined;
        tileDraws.push({ key, center, color, iconColor, pieceColor, isHighlighted, isHoloFire, icon, isTeleport, seaIcon, seaColor: seaIcon && tile.cast.seaColor, seaPose: seaIcon && getSeaPose(seaIcon, tile.dirs) });
      });
      startFades(smokeTiles, nextSmokeTiles, smokeFades);
      startFades(iconTiles, nextIconTiles, iconGhosts);
      smokeTiles = nextSmokeTiles;
      iconTiles = nextIconTiles;
      const ghostTiles = gameManager.getPhaseGhostTiles ? gameManager.getPhaseGhostTiles() : [];
      const wormholes = gameManager.getWormholes();
      const isAnimated = !!level.hexRings || wormholes.length > 0 || level.goalTiles.length > 0 || ghostTiles.length > 0
        || smokeFades.size > 0 || iconGhosts.size > 0 || tileDraws.some(({ isHoloFire }) => isHoloFire);
      const hovered = gameManager.getHoveredTileIndex();
      const signature = JSON.stringify([
        Math.round(playerCenter.x * 2), Math.round(playerCenter.y * 2), hovered ? `${hovered.i} ${hovered.j}` : "",
        !!level.exit && gameManager.getActivePhases().includes(EXIT_OPEN_PHASE), tone, isTeamColors, gameManager.getPlayerColor(),
        tileDraws.map(({ key, color, iconColor, pieceColor, isHighlighted, icon, isTeleport, seaIcon, seaColor, seaPose }) =>
          [key, color, iconColor, pieceColor, isHighlighted, icon && icon.iconClass, icon && icon.rotation, isTeleport, seaIcon, seaColor, seaPose && seaPose.rotation, seaPose && seaPose.isMirrored])
      ]);
      if (!isForced && !isAnimated && signature === lastSignature) return;
      lastSignature = signature;
      DRAW_COUNT.drawn++;

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      ctx.drawImage(emptyTiles, 0, 0, width, height);
      fadeGrid(playerCenter);
      if (!level.hexRings) drawPerimeter(playerCenter);
      level.tileLinks.flat().forEach(tileIndex => {
        drawSprite(ctx, getSoftSprite(TILE_LOOK.linkColor, TILE_LOOK.linkTintOpacity), getTileCenter(grid, tileIndex), pixelRatio);
      });
      const accTime = gameManager.getAccTime();
      const wormholePulse = (Math.sin((performance.now() / 1000 / TILE_LOOK.wormholePulseSeconds) * Math.PI * 2) + 1) / 2;
      wormholes.forEach(({ from, to, endsAt }) => {
        const closing = Math.min((endsAt - accTime) / TILE_LOOK.wormholeFadeMs, 1);
        ctx.globalAlpha = Math.max(closing, 0) * (0.55 + 0.45 * wormholePulse);
        [from, to].forEach(tileIndex => drawSprite(ctx, getStatusSprite(TILE_LOOK.wormholeColor), getTileCenter(grid, tileIndex), pixelRatio));
      });
      ctx.globalAlpha = 1;

      const pulse = (Math.sin((performance.now() / 1000 / TILE_LOOK.goalPulseSeconds) * Math.PI * 2) + 1) / 2;
      ctx.globalAlpha = TILE_LOOK.goalMinOpacity + (1 - TILE_LOOK.goalMinOpacity) * pulse;
      level.goalTiles.forEach(tileIndex => {
        const center = getTileCenter(grid, tileIndex);
        if (!level.goalColor) drawGoalBeam(ctx, center, radius);
        drawSprite(ctx, getSoftSprite(level.goalColor || TILE_LOOK.goalColor, TILE_LOOK.statusTintOpacity), center, pixelRatio);
      });
      ctx.globalAlpha = 1;

      tileDraws.forEach(({ key, center, color, iconColor, pieceColor, isHighlighted, isHoloFire, icon, isTeleport, seaIcon, seaColor, seaPose }) => {
        if (isHighlighted) drawSprite(ctx, getSoftSprite(getHighlightColor(gameManager.getPlayerColor()), TILE_LOOK.highlightTintOpacity), center, pixelRatio);
        else if (pieceColor && !color) drawSprite(ctx, getSoftSprite(pieceColor, TILE_LOOK.pieceTintOpacity), center, pixelRatio);
        if (color) {
          if (isHoloFire) ctx.globalAlpha = getHoloFireAlpha(key, performance.now());
          if (!isHighlighted) drawSprite(ctx, getStatusSprite(pieceColor || color), center, pixelRatio);
          if (seaIcon) drawSeaIcon(ctx, seaIcon, seaColor, center, radius, lineScale, () => draw(true), seaPose);
          // (a Teleport's tile: its portal only, not the power's old icon too: Jamie, playtest 38)
          else if (!isTeleport) drawIconSprite(icon, center, iconColor);
          if (isHoloFire) {
            // its scanlines: dark rows across the tile
            ctx.save();
            ctx.beginPath();
            traceTile(ctx, center, shape);
            ctx.clip();
            ctx.globalAlpha = HOLO_FIRE.lineAlpha;
            ctx.fillStyle = "#000";
            const step = HOLO_FIRE.lineEvery / zoom;
            for (let y = center.y - radius; y < center.y + radius; y += step) ctx.fillRect(center.x - radius * 1.2, y, radius * 2.4, step / 3);
            ctx.restore();
            ctx.globalAlpha = 1;
          }
        }
      });
      drawFades();
      // the ghost boss's ring: its ghosts are on tiles, some where there are none to walk on (those show only while a ghost is there)
      ghostTiles.forEach(({ tileIndex, isOffBoard, isShaking, fade, rotation = 0 }) => {
        const center = getTileCenter(grid, tileIndex);
        ctx.globalAlpha = fade;
        if (isOffBoard) {
          ctx.beginPath();
          traceTile(ctx, center, shape);
          ctx.strokeStyle = TILE_LOOK.phaseGhostEdge;
          ctx.lineWidth = TILE_LOOK.lineWidth / zoom;
          ctx.stroke();
        }
        // in her color, as her side's powers are, with team colors on (Jamie); white otherwise
        drawSprite(ctx, getStatusSprite(isTeamColors && gameManager.getEnemyLeaderColor ? gameManager.getEnemyLeaderColor() : TILE_LOOK.phaseGhostColor), center, pixelRatio);
        // the next to launch shakes
        const shake = isShaking ? (Math.random() - 0.5) * TILE_LOOK.phaseGhostShake : 0;
        drawIconSprite({ iconClass: "fa-snapchat-ghost", rotation: rotation + shake * 12 }, { x: center.x + shake, y: center.y }, TILE_LOOK.phaseGhostColor);
      });
      ctx.globalAlpha = 1;

      // a Teleport's portals go over everything else on the tiles
      wormholes.forEach(({ from, to, endsAt }) => {
        const closing = Math.max(Math.min((endsAt - accTime) / TILE_LOOK.wormholeFadeMs, 1), 0);
        [from, to].forEach(tileIndex => drawPortal(ctx, getTileCenter(grid, tileIndex), getHexRadius(grid), closing));
      });
      ctx.globalAlpha = 1;
      // (the class battle's rings: what's on the tiles past them goes too; then the rings' tiles past the board's edge)
      if (level.hexRings) {
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(fadeMask, 0, 0, width, height);
        ctx.globalCompositeOperation = "source-over";
        ringExtras.forEach(({ tile, opacity }) => {
          ctx.beginPath();
          traceTile(ctx, getTileCenter(grid, tile), shape);
          ctx.strokeStyle = tone.casing;
          ctx.globalAlpha = tone.casingOpacity * opacity;
          ctx.lineWidth = TILE_LOOK.casingWidth / zoom;
          ctx.stroke();
          ctx.strokeStyle = tone.line;
          ctx.globalAlpha = tone.lineOpacity * opacity;
          ctx.lineWidth = TILE_LOOK.lineWidth / zoom;
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }
    };

    draw(true);
    let isCancelled = false;
    document.fonts.load("20px FontAwesome").then(() => {
      if (isCancelled) return;
      Object.keys(iconSprites).forEach(key => delete iconSprites[key]);
      draw(true);
    });
    // one draw a frame at most, however many changes and fades ask for one (the fades used to draw a second time)
    const unsubscribe = gameManager.subscribeToBoard(requestDraw);
    return () => {
      isCancelled = true;
      if (fadeFrame !== undefined) cancelAnimationFrame(fadeFrame);
      unsubscribe();
    };
  }, [gameManager, level, tone, grid, width, height, zoom, isTeamColors]);

  return (
    <StyledCanvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px`, opacity: isVisible ? 1 : 0, ...(fadeSeconds ? { transition: `opacity ${fadeSeconds}s ease-in` } : {}) }}
    />
  );
};
