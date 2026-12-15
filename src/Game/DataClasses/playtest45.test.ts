import { describe, expect, it } from 'vitest';
import { SettingsManager } from './SettingsManager';

// Jamie's playtest 45 (2026-11-28)
describe('playtest 45', () => {
  it('powers on 1, 2, 3: attack, defense, the rest (2026-12-14: each kind together, by cooldown)', () => {
    const settings = new SettingsManager();
    settings.setSortedPlayerChosenAbilityElementsString(['Glass', 'Metal', 'Fire']);
    expect(settings.getSortedPlayerChosenAbilityElementsString()).toEqual(['Fire', 'Metal', 'Glass']);
    settings.setSortedPlayerChosenAbilityElementsString(['Lightning', 'Bubble', 'Ice']);
    expect(settings.getSortedPlayerChosenAbilityElementsString()).toEqual(['Lightning', 'Ice', 'Bubble']); // (both attacks first, Ice's cooldown the longer)
  });
});
