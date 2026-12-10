const PAGES = Object.freeze({
  Home: 'Home',
  Game: 'Game',
  Tutorial: 'Tutorial',
  Settings: 'Settings'
});

export const Difficulty = Object.freeze({
  Easy: 1,
  Medium: 2,
  Hard: 3,
  Xtreme: 4
});

export const GameMode = Object.freeze({
  Tutorial: -1,
  StoryPlusTutorial: 0,
  Story: 1,
  Freeplay: 2,
});

export const Bounds = Object.freeze({
  Lookup: 1,
  Grid: 2,
});

export const ZoomLvl = Object.freeze({
  NoZoom: 1,
  MediumZoom: 2,
  MaximumZoom: 3,
});


export const PLAYER_ABILITIES = {
  ice: {
    passiveName: "Inclement Weather",
    activeName: "Ice Slice",
    range: 3,
    type: ["offensive", "defensive"],
    moveSpeedModifier: true,
    displayLookup: "abilityIce",
    elementUppercase: "Ice",
    element: "ice",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTimeAI: 5000,
    cooldownTime: 4000,
    passiveDurationTime: 5000,
    color: "PaleTurquoise"
  },
  fire: {
    passiveName: "Uncontrolled Burn",
    activeName: "Wildfire",
    range: 10,
    type: ["offensive"],
    // tileCountModifier: true,
    tileCountModifier: true,
    // livesModifier: true,
    // moveSpeedModifier: true,
    //   Math.random() < .01 ? modifyStats(playerStats, toggleOff, 'numTilesModifier', 1) :
    //  modifyStats(playerStats, toggleOff, 'livesModifier', -1),
    displayLookup: "abilityFire",
    elementUppercase: "Fire",
    element: "fire",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTime: 2000,
    cooldownTimeAI: 2500,
    passiveDurationTime: 6000,
    color: "tomato"
  },
  water: {
    passiveName: "Slippery",
    activeName: "Tidal Wave",
    range: 10,
    type: ["offensive"],
    moveSpeedModifier: true,
    displayLookup: "abilityWater",
    elementUppercase: "Water",
    element: "water",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTime: 2000,
    cooldownTimeAI: 2500,
    passiveDurationTime: 4000,
    color: "#3c7fde"
  },
  wood: {
    passiveName: "Healthy",
    activeName: "Overgrowth",
    type: ["offensive"],
    livesModifier: true,
    range: 10,
    displayLookup: "abilityWood",
    elementUppercase: "Wood",
    element: "wood",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTime: 3000,
    cooldownTimeAI: 3500,
    passiveDurationTime: 5000,
    color: "Chartreuse"
  },
  lightning: {
    passiveName: "Charged Step",
    activeName: "Discharge",
    type: ["offensive"],
    moveSpeedModifier: true,
    range: 15,
    displayLookup: "abilityLightning",
    elementUppercase: "Lightning",
    element: "lightning",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTime: 2000,
    cooldownTimeAI: 3000,
    passiveDurationTime: 6000,
    color: "cyan"
  },
  death: {
    passiveName: "Blood Ritual",
    activeName: "Haunt",
    range: 10,
    type: ["offensive"],
    livesModifier: true,
    displayLookup: "abilityDeath",
    elementUppercase: "Death",
    element: "death",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTime: 2000,
    cooldownTimeAI: 2500,
    passiveDurationTime: 8000,
    color: "GhostWhite"
  },
  bubble: {
    passiveName: "Insight",
    activeName: "Dispel",
    type: ["defensive"],
    // numTilesModifier: true,
    tileCountModifier: true,
    range: 4,
    displayLookup: "abilityBubble",
    elementUppercase: "Bubble",
    element: "bubble",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTime: 1000,
    cooldownTimeAI: 1500,
    passiveDurationTime: 4000,
    color: "Thistle"
  },
  metal: {
    passiveName: "Builder",
    activeName: "Aegis",
    type: ["defensive"],
    // numTilesModifier: true,
    tileCountModifier: true,
    range: 4,
    displayLookup: "abilityMetal",
    elementUppercase: "Metal",
    element: "metal",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTime: 4000,
    cooldownTimeAI: 5000,
    passiveDurationTime: 6000,
    color: "AntiqueWhite"
  },
  glass: {
    passiveName: "Warp Energy",
    activeName: "Escape",
    range: 5,
    type: ["escape"],
    moveSpeedModifier: true,
    getPlayerIndex: k => k,
    displayLookup: "abilityGlass",
    elementUppercase: "Glass",
    element: "glass",
    isPassive: false,
    isActive: false,
    accTime: 0,
    passiveDurationTime: 4000,
    cooldownTime: 15000,
    cooldownTimeAI: 16000,
    color: "BlueViolet"
  },
  love: {
    passiveName: "Good Vibes",
    activeName: "Heal",
    type: ["heal"],
    tileCountModifier: true,
    range: 5,
    displayLookup: "abilityLove",
    elementUppercase: "Love",
    element: "love",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTimeAI: 15000,
    cooldownTime: 14000,
    passiveDurationTime: 20000,
    color: "pink"
  },
  kaijuFire: {
    passiveName: "",
    activeName: "",
    range: 30,
    type: ["offensive"],
    displayLookup: "",
    elementUppercase: "",
    element: "kaijuFire",
    isPassive: false,
    isActive: false,
    accTime: 0,
    cooldownTimeAI: 12000,
    color: "#df73ff"
  }
};
export const DEATH_TILE_STATUSES = [
  "isElectrified",
  "isOnFire",
  "isOnKaijuFire",
  "isGhosted",
  "isWooded",
  "isCold",
  "isWet"
];
export const PLAYER_CLASSES = [
  {
    elems: "Bubble,Death,Fire",
    class_name: "Dark Wizard",
    player_class_description: "You're a wizard, but evil."
  },
  {
    elems: "Bubble,Death,Glass",
    class_name: "Dark Fairy",
    player_class_description: "Evil fairy."
  },
  {
    elems: "Bubble,Death,Love",
    class_name: "Wild Mage",
    player_class_description:
      "Your powers deal with life and death ...and bubbles?"
  },
  {
    elems: "Bubble,Death,Ice",
    class_name: "Dark One",
    player_class_description: "Spooky."
  },
  {
    elems: "Bubble,Death,Lightning",
    class_name: "Dark Wizard",
    player_class_description: "Muhahaha!"
  },
  {
    elems: "Bubble,Death,Metal",
    class_name: "Undead Provisioner",
    player_class_description:
      "Even armies of the dead need provisions, like rotting meat and calcified cartilage."
  },
  {
    elems: "Bubble,Death,Wood",
    class_name: "Witch",
    player_class_description: "Don't get wet."
  },
  {
    elems: "Bubble,Fire,Glass",
    class_name: "High Wizard",
    player_class_description: "Magic!"
  },
  {
    elems: "Bubble,Fire,Love",
    class_name: "Fire Sorcerer",
    player_class_description: "Pyromaniac."
  },
  {
    elems: "Bubble,Fire,Ice",
    class_name: "War Wizard",
    player_class_description: "You were made for war."
  },
  {
    elems: "Bubble,Fire,Lightning",
    class_name: "High Wizard",
    player_class_description: "Magic!"
  },
  {
    elems: "Bubble,Fire,Metal",
    class_name: "Bomb-monger",
    player_class_description: "Free samples!"
  },
  {
    elems: "Bubble,Fire,Wood",
    class_name: "Self-made Firefighter",
    player_class_description: "You put out fires?"
  },
  {
    elems: "Bubble,Glass,Love",
    class_name: "Flighty Healer",
    player_class_description: "Run away! Run away!"
  },
  {
    elems: "Bubble,Glass,Ice",
    class_name: "Escapist",
    player_class_description: "Master of setting traps and running away."
  },
  {
    elems: "Bubble,Glass,Lightning",
    class_name: "High Wizard",
    player_class_description: "Magic!"
  },
  {
    elems: "Bubble,Glass,Metal",
    class_name: "Fortifier",
    player_class_description: "Who hurt you?"
  },
  {
    elems: "Bubble,Glass,Wood",
    class_name: "Iris",
    player_class_description: "Rainbow-rider!"
  },
  {
    elems: "Bubble,Love,Ice",
    class_name: "Alchemist",
    player_class_description: "Practice temperance in all things."
  },
  {
    elems: "Bubble,Love,Lightning",
    class_name: "Magician",
    player_class_description: "Magical jack-of-all trades."
  },
  {
    elems: "Bubble,Love,Metal",
    class_name: "Healer",
    player_class_description: "Full defensive build."
  },
  {
    elems: "Bubble,Love,Wood",
    class_name: "Archdruid",
    player_class_description: "Nature calls!"
  },
  {
    elems: "Bubble,Ice,Lightning",
    class_name: "Fury",
    player_class_description: "Ahhh!"
  },
  {
    elems: "Bubble,Ice,Metal",
    class_name: "Cold King",
    player_class_description: "You rule an icy throne."
  },
  {
    elems: "Bubble,Ice,Wood",
    class_name: "Trapper",
    player_class_description: "Master of setting traps and running away."
  },
  {
    elems: "Bubble,Lightning,Metal",
    class_name: "Elemental Archer",
    player_class_description:
      "Your elemental arrows fly in all directions. Watch out!"
  },
  {
    elems: "Bubble,Lightning,Wood",
    class_name: "Red Mage",
    player_class_description: "You make this look good."
  },
  {
    elems: "Bubble,Metal,Wood",
    class_name: "Scientist",
    player_class_description:
      "You bend the artifical and the natural to your will!"
  },
  {
    elems: "Death,Fire,Glass",
    class_name: "Infernalist",
    player_class_description: "Devil deals."
  },
  {
    elems: "Death,Fire,Love",
    class_name: "Chaos Sorcerer",
    player_class_description: "You kiss boo-boos as much as you cause them."
  },
  {
    elems: "Death,Fire,Ice",
    class_name: "Deathdealer",
    player_class_description: "As lethal as a buzzsaw."
  },
  {
    elems: "Death,Fire,Lightning",
    class_name: "Warlock",
    player_class_description: "You are morally ambiguous."
  },
  {
    elems: "Death,Fire,Metal",
    class_name: "Death Knight",
    player_class_description: "Chivalry truly is dead."
  },
  {
    elems: "Death,Fire,Wood",
    class_name: "War Druid",
    player_class_description: "Nature's warrior."
  },
  {
    elems: "Death,Glass,Love",
    class_name: "Psychopomp",
    player_class_description: "You travel between life and death."
  },
  {
    elems: "Death,Glass,Ice",
    class_name: "Necromancer",
    player_class_description: "Standard bastard."
  },
  {
    elems: "Death,Glass,Lightning",
    class_name: "Duelist",
    player_class_description: "You're ready for a fight."
  },
  {
    elems: "Death,Glass,Metal",
    class_name: "Necromancer",
    player_class_description:
      "Hide in your keep and send out your undead minions to attack."
  },
  {
    elems: "Death,Glass,Wood",
    class_name: "Grim Reaper",
    player_class_description:
      "Not the real grim reaper, but your enemies can't tell the difference."
  },
  {
    elems: "Death,Love,Ice",
    class_name: "Ice Healer",
    player_class_description: "Skilled in healing and icy death."
  },
  {
    elems: "Death,Love,Lightning",
    class_name: "Dark Sorcerer",
    player_class_description: "Evil sorcerer."
  },
  {
    elems: "Death,Love,Metal",
    class_name: "Forsaken Paladin",
    player_class_description: "No longer good."
  },
  {
    elems: "Death,Love,Wood",
    class_name: "Undead Shaman",
    player_class_description: "Rotting flesh hangs off of you."
  },
  {
    elems: "Death,Ice,Lightning",
    class_name: "Undead Pirate",
    player_class_description: "Yar!"
  },
  {
    elems: "Death,Ice,Metal",
    class_name: "Draugr",
    player_class_description: "An icy undead warrior."
  },
  {
    elems: "Death,Ice,Wood",
    class_name: "Undertaker",
    player_class_description: "They call you the Undertaker!"
  },
  {
    elems: "Death,Lightning,Metal",
    class_name: "Necro, Electric Archer",
    player_class_description: "The name says it all."
  },
  {
    elems: "Death,Lightning,Wood",
    class_name: "Arcane Avenger",
    player_class_description: "You have an origin story."
  },
  {
    elems: "Death,Metal,Wood",
    class_name: "Vale Knight",
    player_class_description: "You protect the land you were born on."
  },
  {
    elems: "Fire,Glass,Love",
    class_name: "Fire Mage",
    player_class_description: "Heals and fireballs."
  },
  {
    elems: "Fire,Glass,Ice",
    class_name: "Wizard",
    player_class_description: "You're a standard wizard. Pew pew."
  },
  {
    elems: "Fire,Glass,Lightning",
    class_name: "Wizard",
    player_class_description: "You're a standard wizard. Pew pew."
  },
  {
    elems: "Fire,Glass,Metal",
    class_name: "Archon",
    player_class_description: "You're a seraphim of fire."
  },
  {
    elems: "Fire,Glass,Wood",
    class_name: "Hedge Eccentric",
    player_class_description: "A liminal fighter."
  },
  {
    elems: "Fire,Love,Ice",
    class_name: "Sorcerer",
    player_class_description: "You're a standard sorcerer."
  },
  {
    elems: "Fire,Love,Lightning",
    class_name: "Wizard Apprentice",
    player_class_description: "You're new."
  },
  {
    elems: "Fire,Love,Metal",
    class_name: "Crusader",
    player_class_description: "For God's glory!"
  },
  {
    elems: "Fire,Love,Wood",
    class_name: "Harvester",
    player_class_description: "A controlled burn heals the land."
  },
  {
    elems: "Fire,Ice,Lightning",
    class_name: "Elementalist",
    player_class_description: "They said you could never master them all."
  },
  {
    elems: "Fire,Ice,Metal",
    class_name: "Enchanter",
    player_class_description: "Enchanted barricades and elemental attacks."
  },
  {
    elems: "Fire,Ice,Wood",
    class_name: "Hag",
    player_class_description: "Scary lady. You make a mean stew."
  },
  {
    elems: "Fire,Lightning,Metal",
    class_name: "Battlemage",
    player_class_description: "You were made for battle."
  },
  {
    elems: "Fire,Lightning,Wood",
    class_name: "Trickster",
    player_class_description: "Tricky."
  },
  {
    elems: "Fire,Metal,Wood",
    class_name: "Blacksmith",
    player_class_description: "The battlefield: your glorious creation!"
  },
  {
    elems: "Glass,Love,Ice",
    class_name: "Interloper",
    player_class_description: "Never in one place long."
  },
  {
    elems: "Glass,Love,Lightning",
    class_name: "Valkyrie",
    player_class_description: "Sheild-maiden of Valahala! I salute you!"
  },
  {
    elems: "Glass,Love,Metal",
    class_name: "Cleric",
    player_class_description: "Full defensive build."
  },
  {
    elems: "Glass,Love,Wood",
    class_name: "Weakling",
    player_class_description: "You're a weakling. I doubt you'll win."
  },
  {
    elems: "Glass,Ice,Lightning",
    class_name: "Weather Witch",
    player_class_description: "Dangerous at all ranges."
  },
  {
    elems: "Glass,Ice,Metal",
    class_name: "Sherpa",
    player_class_description: "Even monsters follow you."
  },
  {
    elems: "Glass,Ice,Wood",
    class_name: "Trapper",
    player_class_description: "Master of setting traps and running away."
  },
  {
    elems: "Glass,Lightning,Metal",
    class_name: "Phalanx",
    player_class_description: "No one is getting through your defense."
  },
  {
    elems: "Glass,Lightning,Wood",
    class_name: "Traveller",
    player_class_description: "You get around."
  },
  {
    elems: "Glass,Metal,Wood",
    class_name: "Gardener",
    player_class_description:
      "You shape the landscape to your green thumb's curve."
  },
  {
    elems: "Love,Ice,Lightning",
    class_name: "Soothsayer",
    player_class_description: "Austere, yet loving."
  },
  {
    elems: "Love,Ice,Metal",
    class_name: "Icy Settler",
    player_class_description: "Icy endeavours across the arctic."
  },
  {
    elems: "Love,Ice,Wood",
    class_name: "Hedge Witch",
    player_class_description:
      "Your magic is as wild as nature, but you have a good heart."
  },
  {
    elems: "Love,Lightning,Metal",
    class_name: "Enchanted Archer",
    player_class_description: "Not like the other archers."
  },
  {
    elems: "Love,Lightning,Wood",
    class_name: "Nurturing Druid",
    player_class_description: "Yay!"
  },
  {
    elems: "Love,Metal,Wood",
    class_name: "Ranger",
    player_class_description: "Strider? The ranger?"
  },
  {
    elems: "Ice,Lightning,Metal",
    class_name: "Stormcaller",
    player_class_description: "You call the storms, but do they pick up?"
  },
  {
    elems: "Ice,Lightning,Wood",
    class_name: "Vengeful Druid",
    player_class_description: "You are nature's wrath!"
  },
  {
    elems: "Ice,Metal,Wood",
    class_name: "Tundra Ranger",
    player_class_description: "A ranger, only colder."
  },
  {
    elems: "Lightning,Metal,Wood",
    class_name: "Urban Ranger",
    player_class_description: "Urban camo."
  }
];

