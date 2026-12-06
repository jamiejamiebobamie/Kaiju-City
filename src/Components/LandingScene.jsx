import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { TrafficLights } from "../Game/ReactComponents/GameBoard/TrafficLights";
import landingTraffic from "./data/landingTraffic.json";
import { LANDING_TUNE_DEFAULTS } from "./LandingTuner";
import { Buoy, SeaKaiju } from "./LandingKaiju";
import { getEdgeFade } from "Utils/stage";

/*
  The landing's scene (Jamie, 2026-11-18): the Lab windows' Peninsula, but seen straight up its middle (one-point
  perspective), the logo's own skyline standing on its tip, the moon over it, cars on its roads and glints on the water.
  It is placed by the logo's zoom spot (MainMenu's CITY_ZOOM.spot) and zooms about it with the skyline. Its own
  vanishing point (Jamie's mock-up): under the skyline's middle, on the horizon just above the skyline's ground, so the
  Peninsula runs straight up the screen's middle, the sea either side free (for the Kaiju sprites, a ship or buoy).
  The picture (scripts/labWindowView.py, LANDING=1) is drawn at half size and shown at twice it, pixelated; 'vanish':
  the zoom spot's point in it, in its own px.
*/
export const LANDING_VIEW = { src: "/zoom-scene/0-peninsula.png", size: { width: 1700, height: 1000 }, vanish: { x: 850, y: 380 }, horizon: 403, scale: 2, fadeInMs: 1400 };
// the cars nearest the viewer (the bottom half of the Peninsula, distance under 330 in the picture's terms) more
// dramatic (Jamie): up to 2.4 times as fast, bigger, one more car to every 4 of the road's points there
const NEAR_TRAFFIC = { distance: 330, speed: 2.4, carEvery: 4, size: { near: 260, least: 0.5, most: 3 } };

/*
  The moon's reflection on the water (Jamie, rounds 4-6): under the moon, the crescent's own shape as it is in the sky
  (no perspective, no lean), in short dashes along each row (between the strips and the single pixels tried), each
  winking on and off, each row slipping side to side a little with the swell; the moon's dark side there too, faint,
  as in the sky. In the picture's px: its middle, its size, how far a row slips, how much of it shows.
*/
// (its place and size: the tuner's, LandingTuner)
const REFLECTION = { slip: 1.4, shown: 0.45, dash: [2, 5], gapEvery: [1, 2], color: "250, 238, 168", most: 0.5, dark: { color: "120, 132, 196", most: 0.16 } };

/*
  The Peninsula's land, row by row, from its coastline's points (landingTraffic.coast): the reflection's dashes stop at
  it (Jamie, mobile playtest 3: on a phone the moon is moved left, and its reflection ran onto the land). Each row: the
  left shore's leftmost point and the right shore's rightmost (the two sides split at the picture's middle), a row
  either side too, so it errs to the water.
*/
const LAND_ROWS = (() => {
  const rows = new Map();
  const middle = LANDING_VIEW.size.width / 2 - 60;
  landingTraffic.coast.forEach(([px, py]) => {
    for (let row = Math.round(py) - 1; row <= Math.round(py) + 1; row++) {
      const span = rows.get(row) || { left: Infinity, right: -Infinity };
      if (px < middle) span.left = Math.min(span.left, px);
      else span.right = Math.max(span.right, px);
      rows.set(row, span);
    }
  });
  return rows;
})();
// (a run from x1 to x2 on the picture's row y)
const getIsOnLand = (x1, x2, y) => {
  const span = LAND_ROWS.get(Math.round(y));
  if (!span || !isFinite(span.left) || !isFinite(span.right)) return false;
  return x2 >= span.left && x1 <= span.right;
};

const MoonReflection = ({ x, y, radius }) => {
  const ref = useRef(null);
  useEffect(() => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const r = Math.round(radius);
    const { slip, shown, dash, gapEvery, color, most, dark } = REFLECTION;
    const pad = Math.ceil(slip) + 2;
    const size = Math.ceil(r * 2) + pad * 2;
    canvas.width = size;
    canvas.height = size;
    const between = ([low, high]) => low + Math.floor(Math.random() * (high - low + 1));
    // each row's runs: lit (the crescent: lit right, the moon's bite flipped, as a reflection) or dark (the bite),
    // cut into dashes, each with its own time on the water
    const dashes = [];
    for (let y = -r; y <= r; y++) {
      let x = -r;
      while (x <= r) {
        const length = between(dash);
        const middle = x + length / 2;
        const inDisc = middle * middle + y * y <= r * r;
        const inBite = (middle + 0.45 * r) ** 2 + (y - 0.15 * r) ** 2 <= (0.95 * r) ** 2;
        if (inDisc && !getIsOnLand(rx + x - slip - 1, rx + x + length + slip + 1, ry + y)) dashes.push({ x, y, length, isLit: !inBite, phase: Math.random() * Math.PI * 2, speed: 0.7 + Math.random() * 1.4 });
        x += length + between(gapEvery);
      }
    }
    const rowPhase = [...Array(Math.ceil(r * 2) + 1)].map(() => Math.random() * Math.PI * 2);
    let frameId;
    const run = now => {
      const t = now / 1000;
      ctx.clearRect(0, 0, size, size);
      dashes.forEach(({ x, y, length, isLit, phase, speed }) => {
        const wave = Math.sin(t * speed + phase);
        if (wave < 1 - shown * 2) return; // (off for a while: the water breaking it up)
        const row = Math.round(slip * Math.sin(t * 1.1 + rowPhase[y + Math.ceil(r)] + y * 0.4));
        const strength = 0.4 + 0.6 * (wave + 1) / 2;
        ctx.fillStyle = isLit ? `rgba(${color}, ${most * strength})` : `rgba(${dark.color}, ${dark.most * strength})`;
        ctx.fillRect(pad + r + x + row, pad + r + y, length, 1);
      });
      frameId = requestAnimationFrame(run);
    };
    frameId = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frameId);
  }, [radius, x, y]);
  const pad = Math.ceil(REFLECTION.slip) + 2;
  const r = Math.round(radius);
  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", left: Math.round(x) - r - pad, top: Math.round(y) - r - pad, zIndex: 1, pointerEvents: "none", imageRendering: "pixelated" }} />;
};

