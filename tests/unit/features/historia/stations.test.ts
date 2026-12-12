import { describe, expect, it } from 'vitest';
import { deliveredEras, eras, stations } from '$features/historia/domain';

const REFERENCE = /^[1-3]?\s?[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ÿ]+\s\d+:\d+$/;
const ERA_IDS = eras.map((era) => era.id);

describe('story stations', () => {
  it('delivers 72 stations across the thirteen eras', () => {
    expect(stations).toHaveLength(72);
  });

  it('numbers stations 1..72 without gaps', () => {
    expect(stations.map((station) => station.n)).toEqual(
      Array.from({ length: 72 }, (_, i) => i + 1)
    );
  });

  it('keeps every station inside a real era id', () => {
    for (const station of stations) {
      expect(ERA_IDS).toContain(station.era);
    }
  });

  it('follows the era order of the 13 eras', () => {
    const order = new Map(eras.map((era) => [era.id, era.order]));
    const sequence = stations.map((station) => order.get(station.era) ?? 0);
    expect(sequence).toEqual([...sequence].sort((a, b) => a - b));
  });

  it('cites a real chapter:verse format', () => {
    for (const station of stations) {
      expect(station.reference).toMatch(REFERENCE);
    }
  });

  it('never repeats a reference', () => {
    const references = stations.map((station) => station.reference);
    expect(new Set(references).size).toBe(references.length);
  });

  it('fills every field', () => {
    for (const station of stations) {
      for (const field of [
        'title',
        'period',
        'place',
        'reference',
        'verse',
        'summary',
        'tension',
        'thread'
      ] as const) {
        expect(station[field].trim(), `${station.n} ${field}`).not.toBe('');
      }
    }
  });

  it('keeps titles between 2 and 5 words', () => {
    for (const station of stations) {
      const words = station.title.trim().split(/\s+/);
      expect(words.length, station.title).toBeGreaterThanOrEqual(2);
      expect(words.length, station.title).toBeLessThanOrEqual(5);
    }
  });

  it('asks a question in every tension', () => {
    for (const station of stations) {
      expect(station.tension.trim().endsWith('?'), station.title).toBe(true);
    }
  });

  it('reports exactly the eras that have stations', () => {
    expect(deliveredEras.map((era) => era.label)).toEqual([
      'Primórdios',
      'Patriarcas',
      'Êxodo',
      'Conquista e Juízes',
      'Reino',
      'Profetas',
      'Exílio',
      'Retorno',
      'Silêncio',
      'Encarnação',
      'Paixão',
      'Igreja',
      'Consumação'
    ]);
  });

  it('gives every era the number of stations it promises', () => {
    const counts = deliveredEras.map((era) => [
      era.id,
      stations.filter((station) => station.era === era.id).length
    ]);
    expect(Object.fromEntries(counts)).toEqual({
      primordios: 6,
      patriarcas: 6,
      exodo: 6,
      conquista: 5,
      reino: 5,
      profetas: 6,
      exilio: 6,
      retorno: 5,
      silencio: 5,
      encarnacao: 6,
      paixao: 6,
      igreja: 5,
      consumacao: 5
    });
  });

  it('never dates the consummation', () => {
    for (const station of stations.filter((item) => item.era === 'consumacao')) {
      expect(station.period, station.title).not.toMatch(/\d/);
    }
  });

  it('never claims stations for an era that has none', () => {
    const delivered = new Set(deliveredEras.map((era) => era.id));
    for (const station of stations) {
      expect(delivered.has(station.era)).toBe(true);
    }
    expect(delivered.size).toBe(eras.length);
  });
});
