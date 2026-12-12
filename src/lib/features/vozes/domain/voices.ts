export type VoiceId =
  'moises' | 'davi' | 'jo' | 'ester' | 'rute' | 'jeremias' | 'maria-madalena' | 'paulo' | 'tome';

/** The voice speaking in the first person about what it lived, anchored in a verse. */
export type Fragment = {
  text: string;
  reference: string;
};

export type Voice = {
  id: VoiceId;
  name: string;
  era: string;
  tagline: string;
  references: string[];
  fragments: Fragment[];
};

/**
 * A citation is a book, a chapter and a verse, with an optional range.
 * The gate rejects anything that is not shaped like a reference.
 */
export const REFERENCE_PATTERN =
  /^[1-3]?\s?[A-ZÀ-Ý][\p{L}]+(?:\s[\p{L}]+)*\s\d{1,3}:\d{1,3}(?:-\d{1,3})?$/u;

/** References are derived, so a voice can never list one its fragments do not carry. */
function defineVoice(voice: Omit<Voice, 'references'>): Voice {
  return { ...voice, references: [...new Set(voice.fragments.map(({ reference }) => reference))] };
}

export const VOICES: Voice[] = [
  defineVoice({
    id: 'moises',
    name: 'Moisés',
    era: 'Êxodo',
    tagline: 'Quem não sabia falar e mesmo assim foi chamado.',
    fragments: [
      {
        text: 'Eu estava com o rebanho do meu sogro quando vi um arbusto que ardia e não se consumia. Tirei o calçado, porque o chão tinha mudado de dono.',
        reference: 'Êxodo 3:1-4'
      },
      {
        text: 'Tive medo de que ninguém acreditasse em mim, e me deram um sinal na mão para mostrar a eles.',
        reference: 'Êxodo 4:1-9'
      },
      {
        text: 'Disse que não sabia falar, que era pesado de boca e de língua. A resposta não foi um elogio: deram-me um irmão para falar por mim.',
        reference: 'Êxodo 4:10-16'
      },
      {
        text: 'O mar estava na frente e o exército atrás, e o povo quis voltar para o cativeiro. Eu não sabia o que fazer e disse para ficarem firmes e verem.',
        reference: 'Êxodo 14:13-14'
      },
      {
        text: 'No deserto o pão vinha um dia por vez. Quem guardou para o dia seguinte encontrou bicho e mau cheiro, e aprendeu a esperar a manhã.',
        reference: 'Êxodo 16:20'
      },
      {
        text: 'Quebrei as tábuas que eu mesmo subi o monte para receber, porque o povo dançava diante de um bezerro enquanto eu estava fora.',
        reference: 'Êxodo 32:19'
      },
      {
        text: 'Pedi para ver a glória e ouvi que ninguém vê a face e continua vivo. Fiquei com as costas e com uma fenda na rocha.',
        reference: 'Êxodo 33:20-23'
      },
      {
        text: 'Carreguei um povo sozinho até pedir a morte. A resposta foi dividir o peso com setenta homens, e não fazer tudo com as minhas mãos.',
        reference: 'Números 11:14-17'
      },
      {
        text: 'Vi a terra de longe, do alto do monte, e não entrei nela. Quarenta anos descrevendo um lugar para morrer na porta dele.',
        reference: 'Deuteronômio 34:4-5'
      }
    ]
  }),

  defineVoice({
    id: 'davi',
    name: 'Davi',
    era: 'Reino',
    tagline: 'Ungido menino, perseguido homem feito.',
    fragments: [
      {
        text: 'Eu era o menor da casa e ninguém me chamou quando o profeta chegou; estavam todos à mesa e eu atrás, com as ovelhas.',
        reference: '1 Samuel 16:11'
      },
      {
        text: 'Fui ao encontro de um homem com armadura levando cinco pedras de rio. O que me sustentava não era armadura nenhuma.',
        reference: '1 Samuel 17:40-45'
      },
      {
        text: 'Passei anos numa caverna, escondido de quem eu tinha servido, e ali se juntou a mim todo homem apertado e amargurado.',
        reference: '1 Samuel 22:1-2'
      },
      {
        text: 'Dormi com quem não era minha e mandei matar um homem para esconder. O profeta chegou e disse, na minha cara, que o homem era eu.',
        reference: '2 Samuel 12:7'
      },
      {
        text: 'Chorei e jejuei no chão enquanto meu filho vivia; quando ele morreu, levantei, me lavei e comi, e isso assustou os meus servos.',
        reference: '2 Samuel 12:16-20'
      },
      {
        text: 'Enquanto calei, os meus ossos envelheceram. Quando disse o que fiz, sem esconder nada, o peso saiu de cima de mim.',
        reference: 'Salmo 32:3-5'
      },
      {
        text: 'No salmo eu peço que quebrem os dentes dos meus inimigos. O texto guarda a minha raiva como ela saiu, sem maquiar.',
        reference: 'Salmo 3:7'
      },
      {
        text: 'Perguntei à minha própria alma por que ela estava abatida. A pergunta voltou como resposta e eu continuei falando comigo mesmo.',
        reference: 'Salmo 42:5'
      },
      {
        text: 'Em qualquer tempo em que eu temesse, escrevi que confiaria. O medo não foi embora por causa da frase; eu é que fui ficando.',
        reference: 'Salmo 56:3'
      },
      {
        text: 'Escrevi que as águas chegaram até a minha alma. Não é figura de estilo: eu conhecia o fundo.',
        reference: 'Salmo 69:1-2'
      }
    ]
  }),

  defineVoice({
    id: 'jo',
    name: 'Jó',
    era: 'Sofrimento',
    tagline: 'Perdeu tudo e não parou de perguntar.',
    fragments: [
      {
        text: 'Os meus filhos morreram todos num só dia, com a casa em cima deles, e eu tive medo do que viria depois.',
        reference: 'Jó 1:19-20'
      },
      {
        text: 'Três amigos vieram me consolar e passaram sete dias calados no chão, que foi a única coisa certa que fizeram.',
        reference: 'Jó 2:11'
      },
      {
        text: 'Amaldiçoei o dia em que nasci, em voz alta, e o livro guarda isso sem pedir desculpa por mim.',
        reference: 'Jó 3:3'
      },
      {
        text: 'O que eu mais temia me sobreveio, e o pavor que eu não nomeava me alcançou.',
        reference: 'Jó 3:25'
      },
      {
        text: 'Pedi que ele me esmagasse, que soltasse a mão e me tirasse a vida. Disse isso com todas as letras e não fui corrigido por dizer.',
        reference: 'Jó 6:8-9'
      },
      {
        text: 'No meio da pior parte, não no fim, eu disse que sabia que o meu redentor vive.',
        reference: 'Jó 19:25'
      },
      {
        text: 'Ele respondeu do vendaval, e nenhuma das minhas perguntas foi respondida. Mostrou o que eu não sabia e perguntou onde eu estava quando tudo começou.',
        reference: 'Jó 38:1-4'
      },
      {
        text: 'Depois de tudo, os meus olhos viram, e eu me arrependi do que disse sobre o que não entendia.',
        reference: 'Jó 42:5-6'
      },
      {
        text: 'Os amigos falaram muito sobre Deus. No fim, foram eles que precisaram de perdão, e por isso eu orei.',
        reference: 'Jó 42:7'
      }
    ]
  }),

  defineVoice({
    id: 'ester',
    name: 'Ester',
    era: 'Exílio',
    tagline: 'No palácio, sem dizer de onde vinha, até a hora.',
    fragments: [
      {
        text: 'Fui levada para um palácio que não escolhi e escondei de onde vinha, como me mandaram.',
        reference: 'Ester 2:8-10'
      },
      {
        text: 'Soube do pano de saco e do choro na praça, longe do portão, e mandei perguntar o que tinha acontecido.',
        reference: 'Ester 4:3'
      },
      {
        text: 'Sabia que entrar sem ser chamada era morte, e tive medo. Pedi três dias de jejum e entrei: se perecer, pereci.',
        reference: 'Ester 4:11-16'
      },
      {
        text: 'Ouvi que talvez eu estivesse naquele lugar exatamente para uma hora como aquela. Não era garantia, era pergunta.',
        reference: 'Ester 4:14'
      },
      {
        text: 'Não tinha exército nem tesouro: tinha uma mesa e um convite. Usei o que havia.',
        reference: 'Ester 5:4-6'
      },
      {
        text: 'Quando o rei perguntou o que eu queria, pedi a vida do meu povo antes de pedir a minha.',
        reference: 'Ester 7:3'
      }
    ]
  }),

  defineVoice({
    id: 'rute',
    name: 'Rute',
    era: 'Juízes',
    tagline: 'Estrangeira, viúva, e ainda assim fiel.',
    fragments: [
      {
        text: 'Chorei alto outra vez quando a minha cunhada beijou a sogra e voltou. Eu fiquei, e não sabia o que ia comer no dia seguinte.',
        reference: 'Rute 1:14'
      },
      {
        text: 'Disse que o povo dela seria o meu povo e que só a morte nos separaria. Era uma viúva estrangeira falando, sem nada para oferecer.',
        reference: 'Rute 1:16-17'
      },
      {
        text: 'Saí para catar o que sobrava atrás dos ceifeiros, com medo de que me mandassem sair. E caiu na parte do campo de um parente dele.',
        reference: 'Rute 2:2-3'
      },
      {
        text: 'O que me protegeu naquele campo foi um homem mandar aos rapazes que não me tocassem. Eu soube porque ele mesmo me disse.',
        reference: 'Rute 2:9'
      },
      {
        text: 'Deitei aos pés de quem podia me proteger e disse sem rodeio que ele era o resgatador. Pedir isso era a minha única casa.',
        reference: 'Rute 3:9'
      },
      {
        text: 'O parente mais próximo recusou na frente de todos, com medo de perder o que era dele. Foi assim que a minha história mudou de mãos.',
        reference: 'Rute 4:6'
      },
      {
        text: 'As vizinhas deram nome ao menino e falaram de mim na genealogia de um rei que eu nunca vi.',
        reference: 'Rute 4:17'
      }
    ]
  }),

  defineVoice({
    id: 'jeremias',
    name: 'Jeremias',
    era: 'Exílio',
    tagline: 'Chamado jovem, desprezado cedo, teimoso até o fim.',
    fragments: [
      {
        text: 'Eu era jovem e disse que não sabia falar. Ouvi que eu não devia ter medo dos rostos, porque não estaria sozinho na boca das pessoas.',
        reference: 'Jeremias 1:6-8'
      },
      {
        text: 'Tentei calar e a palavra ficou como fogo preso nos ossos. Fiquei cansado de segurar e não consegui.',
        reference: 'Jeremias 20:9'
      },
      {
        text: 'Ouvi os cochichos de quem estava em paz comigo, esperando a minha queda. Eu sabia o nome de cada um.',
        reference: 'Jeremias 20:10'
      },
      {
        text: 'Amaldiçoei o dia em que nasci e pedi que a minha mãe não tivesse me dado à luz. Isso está escrito no meu livro, sem filtro.',
        reference: 'Jeremias 20:14'
      },
      {
        text: 'Escrevi aos que estavam longe mandando construir casa e plantar horta, porque a espera ia ser longa e eles não deviam parar de viver.',
        reference: 'Jeremias 29:5-7'
      },
      {
        text: 'Comprei um campo com a cidade cercada, com escritura assinada e testemunhas. Não era negócio: era um gesto para quem viesse depois.',
        reference: 'Jeremias 32:9-15'
      },
      {
        text: 'No livro de lamentos eu escrevi que a fidelidade se renova de manhã. Escrevi isso no meio da ruína, não depois dela.',
        reference: 'Lamentações 3:22-23'
      }
    ]
  }),

  defineVoice({
    id: 'maria-madalena',
    name: 'Maria Madalena',
    era: 'Evangelho',
    tagline: 'A primeira a ouvir o próprio nome na manhã.',
    fragments: [
      {
        text: 'Sete demônios saíram de mim, e a minha vida desde então pertence a quem me chamou pelo nome naquela estrada.',
        reference: 'Lucas 8:2'
      },
      {
        text: 'Vi a pedra já removida e corri com medo de que tivessem levado o corpo. Fui contar a dois homens que dormiam.',
        reference: 'João 20:1-2'
      },
      {
        text: 'Fiquei olhando de longe, com as outras mulheres, quando ninguém mais estava lá. Não fui embora.',
        reference: 'Marcos 15:40-41'
      },
      {
        text: 'Levei aromas para um corpo e achei a pedra já tirada. Fui preparada para cuidar de um morto e encontrei outra coisa.',
        reference: 'Marcos 16:1-4'
      },
      {
        text: 'Chorei do lado de fora do túmulo e contei a alguém que não sabia onde tinham posto o meu Senhor. Ele estava atrás de mim.',
        reference: 'João 20:11-13'
      },
      {
        text: 'Ele disse o meu nome e eu o reconheci. Não foi uma explicação que me consolou: foi ser chamada.',
        reference: 'João 20:16'
      },
      {
        text: 'Corri para contar aos que estavam trancados e ninguém acreditou em mim na primeira vez.',
        reference: 'João 20:18'
      },
      {
        text: 'As nossas palavras pareceram delírio para eles. Falei primeiro e fui levada a sério por último, e não parei de falar.',
        reference: 'Lucas 24:10-11'
      }
    ]
  }),

  defineVoice({
    id: 'paulo',
    name: 'Paulo',
    era: 'Missão',
    tagline: 'Perseguiu, foi derrubado no caminho, e escreveu o resto.',
    fragments: [
      {
        text: 'Eu não andei com o Jesus de quem falavam; eu perseguia os que andavam. Fui derrubado no caminho por uma luz e por uma pergunta sem resposta pronta.',
        reference: 'Atos 9:3-6'
      },
      {
        text: 'Cantei numa prisão de madrugada, com as portas travadas, e não tinha controle de mais nada além do que saía da minha boca.',
        reference: 'Atos 16:25'
      },
      {
        text: 'Escrevi que o bem que quero eu não faço e o mal que não quero eu faço. Deixei isso no texto sem arrumar.',
        reference: 'Romanos 7:19'
      },
      {
        text: 'Havia brigas por fora e medo por dentro, e ainda assim escrevi. Nem sempre eu estava bem quando escrevia.',
        reference: '2 Coríntios 7:5'
      },
      {
        text: 'Diziam que as minhas cartas eram fortes e a minha presença fraca. Não escondi isso nem pedi outra opinião.',
        reference: '2 Coríntios 10:10'
      },
      {
        text: 'Pedi três vezes que a dor saísse e ela não saiu. A resposta foi que a força aparece onde eu sou fraco, e eu tive que aceitar sem entender.',
        reference: '2 Coríntios 12:8-9'
      },
      {
        text: 'Carrego marcas no corpo e não deixo ninguém me oferecer outro nome por causa delas.',
        reference: 'Gálatas 6:17'
      },
      {
        text: 'Aprendi a ficar contente no pouco e no muito, com fome e com fartura. Não é o meu natural; é coisa aprendida.',
        reference: 'Filipenses 4:11-12'
      },
      {
        text: 'Escrevi a quem tinha medo dizendo que o medo não é o que nos foi dado. Escrevia de dentro de uma prisão.',
        reference: '2 Timóteo 1:7'
      },
      {
        text: 'Antes de escrever que não há diferença entre um e outro, eu mesmo fazia distinção. O texto é melhor do que o autor em alguns dias.',
        reference: 'Romanos 10:12'
      }
    ]
  }),

  defineVoice({
    id: 'tome',
    name: 'Tomé',
    era: 'Evangelho',
    tagline: 'Disse que não creria, e disse o resto.',
    fragments: [
      {
        text: 'Quando ele quis voltar para a Judeia, eu disse para irmos também, para morrer com ele. Falava alto para esconder o medo.',
        reference: 'João 11:16'
      },
      {
        text: 'Perguntei como poderíamos saber o caminho se nem sabíamos para onde ele ia. A resposta foi uma pessoa, não um mapa.',
        reference: 'João 14:5-6'
      },
      {
        text: 'Estávamos com as portas trancadas e a paz entrou pela parede. Ninguém abriu nada, e ninguém perguntou como.',
        reference: 'João 20:19'
      },
      {
        text: 'Na primeira vez eu não estava lá. A dúvida custa um encontro que não se repete do mesmo jeito.',
        reference: 'João 20:24'
      },
      {
        text: 'Disse que não creria se não pusesse o dedo. O texto guarda a minha frase sem pedir desculpa por mim.',
        reference: 'João 20:25'
      },
      {
        text: 'Ele mandou eu pôr o dedo e eu não precisei. Disse a frase que todo mundo repete, e ninguém me chamou de incrédulo na minha frente depois.',
        reference: 'João 20:27-28'
      },
      {
        text: 'Ouvi que são bem-aventurados os que não viram e creram. Ouvi isso depois de ter visto, e nunca soube direito se era elogio.',
        reference: 'João 20:29'
      }
    ]
  })
];
