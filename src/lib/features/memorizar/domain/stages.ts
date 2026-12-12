/**
 * Memorisation — four stages of practice and a local schedule.
 *
 * Pure functions only: no DOM, no storage call, no clock. The page injects a
 * storage object and passes `today` in, so every rule here is a unit test.
 *
 * There is no score and no comparison. A miss moves the card back to today and
 * clears the count of correct answers in a row; nothing is ever shown about it
 * beyond the next date.
 */

export type Stage = 1 | 2 | 3 | 4;

export type StageInfo = {
  readonly id: Stage;
  readonly name: string;
  readonly hint: string;
};

export const STAGES: readonly StageInfo[] = [
  {
    id: 1,
    name: 'Ler inteiro',
    hint: 'O versículo inteiro, para ler devagar.'
  },
  {
    id: 2,
    name: 'Completar lacunas',
    hint: 'Uma palavra a cada três fica em branco.'
  },
  {
    id: 3,
    name: 'Primeiras letras',
    hint: 'Só a primeira letra de cada palavra.'
  },
  {
    id: 4,
    name: 'Recitar',
    hint: 'Só a referência. O texto aparece se você pedir.'
  }
];

/** One token per hidden word, so the word count never changes. */
export const BLANK = '____';

export type Card = {
  readonly verseId: string;
  readonly stage: Stage;
  /** Correct answers in a row. Never displayed: it only picks the interval. */
  readonly correct: number;
  /** Local calendar day for the next review, as `YYYY-MM-DD`. */
  readonly due: string;
};

export type ReviewResult = 'correct' | 'miss';

export type Progress = Record<string, Card>;

export type ProgressStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export const PROGRESS_KEY = 'vozes.memorizar';

/** Days until the next review, indexed by correct answers in a row. */
export const INTERVALS = [1, 3, 7, 30] as const;

export function words(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/**
 * The stage contract: the verse keeps its word count at every stage but the
 * fourth, and the fourth shows nothing at all — only the reference is on screen.
 */
export function mask(verse: string, stage: Stage): string {
  if (stage === 1) return verse.trim();
  if (stage === 4) return '';

  return words(verse)
    .map((word, index) => {
      if (stage === 2) return (index + 1) % 3 === 0 ? BLANK : word;
      return word.slice(0, 1);
    })
    .join(' ');
}

/** Local calendar day, never UTC: a review due "today" means the reader's today. */
export function dayKey(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function isDue(card: Card, today: Date): boolean {
  return card.due <= dayKey(today);
}

/**
 * A miss returns the card to today. Correct answers walk 1, 3, 7 and then 30
 * days, and stay at 30 however many times the reader gets it right.
 */
export function nextReview(card: Card, result: ReviewResult, today: Date): Card {
  if (result === 'miss') {
    return { ...card, correct: 0, due: dayKey(today) };
  }

  const correct = Math.max(0, Math.floor(card.correct)) + 1;
  const interval = INTERVALS[Math.min(correct, INTERVALS.length) - 1];
  return { ...card, correct, due: dayKey(addDays(today, interval)) };
}

/** New card for a verse the reader has not practised yet. */
export function newCard(verseId: string, today: Date): Card {
  return { verseId, stage: 1, correct: 0, due: dayKey(today) };
}

/** A broken store and a blocked store are both ordinary: progress starts empty. */
export function loadProgress(storage: ProgressStorage | null): Progress {
  if (!storage) return {};

  try {
    const raw = storage.getItem(PROGRESS_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Progress;
  } catch {
    return {};
  }
}

export function saveProgress(storage: ProgressStorage | null, progress: Progress): void {
  if (!storage) return;

  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* Quota or private mode: the practice still works, the date just is not kept. */
  }
}
