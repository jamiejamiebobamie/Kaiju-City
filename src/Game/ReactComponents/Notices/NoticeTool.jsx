import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useSnapshot } from "valtio";
import { setDeviceOverride } from "Utils/device";
import { setDevicePresetOverride, useTouchTuning } from "../Touch/touchTuning";
import { DEFAULT_NOTICE_LOOK, getNoticeDeviceId, NOTICE_DEVICES, NOTICE_KINDS, NOTICE_SCALE, noticeStore, saveNoticeLooks, setNoticeLook, setNoticeSame } from "./noticeLooks";

/*
  Dev only (Jamie, live-site playtest, 5 and 10): every notice's size and wrap, per device. Pick a notice, Show holds it
  over the game with its sample words (in its own background: the progress code's black screen, the unlock cards' fade),
  and its size and wrap change live. The device list switches this screen to that device's layout (desktop, or a touch
  screen's size), so each is set as it will look. "Same on every device" keeps one look for all of them. Save writes
  noticeLooks.json. On a desktop it sits with the other dev panels; on touch, it opens from the menu's "Notice sizes".
*/
const Panel = styled.div`
  position: fixed;
  top: 8px;
  z-index: 2147483647;
  width: ${props => props.$isTouch ? 230 : 290}px;
  max-height: 92vh;
  overflow-y: auto;
  padding: 8px 10px;
  background: rgba(8, 12, 16, 0.92);
  border: 1px solid #2f6f4f;
  border-radius: 6px;
  color: #dcefe3;
  font: ${props => props.$isTouch ? 11 : 12}px/1.35 monospace;
  display: flex;
  flex-direction: column;
  gap: 5px;
  pointer-events: auto;
  & button, & select, & input { font: inherit; }
  & button { cursor: pointer; }
`;
const Title = styled.div`
  color: #6dffa0;
`;
const Row = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
`;
const Hint = styled.div`
  color: #8fa397;
`;
const Table = styled.table`
  border-collapse: collapse;
  & td { padding: 0 6px 0 0; }
