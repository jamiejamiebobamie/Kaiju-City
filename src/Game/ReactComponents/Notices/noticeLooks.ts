import type React from "react";
import { proxy, useSnapshot } from "valtio";
import saved from "./noticeLooks.json";
import { getDevicePresetId } from "../Touch/touchTuning";

/*
  Every notice's size, wrapping and height, per device (Jamie, live-site playtest, 5 and 10; the /notices tool, 2026-12-15
  playthrough): the notices are the words that come up over the game on their own (the objective, the fight's end title,
  the last win's "You have saved the city!" with its unlock code, the unlock cards...), and the tile status row on the
  Controls card (desktop) and the touch menu's Info. Each one's 'scale' multiplies the size it's drawn at now (1: as
  built), 'wrap' says whether its words may break onto more lines ('auto': as built), and 'dy' moves it up or down (in %
  of the screen's height; 0: as built). A notice drawn as a group (a title and its "Tap to continue", the last win's title
  and its code) has its parts in 'items': each moved from where the group is, and some sized on their own.
  Set in the /notices dev tool, each device over its own frame; saved into noticeLooks.json through the dev server.
*/
export type NoticeWrap = "auto" | "wrap" | "nowrap";
export type NoticeItemLook = { scale?: number; dy?: number; wrap?: NoticeWrap };
export type NoticeLook = {
  scale: number;
  wrap: NoticeWrap;
  dy?: number;
  items?: Record<string, NoticeItemLook>;
  // (the tile rows: more room above and below, in % of the screen's height)
  padTop?: number;
  padBottom?: number;
  // (the tile rows: their heading moved up from the tiles, and the line under them moved down, in % of the screen's height)
  titleUp?: number;
  noteDown?: number;
  // "Same as…": its size and heights another device's for this notice (followed while set; any change here clears it)
  sameAs?: string;
};
// a part of a group: 'controls' what the tool offers for it (the group's own size and wrap are its first part's)
export type NoticeItem = { id: string; label: string; controls: Array<"scale" | "wrap" | "dy"> };
export type NoticeKind = {
  id: string;
  label: string;
  // its words in the tool's two examples: the shortest and the longest the game shows now
  samples: { small: string; large: string };
  // where it shows ('desktop', 'touch')
  platforms: Array<"desktop" | "touch">;
  items?: Array<NoticeItem>;
  // (a tile row: no words to wrap, and padding above and below)
  isTileRow?: boolean;
  // (a group sized as one, with each part's own size on top: the progress code's label and code. Otherwise the first
  // part's size is the group's)
  isItemScaleOwn?: boolean;
  // (another notice's size and wrap, until it has its own: the walking Lab's objective takes the phone objective's)
  inherits?: string;
};
export const NOTICE_KINDS: Array<NoticeKind> = [
  { id: "objective", label: "Objective title", samples: { small: "Talk to Agent", large: "Defeat Aquarium Worker Summer" }, platforms: ["desktop"] },
  { id: "touchObjective", label: "Objective (smoke)", samples: { small: "Talk to Agent", large: "Defeat Aquarium Worker Summer" }, platforms: ["touch"] },
  // (the walking Lab's: higher on the screen, clear of the Lab's labels: its own height. Jamie, 2026-12-16)
  { id: "touchObjectiveLab", label: "Objective (smoke), walking Lab", samples: { small: "Talk to Agent", large: "Investigate the Glow" }, platforms: ["touch"], inherits: "touchObjective" },
  { id: "kaijuCount", label: "Kaiju count", samples: { small: "KAIJU 01/03", large: "KAIJU 10/10" }, platforms: ["touch"] },
  { id: "endTitle", label: "Fight's end title", samples: { small: "You Lost", large: "Agents Terminated" }, platforms: ["desktop", "touch"],
    items: [{ id: "title", label: "Title", controls: ["scale", "wrap", "dy"] }, { id: "button", label: "Continue button", controls: ["dy"] }] },
  { id: "finale", label: "Last win: title and unlock code", samples: { small: "You destroyed the city!", large: "You have saved the city!" }, platforms: ["desktop", "touch"],
    items: [{ id: "title", label: "Title", controls: ["scale", "wrap", "dy"] }, { id: "code", label: "Unlock code", controls: ["scale", "wrap", "dy"] }] },
  { id: "reward", label: "Training reward", samples: { small: "Gained +1 temporary health point", large: "Guest won: +1 temporary health point" }, platforms: ["desktop", "touch"] },
  { id: "unlockCard", label: "Power unlocked card", samples: { small: "Ice power unlocked!", large: "Lightning power unlocked!" }, platforms: ["desktop", "touch"] },
  { id: "unlockToast", label: "Unlock cards (stacked)", samples: { small: "Bob recruited!", large: "Lightning power unlocked!" }, platforms: ["desktop", "touch"] },
  { id: "progressCode", label: "Progress code", samples: { small: "NEON", large: "HAZMAT-MOHAWK-WRAITH-CHARM-CLONE" }, platforms: ["desktop", "touch"], isItemScaleOwn: true,
    items: [{ id: "label", label: "\"Progress code:\"", controls: ["scale", "dy"] }, { id: "code", label: "The code", controls: ["scale", "dy"] }] },
  { id: "takeOver", label: "Playing on as an ally", samples: { small: "Now playing as Bob", large: "Now playing as Agent Smith" }, platforms: ["desktop", "touch"] },
  { id: "train", label: "Train incoming!", samples: { small: "Train incoming!", large: "Train incoming!" }, platforms: ["desktop", "touch"] },
  { id: "net", label: "Multiplayer: Buffering...", samples: { small: "Buffering...", large: "Waiting for other player..." }, platforms: ["desktop", "touch"] },
  { id: "tileRowDesktop", label: "Tile status row (Controls)", samples: { small: "", large: "" }, platforms: ["desktop"], isTileRow: true },
  { id: "tileRowTouch", label: "Tile status row (Info)", samples: { small: "", large: "" }, platforms: ["touch"], isTileRow: true,
    items: [{ id: "row", label: "Tile row", controls: ["scale", "dy"] }, { id: "close", label: "Tap to close", controls: ["dy"] }] }
];
export const getNoticeKind = (id: string) => NOTICE_KINDS.find(kind => kind.id == id);

