import { describe, expect, it, vi } from 'vitest';
import { LEVELS } from './Levels/levels';
import { GameManager } from './GameManager';
import { SettingsManager } from './SettingsManager';

const device = { isTouch: true };
vi.mock('Utils/device', async original => ({ ...(await original<any>()), getIsTouchLayout: () => device.isTouch }));

const makeGame = level => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
  settingsManager.setIsTeammate(true);
  const gm: any = new GameManager({ level, settingsManager } as any);
  gm.initGame();
  return gm;
};
const keyOf = ({ i, j }) => i * 65536 + j;
// every tile in 'tiles' under the HUD but 'kept'
const coverAllBut = (gm, tiles, kept) => gm.setHudCoverKeys(new Set(tiles.filter(tile => keyOf(tile) != keyOf(kept)).map(keyOf)));

/*
  NPCs keep out from under the touch HUD in every touch fight (U8; live-site playtest 9). The 2026-12-15 playthrough
  (Jamie): Spike still went to the bottom corners in his recruit and training fights. Four ways round the check, closed:
  his Teleport off a platform the train traps him on, his runs about a platform the train cuts him off on, a rival's
  roam (Summer's), and a safe spot picked with no enemy left.
*/
describe('nobody goes under the touch HUD (2026-12-15 playthrough)', () => {
  it("Spike, trapped by a train: his Teleport lands on a clear platform's tile that isn't under the HUD", () => {
    const gm = makeGame(LEVELS.rapidTransit);
    const rival = gm.rivalPiece;
    const player = gm.gameBoardPiecesManager.getPlayerPiece();
    const team = gm.gameBoardPiecesManager.getTeamPieces(gm.gameBoardPiecesManager.getPlayerTeamIndex());
    team.forEach(piece => piece.initCharLocation(true, rival.getTileIndex()));
    // a train in: the tracks closed, the platforms apart
    gm.activePhases.add('train');
    gm.closeTracks();
    team.forEach(piece => piece.initCharLocation(true, rival.getTileIndex()));
    const region = gm.getTeleportRegion(player.getTileIndex());
    const clear = gm.gameBoardManager.walkableTiles.filter(tile => gm.getTeleportRegion(tile) != region);
    expect(clear.length).toBeGreaterThan(1);
    const kept = clear[Math.floor(clear.length / 2)];
    coverAllBut(gm, clear, kept);
    gm.cutscene = undefined; // (past the fight's opening)
    rival.abilities.forEach(ability => { ability.accTime = 0; ability.lockedUntil = 0; });
    gm.updateTrappedRival();
    expect(rival.teleportTarget).toEqual(kept);
  });

  it('Spike, cut off by a train: his runs about his platform end on tiles not under the HUD', () => {
    const gm = makeGame(LEVELS.rapidTransit);
    const rival = gm.rivalPiece;
    gm.getIsApartByTrain = () => true;
    const reachable = gm.gameBoardManager.getReachableTiles(rival.getTileIndex());
    const here = gm.gameBoardManager.getCharXAndYFromTileIndex(rival.getTileIndex());
    const far = reachable.filter(tile => {
      const spot = gm.gameBoardManager.getCharXAndYFromTileIndex(tile);
      return Math.hypot(spot.x - here.x, spot.y - here.y) > 3 * gm.getGhostRowPx() && !gm.gameBoardManager.getLinkedTile(tile);
    });
    expect(far.length).toBeGreaterThan(1);
    const kept = far[0];
    coverAllBut(gm, reachable, kept);
    for (let k = 0; k < 10; k++) {
      rival.walkToTile = undefined;
      gm.nextApartRunAt = 0;
      gm.updateApartRival();
      expect(rival.walkToTile).toEqual(kept);
    }
  });

  it("a roaming rival (Summer) picks spots not under the HUD", () => {
    const gm = makeGame(LEVELS.aquarium);
    const rival = gm.rivalPiece;
    rival.walkToTile = undefined;
    gm.cutscene = undefined;
    const walkable = gm.gameBoardManager.walkableTiles;
    gm.setHudCoverKeys(new Set(walkable.filter((_, index) => index % 2 == 0).map(keyOf)));
    for (let k = 0; k < 30; k++) {
      rival.walkToTile = undefined;
      gm.nextRoamAt = 0;
      gm.accTime = 1e6 + k;
      gm.updateRoamingRival();
      if (rival.walkToTile) expect(gm.getIsHudCornerTile(rival.walkToTile)).toBe(false);
    }
  });

  it('a safe spot with no enemy left is never under the HUD', () => {
    const gm = makeGame(LEVELS.rapidTransit);
    const rival = gm.rivalPiece;
    gm.getPieces().filter(piece => piece.getTeamIndex() != rival.getTeamIndex()).forEach(piece => piece.setIsDead(true));
    const walkable = gm.gameBoardManager.walkableTiles;
    const kept = walkable[3];
    coverAllBut(gm, walkable, kept);
    for (let k = 0; k < 10; k++) expect(gm.gameBoardManager.getSafeTileIndex(rival.pieceIndex, true)).toEqual(kept);
  });
});
