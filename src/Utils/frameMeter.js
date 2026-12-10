import { getIsTouchLayout, getIsTuning } from "Utils/device";

/*
  The frame meter (Jamie, 2026-12-10): on a phone or tablet, in the playtest build (npm run phone) or with ?tune, it
  times every frame and keeps the slow ones, with what was happening then, so a playtest on the real device gives
  numbers. Its badge, at the bottom of the screen: the frames a second and how many were slow; a tap opens the log.

  Each slow frame: its length, the scene and cutscene step (from the game's 'context'), and the time inside it spent on
  the game's steps (the pieces and the tiles), on path searches (how many), and on the UI update after them. The rest is
  "other": React drawing the board, the browser's paint, sound, and so on.
*/
export const FRAME_METER = { slowMs: 50, keep: 150, fpsWindowMs: 1000 };

const isOn = () => getIsTuning() && getIsTouchLayout();

const counts = { stepsMs: 0, uiMs: 0, paths: 0, pathMs: 0 };
const slowFrames = [];
let getContext = () => ({});
let fps = 0;
let slowCount = 0;
let listeners = new Set();
let isStarted = false;

// the game's own timings, added up until the next frame
export const meterSteps = ms => { counts.stepsMs += ms; };
export const meterUi = ms => { counts.uiMs += ms; };
export const meterPath = ms => { counts.paths += 1; counts.pathMs += ms; };
export const getIsMetering = () => isStarted;
// ('context': what is going on, read at each slow frame: the scene, the cutscene's step)
export const setMeterContext = read => { getContext = read || (() => ({})); };

const notify = () => listeners.forEach(listener => listener());
export const subscribeFrameMeter = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getFrameMeterState = () => ({ fps, slowCount, slowFrames });
export const clearFrameMeter = () => {
  slowFrames.length = 0;
  slowCount = 0;
  notify();
};

export const startFrameMeter = () => {
  if (isStarted || typeof window == "undefined" || !isOn()) return;
  isStarted = true;
  let last;
  let windowStart;
  let windowFrames = 0;
  const frame = now => {
    if (last !== undefined) {
      const gap = now - last;
      windowFrames += 1;
      if (gap >= FRAME_METER.slowMs && !document.hidden) {
        let context = {};
        try { context = getContext() || {}; } catch { /* (none) */ }
        slowCount += 1;
        slowFrames.unshift({
          at: Math.round(performance.now() / 100) / 10,
          ms: Math.round(gap),
          ...context,
          steps: Math.round(counts.stepsMs),
          paths: counts.paths,
          pathMs: Math.round(counts.pathMs),
          ui: Math.round(counts.uiMs),
          other: Math.max(0, Math.round(gap - counts.stepsMs - counts.uiMs))
        });
        if (slowFrames.length > FRAME_METER.keep) slowFrames.length = FRAME_METER.keep;
      }
      if (windowStart === undefined) windowStart = now;
      if (now - windowStart >= FRAME_METER.fpsWindowMs) {
        fps = Math.round((windowFrames * 1000) / (now - windowStart));
        windowFrames = 0;
        windowStart = now;
        notify();
      }
    }
    last = now;
    counts.stepsMs = counts.uiMs = counts.paths = counts.pathMs = 0;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

// the log as text: one line a slow frame, newest first
export const getFrameMeterText = () => [
  `slow frames (over ${FRAME_METER.slowMs} ms), newest first: ${slowCount} in all; ${navigator.userAgent}`,
  ...slowFrames.map(({ at, ms, scene = "", step = "", steps, paths, pathMs, ui, other, extra = "" }) =>
    `${at}s ${ms}ms | ${scene}${step !== "" ? ` step ${step}` : ""}${extra ? ` ${extra}` : ""} | game ${steps} (paths ${paths}: ${pathMs}) ui ${ui} other ${other}`)
].join("\n");
