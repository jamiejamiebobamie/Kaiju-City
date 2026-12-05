import { storage } from 'Utils/storage';

/*
  The save (Jamie, 2026-12-03): one small entry in the browser's localStorage, 'kaiju-save', read when the game loads and
  rewritten whenever what it holds changes. Nothing else of the game's is written there. It holds:
  - 'volume': the monitor's volume;
  - 'unlocks': what's opened for Multiplayer (characters, battlegrounds, powers) and Multiplayer itself;
  - 'campaign': where a playthrough is, for Continue: the section it's on and the state it began that section with
    (who's recruited, terminated or fallen, temporary health, the recruit choices, the team, the powers). Gone once
    the game's beaten, or on New Game.
  It's versioned and read piece by piece: anything unknown, old or damaged is left out, and that part starts fresh.
  Reset (the start screen's Settings, the Lab computer) erases it all.
  In development (the dev server), "Fresh visit" (the dev panel, on by default) keeps it all for the visit only, as before:
  each playtest starts as a first-time player. The built game always saves.
*/
export const SAVE_KEY = 'kaiju-save';
const SAVE_VERSION = 1;
const UNLOCKS_KEY = 'kaiju-unlocks'; // (Unlocks.ts's: what's opened, kept in the visit's storage while the game runs)
const CHOICES_KEY = 'kaiju-recruit-choices';
const FRESH_VISIT_KEY = 'kaiju-dev-fresh-visit';

export type SavedCampaign = {
  section: number;
  avatar?: string;
  teammate?: string;
  powers?: Array<string>;
  recruited: Array<string>;
  terminated: Array<string>;
  fallen: Array<string>;
  trainingPoints: { player: number; teammate: number };
  sparred: Array<string>;
  choices: Record<string, string>;
  colors?: Record<string, string>;
  labVisits?: number;
  unlocks?: Array<string>; // (what this playthrough has opened: Unlocks.ts's campaign list. Jamie, playtest 49)
};
type Save = { v: number; volume?: number; unlocks: Array<string>; campaign?: SavedCampaign };

const isDev = () => !!(import.meta as any).env && !!(import.meta as any).env.DEV;
// dev: saves kept for the visit only ("Fresh visit", on unless turned off)
export const getIsFreshVisit = () => {
  if (!isDev()) return false;
  try {
    return window.localStorage.getItem(FRESH_VISIT_KEY) != 'off';
  } catch {
    return true;
  }
};
export const setIsFreshVisit = (isFresh: boolean) => {
  try {
    window.localStorage.setItem(FRESH_VISIT_KEY, isFresh ? 'on' : 'off');
  } catch { /* (not kept) */ }
};
const getIsSaving = () => typeof window != 'undefined' && !!window.localStorage && !getIsFreshVisit();

// --- reading it: piece by piece, each checked ---
const isStringList = (value: unknown): value is Array<string> => Array.isArray(value) && value.every(item => typeof item == 'string');
const isStringMap = (value: unknown): value is Record<string, string> => !!value && typeof value == 'object' && !Array.isArray(value) && Object.values(value as object).every(item => typeof item == 'string');
const readCampaign = (value: any): SavedCampaign | undefined => {
  if (!value || typeof value != 'object' || !Number.isInteger(value.section) || value.section < 0) return undefined;
  const points = value.trainingPoints || {};
  return {
    section: value.section,
    avatar: typeof value.avatar == 'string' ? value.avatar : undefined,
    teammate: typeof value.teammate == 'string' ? value.teammate : undefined,
    powers: isStringList(value.powers) && value.powers.length == 3 ? value.powers : undefined,
    recruited: isStringList(value.recruited) ? value.recruited : [],
    terminated: isStringList(value.terminated) ? value.terminated : [],
    fallen: isStringList(value.fallen) ? value.fallen : [],
    trainingPoints: { player: Number(points.player) || 0, teammate: Number(points.teammate) || 0 },
    sparred: isStringList(value.sparred) ? value.sparred : [],
    choices: isStringMap(value.choices) ? value.choices : {},
    colors: isStringMap(value.colors) ? value.colors : undefined,
    labVisits: Number.isInteger(value.labVisits) ? value.labVisits : undefined,
    unlocks: isStringList(value.unlocks) ? value.unlocks : undefined
  };
};
const readSave = (): Save => {
  const empty: Save = { v: SAVE_VERSION, unlocks: [] };
  if (!getIsSaving()) return empty;
  try {
    const raw = JSON.parse(window.localStorage.getItem(SAVE_KEY) || 'null');
    if (!raw || typeof raw != 'object' || typeof raw.v != 'number' || raw.v > SAVE_VERSION) return empty;
    return {
      v: SAVE_VERSION,
      volume: typeof raw.volume == 'number' && raw.volume >= 0 && raw.volume <= 100 ? raw.volume : undefined, // (the monitor's steps)
      unlocks: isStringList(raw.unlocks) ? raw.unlocks : [],
      campaign: readCampaign(raw.campaign)
    };
  } catch {
    return empty;
  }
};

// what's held now (the save as read, kept up to date)
const SAVE: Save = readSave();
// the unlocks into the visit's storage, where Unlocks.ts reads them from
if (SAVE.unlocks.length && !storage.getItem(UNLOCKS_KEY)) storage.setItem(UNLOCKS_KEY, JSON.stringify(SAVE.unlocks));
// (the old separate volume entry, from before the save: folded in once, then gone)
try {
  if (getIsSaving()) {
    const oldVolume = window.localStorage.getItem('kaiju-volume');
    if (oldVolume !== null) {
      if (SAVE.volume === undefined && Number.isFinite(Number(oldVolume))) SAVE.volume = Number(oldVolume);
      window.localStorage.removeItem('kaiju-volume');
    }
  }
} catch { /* (nothing to fold in) */ }

const write = () => {
  if (!getIsSaving()) return;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE));
  } catch { /* (full or blocked: not kept) */ }
};

// Unlocks.ts tells it when what's opened has changed
export const onUnlocksChanged = () => {
  try {
    SAVE.unlocks = JSON.parse(storage.getItem(UNLOCKS_KEY) || '[]');
  } catch {
    SAVE.unlocks = [];
  }
  write();
};

export const getSavedVolume = () => SAVE.volume;
export const saveVolume = (volume: number) => {
  SAVE.volume = volume;
  write();
};

export const getSavedCampaign = () => SAVE.campaign;
export const saveCampaign = (campaign: SavedCampaign | undefined) => {
  SAVE.campaign = campaign;
  write();
};
// Continue's recruit choices and avatar colors back into the visit's storage
export const restoreCampaignStorage = (campaign: SavedCampaign) => {
  storage.setItem(CHOICES_KEY, JSON.stringify(campaign.choices || {}));
  if (campaign.colors) storage.setItem('kaiju-avatar-colors', JSON.stringify(campaign.colors));
};

// Reset: all of it erased (the visit's copy too)
export const eraseSave = () => {
  SAVE.volume = undefined;
  SAVE.unlocks = [];
  SAVE.campaign = undefined;
  storage.setItem(UNLOCKS_KEY, '[]');
  storage.setItem(CHOICES_KEY, '{}');
  try {
    if (typeof window != 'undefined' && window.localStorage) window.localStorage.removeItem(SAVE_KEY);
  } catch { /* (nothing there) */ }
};
