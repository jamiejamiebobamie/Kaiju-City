import { storage } from 'Utils/storage';
import { onUnlocksChanged } from './saveGame';
const UNLOCKS_KEY = 'kaiju-unlocks';
const CHOICES_KEY = 'kaiju-recruit-choices';

// remembered through Utils/storage for the visit; what is opened also goes into the save (saveGame.ts)
const load = (key: string, fallback: string) => {
  try {
    return JSON.parse(storage.getItem(key) || fallback);
  } catch {
    return JSON.parse(fallback);
  }
};

const save = (key: string, value: unknown) => {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch { /* (not remembered) */ }
  // (what's opened is in the save, kept between visits: saveGame.ts)
  if (key == UNLOCKS_KEY) onUnlocksChanged();
};

/*
  Two lists (Jamie, playtest 49: "the single player unlocks should follow the unlock codes [progress codes] to determine
  what is and isn't unlocked… if I type KAIJU… New Game should have nothing unlocked in the single player playthrough"):
  - what's opened for good (the save's): Multiplayer's characters, battlegrounds and powers, and Multiplayer itself. The
    unlock codes (KAIJU…) open these. Everything the campaign opens goes here too.
  - the campaign's own: while a playthrough runs (New Game, Continue), what it has opened so far; New Game starts it empty,
    Continue and progress codes bring back theirs. The game reads this one while a campaign runs.
*/
let campaignUnlocks: Array<string> | undefined = undefined;
const campaignListeners = new Set<() => void>();
export const getAllUnlocks = (): Array<string> => load(UNLOCKS_KEY, '[]');
export const getUnlocks = (): Array<string> => (campaignUnlocks ? [...campaignUnlocks] : getAllUnlocks());
export const getIsInCampaign = () => !!campaignUnlocks;
export const getCampaignUnlocks = () => (campaignUnlocks ? [...campaignUnlocks] : undefined);
// a playthrough begins (New Game: nothing; Continue: what it had opened)
export const startCampaignUnlocks = (ids: Array<string> = []) => {
  campaignUnlocks = [...new Set(ids)];
  campaignListeners.forEach(listener => listener());
};
// back to the start screen, or Multiplayer: what's opened for good
export const endCampaignUnlocks = () => {
  campaignUnlocks = undefined;
};
export const onCampaignUnlocksChanged = (listener: () => void) => {
  campaignListeners.add(listener);
  return () => campaignListeners.delete(listener);
};

// versus is fought on the battlegrounds the player has won on
export const getBattlegroundUnlockId = (levelId: string) => `battleground-${levelId}`;

// the levels the player has won a recruit fight on
export const getWonBattlegrounds = (): Array<string> => getUnlocks()
  .filter(id => id.startsWith('battleground-'))
  .map(id => id.slice('battleground-'.length));

// the whole game beaten once (the last fight won): opens Multiplayer on the start screen (Jamie, 2026-11-18)
export const GAME_BEATEN_UNLOCK = 'game-beaten';
export const getIsGameBeaten = () => getAllUnlocks().includes(GAME_BEATEN_UNLOCK);

export const addUnlock = (id: string) => {
  if (campaignUnlocks && !campaignUnlocks.includes(id)) {
    campaignUnlocks = [...campaignUnlocks, id];
    campaignListeners.forEach(listener => listener());
  }
  const all = getAllUnlocks();
  if (!all.includes(id)) save(UNLOCKS_KEY, [...all, id]);
};

// dev testing: everything unlocked is closed again
export const resetUnlocks = () => {
  if (campaignUnlocks) campaignUnlocks = [];
  save(UNLOCKS_KEY, []);
  save(CHOICES_KEY, {});
};

export const getRecruitChoices = (): Record<string, string> => load(CHOICES_KEY, '{}');

export const saveRecruitChoice = (id: string, choice: string) => save(CHOICES_KEY, { ...getRecruitChoices(), [id]: choice });

// a new playthrough: the last one's choices are gone (Jamie)
export const clearRecruitChoices = () => save(CHOICES_KEY, {});
