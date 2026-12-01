import React, { useState } from "react";
import styled from "styled-components";
import { getIsMonitorLookChanged, MONITOR_LOOK, MONITOR_PREVIEW, revertMonitorLook, saveMonitorLook, setLinkPads, setMonitorLook, setMonitorPreview, useMonitorLook } from "./GameBoard/monitorLook";

/*
  Dev only (Jamie, 2026-12-01): the monitor's proportions, tuned on the game's own monitor before the mock-ups' casing
  is built: the buttons, the ticker and the Kaiju siren (a stand-in for now), and how much casing shows round each one
  between it and the screen (the inner border). All in cqw of the game frame. Save writes monitorLook.json.
*/
const Panel = styled.div`
  position: fixed;
  right: 8px;
  top: 8px;
  z-index: 2147483000;
  width: 300px;
  max-height: 92vh;
  overflow-y: auto;
  padding: 8px 10px;
  background: rgba(8, 12, 16, 0.92);
  border: 1px solid #6f4f2f;
  border-radius: 6px;
  color: #e8dccf;
  font: 12px/1.35 monospace;
  display: flex;
  flex-direction: column;
  gap: 5px;
  & button { font: inherit; cursor: pointer; }
`;
const Title = styled.div`
  color: #ffb060;
  margin-top: 4px;
`;
const Row = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
`;
const SliderRow = styled.label`
  display: grid;
  grid-template-columns: 86px 1fr 40px;
  gap: 6px;
  align-items: center;
  & input { width: 100%; }
`;
const Hint = styled.div`
  color: #9a8f84;
`;

const Slider = ({ group, field, label, min, max, step = 0.05 }) => (
  <SliderRow title={`${group}.${field}`}>
    <span>{label}</span>
    <input type="range" min={min} max={max} step={step} value={MONITOR_LOOK[group][field]} onChange={event => setMonitorLook(group, field, Number(event.target.value))} onKeyDown={event => event.stopPropagation()} />
    <span>{Number(MONITOR_LOOK[group][field]).toFixed(2)}</span>
  </SliderRow>
);

export const MonitorLookPanel = () => {
  useMonitorLook();
  const [isOpen, setIsOpen] = useState(true);
  // (to the left, off the side monitor and console on the screens that have them)
  const [isLeft, setIsLeft] = useState(false);
  const side = isLeft ? { left: 8, right: "auto" } : undefined;
  const [status, setStatus] = useState("");
  if (!isOpen) return <Panel data-camera-keep-out style={{ width: "auto", ...side }}><button data-sfx="none" onClick={() => setIsOpen(true)}>Monitor (dev)</button></Panel>;
  const isChanged = getIsMonitorLookChanged();
  const save = async () => setStatus(await saveMonitorLook() ? "Saved to monitorLook.json" : "Not saved: is the dev server running?");
  return (
    <Panel data-camera-keep-out style={side} onPointerDown={event => event.stopPropagation()}>
      <Row style={{ justifyContent: "space-between" }}>
        <Title style={{ marginTop: 0 }}>Monitor (dev)</Title>
        <span>
          <button data-sfx="none" title="Move this panel to the other side" onClick={() => setIsLeft(!isLeft)}>{isLeft ? "to the right ▶" : "◀ to the left"}</button>{" "}
          <button data-sfx="none" onClick={() => setIsOpen(false)}>hide</button>
        </span>
      </Row>
      <Hint>Sizes in cqw (1 = 1% of the game frame's width). "Top" below 0 is up in the border.</Hint>

      <Title>Inner border (casing round each thing)</Title>
      <label><input type="checkbox" checked={MONITOR_LOOK.linkPads} onChange={event => { setLinkPads(event.target.checked); event.target.blur(); }} /> Same for all three</label>
      <Slider group="buttons" field="pad" label="Buttons" min={0} max={2} />
      <Slider group="ticker" field="pad" label="Ticker" min={0} max={2} />
      <Slider group="siren" field="pad" label="Siren" min={0} max={2} />

      <Title>Buttons (top left)</Title>
      <Slider group="buttons" field="left" label="Left" min={0} max={10} />
      <Slider group="buttons" field="top" label="Top" min={-3.2} max={1.5} />

      <Title>Objective ticker (top right)</Title>
      <label><input type="checkbox" checked={MONITOR_PREVIEW.isSampleText} onChange={event => { setMonitorPreview("isSampleText", event.target.checked); event.target.blur(); }} /> Show a sample objective</label>
      <Slider group="ticker" field="right" label="In from right" min={0} max={15} />
      <Slider group="ticker" field="top" label="Top" min={-3.2} max={1.5} />
      <Slider group="ticker" field="width" label="Width" min={10} max={45} step={0.1} />
      <Slider group="ticker" field="height" label="Height" min={1} max={5} />
      <Slider group="ticker" field="font" label="Words" min={0.6} max={3} />

      <Title>Kaiju siren (bottom right, a stand-in)</Title>
      <label><input type="checkbox" checked={MONITOR_PREVIEW.isSirenOn} onChange={event => { setMonitorPreview("isSirenOn", event.target.checked); event.target.blur(); }} /> Show it on (flashing)</label>
      <Slider group="siren" field="size" label="Size" min={2} max={14} />
      <Slider group="siren" field="right" label="In from right" min={-3} max={15} />
      <Slider group="siren" field="bottom" label="Up from bottom" min={-5} max={10} />
      <Slider group="siren" field="brightness" label="Brightness" min={0.2} max={1.6} />
      <SliderRow>
        <span>Color</span>
        <input type="color" value={MONITOR_LOOK.siren.color} onChange={event => setMonitorLook("siren", "color", event.target.value)} />
        <span />
      </SliderRow>

      <Row style={{ marginTop: 6 }}>
        <button data-sfx="none" disabled={!isChanged} onClick={save}>Save</button>
        <button data-sfx="none" disabled={!isChanged} onClick={() => { revertMonitorLook(); setStatus("Back to the saved values"); }}>Revert</button>
        {isChanged && <span style={{ color: "#ffb060" }}>unsaved changes</span>}
      </Row>
      {status && <Hint>{status}</Hint>}
    </Panel>
  );
};
