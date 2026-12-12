/**
 * Lectio divina — the pure state machine.
 *
 * No DOM, no timers, no `window`: the UI owns the clock and calls `tick()`.
 * Every method is total — calling them out of order is a no-op, never a throw.
 */

export type LectioStep = {
  id: string;
  title: string;
  prompt: string;
};

export type SessionOptions = {
  minutes: number;
  steps: readonly LectioStep[];
};

export type SessionSnapshot = {
  stepIndex: number;
  stepDuration: number;
  elapsed: number;
  remaining: number;
  totalElapsed: number;
  totalDuration: number;
  running: boolean;
  started: boolean;
  completed: boolean;
  stepDurations: readonly number[];
};

export type Session = {
  readonly stepIndex: number;
  readonly elapsed: number;
  readonly running: boolean;
  readonly started: boolean;
  readonly completed: boolean;
  readonly stepDurations: readonly number[];
  start(): void;
  tick(seconds: number): void;
  pause(): void;
  resume(): void;
  next(): void;
  snapshot(): SessionSnapshot;
};

/** Salmo 23:1–3 — Almeida, public domain. */
export const LECTIO_PASSAGE = {
  reference: 'Salmo 23:1–3',
  verses: [
    'O Senhor é o meu pastor; nada me faltará.',
    'Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas.',
    'Refrigera a minha alma; guia-me pelas veredas da justiça, por amor do seu nome.'
  ]
} as const;

export const LECTIO_STEPS: readonly LectioStep[] = [
  {
    id: 'leitura',
    title: 'Leitura',
    prompt: 'Leia devagar, uma linha por respiração. Ainda não há nada a fazer com o texto.'
  },
  {
    id: 'meditacao',
    title: 'Meditação',
    prompt: 'Escolha uma palavra ou uma frase e fique com ela. Repita em silêncio, sem explicar.'
  },
  {
    id: 'oracao',
    title: 'Oração',
    prompt: 'Responda ao texto com as suas palavras, ou sem nenhuma. Ninguém está avaliando.'
  },
  {
    id: 'contemplacao',
    title: 'Contemplação',
    prompt: 'Silêncio. Não há nada a produzir. O texto continua aqui quando você quiser voltar.'
  }
];

export const LECTIO_DURATIONS = [5, 10, 20] as const;

/**
 * Splits a number of seconds into `parts` equal slices. The last slice absorbs
 * the remainder, so the shares always add up to the total exactly.
 */
export function splitDuration(totalSeconds: number, parts: number): number[] {
  if (!Number.isFinite(totalSeconds) || parts <= 0) return [];

  const total = Math.max(0, Math.floor(totalSeconds));
  const base = Math.floor(total / parts);
  const shares = Array.from({ length: parts }, () => base);
  shares[parts - 1] = total - base * (parts - 1);
  return shares;
}

export function createSession({ minutes, steps }: SessionOptions): Session {
  const count = Math.max(1, steps.length);
  const totalDuration = Math.max(0, Math.round(minutes * 60));
  const stepDurations = splitDuration(totalDuration, count);

  const startsAt = stepDurations.reduce<number[]>((acc, share, index) => {
    acc.push(index === 0 ? 0 : acc[index - 1] + stepDurations[index - 1]);
    return acc;
  }, []);

  let stepIndex = 0;
  let elapsed = 0;
  let running = false;
  let started = false;
  let completed = false;

  const durationAt = (index: number) => stepDurations[index] ?? 0;
  const lastIndex = stepDurations.length - 1;

  function complete() {
    stepIndex = lastIndex;
    elapsed = durationAt(lastIndex);
    running = false;
    completed = true;
  }

  function advance(seconds: number) {
    let rest = seconds;
    let guard = stepDurations.length + 1;

    while (rest > 0 && !completed && guard-- > 0) {
      const room = durationAt(stepIndex) - elapsed;

      if (rest < room) {
        elapsed += rest;
        return;
      }

      rest -= room;
      elapsed = durationAt(stepIndex);

      if (stepIndex >= lastIndex) {
        complete();
        return;
      }

      stepIndex += 1;
      elapsed = 0;
    }
  }

  return {
    get stepIndex() {
      return stepIndex;
    },
    get elapsed() {
      return elapsed;
    },
    get running() {
      return running;
    },
    get started() {
      return started;
    },
    get completed() {
      return completed;
    },
    get stepDurations() {
      return stepDurations;
    },

    start() {
      if (started || completed) return;
      started = true;
      running = true;
    },

    /** Ticks past the end of a step move on; past the last step the session is done. */
    tick(seconds) {
      if (!running || completed) return;
      if (!Number.isFinite(seconds) || seconds <= 0) return;
      started = true;
      advance(seconds);
    },

    pause() {
      if (!running) return;
      running = false;
    },

    resume() {
      if (completed || running) return;
      started = true;
      running = true;
    },

    /** Leaves the current step at once. Idempotent once the session is finished. */
    next() {
      if (completed) return;
      started = true;

      if (stepIndex >= lastIndex) {
        complete();
        return;
      }

      stepIndex += 1;
      elapsed = 0;
    },

    snapshot(): SessionSnapshot {
      const stepDuration = durationAt(stepIndex);
      const before = startsAt[stepIndex] ?? 0;

      return {
        stepIndex,
        stepDuration,
        elapsed,
        remaining: Math.max(0, stepDuration - elapsed),
        totalElapsed: before + elapsed,
        totalDuration,
        running,
        started,
        completed,
        stepDurations
      };
    }
  };
}
