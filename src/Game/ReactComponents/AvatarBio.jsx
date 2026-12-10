import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { showNames } from "Game/DataClasses/characterNames";
import styled, { css, keyframes } from "styled-components";
import DIALOGUE from "Game/DataClasses/Dialogue/dialogueFile";
import { playSfx } from "Utils/sfx";

/*
  The avatar select's side screen (Jamie, 2026-11-16): the two candidates' files, in green, not the tamagotchi (that's
  on the picker). Hovering an avatar opens its file: its dialogue portrait, a few lines about it, and a short bio.
  All of the words are DRAFT (Claude's filler, for Jamie to rewrite): what's known is that both were soldiers the Agent
  recruited to become super-powered cyborg super soldiers. (Jamie, 2026-11-24) why they don't die for good: they're
  cyborgs. While anyone on their team lives through a battle, the two can be rebuilt from the parts that remain.
*/
const GREEN = "#80EF80";

// the files' words live in dialogue.json ('bios'), so the dialogue viewer can edit them (Jamie, playtest 38).
// avatars: { file, name, lines: [[label, value]], bio }. recruits: the Lab monitor's personnel files (LabTerminal), for those
// recruited or terminated this playthrough, with 'status' (DECEASED shown in its place once terminated)
export const AVATAR_BIOS = DIALOGUE.bios.avatars;
export const RECRUIT_BIOS = DIALOGUE.bios.recruits;

const Screen = styled.div`
  position: absolute;
  inset: 0;
  padding: 1.4cqw 1.5cqw;
  box-sizing: border-box;
  background: black;
  color: ${GREEN};
  font-family: gameboy;
  text-shadow: 0 0 0.3cqw rgba(128, 239, 128, 0.6);
  display: flex;
  flex-direction: column;
  gap: 1.3cqw; /* (the one gap between a file's groups: Jamie, 2026-12-01) */
`;

/*
  A file's layout (Jamie, 2026-12-01 mock-ups, with even spacing): the portrait at the top left, the name big beside it
  and the file's number under the name; then the status; then the bio; then the file's other lines (Cyborg). One gap
  between each group (the Screen's), so a short bio leaves no hole under it.
*/
const Top = styled.div`
  display: flex;
  gap: 1.2cqw;
  align-items: center;
`;

// as the dialogue panel shows them (Jamie): 3:4, from the top of the picture, in its green
const Portrait = styled.div`
  flex: none;
  width: 4.6cqw;
  aspect-ratio: 3 / 4;
  border: 0.12cqw solid ${GREEN};
  box-shadow: 0 0 0.5cqw rgba(128, 239, 128, 0.45);
  background: #041a10 center top / cover no-repeat;
  image-rendering: pixelated;
  filter: sepia(1) hue-rotate(75deg) saturate(1.6) brightness(1.05);
`;

const Titles = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5cqw;
  min-width: 0;
`;

const Name = styled.div`
  font-size: 2.2cqw;
  line-height: 1;
  text-transform: uppercase;
`;

// the file's number, under the name
const FileNumber = styled.div`
  font-size: 0.85cqw;
  letter-spacing: 0.2cqw;
  text-transform: uppercase;
  opacity: 0.8;
`;

// a file's line: its label dim, its value bright
const Line = styled.div`
  font-size: 0.72cqw;
  line-height: 1.5;
  text-transform: uppercase;
  span { opacity: 0.6; }
`;
const Lines = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3cqw;
`;

const Bio = styled.div`
  font-size: 0.8cqw;
  line-height: 1.6;
  text-transform: uppercase;
`;

