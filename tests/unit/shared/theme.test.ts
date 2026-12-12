import { describe, expect, it } from 'vitest';
import { nextTheme, readTheme } from '$shared/theme.svelte';

describe('readTheme', () => {
  it('honours a stored choice over the system preference', () => {
    expect(readTheme('light', true)).toBe('light');
    expect(readTheme('dark', false)).toBe('dark');
  });

  it('falls back to the system preference when nothing is stored', () => {
    expect(readTheme(null, true)).toBe('dark');
    expect(readTheme(null, false)).toBe('light');
  });

  it('ignores a corrupted stored value', () => {
    expect(readTheme('lilac', false)).toBe('light');
  });
});

describe('nextTheme', () => {
  it('toggles', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });
});
