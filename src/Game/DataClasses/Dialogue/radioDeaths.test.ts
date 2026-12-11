import { describe, expect, it } from 'vitest';
import { getRadioLines, getDialogueScene, getDeathTakes, getRadioDeaths, joinNames } from './dialogue';
import DIALOGUE from './dialogueFile';
import { STORY, DEFAULT_PATH, getSectionItems } from 'Game/ReactComponents/Dialogue/storyPath';

// U9: the radio calls' lines about who died in the fight before
const CALLS = ['radio.peninsula2', 'radio.mapRooftop', 'radio.peninsula3', 'radio.mapAquarium', 'radio.peninsula4', 'radio.mapLab'];
const context = { powerName: 'Wildfire', choices: { punk: 'recruit', black_female: 'recruit', mermaid: 'recruit' }, avatar: 'guy' };
const texts = (lines: Array<any>) => lines.map(({ text }) => text);

describe('radio lines about deaths (U9)', () => {
  it('every call after a fight has the place for them, and the first call has none', () => {
    CALLS.forEach(id => expect(getDialogueScene(id).lines.filter(line => line.insert == 'radio.deaths').length).toBe(1));
    expect(getDialogueScene('radio.peninsula1').lines.some(line => line.insert)).toBe(false);
  });

  it('each case has its lines (approved by Jamie, 2026-12-10)', () => {
    (['one', 'several', 'all', 'player', 'teammate', 'both'] as const).forEach(deathCase => expect(getDeathTakes('radio.deaths', deathCase)).toBeGreaterThan(0));
    expect(getDialogueScene('radio.deaths').lines.some(line => line.original !== undefined)).toBe(false);
  });

  it('nobody died, or not told: the call is as before, with no blank lines', () => {
    CALLS.forEach(id => {
      const lines = getRadioLines(id, context);
      expect(lines.every(line => line.choices || line.text)).toBe(true);
      expect(lines.some(line => /Lab rebuil|didn't make it|roster/.test(line.text || ''))).toBe(false);
    });
  });

  it('a recruit lost: one take of the line, named, before the alarm', () => {
    const lines = getRadioLines('radio.peninsula3', { ...context, deaths: { recruits: 'one', fallen: 'Punk Guy', take: 0 } });
    const said = texts(lines).filter(text => text.includes('Punk Guy'));
    expect(said.length).toBe(1);
    expect(texts(lines).indexOf(said[0])).toBeLessThan(lines.findIndex(line => line.isAlarm));
    const other = getRadioLines('radio.peninsula3', { ...context, deaths: { recruits: 'one', fallen: 'Punk Guy', take: 1 } });
    expect(texts(other).find(text => text.includes('Punk Guy'))).not.toBe(said[0]);
  });

  it('recruits and the player both: the recruits first, then the Lab, before the choices', () => {
    const lines = getRadioLines('radio.mapAquarium', { ...context, deaths: { recruits: 'several', body: 'player', fallen: 'Hazmat Worker and Punk Guy', left: 'Ghost Girl', take: 0 } });
    const recruitAt = texts(lines).findIndex(text => (text || '').includes('Hazmat Worker and Punk Guy'));
    const bodyAt = texts(lines).findIndex(text => /vats|grew you/.test(text || ''));
    expect(recruitAt).toBeGreaterThan(0);
    expect(bodyAt).toBeGreaterThan(recruitAt);
    expect(bodyAt).toBeLessThan(lines.findIndex(line => line.choices));
    expect(texts(lines).some(text => (text || '').includes('Ghost Girl'))).toBe(true);
    expect(texts(lines).some(text => /\{(fallen|left)\}/.test(text || ''))).toBe(false);
  });

  it('the dialogue viewer shows both as branches, taking "Nobody died"', () => {
    const section = STORY.findIndex(({ scenes }) => scenes.includes('radio.peninsula2'));
    const branches = getSectionItems(section, DEFAULT_PATH, (DIALOGUE as any).scenes).filter(item => item.kind == 'branch' && item.key.startsWith('radio.peninsula2.deaths')) as Array<any>;
    expect(branches.length).toBe(2);
    branches.forEach(branch => {
      expect(branch.taken).toBe(0);
      expect(branch.versions[0].items).toEqual([]);
      expect(branch.versions.slice(1).every((version: any) => version.items.length && version.items.every((item: any) => item.sceneId == 'radio.deaths'))).toBe(true);
    });
  });

  it('who died, as a call reads it', () => {
    expect(getRadioDeaths({})).toBeUndefined();
    expect(getRadioDeaths({ fallen: ['Punk Guy'], left: ['Ghost Girl'] })).toMatchObject({ recruits: 'one', fallen: 'Punk Guy', left: 'Ghost Girl' });
    expect(getRadioDeaths({ fallen: ['A', 'B'], left: ['C'] })).toMatchObject({ recruits: 'several', fallen: 'A and B' });
    expect(getRadioDeaths({ fallen: ['A'], left: [] })).toMatchObject({ recruits: 'all' });
    expect(getRadioDeaths({ isPlayerDead: true })).toMatchObject({ body: 'player' });
    expect(getRadioDeaths({ isTeammateDead: true })).toMatchObject({ body: 'teammate' });
    expect(getRadioDeaths({ isPlayerDead: true, isTeammateDead: true, take: 3 })).toMatchObject({ body: 'both', take: 3 });
    expect(joinNames(['A', 'B', 'C'])).toBe('A, B and C');
  });
});
