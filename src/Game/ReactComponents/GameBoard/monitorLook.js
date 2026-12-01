import { useSyncExternalStore } from "react";
import SAVED_LOOK from "./monitorLook.json";

/*
  The monitor's proportions (Jamie, 2026-12-01, the main monitor mock-ups): the things that break the casing's inner
  edge and reach onto the screen, each on a "tab" of casing round it: the button group (top left), the objective ticker
  (top right) and the Kaiju siren (bottom right). All in cqw of the game frame, measured from the screen's edges:
  - buttons: 'left' from the screen's left edge, 'top' of the buttons from the screen's top (below 0: up in the border);
  - ticker: 'right' in from the screen's right edge, 'top' as the buttons', 'width', 'height', 'font' its words' size;
  - siren: 'size' its diameter, its middle 'right' in from the screen's right edge and 'bottom' up from its bottom,
    'color' its glass, 'brightness' how bright it shows;
  - 'pad' (each): how much casing shows round the thing, between it and the screen (Jamie: the inner border).
  Tuned live in the game's Monitor (dev) panel, saved over monitorLook.json.
*/
export const MONITOR_LOOK = JSON.parse(JSON.stringify(SAVED_LOOK));
let savedLook = JSON.parse(JSON.stringify(SAVED_LOOK));

// the tool's previews, never saved: the siren shown on, and a sample objective on the ticker
export const MONITOR_PREVIEW = { isSirenOn: false, isSampleText: false };
export const SAMPLE_OBJECTIVE = "Go to the Station";

let version = 0;
const listeners = new Set();
const notify = () => {
  version++;
  listeners.forEach(listener => listener());
};
const subscribe = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
// re-renders the caller whenever a value changes
export const useMonitorLook = () => useSyncExternalStore(subscribe, () => version);

// 'group': buttons, ticker or siren. With the pads linked, a pad sets all three
export const setMonitorLook = (group, key, value) => {
  if (key == "pad" && MONITOR_LOOK.linkPads) ["buttons", "ticker", "siren"].forEach(name => { MONITOR_LOOK[name].pad = value; });
  else MONITOR_LOOK[group][key] = value;
  notify();
};
export const setLinkPads = isLinked => {
  MONITOR_LOOK.linkPads = isLinked;
  notify();
};
export const setMonitorPreview = (key, value) => {
  MONITOR_PREVIEW[key] = value;
  notify();
};
export const revertMonitorLook = () => {
  Object.assign(MONITOR_LOOK, JSON.parse(JSON.stringify(savedLook)));
  notify();
};
export const getIsMonitorLookChanged = () => JSON.stringify(MONITOR_LOOK) != JSON.stringify(savedLook);

// dev server only: written over monitorLook.json (Levels/levelEditorSave: monitorLookSave)
export const saveMonitorLook = async () => {
  try {
    const response = await fetch("/__monitor-look/save", { method: "POST", body: JSON.stringify(MONITOR_LOOK) });
    if (!response.ok) return false;
    savedLook = JSON.parse(JSON.stringify(MONITOR_LOOK));
    notify();
    return true;
  } catch {
    return false;
  }
};

// the values as CSS variables, set on the monitor's box: its tabs read them
export const getMonitorLookVars = () => {
  const { buttons, ticker } = MONITOR_LOOK;
  return {
    "--mb-left": `${buttons.left}cqw`,
    "--mb-top": `${buttons.top}cqw`,
    "--mb-pad": `${buttons.pad}cqw`,
    "--mt-width": `${ticker.width}cqw`,
    "--mt-height": `${ticker.height}cqw`,
    "--mt-right": `${ticker.right}cqw`,
    "--mt-top": `${ticker.top}cqw`,
    "--mt-font": `${ticker.font}cqw`,
    "--mt-pad": `${ticker.pad}cqw`
  };
};
