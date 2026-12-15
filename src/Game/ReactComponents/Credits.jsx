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
  In memory (Jamie, 2026-12-14): "To those we lost..." at the top of the screen, and below it the faces of the dead in
  full color (their dialogue portraits), each with a one-word name under it ("Agent Smith" in full, wrapping after
  "Agent" where it must). 4 or fewer: one row, lower in the frame, the fewer the bigger; 5 or 6: two rows of up
  to 3, each centered, below the heading. The heading's place and size: Jamie's, from the browser (2026-12-14).
  'lost': their portrait ids (/levels/portraits/<id>.png), the recruits first, then the teammate, then the Agent.
*/
const LOST_NAMES = { guy: "Brett", girl: "Kate", punk: "Spike", black_female: "Zora", mermaid: "Summer", hazmat: "Bob", agent: "Agent Smith" };
export const getLostName = id => LOST_NAMES[id] || id.charAt(0).toUpperCase() + id.slice(1);
// (sizes in cqw; 'facesTop': where the faces' room starts, below the heading, for two rows)
export const getLostLayout = lost => {
  if (lost.length >= 5) return { rows: [lost.slice(0, 3), lost.slice(3)], headingTop: 9, headingSize: 4, facesTop: 15, isFromTop: false, face: 22, gap: 6, name: 2.5 };
  const rows = [lost];
  // (one row: the heading and the faces lower in the frame, the faces from 'facesTop' down: Jamie's, from the browser)
  if (lost.length == 4) return { rows, headingTop: 18, headingSize: 4, facesTop: 35, isFromTop: true, face: 23, gap: 5.5, name: 2.7 };
  return { rows, headingTop: 18, headingSize: 4, facesTop: 35, isFromTop: true, face: 28, gap: 7, name: 3 };
};
const LostScreen = styled.div`
  position: absolute;
  inset: 0;
  font-family: gameboy;
  animation: ${fadeIn} ${CREDITS_TIMING.lostFadeMs}ms ease-in both;
`;
// (padded in from the monitor's top edge: its top and size from the layout)
const LostHeading = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  text-align: center;
  color: #f2f2f2;
  letter-spacing: 0.2cqw;
`;
// (one row: from its top down; two: centered in the room below the heading)
const LostFaces = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3.5cqw;
`;
const LostRow = styled.div`
  display: flex;
  justify-content: center;
  align-items: flex-start;
`;
const LostPerson = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2cqw;
`;
const LostFace = styled.div`
  width: 100%;
  aspect-ratio: 3 / 4;
  border: 0.15cqw solid rgba(242, 242, 242, 0.5);
  background: #111 center top / cover no-repeat;
  image-rendering: pixelated;
`;
const LostName = styled.div`
  line-height: 1.4;
  color: #f2f2f2;
  text-align: center;
`;

// ('startStage' and 'isHeld': dev, the memorial held on screen: /game?memorial=N)
export const Credits = ({ onDone, lost = [], startStage = "roll", isHeld = false }) => {
  const [stage, setStage] = useState(startStage); // "roll", "thanks", "black", "lost"
  useEffect(() => {
    if (isHeld) return;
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
  const layout = getLostLayout(lost);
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
          <LostHeading data-lost-heading style={{ top: `${layout.headingTop}cqw`, fontSize: `${layout.headingSize}cqw` }}>To those we lost...</LostHeading>
          <LostFaces style={{ top: `${layout.facesTop}cqw`, justifyContent: layout.isFromTop ? "flex-start" : "center" }}>
            {layout.rows.map(row => (
              <LostRow key={row.join()} style={{ gap: `${layout.gap}cqw` }}>
                {row.map(id => (
                  <LostPerson key={id} style={{ width: `${layout.face}cqw` }}>
                    <LostFace style={{ backgroundImage: `url(/levels/portraits/${id}.png)` }} />
                    <LostName style={{ fontSize: `${layout.name}cqw` }}>{getLostName(id)}</LostName>
                  </LostPerson>
                ))}
              </LostRow>
            ))}
          </LostFaces>
        </LostScreen>
      )}
      </CreditsBox>
    </Cover>
  );
};
