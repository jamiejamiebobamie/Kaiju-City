import NAMES_FILE from './characterNames.json';

/*
  The characters' own names (Jamie, playtest 46): in place of their archetypes, Guy is Brett, Girl Kate, Punk Guy Spike,
  Ghost Girl Zora, the Aquarium Worker Summer, the Hazmat Worker Bob and the Agent "Agent Smith" (his clones, "Agent
  Smiths"; "Smith" alone where there's no room, as his balloon's label). The Lab Tech stays the Lab Tech.
  On or off: characterNames.json ('isNamed'), set from the dev options (saved there, for before packaging and deploying).
  Only what's shown changes: the game's own keys (a line's speaker, the roster's names) stay the archetypes, and
  showNames() turns them into names wherever words are drawn. It can run twice over the same words.
*/
export const CHARACTER_NAMES = { isNamed: !!(NAMES_FILE as { isNamed?: boolean }).isNamed };

// archetype to name, the longer first (so "Punk Guy" is Spike, not "Punk Brett")
const SWAPS: Array<[RegExp, string]> = [
  [/\bthe Aquarium Worker\b(?! Summer)/g, 'Summer'], // (not "Aquarium Worker Summer", her objective: 2026-12-04)
  [/\bThe Aquarium Worker\b(?! Summer)/g, 'Summer'],
  [/\bAquarium Worker\b(?! Summer)/g, 'Summer'],
  [/\bthe Hazmat Worker\b/g, 'Bob'],
  [/\bThe Hazmat Worker\b/g, 'Bob'],
  [/\bHazmat Worker\b/g, 'Bob'],
  [/\bPunk Guy\b/g, 'Spike'],
  [/\bGhost Girl\b/g, 'Zora'],
  [/\bGuy\b/g, 'Brett'],
  [/\bGirl\b/g, 'Kate'],
  // (his clones: "Agent Smiths"; "the Agent" is him, by name)
  [/\bthe Agents\b/g, 'the Agent Smiths'],
  [/\bAgents\b/g, 'Agent Smiths'],
  [/\bthe Agent\b(?! Smith)/g, 'Agent Smith'],
  [/\bThe Agent\b(?! Smith)/g, 'Agent Smith'],
  [/(?<!swanky )\bAgent\b(?! Smith)/g, 'Agent Smith'] // ("that swanky Agent" as written: Jamie, playtest 49)
];
// (in capitals: the phrases themselves, each a whole word or words)
const UPPER_PHRASES: Array<[string, string]> = [
  ['THE AQUARIUM WORKER(?! SUMMER)', 'SUMMER'], ['AQUARIUM WORKER(?! SUMMER)', 'SUMMER'], ['THE HAZMAT WORKER', 'BOB'], ['HAZMAT WORKER', 'BOB'],
  ['PUNK GUY', 'SPIKE'], ['GHOST GIRL', 'ZORA'], ['GUY', 'BRETT'], ['GIRL', 'KATE']
];
const UPPER_SWAPS: Array<[RegExp, string]> = UPPER_PHRASES.map(([phrase, name]) => [new RegExp(`(^|[^A-Z])${phrase}(?![A-Z])`, 'g'), `$1${name}`]);

// the words as shown: with the names, if they're on
export const showNames = (text: string) => {
  if (!CHARACTER_NAMES.isNamed || !text) return text;
  return SWAPS.reduce((words, [pattern, name]) => words.replace(pattern, name), String(text));
};
// the same for words already in capitals ("HAZMAT WORKER RECRUITED!")
export const showNamesUpper = (text: string) => {
  if (!CHARACTER_NAMES.isNamed || !text) return text;
  return UPPER_SWAPS.reduce((words, [pattern, name]) => words.replace(pattern, name), String(text));
};
// a name where there's little room: the Agent is "Smith"
export const showShortName = (name: string) => {
  if (!CHARACTER_NAMES.isNamed) return name;
  const shown = showNames(name);
  return shown == 'Agent Smith' ? 'Smith' : shown;
};

// dev: on or off, saved to characterNames.json; the page reloads, so everything drawn takes it
export const setCharacterNames = async (isNamed: boolean) => {
  CHARACTER_NAMES.isNamed = isNamed;
  try {
    await fetch('/__character-names/save', { method: 'POST', body: JSON.stringify({ isNamed }) });
  } catch { /* (not saved: dev server only) */ }
  window.location.reload();
};