/*
  Nothing hovered (Jamie, playtest 27): the Agent, watching, oversized and centered, a "1984" telescreen look (hard
  green monochrome, scanlines, a dark vignette), his question in a green techno balloon below him, its tail at its
  top left pointing up and right, at him. Always there while nothing's hovered.
*/
const AGENT_CALL = { line: "Welcome, recruit.\nWho are you?" }; // (Jamie's words, playtest 29: two lines)
// (Jamie, playtest 28) he walks out of the shadows into a light from above, then his balloon pops in and types out;
// the feed is unstable (grain, rolling bars, now and then a tear). The walk-in plays once a visit; back to him after
// a hover, he's simply there (a quick fade)
const AGENT_TIMING = { walkMs: 1700, balloonAtMs: 1750, typeMs: 55, eraseMs: 22, quickMs: 260 }; // (eraseMs: a line going, letter by letter)
let isAgentIntroDone = false;
// told as he shows on the side screen: the Sleazy Agent's theme starts then (Jamie, 2026-11-27: no music before it, for
// the lights and the tanks coming up)
const shownListeners = new Set();
export const onAgentShown = listener => { shownListeners.add(listener); return () => shownListeners.delete(listener); };
// told once his "...Who are you?" is all typed: the avatar select's tanks wait for it (Jamie, playtest 34)
const introListeners = new Set();
export const whenAgentIntroDone = listener => {
  if (isAgentIntroDone) {
    listener();
    return () => {};
  }
  introListeners.add(listener);
  return () => introListeners.delete(listener);
};
const finishAgentIntro = () => {
  isAgentIntroDone = true;
  introListeners.forEach(listener => listener());
  introListeners.clear();
};
// the Agent's opening line, for a phone's panel (M37)
export const AGENT_CALL_LINE = AGENT_CALL.line;
/*
  A phone's avatar select (Jamie, mobile playtest 3, M37): the Agent talks from the panel, not this screen, so the panel
  tells what the screen did: he's shown ('startDelayMs' in: his theme starts), and his line is typed (the tanks wait for
  it), about as long as the panel takes to type it
*/
export const useAgentPanelSignals = (isOn, startDelayMs = 0) => useEffect(() => {
  if (!isOn) return;
  const timeouts = [
    setTimeout(() => shownListeners.forEach(listener => listener()), startDelayMs),
    setTimeout(() => { if (!isAgentIntroDone) finishAgentIntro(); }, startDelayMs + 600 + AGENT_CALL.line.length * AGENT_TIMING.typeMs)
  ];
  return () => timeouts.forEach(clearTimeout);
}, [isOn]);

const spotUp = keyframes`
  0% { opacity: 0; }
  35% { opacity: 1; }
  100% { opacity: 1; }
`;
const walkIn = keyframes`
  0% { opacity: 0; filter: grayscale(1) contrast(1.9) brightness(0) sepia(1) hue-rotate(70deg) saturate(2.4) blur(0.25cqw); transform: translateX(-50%) scale(0.93); }
  45% { opacity: 0.55; filter: grayscale(1) contrast(1.9) brightness(0.35) sepia(1) hue-rotate(70deg) saturate(2.4) blur(0.12cqw); }
  100% { opacity: 1; filter: grayscale(1) contrast(1.9) brightness(0.85) sepia(1) hue-rotate(70deg) saturate(2.4) blur(0); transform: translateX(-50%) scale(1); }
`;
const quickIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
// the unstable feed: now and then a jolt sideways and a dip
const feedJitter = keyframes`
  0%, 100% { translate: 0 0; opacity: 1; }
  41% { translate: 0 0; opacity: 1; }
  42% { translate: 0.35cqw 0; opacity: 0.75; }
  43% { translate: -0.2cqw 0; opacity: 0.95; }
  44% { translate: 0 0; opacity: 1; }
  77% { translate: 0 0; }
  78% { translate: -0.45cqw 0.1cqw; opacity: 0.6; }
  79.5% { translate: 0 0; opacity: 1; }
`;
const grainShift = keyframes`
  0% { background-position: 0 0; }
  25% { background-position: 13px -7px; }
  50% { background-position: -9px 11px; }
  75% { background-position: 6px 4px; }
  100% { background-position: 0 0; }
`;
const tear = keyframes`
  0%, 70%, 100% { opacity: 0; }
  71% { opacity: 1; top: 38%; }
  73% { opacity: 0; }
  88% { opacity: 1; top: 62%; }
  89.5% { opacity: 0; }
`;

