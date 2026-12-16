import React, { startTransition, useState, useEffect, useLayoutEffect, useRef, useContext } from "react";
import { DEFAULT_SIREN, startSampleLoop } from "Utils/sampleSfx";
import { CHARACTER_NAMES, setCharacterNames, showNames } from "Game/DataClasses/characterNames";
import { GHOST_BOSS } from 'Game/DataClasses/GhostBoss';
import { AQUARIUM_FLOOD } from 'Game/DataClasses/AquariumFlood';
import { GIANT_KAIJU } from 'Game/DataClasses/GiantKaiju';
import { Credits, CREDITS_TIMING } from './Credits';
import { createPortal } from "react-dom";
import { LabTerminal } from "./LabTerminal";
import { AGENT_CALL_LINE, AVATAR_BIOS, onAgentShown, RECRUIT_BIOS, useAgentPanelSignals } from "./AvatarBio";
import { getIsPacifistPick, PACIFIST_LINES } from "../DataClasses/pickerLines";
import { BEATEN_CODE } from "../DataClasses/UnlockCodes";
import styled, { css, keyframes } from "styled-components";
import { useSnapshot } from "valtio";
import { GlobalSettingsContext } from "Home";
import { GameBoard } from "./GameBoard/GameBoard";
import { setTrafficHeld } from "./GameBoard/TrafficLights";
import { getNoticeLayer, getScreenPicture, CRT, TouchNoticeLayer } from "Components/CrtPower";
import { BezelButton, ButtonTab, TickerTab, DesignBox, KaijuCounter, FULL_WINDOW, getTrialCameraShift, getTrialViewZoom, loadPlayWindow, ObjectiveTicker, PlayWindow, PORTRAIT_WINDOW, savePlayWindow, TouchHitEdge, HIT_FLASH_MS } from "./GameBoard/PlayWindow";
import { UI } from "./UI/UI";
import { RadioCall } from "./RadioCall";
import { IrradiationVat } from "./IrradiationVat";
import { AvatarChoice } from "./AvatarChoice";
import { ControlsOverlay } from "./UI/ControlsOverlay";
import { NpcModelDriver } from "Game/DataClasses/npcBrain/npcModel";
import { getIsClickThrough, setIsClickThrough, setIsDialogueLog } from "Game/DataClasses/DialogueLog";
import { getIsSpacing, setIsSpacing } from "Game/DataClasses/SpacingTest";
import { CONTROL_MARKERS } from "./GameBoard/Pieces/GameBoardPieceComponent";
import { BREAK_TOTAL_MS, SIMPLE_PANEL, DialogueLogPanel } from "./DialogueLogPanel";
import { ChoiceButton } from "./GameBoard/GameBoard";
import { DEFAULT_AGGRESSION } from "Game/DataClasses/npcBrain/brain";
import { getKaijuSpeedMode, KaijuSpeedMode, setKaijuSpeedMode } from "../DataClasses/KaijuSpeedTest";
import { ROSTER } from "../DataClasses/Avatars";
import { getRadioDeaths } from "../DataClasses/Dialogue/dialogue";
import { getIsReportMock, setIsReportMock, setReportContext } from "Game/ReportIssue/reportClient";
import { ALL_SKILL_ELEMENTS, getOpenSkills, setSharedOpenSkills, getAvatarColor, saveAvatarColor, saveTeamAvatars, unlockEverything, unlockRecruitSkill, unlockSkill, unlockTool } from "../DataClasses/Avatars";
import { AbilityPicker, FLY_OFF, LAB_LIGHTS_DELAY_MS, MINI_TIMING, PlayConsole, SideMonitor } from "./AbilityPicker";
import { holdTamagotchi } from "./Tamagotchi";
import { FOCUS_MOVE, getFocusTransform, HANDOVER_MS, MonitorLabBackdrop } from "./MonitorLabBackdrop";
import { getHasBooted, MonitorBoot, resetBoot } from "./MonitorBoot";
import { loadRecordedMusic, playMusic, setMusicIntensity, stopMusic } from "Utils/music";
import { setAudioVolume, setMusicDuck, setSfxRoom } from "Utils/audio";
import { setAmbience, stopAmbience } from "Utils/ambience";
import { SOUND_REVIEW, playSfx } from "Utils/sfx";
import { AudioDevPanel } from "./AudioDevPanel";
import { MonitorLookPanel } from "./MonitorLookPanel";
import { FINALE_CODE_SAMPLE, withNoticeItem, getNoticeItemLook, getNoticeSampleText, noticeStore, getNoticePreviewStyle, getNoticeSample, getNoticeText, getNoticeWrapStyle, NoticeLook, useNoticeLooks, withNoticeLook, withNoticeScale, withNoticeShift } from "./Notices/noticeLooks";
import { setSoundScene } from "Utils/soundVolumes";
import { ROOM_HANDOFF, RoomBackdrop } from "Components/RoomScene";
import { CAMERA, setIsShakyCam } from "Utils/camera";
import { ZOOM_BACK } from "Components/ZoomThrough";
import { HudExplosions } from "./UI/Hud/HudExplosions";
import { useKeyPress } from "Utils/utils";
import { ABILITY_KEY_CODES, ABILITY_KEY_MAPPINGS, GAME_TICK, PIECES_INFO, TILE_STATUSES_AND_ABILITY_DATA } from "Utils/gameState";
import { getIsTouchLayout, TOUCH_INTRO, useDevice } from "Utils/device";
import { TICKER_LAB_TOP, TouchHud } from "./Touch/TouchHud";
import { FrameMeter } from "./Touch/FrameMeter";
import { meterSteps, meterUi, setMeterContext, startFrameMeter } from "Utils/frameMeter";
import { getTouchLayoutId, saveTouchLayoutId, TOUCH_DIALOGUE, TOUCH_VAT } from "./Touch/touchLayouts";
import { AgentPanel } from "./Touch/TouchPreGame";
import { getDevicePresetId, useTouchTuning } from "./Touch/touchTuning";
import { WIDE_SHOT } from "../DataClasses/Camera";
import { GameManager, GameResult } from '../DataClasses/GameManager';
import { getActiveHotspots } from "./GameBoard/SceneElements";
import { getIsDetourLevel } from "../DataClasses/Objectives";
import { getIsFirstPlay, getIsSkillOpen, markPlaythroughStarted, SKILL_UNLOCKS } from "../DataClasses/Avatars";
import { getIsFreshVisit, getSavedCampaign, restoreCampaignStorage, saveCampaign, setIsFreshVisit } from '../DataClasses/saveGame';
import { getMilestonesBefore, getProgressCode } from '../DataClasses/progressCodes';
import { addUnlock, endCampaignUnlocks, getAllUnlocks, getCampaignUnlocks, startCampaignUnlocks, GAME_BEATEN_UNLOCK, clearRecruitChoices, getBattlegroundUnlockId, getRecruitChoices, getUnlocks, getWonBattlegrounds, resetUnlocks, saveRecruitChoice } from '../DataClasses/Unlocks';

// the map walks show the battlegrounds already won on, from whatever was saved
updateMapWalkSites(getWonBattlegrounds());
import { CAMPAIGN_SECTIONS, getIsLastSection, getRecommendedPowers } from '../DataClasses/Campaign';
import { GameLoop } from '../DataClasses/GameLoop';
import { applyLevelFile, LAB_TALK_HEARD_PHASE, LAB_TALK_PHASE, LEVEL_FILES, LEVELS, MAP_LABELS, PENINSULA, SPARRING, updateMapWalkSites } from '../DataClasses/Levels/levels';
import { TileEditor } from './Levels/TileEditor';
import { gameUiStore, publishGameUi, resetGameUi } from '../DataClasses/gameUiStore';
import { applyChanges, MirrorSender } from '../Multiplayer/mirror';
import { getLinkedRoomCode } from '../Multiplayer/peerLink';
import { COOP_VOTE, hideCoopTeammate, placeCoopTeammate, resolveCoopVote, DEFENSE_LEVEL, getBattleground, getMultiplayerKillsToWin, GUEST_PIECE_INDEX, makeTeam, setUpCoop, withMatchTeams, setUpMultiplayerMatch, updateCoopTurnedKaiju, updateGuestTakeOver } from '../Multiplayer/multiplayerMatch';
import { CoopChecks, CoopVote, MatchSetup, MultiplayerWaiting, NetNotice } from '../Multiplayer/MatchSetup';

// (over the apartment, the pointer is an eye: Utils/eyeCursor. The monitor and the side things beside it, [data-mock],
// have the usual one: Jamie, 2026-11-25)
const GameArea = styled.div`
  position: relative;
  cursor: var(--eye-cursor, default);
  & [data-mock] { cursor: default; }
  width: 100dvw;
  height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000; /* (past the room's edges: black, outside the lit room. Jamie, 2026-11-27; was #0b0c0e, which read as a color) */
`;

/*
  The Kaiju-Vision monitor is a thing in the world (Jamie, 2026-11-14): from the landing, the view shifts right onto
  it (the frame slides in from the right) while it is still dead; then it switches on. After the credits it
  switches off, a beat dead, then the view shifts right again, back to the landing (the frame slides off left).
*/
const MONITOR_SHIFT = { ms: 950, deadBeatMs: 350, endDeadMs: 700 };

// with nothing beside it (no HUDs, no side screen, no dialogue panel), the monitor stands in the middle of the frame;
// when something comes in beside it, it eases aside (Jamie, UI epic). When: the effect by gameWindow (no timers: playtest 46)
const getCenteredWindow = window => {
  const width = window.right - window.left;
  const left = (1 - width) / 2 + getTrialCameraShift(false); // (?apartment: moved across as in the layout. dev)
  return { ...window, left, right: left + width };
};

// into the game from the picker (Jamie: no clouds): the monitor's screen fades to black, then the new scene up from it
const SCREEN_FADE = { ms: 550 };
const screenToBlack = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const screenFromBlack = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
const ScreenBlack = styled.div<{ $isIn?: boolean }>`
  position: absolute;
  inset: 0;
  z-index: 2147482970; /* over the picture, under the glass and casing */
  pointer-events: none;
  background: black;
  ${props => props.$isIn
    ? css`animation: ${screenFromBlack} ${SCREEN_FADE.ms}ms ease-in both;`
    : css`animation: ${screenToBlack} ${SCREEN_FADE.ms}ms ease-out both;`}
`;

const fadeUp = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const shiftIn = keyframes`
  from { transform: translateX(105%); }
  to { transform: translateX(0); }
`;

const shiftOut = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-105%); }
`;

// the touch stick's eight directions, as the keys that give each (Jamie, 2026-11-28)
const STICK_KEYS: Record<string, string[]> = {
  up: ["KeyW"], down: ["KeyS"], left: ["KeyA"], right: ["KeyD"],
  "up left": ["KeyW", "KeyA"], "up right": ["KeyW", "KeyD"], "down left": ["KeyS", "KeyA"], "down right": ["KeyS", "KeyD"]
};

// the game frame on a touch screen: the whole screen, whatever its shape; the dialogue panel on its right (Jamie: the
// game pushed over beside it), no projector cone (no monitor)
// (a function: the panel's width is each screen size's own, touchTuning.js)
const getTouchFrameStyle = (share = TOUCH_DIALOGUE.share) => ({
  width: "100dvw",
  height: "100dvh",
  maxWidth: "none",
  maxHeight: "none",
  aspectRatio: "auto",
  "--log-top": "max(2.5dvh, env(safe-area-inset-top))",
  "--log-bottom": "max(2.5dvh, env(safe-area-inset-bottom))",
  "--log-right": "max(1.5dvh, env(safe-area-inset-right))",
  "--log-width": `calc(${share * 100}cqw - 3dvh)`,
  "--log-cone": "none",
  // (Jamie, mobile playtest 1: the words about twice as big; Continue the panel's whole width at its foot, taller; the
  // Recruit and Terminate buttons much taller)
  // (Jamie, playtest 43: the words and names a quarter smaller (was 1.9); a gap under the speaker, the name in from the
  // picture; every button the panel's width with room round it)
  "--log-text": "1.425",
  "--log-words-gap": "4dvh", // (more, as Jamie's mock-up: playtest 44; was 1.4dvh)
  "--log-name-pad": "1.2dvh",
  "--log-key-display": "none",
  "--log-button": "2.3",
  "--log-button-side": "1.8",
  "--log-button-margin": "1.4dvh 1.4dvh 0",
  "--log-button-width": "calc(100% - 2.8dvh)",
  "--log-button-last": "1.4dvh",
  "--log-footer-padding": "1.4dvh",
  "--recruit-button-padding": "3.4dvh 3.4dvh",
  "--recruit-button-text": "5.4dvh"
}) as React.CSSProperties;

// the Lab's color vat on a touch screen: the Agent's panel wider, its color picker inside it (Jamie, 2026-11-28)
const getTouchVatFrameStyle = () => getTouchFrameStyle(TOUCH_VAT.share);

// the touch intro's cut to the touch layout: black, fading off (TOUCH_INTRO)
const touchCutFade = keyframes`
  0%, 35% { opacity: 1; }
  100% { opacity: 0; }
`;
const TouchCut = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  background: black;
  pointer-events: none;
  animation: ${touchCutFade} ease-out both;
`;

// everything in the game sits in this box, and scales with it
const GameFrame = styled.div<{ $shift?: 'in' | 'out' | 'fade' }>`
  position: relative;
  aspect-ratio: 16 / 9;
  min-width: 0;
  /* (dev: ?zoom= draws it smaller, the room round it showing more. Jamie, 2026-11-24) */
  width: ${getTrialViewZoom() * 100}%;
  max-width: calc(100dvh * 16 / 9 * ${getTrialViewZoom()});
  max-height: ${getTrialViewZoom() * 100}dvh;
  /* (not clipped: the room goes on past the frame, so its edge was an invisible line the HUDs were cut off at as they
     bobbed and crashed, and the casing's thicker borders too. Jamie, 2026-11-25; it was 'hidden', from before the room) */
  overflow: visible;
  container-type: inline-size;
  background: transparent; /* (the room shows round the monitor: Jamie) */
  transition: transform 0.9s ease-in, opacity 0.9s ease-in;
  ${props => props.$shift == 'fade' && css`animation: ${fadeUp} 700ms ease-out both;`}
  ${props => props.$shift == 'in' && css`animation: ${shiftIn} ${MONITOR_SHIFT.ms}ms cubic-bezier(0.2, 0.7, 0.3, 1) both;`}
  ${props => props.$shift == 'out' && css`animation: ${shiftOut} ${MONITOR_SHIFT.ms}ms ease-in forwards;`}
  /* (no portrait rule: it stretched the frame to the window's full height on any window as tall as it is wide, the
     monitor tall and its contents out of place. Every window gets the 16:9 safe area now, the room round it: layout
     phase 1, 1B. Phones get their own breakpoints in phase 4) */
`;

// dev only, and beside the game rather than over it
// (pinned over the room at the left, on top: under the room's picture it was hidden in every scene. Jamie, playtest 28)
const PhaseToggles = styled.div`
  position: fixed;
  cursor: default;
  left: 0;
  top: 0;
  bottom: 0;
  width: 200px;
  z-index: 2147483645;
  box-sizing: border-box;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  font-size: 10px;
  text-align: left;
  color: #dfe;
  background: #16181c;
`;

// moves on from a walking scene, until scenes have their own triggers
const ContinueButton = styled.button`
  position: absolute;
  bottom: 2cqw;
  right: 2cqw;
  z-index: 2147483646;
  padding: 0.6cqw 1.4cqw;
  font-family: gameboy;
  font-size: 1.3cqw;
  cursor: pointer;
`;

const cardFade = keyframes`
  0% { opacity: 0; }
  8%, 80% { opacity: 1; }
  100% { opacity: 0; }
`;

// notices sit a quarter of the way down: high enough to clear the titles in the middle, low enough to be seen

const UNLOCK_CARD_MS = 5000; // as long as its fade (cardFade)

/*
  A notice that goes after 'ms' of play (Jamie, playtest 20): paused, it hides and its clock stops; unpaused, it shows
  again and its clock goes on, however many pauses. its animation holds where it was too (getPausedNoticeStyle).
*/
const usePausableNotice = (notice, setNotice, ms, isPaused) => {
  const leftMs = useRef(0);
  const key = notice ? notice.key : undefined;
  useEffect(() => { leftMs.current = ms; }, [key]);
  useEffect(() => {
    if (key === undefined || isPaused) return;
    const startedAt = Date.now();
    const timeout = setTimeout(() => setNotice(undefined), Math.max(leftMs.current, 0));
    return () => {
      clearTimeout(timeout);
      leftMs.current -= Date.now() - startedAt;
    };
  }, [key, isPaused]);
};
// an unlock card at the right unless it would cover a scene's exit sign ("Back to map"): then in the middle (Jamie,
// playtest 40). 'centered': the card's style when it moves there
const EXIT_CLEARANCE_PX = 8;
const useClearOfExit = (centered: React.CSSProperties) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isMoved, setIsMoved] = useState(false);
  useLayoutEffect(() => {
    // (looked at as it comes, and again a moment on: the exit's sign may come up with the card)
    const check = () => {
      const card = ref.current;
      if (!card) return;
      const box = card.getBoundingClientRect();
      const isOver = [...document.querySelectorAll("[data-exit-sign]")].some(sign => {
        const other = sign.getBoundingClientRect();
        const pad = EXIT_CLEARANCE_PX;
        return other.width > 0 && box.left < other.right + pad && box.right > other.left - pad && box.top < other.bottom + pad && box.bottom > other.top - pad;
      });
      if (isOver) setIsMoved(true);
    };
    check();
    const timers = [300, 900].map(ms => setTimeout(check, ms));
    return () => timers.forEach(clearTimeout);
  }, []);
  return { ref, style: isMoved ? centered : undefined };
};
const ClearUnlockCard = ({ style = undefined, children, notice = undefined }: { style?: React.CSSProperties; children?: React.ReactNode; notice?: string }) => {
  const clear = useClearOfExit({ right: "auto", left: "50%", transform: "translateX(-50%)" });
  return <UnlockCard ref={clear.ref} data-notice={notice} style={{ ...style, ...clear.style }}>{children}</UnlockCard>;
};
const ClearUnlockStack = ({ style = undefined, children }) => {
  const clear = useClearOfExit({ right: "auto", left: "50%", transform: "translateX(-50%)", alignItems: "center" });
  return <UnlockStack ref={clear.ref} style={{ ...style, ...clear.style }}>{children}</UnlockStack>;
};
// (Jamie, playtest 42) the unlock cards at the bottom right, as the Aquarium choice's; on the Rooftop, the bottom left
// (a phone's or tablet's: as big against the game as a desktop's, whose screen is ~58% of the frame the cards are sized
// by: 1.7x. And at the top right, under the health, clear of the stick and the power buttons: the Rooftop's Haunt card
// sat on the left, under the stick. Jamie, 2026-12-09, T2, T3)
const TOUCH_CARD_SCALE = 1.7;
const TOUCH_CARD_SIDE = { left: "auto", right: "3cqw", bottom: "auto", top: "17%", alignItems: "flex-end", maxWidth: "55%", scale: String(TOUCH_CARD_SCALE), transformOrigin: "right top" } as React.CSSProperties;
// (the corner a card is scaled from by the Notices tool: the one it sits in)
const getUnlockCardOrigin = (levelId: string) => String(levelId).includes("rooftop") ? "left bottom" : "right bottom";
const getUnlockCardSide = (levelId: string, isTouch = false) => isTouch ? TOUCH_CARD_SIDE : String(levelId).includes("rooftop") ? { left: "4cqw", right: "auto", alignItems: "flex-start" } : undefined;
// (the cards over a fade to black: the same size up on touch, where they are, at the bottom right)
const TOUCH_FADE_CARDS = { maxWidth: "55%", scale: String(TOUCH_CARD_SCALE), transformOrigin: "right bottom" } as React.CSSProperties;
const getPausedNoticeStyle = isPaused => isPaused ? { visibility: "hidden" as const, animationPlayState: "paused" } : undefined;

// a notice that comes and goes on its own, in the style of the speech bubbles
// (at the right, as the other unlock cards: Jamie, playtest 40; in the middle where it'd be over an exit sign)
const UnlockCard = styled.div`
  position: absolute;
  bottom: 9cqw; /* (the bottom right, as the other unlock cards: Jamie, playtest 42; was 25% from the top. Higher: Jamie, playtest 45, the trainings' power cards, Haunt and Charm, sat too low; was 2cqw) */
  right: 4cqw;
  z-index: 2147483646;
  display: flex;
  align-items: center;
  gap: 1cqw;
  padding: 0.7cqw 1.2cqw;
  font-family: gameboy;
  font-size: 1.3cqw;
  white-space: nowrap;
  pointer-events: none;
  color: #101018;
  background: #fbfbf0;
  border: 0.3cqw solid #101018;
  box-shadow: 0.35cqw 0.35cqw 0 rgba(0, 0, 0, 0.5);
  animation: ${cardFade} 5s linear forwards;
`;

// a power's unlock card shows its tile, as it looks on the board: a hex in the power's color with its icon
const PowerTile = styled.div`
  flex-shrink: 0;
  width: 3.4cqw;
  height: 3cqw;
  display: flex;
  align-items: center;
  justify-content: center;
  clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%);
  font-size: 1.5cqw;
  color: #fbfbf0;
  text-shadow: 0 0 0.3cqw rgba(0, 0, 0, 0.8);
`;

const getPowerLook = element => TILE_STATUSES_AND_ABILITY_DATA.find(data => data.element == element);

const UnlockPortrait = styled.img`
  width: 3cqw;
  height: 4cqw;
  object-fit: cover;
  object-position: 50% 0;
  image-rendering: pixelated;
`;

// in the play window, sized from it
// (in the screen's design box: today's size on a wider screen. Layout phase 2; it was the whole screen)
const EndScreen = styled(DesignBox)`
  z-index: 2147483645;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3cqw;
  container-type: inline-size;
`;

const EndTapLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483644;
`;

const titleArrive = keyframes`
  from { opacity: 0; transform: scale(1.25); }
  to { opacity: 1; transform: scale(1); }
`;

const END_TITLE_FONT = "min(7.4cqw, calc(var(--safe-w) * 0.07163))"; // (EndTitle's own size, for the Notices tool's scale)
// (larger, and on two lines where it breaks well: Jamie, playtest 27)
const EndTitle = styled.div`
  font-family: gameboy;
  font-size: min(7.4cqw, calc(var(--safe-w) * 0.07163)); /* (6.1vw at the reference window, from the safe area: layout phase 1) */
  line-height: 1.15;
  white-space: pre-line;
  translate: 0 -4.5cqw; /* (a little higher: Jamie, playtest 28. 'translate', so its arrival's transform still runs) */
  text-transform: uppercase;
  text-align: center;
  color: #ff2a4d;
  -webkit-text-stroke: 0.12cqw #ffb3c4;
  /* a deep block shadow down and to the left, stepped like an extrusion, with a black edge: it reads on bright scenes and dark */
  text-shadow:
    0 0 0.6cqw #ff5c8a,
    -0.12cqw 0.12cqw 0 #8a0020, -0.24cqw 0.24cqw 0 #6e0019, -0.36cqw 0.36cqw 0 #520012, -0.48cqw 0.48cqw 0 #3a000c,
    -0.6cqw 0.6cqw 0 #22000a, -0.72cqw 0.72cqw 0 black, -0.9cqw 0.9cqw 0.6cqw rgba(0, 0, 0, 0.8),
    0 0 2.5cqw #ff0040;
  animation: ${titleArrive} 1.4s ease-out both;
`;

// the last win's line ("Unlock code: Kaiju"): at the top of the screen, in the middle, a little down from its edge
// (Jamie, playtest 40; it was under the title. Lower: Jamie, playtest 46, clear of the casing's new tabs; was 4cqw)
const EndSubtitle = styled.div`
  position: absolute;
  top: 9cqw; /* (a little lower, off the monitor's top border: Jamie, playtest 50; was 7.5cqw) */
  left: 0;
  right: 0;
  font-family: gameboy;
  font-size: 2.4cqw;
  line-height: 1.3;
  text-align: center;
  color: #ff2a4d;
  text-shadow: 0 0 0.6cqw #ff5c8a, -0.15cqw 0.15cqw 0 black;
  animation: ${titleArrive} 1.4s ease-out both;
`;
// the last win's "Unlock code: Kaiju": a stepped black shadow down and to the left, as "You have saved the city!" has
// (Jamie, 2026-12-14), in 'em' so it keeps with the line's size on every screen; in phosphor green, not the title's red
// (Jamie, 2026-12-14, mock-up 2)
const FinaleCodeLine = styled(EndSubtitle)`
  color: #6dffa0;
  text-shadow: 0 0 0.6cqw #2bd46a, -0.05em 0.05em 0 black, -0.1em 0.1em 0 black, -0.15em 0.15em 0.12em rgba(0, 0, 0, 0.85);
`;

// a title of more than one word on two lines, split where the two are most even ("Kaiju" over "Terminated")
// (a long word, "disconnected", fits the monitor: the title's size down to fit its longest line. Jamie)
// (one line where it fits at no less than END_TITLE_ONE_LINE.minCqw: "Kaiju Terminated", "Target Subdued". Jamie,
// playtest 40; "You have saved the city!" still breaks)
const END_TITLE_ONE_LINE = { widthCqw: 86, minCqw: 5, emPerChar: 0.97 }; // (gameboy's letters: 0.97em each, measured)
const getIsOneLineTitle = (title: string) => !String(title).includes("\n") && String(title).length * END_TITLE_ONE_LINE.emPerChar * END_TITLE_ONE_LINE.minCqw <= END_TITLE_ONE_LINE.widthCqw;
const getEndTitleFit = (title: string) => {
  if (getIsOneLineTitle(title)) {
    const fit = END_TITLE_ONE_LINE.widthCqw / (String(title).length * END_TITLE_ONE_LINE.emPerChar);
    return fit < 7.4 ? { fontSize: `min(7.4cqw, calc(var(--safe-w) * 0.07163), ${fit.toFixed(2)}cqw)` } : undefined;
  }
  const longest = Math.max(...String(title).split("\n").map(line => line.length));
  return longest > 9 ? { fontSize: `min(7.4cqw, calc(var(--safe-w) * 0.07163), ${(62 / longest).toFixed(2)}cqw)` } : undefined;
};
// (a phone's or tablet's title short enough for one line at its big size stays on one: "You Lost". Jamie, 2026-12-09, T6;
// the longer ones still break, "Kaiju" over "Terminated": M95. TOUCH_END.title's 8.4cqw, the line no wider than 90cqw)
// (a phone: every title on one line, sized to fit across: "Kaiju Terminated", "Target Subdued". The iPad's as before.
// Jamie, 2026-12-10, U6)
const getIsTouchOneLineTitle = (title: string, isPhone = false) => !/\n/.test(String(title)) && (isPhone || String(title).length * END_TITLE_ONE_LINE.emPerChar * 8.4 <= 90);
// (one line, as big as fits across, up to the two-line titles' height cap: "You Lost" was held to "Terminated"'s size.
// Jamie, 2026-12-10)
const getTouchEndTitleStyle = (title: string, isPhone = false): React.CSSProperties => getIsTouchOneLineTitle(title, isPhone)
  ? { ...TOUCH_END.title, fontSize: `min(16dvh, ${(90 / (String(title).length * END_TITLE_ONE_LINE.emPerChar)).toFixed(2)}cqw)` }
  : TOUCH_END.title;
// ('isAlwaysBroken': a phone's, on two lines and so larger: "Kaiju" over "Terminated". Jamie, mobile playtest 6, M95)
const breakTitle = (title: string, isAlwaysBroken = false) => {
  if (String(title).includes("\n")) return title; // (broken where it says: Jamie's "Other player / disconnected")
  if (getIsOneLineTitle(title) && !isAlwaysBroken) return title;
  const words = String(title).split(" ");
  if (words.length < 2) return title;
  let best = 1;
  words.forEach((_, k) => {
    if (k == 0) return;
    const gap = (split: number) => Math.abs(words.slice(0, split).join(" ").length - words.slice(split).join(" ").length);
    if (gap(k) < gap(best)) best = k;
  });
  return `${words.slice(0, best).join(" ")}
${words.slice(best).join(" ")}`;
};

// on the button Enter (and 1) presses: "[ENTER]" in yellow (Jamie, playtest 24). gameboy has no brackets: a monospace's
const EnterHint = styled.span`
  display: var(--log-key-display, inline); /* (none on a touch screen) */
  margin-left: 0.8em;
  color: #ffd84a;
  text-shadow: 0 0 0.3em rgba(255, 216, 74, 0.6);
`;
const HintBracket = styled.span`
  font-family: "Courier New", Courier, monospace;
  font-weight: bold;
  font-size: 1.4em; /* (as big as the landing's: Jamie, playtest 25) */
  line-height: 0;
`;
const EnterKeyHint = () => <EnterHint><HintBracket>[</HintBracket>ENTER<HintBracket>]</HintBracket></EnterHint>;

const END_TAP_ARM_MS = 1000; // (a phone's or tablet's tap anywhere on an end with only Continue: after this long. T13)

const EndButtons = styled.div`
  display: flex;
  gap: 1cqw;
`;

/*
  A touch screen's end (Jamie, playtest 43): the title's middle 3/7 of the way down (it was the middle), the buttons
  under it much bigger
*/
// (Jamie, playtest 44: back in the middle, the title bigger, more room between it and the buttons; was 3/7 down)
const TOUCH_END = {
  screen: { gap: "12dvh" } as React.CSSProperties, // (more room between the title and its button: M95)
  // (two lines, larger: Jamie, mobile playtest 6, M95; the longest line, "Terminated", still fits across)
  title: { translate: "0 0", fontSize: "min(16dvh, 8.4cqw)" } as React.CSSProperties,
  buttons: { gap: "3dvh" } as React.CSSProperties,
  button: { fontSize: "4.6dvh", padding: "2.6dvh 5dvh", borderWidth: "0.6dvh" } as React.CSSProperties
};
const EndButton = styled.button`
  padding: 0.7em 1.6em;
  font-family: gameboy;
  font-size: min(2cqw, calc(var(--safe-w) * 0.01644)); /* (1.4vw at the reference window: layout phase 1) */
  cursor: pointer;
  color: #fbfbf0;
  background: #5c0013;
  border: 0.2cqw solid #ff5c8a;
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

// several notices at once, one above the other
// notices stack at the screen's right, one after another, like a project tracker's updates
const CardStack = styled.div`
  position: absolute;
  right: 4cqw;
  bottom: 2cqw; /* (lower, off the characters: Jamie, 2026-11-25; was 5cqw) */
  max-width: 72%;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.8cqw;
`;

/*
  A progress code (Jamie, 2026-12-04: it showed under the objective's notice): a blank screen of its own, after the fight
  and before the Agent's call: 7 s, the code on it 5 s of them (half a second fading in, half fading out), in the unlock
  code's look. Enter skips it.
*/
const PROGRESS_CODE = { ms: 7000, showAtMs: 1000, showMs: 5000, fadeMs: 500 };
const at = (ms: number) => `${((ms / PROGRESS_CODE.ms) * 100).toFixed(2)}%`;
const progressCodeInOut = keyframes`
  0%, ${at(PROGRESS_CODE.showAtMs)} { opacity: 0; }
  ${at(PROGRESS_CODE.showAtMs + PROGRESS_CODE.fadeMs)}, ${at(PROGRESS_CODE.showAtMs + PROGRESS_CODE.showMs - PROGRESS_CODE.fadeMs)} { opacity: 1; }
  ${at(PROGRESS_CODE.showAtMs + PROGRESS_CODE.showMs)}, 100% { opacity: 0; }
`;
const ProgressCodeScreen = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483640;
  background: black;
  pointer-events: auto; /* (nothing under it to be clicked while it shows) */
`;
// (Jamie's mock-ups, iPad playtest 1, I3: a larger label, a larger code, room between them, the two a little above the
// middle. Sizes from the mock-ups: the label 3.2cqw a letter, the code 2.9cqw, smaller when a long code would not fit)
// (the code in amber under the red label, to tell the two apart: Jamie, 2026-12-14, mock-up 1)
const PROGRESS_CODE_LOOK = { labelCqw: 3.2, codeCqw: 2.9, fitCqw: 90, gapCqw: 3.4, middle: "47%", codeColor: "#ffc94a", codeGlow: "#ff9d00" };
const ProgressCodeLine = styled(EndSubtitle)`
  top: ${PROGRESS_CODE_LOOK.middle};
  translate: 0 -50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${PROGRESS_CODE_LOOK.gapCqw}cqw;
  line-height: 1;
  pointer-events: none;
  animation: ${progressCodeInOut} ${PROGRESS_CODE.ms}ms linear both;
