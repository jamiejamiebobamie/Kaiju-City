import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { clearFrameMeter, getFrameMeterState, getFrameMeterText, getIsMetering, subscribeFrameMeter } from "Utils/frameMeter";

/*
  The frame meter's badge and log (Utils/frameMeter; Jamie, 2026-12-10): a small badge at the bottom middle of the
  screen, the frames a second and the slow frames so far; a tap opens the log, its text selectable (a phone's Copy
  button may be refused on a local network address: then select the text, or take a screenshot).
*/
const Badge = styled.button`
  position: fixed;
  left: 50%;
  bottom: max(4px, env(safe-area-inset-bottom));
  translate: -50% 0;
  z-index: 2147483646;
  padding: 2px 8px;
  border: 1px solid rgba(120, 255, 170, 0.6);
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.55);
  color: #8dffb8;
  font: 11px/1.3 monospace;
  pointer-events: auto;
`;

const Panel = styled.div`
  position: fixed;
  inset: 6% 8%;
  z-index: 2147483647;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border: 1px solid rgba(120, 255, 170, 0.6);
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.9);
  color: #d8ffe6;
  font: 11px/1.35 monospace;
  pointer-events: auto;
`;

const Log = styled.textarea`
  flex: 1;
  width: 100%;
  box-sizing: border-box;
  background: #050a07;
  color: #d8ffe6;
  border: 1px solid #234;
  font: 10px/1.35 monospace;
  white-space: pre;
  user-select: text;
  -webkit-user-select: text;
`;

const Row = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  & > button { font: 12px monospace; padding: 4px 10px; }
`;

export const FrameMeter = () => {
  const [, setTick] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState("");
  useEffect(() => subscribeFrameMeter(() => setTick(tick => tick + 1)), []);
  if (!getIsMetering()) return null;
  const { fps, slowCount } = getFrameMeterState();
  const copy = () => {
    const text = getFrameMeterText();
    const done = () => setCopied("copied");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => setCopied("select the text instead"));
    else setCopied("select the text instead");
  };
  return createPortal(
    isOpen ? (
      <Panel onPointerDown={e => e.stopPropagation()}>
        <div>Frame meter: {fps} fps, {slowCount} slow frames. "game": the game's steps (paths: searches, their ms); "ui": the update after; "other": drawing, paint, sound.</div>
        <Log readOnly value={getFrameMeterText()} onFocus={e => e.target.select()} />
        <Row>
          {copied && <span>{copied}</span>}
          <button onClick={copy}>Copy</button>
          <button onClick={clearFrameMeter}>Clear</button>
          <button onClick={() => { setIsOpen(false); setCopied(""); }}>Close</button>
        </Row>
      </Panel>
    ) : (
      <Badge onPointerDown={e => e.stopPropagation()} onClick={() => setIsOpen(true)}>{fps} fps · {slowCount} slow</Badge>
    ),
    document.body
  );
};
