import { describe, expect, it } from 'vitest';
import { LEVELS, TRAINING_PHASE, getSparringLevelId, getVisitLevelId } from './Levels/levels';
import { GameManager } from './GameManager';
import { SettingsManager } from './SettingsManager';
import { findPath } from './GameBoard/findPath';
import { storage } from 'Utils/storage';

// mobile playtest 7 (Jamie, 2026-12-07)
const makeGame = (level, options: any = {}) => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
  settingsManager.setIsTeammate(true);
  settingsManager.setTeammateAvatar('girl');
  const gm: any = new GameManager({ level, settingsManager, ...options });
  gm.initGame();
  return gm;
};

describe('mobile playtest 7', () => {
  it('M101: the "Do Training" sign tapped starts the training, wherever the player stands; "Back to map" is not chosen', () => {
    storage.clear();
    const gm = makeGame(LEVELS[getVisitLevelId('rooftop')], { terminated: ['black_female'] });
    for (let k = 0; k < 4000 && gm.cutscene; k++) gm.stepPieces();
    expect(gm.getActivePhases()).toContain(TRAINING_PHASE);
    expect(gm.getIsPlayerNear(gm.level.training.spot)).toBe(false);
    gm.isTrainingChosen = false;
    gm.isTrainingSignChosen = true;
    expect(gm.getIsAtGoal()).toBe(true);
    expect(gm.isTrainingChosen).toBe(true);
    expect(gm.isExitChosen).toBeFalsy();
    expect(gm.trainingLevelId).toBe(getSparringLevelId('rooftop'));
  });

  it('M104: a tile\'s neighbours are kept, handed out as copies, and worked out again when the walkable tiles change', () => {
    const gm = makeGame(LEVELS.rapidTransit);
    const board = gm.gameBoardManager;
    const tile = board.walkableTiles[Math.floor(board.walkableTiles.length / 2)];
    const first = board.getAdjacentTileIndices(tile);
    expect(first).toEqual(board.getNeighborTiles(tile).filter(board.getIsInBounds));
    first[0].i += 100;
    expect(board.getAdjacentTileIndices(tile)).toEqual(board.getNeighborTiles(tile).filter(board.getIsInBounds));
    board.setWalkableTiles(board.walkableTiles.filter(({ i, j }) => !(i == tile.i && j == tile.j - 1) && !(i == tile.i && j == tile.j + 1)));
    expect(board.getAdjacentTileIndices(tile)).toEqual(board.getNeighborTiles(tile).filter(board.getIsInBounds));
  });

  it('M104: the path search finds the same shortest paths with number keys, negative columns too', () => {
    const getAdjacentTiles = ({ i, j }) => [{ i: i + 1, j }, { i: i - 1, j }, { i, j: j + 1 }, { i, j: j - 1 }].filter(t => Math.abs(t.i) <= 5 && Math.abs(t.j) <= 5);
    const getLocation = ({ i, j }) => ({ x: i * 10, y: j * 10 });
    const path = findPath({ start: { i: -3, j: -4 }, goal: { i: 2, j: 3 }, getAdjacentTiles, getLocation });
    expect(path.length).toBe(5 + 7);
    expect(path[path.length - 1]).toEqual({ i: 2, j: 3 });
    const walled = findPath({ start: { i: -3, j: 0 }, goal: { i: 3, j: 0 }, getAdjacentTiles, getLocation, getIsBlocked: ({ i, j }) => i == 0 && j != 5 });
    expect(walled.some(({ i, j }) => i == 0 && j == 5)).toBe(true);
  });
});