/*
  The moon (Jamie, 2026-11-18): the pale yellow crescent over the Peninsula, its dark side the sky's own colour lit by
  its glow (the stars behind it hidden), the glow round it; its own layer, so the tuner can place and size it live
  (it was drawn into the picture). Nothing of it below the horizon. In the picture's px: its middle and radius.
  The sky's colour by row: as scripts/labWindowView.py paints it (night black at the top to blue at the horizon, the
  horizon's glow), so the dark side matches it.
*/
// (brightness: 0.75 of what it was, Jamie 2026-11-19: it outshone the title and the skyline)
// (earthshine: the dark side the sky's colour, a little brighter, as a crescent's is seen: Jamie, 2026-11-19: it was too
// bright, the sky with the whole glow on it)
const MOON = { lit: [250, 238, 168], glow: [38, 44, 70], glowReach: 1.6, bite: { x: -0.45, y: -0.15, size: 0.95 }, brightness: 0.75, earthshine: 0.83 }; // (the sky just round it, glow and all, a touch brighter: 0.22 read as a dark hole in the glow)
// its craters (Jamie, 2026-11-19: detail on the crescent, in a darker yellow and brown): [x, y, size], shares of its
// radius from its middle, all on its lit side; each a darker brown bowl with a lighter rim on its far (lower right)
// edge, the light coming from the right
// (larger, and organic, not round holes (Jamie: "swiss cheese"): each crater's edge wobbles, its floor shades darker
// toward its upper-left wall (in shadow, the light from the right) with a lighter rim opposite; some cut off by the
// moon's edge or its dark side; the surface mottled under them, and a broad faint "sea") [x, y, size, depth]
const MOON_CRATERS = [[0.6, 0.02, 0.34, 0.42], [0.3, 0.62, 0.28, 0.44], [0.76, -0.5, 0.25, 0.4], [0.95, 0.42, 0.24, 0.34]]; // (sparser, as large: Jamie)
const CRATER = { floor: [160, 120, 55], rim: [255, 246, 200], mare: { at: [0.6, -0.1], size: 0.45, depth: 0.14 }, mottle: 0.05, most: 0.6 };
const getCraterShade = (dx, dy, radius) => {
  const x = dx / radius, y = dy / radius;
  const mare = Math.hypot((x - CRATER.mare.at[0]) * 1.3, y - CRATER.mare.at[1]) / CRATER.mare.size;
  const mottle = Math.max(0, Math.sin(x * 9.1 + y * 3.7) * Math.sin(y * 7.3 - x * 2.1 + 1.2)) * CRATER.mottle;
  let shade = (mare < 1 ? CRATER.mare.depth * (1 - mare * mare) : 0) + mottle;
  let rim = 0;
  MOON_CRATERS.forEach(([cx, cy, size, depth], k) => {
    const u = (x - cx) / size, v = (y - cy) / size;
    const angle = Math.atan2(v, u);
    const wobble = 1 + 0.17 * Math.sin(3 * angle + k * 1.7) + 0.09 * Math.sin(5 * angle + k * 2.9) + 0.05 * Math.sin(9 * angle + k);
    const r = Math.hypot(u, v) / wobble;
    if (r < 0.86) {
      const wall = Math.max(0, -(u + v) / 1.2) * (r / 0.86); // (the upper-left wall in shadow)
      shade = Math.max(shade, depth * (0.2 + 0.8 * (1 - (r / 0.86) ** 2)) + depth * 0.5 * wall);
    } else if (r < 1.12 && u + v > 0.15) rim = Math.max(rim, 0.38 * (1 - Math.abs(r - 0.98) / 0.14));
  });
  return { shade: Math.min(CRATER.most, shade), rim };
};
const getSkyAt = row => {
  const t = Math.pow(Math.max(0, Math.min(1, row / LANDING_VIEW.horizon)), 2.2);
  const shine = Math.exp(-Math.pow((row - LANDING_VIEW.horizon) / 6, 2));
  return [11 * (1 - t) + 26 * t + 18 * shine, 12 * (1 - t) + 40 * t + 26 * shine, 14 * (1 - t) + 72 * t + 48 * shine];
};
// 'darkSide': its dark side's light (earthshine), as a share of the glow on it; 'glow': the glow round it, as a share
const Moon = ({ x, y, radius, darkSide = 0.3, glow = 0.55 }) => {
  const discRef = useRef(null);
  const glowRef = useRef(null);
  const reach = Math.ceil(radius * (1 + MOON.glowReach)) + 1;
  const box = { left: Math.round(x) - reach, top: Math.round(y) - reach, size: reach * 2 };
  useEffect(() => {
    const disc = discRef.current && discRef.current.getContext("2d");
    const glow = glowRef.current && glowRef.current.getContext("2d");
    if (!disc || !glow) return;
    const discData = disc.createImageData(box.size, box.size);
    const glowData = glow.createImageData(box.size, box.size);
    for (let py = 0; py < box.size; py++) {
      const row = box.top + py;
      if (row >= LANDING_VIEW.horizon - 1) continue; // (behind the horizon)
      const sky = getSkyAt(row);
      for (let px = 0; px < box.size; px++) {
        const dx = box.left + px - x;
        const dy = row - y;
        const distance = Math.hypot(dx, dy);
        const k = (py * box.size + px) * 4;
        if (distance <= radius) {
          const inBite = Math.hypot(dx - MOON.bite.x * radius, dy - MOON.bite.y * radius) <= MOON.bite.size * radius;
          const base = sky.map((value, c) => value + MOON.glow[c]);
          const dark = sky.map((value, c) => value + MOON.glow[c] * darkSide);
          const { shade, rim } = inBite ? { shade: 0, rim: 0 } : getCraterShade(dx, dy, radius);
          const surface = MOON.lit.map((value, c) => (value * (1 - shade) + CRATER.floor[c] * shade) * (1 - rim) + CRATER.rim[c] * rim);
          // (in a crater its own brown, not the sky's blue under it: the brighter of the two left the craters purple)
          const color = inBite ? dark : base.map((value, c) => shade > 0.02 ? (value * 0.1 + surface[c] * 0.9) * MOON.brightness : Math.max(value, (value * 0.15 + surface[c] * 0.85) * MOON.brightness));
          discData.data.set([...color.map(Math.round), 255], k);
        } else {
          const halo = Math.pow(Math.max(0, 1 - (distance - radius) / (radius * MOON.glowReach)), 2);
          if (halo > 0) glowData.data.set([...MOON.glow.map(value => Math.round(value * halo * MOON.brightness * glow)), 255], k);
        }
      }
    }
    disc.putImageData(discData, 0, 0);
    glow.putImageData(glowData, 0, 0);
  }, [x, y, radius, darkSide, glow]);
  const style = { position: "absolute", left: box.left, top: box.top, width: box.size, height: box.size, pointerEvents: "none", imageRendering: "pixelated" };
  return (
    <>
      {/* (the glow added onto the sky: black adds nothing) */}
      <canvas ref={glowRef} width={box.size} height={box.size} aria-hidden="true" style={{ ...style, mixBlendMode: "plus-lighter" }} />
      <canvas ref={discRef} width={box.size} height={box.size} aria-hidden="true" style={style} />
    </>
  );
};