const AgentFeed = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  animation: ${feedJitter} 3.7s steps(1) infinite;
`;
// the light from above: a soft cone falling on where he stands
const Spotlight = styled.div`
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 32% 70% at 50% 0%, rgba(150, 255, 150, 0.16), rgba(150, 255, 150, 0.05) 55%, transparent 80%);
  animation: ${spotUp} ${props => props.$isQuick ? AGENT_TIMING.quickMs : AGENT_TIMING.walkMs}ms ease-out both;
`;
const AgentFace = styled.div`
  position: absolute;
  left: 50%;
  top: 3%;
  width: 78%;
  height: 68%;
  transform: translateX(-50%);
  background-size: cover;
  background-position: center 4%;
  filter: grayscale(1) contrast(1.9) brightness(0.85) sepia(1) hue-rotate(70deg) saturate(2.4);
  -webkit-mask-image: radial-gradient(ellipse 62% 66% at 50% 42%, black 52%, transparent 100%);
  mask-image: radial-gradient(ellipse 62% 66% at 50% 42%, black 52%, transparent 100%);
  ${props => props.$isQuick
    ? css`animation: ${quickIn} ${AGENT_TIMING.quickMs}ms ease-out both;`
    : css`animation: ${walkIn} ${AGENT_TIMING.walkMs}ms cubic-bezier(0.3, 0.1, 0.3, 1) both;`}
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.45) 0 1px, transparent 1px 3px);
  }
`;
// grain and a slow rolling bar over the feed
const Static = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.32;
  mix-blend-mode: screen;
  background: repeating-radial-gradient(circle at 17% 33%, rgba(160, 255, 160, 0.5) 0 0.5px, transparent 0.6px 2.3px);
  background-size: 37px 29px;
  animation: ${grainShift} 0.18s steps(4) infinite;
`;
// (the whole screen's height, top to bottom: it stopped halfway, moved by its own height. Jamie, playtest 29)
const barRoll = keyframes`from { top: -30%; } to { top: 100%; }`;
const RollBar = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 30%;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, rgba(160, 255, 160, 0.07) 45%, rgba(160, 255, 160, 0.11) 50%, rgba(160, 255, 160, 0.07) 55%, transparent);
  animation: ${barRoll} 4.5s linear infinite;
`;
const Tear = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  height: 0.5cqw;
  background: linear-gradient(to right, transparent, rgba(180, 255, 180, 0.55) 20%, rgba(180, 255, 180, 0.2) 70%, transparent);
  animation: ${tear} 3.7s steps(1) infinite;
`;
/*
  Glitches (Jamie, playtest 28): now and then a few thin bands of his picture jump sideways, their colors split, for a
  moment, at random heights each time; the rest of him stays as he is
*/
const GLITCH = { everyMs: [450, 1700], showMs: [70, 180], bands: [1, 3], heightPct: [3, 11], shiftCqw: 1.4 };
const between = ([low, high]) => low + Math.random() * (high - low);
const GlitchBand = styled(AgentFace)`
  animation: none;
  pointer-events: none;
`;
const AgentGlitches = ({ isOn }) => {
  const [bands, setBands] = useState([]);
  useEffect(() => {
    if (!isOn) return;
    let timeout;
    const next = () => {
      const count = Math.round(between(GLITCH.bands));
      setBands([...Array(count)].map((_, k) => {
        const height = between(GLITCH.heightPct);
        const top = Math.random() * (100 - height);
        return { key: `${Date.now()}-${k}`, top, bottom: 100 - top - height, shift: (Math.random() - 0.5) * 2 * GLITCH.shiftCqw, hue: Math.random() < 0.5 ? 40 : 130 };
      }));
      timeout = setTimeout(() => {
        setBands([]);
        timeout = setTimeout(next, between(GLITCH.everyMs));
      }, between(GLITCH.showMs));
    };
    timeout = setTimeout(next, between(GLITCH.everyMs));
    return () => clearTimeout(timeout);
  }, [isOn]);
  return bands.map(({ key, top, bottom, shift, hue }) => (
    <GlitchBand
      key={key}
      style={{
        backgroundImage: "url(/levels/portraits/agent.png)",
        clipPath: `inset(${top}% 0 ${bottom}% 0)`,
        transform: `translateX(calc(-50% + ${shift}cqw))`,
        filter: `grayscale(1) contrast(2.2) brightness(1.1) sepia(1) hue-rotate(${hue}deg) saturate(3)`
      }}
    />
  ));
};

