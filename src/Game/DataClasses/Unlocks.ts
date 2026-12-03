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

export const getUnlocks = (): Array<string> => load(UNLOCKS_KEY, '[]');

// versus is fought on the battlegrounds the player has won on
export const getBattlegroundUnlockId = (levelId: string) => `battleground-${levelId}`;

// the levels the player has won a recruit fight on
export const getWonBattlegrounds = (): Array<string> => getUnlocks()
  .filter(id => id.startsWith('battleground-'))
  .map(id => id.slice('battleground-'.length));

// the whole game beaten once (the last fight won): opens Multiplayer on the start screen (Jamie, 2026-11-18)
export const GAME_BEATEN_UNLOCK = 'game-beaten';
export const getIsGameBeaten = () => getUnlocks().includes(GAME_BEATEN_UNLOCK);

export const addUnlock = (id: string) => save(UNLOCKS_KEY, [...new Set([...getUnlocks(), id])]);

// dev testing: everything unlocked is closed again
export const resetUnlocks = () => {
  save(UNLOCKS_KEY, []);
  save(CHOICES_KEY, {});
};

export const getRecruitChoices = (): Record<string, string> => load(CHOICES_KEY, '{}');

export const saveRecruitChoice = (id: string, choice: string) => save(CHOICES_KEY, { ...getRecruitChoices(), [id]: choice });

// a new playthrough: the last one's choices are gone (Jamie)
export const clearRecruitChoices = () => save(CHOICES_KEY, {});
