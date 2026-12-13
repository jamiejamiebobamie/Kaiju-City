import { afterEach, describe, expect, it } from 'vitest';
import { LEVELS, PENINSULA } from './Levels/levels';
import { GameManager, GameResult, getFinalTurnSpots } from './GameManager';
import { SettingsManager } from './SettingsManager';
import { GIANT_KAIJU } from './GiantKaiju';
import { CAMPAIGN_SECTIONS } from './Campaign';
import { saveRecruitChoice } from './Unlocks';
import { storage } from 'Utils/storage';
import { placePiece } from './testHelpers';

const saved = { ...GIANT_KAIJU };
afterEach(() => Object.assign(GIANT_KAIJU, saved));

const makeFinal = () => {
  const settingsManager = new SettingsManager();
  settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
  settingsManager.setIsTeammate(true);
  const gm = new GameManager({ level: LEVELS.finalBattle, settingsManager });
  gm.initGame();
  while (gm.cutscene) gm.stepPieces();
  return gm;
};
const getTeam = gm => gm.gameBoardPiecesManager.getTeamPieces(gm.gameBoardPiecesManager.getPlayerTeamIndex());
// a power of the team's, on a tile under the weak spot
const hitWeakSpot = gm => {
  const [tile] = gm.getTilesInBox(gm.giant.getPartBox());
  const fire = gm.settingsManager.getAbilityAndTileStatusData().isOnFire;
  tile.updateTileStatus({ updateKey: gm.accTime, tileStatus: fire, currCount: 5, dirs: [], teamIndex: gm.gameBoardPiecesManager.getPlayerTeamIndex(), targetIndex: -1 });
  gm.accTime += GIANT_KAIJU.hitEveryMs + 10;
  gm.updateFinalBattle();
};

