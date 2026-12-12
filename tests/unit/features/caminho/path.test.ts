import { describe, expect, it } from 'vitest';
import {
  EMPTY_STATE,
  LEVELS,
  SILENCE_KEY,
  STATIONS,
  STATE_KEY,
  checkIn,
  dayKey,
  isSilent,
  levelFor,
  parseSilence,
  parseState,
  readSilence,
  readState,
  startSilence,
  statusAfter,
  unlockedLevels,
  writeSilence,
  writeState,
  type PathState,
  type PathStorage
} from '$features/caminho/domain/path';

/** Local dates at 09:00 so the day the user lived is unambiguous. */
function at(day: number, month = 12): Date {
  return new Date(2026, month - 1, day, 9, 0, 0);
}

function memoryStore(): PathStorage & { dump: () => Record<string, string> } {
  const data: Record<string, string> = {};
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value;
    },
    dump: () => data
  };
}

function stateAfter(steps: Date[]): PathState {
  return steps.reduce((state, date) => checkIn(state, date), EMPTY_STATE);
}

describe('checkIn', () => {
  it('starts the path at day 1 on the first check-in', () => {
    const state = checkIn(EMPTY_STATE, at(1));

    expect(state).toEqual({ day: 1, returns: 0, lastDate: '2026-12-01' });
  });

  it('advances one day on a consecutive check-in', () => {
    const state = stateAfter([at(1), at(2)]);

    expect(state.day).toBe(2);
    expect(state.returns).toBe(0);
  });

  it('is idempotent on the same day and returns the very same state', () => {
    const first = checkIn(EMPTY_STATE, at(1));
    const second = checkIn(first, at(1));

    expect(second).toBe(first);
    expect(second).toEqual({ day: 1, returns: 0, lastDate: '2026-12-01' });
  });

  it('keeps the day and counts a return after a gap', () => {
    const state = stateAfter([at(1), at(2), at(3), at(9)]);

    expect(state.day).toBe(3);
    expect(state.returns).toBe(1);
    expect(state.lastDate).toBe('2026-12-09');
  });

  it('never resets the day when a single day was missed', () => {
    const state = stateAfter([at(1), at(2), at(4)]);

    expect(state.day).toBe(2);
    expect(state.returns).toBe(1);
  });

  it('keeps counting returns on every comeback', () => {
    const state = stateAfter([at(1), at(5), at(20), at(21)]);

    expect(state.day).toBe(2);
    expect(state.returns).toBe(2);
  });

  it('holds progress when the clock moves backwards', () => {
    const state = stateAfter([at(10)]);

    expect(checkIn(state, at(3))).toBe(state);
    expect(checkIn(state, at(3)).lastDate).toBe('2026-12-10');
  });
});

describe('statusAfter', () => {
  it('welcomes the person back after a gap instead of reporting failure', () => {
    const state = stateAfter([at(1), at(2), at(8)]);
    const status = statusAfter(state, at(8), { returned: true, gap: 6 });

    expect(status.welcomeBack).toBe(true);
    expect(status.message.title).toMatch(/bem-vindo de volta/i);
    expect(status.message.title).not.toMatch(/falh|perd|zer|streak|culpa/i);
    expect(status.message.detail).not.toMatch(/falh|perd|zer|streak|culpa/i);
  });

  it('still recognises a return before today’s check-in', () => {
    const state = stateAfter([at(1), at(9)]);
    const status = statusAfter(state, at(10));

    expect(status.checkedInToday).toBe(false);
    expect(status.welcomeBack).toBe(true);
    expect(status.message.title).toMatch(/bem-vindo de volta/i);
  });

  it('does not call a first visit a return', () => {
    const status = statusAfter(EMPTY_STATE, at(1));

    expect(status.welcomeBack).toBe(false);
    expect(status.message.title).toMatch(/primeiro dia/i);
  });

  it('shows the day after a normal check-in', () => {
    const state = stateAfter([at(1), at(2)]);
    const status = statusAfter(state, at(2));

    expect(status.checkedInToday).toBe(true);
    expect(status.message.title).toBe('Dia 2');
    expect(status.showCount).toBe(true);
  });

  it('hides the count while silent and accepts the check-in anyway', () => {
    const silence = startSilence(7, at(1));
    const state = checkIn(EMPTY_STATE, at(1));
    const status = statusAfter(state, at(1), { silence });

    expect(state.day).toBe(1);
    expect(status.silent).toBe(true);
    expect(status.showCount).toBe(false);
    expect(status.message.title).not.toMatch(/\d/);
    expect(status.message.detail).toMatch(/voltar/i);
  });

  it('walks the seven stations from Semente to Casa and stops at Casa', () => {
    expect(statusAfter(checkIn(EMPTY_STATE, at(1)), at(1)).station.name).toBe('Semente');
    expect(statusAfter({ day: 7, returns: 0, lastDate: null }, at(1)).station.name).toBe('Semente');
    expect(statusAfter({ day: 8, returns: 0, lastDate: null }, at(1)).station.name).toBe('Raiz');
    expect(statusAfter({ day: 43, returns: 0, lastDate: null }, at(1)).station.name).toBe('Casa');
    expect(statusAfter({ day: 90, returns: 0, lastDate: null }, at(1)).station.name).toBe('Casa');
    expect(statusAfter({ day: 90, returns: 0, lastDate: null }, at(1)).daysToNextStation).toBe(0);
    expect(STATIONS).toHaveLength(7);
  });
});

