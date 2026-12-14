import type React from "react";
import { proxy, useSnapshot } from "valtio";
import saved from "./noticeLooks.json";
import { getDevicePresetId } from "../Touch/touchTuning";

/*
  Every notice's size and wrapping, per device (Jamie, live-site playtest, 5 and 10): the notices are the words that come
  up over the game on their own (the objective, the fight's end title, the last win's "You have saved the city!", the
  unlock cards...). Each one's 'scale' multiplies the size it's drawn at now (1: as built), and 'wrap' says whether its
  words may break onto more lines ('auto': as built). Set in the Notices (dev) tool, each over its own scene, for each
  device: a desktop, or a touch screen by its size (touchTuning's presets). Saved into noticeLooks.json through the dev
  server.
*/
export type NoticeWrap = "auto" | "wrap" | "nowrap";
export type NoticeLook = { scale: number; wrap: NoticeWrap };
export type NoticeKind = {
  id: string;
  label: string;
  sample: string;
  // where it shows ('desktop', 'touch'), and the scene to see it over ('Go there'): a level, or the final fight
  platforms: Array<"desktop" | "touch">;
  scene: { levelId?: string; isFinalFight?: boolean; label: string };
};
export const NOTICE_KINDS: Array<NoticeKind> = [
  { id: "objective", label: "Objective title", sample: "Defeat Kaiju", platforms: ["desktop"], scene: { levelId: "peninsula", label: "Peninsula" } },
  { id: "touchObjective", label: "Objective (smoke)", sample: "Escape the Lab", platforms: ["touch"], scene: { levelId: "peninsula", label: "Peninsula" } },
  { id: "kaijuCount", label: "Kaiju count", sample: "Kaiju 03/10", platforms: ["touch"], scene: { levelId: "peninsula", label: "Peninsula" } },
  { id: "endTitle", label: "Fight's end title", sample: "Kaiju Terminated", platforms: ["desktop", "touch"], scene: { levelId: "peninsula", label: "Peninsula" } },
  { id: "finale", label: "Last win: You have saved the city!", sample: "You have saved the city!", platforms: ["desktop", "touch"], scene: { isFinalFight: true, label: "Final battle" } },
  { id: "finaleCode", label: "Last win: unlock code", sample: "Unlock code: KAIJU", platforms: ["desktop", "touch"], scene: { isFinalFight: true, label: "Final battle" } },
  { id: "reward", label: "Training reward", sample: "+1 Health", platforms: ["desktop", "touch"], scene: { levelId: "peninsula", label: "a training's end" } },
  { id: "unlockCard", label: "Power unlocked card", sample: "Charm unlocked", platforms: ["desktop", "touch"], scene: { levelId: "aquarium", label: "Aquarium" } },
  { id: "unlockToast", label: "Unlock cards (stacked)", sample: "Punk Guy recruited!", platforms: ["desktop", "touch"], scene: { levelId: "aquarium", label: "Aquarium" } },
  { id: "progressCode", label: "Progress code", sample: "KAIJU-CITY-1234", platforms: ["desktop", "touch"], scene: { levelId: "peninsula", label: "its own black screen" } },
  { id: "takeOver", label: "Playing on as an ally", sample: "Playing as Kate", platforms: ["desktop", "touch"], scene: { levelId: "peninsula", label: "Peninsula" } },
  { id: "train", label: "Train incoming!", sample: "Train incoming!", platforms: ["desktop", "touch"], scene: { levelId: "rapidTransit", label: "Rapid Transit Station" } },
  { id: "net", label: "Multiplayer: Buffering...", sample: "Buffering...", platforms: ["desktop", "touch"], scene: { levelId: "peninsula", label: "a match" } }
];

export const NOTICE_DEVICES = [
  { id: "desktop", label: "Desktop" },
  { id: "smallPhone", label: "Small phone" },
  { id: "phone", label: "Standard phone" },
  { id: "largePhone", label: "Large phone" },
  { id: "tablet", label: "Tablet" }
];
export const DEFAULT_NOTICE_LOOK: NoticeLook = { scale: 1, wrap: "auto" };
export const NOTICE_SCALE = { min: 0.3, max: 3 };

// { [noticeId]: { isSame: same on every device, devices: { [deviceId]: NoticeLook } } }
type Saved = { looks?: Record<string, { isSame?: boolean; devices?: Record<string, Partial<NoticeLook>> }> };
// 'preview': a notice shown and held over the game by the tool, with its sample words
export const noticeStore = proxy({
  looks: JSON.parse(JSON.stringify((saved as Saved).looks || {})) as NonNullable<Saved["looks"]>,
  preview: undefined as undefined | { id: string; text: string },
  isToolOpen: false
});

// the device whose looks this screen uses
export const getNoticeDeviceId = (isTouch: boolean) => isTouch ? getDevicePresetId() : "desktop";

