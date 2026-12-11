import DIALOGUE from './dialogueFile';
import { CHARACTER_NAMES, showNames } from '../characterNames';

/*
  Every line in the game lives in dialogue.json, by scene. The game reads its lines from here; /dialogue edits that file.
  A line: { id, speaker, text } with, as needed:
    'when': said only if the player made this choice ({ recruit, choice }).
    'isAlarm': the line that tells of Kaiju coming, in a radio call: the monitor's red siren starts with it.
    'note': 'jamie' for Jamie's own words; anything else is a draft.
    'choices': in place of a line, what the player can say: each { text, reply: [lines] }.
  In a line's text, {power} is one of the player's powers.
  'insert': in place of a line, another scene's lines go here (the radio calls' 'radio.deaths', U9): only the ones
  'when.deaths' calls for, take 'when.take' of the case. {fallen} and {left} are the recruits lost and still on the team.
*/
// 'recruit' and 'choice': said only if the player did this with that recruit. 'past': the recruit lines, by how the earlier choices went
export type DialogueWhen = { recruit?: string; choice?: string; past?: string; deaths?: DeathCase; take?: number };

// who died in the fight before a radio call (U9): the recruits ('one', 'several', or 'all': none left) and the two of
// them ('player', 'teammate', 'both')
export type DeathCase = 'one' | 'several' | 'all' | 'player' | 'teammate' | 'both';
export type RadioDeaths = { recruits?: 'one' | 'several' | 'all'; body?: 'player' | 'teammate' | 'both'; fallen?: string; left?: string; take?: number };

export type DialogueLine = {
  id: string;
  [field: string]: any; // what the scene does with it: 'phase', 'ifRecruits', 'isFlipped', 'isBalloon', 'key', or a step like 'ray'
  speaker?: string;
  text?: string;
  when?: DialogueWhen;
  isAlarm?: boolean;
  note?: string;
  choices?: Array<{ text: string; reply: Array<DialogueLine> }>;
};

export type DialogueScene = { label: string; lines: Array<DialogueLine> };

// what a scene's lines can depend on: the player's power, and what they did with each recruit
export type DialogueContext = { powerName?: string; choices?: Record<string, string>; avatar?: string; deaths?: RadioDeaths };

const SCENES = DIALOGUE.scenes as Record<string, DialogueScene>;

// (the characters' names in the words, not in 'speaker': that's who says it, the game's key. Jamie, playtest 46)
const withNames = (line: DialogueLine): DialogueLine => ({
  ...line,
  ...(line.text !== undefined ? { text: showNames(line.text) } : {}),
  ...(line.choices ? { choices: line.choices.map(choice => ({ ...choice, text: showNames(choice.text), reply: choice.reply.map(withNames) })) } : {})
});
const NAMED_SCENES: Record<string, DialogueScene> = {};
export const getDialogueScene = (sceneId: string): DialogueScene => {
  const scene = SCENES[sceneId];
  if (!scene) throw new Error(`no dialogue scene '${sceneId}'`);
  if (!CHARACTER_NAMES.isNamed) return scene;
  return NAMED_SCENES[sceneId] || (NAMED_SCENES[sceneId] = { ...scene, lines: scene.lines.map(withNames) });
};

// how many takes a death case has (each line's 'when.take'), so a call can pick one
export const getDeathTakes = (sceneId: string, deathCase: DeathCase) => Math.max(0, ...getDialogueScene(sceneId).lines
  .filter(({ when }) => when && when.deaths == deathCase).map(({ when }) => (when as DialogueWhen).take || 1));

// a death line: said only when its case happened, in the take picked (the cases' takes counted apart)
const getIsDeathSaid = (when: DialogueWhen, deaths?: RadioDeaths) => {
  if (!deaths || (when.deaths != deaths.recruits && when.deaths != deaths.body)) return false;
  const takes = getDeathTakes('radio.deaths', when.deaths as DeathCase) || 1;
  return (when.take || 1) == ((deaths.take || 0) % takes) + 1;
};

// names in a line: "A", "A and B", "A, B and C"
export const joinNames = (names: Array<string>) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

// what a radio call says about the fight before it (U9), from who died there: undefined when nobody did
// 'fallen' and 'left': the recruits' names, lost there and still on the team; 'take': which take of each case
export const getRadioDeaths = ({ fallen = [], left = [], isPlayerDead = false, isTeammateDead = false, take = 0 }:
  { fallen?: Array<string>; left?: Array<string>; isPlayerDead?: boolean; isTeammateDead?: boolean; take?: number }): RadioDeaths | undefined => {
  const recruits = !fallen.length ? undefined : !left.length ? 'all' : fallen.length == 1 ? 'one' : 'several';
  const body = isPlayerDead && isTeammateDead ? 'both' : isPlayerDead ? 'player' : isTeammateDead ? 'teammate' : undefined;
  if (!recruits && !body) return undefined;
  return { ...(recruits ? { recruits, fallen: joinNames(fallen), left: joinNames(left) } : {}), ...(body ? { body } : {}), take } as RadioDeaths;
};

const getIsSaid = ({ when }: DialogueLine, { choices = {}, deaths }: DialogueContext) => !when
  || (when.deaths ? getIsDeathSaid(when, deaths) : !when.recruit || choices[when.recruit] == when.choice);

