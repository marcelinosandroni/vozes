import { describe, expect, it } from 'vitest';
import {
  BOOKS,
  BOOK_ALIASES,
  SECTIONS,
  bookById,
  groupsBySection,
  totalChapters
} from '$features/biblioteca/domain/books';
import {
  normalise,
  parseReference,
  search,
  versesForBook
} from '$features/biblioteca/domain/search';
import { SEED_VERSES } from '$features/biblioteca/domain/verses';

describe('canon', () => {
  it('has 66 books', () => {
    expect(BOOKS).toHaveLength(66);
  });

  it('has 1189 chapters', () => {
    expect(totalChapters()).toBe(1189);
  });

  it('has 8 sections in reading order, all of them populated', () => {
    expect(SECTIONS).toHaveLength(8);
    const groups = groupsBySection();
    expect(groups.map((group) => group.section)).toEqual([...SECTIONS]);
    for (const group of groups) {
      expect(group.books.length).toBeGreaterThan(0);
      expect(group.chapters).toBe(group.books.reduce((sum, book) => sum + book.chapters, 0));
    }
    expect(groups.reduce((sum, group) => sum + group.books.length, 0)).toBe(66);
    expect(groups.reduce((sum, group) => sum + group.chapters, 0)).toBe(1189);
  });

  it('splits into 39 old and 27 new testament books', () => {
    expect(BOOKS.filter((book) => book.testament === 'old')).toHaveLength(39);
    expect(BOOKS.filter((book) => book.testament === 'new')).toHaveLength(27);
  });

  it('keeps the canonical chapter counts', () => {
    expect(bookById('gen')?.chapters).toBe(50);
    expect(bookById('psa')?.chapters).toBe(150);
    expect(bookById('isa')?.chapters).toBe(66);
    expect(bookById('rev')?.chapters).toBe(22);
    expect(bookById('oba')?.chapters).toBe(1);
  });

  it('has unique ids, names and aliases', () => {
    expect(new Set(BOOKS.map((book) => book.id)).size).toBe(66);
    expect(new Set(BOOKS.map((book) => book.name)).size).toBe(66);

    const aliasOwners = new Map<string, string>();
    for (const book of BOOKS) {
      for (const alias of BOOK_ALIASES[book.id] ?? []) {
        expect(aliasOwners.get(alias) ?? book.id).toBe(book.id);
        aliasOwners.set(alias, book.id);
      }
    }
  });
});

describe('normalise', () => {
  it('lowercases, drops accents and spaces', () => {
    expect(normalise('1 Coríntios 13')).toBe('1corintios13');
    expect(normalise('Gênesis')).toBe('genesis');
  });
});

describe('parseReference', () => {
  it('parses jo 3:16 as João chapter 3', () => {
    const parsed = parseReference('jo 3:16');
    expect(parsed?.book.name).toBe('João');
    expect(parsed?.chapter).toBe(3);
    expect(parsed?.verse).toBe(16);
  });

  it('parses sl 23 as Salmos chapter 23', () => {
    const parsed = parseReference('sl 23');
    expect(parsed?.book.name).toBe('Salmos');
    expect(parsed?.chapter).toBe(23);
    expect(parsed?.verse).toBeNull();
  });

  it('parses numbered books with or without a space', () => {
    expect(parseReference('1co 13')?.book.name).toBe('1 Coríntios');
    expect(parseReference('1co13')?.chapter).toBe(13);
    expect(parseReference('2 Tm 3')?.book.name).toBe('2 Timóteo');
  });

  it('accepts full names, accents and any casing', () => {
    expect(parseReference('Apocalipse 22')?.book.name).toBe('Apocalipse');
    expect(parseReference('GÊNESIS 1')?.book.name).toBe('Gênesis');
  });

  it('returns null for unknown references', () => {
    expect(parseReference('')).toBeNull();
    expect(parseReference('alfabeto 3')).toBeNull();
    expect(parseReference('jo')).toBeNull();
    expect(parseReference('jo 99')).toBeNull();
    expect(parseReference('jo 0')).toBeNull();
    expect(parseReference('jo 3:0')).toBeNull();
    expect(parseReference('pastor')).toBeNull();
  });
});

describe('search', () => {
  it('jumps to the book when the query is a reference', () => {
    const result = search('jo 3:16');
    expect(result.mode).toBe('reference');
    expect(result.books.map((book) => book.name)).toEqual(['João']);
    expect(result.verses.map((verse) => verse.reference)).toEqual(['João 3:16']);
  });

  it('matches book names by word', () => {
    const result = search('salm');
    expect(result.mode).toBe('word');
    expect(result.books.map((book) => book.name)).toEqual(['Salmos']);
  });

  it('matches verse text by word', () => {
    const result = search('pastor');
    expect(result.mode).toBe('word');
    expect(result.verses.map((verse) => verse.reference)).toContain('Salmos 23:1');
  });

  it('finds seeded verses by theme', () => {
    const result = search('ansiedade');
    expect(result.mode).toBe('theme');
    expect(result.verses.map((verse) => verse.reference)).toEqual([
      'Isaías 41:10',
      'Filipenses 4:6',
      'Filipenses 4:7'
    ]);
    expect(result.verses.every((verse) => verse.themes.includes('ansiedade'))).toBe(true);
  });

  it('is accent and case insensitive', () => {
    expect(search('ANSÍEDADE').verses.length).toBe(3);
    expect(search('Joao 3').mode).toBe('reference');
  });

  it('returns empty for nothing and for a miss', () => {
    expect(search('   ').mode).toBe('empty');
    expect(search('zebra xyz').mode).toBe('empty');
  });

  it('narrows reference hits to the asked chapter', () => {
    expect(versesForBook('psa')).toHaveLength(3);
    expect(versesForBook('psa', 23)).toHaveLength(2);
    expect(versesForBook('psa', 1)).toHaveLength(0);
  });
});

describe('seed verses', () => {
  it('ships twelve verses, all with text, reference and themes', () => {
    expect(SEED_VERSES).toHaveLength(12);
    for (const verse of SEED_VERSES) {
      expect(verse.text.length).toBeGreaterThan(5);
      expect(verse.themes.length).toBeGreaterThan(0);
      expect(parseReference(verse.reference)?.book).toBeDefined();
    }
  });

  it('points only at books this app knows', () => {
    const known = new Set(BOOKS.map((book) => book.id));
    for (const verse of SEED_VERSES) {
      const parsed = parseReference(verse.reference);
      expect(parsed).not.toBeNull();
      expect(known.has(parsed!.book.id)).toBe(true);
    }
  });
});
