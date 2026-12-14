import { describe, expect, it, vi } from 'vitest';
import { CRASH, getCrashFromWatch, getIsReportedError, sendCrashReport } from './crashReport';

// automatic crash reports (Jamie, live-site playtest 11)
describe('crash reports', () => {
  const now = 1_000_000;

  it('a page cut off while showing, and not long ago, was a crash', () => {
    expect(getCrashFromWatch({ at: now - 3000, scene: 'landing zoom' }, now)).toMatchObject({ scene: 'landing zoom' });
  });

  it('not when it was left properly, put out of sight, or long ago', () => {
    expect(getCrashFromWatch(undefined, now)).toBeUndefined();
    expect(getCrashFromWatch({ at: now - 3000, isClosed: true }, now)).toBeUndefined();
    expect(getCrashFromWatch({ at: now - 3000, isHidden: true }, now)).toBeUndefined();
    expect(getCrashFromWatch({ at: now - CRASH.freshMs }, now)).toBeUndefined();
    expect(getCrashFromWatch({ at: now + 5000 }, now)).toBeUndefined(); // (a clock gone back)
  });

  it("errors that aren't the game's are left out", () => {
    expect(getIsReportedError('ResizeObserver loop completed with undelivered notifications.')).toBe(false);
    expect(getIsReportedError('Script error.')).toBe(false);
    expect(getIsReportedError('')).toBe(false);
    expect(getIsReportedError("Cannot read properties of undefined (reading 'x')")).toBe(true);
  });

  it('sent with the marker, at most a few a visit; in development only with the mock on', async () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.removeItem('kaiju-report-mock');
    await sendCrashReport('not sent');
    expect(warn).not.toHaveBeenCalled();
    localStorage.setItem('kaiju-report-mock', '1');
    for (let k = 0; k < CRASH.maxPerVisit + 2; k++) await sendCrashReport(`crash ${k}`);
    expect(warn).toHaveBeenCalledTimes(CRASH.maxPerVisit);
    expect(String(warn.mock.calls[0][1])).toContain(CRASH.marker);
    warn.mockRestore();
    vi.unstubAllGlobals();
  });
});
