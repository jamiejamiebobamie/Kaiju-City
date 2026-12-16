import { describe, expect, it, vi } from 'vitest';

const device = { kind: 'phone' };
vi.mock('./device', () => ({ getDeviceKind: () => device.kind, getIsTouchLayout: () => device.kind != 'desktop' }));

// (a stand-in for the browser's Image: decode resolves at once)
class FakeImage { src = ''; decode() { return Promise.resolve(); } }
(globalThis as any).window = globalThis;
(globalThis as any).Image = FakeImage;

/*
  Phones (phase 4b, Jamie's 2026-12-15 playthrough): a scene holds only the big sheets it draws; the rest are let go.
  The player's and teammate's sheets aren't the scene's to hold (always kept); a desktop or a tablet holds nothing here.
*/
describe('the scene sheets a phone holds', () => {
  it('holds the scene\'s big sheets, lets go of the last scene\'s, and leaves the small ones and the player\'s alone', async () => {
    device.kind = 'phone';
    const { holdSceneSheets, getHeldSceneSheets } = await import('./assetLoader');
    await holdSceneSheets(['spritesheet/punk.png', 'spritesheet/agent.png', 'spritesheet/player.png', 'spritesheet/passiveSmoke.png', undefined]);
    expect(getHeldSceneSheets().sort()).toEqual(['/spritesheet/agent.png', '/spritesheet/punk.png']);
    await holdSceneSheets(['spritesheet/agent.png', 'spritesheet/kaiju_sprite2.png', 'spritesheet/kaiju_sprite_FIRE1.png']);
    expect(getHeldSceneSheets().sort()).toEqual(['/spritesheet/agent.png', '/spritesheet/kaiju_sprite2.png', '/spritesheet/kaiju_sprite_FIRE1.png']);
  });

  it('a tablet or a desktop: nothing held by the scene (every sheet kept from the load, as before)', async () => {
    vi.resetModules();
    device.kind = 'tablet';
    const { holdSceneSheets, getHeldSceneSheets } = await import('./assetLoader');
    await holdSceneSheets(['spritesheet/punk.png']);
    expect(getHeldSceneSheets()).toEqual([]);
  });
});
