/** One emotional state and the prayer that walks with it. */
export type EmotionalState = {
  /** Kebab-case slug, unique across the collection. */
  id: string;
  /** Portuguese name of the state, as the reader sees it. */
  label: string;
  /** A real chapter:verse from a public-domain edition. */
  reference: string;
  /** One sentence of Scripture for this state. */
  verse: string;
  /** 60-70 words, first person, addressed to God. Never commands God. */
  prayer: string;
  /** The biblical voice that prays alongside the reader. */
  voice: string;
  /** One sentence for the reader who feels nothing. */
  whenNothing: string;
  /** One sentence naming when to look for a real person. */
  whenRealHelp: string;
};

export const STATES: EmotionalState[] = [
  {
    id: 'ansiedade',
    label: 'Ansiedade',
    reference: 'Filipenses 4:6',
    verse:
      'Não estejais ansiosos por coisa alguma; antes, em tudo, pela oração e súplica, com ação de graças, sejam os vossos pedidos conhecidos diante de Deus.',
    prayer:
      'Deus, minha cabeça não para. Vou de um pensamento ao outro antes de terminar o primeiro, e o corpo cobra a conta. Ensina-me a levar cada coisa até o fim de uma frase, sem esconder nada e sem ensaiar o pior. Não sei o que vem amanhã. Sei que estou aqui, com o que tenho, que posso falar contigo sem medo de ser interrompido. Peço-te o suficiente para este dia.',
    voice: 'Paulo',
    whenNothing:
      'Se você não sente nada agora, a oração continua valendo: leia uma frase em voz alta e pare.',
    whenRealHelp:
      'Se a ansiedade tirar seu sono ou seu trabalho por semanas, procure um profissional de saúde.'
  },
  {
    id: 'medo',
    label: 'Medo',
    reference: 'Salmo 56:3',
    verse: 'Em qualquer tempo em que eu temer, confiarei em ti.',
    prayer:
      'Deus, tenho medo e não quero fingir que não tenho. O medo chega antes de eu pensar e fica depois que eu já sei que não há perigo. Não te peço uma vida sem susto; peço companhia dentro dele. Quando o coração disparar, lembra-me de que estou no escuro com alguém, não sozinho. Não me deixa decidir tudo com pressa.',
    voice: 'Davi',
    whenNothing:
      'Se o medo estiver embotado hoje, fique com o versículo: uma linha lida devagar já é oração.',
    whenRealHelp:
      'Se o medo vier com falta de ar, tremor ou evitação que trava sua rotina, procure um profissional de saúde.'
  },
  {
    id: 'luto',
    label: 'Luto',
    reference: 'Salmo 34:18',
    verse:
      'Perto está o Senhor dos que têm o coração quebrantado e salva os contritos de espírito.',
    prayer:
      'Deus, alguém que eu amava não está mais aqui, e a casa ficou com outro som. Não vou pedir que a saudade passe rápido, porque ela é o resto do amor. Ajuda-me a atravessar as horas pequenas, o café que sobra, o telefone que não toca. Segura-me quando eu quiser correr para trás. Posso chorar diante de ti sem precisar explicar nada.',
    voice: 'Davi',
    whenNothing:
      'Se a dor vier sem lágrimas, isso não é frieza: o corpo também guarda o luto em silêncio.',
    whenRealHelp:
      'Se aparecerem pensamentos de morte, ligue 188 (CVV, 24h); em risco imediato à vida, ligue 192 (SAMU).'
  },
  {
    id: 'culpa',
    label: 'Culpa',
    reference: 'Salmo 51:3',
    verse: 'Porque eu conheço as minhas transgressões, e o meu pecado está sempre diante de mim.',
    prayer:
      'Deus, eu errei e sei o que fiz. Não quero negociar o tamanho do erro nem arrumar desculpa que convença. O que fiz machucou alguém, e isso continua verdade mesmo quando eu paro de pensar nisso. Ensina-me a olhar de frente, a reparar o que ainda pode ser reparado e a não transformar arrependimento em desculpa. Não me deixa fugir de mim mesmo.',
    voice: 'Davi',
    whenNothing:
      'Se você sente apenas cansaço, comece pelo versículo e deixe o resto para quando houver palavra.',
    whenRealHelp:
      'Se a culpa virar punição constante contra você, procure um profissional de saúde ou uma pessoa de confiança.'
  },
  {
    id: 'vergonha',
    label: 'Vergonha',
    reference: 'Salmo 34:5',
    verse: 'Olharam para ele e foram iluminados; e os seus rostos não ficaram confundidos.',
    prayer:
      'Deus, eu me encolho quando alguém olha demais. Penso no que falei e queimo por dentro, no que fiz e não deveria. A vergonha me faz querer sair da sala e não voltar. Vem comigo nesse lugar, sem pressa, sem exigir discurso. Lembra-me de que o que aconteceu não é tudo o que eu sou. Deixa-me ser visto e continuar de pé.',
    voice: 'Davi',
    whenNothing:
      'Se a vergonha estiver anestesiada hoje, leia o versículo uma vez e não se cobre sentimento.',
    whenRealHelp:
      'Se a vergonha te isolar de todos por muito tempo, fale com um profissional de saúde mental.'
  },
  {
    id: 'solidao',
    label: 'Solidão',
    reference: 'Salmo 25:16',
    verse: 'Olha para mim e tem piedade de mim, porque estou solitário e aflito.',
    prayer:
      'Deus, tem gente em volta e ainda assim ninguém sabe o meu dia. Eu falo, e o assunto passa. À noite fica mais claro: estou só, e não foi escolha. Não te peço multidão; peço alguém que escute até o fim e que me deixe escutar também. Enquanto isso, fica perto nesta hora. Preciso te ouvir como quem conhece o meu nome.',
    voice: 'Davi',
    whenNothing:
      'Se nada vier agora, escreva uma linha para alguém e mande: o gesto também é caminho.',
    whenRealHelp:
      'Se a solidão durar meses ou vier com pensamentos de morte, procure ajuda profissional e ligue 188 (CVV).'
  },
  {
    id: 'insonia',
    label: 'Insônia',
    reference: 'Salmo 4:8',
    verse: 'Em paz me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança.',
    prayer:
      'Deus, já é tarde, o corpo está cansado e a cabeça não desliga. Reviro a cama, conto horas e faço contas que amanhã não vão importar. Não consigo resolver nada agora, e talvez ninguém consiga esta noite. Quero entregar-te o que não consegui soltar. Fico aqui, deitado, até o dia chegar, sem cobrar de mim um sono que não vem.',
    voice: 'Davi',
    whenNothing:
      'Se o silêncio da noite pesar, repita o versículo devagar; a repetição é uma forma de oração.',
    whenRealHelp:
      'Se a falta de sono passar de algumas semanas, procure um profissional de saúde antes de tomar remédio por conta.'
  },
  {
    id: 'raiva',
    label: 'Raiva',
    reference: 'Efésios 4:26',
    verse: 'Irai-vos e não pequeis; não se ponha o sol sobre a vossa ira.',
    prayer:
      'Deus, estou com raiva e a raiva tem razão em parte. Alguém passou por cima e eu queria que sentisse o mesmo. Peço-te que não me deixes agir só pelo calor do momento. Segura minha língua e minhas mãos até eu pensar direito. Se precisar falar, quero falar claro sem destruir ninguém. Não quero que o sol se ponha sobre isto.',
    voice: 'Paulo',
    whenNothing:
      'Se a raiva virar cansaço, fique com o versículo e volte depois, quando houver o que dizer.',
    whenRealHelp:
      'Se você sentir vontade de machucar alguém ou a si mesmo, procure ajuda agora e ligue 188 (CVV); em risco de morte, ligue 192 (SAMU) ou 190.'
  },
  {
    id: 'inveja',
    label: 'Inveja',
    reference: 'Gálatas 5:26',
    verse:
      'Não sejamos cobiçosos de vanglória, irritando-nos uns aos outros, invejando-nos uns aos outros.',
    prayer:
      'Deus, eu olhei a vida de outra pessoa e senti algo ruim. Não foi admiração; foi o desejo de que aquilo fosse meu e não dela. Não gosto do que isso faz comigo. Peço-te que me mostres o que é meu, com o tamanho que tem, sem comparação. Quero parar de medir minha vida pela régua dos outros. Tem piedade de mim neste lugar pequeno.',
    voice: 'Paulo',
    whenNothing:
      'Se você não reconhece o sentimento, olhe o versículo outra vez e pergunte o que ele desperta.',
    whenRealHelp:
      'Se a comparação estiver corroendo suas relações, converse com um profissional de saúde mental.'
  },
  {
    id: 'exaustao',
    label: 'Exaustão',
    reference: 'Mateus 11:28',
    verse: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.',
    prayer:
      'Deus, eu não tenho mais energia para um passo grande. Cheguei até aqui e não sei se aguento o próximo. Não te peço produtividade, peço descanso. Mostra-me o que pode ficar sem ser feito hoje. Deixa-me ser fraco sem culpa e sem discurso bonito. Estou cansado, e é só isso que tenho para dizer hoje. Cuida de mim nesta noite.',
    voice: 'Elias',
    whenNothing:
      'Se não sentir nada, talvez seja cansaço, não falta de fé: descanse primeiro e volte ao texto depois.',
    whenRealHelp:
      'Se o cansaço não passar com descanso e atrapalhar sua vida diária, procure um profissional de saúde.'
  },
  {
    id: 'decisao',
    label: 'Decisão',
    reference: 'Tiago 1:5',
    verse:
      'E, se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente e não censura, e ser-lhe-á dada.',
    prayer:
      'Deus, tenho uma escolha e as opções não me convencem. Já pensei de manhã e de madrugada, e continuo parado. Uma resposta fácil me deixaria em paz, mas não quero uma resposta fácil. Peço-te sabedoria para ver o que não estou vendo e honestidade para não escolher pelo medo. Ajuda-me a dar o passo que é meu, no tempo que é possível.',
    voice: 'Tiago',
    whenNothing:
      'Se a oração parecer vazia hoje, escreva as duas opções e leia o versículo antes de decidir qualquer coisa.',
    whenRealHelp:
      'Se a decisão envolver dinheiro, saúde ou lei, procure quem tem competência técnica para orientar você.'
  },
  {
    id: 'doenca',
    label: 'Doença',
    reference: 'Salmo 38:9',
    verse: 'Senhor, diante de ti está todo o meu desejo, e o meu gemido não te é oculto.',
    prayer:
      'Deus, o meu corpo está doendo e a rotina virou agenda de exame. Não te peço que expliques por que isso acontece, nem que me prometas um desfecho. Peço-te companhia nos dias em que eu só quero dormir. Peço-te paciência comigo quando eu não reconhecer a minha própria casa. E coragem para pedir ajuda a quem sabe cuidar de mim.',
    voice: 'Davi',
    whenNothing:
      'Se a dor tomar todo o espaço, o versículo pode ser sua única oração hoje, e isso basta.',
    whenRealHelp:
      'Quem trata é profissional de saúde: fale com seu médico sobre sintomas, medo e qualquer mudança no quadro.'
  },
  {
    id: 'dinheiro',
    label: 'Dinheiro',
    reference: 'Provérbios 30:8',
    verse:
      'Afasta de mim a vaidade e a palavra mentirosa; não me dês nem a pobreza nem a riqueza; mantém-me do pão da minha porção acostumada.',
    prayer:
      'Deus, hoje abri as contas e fechei o extrato com medo. Há falta, há dívida, há coisas que não posso pagar. Não te peço fortuna, peço o suficiente para o mês e clareza para decidir o que é possível. Peço-te que me livres da vergonha de pedir ajuda a quem pode dar. E que eu pare de mentir para mim sobre o que já sei.',
    voice: 'Agur',
    whenNothing:
      'Se nada vier agora, liste os números reais em voz alta; oração honesta começa pelo que existe.',
    whenRealHelp:
      'Para dívida, contrato ou direito trabalhista, procure orientação financeira ou jurídica competente.'
  },
  {
    id: 'familia',
    label: 'Família',
    reference: 'Josué 24:15',
    verse: 'Porém eu e a minha casa serviremos ao Senhor.',
    prayer:
      'Deus, a minha família é o lugar de onde eu vim e às vezes o lugar mais difícil de voltar. Há palavras antigas que ainda doem quando nos encontramos. Não te peço uma casa perfeita, peço que eu não repita o que me feriu. Ensina-me a escutar sem me defender antes do fim da frase. Ajuda-me a escolher bem o que digo nessa mesa.',
    voice: 'Josué',
    whenNothing:
      'Se o afeto não aparecer, uma ligação curta ainda conta: presença não exige sentimento pronto.',
    whenRealHelp:
      'Se houver violência em casa, saia do risco e ligue 190; para crianças ou idosos, ligue 100. Se vierem pensamentos de morte, ligue 188 (CVV).'
  },
  {
    id: 'vicio',
    label: 'Vício',
    reference: 'Romanos 7:19',
    verse: 'Porque não faço o bem que quero, mas o mal que não quero, esse faço.',
    prayer:
      'Deus, eu já decidi parar e depois fiz de novo. Conheço o caminho até aqui de olhos fechados, e ele termina no mesmo lugar. Não vou te prometer hoje que nunca mais. Peço-te que este dia dure as horas certas e que eu peça ajuda antes de recair, não depois. Peço-te que me livres da mentira de que eu consigo sozinho.',
    voice: 'Paulo',
    whenNothing:
      'Se hoje não houver vontade nem arrependimento, fique no versículo: reconhecer já é começo.',
    whenRealHelp:
      'Ligue 188 (CVV, 24h) se houver risco à vida ou 192 (SAMU) em emergência; para violência contra criança ou idoso, 100.'
  },
  {
    id: 'perdao-dificil',
    label: 'Perdão difícil',
    reference: 'Mateus 18:22',
    verse: 'Jesus disse-lhe: Não te digo que até sete vezes, mas até setenta vezes sete.',
    prayer:
      'Deus, alguém me feriu e eu ainda carrego isso. Já tentei esquecer, já tentei entender, e a mágoa volta quando vejo o rosto. Não sinto vontade de perdoar hoje. Não te peço que esqueças o que houve; peço-te que me tires do lugar de cobrar para sempre. Peço-te um passo possível, não um sentimento grande. E honestidade para dizer o que ainda dói.',
    voice: 'Pedro',
    whenNothing:
      'Se não houver sentimento, comece pelo desejo: dizer que quer perdoar já é um passo real.',
    whenRealHelp:
      'Se perdoar significar continuar perto de quem te machuca, procure apoio profissional e rede de proteção.'
  },
  {
    id: 'duvida',
    label: 'Dúvida',
    reference: 'Marcos 9:24',
    verse:
      'E logo o pai do menino, clamando com lágrimas, disse: Eu creio, Senhor! Ajuda a minha incredulidade.',
    prayer:
      'Deus, eu queria ter certeza e não tenho. Há dias em que a oração parece falar com o teto. Não vou fingir uma fé que não sinto agora, nem transformar dúvida em acusação. Peço-te que me sustentes mesmo assim, do jeito que estou e com o que consigo rezar. Ajuda-me a não decidir tudo no dia mais escuro. Fico aqui.',
    voice: 'O pai do menino',
    whenNothing:
      'Se a dúvida virar silêncio, leia a frase do versículo e deixe que ela seja suficiente por hoje.',
    whenRealHelp:
      'Se a dúvida virar desespero ou pensamentos de morte, fale com alguém agora e ligue 188 (CVV).'
  },
  {
    id: 'espera',
    label: 'Espera',
    reference: 'Salmo 27:14',
    verse: 'Espera no Senhor, anima-te, e ele fortalecerá o teu coração; espera, pois, no Senhor.',
    prayer:
      'Deus, já esperei e o prazo passou. Fiz tudo o que sabia e a resposta não chegou. A parte mais difícil não é esperar, é esperar sem ficar duro por dentro. Peço-te que me guardes do rancor de quem só sabe aguardar. Peço-te ânimo para o dia de hoje, sem previsão para o resto. E que eu não confunda espera com abandono.',
    voice: 'Davi',
    whenNothing:
      'Se a espera já não dói, agradeça o intervalo e leia o versículo como quem descansa.',
    whenRealHelp:
      'Se a espera virar desesperança que dura semanas, procure um profissional de saúde mental.'
  }
];

export function findState(id: string): EmotionalState | undefined {
  return STATES.find((state) => state.id === id);
}

/** Word count used by the content guard: split on whitespace, ignore empty pieces. */
export function prayerWordCount(prayer: string): number {
  return prayer.trim().split(/\s+/).filter(Boolean).length;
}
