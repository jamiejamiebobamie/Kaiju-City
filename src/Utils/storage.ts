/*
  Where the game remembers things for the visit: unlocks, recruit choices, avatar colors, and the dev panel's switches.
  Nothing here goes to the browser's storage (Jamie, 2026-11-05). What's kept between visits (the volume, what's opened,
  the campaign for Continue) is the save's, one entry of its own: Game/DataClasses/saveGame.ts (Jamie, 2026-12-03).
*/
const IS_SAVING = false;

const visit = new Map<string, string>();

export const storage = {
  getItem(key: string): string | null {
    if (IS_SAVING) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    }
    return visit.has(key) ? visit.get(key) : null;
  },
  setItem(key: string, value: string) {
    if (IS_SAVING) {
      try {
        localStorage.setItem(key, value);
      } catch { /* (not remembered) */ }
      return;
    }
    visit.set(key, value);
  },
  // tests start each case clean
  clear() {
    visit.clear();
  }
};
