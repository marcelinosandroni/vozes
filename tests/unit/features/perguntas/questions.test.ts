import { describe, expect, it } from 'vitest';
import {
  QUESTIONS,
  THEMES,
  TRADITIONS,
  findQuestion,
  isCrisis,
  questionsOfTheme,
  searchQuestions,
  themeCounts
} from '$features/perguntas/domain/questions';

const TRADITION_KEYS = ['catholic', 'protestant', 'orthodox'] as const;
const BANNED = ['herege', 'errado', 'falso', 'mentira'];

function words(text: string): number {
  return text.trim().split(/\s+/).length;
}

describe('questions corpus', () => {
  it('has exactly sixty questions', () => {
    expect(QUESTIONS).toHaveLength(60);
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

describe('question themes', () => {
  const known = new Set(THEMES.map((theme) => theme.key));

  it('gives every question one theme, or two, and never three', () => {
    for (const question of QUESTIONS) {
      expect(question.themes.length, question.id).toBeGreaterThanOrEqual(1);
      expect(question.themes.length, question.id).toBeLessThanOrEqual(2);
      expect(new Set(question.themes).size, question.id).toBe(question.themes.length);
      for (const theme of question.themes) {
        expect(known.has(theme), `${question.id} uses unknown theme ${theme}`).toBe(true);
      }
    }
  });

  it('ships at least two questions for every theme it offers', () => {
    // A theme row with a count of one is a lie dressed as a filter.
    for (const theme of THEMES) {
      expect(questionsOfTheme(theme.key).length, theme.key).toBeGreaterThanOrEqual(2);
    }
  });

  it('counts what the filter actually shows', () => {
    const counts = themeCounts();
    expect(counts.map((entry) => entry.key)).toEqual(THEMES.map((theme) => theme.key));
    for (const entry of counts) {
      expect(entry.count, entry.key).toBe(questionsOfTheme(entry.key).length);
    }
    const total = counts.reduce((sum, entry) => sum + entry.count, 0);
    expect(total).toBe(QUESTIONS.reduce((sum, question) => sum + question.themes.length, 0));
  });

  it('keeps a search independent from the theme filter', () => {
    // The page ignores the theme while searching; the domain must not narrow it either.
    const found = searchQuestions('purgatório');
    expect(found).toHaveLength(1);
    expect(questionsOfTheme('luto').map((question) => question.id)).toContain(found[0].id);
  });
});

describe('searchQuestions', () => {
  it('returns every question for an empty query', () => {
    expect(searchQuestions('')).toHaveLength(60);
    expect(searchQuestions('   ')).toHaveLength(60);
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
