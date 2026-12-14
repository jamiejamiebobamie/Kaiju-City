import { describe, expect, it } from 'vitest';
import { TOUCH_LAYOUTS, TOUCH_LAYOUT_IDS } from '../ReactComponents/Touch/touchLayouts';
import { getThumbAnchoredLayout, getTunedLayout, getGroupMiddle, getPresetLayout, getVineMovedOnto } from '../ReactComponents/Touch/touchTuning';

// (Jamie, live-site playtest, 14) a Kaiju's powers 4 to 0 on touch: berries along a vine up and over the power triangle
const SE_ASPECT = 667 / 375;
// (a spot's middle: 'dxh', 'dyh' a further offset in screen heights)
const middleOf = ({ x, y, dxh = 0, dyh = 0 }, aspect) => ({ x: x + dxh / aspect, y: y + dyh });
const gapBetween = (a, b, aspect = SE_ASPECT) => {
  const [m, n] = [middleOf(a, aspect), middleOf(b, aspect)];
  return Math.hypot((m.x - n.x) * aspect, m.y - n.y) - (a.size + b.size) / 2;
};

describe('the touch HUD vine: powers 4 to 0', () => {
  it('every layout has seven berries, smaller than powers 1 to 3 and bigger than the old row (0.12)', () => {
    TOUCH_LAYOUT_IDS.forEach(id => {
      const { extras, powers } = TOUCH_LAYOUTS[id];
      expect(extras.length).toBe(7);
      const smallestPower = Math.min(...powers.map(({ size }) => size));
      extras.forEach(({ size }) => {
        expect(size).toBeGreaterThan(0.12);
        expect(size).toBeLessThan(smallestPower);
      });
      // (4, nearest the thumb, the biggest)
      expect(extras[0].size).toBe(Math.max(...extras.map(({ size }) => size)));
    });
  });

  // (an iPad's 1.44, the SE's 1.78, a wide phone's 2.16; the iPad's HUD at its 0.6)
  [[1.44, 0.6], [SE_ASPECT, 1], [2.16, 1]].forEach(([aspect, scale]) => {
    it(`on a ${aspect.toFixed(2)} screen (layout 5, the game’s), each berry is clear of the others, of the buds and of the health, and on screen`, () => {
      const { extras, powers, health } = getTunedLayout(TOUCH_LAYOUTS['5'], {}, scale);
      const all = [...extras, ...powers];
      for (let i = 0; i < extras.length; i++) {
        for (let j = i + 1; j < all.length; j++) expect(gapBetween(all[i], all[j], aspect)).toBeGreaterThan(0.005);
        const { x, y } = middleOf(extras[i], aspect);
        const { size } = extras[i];
        expect(y - size / 2).toBeGreaterThan(health.y + health.size / 2); // (under the health row)
        expect(x + size / 2 / aspect).toBeLessThan(1);
        expect(y + size / 2).toBeLessThan(1);
      }
    });
  });

  it('a berry moved and sized on its own, the rest where they were', () => {
    const layout = TOUCH_LAYOUTS['5'];
    const tuned = getTunedLayout(layout, { berries: [undefined, { dx: 0.02, dy: -0.03, scale: 1.2 }] });
    expect(tuned.extras[0]).toEqual(layout.extras[0]);
    expect(tuned.extras[1].x).toBeCloseTo(layout.extras[1].x + 0.02);
    expect(tuned.extras[1].y).toBeCloseTo(layout.extras[1].y - 0.03);
    expect(tuned.extras[1].size).toBeCloseTo(layout.extras[1].size * 1.2);
    expect(tuned.extras[2]).toEqual(layout.extras[2]);
  });

  it('the vine grows and shrinks about the power triangle’s middle (a tablet’s smaller HUD): it stays beside the buds', () => {
    const layout = TOUCH_LAYOUTS['5'];
    const tuned = getTunedLayout(layout, {}, 0.6);
    const middle = getGroupMiddle(layout, 'powers');
    tuned.extras.forEach((one, k) => {
      expect(one.x - middle.x).toBeCloseTo((layout.extras[k].x - middle.x) * 0.6);
      expect(one.y - middle.y).toBeCloseTo((layout.extras[k].y - middle.y) * 0.6);
      expect(one.size).toBeCloseTo(layout.extras[k].size * 0.6);
      expect(one.dxh).toBeCloseTo(layout.extras[k].dxh * 0.6);
    });
    // (and the buds the same way: the gaps between them all just scale)
    expect(gapBetween(tuned.extras[0], tuned.powers[0])).toBeCloseTo(gapBetween(layout.extras[0], layout.powers[0]) * 0.6);
  });

  it('dropped with the power buttons on a tablet (thumbDropPx)', () => {
    const layout = TOUCH_LAYOUTS['5'];
    const moved = getThumbAnchoredLayout(layout, { scale: 1, dropShare: 0.08, aspect: 1.43 });
    moved.extras.forEach((one, k) => expect(one.y).toBeCloseTo(layout.extras[k].y + 0.08));
    moved.powers.forEach((one, k) => expect(one.y).toBeCloseTo(layout.powers[k].y + 0.08));
  });

  // (Jamie, 2026-12-14: another size's vine played on this screen, in power-button sizes from the triangle's middle)
  it('another size’s vine: onto its own layout it stays put; onto powers half the size, it’s half as far and as big', () => {
    const layout = TOUCH_LAYOUTS['5'];
    const same = getVineMovedOnto(layout, SE_ASPECT, layout, SE_ASPECT);
    same.extras.forEach((one, k) => {
      const was = middleOf(layout.extras[k], SE_ASPECT);
      expect(one.x).toBeCloseTo(was.x);
      expect(one.y).toBeCloseTo(was.y);
      expect(one.size).toBeCloseTo(layout.extras[k].size);
    });
    const half = getTunedLayout(layout, {}, 0.5);
    const middle = getGroupMiddle(half, 'powers');
    const onHalf = getVineMovedOnto(half, 1.44, layout, SE_ASPECT);
    const sourceMiddle = getGroupMiddle(layout, 'powers');
    onHalf.extras.forEach((one, k) => {
      const was = middleOf(layout.extras[k], SE_ASPECT);
      expect((one.x - middle.x) * 1.44).toBeCloseTo((was.x - sourceMiddle.x) * SE_ASPECT * 0.5);
      expect(one.y - middle.y).toBeCloseTo((was.y - sourceMiddle.y) * 0.5);
      expect(one.size).toBeCloseTo(layout.extras[k].size * 0.5);
    });
  });

  it('each size’s saved layout, as on its own screen, has its vine beside its buds', () => {
    ['smallPhone', 'phone', 'largePhone', 'tablet'].forEach(id => {
      const { extras, powers } = getPresetLayout(TOUCH_LAYOUTS['5'], '5', id);
      expect(extras.length).toBe(7);
      expect(powers.length).toBe(3);
    });
  });
});