export const TUTORIAL_GAMEBOARD_CORNER_TILE_INDICES = [
  // bottom-left:
  {
    "i": 0,
    "j": 9
  },
  // top-left: 
  {
    "i": 0,
    "j": 0
  },
  // top-right:    
  {
    "i": 23,
    "j": 0
  },
  // bottom-right:
  {
    "i": 23,
    "j": 9
  }
]
export const BASE_PLAYER_STATS = {
  isHealed: false,
  isTeleported: false,
  color: "#55AAff",
  gender: "guy",
  dir: "idle",
  isThere: true,
  lives: 4,
  moveSpeed: 7,//6,
  isOnTiles: true,
  isKaiju: false,
  isDead: false,
  lastDmg: 0,
  livesModifier: 0,
  numTilesModifier: 0,
  tileCountModifier: 0,
  moveSpeedModifier: 0,
  playerClass: "",
  playerClassDescription: "",
  elements: "",
  isMovementKeyInput: false
};

export const ICON_LOOKUP = {
  love: "fa-gratipay",
  glass: "fa-tencent-weibo",
  fire: "fa-fire",
  water: "fa-fa-exclamation-triangle",
  wood: "fa-tree",
  lightning: "fa-hourglass-half",
  death: "fa-heartbeat",
  bubble: "fa-universal-access",
  metal: "fa fa-wrench",
  ice: "fa-thermometer-quarter"
};

