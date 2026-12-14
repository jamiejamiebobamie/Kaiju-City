import { beforeEach, describe, expect, it } from "vitest";
import { getNoticeLook, getNoticeSample, getNoticeText, getNoticeWrapStyle, NOTICE_DEVICES, NOTICE_KINDS, noticeStore, scaleNoticeFont, setNoticeLook, setNoticeSame, withNoticeLook, withNoticeScale } from "./noticeLooks";

// the Notices tool's looks (Jamie, live-site playtest, 5 and 10)
describe("notice looks", () => {
  beforeEach(() => {
    noticeStore.looks = {};
    noticeStore.preview = undefined;
  });

  it("is as built until changed", () => {
    expect(getNoticeLook("objective", false)).toEqual({ scale: 1, wrap: "auto" });
    expect(scaleNoticeFont("2.4cqw", { scale: 1, wrap: "auto" })).toBe("2.4cqw");
    expect(withNoticeLook({ scale: 1, wrap: "auto" }, { color: "red" }, "3cqw")).toEqual({ color: "red" });
  });

  it("changes one device only, unless the same on every device", () => {
    setNoticeLook("finale", "smallPhone", { scale: 1.4 });
    expect(noticeStore.looks.finale.devices.smallPhone).toEqual({ scale: 1.4, wrap: "auto" });
    expect(noticeStore.looks.finale.devices.tablet).toBeUndefined();
    expect(getNoticeLook("finale", false).scale).toBe(1);

    setNoticeSame("finale", "smallPhone", true);
    NOTICE_DEVICES.forEach(({ id }) => expect(noticeStore.looks.finale.devices[id]).toEqual({ scale: 1.4, wrap: "auto" }));
    setNoticeLook("finale", "desktop", { wrap: "nowrap" });
    NOTICE_DEVICES.forEach(({ id }) => expect(noticeStore.looks.finale.devices[id]).toEqual({ scale: 1.4, wrap: "nowrap" }));
    expect(getNoticeLook("finale", false)).toEqual({ scale: 1.4, wrap: "nowrap" });

    // (off again: each device keeps what it had, and changes on its own)
    setNoticeSame("finale", "desktop", false);
    setNoticeLook("finale", "tablet", { scale: 2 });
    expect(noticeStore.looks.finale.devices.tablet.scale).toBe(2);
    expect(noticeStore.looks.finale.devices.phone.scale).toBe(1.4);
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

  it("has a sample and a scene for every notice", () => {
    NOTICE_KINDS.forEach(kind => {
      expect(kind.sample.length).toBeGreaterThan(0);
      expect(kind.scene.levelId || kind.scene.isFinalFight).toBeTruthy();
    });
    expect(getNoticeSample("finaleCode", { id: "finale", text: "Saved!" })).toBe("Unlock code: KAIJU");
    expect(getNoticeSample("finale", { id: "finale", text: "Saved!" })).toBe("Saved!");
  });
});
