import { describe, expect, it } from 'vitest';
import { SettingsManager } from './SettingsManager';

// Jamie's playtest 45 (2026-11-28)
describe('playtest 45', () => {
  it('powers on 1, 2, 3: one of each kind, attack, defense, the rest (playtest 48: then the seconds, by cooldown)', () => {
    const settings = new SettingsManager();
    settings.setSortedPlayerChosenAbilityElementsString(['Glass', 'Metal', 'Fire']);
    expect(settings.getSortedPlayerChosenAbilityElementsString()).toEqual(['Fire', 'Metal', 'Glass']);
    settings.setSortedPlayerChosenAbilityElementsString(['Lightning', 'Bubble', 'Ice']);
    expect(settings.getSortedPlayerChosenAbilityElementsString()).toEqual(['Lightning', 'Bubble', 'Ice']); // (Ice an attack with the longer cooldown: second, after the defense)
  });
});
