import '@testing-library/jest-dom/vitest';

// Node 26 defines a native `localStorage` that stays undefined unless the process
// is started with --localstorage-file. That global shadows the jsdom one, so bind
// the window implementation explicitly.
Object.defineProperty(globalThis, 'localStorage', {
  value: window.localStorage,
  configurable: true,
  writable: true
});