describe('levels', () => {
  it('unlocks each level at its day threshold', () => {
    expect(Object.keys(LEVELS)).toEqual(['gentil', 'firme', 'exigente']);
    expect(levelFor(0)).toBe('gentil');
    expect(levelFor(1)).toBe('gentil');
    expect(levelFor(6)).toBe('gentil');
    expect(levelFor(7)).toBe('firme');
    expect(levelFor(29)).toBe('firme');
    expect(levelFor(30)).toBe('exigente');
    expect(levelFor(365)).toBe('exigente');
  });

  it('lists only the levels already open', () => {
    expect(unlockedLevels(0)).toEqual([]);
    expect(unlockedLevels(1)).toEqual(['gentil']);
    expect(unlockedLevels(7)).toEqual(['gentil', 'firme']);
    expect(unlockedLevels(30)).toEqual(['gentil', 'firme', 'exigente']);
  });
});

describe('silence', () => {
  it('keeps the thirty days of silence flag until the last silent day', () => {
    const silence = startSilence(30, at(1));

    expect(isSilent(silence, at(1))).toBe(true);
    expect(isSilent(silence, at(15))).toBe(true);
    expect(isSilent(silence, at(30))).toBe(true);
    expect(isSilent(silence, at(31))).toBe(false);
    expect(isSilent(null, at(1))).toBe(false);
  });

  it('silences a single day and expires the next morning', () => {
    const silence = startSilence(1, at(1));

    expect(isSilent(silence, at(1))).toBe(true);
    expect(isSilent(silence, at(2))).toBe(false);
  });
});

describe('dates', () => {
  it('builds a local day key', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
    expect(dayKey(new Date(2026, 11, 31, 0, 15))).toBe('2026-12-31');
  });
});

describe('storage', () => {
  it('round-trips state and silence through an injected store', () => {
    const store = memoryStore();
    const state: PathState = { day: 4, returns: 1, lastDate: '2026-12-04' };
    const silence = startSilence(7, at(4));

    writeState(store, state);
    writeSilence(store, silence);

    expect(store.dump()[STATE_KEY]).toBeTruthy();
    expect(readState(store)).toEqual(state);
    expect(readSilence(store)).toEqual(silence);

    writeSilence(store, null);
    expect(readSilence(store)).toBeNull();
    expect(store.dump()[SILENCE_KEY]).toBe('');
  });

  it('starts from zero when the store is empty, corrupt or hostile', () => {
    const store = memoryStore();

    expect(readState(null)).toEqual(EMPTY_STATE);
    expect(readState(store)).toEqual(EMPTY_STATE);
    expect(parseState('{ not json')).toEqual(EMPTY_STATE);
    expect(parseState('{"day":-3,"returns":0,"lastDate":null}')).toEqual(EMPTY_STATE);
    expect(parseState('{"day":"x","returns":0,"lastDate":null}')).toEqual(EMPTY_STATE);
    expect(parseSilence('{"days":4,"until":"2026-12-01"}')).toBeNull();
    expect(parseSilence('null')).toBeNull();
  });
});