describe('the last fight: the teammate turns', () => {
  const makeLast = (args = {}) => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm = new GameManager({ level: LEVELS.finalPeninsula, settingsManager, killsToWin: 30, ...args } as any);
    gm.initGame();
    while (gm.cutscene) gm.stepPieces();
    return gm;
  };

  it('is the last section when the giant is off: straight from the Lab, no radio call and no Kaiju (playtest 48)', () => {
    const last = CAMPAIGN_SECTIONS[CAMPAIGN_SECTIONS.length - 1];
    if (GIANT_KAIJU.isFinalBattle) return;
    expect(last.levelId).toBe('finalPeninsula');
    expect(last.radio).toBeUndefined();
    expect(last.kills).toBeUndefined();
    expect(LEVELS.finalPeninsula.kaijuEntry).toBeUndefined();
  });

  it('the team talks in the panel about the Agent gone, the teammate turns, and the player says "Forgive me, <name>." (playtest 48)', () => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm = new GameManager({ level: LEVELS.finalPeninsula, settingsManager } as any);
    gm.initGame();
    while (gm.cutscene) gm.stepPieces();
    expect(gm.getCurrentObjective()).toBe(null); // (no "Defeat Kaiju" before the turn)
    expect(gm.getGameResult()).toBe(null);
    gm.stepPieces();
    expect(gm.finalTurnState).toBe('turning');
    const said = [];
    for (let k = 0; k < 2000 && gm.cutscene; k++) {
      if (gm.speech && gm.speech.text && said[said.length - 1] != gm.speech.text) said.push(gm.speech.text);
      gm.cutscene.msLeft = 0;
      gm.isCutsceneLineWaiting = false;
      gm.stepPieces();
    }
    expect(said[0]).toMatch(/Agent and his clones are gone/);
    expect(said.indexOf(said.find(text => /the last of them/i.test(text)))).toBeGreaterThan(0);
    expect(said).toContain(`Forgive me, ${gm.getTeammateName()}.`);
    expect(gm.finalTurnState).toBe('fighting');
  });

  // (Jamie, 2026-12-13) the ten-power controls, after the turn's words and before the player has their Kaiju
  it('where the game shows it, the turn holds on the ten-power controls card before the fight', () => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm = new GameManager({ level: LEVELS.finalPeninsula, settingsManager } as any);
    gm.isControlsCardShown = true;
    gm.initGame();
    while (gm.cutscene) gm.stepPieces();
    gm.stepPieces();
    for (let k = 0; k < 2000 && gm.cutscene && !gm.controlsCard; k++) {
      gm.cutscene.msLeft = 0;
      gm.isCutsceneLineWaiting = false;
      gm.stepPieces();
    }
    expect(gm.controlsCard).toBe('10');
    expect(gm.getControlledPiece().isPlayerKaiju).toBe(true);
    expect(gm.finalTurnState).toBe('turning');
    for (let k = 0; k < 50; k++) gm.stepPieces();
    expect(gm.finalTurnState).toBe('turning'); // held
    gm.closeControlsCard();
    for (let k = 0; k < 10 && gm.cutscene; k++) gm.stepPieces();
    expect(gm.finalTurnState).toBe('fighting');
  });

  it('its Kaiju beaten, the teammate turns into a Kaiju with every power and 20 health (Jamie, 2026-12-10); beating it wins', () => {
    const gm = makeLast();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    gm.score = 30;
    expect(gm.getGameResult()).toBe(null);
    gm.stepPieces();
    expect(gm.finalTurnState).toBe('turning');
    for (let k = 0; k < 600 && gm.finalTurnState != 'fighting'; k += 1) gm.stepPieces();
    expect(teammate.isVisible).toBe(false);
    const kaiju = gm.teammateKaiju as any;
    expect(kaiju.avatar).toBe('kaiju');
    expect(kaiju.maxLives).toBe(20);
    expect(kaiju.abilities.length).toBeGreaterThanOrEqual(10);
    expect(kaiju.getTeamIndex()).not.toBe(player.getTeamIndex());
    expect(gm.getGameResult()).toBe(null);
    gm.accTime += 5000;
    kaiju.decrementHealth(gm.accTime, kaiju.maxLives);
    expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
  });

  // (Jamie, 2026-12-10: breathing room) 3 s of half-speed slow motion to start the fight, no enemy powers in it
  it('the fight opens in half-speed slow motion for 3 s, the teammate’s Kaiju casting nothing until it ends', () => {
    const gm = makeLast();
    gm.score = 30;
    gm.stepPieces();
    for (let k = 0; k < 600 && gm.finalTurnState != 'fighting'; k += 1) gm.stepPieces();
    for (let k = 0; k < 600 && gm.cutscene; k += 1) gm.stepPieces();
    const kaiju = gm.teammateKaiju as any;
    const baseScale = gm.gameBoardManager.moveSpeedScale / 0.5;
    expect(gm.isChaseSlowed).toBe(true);
    expect(gm.chaseSlowFactor).toBe(0.5);
    expect(gm.getIsPowersOff(kaiju)).toBe(true);
    expect(gm.getIsPowersOff(gm.playerKaiju)).toBe(false);
    const startAt = gm.accTime;
    const mine = gm.playerKaiju as any;
    placePiece(gm, kaiju, gm.gameBoardManager.getAdjacentTileIndices(mine.getTileIndex())[0]); // (in reach of every power)
    while (gm.accTime - startAt < 2900) {
      gm.stepPieces();
      expect(kaiju.lastCastAt).toBeUndefined();
    }
    for (let k = 0; k < 5; k += 1) gm.stepPieces();
    expect(gm.isChaseSlowed).toBe(false);
    expect(gm.gameBoardManager.moveSpeedScale).toBeCloseTo(baseScale);
    expect(gm.getIsPowersOff(kaiju)).toBe(false);
  });

  it('the player’s Kaiju downed by the teammate’s loses, though the 30 were beaten', () => {
    const gm = makeLast();
    gm.score = 30;
    gm.stepPieces();
    for (let k = 0; k < 600 && gm.finalTurnState != 'fighting'; k += 1) gm.stepPieces();
    gm.accTime += 5000;
    const mine = gm.playerKaiju as any;
    mine.lastDmgAccTime = 0;
    mine.decrementHealth(gm.accTime, mine.lives + mine.livesModifier);
    expect(gm.getGameResult()).toBe(GameResult.PlayerLost);
  });

  // (Jamie, 2026-11-24) the player turns too, mind intact: their Kaiju, played; their 3 powers on 1 to 3, the rest on 4 to 0
  it('the player turns too: a Kaiju on their side, half the teammate’s health (10), their powers first, every power on 1 to 0', () => {
    const gm = makeLast();
    const [player] = gm.gameBoardPiecesManager.getTeamPieces(0);
    const chosen = player.abilities.map(ability => ability.gameBoardPieceAbilityData.element);
    gm.score = 30;
    gm.stepPieces();
    for (let k = 0; k < 600 && gm.finalTurnState != 'fighting'; k += 1) gm.stepPieces();
    const mine = gm.playerKaiju as any;
    expect(mine.avatar).toBe('kaiju');
    expect(mine.getTeamIndex()).toBe(player.getTeamIndex());
    expect(mine.maxLives).toBe(10);
    expect(gm.teammateKaiju.maxLives).toBe(20);
    expect(gm.getControlledPiece()).toBe(mine);
    expect(mine.isNpc).toBe(false);
    expect(player.isVisible).toBe(false);
    const elements = mine.abilities.map(ability => ability.gameBoardPieceAbilityData.element);
    expect(elements.slice(0, 3)).toEqual(chosen);
    expect(elements.length).toBe(Math.min(10, gm.getFinalTurnElements().length));
    expect(new Set(elements).size).toBe(elements.length);
    // the player's HUD: the Kaiju's health and powers, under their own face
    const [hud] = gm.gameBoardPiecesManager.getPlayerTeamUiState();
    expect(hud.gender).toBe(player.avatar);
    expect(hud.abilities.length).toBe(elements.length);
    // the number row past 3 casts the Kaiju's other powers (5: the fifth). 0 is the tenth
    expect(elements.length).toBe(10);
    mine.isUnhurtable = true;
    gm.stepPieces(); // (the cutscene's last step done: powers are off in a cutscene)
    expect(gm.cutscene).toBeFalsy();
    gm.accTime += 60000;
    gm.getPlayerInputHandler().usePlayerAbility('Digit5', gm.accTime);
    expect(mine.abilities[4].accTime).toBe(gm.accTime);
    expect(gm.getPlayerInputHandler().getAbilityKeyInputMapping(9)).toBe('Digit0');
  });

  it('the player’s Kaiju is the player’s own kind of piece, and the arrow keys walk it (playtest 38: it stood still)', () => {
    const gm = makeLast();
    gm.score = 30;
    gm.stepPieces();
    for (let k = 0; k < 600 && gm.finalTurnState != 'fighting'; k += 1) gm.stepPieces();
    while (gm.cutscene) gm.stepPieces();
    const mine = gm.playerKaiju as any;
    expect(mine.constructor.name).toBe('GameBoardPieceBase');
    mine.isUnhurtable = true;
    // (out in the open, far from the teammate's Kaiju: it sometimes stood on the same tile, or charmed it and walked it
    // back, and the test failed about one run in fifteen, 2026-12-04)
    const other = (gm as any).teammateKaiju.getTileIndex();
    const walkable = gm.gameBoardManager.walkableTiles as any[];
    const isWalkable = (i, j) => walkable.some(t => t.i == i && t.j == j);
    const open = walkable.find(t => Math.abs(t.i - other.i) + Math.abs(t.j - other.j) > 12 && [-2, -1, 1, 2].every(d => isWalkable(t.i + d, t.j) && isWalkable(t.i, t.j + d)));
    placePiece(gm, mine, open);
    const from = { ...mine.getTileIndex() };
    const input = gm.getPlayerInputHandler() as any;
    input.addKey('ArrowLeft');
    let hasWalked = false;
    for (let k = 0; k < 60; k += 1) {
      gm.stepPieces();
      const at = mine.getTileIndex();
      if (at.i != from.i || at.j != from.j) hasWalked = true;
    }
    input.removeKey('ArrowLeft');
    expect(hasWalked).toBe(true);
  });

  it('the teammate’s Kaiju goes for the player’s Kaiju, not the player’s hidden body (playtest 42: it stood still)', () => {
    const gm: any = makeLast();
    gm.score = 30;
    gm.stepPieces();
    for (let k = 0; k < 600 && gm.finalTurnState != 'fighting'; k += 1) gm.stepPieces();
    while (gm.cutscene) gm.stepPieces();
    const kaiju = gm.teammateKaiju;
    const mine = gm.playerKaiju;
    mine.isUnhurtable = true;
    expect(gm.gameBoardManager.getClosestEnemy(kaiju.pieceIndex)).toBe(mine);
    const far = gm.gameBoardManager.walkableTiles.find(t => Math.abs(t.i - kaiju.getTileIndex().i) + Math.abs(t.j - kaiju.getTileIndex().j) > 12);
    placePiece(gm, mine, far);
    for (let k = 0; k < 300; k += 1) gm.stepPieces();
    const at = kaiju.getTileIndex();
    expect(Math.abs(at.i - far.i) + Math.abs(at.j - far.j)).toBeLessThanOrEqual(2);
  });

  it('a retry of the turned fight starts everyone where they turned (playtest 38)', () => {
    const gm = makeLast();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    gm.score = 30;
    gm.stepPieces();
    for (let k = 0; k < 600 && gm.finalTurnState != 'fighting'; k += 1) gm.stepPieces();
    const spots = getFinalTurnSpots();
    expect(spots).toBeTruthy();
    const retry = new GameManager({ level: LEVELS.finalTurnFight, settingsManager: gm.settingsManager } as any);
    retry.initGame();
    const [again, mate] = retry.gameBoardPiecesManager.getTeamPieces(0);
    expect(again.getTileIndex()).toEqual(spots.player);
    expect((retry.playerKaiju as any).getTileIndex()).toEqual(spots.player);
    expect((retry.teammateKaiju as any).getTileIndex()).toEqual(spots.teammate);
    expect(spots.player).toEqual(player.getTileIndex());
    expect(spots.teammate).toEqual(teammate.getTileIndex());
    expect(mate).toBeTruthy();
  });

  it('the recruits still standing turn with the teammate: each says a line, then a Kaiju on its side with their powers and 3 health, speed 4 (Jamie, 2026-12-10)', () => {
    const gm = makeLast({ recruits: ['punk', 'mermaid'], autoRecruits: ['punk', 'mermaid'] });
    for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces();
    const recruits = gm.getPieces().filter(piece => piece.isRecruit);
    expect(recruits.length).toBe(2);
    const powers = recruits.map(piece => piece.abilities.map(ability => ability.gameBoardPieceAbilityData.element));
    gm.score = 30;
    gm.stepPieces();
    const said = [];
    for (let k = 0; k < 3000 && gm.finalTurnState != 'fighting'; k += 1) {
      const speech = gm.cutscene && gm.cutscene.steps[gm.cutscene.index].speech;
      if (speech && typeof speech == 'object' && !said.includes(speech.text)) said.push(speech.text);
      gm.stepPieces();
    }
    expect(said.some(text => text.includes('fool'))).toBe(true); // the Punk's
    expect(said.some(text => text.includes('scales'))).toBe(true); // the Mermaid's
    const turned = gm.recruitKaiju as any[];
    expect(turned.length).toBe(2);
    turned.forEach((kaiju, index) => {
      expect(kaiju.getTeamIndex()).toBe(gm.teammateKaiju.getTeamIndex());
      expect(kaiju.maxLives).toBe(3);
      expect(kaiju.moveSpeed).toBe(4);
      expect(kaiju.abilities.map(ability => ability.gameBoardPieceAbilityData.element)).toEqual(powers[index]);
    });
    expect(gm.getFallenRecruits()).toEqual([]); // turned, not fallen
  });

  // (Jamie, mobile playtest 5, M72) out to sea, then to each other; each one turning faces south, at the camera
  it('the team turns to each other on the last of them line, and each one turning faces down', () => {
    const gm: any = makeLast({ recruits: ['punk', 'mermaid'], autoRecruits: ['punk', 'mermaid'] });
    for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces();
    gm.score = 30;
    gm.stepPieces();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    const recruits = gm.getPieces().filter(piece => piece.isRecruit);
    const seen: Record<string, any> = {};
    for (let k = 0; k < 6000 && gm.finalTurnState != 'fighting'; k++) {
      const step = gm.cutscene && gm.cutscene.steps[gm.cutscene.index];
      const text = step && step.speech && typeof step.speech == 'object' ? step.speech.text : '';
      if (/last of them/.test(text) && !seen.last) seen.last = { player: player.facingDir, teammate: teammate.facingDir };
      if (/burning/.test(text) && !seen.burning) seen.burning = { player: player.facingDir, teammate: teammate.facingDir };
      if (/destroy/.test(text) && !seen.destroy) seen.destroy = teammate.facingDir;
      if (/fool/.test(text) && !seen.punk) seen.punk = recruits.find(piece => piece.avatar == 'punk').facingDir;
      gm.stepPieces();
    }
    const toward = (from, to) => { const dx = to.charLocation.x - from.charLocation.x; return dx > 0 ? /Right/ : /Left/; };
    expect(seen.last.player).toMatch(toward(player, teammate));
    expect(seen.last.teammate).toMatch(toward(teammate, player));
    expect(seen.burning.teammate).toMatch(toward(teammate, player));
    expect(seen.destroy).toBe('down');
    expect(seen.punk).toBe('down');
    expect(gm.teammateKaiju.facingDir).toBe('down');
  });

  // (Jamie, 2026-11-24) the teammate fallen: the recruits still standing turn with the player, the city's end
  it('with the teammate fallen, the recruits say their lines and turn with the player; the city is destroyed', () => {
    const gm = makeLast({ recruits: ['punk'], autoRecruits: ['punk'] });
    for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces();
    const [, teammate] = gm.getPieces();
    teammate.setIsDead(true);
    gm.score = 30;
    gm.stepPieces();
    const said = [];
    for (let k = 0; k < 3000 && gm.finalTurnState != 'destroyed'; k += 1) {
      const speech = gm.cutscene && gm.cutscene.steps[gm.cutscene.index].speech;
      if (speech && typeof speech == 'object' && !said.includes(speech.text)) said.push(speech.text);
      gm.stepPieces();
    }
    expect(gm.finalTurnState).toBe('destroyed');
    expect(said.some(text => text.includes('fool'))).toBe(true); // the Punk's
    expect((gm.recruitKaiju as any[]).length).toBe(1);
    expect(gm.recruitKaiju[0].isUnhurtable).toBe(true);
    expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
  });
});

