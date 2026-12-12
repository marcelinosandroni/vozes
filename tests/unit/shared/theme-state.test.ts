import { beforeEach, describe, expect, it } from 'vitest';
import { createThemeState, STORAGE_KEY, type ThemeStorage } from '$shared/theme.svelte';

function memoryStorage(): ThemeStorage & { dump: Record<string, string> } {
  const dump: Record<string, string> = {};
  return {
    dump,
    getItem: (key) => dump[key] ?? null,
    setItem: (key, value) => {
      dump[key] = value;
    }
  };
}

describe('createThemeState', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
  });

  it('starts on the given theme', () => {
    expect(createThemeState('light').value).toBe('light');
  });

  it('toggles the value, the document class and the stored choice', () => {
    const storage = memoryStorage();
    const theme = createThemeState('light', storage);

    theme.toggle();

    expect(theme.value).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(storage.dump[STORAGE_KEY]).toBe('dark');
  });

  it('turns back to light on a second toggle', () => {
    const storage = memoryStorage();
    const theme = createThemeState('light', storage);

    theme.toggle();
    theme.toggle();

    expect(theme.value).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(storage.dump[STORAGE_KEY]).toBe('light');
  });

  it('applies the current value without changing it', () => {
    const theme = createThemeState('dark');

    theme.apply();

    expect(theme.value).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('works with no storage at all', () => {
    const theme = createThemeState('dark', null);

    theme.toggle();

    expect(theme.read()).toBeNull();
    expect(theme.value).toBe('light');
  });
});
