/**
 * The recorded voices, one clip per character.
 *
 * Generated here, in this project, from the VoxCPM2 model with a direction in parentheses: a slow
 * old man for Moisés, a rougher one for Jó, a whisper for Maria Madalena. Each clip is 7–10 s,
 * 96 kbps mono, so the whole set is about one megabyte and ships with the app.
 *
 * Kept as a map so nothing else has to know the file naming, and so a missing clip is a `null`
 * the caller can fall back from instead of a 404 in the network tab.
 */
export const VOICE_CLIPS = {
  moises: '/vozes/moises.mp3',
  davi: '/vozes/davi.mp3',
  jo: '/vozes/jo.mp3',
  ester: '/vozes/ester.mp3',
  rute: '/vozes/rute.mp3',
  jeremias: '/vozes/jeremias.mp3',
  'maria-madalena': '/vozes/maria-madalena.mp3',
  paulo: '/vozes/paulo.mp3',
  tome: '/vozes/tome.mp3'
} as const;

/** The first-visit invitation, spoken rather than synthesised. */
export const INVITE_CLIP = '/vozes/convite.mp3';

/**
 * Each fragment of a character has its own take: same voice, same reference, seed derived from the
 * voice's seed, so the timbre holds from the first line to the last.
 */
export function fragmentClip(voiceId: string, index: number): string {
  return `/vozes/${voiceId}-${String(index).padStart(2, '0')}.mp3`;
}

export type ClipId = keyof typeof VOICE_CLIPS;

export function clipFor(voiceId: string): string | null {
  return (VOICE_CLIPS as Record<string, string>)[voiceId] ?? null;
}

/** What each clip says, so a screen reader gets the words and a test can assert on them. */
export const CLIP_TRANSCRIPTS: Record<string, string> = {
  moises:
    'Eu estava com o rebanho quando vi um arbusto que ardia e não se consumia. Tirei o calçado, porque o chão tinha mudado de dono.',
  davi: 'Fui pequeno entre os meus irmãos, e me deram o trabalho que ninguém queria. Ainda assim cantava à noite, quando ninguém estava ouvindo.',
  jo: 'Perdi os filhos, o gado e a saúde no mesmo mês. Falei demais, e disse coisas que não sabia. Hoje eu só queria que alguém respondesse.',
  ester:
    'Eu não podia entrar sem ser chamada, e entrei. Se perecer, pereci. Não foi coragem, foi não ter outro caminho.',
  rute: 'Onde tu fores, eu irei. Teu povo é o meu povo. Não foi um voto bonito, foi uma decisão tomada numa estrada de terra.',
  jeremias:
    'Chorei vinte anos e ninguém escutou. Diziam que eu era novo demais, e eu era. Mas a palavra estava presa nos meus ossos como fogo.',
  'maria-madalena':
    'Fui de madrugada ao sepulcro, ainda escuro, e a pedra estava fora do lugar. Chamei pelo nome dele e ele me chamou pelo meu.',
  paulo:
    'Eu persegui essa gente primeiro. Depois fui preso por falar deles. Escrevo de dentro da cela, e a corrente não prende a carta.',
  tome: 'Eu não acreditei. Disseram que ele estava vivo e eu pedi prova, pedi tocar. Depois toquei, e não tive o que dizer.',
  convite:
    'Quer ouvir o som imersivo? É um fundo lento, com as vozes por cima. Você pode desligar quando quiser, no canto da tela.'
};