/*
  His name on the balloon (Jamie, 2026-12-01: his introduction, the first time he's seen): a label as the main monitor's
  speech bubbles have (a box straddling the balloon's top edge), in the balloon's own green; a little left of its middle,
  clear of the tail at its top left.
*/
const AGENT_NAME = "Agent";
// (toward the right of its top edge, as in Jamie's picture: playtest 46; it was a little left of the middle)
// (Jamie, playtest 47: his full name, "Agent Smith", and bigger, as the mock-up: a little under the words' size, to fit)
const NameLabel = styled.div`
  position: absolute;
  right: 7%;
  top: 0;
  translate: 0 -55%;
  z-index: 1;
  padding: 0.38cqw 0.75cqw 0.32cqw;
  font-size: 0.9cqw;
  letter-spacing: 0.08cqw;
  white-space: nowrap;
  line-height: 1.2;
  text-transform: uppercase;
  color: ${GREEN};
  background: rgba(6, 30, 10, 1);
  border: 0.15cqw solid ${GREEN};
  border-radius: 0.2cqw;
  box-shadow: 0 0 0.6cqw rgba(128, 239, 128, 0.45);
`;

// the whole line, unseen, to measure it by (the typed one grows letter by letter)
const MeasureLine = styled.span`
  position: absolute;
  left: 0;
  top: 0;
  visibility: hidden;
  white-space: pre;
  pointer-events: none;
`;

// a little grain on the balloon (Jamie, playtest 29), no glitches
const BalloonGrain = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  opacity: 0.22;
  mix-blend-mode: screen;
  background: repeating-radial-gradient(circle at 23% 41%, rgba(160, 255, 160, 0.6) 0 0.5px, transparent 0.6px 2.1px);
  background-size: 31px 23px;
  animation: ${grainShift} 0.2s steps(4) infinite;