`;

const round = value => Math.round(value * 100) / 100;
const clampScale = value => Math.min(NOTICE_SCALE.max, Math.max(NOTICE_SCALE.min, round(value)));
const WRAPS = [
  { id: "auto", label: "built" },
  { id: "wrap", label: "wrap" },
  { id: "nowrap", label: "1 line" }
];

// this screen as a device: the desktop layout, or touch at a screen size (a tablet's, or a phone's)
const showAsDevice = deviceId => {
  if (deviceId == "desktop") {
    setDevicePresetOverride("auto");
    setDeviceOverride("desktop");
    return;
  }
  setDeviceOverride(deviceId == "tablet" ? "tablet" : "phone");
  setDevicePresetOverride(deviceId);
};

export const NoticeTool = ({ isTouch, onGoTo }) => {
  useTouchTuning(); // (redrawn as the touch screen's size changes)
  const { looks, preview, isToolOpen } = useSnapshot(noticeStore);
  const [isOpen, setIsOpen] = useState(isTouch ? true : false);
  const [isLeft, setIsLeft] = useState(true);
  // ('less': only what's needed to size it, over less of a phone's screen)
  const [isCompact, setIsCompact] = useState(isTouch);
  const [noticeId, setNoticeId] = useState(NOTICE_KINDS[0].id);
  const [status, setStatus] = useState("");
  // (the list follows a preview shown from elsewhere)
  useEffect(() => { if (preview && preview.id != noticeId) setNoticeId(preview.id); }, [preview && preview.id]);
  // (on touch, below the menu button in the top left corner)
  const side = isLeft ? { left: 8, ...(isTouch ? { top: "18dvh", maxHeight: "80dvh" } : {}) } : { right: 8 };
  const close = () => {
    noticeStore.preview = undefined;
    noticeStore.isToolOpen = false;
    setIsOpen(false);
  };
  if (!isOpen && !(isTouch && isToolOpen)) return (
    <Panel $isTouch={isTouch} data-camera-keep-out style={{ width: "auto", top: 44, ...side }}>
      <button data-sfx="none" onClick={() => { setIsOpen(true); noticeStore.isToolOpen = true; }}>Notices (dev)</button>
    </Panel>
  );
  const kind = NOTICE_KINDS.find(({ id }) => id == noticeId);
  const deviceId = getNoticeDeviceId(isTouch);
  const entry = looks[noticeId] || {};
  const look = { ...DEFAULT_NOTICE_LOOK, ...((entry.devices || {})[deviceId] || {}) };
  const isPreviewing = preview && preview.id == noticeId;
  const isOnThisPlatform = kind.platforms.includes(isTouch ? "touch" : "desktop");
  const change = part => { setNoticeLook(noticeId, deviceId, part); setStatus(""); };
  const choose = id => {
    setNoticeId(id);
    // (the preview follows the list, while one is showing)
    if (preview) noticeStore.preview = { id, text: NOTICE_KINDS.find(other => other.id == id).sample };
  };
  return (
    <Panel $isTouch={isTouch} data-camera-keep-out style={side} onPointerDown={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
      <Row style={{ justifyContent: "space-between" }}>
        <Title>Notices (dev)</Title>
        <span>
          <button data-sfx="none" onClick={() => setIsCompact(!isCompact)}>{isCompact ? "more" : "less"}</button>{" "}
          <button data-sfx="none" title="Move this panel to the other side" onClick={() => setIsLeft(!isLeft)}>{isLeft ? "▶" : "◀"}</button>{" "}
          <button data-sfx="none" onClick={close}>close</button>
        </span>
      </Row>

      <select aria-label="Notice" value={noticeId} onChange={event => { choose(event.target.value); event.target.blur(); }}>
        {NOTICE_KINDS.map(({ id, label, platforms }) => <option key={id} value={id}>{label}{platforms.length == 1 ? ` (${platforms[0]} only)` : ""}</option>)}
      </select>
      {!isOnThisPlatform && !isCompact && <Hint style={{ color: "#ffb060" }}>Not shown on {isTouch ? "touch" : "a desktop"}: switch the device below.</Hint>}
      <Row>
        <button data-sfx="none" onClick={() => { noticeStore.preview = isPreviewing ? undefined : { id: noticeId, text: kind.sample }; }}>{isPreviewing ? "Hide" : "Show"}</button>
        {!isCompact && <button data-sfx="none" title={`Go to ${kind.scene.label}, to see it over its own scene`} onClick={() => onGoTo(kind)}>Go to {kind.scene.label}</button>}
      </Row>
      {isPreviewing && !isCompact && (
        <label>Words <input style={{ width: "100%", boxSizing: "border-box" }} value={preview.text} onChange={event => { noticeStore.preview = { id: noticeId, text: event.target.value }; }} /></label>
      )}

      <Row>
        Device
        <select aria-label="Device" value={deviceId} onChange={event => { showAsDevice(event.target.value); setStatus(""); event.target.blur(); }}>
          {NOTICE_DEVICES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </Row>

      <Row>
        Size
        <button data-sfx="none" aria-label="Smaller" onClick={() => change({ scale: clampScale(look.scale - 0.05) })}>−</button>
        <input type="number" aria-label="Size" min={NOTICE_SCALE.min} max={NOTICE_SCALE.max} step={0.05} style={{ width: 56 }} value={look.scale}
          onChange={event => { const value = Number(event.target.value); if (Number.isFinite(value) && value > 0) change({ scale: clampScale(value) }); }} />
        <button data-sfx="none" aria-label="Bigger" onClick={() => change({ scale: clampScale(look.scale + 0.05) })}>+</button>
        <button data-sfx="none" title="Back to its built size" onClick={() => change({ scale: 1 })}>1</button>
      </Row>
      {!isCompact && <input type="range" aria-label="Size slider" min={NOTICE_SCALE.min} max={NOTICE_SCALE.max} step={0.01} value={look.scale} onChange={event => change({ scale: clampScale(Number(event.target.value)) })} />}
      <Row>
        Wrap
        {WRAPS.map(({ id, label }) => (
          <label key={id}><input type="radio" name="notice-wrap" checked={look.wrap == id} onChange={() => change({ wrap: id })} /> {label}</label>
        ))}
      </Row>
      <label title="On: one size and wrap for every device, this one's">
        <input type="checkbox" checked={!!entry.isSame} onChange={event => { setNoticeSame(noticeId, deviceId, event.target.checked); setStatus(""); }} /> Same on every device
      </label>

      {!isCompact && <Table>
        <tbody>
          {NOTICE_DEVICES.map(({ id, label }) => {
            const other = { ...DEFAULT_NOTICE_LOOK, ...((entry.devices || {})[id] || {}) };
            return (
              <tr key={id} style={{ color: id == deviceId ? "#6dffa0" : undefined }}>
                <td>{label}</td><td>×{other.scale}</td><td>{WRAPS.find(wrap => wrap.id == other.wrap).label}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>}

      <Row>
        <button data-sfx="none" onClick={async () => setStatus(await saveNoticeLooks())}>Save</button>
        <span>{status}</span>
      </Row>
      {!isCompact && <Hint>Size ×1 is as built; it multiplies the notice's own fit to the screen.</Hint>}
    </Panel>
  );
};