export const MAX_ROWS = 36;
export const MAX_COLS = 24;

export const TILE_DIRS = [
  "up",
  "up right",
  "down right",
  "down",
  "down left",
  "up left"
];
export const TILE_DIR_NORM_VECS = [
  { x: 0, y: -1 },
  { x: 0.868, y: -0.496 },
  { x: 0.868, y: 0.496 },
  { x: 0, y: 1 },
  { x: -0.868, y: 0.496 },
  { x: -0.868, y: -0.496 }
];
export const TILE_DIR_ROTATIONS_IN_DEGREES = [
  180, // up
  -135, // up right
  -45, // down right,
  0, // down
  45, // down left
  135, // up right
];

export const ICON_ROTATION_METHODS = {
  returnValue: v => v,
  addNeg240: v => v - 240,
  addNeg240AndRandRotByIJ: (v, _, __, ___, i, j) => v - 240 + (i % 2 ? -1 : 1) * j % 15,// + 60 * (updateKey % 2 === 0) ? -1 : 1;
  shiver10: v => Math.random() * 10 * (Math.random() > .5 ? -1 : 1),// + 60 * (updateKey % 2 === 0) ? -1 : 1;
  rotate360ByCount: (v, count, startCount) => v + (count / startCount) * 360,
  rotate360ByUpdateKey: (v, _, __, updateKey) => updateKey % 360,
  doNotRotate: _ => 0,
  add180: v => v + 180
}



