/*
  The board refactor (Jamie, 2026-12-10): the board is redrawn after every game tick, about 9 a second, and most of
  what's on it looks the same from one tick to the next (standing, between steps, a body at rest). A piece, a body and a
  Kaiju's death are each drawn only when what they show changes: React.memo with this test of their props.
  Props are plain values, but for a spot and a few small lists: those are compared by what they hold (a new object
  with the same values is the same). A ragdoll's body is the same object once it lies still (Ragdoll.ts).
*/
const BY_NUMBERS = new Set(["charLocation"]);
const BY_VALUE = new Set(["statusEffects", "portalMask"]);

export const getIsSamePieceProp = (key, before, after) => {
  if (before === after) return true;
  if (BY_NUMBERS.has(key)) return !!before && !!after && before.x === after.x && before.y === after.y;
  if (BY_VALUE.has(key)) return JSON.stringify(before) === JSON.stringify(after);
  return false;
};

export const getIsSamePiece = (before, after) => {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) if (!getIsSamePieceProp(key, before[key], after[key])) return false;
  return true;
};
