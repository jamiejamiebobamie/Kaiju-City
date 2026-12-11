import React, { useEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import { useSnapshot } from "valtio";
import { checkReportOpen, REPORT_MAX_CHARS, reportStore, sendReport } from "./reportClient";

/*
  Report Issue (Jamie, 2026-12-03): a "Describe the issue" heading, a multi-line box under it, and a right-aligned
  Submit below. The button shows only once the function has said a report is open today (reportClient.ts).
  Two looks: the monitor's green for the desktop Pause, the glass sheet for the touch menu.
  Keys typed here stay here: the game's own keys (Esc, Enter, the moves) don't see them.
*/
const MESSAGES = {
  sent: "Sent. Thank you!",
  limit: "Today's report has already been sent. Please try again tomorrow.",
  failed: "Couldn't send it. Please try again later."
};
const CLOSE_AFTER_MS = { sent: 1600, limit: 2600, failed: 2600 };

const GREEN = "#5eff5e";

const Panel = styled.div`
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
  ${props => props.$isTouch ? css`
    width: min(78vw, 560px);
    font-family: gameboy;
    color: white;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
  ` : css`
    width: min(80%, 560px);
    margin: 0 auto;
    padding: 18px 20px;
    background: rgba(0, 12, 0, 0.88);
    border: 2px solid ${GREEN};
    border-radius: 6px;
    box-shadow: 0 0 18px rgba(94, 255, 94, 0.35);
    color: ${GREEN};
    font-family: gameboy, monospace;
  `}
`;
const Heading = styled.h2`
  margin: 0;
  font-size: ${props => props.$isTouch ? "18px" : "20px"};
  font-weight: normal;
`;
const Box = styled.textarea`
  width: 100%;
  box-sizing: border-box;
  min-height: ${props => props.$isTouch ? "22vh" : "140px"};
  resize: vertical;
  padding: 10px;
  font-family: system-ui, sans-serif;
  font-size: 16px; /* (16px or more: iOS doesn't zoom in on focus) */
  line-height: 1.35;
  border-radius: ${props => props.$isTouch ? "14px" : "4px"};
  ${props => props.$isTouch ? css`
    color: white;
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.45);
  ` : css`
    color: #d8ffd8;
    background: #020a02;
    border: 1px solid ${GREEN};
    &:focus { outline: 1px solid ${GREEN}; }
  `}
`;
const Footer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
`;
const Count = styled.span`
  opacity: 0.7;
  margin-right: auto;
`;
const Button = styled.button`
  cursor: pointer;
  font-family: gameboy, monospace;
  font-size: ${props => props.$isTouch ? "15px" : "14px"};
  padding: ${props => props.$isTouch ? "10px 18px" : "6px 14px"};
  border-radius: ${props => props.$isTouch ? "999px" : "4px"};
  touch-action: manipulation;
  ${props => props.$isTouch ? css`
    color: white;
    background: ${props.$isMain ? "rgba(255, 255, 255, 0.28)" : "rgba(255, 255, 255, 0.1)"};
    border: 1px solid rgba(255, 255, 255, 0.5);
  ` : css`
    color: ${props.$isMain ? "#021002" : GREEN};
    background: ${props.$isMain ? GREEN : "transparent"};
    border: 1px solid ${GREEN};
  `}
  &:disabled { opacity: 0.4; cursor: default; }
`;
const Message = styled.div`
  font-size: 14px;
  line-height: 1.4;
`;

// the button: shown once the function said yes (it asks, the first time a menu with it opens)
export const ReportIssueButton = ({ as: Look = Button, isTouch = false, onOpen = undefined, ...rest }) => {
  const { status } = useSnapshot(reportStore);
  useEffect(() => { checkReportOpen(); }, []);
  if (status != "open") return null;
  return <Look {...rest} $isTouch={isTouch} style={{ pointerEvents: "auto", ...(rest.style || {}) }} onClick={() => { reportStore.isFormOpen = true; onOpen && onOpen(); }}>Report Issue</Look>;
};

export const ReportIssueForm = ({ isTouch = false, onClose = () => { reportStore.isFormOpen = false; } }) => {
  const [text, setText] = useState("");
  const [state, setState] = useState("writing"); // writing, sending, or a result
  const boxRef = useRef(null);
  const closeTimer = useRef(undefined);
  useEffect(() => {
    if (!isTouch && boxRef.current) boxRef.current.focus(); // (touch: no keyboard thrown up until they tap the box)
    return () => clearTimeout(closeTimer.current);
  }, []);
  const submit = async () => {
    if (!text.trim() || state != "writing") return;
    setState("sending");
    const result = await sendReport(text);
    setState(result);
    closeTimer.current = setTimeout(onClose, CLOSE_AFTER_MS[result]);
  };
  const keepKeys = event => {
    event.stopPropagation(); // (the game's keys: not while writing)
    if (event.type == "keydown" && event.key == "Escape") onClose();
  };
  const isDone = state in MESSAGES;
  return (
    <Panel $isTouch={isTouch} onKeyDown={keepKeys} onKeyUp={keepKeys} onPointerDown={event => event.stopPropagation()} role="dialog" aria-label="Report an issue">
      <Heading $isTouch={isTouch}>Describe the issue</Heading>
      {isDone ? <Message>{MESSAGES[state]}</Message> : (
        <>
          <Box ref={boxRef} $isTouch={isTouch} value={text} maxLength={REPORT_MAX_CHARS} disabled={state == "sending"}
            placeholder="What happened, and where?" onChange={event => setText(event.target.value)} />
          <Footer>
            <Count>{text.length}/{REPORT_MAX_CHARS}</Count>
            <Button $isTouch={isTouch} onClick={onClose}>Cancel</Button>
            <Button $isTouch={isTouch} $isMain disabled={!text.trim() || state == "sending"} onClick={submit}>{state == "sending" ? "Sending..." : "Submit"}</Button>
          </Footer>
        </>
      )}
    </Panel>
  );
};
