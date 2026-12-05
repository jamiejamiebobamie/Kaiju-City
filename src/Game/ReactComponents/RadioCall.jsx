import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { showNames } from "Game/DataClasses/characterNames";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { getIsClickThrough } from "Game/DataClasses/DialogueLog";
import { DialogueLogPanel } from "./DialogueLogPanel";
import { ROSTER } from "Game/DataClasses/Avatars";
import { RadarMap } from "./RadarMap";
import { getIsTouchLayout } from "Utils/device";
import { PauseModal } from "./GameBoard/PauseModal";

/*
  A radio call from the Agent: its lines go to the dialogue log beside the monitor, as every conversation does,
  while the monitor shows the Peninsula on a radar (RadarMap): with the siren, the Kaiju coming for it.
  The player's choices and the Go button are on the log.
  With Click through, each line waits for a key or a click. Without it, each holds a while and the call goes on.
*/
const RADIO_LOOK = {
  minHoldMs: 5000,
  maxHoldMs: 7000,
  holdMsPerLetter: 25
};

const Page = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482900;
  background: black;
`;

const NAMES = { agent: "Agent", player: "You", teammate: "Teammate" };

const getHoldMs = text => {
  const holdMs = RADIO_LOOK.minHoldMs + text.length * RADIO_LOOK.holdMsPerLetter;
  return Math.min(holdMs, RADIO_LOOK.maxHoldMs);
};

/*
  A touch screen's call (Jamie, playtest 44: its answers' big words filled the panel): the answers are a column of
  buttons across the foot of the radar, not in the panel (a lone Go! stays in the panel: mobile playtest 2, M33)
*/
const TouchAnswers = styled.div`
  position: absolute;
  left: 2.5dvh;
  right: 2.5dvh;
  bottom: max(2.5dvh, env(safe-area-inset-bottom));
  /* (over the radar, whose canvas is z 2147482900 in the same Page: at 5 they were under it, unseen and untappable, and
     the call couldn't go on. Jamie, 2026-12-01, on a phone) */
  z-index: 2147482950;
  display: flex;
  flex-direction: column;
  gap: 1.6dvh;
`;
const TouchAnswer = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  box-sizing: border-box;
  padding: 2.2dvh 3dvh;
  font-family: gameboy;
  font-size: 4.2dvh;
  letter-spacing: 0.1em;
  text-align: left;
  color: #04140b;
  background: #6dffa0;
  border: none;
  box-shadow: 0 0 1.6dvh rgba(109, 255, 160, 0.6);
  touch-action: manipulation;
  &:active { filter: brightness(1.2); }
`;

// 'onAlarm': called once the call reaches the line about Kaiju coming, for the siren
// 'kaijuCount': the Kaiju in the fight this call sends the team to, shown on the radar once the siren goes
// 'isPaused': from the bezel's Pause (or Controls): the call holds, and keys don't move it on
export const RadioCall = ({ lines, playerAvatar, teammateAvatar, isResuming, onGo, onChangePowers, onAlarm = () => {}, kaijuCount = 0, isPaused = false }) => {
  const [script, setScript] = useState(lines);
  const [lineIndex, setLineIndex] = useState(0);

  const line = script[lineIndex];
  const isChoice = !!line.choices;
  const isLastLine = lineIndex == script.length - 1;
  const isAlarmed = script.slice(0, lineIndex + 1).some(({ isAlarm }) => isAlarm);
  const [alarmAtMs, setAlarmAtMs] = useState(undefined);
  useEffect(() => {
    if (!isAlarmed) return;
    onAlarm();
    setAlarmAtMs(alarmAt => alarmAt ?? performance.now());
  }, [isAlarmed]);

  const nextLine = () => {
    if (isLastLine || isChoice) return;
    setLineIndex(lineIndex + 1);
  };

  // without Click through, each line holds a while and the call goes on by itself
  useEffect(() => {
    if (isChoice || isPaused || getIsClickThrough()) return;
    const timeoutRef = setTimeout(nextLine, getHoldMs(line.text || ""));
    return () => clearTimeout(timeoutRef);
  }, [lineIndex, isChoice, script, isPaused]);

  // a waiting line moves on with any key (Enter presses the panel's bar)
  const nextLineRef = useRef(nextLine);
  nextLineRef.current = isPaused ? () => {} : nextLine;
  useEffect(() => {
    const handleKeyDown = ({ code, repeat }) => {
      if (!repeat && !["Enter", "NumpadEnter", "Escape"].includes(code)) nextLineRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // the button already said it: the call goes straight on to the answer
  const choose = ({ reply }) => setScript([...script.slice(0, lineIndex), ...reply, ...script.slice(lineIndex + 1)]);

  // a speaker met by name (eg. "Ghost Girl" on the radio): their own portrait and name (Jamie, playtest 38: it was the player's)
  const getNamed = speaker => ROSTER.find(({ name }) => name == speaker);
  const getAvatar = speaker => speaker == "agent" ? "agent" : speaker == "teammate" ? teammateAvatar : getNamed(speaker) ? getNamed(speaker).id : playerAvatar;
  const entries = script.slice(0, lineIndex + 1)
    .filter(({ choices }) => !choices)
    .map(({ speaker, text }, key) => ({ key, who: speaker == "agent" ? "agent" : speaker, name: speaker == "teammate" ? ((ROSTER.find(({ id }) => id == teammateAvatar) || {}).name || NAMES.teammate) : NAMES[speaker] || (getNamed(speaker) || {}).name, text, avatar: getAvatar(speaker) }));
  // (the first, the question, is Enter's too: Jamie, playtest 45)
  const actions = isChoice ? line.choices.map((choice, index) => ({ text: choice.text, onClick: () => choose(choice), isEnter: index == 0 }))
    // (no "Change powers" here any more: powers are changed at the Lab. Jamie, playtest 20)
    : isLastLine ? [{ text: "Go!", onClick: onGo, isEnter: true }]
    : [];

  // the call is on the log beside the monitor, like every conversation. the monitor shows the darkened map.
  const [frame, setFrame] = useState(null);
  const isTouch = getIsTouchLayout();
  // (only a group of answers goes onto the radar; a lone button, Go!, stays at the foot of the panel, as it was. Jamie,
  // mobile playtest 2, M33)
  const isOnRadar = isTouch && actions.length > 1;
  useLayoutEffect(() => setFrame(document.querySelector("[data-game-frame]")), []);
  return (
    <>
      <Page>
        <RadarMap dotCount={kaijuCount} alarmAtMs={alarmAtMs} isLandCentered={getIsTouchLayout()} />
        {isPaused && <PauseModal />}
        {isOnRadar && !isPaused && (
          <TouchAnswers>
            {actions.map(({ text, onClick }) => (
              <TouchAnswer key={text} onClick={onClick}>
                <span>{showNames(text)}</span><i className="fa fa-caret-right" aria-hidden="true" />
              </TouchAnswer>
            ))}
          </TouchAnswers>
        )}
      </Page>
      {frame && createPortal(<DialogueLogPanel entries={entries} isWaiting={!isPaused && !isChoice && !isLastLine} isVisible onContinue={() => nextLineRef.current()} actions={isPaused || isOnRadar ? [] : actions} />, frame)}
    </>
  );
};