export const NOTICE_DEVICES = [
  { id: "desktop", label: "Desktop" },
  { id: "smallPhone", label: "Small phone" },
  { id: "phone", label: "Standard phone" },
  { id: "largePhone", label: "Large phone" },
  { id: "tablet", label: "Tablet" }
];
// a notice's devices: the desktop, and every touch size
export const getNoticeDevices = (kind: NoticeKind) => NOTICE_DEVICES.filter(({ id }) => kind.platforms.includes(id == "desktop" ? "desktop" : "touch"));
// every notice on every device it shows on, in the tool's list: "endTitle/phone"
export const getNoticePairs = () => NOTICE_KINDS.flatMap(kind => getNoticeDevices(kind).map(device => ({ key: `${kind.id}/${device.id}`, kind, device })));

export const DEFAULT_NOTICE_LOOK: NoticeLook = { scale: 1, wrap: "auto" };
export const NOTICE_SCALE = { min: 0.3, max: 3 };
export const NOTICE_DY = { min: -40, max: 40 }; // (% of the screen's height)
export const NOTICE_PAD = { min: 0, max: 30 };

// { looks: { [noticeId]: { devices: { [deviceId]: NoticeLook } } }, confirmed: { "noticeId/deviceId": true } }
type Saved = { looks?: Record<string, { devices?: Record<string, Partial<NoticeLook>> }>; confirmed?: Record<string, boolean> };
// 'preview': a notice shown and held over the game by the tool, with its example words
export const noticeStore = proxy({
  looks: JSON.parse(JSON.stringify((saved as Saved).looks || {})) as NonNullable<Saved["looks"]>,
  confirmed: JSON.parse(JSON.stringify((saved as Saved).confirmed || {})) as Record<string, boolean>,
  preview: undefined as undefined | { id: string; text: string },
  // (the /notices tool's frame on touch: the HUD hidden, the game behind black)
  view: { isHudHidden: false, isBackgroundHidden: false }
});