`;
const ProgressCodeText = ({ code, look }: { code: string; look: NoticeLook }) => (
  <>
    <span data-notice-item="label" style={withNoticeItem(look, withNoticeLook(look, { fontSize: `${PROGRESS_CODE_LOOK.labelCqw}cqw` }, ""), "label")}>Progress code:</span>
    {/* (Jamie, 2026-12-09: on a desktop, cqw is the page's and not the monitor's, so the code ran past the monitor's
        sides: it breaks onto another line after a dash where it must, within the monitor. A phone's and an iPad's code
        fits on one line, as before) */}
    <span data-notice-item="code" style={withNoticeItem(look, withNoticeLook(look, { color: PROGRESS_CODE_LOOK.codeColor, textShadow: `0 0 0.6cqw ${PROGRESS_CODE_LOOK.codeGlow}, -0.15cqw 0.15cqw 0 black`, fontSize: `min(${PROGRESS_CODE_LOOK.codeCqw}cqw, ${(PROGRESS_CODE_LOOK.fitCqw / Math.max(1, code.length)).toFixed(2)}cqw)`, maxWidth: look.wrap == "nowrap" ? "none" : "94%", lineHeight: 1.35, whiteSpace: "normal", overflowWrap: "normal", wordBreak: "keep-all" }, ""), "code")}>{code.split("-").map((part, k, parts) => <React.Fragment key={k}><span style={{ whiteSpace: "nowrap" }}>{part}{k < parts.length - 1 ? "-" : ""}</span>{k < parts.length - 1 && <wbr />}</React.Fragment>)}</span>
  </>
);
// an unlock's card: at the top right of the screen (Jamie)
// a new objective's title: in the screen's upper part, a while, then gone
const OBJECTIVE_NOTICE_MS = 2600;
const OBJECTIVE_FONT = "min(3.6cqw, calc(var(--safe-w) * 0.03523))"; // (ObjectiveNotice's own size, for the Notices tool's scale)
const MULTIPLAYER_COUNTDOWN = ["3...", "2...", "1...", "FIGHT!"]; // (a multiplayer match's start: Jamie)
const MULTIPLAYER_COUNTDOWN_MS = 1000;
// co-op's guest between fights (the host in the campaign's calls, pages and choices): on the monitor
const CoopHostBusy = ({ playWindow }) => (
  <GameArea>
    <RoomBackdrop />
    <GameFrame data-game-frame>
      <PlayWindow playWindow={playWindow} setPlayWindow={() => {}} isAdjusting={false} isOpen={false} isPoweredOn isClipped hasGlare>
        <MultiplayerWaiting text="Host is choosing..." />
      </PlayWindow>
    </GameFrame>
  </GameArea>
);
// in by a host's join link (Jamie): the apartment fades in from black, no landing first
const IS_LINKED_ENTRY = !!getLinkedRoomCode();
const linkFade = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
const LinkFadeIn = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  background: #000;
  pointer-events: none;
  animation: ${linkFade} 1400ms ease-out 300ms both;
`;
const MULTIPLAYER_NET = { pingMs: 1000, bufferingMs: 2500, lostMs: 12000 };
const noticeInOut = keyframes`
  0% { opacity: 0; transform: translateX(-50%) scale(1.6); }
  12% { opacity: 1; transform: translateX(-50%) scale(1); }
  80% { opacity: 1; transform: translateX(-50%) scale(1); }
  100% { opacity: 0; transform: translateX(-50%) scale(0.96); }
`;
// an objective's title on one line where it fits at no less than 'minCqw' (its size down to fit the 88% it has; Jamie,
// playtest 40): "Go to the Aquarium" no longer breaks. Longer ones still wrap, at the usual size
const NOTICE_ONE_LINE = { widthCqw: 86, minCqw: 2.2, emPerChar: 0.97 };
const getOneLineNoticeStyle = (text: string, maxCqw = 3.6) => {
  const fit = NOTICE_ONE_LINE.widthCqw / (String(text).length * NOTICE_ONE_LINE.emPerChar);
  if (fit < NOTICE_ONE_LINE.minCqw) return undefined;
  // (the fit is a share of the screen's width, not the frame's: the frame's cqw is wider than the screen since the casing
  // grew, so "Defeat Ghost Girl" ran onto the border, off-centre to the right. Jamie, 2026-11-25)
  return { whiteSpace: "nowrap" as const, fontSize: `min(${maxCqw}cqw, calc(var(--safe-w) * ${(maxCqw * 0.03523 / 3.6).toFixed(5)}), calc(var(--screen-share, 1) * ${fit.toFixed(2)}cqw))` };
};
// (Jamie, playtest 46) a new objective's title blinks as it lands
const noticeBlink = keyframes`
  0%, 49% { visibility: visible; }
  50%, 100% { visibility: hidden; }
`;
const ObjectiveNotice = styled.div`
  position: absolute;
  top: 22%;
  left: 50%;
  width: 88%; /* inside the screen: a long one wraps (Jamie) */
  z-index: 2147483600;
  pointer-events: none;
  font-family: gameboy;
  font-size: min(3.6cqw, calc(var(--safe-w) * 0.03523)); /* (3vw at the reference window: layout phase 1) */
  line-height: 1.25;
  text-transform: uppercase;
  text-align: center;
  white-space: normal;
  color: #4dff6a;
  /* a black outline all round, then the stepped block shadow: readable on the bright scenes too (the Street) */
  -webkit-text-stroke: 0.14cqw black;
  paint-order: stroke fill;
  text-shadow:
    0.18cqw 0 0 black, -0.18cqw 0 0 black, 0 0.18cqw 0 black, 0 -0.18cqw 0 black,
    -0.24cqw 0.24cqw 0 #005a15, -0.36cqw 0.36cqw 0 #004410, -0.48cqw 0.48cqw 0 #00300b,
    -0.6cqw 0.6cqw 0 #001f07, -0.72cqw 0.72cqw 0 black, -0.9cqw 0.9cqw 0.6cqw rgba(0, 0, 0, 0.8),
    0 0 1.6cqw rgba(0, 255, 64, 0.6);
  animation: ${noticeInOut} ${OBJECTIVE_NOTICE_MS}ms ease-out both;
`;
// (the objective's own, not the reward's or the take-over's: they're styled from ObjectiveNotice)
const BlinkingObjectiveNotice = styled(ObjectiveNotice)`
  animation: ${noticeInOut} ${OBJECTIVE_NOTICE_MS}ms ease-out both, ${noticeBlink} 180ms steps(1) 320ms 4;
`;

/*
  A touch screen's training and sparring result (Jamie, playtest 44: at the top and very small): in the middle, bigger,
  and held longer
*/
// (Jamie, mobile playtest 5, M65: a second longer, then a half-second fade, and only then the dialogue panel, which
// pushed it to the left and wrapped it: 'fadeMs')
const TOUCH_REWARD = { ms: 6200, fadeMs: 500, style: { top: "50%", marginTop: "-4dvh", fontSize: "7dvh", whiteSpace: "normal" } as React.CSSProperties };
const touchRewardInOut = keyframes`
  0% { opacity: 0; transform: translateX(-50%) scale(1.6); }
  ${(400 / TOUCH_REWARD.ms * 100).toFixed(1)}% { opacity: 1; transform: translateX(-50%) scale(1); }
  ${(100 - TOUCH_REWARD.fadeMs / TOUCH_REWARD.ms * 100).toFixed(1)}% { opacity: 1; transform: translateX(-50%) scale(1); }
  100% { opacity: 0; transform: translateX(-50%) scale(0.96); }
`;
// health won sparring: the same title, in red, a little lower (an objective may show with it)
const RewardNotice = styled(ObjectiveNotice)`
  top: 38%;
  color: #ff5c6c;
  text-shadow:
    0.18cqw 0 0 black, -0.18cqw 0 0 black, 0 0.18cqw 0 black, 0 -0.18cqw 0 black,
    -0.12cqw 0.12cqw 0 #8a0020, -0.24cqw 0.24cqw 0 #6e0019, -0.36cqw 0.36cqw 0 #520012, -0.48cqw 0.48cqw 0 #3a000c,
    -0.6cqw 0.6cqw 0 #22000a, -0.72cqw 0.72cqw 0 black, -0.9cqw 0.9cqw 0.6cqw rgba(0, 0, 0, 0.8),
    0 0 2.5cqw #ff0040;
`;
const TouchRewardNotice = styled(RewardNotice)`
  animation: ${touchRewardInOut} ${TOUCH_REWARD.ms}ms ease-out both;
`;

// playing on as an ally (the take-over dev option): the objective's title, in blue
/*
  "Now playing as ...": each character's own color, near their glow (Jamie's picks from media/takeover-colors, 2026-12-16):
  its letters, the stepped shadow in darker steps of it, and a glow of it. Anyone else: the notice's own blue.
*/
const TAKE_OVER_COLORS: Record<string, string> = { guy: "#6fd0ff", girl: "#fffbb0", punk: "#6dff3a", black_female: "#ff6a4a", mermaid: "#ff9ccb", hazmat: "#fff4d6", agent: "#dd70ff" };
// (the tool's preview: whose name ends its words)
const TAKE_OVER_NAMES: Array<[RegExp, string]> = [[/brett$/i, "guy"], [/kate$/i, "girl"], [/spike$/i, "punk"], [/zora$/i, "black_female"], [/summer$/i, "mermaid"], [/bob$/i, "hazmat"], [/agent( smith)?$/i, "agent"]];
const getTakeOverAvatar = (text: string) => (TAKE_OVER_NAMES.find(([name]) => name.test(String(text).trim())) || [])[1];
export const getTakeOverColorStyle = (avatar: string | undefined): React.CSSProperties => {
  const color = avatar && TAKE_OVER_COLORS[avatar];
  if (!color) return {};
  const step = (share: number) => `color-mix(in srgb, ${color} ${share}%, black)`;
  return {
    color,
    textShadow: `0.18cqw 0 0 black, -0.18cqw 0 0 black, 0 0.18cqw 0 black, 0 -0.18cqw 0 black, -0.24cqw 0.24cqw 0 ${step(45)}, -0.36cqw 0.36cqw 0 ${step(35)}, -0.48cqw 0.48cqw 0 ${step(25)}, -0.6cqw 0.6cqw 0 ${step(15)}, -0.72cqw 0.72cqw 0 black, -0.9cqw 0.9cqw 0.6cqw rgba(0, 0, 0, 0.8), 0 0 1.6cqw color-mix(in srgb, ${color} 60%, transparent)`
  };
};
const TakeOverNotice = styled(ObjectiveNotice)`
  top: 38%;
  color: #6fd0ff;
  text-shadow:
    0.18cqw 0 0 black, -0.18cqw 0 0 black, 0 0.18cqw 0 black, 0 -0.18cqw 0 black,
    -0.24cqw 0.24cqw 0 #0a4a7a, -0.36cqw 0.36cqw 0 #083a60, -0.48cqw 0.48cqw 0 #062a46,
    -0.6cqw 0.6cqw 0 #041c30, -0.72cqw 0.72cqw 0 black, -0.9cqw 0.9cqw 0.6cqw rgba(0, 0, 0, 0.8),
    0 0 1.6cqw rgba(64, 180, 255, 0.6);
`;

// the first fight's swirl into the Street (A2): the city at the Peninsula's north end, and the times
const CITY_SPOT = { x: 210, y: 70 };
const SWIRL = { panMs: 1100, swirlMs: 1300 };

const UnlockStack = styled(CardStack)`
  z-index: 2147483646; /* (the bottom right, as the cards on the fade: Jamie, playtest 42; was the top) */
`;

const toastIn = keyframes`
  from { opacity: 0; transform: translateX(30%); }
  to { opacity: 1; transform: translateX(0); }
`;

const Toast = styled.div`
  display: flex;
  align-items: center;
  gap: 1cqw;
  max-width: 100%;
  padding: 0.7cqw 1.2cqw;
  font-family: gameboy;
  font-size: 1.1cqw;
  line-height: 1.4;
  color: #101018;
  background: #fbfbf0;
  border: 0.25cqw solid #101018;
  box-shadow: 0.35cqw 0.35cqw 0 rgba(0, 0, 0, 0.5);
  animation: ${toastIn} 0.45s ease-out both;
`;

const FadeToBlack = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483647;
  display: flex;
  align-items: center;
  justify-content: center;
  background: black;
  animation: ${fadeIn} 0.9s ease-in both;
`;

// leaving a scene with HUDs up: this long for them to fly off before the next scene (playtest 26)
const SIDE_EXIT_MS = 900;

/*
  The avatar select's Lab, its lights coming on (Jamie, playtests 29-31): after a pause in the dark, a row of ceiling
  tubes flicker to life one after another, left to right, as the current runs down the circuit: each blinks, stutters,
  catches, and throws a pool of light down the scene; the dark lifts a step as each one catches, and the avatars,
  black silhouettes at first, come up with it.
*/
// (more dramatic: Jamie, playtest 31: longer flickers, and each blink floods the room before it drops back to dark)
const LAB_TUBES = { count: 4, extra: 2, stepMs: 600, flickerMs: 1800, darkest: 0.95, flash: 0.6 };
// a tube's blinks (shares of its flicker), and where it catches for good: the room's dark follows them
const TUBE_BLINKS = [[0.10, 0.14], [0.28, 0.31], [0.34, 0.36], [0.50, 0.63]];
const TUBE_CATCH = 0.66;
const LAB_LIGHTS_TOTAL_MS = LAB_TUBES.stepMs * (LAB_TUBES.count - 1) + LAB_TUBES.flickerMs;
const tubeFlicker = keyframes`
  0%, 9% { opacity: 0; }
  10% { opacity: 0.8; }
  14%, 27% { opacity: 0; }
  28% { opacity: 1; }
  31% { opacity: 0.1; }
  34% { opacity: 0.9; }
  36%, 49% { opacity: 0.15; }
  50% { opacity: 1; }
  63% { opacity: 1; }
  64% { opacity: 0.4; }
  66%, 100% { opacity: 1; }
`;
// the dark over the scene, worked out from the tubes: a step lighter as each catches, and flooded light on each blink
const getRoomDark = ms => {
  let caught = 0;
  let isFlashing = false;
  for (let k = 0; k < LAB_TUBES.count; k++) {
    const share = (ms - k * LAB_TUBES.stepMs) / LAB_TUBES.flickerMs;
    if (share >= TUBE_CATCH) caught += 1;
    else if (TUBE_BLINKS.some(([from, to]) => share >= from && share < to)) isFlashing = true;
  }
  const level = LAB_TUBES.darkest * (1 - caught / LAB_TUBES.count);
  return Math.max(0, isFlashing ? level - LAB_TUBES.flash : level);
};
const ROOM_DARK_STOPS = (() => {
  const times = new Set([0, LAB_LIGHTS_TOTAL_MS]);
  for (let k = 0; k < LAB_TUBES.count; k++) {
    const start = k * LAB_TUBES.stepMs;
    [...TUBE_BLINKS.flat(), TUBE_CATCH].forEach(share => times.add(Math.round(start + share * LAB_TUBES.flickerMs)));
  }
  return [...times].sort((a, b) => a - b).map(ms => `${((ms / LAB_LIGHTS_TOTAL_MS) * 100).toFixed(2)}% { opacity: ${getRoomDark(ms).toFixed(3)}; }`).join(" ");
})();
const labDark = keyframes`${ROOM_DARK_STOPS}`;
const LabDark = styled.div`
  position: absolute;
  inset: 0 -100%; /* (past the design box, over the Lab picture's extended sides too: layout phase 3, Jamie) */
  z-index: 40;
  pointer-events: none;
  background: black;
  animation: ${labDark} ${LAB_LIGHTS_TOTAL_MS}ms steps(1, end) ${LAB_LIGHTS_DELAY_MS}ms both;
`;
// a tube on the ceiling, and its pool of light down the scene
const LabTube = styled.div`
  position: absolute;
  top: 0;
  height: 100%;
  z-index: 41;
  pointer-events: none;
  mix-blend-mode: screen;
  background:
    linear-gradient(to bottom, rgba(240, 255, 255, 1) 0 0.5cqw, rgba(200, 245, 255, 0.5) 0.5cqw 0.8cqw, transparent 0.8cqw) center top / 72% 100% no-repeat,
    radial-gradient(ellipse 65% 90% at 50% 0%, rgba(200, 245, 255, 0.5), rgba(160, 225, 255, 0.18) 45%, transparent 78%);
  animation: ${tubeFlicker} ${LAB_TUBES.flickerMs}ms steps(1, end) both;
`;
const LabLightsOn = () => {
  // the tubes clunking on (Jamie, 2026-11-26)
  useEffect(() => {
    const timeout = setTimeout(() => playSfx("lights-tubes"), LAB_LIGHTS_DELAY_MS);
    return () => clearTimeout(timeout);
  }, []);
  return (
  <>
    <LabDark />
    {/* (and LAB_TUBES.extra more each side, past the design box, over the Lab picture's extended sides: the left ones with
        the first tube, the right ones with the last, so the room's dark still lifts on the same beat. Layout phase 3) */}
    {[...Array(LAB_TUBES.count + LAB_TUBES.extra * 2).keys()].map(n => n - LAB_TUBES.extra).map(k => (
      <LabTube key={k} style={{ left: `${(k * 100) / LAB_TUBES.count}%`, width: `${100 / LAB_TUBES.count}%`, animationDelay: `${LAB_LIGHTS_DELAY_MS + Math.min(Math.max(k, 0), LAB_TUBES.count - 1) * LAB_TUBES.stepMs}ms` }} />
    ))}
  </>
  );
};
/*
  A touch screen's character select (Jamie, playtest 44: the lights' sequence slowed a phone down): it simply fades in
  from black, no tubes, no lit-up avatars, no arcs
*/
const TOUCH_SELECT_FADE_MS = 900;
const touchSelectFade = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
const TouchSelectFadeIn = styled.div`
  position: absolute;
  inset: -50%;
  z-index: 41;
  pointer-events: none;
  background: black;
  animation: ${touchSelectFade} ${TOUCH_SELECT_FADE_MS}ms ease-out both;
`;
/*
  A touch screen's way between the character select and the picker (Jamie, playtest 44: the camera's move onto the
  chosen one slowed a phone down): the new screen simply slides in, the picker from the right, the select (Back) from
  the left
*/
const TOUCH_SLIDE_MS = 450;
const slideFromRight = keyframes`
  from { transform: translateX(100%); }
  to { transform: none; }
`;
const slideFromLeft = keyframes`
  from { transform: translateX(-100%); }
  to { transform: none; }
`;
// the phone's avatar select, in closer on the two tanks (Jamie, mobile playtest 2, M31: the shot as cropped in IMG_9489,
// the screen's middle 55% across and 74% down, about its middle)
const TOUCH_SELECT_SHOT = { zoom: 1.32, origin: "50.5% 51.5%" };
const TouchSlide = styled.div<{ $from?: string }>`
  position: absolute;
  inset: 0;
  ${props => props.$from == "right" ? css`animation: ${slideFromRight} ${TOUCH_SLIDE_MS}ms ease-out both;` : props.$from == "left" ? css`animation: ${slideFromLeft} ${TOUCH_SLIDE_MS}ms ease-out both;` : ""}
`;
// the avatars: black silhouettes in the dark, brought up with the lights
const avatarsLit = keyframes`
  0% { filter: brightness(0); }
  40% { filter: brightness(0.15); }
  70% { filter: brightness(0.5); }
  100% { filter: brightness(1); }
`;
const AvatarsInTheDark = styled.div`
  animation: ${avatarsLit} ${LAB_LIGHTS_TOTAL_MS}ms steps(4, end) ${LAB_LIGHTS_DELAY_MS}ms both;
`;

// between scenes. the clouds pass over these.
const SCENE_FADE = {
  outMs: 450,
  blackMs: 250, // the screen stays black this long before the new scene comes up
  inMs: 800
};

const SceneCover = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: black;
`;

/*
  The fades between scenes are on the monitor's screen only (Jamie, playtest 25: the whole page went black, the room
  with it). Inside the screen's picture, so under its casing, the ticker and the buttons as the picture is (Jamie,
  2026-12-04: they were over the page, and covered them); with no monitor about, over the page.
*/
const SCREEN_PICTURE = "[data-play-screen] > [data-screen-picture]";
const OnMonitor = ({ zIndex = 2147483646, children }) => {
  const [picture, setPicture] = useState<Element | null>(() => document.querySelector(SCREEN_PICTURE));
  useEffect(() => {
    let frameId;
    const find = () => {
      const found = document.querySelector(SCREEN_PICTURE);
      setPicture(last => last === found ? last : found);
      frameId = requestAnimationFrame(find);
    };
    find();
    return () => cancelAnimationFrame(frameId);
  }, []);
  if (picture) return createPortal(<div style={{ position: "absolute", inset: 0, zIndex, pointerEvents: "none", overflow: "hidden", borderRadius: "inherit" }}>{children}</div>, picture);
  // (no screen picture yet, as Continue opens the game: the screen itself, or nothing on desktop until it's there; the
  // whole browser window went black: Jamie, playtest 49. Touch has no monitor: the whole screen is its screen)
  const screen = document.querySelector("[data-play-screen]");
  if (screen) return createPortal(<div style={{ position: "absolute", inset: 0, zIndex, pointerEvents: "none", overflow: "hidden", borderRadius: "inherit" }}>{children}</div>, screen);
  if (!getIsTouchLayout()) return null;
  return <div style={{ position: "fixed", inset: 0, zIndex, pointerEvents: "none", overflow: "hidden" }}>{children}</div>;
};

const fadeOutOfBlack = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const SceneFadeOut = styled(SceneCover)`
  animation: ${fadeIn} ${SCENE_FADE.outMs}ms ease-in both;
`;

const SceneFadeIn = styled(SceneCover)`
  animation: ${fadeOutOfBlack} ${SCENE_FADE.inMs}ms ease-out ${SCENE_FADE.blackMs}ms both;
`;

const WIPE_MS = 1800;

// black rises up from the bottom edge, holds, and carries on up to show the next shot.
// the band is 260% of the screen's height, with 40% of it black, or 104% of the screen.
const blackWipe = keyframes`
  from { transform: translateY(38.5%); }
  40%, 60% { transform: translateY(-30.8%); }
  to { transform: translateY(-100%); }
`;

// the screen's edge holds still while the scene slides inside it, so the slide never passes over the monitor's border
const SlideClip = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 1.8cqw;
`;

// how long the Lab scene takes to slide away to one of its screens
const LAB_SLIDE_MS = 900;

const SlideAway = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  transition: transform 0.9s ease-in, opacity 0.9s ease-in;
`;

// keeps the wipe on the monitor's screen
const ScreenClip = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147482996;
  overflow: hidden;
  pointer-events: none;
`;

const BlackWipe = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 260%;
  z-index: 2147483647;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, black 30%, black 70%, transparent);
  animation: ${blackWipe} ${WIPE_MS}ms ease-in-out both;
`;

const DevShowButton = styled.button`
  position: fixed;
  left: 6px;
  bottom: 6px;
  z-index: 2147483647;
  padding: 2px 6px;
  font-size: 10px;
  opacity: 0.35;
  &:hover {
    opacity: 1;
  }
`;

const LevelPicker = styled.select`
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 2147483647;
`;

export const FloatingEffect = styled.div<{ styles?: string; duration?: string }>`

  ${props => !!props.styles && props.styles}

  animation: float-animation ${props => !!props.duration ? props.duration : "4"}s ease-in-out infinite;

@keyframes float-animation {
  0%, 100% {
    transform: translateY(0);
  }
  12.5% {
    transform: translateY(-2px);
  }
  25% {
    transform: translateY(-5px);
  }
  37.5% {
    transform: translateY(-3px);
  }
  50% {
    transform: translateY(-6px);
  }
  62.5% {
    transform: translateY(-4px);
  }
  75% {
    transform: translateY(-5px);
  }
  87.5% {
    transform: translateY(-2px);
  }
}`;

const MATCH_END_DELAY_MS = 700;
const TRAINING_WIN_HOLD_MS = 2500; // a training won: the last blow's ragdoll in slow motion a while before the walk (Jamie, playtest 19)
// (a touch screen's: the ragdoll's slow-motion shot held 3 s before anything goes on, after a recruit's fight, training or
// sparring. Jamie, playtest 44: it went too quickly)
const TOUCH_RAGDOLL_HOLD_MS = 3000;
const SCENE_SLIDE_MS = 900;
const TOUCH_HUD_HOLD_MS = 800; // (touch: the HUD held back as a section begins, till its first scene has started: M70)

// a rising pair of notes, for finding something (Utils/sfx.js: the reviewed 'unlock-ding', Jamie 2026-11-26)
const playUnlockDing = () => playSfx("unlock-ding");

const RECRUIT_TIMING = {
  titleMs: 2800, // how long the title and slow motion last before the choice
  confirmMs: 5000, // the choice locks in and the screen washes over in its color, held, then fades to black
  cardMs: 6300 // the unlock cards come in over 1.3 s, then hold 5 s to be read
};

const RECRUIT_CARDS = {
  punk: { avatar: 'punk', label: 'Punk Guy' },
  black_female: { avatar: 'black_female', label: 'Ghost Girl' },
  mermaid: { avatar: 'mermaid', label: 'Aquarium Worker' }
};

// after the last win's title holds a while, the credits roll over it
/*
  A phone's (Jamie, mobile playtest 6, M91): the title starting 2/5 down the screen, the unlock code 4/5 down, larger
  than the desktop's, its letters half the title's height. (The code no longer forced under its label, M88: "Unlock
  code: Kaiju" on one line, wrapping only where it doesn't fit. Jamie, 2026-12-14)
*/
// (the title on one line, "You have saved the city!", smaller to fit: Jamie, 2026-12-09, T6)
// (Jamie, 2026-12-14, from screenshots: up to TOUCH_NOTICE_TOP, the code still 40% under the title; were 40% and 80%)
const TOUCH_FINALE = { codeGapPct: 40, titleMaxDvh: 11, titleMaxCqw: 6, codeSize: "min(5.5dvh, 3cqw)" };
/*
  A touch screen's notices in the middle (the end of a fight, the reward, the last win's title), their tops this share
  of the screen's height down (Jamie, 2026-12-14, a line drawn on a phone's and a tablet's screenshots; they were in the
  middle, 2/5 down for the last win's)
*/
const TOUCH_NOTICE_TOP = { phone: 27, tablet: 23 };
const getTouchNoticeTopPct = () => getDevicePresetId() == "tablet" ? TOUCH_NOTICE_TOP.tablet : TOUCH_NOTICE_TOP.phone;
// (the end of a fight: its title from there down, its buttons under it as before)
const getTouchEndScreenStyle = (): React.CSSProperties => ({ ...TOUCH_END.screen, justifyContent: "flex-start", paddingTop: `${getTouchNoticeTopPct()}dvh` });
// (the desktop's last win: "Unlock code: Kaiju" at the bottom of the screen, under the title; was over it. Jamie, 2026-12-14)
const FINALE_CODE_BOTTOM = "7cqw";
const FinaleCredits = ({ title, subtitle = undefined, lost = [], onDone, isTouch = false, look }) => {
  const [isRolling, setIsRolling] = useState(false);
  useEffect(() => {
    // (a line under it: held longer, to be read)
    const roll = setTimeout(() => setIsRolling(true), CREDITS_TIMING.titleMs + (subtitle && subtitle.length ? FINALE_SUBTITLE_MS : 0));
    return () => clearTimeout(roll);
  }, []);
  if (isRolling) return createPortal(<Credits onDone={onDone} lost={lost} />, getScreenPicture());
  return <FinaleTitle title={title} subtitle={subtitle} isTouch={isTouch} look={look} />;
};
// the last win's title and its unlock code, each sized and wrapped by the Notices tool ('look': its looks; 'preview': the
// tool's held preview, stopped where both are fully there)
const FINALE_LOOK_DEFAULTS = { title: END_TITLE_FONT, code: "2.4cqw" };
/*
  A touch screen's last win: its title and code wrap at the whole screen's width, not the design box's (the desktop
  screen's shape, 383 px of a phone's 844: "You have saved the city!" broke into three at x2.23. Jamie, 2026-12-16).
  Sizes still from the box (cqw), so the Notices tool's saved sizes look the same; only the lines run wider, this share
  of the screen's width clear of each side.
*/
const FINALE_TOUCH_SIDE_SHARE = 0.03;
const useScreenWideSides = (isOn: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [sides, setSides] = useState<{ left: number; right: number } | undefined>(undefined);
  useLayoutEffect(() => {
    if (!isOn) return;
    const measure = () => {
      const box = ref.current && ref.current.parentElement;
      const screen = getScreenPicture();
      if (!box || !screen) return;
      const b = box.getBoundingClientRect(), p = screen.getBoundingClientRect();
      const margin = p.width * FINALE_TOUCH_SIDE_SHARE;
      const next = { left: Math.round(Math.min(0, p.left + margin - b.left)), right: Math.round(Math.min(0, b.right - (p.right - margin))) };
      setSides(last => last && last.left == next.left && last.right == next.right ? last : next);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isOn]);
  return { ref, style: sides ? { left: `${sides.left}px`, right: `${sides.right}px` } : {} };
};
const FinaleTitle = ({ title, subtitle = undefined, isTouch = false, look, previewStyle = undefined }: { title: string; subtitle?: string[]; isTouch?: boolean; look: (id: string) => NoticeLook; previewStyle?: React.CSSProperties }) => {
  const titleLook = look("finale");
  const codeLook = getNoticeItemLook(titleLook, "code"); // (the code's own size and wrap; both moved with the group: /notices)
  const wide = useScreenWideSides(isTouch);
  if (isTouch) return (
    <>
      <EndTitle ref={wide.ref} data-notice="finale" style={{ ...withNoticeShift(titleLook, withNoticeLook(titleLook, { position: "absolute", left: 0, right: 0, top: `${getTouchNoticeTopPct()}%`, translate: "0 0", whiteSpace: "nowrap", fontSize: `min(${TOUCH_FINALE.titleMaxDvh}dvh, ${TOUCH_FINALE.titleMaxCqw}cqw, ${(90 / (String(title).length * END_TITLE_ONE_LINE.emPerChar)).toFixed(2)}cqw)` }, FINALE_LOOK_DEFAULTS.title), "title"), ...wide.style, ...previewStyle }}>{title}</EndTitle>
      {(subtitle || []).map(line => <FinaleCodeLine key={line} data-notice-item="code" style={{ ...withNoticeShift(titleLook, withNoticeLook(codeLook, { top: `${getTouchNoticeTopPct() + TOUCH_FINALE.codeGapPct}%`, fontSize: TOUCH_FINALE.codeSize, whiteSpace: "pre-line" }, FINALE_LOOK_DEFAULTS.code), "code"), ...wide.style, ...previewStyle }}>{line}</FinaleCodeLine>)}
    </>
  );
  return <>{(subtitle || []).map(line => <FinaleCodeLine key={line} data-notice-item="code" style={{ ...withNoticeShift(titleLook, withNoticeLook(codeLook, { top: "auto", bottom: FINALE_CODE_BOTTOM }, FINALE_LOOK_DEFAULTS.code), "code"), ...previewStyle }}>{line}</FinaleCodeLine>)}<EndTitle data-notice="finale" style={{ ...withNoticeShift(titleLook, withNoticeLook(titleLook, undefined, FINALE_LOOK_DEFAULTS.title), "title", "0 -4.5cqw"), ...previewStyle }}>{title}</EndTitle></>;
};
const FINALE_SUBTITLE_MS = 2500;

/*
  Dev: the credits' "To those we lost..." held on the monitor, to tune its looks in the browser (Jamie, 2026-12-14):
  /game?memorial=N, N recruits lost (0-4), with the teammate and the Agent.
*/
// the dev shortcuts by address (?level=kaijuFight, ?section=, ?memorial=): the dev server's, and the phone playtest
// build's (npm run phone), to try the last fight alone on a phone (Jamie, 2026-12-15 playthrough). Never the live site.
const IS_DEV_JUMPS = import.meta.env.DEV || import.meta.env.MODE == 'phone';
const MEMORIAL_PREVIEW_COUNT = (raw => (raw === null ? null : Math.max(0, Math.min(4, Math.round(Number(raw) || 0)))))(IS_DEV_JUMPS ? new URLSearchParams(window.location.search).get('memorial') : null);
const IS_MEMORIAL_PREVIEW = MEMORIAL_PREVIEW_COUNT !== null; // (as at the real finale's end: no HUDs, no dialogue panel, no end card, no dev tools)
/*
  Dev: the game as the /notices tool's frame (Jamie, 2026-12-15 playthrough: the notice tool): /game?notices&device=..&preset=..,
  straight into the last fight (as ?level=kaijuFight), held from the start, no dev tools; the tool sends it the looks and
  the notice to hold on screen ({ type: 'kaiju-notices', looks, show: { id, size } }), and it answers with how each shown
  notice wraps now ('kaiju-notices-shown': the tool's wrap / 1-line, from what the game draws). window.__kaijuNotices: the
  same, for the mock-ups' script (scripts/noticeMockups.mjs).
*/
const IS_NOTICE_VIEW = import.meta.env.DEV && new URLSearchParams(window.location.search).has('notices');
const NoticeView = () => {
  useEffect(() => {
    const getGm = () => { const kaiju = (window as any).__kaiju; return kaiju && kaiju.gameManager && kaiju.gameManager.current; };
    // (the fight held, nothing of it moving under the notices; and no sound: silent, not saved as the volume)
    const hold = setInterval(() => { const gm = getGm(); if (gm) gm.holdFor(1e9); setAudioVolume(0); }, 100);
    const report = () => {
      const wraps: Record<string, string> = {};
      const readWrap = (element: Element) => element.getAttribute('data-notice-wrap') || (getComputedStyle(element).whiteSpace == 'nowrap' ? 'nowrap' : 'wrap');
      document.querySelectorAll('[data-notice]').forEach(element => { wraps[element.getAttribute('data-notice') as string] = readWrap(element); });
      document.querySelectorAll('[data-notice-item]').forEach(element => { wraps[`item:${element.getAttribute('data-notice-item')}`] = readWrap(element); });
      if (window.parent != window) window.parent.postMessage({ type: 'kaiju-notices-shown', wraps }, window.location.origin);
      return wraps;
    };
    const apply = ({ looks, confirmed, show, view }: { looks?: any; confirmed?: any; show?: { id: string; size: 'small' | 'large' }; view?: { isHudHidden: boolean; isBackgroundHidden: boolean } }) => {
      if (looks) noticeStore.looks = JSON.parse(JSON.stringify(looks));
      if (view) noticeStore.view = { ...view };
      if (confirmed) noticeStore.confirmed = JSON.parse(JSON.stringify(confirmed));
      noticeStore.preview = show ? { id: show.id, text: getNoticeSampleText(show.id, show.size) } : undefined;
      requestAnimationFrame(() => requestAnimationFrame(report));
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin == window.location.origin && event.data && event.data.type == 'kaiju-notices') apply(event.data);
    };
    window.addEventListener('message', onMessage);
    (window as any).__kaijuNotices = { apply, report, isReady: () => !!getGm() && !!document.querySelector('[data-play-screen]') };
    // (ready once the fight's drawn and its HUDs in: the tool sends its first notice then)
    let isToldReady = false;
    const ready = setInterval(() => {
      if (isToldReady || !getGm() || !document.querySelector('[data-play-screen]')) return;
      isToldReady = true;
      setTimeout(() => window.parent != window && window.parent.postMessage({ type: 'kaiju-notices-ready' }, window.location.origin), 1500);
    }, 200);
    return () => { clearInterval(hold); clearInterval(ready); window.removeEventListener('message', onMessage); };
  }, []);
  // (the tool's 'background off': the game black behind the notices, over the board but under every notice)
  const { view } = useSnapshot(noticeStore);
  return view.isBackgroundHidden ? createPortal(<div data-notice-black style={{ position: 'absolute', inset: 0, background: 'black', zIndex: 2147483000, pointerEvents: 'none' }} />, getScreenPicture()) : null;
};
const MemorialPreview = ({ count }: { count: number }) => {
  const [screen, setScreen] = useState<Element | null>(null);
  useEffect(() => {
    // (the monitor's screen: there once the game is drawn)
    // (and the fight behind it held from the start, as the real one is over: nothing of it drawn over the memorial)
    const look = setInterval(() => {
      const kaiju = (window as unknown as { __kaiju?: { gameManager?: { current?: { holdFor: (ms: number) => void } } } }).__kaiju;
      const gm = kaiju && kaiju.gameManager && kaiju.gameManager.current;
      if (gm) gm.holdFor(1e9);
      const found = document.querySelector("[data-play-screen]");
      if (found && gm) { setScreen(getScreenPicture()); clearInterval(look); }
    }, 50);
    return () => clearInterval(look);
  }, []);
  if (!screen) return null;
  const lost = [...["punk", "black_female", "mermaid", "hazmat"].slice(0, count), "girl", "agent"];
  return createPortal(<Credits onDone={() => {}} lost={lost} startStage="lost" isHeld />, screen);
};

