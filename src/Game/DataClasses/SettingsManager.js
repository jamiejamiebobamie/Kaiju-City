import { getIsSkillOpen, OUT_OF_PLAY_POWERS } from './Avatars';
import { Difficulty, GameMode, TILE_STATUSES_AND_ABILITY_DATA } from 'Utils/gameState';
import { GameBoardTileStatusAndAbilityData } from 'Game/DataClasses/GameBoard/Tile/GameBoardTileStatusAndAbilityData';
import { GameBoardPieceAbility } from 'Game/DataClasses/GameBoard/Pieces/GameBoardPieceAbility';
import { getRandomIntInRange } from 'Game/utils'

/*
    collection of settings data that may need to exist prior to Game init
*/
// names A to Z, then 0 to 9 (a letter before a digit), case aside
const NAME_RANK = char => /[a-z]/i.test(char) ? 0 : /[0-9]/.test(char) ? 1 : 2;
export const getNameOrder = (a, b) => {
    const [x, y] = [a.toLowerCase(), b.toLowerCase()];
    for (let k = 0; k < Math.min(x.length, y.length); k++) {
        if (x[k] == y[k]) continue;
        return NAME_RANK(x[k]) - NAME_RANK(y[k]) || (x[k] < y[k] ? -1 : 1);
    }
    return x.length - y.length;
};

export class SettingsManager {
    constructor() {
        this.abilityEdits = {};
        this.playerAvatar = 'guy';
        this.isTeammate = true;
        this.playerChosenAbilityElements = [];
        this.gameMode = GameMode.StoryPlusTutorial;
        this.difficulty = Difficulty.Medium;

        /*
            FLYWEIGHT of ~11 ability/status data
        */
        this.abilityAndTileStatusData = {};
    }

    getAbilityAndTileStatusData = () => {
        return this.abilityAndTileStatusData;
    }

    setTeammateAvatar(teammateAvatar) {
        this.teammateAvatar = teammateAvatar;
    }

    getTeammateAvatar() {
        if (this.teammateAvatar && this.teammateAvatar != this.playerAvatar) return this.teammateAvatar;
        return this.playerAvatar == 'guy' ? 'girl' : 'guy';
    }

    getPlayerAvatar() {
        return this.playerAvatar;
    }

    getIsTeammate() {
        return this.isTeammate;
    }

    setIsTeammate(isTeammate) {
        this.isTeammate = isTeammate;
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
    }

    getAbilityEdits() {
        return this.abilityEdits;
    }

    updateAbility(edit) {
        this.abilityEdits = { ...this.abilityEdits, ...edit };
    }

    initAbilityStatusData() {
        const abilityAndTileStatusData = TILE_STATUSES_AND_ABILITY_DATA.reduce((acc, statusData) => {
            const { appliedStatus } = statusData;
            const playerEdits = !!this.abilityEdits[appliedStatus] ? this.abilityEdits[appliedStatus] : {};
            const gameBoardTileStatusAndAbilityData = new GameBoardTileStatusAndAbilityData({ ...statusData, ...playerEdits });
            acc[appliedStatus] = gameBoardTileStatusAndAbilityData;
            return acc;
        }, {});
        this.abilityAndTileStatusData = abilityAndTileStatusData;
    }

    setAbilityEdits(abilityEdits) {
        this.abilityEdits = abilityEdits;
    }

    getSortedPlayerChosenAbilityElementsString() {
        return this.playerChosenAbilityElements;
    }

    /*
        The powers' order on the keys (Jamie, 2026-12-14, back to grouping by kind; playtest 48 had one of each kind, then
        repeating): attacks first, then defenses, then utility (escape, heal); within a kind, the shortest cooldown first;
        within the same cooldown, by name, A to Z then 0 to 9. Fire and Lightning (attacks) with Bubble (a defense) are
        1 Fire, 2 Lightning, 3 Bubble, Fire's cooldown the shorter.
    */
    setSortedPlayerChosenAbilityElementsString(abilityElements) {
        if (!Object.keys(this.abilityAndTileStatusData || {}).length) this.initAbilityStatusData(); // (the picker's picks come before any game)
        const getData = element => Object.values(this.abilityAndTileStatusData || {}).find(ability => ability.getElementUppercase && element == ability.getElementUppercase());
        const powers = (abilityElements || []).map(element => {
            const data = getData(element);
            const types = (data && data.type) || [];
            const kind = types.includes("offensive") ? 0 : types.includes("defensive") ? 1 : 2;
            return { element, kind, cooldown: (data && data.cooldownTimePlayer) || 0, name: String((data && data.activeName) || element) };
        });
        this.playerChosenAbilityElements = powers
            .sort((a, b) => a.kind - b.kind || a.cooldown - b.cooldown || getNameOrder(a.name, b.name))
            .map(({ element }) => element);
    }

    getPlayerChosenAbilities() {
        return this.playerChosenAbilityElements.map(element => {
            // I'm assuming the element is always found...
            const gameBoardPieceAbilityData = Object.values(this.abilityAndTileStatusData).find(ability => element == ability.getElementUppercase());
            return new GameBoardPieceAbility({ gameBoardPieceAbilityData });
        });
    }

    getAbilitiesFromElements(elements) {
        return elements.map(element => {
            const gameBoardPieceAbilityData = Object.values(this.abilityAndTileStatusData).find(ability => ability.element == element);
            return new GameBoardPieceAbility({ gameBoardPieceAbilityData });
        });
    }

    getThreeRandomAbilities() {
        // Kaiju Fire belongs to the Kaiju, and Water is out of play (see 'OUT_OF_PLAY_POWERS')
        const available = Object.values(this.abilityAndTileStatusData).filter(({ element }) => !OUT_OF_PLAY_POWERS.includes(element) && getIsSkillOpen(element));
        const takeFrom = abilities => {
            const unpicked = abilities.filter(ability => available.includes(ability));
            const ability = unpicked[getRandomIntInRange({ max: unpicked.length - 1 })];
            available.splice(available.indexOf(ability), 1);
            return ability;
        };

        const attackAbilities = available.filter(({ type }) => type[0] == 'offensive');
        const defensiveAbilities = available.filter(({ type }) => type[0] == 'defensive');
        const firstAbility = takeFrom(attackAbilities);
        const secondAbility = takeFrom(defensiveAbilities);
        const thirdAbility = takeFrom(available);

        return [firstAbility, secondAbility, thirdAbility].map(abilityData => {
            return new GameBoardPieceAbility({ gameBoardPieceAbilityData: abilityData });
        });
    }

    getKaijuAbilities = (accTime) => {
        // only one kaiju ability for the time being...
        const kaijuAbilityData = Object.values(this.abilityAndTileStatusData).find(({ element }) => element == 'kaijuFire')
        return [new GameBoardPieceAbility({ gameBoardPieceAbilityData: kaijuAbilityData, accTime })];
    }

    updatePlayerAvatar(playerAvatar) {
        this.playerAvatar = playerAvatar;
    }

    getDifficulty = () => {
        return this.difficulty;
    }

    updateDifficulty(difficulty = 'Medium') {
        this.difficulty = this.findKey(difficulty, Difficulty, 'Medium');
    }

    getGameMode() {
        return this.gameMode;
    }

    updateGameMode(gameMode = 'StoryPlusTutorial') {
        this.gameMode = this.findKey(gameMode, GameMode, 'StoryPlusTutorial');
    }

    findKey(key, enumObject, defaultKey) {
        const k = Object.keys(enumObject).find(k => k == key)
        return enumObject[k] != undefined ? enumObject[k] : defaultKey;
    }
}