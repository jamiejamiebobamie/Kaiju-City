import { describe, expect, it } from 'vitest';
import { AUDIO_WATCH, getIsAudioClockStalled } from './audio';

// sound that stopped and stayed stopped, made anew (Jamie, live-site playtest 12)
describe('the audio watch', () => {
  it("a clock that hasn't moved for the time passed is stalled", () => {
    expect(getIsAudioClockStalled(1, 0)).toBe(true);
    expect(getIsAudioClockStalled(1, 0.1)).toBe(true);
  });

  it('a running clock, or too short a wait to tell, is not', () => {
    expect(getIsAudioClockStalled(1, 1)).toBe(false);
    expect(getIsAudioClockStalled(1, 0.9)).toBe(false); // (a little behind: a busy frame)
    expect(getIsAudioClockStalled(0.2, 0)).toBe(false);
    expect(getIsAudioClockStalled(2, 2 * AUDIO_WATCH.minAdvance)).toBe(false);
  });
});
