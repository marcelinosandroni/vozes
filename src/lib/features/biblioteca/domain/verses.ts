/**
 * Seed corpus: twelve well-known verses in public-domain Portuguese wording
 * (Almeida, revised). This is all the Bible text the app ships. Everything else
 * is metadata, and the interface says so instead of inventing a chapter.
 */

export type SeedVerse = {
  readonly reference: string;
  readonly text: string;
  readonly themes: readonly string[];
};

export const SEED_VERSES: readonly SeedVerse[] = [
  {
    reference: 'João 3:16',
    text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.',
    themes: ['amor', 'fé', 'salvação']
  },
  {
    reference: 'João 14:27',
    text: 'Deixo-vos a paz, a minha paz vos dou; não vo-la dou como o mundo a dá. Não se turbe o vosso coração, nem se atemorize.',
    themes: ['paz', 'medo', 'consolo']
  },
  {
    reference: 'Salmos 23:1',
    text: 'O Senhor é o meu pastor; nada me faltará.',
    themes: ['confiança', 'provisão', 'descanso', 'cuidado']
  },
  {
    reference: 'Salmos 23:4',
    text: 'Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo; a tua vara e o teu cajado me consolam.',
    themes: ['medo', 'luto', 'consolo', 'coragem', 'proteção']
  },
  {
    reference: 'Salmos 46:1',
    text: 'Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.',
    themes: ['angústia', 'medo', 'proteção', 'consolo']
  },
  {
    reference: 'Isaías 41:10',
    text: 'Não temas, porque eu sou contigo; não te assombres, porque eu sou teu Deus; eu te fortaleço, e te ajudo, e te sustento com a destra da minha justiça.',
    themes: ['medo', 'ansiedade', 'coragem', 'força']
  },
  {
    reference: 'Jeremias 29:11',
    text: 'Porque eu bem sei os pensamentos que penso de vós, diz o Senhor; pensamentos de paz e não de mal, para vos dar o fim que esperais.',
    themes: ['esperança', 'futuro', 'confiança']
  },
  {
    reference: 'Mateus 11:28',
    text: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.',
    themes: ['cansaço', 'descanso', 'consolo']
  },
  {
    reference: 'Josué 1:9',
    text: 'Não to mandei eu? Esforça-te e tem bom ânimo; não pasmes, nem te espantes, porque o Senhor, teu Deus, é contigo, por onde quer que andares.',
    themes: ['coragem', 'medo', 'força']
  },
  {
    reference: '1 Coríntios 13:4',
    text: 'O amor é sofredor, é benigno; o amor não é invejoso; o amor não trata com leviandade, não se ensoberbece.',
    themes: ['amor', 'paciência']
  },
  {
    reference: 'Filipenses 4:6',
    text: 'Não estejais inquietos por coisa alguma; antes, as vossas petições sejam em tudo conhecidas diante de Deus, pela oração e súplicas, com ação de graças.',
    themes: ['ansiedade', 'oração', 'gratidão']
  },
  {
    reference: 'Filipenses 4:7',
    text: 'E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus.',
    themes: ['paz', 'ansiedade', 'esperança']
  }
];
