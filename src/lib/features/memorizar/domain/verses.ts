/**
 * Forty verses to memorise, in five collections of eight.
 *
 * Every reference exists and every text is public-domain Portuguese wording
 * (Almeida, revised). Nothing here is paraphrased: a verse the reader learns by
 * heart must be the verse, not a summary of it.
 */

export type CollectionId = 'consolo' | 'coragem' | 'oracao' | 'promessas' | 'sabedoria';

export type Collection = {
  readonly id: CollectionId;
  readonly label: string;
  /** One line, shown under the collection name. */
  readonly description: string;
};

export type Verse = {
  /** Kebab-case slug of the reference; unique across all five collections. */
  readonly id: string;
  readonly collection: CollectionId;
  /** Real chapter:verse. */
  readonly reference: string;
  readonly text: string;
};

export const collections: readonly Collection[] = [
  {
    id: 'consolo',
    label: 'Consolo',
    description: 'Para quando o dia pesa e não há o que consertar.'
  },
  {
    id: 'coragem',
    label: 'Coragem',
    description: 'Para o medo que chega antes do pensamento.'
  },
  {
    id: 'oracao',
    label: 'Oração',
    description: 'Para falar com Deus sem ensaiar.'
  },
  {
    id: 'promessas',
    label: 'Promessas',
    description: 'O que o texto promete, sem prazo e sem garantia de desfecho.'
  },
  {
    id: 'sabedoria',
    label: 'Sabedoria',
    description: 'Para decidir com o que já foi aprendido antes de nós.'
  }
];

