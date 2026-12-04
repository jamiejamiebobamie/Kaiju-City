import { getRadioLines } from './Dialogue/dialogue';
import { GIANT_KAIJU } from './GiantKaiju';
/*
  The story, in order. Each section is a level, played after its radio call if it has one.
  A radio call is built when it starts, so it can mention what the player has done.
  A line is { speaker, text }, or { choices } where each choice has the 'text' the player says and a 'reply'.
  A 'speaker' is 'agent', 'player' or 'teammate'. The words themselves are in Dialogue/dialogue.json.
*/
type RadioContext = {
  powerName: string; // one of the powers the player chose
  choices: Record<string, string>; // what the player did with each recruit: 'recruit' or 'terminate'
};

type RadioLine = {
  speaker?: string;
  text?: string;
  choices?: Array<{ text: string; reply: Array<RadioLine> }>;
};

type CampaignSection = {
  label: string; // for the dev panel
  levelId: string;
  kills?: number; // Kaiju to beat on the Peninsula
  hasArrival?: boolean; // the level opens with the teammate running in
  radio?: (context: RadioContext) => Array<RadioLine>;
};

// the radio calls' words are in Dialogue/dialogue.json, by section
const radioCall = (sceneId: string) => (context: RadioContext) => getRadioLines(sceneId, context);

export const CAMPAIGN_SECTIONS: Array<CampaignSection> = [
  {
    label: 'Peninsula 1',
    levelId: 'peninsula',
    kills: 10,
    hasArrival: true,
    radio: radioCall('radio.peninsula1')
  },
  { label: 'Street', levelId: 'street' },
  { label: 'Map to Subway', levelId: 'mapSubway' },
  { label: 'Subway', levelId: 'rapidTransit' },
  {
    label: 'Peninsula 2',
    levelId: 'peninsula',
    kills: 15,
    radio: radioCall('radio.peninsula2')
  },
  {
    label: 'Map to Rooftop',
    levelId: 'mapRooftop',
    radio: radioCall('radio.mapRooftop')
  },
  { label: 'Rooftop', levelId: 'rooftop' },
  {
    label: 'Peninsula 3',
    levelId: 'peninsula',
    kills: 20,
    radio: radioCall('radio.peninsula3')
  },
  {
    label: 'Map to Aquarium',
    levelId: 'mapAquarium',
    radio: radioCall('radio.mapAquarium')
  },
  { label: 'Aquarium', levelId: 'aquarium' },
  {
    label: 'Peninsula 4',
    levelId: 'peninsula',
    kills: 25,
    radio: radioCall('radio.peninsula4')
  },
  {
    label: 'Map to Lab',
    levelId: 'mapLab',
    radio: radioCall('radio.mapLab')
  },
  { label: 'Lab', levelId: 'labBeforeTrap' }, // the walking Lab first, a must: the powers chosen there are the ones to the end
  { label: 'Lab trap', levelId: 'labTrap' },
  { label: 'Sewer 1', levelId: 'sewer1' },
  { label: 'Sewer 2', levelId: 'sewer2' },
  { label: 'Lab fight', levelId: 'lab' },
  // the teammate as a giant Kaiju (GiantKaiju.ts), or the Peninsula's usual fight: GIANT_KAIJU.isFinalBattle
  // otherwise (Jamie, playtest 48): straight to the team on the Peninsula, no radio call and no Kaiju: their words in the
  // panel, and then the teammate turns (finalPeninsula). (the old radio call, 'radio.final', and 30 Kaiju before it: gone)
  GIANT_KAIJU.isFinalBattle ? { label: 'Final battle', levelId: 'finalBattle' } : { label: 'Final battle', levelId: 'finalPeninsula' }
];

export const getIsLastSection = (index: number) => index == CAMPAIGN_SECTIONS.length - 1;

/*
  The powers suggested for the fight ahead (Jamie, playtest 34): shown as "Recommended" on the power picker, from the
  first play's and from the Lab's. Only these four fights have them (the first Peninsula, by its place in the story);
  the walks between are passed over to the next fight.
*/
const RECOMMENDED_POWERS: Record<string, Array<string>> = {
  firstPeninsula: ['Bubble', 'Lightning', 'Fire'],
  rapidTransit: ['Lightning', 'Fire', 'Glass'],
  rooftop: ['Bubble', 'Lightning', 'Fire'],
  aquarium: ['Bubble', 'Lightning', 'Fire']
};
const WALKS = ['street', 'labBeforeTrap', 'labTrap', 'sewer1', 'sewer2', 'labIntro'];
export const getRecommendedPowers = (index: number | null | undefined): Array<string> => {
  const firstPeninsula = CAMPAIGN_SECTIONS.findIndex(({ levelId }) => levelId == 'peninsula');
  for (let k = Math.max(0, index ?? 0); k < CAMPAIGN_SECTIONS.length; k++) {
    const { levelId } = CAMPAIGN_SECTIONS[k];
    if (WALKS.includes(levelId) || levelId.startsWith('map')) continue;
    if (k == firstPeninsula) return RECOMMENDED_POWERS.firstPeninsula;
    return RECOMMENDED_POWERS[levelId] || [];
  }
  return [];
};
