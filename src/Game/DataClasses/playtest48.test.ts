import { describe, expect, it } from 'vitest';
import { SettingsManager } from './SettingsManager';

// the powers' order on the keys (Jamie, playtest 48): one of each kind first, attack, defense, utility, each kind's
// shortest cooldown first; then the seconds, with no gaps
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

  it('two attacks and a defense: the quicker attack, the defense, then the slower attack', () => {
    expect(getCooldown('Fire')).toBeLessThan(getCooldown('Wood'));
    expect(sort(['Wood', 'Bubble', 'Fire'])).toEqual(['Fire', 'Bubble', 'Wood']);
    expect(sort(['Bubble', 'Fire', 'Wood'])).toEqual(['Fire', 'Bubble', 'Wood']);
  });

  it('one of each: attack, defense, utility, whatever the order picked', () => {
    expect(sort(['Glass', 'Metal', 'Lightning'])).toEqual(['Lightning', 'Metal', 'Glass']);
  });

  it('two utilities and an attack: the attack, then the utilities by cooldown (no gap for the defense)', () => {
    const [first, second] = getCooldown('Glass') < getCooldown('Love') ? ['Glass', 'Love'] : ['Love', 'Glass'];
    expect(sort(['Love', 'Glass', 'Fire'])).toEqual(['Fire', first, second]);
  });

  it('two defenses: the shorter cooldown first', () => {
    expect(getCooldown('Bubble')).toBeLessThan(getCooldown('Metal'));
    expect(sort(['Metal', 'Bubble', 'Fire'])).toEqual(['Fire', 'Bubble', 'Metal']);
  });
});