const readLook = (looks: Saved["looks"], id: string, deviceId: string): NoticeLook => ({ ...DEFAULT_NOTICE_LOOK, ...(((looks || {})[id] || {}).devices || {})[deviceId] } as NoticeLook);
export const getNoticeLook = (id: string, isTouch: boolean) => readLook(noticeStore.looks, id, getNoticeDeviceId(isTouch));
// (redraws with the tool's changes)
export const useNoticeLook = (id: string, isTouch: boolean) => {
  const { looks } = useSnapshot(noticeStore);
  return readLook(looks as Saved["looks"], id, getNoticeDeviceId(isTouch));
};
export const useNoticePreview = (id: string) => {
  const { preview } = useSnapshot(noticeStore);
  return preview && preview.id == id ? preview : undefined;
};
// a notice's words in a preview: the tool's, for the one previewed; its sample, for one shown with it (the last win's code)
export const getNoticeSample = (id: string, preview: { id: string; text: string } | undefined) =>
  preview && preview.id == id ? preview.text : (NOTICE_KINDS.find(kind => kind.id == id) || { sample: "" }).sample;
export const getIsNoticeSame = (id: string) => !!(noticeStore.looks[id] || {}).isSame;

// a change to one notice's look on one device; with 'same on every device', on all of them
export const setNoticeLook = (id: string, deviceId: string, change: Partial<NoticeLook>) => {
  const entry = noticeStore.looks[id] || (noticeStore.looks[id] = { devices: {} });
  const devices = entry.devices || (entry.devices = {});
  const targets = entry.isSame ? NOTICE_DEVICES.map(({ id: device }) => device) : [deviceId];
  targets.forEach(device => { devices[device] = { ...readLook(noticeStore.looks, id, deviceId), ...change }; });
};
// 'same on every device': on, every device takes this one's look
export const setNoticeSame = (id: string, deviceId: string, isSame: boolean) => {
  const entry = noticeStore.looks[id] || (noticeStore.looks[id] = { devices: {} });
  entry.isSame = isSame;
  if (isSame) setNoticeLook(id, deviceId, {});
};

/*
  A notice's size with its scale on: 'fontSize' the size it's drawn at now (any CSS length, its fit to the screen and
  all), multiplied. Its words on one line or let to wrap, as its look says ('auto': as it was).
*/
export const scaleNoticeFont = (fontSize: string, look: NoticeLook) => look.scale == 1 ? fontSize : `calc((${fontSize}) * ${look.scale})`;
// ('wrap': its own line breaks kept, "Kaiju" over "Terminated", and the rest wrapped where it must)
export const getNoticeWrapStyle = (look: NoticeLook): { whiteSpace?: "pre-line" | "nowrap" } =>
  look.wrap == "wrap" ? { whiteSpace: "pre-line" } : look.wrap == "nowrap" ? { whiteSpace: "nowrap" } : {};
// a title broken onto lines ("Kaiju\nTerminated"): kept on one with 'nowrap'
export const getNoticeText = (text: string, look: NoticeLook) => look.wrap == "nowrap" ? String(text).replace(/\s*\n\s*/g, " ") : text;
// a notice's style with its look on: its letters' size ('fontSize' its own, or 'defaultFontSize' its styled one) and wrap
export const withNoticeLook = (look: NoticeLook, style: React.CSSProperties | undefined, defaultFontSize: string): React.CSSProperties => ({
  ...style,
  ...(look.scale != 1 ? { fontSize: scaleNoticeFont(String((style && style.fontSize) || defaultFontSize), look) } : {}),
  ...getNoticeWrapStyle(look)
});
// a card's (its tile or portrait, box and words together): the whole of it scaled, from the corner it sits in
export const withNoticeScale = (look: NoticeLook, style: React.CSSProperties | undefined, origin: string): React.CSSProperties => ({
  ...style,
  ...(look.scale != 1 ? { scale: String(Number((style && style.scale) || 1) * look.scale), transformOrigin: (style && style.transformOrigin) || origin } : {}),
  ...getNoticeWrapStyle(look)
});
// a preview held: its coming and going stopped 'atMs' in, where it's fully there, till the tool lets it go
export const getNoticePreviewStyle = (atMs: number): React.CSSProperties => ({ animationDelay: `-${atMs}ms`, animationPlayState: "paused", visibility: "visible" });
// (every look in one, for a screen with many: Game's)
export const useNoticeLooks = (isTouch: boolean) => {
  const { looks, preview, isToolOpen } = useSnapshot(noticeStore);
  return {
    isToolOpen,
    look: (id: string) => readLook(looks as Saved["looks"], id, getNoticeDeviceId(isTouch)),
    preview: (id: string) => preview && preview.id == id ? preview : undefined
  };
};

export const saveNoticeLooks = async () => {
  try {
    const response = await fetch("/__notice-looks/save", { method: "POST", body: JSON.stringify({ looks: noticeStore.looks }) });
    if (!response.ok) throw new Error(await response.text());
    return "Saved into the game (noticeLooks.json)";
  } catch {
    return "Not saved: is the dev server running? (npm run dev)";
  }
};
