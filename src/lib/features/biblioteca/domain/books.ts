/**
 * The Protestant canon: 66 books, 8 sections, 1.189 chapters.
 * Labels are Portuguese because the interface is; ids are stable English codes.
 */

export type Section =
  | 'Pentateuco'
  | 'Históricos'
  | 'Poéticos'
  | 'Profetas maiores'
  | 'Profetas menores'
  | 'Evangelhos'
  | 'Cartas'
  | 'Apocalipse';

export type Testament = 'old' | 'new';

export type Book = {
  readonly id: string;
  readonly name: string;
  readonly section: Section;
  readonly chapters: number;
  readonly testament: Testament;
};

/** Reading order of the sections. The grid and the summary follow this list. */
export const SECTIONS: readonly Section[] = [
  'Pentateuco',
  'Históricos',
  'Poéticos',
  'Profetas maiores',
  'Profetas menores',
  'Evangelhos',
  'Cartas',
  'Apocalipse'
];

export const BOOKS: readonly Book[] = [
  // Pentateuco
  { id: 'gen', name: 'Gênesis', section: 'Pentateuco', chapters: 50, testament: 'old' },
  { id: 'exo', name: 'Êxodo', section: 'Pentateuco', chapters: 40, testament: 'old' },
  { id: 'lev', name: 'Levítico', section: 'Pentateuco', chapters: 27, testament: 'old' },
  { id: 'num', name: 'Números', section: 'Pentateuco', chapters: 36, testament: 'old' },
  { id: 'deu', name: 'Deuteronômio', section: 'Pentateuco', chapters: 34, testament: 'old' },

  // Históricos
  { id: 'jos', name: 'Josué', section: 'Históricos', chapters: 24, testament: 'old' },
  { id: 'jdg', name: 'Juízes', section: 'Históricos', chapters: 21, testament: 'old' },
  { id: 'rut', name: 'Rute', section: 'Históricos', chapters: 4, testament: 'old' },
  { id: '1sa', name: '1 Samuel', section: 'Históricos', chapters: 31, testament: 'old' },
  { id: '2sa', name: '2 Samuel', section: 'Históricos', chapters: 24, testament: 'old' },
  { id: '1ki', name: '1 Reis', section: 'Históricos', chapters: 22, testament: 'old' },
  { id: '2ki', name: '2 Reis', section: 'Históricos', chapters: 25, testament: 'old' },
  { id: '1ch', name: '1 Crônicas', section: 'Históricos', chapters: 29, testament: 'old' },
  { id: '2ch', name: '2 Crônicas', section: 'Históricos', chapters: 36, testament: 'old' },
  { id: 'ezr', name: 'Esdras', section: 'Históricos', chapters: 10, testament: 'old' },
  { id: 'neh', name: 'Neemias', section: 'Históricos', chapters: 13, testament: 'old' },
  { id: 'est', name: 'Ester', section: 'Históricos', chapters: 10, testament: 'old' },

  // Poéticos
  { id: 'job', name: 'Jó', section: 'Poéticos', chapters: 42, testament: 'old' },
  { id: 'psa', name: 'Salmos', section: 'Poéticos', chapters: 150, testament: 'old' },
  { id: 'pro', name: 'Provérbios', section: 'Poéticos', chapters: 31, testament: 'old' },
  { id: 'ecc', name: 'Eclesiastes', section: 'Poéticos', chapters: 12, testament: 'old' },
  { id: 'sng', name: 'Cânticos', section: 'Poéticos', chapters: 8, testament: 'old' },

  // Profetas maiores
  { id: 'isa', name: 'Isaías', section: 'Profetas maiores', chapters: 66, testament: 'old' },
  { id: 'jer', name: 'Jeremias', section: 'Profetas maiores', chapters: 52, testament: 'old' },
  { id: 'lam', name: 'Lamentações', section: 'Profetas maiores', chapters: 5, testament: 'old' },
  { id: 'ezk', name: 'Ezequiel', section: 'Profetas maiores', chapters: 48, testament: 'old' },
  { id: 'dan', name: 'Daniel', section: 'Profetas maiores', chapters: 12, testament: 'old' },

  // Profetas menores
  { id: 'hos', name: 'Oseias', section: 'Profetas menores', chapters: 14, testament: 'old' },
  { id: 'jol', name: 'Joel', section: 'Profetas menores', chapters: 3, testament: 'old' },
  { id: 'amo', name: 'Amós', section: 'Profetas menores', chapters: 9, testament: 'old' },
  { id: 'oba', name: 'Obadias', section: 'Profetas menores', chapters: 1, testament: 'old' },
  { id: 'jon', name: 'Jonas', section: 'Profetas menores', chapters: 4, testament: 'old' },
  { id: 'mic', name: 'Miqueias', section: 'Profetas menores', chapters: 7, testament: 'old' },
  { id: 'nam', name: 'Naum', section: 'Profetas menores', chapters: 3, testament: 'old' },
  { id: 'hab', name: 'Habacuque', section: 'Profetas menores', chapters: 3, testament: 'old' },
  { id: 'zep', name: 'Sofonias', section: 'Profetas menores', chapters: 3, testament: 'old' },
  { id: 'hag', name: 'Ageu', section: 'Profetas menores', chapters: 2, testament: 'old' },
  { id: 'zec', name: 'Zacarias', section: 'Profetas menores', chapters: 14, testament: 'old' },
  { id: 'mal', name: 'Malaquias', section: 'Profetas menores', chapters: 4, testament: 'old' },

  // Evangelhos — Atos follows Luke's gospel, so it reads with the gospels here.
  { id: 'mat', name: 'Mateus', section: 'Evangelhos', chapters: 28, testament: 'new' },
  { id: 'mrk', name: 'Marcos', section: 'Evangelhos', chapters: 16, testament: 'new' },
  { id: 'luk', name: 'Lucas', section: 'Evangelhos', chapters: 24, testament: 'new' },
  { id: 'jhn', name: 'João', section: 'Evangelhos', chapters: 21, testament: 'new' },
  { id: 'act', name: 'Atos', section: 'Evangelhos', chapters: 28, testament: 'new' },

  // Cartas
  { id: 'rom', name: 'Romanos', section: 'Cartas', chapters: 16, testament: 'new' },
  { id: '1co', name: '1 Coríntios', section: 'Cartas', chapters: 16, testament: 'new' },
  { id: '2co', name: '2 Coríntios', section: 'Cartas', chapters: 13, testament: 'new' },
  { id: 'gal', name: 'Gálatas', section: 'Cartas', chapters: 6, testament: 'new' },
  { id: 'eph', name: 'Efésios', section: 'Cartas', chapters: 6, testament: 'new' },
  { id: 'php', name: 'Filipenses', section: 'Cartas', chapters: 4, testament: 'new' },
  { id: 'col', name: 'Colossenses', section: 'Cartas', chapters: 4, testament: 'new' },
  { id: '1th', name: '1 Tessalonicenses', section: 'Cartas', chapters: 5, testament: 'new' },
  { id: '2th', name: '2 Tessalonicenses', section: 'Cartas', chapters: 3, testament: 'new' },
  { id: '1ti', name: '1 Timóteo', section: 'Cartas', chapters: 6, testament: 'new' },
  { id: '2ti', name: '2 Timóteo', section: 'Cartas', chapters: 4, testament: 'new' },
  { id: 'tit', name: 'Tito', section: 'Cartas', chapters: 3, testament: 'new' },
  { id: 'phm', name: 'Filemom', section: 'Cartas', chapters: 1, testament: 'new' },
  { id: 'heb', name: 'Hebreus', section: 'Cartas', chapters: 13, testament: 'new' },
  { id: 'jas', name: 'Tiago', section: 'Cartas', chapters: 5, testament: 'new' },
  { id: '1pe', name: '1 Pedro', section: 'Cartas', chapters: 5, testament: 'new' },
  { id: '2pe', name: '2 Pedro', section: 'Cartas', chapters: 3, testament: 'new' },
  { id: '1jn', name: '1 João', section: 'Cartas', chapters: 5, testament: 'new' },
  { id: '2jn', name: '2 João', section: 'Cartas', chapters: 1, testament: 'new' },
  { id: '3jn', name: '3 João', section: 'Cartas', chapters: 1, testament: 'new' },
  { id: 'jud', name: 'Judas', section: 'Cartas', chapters: 1, testament: 'new' },

  // Apocalipse
  { id: 'rev', name: 'Apocalipse', section: 'Apocalipse', chapters: 22, testament: 'new' }
];

