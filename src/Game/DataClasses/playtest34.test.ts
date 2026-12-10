import { describe, expect, it } from 'vitest';
import { LEVELS } from './Levels/levels';
import { GameManager, TRAP_ACTORS } from './GameManager';
import { SettingsManager } from './SettingsManager';
import { CAMPAIGN_SECTIONS, getRecommendedPowers } from './Campaign';

// Jamie's playtest 34 (2026-11-17)
describe('playtest 34', () => {
  it('13. Fire hurts the Punk Guy as the other powers do (he dodges by running, not by any immunity)', () => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Metal', 'Bubble']);
    settingsManager.setIsTeammate(false);
    const gm: any = new GameManager({ level: LEVELS.rapidTransit, settingsManager });
    gm.initGame();
    for (let k = 0; k < 6000 && (gm.cutscene || !gm.rivalPiece || !gm.rivalPiece.isOnTiles); k++) gm.stepPieces();
    const [player] = gm.getPieces();
    const rival = gm.rivalPiece;
    const fire = player.abilities.findIndex(a => a.gameBoardPieceAbilityData.element.toLowerCase() == 'fire');
    const start = rival.lives;
    for (let round = 0; round < 3; round++) {
      const t = player.getTileIndex();
      rival.initCharLocation(true, { i: t.i, j: t.j + 1 });
      rival.moveSpeed = 0.0001; // held still: no dodging
      gm.accTime += 20000;
      gm.getPlayerInputHandler().usePlayerAbilityFromIndex(fire, gm.accTime);
      for (let k = 0; k < 60; k++) { rival.moveToTiles = []; gm.stepPieces(); }
    }
    expect(rival.lives).toBeLessThan(start);
  });

  // (Jamie, 2026-12-10: only three real ones; any more are actors, set dressing, and only with recruits to fight)
  it('22. the Lab escape: fallen Agents are replaced from the catwalk, three real ones kept; no recruits, no more', () => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm: any = new GameManager({ level: LEVELS.labTrap, settingsManager });
    gm.initGame();
    for (let k = 0; k < 5000 && !gm.getPieces().some(piece => piece.isChaser); k++) gm.stepPieces();
    for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces();
    const chasers = () => gm.getPieces().filter(piece => piece.isChaser && !piece.getIsDead());
    const first = chasers().length;
    chasers().forEach(piece => piece.setIsDead(true));
    expect(chasers().length).toBe(0);
    const [player] = gm.getPieces();
    player.isUnhurtable = true; // (not caught while we watch)
    for (let k = 0; k < 2000; k++) gm.stepPieces();
    expect(first).toBe(TRAP_ACTORS.realChasers);
    expect(chasers().length).toBe(TRAP_ACTORS.realChasers);
    expect(chasers().every(piece => !piece.isActor)).toBe(true);
  });

  // (Jamie, 2026-12-10: the Lab trap is set dressing) the recruits and the Agents past the three real ones are actors:
  // they fight each other, the real Agents go only for the player and teammate, and the actors never touch either
  it('the Lab escape: recruits and extra Agents are actors, fighting only each other', () => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm: any = new GameManager({ level: LEVELS.labTrap, settingsManager, recruits: ['mermaid', 'punk'] } as any);
    gm.initGame();
    for (let k = 0; k < 5000 && !gm.getPieces().some(piece => piece.isChaser); k++) gm.stepPieces();
    for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces();
    const [player, teammate] = gm.getPieces();
    player.isUnhurtable = true;
    teammate.isUnhurtable = true;
    expect(gm.followers.length).toBe(2);
    expect(gm.followers.every(piece => piece.isActor && piece.isUnhurtable)).toBe(true);
    for (let k = 0; k < 300; k++) gm.stepPieces(); // (33 s: the actors' Agents come)
    const living = (isActor: boolean) => gm.getLivingChasers(isActor);
    expect(living(false).length).toBe(TRAP_ACTORS.realChasers);
    expect(living(true).length).toBeGreaterThan(0);
    expect(living(true).length).toBeLessThanOrEqual(gm.followers.length);
    living(true).forEach(agent => {
      expect(agent.dealsContactDmg).toBe(false);
      const enemies = gm.gameBoardPiecesManager.getOtherTeamsPieces(agent.pieceIndex);
      expect(enemies.length).toBeGreaterThan(0);
      expect(enemies.every(piece => piece.isActor)).toBe(true);
    });
    living(false).forEach(agent => {
      const enemies = gm.gameBoardPiecesManager.getOtherTeamsPieces(agent.pieceIndex);
      expect(enemies.some(piece => piece == player)).toBe(true);
      expect(enemies.some(piece => piece.isActor)).toBe(false);
    });
  });

  it('7/18. Recommended powers for the fight ahead: the first Peninsula, the Subway, the Rooftop, the Aquarium; none else', () => {
    const at = id => CAMPAIGN_SECTIONS.findIndex(({ levelId }) => levelId == id);
    expect(getRecommendedPowers(0)).toEqual(['Bubble', 'Lightning', 'Fire']);
    expect(getRecommendedPowers(at('mapSubway'))).toEqual(['Lightning', 'Fire', 'Glass']);
    expect(getRecommendedPowers(at('mapRooftop'))).toEqual(['Bubble', 'Lightning', 'Fire']);
    expect(getRecommendedPowers(at('mapAquarium'))).toEqual(['Bubble', 'Lightning', 'Fire']);
    expect(getRecommendedPowers(at('mapLab'))).toEqual([]);
  });
});
