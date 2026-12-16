import { GameBoardPieceBase } from './GameBoardPieceBase';
import { AI_COOLDOWN_DELAY } from './GameBoardPieceAbility';
import { getKaijuSpeedBoost, getKaijuSpeedMode, KAIJU_SPEED } from 'Game/DataClasses/KaijuSpeedTest';

/*
  A turned Kaiju's Teleport (useTeleportToClose): with its enemy more than 'farTiles' off, it lands 'shortTiles' short of
  them (4: Jamie, 2026-12-15; it was 2).
  KEEP, in case it comes back (Jamie, 2026-12-15, "it feels really good"): the teammate's Kaiju used to Teleport ONLY to
  close in: only with its target more than 6 tiles away, landing 2 tiles short. Now it may also Teleport away, as any
  other power in its random pick (an NPC's Teleport with no target lands somewhere safe: GameBoardPieceBase). To go back:
  leave Teleport ('glass') out of useOneAbility's pool for the teammate, and set 'shortTiles' to 2.
*/
// (holdTiles: no Teleport with the player this near, GameManager.getIsKaijuTeleportHeld)
export const KAIJU_TELEPORT = { farTiles: 6, shortTiles: 4, holdTiles: 2 };

export class GameBoardPieceKaiju extends GameBoardPieceBase {
    constructor(params) {
        super(params);
        this.isGoingToSpewFire = false;
        this.spewFireCoolDown = params.spewFireCoolDown;
        this.isOnTiles = false;
        this.isShowHealthBarOnComponent = true;
        this.lastDmgAccTimeInterval = 400; // in milliseconds
        this.dealsContactDmg = true;

        this.pieceClass = 'Kaiju!';
        this.pieceClassDescription = 'They come every night from the sea!';
        this.elements = 'kaijuFire';
        this.rampageEndsAt = 0;
        this.speedBoost = 0; // on top of 'moveSpeedModifier', from the speed playtest
    }

    // the Kaiju that come from the sea never take a portal or a Teleport's link (Jamie, playtest 40); the player, the
    // teammate or a recruit turned Kaiju may
    getIsWormholeBarred() {
        return !this.isPlayerKaiju && !this.isTeammateKaiju && !this.isRecruitKaiju;
    }

    useAbilities(accTime) {
        if (!this.isOnTiles) return;
        if (this.castEveryMs) return this.useOneAbility(accTime);

        this.abilities.forEach(a => {
            const isCooldownOver =
                (((accTime - a.accTime) >= this.spewFireCoolDown) || (accTime < a.accTime));

            if (isCooldownOver) {
                const numTilesToEnemy = this.gameManagerProxy.getPathToClosestEnemy(this.pieceIndex).length;

                const isOffensivePowerAndTargetInRange =
                    a.getType().includes("offensive") &&
                    !!numTilesToEnemy &&
                    a.getDesiredAIRange() >= numTilesToEnemy;
                if (isOffensivePowerAndTargetInRange) {
                    a.useAbility({
                        accTime,
                        piece: this,
                        registerTimeout: this.gameManagerProxy.registerTimeout,
                        updateTileWithAbilityStatus: this.gameManagerProxy.updateTileWithAbilityStatus
                    });
                    if (getKaijuSpeedMode() == 'rampage') this.rampageEndsAt = accTime + KAIJU_SPEED.rampageMs;
                }
            } else {
                this.determineIfIsGoingToSpewFire(a, accTime);
            }
        });
        this.updateSpeedBoost(accTime);
    }

    /*
        A power ready for a turned Kaiju: it waits the Kaiju's own wait ('spewFireCoolDown': the teammate's 7 s, a
        recruit's 4 s), or its own cooldown if that's longer (Jamie, 2026-12-15).
    */
    getIsKaijuReady(ability, accTime) {
        if (!ability.accTime || accTime < ability.accTime) return accTime >= (ability.lockedUntil || 0);
        const { cooldownTimeAI = 0 } = ability.gameBoardPieceAbilityData;
        const own = (cooldownTimeAI + AI_COOLDOWN_DELAY) * (ability.cooldownScale || 1);
        return accTime - ability.accTime >= Math.max(this.spewFireCoolDown || 0, own) && accTime >= (ability.lockedUntil || 0);
    }

