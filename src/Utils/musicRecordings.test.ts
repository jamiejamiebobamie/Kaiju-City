import { describe, expect, it } from 'vitest';
import { existsSync } from 'fs';
import { resolve } from 'path';
import { THEMES } from './musicThemes';
import { MUSIC_STYLES } from './music';
import MUSIC_RECORDINGS from './musicRecordings.json';

// U10: the choice tracks play from recorded files, so a busy frame can't drag them.
describe('recorded music', () => {
  const entries = Object.entries(MUSIC_RECORDINGS as Record<string, { style: string, url: string }>);

  it('lists the six choice takes', () => {
    expect(entries.length).toBe(6);
  });

  it.each(entries)('%s is a real theme, style and file', (id, { style, url }) => {
    expect(THEMES[id]).toBeTruthy();
    expect(MUSIC_STYLES).toContain(style);
    expect(existsSync(resolve(__dirname, '../../public', url.replace(/^\//, '')))).toBe(true);
  });
});