export const PIECES_INFO = {
  'guy': {
    color: "#55AAff",
    spriteSheetSrc: 'spritesheet/player.png',
    deadSpriteSrc: 'dead_player.png',
    avatar: 'guy'
  },
  'girl': {
    color: "#fff755",
    spriteSheetSrc: 'spritesheet/teammate.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'girl'
  },
  'rival_guy': {
    color: "#68e33b",
    spriteSheetSrc: 'spritesheet/rival_guy.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'rival_guy'
  },
  'rival_girl': {
    color: "#db1102",
    spriteSheetSrc: 'spritesheet/rival_girl.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'rival_girl'
  },
  'kaiju': {
    color: "#bf40bf",
    spriteSheetSrc: 'spritesheet/kaiju_sprite2.png',
    deadSpriteSrc: 'spritesheet/burning_kaiju_sprite.png',
    avatar: 'kaiju'
  }
  ,
  'agent': {
    color: "#bf40bf",
    spriteSheetSrc: 'spritesheet/agent.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'agent'
  },
  'hazmat': {
    color: "#e8eef2",
    spriteSheetSrc: 'spritesheet/hazmat.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'hazmat'
  },
  'punk': {
    color: "#a6ff1a", // acid green
    spriteSheetSrc: 'spritesheet/punk.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'punk'
  },
  'black_female': {
    color: "#ff1a0d",
    spriteSheetSrc: 'spritesheet/black_female.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'black_female'
  },
  'mermaid': {
    color: "#ff1464",
    spriteSheetSrc: 'spritesheet/mermaid.png',
    deadSpriteSrc: 'dead_teammate.png',
    avatar: 'mermaid'
  }
};


