import { getIsSkillOpen, OUT_OF_PLAY_POWERS } from './Avatars';
import { Difficulty, GameMode, TILE_STATUSES_AND_ABILITY_DATA } from 'Utils/gameState';
import { GameBoardTileStatusAndAbilityData } from 'Game/DataClasses/GameBoard/Tile/GameBoardTileStatusAndAbilityData';
import { GameBoardPieceAbility } from 'Game/DataClasses/GameBoard/Pieces/GameBoardPieceAbility';
import { getRandomIntInRange } from 'Game/utils'

/*
    collection of settings data that may need to exist prior to Game init
*/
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
        The powers' order on the keys (Jamie, playtest 48; playtest 45 had each kind in the order picked): one of each kind
        first, attack, defense, then utility (escape, heal), the kind's primary, the one with the shortest cooldown; then
        the second of a kind (the longer cooldown), and so on. No gaps: Fire and Lightning (attacks) with Bubble (a defense)
        are 1 Fire, 2 Bubble, 3 Lightning, Fire's cooldown the shorter. Even cooldowns keep the order picked.
    */
    setSortedPlayerChosenAbilityElementsString(abilityElements) {
        if (!Object.keys(this.abilityAndTileStatusData || {}).length) this.initAbilityStatusData(); // (the picker's picks come before any game)
        const getData = element => Object.values(this.abilityAndTileStatusData || {}).find(ability => ability.getElementUppercase && element == ability.getElementUppercase());
        const powers = (abilityElements || []).map((element, order) => {
            const data = getData(element);
            const types = (data && data.type) || [];
            const kind = types.includes("offensive") ? 0 : types.includes("defensive") ? 1 : 2;
            return { element, order, kind, cooldown: (data && data.cooldownTimePlayer) || 0 };
        });
        // primary, secondary, tertiary: its place among its own kind by cooldown
        const byCooldown = (a, b) => a.cooldown - b.cooldown || a.order - b.order;
        powers.forEach(power => {
            power.tier = powers.filter(other => other.kind == power.kind).sort(byCooldown).indexOf(power);
        });
        this.playerChosenAbilityElements = powers
            .sort((a, b) => a.tier - b.tier || a.kind - b.kind || byCooldown(a, b))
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