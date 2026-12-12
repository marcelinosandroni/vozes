import { describe, expect, it } from 'vitest';
import { collections, verses, versesOf } from '$features/memorizar/domain/verses';
import {
  addDays,
  dayKey,
  isDue,
  loadProgress,
  mask,
  newCard,
  nextReview,
  PROGRESS_KEY,
  saveProgress,
  STAGES,
  words,
  type Card,
  type Progress,
  type ProgressStorage
} from '$features/memorizar/domain/stages';

const REFERENCE = /^(\d\s)?\p{Lu}\p{Ll}*(?:\s\p{L}+)*\s\d+:\d+$/u;
const TODAY = new Date(2026, 11, 11);

function card(overrides: Partial<Card> = {}): Card {
  return { verseId: 'salmos-23-1', stage: 1, correct: 0, due: dayKey(TODAY), ...overrides };
}

function memory(initial: Record<string, string> = {}): ProgressStorage & {
  entries: Record<string, string>;
} {
  const entries = { ...initial };
  return {
    entries,
    getItem: (key) => entries[key] ?? null,
    setItem: (key, value) => {
      entries[key] = value;
    }
  };
}

describe('verses', () => {
  it('ships forty verses in five collections of eight', () => {
    expect(verses).toHaveLength(40);
    expect(collections).toHaveLength(5);

    for (const collection of collections) {
      expect(versesOf(collection.id)).toHaveLength(8);
    }
  });

  it('gives every verse a unique id inside the one collection it belongs to', () => {
    const ids = verses.map((verse) => verse.id);
    expect(new Set(ids).size).toBe(40);
    expect(new Set(collections.map((collection) => collection.id)).size).toBe(5);

    for (const verse of verses) {
      expect(collections.map((collection) => collection.id)).toContain(verse.collection);
    }
  });

  it('uses a real chapter:verse and real text on every verse', () => {
    for (const verse of verses) {
      expect(verse.reference).toMatch(REFERENCE);
      expect(verse.text.trim().length).toBeGreaterThan(3);
      expect(words(verse.text).length).toBeGreaterThan(1);
    }
  });

  it('never repeats the same reference twice', () => {
    const references = verses.map((verse) => verse.reference);
    expect(new Set(references).size).toBe(40);
  });
});

describe('stages', () => {
  it('names the four stages in order', () => {
    expect(STAGES.map((stage) => stage.id)).toEqual([1, 2, 3, 4]);
    expect(STAGES.map((stage) => stage.name)).toEqual([
      'Ler inteiro',
      'Completar lacunas',
      'Primeiras letras',
      'Recitar'
    ]);
  });

  it('stage 1 is the verse itself', () => {
    for (const verse of verses) {
      expect(mask(verse.text, 1)).toBe(verse.text.trim());
    }
  });

  it('stages 1, 2 and 3 keep the exact word count', () => {
    for (const verse of verses) {
      const total = words(verse.text).length;
      expect(words(mask(verse.text, 1))).toHaveLength(total);
      expect(words(mask(verse.text, 2))).toHaveLength(total);
      expect(words(mask(verse.text, 3))).toHaveLength(total);
    }
  });

  it('stage 2 blanks every third word and leaves the rest intact', () => {
    const text = 'um dois três quatro cinco seis sete oito nove';
    expect(mask(text, 2)).toBe('um dois ____ quatro cinco ____ sete oito ____');

    for (const verse of verses) {
      const original = words(verse.text);
      const masked = words(mask(verse.text, 2));
      expect(masked.filter((word) => word === '____')).toHaveLength(
        Math.floor(original.length / 3)
      );

      masked.forEach((word, index) => {
        const shouldHide = (index + 1) % 3 === 0;
        expect(word === '____').toBe(shouldHide);
        if (!shouldHide) expect(word).toBe(original[index]);
      });
    }
  });

  it('stage 3 keeps only the first letter of each word', () => {
    expect(mask('O Senhor é o meu pastor', 3)).toBe('O S é o m p');

    for (const verse of verses) {
      for (const word of words(mask(verse.text, 3))) {
        expect(word).toHaveLength(1);
      }
    }
  });

  it('stage 4 shows nothing at all — only the reference stays on screen', () => {
    for (const verse of verses) {
      expect(mask(verse.text, 4)).toBe('');
    }
  });

  it('survives an empty verse', () => {
    expect(mask('', 1)).toBe('');
    expect(mask('', 2)).toBe('');
    expect(mask('', 3)).toBe('');
    expect(mask('', 4)).toBe('');
  });
});