// (Jamie, 2026-11-24) lines for one recruit along, or more: "They're still empowered" made no sense with one
describe('lines by how many recruits are along', () => {
  const makeGm = level => {
    const settingsManager = new SettingsManager();
    settingsManager.setIsTeammate(true);
    const gm: any = new GameManager({ level, settingsManager });
    return gm;
  };
  it('one recruit: their name in the line, and the many-recruits line left out', () => {
    const gm = makeGm(LEVELS.sewer1);
    gm.followers = [{ avatar: 'punk' }];
    expect(gm.getIsLineForRecruits({ ifRecruits: true, recruitCount: 'one' })).toBe(true);
    expect(gm.getIsLineForRecruits({ ifRecruits: true, recruitCount: 'many' })).toBe(false);
    expect(gm.fillRecruitName('Look. {recruit} is still empowered.')).toBe('Look. Punk Guy is still empowered.');
    gm.followers = [{ avatar: 'punk' }, { avatar: 'mermaid' }];
    expect(gm.getIsLineForRecruits({ ifRecruits: true, recruitCount: 'one' })).toBe(false);
    expect(gm.getIsLineForRecruits({ ifRecruits: true, recruitCount: 'many' })).toBe(true);
    gm.followers = [];
    expect(gm.getIsLineForRecruits({ ifRecruits: true })).toBe(false);
    expect(gm.getIsLineForRecruits({})).toBe(true);
  });
});

