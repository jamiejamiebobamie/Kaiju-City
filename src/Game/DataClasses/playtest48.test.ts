import { describe, expect, it } from 'vitest';
import { SettingsManager, getNameOrder } from './SettingsManager';

// the powers' order on the keys (Jamie, 2026-12-14, back to grouped by kind; playtest 48 had one of each kind first):
// attacks, then defenses, then utility; within a kind, the shortest cooldown first; then by name, A to Z, 0 to 9
describe('playtest 48: the power keys', () => {
  const sort = (picked: Array<string>) => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString(picked);
    return settingsManager.getSortedPlayerChosenAbilityElementsString();
  };
  const getCooldown = (element: string) => {
    const settingsManager = new SettingsManager();
    settingsManager.setSortedPlayerChosenAbilityElementsString([]);
    return (Object.values(settingsManager.abilityAndTileStatusData) as Array<any>).find(data => data.getElementUppercase && data.getElementUppercase() == element).cooldownTimePlayer;
  };

  it('two attacks and a defense: both attacks, the quicker first, then the defense', () => {
    expect(getCooldown('Fire')).toBeLessThan(getCooldown('Wood'));
    expect(sort(['Wood', 'Bubble', 'Fire'])).toEqual(['Fire', 'Wood', 'Bubble']);
    expect(sort(['Bubble', 'Fire', 'Wood'])).toEqual(['Fire', 'Wood', 'Bubble']);
  });

  it('one of each: attack, defense, utility, whatever the order picked', () => {
    expect(sort(['Glass', 'Metal', 'Lightning'])).toEqual(['Lightning', 'Metal', 'Glass']);
  });

  it('two utilities and an attack: the attack, then the utilities by cooldown (no gap for the defense)', () => {
    const [first, second] = getCooldown('Glass') < getCooldown('Love') ? ['Glass', 'Love'] : ['Love', 'Glass'];
    expect(sort(['Love', 'Glass', 'Fire'])).toEqual(['Fire', first, second]);
  });

  it('the same kind and cooldown: by name, A to Z, then 0 to 9', () => {
    expect(['Wildfire', 'Aegis', 'Haunt'].sort(getNameOrder)).toEqual(['Aegis', 'Haunt', 'Wildfire']);
    expect(['Zap 2', 'Zap B', 'Zap A', '9 Lives'].sort(getNameOrder)).toEqual(['Zap A', 'Zap B', 'Zap 2', '9 Lives']);
  });

  it('two defenses: the shorter cooldown first', () => {
    expect(getCooldown('Bubble')).toBeLessThan(getCooldown('Metal'));
    expect(sort(['Metal', 'Bubble', 'Fire'])).toEqual(['Fire', 'Bubble', 'Metal']);
  });
});