    /*
        The teammate turned Kaiju (the last fight), with every power: one at a time, every 'castEveryMs', a different one
        each time, so each is seen. All at once, they land on the same tiles together and seem like nothing at all (Jamie).
        The teammate's: any ready power, with anyone to fight, not only an attack in reach (Jamie, 2026-12-15: its defenses
        and Teleport too; a Teleport with no target lands somewhere safe, away). A recruit's: an attack in reach.
    */
    useOneAbility(accTime) {
        const sinceCast = accTime - (this.lastCastAt ?? -Infinity);
        // (none in the fight's slow-motion opening: GameManager.startFinalOpening)
        // (its turn's cast a Teleport, with its enemy far off: useTeleportToClose)
        if (sinceCast >= this.castEveryMs && !this.gameManagerProxy.getIsPowersOff(this) && !this.useTeleportToClose(accTime)) {
            // an enemy right on top of it (it walks into them) is in reach too: an empty path there isn't 'no one to fight'
            const enemy = this.gameManagerProxy.getClosestEnemy(this.pieceIndex);
            const numTilesToEnemy = !enemy ? 0 : Math.max(this.gameManagerProxy.getPathToClosestEnemy(this.pieceIndex).length, 1);
            const isTeleportHeld = this.gameManagerProxy.getIsKaijuTeleportHeld(this);
            const ready = this.abilities.filter(a => this.getIsKaijuReady(a, accTime) && !!numTilesToEnemy
                && !(isTeleportHeld && a.gameBoardPieceAbilityData.element == 'glass')
                && (this.isTeammateKaiju || (a.getType().includes("offensive") && a.getDesiredAIRange() >= numTilesToEnemy)));
            const fresh = ready.filter(a => a != this.lastCast);
            const pool = fresh.length ? fresh : ready;
            const ability = pool[Math.floor(Math.random() * pool.length)];
            if (ability) {
                ability.useAbility({
                    accTime,
                    piece: this,
                    registerTimeout: this.gameManagerProxy.registerTimeout,
                    updateTileWithAbilityStatus: this.gameManagerProxy.updateTileWithAbilityStatus
                });
                this.lastCast = ability;
                this.lastCastAt = accTime;
            }
        }
        this.isGoingToSpewFire = accTime - (this.lastCastAt ?? -Infinity) >= this.castEveryMs * 0.6;
        this.updateSpeedBoost(accTime);
    }

    /*
        Teleport, for a Kaiju that may take portals (the teammate's or a recruit's, the last fight: Jamie, 2026-12-14): a
        Kaiju doesn't run, so it's to close in. With its nearest enemy more than 'farTiles' away by the path, it lands
        'shortTiles' short of them along it, and leaves its wormhole behind (anyone may follow). It's that turn's one cast
        (one at a time still), with the powers' cooldown. Says true when it's cast.
    */
    useTeleportToClose(accTime) {
        if (this.getIsWormholeBarred() || this.shouldTeleport) return false;
        const teleport = this.abilities.find(a => a.gameBoardPieceAbilityData.element == 'glass');
        if (!teleport || !this.getIsKaijuReady(teleport, accTime)) return false;
        const path = this.gameManagerProxy.getPathToClosestEnemy(this.pieceIndex) || [];
        if (path.length <= KAIJU_TELEPORT.farTiles) return false;
        this.teleportTarget = path[path.length - 1 - KAIJU_TELEPORT.shortTiles];
        teleport.useAbility({
            accTime,
            piece: this,
            registerTimeout: this.gameManagerProxy.registerTimeout,
            updateTileWithAbilityStatus: this.gameManagerProxy.updateTileWithAbilityStatus
        });
        this.lastCast = teleport;
        this.lastCastAt = accTime;
        return true;
    }

    updateSpeedBoost(accTime) {
        const boost = getKaijuSpeedBoost({ accTime, rampageEndsAt: this.rampageEndsAt, isGoingToSpewFire: this.isGoingToSpewFire });
        this.moveSpeedModifier += boost - this.speedBoost;
        this.speedBoost = boost;
    }

    determineIfIsGoingToSpewFire(a, accTime) {
        const { KAIJU_COOL_DOWN } = this.gameManagerProxy.determineKaijuDetails();

        const showFireTime = a.accTime // last game time the fire was spewed
            + KAIJU_COOL_DOWN // a.cooldownTimeAI // fire spew cooldown (12 seconds)
            * 0.75; // show the fire after 3/4 of the cooldown time (9 seconds)
        this.isGoingToSpewFire = !a.accTime || accTime > showFireTime;
    }

    respawn(accTime) {
        super.respawn(accTime);
        this.speedBoost = 0; // respawning clears 'moveSpeedModifier'
        this.initCharLocation(); // reset Kaiju position to off screen
    }

    moveWithEnemy(enemy) {
        const otherKaijuTileIndices = this.gameManagerProxy.getTeamPieces(this.teamIndex)
                                                                .filter(({ isOnTiles }) => !!isOnTiles)
                                                                .map(({ tileIndex }) => tileIndex);
        const moveToTilesToEnemy = this.gameManagerProxy.getPathFromTileToTile({ fromTile: this.tileIndex, toTile: enemy.tileIndex, avoidTiles: otherKaijuTileIndices });
        // run directly into enemy (Kaiju-behavior)
        this.setMoveToTilesGivenIdealDistanceFromEnemy(moveToTilesToEnemy, 0);
    }
}