/*
  The tile-status hierarchy: when statuses meet on a tile, the lowest rank wins.
  Equal ranks are settled at random.
*/
export const TILE_STATUS_RANKS = {
  isTeleportTile: 0,
  isHealing: 1,
  isBubble: 2,
  isCharming: 2.5, // below Dispel, above Lightning
  isGhosted: 3,
  isElectrified: 4,
  isCold: 5,
  isShielded: 6,
  isOnFire: 7,
  isOnKaijuFire: 7,
  isWet: 8,
  isWooded: 9,
  isPhaseGhost: 3, // the ghost boss's ring: the same as Haunt's ghosts
  isSeaGhost: 9.5, // the Aquarium's sea creatures: below every power, above the water
  isFlood: 10 // the Aquarium's water: the lowest of all
};

/*
  How often the game updates, in milliseconds of game time.
  maxCatchUpMs caps how much game time one frame can run.
*/
export const GAME_TICK = {
  pieceMs: 110,
  tileMs: 160,
  maxCatchUpMs: 500,
  // a crowded fight on a touch screen (level.isBusyFight): at most two piece ticks after a slow frame, not four or five,
  // so one slow frame doesn't make the next slower still; a struggling phone plays it in brief slow motion instead
  // (Jamie, 2026-12-10)
  busyCatchUpMs: 230
};

export const TILE_STATUSES = ['isTeleportTile', 'isHealing', 'isBubble', 'isCharming', 'isGhosted', 'isElectrified', 'isCold', 'isShielded', 'isOnFire', 'isOnKaijuFire', 'isWet', 'isWooded', 'isPhaseGhost', 'isSeaGhost', 'isFlood'];

const ABILITY_ON_COOLDOWN_ICON = "fa-spinner";

