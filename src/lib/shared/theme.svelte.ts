export type Theme = 'light' | 'dark';

export type ThemeStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

const STORAGE_KEY = 'vozes.theme';

export function readTheme(stored: string | null, prefersDark: boolean): Theme {
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersDark ? 'dark' : 'light';
}

export function nextTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}

/**
 * Storage is injected, not reached for: a unit test needs no jsdom global, and a
 * caller can swap it for a synchronous in-memory store without touching the DOM.
 */
export function createThemeState(initial: Theme, storage: ThemeStorage | null = null) {
  let value = $state<Theme>(initial);

  function persist(next: Theme) {
    storage?.setItem(STORAGE_KEY, next);
  }

  return {
    get value() {
      return value;
    },
    toggle() {
      value = nextTheme(value);
      persist(value);
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', value === 'dark');
      }
    },
    apply() {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', value === 'dark');
      }
    },
    read() {
      return storage?.getItem(STORAGE_KEY) ?? null;
    }
  };
}

export { STORAGE_KEY };
