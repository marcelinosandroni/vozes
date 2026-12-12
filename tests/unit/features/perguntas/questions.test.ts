import { describe, expect, it } from 'vitest';
import {
  QUESTIONS,
  TRADITIONS,
  findQuestion,
  isCrisis,
  searchQuestions
} from '$features/perguntas/domain/questions';

const TRADITION_KEYS = ['catholic', 'protestant', 'orthodox'] as const;
const BANNED = ['herege', 'errado', 'falso', 'mentira'];

function words(text: string): number {
  return text.trim().split(/\s+/).length;
}

describe('questions corpus', () => {
  it('has exactly thirty questions', () => {
    expect(QUESTIONS).toHaveLength(30);
  });

  it('has unique ids', () => {
    const ids = QUESTIONS.map((question) => question.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every tradition a paragraph of 35 to 80 words', () => {
    for (const question of QUESTIONS) {
      for (const key of TRADITION_KEYS) {
        const count = words(question[key]);
        expect(count, `${question.id}.${key}`).toBeGreaterThanOrEqual(35);
        expect(count, `${question.id}.${key}`).toBeLessThanOrEqual(80);
      }
    }
  });

  it('never leaves the open gap empty', () => {
    for (const question of QUESTIONS) {
      expect(question.unanswered.trim(), question.id).not.toBe('');
    }
  });

  it('carries one to three non-empty references per question', () => {
    for (const question of QUESTIONS) {
      expect(question.references.length, question.id).toBeGreaterThanOrEqual(1);
      expect(question.references.length, question.id).toBeLessThanOrEqual(3);
      for (const reference of question.references) {
        expect(reference.trim(), question.id).not.toBe('');
      }
    }
  });

  it('marks suicide and self-harm questions as crisis', () => {
    const suicide = findQuestion('suicidio');
    expect(suicide).toBeDefined();
    expect(isCrisis(suicide!)).toBe(true);
    expect(suicide!.question).toMatch(/me matar/i);

    const crisis = QUESTIONS.filter(isCrisis);
    expect(crisis.length).toBeGreaterThanOrEqual(1);
    for (const question of crisis) {
      expect(question.id).toBe('suicidio');
    }
  });

  it('never calls another tradition a heretic, wrong, false or a lie', () => {
    for (const question of QUESTIONS) {
      for (const key of TRADITION_KEYS) {
        const text = question[key].toLowerCase();
        for (const word of BANNED) {
          expect(text, `${question.id}.${key} contains "${word}"`).not.toContain(word);
        }
      }
    }
  });

  it('renders exactly three traditions, in the same order everywhere', () => {
    expect(TRADITIONS.map((tradition) => tradition.key)).toEqual([
      'catholic',
      'protestant',
      'orthodox'
    ]);
  });
});

describe('searchQuestions', () => {
  it('returns every question for an empty query', () => {
    expect(searchQuestions('')).toHaveLength(30);
    expect(searchQuestions('   ')).toHaveLength(30);
  });

  it('finds a question by an accented word', () => {
    const found = searchQuestions('purgatório').map((question) => question.id);
    expect(found).toContain('purgatorio');
  });

  it('ignores case and accents on the query', () => {
    const found = searchQuestions('DIVORCIO');
    expect(found.map((question) => question.id)).toContain('divorcio');
  });

  it('matches a word that only appears inside a tradition paragraph', () => {
    const found = searchQuestions('oikonomia').map((question) => question.id);
    expect(found.length).toBeGreaterThan(0);
    expect(found).toContain('divorcio');
  });

  it('returns nothing for a word that does not exist in the corpus', () => {
    expect(searchQuestions('zebedeu-quimera')).toHaveLength(0);
  });
});
