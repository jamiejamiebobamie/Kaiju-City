import { describe, expect, it } from 'vitest';
import { getIsPacifistPick } from './pickerLines';
import { getThumbAnchoredLayout } from '../ReactComponents/Touch/touchTuning';

// iPad playtest 1 (Jamie, 2026-12-07)
describe('the pacifist pick (I7)', () => {
  it('is three powers with no attack among them', () => {
    expect(getIsPacifistPick(['Bubble', 'Metal', 'Glass'])).toBe(true);
    expect(getIsPacifistPick(['Bubble', 'Metal', 'Love'])).toBe(true);
  });
  it('is not, with any attack (Ice attacks and defends)', () => {
    expect(getIsPacifistPick(['Bubble', 'Metal', 'Fire'])).toBe(false);
    expect(getIsPacifistPick(['Ice', 'Metal', 'Glass'])).toBe(false);
  });
  it('is not, with nothing picked', () => {
    expect(getIsPacifistPick([])).toBe(false);
  });
});

describe("a tablet's thumb controls (I2)", () => {
  const layout = {
    joystick: { x: 0.13, y: 0.8, size: 0.36 },
    passives: [{ x: 0.08, y: 0.68, size: 0.06 }],
    powers: [{ x: 0.9, y: 0.72, size: 0.2 }, { x: 0.82, y: 0.85, size: 0.2 }],
    menu: { x: 0.045, y: 0.085, size: 0.11 }
  };
  const aspect = 4 / 3;
  const left = ({ x, size }) => x - size / aspect / 2;
  const right = ({ x, size }) => x + size / aspect / 2;

  it('keeps the stick as far from the left edge, and the powers from the right', () => {
    const tuned = getThumbAnchoredLayout(layout, { scale: 0.7, dropShare: 0, aspect });
    expect(left(tuned.joystick)).toBeCloseTo(left(layout.joystick));
    const rightMost = list => Math.max(...list.map(right));
    expect(rightMost(tuned.powers)).toBeCloseTo(rightMost(layout.powers));
  });
  it('makes them smaller and lower, and leaves the menu', () => {
    const tuned = getThumbAnchoredLayout(layout, { scale: 0.7, dropShare: 0.08, aspect });
    expect(tuned.joystick.size).toBeCloseTo(0.36 * 0.7);
    expect(tuned.joystick.y).toBeCloseTo(0.88);
    tuned.powers.forEach((power, k) => expect(power.size).toBeCloseTo(layout.powers[k].size * 0.7));
    expect(tuned.menu).toBe(layout.menu);
  });
  it('changes nothing at full size with no drop (phones)', () => {
    expect(getThumbAnchoredLayout(layout, { scale: 1, dropShare: 0, aspect })).toBe(layout);
  });
});
