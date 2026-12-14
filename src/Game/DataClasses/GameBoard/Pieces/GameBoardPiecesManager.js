import { PIECES_INFO } from 'Utils/gameState';
import { getAvatarColor } from 'Game/DataClasses/Avatars';

// with the color they came out of the Lab's vat with
const getPieceInfo = avatar => ({ ...PIECES_INFO[avatar], color: getAvatarColor(avatar) || PIECES_INFO[avatar].color });
import { GameBoardPieceBase } from './GameBoardPieceBase';
import { Team } from './Team';

export const POWERLESS_TILE_COLOR = '#ffffff';

export class GameBoardPiecesManager {
    constructor({ gameManagerProxy }) {
        this.pieces = [];
        this.deathPieces = [];
        this.teams = [];
        this.gameManagerProxy = gameManagerProxy;
    }

    getPlayerPiece = () => {
        const player = this.pieces[0];
        return player;
    }

    getPiece = (pieceIndex) => {
        const piece = this.pieces[pieceIndex];
        return piece;
    }

    getPieces() {
        return this.pieces;
    }

    getDeathPieces() {
        return this.deathPieces;
    }

    getIsPlayerTeamDead() {
        // recruits called in count too: while one still fights, the fight goes on. not the Hazmat Worker: a helper with no
        // attack, left on his own the fight is lost (Jamie, playtest 23)
        // (but with take-over on, the player can play on as him, with Wildfire to fight with: Jamie, playtest 46)
        return this.getTeamPieces(this.getPlayerTeamIndex()).every(piece => piece.getIsDead() || (piece.avatar == 'hazmat' && !this.isHazmatPlayable));
    }

    getRecruitsUiState() {
        // the Hazmat Worker has a HUD again, and can be played as (Jamie, playtest 25): all of them, in the order they came
        // (the Hazmat Worker first, right after the teammate: he's recruited first, on the Street: playtest 26)
        // (not those who've turned on the player, the last fight's third side, or into a Kaiju: their HUDs come off and fly
        // away, as after a fight. Jamie, 2026-12-14. GameManager.leaveHud)
        const recruits = this.pieces.filter(piece => piece.isRecruit && !piece.isHudGone && (piece.hudLeavesAt !== undefined || piece.homeTeamIndex == this.getPlayerTeamIndex()));
        return [...recruits.filter(piece => piece.avatar == 'hazmat'), ...recruits.filter(piece => piece.avatar != 'hazmat')].map(piece => this.getHudUiState(piece));
    }

    getPlayerTeamUiState() {
        // the player turned Kaiju at the end (GameManager.turnPlayerKaijuFighter): their own HUD, with the Kaiju's health and
        // powers (all ten: the HUD's 1 to 3, and a strip for 4 to 0)
        return this.getTeamPieces(this.getPlayerTeamIndex()).filter(piece => !piece.isRecruit && !piece.isPlayerKaiju && !piece.isHudGone)
            .map(piece => this.getHudUiState(piece));
    }

    // one turned into a Kaiju (the player, the teammate, a recruit): the Kaiju's health and powers, and its portrait
    // (Jamie, 2026-12-14), in their own color
    getHudUiState(piece) {
        const kaiju = piece.kaijuBody || piece.hudKaiju;
        return kaiju ? { ...kaiju.getUiState(), gender: piece.avatar, color: piece.color, portrait: 'kaiju' } : piece.getUiState();
    }

    // is anyone else on this side, on the board and alive?
    getHasAllyOnBoard = (pieceIndex, teamIndex) => {
        return this.pieces.some(piece => piece.pieceIndex != pieceIndex && piece.teamIndex == teamIndex && !piece.isDead && piece.isOnTiles);
    }

    getIsPieceOnTile = ({ i, j }) => {
        return this.pieces.some(({ isDead, isOnTiles, tileIndex }) => !isDead && isOnTiles && tileIndex.i == i && tileIndex.j == j);
    }

    getIsContactDmg = (pieceIndex, { i, j }) => {
        const teamIndex = this.pieces[pieceIndex].teamIndex;
        return this.pieces.some(({ teamIndex: otherTeamIndex, dealsContactDmg, isDead, isOnTiles, tileIndex }) =>
            dealsContactDmg && otherTeamIndex != teamIndex && !isDead && isOnTiles && tileIndex.i == i && tileIndex.j == j);
    }

    // the one whose touch hurts this piece on that tile (a Kaiju, an Agent), if any
    getContactDealer = (pieceIndex, { i, j }) => {
        const teamIndex = this.pieces[pieceIndex].teamIndex;
        return this.pieces.find(({ teamIndex: otherTeamIndex, dealsContactDmg, isDead, isOnTiles, tileIndex }) =>
            dealsContactDmg && otherTeamIndex != teamIndex && !isDead && isOnTiles && tileIndex.i == i && tileIndex.j == j);
    }

