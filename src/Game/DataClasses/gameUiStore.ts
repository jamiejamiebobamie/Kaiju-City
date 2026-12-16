import { proxy } from 'valtio';

/*
    What React's game UI shows. The engine classes stay plain objects outside this store:
    they change on every tick, and only these values need to reach React.
*/
export const gameUiStore = proxy({
  players: [],
  recruits: [], // called-in recruits: shown under the teammate's HUD
  kaijuKillCount: 0,
  kaijuToWin: 0,
  objectiveText: '', // what the player is to do now: '' for nothing (Objectives.ts)
  isObjectiveKaijuCount: false, // 'Defeat the Kaiju': the display shows the count
  objectiveCount: 0, // a new objective each time it goes up
  takeOverCount: 0, // the player plays on as an ally: each time it goes up, its notice shows (takeOverText)
  takeOverText: '',
  isTakeOverWaiting: false, // (the hold on the one played as's death, before the camera moves to the next: GameManager.updateTakeOver)
  takeOverAvatar: '', // (whose it is: its color, Game's TAKE_OVER_COLORS)
  isPaused: false,
  activePhases: [],
  isWideShot: false,
  isCutscene: false,
  isHudsKept: false, // (a scene that keeps the HUDs up: the Peninsula's arrival)
  isBalloonScene: false, // (a scene whose words are a balloon: the dialogue panel stays shut)
  unlockMessage: '',
  unlockImage: '',
  speech: null,
  recruitScene: null,
  winner: null,
  isPlayerDead: false,
  dialogueLog: [], // every line said in the scene so far (DialogueLog.ts)
  isDialogueWaiting: false,
  isTalking: false, // talk outside of a cutscene is going on
  isLogAhead: false, // lines for the dialogue panel are on their way: in the scene playing, or a talk begun (playtest 46)
  isRecruitTalkDone: false,
  speakingPieceIndex: undefined,
  controlsCard: '', // the controls card a scene holds for ('123' or '10'): '' for none (GameManager.getControlsCardStep)
  // the theme the scene calls for (musicCue.js): its id, the light take, the tense layer
  musicId: undefined as string | undefined,
  musicLight: false,
  musicIntensity: 0
});

// writes only the values that changed, so valtio only notifies the components that care
const assign = (target, source) => {
  Object.entries(source).forEach(([key, value]) => {
    const isNested = typeof value === 'object' && value !== null;
    if (isNested && typeof target[key] === 'object' && target[key] !== null) {
      assign(target[key], value);
      if (Array.isArray(value)) target[key].length = value.length;
    } else if (target[key] !== value) {
      target[key] = value;
    }
  });
};

export const publishGameUi = uiState => assign(gameUiStore, uiState);

export const resetGameUi = () => {
  gameUiStore.players = [];
  gameUiStore.recruits = [];
  gameUiStore.kaijuKillCount = 0;
  gameUiStore.kaijuToWin = 0;
  gameUiStore.isPaused = false;
  gameUiStore.activePhases = [];
  gameUiStore.isWideShot = false;
  gameUiStore.isCutscene = false;
  gameUiStore.unlockMessage = '';
  gameUiStore.unlockImage = '';
  gameUiStore.speech = null;
  gameUiStore.recruitScene = null;
  gameUiStore.winner = null;
  gameUiStore.isPlayerDead = false;
  gameUiStore.dialogueLog = [];
  gameUiStore.isDialogueWaiting = false;
  gameUiStore.controlsCard = '';
};
