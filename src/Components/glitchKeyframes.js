import { keyframes } from "styled-components";

/*
  The hologram's glitch (Jamie, 2026-11-24; first on the dialogue panel): quick, uneven cuts (his Batman Beyond
  reference): slices of the shape thrown sideways in a split of color, and its edge doubled, for a blink each. Shared:
  the dialogue panel's background, and the projector's lens grid on the monitor (Jamie, 2026-12-01).
*/
export const GLITCH_SECONDS = 8; // (a third less often: Jamie, playtest 45; was 5.3)
export const glitchSlices = keyframes`
  0% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 100% 0); }
  61% { opacity: 1; transform: translateX(-1.2cqw); clip-path: inset(22% 0 70% 0); }
  61.8% { opacity: 1; transform: translateX(0.9cqw); clip-path: inset(58% 0 30% 0); }
  62.4% { opacity: 1; transform: translateX(-0.5cqw); clip-path: inset(12% 0 84% 0); }
  63% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 100% 0); }
  87% { opacity: 1; transform: translateX(1.4cqw); clip-path: inset(74% 0 18% 0); }
  87.7% { opacity: 1; transform: translateX(-0.7cqw); clip-path: inset(40% 0 52% 0); }
  88.3% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 100% 0); }
  100% { opacity: 0; }
`;
export const glitchEdge = keyframes`
  0% { opacity: 0; transform: translate(0, 0); }
  61% { opacity: 1; transform: translate(0.5cqw, -0.2cqw); }
  62.4% { opacity: 1; transform: translate(-0.4cqw, 0.15cqw); }
  63% { opacity: 0; transform: translate(0, 0); }
  87% { opacity: 1; transform: translate(-0.6cqw, 0); }
  88.3% { opacity: 0; transform: translate(0, 0); }
  100% { opacity: 0; }
`;
