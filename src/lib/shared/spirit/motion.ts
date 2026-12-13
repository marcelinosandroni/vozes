/**
 * The little spirit that crosses the screen.
 *
 * Pure motion only: no three.js here, so the timing can be tested without a GPU. The shape of the
 * movement is the point — it leaves slowly, crosses fast, arrives slowing down, and rests long
 * enough to be noticed without becoming an animation to watch.
 */

export type Shape = 'star' | 'comet' | 'meteor' | 'angel';

export type Point = { x: number; y: number };

export type Phase = 'rest' | 'travel';

export type SpiritState = {
  phase: Phase;
  shape: Shape;
  /** Milliseconds left in the current phase. */
  remaining: number;
  from: Point;
  to: Point;
  /** 0..1 progress of the current travel. */
  progress: number;
  /** Travel duration in ms, kept so easing stays stable if a frame is late. */
  duration: number;
  /** True while the spirit has stopped to point something out. */
  pointing: boolean;
};

export type Config = {
  restMs: [number, number];
  travelMs: [number, number];
  /** Chance that a rest becomes a pointing pause, answering the user with a hint. */
  pointChance: number;
  /** Chance that a rest becomes an angel even when it does not point. */
  angelChance: number;
};

export const DEFAULT_CONFIG: Config = {
  restMs: [2200, 5200],
  travelMs: [900, 1700],
  pointChance: 0.22,
  angelChance: 0.1
};

/** Mulberry32: deterministic in tests, random in the app. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Slow out, fast middle, slow in: the whole feel of the thing comes from this curve. */
export function easeInOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5 ? 4 * clamped ** 3 : 1 - (-2 * clamped + 2) ** 3 / 2;
}

export function lerpPoint(from: Point, to: Point, t: number): Point {
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

const pick = <T,>(values: readonly T[], random: () => number): T =>
  values[Math.floor(random() * values.length) % values.length];

const between = ([min, max]: [number, number], random: () => number) =>
  min + random() * (max - min);

/** Somewhere in the safe band of the viewport, away from the very edges. */
export function randomPoint(random: () => number, margin = 0.14): Point {
  return {
    x: margin + random() * (1 - margin * 2),
    y: margin + random() * (1 - margin * 2)
  };
}

export function createSpirit(
  random: () => number = Math.random,
  config: Config = DEFAULT_CONFIG
): { state: SpiritState; step(deltaMs: number): SpiritState } {
  let state: SpiritState = {
    phase: 'rest',
    shape: 'star',
    remaining: between(config.restMs, random),
    from: randomPoint(random),
    to: randomPoint(random),
    progress: 0,
    duration: 0,
    pointing: false
  };

  let elapsed = 0;

  function startTravel() {
    const duration = between(config.travelMs, random);
    elapsed = 0;
    state = {
      ...state,
      phase: 'travel',
      from: { ...state.to },
      to: randomPoint(random),
      duration,
      progress: 0,
      // comet and meteor are the travelling shapes; the star is for standing still
      shape: random() < 0.5 ? 'comet' : 'meteor',
      pointing: false
    };
  }

  function startRest() {
    const pointing = random() < config.pointChance;
    const angel = pointing || random() < config.angelChance;
    state = {
      ...state,
      phase: 'rest',
      shape: angel ? 'angel' : 'star',
      remaining: pointing ? 4200 : between(config.restMs, random),
      pointing,
      progress: 0,
      duration: 0
    };
  }

  return {
    get state() {
      return state;
    },
    step(deltaMs: number): SpiritState {
      const delta = Math.min(deltaMs, 120); // a backgrounded tab returns with a huge delta

      if (state.phase === 'travel') {
        elapsed += delta;
        const progress = Math.min(1, elapsed / state.duration);
        state = { ...state, progress, remaining: Math.max(0, state.duration - elapsed) };
        if (progress >= 1) startRest();
        return state;
      }

      state = { ...state, remaining: state.remaining - delta };
      if (state.remaining <= 0) startTravel();
      return state;
    }
  };
}

export function positionOf(state: SpiritState, random: () => number = Math.random): Point {
  if (state.phase === 'rest') return state.to;
  return lerpPoint(state.from, state.to, easeInOutCubic(state.progress));
}

export { pick };