/*
  The surf (Jamie, round 7): the map's breaking waves along the Peninsula's coasts, and the water round Treasure Island's
  foot, alive: light blue points, faint always, with brighter swells sweeping along them and a twinkle of their own;
  the far ones smaller. Points from scripts/labWindowView.py ('surf', 'islandSurf': [x, y, distance]).
*/
// (Jamie, round 8: the top chunk's coasts outlined, 'coast'; always showing was tried and taken back: too strong at
// the top, Treasure Island janky)
const SURF = { color: "170, 205, 255", rest: 0.12, most: 0.75, swell: { speed: 1.5, across: 0.045, down: 0.11 }, size: { near: 90, least: 0.5, most: 1.6 } };
// 'pixel': the coast's thin outline: drawn at three times the picture's resolution (a third of its pixel each, about a
// screen pixel: Jamie, 2026-11-19, one of the picture's was too thick), each point's own strength (its 4th value), at
// 'rest' when no swell is on it
const FINE = 3;
const Surf = ({ points, width, height, pixel = false, rest = SURF.rest }) => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !points) return;
    const ctx = canvas.getContext("2d");
    const spots = points.map(([x, y, distance, weight = 1]) => ({ x, y, weight, size: Math.max(SURF.size.least, Math.min(SURF.size.most, SURF.size.near / distance)), phase: Math.random() * Math.PI * 2, speed: 1 + Math.random() * 2 }));
    const fine = pixel ? FINE : 1;
    let frameId;
    const run = now => {
      const t = now / 1000;
      ctx.clearRect(0, 0, width * fine, height * fine);
      ctx.fillStyle = `rgb(${SURF.color})`;
      spots.forEach(({ x, y, weight, size, phase, speed }) => {
        // a swell rolling along (by place), and each point's own flicker
        const swell = Math.max(0, Math.sin(t * SURF.swell.speed - x * SURF.swell.across - y * SURF.swell.down)) ** 3;
        const twinkle = 0.5 + 0.5 * Math.sin(t * speed + phase);
        ctx.globalAlpha = (rest + (SURF.most - rest) * swell * twinkle) * weight;
        if (pixel) ctx.fillRect(Math.round(x * fine), Math.round(y * fine), 1, 1);
        else ctx.fillRect(x - size, y - size * 0.4, size * 2, size * 0.8);
      });
      frameId = requestAnimationFrame(run);
    };
    frameId = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frameId);
  }, [points, width, height, pixel, rest]);
  const fine = pixel ? FINE : 1;
  return <canvas ref={ref} width={width * fine} height={height * fine} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width, height, zIndex: 1, pointerEvents: "none", imageRendering: pixel ? "pixelated" : undefined }} />;
};
/*
  The stars (Jamie, 2026-11-19): gently twinkling, each brightening and dimming slowly in its own time, a few now and
  then flaring a little brighter; single pixels of the picture, as they were drawn into it. Points from
  scripts/labWindowView.py ('stars': [x, y, brightness]).
*/
// (more visible, Jamie: deeper dimming, quicker, more of them flaring, a brighter white)
const STAR = { color: "225, 232, 255", seconds: [1.6, 4.5], low: 0.06, flare: 0.25, flareFrom: 0.82 };
const Stars = ({ points, width, height }) => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !points) return;
    const ctx = canvas.getContext("2d");
    const stars = points.map(([x, y, brightness]) => ({ x, y, brightness, period: STAR.seconds[0] + Math.random() * (STAR.seconds[1] - STAR.seconds[0]), phase: Math.random(), flares: Math.random() < STAR.flare }));
    let frameId;
    const run = now => {
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = `rgb(${STAR.color})`;
      stars.forEach(({ x, y, brightness, period, phase, flares }) => {
        const wave = 0.5 + 0.5 * Math.sin((t / period + phase) * Math.PI * 2);
        ctx.globalAlpha = brightness * (STAR.low + (1 - STAR.low) * wave);
        ctx.fillRect(x, y, 1, 1);
        if (flares && wave > STAR.flareFrom) { // (a little cross of light at its brightest)
          ctx.globalAlpha = Math.min(1, brightness * (wave - STAR.flareFrom) / (1 - STAR.flareFrom));
          ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x, y + 1, 1, 1);
        }
      });
      frameId = requestAnimationFrame(run);
    };
    frameId = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frameId);
  }, [points, width, height]);
  return <canvas ref={ref} width={width} height={height} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width, height, pointerEvents: "none", imageRendering: "pixelated" }} />;
};

