import { describe, expect, it } from 'vitest';
import { SettingsManager } from './SettingsManager';

// Jamie's playtest 45 (2026-11-28)
describe('playtest 45', () => {
  it('powers on 1, 2, 3: attacks first, then defenses, then the rest, each kind in the order picked', () => {
    const settings = new SettingsManager();
    settings.setSortedPlayerChosenAbilityElementsString(['Glass', 'Metal', 'Fire']);
    expect(settings.getSortedPlayerChosenAbilityElementsString()).toEqual(['Fire', 'Metal', 'Glass']);
    settings.setSortedPlayerChosenAbilityElementsString(['Lightning', 'Bubble', 'Ice']);
    expect(settings.getSortedPlayerChosenAbilityElementsString()).toEqual(['Lightning', 'Ice', 'Bubble']);
  });
});
