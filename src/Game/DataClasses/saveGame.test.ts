import { describe, expect, it, beforeEach } from 'vitest';
import { storage } from 'Utils/storage';
import { getMilestonesBefore, getProgressCode, readProgressCode } from './progressCodes';
import { eraseSave, getSavedCampaign, saveCampaign } from './saveGame';
import { enterUnlockCode } from './UnlockCodes';
import { getRecruitChoices, getUnlocks } from './Unlocks';
import { CAMPAIGN_SECTIONS } from './Campaign';

// the save and progress codes (Jamie, 2026-12-03)
describe('the save and progress codes', () => {
  beforeEach(() => { storage.clear(); eraseSave(); });

  it('builds a code from the way so far: the Street, then each recruit choice, then the Lab fight', () => {
    const choices = { punk: 'recruit', black_female: 'terminate', mermaid: 'recruit' };
    expect(getProgressCode(1, { isHazmatFound: false, choices })).toBe('NEON');
    expect(getProgressCode(1, { isHazmatFound: true, choices })).toBe('HAZMAT');
    expect(getProgressCode(3, { isHazmatFound: false, choices })).toBe('NEON-MOHAWK-WRAITH');
    expect(getProgressCode(5, { isHazmatFound: true, choices })).toBe('HAZMAT-MOHAWK-WRAITH-MER-CLONE');
  });

  it('reads a code back: the section after its last milestone, the choices, and what they opened', () => {
    const read = readProgressCode('neon-thorn-ecto');
    expect(read).toBeTruthy();
    expect(CAMPAIGN_SECTIONS[read.campaign.section].label).toBe('Peninsula 3');
    expect(read.campaign.choices).toEqual({ punk: 'terminate', black_female: 'recruit' });
    expect(read.campaign.terminated).toEqual(['punk']);
    expect(read.campaign.recruited).toEqual(['black_female']);
    expect(read.unlocks).toContain('skill-wood');
    expect(read.unlocks).toContain('battleground-rooftop');
    expect(read.unlocks).not.toContain('hazmat');
    expect(readProgressCode('MOHAWK')).toBeUndefined(); // (out of order)
    expect(readProgressCode('NEON-BANANA')).toBeUndefined();
  });

  it('a code typed into UNLOCK.EXE puts the campaign where it left off, for Continue', () => {
    const entered = enterUnlockCode('HAZMAT-MOHAWK');
    expect(entered && entered.result).toBe('PROGRESS RESTORED. CHOOSE CONTINUE.');
    const campaign = getSavedCampaign();
    expect(CAMPAIGN_SECTIONS[campaign.section].label).toBe('Peninsula 2');
    expect(getUnlocks()).toEqual(expect.arrayContaining(['hazmat', 'skill-glass', 'punk', 'battleground-rapidTransit']));
    expect(getRecruitChoices()).toEqual({});
  });

  it('a section knows how many milestones are behind it; the campaign is cleared by Reset', () => {
    expect(getMilestonesBefore(0)).toBe(0);
    expect(getMilestonesBefore(CAMPAIGN_SECTIONS.findIndex(({ label }) => label == 'Map to Subway'))).toBe(1);
    expect(getMilestonesBefore(CAMPAIGN_SECTIONS.length - 1)).toBe(5);
    saveCampaign({ section: 3, recruited: [], terminated: [], fallen: [], trainingPoints: { player: 0, teammate: 0 }, sparred: [], choices: {} });
    expect(getSavedCampaign().section).toBe(3);
    eraseSave();
    expect(getSavedCampaign()).toBeUndefined();
  });
});
