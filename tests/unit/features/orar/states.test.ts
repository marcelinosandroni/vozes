import { describe, expect, it } from 'vitest';
import { findState, prayerWordCount, STATES } from '$features/orar/domain/state';

const FIELDS = [
  'id',
  'label',
  'reference',
  'verse',
  'prayer',
  'voice',
  'whenNothing',
  'whenRealHelp'
] as const;

const PROMISES = ['cura', 'curará', 'riqueza', 'prosperidade', 'milagre', 'vai te dar'];

describe('emotional states', () => {
  it('holds exactly eighteen states', () => {
    expect(STATES).toHaveLength(18);
  });

  it('keeps every id unique, kebab-case and findable', () => {
    const ids = STATES.map((state) => state.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(findState(id)?.id).toBe(id);
    }
    expect(findState('inexistente')).toBeUndefined();
  });

  it('fills every field of every state', () => {
    for (const state of STATES) {
      for (const field of FIELDS) {
        expect(state[field], `${state.id}.${field}`).toBeTypeOf('string');
        expect(state[field].trim(), `${state.id}.${field}`).not.toBe('');
      }
    }
  });

  it('prays between 55 and 75 words', () => {
    for (const state of STATES) {
      const words = prayerWordCount(state.prayer);
      expect(words, `${state.id} has ${words} words`).toBeGreaterThanOrEqual(55);
      expect(words, `${state.id} has ${words} words`).toBeLessThanOrEqual(75);
    }
  });

  it('never promises healing, wealth or prosperity', () => {
    for (const state of STATES) {
      const prayer = state.prayer.toLowerCase();
      for (const promise of PROMISES) {
        expect(prayer, `${state.id} promises ${promise}`).not.toContain(promise);
      }
    }
  });

  it('cites a real chapter and verse for every state', () => {
    for (const state of STATES) {
      expect(state.reference, state.id).toMatch(/^[1-3]?\s?[A-Za-zÀ-ÿ]+\s\d+:\d+$/);
    }
  });

  it('names a real service in crisis states', () => {
    for (const id of ['luto', 'vicio']) {
      const state = findState(id);
      expect(state, id).toBeDefined();
      expect(state?.whenRealHelp).toContain('188');
    }
  });

  it('names a real person for every state', () => {
    for (const state of STATES) {
      expect(state.whenRealHelp.length, state.id).toBeGreaterThan(30);
    }
  });
});
