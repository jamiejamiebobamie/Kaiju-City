import { beforeEach, describe, expect, it } from "vitest";
import saved from "./noticeLooks.json";
import { getIsEveryNoticeConfirmed, getIsNoticeConfirmed, getNoticeDevices, getNoticeDy, getNoticeItemLook, getNoticeLook, getNoticeLookFor, getNoticePairs, getNoticeSample, getNoticeSampleText, getNoticeText, getNoticeWrapStyle, NOTICE_KINDS, noticeStore, scaleNoticeFont, setNoticeConfirmed, setNoticeItemLook, setNoticeLook, setNoticeSameAs, withNoticeItem, withNoticeLook, withNoticeScale, withNoticeShift } from "./noticeLooks";

// the notices' looks (Jamie, live-site playtest, 5 and 10), and the /notices tool's (2026-12-15 playthrough)
describe("notice looks", () => {
  beforeEach(() => {
    noticeStore.looks = {};
    noticeStore.confirmed = {};
    noticeStore.preview = undefined;
  });

  it("is as built until changed", () => {
    expect(getNoticeLook("objective", false)).toEqual({ scale: 1, wrap: "auto" });
    expect(scaleNoticeFont("2.4cqw", { scale: 1, wrap: "auto" })).toBe("2.4cqw");
    expect(withNoticeLook({ scale: 1, wrap: "auto" }, { color: "red" }, "3cqw")).toEqual({ color: "red" });
    expect(withNoticeShift({ scale: 1, wrap: "auto" }, { color: "red" })).toEqual({ color: "red" });
  });

  it("changes one device only", () => {
    setNoticeLook("finale", "smallPhone", { scale: 1.4 });
    expect(noticeStore.looks.finale.devices.smallPhone).toEqual({ scale: 1.4, wrap: "auto" });
    expect(noticeStore.looks.finale.devices.tablet).toBeUndefined();
    expect(getNoticeLook("finale", false).scale).toBe(1);
  });

  it("follows another device with Same as…, till it's changed itself", () => {
    setNoticeLook("endTitle", "phone", { scale: 1.6, dy: -3, items: { button: { dy: 2 } } });
    setNoticeSameAs("endTitle", "tablet", "phone");
    expect(getNoticeLookFor("endTitle", "tablet")).toMatchObject({ scale: 1.6, dy: -3, items: { button: { dy: 2 } }, sameAs: "phone" });
    // (the other changed: followed)
    setNoticeLook("endTitle", "phone", { scale: 2 });
    expect(getNoticeLookFor("endTitle", "tablet").scale).toBe(2);
    // (its own wrap kept)
    setNoticeLook("endTitle", "phone", { wrap: "nowrap" });
    expect(getNoticeLookFor("endTitle", "tablet").wrap).toBe("auto");
    // (changed itself: let go, keeping what it showed)
    setNoticeItemLook("endTitle", "tablet", "button", { dy: 5 });
    const tablet = getNoticeLookFor("endTitle", "tablet");
    expect(tablet.sameAs).toBeUndefined();
    expect(tablet).toMatchObject({ scale: 2, dy: -3, items: { button: { dy: 5 } } });
    setNoticeLook("endTitle", "phone", { scale: 0.5 });
    expect(getNoticeLookFor("endTitle", "tablet").scale).toBe(2);
  });

  it("moves a group, and each part from where the group is", () => {
    const look = { scale: 1, wrap: "auto" as const, dy: -2, items: { code: { dy: 3, scale: 1.5 } } };
    expect(getNoticeDy(look)).toBe(-2);
    expect(getNoticeDy(look, "code")).toBe(1);
    expect(getNoticeDy(look, "title")).toBe(-2);
    // (on top of its own translate, or the styled one it has)
    expect(withNoticeShift(look, { translate: "0 0" }, "code").translate).toBe("0px calc(0px + 1dvh)");
    expect(withNoticeShift(look, undefined, "title", "0 -4.5cqw").translate).toBe("0px calc(-4.5cqw + -2dvh)");
    expect(withNoticeShift(look, { translate: "calc(1px + 2px) -50%" }).translate).toBe("calc(1px + 2px) calc(-50% + -2dvh)");
    expect(getNoticeItemLook(look, "code")).toEqual({ scale: 1.5, wrap: "auto" });
  });

  it("multiplies the notice's own size, its fit and all", () => {
    expect(scaleNoticeFont("min(3.6cqw, 5dvh)", { scale: 1.5, wrap: "auto" })).toBe("calc((min(3.6cqw, 5dvh)) * 1.5)");
    // (its own size, or its styled one when it has none)
    expect(withNoticeLook({ scale: 2, wrap: "auto" }, { fontSize: "7dvh" }, "3cqw").fontSize).toBe("calc((7dvh) * 2)");
    expect(withNoticeLook({ scale: 2, wrap: "auto" }, undefined, "3cqw").fontSize).toBe("calc((3cqw) * 2)");
  });

  it("wraps, or keeps to one line", () => {
    expect(getNoticeWrapStyle({ scale: 1, wrap: "auto" })).toEqual({});
    expect(getNoticeWrapStyle({ scale: 1, wrap: "wrap" })).toEqual({ whiteSpace: "pre-line" });
    expect(withNoticeLook({ scale: 1, wrap: "nowrap" }, { whiteSpace: "pre-line" }, "3cqw").whiteSpace).toBe("nowrap");
    expect(getNoticeText("Kaiju\nTerminated", { scale: 1, wrap: "nowrap" })).toBe("Kaiju Terminated");
    expect(getNoticeText("Kaiju\nTerminated", { scale: 1, wrap: "wrap" })).toBe("Kaiju\nTerminated");
  });

  it("scales a card whole, from its corner, on top of its own scale", () => {
    expect(withNoticeScale({ scale: 1.5, wrap: "auto" }, { scale: "1.7", transformOrigin: "right top" }, "right bottom")).toMatchObject({ scale: "2.55", transformOrigin: "right top" });
    expect(withNoticeScale({ scale: 0.5, wrap: "auto" }, undefined, "left bottom")).toMatchObject({ scale: "0.5", transformOrigin: "left bottom" });
  });

  it("has a small and a large example for every notice with words, and its devices", () => {
    NOTICE_KINDS.filter(kind => !kind.isTileRow).forEach(kind => {
      expect(kind.samples.small.length).toBeGreaterThan(0);
      expect(kind.samples.large.length).toBeGreaterThanOrEqual(kind.samples.small.length);
    });
    expect(getNoticeSampleText("objective", "large")).toBe("Defeat Aquarium Worker Summer");
    expect(getNoticeSample("finale", { id: "finale", text: "Saved!" })).toBe("Saved!");
    expect(getNoticeDevices(NOTICE_KINDS.find(kind => kind.id == "objective")!).map(({ id }) => id)).toEqual(["desktop"]);
    expect(getNoticeDevices(NOTICE_KINDS.find(kind => kind.id == "tileRowTouch")!).map(({ id }) => id)).toEqual(["smallPhone", "phone", "largePhone", "tablet"]);
  });

  it("is confirmed per notice and device, and let go by a change", () => {
    setNoticeConfirmed("net", "phone", true);
    expect(getIsNoticeConfirmed("net", "phone")).toBe(true);
    expect(getIsNoticeConfirmed("net", "tablet")).toBe(false);
    setNoticeLook("net", "phone", { scale: 1.2 });
    expect(getIsNoticeConfirmed("net", "phone")).toBe(false);
    expect(getIsEveryNoticeConfirmed()).toBe(false);
    getNoticePairs().forEach(({ kind, device }) => setNoticeConfirmed(kind.id, device.id, true));
    expect(getIsEveryNoticeConfirmed()).toBe(true);
  });

  it("keeps the last win's code in its group (the old separate look moved in)", () => {
    const looks = (saved as { looks: Record<string, unknown> }).looks;
    expect(looks.finaleCode).toBeUndefined();
    noticeStore.looks = JSON.parse(JSON.stringify(looks));
    // (whatever size it's been set to in the tool since: read from the group's code part)
    const codeScale = (looks.finale as { devices: Record<string, { items?: Record<string, { scale?: number }> }> }).devices.desktop.items!.code.scale;
    expect(typeof codeScale).toBe("number");
    expect(getNoticeItemLook(getNoticeLookFor("finale", "desktop"), "code").scale).toBe(codeScale);
  });
  it("gives the walking Lab's objective the phone objective's size and wrap until it has its own, never its height", () => {
    setNoticeLook("touchObjective", "phone", { scale: 1.7, wrap: "wrap", dy: 9 });
    expect(getNoticeLookFor("touchObjectiveLab", "phone")).toEqual({ scale: 1.7, wrap: "wrap" });
    setNoticeLook("touchObjectiveLab", "phone", { dy: -3 });
    expect(getNoticeLookFor("touchObjectiveLab", "phone")).toMatchObject({ scale: 1.7, wrap: "wrap", dy: -3 });
    setNoticeLook("touchObjective", "phone", { scale: 1 });
    expect(getNoticeLookFor("touchObjectiveLab", "phone").scale).toBe(1.7);
  });

  it("sizes and moves a part of a group sized as one (the progress code's label and code)", () => {
    const look = { scale: 1.2, wrap: "auto" as const, items: { label: { scale: 0.5, dy: -4 } } };
    expect(withNoticeItem(look, { fontSize: "calc((3cqw) * 1.2)" }, "label")).toEqual({ fontSize: "calc((calc((3cqw) * 1.2)) * 0.5)", position: "relative", top: "-4dvh" });
    expect(withNoticeItem(look, { fontSize: "3cqw" }, "code")).toEqual({ fontSize: "3cqw" });
  });

  it("moves a notice with no translate of its own (a bare 0 is no length in calc)", () => {
    expect(withNoticeShift({ scale: 1, wrap: "auto", dy: 5 }, undefined).translate).toBe("0px calc(0px + 5dvh)");
  });
});
