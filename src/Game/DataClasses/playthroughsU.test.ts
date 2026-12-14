import { describe, expect, it, vi } from 'vitest';
import { LEVELS } from './Levels/levels';
import { GameManager, HUD_CORNERS } from './GameManager';
import { SettingsManager } from './SettingsManager';
import { GameLoop } from './GameLoop';
import { setTouchHudCover, TOUCH_HUD_COVER } from 'Game/ReactComponents/Touch/touchTuning';

const device = { isTouch: true };
vi.mock('Utils/device', async original => ({ ...(await original<any>()), getIsTouchLayout: () => device.isTouch }));

const makeGame = (level, isTeammate = true) => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
  settingsManager.setIsTeammate(isTeammate);
  const gm = new GameManager({ level, settingsManager } as any);
  gm.initGame();
  return gm;
};

// the playthroughs of 2026-12-10 (Jamie: desktop, phone and iPad), tagged U
describe('playthroughs U', () => {
  it('U3: the last level, its talk due but not started, already reads as a cutscene, so the HUDs never fly in', () => {
    const gm = makeGame(LEVELS.finalPeninsula);
    while (gm.cutscene) gm.stepPieces();
    expect(gm.finalTurnState).toBeUndefined();
    expect(gm.getUiState().isCutscene).toBe(true);
    gm.stepPieces();
    expect(gm.finalTurnState).toBe('turning');
    expect(gm.getUiState().isCutscene).toBe(true);
  });

  it('U5: a held game loop runs no steps, and picks up again without catching up', () => {
    let runs = 0;
    let isHeld = true;
    const loop = new GameLoop({ steps: [{ everyMs: 100, run: () => { runs++; } }], maxCatchUpMs: 500, isHeld: () => isHeld });
    const frames: Array<(ms: number) => void> = [];
    vi.stubGlobal('requestAnimationFrame', (callback: (ms: number) => void) => { frames.push(callback); return frames.length; });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    loop.start();
    frames.shift()!(0);
    frames.shift()!(400);
    expect(runs).toBe(0);
    isHeld = false;
    frames.shift()!(416);
    expect(runs).toBe(0); // (the time held isn't made up: frames go on while held, each one's time let go)
    frames.shift()!(716);
    expect(runs).toBe(3);
    loop.stop();
    vi.unstubAllGlobals();
  });

  describe('U8: the Subway fights on touch keep NPCs from under the HUD', () => {
    it('the tiles under the HUD (from the board) cost more to path through, and no NPC picks one to run to', () => {
      device.isTouch = true;
      const gm = makeGame(LEVELS.rapidTransit);
      expect(gm.getIsHudCornerLevel()).toBe(true);
      const [under, free] = gm.gameBoardManager.walkableTiles;
      gm.setHudCoverKeys(new Set([under.i * 65536 + under.j]));
      expect(gm.getHudCornerTiles()).toEqual([under]);
      const npc = gm.getPieces().find(piece => piece.isNpc);
      const costs = gm.getCrowdCosts(npc.pieceIndex);
      expect(costs.get(under.i * 65536 + under.j)).toBeGreaterThanOrEqual(HUD_CORNERS.cost);
      const proxyProps = (gm as any).gameManagerProxy.props;
      expect(proxyProps.getIsOffLimitsTile(npc.pieceIndex, under)).toBe(true);
      expect(proxyProps.getIsOffLimitsTile(npc.pieceIndex, free)).toBe(false);
      gm.setHudCoverKeys(undefined);
      expect(proxyProps.getIsOffLimitsTile(npc.pieceIndex, under)).toBe(false);
    });

    it('not on desktop; every touch fight, not the walking scenes (live-site playtest 9)', () => {
      device.isTouch = false;
      expect(makeGame(LEVELS.rapidTransit).getIsHudCornerLevel()).toBe(false);
      device.isTouch = true;
      ['peninsula', 'rapidTransit', 'rooftop', 'aquarium', 'lab', 'finalTurnFight'].filter(id => LEVELS[id]).forEach(id => expect(makeGame(LEVELS[id]).getIsHudCornerLevel()).toBe(true));
      const walks = Object.values(LEVELS).filter(level => level.isWalkingLevel);
      expect(walks.length).toBeGreaterThan(0);
      walks.forEach(level => expect(makeGame(level).getIsHudCornerLevel()).toBe(false));
    });

    it("the HUD's cover: a box round the stick, one round the power buttons", () => {
      const aspect = 2;
      setTouchHudCover({ joystick: { x: 0.2, y: 0.7, size: 0.4 }, powers: [{ x: 0.8, y: 0.6, size: 0.2 }, { x: 0.9, y: 0.8, size: 0.2 }] }, aspect);
      const [stick, powers] = TOUCH_HUD_COVER.rects;
      const m = TOUCH_HUD_COVER.marginH;
      expect(stick.left).toBeCloseTo(0.2 - 0.1 - m / 2);
      expect(stick.bottom).toBeCloseTo(0.9 + m);
      expect(powers.left).toBeCloseTo(0.75 - m / 2);
      expect(powers.right).toBeCloseTo(0.95 + m / 2);
      expect(powers.top).toBeCloseTo(0.5 - m);
    });
  });
});