export const TILE_STATUSES_AND_ABILITY_DATA = [
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isCharming',

    range: 20, // count / startCount / totalCount
    area: 1, // numTiles
    dmgAmt: 0, // it does no dmg: it turns whoever it touches

    bounceCountResetVal: 8, // after status reflection, set the count to this number if greater than this number

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    isLeaveTrail: false,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [],
    isTracking: [{ tickFrom: 0, tickTo: 20 }],
    // - - - - - - -

    // TICK EVENTS -
    isSpread: [],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - -

    // AI data - - - -
    type: ["offensive"],
    desiredAIRange: 12,
    cooldownTimePlayer: 12000,
    cooldownTimeAI: 12000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    modifierVal: 0, // Spurned is on the charmed piece: see 'updateCharm'
    fieldToModify: '',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "#ff7ad9",
    displayLookup: "abilityWink",
    element: "wink",

    activeIcon: "fa-two-hearts",
    passiveIcon: "fa-two-hearts",

    activeName: "Charm",
    activeDesc: "Send out a false heart that seeks out the closest enemy",
    activeEffect1: "On overlap, the enemy will fight for you for a while",

    passiveName: "Spurned",
    // passiveDesc: "Hell hath no fury...",
    // passiveEffect1: "When Charmed wears off, the once-charmed enemy will viciously seek out and attack the charmer",
    passiveDesc: "When the effect ends, the once-charmed enemy will viciously seek out and attack the charmer",
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: ''
  },

  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isCold',
    range: 25, // count / startCount / totalCount
    area: 6, // numTiles
    dmgAmt: 1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 8, // after status reflection, set the count to this number if greater than this number

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: true,

    // TICK RANGES -
    isRotating: [{ tickFrom: 1, tickTo: 7 }],
    isConserveDirections: [],
    isTracking: [{ tickFrom: 8, tickTo: 25 }],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["offensive"],//, "defensive"], // ??
    desiredAIRange: 5,
    cooldownTimePlayer: 4000,
    cooldownTimeAI: 5000,
    passiveDurationTime: 5000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    modifierVal: -1,
    fieldToModify: 'moveSpeedModifier',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "PaleTurquoise",
    displayLookup: "abilityIce",
    element: "ice",

    rotationShift: 'rotate360ByCount',

    activeIcon: "fa-snowflake-o",
    passiveIcon: "fa-thermometer-quarter",

    activeName: "Ice Slice",
    activeDesc: "Conjure a vortex of ice that hunts your closest enemy", // draft (2026-11-15: it said "stationary", but it pursues)
    activeEffect1: "",

    passiveName: "Inclement Weather",
    // passiveDesc: "The forecast calls for snow",
    // passiveEffect1: "-1 speed",
    passiveDesc: "-1 speed",
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isOnFire',
    range: 16, // count / startCount / totalCount. mid range: casting again soon after takes it further
    area: 3, // numTiles
    dmgAmt: 1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 3, // after status reflection, set the count to this number if greater than this number

    /*
      TO-DO: 
        implement custom bounce logic...
        fire should only be reflected "upward"
        reflected dirs should should only be: "up", "upLeft", "upRight", etc.      
    */
    bounceLogic: undefined,

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: true,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [{ tickFrom: 0, tickTo: 25 }],
    isTracking: [],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    isWall: true,
    hasSmokeOnBounce: true, // fire that hits the edge of the map burns out as smoke
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["offensive"],
    desiredAIRange: 10,
    cooldownTimePlayer: 2000,
    cooldownTimeAI: 2500,
    passiveDurationTime: 6000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    isPassiveRefreshed: true,
    castStack: { rangePerStack: 3, maxStacks: 4 }, // 16, then 19, 22, 25 and at most 28
    modifierVal: 0,
    fieldToModify: '',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "tomato",
    displayLookup: "abilityFire",
    element: "fire",

    rotationShift: 'doNotRotate',

    activeIcon: "fa-free-code-camp",
    passiveIcon: "fa-fire",

    activeName: "Wildfire",
    activeDesc: "Create a single, lateral line of fire that travels in the direction of your closest enemy",
    // activeEffect1: "Fire travels in the direction of your closest enemy",
    activeEffect1: "",

    passiveName: "Uncontrolled Burn",
    // passiveDesc: "You've cleared a path...",
    // passiveEffect1: "Cast again within 6 seconds: +3 range each time, up to +12. Fire that hits the edge burns out as smoke",
    passiveDesc: "Adds +3 range to Wildfire for the next 6 seconds",
    passiveEffect1: "Effect stacks up to 4 times",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isWet',
    range: 15, // count / startCount / totalCount
    area: 3, // numTiles
    dmgAmt: 1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 8, // after status reflection, set the count to this number if greater than this number

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: true,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [{ tickFrom: 0, tickTo: 15 }],
    isTracking: [],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [0, 5], // the first wave rolls back, then turns at tick 5
    isWall: true,
    hasForwardWave: true, // like waves on a beach: the second only comes forward
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["offensive"],
    desiredAIRange: 8,
    cooldownTimePlayer: 2000,
    cooldownTimeAI: 2500,
    passiveDurationTime: 4000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    isPassiveRefreshed: true,
    modifierVal: 1,
    fieldToModify: 'slipperyModifier', // you slide a tile further when you stop
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "#3c7fde",
    displayLookup: "abilityWater",
    element: "water",

    rotationShift: 'returnValue',

    activeIcon: "fa-tint",
    passiveIcon: "fa-exclamation-triangle",

    activeName: "Tidal Wave",
    activeDesc: "Send two waves of water, one after the other",
    activeEffect1: "The first rolls back before it comes in. Both travel toward your closest enemy",

    passiveName: "Slippery",
    passiveDesc: "...when wet. Exercise caution.",
    passiveEffect1: "For 4 seconds after casting, you stop one tile later",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isWooded',

    range: 25, // count / startCount / totalCount
    area: 6, // numTiles
    dmgAmt: 1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 8, // after status reflection, set the count to this number if greater than this number

    /*
      TO-DO: 
        implement custom bounce logic...
        ivy should repeat start behavior
        ie, (1) ignore target, spread outward
          in all directions (~3) briefly,
          (2) then condense to 1 direction, tracking target.
              new target may be acquired on after bounce?      
    */
    bounceLogic: undefined,

    isPersistent: true, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: true,

    // TICK RANGES -
    isRotating: [],
    // shoot in all (6) directions at TICK 0
    isConserveDirections: [],
    isTracking: [{ tickFrom: 2, tickTo: 25 }],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    trailTicks: 25,
    branchCount: 3,
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["offensive"],
    desiredAIRange: 8,
    cooldownTimePlayer: 3000,
    cooldownTimeAI: 3500,
    passiveDurationTime: 5000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    modifierVal: 1,
    fieldToModify: 'livesModifier',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "Chartreuse",
    displayLookup: "abilityWood",
    element: "wood",

    rotationShift: 'addNeg240',

    activeIcon: "fa-leaf",
    passiveIcon: "fa-tree",

    activeName: "Overgrowth",
    activeDesc: "Poison ivy travels to your closest enemy",
    activeEffect1: "Status remains on the tile until walked on",

    passiveName: "Healthy",
    // passiveDesc: "You're extra healthy from all the vegetables",
    // passiveEffect1: "+1 health",
    passiveDesc: "+1 health",
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isElectrified',

    range: 15, // count / startCount / totalCount
    area: 3, // numTiles
    dmgAmt: 1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 3,

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: true,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [],
    isTracking: [],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [{ tick: 0, area: 3 }, { tick: 3, area: 3 }],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["offensive"],
    desiredAIRange: 15,
    cooldownTimePlayer: 2000,
    cooldownTimeAI: 3000,
    passiveDurationTime: 6000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    modifierVal: 2,
    fieldToModify: 'moveSpeedModifier',
    maxPassiveStacks: 3, // each cast's +2 stacks, up to three at once (+6); a fourth takes over the oldest (Jamie, playtest 23)
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "cyan",
    displayLookup: "abilityLightning",
    element: "lightning",

    rotationShift: 'returnValue',

    activeIcon: "fa-bolt",
    passiveIcon: "fa-hourglass-half",

    activeName: "Discharge",
    activeDesc: "Cast 3 bolts of lightning in the direction of your closest enemy",
    activeEffect1: "Bolts ricochet off the walls of the map",

    passiveName: "Charged Step",
    // passiveDesc: "Electrical energy courses through your body",
    // passiveEffect1: "+2 speed",
    passiveDesc: "+2 speed",
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isGhosted',

    range: 30, // count / startCount / totalCount
    area: 1, // numTiles
    dmgAmt: 1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 8, // after status reflection, set the count to this number if greater than this number

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: false,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [],
    isTracking: [{ tickFrom: 0, tickTo: 30 }],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["offensive"],
    desiredAIRange: 15,
    cooldownTimePlayer: 2600,
    cooldownTimeAI: 2500,
    passiveDurationTime: 8000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    modifierVal: -1,
    fieldToModify: 'livesModifier',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "GhostWhite",
    displayLookup: "abilityDeath",
    element: "death",

    rotationShift: 'add180',

    activeIcon: "fa-snapchat-ghost",
    passiveIcon: "fa-heartbeat",

    activeName: "Haunt",
    activeDesc: "Shoot a ghost at your closest enemy",
    activeEffect1: "",

    passiveName: "Lichdom",
    // passiveDesc: "Power comes at a price.",
    // passiveEffect1: "-1 health",

    passiveDesc: "-1 health",
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isBubble',

    range: 7, // count / startCount / totalCount
    area: 6, // numTiles
    dmgAmt: 0, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 3, // after status reflection, set the count to this number if greater than this number

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: false,

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: false,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [{ tickFrom: 0, tickTo: 0 }],
    isTracking: [],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["defensive"],
    desiredAIRange: 15,
    cooldownTimePlayer: 1000,
    cooldownTimeAI: 1500,
    passiveDurationTime: 4000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    isCleanSlate: true, // its passive is a drawback: a Dispel ends your other powers' passives
    modifierVal: 0,
    fieldToModify: '',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "Thistle",
    displayLookup: "abilityBubble",
    element: "bubble",

    rotationShift: 'rotate360ByCount',

    activeIcon: "fa-question-circle-o",
    passiveIcon: "fa-universal-access",

    activeName: "Dispel",
    activeDesc: "Clears all tile effects around you",
    // activeEffect1: "Clears both positive and negative statuses",
    activeEffect1: "",

    passiveName: "Clean Slate",
    // passiveDesc: "Squeaky clean!", // (Jamie, 2026-11-15; was "...they fade and die.", from its old passive)
    // passiveEffect1: "A Dispel ends your other powers' passives",
    passiveDesc: "Removes beneficial passives and ends those active powers' cooldowns", // (Jamie, 2026-11-15; was "...they fade and die.", from its old passive)
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isShielded',

    range: 2, // count / startCount / totalCount
    area: 6, // numTiles
    dmgAmt: 0, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 0, // after status reflection, set the count to this number if greater than this number

    isPersistent: true, // do not delete status from if 'currCount' is 0
    isBouncy: false, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: true,
    trailTicks: 50, // shields fade after 50 tile updates, about 8 seconds

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [],
    isTracking: [],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["defensive"],
    desiredAIRange: 4,
    cooldownTimePlayer: 4000,
    cooldownTimeAI: 5000,
    passiveDurationTime: 7000, // longer than the cooldown, so the next Shield can be buffed
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    isPassiveRefreshed: true,
    buffedCastBonus: { range: 1, trailTicks: 25 }, // one ring wider, and about 4 seconds longer
    modifierVal: 0,
    fieldToModify: '',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "AntiqueWhite",
    displayLookup: "abilityMetal",
    element: "metal",

    rotationShift: 'doNotRotate',

    activeIcon: "fa-shield",
    passiveIcon: "fa-wrench",

    activeName: "Aegis",
    activeDesc: "Create an area of protection around you. Blocking many ranged attacks",
    activeEffect1: "Shields fade after 8 seconds and when walked on",

    passiveName: "Seasoned Builder",
    // passiveDesc: "You are prolific",
    // passiveEffect1: "Shield again soon after: +1 range, lasts 4 seconds longer",
    passiveDesc: "Increases the range of your next Aegis by +1",
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isTeleportTile',

    range: 0, // count / startCount / totalCount
    area: 0, // numTiles
    dmgAmt: 0, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 0, // after status reflection, set the count to this number if greater than this number

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: false, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: false,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [],
    isTracking: [],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["escape"],
    desiredAIRange: 5,
    cooldownTimePlayer: 10500,
    cooldownTimeAI: 11200,
    passiveDurationTime: 4000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: false,
    wormholeMs: 8000, // the wormhole left behind: anyone can use it, both ways, until it closes (8 s: Jamie, playtest 46; was 6)
    modifierVal: 0,
    fieldToModify: '',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "BlueViolet",
    displayLookup: "abilityGlass",
    element: "glass",

    rotationShift: 'doNotRotate',

    activeIcon: "fa-ravelry",
    passiveIcon: "fa-tencent-weibo",

    activeName: "Escape",
    activeDesc: "Instantly travel to a safe tile in the direction you select",
    activeEffect1: "",

    passiveName: "Wormhole",
    passiveDesc: "You leave a hole in space behind you",
    // passiveEffect1: "Leaves a two-way wormhole for 6 seconds",
    passiveEffect1: "Anyone can follow",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },

  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isHealing',

    range: 20, // count / startCount / totalCount
    area: 1, // numTiles
    dmgAmt: -1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 8, // after status reflection, set the count to this number if greater than this number

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: false,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [],
    isTracking: [{ tickFrom: 0, tickTo: 20 }],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["heal"],
    desiredAIRange: 10,
    cooldownTimePlayer: 14000,
    cooldownTimeAI: 15000,
    passiveDurationTime: 20000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    modifierVal: 0, // just vibes, on purpose
    fieldToModify: '',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "#ff2a3c",
    displayLookup: "abilityLove",
    element: "love",

    rotationShift: 'doNotRotate', // the red cross stays upright (Jamie)

    activeIcon: "fa-plus",
    passiveIcon: "fa-gratipay",

    activeName: "Heal",
    activeDesc: "Heal your teammate or yourself",
    activeEffect1: "Heal targets the teammate with the least health",

    passiveName: "Good Vibes",
    // passiveDesc: "Everyone feels a little better about themselves. Statistically, nothing changes.",
    // passiveEffect1: "No effect. Just vibes.",
    passiveDesc: "Teamwork makes the dream work",
    passiveEffect1: "",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },
  {
    // TILE STATUS data - - - - - - - - - - - - - - - - -
    appliedStatus: 'isOnKaijuFire',
    range: 15, // count / startCount / totalCount
    area: 3, // numTiles
    dmgAmt: 1, // amt of dmg done to Piece when piece is on a tile with the status

    bounceCountResetVal: 3, // after status reflection, set the count to this number if greater than this number

    /*
      TO-DO: 
        implement custom bounce logic...
        fire should only be reflected "upward"
        reflected dirs should should only be: "up", "upLeft", "upRight", etc.      
    */
    bounceLogic: undefined,

    isPersistent: false, // do not delete status from if 'currCount' is 0
    isBouncy: true, // reflect status back onto gameboard if status goes off board

    /*
      if true, when status moves to adjacent tile,
      leave the status on the current tile with a count of 0.

      "trail" will be deleted next update if 'isPersistent' is false.
    */
    isLeaveTrail: true,

    // TICK RANGES -
    isRotating: [],
    isConserveDirections: [{ tickFrom: 0, tickTo: 15 }],
    isTracking: [],
    // - - - - - - -

    // TICK EVENTS - 
    isSpread: [],
    isReverseDirection: [],
    isWall: true,
    // - - - - - - - - - - - - - - - - - - - - - - - - - 

    // AI data - - - -
    type: ["offensive"],
    desiredAIRange: 30,
    cooldownTimePlayer: 10000,
    cooldownTimeAI: 12000,
    passiveDurationTime: 20000,
    // - - - - - - - -

    // PASSIVE ability data
    isTriggerPassiveImmediately: true,
    modifierVal: 0, // off for now: needs a different passive
    fieldToModify: 'tileCountModifier',
    // - - - - - - - - - - -

    // UI data - - - - - - - - - -
    color: "#df73ff",
    displayLookup: "abilityFire",
    element: "kaijuFire",

    rotationShift: 'doNotRotate',

    activeIcon: "fa-free-code-camp",
    passiveIcon: "fa-fire",

    activeName: "Wildfire",
    activeDesc: "Create a single, lateral line of fire",
    activeEffect1: "Fire travels in the direction of your closest enemy",

    passiveName: "Uncontrolled Burn",
    passiveDesc: "You've cleared a path...",
    passiveEffect1: "No effect for now",

    activeEffect2: '',
    passiveEffect2: '',
    // - - - - - - - - - - - - - -
  },

  // - - - the bosses' own statuses: not powers anyone picks (see OUT_OF_PLAY_POWERS) - - -
  {
    // the Rooftop ghost boss's ring (GhostBoss.ts): it puts its ghosts on tiles, even where there are none to walk on
    appliedStatus: 'isPhaseGhost',
    range: 1,
    area: 1,
    dmgAmt: 0, // the ring itself costs the health point it hits (GhostBoss.ts), once per ghost
    isPersistent: true, // it stays until the ring moves it
    isBouncy: false,
    isLeaveTrail: false,
    isRotating: [],
    isConserveDirections: [],
    isTracking: [],
    isSpread: [],
    isReverseDirection: [],
    type: ["offensive"],
    color: "GhostWhite",
    displayLookup: "abilityDeath",
    element: "phaseGhost",
    activeIcon: "", // the ring draws its own ghost on the tile
    passiveIcon: "",
    activeName: "Phase Ghost",
    activeDesc: "",
    passiveName: "",
    passiveDesc: ""
  },
  {
    // the Aquarium's sea creatures (AquariumFlood.ts): Haunt's ghost on the tiles, kept to the flooded floor.
    // they chase softly: a step can turn only so far ('turnSteps'), so they overshoot and come about.
    appliedStatus: 'isSeaGhost',
    range: 70, // count / startCount / totalCount
    area: 1,
    dmgAmt: 1,
    bounceCountResetVal: 20,
    isPersistent: false,
    isBouncy: true,
    isLeaveTrail: false,
    isRotating: [],
    isConserveDirections: [],
    isTracking: [{ tickFrom: 0, tickTo: 70 }],
    turnSteps: 1, // a sixth of a turn at most, each step
    isSpread: [],
    isReverseDirection: [],
    type: ["offensive"],
    color: "#5fd0ff",
    displayLookup: "abilityWater",
    element: "seaGhost",
    activeIcon: "", // each one is a sea creature of its own (its cast's 'seaIcon')
    rotationShift: 'add180', // turned the way it swims, as Haunt's ghost is (Jamie)
    passiveIcon: "",
    activeName: "Sea Creature",
    activeDesc: "",
    passiveName: "",
    passiveDesc: ""
  },
  {
    // the Aquarium's flood (AquariumFlood.ts): water on the tiles. it only slows. any power washes it away.
    appliedStatus: 'isFlood',
    range: 1,
    area: 1,
    dmgAmt: 0,
    isPersistent: true, // it stays until the flood moves or drains it
    isBouncy: false,
    isLeaveTrail: false,
    isRotating: [],
    isConserveDirections: [],
    isTracking: [],
    isSpread: [],
    isReverseDirection: [],
    type: ["utility"],
    color: "#3c7fde",
    displayLookup: "abilityWater",
    element: "flood",
    activeIcon: "fa-tint",
    rotationShift: 'returnValue', // the drop points the way the water runs (down is 0 degrees: the drop's own point)
    passiveIcon: "",
    activeName: "Flood",
    activeDesc: "",
    passiveName: "",
    passiveDesc: ""
  }
]

export const ABILITY_KEY_MAPPINGS = [
  // PLAYER ABILITIES - - -
  `Digit1`,
  `Digit2`,
  `Digit3`,

  // TEAMMATE_1 ABILITIES - - -
  `Digit4`,
  `Digit5`,
  `Digit6`,

  // 4 to 0: the player's Kaiju's powers, at the end only (Jamie, 2026-11-24). (7 to 9 called in recruits once: Recruit Calls, removed)
  `Digit7`,
  `Digit8`,
  `Digit9`,
  `Digit0`
];

// the number row or the numpad
export const ABILITY_KEY_CODES = ABILITY_KEY_MAPPINGS.flatMap(code => [code, code.replace('Digit', 'Numpad')]);
