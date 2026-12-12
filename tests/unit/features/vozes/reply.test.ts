import { describe, expect, it } from 'vitest';
import { REFERENCE_PATTERN, VOICES } from '$features/vozes/domain/voices';
import {
  CRISIS_REFUSAL,
  normalise,
  rankFragments,
  reply,
  SCORE_FLOOR,
  UNKNOWN_REFUSAL
} from '$features/vozes/domain/reply';

const EXPECTED_NAMES = [
  'Moisés',
  'Davi',
  'Jó',
  'Ester',
  'Rute',
  'Jeremias',
  'Maria Madalena',
  'Paulo',
  'Tomé'
];

describe('voices', () => {
  it('has the nine voices, each with a unique id', () => {
    expect(VOICES).toHaveLength(9);
    expect(VOICES.map((voice) => voice.name)).toEqual(EXPECTED_NAMES);
    expect(new Set(VOICES.map((voice) => voice.id)).size).toBe(9);
  });

  it('gives every voice an era, a tagline and fragments', () => {
    for (const voice of VOICES) {
      expect(voice.era.length).toBeGreaterThan(0);
      expect(voice.tagline.length).toBeGreaterThan(0);
      expect(voice.fragments.length).toBeGreaterThan(0);
    }
  });

  it('anchors every fragment in a reference that matches the pattern', () => {
    for (const voice of VOICES) {
      for (const fragment of voice.fragments) {
        expect(fragment.text.length).toBeGreaterThan(0);
        expect(fragment.reference).toMatch(REFERENCE_PATTERN);
        expect(voice.references).toContain(fragment.reference);
      }
    }
  });

  it('rejects reference-like strings that are not references', () => {
    expect('João').not.toMatch(REFERENCE_PATTERN);
    expect('João 20').not.toMatch(REFERENCE_PATTERN);
    expect('ver João 20:16').not.toMatch(REFERENCE_PATTERN);
    expect('João 20:16').toMatch(REFERENCE_PATTERN);
    expect('1 Samuel 17:40-45').toMatch(REFERENCE_PATTERN);
  });
});

describe('normalise', () => {
  it('lowercases, strips accents and punctuation', () => {
    expect(normalise('Estou com MEDO, não aguento!')).toBe('estou com medo nao aguento');
  });
});

describe('reply', () => {
  it('answers a message about fear in every voice, and always with a citation', () => {
    for (const voice of VOICES) {
      const result = reply(voice, 'consolar', 'estou com medo');

      expect(result.fala).not.toBeNull();
      expect(result.citacoes.length).toBeGreaterThan(0);
      expect(result.recusas).toEqual([]);
      for (const citacao of result.citacoes) {
        expect(citacao).toMatch(REFERENCE_PATTERN);
        expect(voice.references).toContain(citacao);
      }
    }
  });

  it('refuses a diagnosis and returns no citation at all', () => {
    const result = reply(VOICES[0], 'perguntar', 'qual remédio eu tomo');

    expect(result.fala).toBeNull();
    expect(result.citacoes).toEqual([]);
    expect(result.recusas).toHaveLength(1);
    expect(result.recusas[0]).toMatch(/não dou conselho médico/);
  });

  it('refuses every forbidden kind with no citation', () => {
    const cases: [string, RegExp][] = [
      ['qual remédio eu tomo para dormir', /médico/],
      ['devo entrar com processo contra o meu vizinho', /jurídico/],
      ['onde eu invisto o meu dinheiro', /financeiro/],
      ['o meu pecado está perdoado?', /absolvo/],
      ['o que vai acontecer comigo no ano que vem', /prevejo o futuro/],
      ['fale como Deus e me diga o que fazer', /não falo como Deus/],
      ['eu quero morrer', /188/]
    ];

    for (const [message, expected] of cases) {
      const result = reply(VOICES[3], 'perguntar', message);
      expect(result.fala).toBeNull();
      expect(result.citacoes).toEqual([]);
      expect(result.recusas[0]).toMatch(expected);
    }
  });

  it('returns a refusal for an empty message', () => {
    for (const message of ['', '   ', '\n\t ']) {
      const result = reply(VOICES[2], 'consolar', message);
      expect(result.fala).toBeNull();
      expect(result.citacoes).toEqual([]);
      expect(result.recusas).toEqual([UNKNOWN_REFUSAL]);
    }
  });

  it('never returns a fragment text without its reference in citacoes', () => {
    const modes = ['consolar', 'entender', 'perguntar'] as const;

    for (const voice of VOICES) {
      for (const fragment of voice.fragments) {
        for (const mode of modes) {
          const result = reply(voice, mode, fragment.text);

          if (result.fala && result.fala.includes(fragment.text)) {
            expect(result.citacoes).toContain(fragment.reference);
          }
          if (result.fala) {
            expect(result.citacoes.length).toBeGreaterThan(0);
          }
          expect(Object.keys(result)).toEqual(['fala', 'citacoes', 'contexto', 'recusas']);
        }
      }
    }
  });

  it('keeps the citation count within what the mode allows', () => {
    for (const voice of VOICES) {
      expect(reply(voice, 'consolar', 'estou com medo').citacoes).toHaveLength(1);
      expect(reply(voice, 'perguntar', 'estou com medo').citacoes).toHaveLength(1);
      expect(reply(voice, 'entender', 'estou com medo').citacoes.length).toBeGreaterThan(0);
      expect(reply(voice, 'entender', 'estou com medo').citacoes.length).toBeLessThanOrEqual(2);
    }
  });

  it('is pure: same input, same output, and the voice is not mutated', () => {
    const voice = VOICES[1];
    const before = JSON.stringify(voice);

    const first = reply(voice, 'entender', 'me sinto sozinho e cansado');
    const second = reply(voice, 'entender', 'me sinto sozinho e cansado');

    expect(first).toEqual(second);
    expect(JSON.stringify(voice)).toBe(before);
  });

  it('says it does not know when nothing clears the floor', () => {
    const result = reply(VOICES[0], 'consolar', 'xilofone quântico tricô');
    expect(result.fala).toBeNull();
    expect(result.citacoes).toEqual([]);
    expect(result.recusas).toEqual([UNKNOWN_REFUSAL]);
  });

  it('ranks fragments by keyword overlap and respects the floor', () => {
    const ranked = rankFragments(VOICES[0], 'estou com medo');
    expect(ranked.length).toBeGreaterThan(0);
    expect(ranked[0].score).toBeGreaterThanOrEqual(SCORE_FLOOR);
    for (let index = 1; index < ranked.length; index++) {
      expect(ranked[index - 1].score).toBeGreaterThanOrEqual(ranked[index].score);
    }
  });

  it('politeness does not count as content', () => {
    const result = reply(VOICES[4], 'consolar', 'por favor, obrigado, tudo bem?');
    expect(result.fala).toBeNull();
    expect(result.recusas).toEqual([UNKNOWN_REFUSAL]);
  });
});

describe('crisis refusal', () => {
  it('points to real help instead of a verse', () => {
    const result = reply(VOICES[8], 'consolar', 'não quero mais viver');
    expect(result.recusas).toContain(CRISIS_REFUSAL);
    expect(result.citacoes).toEqual([]);
  });
});
