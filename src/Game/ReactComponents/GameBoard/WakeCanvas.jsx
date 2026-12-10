import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import { getIsTouchLayout } from "Utils/device";

/*
  Wakes behind pieces walking through shallow water.
  Look-and-feel numbers for the wakes are all here.
*/
const WAKE_LOOK = {
  color: "#d8f6ff",
  spacing: 0.3, // distance between wakes, in rows
  lifeMs: 1800,
  armLength: 1.5, // the V behind a piece, in rows
  armSpread: 0.6, // angle of each arm of the V, in radians
  rippleSize: 1, // in rows
  opacity: 0.45, // see-through: the water stays the thing you see (Jamie, 2026-11-06)
  vOpacity: 0.6, // the V is fainter still than the ripples
  lineWidth: 3,
  maxPixelRatio: 1.5,
  /*
    (Jamie, playtest 42) the Aquarium's choice scene: those standing about the Mermaid, deciding, each sends out a soft
    ring now and then from under their feet, as the wakes' ripples, but slower, wider and fainter: a light touch
  */
  still: { everyMs: [3000, 5000], lifeMs: 2600, size: 1.6, opacity: 0.3, lineWidth: 2 }
};
const between = ([low, high]) => low + Math.random() * (high - low);

const StyledCanvas = styled.canvas`
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2;
  pointer-events: none;
`;

