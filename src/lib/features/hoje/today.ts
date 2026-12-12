export type TodayVerse = {
  reference: string;
  text: string;
  era: string;
  context: string;
  greeting: string;
};

const VERSES: TodayVerse[] = [
  {
    reference: 'Gênesis 1:3',
    text: 'Disse Deus: Haja luz; e houve luz.',
    era: 'Primórdios',
    context:
      'A primeira coisa que Deus faz não é explicar, é acender. Antes de qualquer doutrina, há uma claridade que separa o que era confusão.',
    greeting: 'O dia começa com uma palavra curta e um mundo inteiro.'
  },
  {
    reference: 'Salmo 23:1',
    text: 'O Senhor é o meu pastor; nada me faltará.',
    era: 'Sabedoria',
    context:
      'Não é promessa de abundância, é declaração de pertencimento. Quem escreveu isto conhecia deserto e ainda assim chamou de pastoreio.',
    greeting: 'Uma frase antiga para um dia comprido.'
  },
  {
    reference: 'Lamentações 3:23',
    text: 'Renovam-se cada manhã; grande é a tua fidelidade.',
    era: 'Exílio',
    context:
      'O livro é de ruína, e mesmo ali alguém escreveu sobre manhã. Não é otimismo, é memória de quem já viu o amanhecer depois do pior.',
    greeting: 'Se hoje pesou antes de começar, comece por aqui.'
  },
  {
    reference: 'Mateus 5:9',
    text: 'Bem-aventurados os pacificadores, porque serão chamados filhos de Deus.',
    era: 'Reino',
    context:
      'Pacificador não é quem evita conflito, é quem entra nele para desarmar. A bênção é para quem se cansa fazendo isso.',
    greeting: 'Uma bem-aventurança para quem vai lidar com gente hoje.'
  },
  {
    reference: 'João 11:35',
    text: 'Jesus chorou.',
    era: 'Encarnação',
    context:
      'Dois versículos curtos, os mais humanos do evangelho. Ele sabia o desfecho e ainda assim chorou — o texto não pede que você seja mais forte que isso.',
    greeting: 'O versículo mais curto da Bíblia serve para os dias em que não há o que explicar.'
  },
  {
    reference: 'Apocalipse 22:17',
    text: 'Quem tem sede, venha; quem quiser, receba de graça a água da vida.',
    era: 'Consumação',
    context:
      'O último convite da Bíblia é gratuito e sem condição de merecimento. O livro termina em porta aberta.',
    greeting: 'O fim do livro é um convite, não um aviso.'
  }
];

/** Deterministic by day of the year: the same date always returns the same verse. */
export function todayVerse(date: Date): TodayVerse {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start) / 86_400_000);
  const index = ((dayOfYear % VERSES.length) + VERSES.length) % VERSES.length;
  return VERSES[index];
}

export { VERSES };
