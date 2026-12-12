import { BOOKS, BOOK_ALIASES, type Book } from './books';
import { SEED_VERSES, type SeedVerse } from './verses';

/** Lowercase, no accents, no spaces — the form every comparison uses. */
export function normalise(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '');
}

/** Normalised, and stripped of punctuation too: what word and theme matching use. */
function key(value: string): string {
  return normalise(value).replace(/[^a-z0-9]/g, '');
}

function bookKeys(book: Book): readonly string[] {
  return [book.id, key(book.name), ...(BOOK_ALIASES[book.id] ?? [])];
}

const BY_ALIAS: ReadonlyMap<string, Book> = buildAliasIndex();

/**
 * Ids and explicit abbreviations win over derived names: `Jó` normalises to `jo`,
 * and `jo` must reach João (the abbreviation readers type). Jó is found by `job`.
 */
function buildAliasIndex(): ReadonlyMap<string, Book> {
  const index = new Map<string, Book>();
  for (const book of BOOKS) {
    for (const alias of [book.id, ...(BOOK_ALIASES[book.id] ?? [])]) {
      if (!index.has(alias)) index.set(alias, book);
    }
  }
  for (const book of BOOKS) {
    const name = key(book.name);
    if (!index.has(name)) index.set(name, book);
  }
  return index;
}

export type ParsedReference = {
  readonly book: Book;
  readonly chapter: number;
  readonly verse: number | null;
};

/** `1 Co 13`, `1co13:4`, `sl 23` — author, chapter and optional verse. */
const REFERENCE_PATTERN = /^([1-3]?[a-z]+)(\d{1,3})(?::(\d{1,3}))?$/;

export function parseReference(input: string): ParsedReference | null {
  const match = REFERENCE_PATTERN.exec(normalise(input));
  if (!match) return null;

  const [, prefix, chapterDigits, verseDigits] = match;
  const book = BY_ALIAS.get(prefix);
  if (!book) return null;

  const chapter = Number(chapterDigits);
  if (chapter < 1 || chapter > book.chapters) return null;

  const verse = verseDigits === undefined ? null : Number(verseDigits);
  if (verse !== null && verse < 1) return null;

  return { book, chapter, verse };
}

export type SearchMode = 'reference' | 'word' | 'theme' | 'empty';

export type SearchResult = {
  readonly mode: SearchMode;
  readonly reference: ParsedReference | null;
  readonly books: readonly Book[];
  readonly verses: readonly SeedVerse[];
};

const EMPTY: SearchResult = { mode: 'empty', reference: null, books: [], verses: [] };

/** Seed verses of one book, optionally narrowed to a chapter. */
export function versesForBook(bookId: string, chapter?: number): SeedVerse[] {
  return SEED_VERSES.filter((verse) => {
    const reference = parseReference(verse.reference);
    if (!reference || reference.book.id !== bookId) return false;
    return chapter === undefined || reference.chapter === chapter;
  });
}

/**
 * One input, three ways in: reference jumps to the book, word matches book names
 * and verse text, theme matches the tags on the seed verses.
 */
export function search(query: string): SearchResult {
  if (query.trim() === '') return EMPTY;

  const reference = parseReference(query);
  if (reference) {
    return {
      mode: 'reference',
      reference,
      books: [reference.book],
      verses: versesForBook(reference.book.id, reference.chapter)
    };
  }

  const needle = key(query);
  if (needle === '') return EMPTY;

  const books = BOOKS.filter((book) => bookKeys(book).some((alias) => alias.includes(needle)));
  const textHits = SEED_VERSES.filter((verse) => key(verse.text).includes(needle));
  const themeHits = SEED_VERSES.filter((verse) =>
    verse.themes.some((theme) => key(theme).includes(needle))
  );
  const verses = SEED_VERSES.filter(
    (verse) => textHits.includes(verse) || themeHits.includes(verse)
  );

  if (books.length > 0 || textHits.length > 0) {
    return { mode: 'word', reference: null, books, verses };
  }
  if (themeHits.length > 0) {
    return { mode: 'theme', reference: null, books: [], verses };
  }
  return EMPTY;
}
