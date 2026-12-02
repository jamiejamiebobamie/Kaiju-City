import { afterEach, describe, expect, it } from 'vitest';
import { CHARACTER_NAMES, showNames, showNamesUpper, showShortName } from './characterNames';

// playtest 46 (Jamie, 2026-12-01): the characters' own names
describe('character names', () => {
  afterEach(() => { CHARACTER_NAMES.isNamed = false; });

  it('swaps each archetype for its name, the longer ones first', () => {
    CHARACTER_NAMES.isNamed = true;
    expect(showNames('Punk Guy and Ghost Girl')).toBe('Spike and Zora');
    expect(showNames('Guy, Girl')).toBe('Brett, Kate');
    expect(showNames('Ask the Aquarium Worker. Hazmat Worker recruited!')).toBe('Ask Summer. Bob recruited!');
    expect(showNames('Agents, assemble!!')).toBe('Agent Smiths, assemble!!');
    expect(showNames('the Agent said')).toBe('Agent Smith said');
    expect(showShortName('Agent')).toBe('Smith');
    expect(showNamesUpper('HAZMAT WORKER RECRUITED!')).toBe('BOB RECRUITED!');
  });

  it('can run twice over the same words', () => {
    CHARACTER_NAMES.isNamed = true;
    const once = showNames('Agent, the Agents and Guy');
    expect(showNames(once)).toBe(once);
    expect(once).toBe('Agent Smith, the Agent Smiths and Brett');
  });

  it('leaves the words alone when off, and the lowercase words always', () => {
    expect(showNames('Punk Guy')).toBe('Punk Guy');
    CHARACTER_NAMES.isNamed = true;
    expect(showNames('the guys and girls, an agent')).toBe('the guys and girls, an agent');
  });
});