// Treasure Island's lights (Jamie, 2026-11-19): houses and buildings, small warm and cool-white windows, steady but
// for a few that now and then go out or flicker (points: scripts/labWindowView.py's islandLights)
const ISLAND_LIGHT = { warm: "255, 228, 190", cool: "238, 242, 255", /* (whiter: Jamie) */ flickerShare: 0.2, tickMs: 180 };
const IslandLights = ({ points, width, height }) => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !points || !points.length) return;
    const ctx = canvas.getContext("2d");
    const lights = points.map(([x, y, brightness, isWarm]) => ({ x, y, brightness, color: isWarm ? ISLAND_LIGHT.warm : ISLAND_LIGHT.cool, flickers: Math.random() < ISLAND_LIGHT.flickerShare, isOn: true }));
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      lights.forEach(light => {
        if (light.flickers && Math.random() < 0.06) light.isOn = !light.isOn;
        if (!light.isOn) return;
        ctx.globalAlpha = light.brightness * (light.flickers ? 0.75 + Math.random() * 0.25 : 1);
        ctx.fillStyle = `rgb(${light.color})`;
        ctx.fillRect(light.x, light.y, 1, 1);
      });
    };
    draw();
    const timer = setInterval(draw, ISLAND_LIGHT.tickMs);
    return () => clearInterval(timer);
  }, [points, width, height]);
  return <canvas ref={ref} width={width} height={height} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width, height, zIndex: 1, pointerEvents: "none", imageRendering: "pixelated" }} />;
};

const SURF_POINTS = [...(landingTraffic.surf || []), ...(landingTraffic.islandSurf || [])];
// (the top chunk's coast: pixel thin, a little brighter at rest so its shape reads: Jamie, 2026-11-19)
const COAST = { rest: 0.3 };