// the device whose looks this screen uses
export const getNoticeDeviceId = (isTouch: boolean) => isTouch ? getDevicePresetId() : "desktop";

const readOwnLook = (looks: Saved["looks"], id: string, deviceId: string): NoticeLook => {
  const own = (((looks || {})[id] || {}).devices || {})[deviceId];
  const kind = getNoticeKind(id);
  // (none of its own yet: another notice's size and wrap, never its heights)
  if (!own && kind && kind.inherits) {
    const { scale, wrap } = readOwnLook(looks, kind.inherits, deviceId);
    return { ...DEFAULT_NOTICE_LOOK, scale, wrap };
  }
  return { ...DEFAULT_NOTICE_LOOK, ...own } as NoticeLook;
};
// (with "Same as…": the other device's size and heights, its own wrap)
const readLook = (looks: Saved["looks"], id: string, deviceId: string): NoticeLook => {
  const own = readOwnLook(looks, id, deviceId);
  if (!own.sameAs || own.sameAs == deviceId) return own;
  const other = readOwnLook(looks, id, own.sameAs);
  return { ...own, scale: other.scale, dy: other.dy, padTop: other.padTop, padBottom: other.padBottom, titleUp: other.titleUp, noteDown: other.noteDown, items: other.items };
};
export const getNoticeLookFor = (id: string, deviceId: string) => readLook(noticeStore.looks, id, deviceId);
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
// a part of a group's look: its own size and wrap ('title', the group's first part: the group's)
export const getNoticeItemLook = (look: NoticeLook, itemId: string): NoticeLook => {
  const item = (look.items || {})[itemId] || {};
  return { scale: item.scale ?? 1, wrap: item.wrap ?? "auto" };
};
// the example words: the shortest ('small') or the longest ('large') the game shows now
export const getNoticeSampleText = (id: string, size: "small" | "large" = "small") => {
  const kind = getNoticeKind(id);
  return kind ? kind.samples[size] : "";
};
// a notice's words in a preview: the tool's, for the one previewed (the last win's code, its own)
export const getNoticeSample = (id: string, preview: { id: string; text: string } | undefined) =>
  preview && preview.id == id ? preview.text : getNoticeSampleText(id);
export const FINALE_CODE_SAMPLE = "Unlock code: KAIJU";

const pairKey = (id: string, deviceId: string) => `${id}/${deviceId}`;
export const getIsNoticeConfirmed = (id: string, deviceId: string) => !!noticeStore.confirmed[pairKey(id, deviceId)];
export const setNoticeConfirmed = (id: string, deviceId: string, isConfirmed: boolean) => {
  if (isConfirmed) noticeStore.confirmed[pairKey(id, deviceId)] = true;
  else delete noticeStore.confirmed[pairKey(id, deviceId)];
};
export const getIsEveryNoticeConfirmed = () => getNoticePairs().every(({ kind, device }) => getIsNoticeConfirmed(kind.id, device.id));