// the dev shortcut into the last fight (/game?level=kaijuFight), from just after the turn: 0 to 4 of the recruits, at random
const KAIJU_FIGHT_RECRUITS = ["punk", "black_female", "mermaid", "hazmat"];
const KAIJU_FIGHT_START = { avatar: "guy", teammate: "girl", powers: ["Fire", "Bubble", "Lightning"] }; // (Brett: Jamie)
const getKaijuFightRecruits = () => {
  const shuffled = [...KAIJU_FIGHT_RECRUITS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.floor(Math.random() * (KAIJU_FIGHT_RECRUITS.length + 1)));
};

// 'handleShiftHome': back to the landing with the view's shift, not the clouds (the end of the game)
// the recruit choice's tracks, one picked at random for each choice (Jamie, iPad playtest 1, I9)
const CHOICE_TRACKS = { recruit: ["recruitedTake3", "recruitedTake5", "recruitedTake7"], terminate: ["terminatedTake3", "terminatedTake4", "terminatedTake5"] };

// Quit in a game: the start screen the remounted game's monitor boots to (Game's quitToStart)
// ('isInPlace': a Quit's restart, the monitor already in its spot in the room: no slide in. Jamie, playtest 50)
export const QUIT_RESTART: { startAt?: string, isMultiplayerUnveil?: boolean, isInPlace?: boolean } = { startAt: undefined, isMultiplayerUnveil: false, isInPlace: false };
export const Game = ({ handleClickHome, triggerTransition, handleShiftHome = undefined, handleZoomHome = undefined, handleQuitToStart = undefined }) => {
  const { selectedAvatar, setSelectedAvatar, selectedTeammate, setSelectedTeammate, selectedDifficulty, settingsManager } = useContext(GlobalSettingsContext);
  const { objectiveText, isObjectiveKaijuCount, objectiveCount } = useSnapshot(gameUiStore);
  const { takeOverCount, takeOverText, takeOverAvatar, isTakeOverWaiting } = useSnapshot(gameUiStore);
  // (a game opening, or opened again after Quit: the start screen and Multiplayer go by what's opened for good, till New
  // Game or Continue starts a playthrough's own list. Jamie, playtest 49)
  useState(() => { endCampaignUnlocks(); updateMapWalkSites(getWonBattlegrounds()); return true; });
  // the touch layout (Jamie, 2026-11-28; mobile): no room, no monitor, the game filling the screen, touch controls over it
  const device = useDevice();
  // the touch intro (TOUCH_INTRO): from the landing's zoom, the room and its computer first, as on a desktop, till the cut
  const [isTouchIntro, setIsTouchIntro] = useState(() => {
    const isIntro = device.isTouch && TOUCH_INTRO.isPending;
    TOUCH_INTRO.isPending = false;
    return isIntro;
  });
  const isTouch = device.isTouch && !isTouchIntro;
  // each notice's size and wrap on this screen, and the Notices tool's held preview (Jamie, live-site playtest, 5 and 10)
  const notices = useNoticeLooks(isTouch);
  const { tuning: touchTuning } = useTouchTuning(); // (this screen size's zoom and panel width: touchTuning.js)
  const [touchLayoutId, setTouchLayoutId] = useState(getTouchLayoutId);
  const [isTouchMenuOpen, setIsTouchMenuOpen] = useState(false);
  const [isTouchPlacing, setIsTouchPlacing] = useState(false); // (the placement tool: the game held, its scene still seen)
  // the Lab's vat on touch: its controls (IrradiationVat's 'actions') and the color picked so far
  const touchVatActions = useRef<any>(null);
  const [touchVatColor, setTouchVatColor] = useState<string | undefined>(undefined);
  const isMenuPaused = useRef<false | 'game' | 'radio'>(false);
  const { isPaused, winner, isPlayerDead, players, recruits, kaijuKillCount, kaijuToWin, activePhases, isWideShot, isCutscene, unlockMessage, unlockImage, speech, recruitScene, dialogueLog, isDialogueWaiting, isTalking, isRecruitTalkDone, speakingPieceIndex, controlsCard, isHudsKept, isBalloonScene, isLogAhead, musicId, musicLight, musicIntensity } = useSnapshot(gameUiStore);
  const [isRadioAlarm, setIsRadioAlarm] = useState(false); // the radio call has told of Kaiju coming: the siren glows
  const recruitChoiceFrom = useRef(undefined); // where the pressed Recruit or Terminate button was, for its word to fly from
  const [isClickThrough, setClickThrough] = useState(getIsClickThrough); // a playtest: each line in the log waits for a key or a click
  const [spacing, setSpacing] = useState(() => ({ walking: getIsSpacing("walking"), battle: getIsSpacing("battle") })); // a playtest: NPCs don't bunch up
  const toggleSpacing = kind => {
    setIsSpacing(kind, !spacing[kind]);
    setSpacing({ ...spacing, [kind]: !spacing[kind] });
  };

  // (dev: /game?section=final, the story's final battle, all its scenes, as the dev list's last section: Jamie, 2026-12-14)
  // (and ?section=kaijuFight, the same as ?level=kaijuFight: Jamie tried it, 2026-12-14)
  const startingSectionParam = IS_DEV_JUMPS ? new URLSearchParams(window.location.search).get('section') : null;
  const startingSectionIndex = startingSectionParam == 'final' ? CAMPAIGN_SECTIONS.length - 1 : null;
  const startingLevelId = startingSectionIndex !== null ? CAMPAIGN_SECTIONS[startingSectionIndex].levelId
    : startingSectionParam == 'kaijuFight' ? 'kaijuFight'
    : (id => (id == 'kaijuFight' && !IS_DEV_JUMPS ? null : id))(new URLSearchParams(window.location.search).get('level') || (MEMORIAL_PREVIEW_COUNT !== null || IS_NOTICE_VIEW ? 'kaijuFight' : null)); // (kaijuFight: dev and the phone build only; the memorial's preview plays it behind, past the Play screen)
  const [levelId, setLevelId] = useState(startingLevelId || PENINSULA.id);
  const [campaignIndex, setCampaignIndex] = useState(startingSectionIndex ?? (startingLevelId ? null : 0)); // null: playing one level on its own
  // where a Report Issue comes from (Jamie, 2026-12-03): the scene and the story's section, sent with the text
  const [isReportMock, setIsReportMockState] = useState(getIsReportMock);
  useEffect(() => setIsRadioAlarm(false), [campaignIndex]);
  // (a multiplayer match's battleground, its boss and hazards left out: drawn as it's played, not the level id's own)
  const [multiplayerLevel, setMultiplayerLevel] = useState<any>(undefined);
  const level = multiplayerLevel || LEVELS[levelId] || PENINSULA;
  const togglePhase = id => {
    gameManager.current.togglePhase(id);
    publishGameUi(gameManager.current.getUiState());
  };

  const gameManager = useRef<any>(null);
  // dev only: the game manager on the window, for scripted checks (calling recruits, hurting pieces); not in the built game
  if (import.meta.env.DEV) (window as any).__kaiju = { gameManager, settingsManager }; // (settingsManager: scripted checks pick powers)
  const gameLoop = useRef<GameLoop | null>(null);

  const [isTeammate, setIsTeammate] = useState(true);
  const [isShowingControls, setIsShowingControls] = useState(false);
  const [controlsKind, setControlsKind] = useState('123'); // which pictures: '123', or '10' for the player's Kaiju (ControlsOverlay)
  const isPausedForControls = useRef(false);
  const [kaijuSpeedMode, setKaijuSpeedModeState] = useState(getKaijuSpeedMode); // dev playtest
  const [isChoosingAvatar, setIsChoosingAvatar] = useState(!startingLevelId); // a new campaign starts with the guy or the girl
  // the monitor: dead as the view shifts onto it from the landing, then switched on; switched off after the credits
  const [isMonitorOn, setIsMonitorOn] = useState(!!startingLevelId);
  // (from the landing's zoom, the room's already there: the monitor fades up in its spot, it doesn't slide in. Jamie)
  // (a Quit's restart: it stays where it is, dead, and comes back on there; it slid in from the side, the room with it, and
  // the window went black a moment. Jamie, playtest 50)
  const [isQuitRestart] = useState(() => !!QUIT_RESTART.isInPlace);
  useEffect(() => { QUIT_RESTART.isInPlace = false; }, []);
  const [monitorShift, setMonitorShift] = useState<'in' | 'out' | 'fade' | undefined>(startingLevelId || isQuitRestart ? undefined : ROOM_HANDOFF.view ? 'fade' : 'in');
  useEffect(() => {
    if (startingLevelId) return;
    const on = setTimeout(() => setIsMonitorOn(true), MONITOR_SHIFT.ms + MONITOR_SHIFT.deadBeatMs);
    const settled = setTimeout(() => setMonitorShift(undefined), MONITOR_SHIFT.ms);
    return () => { clearTimeout(on); clearTimeout(settled); };
  }, []);
  // the end's bookend: switched off, dead a beat, then the shift back to the landing
  // (Jamie, playtest 34: after the credits, the monitor off, a beat, then the zoom back out through the window to the
  // landing, as Quit does; it slid off sideways before)
  /* after the credits: back to the start screen's buttons (New Game / Multiplayer / Settings), Multiplayer unlocking
     there (Jamie, playtest 48: "after credits, kick players back to … screen and show 'multiplayer' button unlocking
     animation (NEW)"); the landing as before when there's no remount */
  const endAfterCredits = () => handleQuitToStart ? quitToStart("mode", true) : endWithMonitorOff();
  const endWithMonitorOff = () => {
    setIsMonitorOn(false);
    setTimeout(() => leaveByZoom(), CRT.offMs + MONITOR_SHIFT.endDeadMs);
  };
  // dev (Jamie, 2026-11-14): the power picker right after the avatar select, even on a first play, to see it
  // a first play goes from the avatar choice straight into the game: the power picker isn't shown on the way (Jamie, playtest 18)
  const [isSkippingPicker, setIsSkippingPicker] = useState(false);
  const isPickingPowersInLab = useRef(false);
  const [isLabPicker, setIsLabPicker] = useState(false);
  const [isLogClosing, setIsLogClosing] = useState(false); // the HUDs wait for the log to come apart
  const [isLogBuilt, setIsLogBuilt] = useState(false); // a speaker shakes only once their words are in the log // the picker was opened from the Lab's tanks: it goes back there
  const [isWholeScene, setIsWholeScene] = useState(false);
  const [isMouseLook, setIsMouseLook] = useState(true);
  const [isEnemyZoom, setIsEnemyZoom] = useState(true);
  const [isTeamColors, setIsTeamColors] = useState(true); // a playtest: statuses in their side's color
  /*
    The recruit choice's music (Jamie, iPad playtest 1, I9): each choice a random track of the ones Jamie picked, none
    heard twice in a playthrough (in memory only: a Continue later may repeat one). New Game makes them all new again.
    The same track for as long as that choice's screen is up.
  */
  const usedChoiceTracks = useRef<Set<string>>(new Set());
  // (each choice's track picked as the scene starts, so both can be recorded ahead: only the one played counts as used)
  const choiceTracks = useRef<{ scene: any; ids: Record<string, string> } | undefined>(undefined);
  const pickChoiceTracks = scene => {
    if (choiceTracks.current && choiceTracks.current.scene === scene) return choiceTracks.current.ids;
    const pick = (choice: string) => {
      const all = CHOICE_TRACKS[choice];
      const left = all.filter(id => !usedChoiceTracks.current.has(id));
      const pool = left.length ? left : all; // (more choices than tracks: they come round again)
      return pool[Math.floor(Math.random() * pool.length)];
    };
    choiceTracks.current = { scene, ids: { recruit: pick("recruit"), terminate: pick("terminate") } };
    return choiceTracks.current.ids;
  };
  const getChoiceTrack = (scene, choice: string) => {
    const id = pickChoiceTracks(scene)[choice == "recruit" ? "recruit" : "terminate"];
    usedChoiceTracks.current.add(id);
    return id;
  };
  // who is recruited this playthrough (Jamie: React state, not saved). The dev panel switches each on or off.
  const [recruitedAvatars, setRecruitedAvatars] = useState<Array<string>>([]);
  const toggleRecruited = avatar => setRecruitedAvatars(list => list.includes(avatar) ? list.filter(id => id != avatar) : [...list, avatar]);
  // the bystanders terminated this playthrough (their battlegrounds offer sparring), and the health won sparring
  const [terminatedAvatars, setTerminatedAvatars] = useState<Array<string>>([]);
  const [trainingPoints, setTrainingPoints] = useState({ player: 0, teammate: 0 }); // health won sparring, each their own (F7)
  const [sparredLevelIds, setSparredLevelIds] = useState<Array<string>>([]); // the battlegrounds sparred in (F5)
  const trainingOutcome = useRef(undefined); // a training fight just won: the battleground, back from it, speaks of it
  const pendingRewardText = useRef(undefined); // its card: shown once back in the battleground
  const [isSwirling, setIsSwirling] = useState(false); // the Peninsula's first fight swirls away into the Street (A2)
  const isHealthRewardDue = useRef(false); // won sparring: the next match (the walk, after) shows it
  // 'power': a power won (its element): shown as its card, with its tile, as Terminate's is (Jamie, playtest 18)
  const [rewardNotice, setRewardNotice] = useState<{ key: number; text: string; power?: string } | undefined>(undefined);
  const rewardText = useRef(undefined); // the reward's title, due once the walk's opening shot is over
  const [sparringTweak, setSparringTweak] = useState({ ...SPARRING }); // the dev panel's copy of SPARRING, to show its values
  // every recruit in every fight, and walking with the team. NOTE (Jamie, 2026-11-24): "Recruit Calls" is deprecated and
  // removed: the round call buttons under the monitor (RecruitCalls.jsx) that brought recruits in one at a time on keys 7 to
  // 9, shown only with this dev toggle ("Recruits auto-summoned") off. Recruits now always come in on their own
  // (GameManager's autoRecruits and callRecruit); 7 to 9 are free (the player's Kaiju's powers at the end)
  const isAutoRecruits = true;
  // dev toggles (Jamie, playtest 18), on for now: the player down, they play on as the next of the team; a recruit who dies
  // in a fight is gone for good (no HUD, not in the next fight)
  const [isTakeOverOnDeath, setIsTakeOverOnDeath] = useState(true);
  const [isPermadeath, setIsPermadeath] = useState(true);
  // dev (Jamie, playtest 19, to pick one): the marker on the one the player plays as
  const [controlMarker, setControlMarker] = useState("outline"); // the outline by default (Jamie, playtest 22)
  const [fallenRecruits, setFallenRecruits] = useState<Array<string>>([]);
  const [isTrainedNpcs, setIsTrainedNpcs] = useState(false); // off by default (Jamie, 2026-11-06). NPCs play by the trained model in public/models in fights with no Kaiju; against a Kaiju they hand back to the rules
  const [isShakyCam, setIsShakyCamShown] = useState(CAMERA.isShaky); // (dev: the desk-cam bob, Utils/camera)
  const [isDevHidden, setIsDevHidden] = useState(getIsTouchLayout() || IS_MEMORIAL_PREVIEW || IS_NOTICE_VIEW); // (on touch, tucked away from the start: Jamie, 2026-11-28) // the dev tools tucked away, to see the game as it will ship
  const [npcAggression, setNpcAggression] = useState(DEFAULT_AGGRESSION); // the trained NPCs', 0 careful to 1 reckless
  // the ghost boss's ring, tuned in the dev panel: its size, and the ghosts in each phase's ring (the next ring uses them)
  const [ghostRadiusRows, setGhostRadiusRows] = useState(GHOST_BOSS.ringRadiusRows);
  const [ghostRings, setGhostRings] = useState(GHOST_BOSS.rings.join(', '));
  // the Aquarium's flood, tuned in the dev panel (the next flood uses them)
  const [floodSeconds, setFloodSeconds] = useState(AQUARIUM_FLOOD.floodMs / 1000);
  const [floodStyle, setFloodStyle] = useState(AQUARIUM_FLOOD.flowStyle);
  // the final battle's giant: how fast it marches (the map's size is GIANT_KAIJU.mapScale, set when the game loads)
  const [giantMarch, setGiantMarch] = useState(GIANT_KAIJU.marchRowsPerSecond);
  const npcAggressionRef = useRef(npcAggression);
  npcAggressionRef.current = npcAggression;
  const [isMonitorAlways, setIsMonitorAlways] = useState(true); // a playtest: the TV never opens up, and wide shots play inside it
  const [isAdjustingWindow, setIsAdjustingWindow] = useState(false);
  const [playWindow, setPlayWindow] = useState(() => loadPlayWindow()); // the saved shape, in production too
  const updatePlayWindow = next => {
    setPlayWindow(next);
    savePlayWindow(next);
  };
  const [isEditingTiles, setIsEditingTiles] = useState(false);
  const [matchCount, setMatchCount] = useState(0); // the board starts fresh with each match
  const [pickedAbilities, setPickedAbilities] = useState([]);
  const [isPlayingGame, setIsPlayingGame] = useState(false);
  // where a report (or an automatic crash report) says it was sent from: the level, once a game is on; the avatar select
  // before it. (Not while the landing shows over the game: the landing says so itself, MainMenu. Live-site playtest 11)
  useEffect(() => {
    if (isPlayingGame) setReportContext({ scene: levelId, section: campaignIndex == null ? 'single level' : (CAMPAIGN_SECTIONS[campaignIndex] || {} as any).label });
    else if (isChoosingAvatar) setReportContext({ scene: 'avatar select', section: undefined });
  }, [levelId, campaignIndex, isPlayingGame, isChoosingAvatar]);
  /*
    Both tracks' recordings loaded and decoded while the talk before the choice is up (Jamie, 2026-12-10, U10: the
    choice's music slowed with the screen; Utils/musicRecordings.json). A track not ready in time plays live, as before.
  */
  useEffect(() => {
    if (!recruitScene || !isPlayingGame) return;
    const ids = pickChoiceTracks(recruitScene);
    let isGone = false;
    const timer = setTimeout(async () => {
      for (const id of [ids.recruit, ids.terminate]) {
        if (isGone) return;
        await loadRecordedMusic(id);
      }
    }, 800);
    return () => { isGone = true; clearTimeout(timer); };
  }, [recruitScene, isPlayingGame]);
  // the picker: the monitor stays in the middle while its things fade in, then eases aside as the mini-monitor flies in
  const [isPickerAside, setIsPickerAside] = useState(false);
  // into the game: the monitor's screen goes to black, and the new scene comes up from it
  const [screenFade, setScreenFade] = useState<'out' | 'in' | undefined>(undefined);
  const [hoveredAvatar, setHoveredAvatar] = useState<string | undefined>(undefined);
  const [handOverAvatar, setHandOverAvatar] = useState<string | undefined>(undefined);
  // a scene come up on the monitor's own screen doesn't fade the whole page too (it'd black out the casing): the scenes
  // first shown in the screen fade's moments are left without it, for good
  const sceneFadeSkips = useRef({ until: 0, keys: new Set<string>(), seen: new Set<string>() });
  const getIsSceneFadeSkipped = (key: string) => {
    const skips = sceneFadeSkips.current;
    if (!skips.seen.has(key)) {
      skips.seen.add(key);
      if (Date.now() < skips.until) skips.keys.add(key);
    }
    return skips.keys.has(key);
  };
  // the console's coming (Jamie): the monitor eases aside for it, from the avatar select on
  const [isConsoleIn, setIsConsoleIn] = useState(false);
  // the monitor's first boot (logo, the game's load, its start screen): the side units wait for it (Jamie, playtest 29)
  const [isBooted, setIsBooted] = useState(getHasBooted());
  // Multiplayer (Jamie, 2026-11-19): the link to the other player, once the lobby's joined them ({ link, messages })
  const [multiplayer, setMultiplayer] = useState<any>(undefined);
  // the match's side of it: each player's pick once they press Play, the match's config once started, and the mirror
  const mp = useRef<any>({ sender: new MirrorSender(), link: undefined, self: undefined, other: undefined, config: undefined, isStarted: false, round: 0, color: undefined, isAgainSelf: false, isAgainOther: false });
  const [isMultiplayerVat, setIsMultiplayerVat] = useState(false); // (each player's color, after the picker: Jamie)
  // (its Play on the console beside the picker's, in place: Jamie, mp playtest 2)
  const vatActions = useRef<any>(undefined);
  const [isVatBusy, setIsVatBusy] = useState(false);
  // the host's match setup (the match type, the battleground, the teams' size), sent to the guest
  const [multiplayerSetup, setMultiplayerSetup] = useState<any>(undefined);
  const [multiplayerProgress, setMultiplayerProgress] = useState<any>({}); // (the guest's checklist of the host's choices)
  const [isMultiplayerWaiting, setIsMultiplayerWaiting] = useState(false); // (ready, the other not yet: on the monitor)
  const [isBuffering, setIsBuffering] = useState(false); // (the other quiet a while: "Buffering...")
  const [multiplayerLostText, setMultiplayerLostText] = useState<string | undefined>(undefined); // (gone before the match: on the monitor)
  const [isCoopAvatarWaiting, setIsCoopAvatarWaiting] = useState(true); // (co-op's guest: till the host has picked theirs)
  const [isCoopHostBusy, setIsCoopHostBusy] = useState(false); // (co-op's guest: between fights, the host in the campaign's calls and pages)
  const [coopChecks, setCoopChecks] = useState<any>(undefined); // (co-op: who's pressed Enter on the line up)
  const [coopVote, setCoopVote] = useState<any>(undefined); // (co-op: Recruit or Terminate, each one's pick: the host's to run)
  const [coopWait, setCoopWait] = useState<any>(undefined); // (co-op's walking: who's waiting where for the other)
  const [voteNow, setVoteNow] = useState(Date.now());
  const isCoopMatch = () => !!mp.current.config && mp.current.config.mode == 'coop' && mp.current.isStarted;
  // the host: the vote opens with the choice, closes on both picks or the time, and the choice is made as ever
  const shareVote = vote => { mp.current.vote = vote; setCoopVote(vote); if (mp.current.link) mp.current.link.send({ t: 'voteState', vote }); };
  const closeCoopVote = () => {
    const vote = mp.current.vote;
    if (!vote || vote.result) return;
    const { choice, isFlip } = resolveCoopVote(vote.host, vote.guest, Math.random());
    shareVote({ ...vote, result: choice, isFlip });
    setTimeout(() => handleChooseRecruit(choice), COOP_VOTE.revealMs);
  };
  const castCoopVote = (who, choice) => {
    const vote = mp.current.vote;
    if (!vote || vote.result || vote[who]) return;
    const next = { ...vote, [who]: choice };
    shareVote(next);
    if (next.host && next.guest) closeCoopVote();
  };
  const chooseRecruitShared = choice => {
    if (!isCoopMatch()) return handleChooseRecruit(choice);
    if (mp.current.link.role == 'guest') { mp.current.link.send({ t: 'vote', choice }); setCoopVote(vote => vote && !vote.guest ? { ...vote, guest: choice } : vote); return; }
    castCoopVote('host', choice);
  };
  const isMultiplayerSetupOpen = !!multiplayer && !multiplayerSetup; // (nothing else on the monitor, nor beside it, till it's set up: Jamie)
  const chooseMultiplayerSetup = chosen => {
    const setup = { ...chosen, isHazmat: getUnlocks().includes('hazmat'), openSkills: getOpenSkills() }; // (the Hazmat Worker on both sides if the host has them: Jamie; the host's open powers, co-op's guest's too)
    mp.current.setup = setup;
    setMultiplayerSetup(setup);
    if (mp.current.link) mp.current.link.send({ t: 'setup', setup });
  };
  useEffect(() => {
    // (and not while multiplayer's setup is up: the monitor eases aside only as the side units come. Jamie, mp playtest 2)
    if (!isMonitorOn || isConsoleIn || isPlayingGame || !isBooted || (!!multiplayer && !multiplayerSetup)) return;
    const aside = setTimeout(() => setIsConsoleIn(true), MINI_TIMING.consoleDelayMs);
    return () => clearTimeout(aside);
  }, [isMonitorOn, isPlayingGame, isBooted, multiplayer, multiplayerSetup]); // (isBooted too: the boot's end never eased the monitor aside. Jamie, playtest 29)
  // the side monitor and the console: switched off (Back from the avatar select), flying off (Play!: Jamie)
  const [isSideOff, setIsSideOff] = useState(false);
  const [isFlyingOff, setIsFlyingOff] = useState(false);
  useEffect(() => {
    setIsSideOff(false);
    setIsFlyingOff(false);
  }, [isPlayingGame, isMonitorOn]);
  /*
    Leave (and Back from the avatar select), Jamie: the view starts pulling back from the monitor with its picture still
    on, the screen clicks off as an old TV does, then the way back to the landing carries on from there (ZoomThrough).
  */
  const [pullOrigin, setPullOrigin] = useState<string | undefined>(undefined);
  const [isQuittingToStart, setIsQuittingToStart] = useState(false); // (Quit to the start screen under way: Jamie, playtest 49)
  const leaveByZoom = () => {
    if (!handleZoomHome) {
      handleClickHome();
      return;
    }
    if (pullOrigin) return;
    // every side element goes as the zoom back starts (Jamie, playtest 26): HUDs, dialogue panel, side monitor, console
    setIsSideLeaving(true);
    setIsFlyingOff(true);
    // (a complete refresh for the next time in: the monitor boots to its start screen again, nothing chosen kept; the
    // unlocks stay. Jamie, 2026-11-25: back in, it went straight to the avatar select)
    resetBoot();
    ROOM_HANDOFF.isFrozen = true;
    // (no pull back on the live monitor (Jamie, 2026-11-25: it looked off): it switches off where it stands, then the room's
    // picture, its own monitor in it, takes over for the zoom back: ZoomThrough)
    setPullOrigin("50% 50%");
    setIsMonitorOn(false);
    setTimeout(() => {
      const room = document.querySelector("[data-room-box]");
      if (room) {
        const view = room.getBoundingClientRect();
        ZOOM_BACK.fromView = { left: view.left, top: view.top, width: view.width };
      }
      ROOM_HANDOFF.isFrozen = false;
      handleZoomHome();
    }, CRT.offMs + MONITOR_SHIFT.deadBeatMs);
  };
  const pullStyle = undefined;
  /*
    Quit in a game (Jamie, 2026-11-25), anywhere past the start screen (the avatar select and picker too): the monitor
    switches off, and comes back on to its start screen (PLAY), the game begun afresh (Home remounts it: nothing chosen
    kept, the unlocks stay). Quit on the start screen itself goes back to the landing (leaveByZoom).
  */
  const quitToStart = (startAt = "start", isMultiplayerUnveil = false) => {
    if (pullOrigin) return;
    setIsQuittingToStart(true);
    setPullOrigin("50% 50%"); // (once)
    setIsSideLeaving(true);
    setIsFlyingOff(true);
    setIsMonitorOn(false);
    setTimeout(() => {
      resetBoot();
      QUIT_RESTART.startAt = startAt;
      QUIT_RESTART.isMultiplayerUnveil = isMultiplayerUnveil;
      QUIT_RESTART.isInPlace = true;
      handleQuitToStart();
    }, CRT.offMs + MONITOR_SHIFT.endDeadMs);
  };
  // the tamagotchi waits while the Controls card is up
  useEffect(() => holdTamagotchi(isShowingControls), [isShowingControls]);
  // where the picker came from, for its Back (Jamie): the avatar select, back there; else home
  const [pickerFrom, setPickerFrom] = useState<'avatar' | 'home'>('home');
  useEffect(() => {
    if (isChoosingAvatar || isPlayingGame) {
      setIsPickerAside(false);
      return;
    }
    const aside = setTimeout(() => setIsPickerAside(true), MINI_TIMING.flyDelayMs);
    return () => clearTimeout(aside);
  }, [isChoosingAvatar, isPlayingGame]);
  useEffect(() => { if (isPlayingGame) setIsSkippingPicker(false); }, [isPlayingGame]);
  const [radioLines, setRadioLines] = useState(undefined);
  /*
    The radio call's alarm with the radar's red light, until the call's done (Jamie, playtest 47: newlocknew's glassy
    alert, punched up, its beeps on the siren light's flashes; it starts with the light, so they keep time). The sonar
    and the fire siren are gone from the call (they didn't work, Jamie), and the siren from the fights too.
  */
  useEffect(() => {
    if (!radioLines || !isRadioAlarm) return;
    // (the siren picked at /sounds, Jamie, 2026-12-04: the ah-woo-gah horn unless another is; its volume edit)
    const choice = (SOUND_REVIEW as any)["radio-alert"] || {};
    const sirenId = choice.clip || DEFAULT_SIREN;
    return startSampleLoop(sirenId, { gain: 0.7, volume: (choice.edits && choice.edits[sirenId] && choice.edits[sirenId].volume) || 0 });
  }, [isRadioAlarm, !!radioLines]);
  const [matchEnd, setMatchEnd] = useState(undefined); // the title over the board once a match is decided
  // (on a phone or tablet, an end with only Continue: a tap anywhere goes on, once the title's had a moment, so a tap meant
  // for the fight doesn't skip it. "Tap to continue" on its button. Jamie, 2026-12-09, T13)
  // (timed from when the end first comes up: not restarted each time its object is replaced)
  const endTapArmsAt = useRef(Infinity);
  const endTapUsed = useRef(false);
  const isMatchEnded = !!matchEnd;
  useEffect(() => {
    endTapUsed.current = false;
    endTapArmsAt.current = isMatchEnded ? Date.now() + END_TAP_ARM_MS : Infinity;
  }, [isMatchEnded]);
  const [recruitChoice, setRecruitChoice] = useState(undefined);
  /*
    The Recruit or Terminate choice made (Jamie, 2026-12-10, U10): the board has no tile statuses and no one moves, so it
    isn't redrawn on every game tick till the scene goes (the word, the cards and the fade are their own). Not in
    multiplayer, whose screens keep in step.
  */
  const isChoiceStill = useRef(false);
  const isChosen = useRef(false); // (set at the click itself: handleChooseRecruit)
  useEffect(() => { if (!recruitScene) isChosen.current = false; }, [recruitScene]);
  const [leavingFor, setLeavingFor] = useState(undefined); // the Lab screen the scene is sliding away for
  const [isSlidingBack, setIsSlidingBack] = useState(false); // coming back from it: the slide in reverse
  const [isResumingRadio, setIsResumingRadio] = useState(false);
  const [isRadioPaused, setIsRadioPaused] = useState(false); // the radar call paused from the bezel (Jamie, playtest 23)
  useEffect(() => setIsRadioPaused(false), [radioLines]);
  /*
    A phone or tablet held upright: the "turn sideways" card covers the game, so the game stands still under it (Jamie,
    playthroughs 2026-12-10, U5): the game's clock holds (fights, walks, cutscenes) and a radio call pauses; both go on
    as it's turned back. (Multiplayer never pauses: Jamie.)
  */
  const isRotateHeld = useRef(false);
  isRotateHeld.current = device.isTouch && device.isPortrait && !multiplayer;
  isChoiceStill.current = !!recruitScene && (!!recruitChoice || isChosen.current) && !multiplayer && !isCoopMatch();
  const isRadioRotatePaused = useRef(false);
  useEffect(() => {
    if (!radioLines) return;
    if (isRotateHeld.current && !isRadioPaused) {
      setIsRadioPaused(true);
      isRadioRotatePaused.current = true;
    } else if (!isRotateHeld.current && isRadioRotatePaused.current) {
      setIsRadioPaused(false);
      isRadioRotatePaused.current = false;
    }
  }, [device.isPortrait, device.isTouch, radioLines]);
  const isOnLabDetour = useRef(false); // the Lab, or a battleground visited again, off a map walk
  const detourSpot = useRef(undefined); // where that site is on the map: the walk carries on from beside it
  const [labScreen, setLabScreen] = useState(undefined); // 'colors'
  // the Lab's window traffic held while a Lab screen covers it (Jamie, mobile playtest 4, M54)
  useEffect(() => {
    setTrafficHeld(!!labScreen);
    return () => setTrafficHeld(false);
  }, [labScreen]);
  const [labCover, setLabCover] = useState(undefined); // 'in' or 'out': the Lab screen's fade from or to black
  const [fadeCards, setFadeCards] = useState(undefined); // the screen is fading to black, and these are the unlocks shown on it
  const [isFadingOut, setIsFadingOut] = useState(false);
  // leaving the scene (or the game, by Leave): the HUDs and the dialogue panel go
  const [isSideLeaving, setIsSideLeaving] = useState(false);
  const hudsShowingRef = useRef(false);
  const [isWiping, setIsWiping] = useState(false);
  const isLeavingScene = useRef(false);

  /*
    The music (Jamie, 2026-11-26; Utils/music.js): the title theme on the monitor's start screen and the multiplayer
    setup, its calm take on the avatar select, the picker and the vat; in a level, what the scene calls for (musicCue.js);
    the credits' medley at the end. A won or lost match's title: the music fades for its sting. Turned down under words.
  */
  // a new objective: two notes up (Jamie, 2026-11-26)
  // (on a walking scene, only the walking Peninsula's and the Lab's: a visit to a battleground has none. Jamie, mobile
  // playtest 7, M100: one showed on the walking Rooftop, before Ghost Girl's training)
  const isObjectiveNoticed = !level.isWalkingLevel || !!level.isMapWalk || /^lab/i.test(level.id);
  useEffect(() => { if (objectiveCount > 0 && objectiveText && isObjectiveNoticed) playSfx("objective"); }, [objectiveCount]);
  // a radio call: the squelch and static under it
  useEffect(() => { if (radioLines && radioLines.length) playSfx("radio-static", { gain: 0.7 }); }, [radioLines]);
  const DIALOGUE_DUCK_LEVEL = 0.75; // (the music's level under dialogue: 1 full; was 0.35)
  const isMusicDucked = !!isTalking || !!isDialogueWaiting || !!radioLines || !!speech;
  // the scene each sound's volume is set for (the Sound (dev) panel: Utils/soundVolumes.js): the level, or the start
  // screen, or the menus (the avatar select, the picker, the vat)
  useEffect(() => {
    setSoundScene(isPlayingGame ? String(level.id) : !isBooted || isMultiplayerSetupOpen ? "start" : "menu");
  }, [isPlayingGame, isBooted, isMultiplayerSetupOpen, level.id]);
  // (Jamie, 2026-11-27: the avatar select starts with no music, for the lights and the tanks coming up; the Sleazy
  // Agent's theme starts as he shows on the side screen, and plays on through the picker and the vat)
  const [isAgentShown, setIsAgentShown] = useState(false);
  useEffect(() => { const off = onAgentShown(() => setIsAgentShown(true)); return () => { off(); }; }, []);
  useEffect(() => {
    if (!isPlayingGame) {
      if (!isMonitorOn && !isBooted) return; // (dead, on the way in: the landing's title plays on)
      if (!isBooted || isMultiplayerSetupOpen) playMusic("title");
      else if (isChoosingAvatar && !isAgentShown) stopMusic(1.2);
      else if (isLabPicker) playMusic("lab"); // (the picker from the Lab's tanks: the walking Lab's music, Jamie, playtest 42)
      else playMusic("agent");
      return;
    }
    if (matchEnd && matchEnd.isFinale) return playMusic("credits");
    // the radar's call (Jamie, playtest 42): quiet, then with its red light the Kaiju fight's music fades in, on into the fight
    // (no alarm: the map's tune for dancing, not silence. Jamie, playtest 46)
    if (radioLines) return isRadioAlarm ? playMusic("kaijuFight", { fadeSeconds: 3 }) : playMusic("radar", { fadeSeconds: 1.5 });
    // (the recruit choice made: RECRUITED or TERMINATED gets its own music, under the word and the unlock cards. Jamie,
    // mobile playtest 3, M48; Jamie's picks of the 11-second takes, 2026-12-06, M59: Recruited 3, circuits coming together,
    // and Terminated 5, drum and bass, each played once through, as long as the screen)
    // (iPad playtest 1, I9: a random one of Jamie's picks for each choice, not heard twice in a playthrough: getChoiceTrack)
    if (recruitScene && recruitChoice) return playMusic(getChoiceTrack(recruitScene, recruitChoice), { fadeSeconds: 0.4 });
    // (Jamie, playtest 42: a fight's music plays on under its win and its retry screen, every fight's)
    if (!musicId) return stopMusic(1.5);
    playMusic(musicId, { isLight: musicLight, intensity: musicIntensity });
    setMusicIntensity(musicIntensity);
  }, [isPlayingGame, isMonitorOn, isBooted, isMultiplayerSetupOpen, matchEnd, musicId, musicLight, musicIntensity, isChoosingAvatar, isAgentShown, !!radioLines, isRadioAlarm, isLabPicker, !!recruitScene, recruitChoice]);
  useEffect(() => {
    if (!isMusicDucked) return;
    // (Jamie, playtest 42: only a little under words: the talk blips are just "...", the music matters more)
    setMusicDuck(true, DIALOGUE_DUCK_LEVEL);
    return () => setMusicDuck(false);
  }, [isMusicDucked]);
  /*
    The loops under a scene (Jamie, 2026-11-26; Utils/ambience.js): the level's own, and the tiles' fire, water,
    electricity and ghosts, louder the more tiles have them. The Subway and the Sewers ring: the sound effects echo there.
  */
  useEffect(() => {
    if (!isPlayingGame || matchEnd) {
      stopAmbience();
      return;
    }
    const baseId = String(level.id).replace(/^(visit|train|spar)-/, "");
    setSfxRoom(baseId == "rapidTransit" ? "subway" : baseId.startsWith("sewer") ? "sewer" : undefined);
    const AMBIENCE_TICK_MS = 120;
    const timer = setInterval(() => {
      const gm = gameManager.current;
      if (!gm || gm.isPaused) return setAmbience({});
      const counts: Record<string, number> = {};
      (gm.gameBoardManager.tiles || []).forEach(column => column.forEach(tile => {
        const status = tile && tile.getAppliedStatus();
        if (status) counts[status] = (counts[status] || 0) + 1;
      }));
      const share = (...statuses: Array<string>) => 0.8 * Math.min(1, statuses.reduce((sum, status) => sum + (counts[status] || 0), 0) / 25);
      const phases = new Set(gm.getActivePhases());
      const isLab = ["lab", "labIntro", "labBeforeTrap", "labTrap"].includes(baseId);
      setAmbience({
        fire: share("isOnFire", "isOnKaijuFire"),
        water: share("isWet"),
        electric: share("isElectrified"),
        ghost: share("isGhosted", "isPhaseGhost", "isSeaGhost"),
        city: level.kaijuEntry || level.isMapWalk || level.finalTurn || baseId == "peninsula" ? 0.7 : baseId == "rooftop" ? 0.35 : 0, // (the Rooftop: the city far below)
        traffic: baseId == "street" ? 0.8 : 0,
        wind: 0, // (the Rooftop's wind, a white-noise hiss: gone. Jamie, mobile playtest 4, M50: "remove the white noise from the rooftop level")
        aquarium: baseId == "aquarium" || baseId == "floodedAquarium" ? 0.7 : 0,
        machinery: isLab ? 0.6 : 0,
        vat: isLab ? 0.35 : 0,
        drips: baseId.startsWith("sewer") ? 0.8 : 0,
        doorGlow: phases.has("glow") ? 0.6 : 0
      });
    }, AMBIENCE_TICK_MS);
    return () => {
      clearInterval(timer);
      stopAmbience();
      setSfxRoom(undefined);
    };
  }, [isPlayingGame, matchEnd, level.id]);

  const endMatch = () => {
    // (co-op's host: the guest's fight ends with it; they wait on the next)
    if (mp.current.link && mp.current.link.role == 'host' && mp.current.config && mp.current.config.mode == 'coop' && gameManager.current) mp.current.link.send({ t: 'coopEnd' });
    if (gameLoop.current) gameLoop.current.stop();
    gameLoop.current = null;
    gameManager.current = null;
    isLeavingScene.current = false;
    setIsFadingOut(false);
    setIsSideLeaving(false);
    setIsWiping(false);
  };

  // the next scene only ever comes up out of a black screen
  // (and everything beside the monitor goes first: the HUDs fly off, the dialogue panel comes apart, and the scene waits
  // for them. Jamie, playtest 26: after every battle)
  const fadeOutThen = callback => {
    if (isLeavingScene.current) return;
    isLeavingScene.current = true;
    setIsFadingOut(true);
    const isAsideUp = hudsShowingRef.current;
    setIsSideLeaving(true);
    setTimeout(callback, isAsideUp ? Math.max(SCENE_FADE.outMs, SIDE_EXIT_MS) : SCENE_FADE.outMs);
  };


  // the game stops when the player leaves the page
  useEffect(() => endMatch, []);

  // a clicked button lets go of the focus, so Enter or Space can't press it again in the middle of play
  useEffect(() => {
    const letGo = (event: MouseEvent) => {
      // (not a field to type in: the join code's lost its focus on the first key. Jamie, mp playtest 3)
      const button = (event.target as HTMLElement).closest("button, select, input");
      const isTyping = !!button && button.tagName == "INPUT" && ["text", "search", "number"].includes((button as HTMLInputElement).type);
      // (nor a select on a touch screen: its picker opens on the focus, and closed at once. Jamie, mobile playtest 1)
      const isTouchSelect = !!button && button.tagName == "SELECT" && getIsTouchLayout();
      if (button && !isTyping && !isTouchSelect) setTimeout(() => (button as HTMLElement).blur(), 0);
    };
    document.addEventListener("click", letGo, true);
    return () => document.removeEventListener("click", letGo, true);
  }, []);

  // 'isSolo': without the teammate, whatever the settings (a recruit's training, one on one)
  // 'multiplayerSetup': { config, role } (multiplayerMatch.ts): no recruits, no take-over; the guest's match isn't run
  const startMatch = (matchLevel = level, hasArrival = false, killsToWin = undefined, { returnSpot = undefined, isRetry = false, isSolo = false, multiplayerSetup = undefined as any } = {}) => {
    // (a map walk: its sites as things stand now, Jamie, playtest 42)
    if (matchLevel && matchLevel.isMapWalk && !multiplayerSetup) {
      // (the ones won with nothing left to do there are shown too, dark: Jamie, playtest 46)
      const open = getOpenBattlegrounds();
      updateMapWalkSites(getWonBattlegrounds(), getWonBattlegrounds().filter(levelId => !open.includes(levelId)));
      matchLevel = LEVELS[matchLevel.id] || matchLevel;
    }
    settingsManager.updatePlayerAvatar(selectedAvatar);
    settingsManager.setTeammateAvatar(selectedTeammate);
    settingsManager.setDifficulty(selectedDifficulty);
    settingsManager.setIsTeammate(isTeammate && !isSolo);
    if (multiplayerSetup) {
      // (piece 0 is the host's in both browsers)
      settingsManager.updatePlayerAvatar(multiplayerSetup.config.host.avatar);
      settingsManager.setSortedPlayerChosenAbilityElementsString(multiplayerSetup.config.host.powers);
      settingsManager.setIsTeammate(false);
    }

    setIsDialogueLog(isMonitorAlways); // in the monitor, conversations go to the log beside it
    // (co-op: the host's campaign fight, the guest's built from the host's own arguments, 'coopMatch')
    const coopConfig = !multiplayerSetup && mp.current.config && mp.current.config.mode == 'coop' && mp.current.link && mp.current.link.role == 'host' ? mp.current.config : undefined;
    const isCoopGuest = !!multiplayerSetup && !!multiplayerSetup.coop;
    if (isCoopGuest) {
      const { settings } = multiplayerSetup;
      settingsManager.updatePlayerAvatar(settings.playerAvatar);
      settingsManager.setTeammateAvatar(settings.teammateAvatar);
      settingsManager.setSortedPlayerChosenAbilityElementsString(settings.powers);
      settingsManager.setIsTeammate(settings.isTeammate);
      settingsManager.setDifficulty(settings.difficulty);
    } else if (coopConfig) {
      settingsManager.setTeammateAvatar(coopConfig.guest.avatar);
      settingsManager.setIsTeammate(!isSolo);
    }
    // (the dev shortcut into the last fight as a Kaiju: 0 to 4 recruits, a new draw each match. Jamie, 2026-12-14)
    // (and /game?section=final's story final battle: a new draw each time too, not this browser's saved ones. Jamie, 2026-12-14)
    const drawnRecruits = matchLevel.finalTurn && (matchLevel.finalTurn.isDevFight || startingSectionIndex !== null) ? getKaijuFightRecruits() : undefined;
    const gmArgs = isCoopGuest ? multiplayerSetup.gmArgs : { hasArrival, killsToWin, returnSpot, isRetry, autoRecruits: drawnRecruits || (isAutoRecruits && !multiplayerSetup ? getCallableRecruits() : []), recruits: drawnRecruits || (multiplayerSetup ? [] : getCallableRecruits()), carriedObjective: lastObjective.current, terminated: terminatedAvatars, fallen: isPermadeath ? fallenRecruits : [], trainingPoints, healthReward: isHealthRewardDue.current, trainingOutcome: trainingOutcome.current, sparredHere: sparredLevelIds.includes(matchLevel.id), isRevisit: matchLevel.id == 'labIntro' && labVisits.current > 0 && !returnSpot, isTakeOverOnDeath };
    const gm = new GameManager({ level: matchLevel, settingsManager, ...gmArgs });
    // (the controls card in the scenes: desktop only, and not in multiplayer, which never holds. Jamie, 2026-12-13)
    gm.isControlsCardShown = !device.isTouch && !multiplayerSetup && !coopConfig && !multiplayer;
    if (matchLevel.id == 'labIntro' && !returnSpot) labVisits.current += 1;
    isHealthRewardDue.current = false;
    trainingOutcome.current = undefined;
    rewardText.current = pendingRewardText.current;
    pendingRewardText.current = undefined;
    gm.initGame();
    if (matchLevel.id == 'labIntro' && hasHeardLabTalk.current) gm.setPhase(LAB_TALK_HEARD_PHASE, true);
    if (isCoopGuest) setUpCoop(gm, multiplayerSetup.config, 'guest');
    else if (multiplayerSetup) setUpMultiplayerMatch(gm, multiplayerSetup.config, multiplayerSetup.role);
    if (coopConfig) {
      setUpCoop(gm, coopConfig, 'host');
      mp.current.sender.reset();
      mp.current.uiSent = undefined;
      const coopMatch = { t: 'coopMatch', levelId: matchLevel.id, gmArgs: JSON.parse(JSON.stringify(gmArgs)), settings: { playerAvatar: settingsManager.getPlayerAvatar(), teammateAvatar: coopConfig.guest.avatar, powers: settingsManager.getSortedPlayerChosenAbilityElementsString(), isTeammate: settingsManager.getIsTeammate(), difficulty: selectedDifficulty } };
      mp.current.lastCoopMatch = coopMatch;
      // (the host off to the Lab alone, the guest still on the map: the guest walks it on their own till they come too, or
      // the host comes back. Jamie's dynamic Lab)
      const isLabAlone = isOnLabDetour.current && matchLevel.id == 'labIntro' && !mp.current.isGuestInLab;
      mp.current.isHostAloneInLab = isLabAlone;
      if (isLabAlone) {
        hideCoopTeammate(gm);
        mp.current.link.send({ t: 'coopHostToLab' });
      } else {
        mp.current.isGuestInLab = false;
        mp.current.link.send(coopMatch);
      }
    }
    gameManager.current = gm;
    if (import.meta.env.DEV) (window as any).__kaijuGame = gm; // dev only: a handle for scripted browser checks
    resetGameUi();
    publishGameUi(gm.getUiState());

    const isGuestMatch = !!multiplayerSetup && multiplayerSetup.role == 'guest';
    gameLoop.current = new GameLoop({
      // (the guest's match isn't run: the host's changes come in instead, onMultiplayerMessage; only its ragdolls fall
      // here, each screen its own: the bodies were never made on the guest's. Jamie, mp playtest 2)
      steps: isGuestMatch ? [{ everyMs: GAME_TICK.pieceMs, run: () => {
              gm.stepRagdolls();
              // (the match decided: in close on the last to fall, as on the host: Jamie, mp playtest 4)
              if (gm.getGameResult() !== null && !(gm as any).isCoop) {
                if (!(gm as any).outcomeShot) (gm as any).startOutcomeShot();
                (gm as any).updateOutcomeShot();
              }
            } }] : [
        // (each timed for the frame meter, on a phone's playtest build: Utils/frameMeter)
        { everyMs: GAME_TICK.pieceMs, run: () => { const startMs = performance.now(); gm.stepPieces(); meterSteps(performance.now() - startMs); } },
        { everyMs: GAME_TICK.tileMs, run: () => { const startMs = performance.now(); gm.stepTiles(); meterSteps(performance.now() - startMs); } }
      ],
      maxCatchUpMs: () => (gm.level && gm.level.isBusyFight && getIsTouchLayout() ? GAME_TICK.busyCatchUpMs : GAME_TICK.maxCatchUpMs),
      isHeld: () => isRotateHeld.current,
      onAdvanced: () => {
        const uiStartMs = performance.now();
        try { onAdvancedWork(); } finally { meterUi(performance.now() - uiStartMs); }
      }
    });
    // (the frame meter: what was going on at a slow frame)
    startFrameMeter();
    setMeterContext(() => ({
      scene: gm.level.id,
      step: (gm as any).cutscene ? (gm as any).cutscene.index : "",
      extra: [gm.getPieces().filter((piece: any) => !piece.isDead && piece.isOnTiles).length + " on tiles", gm.getPieces().some((piece: any) => piece.isChaser) ? "chase" : ""].filter(Boolean).join(", ")
    }));
    function onAdvancedWork() {
      {
        // (the choice made: nothing on the board changes from here, so it isn't redrawn each tick: U10)
        if (!isChoiceStill.current) {
          gm.notifyBoard();
          publishGameUi(gm.getUiState());
        }
        // the host: what changed, to the guest
        if ((multiplayerSetup || coopConfig) && mp.current.link && !isGuestMatch) {
          // (co-op: the host's words, objectives and cutscene camera, for the guest's screen)
          if (coopConfig) {
            const checks = (gm as any).updateCoopDialogue ? (gm as any).updateCoopDialogue(Date.now()) : undefined;
            const checksJson = JSON.stringify(checks);
            if (checksJson != mp.current.checksSent) { mp.current.checksSent = checksJson; setCoopChecks(checks); mp.current.link.send({ t: 'checks', checks }); }
            const wait = (gm as any).getCoopWait ? (gm as any).getCoopWait() : undefined;
            const waitJson = JSON.stringify(wait);
            if (waitJson != mp.current.waitShown) { mp.current.waitShown = waitJson; setCoopWait(wait); }
            const ui = { ...gm.getUiState(), coopWait: wait, players: undefined, recruits: undefined, isPlayerDead: undefined, cameraShot: (gm as any).isCoop && ((gm as any).cutscene || (gm as any).recruitScene) ? gm.getCameraShot() : undefined };
            const json = JSON.stringify(ui);
            if (json != mp.current.uiSent) { mp.current.uiSent = json; mp.current.link.send({ t: 'ui', ui }); }
          }
          if ((gm as any).coopGuestToLab && !mp.current.isGuestInLab) {
            (gm as any).coopGuestToLab = false;
            mp.current.isGuestInLab = true;
            hideCoopTeammate(gm);
            mp.current.link.send({ t: 'coopGuestToLab' });
          }
          const turned = updateCoopTurnedKaiju(gm);
          if (turned !== undefined) mp.current.link.send({ t: 'control', index: turned });
          const controlled = updateGuestTakeOver(gm);
          if (controlled !== undefined) mp.current.link.send({ t: 'control', index: controlled });
          const changes = mp.current.sender.collect(gm);
          if (changes) mp.current.link.send({ t: 'tick', changes });
        }
      }
    }
    gameLoop.current.start();
    isLeavingScene.current = false;
    setIsFadingOut(false);
    setIsSideLeaving(false);
    if (matchLevel.id == 'labIntro') unlockTool('abilityEditor');
    setIsEditingTiles(false);
    setMatchCount(count => count + 1);
    setRadioLines(undefined);
    setMatchEnd(undefined);
    setRecruitChoice(undefined);
    setFadeCards(undefined);
  };

  // dev testing: changes level, and a match in progress restarts on it with the same powers
  const switchLevel = id => {
    setCampaignIndex(null);
    setLevelId(id);
    const url = new URL(window.location.href);
    url.searchParams.set('level', id);
    window.history.replaceState({}, "Kaiju City", url);
    if (gameManager.current) {
      endMatch();
      startMatch(LEVELS[id]);
    }
  };

  const setIsEditing = isEditing => {
    gameManager.current.setIsEditingTiles(isEditing);
    publishGameUi(gameManager.current.getUiState());
    setIsEditingTiles(isEditing);
  };

  const playSavedLevel = file => {
    applyLevelFile(file);
    endMatch();
    startMatch(LEVELS[file.id]);
  };

  const cycleLevel = step => {
    const ids = Object.keys(LEVELS);
    switchLevel(ids[(ids.indexOf(level.id) + step + ids.length) % ids.length]);
  };

  useEffect(() => {
    if (unlockMessage) playUnlockDing();
  }, [unlockMessage]);

  // a walking scene's hotspots: their number keys click them (Jamie). in the middle of a scene's talk (the Lab Agent's
  // welcome), the key cuts the talk short and goes to that option (Jamie, playtest 24): the numbers are the hotspots
  // showing now, so 2 is "What is this?" with the Agent there and his nervous answer not yet given, else the color vat
  const hotspotKeyCode = useRef(undefined); // that key's own release: not also a press of the log's Continue (1)
  useEffect(() => {
    if (!level.isWalkingLevel) return;
    const onKey = event => {
      const match = /^(Digit|Numpad)([1-9])$/.exec(event.code);
      if (!match || event.repeat || isCutscene || recruitScene || labScreen || isPaused) return;
      const hotspot = getActiveHotspots(level, activePhases)[Number(match[2]) - 1];
      if (!hotspot) return;
      if ((isTalking || isDialogueWaiting) && gameManager.current) gameManager.current.skipSceneTalks();
      event.preventDefault();
      hotspotKeyCode.current = event.code;
      openLabScreen(hotspot.action);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // a new objective: its title on the screen a while (Jamie: in the style of "Kaiju Terminated", in green)
  const [objectiveNotice, setObjectiveNotice] = useState<{ key: number; text: string } | undefined>(undefined);
  // the player down, they play on as an ally (dev option): its notice, in blue (Jamie, playtest 19)
  const [takeOverNotice, setTakeOverNotice] = useState<{ key: number; text: string; avatar?: string } | undefined>(undefined);
  useEffect(() => {
    if (!takeOverCount) return;
    setTakeOverNotice({ key: takeOverCount, text: takeOverText, avatar: takeOverAvatar });
  }, [takeOverCount]);
  usePausableNotice(takeOverNotice, setTakeOverNotice, OBJECTIVE_NOTICE_MS, isPaused);

  // whenever it differs from the one just before (Jamie, playtest 21: even one seen before, as the Rooftop's second
  // "Survive the Ghosts"); not the same one again on a new level (the carried "Go to the Lab")
  const lastNoticeText = useRef("");
  useEffect(() => {
    if (!objectiveCount || !objectiveText || !isObjectiveNoticed) return;
    if (objectiveText == lastNoticeText.current) return;
    lastNoticeText.current = objectiveText;
    setObjectiveNotice({ key: objectiveCount, text: objectiveText });
  }, [objectiveCount]);
  usePausableNotice(objectiveNotice, setObjectiveNotice, OBJECTIVE_NOTICE_MS, isPaused);
  // the ticker's objective: a new one only once its title in the middle of the screen has gone (Jamie, playtest 46);
  // the one before stays on it till then
  const [tickerText, setTickerText] = useState(objectiveText || "");
  useEffect(() => {
    if (objectiveNotice && objectiveNotice.text == objectiveText) return;
    setTickerText(objectiveText || "");
  }, [objectiveText, objectiveNotice]);
  // the objective before a detour (the walking Lab off a map walk): it carries over there
  const lastObjective = useRef(null);
  useEffect(() => {
    // a training fight is a detour too: after it, the objective from before it again (Jamie, playtest 18)
    if (!getIsDetourLevel(level.id) && !level.isTraining) lastObjective.current = objectiveText ? { text: objectiveText, isKaijuCount: isObjectiveKaijuCount } : null;
  }, [objectiveText, isObjectiveKaijuCount, level.id]);

  // a training's reward plays out back in the battleground (Jamie): the card at once, and the HUDs up while they glow
  const isRewarding = players.some(({ isRewardPulse }) => isRewardPulse);
  /*
    The player hit: the screen's edge flashes red a second (Jamie, iPad playtest 1, I13). Counted by the player's piece
    (hitCount); a new match's count starts again, and isn't a hit.
  */
  const playerHits = players.length ? players[0].hitCount || 0 : 0;
  /*
    Only a rise within one scene is a hit: the piece's count carries between levels, and a screen with no player
    (the ability picker) reads 0, so a scene's start isn't a hit (Jamie, touch playthroughs T10).
  */
  const hitScene = players.length ? `${matchCount} ${level.id}` : null;
  const lastHits = useRef({ hits: 0, scene: null });
  const [hitFlash, setHitFlash] = useState({ key: 0, isOn: false });
  useEffect(() => {
    const last = lastHits.current;
    if (hitScene && last.scene == hitScene && playerHits > last.hits) setHitFlash(({ key }) => ({ key: key + 1, isOn: true }));
    lastHits.current = { hits: playerHits, scene: hitScene };
  }, [playerHits, hitScene]);
  /*
    The edge is only drawn while it flashes: one left mounted replayed its flash whenever the game's view was drawn
    afresh (back from the Lab picker, into a fight after a radio call: Jamie, playthroughs 2026-12-10, U2).
  */
  useEffect(() => {
    if (!hitFlash.isOn) return;
    const timer = setTimeout(() => setHitFlash(({ key }) => ({ key, isOn: false })), HIT_FLASH_MS);
    return () => clearTimeout(timer);
  }, [hitFlash.key, hitFlash.isOn]);
  const hitFlashKey = hitFlash.isOn ? hitFlash.key : 0;
  useEffect(() => {
    if (!isPlayingGame || isCutscene || !rewardText.current) return;
    const { text, power } = rewardText.current;
    setRewardNotice({ key: Date.now(), text, power });
    playSfx("unlock-ding");
    rewardText.current = undefined;
  }, [isRewarding, isCutscene, matchCount, isPlayingGame]);
  // not cleared when the glow ends: the title always goes
  usePausableNotice(rewardNotice, setRewardNotice, rewardNotice && rewardNotice.power ? UNLOCK_CARD_MS : device.isTouch ? TOUCH_REWARD.ms : OBJECTIVE_NOTICE_MS, isPaused);

  // a new playthrough: nothing chosen in the last one carries over (Jamie): who was recruited or terminated, health won
  // times in the walking Lab this playthrough: after the first, the Agent doesn't greet the team again (Jamie, playtest 18)
  const labVisits = useRef(0);
  // the Agent's nervous answer: once a playthrough (Jamie, 2026-11-24)
  const hasHeardLabTalk = useRef(false);
  /*
    The save's campaign (saveGame.ts): as each section begins, the state it begins with, so Continue starts it again from
    there. 'campaignRef' keeps the latest of each value (a section can start from a callback set up renders ago).
  */
  const campaignRef = useRef<any>({});
  campaignRef.current = { selectedAvatar, selectedTeammate, pickedAbilities, recruitedAvatars, terminatedAvatars, fallenRecruits, trainingPoints, sparredLevelIds };
  const saveCampaignAt = index => {
    const now = campaignRef.current;
    let colors;
    try { colors = { ...(getAvatarColor(now.selectedAvatar) ? { [now.selectedAvatar]: getAvatarColor(now.selectedAvatar) } : {}), ...(getAvatarColor(now.selectedTeammate) ? { [now.selectedTeammate]: getAvatarColor(now.selectedTeammate) } : {}) }; } catch { colors = undefined; }
    saveCampaign({
      section: index, avatar: now.selectedAvatar, teammate: now.selectedTeammate,
      powers: now.pickedAbilities && now.pickedAbilities.length == 3 ? [...now.pickedAbilities] : undefined,
      recruited: now.recruitedAvatars, terminated: now.terminatedAvatars, fallen: now.fallenRecruits, trainingPoints: now.trainingPoints,
      sparred: now.sparredLevelIds, choices: getRecruitChoices(), colors, labVisits: labVisits.current, unlocks: getCampaignUnlocks()
    });
  };
  // the progress code (progressCodes.ts): on a blank screen of its own, then 'then' (the next section's call)
  const [progressCode, setProgressCode] = useState<string | undefined>(undefined);
  const lastCodeShown = useRef(0);
  const afterProgressCode = useRef<(() => void) | undefined>(undefined);
  const progressCodeTimer = useRef<any>(undefined);
  const endProgressCode = () => {
    clearTimeout(progressCodeTimer.current);
    setProgressCode(undefined);
    const then = afterProgressCode.current;
    afterProgressCode.current = undefined;
    if (then) then();
  };
  // (false if there's no code to show: go straight on)
  const showProgressCode = (count, then) => {
    const code = getProgressCode(count, { isHazmatFound: getUnlocks().includes('hazmat'), choices: getRecruitChoices() });
    if (!code) return false;
    afterProgressCode.current = then;
    setProgressCode(code);
    clearTimeout(progressCodeTimer.current);
    progressCodeTimer.current = setTimeout(endProgressCode, PROGRESS_CODE.ms);
    return true;
  };
  // Enter skips it
  useEffect(() => {
    if (!progressCode) return;
    const onKey = event => { if (event.key == "Enter") { event.preventDefault(); event.stopPropagation(); endProgressCode(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [progressCode]);

  /*
    Continue (Jamie, 2026-12-03): the saved campaign's section begun again, with the state it began with. With its team and
    powers (saved as it was played), straight in; from a progress code (no team or powers in it), the avatar select and
    the picker first, then its section.
  */
  const resumeCampaign = useRef<any>(undefined);
  const isContinuing = useRef(false);
  const continueCampaign = () => {
    const saved = getSavedCampaign();
    if (!saved) return startNewGame();
    restoreCampaignStorage(saved);
    // what this playthrough had opened (a save from before playtest 49 has no list: what's opened for good, as it was then)
    startCampaignUnlocks(saved.unlocks || getAllUnlocks());
    updateMapWalkSites(getWonBattlegrounds());
    setRecruitedAvatars(saved.recruited);
    setTerminatedAvatars(saved.terminated);
    setFallenRecruits(saved.fallen);
    setTrainingPoints(saved.trainingPoints);
    setSparredLevelIds(saved.sparred);
    labVisits.current = saved.labVisits || 0;
    lastCodeShown.current = getMilestonesBefore(saved.section);
    setCampaignIndex(saved.section);
    markPlaythroughStarted();
    if (saved.avatar && saved.teammate && saved.powers) {
      chooseTeam(saved.avatar, saved.teammate);
      settingsManager.setSortedPlayerChosenAbilityElementsString(saved.powers);
      setPickedAbilities(saved.powers);
      // (straight on to its scene: the picker isn't shown on the way, as on a first play. Jamie, playtest 47)
      setIsSkippingPicker(true);
      setIsChoosingAvatar(false);
      isContinuing.current = true;
    } else resumeCampaign.current = saved;
  };
  // New Game: the campaign from its start (a saved one's left until the new one's first section saves over it)
  const startNewGame = () => {
    usedChoiceTracks.current = new Set(); // (every choice's track can play again: I9)
    // nothing opened in the new playthrough, whatever the unlock codes opened for Multiplayer (Jamie, playtest 49)
    startCampaignUnlocks([]);
    updateMapWalkSites(getWonBattlegrounds());
    resumeCampaign.current = undefined;
    isContinuing.current = false;
    setCampaignIndex(0);
  };

  const startNewPlaythrough = () => {
    usedChoiceTracks.current = new Set();
    hasHeardLabTalk.current = false;
    lastCodeShown.current = 0;
    setRecruitedAvatars([]);
    setTerminatedAvatars([]);
    setTrainingPoints({ player: 0, teammate: 0 });
    setSparredLevelIds([]);
    setFallenRecruits([]);
    labVisits.current = 0;
    clearRecruitChoices();
  };

  // only those recruited this playthrough
  // the Hazmat Worker, once unlocked, is with the team too: he walks, fights and has his HUD like a recruit (E3, Jamie)
  /*
    (Jamie, playtest 42) The battlegrounds won that the map walk shows: only while there's something to do there. The
    recruit's training (recruited, along, not fallen, their power still closed), or sparring with the teammate (the recruit
    terminated, or fallen: the area opens again then), while there's health still to win. Not shown, it can't be entered.
  */
  const getOpenBattlegrounds = () => getWonBattlegrounds().filter(levelId => {
    const training = (LEVELS[`visit-${levelId}`] || {} as any).training;
    if (!training) return true;
    const { recruit } = training;
    const fallen = isPermadeath ? fallenRecruits : [];
    const skill = SKILL_UNLOCKS.find(unlock => unlock.recruit == recruit);
    const canTrain = getCallableRecruits().includes(recruit) && !fallen.includes(recruit) && !!skill && !getIsSkillOpen(skill.element);
    const canSpar = isTeammate && (terminatedAvatars.includes(recruit) || fallen.includes(recruit)) && trainingPoints.player < SPARRING.maxPoints;
    return canTrain || canSpar;
  });
  const getCallableRecruits = () => (getUnlocks().includes('hazmat') && !recruitedAvatars.includes('hazmat') ? [...recruitedAvatars, 'hazmat'] : recruitedAvatars)
    .filter(avatar => !(isPermadeath && fallenRecruits.includes(avatar)));

  const levelOptions = Object.values(LEVELS).map(({ id, name }) => <option key={id} value={id}>{name}</option>);

  const resetMatch = () => {
    endMatch();
    resetGameUi();
    setPickedAbilities([]);
    setIsPlayingGame(false);
  };

  /*
    Who died in the last fight won (U9, Jamie 2026-12-10): the radio call after it says so, the recruits lost (gone
    for good: only with recruit permadeath) and the player or teammate the Lab rebuilt. Used once, by the next call;
    each call with deaths moves on to the next take of the lines.
  */
  const lastFightDeaths = useRef<{ fallen: Array<string>; isPlayerDead: boolean; isTeammateDead: boolean } | undefined>(undefined);
  const deathCallCount = useRef(0);
  const getRecruitName = (avatar: string) => showNames((ROSTER.find(({ id }) => id == avatar) || { name: avatar }).name);
  const takeRadioDeaths = () => {
    const deaths = lastFightDeaths.current;
    lastFightDeaths.current = undefined;
    if (!deaths || !isPermadeath) return undefined;
    const left = getCallableRecruits().filter(avatar => !deaths.fallen.includes(avatar));
    const said = getRadioDeaths({ ...deaths, fallen: deaths.fallen.map(getRecruitName), left: left.map(getRecruitName), take: deathCallCount.current });
    if (said) deathCallCount.current++;
    return said;
  };
  const getRadioContext = () => {
    settingsManager.initAbilityStatusData(); // the first call comes before any match has loaded the powers
    const [ability] = settingsManager.getPlayerChosenAbilities();
    return {
      powerName: ability ? ability.gameBoardPieceAbilityData.activeName : "powers",
      choices: getRecruitChoices(),
      avatar: selectedAvatar,
      deaths: takeRadioDeaths()
    };
  };

  /*
    (touch: the HUD held back a moment as a section begins: between the last screen (a progress code) and the new
    section's first scene, the game had nobody's control yet and the HUD flashed up for about 300 ms. Jamie, mobile
    playtest 5, M70)
  */
  const [isTouchHudHeld, setIsTouchHudHeld] = useState(false);
  const touchHudHoldTimer = useRef<any>(undefined);
  const holdTouchHud = () => {
    setIsTouchHudHeld(true);
    clearTimeout(touchHudHoldTimer.current);
    touchHudHoldTimer.current = setTimeout(() => setIsTouchHudHeld(false), TOUCH_HUD_HOLD_MS);
  };
  useEffect(() => () => clearTimeout(touchHudHoldTimer.current), []);

  const showSection = index => {
    const { levelId: sectionLevelId, radio, kills, label } = CAMPAIGN_SECTIONS[index];
    // (each section's start: the campaign saved as it begins it, for Continue; Jamie, 2026-12-03)
    saveCampaignAt(index);
    // the code for the way so far, on a blank screen over the fight just won, before the next walk's call (the call after
    // a Peninsula fight) or the final battle's (Jamie, 2026-12-04: "show blank screen after peninsula fight but before
    // doing agent post-battle radio call and show unlock code there")
    const milestones = getMilestonesBefore(index);
    const isCodeTime = milestones > lastCodeShown.current && (!!(LEVELS[sectionLevelId] || {} as any).isMapWalk || label == 'Final battle');
    if (isCodeTime && !!gameManager.current) {
      lastCodeShown.current = milestones;
      if (showProgressCode(milestones, () => beginSection(index))) return;
    }
    beginSection(index);
  };
  const beginSection = index => {
    const { levelId: sectionLevelId, radio, kills } = CAMPAIGN_SECTIONS[index];
    holdTouchHud();
    endMatch();
    resetGameUi();
    setCampaignIndex(index);
    setLevelId(sectionLevelId);
    setMatchEnd(undefined);
    setRecruitChoice(undefined);
    setFadeCards(undefined);
    setIsResumingRadio(false);
    if (radio) setRadioLines(radio(getRadioContext()));
    else startMatch(LEVELS[sectionLevelId], false, kills);
  };

  if (import.meta.env.DEV) Object.assign((window as any).__kaiju || {}, { showSection, endWithMonitorOff, openLabScreen: (screen: string) => openLabScreen(screen) }); // dev only: scripted browser checks

  // after a loss: the same fight again, without the call or the opening words a second time
  const retrySection = index => {
    playSfx("permadeath-retry"); // (another go at a fight lost: Jamie, 2026-11-26)
    const { levelId: sectionLevelId, kills } = CAMPAIGN_SECTIONS[index];
    // lost to the teammate's Kaiju (or already in that fight): again from its start, without the Kaiju or the words (Jamie)
    if (level.id == "finalTurnFight" || (gameManager.current && gameManager.current.finalTurnState == "fighting")) {
      showFinalTurnFight();
      return;
    }
    endMatch();
    resetGameUi();
    setMatchEnd(undefined);
    setRecruitChoice(undefined);
    setFadeCards(undefined);
    setRadioLines(undefined);
    startMatch(LEVELS[sectionLevelId], false, kills, { isRetry: true });
  };

  // the last fight, from the teammate's turn: a Retry after losing it, and the dev list's jump
  const showFinalTurnFight = () => {
    endMatch();
    resetGameUi();
    setCampaignIndex(CAMPAIGN_SECTIONS.length - 1);
    setLevelId("finalTurnFight");
    setMatchEnd(undefined);
    setRecruitChoice(undefined);
    setFadeCards(undefined);
    setRadioLines(undefined);
    startMatch(LEVELS.finalTurnFight, false, undefined, { isRetry: true });
  };

  // goes back through the ability picker, which returns to this section's call
  // back into the walking Lab, beside the tanks, with the talk there already had
  const returnToLab = () => {
    isPickingPowersInLab.current = false;
    const labLevel = LEVELS[level.id];
    const tank = (labLevel.sceneElements || []).find(({ action }) => action == "powers");
    const returnSpot = tank ? { x: tank.x + tank.width / 2, y: tank.y + tank.height } : undefined;
    // (the reverse of going, Jamie: the picker fades out on the monitor, and the Lab pans back in from the right)
    setScreenFade('out');
    setTimeout(() => {
      setIsLabPicker(false);
      sceneFadeSkips.current.until = Date.now() + 1500;
      setIsSlidingBack(true);
      setLeavingFor("powers");
      startMatch(labLevel, false, undefined, { returnSpot, isRetry: true });
      setIsPlayingGame(true);
      setScreenFade(undefined);
      requestAnimationFrame(() => requestAnimationFrame(() => setLeavingFor(undefined)));
      setTimeout(() => setIsSlidingBack(false), LAB_SLIDE_MS + 100);
    }, SCREEN_FADE.ms);
  };

  const handleChangePowers = lastLine => {
    setRadioLines([lastLine]);
    setIsResumingRadio(true);
    setIsPlayingGame(false);
  };

  // ('picks': dev only, a multiplayer side's { avatar, powers } given, for scripted browser checks)
  // ('isCoopGo': co-op's host, both ready: on into the campaign as in single player)
  const handleClickPlay = (picks = undefined, isCoopGo = false) => {
    // (in multiplayer, after the picker: the vat for their color first; closed, this again)
    if (multiplayer && !isCoopGo && !mp.current.isLocal && !(picks && picks.avatar) && !mp.current.isColorPicked) {
      setIsMultiplayerVat(true);
      return;
    }
    if (multiplayer && !isCoopGo && !mp.current.isLocal) { // (a Lab of the guest's own: its picker as in single player)
      // (their team from what they have: their teammate, their recruits; Jamie)
      // (their recruits: the ones they recruited, and the Hazmat Worker once unlocked)
      const choices = getRecruitChoices();
      const ownRecruits = ['punk', 'black_female', 'mermaid'].filter(avatar => choices[avatar] == 'recruit').concat((mp.current.setup || {}).isHazmat ? ['hazmat'] : []);
      const team = makeTeam({ size: (mp.current.setup || {}).teamSize || 0, recruits: ownRecruits, settingsManager });
      // (the powers the picker shows: the guest's settings hold the host's once a match has been built, and after New
      // Match their own were lost. Jamie, mp playtest 4)
      const powers = pickedAbilities.length == 3 ? pickedAbilities : settingsManager.getSortedPlayerChosenAbilityElementsString();
      const self = picks && picks.avatar ? { team, ...picks } : { avatar: selectedAvatar, powers, color: mp.current.color || undefined, team };
      mp.current.self = self;
      multiplayer.link.send({ t: 'ready', ...self });
      setIsMultiplayerWaiting(true);
      startMultiplayerIfReady();
      return; // (no fade to a black page: the match comes up on the monitor itself, Jamie)
    } else if (isPickingPowersInLab.current) {
      returnToLab();
      return;
    } else if (isResumingRadio) {
      // back to the end of the call
    } else if (campaignIndex !== null) {
      showSection(campaignIndex);
    } else {
      // (straight into the match: the old "Wild Kaiju have appeared!" page is gone. Jamie, playtest 40)
      startMatch();
    }
    // no clouds (Jamie): the monitor's screen fades to black, then the new scene fades in on it
    setScreenFade('out');
    setTimeout(() => {
      sceneFadeSkips.current.until = Date.now() + 1500;
      setIsPlayingGame(true);
      setScreenFade('in');
      setTimeout(() => setScreenFade(undefined), SCREEN_FADE.ms + 100);
    }, SCREEN_FADE.ms);
  };

  /*
    The dev shortcut into the last fight (/game?level=kaijuFight, Jamie 2026-12-14): no boot, no avatar select,
    no picker, straight in as Brett, with 1 Fire, 2 Bubble, 3 Lightning (KAIJU_FIGHT_START). The team and powers are set
    first and the match started on the next render, once they're in: startMatch reads them from this render.
    (in a timeout the mount's cleanup can cancel: React's dev double mount ended the first start's match)
  */
  // (and /game?section=final, the same way in: Play starts the campaign's section, campaignIndex, with all its scenes)
  const isKaijuFightJump = useRef(startingLevelId == "kaijuFight" || startingSectionIndex !== null);
  const [isKaijuFightReady, setIsKaijuFightReady] = useState(false);
  useEffect(() => {
    if (!isKaijuFightJump.current) return;
    const start = setTimeout(() => {
      isKaijuFightJump.current = false;
      chooseTeam(KAIJU_FIGHT_START.avatar, KAIJU_FIGHT_START.teammate);
      settingsManager.setSortedPlayerChosenAbilityElementsString(KAIJU_FIGHT_START.powers);
      setPickedAbilities(KAIJU_FIGHT_START.powers);
      setIsBooted(true);
      setIsSkippingPicker(true);
      setIsKaijuFightReady(true);
    }, 0);
    return () => clearTimeout(start);
  }, []);
  useEffect(() => {
    if (isKaijuFightReady) handleClickPlay();
  }, [isKaijuFightReady]);

  /*
    Multiplayer's messages (Jamie, 2026-11-19), over the lobby's link:
    'ready' { avatar, powers }: a player has pressed Play; once both have, the host sends
    'start' { config }, and both build the match (multiplayerMatch.ts); then the host sends
    'tick' { changes } each frame (mirror.ts), and the guest sends 'key' { code, isDown } and 'power' { code }.
  */
  const beginMultiplayerMatch = (config, role, round = 1) => {
    if (gameManager.current) endMatch(); // (Play again: the last one cleared)
    mp.current.isStarted = true;
    mp.current.round = round;
    mp.current.isAgainSelf = false;
    mp.current.isAgainOther = false;
    mp.current.config = config;
    mp.current.sender.reset();
    const matchLevel = config.mode == 'defense' ? DEFENSE_LEVEL() : getBattleground(config.level).getLevel();
    setMultiplayerLevel(matchLevel);
    setIsMultiplayerWaiting(false);
    startMatch(matchLevel, false, getMultiplayerKillsToWin(config), { multiplayerSetup: { config, role } });
    setIsPlayingGame(true);
    // 3... 2... 1... FIGHT! in the monitor, as the objectives show (Jamie); nothing moves till it's said
    if (role == 'host' && gameManager.current) gameManager.current.holdFor(MULTIPLAYER_COUNTDOWN.length * MULTIPLAYER_COUNTDOWN_MS - MULTIPLAYER_COUNTDOWN_MS);
    MULTIPLAYER_COUNTDOWN.forEach((text, k) => setTimeout(() => setObjectiveNotice({ key: Date.now() + k, text }), k * MULTIPLAYER_COUNTDOWN_MS));
  };
  const startMultiplayerIfReady = () => {
    const { link, self, other, isStarted } = mp.current;
    if (!link || link.role != 'host' || !self || !other || isStarted) return;
    if ((mp.current.setup || {}).mode == 'coop') {
      // co-op: the host plays the campaign; the guest waits on each fight ('coopMatch')
      const coopConfig = { ...mp.current.setup, host: self, guest: other };
      mp.current.isStarted = true;
      mp.current.config = coopConfig;
      link.send({ t: 'start', config: coopConfig, round: 1 });
      setIsMultiplayerWaiting(false);
      handleClickPlay(undefined, true);
      return;
    }
    const config = withMatchTeams({ ...(mp.current.setup || { mode: 'standing', level: 'peninsula', teamSize: 0 }), host: self, guest: other }, settingsManager);
    link.send({ t: 'start', config, round: 1 });
    beginMultiplayerMatch(config, 'host');
  };
  // Play again (Jamie): once both have asked, the host starts the same match over for both
  const playMultiplayerAgain = () => {
    mp.current.isAgainSelf = true;
    mp.current.link.send({ t: 'again' });
    setMatchEnd(end => end && { ...end, title: "Waiting for other player...", buttons: end.buttons.filter(({ text }) => text != "Play again") });
    startMultiplayerAgainIfReady();
  };
  const startMultiplayerAgainIfReady = () => {
    const { link, isAgainSelf, isAgainOther, round } = mp.current;
    if (!link || link.role != 'host' || !isAgainSelf || !isAgainOther) return;
    const config = withMatchTeams(mp.current.config, settingsManager); // (new teammates each time)
    link.send({ t: 'start', config, round: round + 1 });
    beginMultiplayerMatch(config, 'host', round + 1);
  };
  // (whoever the guest plays as on the host: their own piece, or the one they took over)
  const getGuestPiece = () => gameManager.current && mp.current.isStarted && gameManager.current.guestInputHandler ? gameManager.current.guestInputHandler.piece : undefined;
  const onMultiplayerMessage = message => {
    if (!message || typeof message != 'object') return;
    mp.current.lastHeardAt = Date.now();
    if (message.t == 'ping') return;
    if (message.t == 'toSetup') {
      backToMultiplayerSetup(false);
      return;
    }
    if (message.t == 'leave') {
      mp.current.onLost('left');
      return;
    }
    const gm = gameManager.current;
    if (message.t == 'setupProgress' && mp.current.link.role == 'guest') {
      setMultiplayerProgress(message.progress || {});
    } else if (message.t == 'setup' && mp.current.link.role == 'guest') {
      mp.current.setup = message.setup;
      // (co-op: the host's campaign, the host's powers open to the guest; dev: every one. Jamie, mp playtest 3)
      setSharedOpenSkills(import.meta.env.DEV ? ALL_SKILL_ELEMENTS() : message.setup.mode == 'coop' ? message.setup.openSkills : undefined);
      setMultiplayerSetup(message.setup);
    } else if (message.t == 'ready') {
      mp.current.other = { avatar: message.avatar, powers: message.powers, color: message.color, team: message.team };
      startMultiplayerIfReady();
    } else if (message.t == 'coopAvatar' && mp.current.link.role == 'guest') {
      // the host's avatar picked: the guest is the other one, the teammate, straight to the powers
      const other = message.avatar == 'guy' ? 'girl' : 'guy';
      chooseTeam(other, message.avatar);
      setPickerFrom('avatar');
      // (the picker only once the avatar's slid into place in the vat, the wait still up meanwhile: its buttons slid
      // with them. Jamie, mp playtest 2): the slide first, as the host's own choice plays it, then the picker
      setHandOverAvatar(other);
      setTimeout(() => {
        setIsChoosingAvatar(false);
        setIsCoopAvatarWaiting(false);
      }, HANDOVER_MS + 150);
    } else if (message.t == 'start' && mp.current.link.role == 'guest' && message.config && message.config.mode == 'coop') {
      mp.current.isStarted = true;
      mp.current.config = message.config;
      setIsMultiplayerWaiting(false);
      setIsCoopHostBusy(true);
      setIsPlayingGame(true);
    } else if ((message.t == 'coopGuestToLab' || message.t == 'coopHostToLab') && mp.current.link.role == 'guest') {
      startCoopLocalScene(message.t == 'coopGuestToLab' ? 'lab' : 'map');
    } else if (message.t == 'coopPos' && mp.current.link.role == 'host' && gm) {
      placeCoopTeammate(gm, message.spot);
    } else if ((message.t == 'joinLab' || message.t == 'rejoin') && mp.current.link.role == 'host' && message.powers && message.powers.length) {
      // (the guest's picks in their own Lab: theirs from now on, on the teammate too)
      mp.current.config.guest = { ...mp.current.config.guest, powers: message.powers, color: message.color || mp.current.config.guest.color };
      const teammate = gm && (gm as any).guestInputHandler && (gm as any).guestInputHandler.piece;
      if (teammate) {
        teammate.abilities = (gm as any).settingsManager.getAbilitiesFromElements(message.powers.map(power => power[0].toLowerCase() + power.slice(1)));
        if (message.color) teammate.color = message.color;
      }
      onMultiplayerMessage({ ...message, powers: undefined });
    } else if (message.t == 'joinLab' && mp.current.link.role == 'host' && gm && mp.current.isHostAloneInLab) {
      // the guest come into the host's Lab: theirs from here on
      mp.current.isHostAloneInLab = false;
      mp.current.isGuestInLab = false;
      mp.current.sender.reset();
      mp.current.link.send(mp.current.lastCoopMatch);
      placeCoopTeammate(gm, undefined);
    } else if (message.t == 'rejoin' && mp.current.link.role == 'host' && gm) {
      // the guest back from their own Lab: by its door on the map, and the host's game theirs again
      mp.current.isGuestInLab = false;
      mp.current.sender.reset();
      mp.current.link.send(mp.current.lastCoopMatch);
      const lab = ((gm as any).level.sites || []).find(site => site.icon == 'lab');
      placeCoopTeammate(gm, lab && lab.spot);
    } else if (message.t == 'coopMatch' && mp.current.link.role == 'guest') {
      const matchLevel = LEVELS[message.levelId];
      if (!matchLevel) return;
      // (from a scene of their own: where they stood, to the host)
      if (mp.current.isLocal && gm) {
        const own = gm.getControlledPiece();
        if (own && own.charLocation) mp.current.link.send({ t: 'coopPos', spot: own.charLocation });
      }
      mp.current.isLocal = false;
      setMultiplayerLevel(matchLevel);
      setIsCoopHostBusy(false);
      startMatch(matchLevel, message.gmArgs.hasArrival, message.gmArgs.killsToWin, { multiplayerSetup: { config: mp.current.config, role: 'guest', coop: true, gmArgs: message.gmArgs, settings: message.settings } });
      // (the guest's Enter on a line: their check, to the host)
      if (gameManager.current) (gameManager.current as any).advanceDialogue = () => { mp.current.link.send({ t: 'enter' }); return true; };
      setIsPlayingGame(true);
    } else if (message.t == 'coopEnd' && mp.current.link.role == 'guest') {
      if (gm) endMatch();
      setIsCoopHostBusy(true);
    } else if (message.t == 'voteState' && mp.current.link.role == 'guest') {
      setCoopVote(message.vote);
    } else if (message.t == 'vote' && mp.current.link.role == 'host') {
      castCoopVote('guest', message.choice);
    } else if (message.t == 'checks' && mp.current.link.role == 'guest') {
      setCoopChecks(message.checks);
    } else if (message.t == 'enter' && gm && gm.coopVote) {
      gm.coopVote('guest');
    } else if (message.t == 'ui' && mp.current.link.role == 'guest') {
      mp.current.hostUi = message.ui;
      setCoopWait(message.ui.coopWait || undefined);
      if (gm) gm.coopWaitShown = message.ui.coopWait || undefined;
      if (gm) gm.coopHostShot = message.ui.cameraShot;
    } else if (message.t == 'start' && mp.current.link.role == 'guest' && (message.round || 1) > mp.current.round) {
      beginMultiplayerMatch(message.config, 'guest', message.round || 1);
    } else if (message.t == 'again') {
      mp.current.isAgainOther = true;
      startMultiplayerAgainIfReady();
    } else if (message.t == 'tick' && gm && mp.current.isStarted && mp.current.link.role == 'guest') {
      applyChanges(gm, message.changes);
      gm.notifyBoard();
      const own = gm.getUiState();
      const hostUi = gm.isCoop && mp.current.hostUi;
      // (the host's words over the guest's own HUDs; the link turns undefined into null, so they're left out by name)
      const OWN_UI_KEYS = ['players', 'recruits', 'isPlayerDead', 'cameraShot', 'winner'];
      publishGameUi(hostUi ? { ...own, ...Object.fromEntries(Object.entries(hostUi).filter(([key, value]) => value !== undefined && value !== null && !OWN_UI_KEYS.includes(key))) } : own);
    } else if (message.t == 'control' && gm && mp.current.link.role == 'guest') {
      const next = gm.getPieces()[message.index];
      if (next) {
        gm.controlledPiece = next;
        // (co-op: the sparring rival, or the teammate turned Kaiju: the guest's HUD and camera are theirs, their side)
        if (gm.isCoop) {
          gm.gameBoardPiecesManager.getPlayerPiece = () => next;
          gm.gameBoardPiecesManager.getPlayerTeamIndex = () => next.teamIndex;
        }
      }
      gm.notifyBoard();
      publishGameUi(gm.getUiState());
    } else if (message.t == 'key' && getGuestPiece()) {
      const handler = getGuestPiece().inputHandler;
      if (message.isDown) handler.addKey(message.code);
      else handler.removeKey(message.code);
    } else if (message.t == 'power' && getGuestPiece()) {
      getGuestPiece().inputHandler.usePlayerAbility(message.code, gm.getAccTime());
    }
  };
  // (the other player gone: the match is over, or never starts)
  /*
    Leaving and dropping out (Jamie, step 9): Quit tells the other ('leave') and closes the link; the other is told at
    once ("Other player left"), or, the link lost without a word, by the heartbeat ("Other player disconnected"). Before
    the match, on the monitor (no full-screen page); in it, the match stops and its end says so, Play again gone (even
    while waiting on one). Either way, out of it the start screen comes back next time (resetBoot).
  */
  const leaveMultiplayer = () => {
    const link = mp.current.link;
    mp.current.isLeaving = true;
    setSharedOpenSkills(undefined); // (their own powers again)
    if (link) {
      link.send({ t: 'leave' });
      setTimeout(() => link.close(), 300); // (the word sent before the line drops)
    }
    resetBoot();
    leaveByZoom();
  };
  /*
    After a match (Jamie, mp playtest 2): back to the match setup, both of them, still linked, for another with other
    options (the monitor's QUIT is the way out). 'isTelling': this side asked, so the other's told.
  */
  const backToMultiplayerSetup = (isTelling = false) => {
    if (isTelling && mp.current.link) mp.current.link.send({ t: 'toSetup' });
    if (gameManager.current) endMatch();
    // (their color kept for the next, changeable in the vat as their powers are: Jamie, mp playtest 4)
    Object.assign(mp.current, { isStarted: false, self: undefined, other: undefined, config: undefined, setup: undefined, isColorPicked: false, round: 0, vote: undefined, isAgainSelf: false, isAgainOther: false });
    // (their own avatar and powers back: the match had the host's in them)
    settingsManager.updatePlayerAvatar(selectedAvatar);
    if (pickedAbilities.length == 3) settingsManager.setSortedPlayerChosenAbilityElementsString(pickedAbilities);
    mp.current.sender.reset();
    setMatchEnd(undefined);
    setMultiplayerSetup(undefined);
    setMultiplayerProgress({});
    setMultiplayerLevel(undefined);
    setIsMultiplayerWaiting(false);
    setIsMultiplayerVat(false);
    setIsCoopHostBusy(false);
    setIsCoopAvatarWaiting(true);
    setCoopChecks(undefined);
    setCoopVote(undefined);
    setCoopWait(undefined);
    setIsFlyingOff(false);
    setIsConsoleIn(false); // (the monitor back in the middle for the setup)
    // (the avatar select from the start, not zoomed in on the last one chosen: Jamie, mp playtest 3)
    setHandOverAvatar(undefined);
    setHoveredAvatar(undefined);
    setIsBackFromPicker(false);
    setIsAvatarPicked(false);
    setIsChoosingAvatar(true);
    setIsPlayingGame(false);
  };
  const onMultiplayerLost = (reason = 'disconnected') => {
    if (mp.current.isLeaving || mp.current.isLost) return;
    mp.current.isLost = true;
    const text = reason == 'left' ? "Other player\nleft" : "Other player\ndisconnected";
    setIsBuffering(false);
    if (!mp.current.isStarted) {
      setIsMultiplayerWaiting(false);
      setIsMultiplayerVat(false);
      setMultiplayerLostText(text);
      return;
    }
    if (gameLoop.current) gameLoop.current.stop();
    setMatchEnd({ title: text, buttons: [{ text: "Quit", onClick: leaveMultiplayer }] });
  };
  // (the link closed with the page: the other told)
  useEffect(() => () => {
    const link = mp.current.link;
    if (link && !mp.current.isLeaving) {
      link.send({ t: 'leave' });
      link.close();
      resetBoot();
    }
  }, []);
  // (through refs: the handlers of the latest render, not the first's)
  mp.current.onMessage = onMultiplayerMessage;
  mp.current.onLost = onMultiplayerLost;
  useEffect(() => {
    if (!multiplayer) return;
    const { link, messages = [] } = multiplayer;
    mp.current.link = link;
    link.setEvents({
      onStatus: status => { if (status == 'closed' || status == 'down') mp.current.onLost('disconnected'); },
      onMessage: message => mp.current.onMessage(message)
    });
    messages.forEach(message => mp.current.onMessage(message));
  }, [multiplayer]);
  // co-op's vote: the host opens it as the choice comes up, and closes it when the time's up (Jamie: 7 s)
  useEffect(() => {
    const isHost = !!multiplayer && multiplayer.link.role == 'host';
    if (!isCoopMatch()) return;
    if (!(recruitScene && isRecruitTalkDone)) {
      if (isHost && mp.current.vote) { mp.current.vote = undefined; setCoopVote(undefined); multiplayer.link.send({ t: 'voteState', vote: undefined }); }
      if (!isHost) setCoopVote(undefined);
      return;
    }
    if (isHost && !mp.current.vote) shareVote({ endsAt: Date.now() + COOP_VOTE.ms });
    const timer = setInterval(() => {
      setVoteNow(Date.now());
      if (isHost && mp.current.vote && !mp.current.vote.result && Date.now() >= mp.current.vote.endsAt) closeCoopVote();
    }, 250);
    return () => clearInterval(timer);
  }, [recruitScene, isRecruitTalkDone]);
  // the heartbeat (Jamie): each side pings every second; quiet over BUFFERING_MS, "Buffering..."; over LOST_MS, gone
  useEffect(() => {
    if (!multiplayer) return;
    mp.current.lastHeardAt = Date.now();
    const timer = setInterval(() => {
      const link = mp.current.link;
      if (!link) return;
      link.send({ t: 'ping' });
      const quietMs = Date.now() - (mp.current.lastHeardAt || Date.now());
      setIsBuffering(quietMs > MULTIPLAYER_NET.bufferingMs);
      if (quietMs > MULTIPLAYER_NET.lostMs && !mp.current.isLost) mp.current.onLost('disconnected');
    }, MULTIPLAYER_NET.pingMs);
    return () => clearInterval(timer);
  }, [multiplayer]);
  // the guest's keys go to the host
  const getIsGuestPlaying = () => !!multiplayer && multiplayer.link.role == 'guest' && mp.current.isStarted && !mp.current.isLocal; // (a scene of their own: their keys their own)
  // co-op's guest on their own (Jamie's dynamic Lab): the Lab, or the map walk while the host's in the Lab, run here as in
  // single player, they the player; done (the Lab's door, or the map's Lab), back to the host's game
  const startCoopLocalScene = kind => {
    const own = gameManager.current && gameManager.current.getControlledPiece();
    const spot = own && own.charLocation ? { ...own.charLocation } : undefined;
    const { guest } = mp.current.config;
    const scene = kind == 'lab' ? LEVELS.labIntro : LEVELS[(gameManager.current && (gameManager.current as any).level.id) || 'peninsula'];
    if (gameManager.current) endMatch();
    mp.current.isLocal = kind;
    setIsCoopHostBusy(false);
    settingsManager.updatePlayerAvatar(guest.avatar);
    settingsManager.setSortedPlayerChosenAbilityElementsString(guest.powers);
    settingsManager.setIsTeammate(false);
    setMultiplayerLevel(scene);
    startMatch(scene, false, undefined, { returnSpot: kind == 'map' ? spot : undefined, isSolo: true, isCoopLocal: true } as any);
    const gm = gameManager.current as any;
    if (gm && kind == 'map') {
      // (on the map alone, only the Lab's theirs to go into: into the host's)
      const lab = (scene.sites || []).find(site => site.icon == 'lab');
      gm.getIsAtGoal = () => !!lab && gm.getIsPlayerNear(lab.spot, 3);
    }
    setIsPlayingGame(true);
  };
  if (import.meta.env.DEV) (window as any).__kaijuMultiplayerPlay = picks => handleClickPlay(picks); // (dev only: scripted checks)

  const getWinTitle = () => {
    if (level.rival) return "Target Subdued";
    return level.agentDrops ? "Agents Terminated" : "Kaiju Terminated";
  };

  /*
    Those who died, for the credits' "To those we lost..." (Jamie, 2026-12-14), as their dialogue portraits: the recruits
    who died (Terminated, gone for good with permadeath, or turned into a Kaiju in the last fight), the teammate, the Agent
  */
  const getLost = () => {
    const turned = gameManager.current ? gameManager.current.getPieces().filter(piece => piece.isRecruit && piece.isTurnedKaiju).map(({ avatar }) => avatar) : [];
    const recruits = [...terminatedAvatars, ...(isPermadeath ? fallenRecruits : []), ...turned].filter((avatar, k, all) => all.indexOf(avatar) == k);
    return [...recruits, ...(isTeammate && selectedTeammate ? [selectedTeammate] : []), "agent"];
  };

  const getMatchEnd = isWon => {
    const title = isWon ? getWinTitle() : "You Lost";
    // the end of the game: the title, then the credits, then the landing screen
    // the last fight's ends: the city saved, or (the player turned, with no teammate left to) destroyed (Jamie)
    const isDestroyed = !!gameManager.current && gameManager.current.finalTurnState == "destroyed";
    const isFinale = isWon && (level.giantKaiju || (campaignIndex !== null && getIsLastSection(campaignIndex)));
    if (isFinale) addUnlock(GAME_BEATEN_UNLOCK); // (the game beaten: Multiplayer opens on the start screen)
    if (isFinale) saveCampaign(undefined); // (and no campaign to Continue: it's done)
    // the unlock code for beating it, for Settings' UNLOCK.EXE (Jamie, 2026-11-24; the "sole defender" line gone: playtest 39)
    const subtitle = [`Unlock code: ${BEATEN_CODE}`];
    if (isFinale) return { title: isDestroyed ? "You destroyed the city!" : "You have saved the city!", subtitle, buttons: [], isFinale: true, lost: getLost() };
    // (the dev shortcut, kaijuFight: again straight in from the turn, new recruits drawn; no picker. Jamie, 2026-12-14)
    if (campaignIndex === null && level.finalTurn && level.finalTurn.isDevFight) {
      return { title, buttons: [{ text: isWon ? "Play again" : "Try again", onClick: () => fadeOutThen(() => { endMatch(); resetGameUi(); setMatchEnd(undefined); startMatch(LEVELS.kaijuFight, false, undefined, { isRetry: true }); }) }, { text: "Quit", onClick: () => quitGame() }] };
    }
    if (campaignIndex === null) {
      return { title, buttons: [{ text: "Play again", onClick: () => fadeOutThen(resetMatch) }, { text: "Quit", onClick: () => quitGame() } /* (back to the start screen, as the bezel's Quit in a game; only the start screen's own Quit goes out to the landing. Jamie, iPad playtest 1, I17) */] };
    }
    if (!isWon) {
      return { title, buttons: [{ text: "Try again", onClick: () => fadeOutThen(() => retrySection(campaignIndex)) }, { text: "Quit", onClick: () => quitGame() } /* (back to the start screen, as the bezel's Quit in a game; only the start screen's own Quit goes out to the landing. Jamie, iPad playtest 1, I17) */] };
    }
    if (getIsLastSection(campaignIndex)) {
      return { title: "You have saved the city!", buttons: [{ text: "Play again", onClick: () => { setCampaignIndex(0); fadeOutThen(resetMatch); } }, { text: "Quit", onClick: () => quitGame() } /* (back to the start screen, as the bezel's Quit in a game; only the start screen's own Quit goes out to the landing. Jamie, iPad playtest 1, I17) */] };
    }
    // the first fight to the Street: in on the city, then the map swirls away (Jamie)
    if (campaignIndex === 0) return { title, buttons: [{ text: "Continue", onClick: () => swirlToSection(campaignIndex + 1) }] };
    return { title, buttons: [{ text: "Continue", onClick: () => fadeOutThen(() => showSection(campaignIndex + 1)) }] };
  };

  // the camera pans to the city at the Peninsula's north end, the map spins and blurs into the dark, and the next section
  const swirlToSection = index => {
    setMatchEnd(undefined);
    if (gameManager.current) gameManager.current.outcomeShot = { point: { ...CITY_SPOT }, zoomScale: PENINSULA.cameraZoom * 1.6, isPeninsulaSized: true, panMs: SWIRL.panMs };
    setTimeout(() => setIsSwirling(true), SWIRL.panMs);
    setTimeout(() => fadeOutThen(() => { setIsSwirling(false); showSection(index); }), SWIRL.panMs + SWIRL.swirlMs);
  };

  // from the walking Peninsula into a scene (Jamie, playtest 26: the Street's blur-rotate, every time): the map spins
  // and blurs away, then the clouds carry on into it
  const swirlThenClouds = callback => {
    // (other walking scenes, as the sewers: the monitor's own fade, no clouds: clouds are only the landing's and the
    // walking Peninsula's ways into scenes. Jamie, playtests 25 and 26: sewer 1 to 2, sewer 2 to the Lab fight)
    if (!level.isMapWalk) {
      fadeOutThen(callback);
      return;
    }
    // (the swirl spins, zooms and blurs the map away, then the monitor's own fade: no clouds, they're full-screen and
    // only the landing's now. Jamie, playtest 29)
    setIsSwirling(true);
    setTimeout(() => fadeOutThen(() => { setIsSwirling(false); callback(); }), SWIRL.swirlMs);
  };

  // a stop off a map walk: the Lab, or a battleground won on before. the walk carries on after.
  const visitSite = site => {
    const visitLevelId = site.visitLevelId || 'labIntro';
    isOnLabDetour.current = true;
    detourSpot.current = site.spot;
    setLevelId(visitLevelId);
    endMatch();
    startMatch(LEVELS[visitLevelId]);
  };

  // a recruit's training (Jamie): their battleground, one on one, for their power. back to the map walk after.
  const startTraining = trainingLevelId => {
    setLevelId(trainingLevelId);
    setMatchEnd(undefined);
    endMatch();
    startMatch(LEVELS[trainingLevelId], false, undefined, { isSolo: true });
  };

  // back from a training fight to its walking battleground (the map walk carries on after, as from any visit)
  const returnFromTraining = visitLevelId => {
    setLevelId(visitLevelId);
    setMatchEnd(undefined);
    endMatch();
    startMatch(LEVELS[visitLevelId]);
  };

  const openLabScreen = screen => {
    // a scene's exit sign clicked or tapped: out, as walking to it does (Jamie, playtest 45)
    if (screen == "exitSign") {
      if (gameManager.current && !gameManager.current.cutscene) gameManager.current.isExitChosen = true;
      return;
    }
    // the "Do Training" sign: the training starts, as walking to its spot does (Jamie, mobile playtest 7, M101)
    if (screen == "trainingSign") {
      if (gameManager.current && !gameManager.current.cutscene) gameManager.current.isTrainingSignChosen = true;
      return;
    }
    if (screen == "exit") {
      fadeOutThen(leaveLevel); // (no clouds: only the landing and the walking Peninsula's ways into scenes have them: Jamie)
      return;
    }
    if (screen == "agentTalk") {
      gameManager.current.startNewLog(); // a new conversation: the welcome is gone, and the Agent's face and name show again
      gameManager.current.setPhase(LAB_TALK_PHASE, true); // (its "heard" phase, and the computer, once he's said it: GameManager.updateTalks)
      hasHeardLabTalk.current = true;
      return;
    }
    // the techs' monitor, hacked (Jamie, 2026-11-24): the Lab fades to black on the monitor, then the Lab's computer slides
    // in from the right, a monitor in the monitor (LabTerminal)
    if (screen == "monitorHack") {
      setLeavingFor("terminal");
      setTimeout(() => setLabScreen("terminal"), SCENE_SLIDE_MS);
      return;
    }
    // the power picker, and back into the Lab with the new powers
    if (screen == "powers") {
      isPickingPowersInLab.current = true;
      // (Jamie, playtest 34: a jump between the Lab and the picker) the picker's monitor starts where the Lab's was,
      // then eases aside as its console comes, rather than appearing aside
      if (isMonitorCentered) setIsConsoleIn(false);
      setIsLabPicker(true);
      // (none picked: all three chosen again, and the first time, the pendants held for Stompy's hello, as the first
      // picker's were. Jamie, 2026-12-04. The powers they had kept, for Back and CANCEL)
      labPicksAtOpen.current = [...settingsManager.getSortedPlayerChosenAbilityElementsString()];
      setPickedAbilities([]);
      // the scene slides away to the right, as if the camera turned left to the tanks, as it slides left for the color vat
      setLeavingFor(screen);
      setTimeout(() => {
        endMatch(); // the Lab starts again with the new powers
        setIsPlayingGame(false);
        setLeavingFor(undefined);
      }, LAB_SLIDE_MS);
      return;
    }
    unlockTool(screen);
    setLeavingFor(screen);
    setTimeout(() => {
      setLabScreen(screen);
      setLabCover("in");
    }, SCENE_SLIDE_MS);
  };

  // (the reverse of going, Jamie: the screen fades on the monitor, and the Lab slides back in from the side it went)
  const closeLabScreen = () => {
    setLabCover("out");
    setTimeout(() => {
      setLabScreen(undefined);
      setLabCover(undefined);
      setIsSlidingBack(true);
      setLeavingFor(undefined);
      setTimeout(() => setIsSlidingBack(false), LAB_SLIDE_MS + 100);
    }, SCENE_FADE.outMs);
  };

  // the Lab's computer slid away (its Quit): the Lab fades back up on the monitor
  const closeTerminal = () => {
    setLabScreen(undefined);
    setIsSlidingBack(true);
    setLeavingFor(undefined);
    setTimeout(() => setIsSlidingBack(false), LAB_SLIDE_MS + 100);
  };
  // its personnel files: Guy and Girl, then each recruit met this playthrough (recruited, or terminated: deceased)
  const getTerminalFiles = () => [
    ...["guy", "girl"].map(avatar => ({ ...AVATAR_BIOS[avatar], avatar })),
    ...["hazmat", "punk", "black_female", "mermaid"]
      .filter(avatar => recruitedAvatars.includes(avatar) || terminatedAvatars.includes(avatar) || getCallableRecruits().includes(avatar))
      .map(avatar => ({ ...RECRUIT_BIOS[avatar], avatar, isDeceased: terminatedAvatars.includes(avatar) || (isPermadeath && fallenRecruits.includes(avatar)) }))
  ];

  const chooseTeam = (player, teammate) => {
    setSelectedAvatar(player);
    setSelectedTeammate(teammate);
    saveTeamAvatars(player, teammate);
    if (gameManager.current) gameManager.current.changeTeamAvatars(player, teammate);
  };

  const irradiate = color => {
    saveAvatarColor(selectedAvatar, color);
    gameManager.current.getPieces()[0].setColor(color);
  };

  const leaveLevel = () => {
    if (isOnLabDetour.current) {
      isOnLabDetour.current = false;
      const { levelId: mapLevelId } = CAMPAIGN_SECTIONS[campaignIndex];
      setLevelId(mapLevelId);
      endMatch();
      startMatch(LEVELS[mapLevelId], false, undefined, { returnSpot: detourSpot.current });
    } else if (campaignIndex !== null) showSection(campaignIndex + 1);
    else resetMatch();
  };

  // confirmed, then fade to black, then what the choice gave: a power, or someone to call in
  /*
    (Jamie, 2026-12-10, U10: one long frame as the choice started, a phone's stall over the word coming in.) The screen's
    change is a transition: React draws the whole game with the choice's effects in pieces between frames, not all in
    the click; the game's per-tick updates stop at the click (isChoiceStill), so nothing cuts in on that drawing, and
    the choice's music starts in the click itself. The saving and unlocks follow just after the click, off its frame.
    'isChosen': a second click before the drawing's done does nothing.
  */
  const handleChooseRecruit = choice => {
    if (recruitChoice || isChosen.current) return;
    isChosen.current = true;
    isChoiceStill.current = !multiplayer && !isCoopMatch();
    playMusic(getChoiceTrack(recruitScene, choice), { fadeSeconds: 0.4 });
    const { avatar, label } = RECRUIT_CARDS[level.rival.avatar];
    const rivalAvatar = level.rival.avatar;
    const levelId = level.id;
    startTransition(() => {
      setRecruitChoice(choice);
      if (choice == "recruit") setRecruitedAvatars(list => list.includes(rivalAvatar) ? list : [...list, rivalAvatar]);
      if (choice == "terminate") setTerminatedAvatars(list => list.includes(rivalAvatar) ? list : [...list, rivalAvatar]);
    });
    // Terminate: their power is yours. Recruit: they can be called into fights, and their power stays closed.
    const skill = choice == "terminate" ? unlockRecruitSkill(rivalAvatar) : undefined;
    const choiceLabel = skill ? `${skill.name} power unlocked!` : `${label} recruited!`;
    setTimeout(() => {
      saveRecruitChoice(rivalAvatar, choice);
      addUnlock(rivalAvatar);
      // the fight's battleground opens for versus, whichever way the player chose
      addUnlock(getBattlegroundUnlockId(levelId));
      updateMapWalkSites(getWonBattlegrounds());
    }, 0);
    const portrait = `/levels/portraits/${avatar}.png`;
    // no card for the character: only the place, and what the choice gave
    const cards = [
      { label: `${level.name} Unlocked`, image: level.layers[0] && level.layers[0].src },
      // a power: its tile, in its color. a recruit: their face.
      skill ? { label: choiceLabel, power: skill.element } : { label: choiceLabel, image: portrait }
    ];
    setTimeout(() => { setFadeCards(cards); if (cards && cards.length) playSfx("unlock-ding"); }, RECRUIT_TIMING.confirmMs);
    // (its progress code: on the walk after, not over the cards. Jamie, 2026-12-04)
    setTimeout(leaveLevel, RECRUIT_TIMING.confirmMs + RECRUIT_TIMING.cardMs);
  };

  /*
    Controls (Jamie, playtest 47): off on the start screen and on until the first fight, where the controls will first be
    shown (the controls card, coming); on from then, till the start screen again.
  */
  const [isControlsReady, setIsControlsReady] = useState(false);
  useEffect(() => { if (isPlayingGame) setIsControlsReady(true); }, [isPlayingGame]);
  useEffect(() => { if (!isBooted) setIsControlsReady(false); }, [isBooted]);
  // the game holds still while the controls are up
  const openControls = () => {
    // (already up: nothing. none on a touch screen: Jamie, 2026-12-13)
    if (isShowingControls || device.isTouch) return;
    // the player's Kaiju at the end has ten powers: its pictures, else the usual three
    const controlled = gameManager.current && isPlayingGame ? gameManager.current.getControlledPiece() : undefined;
    setControlsKind(controlled && controlled.isPlayerKaiju ? '10' : '123');
    // the radar call: it holds while they're up, as a fight does
    if (radioLines) {
      isPausedForControls.current = !isRadioPaused;
      setIsRadioPaused(true);
      setIsShowingControls(true);
      return;
    }
    // before a game (the avatar select, the picker): nothing to hold, just the card
    if (!isPlayingGame) {
      isPausedForControls.current = false;
      setIsShowingControls(true);
      return;
    }
    if (!gameManager.current) return;
    isPausedForControls.current = !isPaused && winner === null && !multiplayer; // (multiplayer never pauses: Jamie)
    if (isPausedForControls.current) {
      gameManager.current.togglePauseGame();
      publishGameUi(gameManager.current.getUiState());
    }
    setIsShowingControls(true);
  };

  const closeControls = () => {
    setIsShowingControls(false);
    // a scene held on the card goes on
    const heldBy = gameManager.current;
    if (heldBy && heldBy.controlsCard) {
      heldBy.closeControlsCard();
      publishGameUi(heldBy.getUiState());
      isPausedForControls.current = false;
      return;
    }
    if (radioLines) {
      if (isPausedForControls.current) setIsRadioPaused(false);
      isPausedForControls.current = false;
      return;
    }
    if (isPausedForControls.current && gameManager.current) {
      gameManager.current.togglePauseGame();
      publishGameUi(gameManager.current.getUiState());
    }
    isPausedForControls.current = false;
  };

  // the bezel's Controls button: the card up if it isn't, closed if it is (Jamie, 2026-12-13)
  const toggleControls = () => (isShowingControls ? closeControls() : openControls());

  // a scene held on the controls card (GameManager.getControlsCardStep): up it comes, the scene itself holding the game
  useEffect(() => {
    if (!controlsCard || device.isTouch) return;
    isPausedForControls.current = false;
    setControlsKind(controlsCard);
    setIsShowingControls(true);
  }, [controlsCard]);

  // each match gets its own driver, so a new match starts with a clean slate
  useEffect(() => {
    const gm = gameManager.current;
    if (!gm) return;
    gm.setNpcModelDriver(isTrainedNpcs ? new NpcModelDriver(gm.getTrainablePieces, () => npcAggressionRef.current) : undefined);
  }, [isTrainedNpcs, matchCount, levelId, campaignIndex]);

  // (the controls no longer pop up at the first fight: Jamie, playtest 21. an image version is on the backlog; the
  // Controls button still opens them)

  // (the Agent's trap, once his talk's done: it can be paused, the walking Lab's other scenes can't. Jamie, playtest 45)
  const isUnpausableWalk = !!level.isWalkingLevel && !(level.trap && !isCutscene && !isTalking);
  const handleClickPause = () => {
    if (isShowingControls) {
      closeControls();
      return;
    }
    if (radioLines) {
      setIsRadioPaused(paused => !paused);
      return;
    }
    if (!gameManager.current || winner !== null || multiplayer) return; // (multiplayer never pauses: Jamie)
    // (no pause in the walking Lab, nor on a picker or the vat over it, nor before a game: their Esc is their own. Jamie, playtest 39)
    if (isUnpausableWalk || labScreen || !isPlayingGame) return;

    gameManager.current.togglePauseGame();
    publishGameUi(gameManager.current.getUiState());
  };

  useKeyPress({ keyCodes: "Escape", keyUpCallback: handleClickPause, isCharacterDead: false });

  const quitGame = () => (multiplayer ? leaveMultiplayer() : (isPlayingGame || isBooted) && handleQuitToStart ? quitToStart() : leaveByZoom());

  // the touch menu (Jamie, 2026-11-28): open, the game pauses (where it can), and goes on as it closes
  const openTouchMenu = () => {
    setIsTouchMenuOpen(true);
    if (radioLines) {
      if (!isRadioPaused) {
        setIsRadioPaused(true);
        isMenuPaused.current = 'radio';
      }
      return;
    }
    const gm = gameManager.current;
    if (gm && !gameUiStore.isPaused && winner === null && !multiplayer && !isUnpausableWalk && !labScreen && isPlayingGame) {
      gm.togglePauseGame();
      publishGameUi(gm.getUiState());
      isMenuPaused.current = 'game';
    }
  };
  const closeTouchMenu = () => {
    setIsTouchMenuOpen(false);
    const gm = gameManager.current;
    if (isMenuPaused.current == 'radio') setIsRadioPaused(false);
    else if (isMenuPaused.current == 'game' && gm && gameUiStore.isPaused) {
      gm.togglePauseGame();
      publishGameUi(gm.getUiState());
    }
    isMenuPaused.current = false;
  };
  const touchMenu = {
    isOpen: isTouchMenuOpen,
    onOpen: openTouchMenu,
    onClose: closeTouchMenu,
    onControls: openControls,
    onQuit: quitGame,
    canPause: isMenuPaused.current !== false
  };

  // the Kaiju-Vision's bezel, the same on every screen it shows (Jamie, playtest 23): Pause, Controls and Leave, and the
  // display top right. Pause is off once a fight is decided (nothing left to hold)
  // (Jamie, 2026-12-01 mock-ups: the buttons top left and the ticker top right, each on its own tab of the casing)
  const getBezelButtons = ({ isPauseOff = false, ticker }) => (
    <>
      <ButtonTab>
        <BezelButton title="Pause" onClick={handleClickPause} disabled={isPauseOff}>Pause</BezelButton>
        <BezelButton title="How to play" onClick={toggleControls} disabled={!isControlsReady}>Controls</BezelButton>
        <BezelButton title="Goodbye!" onClick={quitGame}>Quit</BezelButton>
      </ButtonTab>
      {ticker && <TickerTab>{ticker}</TickerTab>}
    </>
  );

  // a cutscene's line waiting in the log moves on with any key. Enter does it through its Continue bar, below; Escape pauses.
  useEffect(() => {
    const handleKeyDown = ({ code, repeat }) => {
      const gm = gameManager.current;
      // (1 is handled with the number keys, below: it pressed twice before)
      if (repeat || !gm || !gm.cutscene || ["Enter", "NumpadEnter", "Escape", "Digit1", "Numpad1"].includes(code)) return;
      if (!gm.getIsDialogueWaiting()) return;
      // through the log's Continue bar where it shows: a line still typing finishes first (Jamie, playtest 19)
      const button = document.querySelector<HTMLElement>("[data-log-continue]");
      if (button) button.click();
      else gm.advanceDialogue();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Enter presses whatever moves things on: a Continue button, the radio's next line, or a cutscene's next line
  useKeyPress({
    keyCodes: ["Enter", "NumpadEnter"],
    keyUpCallback: () => {
      // (the controls card first: it's over everything else, and its Confirm closes it)
      const button = document.querySelector<HTMLElement>("[data-controls-card] [data-enter]") || document.querySelector<HTMLElement>('[data-choice-key="1"]') || document.querySelector<HTMLElement>("[data-enter]");
      if (button) button.click();
      else if (gameManager.current) gameManager.current.advanceDialogue();
    },
    isCharacterDead: false
  });

  // 1, 2...: the number keys press the buttons showing them, wherever there is a choice or a Continue.
  // powers are off whenever these show, so the keys never do both
  useKeyPress({
    keyCodes: [1, 2, 3, 4].flatMap(n => [`Digit${n}`, `Numpad${n}`]),
    keyUpCallback: code => {
      if (hotspotKeyCode.current == code) {
        hotspotKeyCode.current = undefined;
        return;
      }
      const button = document.querySelector<HTMLElement>(`[data-choice-key="${code.slice(-1)}"]`);
      if (button) button.click();
      else if (code.endsWith("1") && gameManager.current && gameManager.current.cutscene) gameManager.current.advanceDialogue(); // 1 moves a scene on, as Enter does
    },
    isCharacterDead: false
  });

  // F2 hides the dev tools, or brings them back
  useKeyPress({
    keyCodes: ["F2"],
    keyDownCallback: () => setIsDevHidden(isHidden => !isHidden),
    isCharacterDead: !import.meta.env.DEV
  });

  useKeyPress({
    keyCodes: ["BracketLeft", "BracketRight"],
    keyDownCallback: code => cycleLevel(code == "BracketRight" ? 1 : -1),
    isCharacterDead: !import.meta.env.DEV
  });

  const pressMoveKey = (code: string, isDown: boolean) => {
    if (getIsGuestPlaying()) mp.current.link.send({ t: 'key', code, isDown });
    else if (gameManager.current) {
      const input = gameManager.current.getPlayerInputHandler();
      if (isDown) input.addKey(code);
      else input.removeKey(code);
    }
  };
  const pressPower = (code: string) => getIsGuestPlaying() ? mp.current.link.send({ t: 'power', code }) : gameManager.current && gameManager.current.getPlayerInputHandler().usePlayerAbility(code, gameManager.current.getAccTime());

  useKeyPress({
    keyCodes: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"],
    keyDownCallback: code => pressMoveKey(code, true),
    keyUpCallback: code => pressMoveKey(code, false),
    isCharacterDead: isPaused || isPlayerDead
  });

  useKeyPress({
    keyCodes: ABILITY_KEY_CODES,
    keyDownCallback: pressPower,
    isCharacterDead: isPaused || level.isWalkingLevel
  });

  // the touch stick (Jamie, 2026-11-28): its direction held as the keys that give it, as if pressed
  const stickKeys = useRef<string[]>([]);
  const moveByStick = (dir: string) => {
    const next = isPaused || isPlayerDead ? [] : STICK_KEYS[dir] || [];
    stickKeys.current.filter(code => !next.includes(code)).forEach(code => pressMoveKey(code, false));
    next.filter(code => !stickKeys.current.includes(code)).forEach(code => pressMoveKey(code, true));
    stickKeys.current = next;
  };
  // (paused or down, the stick lets go: the game never sees a key held through it)
  useEffect(() => { if (isPaused || isPlayerDead) moveByStick("idle"); }, [isPaused, isPlayerDead]);
  // a touch power button: as its number key
  const pressPowerByTouch = (index: number) => {
    if (isPaused || level.isWalkingLevel) return;
    pressPower(ABILITY_KEY_MAPPINGS[index]);
  };

  useEffect(() => {
    if (winner === null || !isPlayingGame) return;
    const isWon = winner === GameResult.PlayerWon;
    if (!level.isWalkingLevel) playSfx(isWon ? "win" : "lose"); // (Jamie, 2026-11-26)
    if (mp.current.isStarted && mp.current.config && mp.current.config.mode == 'coop') {
      // co-op's guest done with a scene of their own: the Lab's door (back to the host's map), or the map's Lab (into the host's)
      if (mp.current.isLocal && multiplayer && multiplayer.link.role == 'guest') {
        // (with whatever they picked there: their powers, their color)
        const guestAvatar = mp.current.config.guest.avatar;
        const picks = { powers: settingsManager.getSortedPlayerChosenAbilityElementsString(), color: getAvatarColor(guestAvatar) || mp.current.config.guest.color };
        mp.current.config.guest = { ...mp.current.config.guest, ...picks }; // (their own copy too: the host's game is built from it)
        multiplayer.link.send({ t: mp.current.isLocal == 'map' ? 'joinLab' : 'rejoin', ...picks });
        endMatch();
        setIsCoopHostBusy(true);
      }
      return; // (co-op: the host's campaign decides what's next)
    }
    if (mp.current.isStarted) {
      const title = gameManager.current && gameManager.current.getMultiplayerTitle ? gameManager.current.getMultiplayerTitle(isWon) : isWon ? "You Won!" : "You Lost";
      const timeout = setTimeout(() => setMatchEnd({ title, buttons: [{ text: "Play again", onClick: playMultiplayerAgain }, { text: "New Match", onClick: () => backToMultiplayerSetup(true) }] }), MATCH_END_DELAY_MS);
      return () => clearTimeout(timeout);
    }
    if (isWon && level.skillOnLeave) unlockSkill(level.skillOnLeave); // the Street's Teleport
    // the training points left: lost when hit, for good (F7)
    const pointsLeft = gameManager.current ? gameManager.current.getTrainingPoints() : trainingPoints;
    setTrainingPoints(pointsLeft);
    // recruits who died in this fight are gone for good (the permadeath dev option). Only in a fight won (Jamie,
    // playtest 33: a fight lost is fought again, and the retry's outcome is the one that counts; the wipe's dead were
    // kept before, so all were gone by the final fight though all lived through the retry)
    const fallen = isWon && isPermadeath && gameManager.current ? gameManager.current.getFallenRecruits() : [];
    if (fallen.length) setFallenRecruits(list => [...list, ...fallen.filter(avatar => !list.includes(avatar))]);
    // (and for the radio call after: who died here, U9. A fight lost is fought again: only the one won counts)
    if (isWon && gameManager.current && !level.isWalkingLevel && !level.isTraining && !level.trap) lastFightDeaths.current = { fallen, ...gameManager.current.getFallenTeam() };
    if (level.isWalkingLevel && isWon && gameManager.current && gameManager.current.isTrainingChosen) {
      const trainingLevelId = gameManager.current.trainingLevelId || level.training.levelId;
      swirlThenClouds(() => startTraining(trainingLevelId));
      return;
    }
    // the training's end (Jamie): won, the recruit's power (or, sparring, a training point each for the player and the
    // teammate), and back to the walking battleground, its card shown there; lost, another go, or back to the battleground
    if (level.isTraining) {
      const isSparring = !!level.rival.isSparring;
      const skill = isWon && !isSparring ? unlockRecruitSkill(level.rival.avatar) : undefined;
      const visitLevelId = level.visitLevelId;
      const backToBattleground = () => fadeOutThen(() => returnFromTraining(visitLevelId));
      // co-op's sparring (Jamie): the host against the guest; whoever wins, the health point is theirs alone, and either way
      // back to the battleground
      if (isSparring && isCoopMatch()) {
        const gain = point => Math.min(point + SPARRING.bonusPerWin, SPARRING.maxPoints);
        const winner = isWon ? 'player' : 'teammate';
        setTrainingPoints({ ...pointsLeft, [winner]: gain(pointsLeft[winner]) });
        setSparredLevelIds(ids => ids.includes(visitLevelId) ? ids : [...ids, visitLevelId]);
        isHealthRewardDue.current = true;
        trainingOutcome.current = { isSparring, avatar: level.rival.avatar };
        pendingRewardText.current = { text: isWon ? "Host won: +1 temporary health point" : "Guest won: +1 temporary health point" };
        const timeout = setTimeout(backToBattleground, device.isTouch ? TOUCH_RAGDOLL_HOLD_MS + 1000 : TRAINING_WIN_HOLD_MS);
        return () => clearTimeout(timeout);
      }
      if (isWon) {
        if (isSparring) {
          const gain = point => Math.min(point + SPARRING.bonusPerWin, SPARRING.maxPoints);
          setTrainingPoints({ player: gain(pointsLeft.player), teammate: gain(pointsLeft.teammate) });
          setSparredLevelIds(ids => ids.includes(visitLevelId) ? ids : [...ids, visitLevelId]);
          isHealthRewardDue.current = true;
        }
        trainingOutcome.current = { isSparring, avatar: level.rival.avatar };
        pendingRewardText.current = isSparring ? { text: "Gained +1 temporary health point" } : skill ? { text: `${skill.name} power unlocked!`, power: skill.element } : undefined;
        const timeout = setTimeout(backToBattleground, device.isTouch ? TOUCH_RAGDOLL_HOLD_MS + 1000 : TRAINING_WIN_HOLD_MS);
        return () => clearTimeout(timeout);
      }
      const timeout = setTimeout(() => setMatchEnd({ title: "You Lost", buttons: [
        { text: "Try again", onClick: () => fadeOutThen(() => startTraining(level.id)) },
        { text: "Leave", onClick: backToBattleground }
      ] }), MATCH_END_DELAY_MS);
      return () => clearTimeout(timeout);
    }
    if (level.isWalkingLevel && isWon) {
      const site = gameManager.current && gameManager.current.reachedSite;
      swirlThenClouds(site && site.isDetour ? () => visitSite(site) : leaveLevel);
      return;
    }
    if (isWon && level.agentDrops) unlockRecruitSkill("agent");
    if (isWon && campaignIndex !== null && getIsLastSection(campaignIndex)) {
      addUnlock("agent");
      // the game beaten, and nothing left to Continue, at once: not only once the title's timer fires, which leaving
      // before it cancels (Jamie, mobile playtest 5: M73, Continue still on the start screen after beating it)
      addUnlock(GAME_BEATEN_UNLOCK);
      saveCampaign(undefined);
    }
    const ragdollHoldMs = device.isTouch && level.rival ? TOUCH_RAGDOLL_HOLD_MS : MATCH_END_DELAY_MS;
    const titleTimeoutRef = setTimeout(() => setMatchEnd(getMatchEnd(isWon)), ragdollHoldMs);
    if (!isWon || !level.rival) return () => clearTimeout(titleTimeoutRef);

    // black rises over the fight. the scene is set while it is dark, with everyone and the camera already in place.
    const wipeTimeoutRef = setTimeout(() => setIsWiping(true), ragdollHoldMs + RECRUIT_TIMING.titleMs);
    const sceneTimeoutRef = setTimeout(() => {
      setMatchEnd(undefined);
      gameManager.current.startRecruitScene();
      publishGameUi(gameManager.current.getUiState());
    }, ragdollHoldMs + RECRUIT_TIMING.titleMs + WIPE_MS / 2);
    const wipeEndRef = setTimeout(() => setIsWiping(false), ragdollHoldMs + RECRUIT_TIMING.titleMs + WIPE_MS);
    return () => {
      [titleTimeoutRef, wipeTimeoutRef, sceneTimeoutRef, wipeEndRef].forEach(clearTimeout);
    };
  }, [winner, isPlayingGame, campaignIndex]);

  const isWindowOpen = !isMonitorAlways && (isWideShot || (level.isWalkingLevel && !level.isMapWalk));

  const sceneFades = isPlayingGame && createPortal(
    <>
      {!getIsSceneFadeSkipped(radioLines ? `radio ${campaignIndex}` : `match ${matchCount}`) && <OnMonitor key={radioLines ? `radio ${campaignIndex}` : `match ${matchCount}`}><SceneFadeIn /></OnMonitor>}
      {isFadingOut && <OnMonitor><SceneFadeOut /></OnMonitor>}
      {labCover == "in" && <OnMonitor zIndex={2147483647}><SceneFadeIn /></OnMonitor>}
      {labCover == "out" && <OnMonitor zIndex={2147483647}><SceneFadeOut /></OnMonitor>}
    </>,
    document.body
  );

  // hidden dev tools leave one small button in the corner to bring them back
  const devShowButton = import.meta.env.DEV && isDevHidden && !IS_MEMORIAL_PREVIEW && !IS_NOTICE_VIEW && (
    <DevShowButton onClick={() => setIsDevHidden(false)} title="Show dev options (F2)">dev</DevShowButton>
  );

  // what stands beside the monitor in a game: the HUDs, the dialogue panel, the Lab's color vat
  // (not back up for a training's reward in the battleground: they came back for a moment and flew off again before the
  // words. Jamie, playtest 39; the card says what was won)
  const isHudsShowing = !IS_MEMORIAL_PREVIEW && !isEditingTiles && !isLogClosing && !isSideLeaving && !level.isWalkingLevel && (!isCutscene || isHudsKept) && !recruitScene && !(matchEnd && matchEnd.isFinale);
  hudsShowingRef.current = isHudsShowing;
  if (gameManager.current) gameManager.current.isHudsUp = isHudsShowing; // (a turned one's HUD waits for them: updateLeavingHuds)
  // (touch: not over a training's result: the panel waits for it to go. Jamie, mobile playtest 5, M65)
  const isLogShowing = !IS_MEMORIAL_PREVIEW && !IS_NOTICE_VIEW && !isSideLeaving && labScreen != "colors" && ((isCutscene && !isBalloonScene) || !!recruitScene || isTalking) && !(isTouch && !!rewardNotice && !rewardNotice.power);
  /*
    The monitor in the middle when nothing is beside it (Jamie, playtest 33, a rule for every screen: e.g. after the
    Peninsula fight, the HUDs gone, it centers; the dialogue panel coming, it eases aside again). Not for a hand-off:
    one side thing going and another coming right after (the panel out, the HUDs in) keeps it aside: by what the game
    knows is coming, not by a wait (playtest 46; it was a 5 s wait). (Playtest 27 had it hold its place always.)
  */
  // (the panel only when it is drawn: it has lines, or is still coming apart. A shouted line is a balloon, no panel)
  // (once Recruit or Terminate is pressed, the panel goes at once and the monitor centers, on every platform: Jamie,
  // mobile playtest 1 for touch, playtest 45 for the rest)
  const isChoiceMade = !!recruitScene && !!recruitChoice;
  // (HUDs only while someone's left to have one: the whole team down, they've all flown off, and the monitor centers.
  // Jamie, playtest 46)
  const isAnyHudLeft = [...(players || []), ...(recruits || [])].some(pd => !pd.isDead);
  const isSideContent = (isHudsShowing && isAnyHudLeft) || (isLogShowing && dialogueLog.length > 0 && !isChoiceMade) || (isLogClosing && !isChoiceMade) || labScreen == "colors"
    // (the radar call's panel, beside the monitor on a desktop: playtest 46's audit, with no wait to cover it)
    || (!!radioLines && !isTouch);
  const [isMonitorCentered, setIsMonitorCentered] = useState(false);
  // a game starting (from the picker, where the monitor stood aside): it starts aside too, and centers later if
  // nothing comes beside it, rather than jumping to the middle (Jamie, playtest 34)
  useEffect(() => { if (!isPlayingGame) setIsMonitorCentered(false); }, [isPlayingGame]);
  // (and on each game's start: back from the Lab's power picker, nothing beside it before or after, it stayed aside.
  // Jamie, playtest 40)
  /*
    (Jamie, playtest 46: no waiting rules) the monitor centers the moment nothing is beside it, unless the game knows
    something is coming there: a fight's scene before the fight (its HUDs come once it's over), or lines on their way to
    the dialogue panel (GameManager.getIsLogAhead: the scene playing has words to come, or a talk has begun). Anything
    beside it, it goes aside at once. So one thing going and the next coming (the panel out, the HUDs in) never centers
    it between them, and nothing coming centers it straight away.
  */
  useEffect(() => {
    // (Quit: the monitor stays where it is till it's off; it went aside and back as the HUDs and panel left. Jamie,
    // playtest 49)
    if (isQuittingToStart) return;
    if (isSideContent || !isPlayingGame) {
      setIsMonitorCentered(false);
      return;
    }
    const isFightComing = !level.isWalkingLevel && isCutscene && !matchEnd;
    if (isFightComing || isLogAhead) return;
    setIsMonitorCentered(true);
  }, [isSideContent, isPlayingGame, matchCount, !!level.isWalkingLevel, isCutscene, !!recruitScene, !!matchEnd, isLogAhead, isQuittingToStart]);
  // dev: each center or aside, with what was beside it, for scripted checks of the rule (window.__kaiju.centerLog)
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const log = ((window as any).__kaijuCenterLog = (window as any).__kaijuCenterLog || []);
    log.push({ at: Math.round(performance.now()), isCentered: isMonitorCentered, level: level.id, huds: isHudsShowing && isAnyHudLeft, log: isLogShowing && dialogueLog.length > 0, closing: isLogClosing, ahead: isLogAhead, cutscene: isCutscene, radio: !!radioLines });
  }, [isMonitorCentered]);
  const gameWindow = isMonitorCentered && !isAdjustingWindow ? getCenteredWindow(playWindow) : playWindow;
  // (touch: the whole screen, or left of the dialogue panel while it's there)
  // the color the Lab's vat opens with (its touch CANCEL / CONFIRM is against it)
  const vatStartColor: string = selectedAvatar ? (getAvatarColor(selectedAvatar) || PIECES_INFO[selectedAvatar].color) : "#ffffff";
  // (touch: once Recruit or Terminate is pressed, the panel goes at once and the result fills the screen: Jamie, mobile
  // playtest 1)
  const isTouchChoiceMade = isChoiceMade; // (every platform now: Jamie, playtest 45)
  // (touch: the player moving and fighting, so the stick and the objective show)
  // (none of it over a progress code screen, as a section begins, or once a walk has ended (Sewers 2's white-out into
  // black, before the Lab). Jamie, mobile playtest 5, M62, M69, M70)
  const isTouchHudHidden = !!progressCode || isTouchHudHeld || (!!level.isWalkingLevel && winner !== null);
  // (and none through a take-over's hand-off, the hold on the death and the close-up on the next, the menu still there: the
  // controls back with the new one. Jamie, 2026-12-16)
  const isTouchInControl = !matchEnd && !isLogShowing && !recruitScene && !labScreen && !isShowingControls && (!isCutscene || isHudsKept) && !isTouchHudHidden && !isTakeOverWaiting;
  const touchWindow = labScreen == "colors" ? { ...FULL_WINDOW, right: 1 - TOUCH_VAT.share }
    : ((isLogShowing && dialogueLog.length > 0) || isLogClosing) && !isTouchChoiceMade ? { ...FULL_WINDOW, right: 1 - TOUCH_DIALOGUE.share } : FULL_WINDOW;

  // the screens before a game (the avatar select and the power picker) are on the Kaiju-Vision monitor (Jamie, 2026-11-14),
  // one and the same monitor through both (its bezel buttons, display and light as in a game: Jamie), with the
  // Play!/Back console beside it from the avatar select on
  const isPreGame = !isPlayingGame && (isChoosingAvatar || !isSkippingPicker);
  // (a touch device's intro: the monitor stays in the middle, no side units coming: TOUCH_INTRO)
  const preGameWindow = isConsoleIn && !device.isTouch ? playWindow : getCenteredWindow(playWindow);
  // the touch intro's cut: the avatar select's opening seen on the room's computer, then the touch layout
  useEffect(() => {
    if (!isTouchIntro || !isBooted || !isChoosingAvatar) return;
    const timeout = setTimeout(() => { setIsTouchIntro(false); setIsTouchCut(true); }, TOUCH_INTRO.avatarMs);
    return () => clearTimeout(timeout);
  }, [isTouchIntro, isBooted, isChoosingAvatar]);
  // (the cut: black a moment, fading off the touch layout, so its laying out isn't seen)
  const [isTouchCut, setIsTouchCut] = useState(false);
  useEffect(() => {
    if (!isTouchCut) return;
    const timeout = setTimeout(() => setIsTouchCut(false), TOUCH_INTRO.cutMs);
    return () => clearTimeout(timeout);
  }, [isTouchCut]);
  const [isBackFromPicker, setIsBackFromPicker] = useState(false);
  // a character clicked on the avatar select: the side monitor's content fades as the scene moves on (Jamie, playtest 34)
  const [isAvatarPicked, setIsAvatarPicked] = useState(false);
  useEffect(() => { if (isChoosingAvatar) setIsAvatarPicked(false); }, [isChoosingAvatar]);
  const goBackFromPicker = isLabPicker ? returnToLab : pickerFrom == 'avatar' ? () => {
    // (the avatar select comes up still zoomed in on the chosen one, where the picker's avatar and name were, then the
    // camera pulls back out with everything on it: Jamie)
    setHandOverAvatar(selectedAvatar);
    setHoveredAvatar(undefined);
    setIsBackFromPicker(true); // (no arcs round its directive again: Jamie, playtest 34)
    setIsChoosingAvatar(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setHandOverAvatar(undefined)));
  } : () => leaveByZoom();
  // Play! (Jamie): the side monitor and the console fly off right, ripping their wires out, gone before the first
  // scene; the screen's fade to black runs as they go. (From the Lab, straight back.)
  const playFromConsole = () => {
    if (isFlyingOff) return;
    // (multiplayer's picker: Next, on to the vat with the side units where they are, their screens changing over.
    // Jamie, mp playtest 2: they flew off and back)
    if (multiplayer && !isLabPicker && !mp.current.isLocal && !mp.current.isColorPicked) {
      handleClickPlay();
      return;
    }
    // (back to the Lab too: the side units fly off first. Jamie, playtest 26)
    if (isLabPicker) {
      flyOffThen(handleClickPlay);
      return;
    }
    setIsFlyingOff(true);
    // (the next scene only once they're all the way out of sight, tucked under the casing: it came at 1.05 s, and the
    // picker went with them still in view. Jamie, playtest 36)
    setTimeout(handleClickPlay, FLY_OFF.ms + 50);
  };
  // the side units fly off, then 'callback' (the picker's own buttons too)
  const flyOffThen = callback => {
    if (isFlyingOff) return;
    setIsFlyingOff(true);
    setTimeout(callback, Math.max(0, FLY_OFF.ms - SCREEN_FADE.ms + 100));
  };
  // single player's Back on the avatar select (Jamie, mp playtest 3): the side units off, the monitor's start menu
  // again (Single Player / Multiplayer), past its PLAY
  const [bootStartAt, setBootStartAt] = useState<string | undefined>(() => { const startAt = QUIT_RESTART.startAt; QUIT_RESTART.startAt = undefined; return startAt; });
  const [isMultiplayerUnveil] = useState(() => { const isUnveil = !!QUIT_RESTART.isMultiplayerUnveil; QUIT_RESTART.isMultiplayerUnveil = false; return isUnveil; });
  const backToStartMenu = () => flyOffThen(() => {
    resetBoot();
    setBootStartAt("mode");
    setIsConsoleIn(false);
    setIsFlyingOff(false);
    setIsBooted(false);
  });
  // the avatar select's choice (named: dev only, scripted checks choose it too)
  const chooseAvatar = (player, teammate) => {
    // a first play skips the power picker: Discharge, Wildfire and Dispel to start (Jamie); every replay after it shows it
    const isFirstPlay = getIsFirstPlay();
    markPlaythroughStarted();
    chooseTeam(player, teammate);
    // (co-op: the guest is the other one, the teammate)
    const isResuming = !!resumeCampaign.current;
    resumeCampaign.current = undefined;
    if (mp.current.link && mp.current.link.role == 'host' && multiplayerSetup && multiplayerSetup.mode == 'coop') mp.current.link.send({ t: 'coopAvatar', avatar: player });
    // (from a progress code: its campaign's state kept, not a new playthrough's)
    if (!isResuming) startNewPlaythrough();
    // (Jamie, playtest 34: the first play shows the picker too, nothing picked; "Recommended" on the
    // first fight's powers. It skipped it before, with Discharge, Wildfire and Dispel set)
    if (isFirstPlay) {
      settingsManager.setSortedPlayerChosenAbilityElementsString([]);
      setPickedAbilities([]);
    }
    setPickerFrom('avatar');
    setIsChoosingAvatar(false); // the picker comes up on the same monitor
  };
  if (import.meta.env.DEV) (window as any).__kaijuChooseAvatar = chooseAvatar;
  useEffect(() => {
    if (!isContinuing.current || !isBooted || isChoosingAvatar || pickedAbilities.length != 3) return;
    isContinuing.current = false;
    handleClickPlay();
  }, [isBooted, isChoosingAvatar, pickedAbilities, campaignIndex, selectedAvatar]);
  /*
    The picker on a touch screen (Jamie, 2026-11-28; mobile step 2): the Agent's panel on the right, the picker on the
    left, one button at the panel's foot. From the avatar select: BACK until three are picked, then PLAY. From the Lab:
    CANCEL (red) while nothing's changed, or changed with fewer than three; CONFIRM (green) once one or more is different
    and three are picked. CANCEL puts back the powers held as it opened.
  */
  const isTouchPicker = isTouch && isBooted && !isChoosingAvatar && !isMultiplayerVat && !isMultiplayerSetupOpen;
  const labPicksAtOpen = useRef<string[]>([]);
  const isPickedThree = pickedAbilities.length == 3;
  const isLabPicksChanged = isLabPicker && (pickedAbilities.length != labPicksAtOpen.current.length || pickedAbilities.some(element => !labPicksAtOpen.current.includes(element)));
  const cancelLabPicker = () => {
    const picks = labPicksAtOpen.current;
    setPickedAbilities(picks);
    settingsManager.setSortedPlayerChosenAbilityElementsString(picks);
    returnToLab();
  };
  const touchPickerButton = isLabPicker
    ? (isLabPicksChanged && isPickedThree ? { text: "CONFIRM", tone: "go", onClick: playFromConsole } : { text: "CANCEL", tone: "stop", onClick: cancelLabPicker })
    : (isPickedThree ? { text: "PLAY", tone: "go", onClick: playFromConsole } : { text: "BACK", tone: "stop", onClick: goBackFromPicker });
  // (the Agent's words: "Pick three abilities." while fewer are picked, as Jamie asked, written out as on the other
  // screens: playtest 46; the other is Claude's, to check)
  // (Jamie, playtest 43: the Lab's, before and after a change; the first picker's ready line his too)
  // (three picked with no attack among them: the speaker asks the player to think again. Jamie, iPad playtest 1, I7)
  const isPacifistPick = isPickedThree && getIsPacifistPick(pickedAbilities);
  // (the walking Lab before the trap: the Agent is missing, so the teammate speaks, the same lines. I5)
  const isTeammatePickerVoice = isLabPicker && level.id == "labBeforeTrap";
  const touchPickerLine = isPacifistPick && (!isLabPicker || isLabPicksChanged)
    ? PACIFIST_LINES[isTeammatePickerVoice ? "teammate" : "agent"]
    : isLabPicker
    ? (isLabPicksChanged && isPickedThree ? "You're ready to go." : "Choose new abilities or keep the ones you have.")
    : (isPickedThree ? "You're ready to go." : "Pick three abilities.");
  const teammateBio = AVATAR_BIOS[selectedTeammate] || AVATAR_BIOS.girl;
  const touchPickerSpeaker = isTeammatePickerVoice ? { name: showNames(teammateBio.name), avatar: selectedTeammate || "girl" } : undefined;
  /*
    A phone's avatar select (Jamie, mobile playtest 3, M37): the Agent in the picker's panel (his picture and words had
    been tiny on a screen between the tanks): "Welcome, recruit. Who are you?", or the file of the one tapped. The one
    panel stays from the avatar select to the picker and back, only its words changing; the game beside it slides.
  */
  const isTouchSelect = isTouch && isBooted && isChoosingAvatar && !isMultiplayerSetupOpen && !isMultiplayerVat;
  useAgentPanelSignals(isTouchSelect && isMonitorOn, isBackFromPicker ? 0 : TOUCH_SELECT_FADE_MS);
  // (none on a phone or tablet: the Agent's question stays. Jamie, mobile playtest 6, M77)
  const selectBioOf = isTouch ? undefined : hoveredAvatar || handOverAvatar;
  const selectBio = selectBioOf && AVATAR_BIOS[selectBioOf];
  const touchPanel = isTouchSelect
    ? { text: selectBio ? showNames(selectBio.bio) : AGENT_CALL_LINE, speaker: selectBio ? { name: showNames(selectBio.name), avatar: selectBioOf } : undefined }
    : { text: touchPickerLine, button: touchPickerButton, speaker: touchPickerSpeaker };
  const preGameMonitor = (
    <GameArea style={pullStyle}>
      {IS_LINKED_ENTRY && <LinkFadeIn />}
      {/* (the touch intro plays itself: no taps till the cut) */}
      {isTouchIntro && <div data-touch-intro style={{ position: "fixed", inset: 0, zIndex: 2147483647 }} />}
      {isTouchCut && <TouchCut style={{ animationDuration: `${TOUCH_INTRO.cutMs}ms` }} />}
      {!isTouch && <RoomBackdrop />}
      {/* (the HUD drones' blasts: the desktop HUD's only. Not on a phone, where its full-screen blended canvas cost every
          frame for nothing: mobile playtest 3, M45) */}
          {!isTouch && <HudExplosions />}
      <GameFrame data-game-frame $shift={!isTouch && (monitorShift == 'in' || monitorShift == 'fade') ? monitorShift : undefined} style={isTouch ? getTouchFrameStyle() : undefined}>
        {/* (touch: no casing, the whole screen; the picker on the left beside the Agent's panel) */}
        {/* (touch: the screen's box changes at once between the avatar select and the picker, not sliding: mid-slide the
            picker's avatar and the tank behind it, placed by different rules, came apart. Jamie, playtest 43) */}
        <PlayWindow playWindow={!isTouch ? preGameWindow : isTouchPicker || isTouchSelect ? { ...FULL_WINDOW, right: 1 - TOUCH_DIALOGUE.share } : FULL_WINDOW} isBare={isTouch} isCut={isTouch} setPlayWindow={updatePlayWindow} isAdjusting={false} isOpen={false} isPoweredOn={isMonitorOn} isClipped hasGlare={!isTouch} buttons={!isTouch && getBezelButtons({
          isPauseOff: true, // nothing to pause yet
          ticker: <ObjectiveTicker text="" isKaijuCount={false} count={0} toWin={0} />
        })}>
          {/* multiplayer's match setup: the host's, the guest waiting on it (Jamie) */}
          {isMonitorOn && isBooted && multiplayer && !multiplayerSetup && <MatchSetup isWaiting={multiplayer.link.role == 'guest'} progress={multiplayerProgress} onProgress={progress => mp.current.link && mp.current.link.send({ t: 'setupProgress', progress })} onDone={chooseMultiplayerSetup} />}
          {/* (single player that isn't Continue is always a New Game, its own unlocks empty: a phone with no campaign saved
              skips Continue / New Game and came in with no word, so the campaign read what's opened for good, all of it
              after a full playthrough: the Hazmat Worker and every power in the first fight. Jamie, 2026-12-08) */}
          {isMonitorOn && !isBooted && <MonitorBoot startAt={bootStartAt} isMultiplayerUnveil={isMultiplayerUnveil} isAutoPlay={isTouchIntro} onDone={linked => { if (linked && linked.link) setMultiplayer(linked); if (linked && linked.isContinue) continueCampaign(); else if (!(linked && linked.link)) startNewGame(); setIsBooted(true); }} />}
          {/* (the avatar select, the picker and the vat: in the screen's design box, today's size on a wider screen; the
              Lab picture runs on past it. Layout phase 2) */}
          {/* (touch: not drawn under the start screen: its tanks' water filter, the Lab's lights and the screens' static
              ran on unseen there, and the PLAY screen stuttered. Jamie, mobile playtest 2, M27) */}
          <TouchSlide style={isTouch && isMonitorOn && !isBooted ? { display: "none" } : undefined} key={isTouch ? (isChoosingAvatar ? "select" : "picker") : "box"} $from={isTouch && isBooted && !isMultiplayerSetupOpen && !isMultiplayerVat ? (isChoosingAvatar ? (isBackFromPicker ? "left" : undefined) : "right") : undefined}>
          <DesignBox style={isTouch && isChoosingAvatar ? { transform: `scale(${TOUCH_SELECT_SHOT.zoom})`, transformOrigin: TOUCH_SELECT_SHOT.origin } : undefined}>
          {/* the Lab behind them, darkened, lit round the avatars (Jamie) */}
          <MonitorLabBackdrop mode={isChoosingAvatar ? "choice" : "picker"} hovered={hoveredAvatar} focus={isChoosingAvatar ? (isTouch ? undefined : handOverAvatar) : selectedAvatar} isInstant={isTouch} />
          {/* (touch: the Agent was on a screen behind, between the two characters; he's in the panel now: M37) */}
          {isMultiplayerSetupOpen || isMultiplayerVat ? null : isChoosingAvatar ? (
            <AvatarsInTheDark style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transition: FOCUS_MOVE, transform: isTouch ? "none" : getFocusTransform(handOverAvatar), ...(isBooted && !isBackFromPicker && !isTouch ? {} : { animation: "none" }) }}>
            <AvatarChoice isReady={isMonitorOn} isArcs={!isBackFromPicker && !isTouch} onPick={() => setIsAvatarPicked(true)} onHover={setHoveredAvatar} onHandOver={setHandOverAvatar} onChoose={chooseAvatar} />
            </AvatarsInTheDark>
          ) : (
            <AbilityPicker
              key="picker"
              handleClickHome={handleClickHome}
              pickedAbilities={pickedAbilities}
              setPickedAbilities={setPickedAbilities}
              handleClickPlay={playFromConsole}
              playLabel={isLabPicker ? "Back to Lab" : undefined}
              onBack={isLabPicker ? () => flyOffThen(cancelLabPicker) : undefined /* (the powers they had put back: Jamie, 2026-12-04) */}
              isTeammate={isTeammate}
              setIsTeammate={setIsTeammate}
              recommended={multiplayerSetup && multiplayerSetup.mode != 'coop' ? [] : getRecommendedPowers(isLabPicker ? campaignIndex : 0) /* (none in a match: only the campaign has its fights to recommend for. Jamie) */}
              isTouch={isTouch}
              isAgentScreen={!isTouch && !isLabPicker /* (the first picker: the Agent, not Stompy or the class. Jamie, playtest 46) */}
              isLabPicker={isLabPicker}
            />
          )}
          {/* the chosen one's name and number on the picker: the avatar select's own, where the camera left them (Jamie) */}
          {!isChoosingAvatar && selectedAvatar && (
            <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: getFocusTransform(selectedAvatar), pointerEvents: "none", zIndex: 7 }}>
              <AvatarChoice nameOnly={selectedAvatar} isReady={false} />
            </div>
          )}
          {/* some bubbles over the avatars, in step with the backdrop (Jamie) */}
          <MonitorLabBackdrop layer="front" mode={isChoosingAvatar ? "choice" : "picker"} focus={isChoosingAvatar ? (isTouch ? undefined : handOverAvatar) : selectedAvatar} isInstant={isTouch} />
          {/* (not again when back from the picker: the lights are on already, Jamie, playtest 34) */}
          {isChoosingAvatar && isBooted && !isBackFromPicker && !isMultiplayerSetupOpen && (isTouch ? <TouchSelectFadeIn /> : <LabLightsOn />)}
          {isMultiplayerWaiting && !multiplayerLostText && <MultiplayerWaiting text={multiplayerSetup && multiplayerSetup.mode == 'coop' ? "Waiting for host..." : undefined} />}
          {multiplayer && multiplayer.link.role == 'guest' && multiplayerSetup && multiplayerSetup.mode == 'coop' && isCoopAvatarWaiting && !multiplayerLostText && <MultiplayerWaiting text="Host is choosing a character..." />}
          {multiplayerLostText && (
            <MultiplayerWaiting text={multiplayerLostText}>
              <EndButton onClick={leaveMultiplayer}>Quit</EndButton>
            </MultiplayerWaiting>
          )}
          {isMultiplayerVat && (
            <IrradiationVat avatar={selectedAvatar} startColor={mp.current.color || getAvatarColor(selectedAvatar) || PIECES_INFO[selectedAvatar].color} isDunkReady={!!multiplayerSetup && multiplayerSetup.mode != "coop"}
              actions={vatActions} onBusy={setIsVatBusy}
              onIrradiate={color => { mp.current.color = color; }}
              // (the side units fly off from here, as from the picker's Play)
              onClose={() => flyOffThen(() => { if (mp.current.color === undefined) mp.current.color = null; mp.current.isColorPicked = true; setIsMultiplayerVat(false); handleClickPlay(); })} />
          )}
          </DesignBox>
          </TouchSlide>
          {screenFade == 'out' && <ScreenBlack />}
        </PlayWindow>
        {(isTouchPicker || isTouchSelect) && isMonitorOn && <AgentPanel {...touchPanel} />}
        {/* (the menu here too, bottom left, clear of the tanks and the powers: Jamie, live-site playtest) */}
        {(isTouchPicker || isTouchSelect) && isMonitorOn && <TouchHud layoutId={touchLayoutId} onLayout={id => { saveTouchLayoutId(id); setTouchLayoutId(id); }} pd={undefined} isPaused={false} isHudShowing={false} isStickShowing={false} isPowersShowing={false} objective="" onDir={moveByStick} onPower={pressPowerByTouch} menu={touchMenu} isMenuBottomLeft />}
        {isMonitorOn && isBooted && !isMultiplayerSetupOpen && !device.isTouch && (
          <>
            {/* from the avatar select on, flying in with the console (Jamie) */}
            <div data-mock="side-monitor" style={{ display: "contents" }}>{/* (the apartment mock-up tool hides or shows each side element by this: dev) */}
              <SideMonitor isPickerShowing={!isChoosingAvatar} screen={isChoosingAvatar ? "avatar" : isMultiplayerVat ? "vat" : "picker"} isPoweredOff={isSideOff} isLeaving={isFlyingOff} isQuiet={isBackFromPicker} isFadingOut={isChoosingAvatar && isAvatarPicked} bioOf={hoveredAvatar || handOverAvatar} /* (the Agent's question unless a tank is hovered; once one's chosen, its file stays: Jamie, playtests 27 and 29) */ />
            </div>
            {/* multiplayer: its face turns over to each screen's buttons (Jamie, mp playtests 2-3): the avatar select's
                Next alone (a character clicked is the way on), the picker's Back and Next, the vat's Back and Play.
                Single player: one face, Play and Back throughout, Back on the avatar select to the start menu */}
            <div data-mock="console" style={{ display: "contents" }}>
            <PlayConsole
              faceKey={!multiplayer ? undefined : isChoosingAvatar ? "avatar" : isMultiplayerVat ? "vat" : "picker"}
              screenKey={isChoosingAvatar ? "avatar" : isMultiplayerVat ? "vat" : "picker"}
              {...(isChoosingAvatar ? (multiplayer ? { isReady: false, playLabel: "Next", onPlay: () => {} } : { isReady: false, playLabel: "Play", onPlay: () => {}, onBack: backToStartMenu, isBackDisabled: isFlyingOff || isAvatarPicked })
                : isMultiplayerVat ? { isReady: !isVatBusy && !isFlyingOff, playLabel: "Play", onPlay: () => vatActions.current && vatActions.current.play(), onBack: () => setIsMultiplayerVat(false), isBackDisabled: isVatBusy || isFlyingOff }
                : {
                  isReady: pickedAbilities.length == 3,
                  playLabel: isLabPicker ? "Back to Lab" : multiplayer && !mp.current.isLocal ? "Next" : "Play", /* (no "!": Jamie, playtest 28) */
                  onPlay: playFromConsole,
                  onBack: isLabPicker ? undefined : goBackFromPicker
                })}
              isLeaving={isFlyingOff}
            />
            </div>
          </>
        )}
        {(isShowingControls || (!isTouch && !!notices.preview("tileRowDesktop"))) && <ControlsOverlay kind={controlsKind} onClose={closeControls} look={notices.look("tileRowDesktop")} />}
      </GameFrame>
    </GameArea>
  );

  // the fight's end title ("Kaiju Terminated"), its look from the Notices tool ('previewStyle': the tool's held preview)
  const renderEndTitle = (title: string, previewStyle: React.CSSProperties | undefined = undefined) => {
    const look = notices.look("endTitle");
    const text = isTouch && device.kind == "phone" && getIsTouchOneLineTitle(title, true) ? title : breakTitle(title, isTouch && !getIsTouchOneLineTitle(title));
    return <EndTitle data-notice="endTitle" style={{ ...withNoticeShift(look, withNoticeLook(look, { ...getEndTitleFit(breakTitle(title)), ...(isTouch ? getTouchEndTitleStyle(title, device.kind == "phone") : {}) }, END_TITLE_FONT), "title", "0 -4.5cqw"), ...previewStyle }}>{getNoticeText(text, look)}</EndTitle>;
  };
  // (touch: the notices that come up mid-play over the HUD's controls, never taking a tap: CrtPower's TouchNoticeLayer. Jamie, 2026-12-16)
  const onNoticeLayer = (node: React.ReactElement) => isTouch ? createPortal(node, getNoticeLayer(true)) : node;
  // the Notices tool's preview of an end title or the last win's, over the game as it is (its arrival stopped at its end)
  const endPreview = !matchEnd && (notices.preview("endTitle") || notices.preview("finale"));
  const endPreviewScreen = endPreview && (
    <EndScreen style={isTouch && endPreview.id == "endTitle" ? getTouchEndScreenStyle() : undefined}>
      {endPreview.id == "endTitle" ? (
        <>
          {renderEndTitle(endPreview.text, getNoticePreviewStyle(1400))}
          <EndButtons style={withNoticeShift(notices.look("endTitle"), isTouch ? TOUCH_END.buttons : undefined, "button")}><EndButton style={isTouch ? TOUCH_END.button : undefined}>{isTouch ? "Tap to continue" : "Continue"}</EndButton></EndButtons>
        </>
      ) : <FinaleTitle title={getNoticeSample("finale", endPreview)} subtitle={[FINALE_CODE_SAMPLE]} isTouch={isTouch} look={notices.look} previewStyle={getNoticePreviewStyle(1400)} />}
    </EndScreen>
  );
  // dev (Jamie, 2026-11-26): the sound's switches, and its verdicts, on every screen of the game
  const audioDevPanel = import.meta.env.DEV && !isDevHidden ? <AudioDevPanel /> : null;
  // dev (Jamie, 2026-12-01): the monitor's proportions (buttons, ticker, siren, inner border), tuned live; not on touch
  const monitorLookPanel = import.meta.env.DEV && !isDevHidden && !isTouch ? <MonitorLookPanel /> : null;
  // (between the screens before a game and the game's first scene, as Continue goes straight on to it: the room and the
  // monitor still there, its screen blank, on the desktop. Nothing was drawn, and the whole browser window went black:
  // Jamie, playtests 49 and 50)
  const blankMonitor = isTouch ? null : (
    <GameArea style={pullStyle}>
      <RoomBackdrop />
      <GameFrame data-game-frame>
        <PlayWindow playWindow={preGameWindow} setPlayWindow={updatePlayWindow} isAdjusting={false} isOpen={false} isPoweredOn={isMonitorOn} isClipped hasGlare buttons={getBezelButtons({
          isPauseOff: true,
          ticker: <ObjectiveTicker text="" isKaijuCount={false} count={0} toWin={0} />
        })}>{null}</PlayWindow>
      </GameFrame>
    </GameArea>
  );
  const screen = (
    isPreGame ?
      <>
      {import.meta.env.DEV && !isDevHidden && !isChoosingAvatar && (
        <LevelPicker value={level.id} onChange={e => { switchLevel(e.target.value); e.target.blur(); }}>
          {levelOptions}
        </LevelPicker>
      )}
      {preGameMonitor}
      </>
    : !isPlayingGame ? blankMonitor
      : radioLines ?
        <GameArea style={pullStyle}>
          {!isTouch && <RoomBackdrop />}
          {!isTouch && <HudExplosions />}
          <GameFrame data-game-frame style={isTouch ? getTouchFrameStyle() : undefined}>
            {/* the alarm only when the call sends the team into a Kaiju fight */}
            {/* aside, for the call's dialogue panel beside it (Jamie: the panel moves the monitor too) */}
            {/* (touch: the radar in its own window on the left, beside the panel, as the Street's talk: Jamie, mobile playtest 1) */}
            <PlayWindow playWindow={isTouch ? { ...FULL_WINDOW, right: 1 - TOUCH_DIALOGUE.share } : playWindow} isBare={isTouch} setPlayWindow={updatePlayWindow} isAdjusting={false} isOpen={false} isSiren={isRadioAlarm} buttons={!isTouch && getBezelButtons({
              // blank through the call (Jamie, playtest 24): the Kaiju count only once the fight's "Defeat the Kaiju" has shown
              ticker: <ObjectiveTicker text="" isKaijuCount={false} count={0} toWin={0} />
            })}>
              {screenFade == 'in' && <ScreenBlack $isIn />}
              <RadioCall
                isPaused={isRadioPaused}
                key={campaignIndex}
                lines={radioLines}
                playerAvatar={selectedAvatar}
                teammateAvatar={selectedTeammate}
                isResuming={isResumingRadio}
                onGo={() => {
                  const { levelId: sectionLevelId, hasArrival, kills } = CAMPAIGN_SECTIONS[campaignIndex];
                  // a hard cut on the monitor (Jamie): no fade, the room around it unchanged
                  sceneFadeSkips.current.until = Date.now() + 1500;
                  startMatch(LEVELS[sectionLevelId], hasArrival, kills);
                }}
                onChangePowers={handleChangePowers}
                onAlarm={() => setIsRadioAlarm(true)}
                kaijuCount={CAMPAIGN_SECTIONS[campaignIndex].kills || 0}
              />
            </PlayWindow>
            {(isShowingControls || (!isTouch && !!notices.preview("tileRowDesktop"))) && <ControlsOverlay kind={controlsKind} onClose={closeControls} look={notices.look("tileRowDesktop")} />}
            {isTouch && <TouchHud layoutId={touchLayoutId} onLayout={id => { saveTouchLayoutId(id); setTouchLayoutId(id); }} pd={undefined} isPaused={isRadioPaused} isHudShowing={false} isStickShowing={false} isPowersShowing={false} objective="" onDir={moveByStick} onPower={pressPowerByTouch} menu={touchMenu} />}
          </GameFrame>
        </GameArea>
      : !gameManager.current ? (isCoopHostBusy ? <CoopHostBusy playWindow={preGameWindow} /> : blankMonitor) : (<GameArea style={pullStyle}>
          {!isTouch && <RoomBackdrop />}
          {!isTouch && <HudExplosions />}
          {import.meta.env.DEV && !isDevHidden && (
            <PhaseToggles>
              <button onClick={() => setIsDevHidden(true)}>Hide dev options (F2)</button>
              <label title="Gentle bobbing, as someone at the desk (Jamie)">
                <input type="checkbox" checked={isShakyCam} onChange={event => { setIsShakyCam(event.target.checked); setIsShakyCamShown(event.target.checked); event.target.blur(); }} /> Shaky cam
              </label>
              {/* (Jamie, playtest 46: Brett, Kate, Spike, Zora, Summer, Bob, Agent Smith; saved to characterNames.json, the
                  page reloads with them on or off) */}
              <label title="The characters' own names in place of their archetypes (saved for packaging)">
                <input type="checkbox" checked={CHARACTER_NAMES.isNamed} onChange={event => setCharacterNames(event.target.checked)} /> Character names
              </label>
              {/* (Jamie, 2026-12-03: on, the dev build keeps nothing between visits, as a first-time player; off, it saves as
                  the built game does, to test Continue, codes and Reset. The page reloads) */}
              <label title="On: nothing saved between visits (each playtest starts fresh). Off: saves as the built game does">
                <input type="checkbox" checked={getIsFreshVisit()} onChange={event => { setIsFreshVisit(event.target.checked); window.location.reload(); }} /> Fresh visit
              </label>
              <a href="/dialogue" target="_blank" rel="noreferrer" style={{ color: "#6dffa0" }}>Dialogue viewer</a>
              <a href="/notices" target="_blank" rel="noreferrer" style={{ color: "#6dffa0" }}>Notices tool</a>
              <a href="/classes" target="_blank" rel="noreferrer" style={{ color: "#6dffa0" }}>Class review</a>
              <select aria-label="Level" value={level.id} onChange={e => { switchLevel(e.target.value); e.target.blur(); }}>
                {levelOptions}
              </select>
              <select aria-label="Section" value={level.id == "finalTurnFight" ? "finalTurn" : campaignIndex ?? ""} onChange={e => {
                // dev: "Credits" plays the ending from "You saved the city!"; the teammate's fight on its own (Jamie)
                if (e.target.value == "credits") setMatchEnd({ title: "You saved the city!", buttons: [], isFinale: true, lost: getLost() });
                else if (e.target.value == "finalTurn") showFinalTurnFight();
                else showSection(Number(e.target.value));
                e.target.blur();
              }}>
                {campaignIndex === null && <option value="">Campaign section</option>}
                {CAMPAIGN_SECTIONS.map(({ label }, index) => <option key={label} value={index}>{index + 1}. {label}</option>)}
                <option value="finalTurn">{CAMPAIGN_SECTIONS.length + 1}. Final battle: the teammate</option>
                <option value="credits">{CAMPAIGN_SECTIONS.length + 2}. Credits</option>
              </select>
              {campaignIndex !== null && !getIsLastSection(campaignIndex) && <button onClick={() => showSection(campaignIndex + 1)}>Skip section</button>}
              {level.phases.map(({ id, label }) => (
                <label key={id}>
                  <input type="checkbox" checked={activePhases.includes(id)} onChange={() => togglePhase(id)} /> {label}
                </label>
              ))}
              {level.giantKaiju && (
                <>
                  <button onClick={() => gameManager.current.devDrainGiant()}>Drain the giant</button>
                  <label>
                    <input type="range" min={0.1} max={2} step={0.05} value={giantMarch} onChange={event => {
                      const speed = Number(event.target.value);
                      setGiantMarch(speed);
                      GIANT_KAIJU.marchRowsPerSecond = speed;
                    }} />
                    {' '}March {giantMarch.toFixed(2)} rows/s
                  </label>
                </>
              )}
              {level.aquariumFlood && (
                <>
                  <button onClick={() => gameManager.current.devDownRival()}>Mermaid to zero</button>
                  <label>
                    Flood{' '}
                    <input aria-label="Flood seconds" type="number" min={5} max={180} style={{ width: 52 }} value={floodSeconds} onChange={event => {
                      const seconds = Number(event.target.value);
                      setFloodSeconds(seconds);
                      if (seconds > 0) AQUARIUM_FLOOD.floodMs = seconds * 1000;
                    }} /> s
                  </label>
                  <select aria-label="Water style" value={floodStyle} onChange={event => {
                    const style = event.target.value as 'flow' | 'bounce';
                    setFloodStyle(style);
                    AQUARIUM_FLOOD.flowStyle = style;
                    event.target.blur();
                  }}>
                    <option value="flow">Water flows</option>
                    <option value="bounce">Water bounces</option>
                  </select>
                </>
              )}
              {level.ghostBoss && (
                <>
                  <button onClick={() => gameManager.current.devDownRival()}>Ghost Girl to zero</button>
                  <label>
                    <input type="range" min={1.5} max={7} step={0.1} value={ghostRadiusRows} onChange={event => {
                      const rows = Number(event.target.value);
                      setGhostRadiusRows(rows);
                      GHOST_BOSS.ringRadiusRows = rows;
                    }} />
                    {' '}Ghost ring {ghostRadiusRows.toFixed(1)} rows
                  </label>
                  <label>
                    Ghosts per ring{' '}
                    <input aria-label="Ghosts per ring" style={{ width: 70 }} value={ghostRings} onChange={event => {
                      setGhostRings(event.target.value);
                      const counts = event.target.value.split(',').map(count => Math.round(Number(count))).filter(count => count > 0);
                      if (counts.length) GHOST_BOSS.rings = counts;
                    }} />
                  </label>
                </>
              )}
              <label>
                <input type="checkbox" checked={isWholeScene} onChange={() => setIsWholeScene(!isWholeScene)} /> Whole scene
              </label>
              <label>
                <input type="checkbox" checked={isMouseLook} onChange={() => setIsMouseLook(!isMouseLook)} /> Mouse look
              </label>
              <label>
                <input type="checkbox" checked={isEnemyZoom} onChange={() => setIsEnemyZoom(!isEnemyZoom)} /> Enemy zoom
              </label>
              <label>
                <input type="checkbox" checked={isTeamColors} onChange={() => setIsTeamColors(!isTeamColors)} /> Team colors
              </label>
              <label>
                <input type="checkbox" checked={isTrainedNpcs} onChange={() => setIsTrainedNpcs(!isTrainedNpcs)} /> Trained NPCs
              </label>
              <label>
                <input type="checkbox" checked={isTakeOverOnDeath} onChange={() => setIsTakeOverOnDeath(!isTakeOverOnDeath)} /> Take over on death
              </label>
              <label>
                Marker <select value={controlMarker} onChange={e => { setControlMarker(e.target.value); e.target.blur(); }}>
                  {CONTROL_MARKERS.map(kind => <option key={kind} value={kind}>{kind}</option>)}
                </select>
              </label>
              <label>
                <input type="checkbox" checked={isPermadeath} onChange={() => setIsPermadeath(!isPermadeath)} /> Recruit permadeath{fallenRecruits.length ? ` (gone: ${fallenRecruits.length})` : ""}
              </label>
              {/* dev: Report Issue without Netlify: the button shows, Submit pretends ("fail" in the text: a failure) */}
              <label>
                <input type="checkbox" checked={isReportMock} onChange={() => { setIsReportMock(!isReportMock); setIsReportMockState(!isReportMock); }} /> Report Issue: mock
              </label>
              {/* dev: sparring's health (Jamie: to tweak): per win, the cap, and how much has been won this playthrough */}
              <label>
                Spar +health/win <input type="number" min={0} max={10} style={{ width: "3.5em" }} value={sparringTweak.bonusPerWin} onChange={e => { SPARRING.bonusPerWin = Number(e.target.value); setSparringTweak({ ...SPARRING }); }} />
              </label>
              <label>
                Max health <input type="number" min={1} max={99} style={{ width: "3.5em" }} value={sparringTweak.maxPlayerLives} onChange={e => { SPARRING.maxPlayerLives = Number(e.target.value); setSparringTweak({ ...SPARRING }); }} />
              </label>
              <label>
                Points: player <input type="number" min={0} max={99} style={{ width: "3.5em" }} value={trainingPoints.player} onChange={e => setTrainingPoints(points => ({ ...points, player: Number(e.target.value) }))} />
                {" "}teammate <input type="number" min={0} max={99} style={{ width: "3.5em" }} value={trainingPoints.teammate} onChange={e => setTrainingPoints(points => ({ ...points, teammate: Number(e.target.value) }))} />
              </label>
              {/* dev: who is recruited, this playthrough (from the next match on) */}
              {[["punk", "Punk Guy"], ["black_female", "Ghost Girl"], ["mermaid", "Aquarium Worker"]].map(([avatar, name]) => (
                <label key={avatar}>
                  <input type="checkbox" checked={recruitedAvatars.includes(avatar)} onChange={() => toggleRecruited(avatar)} /> Recruit: {name}
                </label>
              ))}
              {isTrainedNpcs && (
                <label>
                  <input type="range" min={0} max={1} step={0.05} value={npcAggression} onChange={event => setNpcAggression(Number(event.target.value))} />
                  {' '}Aggression {npcAggression.toFixed(2)}
                </label>
              )}
              <label>
                <input type="checkbox" checked={isMonitorAlways} onChange={() => setIsMonitorAlways(!isMonitorAlways)} /> Monitor always
              </label>
              <label>
                <input type="checkbox" checked={isClickThrough} onChange={() => { setIsClickThrough(!isClickThrough); setClickThrough(!isClickThrough); }} /> Click through
              </label>
              <label>
                <input type="checkbox" checked={spacing.walking} onChange={() => toggleSpacing("walking")} /> Spacing: walking
              </label>
              <label>
                <input type="checkbox" checked={spacing.battle} onChange={() => toggleSpacing("battle")} /> Spacing: battle
              </label>
              <label>
                <input type="checkbox" checked={isAdjustingWindow} onChange={() => setIsAdjustingWindow(!isAdjustingWindow)} /> Adjust window
              </label>
              {isAdjustingWindow && <button onClick={() => updatePlayWindow(PORTRAIT_WINDOW)}>Portrait window</button>}
              {isAdjustingWindow && <button onClick={() => updatePlayWindow(FULL_WINDOW)}>Full window</button>}
              {LEVEL_FILES[level.id] && (
                <label>
                  <input type="checkbox" checked={isEditingTiles} onChange={() => setIsEditing(!isEditingTiles)} /> Edit tiles
                </label>
              )}
              <button onClick={() => { resetUnlocks(); updateMapWalkSites([]); }}>Reset unlocks</button>
              <button onClick={() => { unlockEverything(['rapidTransit', 'rooftop', 'aquarium']); updateMapWalkSites(getWonBattlegrounds()); setRecruitedAvatars(["punk", "black_female", "mermaid"]); }}>Unlock everything</button>
              <select aria-label="Kaiju speed" value={kaijuSpeedMode} onChange={e => { const mode = e.target.value as KaijuSpeedMode; setKaijuSpeedMode(mode); setKaijuSpeedModeState(mode); e.target.blur(); }}>
                <option value="rampage">Kaiju: fast after fire</option>
                <option value="windUp">Kaiju: fast while glowing</option>
                <option value="off">Kaiju: steady speed</option>
              </select>
              {isEditingTiles && (
                <TileEditor
                  key={`${level.id} ${matchCount}`}
                  levelId={level.id}
                  playWindow={playWindow}
                  onSaved={playSavedLevel}
                  onCancel={() => setIsEditing(false)}
                />
              )}
            </PhaseToggles>
          )}
          <GameFrame data-game-frame $shift={monitorShift == 'out' ? 'out' : undefined} style={!isTouch ? undefined : labScreen == "colors" ? getTouchVatFrameStyle() : getTouchFrameStyle()}>
            <PlayWindow isPoweredOn={isMonitorOn} playWindow={isTouch ? touchWindow : gameWindow} isBare={isTouch} setPlayWindow={updatePlayWindow} isAdjusting={isAdjustingWindow} isOpen={isTouch ? false : isWindowOpen} isCut={!!recruitScene} isSiren={!!level.kaijuEntry && winner === null && !isPaused} hitKey={hitFlashKey} buttons={!isEditingTiles && !isTouch && getBezelButtons({
              isPauseOff: winner !== null || !!multiplayer || isUnpausableWalk, // (no pause in the walking Lab: Jamie, playtest 39; but the trap's chase: playtest 45)
              // the objective's display: always there (Jamie), running the objective, or the Kaiju count
              ticker: !isWindowOpen && (gameManager.current && gameManager.current.getMultiplayerScore
                // (defense: each side's Kaiju, on the casing's display: Jamie)
                ? (score => <ObjectiveTicker text={`You ${score.mine} - Them ${score.theirs} of ${score.toWin}`} isKaijuCount={false} count={0} toWin={0} />)(gameManager.current.getMultiplayerScore())
                // (empty once the recruit's fight is won: not on through the choice. Jamie, 2026-12-06)
                : (!!recruitScene || (!!level.rival && winner !== null))
                  ? <ObjectiveTicker text="" isKaijuCount={false} count={0} toWin={0} />
                  : <ObjectiveTicker text={showNames(tickerText)} isKaijuCount={isObjectiveKaijuCount} count={kaijuKillCount} toWin={kaijuToWin} />)
            })}>
              {/* for a Lab screen, the scene slides away inside the monitor, and the screen takes its place there */}
              <SlideClip><SlideAway style={leavingFor
                // (the Lab's computer: a fade to black in place, no slide. Jamie, 2026-11-24)
                // (and once a Lab screen's up, not drawn at all: Jamie, mobile playtest 4, M54)
                ? { transform: leavingFor == "terminal" ? "none" : `translateX(${leavingFor == "colors" ? -45 : 45}%)`, opacity: 0, transition: isSlidingBack ? "none" : undefined, ...(labScreen ? { visibility: "hidden" as const } : {}) }
                : isSlidingBack ? { transition: `transform ${LAB_SLIDE_MS}ms ease-out, opacity ${LAB_SLIDE_MS}ms ease-out` } : undefined}>
              <GameBoard
                isCurtained={!!matchEnd && !!matchEnd.isFinale}
                key={`${level.id} ${matchCount}`}
                choiceFromRef={recruitChoiceFrom}
                // a line in the log: they shake once it shows there. a balloon (a shout across the street) shows at once
                speakingPieceIndex={isMonitorAlways && !isLogBuilt && !(speech && speech.isShout) ? undefined : speakingPieceIndex}
                // how long their line is: their shake lasts in step with it (B1)
                speakingLineLength={((speech && speech.text) || (dialogueLog.length ? dialogueLog[dialogueLog.length - 1].text : "") || "").length}
                isSwirling={isSwirling}
                minTouchTilePx={touchTuning.minTilePx}
                isFixedTouchCamera={touchTuning.fightCamera == "fixed"}
                isWindowOpen={isTouch ? false : isWindowOpen} // (touch: a walking scene fills the screen and follows the player, as in the monitor)
                isPaused={isPaused && !isTouchPlacing} // (the placement tool: the scene seen, the game still held)
                gameManager={gameManager.current}
                level={level}
                activePhases={activePhases as Array<string>}
                isWholeScene={isWholeScene}
                playWindow={isTouch ? touchWindow : playWindow} // (touch: the cameras frame the whole screen, or beside the dialogue panel)
                isShowingWindowSize={isAdjustingWindow}
                isEditingTiles={isEditingTiles}
                isMouseLook={isMouseLook}
                isEnemyZoom={isEnemyZoom}
                isTeamColors={isTeamColors}
                controlMarker={controlMarker}
                isSlowMotion={winner !== null && !level.isWalkingLevel}
                speech={speech}
                recruitScene={recruitScene}
                recruitChoice={recruitChoice}
                isCardsUp={!!fadeCards && fadeCards.length > 0}
                onChooseRecruit={chooseRecruitShared}
                onHotspot={openLabScreen}
              />
              </SlideAway></SlideClip>
              {MEMORIAL_PREVIEW_COUNT !== null && <MemorialPreview count={MEMORIAL_PREVIEW_COUNT} />}
              {IS_NOTICE_VIEW && <NoticeView />}
              {isTouch && <TouchNoticeLayer />}
              {matchEnd && !IS_MEMORIAL_PREVIEW && (() => {
                const isEndButtonsShown = !level.rival || level.isTraining || winner !== GameResult.PlayerWon;
                const isTapAnywhere = isTouch && !matchEnd.isFinale && isEndButtonsShown && matchEnd.buttons.length == 1 && matchEnd.buttons[0].text == "Continue";
                const tapOn = () => {
                  if (Date.now() < endTapArmsAt.current || endTapUsed.current) return;
                  endTapUsed.current = true;
                  matchEnd.buttons[0].onClick();
                };
                return (
                <>
                {/* (the whole screen: the end's own box is only the design's width, a narrow middle on a phone) */}
                {isTapAnywhere && <EndTapLayer onClick={tapOn} />}
                <EndScreen style={isTouch && !matchEnd.isFinale ? getTouchEndScreenStyle() : undefined} onClick={isTapAnywhere ? tapOn : undefined}>
                  {matchEnd.isFinale ? <FinaleCredits title={showNames(matchEnd.title)} subtitle={matchEnd.subtitle} lost={matchEnd.lost} onDone={endAfterCredits} isTouch={isTouch} look={notices.look} /> : renderEndTitle(showNames(matchEnd.title))}
                  {isEndButtonsShown && <EndButtons style={withNoticeShift(notices.look("endTitle"), isTouch ? TOUCH_END.buttons : undefined, "button")}>{matchEnd.buttons.map(({ text, onClick }, index) => <EndButton key={text} style={isTouch ? TOUCH_END.button : undefined} data-enter={index == 0 ? "" : undefined} data-choice-key={index == 0 ? 1 : undefined} onClick={isTapAnywhere ? undefined /* (the screen's tap takes it) */ : onClick}>{isTapAnywhere ? "Tap to continue" : text}{index == 0 && <EnterKeyHint />}</EndButton>)}</EndButtons>}
                </EndScreen>
                </>
                );
              })()}
              {endPreviewScreen}
              {isWiping && <ScreenClip><BlackWipe /></ScreenClip>}
              {screenFade == 'in' && <ScreenBlack $isIn />}
              {/* inside the Kaiju-Vision screen itself (Jamie), not over the casing */}
              {((isBuffering && !matchEnd) || notices.preview("net")) && createPortal(<NetNotice data-notice="net" style={withNoticeShift(notices.look("net"), withNoticeLook(notices.look("net"), undefined, "1.2cqw"))}>{notices.preview("net") ? notices.preview("net").text : "Buffering..."}</NetNotice>, getNoticeLayer(isTouch))}
              {/* co-op's walking: waiting on the other, and, 10 s on, the other told where (Jamie) */}
              {!isBuffering && coopWait && !matchEnd && (() => {
                const own = multiplayer ? multiplayer.link.role : 'host';
                const place = MAP_LABELS[coopWait.place] || coopWait.place;
                const text = coopWait.who == own ? `Waiting for ${own == 'host' ? 'guest' : 'host'}...` : coopWait.isPrompt ? `${own == 'host' ? 'Guest' : 'Host'} is waiting at ${place}` : undefined;
                return text ? createPortal(<NetNotice data-notice="net" style={withNoticeShift(notices.look("net"), withNoticeLook(notices.look("net"), undefined, "1.2cqw"))}>{text}</NetNotice>, getNoticeLayer(isTouch)) : null;
              })()}
              {/* (touch: the objective's the smoke words instead, TouchHud's: Jamie, playtest 44; a match's countdown still shows here) */}
              {/* (none of the notices over the fight's end title, "Kaiju Terminated", "Target Subdued": no take-over, count, phase or objective. Jamie, 2026-12-09) */}
              {objectiveNotice && !matchEnd && !(isTouch && objectiveNotice.text == objectiveText) && createPortal(<BlinkingObjectiveNotice key={objectiveNotice.key} style={{ ...withNoticeShift(notices.look("objective"), withNoticeLook(notices.look("objective"), getOneLineNoticeStyle(showNames(objectiveNotice.text)), OBJECTIVE_FONT)), ...getPausedNoticeStyle(isPaused) }}>{showNames(objectiveNotice.text)}</BlinkingObjectiveNotice>, getNoticeLayer(isTouch))}
              {notices.preview("objective") && createPortal(<BlinkingObjectiveNotice key="preview" data-notice="objective" style={{ ...withNoticeShift(notices.look("objective"), withNoticeLook(notices.look("objective"), getOneLineNoticeStyle(notices.preview("objective").text), OBJECTIVE_FONT)), ...getNoticePreviewStyle(OBJECTIVE_NOTICE_MS / 2) }}>{notices.preview("objective").text}</BlinkingObjectiveNotice>, getNoticeLayer(isTouch))}
              {takeOverNotice && !matchEnd && createPortal(<TakeOverNotice key={takeOverNotice.key} style={{ ...getTakeOverColorStyle(takeOverNotice.avatar), ...withNoticeShift(notices.look("takeOver"), withNoticeLook(notices.look("takeOver"), getOneLineNoticeStyle(showNames(takeOverNotice.text)), OBJECTIVE_FONT)), ...getPausedNoticeStyle(isPaused) }}>{showNames(takeOverNotice.text)}</TakeOverNotice>, getNoticeLayer(isTouch))}
              {notices.preview("takeOver") && createPortal(<TakeOverNotice key="preview" data-notice="takeOver" style={{ ...getTakeOverColorStyle(getTakeOverAvatar(notices.preview("takeOver").text)), ...withNoticeShift(notices.look("takeOver"), withNoticeLook(notices.look("takeOver"), getOneLineNoticeStyle(notices.preview("takeOver").text), OBJECTIVE_FONT)), ...getNoticePreviewStyle(OBJECTIVE_NOTICE_MS / 2) }}>{notices.preview("takeOver").text}</TakeOverNotice>, getNoticeLayer(isTouch))}
              {/* (the unlock code's size, 2.4, as the KAIJU code was: Jamie, 2026-12-04) */}
              {[rewardNotice && !rewardNotice.power && !matchEnd && { ...rewardNotice, isPreview: false }, notices.preview("reward") && { key: "preview", text: notices.preview("reward").text, isPreview: true }].filter(Boolean).map(shown => createPortal((() => { const Notice = isTouch ? TouchRewardNotice : RewardNotice; return <Notice key={shown.key} data-notice={shown.isPreview ? "reward" : undefined} style={{ ...withNoticeShift(notices.look("reward"), withNoticeLook(notices.look("reward"), { ...getOneLineNoticeStyle(shown.text, 2.4), ...(isTouch ? { ...TOUCH_REWARD.style, top: `${getTouchNoticeTopPct()}%`, marginTop: 0 } : {}) }, OBJECTIVE_FONT)), ...(shown.isPreview ? getNoticePreviewStyle((isTouch ? TOUCH_REWARD.ms : OBJECTIVE_NOTICE_MS) / 2) : getPausedNoticeStyle(isPaused)) }}>{showNames(shown.text)}</Notice>; })(), getNoticeLayer(isTouch), String(shown.key)))}
              {rewardNotice && rewardNotice.power && (() => {
                const look = getPowerLook(rewardNotice.power);
                return onNoticeLayer(<ClearUnlockCard key={rewardNotice.key} style={{ ...withNoticeShift(notices.look("unlockCard"), withNoticeScale(notices.look("unlockCard"), getUnlockCardSide(level.id, isTouch), getUnlockCardOrigin(level.id))), ...getPausedNoticeStyle(isPaused) }}>{look && <PowerTile style={{ background: look.color }}><i className={`fa ${look.activeIcon}`} /></PowerTile>}{showNames(rewardNotice.text)}</ClearUnlockCard>);
              })()}
              {notices.preview("unlockCard") && (() => {
                const look = getPowerLook("wink");
                return onNoticeLayer(<ClearUnlockCard key="preview" notice="unlockCard" style={{ ...withNoticeShift(notices.look("unlockCard"), withNoticeScale(notices.look("unlockCard"), getUnlockCardSide(level.id, isTouch), getUnlockCardOrigin(level.id))), ...getNoticePreviewStyle(UNLOCK_CARD_MS / 2) }}>{look && <PowerTile style={{ background: look.color }}><i className={`fa ${look.activeIcon}`} /></PowerTile>}{notices.preview("unlockCard").text}</ClearUnlockCard>);
              })()}
              {unlockMessage && onNoticeLayer(<ClearUnlockStack style={withNoticeShift(notices.look("unlockCard"), withNoticeScale(notices.look("unlockCard"), getUnlockCardSide(level.id, isTouch), getUnlockCardOrigin(level.id)))}><UnlockCard style={{ position: "static", ...getNoticeWrapStyle(notices.look("unlockCard")) }}><UnlockPortrait src={unlockImage} />{showNames(unlockMessage)}</UnlockCard></ClearUnlockStack>)}
              {/* (over the scene's fade to black, which hid it: Jamie, playtest 49) */}
              {progressCode && <OnMonitor zIndex={2147483647}><ProgressCodeScreen><ProgressCodeLine key={progressCode} style={withNoticeShift(notices.look("progressCode"), undefined, undefined, "0 -50%")}>{/* (the code under its label on the desktop too: Jamie, playtest 50) */}<ProgressCodeText code={progressCode} look={notices.look("progressCode")} /></ProgressCodeLine></ProgressCodeScreen></OnMonitor>}
              {!progressCode && notices.preview("progressCode") && <OnMonitor zIndex={2147483647}><ProgressCodeScreen><ProgressCodeLine key="preview" data-notice="progressCode" style={withNoticeShift(notices.look("progressCode"), getNoticePreviewStyle(PROGRESS_CODE.ms / 2), undefined, "0 -50%")}><ProgressCodeText code={notices.preview("progressCode").text} look={notices.look("progressCode")} /></ProgressCodeLine></ProgressCodeScreen></OnMonitor>}
              {(fadeCards || notices.preview("unlockToast")) && <FadeToBlack style={fadeCards ? (recruitChoice == "terminate" ? { background: "transparent" } : undefined) /* (already dark, and TERMINATED goes on over it: Jamie, playtest 46) */ : getNoticePreviewStyle(900)}><CardStack data-notice={fadeCards ? undefined : "unlockToast"} style={withNoticeShift(notices.look("unlockToast"), withNoticeScale(notices.look("unlockToast"), isTouch ? TOUCH_FADE_CARDS : undefined, "right bottom"))}>{(fadeCards || [{ label: "Peninsula Unlocked", image: LEVELS.peninsula.layers[0] && LEVELS.peninsula.layers[0].src, power: undefined }, { label: notices.preview("unlockToast").text, image: "/levels/portraits/punk.png", power: undefined }]).map(({ label, image, power }, index) => (
                <Toast key={label} style={{ ...getNoticeWrapStyle(notices.look("unlockToast")), ...(fadeCards ? { animationDelay: `${0.4 + index * 0.45}s` } : getNoticePreviewStyle(450)) }}>
                  {power ? (() => {
                    const look = getPowerLook(power);
                    return look ? <PowerTile style={{ background: look.color }}><i className={`fa ${look.activeIcon}`} /></PowerTile> : null;
                  })() : image && <UnlockPortrait src={image} />}
                  {showNames(label)}
                </Toast>
              ))}</CardStack></FadeToBlack>}
              {campaignIndex !== null && level.isWalkingLevel && !level.sites && !level.exit && !level.walkIn && !isEditingTiles && (
                <ContinueButton data-enter data-choice-key={1} onClick={() => showSection(campaignIndex + 1)}>Continue<EnterKeyHint /></ContinueButton>
              )}
            </PlayWindow>
            {labScreen == "terminal" && createPortal(<LabTerminal context="lab" files={getTerminalFiles()} onClose={closeTerminal} isNight={level.id == "labBeforeTrap"} />, document.querySelector("[data-play-screen]") || document.body)}
            {labScreen == "colors" && !isTouch && <IrradiationVat avatar={selectedAvatar} startColor={getAvatarColor(selectedAvatar) || PIECES_INFO[selectedAvatar].color} onIrradiate={irradiate} onClose={closeLabScreen} />}
            {/* (touch: the Agent's panel, "Choose your color", the picker in it and one button: CANCEL, or CONFIRM once the
                color's changed, which dunks them and goes back. Jamie, 2026-11-28) */}
            {labScreen == "colors" && isTouch && (
              <>
                <IrradiationVat avatar={selectedAvatar} startColor={vatStartColor} onIrradiate={irradiate} onClose={closeLabScreen} isTouch actions={touchVatActions} onBusy={setIsVatBusy} onColor={setTouchVatColor} />
                <AgentPanel
                  isWordless
                  text="Choose your color."
                  button={touchVatColor && touchVatColor.toLowerCase() != vatStartColor.toLowerCase()
                    ? { text: "CONFIRM", tone: "go", isDisabled: isVatBusy, onClick: () => touchVatActions.current && touchVatActions.current.play() }
                    : { text: "CANCEL", tone: "stop", isDisabled: isVatBusy, onClick: () => touchVatActions.current && touchVatActions.current.leave() }}
                >
                  <div data-side-screen="vat" style={{ position: "relative", height: `${TOUCH_VAT.pickerDvh}dvh`, margin: "0 1.4cqw 2dvh" }} />
                </AgentPanel>
              </>
            )}
            {(isShowingControls || (!isTouch && !!notices.preview("tileRowDesktop"))) && <ControlsOverlay kind={controlsKind} onClose={closeControls} look={notices.look("tileRowDesktop")} />}
            <div data-mock="dialogue" style={{ display: "contents" }}>
            {!isTouchChoiceMade && !IS_MEMORIAL_PREVIEW && <DialogueLogPanel
              footer={coopChecks && coopChecks.isWaiting && !recruitScene ? <CoopChecks checks={coopChecks} ownRole={multiplayer ? multiplayer.link.role : 'host'} /> : recruitScene && isMonitorAlways && isRecruitTalkDone && (
                <>
                  {["recruit", "terminate"].map(choice => (
                    <ChoiceButton key={choice} choice={choice} recruitChoice={recruitChoice} onChooseRecruit={(chosen, box) => { recruitChoiceFrom.current = box; chooseRecruitShared(chosen); }} />
                  ))}
                  {coopVote && <CoopVote vote={coopVote} ownRole={multiplayer ? multiplayer.link.role : 'host'} now={voteNow} />}
                </>
              )}
              entries={dialogueLog}
              isWaiting={isDialogueWaiting}
              isVisible={isLogShowing} // paused, it stays as it was (Jamie)
              // the projector's opening, once the monitor has slid aside (Jamie, playtest 42; not on touch)
              isProjected={!isTouch}
              startDelayMs={isMonitorCentered ? WIDE_SHOT.pullMs : 0}
              onContinue={() => gameManager.current && gameManager.current.advanceDialogue()}
              onBuilt={setIsLogBuilt}
              onClosing={isClosing => {
                setIsLogClosing(isClosing);
                // a fight waits for the log to finish coming apart before it starts
                if (isClosing && gameManager.current && !level.isWalkingLevel) gameManager.current.holdFor(isTouch ? SIMPLE_PANEL.outMs : BREAK_TOTAL_MS); // (touch: the quick fade, SIMPLE_PANEL)
              }}
            />}
            </div>
            {isTouch && !isEditingTiles && (
              <TouchHud
                layoutId={touchLayoutId}
                onLayout={id => { saveTouchLayoutId(id); setTouchLayoutId(id); }}
                pd={[...players, ...(recruits || [])].find(pd => pd.isControlled)}
                isPaused={isPaused}
                isHudShowing={isHudsShowing && !isTouchHudHidden}
                isStickShowing={isTouchInControl}
                isPowersShowing={!level.isWalkingLevel}
                isEnded={(!level.isWalkingLevel && (winner !== null || !!matchEnd)) || IS_MEMORIAL_PREVIEW} // (the memorial's preview: as at the real finale's end)
                // (only while the player is in control: none over dialogue, cutscenes, the choice, the Lab's screens or the
                // end. Jamie, mobile playtest 1. Held, not blanked, so it shows once per objective, not again each time control
                // comes back: Jamie, playtest 44; and one notice at a time, in order: the outcome, the unlock cards, then it)
                isObjectiveHeld={!isTouchInControl || isCutscene || !!matchEnd || !!fadeCards || !!unlockMessage || !!rewardNotice || !!takeOverNotice || (!!objectiveNotice && objectiveNotice.text != objectiveText) /* (the desktop's title for this same objective isn't drawn on touch: no wait for it. T11) */ || (!level.isWalkingLevel && winner !== null) /* (and none over a notice or the fight's end title: Jamie, mobile playtest 2, M30) */}
                // (again every 20 s only on the map walks and in the walking Lab)
                isObjectiveRepeating={!!level.isMapWalk || ["labIntro", "labBeforeTrap"].includes(String(level.id))}
                // (each level afresh, the same words or not: "Go to the Transit Station" again on entering the walking
                // Peninsula from the Street. Jamie, 2026-12-09, T11)
                sceneKey={`${matchCount} ${level.id}`}
                // (the walking Lab: between the menu button and the Lab's click labels, not over them. Jamie, mobile playtest 6, M96)
                objectiveTop={["labIntro", "labBeforeTrap"].includes(String(level.id)) ? TICKER_LAB_TOP : undefined}
                objective={gameManager.current && gameManager.current.getMultiplayerScore
                  ? (score => `YOU ${score.mine} - THEM ${score.theirs} OF ${score.toWin}`)(gameManager.current.getMultiplayerScore())
                  // (no count run across the top in a Kaiju fight: the counter by the menu blinks instead. Jamie, 2026-12-09, T15)
                  : isObjectiveKaijuCount ? "" : (objectiveText || "").toUpperCase()}
                // (the count, always there in a Kaiju fight, right of the menu button. Jamie, iPad playtest 1, I8)
                kaijuCount={isObjectiveKaijuCount && !(gameManager.current && gameManager.current.getMultiplayerScore) ? `KAIJU ${String(kaijuKillCount).padStart(2, "0")}/${kaijuToWin}` : undefined}
                onDir={moveByStick}
                onPower={pressPowerByTouch}
                menu={{ ...touchMenu, onPlaceStart: () => { setIsTouchMenuOpen(false); setIsTouchPlacing(true); }, onPlaceEnd: () => { setIsTouchPlacing(false); closeTouchMenu(); } }}
              />
            )}
            {/* (the player hit: round the whole screen on a phone or tablet. Jamie, iPad playtest 1, I13) */}
            {isTouch && hitFlashKey > 0 && createPortal(<TouchHitEdge key={hitFlashKey} />, document.body)}
            {isTouch && !IS_MEMORIAL_PREVIEW && !IS_NOTICE_VIEW && <FrameMeter />}
            <div data-mock="huds" style={{ display: "contents" }}>
            {!isTouch && !isEditingTiles && !isLogClosing && <UI
              players={players}
              recruits={recruits}
              kaijuKillCount={kaijuKillCount}
              kaijuKilledToWin={kaijuToWin}
              isKaijuLevel={!!level.kaijuEntry}
              isCountOnBezel={!isWindowOpen}
              isShowingHuds={isHudsShowing}
              isShowingTopBar={!isCutscene && !recruitScene}
              isPaused={isPaused}
            />}
            </div>
          </GameFrame>
        </GameArea>)
  );

  return <>{screen}{sceneFades}{devShowButton}{audioDevPanel}{monitorLookPanel}</>;
};