const fill = (text: string, { powerName = '', avatar, deaths = {} }: DialogueContext) => fillPronouns(text.replace(/\{power\}/g, powerName)
  .replace(/\{fallen\}/g, deaths.fallen || '').replace(/\{left\}/g, deaths.left || ''), avatar);

// a radio call's lines, for this player: only those their choices call for, with the blanks filled
export const getRadioLines = (sceneId: string, context: DialogueContext) => {
  // (an 'insert': the other scene's lines in its place, the recruits' case before the two's)
  const expand = (lines: Array<DialogueLine>): Array<DialogueLine> => lines.flatMap(line => !line.insert ? [line]
    : context.deaths ? getDialogueScene(line.insert).lines.filter(({ when }) => when && when.deaths && ['one', 'several', 'all'].includes(when.deaths))
      .concat(getDialogueScene(line.insert).lines.filter(({ when }) => when && when.deaths && ['player', 'teammate', 'both'].includes(when.deaths))) : []);
  const toRadio = (lines: Array<DialogueLine>) => expand(lines).filter(line => getIsSaid(line, context)).map(line => line.choices
    // (the question with more to say first, 1 / Enter; the skip straight to the mission after it, 2. Jamie, playtest 45)
    ? { choices: [...line.choices].sort((a, b) => Number(!(a.reply || []).length) - Number(!(b.reply || []).length)).map(({ text, reply }) => ({ text: fill(text, context), reply: toRadio(reply) })) }
    : { speaker: line.speaker, text: fill(line.text || '', context), ...(line.isAlarm ? { isAlarm: true } : {}) });
  return toRadio(getDialogueScene(sceneId).lines);
};

// what belongs to the dialogue file itself, not to the scene that plays a line
const getStageFields = ({ id, speaker, text, note, isBalloon, when, key, original, ...rest }: any) => rest; // ('original': the words before Claude's polish)

// a scene's lines as the plain words (a speech element's lines, the visit lines)
export const getDialogueTexts = (sceneId: string) => getDialogueScene(sceneId).lines.map(({ text }) => text || '');

// a scene's lines as a script: { who, text } and whatever the scene does with them ('phase', 'ifRecruits'), or a step with no words ({ ray })
export const getDialogueScript = (sceneId: string) => getDialogueScene(sceneId).lines.map((line: any) =>
  line.speaker ? { who: line.speaker, text: line.text, ...getStageFields(line) } : getStageFields(line));

// a bystander's intro: their own lines by name, and the teammate's. 'shot': the viewer's camera choice for the line, if any
export const getIntroLines = (sceneId: string) => getDialogueScene(sceneId).lines.map((line: any) => {
  const intro = line.speaker == 'teammate'
    ? { isTeammate: true, text: line.text }
    : { name: line.speaker, text: line.text, ...('isFlipped' in line ? { isFlipped: line.isFlipped } : {}) };
  return line.shot ? { ...intro, shot: line.shot } : intro;
});

// a scene's lines with who says each (a role like 'agent' or 'teammate', or a name): for scenes whose speakers can change
export const getSpokenLines = (sceneId: string) => getDialogueScene(sceneId).lines.map(({ speaker, text }: any) => ({ speaker, text: text || '' }));

// one line, by name and words
// the scene's first line, or its line 'index' if it has one (one line per phase: the Rooftop's scream)
export const getDialogueLine = (sceneId: string, index = 0) => {
  const lines = getDialogueScene(sceneId).lines as Array<any>;
  const line = lines[index] || lines[0];
  return { name: line.speaker, text: line.text };
};

// lines looked up by their 'key' (the Lab trap's chase: what the Agent and the teammate shout)
export const getKeyedLines = (sceneId: string) => Object.fromEntries(getDialogueScene(sceneId).lines.map((line: any) => [line.key, line.text]));

// the teammate over a downed bystander: the lines for how the earlier choices went ('allSame', 'mixed', 'recruit', 'terminate' or 'none'),
// with {him}, {his} and {last} filled in
export const getRecruitChoiceLines = (past: string, fills: Record<string, string>) => getDialogueScene('recruit.choice').lines
  .filter(({ when }: any) => when && when.past == past)
  .map(({ text = '' }) => text.replace(/\{(\w+)\}/g, (_, name) => fills[name] ?? `{${name}}`));

/*
  Pronoun words: {you:he} or {teammate:his} in a line becomes he/she, him/her, his/her or himself/herself
  for whoever is playing (you) and the other of Guy and Girl (the teammate). Write either gender's form; it fits itself.
*/
const PRONOUNS = {
  he: ['he', 'she'], she: ['he', 'she'],
  him: ['him', 'her'], her: ['him', 'her'],
  his: ['his', 'her'],
  himself: ['himself', 'herself'], herself: ['himself', 'herself']
};
const TOKEN = /\{(you|teammate):(\w+)\}/g;

export const fillPronouns = (text: string, playerAvatar = 'guy') => {
  if (!text || !text.includes('{')) return text;
  return text.replace(TOKEN, (all, who, word) => {
    const forms = PRONOUNS[word.toLowerCase()];
    if (!forms) return all;
    const avatar = who == 'you' ? playerAvatar : playerAvatar == 'guy' ? 'girl' : 'guy';
    const filled = forms[avatar == 'girl' ? 1 : 0];
    return word[0] == word[0].toUpperCase() ? filled[0].toUpperCase() + filled.slice(1) : filled;
  });
};