`;

// each letter pops in as it's typed (Jamie, playtest 29): a little big and bright, settling
const charPop = keyframes`
  0% { transform: scale(1.9); opacity: 0; color: white; }
  45% { transform: scale(0.9); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
`;
const PopChar = styled.span`
  display: inline-block;
  ${props => !props.$isQuick && css`animation: ${charPop} 220ms ease-out both;`}
`;

const balloonPop = keyframes`
  0% { opacity: 0; transform: scale(0.6); }
  70% { opacity: 1; transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
`;
const AgentBalloon = styled.div`
  position: absolute;
  left: 9%;
  right: 9%;
  bottom: 9%;
  min-height: 2.6cqw;
  padding: calc(1.9cqw + var(--drop, 0cqw)) 1.2cqw calc(1cqw - var(--drop, 0cqw)); /* (more room above the words, for his name's label: Jamie, 2026-12-01 and playtest 47) */
  font-family: gameboy;
  /* (a little smaller: each of the two lines on one line: Jamie, playtest 29). Smaller still where the screen is narrower
     (a phone's avatar select, behind the tanks: the words ran out of it. Jamie, 2026-12-01): --fit, from AgentCall */
  /* ('--size', '--lead', '--drop': the ability picker's words larger and a little lower in the same balloon, as in Jamie's
     mock-up (2026-12-07); the avatar select's as before) */
  font-size: calc(1.05cqw * var(--fit, 1) * var(--size, 1));
  letter-spacing: 0.06cqw;
  line-height: var(--lead, 1.6);
  white-space: nowrap;
  text-align: center;
  color: ${GREEN};
  text-shadow: 0 0 0.4cqw rgba(128, 239, 128, 0.7);
  background: rgba(6, 30, 10, 0.85);
  border: 0.15cqw solid ${GREEN};
  border-radius: 0.3cqw;
  box-shadow: 0 0 0.8cqw rgba(128, 239, 128, 0.45), inset 0 0 0.8cqw rgba(128, 239, 128, 0.2);
  transform-origin: 18% 0;
  animation: ${balloonPop} 320ms ease-out both;
  /* the tail: at the top left, up and to the right, at him */
  &::before {
    content: "";
    position: absolute;
    left: 14%;
    top: -1.5cqw;
    width: 1.7cqw;
    height: 1.5cqw;
    background: ${GREEN};
    clip-path: polygon(0 100%, 100% 0, 55% 100%);
  }
  &::after {
    content: "";
    position: absolute;
    left: calc(14% + 0.2cqw);
    top: -1.05cqw;
    width: 1.2cqw;
    height: 1.1cqw;
    background: rgba(6, 30, 10, 1);
    clip-path: polygon(0 100%, 100% 0, 55% 100%);
  }
`;

// 'startDelayMs': how long till the side screen is on (it waits for its wires): his walk-in and words start then, so
// they're seen (Jamie, playtest 29: they were over before the screen came on)
// 'line': his words ("Welcome, recruit..." on the avatar select). Another line ('isIntro' false: the first picker's "Pick
// three abilities." Jamie, playtest 46) is typed out each time it changes, with him already there (no walk-in)
const AgentCall = ({ startDelayMs = 0, line = AGENT_CALL.line, isIntro = true }) => {
  const [isQuick] = useState(isAgentIntroDone || !isIntro);
  const [isStarted, setIsStarted] = useState(isQuick || startDelayMs <= 0);
  const [isBalloonUp, setIsBalloonUp] = useState(isQuick);
  const [typed, setTyped] = useState(isQuick && isIntro ? line.length : 0);
  // (another line: the one shown now, while the next waits for it to be erased)
  const [shownLine, setShownLine] = useState(line);
  const words = isIntro ? line : shownLine;
  const longestLine = words.split("\n").reduce((longest, part) => part.length > longest.length ? part : longest, "");
  useEffect(() => { if (isStarted && isIntro) shownListeners.forEach(listener => listener()); }, [isStarted]);
  // his words' size: as designed, or smaller so the longest line fits the balloon's width (less its padding)
  const balloonRef = useRef(null);
  const measureRef = useRef(null);
  const [fit, setFit] = useState(1);
  useLayoutEffect(() => {
    const balloon = balloonRef.current;
    const measure = measureRef.current;
    if (!balloon || !measure) return;
    const update = () => {
      const style = getComputedStyle(balloon);
      const room = balloon.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      // (measured at the size it has now, so taken back to the designed size's width first)
      const needed = measure.offsetWidth / fitRef.current;
      const next = needed > room && needed > 0 ? Math.max(0.5, (room / needed) * 0.97) : 1;
      if (Math.abs(next - fitRef.current) > 0.005) { fitRef.current = next; setFit(next); }
    };
    update();
    // (the words' own width too: their font loading in after the first measure, or another line. Jamie, 2026-12-09: the
    // first picker's "Pick three abilities." came up too large, crowding the balloon's right side; later visits fit)
    const observer = new ResizeObserver(update);
    observer.observe(balloon);
    observer.observe(measure);
    let isLive = true;
    if (document.fonts) document.fonts.ready.then(() => { if (isLive) update(); });
    return () => { isLive = false; observer.disconnect(); };
  }, [isBalloonUp, longestLine]);
  const fitRef = useRef(1);
  // (another line: each time it changes, the one shown is erased letter by letter, then the new one typed in letter by
  // letter. Jamie, playtest 46)
  const typedRef = useRef(typed);
  typedRef.current = typed;
  useEffect(() => {
    if (isIntro) return;
    const timeouts = [];
    const erasing = shownLine == line ? 0 : typedRef.current;
    for (let k = 0; k < erasing; k++) timeouts.push(setTimeout(() => setTyped(erasing - k - 1), k * AGENT_TIMING.eraseMs));
    const typeAt = erasing ? erasing * AGENT_TIMING.eraseMs + 150 : 250;
    timeouts.push(setTimeout(() => setShownLine(line), Math.max(typeAt - 1, 0)));
    [...line].forEach((char, k) => timeouts.push(setTimeout(() => { setTyped(k + 1); if (k % 2 == 0 && char.trim()) playSfx("blip-agent-one", { gain: 0.6 }); }, typeAt + k * AGENT_TIMING.typeMs)));
    return () => timeouts.forEach(clearTimeout);
  }, [line]);
  useEffect(() => {
    if (isQuick) return;
    const at = Math.max(0, startDelayMs);
    const timeouts = [setTimeout(() => setIsStarted(true), at), setTimeout(() => setIsBalloonUp(true), at + AGENT_TIMING.balloonAtMs)];
    // (each letter the Agent's talk blip, but the spaces: Jamie, 2026-11-26)
    [...AGENT_CALL.line].forEach((char, k) => timeouts.push(setTimeout(() => { setTyped(k + 1); if (k % 2 == 0 && char.trim()) playSfx("blip-agent-one", { gain: 0.6 }); }, at + AGENT_TIMING.balloonAtMs + 250 + k * AGENT_TIMING.typeMs)));
    timeouts.push(setTimeout(finishAgentIntro, at + AGENT_TIMING.balloonAtMs + 250 + AGENT_CALL.line.length * AGENT_TIMING.typeMs));
    return () => timeouts.forEach(clearTimeout);
  }, []);
  if (!isStarted) return <Screen />;
  return (
    <Screen>
      <AgentFeed>
        <Spotlight $isQuick={isQuick} />
        <AgentFace $isQuick={isQuick} style={{ backgroundImage: "url(/levels/portraits/agent.png)" }} />
        <AgentGlitches isOn={isBalloonUp} />
        <Static />
        <Tear />
      </AgentFeed>
      {isBalloonUp && <AgentBalloon ref={balloonRef} style={{ ...(isQuick ? { animation: "none" } : {}), "--fit": fit, ...(isIntro ? {} : { "--size": 1.7, "--lead": 1.6 / 1.7, "--drop": "0.6cqw" }) }}><BalloonGrain /><NameLabel>{showNames(AGENT_NAME)}</NameLabel><MeasureLine ref={measureRef} aria-hidden="true">{longestLine}</MeasureLine>{[...words.slice(0, typed)].map((char, k) => char == "\n" ? <br key={k} /> : char == " " ? " " : <PopChar key={k} $isQuick={isQuick}>{char}</PopChar>)}</AgentBalloon>}
      {/* the rolling bar over everything on the screen, the balloon too (Jamie, playtest 29) */}
      <RollBar />
    </Screen>
  );
};

// the Agent on the side screen, saying 'line' (the first picker's, on a desktop: Jamie, playtest 46)
export const AgentSays = ({ line }) => <AgentCall line={line} isIntro={false} />;

// 'avatar': the one hovered ("guy" or "girl"), or none
export const AvatarBio = ({ avatar, agentDelayMs = 0 }) => {
  const file = avatar && AVATAR_BIOS[avatar];
  // a file opening: the typewriter's patter (Jamie, 2026-11-26)
  useEffect(() => { if (file) playSfx("bio-type", { gain: 0.6, minGapMs: 300 }); }, [avatar]);
  if (!file) {
    return (
      <AgentCall startDelayMs={agentDelayMs} />
    );
  }
  // the status at the top, under the name; the file's other lines after the bio
  const status = file.lines.find(([label]) => label.toLowerCase() == "status");
  const others = file.lines.filter(line => line != status);
  return (
    <Screen>
      <Top>
        <Portrait style={{ backgroundImage: `url(/levels/portraits/${avatar}.png)` }} />
        <Titles>
          <Name>{showNames(file.name)}</Name>
          <FileNumber>{file.file}</FileNumber>
        </Titles>
      </Top>
      {status && <Line><span>{status[0]}:</span> {status[1]}</Line>}
      <Bio>{showNames(file.bio)}</Bio>
      {others.length > 0 && <Lines>{others.map(([label, value]) => <Line key={label}><span>{label}:</span> {showNames(value)}</Line>)}</Lines>}
    </Screen>
  );
};