    // after the walkable tiles change: 'hitOffTiles' is run on any piece left off of them
    updatePiecesForWalkableTiles(hitOffTiles) {
        this.pieces.filter(piece => !piece.isDead && piece.isOnTiles).forEach(piece => {
            piece.trimPathToWalkableTiles();
            if (!this.gameManagerProxy.getIsInBounds(piece.getTileIndex())) hitOffTiles(piece);
        });
    }

    applyDmgFromTouchedTiles(accTime) {
        this.pieces.forEach(piece => piece.applyDmgFromTouchedTiles(accTime));
    }

    getMostDmgedTeammate = (pieceIndex) => {

        const teamIndex = this.pieces[pieceIndex].teamIndex;
        const teammateIndices = this.teams[teamIndex].getTeamPiecesIndices();

        let mostDmgedTeammateIndex = pieceIndex;
        let lowestHealth = this.pieces[pieceIndex].getLives();

        teammateIndices.forEach(i => {
            const test = this.pieces[i].getLives();
            // (not one hidden or off the board: the player's own body, hidden while they play as their Kaiju in the last
            // fight, drew the Kaiju's heals off toward where it stood, among the enemy Kaiju. Jamie, mobile playtest 5, M71)
            const isThere = this.pieces[i].isVisible !== false && this.pieces[i].isOnTiles !== false;
            if (!this.pieces[i].getIsDead() && isThere && lowestHealth > test) {
                lowestHealth = test;
                mostDmgedTeammateIndex = i;
            }
        })

        return this.pieces[mostDmgedTeammateIndex];
    }

    getPieceTileIndex = (pieceIndex) => {
        const pieceTileIndex = this.pieces[pieceIndex].tileIndex;
        return pieceTileIndex;
    }

    getPlayerTeamIndex() {
        const playerTeamIndex = this.pieces[0].getTeamIndex();
        return playerTeamIndex;
    }

    getPieceTeamIndex = (pieceIndex) => {
        const teamIndex = this.pieces[pieceIndex].getTeamIndex();
        return teamIndex;
    }

    // with too few spawn tiles, the rest of the team starts beside the first
    initPlayerLocationsOnBoard(spawnTiles = []) {
        const isOnTiles = true;
        const [firstTile] = spawnTiles;
        const spareTiles = firstTile ? this.gameManagerProxy.getTilesAround(firstTile) : [];
        this.pieces.forEach((p, i) => p.initCharLocation(isOnTiles, spawnTiles[i] || spareTiles[i - spawnTiles.length]));
    }

    changeAvatar(piece, avatar) {
        piece.applyAvatar(getPieceInfo(avatar));
    }

    getTeamLeaderPiece = (pieceIndex) => {
        const teamIndex = this.pieces[pieceIndex].getTeamIndex();
        const leaderPieceIndex = this.teams[teamIndex].getTeamLeaderIndex();
        const leaderPiece = this.pieces[leaderPieceIndex];
        return leaderPiece;
    }

    getIsAllLivingPiecesFromOneTeam() {
        let winningTeamIndex = -1;
        const isOnlyOneTeamStanding = this.pieces.every(piece => {

            // do not consider dead pieces.
            if (piece.isDead)
                return true;

            /*
                init 'winningTeamIndex.'
                continue to next living piece...
            */
            if (winningTeamIndex == -1) {
                winningTeamIndex = piece.teamIndex;
                return true;

                /*
                    every living piece's teamIndex must equal the 'winningTeamIndex.'
                */
            } else {
                const isOnlyOneTeamAlive = piece.teamIndex == winningTeamIndex;
                return isOnlyOneTeamAlive;
            }
        });
        return isOnlyOneTeamStanding;
    }

    getIsSomePiecesAlive() {
        const isSomeAlive = this.pieces.some(({ isDead }) => !isDead);
        return isSomeAlive;
    }

    movePieces({ accTime, playerInputHandler }) {
        // (a piece with keys of its own: multiplayer's other player, RemoteInputHandler)
        this.pieces.forEach(p => p.movePiece({ accTime, playerInputHandler: p.inputHandler || playerInputHandler }));
    }

    // recruits walk with the team, and have no powers of their own here
    addFollower(avatar, tileIndex) {
        const piece = this.addPiece({ pieceInfo: { ...getPieceInfo(avatar), abilities: [] } });
        piece.initCharLocation(true, tileIndex);
        piece.isEmpowered = true; // a recruit walking with the team still has their powers: their tiles take their color (Jamie)
        return piece;
    }

    // called in mid-fight. they are on the team, but not one of the team's HUDs, and the fight can be lost without them.
    addRecruit(avatar, abilities) {
        const piece = this.addPiece({ pieceInfo: { ...getPieceInfo(avatar), abilities } });
        piece.isRecruit = true;
        piece.isShowHealthBarOnComponent = false; // their health is on their HUD, not over their heads
        return piece;
    }

