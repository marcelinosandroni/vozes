import { describe, expect, it } from 'vitest';
import { todayVerse, VERSES } from '$features/hoje/today';

describe('todayVerse', () => {
  it('returns the same verse for the same day', () => {
    const a = todayVerse(new Date('2026-12-11T08:00:00Z'));
    const b = todayVerse(new Date('2026-12-11T23:00:00Z'));
    expect(a.reference).toBe(b.reference);
  });

  it('always returns a verse from the corpus', () => {
    for (let day = 0; day < 366; day++) {
      const date = new Date(Date.UTC(2026, 0, 1) + day * 86_400_000);
      expect(VERSES).toContain(todayVerse(date));
    }
  });

  it('never returns undefined for a date before the epoch', () => {
    expect(todayVerse(new Date('1969-07-20T00:00:00Z')).reference).toBeTruthy();
  });
});
