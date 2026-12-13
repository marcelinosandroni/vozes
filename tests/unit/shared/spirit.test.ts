import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONFIG,
  createSpirit,
  easeInOutCubic,
  lerpPoint,
  ACTION_MS,
  ACTIONS,
  gutterZones,
  headingOf,
  pointInZones,
  randomPoint,
  seeded
} from '$shared/spirit/motion';

describe('easeInOutCubic', () => {
  it('parks at both ends', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(1)).toBe(1);
  });

  it('is slow at the start and at the end, fast in the middle', () => {
    const nearStart = easeInOutCubic(0.1);
    const middle = easeInOutCubic(0.5);
    const nearEnd = 1 - easeInOutCubic(0.9);

    expect(nearStart).toBeLessThan(0.1);
    expect(nearEnd).toBeLessThan(0.1);
    expect(middle).toBeCloseTo(0.5, 5);
    expect(easeInOutCubic(0.5 + 0.01) - middle).toBeGreaterThan(easeInOutCubic(0.11) - nearStart);
  });

  it('clamps outside the range instead of exploding', () => {
    expect(easeInOutCubic(-3)).toBe(0);
    expect(easeInOutCubic(7)).toBe(1);
  });
});

describe('randomPoint', () => {
  it('keeps the spirit away from the very edges', () => {
    const random = seeded(7);
    for (let i = 0; i < 200; i++) {
      const p = randomPoint(random);
      expect(p.x).toBeGreaterThanOrEqual(0.14);
      expect(p.x).toBeLessThanOrEqual(0.86);
      expect(p.y).toBeGreaterThanOrEqual(0.14);
      expect(p.y).toBeLessThanOrEqual(0.86);
    }
  });

  it('is deterministic for a seed, which is what makes these tests possible', () => {
    const a = randomPoint(seeded(42));
    const b = randomPoint(seeded(42));
    expect(a).toEqual(b);
  });
});

describe('lerpPoint', () => {
  it('walks the straight line between two points', () => {
    expect(lerpPoint({ x: 0, y: 0 }, { x: 10, y: 20 }, 0.5)).toEqual({ x: 5, y: 10 });
  });
});