/*
  The helicopter (Jamie, 2026-11-19): a police or military one, its searchlight down on the Peninsula. It swoops in
  from the top right, settles over the Peninsula's near end, then flies on up its middle toward the city, smaller and
  smaller as it goes (it and its circle of light on the land), until it's lost behind the skyline's buildings. Small
  pixel art: a dark body, its rotor a blur, skids, a red light blinking and a white strobe. Its way: the Peninsula's
  middle, from scripts/labWindowView.py ('copter': [x, y, scale, distance] of its ground spot). In the picture's px.
*/
const COPTER = {
  ms: 17000, enterMs: 2600, lightOnMs: 800, leaveMs: 1400,
  from: { x: 1340, y: 0, size: 2.6 }, // (off the window's right, near and big; its height: the route's start, 'enterBelow' lower)
  enterBelow: 18,
  // the second (Jamie): in from the top left a beat later, then flying at the first's 7 o'clock: a little behind it
  // (nearer us, 'lag' of the way) and to its left ('side' px at size 1)
  wingman: { from: { x: 360, y: 0, size: 2.6 }, delayMs: 900, side: -16 }, // (behind it by its later start; in from the left)
  altitude: 62, // px above its ground spot, at size 1
  groundFrom: 760, // its light's spot as it comes in: this row of the picture (below a window's bottom), on to the near end
  body: 1.35, // its drawing's scale (it was too small to make out)
  light: { color: "255, 246, 222", rx: 10, ry: 3.2 },
  entry: 0.16, // the share of the way the swoop in takes
  every: 6, // a waypoint to so many of the Peninsula's points
  search: { from: 9, to: 26 } // the light's swing either side, px at size 1, from the start of the way to its end (bigger:
  // Jamie wanted to see it searching)
};
// 'from': where it comes in from; 'delayMs': how long after the event starts; 'side': its place off the way
const Copter = ({ path, horizon, from = COPTER.from, delayMs = 0, side = 0 }) => {
  const ref = useRef(null);
  const { width, height } = LANDING_VIEW.size;
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !path || !path.length) return;
    const ctx = canvas.getContext("2d");
    const nearRow = path[0][1];
    // its size by how far below the horizon its ground spot is (it shrinks into the distance)
    const sizeAt = row => 0.22 + 0.95 * Math.pow(Math.max(0, (row - horizon) / (nearRow - horizon)), 0.85);
    const ground = share => {
      const k = Math.max(0, Math.min(path.length - 1.001, share * (path.length - 1)));
      const i = Math.floor(k), f = k - i;
      return { x: path[i][0] + (path[i + 1][0] - path[i][0]) * f, y: path[i][1] + (path[i + 1][1] - path[i][1]) * f };
    };
    // one flowing route (Jamie: it had been "before they meet up" and "after"): off the window's edge, then along the
    // Peninsula's middle, as waypoints (its place in the air, its size, its light's spot on the ground) through which
    // a smooth curve runs; the swoop in counts as ENTRY of the way, the Peninsula the rest
    const waypoints = [];
    for (let i = 0; i < path.length; i += COPTER.every) {
      const [x, y] = path[i];
      const size0 = sizeAt(y);
      const gx = x + side * size0;
      waypoints.push({ ax: gx, ay: y - COPTER.altitude * size0, size: size0, gx, gy: y });
    }
    // (in from the side at the route's own height, a touch lower, so it only ever rises as it goes away: in from high
    // up, it dropped to the near end and climbed again, a dip: Jamie)
    waypoints.unshift({ ax: from.x, ay: waypoints[0].ay + COPTER.enterBelow, size: from.size, gx: from.x, gy: COPTER.groundFrom });
    const keys = ["ax", "ay", "size", "gx", "gy"];
    const spans = waypoints.length - 1;
    // the share of the way where each waypoint falls: the swoop in its own share, the Peninsula's even
    const at = waypoints.map((_, k) => (k == 0 ? 0 : COPTER.entry + ((1 - COPTER.entry) * (k - 1)) / Math.max(1, spans - 1)));
    const catmull = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
    const along = u => {
      let k = 0;
      while (k < spans - 1 && at[k + 1] < u) k++;
      const t = Math.max(0, Math.min(1, (u - at[k]) / Math.max(1e-6, at[k + 1] - at[k])));
      const w = j => waypoints[Math.max(0, Math.min(spans, j))];
      // (each value kept between its segment's two waypoints: the curve had overshot, dipping where they joined)
      return Object.fromEntries(keys.map(key => {
        const a = w(k)[key], b = w(k + 1)[key];
        return [key, Math.max(Math.min(a, b), Math.min(Math.max(a, b), catmull(w(k - 1)[key], a, b, w(k + 2)[key], t)))];
      }));
    };
    // time to the way: steady through the middle, easing only at the very start and end
    const pace = t => 0.6 * t + 0.4 * t * t * (3 - 2 * t);
    const phase = side ? 2.1 : 0; // (each its own search)
    const start = performance.now();
    let frameId;
    const block = (x, y, w, h) => ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
    const run = now => {
      const ms = now - start - delayMs;
      ctx.clearRect(0, 0, width, height);
      if (ms > COPTER.ms) return;
      if (ms < 0) { frameId = requestAnimationFrame(run); return; }
      const way = pace(ms / COPTER.ms);
      const here = along(way);
      const size = Math.max(0.2, here.size);
      const air = { x: here.ax + Math.sin(ms / 900) * 2 * size, y: here.ay };
      // searching: the light swings side to side (and a little to and fro), wider as the search goes on (Jamie)
      const reach = (COPTER.search.from + (COPTER.search.to - COPTER.search.from) * way) * size;
      // (a sweeping loop over the ground, the beam pivoting under it: round and across, with a quicker twitch)
      const spot = {
        x: here.gx + reach * (0.72 * Math.sin(ms / 1050 + phase) + 0.28 * Math.sin(ms / 410 + phase * 2)),
        y: here.gy + reach * 0.42 * Math.cos(ms / 1050 + phase)
      };
      const fade = Math.min(1, (COPTER.ms - ms) / COPTER.leaveMs);
      // the searchlight: a cone from its belly to a circle on the ground, sweeping a little
      const lightOn = Math.min(1, ms / COPTER.lightOnMs); // (on as it first shows: Jamie)
      if (lightOn > 0) {
        const gx = spot.x, gy = spot.y;
        const rx = COPTER.light.rx * size, ry = COPTER.light.ry * size;
        const cone = ctx.createLinearGradient(0, air.y, 0, gy);
        cone.addColorStop(0, `rgba(${COPTER.light.color}, ${0.32 * lightOn * fade})`);
        cone.addColorStop(1, `rgba(${COPTER.light.color}, ${0.1 * lightOn * fade})`);
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(air.x - 0.8 * size, air.y + 2 * size);
        ctx.lineTo(air.x + 0.8 * size, air.y + 2 * size);
        ctx.lineTo(gx + rx, gy);
        ctx.lineTo(gx - rx, gy);
        ctx.closePath();
        ctx.fill();
        const pool = ctx.createRadialGradient(gx, gy, 0, gx, gy, rx);
        pool.addColorStop(0, `rgba(${COPTER.light.color}, ${0.55 * lightOn * fade})`);
        pool.addColorStop(1, `rgba(${COPTER.light.color}, 0)`);
        ctx.fillStyle = pool;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.scale(1, ry / rx);
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.restore();
        ctx.fill();
      }
      // the helicopter: seen from behind as it goes away (made out against the dark land: a lighter body, its top edge
      // caught by the moon, its lights bright)
      ctx.globalAlpha = fade;
      const u = size * COPTER.body;
      ctx.fillStyle = "#2b2f3d";
      block(air.x - 3.5 * u, air.y - 1.5 * u, 7 * u, 3 * u); // body
      block(air.x - 2.5 * u, air.y - 2.4 * u, 5 * u, 1 * u); // cabin top
      block(air.x - 0.5 * u, air.y + 1.5 * u, 1 * u, 2.2 * u); // tail, toward us
      ctx.fillStyle = "#6a7396";
      block(air.x - 2.5 * u, air.y - 2.4 * u, 5 * u, Math.max(1, 0.4 * u)); // moonlit top
      block(air.x + 2.6 * u, air.y - 1.5 * u, Math.max(1, 0.5 * u), 2.4 * u); // moonlit right side
      ctx.fillStyle = "#363a4a";
      block(air.x - 4 * u, air.y + 2.2 * u, 2.2 * u, 0.6 * u); // skids
      block(air.x + 1.8 * u, air.y + 2.2 * u, 2.2 * u, 0.6 * u);
      // the rotor: a pale blur, flickering
      ctx.fillStyle = `rgba(200, 210, 232, ${0.35 + 0.25 * Math.abs(Math.sin(ms / 23))})`;
      block(air.x - 8 * u, air.y - 3.3 * u, 16 * u, Math.max(1, 0.7 * u));
      // a red light blinking, a white strobe (a glow round each)
      const light = (x, y, color, glow) => {
        ctx.fillStyle = glow; block(x - 1, y - 1, 3, 3);
        ctx.fillStyle = color; block(x, y, 1, 1);
      };
      if (Math.floor(ms / 600) % 2 == 0) light(air.x, air.y + 3.6 * u, "#ff4848", "rgba(255, 72, 72, 0.35)");
      if (ms % 1300 < 110) light(air.x + 3 * u, air.y - 0.6 * u, "#ffffff", "rgba(255, 255, 255, 0.45)");
      ctx.globalAlpha = 1;
      frameId = requestAnimationFrame(run);
    };
    frameId = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frameId);
  }, [path, horizon, from, delayMs, side]);
  return <canvas ref={ref} width={width} height={height} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width, height, zIndex: 2, pointerEvents: "none", imageRendering: "pixelated" }} />;
};
export const COPTER_MS = COPTER.ms + COPTER.wingman.delayMs; // (the event: until the second is gone too)

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

