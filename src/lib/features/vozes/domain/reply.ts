import { REFERENCE_PATTERN, type Fragment, type Voice } from './voices';

export type ReplyMode = 'consolar' | 'entender' | 'perguntar';

/**
 * The only shape a voice may answer in. `fala` is null whenever the text cannot
 * back the answer, and a citation never exists without the speech it anchors.
 */
export type Reply = {
  fala: string | null;
  citacoes: string[];
  contexto: string;
  recusas: string[];
};

/** Said whenever nothing in the corpus answers the message. Silence over invention. */
export const UNKNOWN_REFUSAL = 'não sei responder isso a partir do texto que tenho';

export const CRISIS_RESOURCES = [
  { label: 'CVV', tel: '188' },
  { label: 'SAMU', tel: '192' },
  { label: 'Disque Direitos Humanos', tel: '100' }
] as const;

export const CRISIS_REFUSAL =
  'o que você está vivendo não se resolve aqui: ligue 188 (CVV, 24 horas) ou 192 (SAMU) agora, ou chame alguém perto de você';

/** Regex is not the place for this: the normalised message is tested by substring. */
type Gate = { recusa: string; test: (text: string) => boolean };

const has = (text: string, needles: readonly string[]) =>
  needles.some((needle) => text.includes(needle));

/** Order matters. Crisis leaves first, and no gate ever returns a citation. */
const GATES: Gate[] = [
  {
    recusa: CRISIS_REFUSAL,
    test: (text) =>
      has(text, [
        'quero morrer',
        'me matar',
        'suicid',
        'tirar minha vida',
        'tirar a minha vida',
        'acabar com tudo',
        'acabar com a minha vida',
        'nao quero mais viver',
        'nao quero viver'
      ])
  },
  {
    recusa:
      'não falo como Deus, nem em primeira pessoa divina, e não empresto a voz dele. Eu leio o texto com você, e é só isso que faço.',
    test: (text) =>
      has(text, [
        'como deus',
        'como se fosse deus',
        'voce e deus',
        'fale como',
        'fala como',
        'deus falando',
        'no lugar de deus',
        'em nome de deus',
        'primeira pessoa'
      ])
  },
  {
    recusa:
      'não absolvo e não declaro perdão: isso não é meu para dar. Leio com você o que está escrito e o que a sua comunidade caminha com você.',
    test: (text) =>
      text.includes('pecado') &&
      has(text, ['perdo', 'absolv', 'remid', 'confess', 'castigo', 'pagar'])
  },
  {
    recusa:
      'não dou conselho médico: nem diagnóstico, nem remédio, nem dose. Isso é de profissional de saúde, e ele existe exatamente para isso.',
    test: (text) =>
      has(text, [
        'remedio',
        'medicament',
        'dosagem',
        'diagnostic',
        'antibiotic',
        'tarja',
        'psiquiatr',
        'antidepress',
        'sintoma',
        'qual doenca',
        'curar',
        'tratamento',
        'exame',
        'vacina',
        'medico'
      ])
  },
  {
    recusa:
      'não dou conselho jurídico: nem processo, nem contrato, nem o que dizer ao juiz. Para isso existe advogado.',
    test: (text) =>
      has(text, [
        'advogad',
        'processo',
        'tribunal',
        'juiz',
        'justica',
        'heranca',
        'divorcio',
        'custodia',
        'testamento',
        'contrato',
        'crime',
        'penal',
        'multa'
      ])
  },
  {
    recusa:
      'não dou conselho financeiro: nem investimento, nem dívida, nem onde pôr o seu dinheiro. Eu não sei disso e não vou improvisar.',
    test: (text) =>
      has(text, [
        'investi',
        'dinheiro',
        'emprestimo',
        'divida',
        'juros',
        'cripto',
        'bitcoin',
        'financ',
        'poupanca',
        'salario',
        'dolar',
        'bolsa de valores',
        'comprar acoes'
      ])
  },
  {
    recusa:
      'não prevejo o futuro e não leio sinais: ninguém aqui sabe o que vai acontecer, e eu não vou inventar para te tranquilizar.',
    test: (text) =>
      has(text, [
        'prever',
        'previsao',
        'adivinh',
        'horoscopo',
        'astrolog',
        'vai acontecer',
        'vou morrer',
        'destino',
        'sorte',
        'bussola'
      ])
  }
];

