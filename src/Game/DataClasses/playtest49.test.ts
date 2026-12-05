import { afterEach, describe, expect, it } from 'vitest';
import { addUnlock, endCampaignUnlocks, getAllUnlocks, getCampaignUnlocks, getIsGameBeaten, getUnlocks, resetUnlocks, startCampaignUnlocks } from './Unlocks';
import { getIsSkillOpen, getSkillUnlock, SKILL_UNLOCKS } from './Avatars';
import { enterUnlockCode } from './UnlockCodes';
import { getSavedCampaign } from './saveGame';

afterEach(() => {
  endCampaignUnlocks();
  resetUnlocks();
});

describe('playtest 49: unlock codes are for Multiplayer; a campaign opens only its own', () => {
  it('after KAIJU, a New Game has nothing opened; Multiplayer still is', () => {
    enterUnlockCode('KAIJU');
    const skill = SKILL_UNLOCKS[0].element;
    expect(getIsSkillOpen(skill)).toBe(true);
    startCampaignUnlocks([]); // New Game
    expect(getUnlocks()).toEqual([]);
    expect(getIsSkillOpen(skill)).toBe(false);
    expect(getIsGameBeaten()).toBe(true); // (the start screen's Multiplayer: what's opened for good)
    endCampaignUnlocks(); // back to the start screen
    expect(getIsSkillOpen(skill)).toBe(true);
  });

  it('what the campaign opens goes on both lists', () => {
    startCampaignUnlocks([]);
    addUnlock('hazmat');
    expect(getCampaignUnlocks()).toEqual(['hazmat']);
    expect(getAllUnlocks()).toContain('hazmat');
  });

  it('a progress code saves the campaign with only what the code had opened', () => {
    enterUnlockCode('KAIJU');
    enterUnlockCode('NEON-MOHAWK');
    const saved = getSavedCampaign();
    expect(saved && saved.unlocks).toEqual(expect.arrayContaining(['skill-glass', 'punk']));
    expect(saved && saved.unlocks).not.toContain('hazmat');
    expect(saved && saved.unlocks).not.toContain(getSkillUnlock(SKILL_UNLOCKS.find(({ recruit }) => recruit == 'punk')!.element) ? `skill-${SKILL_UNLOCKS.find(({ recruit }) => recruit == 'punk')!.element}` : 'none');
  });
});

describe('playtest 49: "that swanky Agent"', () => {
  it('keeps "swanky Agent" as written with the names on; other Agents are still Agent Smith', async () => {
    const { CHARACTER_NAMES, showNames } = await import('./characterNames');
    const was = CHARACTER_NAMES.isNamed;
    CHARACTER_NAMES.isNamed = true;
    expect(showNames('That swanky Agent will never look for us down here.')).toBe('That swanky Agent will never look for us down here.');
    expect(showNames('The Agent is here.')).toBe('Agent Smith is here.');
    CHARACTER_NAMES.isNamed = was;
  });
});

describe('playtest 49: the team spreads out before the turn', () => {
  it('in the teammate\'s last intro line: the teammate to the left facing out, the player to the right edge, apart', async () => {
    const { LEVELS } = await import('./Levels/levels');
    const { GameManager } = await import('./GameManager');
    const { SettingsManager } = await import('./SettingsManager');
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm: any = new GameManager({ level: LEVELS.finalPeninsula, settingsManager } as any);
    gm.initGame();
    while (gm.cutscene) gm.stepPieces();
    gm.stepPieces();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    const start = { player: { ...player.charLocation }, teammate: { ...teammate.charLocation } };
    let spread: any;
    for (let k = 0; k < 4000 && gm.cutscene; k++) {
      const step = gm.cutscene.steps[gm.cutscene.index];
      if (step && step.isWalkDuringLine && !step.arrivals) spread = { player: { ...player.charLocation }, teammate: { ...teammate.charLocation }, facing: teammate.facingDir };
      if (spread) break;
      if (gm.cutscene.msLeft == Infinity) { gm.cutscene.msLeft = 0; gm.isCutsceneLineWaiting = false; }
      gm.stepPieces();
    }
    expect(spread).toBeDefined();
    expect(spread.teammate.x).toBeLessThan(start.teammate.x - 50);
    expect(spread.player.x).toBeGreaterThan(start.player.x + 50);
    expect(spread.player.x - spread.teammate.x).toBeGreaterThan(180);
  });
});

describe('playtest 49: the Lab trap\'s team lines', () => {
  it('after the Agent\'s shout, the fight holds once and the camera goes in on the teammate, their balloon over them', async () => {
    const { LEVELS } = await import('./Levels/levels');
    const { GameManager } = await import('./GameManager');
    const { SettingsManager } = await import('./SettingsManager');
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm: any = new GameManager({ level: LEVELS.labTrap, settingsManager } as any);
    gm.initGame();
    while (gm.cutscene) gm.stepPieces();
    const [, teammate] = gm.getPieces();
    let scene: any;
    for (let k = 0; k < 400 && !scene; k++) {
      gm.accTime += 50;
      gm.timeoutHandler.update(gm.accTime);
      gm.stepPieces();
      if (gm.cutscene && gm.cutscene.isMidFight) scene = gm.cutscene;
    }
    expect(scene).toBeDefined();
    for (let k = 0; k < 400 && gm.cutscene && !(gm.speech && gm.speech.text); k++) gm.stepPieces();
    expect(gm.speech.text).toBe(LEVELS.labTrap.trap.chaseLines.teammate);
    expect(gm.speech.isShout).toBe(true);
    const shot = gm.cutscene.steps[gm.cutscene.index].shot;
    expect(Math.abs(shot.point.x - teammate.charLocation.x)).toBeLessThan(1);
  });
});
