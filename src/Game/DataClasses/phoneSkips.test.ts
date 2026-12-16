import { describe, expect, it, vi } from 'vitest';
import { LEVELS } from './Levels/levels';
import { GameManager, GameResult } from './GameManager';
import { SettingsManager } from './SettingsManager';

const device = { kind: 'phone' };
vi.mock('Utils/device', async original => ({
  ...(await original<any>()),
  getDeviceKind: () => device.kind,
  getIsTouchLayout: () => device.kind != 'desktop'
}));

const makeGame = level => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
  settingsManager.setIsTeammate(true);
  const gm: any = new GameManager({ level, settingsManager } as any);
  gm.initGame();
  return gm;
};

/*
  Phones skip Sewer 2's climax (Jamie, 2026-12-15 playthrough: the sound died after it, a "soft crash"): after the last
  line, "Agent Smith, we're coming for you.", the walk up to the parts and the touch as ever (Jamie, 2026-12-16), then
  no flashing parts or glows: the scene fades to white and the section's over, on to the Lab battle. Every phone; never
  a tablet or a desktop.
*/
describe('Sewer 2 on a phone', () => {
  const play = (kind: string) => {
    device.kind = kind;
    const gm: any = makeGame(LEVELS.sewer2);
    const pair = gm.getPieces().slice(0, 2);
    let atLastLine;
    let lastLine;
    let isClimbing = false;
    while (gm.cutscene) {
      if (gm.speech) lastLine = gm.speech.text;
      if (gm.speech && gm.speech.text.startsWith('Agent Smith')) atLastLine = pair.map(piece => ({ ...piece.charLocation })); // (where they stand for it)
      if (gm.getActivePhases().includes('blinding')) isClimbing = true;
      gm.stepPieces();
    }
    const hasWalked = !!atLastLine && pair.every((piece, index) => piece.charLocation.x != atLastLine[index].x || piece.charLocation.y != atLastLine[index].y);
    return { gm, lastLine, isClimbing, hasWalked };
  };

  it('a phone: the last line, the walk up to the parts, then a fade to white and the scene ends; no climax', () => {
    const { gm, lastLine, isClimbing, hasWalked } = play('phone');
    expect(lastLine).toBe("Agent Smith, we're coming for you.");
    expect(hasWalked).toBe(true);
    expect(isClimbing).toBe(false);
    expect(gm.getActivePhases()).toContain('phoneWhite');
    expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
  });

  it('a tablet and a desktop: the climax as before', () => {
    ['tablet', 'desktop'].forEach(kind => {
      const { gm, isClimbing } = play(kind);
      expect(isClimbing).toBe(true);
      expect(gm.getActivePhases()).not.toContain('phoneWhite');
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });
  });
});