describe('nextReview', () => {
  it('returns to today on a miss and clears the run of correct answers', () => {
    const next = nextReview(card({ correct: 3 }), 'miss', TODAY);

    expect(next.due).toBe(dayKey(TODAY));
    expect(next.correct).toBe(0);
    expect(isDue(next, TODAY)).toBe(true);
  });

  it('walks 1, 3, 7 and then 30 days on consecutive correct answers', () => {
    let current = card();
    const intervals = [1, 3, 7, 30];

    intervals.forEach((interval, index) => {
      current = nextReview(current, 'correct', TODAY);
      expect(current.correct).toBe(index + 1);
      expect(current.due).toBe(dayKey(addDays(TODAY, interval)));
    });
  });

  it('stays at 30 days however long the run gets', () => {
    let current = card({ correct: 4 });

    for (let attempt = 0; attempt < 5; attempt += 1) {
      current = nextReview(current, 'correct', TODAY);
      expect(current.due).toBe(dayKey(addDays(TODAY, 30)));
    }
    expect(current.correct).toBe(9);
  });

  it('a miss in the middle resets the walk back to one day', () => {
    let current = card();
    current = nextReview(current, 'correct', TODAY);
    current = nextReview(current, 'correct', TODAY);
    expect(current.correct).toBe(2);

    current = nextReview(current, 'miss', TODAY);
    expect(current.correct).toBe(0);

    current = nextReview(current, 'correct', TODAY);
    expect(current.due).toBe(dayKey(addDays(TODAY, 1)));
  });

  it('keeps the stage it was given', () => {
    const next = nextReview(card({ stage: 3 }), 'correct', TODAY);
    expect(next.stage).toBe(3);
    expect(next.verseId).toBe('salmos-23-1');
  });

  it('compares dates, not clocks', () => {
    const due = card({ due: dayKey(addDays(TODAY, 1)) });
    expect(isDue(due, TODAY)).toBe(false);
    expect(isDue(due, addDays(TODAY, 1))).toBe(true);
  });
});

describe('days', () => {
  it('pads the month and the day', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(dayKey(new Date(2026, 11, 11))).toBe('2026-12-11');
  });

  it('crosses the end of the month and the year', () => {
    expect(dayKey(addDays(new Date(2026, 11, 30), 3))).toBe('2027-01-02');
    expect(dayKey(addDays(new Date(2026, 1, 27), 3))).toBe('2026-03-02');
  });

  it('starts a new card at stage 1, due today', () => {
    expect(newCard('joao-3-16', TODAY)).toEqual({
      verseId: 'joao-3-16',
      stage: 1,
      correct: 0,
      due: dayKey(TODAY)
    });
  });
});

describe('progress storage', () => {
  it('returns nothing without a store', () => {
    expect(loadProgress(null)).toEqual({});
    expect(() => saveProgress(null, {})).not.toThrow();
  });

  it('round-trips the cards it saved', () => {
    const storage = memory();
    const progress: Progress = { 'salmos-23-1': card({ stage: 2, correct: 1 }) };

    saveProgress(storage, progress);
    expect(storage.entries[PROGRESS_KEY]).toBe(JSON.stringify(progress));
    expect(loadProgress(storage)).toEqual(progress);
  });

  it('treats an empty, broken or foreign store as empty progress', () => {
    expect(loadProgress(memory())).toEqual({});
    expect(loadProgress(memory({ [PROGRESS_KEY]: '' }))).toEqual({});
    expect(loadProgress(memory({ [PROGRESS_KEY]: 'not json' }))).toEqual({});
    expect(loadProgress(memory({ [PROGRESS_KEY]: '[1,2,3]' }))).toEqual({});
    expect(loadProgress(memory({ [PROGRESS_KEY]: 'null' }))).toEqual({});
  });

  it('does not throw when the store refuses to write', () => {
    const blocked: ProgressStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      }
    };

    expect(() => saveProgress(blocked, {})).not.toThrow();
  });
});
