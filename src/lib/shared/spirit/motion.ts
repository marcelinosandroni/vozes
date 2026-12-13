/**
 * The little spirit that crosses the screen.
 *
 * Pure motion only: no three.js here, so the timing can be tested without a GPU. The shape of the
 * movement is the point — it leaves slowly, crosses fast, arrives slowing down, and rests long
 * enough to be noticed without becoming an animation to watch.
 */

export type Shape = 'star' | 'comet' | 'meteor' | 'angel';

/** What the angel does while it stands there. Chosen at random, kept short, never interrupts. */
export const ACTIONS = [
  'point',
  'shoot',
  'hearts',
  'fade',
  'teleport',
  'abduct',
  'wave',
  'bounce',
  'sleep',
  'blink'
] as const;

export type Action = (typeof ACTIONS)[number];

export const ACTION_MS: Record<Action, number> = {
  point: 4200,
  shoot: 3600,
  hearts: 3800,
  fade: 4200,
  teleport: 3200,
  abduct: 4400,
  wave: 3200,
  bounce: 3000,
  sleep: 5200,
  blink: 2600
};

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
  /** What the angel is doing during this rest, when the shape is an angel. */
  action: Action | null;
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

const pick = <T>(values: readonly T[], random: () => number): T =>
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

/** A rectangle in the same 0..1 space as the points. */
export type Zone = { x0: number; y0: number; x1: number; y1: number };

/**
 * Bands where the spirit may stand: the gutters around the reading column.
 *
 * The star is decoration, so it never parks over a paragraph. Given the content rectangle, the
 * allowed places are the four margins around it — and when the column fills the screen (a phone),
 * the bands collapse and the spirit keeps to the very edge.
 */
export function gutterZones(content: Zone, edge = 0.035, pad = 0.045): Zone[] {
  const zones: Zone[] = [];
  const left = content.x0 - pad;
  const right = 1 - content.x1 - pad;

  if (left > edge + 0.03) zones.push({ x0: edge, y0: edge, x1: content.x0 - pad, y1: 1 - edge });
  if (right > edge + 0.03)
    zones.push({ x0: content.x1 + pad, y0: edge, x1: 1 - edge, y1: 1 - edge });

  const top = content.y0 - pad;
  if (top > edge + 0.03) zones.push({ x0: edge, y0: edge, x1: 1 - edge, y1: content.y0 - pad });

  const bottom = 1 - content.y1 - pad;
  if (bottom > edge + 0.03)
    zones.push({ x0: edge, y0: content.y1 + pad, x1: 1 - edge, y1: 1 - edge });

  if (zones.length) return zones;

  // A column wide enough to leave no room must not push the spirit back onto the text: keep it to
  // the outermost strips, where only padding lives.
  return [
    { x0: edge, y0: edge, x1: 0.11, y1: 1 - edge },
    { x0: 0.89, y0: edge, x1: 1 - edge, y1: 1 - edge }
  ];
}

/** Picks a point weighted by area, so a wide gutter is not starved by a narrow one. */
export function pointInZones(random: () => number, zones: Zone[]): Point {
  const areas = zones.map((z) => Math.max(0, z.x1 - z.x0) * Math.max(0, z.y1 - z.y0));
  const total = areas.reduce((sum, a) => sum + a, 0) || 1;

  let ticket = random() * total;
  for (let i = 0; i < zones.length; i++) {
    ticket -= areas[i];
    if (ticket <= 0 || i === zones.length - 1) {
      const zone = zones[i];
      return {
        x: zone.x0 + random() * Math.max(0, zone.x1 - zone.x0),
        y: zone.y0 + random() * Math.max(0, zone.y1 - zone.y0)
      };
    }
  }
  return { x: 0.5, y: 0.5 };
}

export type PointPicker = () => Point;

export function createSpirit(
  random: () => number = Math.random,
  config: Config = DEFAULT_CONFIG,
  pickPoint: PointPicker = () => randomPoint(random)
): { state: SpiritState; step(deltaMs: number): SpiritState } {
  let state: SpiritState = {
    phase: 'rest',
    shape: 'star',
    remaining: between(config.restMs, random),
    from: pickPoint(),
    to: pickPoint(),
    progress: 0,
    duration: 0,
    pointing: false,
    action: null
  };

  let elapsed = 0;

  function startTravel() {
    const duration = between(config.travelMs, random);
    elapsed = 0;
    state = {
      ...state,
      phase: 'travel',
      from: { ...state.to },
      to: pickPoint(),
      duration,
      progress: 0,
      // comet and meteor are the travelling shapes; the star is for standing still
      shape: random() < 0.5 ? 'comet' : 'meteor',
      pointing: false,
      action: null
    };
  }

  function startRest() {
    const pointing = random() < config.pointChance;
    const angel = pointing || random() < config.angelChance;
    const action = angel ? pick(ACTIONS, random) : null;

    state = {
      ...state,
      phase: 'rest',
      shape: angel ? 'angel' : 'star',
      remaining: action ? ACTION_MS[action] : between(config.restMs, random),
      pointing,
      action,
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

/**
 * Direction of travel in radians, with the x axis corrected by the viewport aspect ratio so a
 * diagonal really looks diagonal. The comet's head must lead and the tail must trail.
 */
export function headingOf(state: SpiritState, aspect: number): number {
  const dx = (state.to.x - state.from.x) * aspect;
  const dy = state.to.y - state.from.y;
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return 0;
  return Math.atan2(dy, dx);
}

export function positionOf(state: SpiritState, random: () => number = Math.random): Point {
  if (state.phase === 'rest') return state.to;
  return lerpPoint(state.from, state.to, easeInOutCubic(state.progress));
}

export { pick };
