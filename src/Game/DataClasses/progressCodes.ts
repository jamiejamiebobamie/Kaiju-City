import { CAMPAIGN_SECTIONS } from './Campaign';
import { SKILL_UNLOCKS } from './Avatars';
import { addUnlock, getBattlegroundUnlockId } from './Unlocks';
import type { SavedCampaign } from './saveGame';

/*
  Progress codes (Jamie, 2026-12-03): a playthrough's way so far, as words, one for each milestone passed, joined with
  dashes ("NEON-MOHAWK-WRAITH"). Shown in red at the top of the screen after each milestone, as the final "UNLOCK CODE:
  KAIJU" is; typed into the Lab computer's UNLOCK.EXE (Settings, on any device), it puts the campaign where that code
  left it, for Continue: the next section, with the same choices (the avatar and powers are picked again).
  Each milestone's word says how it went:
  - the Street: NEON, or HAZMAT if the Hazmat Worker was found (recruited);
  - the Subway: MOHAWK (Punk Guy recruited) or THORN (terminated);
  - the Rooftop: ECTO (Ghost Girl recruited) or WRAITH (terminated);
  - the Aquarium: MER (the Aquarium Worker recruited) or CHARM (terminated);
  - the Lab fight won: CLONE.
  The game beaten: KAIJU, as before (UnlockCodes.ts).
*/
type Milestone = { id: string; after: string; words: Record<string, string>; recruit?: string; levelId?: string };
const sectionAfter = (label: string) => CAMPAIGN_SECTIONS.findIndex(section => section.label == label);
export const MILESTONES: Array<Milestone> = [
  { id: 'street', after: 'Map to Subway', words: { found: 'HAZMAT', missed: 'NEON' } },
  { id: 'subway', after: 'Peninsula 2', words: { recruit: 'MOHAWK', terminate: 'THORN' }, recruit: 'punk', levelId: 'rapidTransit' },
  { id: 'rooftop', after: 'Peninsula 3', words: { recruit: 'ECTO', terminate: 'WRAITH' }, recruit: 'black_female', levelId: 'rooftop' },
  { id: 'aquarium', after: 'Peninsula 4', words: { recruit: 'MER', terminate: 'CHARM' }, recruit: 'mermaid', levelId: 'aquarium' },
  { id: 'lab', after: 'Final battle', words: { won: 'CLONE' } }
];

// the code for a playthrough that has passed 'count' milestones: the Street's by whether the Hazmat Worker was found, the
// recruits' by their choices
export const getProgressCode = (count: number, { isHazmatFound, choices }: { isHazmatFound: boolean; choices: Record<string, string> }) =>
  MILESTONES.slice(0, count).map(milestone => {
    if (milestone.id == 'street') return isHazmatFound ? milestone.words.found : milestone.words.missed;
    if (milestone.recruit) return milestone.words[choices[milestone.recruit]] || '';
    return milestone.words.won;
  }).join('-');

// how many milestones a section index has passed (the code to show once it starts)
export const getMilestonesBefore = (sectionIndex: number) => MILESTONES.filter(({ after }) => sectionAfter(after) <= sectionIndex).length;

// a typed code read: the campaign it stands for, or undefined if it isn't one (each word in its place, in order)
export const readProgressCode = (typed: string): { campaign: SavedCampaign; unlocks: Array<string> } | undefined => {
  const words = String(typed || '').toUpperCase().split(/[-\s]+/).filter(Boolean);
  if (!words.length || words.length > MILESTONES.length) return undefined;
  const choices: Record<string, string> = {};
  const recruited: Array<string> = [];
  const terminated: Array<string> = [];
  const unlocks: Array<string> = [];
  for (let k = 0; k < words.length; k++) {
    const milestone = MILESTONES[k];
    const outcome = Object.keys(milestone.words).find(key => milestone.words[key] == words[k]);
    if (!outcome) return undefined;
    if (milestone.id == 'street') {
      unlocks.push('skill-glass'); // (Teleport opens as the team leaves the Street)
      if (outcome == 'found') unlocks.push('hazmat');
    }
    if (milestone.recruit && milestone.levelId) {
      choices[milestone.recruit] = outcome;
      (outcome == 'recruit' ? recruited : terminated).push(milestone.recruit);
      unlocks.push(milestone.recruit, getBattlegroundUnlockId(milestone.levelId));
      const skill = SKILL_UNLOCKS.find(({ recruit }) => recruit == milestone.recruit);
      if (outcome == 'terminate' && skill) unlocks.push(`skill-${skill.element}`);
    }
  }
  const section = sectionAfter(MILESTONES[words.length - 1].after);
  return {
    campaign: { section, recruited, terminated, fallen: [], trainingPoints: { player: 0, teammate: 0 }, sparred: [], choices },
    unlocks
  };
};

// what a code opens, opened
export const applyProgressUnlocks = (unlocks: Array<string>) => unlocks.forEach(addUnlock);