describe('createSpirit', () => {
  const run = (ms: number, random = seeded(3)) => {
    const spirit = createSpirit(random, {
      ...DEFAULT_CONFIG,
      restMs: [400, 400],
      travelMs: [300, 300]
    });
    let state = spirit.state;
    for (let t = 0; t < ms; t += 16) state = spirit.step(16);
    return state;
  };

  it('starts at rest, standing still', () => {
    const spirit = createSpirit(seeded(1));
    expect(spirit.state.phase).toBe('rest');
    expect(spirit.state.shape).toBe('star');
    expect(spirit.state.progress).toBe(0);
  });

  it('leaves only after the rest is over, and then travels', () => {
    let state = run(200);
    expect(state.phase).toBe('rest');

    state = run(600);
    expect(['travel', 'rest']).toContain(state.phase);
  });

  it('travels with a comet or a meteor, never as the standing star', () => {
    const spirit = createSpirit(seeded(11), {
      ...DEFAULT_CONFIG,
      restMs: [0, 0],
      travelMs: [1000, 1000]
    });
    for (let t = 0; t < 500; t += 16) spirit.step(16);
    if (spirit.state.phase === 'travel') {
      expect(['comet', 'meteor']).toContain(spirit.state.shape);
    }
  });

  it('reaches the target and rests there', () => {
    const spirit = createSpirit(seeded(5), {
      ...DEFAULT_CONFIG,
      restMs: [100, 100],
      travelMs: [200, 200]
    });
    let travelled = false;
    for (let t = 0; t < 4000; t += 16) {
      const before = spirit.state.phase;
      const state = spirit.step(16);
      if (before === 'travel' && state.phase === 'rest') travelled = true;
    }
    expect(travelled).toBe(true);
  });

  it('is not thrown off by a huge delta after a backgrounded tab', () => {
    const spirit = createSpirit(seeded(9));
    const state = spirit.step(5000);
    expect(Number.isFinite(state.progress)).toBe(true);
    expect(state.progress).toBeLessThanOrEqual(1);
  });

  it('sometimes stops as an angel to point something out', () => {
    let pointed = false;
    for (let seed = 0; seed < 40 && !pointed; seed++) {
      const spirit = createSpirit(seeded(seed), {
        restMs: [10, 10],
        travelMs: [10, 10],
        pointChance: 0.5,
        angelChance: 0
      });
      for (let t = 0; t < 2000; t += 16) {
        const state = spirit.step(16);
        if (state.pointing && state.shape === 'angel') {
          pointed = true;
          break;
        }
      }
    }
    expect(pointed).toBe(true);
  });
});
describe('gutterZones', () => {
  it('puts the bands around the reading column, never inside it', () => {
    const zones = gutterZones({ x0: 0.3, y0: 0.2, x1: 0.7, y1: 0.8 });
    expect(zones.length).toBe(4);
    for (const zone of zones) {
      const overlaps = zone.x1 > 0.3 && zone.x0 < 0.7 && zone.y1 > 0.2 && zone.y0 < 0.8;
      expect(overlaps).toBe(false);
    }
  });

  it('keeps to the outer strips when the column fills the screen (a phone)', () => {
    const zones = gutterZones({ x0: 0.01, y0: 0.01, x1: 0.99, y1: 0.99 });
    expect(zones).toHaveLength(2);
    // nunca o meio: as faixas ficam nas bordas, onde só existe preenchimento
    for (const zone of zones) {
      expect(zone.x1 <= 0.12 || zone.x0 >= 0.88).toBe(true);
    }
  });

  it('samples only inside the allowed bands', () => {
    const random = seeded(21);
    const zones = gutterZones({ x0: 0.34, y0: 0.12, x1: 0.66, y1: 0.88 });
    for (let i = 0; i < 400; i++) {
      const p = pointInZones(random, zones);
      const inside = p.x > 0.34 && p.x < 0.66 && p.y > 0.12 && p.y < 0.88;
      expect(inside).toBe(false);
    }
  });
});
describe('headingOf', () => {
  it('points to where the spirit is going, correcting for the wide screen', () => {
    const state = { from: { x: 0.1, y: 0.5 }, to: { x: 0.9, y: 0.5 } } as never;
    // voando para a direita: 0 radiano (a textura do cometa aponta para +x)
    expect(headingOf(state, 1)).toBeCloseTo(0, 6);

    const down = { from: { x: 0.5, y: 0.8 }, to: { x: 0.5, y: 0.2 } } as never;
    expect(headingOf(down, 1.6)).toBeCloseTo(-Math.PI / 2, 6);

    const up = { from: { x: 0.5, y: 0.2 }, to: { x: 0.5, y: 0.8 } } as never;
    expect(headingOf(up, 1.6)).toBeCloseTo(Math.PI / 2, 6);
  });

  it('does not divide by zero when the spirit stands still', () => {
    const still = { from: { x: 0.5, y: 0.5 }, to: { x: 0.5, y: 0.5 } } as never;
    expect(headingOf(still, 1.6)).toBe(0);
  });
});

describe('ações do anjinho', () => {
  it('toda ação tem duração e é uma das dez previstas', () => {
    expect(ACTIONS).toHaveLength(10);
    for (const action of ACTIONS) {
      expect(ACTION_MS[action]).toBeGreaterThan(2000);
      expect(ACTION_MS[action]).toBeLessThan(6000);
    }
  });

  it('quando vira anjo, sempre escolhe uma ação', () => {
    let sawActions = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      const spirit = createSpirit(seeded(seed), {
        restMs: [10, 10],
        travelMs: [10, 10],
        pointChance: 1,
        angelChance: 0
      });
      for (let t = 0; t < 1200; t += 16) {
        const state = spirit.step(16);
        if (state.shape === 'angel') {
          expect(state.action).not.toBeNull();
          sawActions.add(state.action as string);
        }
      }
    }
    // e sorteia: com 30 sementes não pode sair sempre a mesma
    expect(sawActions.size).toBeGreaterThan(2);
  });

  it('a estrela e o cometa não têm ação pendurada', () => {
    const spirit = createSpirit(seeded(2), {
      restMs: [0, 0],
      travelMs: [2000, 2000],
      pointChance: 0,
      angelChance: 0
    });
    for (let t = 0; t < 400; t += 16) {
      const state = spirit.step(16);
      if (state.shape !== 'angel') expect(state.action).toBeNull();
    }
  });
});