/**
 * Portuguese abbreviations readers actually type. Keys are normalised already
 * (lowercase, no accents, no spaces), so `1 Co 13` is looked up as `1co`.
 * Names and ids are matched on top of these, no need to repeat them here.
 */
export const BOOK_ALIASES: Readonly<Record<string, readonly string[]>> = {
  gen: ['gn', 'genesis'],
  exo: ['ex', 'exodo'],
  lev: ['lv', 'levitico'],
  num: ['nm', 'numeros'],
  deu: ['dt', 'deut', 'deuteronomio'],
  jos: ['js', 'josue'],
  jdg: ['jz', 'juizes'],
  rut: ['rt', 'rute'],
  '1sa': ['1sm', '1sam', '1samuel'],
  '2sa': ['2sm', '2sam', '2samuel'],
  '1ki': ['1rs', '1reis'],
  '2ki': ['2rs', '2reis'],
  '1ch': ['1cr', '1cronicas'],
  '2ch': ['2cr', '2cronicas'],
  ezr: ['ed', 'esdras'],
  neh: ['ne', 'neemias'],
  est: ['et', 'ester'],
  psa: ['sl', 'sal', 'salmo'],
  pro: ['pv', 'prov', 'proverbios'],
  ecc: ['ec', 'ecle', 'eclesiastes'],
  sng: ['ct', 'cant', 'canticos', 'cantares'],
  isa: ['is', 'isaias'],
  jer: ['jr', 'jeremias'],
  lam: ['lm', 'lamentacoes'],
  ezk: ['ez', 'eze', 'ezequiel'],
  dan: ['dn', 'daniel'],
  hos: ['os', 'ose', 'oseias'],
  jol: ['jl', 'joel'],
  amo: ['am', 'amos'],
  oba: ['ob', 'obadias'],
  jon: ['jn', 'jonas'],
  mic: ['mq', 'miqueias'],
  nam: ['na', 'naum'],
  hab: ['hc', 'habacuque'],
  zep: ['sf', 'sof', 'sofonias'],
  hag: ['ag', 'ageu'],
  zec: ['zc', 'zac', 'zacarias'],
  mal: ['ml', 'malaquias'],
  mat: ['mt', 'mateus'],
  mrk: ['mc', 'mar', 'marcos'],
  luk: ['lc', 'luc', 'lucas'],
  jhn: ['jo', 'joao'],
  act: ['at', 'atos'],
  rom: ['rm', 'romanos'],
  '1co': ['1cor', '1corintios'],
  '2co': ['2cor', '2corintios'],
  gal: ['gl', 'galatas'],
  eph: ['ef', 'efesios'],
  php: ['fp', 'fil', 'filipenses'],
  col: ['cl', 'colossenses'],
  '1th': ['1ts', '1tess', '1tessalonicenses'],
  '2th': ['2ts', '2tess', '2tessalonicenses'],
  '1ti': ['1tm', '1tim', '1timoteo'],
  '2ti': ['2tm', '2tim', '2timoteo'],
  tit: ['tt', 'tito'],
  phm: ['fm', 'filemon', 'filemom'],
  heb: ['hb', 'hebreus'],
  jas: ['tg', 'tia', 'tiago'],
  '1pe': ['1pd', '1pedro'],
  '2pe': ['2pd', '2pedro'],
  '1jn': ['1jo', '1joao'],
  '2jn': ['2jo', '2joao'],
  '3jn': ['3jo', '3joao'],
  jud: ['jd', 'judas'],
  rev: ['ap', 'apoc', 'apocalipse']
};

export function bookById(id: string): Book | undefined {
  return BOOKS.find((book) => book.id === id);
}

export function totalChapters(books: readonly Book[] = BOOKS): number {
  return books.reduce((sum, book) => sum + book.chapters, 0);
}

export type SectionGroup = {
  readonly section: Section;
  readonly books: readonly Book[];
  readonly chapters: number;
};

/** Books grouped in `SECTIONS` order, with the chapter tally each section carries. */
export function groupsBySection(books: readonly Book[] = BOOKS): SectionGroup[] {
  return SECTIONS.map((section) => {
    const inSection = books.filter((book) => book.section === section);
    return { section, books: inSection, chapters: totalChapters(inSection) };
  });
}
