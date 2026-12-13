import { describe, expect, it } from 'vitest';
import { WORSHIP_IDS, shuffleIds } from '$shared/audio/youtube';
import { seeded } from '$shared/spirit/motion';

describe('shuffleIds', () => {
  it('keeps every id, just in another order', () => {
    const ordem = shuffleIds(seeded(7));
    expect([...ordem].sort()).toEqual([...WORSHIP_IDS].sort());
    expect(ordem).toHaveLength(WORSHIP_IDS.length);
  });

  it('não começa sempre na mesma música', () => {
    const primeiras = new Set(
      Array.from({ length: 40 }, (_, i) => shuffleIds(seeded(i))[0])
    );
    expect(primeiras.size).toBeGreaterThan(3);
  });

  it('embaralha de fato (não devolve a ordem original sempre)', () => {
    const iguais = Array.from({ length: 30 }, (_, i) => shuffleIds(seeded(i))).filter(
      (o) => o.join(',') === WORSHIP_IDS.join(',')
    );
    expect(iguais.length).toBeLessThan(3);
  });

  it('não altera a lista original', () => {
    const antes = [...WORSHIP_IDS];
    shuffleIds(seeded(3));
    expect([...WORSHIP_IDS]).toEqual(antes);
  });
});