/*
  The landing's intro (Jamie, playtest 46): the scene doesn't fade in whole; it opens as an iris does at the start or end
  of an old film, from the Kaiju City logo outward: inside, the Peninsula; outside, black; a soft edge between. Not a
  clean circle: an ill-defined, jagged asterisk (its arms uneven, its edge ragged), widening until the whole scene is in.
  Playtest 47 (Jamie):
  - no flash of the whole scene first: it's a black canvas over the scene with the asterisk cut out of it, there (black)
    from the start and drawn in the same frame the scene shows, not a mask picture the browser decodes a moment later;
  - opened from the "I" of "Kaiju" ('IRIS_SPOT', shares of the logo's picture), not the zoom's spot (to its right);
  - perspective: as if racing toward somewhere far off, the arms dragged out over the sky and the land, longest straight
    up and (more) straight down, short at the sides ('reach');
  - twinkling: its points pull back and forth as it opens, each arm on its own beat ('twinkle').
  The front stage (the helicopters, the Kaiju in the water) is cut to the same shape, hard-edged.
*/
// ('ease': how slowly it starts, a power of the time gone; the arms run far past the screen before the dark between them
// is gone, so a high one, for an even widening) ('reach': each arm's length by its direction: 'side' straight
// left or right, 'up' and 'down' straight up and down)
// (Jamie, 2026-12-03: stretched more, the whole shape taller than wide by 'squash', the arms by 'reach'; 'color': the page's own near-black, index.css's body, so the screen doesn't go darker as it starts)
const IRIS = {
  arms: 8, points: 144, squash: 1.4, color: "#0b0c0e", armDepth: 0.6, jag: 0.12, blur: 14, wobble: 0.03, ease: 4,
  reach: { side: 0.4, up: 1.6, down: 2 },
  twinkle: { depth: 0.22, valley: 0.12, ms: 170 },
  /* (Jamie, playtest 49) a guide box, never drawn, centered on the iris and growing with it, 'box.width' wide by
     'box.height' high: each point of the asterisk reaches as far as the box's edge in its direction, so the shape widens
     with the box, and its perspective (long arms, short arms) is the box's too. Off ('box' undefined): 'squash' and
     'reach' as before */
  box: { width: 3, height: 1 }
};
// how far the guide box's edge is in a direction (its half-width 1, its half-height height/width)
const getBoxReach = angle => {
  const halfHeight = IRIS.box.height / IRIS.box.width;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  return Math.min(cos > 1e-6 ? 1 / cos : Infinity, sin > 1e-6 ? halfHeight / sin : Infinity);
};
const IRIS_SPOT = { x: 0.495, y: 0.478 };
const irisSeed = k => {
  const x = Math.sin(k * 91.17 + 7.3) * 43758.5453;
  return x - Math.floor(x);
};
// the asterisk's outline, [x, y] points
const getIrisPoints = (cx, cy, radius, nowMs) => [...Array(IRIS.points).keys()].map(k => {
  const angle = (k / IRIS.points) * Math.PI * 2;
  const armIndex = Math.round((angle * IRIS.arms) / (2 * Math.PI));
  // the arms: peaks round the shape, each its own length, pulsing on its own beat (the twinkle); the edge between them
  // ragged, its valleys breathing too
  const pulse = 1 + IRIS.twinkle.depth * Math.sin(nowMs / IRIS.twinkle.ms + irisSeed(armIndex + 31) * 6.28);
  const arm = Math.pow(Math.abs(Math.cos((angle * IRIS.arms) / 2)), 3) * (0.7 + 0.6 * irisSeed(armIndex)) * pulse;
  const valley = (1 - IRIS.armDepth) * (1 + IRIS.twinkle.valley * Math.sin(nowMs / (IRIS.twinkle.ms * 0.8) + k * 0.7));
  // the perspective: up and down long (down longest), the sides short
  const vertical = Math.sin(angle);
  const jag = (irisSeed(k) - 0.5) * 2 * IRIS.jag + Math.sin(nowMs / 140 + k) * IRIS.wobble;
  if (IRIS.box) {
    // (the arms out to the box's edge: the corners' directions the longest, the box's own shape)
    const r = radius * (valley + IRIS.armDepth * arm) * (1 + jag) * getBoxReach(angle);
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  }
  const reach = IRIS.reach.side + (vertical < 0 ? IRIS.reach.up - IRIS.reach.side : IRIS.reach.down - IRIS.reach.side) * Math.pow(Math.abs(vertical), 1.5);
  const r = radius * (valley + IRIS.armDepth * arm * reach) * (1 + jag);
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r * IRIS.squash];
});
// where it opens from: the "I" of "Kaiju" on the logo, in the stage's px
const getIrisCenter = stage => {
  const logo = document.querySelector("[data-landing-logo]");
  if (!logo || !stage) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const box = logo.getBoundingClientRect();
  const own = stage.getBoundingClientRect();
  return { x: box.left - own.left + IRIS_SPOT.x * box.width, y: box.top - own.top + IRIS_SPOT.y * box.height };
};
/*
  The iris, while it opens over 'ms' from when 'isHidden' goes off (only if it began hidden): 'canvasRef', the black
  canvas over the scene (drawn black from the start); returns whether it's still to show, and the front stage's cut.
*/
const useIris = (isHidden, ms, stageRef, canvasRef, frontRef) => {
  const [state, setState] = useState(isHidden && ms ? "closed" : "open");
  // (the front stage's cut, set on it straight: no re-render of the scene each frame)
  const setFrontClip = clip => { if (frontRef.current) frontRef.current.style.clipPath = clip || ""; };
  // black from the first frame
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (state != "closed" || !canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = IRIS.color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setFrontClip("polygon(0 0, 0 0, 0 0)");
  }, [state]);
  useLayoutEffect(() => {
    if (isHidden || state != "closed") return;
    const start = performance.now();
    let frameId;
    const draw = () => {
      const canvas = canvasRef.current;
      const now = performance.now();
      const share = Math.min(1, (now - start) / ms);
      if (share >= 1 || !canvas) {
        setState("open");
        setFrontClip(undefined);
        return;
      }
      const width = (canvas.width = window.innerWidth);
      const height = (canvas.height = window.innerHeight);
      const at = getIrisCenter(stageRef.current);
      // (slow from a pinhole, then opening fast; big enough at the end that even its shortest reach is past every corner)
      const shortest = IRIS.box ? IRIS.box.height / IRIS.box.width : Math.min(1, IRIS.squash); // (the shape's shortest reach)
      const full = (Math.hypot(width, height) / ((1 - IRIS.armDepth) * (1 - IRIS.twinkle.valley) * shortest * (1 - IRIS.jag - IRIS.wobble))) * 1.05;
      const radius = Math.max(1, full * Math.pow(share, IRIS.ease));
      const points = getIrisPoints(at.x, at.y, radius, now);
      const ctx = canvas.getContext("2d");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = IRIS.color;
      ctx.fillRect(0, 0, width, height);
      // the hole, soft-edged: the shape's blurred shadow cut out (the shape itself drawn off the canvas, its shadow
      // thrown back onto it: a blur every browser draws)
      ctx.globalCompositeOperation = "destination-out";
      const off = width + 2 * radius + 100;
      ctx.shadowColor = "black";
      ctx.shadowBlur = IRIS.blur * 2;
      ctx.shadowOffsetX = off;
      ctx.beginPath();
      points.forEach(([x, y], k) => (k ? ctx.lineTo(x - off, y) : ctx.moveTo(x - off, y)));
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.globalCompositeOperation = "source-over";
      setFrontClip(`polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`);
      frameId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frameId);
  }, [isHidden, ms, state == "closed"]);
  return state != "open";
};
const IrisCanvas = styled.canvas`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 2147483000;
  pointer-events: none;
`;

