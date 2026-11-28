import { describe, expect, it } from 'vitest';
import { LEVELS } from './Levels/levels';
import { GameManager, GameResult } from './GameManager';
import { SettingsManager } from './SettingsManager';
import { placePiece } from './testHelpers';

// Jamie's open items (2026-11-07, worked 2026-11-10)
const makeGame = (level, { elements = ['Fire', 'Ice', 'Metal'], isTeammate = true, killsToWin = undefined, recruits = [] as Array<string> } = {}) => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(elements);
  settingsManager.setIsTeammate(isTeammate);
  const gm: any = new GameManager({ level, settingsManager, killsToWin, recruits, autoRecruits: recruits });
  gm.initGame();
  return gm;
};
const skip = gm => { for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces(); };

describe('open items', () => {
  it('1. a scene starting mid-portal-walk ends the walk: the player is there, visible, at its far end; teleports are called off', () => {
    const gm = makeGame(LEVELS.aquarium);
    skip(gm);
    const player = gm.getPieces()[0];
    const [[from, to]] = LEVELS.aquarium.tileLinks;
    player.initCharLocation(true, from);
    player.shouldTeleport = true;
    expect(gm.startPortalWalk(player, to)).toBe(true);
    for (let k = 0; k < 8; k++) gm.stepPieces(); // into the portal, gone
    gm.startCutscene([{ shot: { isWide: true }, ms: 100 }]);
    expect(gm.portalWalk).toBeUndefined();
    expect(player.isVisible).toBe(true);
    expect(player.isOnTiles).toBe(true);
    expect(player.isInPortal).toBe(false);
    expect(player.portalMask).toBeUndefined();
    expect(player.shouldTeleport).toBe(false);
  });

  it('2. the Subway: an NPC on the tracks as they close heads straight off them', () => {
    const gm = makeGame(LEVELS.rapidTransit);
    skip(gm);
    const board = gm.gameBoardManager;
    gm.trainSchedule.setStage('idle', 0);
    const open = new Set<string>(board.walkableTiles.map(({ i, j }) => `${i} ${j}`));
    gm.trainSchedule.setStage('warning', 0);
    const track = [...open].map(key => { const [i, j] = key.split(' ').map(Number); return { i, j }; }).find(tile => board.getIsClosedTile(tile));
    const rival = gm.rivalPiece;
    rival.initCharLocation(true, track);
    rival.isUnhurtable = true;
    gm.getPieces()[0].isUnhurtable = true;
    for (let k = 0; k < 40 && board.getIsClosedTile(rival.getTileIndex()); k++) {
      gm.accTime += 110;
      rival.movePiece({ accTime: gm.accTime });
    }
    expect(board.getIsClosedTile(rival.getTileIndex())).toBe(false);
  });

  it('3. a launched ghost near an NPC counts as danger, for its defensive powers', () => {
    const gm = makeGame(LEVELS.rooftop);
    skip(gm);
    const teammate = gm.getPieces()[1];
    expect(gm.gameBoardManager.getIsPieceInDanger(teammate.pieceIndex)).toBe(false);
    gm.ghostRing = { ghosts: [{ state: 'launched', x: teammate.charLocation.x + 10, y: teammate.charLocation.y }] };
    expect(gm.gameBoardManager.getIsPieceInDanger(teammate.pieceIndex)).toBe(true);
    gm.ghostRing = undefined;
  });

  it('4. the Rooftop without the player’s Dispel: the teammate brings it, stays with them, and says so the first time one of her Haunt ghosts is in view', () => {
    const gm = makeGame(LEVELS.rooftop);
    const teammate = gm.getPieces()[1];
    expect(teammate.isGuardian).toBe(true);
    expect(teammate.abilities.map(ability => ability.gameBoardPieceAbilityData.element)).toContain('bubble');
    // with the player's own Dispel, the teammate is as usual
    const withDispel = makeGame(LEVELS.rooftop, { elements: ['Fire', 'Bubble', 'Metal'] });
    expect(withDispel.getPieces()[1].isGuardian).toBeFalsy();
    // not before one of her Haunt ghosts is in view (playtest 25: a cast out of shot means nothing to the player)
    gm.updateGuardianLine();
    expect(gm.speech).toBeFalsy();
    for (let k = 0; k < 3000 && gm.cutscene; k += 1) gm.stepPieces(); // (the line waits for any scene on)
    const player = gm.getControlledPiece();
    const near = gm.gameBoardManager.getTilesInFlatArray().find(tile => {
      const { x, y } = gm.gameBoardManager.getCharXAndYFromTileIndex(tile.tileIndex);
      return Math.hypot(x - player.charLocation.x, y - player.charLocation.y) < 40;
    });
    near.getTileStatus = () => ({ getAppliedStatus: () => 'isGhosted' });
    near.cast = { casterIndex: gm.rivalPiece.pieceIndex };
    gm.updateGuardianLine();
    // (playtest 26: a scene of its own, as the Street's Agent: in on the teammate, up to the balloon, then the line)
    expect(gm.cutscene && gm.cutscene.isMidFight).toBe(true);
    const lines = gm.cutscene.steps.filter(step => step.speech).map(step => step.speech.text);
    expect(lines).toEqual(["Let's stick together. I'll block her ghosts."]);
    // once only
    gm.cutscene = undefined;
    gm.updateGuardianLine();
    expect(gm.cutscene).toBeUndefined();
  });

  it('5. the Mermaid’s words from the top floor sit over her head, however near the top of the scene', () => {
    const gm = makeGame(LEVELS.aquarium);
    const rival = gm.rivalPiece;
    rival.charLocation = { x: 700, y: 150 };
    const text = 'Attack the invaders, my beauties!';
    expect(gm.getSpeechOver(rival, 'x', text, { isAboveHead: true }).y).toBeLessThan(gm.getSpeechOver(rival, 'x', text).y);
  });

  it('6/8. with no teammate left to turn, the player turns: "You destroyed the city!"', () => {
    const gm = makeGame(LEVELS.finalPeninsula, { killsToWin: 30 });
    skip(gm);
    const [player, teammate] = gm.getPieces();
    teammate.setIsDead(true);
    gm.score = 30;
    expect(gm.getGameResult()).toBe(null);
    gm.stepPieces();
    expect(gm.finalTurnState).toBe('turning');
    for (let k = 0; k < 600 && gm.finalTurnState != 'destroyed'; k++) gm.stepPieces();
    expect(gm.finalTurnState).toBe('destroyed');
    expect(player.isVisible).toBe(false);
    expect(gm.playerKaiju.color).toBe(player.color);
    expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    // playtest 33: the win's camera stays on the Kaiju the player became, not on the teammate's body
    teammate.charLocation = { x: player.charLocation.x + 400, y: player.charLocation.y };
    gm.startOutcomeShot();
    expect(gm.outcomeShot.point.x).toBe(gm.playerKaiju.charLocation.x);
    gm.updateOutcomeShot();
    expect(gm.outcomeShot.point.x).toBe(gm.playerKaiju.charLocation.x);
  });

  it('7. the Lab fight: the NPCs never walk up to the catwalk through the air (playtest 18: only by the portal)', () => {
    const gm = makeGame(LEVELS.lab, { recruits: ['punk'] });
    skip(gm);
    const board = gm.gameBoardManager;
    const catwalk = board.walkableTiles.find(tile => gm.getIsOnCatwalk(tile));
    const recruit = gm.getPieces().find(piece => piece.isRecruit);
    expect(recruit).toBeDefined();
    // up there only with the player (Jamie, playtest 42: they all went up without them)
    expect(recruit.getIsAllowedTile(catwalk)).toBe(false);
    const player = gm.gameBoardPiecesManager.getPlayerPiece();
    const playerFloor = player.getTileIndex();
    placePiece(gm, player, board.walkableTiles.find(tile => gm.getIsOnCatwalk(tile) && (tile.i != catwalk.i || tile.j != catwalk.j)));
    expect(recruit.getIsAllowedTile(catwalk)).toBe(true); // (isCatwalkOpenToTeam)
    placePiece(gm, player, playerFloor);
    // a path planned through the portal, which then shuts: they stop, not glide up to the catwalk
    const floor = recruit.getTileIndex();
    recruit.moveToTiles = [catwalk];
    recruit.getNextDestination();
    expect(recruit.getTileIndex()).toEqual(floor);
    expect(recruit.moveToTiles).toEqual([]);
  });
});
