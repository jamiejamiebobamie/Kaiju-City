import { describe, expect, it } from 'vitest';
import { Camera } from './Camera';

// (Jamie, 2026-12-09: the Lab fight, the player at the left, the catwalk Agent's Haunt cast from far off up and to the
// right: the view jumped to halfway between, the player off its left side)
describe('a ghost after the player, cast from far off', () => {
  it('keeps the player in the shot', () => {
    const camera = new Camera({ viewWidth: 1000, viewHeight: 600, worldWidth: 4000, worldHeight: 2400, zoom: 1 });
    const player = { x: 1200, y: 1500 };
    camera.centerOn(player);
    const ghost = { x: 3800, y: 100 };
    for (let k = 0; k < 40; k++) camera.lookToward(player, { x: 0, y: 0 }, ghost, true);
    const viewWidth = 1000 / camera.zoom;
    const viewHeight = 600 / camera.zoom;
    expect(player.x).toBeGreaterThan(camera.x + viewWidth * 0.1);
    expect(player.x).toBeLessThan(camera.x + viewWidth * 0.9);
    expect(player.y).toBeGreaterThan(camera.y + viewHeight * 0.1);
    expect(player.y).toBeLessThan(camera.y + viewHeight * 0.9);
  });

  it('still looks between the two when they fit', () => {
    const camera = new Camera({ viewWidth: 1000, viewHeight: 600, worldWidth: 4000, worldHeight: 2400, zoom: 1 });
    const player = { x: 2000, y: 1200 };
    camera.centerOn(player);
    const ghost = { x: 2200, y: 1200 };
    for (let k = 0; k < 40; k++) camera.lookToward(player, { x: 0, y: 0 }, ghost, true);
    const middle = camera.x + (1000 / camera.zoom) / 2;
    expect(middle).toBeGreaterThan(player.x + 50);
  });
});