const writeLook = (id: string, deviceId: string, look: NoticeLook) => {
  const entry = noticeStore.looks[id] || (noticeStore.looks[id] = { devices: {} });
  const devices = entry.devices || (entry.devices = {});
  devices[deviceId] = JSON.parse(JSON.stringify(look));
};
// a change to one notice's look on one device: "Same as…" let go (keeping what it showed), and its confirmation with it
export const setNoticeLook = (id: string, deviceId: string, change: Partial<NoticeLook>) => {
  const { sameAs: _, ...shown } = readLook(noticeStore.looks, id, deviceId);
  writeLook(id, deviceId, { ...shown, ...change });
  setNoticeConfirmed(id, deviceId, false);
};
export const setNoticeItemLook = (id: string, deviceId: string, itemId: string, change: NoticeItemLook) => {
  const look = readLook(noticeStore.looks, id, deviceId);
  const items = { ...(look.items || {}) };
  items[itemId] = { ...(items[itemId] || {}), ...change };
  setNoticeLook(id, deviceId, { items });
};
// "Same as…": this device follows another's size and heights (none: it keeps what it shows now, as its own)
export const setNoticeSameAs = (id: string, deviceId: string, otherId: string | undefined) => {
  const { sameAs: _, ...shown } = readLook(noticeStore.looks, id, deviceId);
  writeLook(id, deviceId, otherId && otherId != deviceId ? { ...shown, sameAs: otherId } : shown);
  setNoticeConfirmed(id, deviceId, false);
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
// how far a notice (or a part of its group) is moved down, in % of the screen's height: the group's, and the part's own
export const getNoticeDy = (look: NoticeLook, itemId?: string) => (look.dy || 0) + (itemId ? ((look.items || {})[itemId] || {}).dy || 0 : 0);
/*
  Moved up or down by its look ('itemId': a part of a group, the group's move and its own): CSS 'translate', on top of
  the one it has ('baseTranslate', where its styled one isn't in 'style'), so its own arrival's transform still runs.
*/
export const withNoticeShift = (look: NoticeLook, style: React.CSSProperties | undefined, itemId?: string, baseTranslate = "0 0"): React.CSSProperties => {
  const dy = getNoticeDy(look, itemId);
  if (!dy) return style || {};
  const [x = "0", y = "0"] = String((style && style.translate) || baseTranslate).trim().split(/\s+(?![^(]*\))/);
  // (a bare 0 is no length inside calc(): calc(0 + 5dvh) is thrown out, and the notice never moved)
  const length = (value: string) => (/^[+-]?0+(\.0+)?$/.test(value) ? "0px" : value);
  return { ...style, translate: `${length(x)} calc(${length(y)} + ${dy}dvh)` };
};
/*
  A part of a group sized as one (the progress code's label and code): its own size on top of the group's ('style' with
  the group's look already on), and its own height by 'top' (relative: it works on words in a line too, where a
  translate doesn't)
*/
export const withNoticeItem = (look: NoticeLook, style: React.CSSProperties, itemId: string): React.CSSProperties => {
  const item = (look.items || {})[itemId] || {};
  const scale = item.scale ?? 1;
  return {
    ...style,
    ...(scale != 1 && style.fontSize ? { fontSize: `calc((${style.fontSize}) * ${scale})` } : {}),
    ...(item.dy ? { position: "relative", top: `${item.dy}dvh` } : {})
  };
};
// a preview held: its coming and going stopped 'atMs' in, where it's fully there, till the tool lets it go
export const getNoticePreviewStyle = (atMs: number): React.CSSProperties => ({ animationDelay: `-${atMs}ms`, animationPlayState: "paused", visibility: "visible" });
// (every look in one, for a screen with many: Game's)
export const useNoticeLooks = (isTouch: boolean) => {
  const { looks, preview } = useSnapshot(noticeStore);
  return {
    look: (id: string) => readLook(looks as Saved["looks"], id, getNoticeDeviceId(isTouch)),
    preview: (id: string) => preview && preview.id == id ? preview : undefined
  };
};

export const saveNoticeLooks = async () => {
  try {
    const response = await fetch("/__notice-looks/save", { method: "POST", body: JSON.stringify({ looks: noticeStore.looks, confirmed: noticeStore.confirmed }) });
    if (!response.ok) throw new Error(await response.text());
    return "Saved into the game (noticeLooks.json)";
  } catch {
    return "Not saved: is the dev server running? (npm run dev)";
  }
};