export const verses: readonly Verse[] = [
  /* Consolo */
  {
    id: 'salmos-23-1',
    collection: 'consolo',
    reference: 'Salmos 23:1',
    text: 'O Senhor é o meu pastor; nada me faltará.'
  },
  {
    id: 'salmos-23-4',
    collection: 'consolo',
    reference: 'Salmos 23:4',
    text: 'Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo; a tua vara e o teu cajado me consolam.'
  },
  {
    id: 'salmos-30-5',
    collection: 'consolo',
    reference: 'Salmos 30:5',
    text: 'O choro pode durar uma noite, mas a alegria vem pela manhã.'
  },
  {
    id: 'salmos-34-18',
    collection: 'consolo',
    reference: 'Salmos 34:18',
    text: 'Perto está o Senhor dos que têm o coração quebrantado e salva os contritos de espírito.'
  },
  {
    id: 'salmos-46-1',
    collection: 'consolo',
    reference: 'Salmos 46:1',
    text: 'Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.'
  },
  {
    id: 'mateus-11-28',
    collection: 'consolo',
    reference: 'Mateus 11:28',
    text: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.'
  },
  {
    id: 'joao-14-27',
    collection: 'consolo',
    reference: 'João 14:27',
    text: 'Deixo-vos a paz, a minha paz vos dou; não vo-la dou como o mundo a dá. Não se turbe o vosso coração, nem se atemorize.'
  },
  {
    id: '2-corintios-1-3',
    collection: 'consolo',
    reference: '2 Coríntios 1:3',
    text: 'Bendito seja o Deus e Pai de nosso Senhor Jesus Cristo, o Pai das misericórdias e o Deus de toda a consolação.'
  },

  /* Coragem */
  {
    id: 'josue-1-9',
    collection: 'coragem',
    reference: 'Josué 1:9',
    text: 'Não to mandei eu? Esforça-te e tem bom ânimo; não pasmes, nem te espantes, porque o Senhor, teu Deus, é contigo, por onde quer que andares.'
  },
  {
    id: 'isaias-41-10',
    collection: 'coragem',
    reference: 'Isaías 41:10',
    text: 'Não temas, porque eu sou contigo; não te assombres, porque eu sou teu Deus; eu te fortaleço, e te ajudo, e te sustento com a destra da minha justiça.'
  },
  {
    id: 'salmos-27-1',
    collection: 'coragem',
    reference: 'Salmos 27:1',
    text: 'O Senhor é a minha luz e a minha salvação; a quem temerei? O Senhor é a força da minha vida; de quem me recearei?'
  },
  {
    id: 'salmos-56-3',
    collection: 'coragem',
    reference: 'Salmos 56:3',
    text: 'Em qualquer tempo em que eu temer, confiarei em ti.'
  },
  {
    id: 'exodo-14-13',
    collection: 'coragem',
    reference: 'Êxodo 14:13',
    text: 'Não temais; estai quietos e vede o livramento do Senhor, que hoje vos fará.'
  },
  {
    id: 'deuteronomio-31-6',
    collection: 'coragem',
    reference: 'Deuteronômio 31:6',
    text: 'Esforçai-vos, e animai-vos; não temais, nem vos espanteis diante deles, porque o Senhor, teu Deus, é o que vai contigo; não te deixará nem te desamparará.'
  },
  {
    id: '2-timoteo-1-7',
    collection: 'coragem',
    reference: '2 Timóteo 1:7',
    text: 'Porque Deus não nos deu o espírito de temor, mas de fortaleza, e de amor, e de moderação.'
  },
  {
    id: 'filipenses-4-13',
    collection: 'coragem',
    reference: 'Filipenses 4:13',
    text: 'Posso todas as coisas naquele que me fortalece.'
  },

  /* Oração */
  {
    id: 'filipenses-4-6',
    collection: 'oracao',
    reference: 'Filipenses 4:6',
    text: 'Não estejais inquietos por coisa alguma; antes, as vossas petições sejam em tudo conhecidas diante de Deus, pela oração e súplicas, com ação de graças.'
  },
  {
    id: 'filipenses-4-7',
    collection: 'oracao',
    reference: 'Filipenses 4:7',
    text: 'E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus.'
  },
  {
    id: 'mateus-6-9',
    collection: 'oracao',
    reference: 'Mateus 6:9',
    text: 'Portanto, vós orareis assim: Pai nosso, que estás nos céus, santificado seja o teu nome.'
  },
  {
    id: 'mateus-7-7',
    collection: 'oracao',
    reference: 'Mateus 7:7',
    text: 'Pedi, e dar-se-vos-á; buscai e encontrareis; batei, e abrir-se-vos-á.'
  },
  {
    id: 'jeremias-33-3',
    collection: 'oracao',
    reference: 'Jeremias 33:3',
    text: 'Clama a mim, e responder-te-ei e anunciar-te-ei coisas grandes e firmes que não sabes.'
  },
  {
    id: 'salmos-145-18',
    collection: 'oracao',
    reference: 'Salmos 145:18',
    text: 'Perto está o Senhor de todos os que o invocam, de todos os que o invocam em verdade.'
  },
  {
    id: '1-tessalonicenses-5-17',
    collection: 'oracao',
    reference: '1 Tessalonicenses 5:17',
    text: 'Orai sem cessar.'
  },
  {
    id: 'tiago-5-16',
    collection: 'oracao',
    reference: 'Tiago 5:16',
    text: 'Confessai as vossas culpas uns aos outros e orai uns pelos outros, para que sareis; a oração feita por um justo pode muito em seus efeitos.'
  },

  /* Promessas */
  {
    id: 'jeremias-29-11',
    collection: 'promessas',
    reference: 'Jeremias 29:11',
    text: 'Porque eu bem sei os pensamentos que penso de vós, diz o Senhor; pensamentos de paz e não de mal, para vos dar o fim que esperais.'
  },
  {
    id: 'joao-3-16',
    collection: 'promessas',
    reference: 'João 3:16',
    text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.'
  },
  {
    id: 'isaias-40-31',
    collection: 'promessas',
    reference: 'Isaías 40:31',
    text: 'Mas os que esperam no Senhor renovarão as suas forças, subirão com asas como águias, correrão e não se cansarão, caminharão e não se fatigarão.'
  },
  {
    id: 'salmos-37-4',
    collection: 'promessas',
    reference: 'Salmos 37:4',
    text: 'Deleita-te também no Senhor, e ele te concederá o que deseja o teu coração.'
  },
  {
    id: 'proverbios-3-5',
    collection: 'promessas',
    reference: 'Provérbios 3:5',
    text: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.'
  },
  {
    id: 'romanos-8-28',
    collection: 'promessas',
    reference: 'Romanos 8:28',
    text: 'E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus, daqueles que são chamados por seu decreto.'
  },
  {
    id: 'mateus-28-20',
    collection: 'promessas',
    reference: 'Mateus 28:20',
    text: 'E eis que eu estou convosco todos os dias até à consumação do século.'
  },
  {
    id: 'salmos-121-2',
    collection: 'promessas',
    reference: 'Salmos 121:2',
    text: 'O meu socorro vem do Senhor, que fez o céu e a terra.'
  },

  /* Sabedoria */
  {
    id: 'proverbios-1-7',
    collection: 'sabedoria',
    reference: 'Provérbios 1:7',
    text: 'O temor do Senhor é o princípio da ciência; os loucos desprezam a sabedoria e a instrução.'
  },
  {
    id: 'proverbios-4-23',
    collection: 'sabedoria',
    reference: 'Provérbios 4:23',
    text: 'Sobre tudo o que se deve guardar, guarda o teu coração, porque dele procede a vida.'
  },
  {
    id: 'proverbios-11-2',
    collection: 'sabedoria',
    reference: 'Provérbios 11:2',
    text: 'Quando vem a soberba, então, vem a vergonha; mas com os humildes está a sabedoria.'
  },
  {
    id: 'proverbios-15-1',
    collection: 'sabedoria',
    reference: 'Provérbios 15:1',
    text: 'A resposta branda desvia o furor, mas a palavra dura suscita a ira.'
  },
  {
    id: 'eclesiastes-3-1',
    collection: 'sabedoria',
    reference: 'Eclesiastes 3:1',
    text: 'Tudo tem o seu tempo determinado, e há tempo para todo o propósito debaixo do céu.'
  },
  {
    id: 'salmos-119-105',
    collection: 'sabedoria',
    reference: 'Salmos 119:105',
    text: 'Lâmpada para os meus pés é tua palavra e luz para o meu caminho.'
  },
  {
    id: 'mateus-7-12',
    collection: 'sabedoria',
    reference: 'Mateus 7:12',
    text: 'Portanto, tudo o que vós quereis que os homens vos façam, assim fazei-o vós também a eles, porque esta é a lei e os profetas.'
  },
  {
    id: 'tiago-1-5',
    collection: 'sabedoria',
    reference: 'Tiago 1:5',
    text: 'E, se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente e não o lança em rosto; e ser-lhe-á dada.'
  }
];

export function versesOf(collection: CollectionId): Verse[] {
  return verses.filter((verse) => verse.collection === collection);
}

export function verseById(id: string): Verse | undefined {
  return verses.find((verse) => verse.id === id);
}
