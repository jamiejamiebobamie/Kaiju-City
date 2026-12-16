import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useSnapshot } from "valtio";
import { PRESET_SCREENS } from "../Touch/touchTuning";
import {
  getIsEveryNoticeConfirmed, getIsNoticeConfirmed, getNoticeDevices, getNoticeLookFor, getNoticePairs, NOTICE_DEVICES, NOTICE_DY, NOTICE_PAD,
  NOTICE_SCALE, noticeStore, saveNoticeLooks, setNoticeConfirmed, setNoticeItemLook, setNoticeLook, setNoticeSameAs
} from "./noticeLooks";

/*
  /notices (dev only; Jamie, 2026-12-15 playthrough): every notice on every device, set one at a time over the game as
  that device shows it. One list of each device's notices; the frame on the right is the game at that device's size and
  layout (/game?notices: the last fight, held), and the notice held in it with a small or a large example of its words
  (the shortest and the longest the game shows now). Only a device change reloads the frame; the rest is sent to it.
  Size, wrap (wrap / 1 line: as the game draws it until changed), height (the group's, and each part's from it), the tile
  rows' room above and below; "Same as…" follows another device's size and heights for this notice till something here
  changes. Save writes noticeLooks.json; Confirm marks this notice on this device done (a later change takes it back);
  Submit, once every one is confirmed, saves and makes mock-ups of them all into media/notice-mockups/ (scripts/noticeMockups.mjs).
*/
const DESKTOP_SCREEN = { width: 1422, height: 800 }; // (a 16:9 laptop window, as the game's own default: touchTuning getWindowSize)
const getScreen = deviceId => deviceId == "desktop" ? DESKTOP_SCREEN : PRESET_SCREENS[deviceId];
const getFrameUrl = deviceId => deviceId == "desktop" ? "/game?notices&device=desktop" : `/game?notices&device=${deviceId == "tablet" ? "tablet" : "phone"}&preset=${deviceId}`;
const PAIRS = getNoticePairs();
const TOOL_KEY = "kaiju-notices-tool"; // (the notice chosen and each one's example size, kept in this browser)
const readKept = () => { try { return JSON.parse(window.localStorage.getItem(TOOL_KEY) || "{}"); } catch { return {}; } };
const round = (value, step) => Math.round(value / step) * step;
const clamp = (value, { min, max }) => Math.min(max, Math.max(min, value));
const GREEN = "#6dffa0";

const Page = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  background: #0b0f12;
  color: #dcefe3;
  font: 13px/1.4 monospace;
  & button, & select, & input { font: inherit; }
  & button { cursor: pointer; }
  & button:disabled { cursor: not-allowed; opacity: 0.45; }
`;
const Panel = styled.div`
  position: relative;
  width: 340px;
  flex: none;
  overflow-y: auto;
  padding: 12px 14px;
  border-right: 1px solid #2f6f4f;
  display: flex;
  flex-direction: column;
  gap: 9px;
`;
const Title = styled.div`
  color: ${GREEN};
  font-size: 15px;
`;
const Corner = styled.div`
  position: absolute;
  top: 10px;
  right: 12px;
  font-size: 22px;
  color: ${GREEN};
`;
const Section = styled.div`
  border-top: 1px solid #22382c;
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;
const Row = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
`;
const Hint = styled.div`
  color: #8fa397;
  font-size: 12px;
`;
const Stage = styled.div`
  position: relative;
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
`;
const Frame = styled.iframe`
  position: absolute;
  border: 0;
  background: black;
  transform-origin: 0 0;
  box-shadow: 0 0 0 1px #2f6f4f;
`;
const Loading = styled.div`
  position: absolute;
  color: #8fa397;