const Stage = styled.div`
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
`;

// the vanishing point: the zoom scales about it ('$zoom': MainMenu's zoom in or out, the logo's own keyframes)
const Anchor = styled.div`
  position: absolute;
  width: 0;
  height: 0;
  transform-origin: 0 0;
  ${props => props.$zoom}
`;

// (placed and sized by its style: scaled with the logo)
const View = styled.div`
  position: absolute;
  width: ${LANDING_VIEW.size.width}px;
  height: ${LANDING_VIEW.size.height}px;
  transform-origin: 0 0;
  background: url(${LANDING_VIEW.src}) 0 0 / 100% 100%;
  image-rendering: pixelated;
`;

const Fade = styled.div`
  position: absolute;
  inset: 0;
  animation: ${fadeIn} ${LANDING_VIEW.fadeInMs}ms ease-out both;
`;

// 'spot': the zoom spot, as shares across and down the logo's image ([data-landing-logo]); 'zoom': the css that zooms
// it (in on leaving, back out after Leave); 'isBack': the landing came back by the zoom out (no fade in then);
// 'logoScale': the logo's size (the picture is drawn for it at 1, and scaled with it); 'lift': how far (logo px) the
// logo's skyline is raised (MainMenu): the anchor goes with the skyline's zoom spot, the picture stays put;
// 'tune': the moon's and its reflection's places and sizes (LandingTuner); 'event': the scene's current event (its
// number, while one is on: MainMenu's cycle), when the Kaiju stand in the water and the helicopters fly;
// 'isEventFading': it's ending (the Kaiju fading out); 'onBuoyFacing': the buoy's lamp has turned to the viewer
// ('stageStyle': a phone's framing of the picture (MainMenu, the tuner's mobileScene), on each of its two layers: a box
// round both kept the helicopters and the Kaiju in the water under the logo. Jamie, mobile playtest 3)
export const LandingScene = ({ spot, zoom, isBack = false, logoScale = 1, lift = 0, tune = LANDING_TUNE_DEFAULTS, event = undefined, isEventFading = false, onBuoyFacing = undefined, isKaijuFading = false, onKaijuDone = undefined, onKaijuFire = undefined, isHidden = false, fadeMs = 0, stageStyle = undefined, logoUndo = undefined }) => {
  // ('logoUndo': a phone's move and size of the logo's block (the tuner's mobileLogo: 'scale', and 'x', 'y' in screen
  // px), taken back out of the logo's box as it's measured, so the picture stays where the tuner's mobileScene puts it
  // and doesn't follow the logo. Jamie's values were set so: tuning live, the picture hadn't followed it)
  // ('isHidden': not shown, for the landing's intro, faded in (opacity) over 'fadeMs'; 'isKaijuFading': the Kaiju in the
  // water fading out before the event ends; 'onKaijuDone': each has finished breathing fire)
  const stageRef = useRef(null);
  const [vanish, setVanish] = useState(undefined);
  // (it opens as an iris, from the logo: no fade. Jamie, playtests 46 and 47)
  const irisRef = useRef(null);
  const frontRef = useRef(null);
  const isIrisShown = useIris(isHidden, fadeMs, stageRef, irisRef, frontRef);
  const hiddenStyle = { opacity: isHidden ? 0 : 1 };
  useLayoutEffect(() => {
    // placed from the logo's box (its wrapper's, scaled, and its offsets in it: they leave out the zoom's transforms)
    // and the stage's own (so a shift of the whole landing moves both alike)
    const place = () => {
      const logo = document.querySelector("[data-landing-logo]");
      const stage = stageRef.current;
      const wrapper = logo && logo.offsetParent;
      if (!wrapper || !stage) return;
      const measured = wrapper.getBoundingClientRect();
      // (the stage's box without its own framing (a phone's mobileScene zoom and move): the picture is placed by the
      // logo as on a desktop, and the framing then zooms and moves it. Measured with the framing in, it undid it, so
      // the phone's picture ignored mobileScene and came out smaller and lower than Jamie's mock-up. Mobile playtest 4, M56)
      const framing = stage.style.transform;
      stage.style.transform = "none";
      const own = stage.getBoundingClientRect();
      stage.style.transform = framing;
      const undo = logoUndo || { scale: 1, x: 0, y: 0 };
      const middle = { x: measured.left + measured.width / 2 - undo.x, y: measured.top + measured.height / 2 - undo.y };
      const holder = { left: middle.x - measured.width / (2 * undo.scale), top: middle.y - measured.height / (2 * undo.scale), width: measured.width / undo.scale };
      // (in the stage's own px: the phone's whole-shot framing, mobileFrame, zooms the stage and the logo alike)
      const frameScale = own.width / stage.offsetWidth || 1;
      const k = holder.width / wrapper.offsetWidth / frameScale;
      setVanish({
        x: (holder.left - own.left) / frameScale + k * (logo.offsetLeft + spot.x * logo.offsetWidth),
        y: (holder.top - own.top) / frameScale + k * (logo.offsetTop + spot.y * logo.offsetHeight - lift),
        k
      });
    };
    place();
    // (a frame later on a resize: the logo's size follows it from MainMenu's state)
    const onResize = () => requestAnimationFrame(place);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [logoScale, lift, logoUndo && logoUndo.scale, logoUndo && logoUndo.x, logoUndo && logoUndo.y, stageStyle && stageStyle.transform]);
  const scale = LANDING_VIEW.scale * (vanish ? vanish.k : 1);
  const content = (
    <View style={{ left: -LANDING_VIEW.vanish.x * scale, top: -LANDING_VIEW.vanish.y * scale + (vanish ? vanish.k : 1) * lift, transform: `scale(${scale})`, ...getEdgeFade(0.025) /* (its edges fade to the dark, where a window shows past it: layout phase 1, 1B) */ }}>
      <Stars points={landingTraffic.stars} width={LANDING_VIEW.size.width} height={LANDING_VIEW.size.height} />
      <Surf points={SURF_POINTS} width={LANDING_VIEW.size.width} height={LANDING_VIEW.size.height} />
      <Surf points={landingTraffic.coast} width={LANDING_VIEW.size.width} height={LANDING_VIEW.size.height} pixel rest={COAST.rest} />
      <IslandLights points={landingTraffic.islandLights} width={LANDING_VIEW.size.width} height={LANDING_VIEW.size.height} />
      <Buoy {...tune.buoy} onFacing={onBuoyFacing} />
      <Moon {...tune.moon} />

      <MoonReflection {...tune.reflection} />
      <TrafficLights paths={landingTraffic.paths} glints={landingTraffic.glints} width={LANDING_VIEW.size.width} height={LANDING_VIEW.size.height} zIndex={1} near={NEAR_TRAFFIC} />
    </View>
  );
  // the helicopter flies in front of the logo (Jamie, 2026-11-19): its own stage over it, placed and zoomed as the
  // scene's (below the zoom's pictures and [Press any key]); the Kaiju in the water on it too, over everything but
  // [Press any key] (Jamie: over the moon and its reflection). With ?tune they're shown held breathing fire, a toggle
  const isKaijuHeld = tune.kaiju.show > 0;
  const front = (event !== undefined || isKaijuHeld) && (
    <View style={{ left: -LANDING_VIEW.vanish.x * scale, top: -LANDING_VIEW.vanish.y * scale + (vanish ? vanish.k : 1) * lift, transform: `scale(${scale})`, background: "none" }}>
      {event !== undefined && <Copter key={event} path={landingTraffic.copter} horizon={LANDING_VIEW.horizon} />}
      {event !== undefined && <Copter key={`${event} wingman`} path={landingTraffic.copter} horizon={LANDING_VIEW.horizon} {...COPTER.wingman} />}
      <SeaKaiju key={`left ${event}`} {...tune.kaijuLeft} isShown={!(isEventFading || isKaijuFading) || isKaijuHeld} isPreview={isKaijuHeld} revealDelayMs={0} onFireDone={onKaijuDone} onFireStart={onKaijuFire} />
      <SeaKaiju key={`right ${event}`} {...tune.kaijuRight} isShown={!(isEventFading || isKaijuFading) || isKaijuHeld} isPreview={isKaijuHeld} onFireDone={onKaijuDone} onFireStart={onKaijuFire} isMirrored delayMs={700} revealDelayMs={450} />
    </View>
  );
  return (
    <>
      <Stage ref={stageRef} aria-hidden="true" style={{ ...stageStyle, ...hiddenStyle }}>
        {vanish && (
          <Anchor $zoom={zoom} style={{ left: vanish.x, top: vanish.y }}>
            {isBack ? content : <Fade>{content}</Fade>}
          </Anchor>
        )}
        {isIrisShown && <IrisCanvas ref={irisRef} />}
      </Stage>
      <Stage ref={frontRef} aria-hidden="true" style={{ ...stageStyle, zIndex: 12, ...hiddenStyle }}>
        {/* (always there, empty between events: mounted with each event, it ran the zoom back from Quit again from its
            start, so the helicopters and the Kaiju slid in from off the screen. Jamie, playtest 47) */}
        {vanish && <Anchor $zoom={zoom} style={{ left: vanish.x, top: vanish.y }}>{front || null}</Anchor>}
      </Stage>
    </>
  );
};
