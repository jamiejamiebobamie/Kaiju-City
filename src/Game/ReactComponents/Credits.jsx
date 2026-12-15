import React, { useEffect, useState } from "react";
import { DesignBox } from "./GameBoard/PlayWindow";
import styled, { keyframes } from "styled-components";

/*
  The end of the game: after "You saved the city!", the credits rise from below the screen to above it,
  then "Thanks for playing!", then "To those we lost..." with the faces of those who died (Jamie, 2026-12-14: a closing
  note, the ending's music too upbeat for what the last act asks), then back to the landing screen.
  (The final pass, Jamie, 2026-12-07: every outside asset the game uses, checked against its source. The README's
  credits say the same, with links: keep the two in step.)
*/
export const CREDITS = [
  { heading: "Kaiju City", isTitle: true }, // bigger, with room after it (Jamie, playtest 19)
  { heading: "Created by", lines: ["Jamie McCrory"] },
  { heading: "Game design, story and direction", lines: ["Jamie McCrory"] },
  { heading: "Programming", lines: ["Jamie McCrory", "with Claude Code (Anthropic)"] },
  // (the themes, music.js, and most sounds, sfx.js, are made in code: no files)
  { heading: "Music and sound design", lines: ["Jamie McCrory", "with Claude Code (Anthropic)", "made in code"] },
  // art by people, and art made with AI, each its own section (Jamie)
  { heading: "Peninsula map art", lines: ["Ash (ae1996 on Fiverr)", "fiverr.com/ae1996"] },
  { heading: "AI-generated art", lines: ["Sprite sheets and level art", "made with Google Gemini (Nano Banana)"] },
  // (the fonts in use: Early GameBoy everywhere, Green Fuz and Metro in the landing's logo. CC BY-SA needs its credit)
  { heading: "Fonts", lines: [
    "Early GameBoy by LDEJRuff (CC BY-SA 3.0)",
    "Green Fuz by Ray Larabie",
    "Metro by Alexey Maslov and Jovanny Lemonad"
  ] },
  // (each icon's author, from game-icons.net: CC BY 3.0 credits the author)
  { heading: "Sea creature icons", lines: ["by Lorc and Delapouite, game-icons.net", "CC BY 3.0"] },
  { heading: "Icons", lines: ["Font Awesome Free by Fonticons, Inc.", "fontawesome.com (CC BY 4.0, SIL OFL 1.1)"] },
  // (Jamie, 2026-12-01: CC0 on freesound.org, credited anyway)
  // (freesound.org; CC BY ones need their credit, and the license, and that they were changed: trimmed. Jamie, playtest 46)
  { heading: "Sound effects", lines: [
    "from freesound.org, trimmed and edited for the game",
    "Monster 2 by Sea Fury (CC BY 3.0)",
    "Female Scared Scream by AlbertTrepat (CC BY 3.0)",
    "UIAlert Glassy Tonal Alert Signal 1 by newlocknew (CC BY-NC 4.0)",
    "Cartoon Scream 3, Short Wow, Longer Wow by riippumattog (CC0)",
    "High Pitch Godzilla Roaring by Mastersoundboy2005 (CC0)",
    "Monster Roars, Snarls, Grunts & Breaths by JSilverSound (CC0)",
    "Gut Rip by magnuswaker (CC0)",
    "Scream, Female x2 by peridactyloptrix (CC0)"
  ] },
  { heading: "Built with", lines: ["React, Vite, styled-components", "PeerJS, ONNX Runtime Web"] },
  { heading: "Thanks to", lines: ["everyone who playtested"] }
];

export const CREDITS_TIMING = {
  titleMs: 3500, // "You saved the city!" holds this long before the credits start
  rollSeconds: 34, // from off the bottom to off the top (26 s before the final pass's fonts, music and libraries: the same speed)
  thanksMs: 3500, // "Thanks for playing!", then black
  lostBlackMs: 900, // black, before "To those we lost..." fades in
  lostFadeMs: 1800,
  lostMs: 9000 // from its fade's start to the landing screen
};

