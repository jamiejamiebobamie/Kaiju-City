import { describe, expect, it } from 'vitest';
import { LEVELS, updateMapWalkSites } from './Levels/levels';
import { getTileCenter } from './GameBoard/hexGrid';
import { GameManager, HAZMAT_RECRUIT } from './GameManager';
import { SettingsManager } from './SettingsManager';
import { WORMHOLE_USED_MS } from './GameBoard/GameBoardManager';
import { OBJECTIVES } from './Objectives';

// playtest 18 (Jamie, 2026-11-11)
const makeGame = (level, options: any = {}) => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
  settingsManager.setIsTeammate(true);
  const gm: any = new GameManager({ level, settingsManager, ...options });
  gm.initGame();
  return gm;
};
const key = tile => `${tile.i} ${tile.j}`;

describe('playtest 18', () => {
  it('E2: the Hazmat Worker has Aegis, Heal and Dispel, no attack', () => {
    expect(HAZMAT_RECRUIT.abilities).toEqual(['metal', 'love', 'bubble']);
  });

  it('E1: Punk Guy teleports twice as often in his fight, not in his training', () => {
    const gm = makeGame(LEVELS.rapidTransit);
    const teleport = gm.rivalPiece.abilities.find(ability => ability.gameBoardPieceAbilityData.element == 'glass');
    expect(teleport.cooldownScale).toBe(1); // (8 s in playtest 18; 16 s again since playtest 46: he used it too much)
    expect((LEVELS['training-rapidTransit'] || Object.values(LEVELS).find(level => level.isTraining && level.rival.avatar == 'punk')).rival.cooldownScales).toBeUndefined();
  });

  it('E9: a used portal goes in half the time', () => {
    expect(WORMHOLE_USED_MS).toBe(1250);
  });

  it('A10: "Defeat the Agents"', () => {
    expect(OBJECTIVES.agents).toBe('Defeat the Agents');
  });

  it('B2: recruits walking with the team start on tiles of their own, not the player\'s', () => {
    const gm = makeGame(LEVELS.labIntro, { autoRecruits: ['punk', 'hazmat'], recruits: ['punk', 'hazmat'] });
    const player = gm.gameBoardPiecesManager.getPlayerPiece();
    gm.followers.forEach(piece => expect(key(piece.getTileIndex())).not.toBe(key(player.getTileIndex())));
  });

  it('C3: back in the walking Lab, the Agent doesn\'t greet the team again', () => {
    const first = makeGame(LEVELS.labIntro);
    const again = makeGame(LEVELS.labIntro, { isRevisit: true });
    [first, again].forEach(gm => { gm.talks = []; gm.addSceneTalks(); });
    expect(first.talks.length).toBeGreaterThan(0);
    expect(again.talks.length).toBeLessThan(first.talks.length);
  });

  it('B7: a map walk never starts by a site, even one won before (the Transit Station after the Rooftop)', () => {
    updateMapWalkSites(['rapidTransit', 'rooftop']);
    ['mapRooftop', 'mapAquarium'].forEach(id => {
      const gm = makeGame(LEVELS[id]);
      const player = gm.gameBoardPiecesManager.getPlayerPiece();
      const { x, y } = getTileCenter(LEVELS[id].grid, player.getTileIndex());
      const { rowStep, scale } = LEVELS[id].grid;
      LEVELS[id].sites.forEach(({ spot }) => expect(Math.hypot(x - spot.x, y - spot.y)).toBeGreaterThan(2.5 * rowStep * scale));
    });
    updateMapWalkSites([]);
  });

  it('A11: a new objective waits till a scene is over, even one in mid-fight', () => {
    const gm = makeGame(LEVELS.rapidTransit);
    for (let k = 0; k < 4000 && gm.cutscene; k++) gm.stepPieces();
    gm.stepPieces();
    const before = gm.objectiveCount;
    gm.startCutscene([{ shot: { isWide: true }, ms: 1000 }], { isMidFight: true });
    gm.getCurrentObjective = () => ({ text: 'Something new' });
    gm.updateObjective();
    expect(gm.objectiveCount).toBe(before);
    gm.cutscene = undefined;
    gm.updateObjective();
    expect(gm.objectiveCount).toBe(before + 1);
  });

  it('E6: a resting stairway ends the Mermaid’s path there; she never walks to the other floor through the floor', () => {
    const gm = makeGame(LEVELS.aquarium);
    for (let k = 0; k < 4000 && gm.cutscene; k++) gm.stepPieces();
    const rival = gm.rivalPiece;
    const [from, to] = LEVELS.aquarium.tileLinks[0];
    const beyond = gm.gameBoardManager.getAdjacentTileIndices(to)[0];
    rival.initCharLocation(true, from);
    rival.accTime = 1000;
    rival.linkRests = { [key(from)]: 99999 };
    rival.moveToTiles = [to, beyond];
    rival.getNextDestination();
    expect(key(rival.getTileIndex())).toBe(key(from));
    expect(rival.moveToTiles).toEqual([]);
  });

  it('F1: the player down, they play on as the teammate, then the recruits in the order they came, the Hazmat Worker among them', () => {
    const gm = makeGame(LEVELS.peninsula, { isTakeOverOnDeath: true, autoRecruits: ['hazmat', 'punk'], recruits: ['hazmat', 'punk'] });
    for (let k = 0; k < 4000 && gm.cutscene; k++) gm.stepPieces();
    const order = gm.getTakeOverOrder().map(({ avatar, isRecruit }) => isRecruit ? avatar : 'team');
    expect(order).toEqual(['team', 'team', 'hazmat', 'punk']); // he can be played as now (playtest 25)
    const [player, teammate] = gm.getPieces();
    player.isDead = true;
    player.getIsDead = () => true;
    gm.updateTakeOver();
    expect(gm.getControlledPiece()).toBe(player); // the camera holds on the death first
    expect(gm.getUiState().isTakeOverWaiting).toBe(true); // (touch: no stick through it)
    expect(gm.getUiState().takeOverCount).toBe(0);
    // its notice 1.5 s before the camera moves, the player not yet the teammate (Jamie, 2026-12-16)
    gm.takeOverAtMs = Date.now() + 1000;
    gm.updateTakeOver();
    expect(gm.getControlledPiece()).toBe(player);
    expect(gm.getUiState().takeOverCount).toBe(1);
    gm.takeOverAtMs = 0;
    gm.updateTakeOver();
    expect(gm.getControlledPiece()).toBe(teammate);
    expect(gm.getUiState().takeOverCount).toBe(1); // (once: not again as the camera moves)
    expect(gm.getUiState().isTakeOverWaiting).toBe(true); // (the close-up on them: still no stick)
    gm.cutscene = undefined;
    expect(gm.getUiState().isTakeOverWaiting).toBe(false);
    expect(teammate.isNpc).toBe(false);
    // (whose it is goes with its words, for its color: Jamie, 2026-12-16)
    expect(gm.getUiState().takeOverAvatar).toBe(teammate.avatar);
  });

  it('F2: the recruits who died in a fight are listed as fallen', () => {
    const gm = makeGame(LEVELS.peninsula, { autoRecruits: ['punk'], recruits: ['punk'] });
    for (let k = 0; k < 4000 && gm.cutscene; k++) gm.stepPieces();
    expect(gm.getFallenRecruits()).toEqual([]);
    const recruit = gm.getPieces().find(piece => piece.isRecruit);
    recruit.getIsDead = () => true;
    expect(gm.getFallenRecruits()).toEqual(['punk']);
  });

  it('E8: the talking Agent drops from the catwalk after his clones, and never goes back up through the portal', () => {
    const gm = makeGame(LEVELS.lab);
    for (let k = 0; k < 6000 && gm.cutscene; k++) gm.stepPieces();
    gm.getPieces().filter(piece => piece.getTeamIndex() == 0).forEach(piece => { piece.decrementHealth = () => {}; });
    let hasDropped = false;
    let downSince = 0;
    for (let k = 0; k < 900 && gm.getGameResult() === null && !(downSince && k - downSince > 250); k++) {
      gm.stepPieces();
      const agent = gm.catwalkAgent;
      if (!agent.isHeldOnCatwalk && agent.isOnTiles && !agent.isDead) {
        hasDropped = true;
        downSince = downSince || k;
        expect(gm.getIsOnCatwalk(agent.getTileIndex())).toBe(false);
      }
    }
    expect(hasDropped).toBe(true);
  }, 30000);

  it('B1: the Street Agent is drawn behind the team', () => {
    const gm = makeGame(LEVELS.street);
    const [agent] = gm.extras;
    expect(agent.zIndexOffset).toBeLessThan(0);
  });
});
