import { afterEach, describe, expect, it } from 'vitest';
import { LEVELS, PENINSULA } from './Levels/levels';
import { GameManager, GameResult, getFinalTurnSpots, FINAL_TURN, TEAM_COLORS } from './GameManager';
import { SettingsManager } from './SettingsManager';
import { GIANT_KAIJU } from './GiantKaiju';
import { CAMPAIGN_SECTIONS } from './Campaign';
import { saveRecruitChoice } from './Unlocks';
import { storage } from 'Utils/storage';
import { placePiece } from './testHelpers';
import { PIECES_INFO } from 'Utils/gameState';
import { KAIJU_TELEPORT } from './GameBoard/Pieces/GameBoardPieceKaiju';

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

  // (Jamie, live-site playtest) the fight reached: the turn's words skipped through, the teammate turned
  const toFight = gm => {
    gm.score = 30;
    gm.stepPieces();
    for (let k = 0; k < 4000 && gm.finalTurnState != 'fighting'; k++) skip(gm);
    for (let k = 0; k < 4000 && gm.cutscene; k++) skip(gm);
  };
  const skip = gm => {
    if (gm.cutscene) { gm.cutscene.msLeft = 0; gm.isCutsceneLineWaiting = false; }
    if (gm.controlsCard) gm.closeControlsCard();
    gm.stepPieces();
  };
  // (the HUDs back from the scene, a tick, then the hold: GameManager.updateLeavingHuds)
  const passHudHold = gm => { skip(gm); gm.accTime += FINAL_TURN.hudHoldMs; skip(gm); };
  const getPlayer = gm => gm.gameBoardPiecesManager.getPlayerPiece();
  const getRecruit = (gm, avatar) => gm.getPieces().find(piece => piece.isRecruit && piece.avatar == avatar);
  // a blow that would kill them
  const fall = (gm, piece) => {
    piece.lastDmgAccTime = -1e9;
    piece.decrementHealth(gm.accTime, piece.lives + piece.livesModifier + 5);
  };
  const killKaiju = (gm, kaiju) => {
    kaiju.isUnhurtable = false;
    kaiju.lastDmgAccTime = -1e9;
    kaiju.decrementHealth(gm.accTime, kaiju.maxLives + Math.max(0, kaiju.livesModifier || 0) + 5);
    expect(kaiju.isDead).toBe(true);
  };
  // a turn's scene played through, its words kept
  const playScene = (gm, said = []) => {
    for (let k = 0; k < 4000 && gm.cutscene; k++) {
      const step = gm.cutscene.steps[gm.cutscene.index];
      const speech = step && (typeof step.speech == 'function' ? step.speech() : step.speech);
      if (speech && typeof speech == 'object' && speech.text && said[said.length - 1] != speech.text) said.push(speech.text);
      skip(gm);
    }
    return said;
  };
  const makeWithRecruits = (recruits = ['punk', 'mermaid']) => {
    const gm: any = makeLast({ recruits, autoRecruits: recruits });
    for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces();
    return gm;
  };
  const getElements = piece => piece.abilities.map(ability => ability.gameBoardPieceAbilityData.element);

  it('the team talks about the Agent gone, and only the teammate turns: the player and the recruits fight on as themselves (live-site playtest)', () => {
    const gm = makeWithRecruits();
    const player = getPlayer(gm);
    const lives = player.lives;
    const powers = getElements(player);
    expect(gm.getCurrentObjective()).toBe(null); // (no "Defeat Kaiju" before the turn)
    expect(gm.getGameResult()).toBe(null);
    gm.score = 30;
    gm.stepPieces();
    expect(gm.finalTurnState).toBe('turning');
    const said = [];
    for (let k = 0; k < 4000 && gm.finalTurnState != 'fighting'; k++) {
      if (gm.speech && gm.speech.text && said[said.length - 1] != gm.speech.text) said.push(gm.speech.text);
      skip(gm);
    }
    expect(said[0]).toMatch(/Agent and his clones are gone/);
    expect(said.indexOf(said.find(text => /the last of them/i.test(text)))).toBeGreaterThan(0);
    // (the player's words come when they turn, if they do; no recruit's words: they turn when they fall)
    expect(said).not.toContain(`Forgive me, ${gm.getTeammateName()}.`);
    expect(said.some(text => /fool|scales/.test(text))).toBe(false);
    expect(gm.finalTurnState).toBe('fighting');
    expect(gm.teammateKaiju.avatar).toBe('kaiju');
    expect(gm.playerKaiju).toBeFalsy();
    expect(gm.recruitKaiju || []).toEqual([]);
    expect(gm.getControlledPiece()).toBe(player);
    expect(player.isVisible).not.toBe(false);
    expect(player.lives).toBe(lives);
    expect(getElements(player)).toEqual(powers);
    ['punk', 'mermaid'].forEach(avatar => {
      const recruit = getRecruit(gm, avatar);
      expect(recruit.getTeamIndex()).toBe(player.getTeamIndex());
      expect(recruit.isVisible).not.toBe(false);
    });
    expect(gm.controlsCard).toBeFalsy(); // (the ten-power card: when the player turns)
  });

  // (Jamie, live-site playtest, 1) Charm is the player's Kaiju's, and Summer's (the Aquarium Worker), not the teammate's
  it('the teammate’s Kaiju has every power but Charm and Heal; the player’s Kaiju has Charm', () => {
    const gm: any = makeLast();
    toFight(gm);
    expect(getElements(gm.teammateKaiju)).not.toContain('wink');
    expect(getElements(gm.teammateKaiju)).not.toContain('love'); // (no Heal: Jamie, 2026-12-15 playthrough)
    fall(gm, getPlayer(gm));
    gm.updateFinalTurnQueue();
    playScene(gm);
    expect(getElements(gm.playerKaiju)).toContain('wink');
  });

  it('Summer keeps her Charm as her Kaiju', () => {
    const gm = makeWithRecruits(['mermaid']);
    const powers = getElements(getRecruit(gm, 'mermaid'));
    expect(powers).toContain('wink');
    toFight(gm);
    fall(gm, getRecruit(gm, 'mermaid'));
    gm.accTime += FINAL_TURN.windowMs;
    gm.updateFinalTurnQueue();
    playScene(gm);
    expect(getElements(gm.recruitKaiju[0])).toEqual(powers);
  });

  // (only the teammate's Kaiju goes without Heal: Jamie, 2026-12-15 playthrough, "Bob is ok")
  it('Bob keeps his Heal as his Kaiju', () => {
    const gm = makeWithRecruits(['hazmat']);
    const powers = getElements(getRecruit(gm, 'hazmat'));
    expect(powers).toContain('love');
    toFight(gm);
    fall(gm, getRecruit(gm, 'hazmat'));
    gm.accTime += FINAL_TURN.windowMs;
    gm.updateFinalTurnQueue();
    playScene(gm);
    expect(getElements(gm.recruitKaiju[0])).toEqual(powers);
  });

  it('the teammate’s Kaiju has every other power and 20 health (Jamie, 2026-12-10); beating it wins', () => {
    const gm: any = makeLast();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    toFight(gm);
    expect(teammate.isVisible).toBe(false);
    const kaiju = gm.teammateKaiju;
    expect(kaiju.avatar).toBe('kaiju');
    expect(kaiju.maxLives).toBe(20);
    expect(kaiju.abilities.length).toBeGreaterThanOrEqual(9);
    expect(kaiju.getTeamIndex()).not.toBe(player.getTeamIndex());
    expect(gm.getGameResult()).toBe(null);
    killKaiju(gm, kaiju);
    expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
  });

  // (Jamie, 2026-12-10: breathing room) 3 s of half-speed slow motion to start the fight, no enemy powers in it
  // (Jamie, 2026-12-15: the teammate's Kaiju may cast in it now: no longer held back)
  it('the fight opens in half-speed slow motion for 3 s; the teammate’s Kaiju may cast in it', () => {
    const gm: any = makeLast();
    toFight(gm);
    const kaiju = gm.teammateKaiju;
    const player = getPlayer(gm);
    const baseScale = gm.gameBoardManager.moveSpeedScale / 0.5;
    expect(gm.isChaseSlowed).toBe(true);
    expect(gm.chaseSlowFactor).toBe(0.5);
    expect(gm.getIsPowersOff(kaiju)).toBe(false);
    expect(gm.getIsPowersOff(player)).toBe(false);
    const startAt = gm.accTime;
    player.isUnhurtable = true;
    // (beside the player, its Teleport is held: getIsKaijuTeleportHeld. Its wormhole there took the player into a portal walk, a scene, powers off)
    placePiece(gm, kaiju, gm.gameBoardManager.getAdjacentTileIndices(player.getTileIndex())[0]); // (in reach of every power)
    while (gm.accTime - startAt < 2900) gm.stepPieces();
    expect(kaiju.lastCastAt).toBeDefined();
    for (let k = 0; k < 5; k += 1) gm.stepPieces();
    expect(gm.isChaseSlowed).toBe(false);
    expect(gm.gameBoardManager.moveSpeedScale).toBeCloseTo(baseScale);
    expect(gm.getIsPowersOff(kaiju)).toBe(false);
  });

  it('the teammate\'s Kaiju holds its Teleport with the player 2 tiles or nearer, and may cast it farther off (Jamie, 2026-12-16)', () => {
    const near = () => {
      const gm: any = makeLast();
      toFight(gm);
      return gm;
    };
    const castTeleport = (apart: number) => {
      for (let round = 0; round < 20; round++) {
        const gm: any = near();
        const kaiju = gm.teammateKaiju;
        const player = getPlayer(gm);
        player.isUnhurtable = true;
        const at = player.getTileIndex();
        const tile = gm.gameBoardManager.walkableTiles.find((each: any) => Math.abs(gm.getTilesApart(each, at) - apart) < 0.6);
        placePiece(gm, kaiju, tile);
        kaiju.abilities.forEach((ability: any) => { if (ability.gameBoardPieceAbilityData.element != 'glass') ability.lockedUntil = Infinity; });
        kaiju.walkToTile = undefined;
        kaiju.movePiece = () => { };
        gm.isChaseSlowed = false;
        kaiju.useOneAbility(gm.accTime + 60000);
        if (kaiju.lastCast && kaiju.lastCast.gameBoardPieceAbilityData.element == 'glass') return true;
      }
      return false;
    };
    expect(castTeleport(1)).toBe(false);
    expect(castTeleport(2)).toBe(false);
    expect(castTeleport(4)).toBe(true);
  });

  // (Jamie, live-site playtest) the player turns only when they fall as themself: at once, their words, then the card
  it('the player falls as themself: no death and no take-over; they turn at once, say their words over their Kaiju, then the ten-power card', () => {
    const gm: any = makeLast();
    gm.isControlsCardShown = true;
    toFight(gm);
    const player = getPlayer(gm);
    fall(gm, player);
    expect(player.isDead).toBe(false);
    expect(gm.getControlledPiece()).toBe(player);
    expect(gm.getGameResult()).toBe(null);
    gm.stepPieces(); // (no wait for the player)
    expect(gm.cutscene).toBeTruthy();
    expect(gm.isTurnScene).toBe(true);
    const said = [];
    for (let k = 0; k < 4000 && gm.cutscene && !gm.controlsCard; k++) {
      // (the words as shown: the teammate's name filled in)
      if (gm.speech && gm.speech.text && said[said.length - 1] != gm.speech.text) said.push(gm.speech.text);
      gm.cutscene.msLeft = 0;
      gm.isCutsceneLineWaiting = false;
      gm.stepPieces();
    }
    expect(said[0]).toMatch(/still in control/);
    expect(said).toContain(`Forgive me, ${gm.getTeammateName()}.`);
    expect(gm.controlsCard).toBe('10');
    expect(gm.getControlledPiece().isPlayerKaiju).toBe(true);
    for (let k = 0; k < 50; k++) gm.stepPieces();
    expect(gm.controlsCard).toBe('10'); // held
    gm.closeControlsCard();
    for (let k = 0; k < 4000 && gm.cutscene; k++) skip(gm);
    expect(gm.isTurnScene).toBe(false);
    expect(gm.finalTurnState).toBe('fighting');
    expect(gm.getGameResult()).toBe(null);
  });

  // (Jamie, 2026-12-14) the player's turn mid-fight: no dialogue panel, and nothing from before in it, till their Kaiju's on screen
  it('the player’s turn: the dialogue panel shut and its log emptied until they’re a Kaiju, then only their words', () => {
    const gm: any = makeLast();
    toFight(gm);
    gm.addToLog({ name: 'Agent', text: 'Words from before the fight.', avatar: 'agent' });
    fall(gm, getPlayer(gm));
    gm.updateFinalTurnQueue();
    const seen: any[] = [];
    for (let k = 0; k < 4000 && gm.cutscene; k++) {
      const ui = gm.getUiState();
      seen.push({ isKaiju: !!gm.playerKaiju, isPanelShut: ui.isBalloonScene, log: ui.dialogueLog.map(entry => entry.text) });
      skip(gm);
    }
    const before = seen.filter(one => !one.isKaiju);
    expect(before.length).toBeGreaterThan(0);
    expect(before.every(one => one.isPanelShut)).toBe(true);
    expect(seen.every(one => !one.log.includes('Words from before the fight.'))).toBe(true);
    // (the panel opens once they're a Kaiju, for their words)
    expect(seen.some(one => one.isKaiju && !one.isPanelShut)).toBe(true);
  });

  // (Jamie, 2026-11-24) their mind intact: their Kaiju, played; their 3 powers on 1 to 3, the rest on 4 to 0
  it('the player’s Kaiju: on their side, 10 health, their powers first, every power on 1 to 0', () => {
    const gm: any = makeLast();
    toFight(gm);
    const player = getPlayer(gm);
    const chosen = getElements(player);
    fall(gm, player);
    gm.updateFinalTurnQueue();
    playScene(gm);
    const mine = gm.playerKaiju;
    expect(mine.avatar).toBe('kaiju');
    expect(mine.getTeamIndex()).toBe(player.getTeamIndex());
    expect(mine.maxLives).toBe(10);
    expect(gm.teammateKaiju.maxLives).toBe(20);
    expect(gm.getControlledPiece()).toBe(mine);
    expect(mine.isNpc).toBe(false);
    expect(player.isVisible).toBe(false);
    const elements = getElements(mine);
    expect(elements.slice(0, 3)).toEqual(chosen);
    expect(elements.length).toBe(10);
    expect(new Set(elements).size).toBe(elements.length);
    // the player's HUD: the Kaiju's health and powers, under their own face
    const [hud] = gm.gameBoardPiecesManager.getPlayerTeamUiState();
    expect(hud.gender).toBe(player.avatar);
    expect(hud.portrait).toBe('kaiju'); // (the Kaiju's face on it: Jamie, 2026-12-14)
    expect(hud.abilities.length).toBe(elements.length);
    // the number row past 3 casts the Kaiju's other powers (5: the fifth). 0 is the tenth
    mine.isUnhurtable = true;
    expect(gm.cutscene).toBeFalsy();
    gm.accTime += 60000;
    gm.getPlayerInputHandler().usePlayerAbility('Digit5', gm.accTime);
    expect(mine.abilities[4].accTime).toBe(gm.accTime);
    expect(gm.getPlayerInputHandler().getAbilityKeyInputMapping(9)).toBe('Digit0');
  });

  it('the player’s Kaiju downed loses, with every other Kaiju still up or all of them down', () => {
    const gm: any = makeLast();
    toFight(gm);
    fall(gm, getPlayer(gm));
    gm.updateFinalTurnQueue();
    playScene(gm);
    const mine = gm.playerKaiju;
    mine.lastDmgAccTime = -1e9;
    mine.decrementHealth(gm.accTime, mine.lives + mine.livesModifier);
    expect(gm.getGameResult()).toBe(GameResult.PlayerLost);
    killKaiju(gm, gm.teammateKaiju);
    expect(gm.getGameResult()).toBe(GameResult.PlayerLost);
  });

  it('the player’s Kaiju is the player’s own kind of piece, and the arrow keys walk it (playtest 38: it stood still)', () => {
    const gm: any = makeLast();
    toFight(gm);
    fall(gm, getPlayer(gm));
    gm.updateFinalTurnQueue();
    playScene(gm);
    const mine = gm.playerKaiju;
    expect(mine.constructor.name).toBe('GameBoardPieceBase');
    mine.isUnhurtable = true;
    // (out in the open, far from the teammate's Kaiju: it sometimes stood on the same tile, or charmed it and walked it
    // back, and the test failed about one run in fifteen, 2026-12-04)
    const other = gm.teammateKaiju.getTileIndex();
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
    toFight(gm);
    fall(gm, getPlayer(gm));
    gm.updateFinalTurnQueue();
    playScene(gm);
    const kaiju = gm.teammateKaiju;
    const mine = gm.playerKaiju;
    mine.isUnhurtable = true;
    expect(gm.gameBoardManager.getClosestEnemy(kaiju.pieceIndex)).toBe(mine);
    const far = gm.gameBoardManager.walkableTiles.find(t => Math.abs(t.i - kaiju.getTileIndex().i) + Math.abs(t.j - kaiju.getTileIndex().j) > 12);
    placePiece(gm, mine, far);
    // (it may Teleport away now too, Jamie, 2026-12-15: it comes in close at some point, by foot or a Teleport in)
    let closest = Infinity;
    for (let k = 0; k < 600; k += 1) {
      gm.stepPieces();
      const at = kaiju.getTileIndex();
      closest = Math.min(closest, Math.abs(at.i - far.i) + Math.abs(at.j - far.j));
    }
    expect(closest).toBeLessThanOrEqual(KAIJU_TELEPORT.shortTiles + 1);
  });

  it('a retry of the turned fight starts everyone where the teammate turned, the player as themself (playtest 38)', () => {
    const gm: any = makeLast();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    toFight(gm);
    const spots = getFinalTurnSpots();
    expect(spots).toBeTruthy();
    const retry: any = new GameManager({ level: LEVELS.finalTurnFight, settingsManager: gm.settingsManager } as any);
    retry.initGame();
    const [again, mate] = retry.gameBoardPiecesManager.getTeamPieces(0);
    expect(again.getTileIndex()).toEqual(spots.player);
    expect(retry.playerKaiju).toBeFalsy();
    expect(retry.finalTurnState).toBe('fighting');
    expect(retry.teammateKaiju.getTileIndex()).toEqual(spots.teammate);
    expect(spots.player).toEqual(player.getTileIndex());
    expect(spots.teammate).toEqual(teammate.getTileIndex());
    expect(mate).toBeTruthy();
    // and the player still turns as they fall
    fall(retry, again);
    expect(again.isDead).toBe(false);
    expect(retry.turnQueue.length).toBe(1);
  });

  // (Jamie, live-site playtest) a recruit who falls kneels, and turns where they fell
  it('a recruit who falls kneels, out of it, and 3 s on turns: their words, then a Kaiju on the teammate’s side with their powers and 5 health, speed 5', () => {
    const gm = makeWithRecruits(['punk']);
    toFight(gm);
    const punk = getRecruit(gm, 'punk');
    const powers = getElements(punk);
    fall(gm, punk);
    expect(punk.isDead).toBe(false);
    expect(punk.isVisible).toBe(false);
    expect(punk.isOnTiles).toBe(false);
    expect(gm.getControlledPiece()).toBe(getPlayer(gm)); // (no take-over)
    const kneel = gm.getDeathPieces().find(death => death.isKneel && death.pieceIndex == punk.pieceIndex);
    expect(kneel).toBeTruthy();
    expect(kneel.body.isResting).toBe(true);
    expect(kneel.body.isShinsBehind).toBe(true); // (the calves behind the thighs: Jamie)
    expect(kneel.body.isTicking).toBe(true); // (the Kaiju's purple, pulsing)
    expect(kneel.color).toBe(PIECES_INFO.kaiju.color);
    expect(FINAL_TURN.windowMs).toBe(3000);
    expect(FINAL_TURN.windowExtendMs).toBe(2000);
    const fellAt = gm.accTime;
    gm.accTime = fellAt + FINAL_TURN.windowMs - 1;
    gm.updateFinalTurnQueue();
    expect(gm.cutscene).toBeFalsy(); // (still waiting for others to fall)
    gm.accTime = fellAt + FINAL_TURN.windowMs;
    gm.updateFinalTurnQueue();
    expect(gm.cutscene).toBeTruthy();
    // (Jamie, 2026-12-15) the fight paused, the words a balloon on its own time: no key to press, no dialogue panel
    expect(gm.cutscene.isMidFight).toBe(true);
    expect(gm.getIsCutsceneBalloons()).toBe(true);
    for (let k = 0; k < 400 && gm.cutscene && !gm.speech; k++) { gm.cutscene.msLeft = 0; gm.stepPieces(); }
    expect(gm.speech && gm.speech.isShout).toBe(true);
    expect(gm.speech.isLogged).toBeFalsy();
    expect(gm.isCutsceneLineWaiting).toBe(false);
    const said = playScene(gm);
    expect(said.some(text => text.includes('fool'))).toBe(true); // the Punk's
    const [kaiju] = gm.recruitKaiju;
    expect(gm.recruitKaiju.length).toBe(1);
    expect(kaiju.getTeamIndex()).toBe(gm.teammateKaiju.getTeamIndex());
    expect(kaiju.maxLives).toBe(5); // (Jamie, 2026-12-15)
    expect(kaiju.moveSpeed).toBe(5);
    expect(kaiju.spewFireCoolDown).toBe(4000);
    // (their own color, so it's clear who it is; their powers' tiles the Kaiju side's purple: Jamie, 2026-12-15)
    expect(kaiju.color).toBe(punk.color);
    expect(gm.getStatusTeamColor(kaiju.pieceIndex, kaiju.getTeamIndex())).toBe(TEAM_COLORS.enemies);
    expect(gm.getStatusTeamColor(gm.teammateKaiju.pieceIndex, gm.teammateKaiju.getTeamIndex())).toBe(TEAM_COLORS.enemies);
    expect(punk.hudKaiju).toBe(kaiju); // (their HUD shows the Kaiju)
    expect(punk.isHudGone).toBe(true); // (gone in the scene: a beat, then off, the fight held)
    expect(getElements(kaiju)).toEqual(powers);
    expect(gm.getDeathPieces().some(death => death.isKneel)).toBe(false);
    expect(gm.getFallenRecruits()).toEqual([]); // turned, not fallen
    expect(gm.getControlledPiece()).toBe(getPlayer(gm));
    expect(gm.isTurnScene).toBe(false);
  });

  // (Jamie, 2026-12-15 playthrough: the balloon and the Kaiju came up away from the kneel, wherever the hidden recruit
  // had walked to)
  it('a fallen recruit stays where they knelt: their balloon and their Kaiju are there', () => {
    const gm = makeWithRecruits(['punk']);
    toFight(gm);
    const punk = getRecruit(gm, 'punk');
    fall(gm, punk);
    const knelt = { ...punk.charLocation };
    const kneelTile = { ...punk.getTileIndex() };
    const kneel = gm.getDeathPieces().find(death => death.isKneel && death.pieceIndex == punk.pieceIndex);
    // the wait, the fight going on round them: the hidden recruit casts nothing (Jamie, 2026-12-16)
    const used = punk.abilities.map(ability => ability.accTime);
    for (let k = 0; k < 200 && !gm.cutscene; k++) { gm.accTime += 20; gm.stepPieces(); }
    expect(punk.abilities.map(ability => ability.accTime)).toEqual(used);
    expect(punk.isOnTiles).toBe(false);
    expect(punk.charLocation).toEqual(knelt);
    expect(punk.getTileIndex()).toEqual(kneelTile);
    expect(kneel.charLocation).toEqual(knelt);
    expect(gm.cutscene).toBeTruthy();
    let balloon;
    for (let k = 0; k < 400 && gm.cutscene && !balloon; k++) {
      gm.cutscene.msLeft = 0;
      gm.stepPieces();
      if (gm.speech && gm.speech.isShout) balloon = gm.speech;
    }
    expect(balloon.x).toBe(knelt.x);
    playScene(gm);
    const [kaiju] = gm.recruitKaiju;
    expect(kaiju.getTileIndex()).toEqual(kneelTile);
  });

  it('one more recruit falling in the 3 s wait makes it 5 s from the first, and they turn in one scene (Jamie, 2026-12-15)', () => {
    const gm = makeWithRecruits(['punk', 'mermaid']);
    toFight(gm);
    const startAt = gm.accTime;
    fall(gm, getRecruit(gm, 'punk'));
    gm.accTime = startAt + 1500;
    gm.updateFinalTurnQueue();
    expect(gm.cutscene).toBeFalsy();
    fall(gm, getRecruit(gm, 'mermaid'));
    expect(gm.turnWindow.endsAt).toBe(startAt + FINAL_TURN.windowMs + FINAL_TURN.windowExtendMs);
    gm.accTime = startAt + FINAL_TURN.windowMs + FINAL_TURN.windowExtendMs - 1; // (past the first's 3 s: 2 s more)
    gm.updateFinalTurnQueue();
    expect(gm.cutscene).toBeFalsy();
    gm.accTime += 1;
    gm.updateFinalTurnQueue();
    const said = playScene(gm);
    expect(said.some(text => text.includes('fool'))).toBe(true);
    expect(said.some(text => text.includes('scales'))).toBe(true);
    expect(gm.recruitKaiju.length).toBe(2);
  });

  it('the wait is never more than 5 s from the first to fall', () => {
    const gm = makeWithRecruits(['punk', 'mermaid', 'black_female']);
    toFight(gm);
    const startAt = gm.accTime;
    fall(gm, getRecruit(gm, 'punk'));
    gm.accTime = startAt + 1500;
    fall(gm, getRecruit(gm, 'mermaid'));
    gm.accTime = startAt + 3000;
    fall(gm, getRecruit(gm, 'black_female'));
    expect(gm.turnWindow.endsAt).toBe(startAt + FINAL_TURN.windowMs + FINAL_TURN.windowExtendMs);
    gm.accTime = startAt + FINAL_TURN.windowMs + FINAL_TURN.windowExtendMs - 1;
    gm.updateFinalTurnQueue();
    expect(gm.cutscene).toBeFalsy();
    gm.accTime += 1;
    gm.updateFinalTurnQueue();
    playScene(gm);
    expect(gm.recruitKaiju.length).toBe(3);
  });

  it('the player falling while recruits kneel: no more wait, the recruits turn first and the player last, in one scene', () => {
    const gm = makeWithRecruits(['punk']);
    gm.isControlsCardShown = true;
    toFight(gm);
    fall(gm, getRecruit(gm, 'punk'));
    fall(gm, getPlayer(gm));
    gm.updateFinalTurnQueue(); // (no time passed)
    const said = playScene(gm);
    const punkAt = said.findIndex(text => text.includes('fool'));
    const playerAt = said.findIndex(text => /still in control/.test(text));
    expect(punkAt).toBeGreaterThanOrEqual(0);
    expect(playerAt).toBeGreaterThan(punkAt);
    expect(gm.recruitKaiju.length).toBe(1);
    expect(gm.playerKaiju).toBeTruthy();
    expect(gm.getControlledPiece()).toBe(gm.playerKaiju);
  });

  // (Jamie, live-site playtest: "please ensure correctness of the win condition") won when every Kaiju is down: the
  // teammate's, and every recruit's, those who turned in the fight too; never while one of the fallen waits to turn
  describe('the win: every Kaiju down', () => {
    it('the teammate’s Kaiju down with a recruit kneeling is not a win; their Kaiju is one more; then it is', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      fall(gm, getRecruit(gm, 'punk'));
      killKaiju(gm, gm.teammateKaiju);
      expect(gm.getGameResult()).toBe(null);
      gm.accTime += FINAL_TURN.windowMs;
      gm.updateFinalTurnQueue();
      expect(gm.getGameResult()).toBe(null); // (their scene)
      playScene(gm);
      expect(gm.getGameResult()).toBe(null);
      killKaiju(gm, gm.recruitKaiju[0]);
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });

    it('a recruit’s Kaiju down with the teammate’s still up is not a win', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      fall(gm, getRecruit(gm, 'punk'));
      gm.accTime += FINAL_TURN.windowMs;
      gm.updateFinalTurnQueue();
      playScene(gm);
      killKaiju(gm, gm.recruitKaiju[0]);
      expect(gm.getGameResult()).toBe(null);
      killKaiju(gm, gm.teammateKaiju);
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });

    it('recruits still standing at the end don’t stop the win', () => {
      const gm = makeWithRecruits(['punk', 'mermaid']);
      toFight(gm);
      killKaiju(gm, gm.teammateKaiju);
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });

    it('a win as the player’s Kaiju', () => {
      const gm: any = makeLast();
      toFight(gm);
      fall(gm, getPlayer(gm));
      gm.updateFinalTurnQueue();
      expect(gm.getGameResult()).toBe(null); // (the turn's scene)
      playScene(gm);
      expect(gm.getGameResult()).toBe(null);
      killKaiju(gm, gm.teammateKaiju);
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });

    it('the player or a recruit falling once every Kaiju is down turns no one: the win stands', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      killKaiju(gm, gm.teammateKaiju);
      fall(gm, getRecruit(gm, 'punk'));
      fall(gm, getPlayer(gm));
      expect(gm.turnQueue).toEqual([]);
      expect(getPlayer(gm).isDead).toBe(false);
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });

    it('the player falling just after the last Kaiju, with a recruit still kneeling, turns them both, and the fight goes on', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      fall(gm, getRecruit(gm, 'punk'));
      killKaiju(gm, gm.teammateKaiju);
      fall(gm, getPlayer(gm));
      expect(gm.turnQueue.length).toBe(2);
      expect(gm.getGameResult()).toBe(null);
      gm.updateFinalTurnQueue();
      playScene(gm);
      expect(gm.getGameResult()).toBe(null);
      killKaiju(gm, gm.recruitKaiju[0]);
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });

    it('a second blow on one of the fallen, kneeling, changes nothing', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      const punk = getRecruit(gm, 'punk');
      fall(gm, punk);
      const window = { ...gm.turnWindow };
      gm.accTime += 500;
      punk.isUnhurtable = false;
      fall(gm, punk);
      expect(gm.turnQueue.length).toBe(1);
      expect(gm.turnWindow).toEqual(window);
      expect(punk.isDead).toBe(false);
    });
  });

  // (Jamie, 2026-12-14) every Kaiju of the last fight may use Teleport and go through portals
  describe('Teleport and portals in the last fight', () => {
    const getFarthestTile = (gm, from) => gm.gameBoardManager.walkableTiles.reduce((best, t) => gm.getTilesApart(t, from) > gm.getTilesApart(best, from) ? t : best);

    it('the teammate’s Kaiju, far from its enemy, teleports to two tiles short of them, leaving its wormhole', () => {
      const gm: any = makeLast();
      toFight(gm);
      const kaiju = gm.teammateKaiju;
      expect(getElements(kaiju)).toContain('glass');
      getPlayer(gm).isUnhurtable = true;
      kaiju.initCharLocation(true, getFarthestTile(gm, getPlayer(gm).getTileIndex()));
      kaiju.moveToTiles = [];
      gm.accTime += 60000;
      expect(gm.gameBoardManager.getPathToClosestEnemy(kaiju.pieceIndex).length).toBeGreaterThan(KAIJU_TELEPORT.farTiles);
      skip(gm);
      expect(gm.gameBoardManager.getPathToClosestEnemy(kaiju.pieceIndex).length).toBeLessThanOrEqual(KAIJU_TELEPORT.shortTiles + 1);
      expect(gm.gameBoardManager.getWormholes().length).toBe(1);
    });

    it('near its enemy, it doesn’t teleport', () => {
      const gm: any = makeLast();
      toFight(gm);
      getPlayer(gm).isUnhurtable = true;
      gm.accTime += 60000;
      const path = gm.gameBoardManager.getPathToClosestEnemy(gm.teammateKaiju.pieceIndex);
      if (path.length > KAIJU_TELEPORT.farTiles) return; // (the fight opens with them apart: nothing to show here)
      skip(gm);
      expect(gm.gameBoardManager.getWormholes().length).toBe(0);
    });

    it('the teammate’s Kaiju goes through a portal', () => {
      const gm: any = makeLast();
      toFight(gm);
      const kaiju = gm.teammateKaiju;
      const to = getFarthestTile(gm, kaiju.getTileIndex());
      gm.gameBoardManager.addWormhole(kaiju.getTileIndex(), to, gm.accTime, 20000);
      kaiju.linkArrivalTile = undefined;
      kaiju.followTileLink();
      expect(kaiju.getTileIndex()).toEqual(to);
    });

    it('the player’s Kaiju teleports where they choose (its target the Kaiju’s, not the hidden player’s), and goes through a portal', () => {
      const gm: any = makeLast();
      gm.isControlsCardShown = true;
      toFight(gm);
      fall(gm, getPlayer(gm));
      gm.updateFinalTurnQueue();
      playScene(gm);
      const kaiju = gm.playerKaiju;
      kaiju.isUnhurtable = true;
      gm.teammateKaiju.castEveryMs = Infinity; // (its own powers held: any of them now, a Teleport away's wormhole too. Only the player's Kaiju here)
      gm.accTime += 60000;
      gm.getPlayerInputHandler().usePlayerAbilityFromIndex(getElements(kaiju).indexOf('glass'), gm.accTime);
      expect(kaiju.shouldTeleport).toBe(true);
      const far = gm.gameBoardManager.walkableTiles.find(t => gm.getTilesApart(t, kaiju.getTileIndex()) >= 8 && gm.getTilesApart(t, kaiju.getTileIndex()) <= 12);
      expect(gm.gameBoardManager.getTeleportTileKey([far])).toBe(`${far.i} ${far.j}`);
      const start = { ...kaiju.getTileIndex() };
      kaiju.moveToTiles = [far];
      const wormholesBefore = gm.gameBoardManager.getWormholes().length;
      for (let k = 0; k < 60; k++) skip(gm);
      expect(kaiju.shouldTeleport).toBe(false);
      expect(gm.gameBoardManager.getWormholes().length).toBe(wormholesBefore + 1); // (a teleport, not a walk: its wormhole)
      expect(gm.getTilesApart(kaiju.getTileIndex(), far)).toBeLessThan(gm.getTilesApart(start, far) / 2);
      for (let k = 0; k < 400 && gm.cutscene; k++) skip(gm);
      // a portal beside it, out across the board
      const from = gm.gameBoardManager.walkableTiles.find(t => gm.gameBoardManager.getAreTilesAdjacent(t, kaiju.getTileIndex()) && !gm.gameBoardManager.getLinkedTile(t));
      const to = getFarthestTile(gm, kaiju.getTileIndex());
      gm.gameBoardManager.addWormhole(from, to, gm.accTime, 20000);
      kaiju.updateMovmement([from]);
      let isWalkedThrough = false;
      for (let k = 0; k < 200; k++) { skip(gm); isWalkedThrough ||= !!gm.portalWalk && gm.portalWalk.piece == kaiju; }
      expect(isWalkedThrough).toBe(true); // (the player's walk through a portal: GameManager.startPortalWalk)
      expect(gm.getTilesApart(kaiju.getTileIndex(), to)).toBeLessThan(gm.getTilesApart(from, to) / 2);
    });
  });

  // (Jamie, 2026-12-14) the player a Kaiju and recruits still themselves: three sides
  describe('three sides once the player turns', () => {
    const turnPlayer = gm => {
      fall(gm, getPlayer(gm));
      gm.updateFinalTurnQueue();
      playScene(gm);
    };

    it('the recruits still standing are a side of their own, against the player’s Kaiju and the teammate’s side', () => {
      const gm = makeWithRecruits(['punk', 'mermaid']);
      toFight(gm);
      turnPlayer(gm);
      const punk = getRecruit(gm, 'punk');
      const mermaid = getRecruit(gm, 'mermaid');
      const sides = [gm.playerKaiju.getTeamIndex(), gm.teammateKaiju.getTeamIndex(), punk.getTeamIndex()];
      expect(new Set(sides).size).toBe(3);
      expect(mermaid.getTeamIndex()).toBe(punk.getTeamIndex());
      expect(gm.humanRecruitTeamIndex).toBe(punk.getTeamIndex());
      // (the pieces' own lists agree: each recruit's enemies are both Kaiju)
      const enemies = gm.gameBoardPiecesManager.getOtherTeamsPieces(punk.pieceIndex);
      expect(enemies).toContain(gm.playerKaiju);
      expect(enemies).toContain(gm.teammateKaiju);
      expect(enemies).not.toContain(mermaid);
      expect(gm.gameBoardPiecesManager.getTeamPieces(punk.getTeamIndex())).toEqual([punk, mermaid]);
      expect(getTeam(gm)).not.toContain(punk);
      expect(punk.isShowHealthBarOnComponent).toBe(true); // (off the player's HUD: over their heads)
      expect(gm.getStatusTeamColor(punk.pieceIndex, punk.getTeamIndex())).toBe(punk.color);
    });

    it('a recruit kneeling as the player falls turns onto the teammate’s side; those standing go to the third', () => {
      const gm = makeWithRecruits(['punk', 'mermaid']);
      toFight(gm);
      fall(gm, getRecruit(gm, 'punk'));
      turnPlayer(gm);
      expect(gm.recruitKaiju.length).toBe(1);
      expect(gm.recruitKaiju[0].getTeamIndex()).toBe(gm.teammateKaiju.getTeamIndex());
      expect(getRecruit(gm, 'mermaid').getTeamIndex()).toBe(gm.humanRecruitTeamIndex);
    });

    it('a recruit of the third side who falls kneels and turns onto the teammate’s side', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      turnPlayer(gm);
      const punk = getRecruit(gm, 'punk');
      fall(gm, punk);
      expect(punk.isDead).toBe(false);
      expect(gm.turnQueue.length).toBe(1);
      gm.accTime += FINAL_TURN.windowMs;
      gm.updateFinalTurnQueue();
      playScene(gm);
      expect(gm.recruitKaiju.length).toBe(1);
      expect(gm.recruitKaiju[0].getTeamIndex()).toBe(gm.teammateKaiju.getTeamIndex());
    });

    it('won with every other Kaiju down, recruits of the third side still standing', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      turnPlayer(gm);
      expect(getRecruit(gm, 'punk').isDead).toBe(false);
      killKaiju(gm, gm.teammateKaiju);
      expect(gm.getGameResult()).toBe(GameResult.PlayerWon);
    });

    it('a charmed recruit goes home to the third side when the Charm wears off', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      const punk = getRecruit(gm, 'punk');
      punk.isCharmed = true;
      punk.setTeamIndex(gm.teammateKaiju.getTeamIndex());
      turnPlayer(gm);
      expect(punk.getTeamIndex()).toBe(gm.teammateKaiju.getTeamIndex()); // (still charmed)
      expect(punk.homeTeamIndex).toBe(gm.humanRecruitTeamIndex);
    });

    it('their HUDs leave the player’s (the HUD flock flies them off), a beat after the HUDs are back', () => {
      const gm = makeWithRecruits(['punk', 'mermaid']);
      toFight(gm);
      expect(gm.gameBoardPiecesManager.getRecruitsUiState().length).toBe(2);
      turnPlayer(gm);
      expect(gm.gameBoardPiecesManager.getRecruitsUiState().length).toBe(2);
      passHudHold(gm);
      expect(gm.gameBoardPiecesManager.getRecruitsUiState().length).toBe(0);
    });

    it('a recruit who turns into a Kaiju: their HUD shows the Kaiju, then leaves; and never comes back', () => {
      const gm = makeWithRecruits(['punk', 'mermaid']);
      toFight(gm);
      const punk = getRecruit(gm, 'punk');
      fall(gm, punk);
      gm.accTime += FINAL_TURN.windowMs;
      gm.updateFinalTurnQueue();
      const getPunkHud = () => gm.gameBoardPiecesManager.getRecruitsUiState().find(hud => hud.gender == 'punk');
      // (in the scene, once turned: the Kaiju's face; then a beat, and off before the fight goes on. Jamie, 2026-12-15)
      for (let k = 0; k < 400 && gm.cutscene && !(gm.recruitKaiju || []).length; k++) skip(gm);
      expect(getPunkHud().portrait).toBe('kaiju');
      expect(getPunkHud().isDead).toBe(false);
      playScene(gm);
      expect(getPunkHud()).toBeUndefined();
      expect(gm.gameBoardPiecesManager.getRecruitsUiState().length).toBe(1);
      // the player turns: the one left (still themself) holds a beat, then goes; the punk's stays gone
      turnPlayer(gm);
      expect(getPunkHud()).toBeUndefined();
      expect(gm.gameBoardPiecesManager.getRecruitsUiState().length).toBe(1);
      passHudHold(gm);
      expect(gm.gameBoardPiecesManager.getRecruitsUiState().length).toBe(0);
    });

    it('the teammate turned: their HUD shows the Kaiju, then leaves', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      const huds = () => gm.gameBoardPiecesManager.getPlayerTeamUiState();
      expect(huds().find(hud => hud.portrait == 'kaiju' && !hud.isControlled)).toBeTruthy();
      passHudHold(gm);
      expect(huds().filter(hud => hud.portrait == 'kaiju').length).toBe(0);
      expect(huds().length).toBe(1);
    });

    it('the player’s own body, hidden once they turn, is off the tiles and stays off: no one aims at it', () => {
      const gm = makeWithRecruits(['punk']);
      toFight(gm);
      turnPlayer(gm);
      for (let k = 0; k < 30; k++) skip(gm);
      expect(getPlayer(gm).isOnTiles).toBe(false);
      const enemies = gm.gameBoardPiecesManager.getOtherTeamsPieces(getRecruit(gm, 'punk').pieceIndex).filter(piece => piece.isOnTiles && !piece.isDead);
      expect(enemies).not.toContain(getPlayer(gm));
    });

    it('with no recruits standing, no third side', () => {
      const gm: any = makeLast();
      toFight(gm);
      turnPlayer(gm);
      expect(gm.humanRecruitTeamIndex).toBeUndefined();
    });
  });

  // (Jamie, mobile playtest 5, M72) out to sea, then to each other; the teammate, turning, faces south, at the camera
  it('the team turns to each other on the last of them line, and the teammate turning faces down', () => {
    const gm = makeWithRecruits(['punk', 'mermaid']);
    gm.score = 30;
    gm.stepPieces();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    const seen: Record<string, any> = {};
    for (let k = 0; k < 6000 && gm.finalTurnState != 'fighting'; k++) {
      const text = (gm.cutscene && gm.speech && gm.speech.text) || ''; // (the words said now: a balloon's are worked out as it starts)
      if (/last of them/.test(text) && !seen.last) seen.last = { player: player.facingDir, teammate: teammate.facingDir };
      if (/burning/.test(text) && !seen.burning) seen.burning = { player: player.facingDir, teammate: teammate.facingDir };
      if (/destroy/.test(text) && !seen.destroy) seen.destroy = teammate.facingDir;
      gm.stepPieces();
    }
    const toward = (from, to) => { const dx = to.charLocation.x - from.charLocation.x; return dx > 0 ? /Right/ : /Left/; };
    expect(seen.last.player).toMatch(toward(player, teammate));
    expect(seen.last.teammate).toMatch(toward(teammate, player));
    expect(seen.burning.teammate).toMatch(toward(teammate, player));
    expect(seen.destroy).toBe('down');
    expect(gm.teammateKaiju.facingDir).toBe('down');
  });

  // (Jamie, 2026-12-14) after "My hands... they're burning": the panel shut, the HUDs in, the last two lines balloons over
  // their speakers; the flash, and the teammate's HUD the Kaiju's, held, then gone
  it('after the burning line: the panel shuts, the HUDs come, the last words are balloons, the teammate\'s HUD turns and goes', () => {
    const gm = makeWithRecruits(['punk']);
    gm.score = 30;
    gm.stepPieces();
    const [, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    const seen: Record<string, any> = {};
    let hudsBeforeBalloon = false;
    for (let k = 0; k < 6000 && gm.finalTurnState != 'fighting'; k++) {
      const ui = gm.getUiState();
      const text = (gm.cutscene && gm.speech && gm.speech.text) || '';
      if (/burning/.test(text) && !seen.burning) seen.burning = { isPanel: !ui.isBalloonScene, isHuds: ui.isHudsKept };
      if (!text && seen.burning && !seen.destroy && ui.isHudsKept && ui.isBalloonScene) hudsBeforeBalloon = true;
      if (/destroy/.test(text) && !seen.destroy) seen.destroy = { isBalloon: ui.isBalloonScene && !!gm.speech.isShout, isHuds: ui.isHudsKept, isKaiju: !!teammate.hudKaiju, logged: !!gm.speech.isLogged };
      if (/stay with me/.test(text) && !seen.stay) seen.stay = { isBalloon: ui.isBalloonScene && !!gm.speech.isShout, isHuds: ui.isHudsKept, logged: !!gm.speech.isLogged };
      skip(gm);
    }
    expect(seen.burning).toEqual({ isPanel: true, isHuds: false });
    expect(hudsBeforeBalloon).toBe(true); // (a beat for the HUDs to fly in, the panel shut, before the first balloon)
    expect(seen.destroy).toEqual({ isBalloon: true, isHuds: true, isKaiju: false, logged: false }); // (their own face till the flash)
    expect(seen.stay).toEqual({ isBalloon: true, isHuds: true, logged: false });
    // the turn: the teammate's HUD shows the Kaiju, holds FINAL_TURN.teammateHudHoldMs from then, and flies off
    expect(teammate.hudKaiju).toBe(gm.teammateKaiju);
    expect(teammate.isHudGone).toBeFalsy();
    gm.accTime += FINAL_TURN.teammateHudHoldMs;
    skip(gm);
    expect(teammate.isHudGone).toBe(true);
  });

  // (Jamie, 2026-12-14) /game?level=kaijuFight: from just after the turn, the player and the recruits as themselves
  it('kaijuFight starts just after the turn: the teammate a Kaiju, their HUD gone, the player and the recruits as themselves', () => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(['Fire', 'Bubble', 'Lightning']);
    settingsManager.setIsTeammate(true);
    const gm: any = new GameManager({ level: LEVELS.kaijuFight, settingsManager, recruits: ['punk', 'hazmat'], autoRecruits: ['punk', 'hazmat'] } as any);
    gm.initGame();
    for (let k = 0; k < 3000 && gm.cutscene; k++) gm.stepPieces();
    const [player, teammate] = gm.gameBoardPiecesManager.getTeamPieces(0);
    expect(gm.finalTurnState).toBe('fighting');
    expect(gm.teammateKaiju && !gm.teammateKaiju.isDead).toBe(true);
    expect(teammate.isHudGone).toBe(true);
    // (Jamie, 2026-12-15) 20 health and 10 more for each recruit standing as it turns (two here; 10 again: 2026-12-16), speed 3, a power every
    // 1.5 s, each waiting 7 s (or its own cooldown, if longer)
    expect(gm.teammateKaiju.maxLives).toBe(40);
    expect(gm.teammateKaiju.moveSpeed).toBe(3);
    expect(gm.teammateKaiju.castEveryMs).toBe(1500);
    expect(gm.teammateKaiju.spewFireCoolDown).toBe(7000);
    const [power] = gm.teammateKaiju.abilities;
    power.accTime = 1000;
    expect(gm.teammateKaiju.getIsKaijuReady(power, 1000 + 6999)).toBe(false);
    expect(gm.teammateKaiju.getIsKaijuReady(power, 1000 + Math.max(7000, power.gameBoardPieceAbilityData.cooldownTimeAI + 750))).toBe(true);
    expect(gm.playerKaiju).toBeUndefined();
    expect(player.isVisible).not.toBe(false);
    const recruits = gm.getPieces().filter(piece => piece.isRecruit);
    expect(recruits.length).toBe(2);
    recruits.forEach(recruit => {
      expect(recruit.isTurnedKaiju).toBeFalsy();
      expect(recruit.isDead).toBeFalsy();
    });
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