`;

// a value's slider with its number beside it, and a button back to its built value
const Slider = ({ label, value, range, step, unit = "", reset, onChange }) => (
  <Row>
    <span style={{ width: 92 }}>{label}</span>
    <input type="range" style={{ flex: 1, minWidth: 90 }} min={range.min} max={range.max} step={step} value={value} onChange={event => onChange(clamp(round(Number(event.target.value), step), range))} />
    <input type="number" style={{ width: 54 }} min={range.min} max={range.max} step={step} value={value}
      onChange={event => { const next = Number(event.target.value); if (Number.isFinite(next)) onChange(clamp(next, range)); }} />
    <span style={{ width: 22 }}>{unit}</span>
    <button title="Back to as built" onClick={() => onChange(reset)}>↺</button>
  </Row>
);
const WrapChoice = ({ name, value, onChange }) => (
  <Row>
    <span style={{ width: 92 }}>Wrap</span>
    <label><input type="radio" name={name} checked={value == "wrap"} onChange={() => onChange("wrap")} /> wrap</label>
    <label><input type="radio" name={name} checked={value == "nowrap"} onChange={() => onChange("nowrap")} /> 1-line</label>
  </Row>
);

export const NoticesTool = () => {
  const { looks, confirmed } = useSnapshot(noticeStore);
  const [kept, setKept] = useState(readKept);
  const pairKey = PAIRS.some(({ key }) => key == kept.pair) ? kept.pair : PAIRS[0].key;
  const pair = PAIRS.find(({ key }) => key == pairKey);
  const { kind, device } = pair;
  const size = (kept.sizes || {})[pairKey] || "small";
  const keep = change => setKept(current => { const next = { ...current, ...change }; window.localStorage.setItem(TOOL_KEY, JSON.stringify(next)); return next; });
  // (touch: the HUD's controls and the game behind hidden in the frame, to see a notice alone; kept in this browser)
  const getView = () => ({ isHudHidden: device.id != "desktop" && !!kept.isHudHidden, isBackgroundHidden: device.id != "desktop" && !!kept.isBackgroundHidden });
  const [isLoaded, setIsLoaded] = useState(false); // (the file's latest read: the game's copy may be from before a save)
  const [isFrameReady, setIsFrameReady] = useState(false);
  const [wraps, setWraps] = useState({});
  const [status, setStatus] = useState("");
  const [isUnsaved, setIsUnsaved] = useState(false);
  const frameRef = useRef(null);
  const stageRef = useRef(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    fetch("/__notice-looks/load").then(response => response.json()).then(file => {
      if (file && file.looks) noticeStore.looks = file.looks;
      if (file && file.confirmed) noticeStore.confirmed = file.confirmed;
    }).catch(() => {}).finally(() => setIsLoaded(true));
  }, []);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setStageSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);
  // (the frame's answers: ready for its first notice, and how a shown one wraps)
  useEffect(() => {
    const onMessage = event => {
      if (event.origin != window.location.origin || !event.data) return;
      if (event.data.type == "kaiju-notices-ready") setIsFrameReady(true);
      if (event.data.type == "kaiju-notices-shown") setWraps(event.data.wraps || {});
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  useEffect(() => { setIsFrameReady(false); setWraps({}); }, [device.id]);
  // (every change sent to the frame: the looks, and the notice to hold)
  useEffect(() => {
    if (!isFrameReady || !frameRef.current || !frameRef.current.contentWindow) return;
    frameRef.current.contentWindow.postMessage({ type: "kaiju-notices", looks: JSON.parse(JSON.stringify(looks)), show: { id: kind.id, size }, view: getView() }, window.location.origin);
  }, [isFrameReady, looks, kind.id, size, kept.isHudHidden, kept.isBackgroundHidden, device.id]);
  useEffect(() => {
    const warn = event => { if (isUnsaved) { event.preventDefault(); event.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isUnsaved]);

  const look = getNoticeLookFor(kind.id, device.id);
  const isConfirmed = getIsNoticeConfirmed(kind.id, device.id);
  const confirmedCount = PAIRS.filter(({ kind: other, device: on }) => !!confirmed[`${other.id}/${on.id}`]).length;
  const isAllConfirmed = getIsEveryNoticeConfirmed();
  const changed = () => { setIsUnsaved(true); setStatus(""); };
  const change = part => { setNoticeLook(kind.id, device.id, part); changed(); };
  const changeItem = (itemId, part) => { setNoticeItemLook(kind.id, device.id, itemId, part); changed(); };
  // (wrap: as the game draws it now, until chosen)
  const shownWrap = (wrap, key) => wrap != "auto" ? wrap : wraps[key] || "wrap";
  const items = kind.items || [];
  // (a group sized as one, each part with its own size on top: no first part standing for the group)
  const isOwnScale = !!kind.isItemScaleOwn;
  const [firstItem, ...otherItems] = isOwnScale ? [undefined, ...items] : items;
  const isGroupSized = !items.length || isOwnScale;
  const isTouchDevice = device.id != "desktop";
  const screen = getScreen(device.id);
  const scale = Math.min((stageSize.width - 24) / screen.width, (stageSize.height - 24) / screen.height);
  const otherDevices = getNoticeDevices(kind).filter(({ id }) => id != device.id);
  const isSizeless = kind.isTileRow || kind.id == "train"; // (one example: its words never change)

  const save = async () => {
    const result = await saveNoticeLooks();
    setStatus(result);
    if (result.startsWith("Saved")) setIsUnsaved(false);
    return result.startsWith("Saved");
  };
  const submit = async () => {
    if (!(await save())) return;
    setStatus("Making the mock-ups...");
    try {
      const response = await fetch("/__notice-mockups/make", { method: "POST", body: JSON.stringify({ base: window.location.origin }) });
      if (!response.ok) throw new Error(await response.text());
      const { folder } = await response.json();
      setStatus(`Submitted. Mock-ups being made into ${folder} (a few minutes; README.md lists them when done)`);
    } catch (error) {
      setStatus(`Saved, but the mock-ups didn't start: ${error.message || error}`);
    }
  };

  return (
    <Page>
      <Panel>
        {isConfirmed && <Corner title="Confirmed">✓</Corner>}
        <Title>Notices</Title>
        <select aria-label="Device and notice" value={pairKey} onChange={event => keep({ pair: event.target.value })}>
          {NOTICE_DEVICES.map(on => (
            <optgroup key={on.id} label={on.label}>
              {PAIRS.filter(({ device: pairDevice }) => pairDevice.id == on.id).map(({ key, kind: option }) => {
                const isDone = !!confirmed[key];
                return <option key={key} value={key} style={isDone ? { color: "#1d9c4f" } : undefined}>{isDone ? "✓ " : " "}{on.label}: {option.label}</option>;
              })}
            </optgroup>
          ))}
        </select>
        <Hint>{confirmedCount} of {PAIRS.length} confirmed{isUnsaved ? " · unsaved changes" : ""}</Hint>

        {!isSizeless && (
          <Row>
            <span style={{ width: 92 }}>Example</span>
            <label><input type="radio" name="example" checked={size == "small"} onChange={() => keep({ sizes: { ...(kept.sizes || {}), [pairKey]: "small" } })} /> small</label>
            <label><input type="radio" name="example" checked={size == "large"} onChange={() => keep({ sizes: { ...(kept.sizes || {}), [pairKey]: "large" } })} /> large</label>
          </Row>
        )}
        {!isSizeless && <Hint>"{kind.samples[size]}"</Hint>}

        <Row>
          <span style={{ width: 92 }}>Same as…</span>
          <select aria-label="Same as" value={look.sameAs || ""} onChange={event => { setNoticeSameAs(kind.id, device.id, event.target.value || undefined); changed(); }}>
            <option value="">(its own)</option>
            {otherDevices.map(other => <option key={other.id} value={other.id}>{other.label}</option>)}
          </select>
        </Row>
        {otherDevices.length == 0 && <Hint>Only on this device.</Hint>}
        {isTouchDevice && (
          <Row>
            <span style={{ width: 92 }}>In the frame</span>
            <label><input type="checkbox" checked={!kept.isHudHidden} onChange={event => keep({ isHudHidden: !event.target.checked })} /> HUD</label>
            <label><input type="checkbox" checked={!kept.isBackgroundHidden} onChange={event => keep({ isBackgroundHidden: !event.target.checked })} /> background</label>
          </Row>
        )}

        <Section>
          <div>{items.length ? "Group" : kind.isTileRow ? "Tile row" : "Notice"}</div>
          {isGroupSized && <Slider label="Size" value={look.scale} range={NOTICE_SCALE} step={0.01} unit="×" reset={1} onChange={value => change({ scale: value })} />}
          {isGroupSized && !kind.isTileRow && <WrapChoice name="wrap" value={shownWrap(look.wrap, kind.id)} onChange={wrap => change({ wrap })} />}
          <Slider label="Height" value={look.dy || 0} range={NOTICE_DY} step={0.5} unit="%" reset={0} onChange={value => change({ dy: value })} />
          {kind.isTileRow && <Slider label="Room above" value={look.padTop || 0} range={NOTICE_PAD} step={0.5} unit="%" reset={0} onChange={value => change({ padTop: value })} />}
          {kind.isTileRow && <Slider label="Room below" value={look.padBottom || 0} range={NOTICE_PAD} step={0.5} unit="%" reset={0} onChange={value => change({ padBottom: value })} />}
          {kind.isTileRow && <Slider label="Title up" value={look.titleUp || 0} range={NOTICE_PAD} step={0.5} unit="%" reset={0} onChange={value => change({ titleUp: value })} />}
          {kind.isTileRow && <Slider label="Note down" value={look.noteDown || 0} range={NOTICE_PAD} step={0.5} unit="%" reset={0} onChange={value => change({ noteDown: value })} />}
          {kind.isTileRow && <Hint>Room above/below: space round the whole row. Title up: the heading moved up off the tiles; Note down: the line under them moved down.</Hint>}
          {kind.inherits && <Hint>Size and wrap: the phone objective's ("Objective (smoke)") until changed here; its height is its own (it sits higher in the walking Lab).</Hint>}
        </Section>

        {firstItem && (
          <Section>
            <div>{firstItem.label}</div>
            {firstItem.controls.includes("scale") && <Slider label="Size" value={look.scale} range={NOTICE_SCALE} step={0.01} unit="×" reset={1} onChange={value => change({ scale: value })} />}
            {firstItem.controls.includes("wrap") && <WrapChoice name="wrap-first" value={shownWrap(look.wrap, kind.id)} onChange={wrap => change({ wrap })} />}
            <Slider label="Height" value={((look.items || {})[firstItem.id] || {}).dy || 0} range={NOTICE_DY} step={0.5} unit="%" reset={0} onChange={value => changeItem(firstItem.id, { dy: value })} />
          </Section>
        )}
        {otherItems.map(item => {
          const own = (look.items || {})[item.id] || {};
          return (
            <Section key={item.id}>
              <div>{item.label}</div>
              {item.controls.includes("scale") && <Slider label="Size" value={own.scale ?? 1} range={NOTICE_SCALE} step={0.01} unit="×" reset={1} onChange={value => changeItem(item.id, { scale: value })} />}
              {item.controls.includes("wrap") && <WrapChoice name={`wrap-${item.id}`} value={shownWrap(own.wrap || "auto", `item:${item.id}`)} onChange={wrap => changeItem(item.id, { wrap })} />}
              <Slider label="Height" value={own.dy || 0} range={NOTICE_DY} step={0.5} unit="%" reset={0} onChange={value => changeItem(item.id, { dy: value })} />
            </Section>
          );
        })}
        <Hint>Size ×1, height 0: as built. Height in % of the screen's height (down is +); a part's from where its group is.</Hint>

        <Section>
          <Row>
            <button onClick={save}>Save</button>
            <button style={isConfirmed ? { color: GREEN } : undefined} title={isConfirmed ? "Confirmed: click to take it back" : "Mark this notice on this device done"}
              onClick={() => { setNoticeConfirmed(kind.id, device.id, !isConfirmed); changed(); }}>{isConfirmed ? "Confirmed ✓" : "Confirm"}</button>
            <button disabled={!isAllConfirmed} title={isAllConfirmed ? "Save, and make mock-ups of every notice into media/notice-mockups" : "Every notice on every device confirmed first"} onClick={submit}>Submit</button>
          </Row>
          {status && <Hint style={{ color: status.startsWith("Not") || status.includes("didn't") ? "#ffb060" : GREEN }}>{status}</Hint>}
          <Hint>Save: every change, every notice and device. A change after Confirm takes the confirmation back.</Hint>
        </Section>
      </Panel>
      <Stage ref={stageRef}>
        {!isFrameReady && <Loading>Loading the game as {device.label.toLowerCase()}...</Loading>}
        {isLoaded && (
          <Frame key={device.id} ref={frameRef} src={getFrameUrl(device.id)} title={`${device.label} frame`}
            style={{ width: screen.width, height: screen.height, left: (stageSize.width - screen.width * scale) / 2, top: (stageSize.height - screen.height * scale) / 2, transform: `scale(${scale})`, opacity: isFrameReady ? 1 : 0.25 }} />
        )}
      </Stage>
    </Page>
  );
};