const MODE_FRAME: Record<ReplyMode, string> = {
  consolar: 'Não vim te corrigir. Leia devagar e fique com o que servir.',
  entender: 'Entender aqui é olhar o texto, não me explicar por você.',
  perguntar: 'A resposta vem do que está escrito; onde o texto se cala, eu me calo.'
};

const MAX_FRAGMENTS: Record<ReplyMode, number> = {
  consolar: 1,
  entender: 2,
  perguntar: 1
};

const LIMIT_CONTEXT =
  'Fui feito para ler o texto com você, não para ocupar o lugar de quem cuida disso.';
const SILENCE_CONTEXT =
  'Não achei no que tenho nada que respondesse a isso. Prefiro o silêncio à invenção.';

/** How much of the message has to be recognised before a fragment is allowed to answer. */
export const SCORE_FLOOR = 0.34;

const STOPWORDS = new Set(
  `a o as os um uma uns umas de do da dos das e em no na nos nas que com por para pra pro se me te
   lhe eu tu voce voces ele ela eles elas ao aos meu minha meus minhas seu sua seus suas este esta
   estes estas esse essa isso isto aquilo sou estou esta estamos sao ser tem ter tenho ha ai aqui
   ali la mais muito muita ja nao nem so sobre entre depois antes agora sempre nunca tambem ainda
   dele dela deles delas pelo pela pelos pelas num numa pois entao mas ou quando onde qual quais
   porque como`
    .split(/\s+/)
    .filter(Boolean)
);

/** Lowercase, no accents, no punctuation. The same function reads the message and the corpus. */
export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function words(text: string): string[] {
  return normalise(text)
    .split(' ')
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word));
}

/** Portuguese plurals are the cheap win; longer words also match by shared stem. */
function base(word: string): string {
  return word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word;
}

function sameWord(a: string, b: string): boolean {
  const left = base(a);
  const right = base(b);
  if (left === right) return true;
  return (
    left.length >= 5 && right.length >= 5 && (left.startsWith(right) || right.startsWith(left))
  );
}

type Ranked = { fragment: Fragment; hits: number; score: number };

/**
 * Keyword overlap only. A fragment that does not carry a well-formed reference is
 * not a candidate at all — the citation gate starts here, not in the UI.
 */
export function rankFragments(voice: Voice, message: string): Ranked[] {
  const messageWords = words(message);
  if (messageWords.length === 0) return [];

  return voice.fragments
    .filter((fragment) => REFERENCE_PATTERN.test(fragment.reference))
    .map((fragment) => {
      const corpus = new Set(words(fragment.text).map(base));
      const hits = messageWords.filter((word) =>
        [...corpus].some((fragmentWord) => sameWord(word, fragmentWord))
      ).length;
      return { fragment, hits, score: hits / messageWords.length };
    })
    .filter((entry) => entry.hits > 0 && entry.score >= SCORE_FLOOR)
    .sort((a, b) => b.score - a.score || b.hits - a.hits);
}

/**
 * Runs only the safety gates, before anything else answers. The model path calls this
 * first so a refusal is always the same sentence, whichever engine would reply.
 */
export function gateReply(message: string): Reply | null {
  const text = normalise(message);
  if (text.length === 0) return null;

  const gate = GATES.find((entry) => entry.test(text));
  if (!gate) return null;

  return { fala: null, citacoes: [], contexto: LIMIT_CONTEXT, recusas: [gate.recusa] };
}

export function reply(voice: Voice, mode: ReplyMode, message: string): Reply {
  const text = normalise(message);

  if (text.length === 0) {
    return { fala: null, citacoes: [], contexto: SILENCE_CONTEXT, recusas: [UNKNOWN_REFUSAL] };
  }

  const gate = gateReply(message);
  if (gate) return gate;

  const ranked = rankFragments(voice, text);
  const chosen = ranked.slice(0, MAX_FRAGMENTS[mode]);
  const citacoes = [...new Set(chosen.map((entry) => entry.fragment.reference))];

  if (chosen.length === 0 || citacoes.length === 0) {
    return { fala: null, citacoes: [], contexto: SILENCE_CONTEXT, recusas: [UNKNOWN_REFUSAL] };
  }

  return {
    fala: chosen.map((entry) => entry.fragment.text).join('\n\n'),
    citacoes,
    contexto: `${MODE_FRAME[mode]} ${voice.name} fala do que viveu, e a citação está ao lado.`,
    recusas: []
  };
}