describe('the end of the Lab fight', () => {
  it('with the clones beaten, the teammate transforms before the fight is won (when the giant is the final battle)', () => {
    GIANT_KAIJU.isFinalBattle = true;
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Ice', 'Metal']);
    settingsManager.setIsTeammate(true);
    const gm = new GameManager({ level: LEVELS.lab, settingsManager });
    gm.initGame();
    for (let k = 0; k < 3000 && (gm.cutscene || !gm.getPieces().some(piece => piece.avatar == 'agent' && piece.isOnTiles)); k += 1) gm.stepPieces();
    const { teammate } = gm.getGhostTeam();
    expect(teammate).toBeDefined();
    gm.score = gm.getKillsToWin();
    expect(gm.getGameResult()).toBe(null);
    gm.stepPieces();
    expect(gm.transformState).toBe('transforming');
    for (let k = 0; k < 600 && gm.transformState != 'done'; k += 1) gm.stepPieces();
    expect(teammate.isVisible).toBe(false);
    expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
  });
});

describe('the final battle', () => {
  it('is on the Peninsula three times the size, with tiles and people their usual size (the last section when it is on)', () => {
    expect(CAMPAIGN_SECTIONS[CAMPAIGN_SECTIONS.length - 1].levelId).toBe(GIANT_KAIJU.isFinalBattle ? 'finalBattle' : 'finalPeninsula');
    const level = LEVELS.finalBattle;
    expect(level.world.width).toBe(PENINSULA.world.width * GIANT_KAIJU.mapScale);
    expect(level.grid.rowStep).toBe(PENINSULA.grid.rowStep);
    expect(level.pieceScale).toBe(PENINSULA.pieceScale);
    expect(level.walkableTiles.length).toBeGreaterThan(PENINSULA.walkableTiles.length * GIANT_KAIJU.mapScale * 2);
    expect(level.kaijuEntry.perimeterTiles.length).toBeGreaterThan(10);
  });

  it('the teammate is the giant: no teammate fights beside the player, and recruits join on their own', () => {
    storage.clear();
    saveRecruitChoice('punk', 'recruit');
    saveRecruitChoice('black_female', 'terminate');
    const gm = makeFinal();
    const team = getTeam(gm);
    expect(team.filter(piece => !piece.isRecruit).length).toBe(1);
    expect(team.filter(piece => piece.isRecruit).map(({ avatar }) => avatar)).toEqual(['punk']);
    expect(gm.giantPiece.color).toBeDefined();
    storage.clear();
  });

  it('marches for the city; reaching it loses the fight', () => {
    GIANT_KAIJU.marchRowsPerSecond = 40;
    GIANT_KAIJU.attackEveryMs = Infinity;
    const gm = makeFinal();
    getTeam(gm).forEach(piece => { piece.isUnhurtable = true; });
    for (let k = 0; k < 600 && gm.getGameResult() === null; k += 1) gm.stepPieces();
    expect(gm.giant.getIsAtCity()).toBe(true);
    expect(gm.getGameResult()).toBe(GameResult.PlayerLost);
  });

  it('the team\'s powers on its weak spot drain it, and stagger it; the weak spot moves on', () => {
    const gm = makeFinal();
    const { lives } = gm.giantPiece;
    const part = gm.giant.getPart().id;
    for (let k = 0; k < GIANT_KAIJU.hitsPerPart; k += 1) hitWeakSpot(gm);
    expect(gm.giantPiece.lives).toBe(lives - GIANT_KAIJU.hitsPerPart);
    expect(gm.giant.getPart().id).not.toBe(part);
  });

  it('waves of 5, 7 and 10 Kaiju come to protect it as it drains', () => {
    const gm = makeFinal();
    const getKaiju = () => gm.getPieces().filter(piece => piece.avatar == 'kaiju' && !piece.isGiant).length;
    expect(getKaiju()).toBe(0);
    while (gm.giantPiece.lives / gm.giantPiece.maxLives > 0.74) hitWeakSpot(gm);
    expect(getKaiju()).toBe(5);
    while (gm.giantPiece.lives / gm.giantPiece.maxLives > 0.24) hitWeakSpot(gm);
    expect(getKaiju()).toBe(22);
  });

  it('drained, the ray gun brings the teammate back, and the city is saved', () => {
    const gm = makeFinal();
    while (!gm.isGiantDraining) hitWeakSpot(gm);
    expect(gm.giantPiece.isDead).toBe(false);
    expect(gm.cutscene).toBeDefined();
    for (let k = 0; k < 400 && gm.cutscene; k += 1) gm.stepPieces();
    expect(gm.restoredTeammate).toBeDefined();
    expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
  });
});

describe('a new life starts clean (playtest 38: respawned Kaiju still Spurned)', () => {
  it('respawning ends Spurned, Charm and wading', () => {
    const gm = makeFinal();
    const piece = gm.getPieces().find(other => other.pieceIndex != 0) as any;
    piece.spurnedBy = 0;
    piece.waterSlowEnds = [gm.accTime + 99999];
    expect(piece.getIsSpurned()).toBe(true);
    piece.respawn(gm.accTime);
    expect(piece.getIsSpurned()).toBe(false);
    expect(piece.waterSlowEnds).toEqual([]);
    expect(piece.getStatusEffects(0).map(({ id }) => id)).not.toContain('spurned');
  });
});