    addPlayer({ playerAvatar, playerAbilities }) {
        const pieceInfo = { ...getPieceInfo(playerAvatar), isNpc: false, abilities: playerAbilities };
        this.addPiece({ pieceInfo });
    }

    addTeammate({ teammateAvatar, teammateAbilities }) {
        const pieceInfo = { ...getPieceInfo(teammateAvatar), abilities: teammateAbilities };
        this.addPiece({ pieceInfo });
    }

    getTeamPieces = (teamIndex) => {
        const teamPiecesIndices = this.teams[teamIndex].getTeamPiecesIndices();
        const teamPieces = teamPiecesIndices.map(pieceIndex => this.pieces[pieceIndex]);
        return teamPieces
    }

    spawnDeathPieceAtLocation = (charLocation, avatar, tileIndex, color, pieceIndex, throwVec, spriteSheetSrc) => {
        const zIndex = this.gameManagerProxy.getFlattenedArrayIndex(tileIndex);
        // a person's body is thrown. 'body' is set going by the game manager, which knows the level's scale.
        // the ghost boss down in her ghost form: her body is a ghost's too (Jamie)
        const isGhostForm = !!this.pieces[pieceIndex] && !!this.pieces[pieceIndex].isGhostForm;
        this.deathPieces.push({ key: `death ${pieceIndex} ${this.deathPieces.length}`, charLocation, avatar, zIndex, color, pieceIndex, throwVec, spriteSheetSrc, body: undefined, isGhostForm });
    }

    getIsTeamDamaged = (pieceIndex) => {
        const teamIndex = this.pieces[pieceIndex].teamIndex;
        const teammates = this.teams[teamIndex].teammateIndices;
        return teammates.some(pieceIndex => {
            const teammate = this.pieces[pieceIndex];
            return !teammate.getIsDead() && teammate.lives < teammate.maxLives;
        });
    }

    // (the Lab trap's actors, 'isActor', only fight each other, and the real pieces only each other: GameManager's
    // TRAP_ACTORS. Jamie, 2026-12-10)
    getOtherTeamsPieces = (pieceIndex) => {
        const self = this.pieces[pieceIndex];
        const teamIndex = self.teamIndex;
        const isActor = !!self.isActor;
        const otherTeamsPieces = this.pieces.filter(p => p.teamIndex != teamIndex && !!p.isActor == isActor);
        return otherTeamsPieces;
    }

    addTeam(pieceIndex) {
        const newTeam = new Team({ teamLeaderIndex: pieceIndex, teamIndex: this.teams.length, teammateIndices: [pieceIndex] });
        this.teams.push(newTeam);
    }

    removeTeam(teamIndex) {
        if (this.teams.some(t => t.teamIndex == teamIndex)) {
            this.teams.splice(teamIndex, 1);
        }
    }

    addPiece = ({ pieceClass = GameBoardPieceBase, pieceInfo, teamIndex = 0 }) => {
        const pieceIndex = this.pieces.length;

        const classInfo = { ...pieceInfo, pieceIndex, teamIndex, gameManagerProxy: this.gameManagerProxy };

        const newPiece = new pieceClass(classInfo);
        this.pieces.push(newPiece);

        // SIDE-EFFECT: create new Team if team does not exist
        if (!this.teams[teamIndex]) {
            this.addTeam(pieceIndex);
            newPiece.setIsTeamLeader(true);
        } else {
            this.teams[teamIndex].addTeammate(pieceIndex);
        }

        return newPiece;
    }

    removePiece(pieceIndex) {
        const removedPiece = this.pieces.splice(pieceIndex, 1);
        this.teams[removedPiece.teamIndex].removeTeammate(removedPiece.pieceIndex);
    }

    resetPieces() {
        this.pieces = [];
        this.teams = [];
        this.deathPieces = [];
    }
    getPieceColorsLookup() {
        // create lookup of tileindex string: '0 1' to GamePiece color for 'redrawTiles' method
        return this.pieces.filter(p => p.isOnTiles && !p.isDead && !p.isTileHidden).reduce((lookup, piece) => {
            // no powers yet: a plain white tile, till they are given some and take their color
            // the tile under them as they go, not the one they're headed for (Jamie, playtest 21: in the scripted walks
            // it lit up before they got there)
            const under = piece.charLocation && this.gameManagerProxy.getTileIndexAtCharLocation(piece.charLocation);
            const isUnderOnBoard = !!under && this.gameManagerProxy.getIsInBounds(under);
            if (!isUnderOnBoard && piece.arrivalEnd) return lookup; // walking in, still off the tiles: none lit yet
            const tile = isUnderOnBoard ? under : piece.tileIndex;
            lookup[`${tile.i} ${tile.j}`] = (piece.abilities.length || piece.isEmpowered) && !piece.isPlain ? piece.getColor() : POWERLESS_TILE_COLOR; // no powers, or none showing (the Sewers, after the ray)
            return lookup;
        }, {});
    }
    // - - - - - - - - - -
}