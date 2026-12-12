import { describe, expect, it } from 'vitest';
import {
  certaintyLabels,
  certaintyNotes,
  eraLabel,
  eras,
  groupByEra,
  routeById,
  routes,
  routesOf
} from '$features/jornadas/domain/routes';

const REFERENCE = /^[1-3]?\s?[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ÿ]+\s\d+:\d+$/;
const CERTAINTIES = ['documented', 'debated', 'traditional'] as const;
const ERA_IDS = eras.map((era) => era.id);

describe('journey routes', () => {
  it('delivers 26 routes', () => {
    expect(routes).toHaveLength(26);
  });

  it('keeps every id unique', () => {
    const ids = routes.map((route) => route.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every route at least three stops', () => {
    for (const route of routes) {
      expect(route.stops.length, route.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('numbers the stops 1..n without a gap or a repeat', () => {
    for (const route of routes) {
      const numbers = route.stops.map((stop) => stop.n);
      expect(numbers, route.id).toEqual(
        Array.from({ length: route.stops.length }, (_, i) => i + 1)
      );
      expect(new Set(numbers).size, route.id).toBe(numbers.length);
    }
  });

  it('cites a real chapter:verse on every stop', () => {
    for (const route of routes) {
      for (const stop of route.stops) {
        expect(stop.reference, `${route.id} ${stop.n}`).toMatch(REFERENCE);
      }
    }
  });

  it('never repeats a reference inside the same route', () => {
    for (const route of routes) {
      const references = route.stops.map((stop) => stop.reference);
      expect(new Set(references).size, route.id).toBe(references.length);
    }
  });

  it('keeps every certainty inside the union, with words for the screen', () => {
    for (const route of routes) {
      expect(CERTAINTIES, route.id).toContain(route.certainty);
      expect(certaintyLabels[route.certainty].trim(), route.id).not.toBe('');
      expect(certaintyNotes[route.certainty].trim(), route.id).not.toBe('');
    }
    // Every value of the union is proven by at least one route: no branch is dead copy.
    expect(new Set(routes.map((route) => route.certainty))).toEqual(new Set(CERTAINTIES));
  });

  it('keeps every route inside a real era id', () => {
    for (const route of routes) {
      expect(ERA_IDS, route.id).toContain(route.era);
      expect(eraLabel(route.era).trim(), route.id).not.toBe('');
    }
  });

  it('fills every field of every stop and route', () => {
    for (const route of routes) {
      expect(route.name.trim(), route.id).not.toBe('');
      expect(route.summary.trim(), route.id).not.toBe('');
      for (const stop of route.stops) {
        for (const field of ['place', 'reference', 'note'] as const) {
          expect(stop[field].trim(), `${route.id} ${stop.n} ${field}`).not.toBe('');
        }
      }
    }
  });

  it('finds a route by id and never invents one', () => {
    expect(routeById('paixao')?.name).toBe('A paixão em Jerusalém');
    expect(routeById('nao-existe')).toBeUndefined();
  });

  it('groups routes by era in reading order and drops empty eras', () => {
    const groups = groupByEra();
    expect(groups.length).toBeLessThanOrEqual(eras.length);
    expect(groups.every((group) => group.routes.length > 0)).toBe(true);
    const orders = groups.map((group) => eras.find((era) => era.id === group.id)?.order ?? 0);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    expect(groups.reduce((sum, group) => sum + group.routes.length, 0)).toBe(routes.length);
  });

  it('filters by era without losing or duplicating a route', () => {
    const counted = eras.reduce((sum, era) => sum + routesOf(era.id).length, 0);
    expect(counted).toBe(routes.length);
  });
});