export const WakeCanvas = ({ gameManager, level, isActive, zoom }) => {
  const canvasRef = useRef(null);
  // (a level's 'wakes' too, as the flood's water but never slowing anyone: Sewer 2. Jamie, playtest 45)
  const { world, grid } = level;
  const flood = level.flood || level.wakes;
  /*
    (a touch screen, Jamie, 2026-12-10: Sewer 2 stuttered as they walked) the canvas is the whole scene: its size no longer
    follows the camera's zoom there (each zoom step, as the camera moved, made it anew), and a frame with no ripples
    left over draws nothing, so an empty canvas isn't redrawn and sent to the screen again every frame
  */
  const sizeZoom = getIsTouchLayout() ? 1 : zoom;

  useEffect(() => {
    if (!isActive) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pixelRatio = getIsTouchLayout() ? 1 : Math.min((window.devicePixelRatio || 1) * sizeZoom, WAKE_LOOK.maxPixelRatio); // (a touch screen: 1, less than half the pixels to send each frame)
    canvas.width = world.width * pixelRatio;
    canvas.height = world.height * pixelRatio;
    ctx.scale(pixelRatio, pixelRatio);

    const rowHeight = grid.rowStep * grid.scale;
    const lastSpots = new Map();
    const nextStillAt = new Map(); // (each standing piece's next ring, in the choice scene)
    const stillSpots = new Map(); // (where each was last frame: standing still, or not)
    let wakes = [];
    let frameRef;
    let isDrawn = false; // (something on the canvas from the last frame, to clear)

    const addWakes = nowMs => {
      gameManager.getPieces().forEach(piece => {
        if (piece.isDead || !piece.isOnTiles) return;
        // the piece's feet
        const x = piece.charLocation.x - grid.charOffsetX * grid.scale;
        const y = piece.charLocation.y - grid.charOffsetY * grid.scale;
        const last = lastSpots.get(piece);
        if (!last) {
          lastSpots.set(piece, { x, y });
          return;
        }
        const distance = Math.hypot(x - last.x, y - last.y);
        if (distance < rowHeight * WAKE_LOOK.spacing) return;
        lastSpots.set(piece, { x, y });
        if (y < flood.top) return;
        wakes.push({ piece, x, y, angle: Math.atan2(y - last.y, x - last.x), startMs: nowMs });
      });
      // the choice scene: a ring from under each one standing in the water, every few seconds, each on their own beat;
      // a 'wakes' level (Sewer 2): under anyone standing still, any time
      if (!gameManager.recruitScene && !level.wakes) {
        nextStillAt.clear();
        return;
      }
      gameManager.getPieces().forEach(piece => {
        if (piece.isDead || piece.isVisible === false || !piece.charLocation) return;
        const still = stillSpots.get(piece);
        const isStill = !!still && Math.abs(still.x - piece.charLocation.x) < 0.5 && Math.abs(still.y - piece.charLocation.y) < 0.5;
        stillSpots.set(piece, { ...piece.charLocation });
        if (!gameManager.recruitScene && !isStill) {
          nextStillAt.delete(piece);
          return;
        }
        const x = piece.charLocation.x - grid.charOffsetX * grid.scale;
        const y = piece.charLocation.y - grid.charOffsetY * grid.scale;
        if (y < flood.top) return;
        if (!nextStillAt.has(piece)) nextStillAt.set(piece, nowMs + between([300, WAKE_LOOK.still.everyMs[1]]));
        if (nowMs < nextStillAt.get(piece)) return;
        nextStillAt.set(piece, nowMs + between(WAKE_LOOK.still.everyMs));
        wakes.push({ piece, x, y, startMs: nowMs, isStill: true });
      });
    };

    const draw = nowMs => {
      addWakes(nowMs);
      wakes = wakes.filter(({ startMs, isStill }) => nowMs - startMs < (isStill ? WAKE_LOOK.still.lifeMs : WAKE_LOOK.lifeMs));
      if (!wakes.length && !isDrawn) {
        frameRef = requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, world.width, world.height);
      isDrawn = wakes.length > 0;
      ctx.strokeStyle = WAKE_LOOK.color;
      ctx.lineWidth = WAKE_LOOK.lineWidth;
      ctx.lineCap = "round";
      // only each walker's newest wake draws its V: older ones are ripples, so the V's don't stack up inside each other
      const newest = new Map();
      wakes.forEach(wake => { if (!wake.isStill) newest.set(wake.piece, wake); });
      wakes.forEach(wake => {
        if (wake.isStill) {
          // (eased out: quick at first, slowing as it spreads, fading as it goes)
          const { still } = WAKE_LOOK;
          const age = (nowMs - wake.startMs) / still.lifeMs;
          const spread = 1 - Math.pow(1 - age, 2);
          const ripple = rowHeight * still.size * (0.15 + spread);
          ctx.lineWidth = still.lineWidth;
          ctx.globalAlpha = still.opacity * (1 - age);
          ctx.beginPath();
          ctx.ellipse(wake.x, wake.y, ripple, ripple * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = WAKE_LOOK.lineWidth;
          return;
        }
        const { x, y, angle, startMs } = wake;
        const age = (nowMs - startMs) / WAKE_LOOK.lifeMs;
        const length = rowHeight * WAKE_LOOK.armLength * (0.5 + age);
        const ripple = rowHeight * WAKE_LOOK.rippleSize * (0.3 + age);
        ctx.globalAlpha = WAKE_LOOK.opacity * (1 - age);

        // the V, opening out behind the piece
        if (newest.get(wake.piece) == wake) {
          ctx.globalAlpha = WAKE_LOOK.opacity * WAKE_LOOK.vOpacity * (1 - age);
          ctx.beginPath();
          [-1, 1].forEach(side => {
            const armAngle = angle + Math.PI + side * WAKE_LOOK.armSpread;
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(armAngle) * length, y + Math.sin(armAngle) * length * 0.6);
          });
          ctx.stroke();
          ctx.globalAlpha = WAKE_LOOK.opacity * (1 - age);
        }

        // a ripple, flattened to sit on the floor
        ctx.beginPath();
        ctx.ellipse(x, y, ripple, ripple * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      frameRef = requestAnimationFrame(draw);
    };
    frameRef = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameRef);
      ctx.clearRect(0, 0, world.width, world.height);
    };
  }, [gameManager, level, isActive, sizeZoom]);

  if (!flood) return null; // (the flood's, or a 'wakes' level's)
  return <StyledCanvas ref={canvasRef} style={{ width: `${world.width}px`, height: `${world.height}px` }} />;
};
