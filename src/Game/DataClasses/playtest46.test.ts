import { describe, expect, it } from 'vitest';
import { getSparringLevelId, LEVELS, SPARRING } from './Levels/levels';
import { GameManager } from './GameManager';
import { SettingsManager } from './SettingsManager';

// playtest 46 (Jamie, 2026-12-01)
const makeGame = (level, options: any = {}, elements = ['Fire', 'Ice', 'Metal']) => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(elements);
  settingsManager.setIsTeammate(true);
  const gm: any = new GameManager({ level, settingsManager, ...options });
  gm.initGame();
  return gm;
};
const kill = piece => {
  piece.isDead = true;
  piece.getIsDead = () => true;
};
const elementsOf = piece => piece.abilities.map(ability => ability.gameBoardPieceAbilityData.element);

describe('playtest 46', () => {
  it('Punk Guy teleports half as often as he did in his fight: 16 s, not 8', () => {
    const gm = makeGame(LEVELS.rapidTransit);
    const teleport = gm.rivalPiece.abilities.find(ability => ability.gameBoardPieceAbilityData.element == 'glass');
    expect(teleport.cooldownScale).toBe(1);
  });

  it('the Hazmat Worker, last one standing, keeps the fight going with take-over on, and is played with Wildfire as a fourth power', () => {
    const gm = makeGame(LEVELS.peninsula, { isTakeOverOnDeath: true, autoRecruits: ['hazmat'], recruits: ['hazmat'] });
    for (let k = 0; k < 4000 && gm.cutscene; k++) gm.stepPieces();
    const [player, teammate] = gm.getPieces();
    const hazmat = gm.getPieces().find(piece => piece.avatar == 'hazmat');
    expect(elementsOf(hazmat)).toEqual(['metal', 'love', 'bubble']);
    kill(player);
    kill(teammate);
    expect(gm.gameBoardPiecesManager.getIsPlayerTeamDead()).toBe(false);
    gm.takeOverAtMs = 0;
    gm.updateTakeOver();
    expect(gm.getControlledPiece()).toBe(hazmat);
    expect(elementsOf(hazmat)).toEqual(['metal', 'love', 'bubble', 'fire']);
  });

  it('without take-over, the Hazmat Worker alone is still a lost fight (playtest 23)', () => {
    const gm = makeGame(LEVELS.peninsula, { isTakeOverOnDeath: false, autoRecruits: ['hazmat'], recruits: ['hazmat'] });
    for (let k = 0; k < 4000 && gm.cutscene; k++) gm.stepPieces();
    const [player, teammate] = gm.getPieces();
    kill(player);
    kill(teammate);
    expect(gm.gameBoardPiecesManager.getIsPlayerTeamDead()).toBe(true);
  });

  it('a teammate training battle keeps the temporary health brought into it (SPARRING.isPointsKept)', () => {
    expect(SPARRING.isPointsKept).toBe(true);
    const gm = makeGame(LEVELS[getSparringLevelId('rooftop')], { trainingPoints: { player: 3, teammate: 2 } });
    gm.getTrainingPieces().forEach(([piece]) => { piece.maxLives = piece.trainingBase; }); // every point lost in the fight
    expect(gm.getTrainingPoints()).toEqual({ player: 3, teammate: 2 });
  });

  it('drawing order: a lower odd column in a row is drawn over the even columns of that row, under the next row', () => {
    const gm = makeGame(LEVELS.peninsula);
    const order = gm.gameBoardManager.getFlattenedArrayIndex;
    // (the odd columns sit half a row lower)
    expect(order({ i: 3, j: 5 })).toBeGreaterThan(order({ i: 4, j: 5 }));
    expect(order({ i: 3, j: 5 })).toBeGreaterThan(order({ i: 10, j: 5 }));
    expect(order({ i: 3, j: 5 })).toBeLessThan(order({ i: 0, j: 6 }));
    expect(order({ i: 2, j: 5 })).toBeLessThan(order({ i: 4, j: 5 }));
    // each row keeps its range
    const columns = gm.gameBoardManager.numTileColumns;
    expect(order({ i: 0, j: 5 })).toBe(columns * 5);
    expect(order({ i: columns - 1, j: 5 })).toBeLessThan(columns * 6);
  });

  it('the Rooftop: the teammate brings Dispel even when the player has it; only without it do they guard and say their line', () => {
    const withDispel = makeGame(LEVELS.rooftop, {}, ['Bubble', 'Fire', 'Ice']);
    const team = withDispel.getGhostTeam();
    withDispel.setUpGhostGuardian();
    expect(elementsOf(team.teammate)).toContain('bubble');
    expect(withDispel.ghostGuardian).toBeUndefined();
    const without = makeGame(LEVELS.rooftop);
    without.setUpGhostGuardian();
    expect(elementsOf(without.getGhostTeam().teammate)).toContain('bubble');
    expect(without.ghostGuardian).toBe(without.getGhostTeam().teammate);
  });
});
