import { describe, expect, it } from 'vitest';
import { makeGame, CENTER_TILE } from './testHelpers';

const key = ({ i, j }) => `${i} ${j}`;

// the live-site playtest (Jamie, 2026-12-13)
describe('Teleport: no hit from the tile left behind (live-site playtest, item 2)', () => {
  it('a fire on the tile the player teleported from does not hurt them once they land', () => {
    const { gm, player, kaiju, board } = makeGame({ abilities: ['Fire', 'Ice', 'Glass'] });
    kaiju.isOnTiles = false; // (out of the way: only the stubbed fire hurts)
    const from = { ...CENTER_TILE };
    // a far tile to land on
    const to = board.walkableTiles.find(tile => Math.abs(tile.i - from.i) + Math.abs(tile.j - from.j) >= 6 && board.getIsInBounds(tile));
    expect(to).toBeTruthy();
    // the Kaiju's fire burns on the tile left behind, and nothing else hurts (the level's own Kaiju come in meanwhile)
    gm.gameManagerProxy.props.getDmg = (pieceIndex, tileIndex = gm.getPieces()[pieceIndex].getTileIndex()) =>
      (pieceIndex == player.pieceIndex && key(tileIndex) == key(from) ? 1 : 0);
    const lives = player.getLives();
    player.moveToTiles = [to];
    player.shouldTeleport = true;
    player.teleportPiece();
    // the walk in, across and out, then a while of play
    for (let k = 0; k < 400; k += 1) {
      gm.stepPieces();
      gm.stepTiles();
    }
    expect(gm.portalWalk).toBeUndefined(); // (through, and out the far end: it may step a tile on past 'to')
    expect(key(player.getTileIndex())).not.toBe(key(from));
    expect(player.getLives()).toBe(lives);
  });
});

describe('The final battle opening keeps its first powers (live-site playtest, item 4)', () => {
  it('clearing the field for a scene leaves nothing scheduled to clear it again once the fight resumes', () => {
    const { gm } = makeGame();
    const before = Object.keys(gm.timeoutHandler.timeouts).length;
    gm.clearFieldForScene();
    expect(Object.keys(gm.timeoutHandler.timeouts).length).toBe(before);
  });
});

describe('The Lab trap: its objective after the chase\'s words (live-site playtest, item 8)', () => {
  it('no "Escape the Lab" over the Agent\'s shout or the team\'s lines; it comes once they are said', async () => {
    const { LEVELS } = await import('./Levels/levels');
    const { GameManager } = await import('./GameManager');
    const { SettingsManager } = await import('./SettingsManager');
    const { OBJECTIVES } = await import('./Objectives');
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm: any = new GameManager({ level: LEVELS.labTrap, settingsManager } as any);
    gm.initGame();
    while (gm.cutscene) gm.stepPieces();
    let wasShownOverWords = false;
    let isShownAfter = false;
    for (let k = 0; k < 2000 && !isShownAfter; k++) {
      gm.stepPieces();
      const objective = gm.getCurrentObjective();
      const isWords = !!gm.speech; // (a balloon up: the Agent's shout, or a line in the team's scene)
      if (objective && objective.text == OBJECTIVES.escape) {
        if (isWords) wasShownOverWords = true;
        else isShownAfter = true;
      }
    }
    expect(wasShownOverWords).toBe(false);
    expect(isShownAfter).toBe(true);
  });
});