const rise = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(-100%); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Cover = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483000;
  background: black;
  overflow: hidden;
  animation: ${fadeIn} 1.2s ease-out;
`;
// (the roll in the screen's design box: today's size on a wider screen, black round it. Layout phase 2; the Cover was
// the container, the whole screen)
const CreditsBox = styled(DesignBox)`
  container-type: inline-size;
`;

// it starts just below the screen, and rises until it is just above it
const Roll = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5cqw;
  padding-bottom: 100cqh;
  animation: ${rise} ${CREDITS_TIMING.rollSeconds}s linear forwards;
  font-family: gameboy;
  text-align: center;
  color: #f2f2f2;
`;

const Heading = styled.div`
  font-size: 2.2cqw;
  color: #ffd23b;
  text-transform: uppercase;
  letter-spacing: 0.2cqw;
`;

const Line = styled.div`
  font-size: 1.6cqw;
  margin-top: 1cqw;
`;

const Thanks = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: gameboy;
  font-size: 4cqw;
  color: #ff2a4d;
  text-transform: uppercase;
  animation: ${fadeIn} 1s ease-out;
`;

/*
  In memory (Jamie, 2026-12-14): "To those we lost...", over the faces of the dead as the dialogue panel shows them (its
  pictures, its green screen look and frame), spaced evenly, wrapping into even rows. 'lost': their portrait ids
  (/levels/portraits/<id>.png).
*/
const LostScreen = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5cqw;
  padding: 0 6cqw;
  font-family: gameboy;
  animation: ${fadeIn} ${CREDITS_TIMING.lostFadeMs}ms ease-in both;
`;
const LostHeading = styled.div`
  font-size: 3cqw;
  color: #f2f2f2;
  letter-spacing: 0.2cqw;
`;
const LostFaces = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3.5cqw;
  max-width: 76cqw;
`;
const LostFace = styled.div`
  width: 10cqw;
  aspect-ratio: 3 / 4;
  border: 0.15cqw solid rgba(109, 255, 160, 0.55);
  background: #041a10 center top / cover no-repeat;
  image-rendering: pixelated;
  filter: sepia(1) hue-rotate(75deg) saturate(1.6) brightness(1.05);
`;

export const Credits = ({ onDone, lost = [] }) => {
  const [stage, setStage] = useState("roll"); // "roll", "thanks", "black", "lost"
  useEffect(() => {
    const thanksAt = CREDITS_TIMING.rollSeconds * 1000;
    const blackAt = thanksAt + CREDITS_TIMING.thanksMs;
    const lostAt = blackAt + (lost.length ? CREDITS_TIMING.lostBlackMs : 0);
    const timers = [
      setTimeout(() => setStage("thanks"), thanksAt),
      ...(lost.length ? [setTimeout(() => setStage("black"), blackAt), setTimeout(() => setStage("lost"), lostAt)] : []),
      setTimeout(onDone, lost.length ? lostAt + CREDITS_TIMING.lostMs : blackAt)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);
  const isThanks = stage != "roll";
  return (
    <Cover>
      <CreditsBox>
      {!isThanks && (
        <Roll>
          {CREDITS.map(({ heading, lines = [], isTitle = false }) => (
            <div key={heading} style={isTitle ? { marginBottom: "6cqw" } : undefined}>
              <Heading style={isTitle ? { fontSize: "3.4cqw" } : undefined}>{heading}</Heading>
              {lines.map(line => <Line key={line}>{line}</Line>)}
            </div>
          ))}
        </Roll>
      )}
      {stage == "thanks" && <Thanks>Thanks for playing!</Thanks>}
      {stage == "lost" && (
        <LostScreen data-lost-screen>
          <LostHeading>To those we lost...</LostHeading>
          <LostFaces>{lost.map(id => <LostFace key={id} style={{ backgroundImage: `url(/levels/portraits/${id}.png)` }} />)}</LostFaces>
        </LostScreen>
      )}
      </CreditsBox>
    </Cover>
  );
};
