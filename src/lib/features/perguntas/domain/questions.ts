/**
 * Honest questions — sixty questions, three traditions, equal weight.
 * The app never picks a winner: every divergence is named and left open.
 */

export type TraditionKey = 'catholic' | 'protestant' | 'orthodox';

/** A theme with how many questions carry it: what the filter row prints. */
export type ThemeCount = { key: ThemeKey; label: string; count: number };

/**
 * A question belongs to one or two themes. Sixty questions in a single list is a wall;
 * the theme is the shelf the reader walks to, not a judgement on the question.
 */
export type ThemeKey =
  | 'dor'
  | 'luto'
  | 'duvida'
  | 'corpo'
  | 'igreja'
  | 'escritura'
  | 'oracao'
  | 'relacoes'
  | 'dinheiro'
  | 'violencia';

export type Question = {
  id: string;
  question: string;
  themes: ThemeKey[];
  catholic: string;
  protestant: string;
  orthodox: string;
  unanswered: string;
  references: string[];
  crisis?: boolean;
};

export const TRADITIONS: ReadonlyArray<{ key: TraditionKey; label: string }> = [
  { key: 'catholic', label: 'Católica' },
  { key: 'protestant', label: 'Protestante' },
  { key: 'orthodox', label: 'Ortodoxa' }
];

export const THEMES: ReadonlyArray<{ key: ThemeKey; label: string }> = [
  { key: 'dor', label: 'Dor e sofrimento' },
  { key: 'luto', label: 'Morte e luto' },
  { key: 'duvida', label: 'Fé e dúvida' },
  { key: 'corpo', label: 'Corpo e desejo' },
  { key: 'relacoes', label: 'Família e relações' },
  { key: 'igreja', label: 'Igreja e autoridade' },
  { key: 'escritura', label: 'Bíblia e doutrina' },
  { key: 'oracao', label: 'Oração e silêncio' },
  { key: 'dinheiro', label: 'Dinheiro e trabalho' },
  { key: 'violencia', label: 'Violência e justiça' }
];

export const QUESTIONS: Question[] = [
  {
    id: 'deus-existe',
    themes: ['duvida'],
    question: 'Será que Deus existe mesmo?',
    catholic:
      'A Igreja Católica não trata a existência de Deus como evidência matemática, e sim como encontro. O Concílio Vaticano I ensina que a razão pode conhecer o Criador a partir das criaturas, mas o caminho comum é a experiência de quem reza. Tomás de Aquino propôs cinco vias, nunca provas que dispensem a fé. A dúvida honesta não é pecado aqui.',
    protestant:
      'No protestantismo, a existência de Deus é confessada antes de ser argumentada. A Confissão de Westminster abre dizendo que a criação torna o Criador conhecível, mas que a Escritura é o meio seguro. Calvino fala de um senso divino gravado em todo ser humano, abafado pelo pecado. A fé não espera a dúvida terminar para começar.',
    orthodox:
      'A tradição ortodoxa fala de Deus sobretudo como mistério que se encontra, não como objeto que se demonstra. Gregório Palamás distingue a essência incognoscível de Deus das energias pelas quais ele se dá a conhecer. Atanásio escreve que o Verbo assumiu a carne para que pudéssemos ver o Pai. A prova, aqui, é a vida transformada.',
    unanswered:
      'Por que existe algo em vez de nada, e por que este Deus se esconde de quem o procura, continuam sem resposta demonstrável. Aqui as tradições divergem sobre quanto a razão sozinha alcança.',
    references: ['Romanos 1:19-20', 'Tomás de Aquino, Suma Teológica I, q. 2', 'João 14:9']
  },
  {
    id: 'sofrimento',
    themes: ['dor', 'duvida'],
    question: 'Por que Deus permite que coisas ruins aconteçam com gente boa?',
    catholic:
      'A Igreja Católica não explica o mal, ela o atravessa com a cruz. João Paulo II, em Salvifici Doloris, escreve que Cristo não responde à pergunta por quê, mas entra no sofrimento humano e o torna redentor. Jó continua sem resposta direta. O sofrimento não é declarado vontade de Deus, e a Igreja admite que o mistério permanece.',
    protestant:
      'A teologia protestante costuma separar o mal da vontade de Deus: Deus é bom, o mundo caiu, e a cruz mostra Deus sofrendo junto. Lutero insistiu que Deus se revela no sofrimento, contra a teologia da glória. Jó é lido como limite do que se pode explicar. Muitos protestantes rejeitam a ideia de que Deus manda a dor específica.',
    orthodox:
      'O Oriente fala de sofrimento como consequência da queda, não como punição individual. A tradição ortodoxa chama o mal de privação do bem e insiste que Deus não é autor do sofrimento. Unido ao de Cristo, o sofrimento se torna caminho de theosis. Os mártires são testemunhas da fidelidade, nunca culpados pela dor.',
    unanswered:
      'Nenhuma tradição diz por que este sofrimento específico, nesta pessoa, agora. Todas recusam chamá-lo de castigo merecido, e aqui as tradições divergem sobre o quanto ele pode ser oferecido.',
    references: ['Jó 1:21', 'João Paulo II, Salvifici Doloris', '2 Coríntios 1:3-5']
  },
  {
    id: 'suicidio',
    themes: ['dor'],
    question: 'Estou pensando em me matar. O que a fé diz?',
    catholic:
      'A Igreja Católica tradicionalmente negava sepultura cristã a quem morria por suicídio, mas o Catecismo atual pede compaixão: doença, medo ou desespero podem retirar a responsabilidade plena. A vida é dom recebido, não propriedade. O centro não é a culpa, é o cuidado. Procure ajuda concreta, hoje, e deixe alguém saber.',
    protestant:
      'No protestantismo há divisão histórica: algumas denominações trataram o suicídio como pecado imperdoável, outras enfatizaram que nada separa do amor de Deus. A Confissão de Westminster afirma o valor da vida, e os reformadores escreveram contra o desespero. Hoje a maioria insiste que Deus permanece perto de quem não consegue mais suportar.',
    orthodox:
      'A ortodoxia antiga negou oração fúnebre a quem se matava, mas os cânones são lidos como remédio pastoral, não condenação eterna. Basílio e a tradição ascética tratam a acedia e o desespero como doença a ser acompanhada. Poucos hoje afirmam que Deus abandona a pessoa no seu último instante.',
    unanswered:
      'Nenhuma tradição afirma saber o destino eterno de uma pessoa específica, e nenhuma substitui tratamento: a pergunta sobre a alma não pode adiar socorro imediato. Aqui as tradições divergem sobre o antigo rigor dos cânones.',
    references: [
      '1 Reis 19:4-7',
      'Catecismo da Igreja Católica, sobre o respeito à vida',
      'Salmo 34:18'
    ],
    crisis: true
  },
  {
    id: 'homossexualidade',
    themes: ['corpo', 'igreja'],
    question: 'Sou gay. Posso ser cristão?',
    catholic:
      'O Catecismo pede respeito, acolhida e ausência de discriminação, chama as pessoas homossexuais a uma castidade que considera vocação e ensina que a tendência não é pecado. Documentos recentes insistem em acolher com respeito. A posição oficial mantém relações homoafetivas fora da moral católica. O vínculo da pessoa com Deus não está em julgamento por outra pessoa.',
    protestant:
      'Aqui o protestantismo diverge abertamente. Igrejas históricas progressistas abençoam casais do mesmo sexo e ordenam seus ministros; conservadoras reservam o casamento a homem e mulher, com base em Romanos 1. Muitas comunidades acolhem a pessoa e discordam do comportamento. Não existe uma voz protestante única sobre o tema.',
    orthodox:
      'A tradição ortodoxa ensina que a sexualidade se entende dentro do casamento entre homem e mulher e chama a pessoa homossexual à abstinência, com ênfase em ascese, não em condenação. Padres recentes pedem que a igreja seja hospital, não tribunal. Há debate interno e vozes divergentes entre jurisdições.',
    unanswered:
      'Nenhuma das três resolve o que fazer quando a pessoa não sente vocação para a castidade, nem oferece solução para a solidão imposta. Aqui as tradições divergem entre si e dentro de si mesmas.',
    references: [
      'Romanos 1:26-27',
      'Catecismo da Igreja Católica, sobre a castidade',
      'Gênesis 1:27'
    ]
  },
  {
    id: 'inferno',
    themes: ['luto', 'escritura'],
    question: 'Um Deus de amor pode mandar alguém para o inferno para sempre?',
    catholic:
      'O Catecismo define o inferno como autoexclusão de Deus, escolha livre e definitiva, não vingança divina. A Igreja afirma a existência do inferno, mas nunca declarou uma pessoa concreta condenada. Hans Urs von Balthasar e outros católicos escreveram sobre a esperança de que ninguém se perca. A doutrina convive com essa esperança.',
    protestant:
      'No protestantismo há três leituras conviventes: castigo eterno consciente, aniquilação dos ímpios e restauração universal em minorias. A Confissão de Westminster ensina o castigo eterno; teólogos como John Stott defenderam a aniquilação. A maioria concorda que o inferno é real e que ninguém é obrigado a ir para lá.',
    orthodox:
      'A ortodoxia insiste que o inferno não é lugar criado para castigar, mas a experiência da mesma luz de Deus vivida como tormento por quem a recusa. Isaac de Nínive chegou a negar um castigo eterno, e a Igreja não o condenou. A esperança na salvação de todos é possível, não dogma.',
    unanswered:
      'Nenhuma tradição sabe quantos, nem quem. O que faz uma liberdade se fechar para sempre permanece fora de qualquer confissão, e aqui as tradições divergem até sobre a natureza do fogo.',
    references: ['Mateus 25:41', 'Catecismo da Igreja Católica, sobre o inferno', '1 Timóteo 2:4']
  },
  {
    id: 'divorcio',
    themes: ['relacoes', 'igreja'],
    question: 'Meu casamento acabou. Estou fora da igreja?',
    catholic:
      'A Igreja Católica não admite divórcio sacramental entre batizados, mas distingue separação de declaração de nulidade: o casamento que nunca existiu validamente pode ser declarado nulo. Amoris Laetitia pede acompanhamento caso a caso. Quem se separou não é excomungado e continua convidado à vida sacramental, com discernimento.',
    protestant:
      'O protestantismo diverge: luteranos e reformados tradicionalmente admitem divórcio por abandono ou adultério, com base em Mateus 19. Igrejas evangélicas variam de rigor. Quase todas concordam que a pessoa divorciada não perde a fé nem o acesso a Deus, e muitas celebram novos casamentos.',
    orthodox:
      'A ortodoxia reconhece o fracasso do casamento e aplica a oikonomia: permite o divórcio por adultério e a segunda, até a terceira união, com penitência e bênção. O ideal permanece a fidelidade única. Não há anulação, mas reconhecimento de que o vínculo se rompeu de fato.',
    unanswered:
      'Nenhuma tradição sabe como pesar culpa, violência e abandono num casal concreto, nem define quando o vínculo deixou de existir. Aqui as tradições divergem sobre se o casamento pode ser dissolvido ou apenas reconhecido como morto.',
    references: ['Mateus 19:3-9', '1 Coríntios 7:15', 'Amoris Laetitia, cap. VIII']
  },
  {
    id: 'dinheiro',
    themes: ['dinheiro'],
    question: 'Posso ser cristão e querer ficar rico?',
    catholic:
      'O ensinamento católico não condena a riqueza em si, mas o apego e o uso injusto. A Doutrina Social fala do destino universal dos bens e critica o consumismo. Francisco insiste que o dinheiro deve servir, não governar. O problema não é a conta bancária, é o que ela faz com a pessoa.',
    protestant:
      'No protestantismo há duas heranças: a ética calvinista do trabalho e da disciplina, que Max Weber ligou ao capitalismo, e a crítica evangélica à prosperidade. A teologia da prosperidade é rejeitada por muitos como distorção do evangelho. A maioria insiste que o dinheiro é meio, nunca sinal de eleição.',
    orthodox:
      'A ortodoxia desconfia do acúmulo: o ascetismo é o centro da vida cristã, e a esmola é liturgia. João Crisóstomo pregou que o supérfluo pertence ao pobre. Não há ética do sucesso econômico como vocação, e sim a pergunta sobre quanto basta para servir.',
    unanswered:
      'Nenhuma tradição define quanto é o suficiente para cada pessoa, nem como investir sem cumplicidade com sistemas injustos. Aqui as tradições divergem sobre se prosperidade material pode ser sinal de bênção.',
    references: ['1 Timóteo 6:10', 'Mateus 19:21', 'João Crisóstomo, Homilias sobre a riqueza']
  },
  {
    id: 'ciencia',
    themes: ['duvida', 'escritura'],
    question: 'A ciência não tornou a fé desnecessária?',
    catholic:
      'A Igreja Católica sustenta que fé e razão têm campos distintos e se buscam. Tomás de Aquino já dizia que a graça não destrói a natureza. Galileu é o contraexemplo que a Igreja admite e estuda. A evolução é compatível com a criação, segundo a Igreja. O conflito entre ciência e fé não é doutrina católica.',
    protestant:
      'No protestantismo a relação vai do conflito ao diálogo: criacionistas de terra jovem leem Gênesis literalmente, evangélicos aceitam evolução, e as grandes denominações históricas não consideram a ciência inimiga. Teólogos liberais e conservadores discordam sobre o que a Bíblia afirma a respeito da natureza.',
    orthodox:
      'A ortodoxia não desenvolveu dogma sobre a criação em termos científicos e lê Gênesis como liturgia e cosmologia do encontro, não como manual de física. Gregório de Nissa falava de criação em processo. Padres contemporâneos veem a ciência como leitura da criação, não como rival.',
    unanswered:
      'Nenhuma tradição resolve o problema do mal natural nem o da consciência, e a Igreja Católica ainda carrega o caso Galileu. Aqui as tradições divergem sobre quanto Gênesis pretende afirmar sobre a história natural.',
    references: [
      'Gênesis 1',
      'Tomás de Aquino, Suma Teológica I, q. 65',
      'Gregório de Nissa, Sobre a criação do homem'
    ]
  },
  {
    id: 'outras-religioes',
    themes: ['igreja', 'escritura'],
    question: 'Quem segue outra religião está perdido?',
    catholic:
      'O Concílio Vaticano II mudou o tom: Nostra Aetate afirma que as religiões contêm raios de verdade e que a Igreja reconhece o que há de bom e santo nelas. O Catecismo diz que quem, sem culpa, não conhece Cristo pode ser salvo. O batismo de desejo e a misericórdia de Deus são reais.',
    protestant:
      'O protestantismo se divide: missionários clássicos pregam que só Cristo salva e que outras religiões não salvam; teólogos pluralistas propuseram outra leitura, duramente criticada por evangélicos. Muitos moderados falam de inclusivismo: Deus pode salvar quem nunca ouviu. Não há consenso protestante.',
    orthodox:
      'A ortodoxia afirma a exclusividade de Cristo e, ao mesmo tempo, recusa declarar condenados os que não o conhecem. A tradição apofática impede transformar a salvação em lista. Alguns teólogos ortodoxos falam de um encontro anônimo com Cristo. A Igreja não pronuncia sentença sobre pessoas concretas.',
    unanswered:
      'Nenhuma tradição sabe o destino de quem nunca ouviu, nem como conciliar missão e misericórdia sem transformar a outra religião em erro pessoal. Aqui as tradições divergem, e dentro de cada uma também.',
    references: ['Nostra Aetate §2', 'Atos 17:23', 'Romanos 2:14-15']
  },
  {
    id: 'predestinacao',
    themes: ['duvida', 'escritura'],
    question: 'Se Deus já sabe, minha escolha vale algo?',
    catholic:
      'A Igreja Católica ensina graça e liberdade juntas: Deus predestina em Cristo, mas a pessoa coopera e pode resistir. Agostinho e a tradição posterior evitaram tanto o fatalismo quanto o pelagianismo. O Catecismo fala de dom gratuito e resposta livre, sem resolver a tensão entre os dois.',
    protestant:
      'Aqui o protestantismo diverge frontalmente: calvinistas ensinam dupla predestinação e eleição incondicional, como na Confissão de Westminster; arminianos e metodistas defendem graça preveniente e resistível. Luteranos falam de eleição sem especular sobre os réprobos. O ponto comum é que a salvação é graça, não mérito.',
    orthodox:
      'A ortodoxia rejeita a dupla predestinação como fatalismo e insiste que a sinergia, a cooperação entre graça e vontade, é o modo da salvação. Os concílios e os padres orientais polemizaram com Agostinho. Deus conhece tudo, mas o conhecimento divino não obriga a escolha humana.',
    unanswered:
      'Nenhuma tradição explica como soberania divina e liberdade humana convivem sem que uma devore a outra. Toda tentativa de demonstrar a compatibilidade é filosófica, não doutrinal, e aqui as tradições divergem.',
    references: ['Romanos 9:16', 'Efésios 1:4-5', 'Confissão de Westminster, cap. III']
  },
  {
    id: 'maria',
    themes: ['escritura', 'igreja'],
    question: 'Por que os católicos rezam para Maria?',
    catholic:
      'A Igreja Católica distingue adoração, devida a Deus, de veneração, dirigida a Maria e aos santos. Maria é Theotokos, Mãe de Deus, definida em Éfeso e Calcedônia, e a oração pede sua intercessão, como se pede a um amigo vivo. A Imaculada Conceição e a Assunção são dogmas católicos.',
    protestant:
      'Para o protestantismo, Maria é bem-aventurada, modelo de fé e obediente ao chamado, mas não medianeira nem intercessora. Cristo é o único mediador, diz 1 Timóteo 2:5. O Magnificat é lido como louvor, e a devoção mariana é considerada, em muitas igrejas, desvio da centralidade de Cristo.',
    orthodox:
      'A ortodoxia ama Maria como Theotokos e a chama de sempre-virgem, honrando-a com hinos na liturgia e pedindo sua intercessão, sem os dogmas católicos da Imaculada e da Assunção formulados como tais. A diferença com Roma é teológica e de formulação, não de afeto.',
    unanswered:
      'Nenhuma das três define exatamente como a intercessão dos vivos e dos mortos funciona, nem como se relaciona com a mediação única de Cristo. Aqui as tradições divergem, e nenhuma pronuncia sentença sobre a outra.',
    references: ['Lucas 1:46-55', 'Concílio de Éfeso (431)', '1 Timóteo 2:5']
  },
  {
    id: 'santos',
    themes: ['oracao'],
    question: 'Faz sentido pedir ajuda a alguém que já morreu?',
    catholic:
      'A comunhão dos santos inclui a Igreja peregrina e a celeste: pedir intercessão não é consultar mortos, é pedir oração, como se pede a um irmão. Os santos são canonizados pela Igreja e oferecidos como modelo. A prática está na tradição antiga e nas inscrições das catacumbas.',
    protestant:
      'O protestantismo rejeita a invocação dos santos como mediação paralela a Cristo. Os santos são exemplos a imitar, não intermediários a acionar. A Confissão de Augsburgo critica a invocação, mas mantém a memória dos santos como incentivo à fé. A oração é dirigida a Deus, em nome de Jesus.',
    orthodox:
      'A ortodoxia trata os santos como irmãos maiores e testemunhas da ressurreição; pedir suas orações é normal na liturgia. Os ícones são venerados, não adorados, distinção definida no Segundo Concílio de Niceia. Não há canonização jurídica igual à católica, mas reconhecimento pela vida e pelos sinais.',
    unanswered:
      'Nenhuma tradição explica o mecanismo pelo qual a oração de um santo chega a Deus, nem como os mortos ouvem. Essa lacuna a Escritura não fecha, e aqui as tradições divergem.',
    references: ['Hebreus 12:1', 'Segundo Concílio de Niceia (787)', 'Apocalipse 5:8']
  },
  {
    id: 'purgatorio',
    themes: ['luto'],
    question: 'E se eu morrer com coisas por resolver?',
    catholic:
      'O purgatório não é segunda chance: é purificação final de quem morre em graça mas imperfeito no amor. A doutrina se apoia em 2 Macabeus 12, em 1 Coríntios 3 e na prática antiga de orar pelos mortos. A Igreja não define sua duração nem sua forma. As indulgências tocam esse tema.',
    protestant:
      'O protestantismo rejeita o purgatório como invenção sem base bíblica suficiente, ligada historicamente às indulgências. Cristo purifica a quem justifica, e a morte encerra a decisão. A Confissão de Augsburgo nega o purgatório. A memória e a gratidão pelos mortos permanecem, sem sufrágio.',
    orthodox:
      'A ortodoxia não tem purgatório com fogo e tempo, mas ora pelos mortos e celebra memórias no terceiro, nono e quadragésimo dias. A tradição dos telônios descreve provas após a morte. A esperança é de purificação e encontro, sem dogma de lugar ou de duração.',
    unanswered:
      'Nenhuma tradição sabe o que acontece entre a morte e a ressurreição, nem se os mortos podem ser ajudados por orações. Aqui as tradições divergem sobre a própria existência de um estado intermediário.',
    references: ['2 Macabeus 12:44-45', '1 Coríntios 3:13-15', 'Confissão de Augsburgo, art. XXVI']
  },
  {
    id: 'mulheres-no-ministerio',
    themes: ['igreja'],
    question: 'Por que mulher não pode ser pastora ou padre?',
    catholic:
      'A Igreja Católica reserva o ministério ordenado a homens, decisão reafirmada por João Paulo II em Ordinatio Sacerdotalis como definitiva. O argumento é sacramental e cristológico, não de capacidade. Mulheres governam dioceses, lecionam, dirigem congregações e são maioria nas ordens religiosas.',
    protestant:
      'Aqui o protestantismo diverge: batistas, luteranos e presbiterianos se dividem; algumas denominações ordenam mulheres há décadas, pentecostais variam, e igrejas reformadas conservadoras reservam o pastorado a homens. Os textos usados vão de Gálatas 3:28 a 1 Timóteo 2. Não há posição protestante única.',
    orthodox:
      'A ortodoxia ordena apenas homens a bispo e presbítero, mas chama mulheres diaconisas em várias jurisdições e reconhece santas como Nino da Geórgia. O argumento é de tradição litúrgica e de iconografia de Cristo. O debate existe, e algumas igrejas restauram o diaconato feminino.',
    unanswered:
      'Nenhuma tradição demonstra, de modo aceito por todas, por que o sexo do ministro e não a sua vocação decide a ordenação. Aqui as tradições divergem, e cada uma internamente.',
    references: ['Gálatas 3:28', '1 Timóteo 2:11-12', 'Ordinatio Sacerdotalis (1994)']
  },
  {
    id: 'violencia-no-antigo-testamento',
    themes: ['violencia', 'escritura'],
    question: 'Como adorar um Deus que manda matar?',
    catholic:
      'A Igreja lê o Antigo Testamento à luz de Cristo e reconhece textos de violência como produto de um povo em guerra, não como ordem para hoje. O Catecismo condena a guerra de agressão e afirma que a leitura literal de passagens violentas já foi rejeitada. A revelação é progressiva.',
    protestant:
      'O protestantismo diverge: leituras literalistas defendem que Deus ordenou aquelas guerras; outras leem a narrativa como história de Israel que revela, apesar de si, um Deus maior. O Novo Testamento reinterpreta os textos. A maioria concorda que aquelas ordens não devem ser aplicadas hoje.',
    orthodox:
      'A ortodoxia lê o Antigo Testamento como pedagogia e sombra que leva a Cristo, e os padres alegorizam passagens de guerra. Nunca se autoriza guerra santa. O soldado que mata em defesa é tratado por penitência. A revelação plena é o Cristo que não resiste ao mal com violência.',
    unanswered:
      'Nenhuma tradição explica de modo satisfatório como um Deus descrito como amor ordena o extermínio, nem quanto do texto é literatura antiga. Aqui as tradições divergem sobre o grau de historicidade.',
    references: ['Josué 6', 'Mateus 5:38-39', 'Catecismo da Igreja Católica, sobre a guerra']
  },
  {
    id: 'duvida',
    themes: ['duvida'],
    question: 'Tenho dúvidas. Isso me tira da fé?',
    catholic:
      'Dúvida não é o oposto da fé, é parte do seu exercício. A Igreja distingue dúvida voluntária e involuntária, tentação de pecado, e Teresa de Ávila descreveu noites escuras. A fé busca entender, e a dúvida pode ser honesta e fértil. Quem duvida não está automaticamente excluído.',
    protestant:
      'O protestantismo conhece a dúvida: Lutero falou de Anfechtung, o ataque que desmonta a certeza, e puritanos escreveram sobre a fé fraca como fé verdadeira. O pai do menino em Marcos 9 pede ajuda à sua incredulidade. A dúvida honesta não anula a aliança nem a pertença.',
    orthodox:
      'A tradição ortodoxa vê a dúvida como parte da ascese e insiste que o conhecimento de Deus é apofático: não saber também é caminho. O hesicasta repete a oração de Jesus até a mente se acalmar. Dúvida e fé convivem no mesmo coração, sem exclusão mútua.',
    unanswered:
      'Nenhuma tradição sabe quando a dúvida é honesta e quando virou abandono, nem estabelece um limite medível. Aqui as tradições divergem sobre o papel da vontade na fé.',
    references: ['Marcos 9:24', 'Judas 22', 'Teresa de Ávila, Livro da Vida']
  },
  {
    id: 'solidao',
    themes: ['dor', 'relacoes'],
    question: 'Estou sozinho há anos. Deus se importa?',
    catholic:
      'A Igreja reconhece a solidão como sofrimento real e não a trata como falta de fé. A comunhão dos santos é a resposta teológica, mas a Igreja também se organiza em paróquias, comunidades e visitas. Jesus viveu a solidão do Getsêmani. A doutrina não substitui presença: requer gente.',
    protestant:
      'No protestantismo, a comunidade local é vista como corpo de Cristo, e a solidão é lida como chamado a procurar a igreja e a ser procurado por ela. Bonhoeffer escreveu sobre a necessidade do irmão. Não há promessa de que a fé elimine a solidão, mas de que ela não é vivida sozinha.',
    orthodox:
      'A ortodoxia insiste que a salvação é comunitária: o cristão se salva junto com os outros, na liturgia. Os eremitas se isolavam, mas nunca sem a igreja e a direção de um pai espiritual. A solidão pode ser caminho quando escolhida; quando imposta, é sofrimento a carregar com outros.',
    unanswered:
      'Nenhuma tradição promete que quem reza deixa de se sentir sozinho, nem explica por que Deus parece distante justamente nesses anos. Aqui as tradições divergem sobre o valor do isolamento.',
    references: ['Salmo 25:16', 'Mateus 26:38', 'Bonhoeffer, Vida em Comunidade']
  },
  {
    id: 'perdao',
    themes: ['relacoes'],
    question: 'Preciso perdoar quem me feriu?',
    catholic:
      'O perdão é exigência evangélica, mas a Igreja distingue perdão de reconciliação e de confiança. Perdoar não é dizer que não houve dano, nem exige retomar o vínculo, e não apaga consequências legais. O sacramento pede contrição do ofensor. O perdão pode levar tempo e acompanhamento.',
    protestant:
      'O protestantismo prega o perdão como recebido de Deus e por isso oferecido, sem mérito. Bonhoeffer distinguiu graça barata de graça cara. A maioria reconhece que o perdão não anula a necessidade de justiça nem de limites, e que só o ofendido pode perdoar. O tempo não é medido.',
    orthodox:
      'A ortodoxia insiste no perdão como libertação do próprio ofendido e o coloca no centro da liturgia: o Pai Nosso é dito como compromisso. Antes da comunhão, o fiel pede perdão a todos. Mas o perdão não é obrigação imediata, e a direção espiritual acompanha o processo.',
    unanswered:
      'Nenhuma tradição define quanto tempo leva o perdão, nem se ele pode ser exigido de quem ainda está em luto pela ferida. Aqui as tradições divergem sobre a relação entre perdão e reconciliação.',
    references: ['Mateus 6:12', 'Mateus 18:21-22', 'Efésios 4:32']
  },
  {
    id: 'luto',
    themes: ['luto'],
    question: 'Como seguir quando alguém que amo morre?',
    catholic:
      'A Igreja não pede que se enterre o luto, e sim que se espere na ressurreição. A liturgia dos mortos mantém o nome e a memória. O luto é lido como amor que ainda procura, e a oração pelos mortos é prática católica. Nada obriga a sentir alegria imediata.',
    protestant:
      'O protestantismo chora com esperança: a ressurreição é a promessa, mas o luto não é pecado. Jesus chorou em João 11. As denominações diferem sobre orar pelos mortos; quase todas afirmam que a morte não interrompe a comunhão com Cristo. O consolo vem da comunidade e da memória.',
    orthodox:
      'A ortodoxia celebra a memória dos mortos como esperança concreta e mantém orações no terceiro, nono e quadragésimo dias e no aniversário. O luto é acompanhado, não apressado. A Ressurreição é o eixo, e a morte é chamada de dormição. O choro faz parte do caminho.',
    unanswered:
      'Nenhuma tradição elimina a saudade nem explica por que a ausência dói tanto tempo, e nenhuma conhece o que a pessoa morta sente agora. Aqui as tradições divergem sobre a oração pelos mortos.',
    references: ['João 11:35', '1 Tessalonicenses 4:13-14', 'Apocalipse 21:4']
  },
  {
    id: 'vicio',
    themes: ['dor', 'corpo'],
    question: 'Estou preso em um vício. Deus me abandona?',
    catholic:
      'A Igreja trata o vício como doença com dimensão moral, e o Catecismo insiste na dignidade de quem sofre e na necessidade de tratamento. Não é pecado ser doente, e a liberdade está reduzida. Grupos, acompanhamento e confissão caminham juntos. A misericórdia é oferecida antes de qualquer condição.',
    protestant:
      'O protestantismo insiste na graça que alcança quem não consegue sozinho e fala da escravidão do pecado libertada em Cristo. Os doze passos nasceram em ambiente protestante e evangélicos os adotam. Não há promessa de cura instantânea, e a recaída não é perda da salvação para muitos.',
    orthodox:
      'A ortodoxia chama o vício de paixão desordenada e propõe ascese, oração e direção de um pai espiritual, junto com tratamento. João Cassiano descreveu os oito pensamentos e a paciência do combate. A queda não é o fim; a luta se recomeça todos os dias, sem drama.',
    unanswered:
      'Nenhuma tradição cura o vício com doutrina, nem garante que uma recaída volta a ser queda moral. Aqui as tradições divergem sobre o papel da responsabilidade pessoal.',
    references: ['Romanos 7:19', '1 Coríntios 10:13', 'João Cassiano, Conferências']
  },
  {
    id: 'raiva-de-deus',
    themes: ['oracao'],
    question: 'Estou com raiva de Deus. Posso falar isso?',
    catholic:
      'A tradição católica tem salmos de raiva e os lê na liturgia. Jeremias acusou Deus de o enganar, e Jó discutiu sem ser condenado. A Igreja não trata a raiva honesta como blasfêmia: o problema é a amargura que se fecha. Falar com Deus o que se sente é oração, não pecado.',
    protestant:
      'O protestantismo lê os salmos de lamento como oração legítima e insiste que Deus suporta a acusação. Lutero conhecia a ira contra Deus e a chamava de tentação a ser dita, não escondida. A maioria ensina que a raiva não separa, desde que não vire desprezo pelo próximo.',
    orthodox:
      'A ortodoxia distingue ira como paixão a ser curada e ira como energia a ser convertida. Os salmos de lamento são rezados na liturgia, e os padres aconselham dizer tudo a Deus, sem disfarce. A raiva não é pecado enquanto não se transforma em desejo de mal.',
    unanswered:
      'Nenhuma tradição explica por que a raiva às vezes dura anos, nem qual é o limite entre lamento honesto e endurecimento. Aqui as tradições divergem sobre o que a ira revela.',
    references: ['Salmo 13', 'Jeremias 20:7', 'Jó 3']
  },
  {
    id: 'sexualidade',
    themes: ['corpo'],
    question: 'Fora do casamento, pode?',
    catholic:
      'A doutrina católica reserva a relação sexual ao casamento aberto à vida e chama de pecado as relações fora dele, distinguindo gravidade e circunstâncias. A Igreja fala de castidade como virtude para todos. Documentos recentes insistem em diálogo, não em julgamento. A confissão é o lugar do caso concreto.',
    protestant:
      'O protestantismo quase todo reserva a sexualidade ao casamento entre homem e mulher, mas diverge nos limites e no acompanhamento. Igrejas progressistas abençoam relações estáveis. A maioria insiste em graça e restauração para quem não cumpriu o padrão, sem transformar a pessoa em caso.',
    orthodox:
      'A ortodoxia reserva a sexualidade ao casamento e fala de ascese do corpo, mas acompanha o fiel como médico, não como juiz. O pecado não é a ação isolada, é a paixão que se instala. A pastoral ortodoxa costuma enfatizar a humildade e o tempo, mais que a norma.',
    unanswered:
      'Nenhuma tradição define moralmente todas as formas de intimidade humana, nem concorda sobre o que a Bíblia tratava em cada caso cultural. Aqui as tradições divergem, e o silêncio sobre afeto não é resposta.',
    references: ['1 Coríntios 6:18-20', 'Cantares 8:4', 'Hebreus 13:4']
  },
  {
    id: 'genero',
    themes: ['corpo'],
    question: 'Não me identifico com o gênero que me deram. Isso é pecado?',
    catholic:
      'A Igreja Católica ensina que o sexo biológico é dado da criação e critica as teorias de gênero em documentos como Ele as criou homem e mulher, de 2019. Ao mesmo tempo, pede respeito a quem não se reconhece no gênero atribuído e condena a violência contra pessoas trans.',
    protestant:
      'O protestantismo diverge: denominações incluentes acolhem pessoas trans e ordenam líderes; conservadoras consideram a identidade de gênero diferente do sexo atribuído contrária à criação. Evangélicos moderados falam de acolhida e acompanhamento sem resposta pronta. Não há voz única, e o debate é recente.',
    orthodox:
      'A ortodoxia ainda debate pouco e ensina que o corpo e o sexo têm sentido teológico, contra a separação entre biologia e identidade. Vozes pastorais pedem acolhida e reprovam a humilhação. Não há documento ortodoxo unânime sobre o tema, e a disciplina varia entre jurisdições.',
    unanswered:
      'Nenhuma tradição apresenta dados que resolvam a experiência de desconforto com o próprio corpo, nem concorda sobre o que é dado biológico e o que é construção social. Aqui as tradições divergem, e é uma pergunta recente.',
    references: ['Gênesis 1:27', 'Ele as criou homem e mulher (2019)', 'Gálatas 3:28']
  },
  {
    id: 'aborto',
    themes: ['corpo', 'violencia'],
    question: 'O aborto é sempre pecado?',
    catholic:
      'A tradição católica condena o aborto provocado como morte de um inocente e ensina que a vida é sagrada desde a concepção. O Catecismo trata também do perdão a quem o pratica, com misericórdia. A Igreja reconhece que a mulher precisa ser acompanhada, não apenas julgada.',
    protestant:
      'O protestantismo diverge: a maioria evangélica condena o aborto e o define como vida desde a concepção; denominações protestantes históricas admitem exceções por estupro, risco de vida e anomalia fetal; correntes progressistas defendem a escolha da mulher. Não há voz única sobre o tema.',
    orthodox:
      'A ortodoxia ensina que o embrião é vida desde a concepção e condena o aborto, mas aplica a oikonomia e reconhece circunstâncias graves. A canonística prevê acolhida sem condenação eterna. A mulher é tratada como ferida, não como criminosa. O tom é de compaixão e de cuidado.',
    unanswered:
      'Nenhuma tradição resolve os casos-limite de risco de vida da mãe, nem concorda sobre o momento exato em que a vida começa no texto bíblico. Aqui as tradições divergem, e a pergunta é sobre pessoas reais.',
    references: ['Salmo 139:13-16', 'Jeremias 1:5', 'Catecismo da Igreja Católica, sobre o aborto']
  },
  {
    id: 'guerra',
    themes: ['violencia'],
    question: 'Um cristão pode matar em guerra?',
    catholic:
      'A Igreja aceita a guerra justa com condições estritas, desde Agostinho, e exige legítima defesa, proporcionalidade e proteção de civis. João Paulo II e Francisco criticaram a ideia na prática. O catecismo orienta a recusa de ordens que ferem a consciência, mesmo sob uniforme.',
    protestant:
      'Evangélicos vão do pacifismo ao militarismo: quacres e menonitas são pacifistas, luteranos e reformados tradicionais admitem guerras justas, e a mesma denominação tem capelães e objetores. Agostinho é referência comum. A maioria insiste que matar é sempre ferida moral, mesmo quando inevitável.',
    orthodox:
      'A ortodoxia trata a guerra justa como concessão ao mundo caído e impõe penitência a quem mata em defesa, régua que as igrejas russa e grega aplicam de modo diferente. Não existe guerra santa. Os mártires, que preferiram morrer a matar, permanecem a medida alta da tradição.',
    unanswered:
      'Nenhuma tradição ensina a decidir, no campo, se esta guerra é justa, nem como pesar vidas com números. Aqui as tradições divergem, e cada consciência fica com o peso da decisão.',
    references: ['Êxodo 20:13', 'Mateus 26:52', 'Agostinho, A Cidade de Deus XIX']
  },
  {
    id: 'escravidao-na-biblia',
    themes: ['violencia', 'escritura'],
    question: 'A Bíblia autoriza escravidão?',
    catholic:
      'A Bíblia pressupõe a escravidão e a regula, e a Igreja também demorou a condená-la. A Doutrina Social atual a considera intrinsecamente má e um atentado à dignidade humana. A leitura católica reconhece o texto como antiguidade, e a Igreja pediu perdão por sua própria parte histórica.',
    protestant:
      'O protestantismo também se dividiu: pregadores do sul dos Estados Unidos usaram a Bíblia para justificar a escravidão, enquanto abolicionistas, como os quacres e Wilberforce, usaram os mesmos textos. Não há como igualar posição protestante e abolicionismo sem reconhecer essa divisão histórica.',
    orthodox:
      'A ortodoxia conheceu escravidão em sociedades cristãs e desenvolveu crítica moral, com Gregório de Nissa condenando a posse de pessoas como orgulho. A Igreja nunca a tornou dogma. Vozes antigas a condenaram enquanto o costume permanecia, e a tensão nunca foi resolvida.',
    unanswered:
      'Nenhuma tradição explica por que Deus não aboliu a escravidão de uma vez, em vez de regulá-la, e essa pergunta permanece aberta ao texto. Aqui as tradições divergem sobre o grau de revelação.',
    references: ['Êxodo 21:2-6', 'Filemon 1:16', 'Gregório de Nissa, Homilias sobre o Eclesiastes']
  },
  {
    id: 'milagres-hoje',
    themes: ['oracao', 'duvida'],
    question: 'Deus ainda faz milagres?',
    catholic:
      'A Igreja reconhece milagres e exige investigação: a Congregação para as Causas dos Santos examina com médicos, e a maioria dos candidatos é descartada. Milagre não substitui tratamento. A Igreja distingue milagre de coincidência e insiste que a fé não depende do próximo sinal.',
    protestant:
      'O protestantismo cobre o espectro: cessacionistas ensinam que os milagres eram dos apóstolos e hoje a Palavra basta; pentecostais e carismáticos afirmam que curas e línguas continuam. A maioria evangélica ora por cura e admite que ela não acontece sempre. Discernimento é necessário.',
    orthodox:
      'A ortodoxia celebra milagres, relíquias e ícones, e pede que se teste o espírito. O Monte Athos e santos recentes são citados, e a Igreja exige humildade de quem diz que curou. O milagre é sinal, nunca espetáculo, e não se usa para provar a fé a quem duvida.',
    unanswered:
      'Nenhuma tradição explica por que alguns são curados e outros, igualmente orados, não, nem mede a taxa de resposta. Aqui as tradições divergem sobre o que se deve esperar hoje.',
    references: ['1 Coríntios 12:9-10', 'Tiago 5:14-15', 'João 20:29']
  },
  {
    id: 'oracao-sem-resposta',
    themes: ['oracao'],
    question: 'Rezo há anos e nada muda. Deus me ouve?',
    catholic:
      'A Igreja ensina que a oração nunca é perdida e distingue o pedido atendido da resposta diferente: o dom do Espírito, a conversão, o consolo. Teresa de Ávila falou de oração que parece seca. Muitos católicos leem o silêncio como purificação, não como recusa.',
    protestant:
      'O protestantismo insiste no não e no espera como respostas legítimas. Jesus orou no Getsêmani e recebeu, no texto, o silêncio e o anjo. A oração não é automação, dizem os reformados; ela é entrega. Há também a leitura pentecostal de que a oração persistente pode ser atendida.',
    orthodox:
      'A tradição ortodoxa chama o silêncio de linguagem de Deus: a oração seca e sem resposta é parte da ascese, e os padres falam de batalhas na oração. Não se proíbe pedir, mas a medida não é a resposta imediata. O hesicasta repete até não precisar de resposta.',
    unanswered:
      'Nenhuma tradição explica por que a oração de uns é respondida e a de outros, idêntica, não, nem quem pode dizer a diferença. Aqui as tradições divergem sobre o que a resposta significa.',
    references: ['Lucas 18:1-8', '2 Coríntios 12:8-9', 'Tiago 4:3']
  },
  {
    id: 'ferida-na-igreja',
    themes: ['igreja'],
    question: 'Fui machucado pela igreja. Como confiar de novo?',
    catholic:
      'Os abusos e o encobrimento são crimes, e a Igreja reconhece a ferida; o próprio papa pediu perdão, e há estruturas de denúncia, muitas delas ainda lentas. A instituição não é a fé. Quem foi ferido pode procurar comunidade, denunciar os fatos e buscar acompanhamento, sem obrigação de voltar.',
    protestant:
      'O protestantismo conhece tantos casos quanto, e muitas redes de igrejas criaram processos. A teologia protestante distingue a igreja visível da invisível e afirma que só Cristo é perfeito. Quem se afasta não perde a fé, e a comunidade saudável se reconstrói com gente real e limites claros.',
    orthodox:
      'A ortodoxia fala de cura da ferida que a igreja fez, e muitos santos foram feridos por clérigos e continuaram a orar. Não há obrigação de retorno imediato, e a tradição insiste que o cristianismo não é o mérito da instituição. Os abusos são condenados, e a denúncia é legítima.',
    unanswered:
      'Nenhuma tradição devolve a confiança a quem foi ferido, nem explica por que Deus permitiu que fosse em seu nome. Aqui as tradições divergem sobre quanto da igreja visível se pode abandonar.',
    references: ['Mateus 18:6', 'Salmo 55:12-14', '1 Coríntios 12:26']
  },
  {
    id: 'silencio-de-deus',
    themes: ['oracao', 'duvida'],
    question: 'Por que Deus não fala mais comigo?',
    catholic:
      'A tradição católica conhece a noite escura de João da Cruz e ensina que a ausência sentida não é ausência real. Deus fala pela Escritura, pelos sacramentos, pelos pobres e pela igreja. A oração contemplativa amadurece justamente quando não há consolação. Nada obriga a resolver o silêncio.',
    protestant:
      'O protestantismo fala da Palavra que basta e da fé que vive sem consolação. Lutero escreveu sobre a ocultação de Deus. A maioria ensina que Deus fala pela Escritura e pelos irmãos, e que o silêncio sentido não é sinal de abandono nem de pecado, embora alguns pregadores sugiram isso.',
    orthodox:
      'A ortodoxia chama o silêncio de purificação e ensina a não esperar voz, mas presença. A oração de Jesus é repetida no coração, e o silêncio é recebido como descanso. O conhecimento de Deus é apofático: quando se cala o sentido, resta a fé da Igreja.',
    unanswered:
      'Nenhuma tradição sabe por que algumas pessoas ouvem respostas identificáveis e outras não, nem dá uma medida para a noite escura. Aqui as tradições divergem sobre o que se deve esperar da oração.',
    references: ['1 Reis 19:12', 'Salmo 22:1', 'João da Cruz, Noite Escura']
  },
  {
    id: 'cremacao',
    themes: ['luto'],
    question: 'Posso cremar meu pai?',
    catholic:
      'A Igreja Católica permite a cremação desde 1963 e não a vê como obstáculo à ressurreição, desde que não expresse negação da fé no corpo ressuscitado. A preferência histórica pela sepultura permanece como sinal de esperança. As cinzas devem ser guardadas em lugar de culto. O rito fúnebre continua sendo celebrado.',
    protestant:
      'O protestantismo não tem regra única. A Reforma herdou a sepultura como testemunho da ressurreição, mas a maioria das denominações aceita a cremação como decisão prática e legítima. O que importa, dizem os pastores, é o corpo ter sido tratado com dignidade. Não há texto que a proíba.',
    orthodox:
      'A ortodoxia em geral prefere a sepultura e trata o corpo como templo do Espírito, mas várias jurisdições permitem a cremação quando a lei local a impõe. O rito e a oração pelos mortos não dependem do destino do corpo. Os bispos pedem que a escolha não negue a ressurreição.',
    unanswered:
      'Nenhuma tradição afirma que a cremação mude o destino de quem morreu, nem sabe como se dá a ressurreição do corpo. Aqui as tradições divergem sobre quanto a sepultura ainda é testemunho.',
    references: [
      '1 Coríntios 15:42-44',
      'Gênesis 3:19',
      'Catecismo da Igreja Católica, sobre a cremação'
    ]
  },
  {
    id: 'ceu',
    themes: ['luto'],
    question: 'Como é o céu? Vou reconhecer minha família?',
    catholic:
      'A Igreja Católica fala do céu como comunhão de amor diante de Deus, não como lugar num mapa. O Catecismo descreve visão de Deus e convivência com Cristo e com os santos. As imagens de banquete e de jardim são lidas como símbolos, porque o olho não viu o que está preparado. O encontro com quem amamos é esperado, sem certeza do como.',
    protestant:
      'O protestantismo insiste que o céu é estar com Cristo, e que isso basta, como Paulo escreve aos Filipenses. As descrições do Apocalipse são lidas como símbolos de uma realidade maior. A maioria ensina reencontro com os salvos, sem definir parentesco ou memória. A alegria vem da presença, não dos detalhes.',
    orthodox:
      'A ortodoxia fala do céu como participação na luz de Deus, a theosis, mais que como endereço. A liturgia antecipa essa comunhão, e os ícones mostram a assembleia dos santos. Não se define se haverá memória individual do parentesco. O essencial é que a pessoa não se perde, e sim se encontra em Deus.',
    unanswered:
      'Nenhuma tradição sabe se reconheceremos uns aos outros, nem como a memória convive com a alegria plena. As imagens do texto são símbolos, e o resto permanece aberto. Aqui as tradições divergem sobre quanto se pode afirmar do estado final.',
    references: ['1 Coríntios 2:9', 'Apocalipse 21:3-4', 'Filipenses 1:23']
  },
  {
    id: 'juizo',
    themes: ['luto'],
    question: 'O que acontece quando eu morrer? Vou ser julgado?',
    catholic:
      'A Igreja Católica ensina um juízo particular logo após a morte e um juízo final no fim da história, quando tudo for revelado. O critério é o amor concreto: Mateus 25 fala de alimentar, visitar e acolher. Não se trata de contabilidade de erros, e sim de encontro com a verdade da própria vida. A misericórdia é oferecida até o fim.',
    protestant:
      'No protestantismo, o juízo é real e sério, mas quem é justificado em Cristo não entra em condenação, como insiste Romanos 8. O juízo final revela e restaura, e as obras testemunham a fé sem comprá-la. As denominações divergem sobre milênio e detalhes. A certeza pregada é a graça, não o medo.',
    orthodox:
      'A ortodoxia fala de juízo como revelação, não como tribunal de cálculos: o mesmo amor de Deus é luz para uns e acusação para outros. A liturgia pede uma morte cristã, sem dor e sem vergonha. Não há data nem mapa dos tempos finais. A esperança é a misericórdia.',
    unanswered:
      'Nenhuma tradição sabe como o tempo da morte se liga ao juízo final, nem como a liberdade amadurecida na terra é julgada. Os textos usam imagens de tribunal que não descrevem um processo jurídico real. Aqui as tradições divergem sobre o que o juízo revela.',
    references: ['Mateus 25:31-46', 'Romanos 8:1', 'Hebreus 9:27']
  },
  {
    id: 'ressurreicao-do-corpo',
    themes: ['luto'],
    question: 'Meu corpo volta? A doença volta com ele?',
    catholic:
      'A fé católica na ressurreição da carne está no Credo e não significa o retorno do corpo doente e mortal: Paulo fala de corpo espiritual, transformado. O que ressuscita é a pessoa inteira, na sua identidade, sem a corrupção da morte. A Igreja enterra os mortos na esperança, e a liturgia chama a morte de passagem.',
    protestant:
      'O protestantismo confessa a ressurreição corporal e a entende como transformação, não como reanimação. O corpo semeado em corrupção ressuscita em incorruptibilidade, diz 1 Coríntios 15. As denominações variam em detalhes, mas todas negam que a vida final seja só alma solta. A esperança é de vida plena, com identidade preservada.',
    orthodox:
      'A ortodoxia chama a morte de dormição e espera a ressurreição do corpo como vitória sobre a corrupção. Os corpos dos santos são venerados justamente por essa esperança. Não se define como será o corpo ressuscitado, apenas que será o mesmo e transformado. A criação inteira participa dessa renovação.',
    unanswered:
      'Nenhuma tradição explica o que acontece com o corpo decomposto, nem com a memória da doença e do sofrimento. O como da ressurreição permanece mistério, e o texto não o descreve. Aqui as tradições divergem sobre a continuidade física.',
    references: ['1 Coríntios 15:42-49', 'Romanos 8:23', 'Credo Niceno-Constantinopolitano']
  },
  {
    id: 'filho-que-morreu',
    themes: ['luto'],
    question: 'Enterrei meu filho pequeno. Ele está com Deus?',
    catholic:
      'A Igreja Católica abandonou o limbo como doutrina segura: o Catecismo confia as crianças não batizadas à misericórdia de Deus, e o funeral infantil é celebrado com esperança. Nada obriga a afirmar a condenação de uma criança. Os pais são acompanhados, não julgados. O silêncio de Deus doeu em muitos pais, e a Igreja não o explica.',
    protestant:
      'O protestantismo confia na bondade de Deus e cita Davi, que espera reencontrar o filho morto em 2 Samuel 12. A maioria das denominações não afirma a perdição de crianças que morreram antes da fé consciente. Batistas e reformados divergem sobre o batismo, não sobre o amor de Deus. Os pais são consolados, não acusados.',
    orthodox:
      'A ortodoxia ora pelos bebês mortos sem batismo e não os declara perdidos, confiando-os à misericórdia. O funeral infantil é celebrado com esperança, e a criança é entregue a Deus. Não há dogma sobre o destino de quem não teve escolha. O luto dos pais é acolhido pela comunidade, sem culpa.',
    unanswered:
      'Nenhuma tradição sabe dizer o que a criança vive agora, nem por que Deus permitiu a morte. Todas recusam transformar esse luto em culpa dos pais. Aqui as tradições divergem sobre a necessidade do batismo para a salvação.',
    references: [
      '2 Samuel 12:23',
      'Marcos 10:14',
      'Catecismo da Igreja Católica, sobre as crianças mortas sem batismo'
    ]
  },
  {
    id: 'igreja-verdadeira',
    themes: ['igreja', 'escritura'],
    question: 'Qual igreja é a certa?',
    catholic:
      'A Igreja Católica se entende como a Igreja de Cristo, que subsiste nela, e reconhece elementos verdadeiros nas outras comunidades. O Concílio Vaticano II fala de graça e de verdade fora das fronteiras visíveis. A Igreja não declara perdidos os que estão fora. A pergunta honesta não é qual instituição ganha, e sim onde a pessoa encontra Cristo.',
    protestant:
      'O protestantismo nasceu justamente discutindo isso, e a resposta clássica é que a igreja verdadeira se reconhece pela pregação fiel e pelos sacramentos, não por uma instituição única. As denominações discordam sobre os limites. A maioria concorda que nenhuma igreja visível é pura e que Cristo é o critério.',
    orthodox:
      'A ortodoxia se entende como a Igreja una, santa e apostólica, que guarda a fé dos concílios, e reconhece mistérios e graça fora de si sem julgar pessoas. A unidade é dom e tarefa, não propriedade. Nenhuma jurisdição se diz sem falhas. O critério é a fidelidade à tradição recebida.',
    unanswered:
      'Nenhuma tradição prova a própria exclusividade de um modo aceito pelas outras, e todas apelam a uma história que as outras leem de outro jeito. Aqui as tradições divergem, e a disputa não se resolve com um versículo.',
    references: ['Mateus 16:18', 'João 17:21', 'Confissão de Augsburgo, art. VII']
  },
  {
    id: 'biblia-alterada',
    themes: ['escritura'],
    question: 'A Bíblia que eu leio foi alterada pelo caminho?',
    catholic:
      'A Igreja Católica não nega a história do texto: reconhece cópias, variantes e traduções, e por isso mantém estudos críticos e a Vulgata revisada. A inspiração é do texto, e a Igreja confia na transmissão. As diferenças entre manuscritos são conhecidas e não atingem o essencial da fé. A tradução precisa ser fiel, não secreta.',
    protestant:
      'O protestantismo investiu na crítica textual desde a Reforma, com Erasmo e depois com milhares de manuscritos comparados. As variantes existem e são registradas nas edições, sem alterar as doutrinas centrais. A sola scriptura não exige um texto mágico, e sim confiável. A maioria admite que nenhum original sobreviveu.',
    orthodox:
      'A ortodoxia guarda a Septuaginta e os Padres como leitura viva e não trata a crítica textual como inimiga. Reconhece variantes e traduções, e por isso a liturgia repete os mesmos textos há séculos. A Escritura é lida na Igreja. O que se promete é fidelidade, não uma cópia sem história.',
    unanswered:
      'Nenhuma tradição tem o autógrafo original, nem como provar qual variante é a mais antiga em cada caso. As decisões de tradução continuam sendo interpretação. Aqui as tradições divergem sobre quais livros contam como Escritura.',
    references: ['2 Timóteo 3:16', 'Deuteronômio 4:2', 'Concílio de Trento, sobre a Vulgata']
  },
  {
    id: 'biblia-interpretacao',
    themes: ['escritura'],
    question: 'Cada um lê a Bíblia como quer?',
    catholic:
      'A Igreja Católica insiste que a Escritura se lê na comunidade e na Tradição, não no gosto pessoal. O Catecismo pede atenção ao gênero literário, ao contexto e à unidade de toda a Bíblia. A interpretação privada existe, mas não é norma. O sensus fidei do povo de Deus pesa na leitura.',
    protestant:
      'O protestantismo afirma o sacerdócio de todos os crentes e o direito de ler, com meios: oração, contexto, comparação de passagens e comunidade. Lutero traduziu para o povo justamente por isso. A interpretação individual não significa arbitrariedade, e as confissões funcionam como limite. Há divergência real entre leituras.',
    orthodox:
      'A ortodoxia lê a Escritura dentro da liturgia e dos Padres e desconfia da leitura solitária como regra. O mesmo texto é lido com os olhos da Igreja, e a oração precede o entendimento. Não há um manual único de interpretação. O critério é a fé recebida, não a novidade.',
    unanswered:
      'Nenhuma tradição oferece um método que encerre a discussão entre leitores sinceros, e todos os textos têm passagens disputadas. O limite entre leitura fiel e invenção não é medível. Aqui as tradições divergem sobre quem decide.',
    references: ['2 Pedro 1:20-21', 'Atos 8:30-31', 'Dei Verbum §12']
  },
  {
    id: 'imagens',
    themes: ['igreja'],
    question: 'Por que tem imagem na igreja se a Bíblia proíbe?',
    catholic:
      'A Igreja Católica distingue ídolo de imagem: o ídolo é adorado como divindade, a imagem é venerada como sinal, e a adoração é só de Deus. O Segundo Concílio de Niceia defendeu as imagens contra os iconoclastas. A cruz e os santos apontam para Cristo, não o substituem. O risco de superstição é reconhecido e corrigido.',
    protestant:
      'O protestantismo leu o segundo mandamento como proibição de imagens no culto, e muitas igrejas ficaram sem estátuas e quadros. A Reforma temia que a imagem capturasse a confiança devida a Deus. Luteranos mantêm imagens como ensino; reformados as restringem. A diferença é sobre culto, não sobre arte.',
    orthodox:
      'A ortodoxia venera ícones e proíbe a adoração deles, distinção definida em Niceia II e celebrada na Festa da Ortodoxia. O ícone é janela, não ídolo, e a veneração passa ao protótipo. A Encarnação é o argumento: o invisível se fez visível. O ícone é liturgia, não decoração.',
    unanswered:
      'Nenhuma tradição define onde termina a veneração e começa a superstição no coração de quem reza diante de uma imagem. O texto do Êxodo e o de Niceia continuam em tensão. Aqui as tradições divergem sobre o alcance do mandamento.',
    references: ['Êxodo 20:4-5', 'Êxodo 25:18-22', 'Segundo Concílio de Niceia (787)']
  },
  {
    id: 'confissao',
    themes: ['igreja', 'escritura'],
    question: 'Preciso confessar a um padre para Deus me perdoar?',
    catholic:
      'A Igreja Católica ensina que Deus perdoa e que a confissão sacramental é o modo ordinário desse perdão, com absolvição do ministro. O Catecismo pede contrição, confissão e reparação. O sigilo é absoluto. Quem não pode ir a um padre não está proibido de pedir perdão a Deus diretamente.',
    protestant:
      'O protestantismo afirma que só Deus perdoa e que a confissão é feita a ele, sem intermediário obrigatório. Tiago 5 recomenda confessar uns aos outros, e muitas igrejas mantêm a confissão privada como conselho. A absolvição é anunciada, não produzida pelo ministro. O perdão não depende de uma lista completa de pecados.',
    orthodox:
      'A ortodoxia mantém a confissão diante do padre como testemunha e médico, não como juiz. O fiel se ajoelha diante do ícone, e a absolvição é dada em nome de Cristo. A direção espiritual acompanha o esforço, não só a culpa. O sigilo também é absoluto.',
    unanswered:
      'Nenhuma tradição explica por que a mediação humana ajuda uns e bloqueia outros, nem como se mede o arrependimento verdadeiro. O texto não fixa uma forma única. Aqui as tradições divergem sobre a necessidade do ministro.',
    references: ['João 20:22-23', 'Tiago 5:16', '1 João 1:9']
  },
  {
    id: 'eucaristia',
    themes: ['igreja'],
    question: 'O pão e o vinho são mesmo o corpo de Cristo?',
    catholic:
      'A Igreja Católica ensina a transubstanciação: as aparências permanecem, e a realidade do pão e do vinho se torna Cristo. O Concílio de Trento formulou essa doutrina contra leituras apenas simbólicas. A presença é chamada real, não metafórica. A comunhão exige discernimento e não é prêmio de perfeitos.',
    protestant:
      'O protestantismo diverge aqui abertamente. Luteranos ensinam a presença real no pão e no vinho, sem transubstanciação; reformados falam de presença espiritual recebida pela fé; batistas e outros leem a ceia como memorial. Todos recusam transformá-la em espetáculo. A unidade não foi alcançada.',
    orthodox:
      'A ortodoxia chama a eucaristia de mistério e afirma a mudança dos dons sem usar a fórmula escolástica católica. A liturgia de João Crisóstomo invoca o Espírito sobre o pão e o vinho. O fiel comunga como remédio, não como recompensa. Não se define o como.',
    unanswered:
      'Nenhuma tradição explica o mecanismo da presença, e a linguagem do mistério é o limite comum. Também não há acordo sobre quem pode comungar. Aqui as tradições divergem até sobre o que a ceia é.',
    references: ['1 Coríntios 11:23-29', 'João 6:53-56', 'Concílio de Trento, sessão XIII']
  },
  {
    id: 'batismo-infantil',
    themes: ['igreja', 'relacoes'],
    question: 'Batizar meu bebê vale alguma coisa?',
    catholic:
      'A Igreja Católica batiza crianças desde a antiguidade, apoiada na prática da casa inteira batizada nos Atos e na leitura de que o batismo é dom antes de ser resposta. Os pais assumem a educação na fé. O rito não salva por magia, e a Igreja pede compromisso real da família.',
    protestant:
      'O protestantismo se divide: luteranos, reformados e anglicanos batizam crianças como sinal da aliança; batistas e pentecostais batizam só quem crê e confessa, e por isso dedicam os filhos. Os dois lados citam a mesma Escritura. Nenhum afirma que a criança não batizada esteja perdida.',
    orthodox:
      'A ortodoxia batiza crianças por imersão, logo seguidas de crisma e comunhão, e vê no batismo a entrada na vida nova, não um diploma de maturidade. Os padrinhos respondem pela criança. A prática é antiga e não é tratada como garantia automática. A fé da família é chamada a crescer.',
    unanswered:
      'Nenhuma tradição prova que o rito produza o que significa, nem que a falta dele feche o céu a uma criança. A idade da razão não resolve a questão. Aqui as tradições divergem sobre quem é o sujeito do batismo.',
    references: ['Atos 16:33', 'Marcos 10:14', 'Colossenses 2:11-12']
  },
  {
    id: 'linguas',
    themes: ['oracao'],
    question: 'Preciso falar em línguas para provar que tenho o Espírito?',
    catholic:
      'O catolicismo reconhece carismas, inclusive línguas, na Renovação Carismática, mas não os torna sinal obrigatório do Espírito. Paulo já advertia que nem todos falam em línguas, em 1 Coríntios 12. O fruto do Espírito é o critério, e ele é moral, não espetacular. Ninguém é menos cristão por não falar.',
    protestant:
      'Aqui o protestantismo diverge: pentecostais e neopentecostais tratam o falar em línguas como evidência inicial do batismo no Espírito; cessacionistas ensinam que o dom cessou; a maioria evangélica ora sem exigir sinal. Paulo é citado pelos dois lados. A salvação não é condicionada a um dom.',
    orthodox:
      'A ortodoxia conhece o dom das línguas nos santos e nos relatos missionários, mas não o coloca como prova de fé. O critério é a humildade e a obediência, não o fenômeno. O risco de engano espiritual é levado a sério pelos padres. Ninguém é medido pelo carisma.',
    unanswered:
      'Nenhuma tradição sabe por que o dom aparece em alguns e não em outros, nem como distinguir autenticidade de imitação no caso concreto. O texto não dá critério verificável. Aqui as tradições divergem sobre a continuidade dos carismas.',
    references: ['1 Coríntios 12:29-30', 'Atos 2:4', 'Gálatas 5:22-23']
  },
  {
    id: 'dizimo',
    themes: ['dinheiro', 'igreja'],
    question: 'Dez por cento é obrigação para o cristão?',
    catholic:
      'A Igreja Católica não impõe o dízimo do Antigo Testamento como lei, e sim pede sustento da igreja e partilha com os pobres, segundo a consciência. O Catecismo fala do dever de socorrer os necessitados. A generosidade é medida pelo amor, não por percentual fixo. Abusos na cobrança já foram denunciados.',
    protestant:
      'O protestantismo diverge: igrejas históricas tratam o dízimo como costume da aliança, muitas evangélicas o ensinam como princípio obrigatório, e outras leem 2 Coríntios 9 como generosidade livre. As promessas de prosperidade em troca de oferta são criticadas por boa parte dos pastores. Não há consenso.',
    orthodox:
      'A ortodoxia não cobra percentual fixo e insiste na esmola como liturgia e no sustento do clero por livre oferta. João Crisóstomo pregava que o supérfluo pertence ao pobre. A medida é a necessidade do outro, não a contabilidade. O dízimo antigo é lido como pedagogia.',
    unanswered:
      'Nenhuma tradição sabe qual percentual Deus pede de cada renda, nem como separar oferta voluntária de pressão. O texto antigo é agrícola, e o Novo Testamento não fixa número. Aqui as tradições divergem sobre o que continua valendo.',
    references: ['Malaquias 3:10', '2 Coríntios 9:7', 'Levítico 27:30']
  },
  {
    id: 'contracepcao',
    themes: ['corpo', 'relacoes'],
    question: 'Posso usar anticoncepcional?',
    catholic:
      'A Igreja Católica ensina que todo ato conjugal deve permanecer aberto à vida e por isso recusa métodos artificiais, admitindo os naturais. A Humanae Vitae formulou essa posição em 1968, e muitos teólogos discordaram publicamente. O confessionário acompanha o casal concreto. A Igreja não trata quem usa como excluído.',
    protestant:
      'O protestantismo em geral aceita a contracepção como decisão responsável do casal, e as grandes denominações históricas a aprovaram no século XX. A discussão se desloca para o planejamento familiar e a consciência. Grupos conservadores ainda restringem. Nenhuma denominação importante a proíbe.',
    orthodox:
      'A ortodoxia não tem proibição dogmática geral: permite métodos não abortivos com direção espiritual, lendo o casamento como caminho aberto à vida. A oikonomia pesa a situação do casal. Alguns padres são mais rigorosos e outros mais flexíveis. A regra não é uniforme.',
    unanswered:
      'Nenhuma tradição resolve o conflito entre a consciência do casal e a norma da igreja, nem define o que é método natural em cada corpo. Os dados científicos entram, e a doutrina não os substitui. Aqui as tradições divergem.',
    references: ['Gênesis 1:28', 'Humanae Vitae (1968)', '1 Coríntios 7:5']
  },
  {
    id: 'trabalho-demais',
    themes: ['dinheiro'],
    question: 'Trabalhar demais é pecado?',
    catholic:
      'A Igreja Católica valoriza o trabalho e critica o excesso que destrói a pessoa: a Doutrina Social fala do descanso como direito e do trabalho como meio, não como fim. João Paulo II escreveu sobre o trabalho humano sem divinizá-lo. O descanso dominical protege o culto e a família. Os dois precisam ser defendidos.',
    protestant:
      'O protestantismo herdou a ética do trabalho e o risco de transformá-la em medida da alma. Lutero via a vocação no ofício comum, e não no sucesso. Pastores hoje alertam contra a produtividade como ídolo. A maioria ensina que o trabalho não salva nem justifica. O descanso é confiança, não preguiça.',
    orthodox:
      'A ortodoxia desconfia da agitação e chama o excesso de trabalho de paixão, não de virtude. O domingo é liturgia, e o jejum e a oração limitam a produção. Os padres falam de medida e de silêncio. O trabalho é ascese quando serve, e escravidão quando domina.',
    unanswered:
      'Nenhuma tradição define quantas horas é demais para cada pessoa, nem como sustentar a família sem se perder no esforço. A fronteira é do discernimento, não do texto. Aqui as tradições divergem sobre o valor do êxito.',
    references: ['Êxodo 20:9-10', 'Eclesiastes 2:24', 'Laborem Exercens (1981)']
  },
  {
    id: 'burnout',
    themes: ['dor', 'dinheiro'],
    question: 'Estou esgotado e não consigo nem rezar. Deus cobra de mim?',
    catholic:
      'A Igreja Católica reconhece o esgotamento como condição humana e não como falta de fé. O Catecismo fala do cuidado com a saúde e do descanso. Elias foi alimentado por um anjo antes de continuar, em 1 Reis 19. A oração pode ser curta, e o repouso faz parte do dever.',
    protestant:
      'O protestantismo conhece o esgotamento e o distingue de preguiça: o corpo tem limites, e a graça não é salário de desempenho. Bonhoeffer escreveu sobre descansar em Deus. Pastores advertem contra a culpa que a produtividade religiosa produz. Quem não consegue rezar pode apenas dormir, dizem muitos.',
    orthodox:
      'A ortodoxia recomenda medida e chama o excesso de acedia ou de orgulho, não de santidade. Os padres espirituais reduzem a regra de oração de quem está exausto. O corpo é templo e não pode ser queimado em oferta. O repouso é ascese, não desistência.',
    unanswered:
      'Nenhuma tradição sabe onde termina a exaustão normal e começa a doença, e nenhuma substitui avaliação médica. Também não explicam por que Deus parece cobrar o que a pessoa não pode dar. Aqui as tradições divergem sobre o dever de orar.',
    references: ['1 Reis 19:5-7', 'Salmo 127:2', 'Marcos 6:31']
  },
  {
    id: 'recaida',
    themes: ['dor', 'corpo'],
    question: 'Depois de anos limpo, bebi de novo. Perdi tudo?',
    catholic:
      'A Igreja Católica trata a recaída como parte possível da doença e não como sentença: o sacramento da reconciliação está aberto, e o Catecismo pede paciência com quem cai. Não há número de quedas que encerre a misericórdia. O tratamento continua, e a vergonha não é método pastoral.',
    protestant:
      'O protestantismo insiste que a graça de Deus não depende de desempenho e cita o perdão de setenta vezes sete. Os grupos de doze passos, nascidos em ambiente cristão, tratam a recaída como dado clínico a examinar, sem moralismo. A queda não anula a aliança para a maioria dos pastores. Recomeçar é normal.',
    orthodox:
      'A ortodoxia fala de luta e de queda como experiência dos padres no deserto: João Cassiano descreve o combate que recomeça todos os dias. A recaída não é o fim, e a humildade vale mais que o desempenho. O pai espiritual acompanha o retorno sem humilhar. Não há contagem de quedas.',
    unanswered:
      'Nenhuma tradição cura o vício nem sabe por que a recaída acontece com uns e não com outros. Também não há consenso sobre quando a queda é doença e quando é escolha. Aqui as tradições divergem sobre a disciplina a aplicar.',
    references: ['Provérbios 24:16', 'Mateus 18:21-22', 'João Cassiano, Conferências']
  },
  {
    id: 'culpa',
    themes: ['dor', 'oracao'],
    question: 'Não consigo me perdoar. Deus já me perdoou?',
    catholic:
      'A Igreja Católica distingue o perdão de Deus, oferecido no sacramento, da ferida psicológica que continua doendo. O Catecismo insiste na contrição e na reparação, sem exigir que a pessoa se sinta bem imediatamente. Escrúpulos e culpa doentia têm acompanhamento próprio. A absolvição não depende do sentimento.',
    protestant:
      'O protestantismo insiste que a justificação é obra de Deus, não de um sentimento: quem é perdoado não precisa produzir a própria paz. Lutero sofreu com escrúpulos e escreveu sobre a certeza da fé contra a introspecção. A maioria recomenda acompanhamento quando a culpa adoece. O perdão é promessa, não desempenho.',
    orthodox:
      'A ortodoxia chama a culpa obsessiva de tentação e recomenda direção espiritual e humildade, não autoflagelação. Os padres distinguem compunção, que cura, de desespero, que paralisa. A confissão devolve a paz, e o penitente é tratado como filho. A medida não é o remorso, é o retorno.',
    unanswered:
      'Nenhuma tradição explica por que a culpa persiste depois do perdão, nem como distinguir arrependimento de doença. Também não há prazo para o alívio. Aqui as tradições divergem sobre o papel da reparação.',
    references: ['Salmo 103:12', 'Romanos 8:1', '1 João 3:20']
  },
  {
    id: 'perdao-ao-pai',
    themes: ['relacoes', 'dor'],
    question: 'Meu pai me feriu a vida toda. Preciso perdoar?',
    catholic:
      'A Igreja Católica prega o perdão como caminho de libertação, mas distingue perdoar de reconciliar e de confiar. Perdoar não apaga o dano nem exige convivência, e a denúncia de abuso é legítima. O perdão pode levar anos e ser acompanhado. Ninguém é obrigado a fingir que não houve.',
    protestant:
      'O protestantismo ensina o perdão recebido de Deus como fonte do perdão oferecido, sem mérito e sem barganha. Bonhoeffer chamou de graça barata o perdão que ignora o dano. A maioria reconhece limites e distância como decisões sábias. O perdão não é sinônimo de volta ao convívio.',
    orthodox:
      'A ortodoxia coloca o perdão no centro da liturgia e o entende como libertação do próprio ofendido, não como absolvição do ofensor. Os padres aconselham tempo e direção espiritual, sem exigir retorno imediato. O ofensor não é declarado inocente. O perdão pode conviver com a distância.',
    unanswered:
      'Nenhuma tradição define se o perdão pode ser exigido de quem ainda não conseguiu, nem como medir o perdão verdadeiro. O dano sofrido na infância não tem prazo. Aqui as tradições divergem sobre o momento e a forma.',
    references: ['Efésios 4:31-32', 'Mateus 18:21-22', 'Romanos 12:19']
  },
  {
    id: 'abuso-espiritual',
    themes: ['igreja', 'violencia'],
    question: 'Meu líder usava Deus para me controlar. Isso é normal?',
    catholic:
      'A Igreja Católica reconhece o abuso espiritual como abuso de poder e de consciência, e documentos recentes o tratam como crime, não como excesso de zelo. Direção espiritual não pode substituir a vontade da pessoa. A denúncia é legítima, e o sigilo não protege o abusador. A autoridade é serviço, não domínio.',
    protestant:
      'O protestantismo também conhece o problema: pastores que falam em nome de Deus para obter obediência são criticados por teólogos e por redes de igrejas. A tradição afirma o sacerdócio de todos os crentes, o que limita o poder clerical. Limites e prestação de contas são vistos como proteção. Não é normal, dizem os pastores.',
    orthodox:
      'A ortodoxia chama o abuso de poder de negação da liberdade em Cristo, e os padres advertem contra o diretor espiritual que domina. O pai espiritual verdadeiro não manda, aconselha. A denúncia é legítima, e o retorno não é obrigatório. A obediência pedida não é obediência cega.',
    unanswered:
      'Nenhuma tradição devolve a confiança a quem foi manipulado em nome de Deus, nem explica por que ele permitiu. Como distinguir direção de controle, no caso concreto, não é medível. Aqui as tradições divergem sobre a obediência devida.',
    references: ['1 Pedro 5:2-3', 'Mateus 20:25-26', 'Marcos 10:42-45']
  },
  {
    id: 'depressao',
    themes: ['corpo', 'dor'],
    question: 'Estou deprimido. É falta de fé?',
    catholic:
      'A Igreja Católica trata a depressão como doença que exige tratamento, e não como castigo ou falta de fé. Santos como João da Cruz descreveram noites longas, mas a Igreja distingue a noite espiritual da doença clínica. O Catecismo pede cuidado com os doentes. Remédio não é falta de confiança.',
    protestant:
      'O protestantismo historicamente confundiu melancolia com pecado, e hoje muitos pastores reconhecem o erro. Spurgeon falou publicamente da própria depressão. A maioria ensina que a graça não substitui médico e que a doença não é medida da alma. Ninguém é menos cristão por tomar remédio.',
    orthodox:
      'A ortodoxia distingue a acedia, tentação ascética, da doença depressiva, e pede discernimento ao pai espiritual. Os padres não tratam tristeza clínica como falta de fé. O corpo doente pede médico, e os santos também adoeceram. A oração acompanha o tratamento, não o substitui.',
    unanswered:
      'Nenhuma tradição explica por que Deus permite a depressão, nem onde termina a tristeza espiritual e começa a doença. O diagnóstico é clínico, não doutrinal. Aqui as tradições divergem sobre o peso da vida interior.',
    references: ['Salmo 42:5-6', '1 Reis 19:4', '2 Coríntios 1:8-9']
  },
  {
    id: 'ansiedade',
    themes: ['dor', 'oracao'],
    question: 'Tenho crises de ansiedade. Onde está Deus no meio disso?',
    catholic:
      'A Igreja Católica não trata a ansiedade como pecado nem como falta de confiança: reconhece a dimensão clínica e pede cuidado com a saúde mental. Pedro escreve para lançar sobre Deus a ansiedade, em 1 Pedro 5. A oração pode acalmar, e o tratamento também é caminho. Os dois não competem.',
    protestant:
      'O protestantismo cita Filipenses 4, que fala de oração e paz, mas evita transformar o versículo em cobrança. Pastores advertem que mandar alguém descansar no Senhor não substitui terapia. A fé convive com a ansiedade, e a fraqueza não anula a pertença. A graça não é ansiolítico.',
    orthodox:
      'A ortodoxia recomenda a oração breve e repetida, como o nome de Jesus, junto com acompanhamento, sem prometer que a ansiedade desaparece. Os padres conheciam o pavor e o descreveram. O corpo e a respiração têm lugar na ascese. Não há virtude em evitar tratamento.',
    unanswered:
      'Nenhuma tradição sabe por que a ansiedade visita uns e não outros, nem elimina a crise com uma promessa. O texto bíblico também não descreve o transtorno como o conhecemos hoje. Aqui as tradições divergem sobre o que se pode esperar da oração.',
    references: ['Filipenses 4:6-7', 'Mateus 6:34', '2 Coríntios 12:9']
  },
  {
    id: 'celibato',
    themes: ['relacoes', 'corpo'],
    question: 'E se eu nunca casar? Vou ficar incompleto?',
    catholic:
      'A Igreja Católica ensina que o celibato é dom e não defeito, e que a virgindade consagrada é caminho de plenitude. O casamento não é obrigação de todos. Ao mesmo tempo, a Igreja reconhece a solidão de quem deseja casar e não encontra. O valor da pessoa não depende do estado civil.',
    protestant:
      'O protestantismo valoriza o casamento sem torná-lo obrigatório: Paulo recomenda o celibato a quem tem dom, em 1 Coríntios 7. As denominações variam na cultura, e a pressão para casar é criticada por pastores. A vida solteira é vocação possível, não fracasso. A comunidade deveria ser família.',
    orthodox:
      'A ortodoxia honra o monasticismo e o casamento como dois caminhos e não mede a pessoa pelo estado civil. Quem não casa não é menos membro do corpo. Os padres advertem contra transformar o casamento em exigência cultural. A solidão imposta é sofrimento, não chamado.',
    unanswered:
      'Nenhuma tradição explica por que uns encontram par e outros não, nem responde à solidão com uma doutrina. Também não há consenso sobre como a igreja deveria acolher quem não casa. Aqui as tradições divergem sobre o valor relativo dos dois caminhos.',
    references: ['1 Coríntios 7:7-9', 'Mateus 19:12', 'Isaías 56:4-5']
  },
  {
    id: 'casamento-misto',
    themes: ['relacoes', 'igreja'],
    question: 'Meu marido não crê. Isso condena o casamento?',
    catholic:
      'A Igreja Católica tem normas sobre casamento misto, e o Código pede licença e compromisso dos cônjuges católicos. Mas Paulo escreve aos Coríntios que o cônjuge que crê não deve abandonar o que não crê. A Igreja não manda separar. O diálogo e o respeito são a regra.',
    protestant:
      'O protestantismo diverge: algumas igrejas desaconselham fortemente o casamento com quem não compartilha a fé, outras acolhem o casal misto e trabalham o diálogo. Paulo em 1 Coríntios 7 é lido como abertura, não como sentença. O amor e a paciência são o caminho comum. Não há regra uniforme.',
    orthodox:
      'A ortodoxia disciplina o casamento com quem não é ortodoxo, exigindo em regra batismo do cônjuge ou economia com compromisso, e não manda dissolver uniões existentes. O cônjuge não ortodoxo é tratado com respeito. A diferença de fé é peso, não fim.',
    unanswered:
      'Nenhuma tradição sabe como a diferença de fé afeta filhos, prática e vida em comum, nem se a conversão do outro virá. Nenhuma aprova o abandono por diferença de crença. Aqui as tradições divergem sobre o que a igreja deve exigir antes.',
    references: ['1 Coríntios 7:12-16', '2 Coríntios 6:14', '1 Pedro 3:1-2']
  },
  {
    id: 'criar-filho-na-fe',
    themes: ['relacoes', 'igreja'],
    question: 'Como crio meu filho na fé sem impor?',
    catholic:
      'A Igreja Católica fala da família como primeira escola da fé e insiste que a educação religiosa é dever dos pais, mas ensina também que a fé não pode ser imposta: o Catecismo trata a liberdade religiosa como direito. A criança deve conhecer, e depois escolher. O testemunho vale mais que o discurso.',
    protestant:
      'O protestantismo costuma insistir na instrução bíblica em casa e na igreja, citando Provérbios, e ao mesmo tempo lembra que a fé é resposta pessoal, não herança automática. Pastores advertem contra o moralismo que afasta. Cada denominação tem prática própria. O exemplo pesa mais que a regra.',
    orthodox:
      'A ortodoxia chama a família de igreja doméstica e inclui as crianças na liturgia desde cedo, sem as expulsar do espaço sagrado. A fé é transmitida pelo rito, pela oração e pelo testemunho. A imposição é criticada pelos padres. O adolescente que se afasta é esperado, não expulso.',
    unanswered:
      'Nenhuma tradição garante que um filho criado na fé permaneça nela, nem define o ponto em que a educação virou pressão. A liberdade do filho não se controla. Aqui as tradições divergem sobre o papel da disciplina.',
    references: ['Deuteronômio 6:6-7', 'Provérbios 22:6', 'Efésios 6:4']
  },
  {
    id: 'tatuagem',
    themes: ['corpo', 'escritura'],
    question: 'Tatuagem é pecado?',
    catholic:
      'A Igreja Católica não proíbe tatuagem, e sim o que fere a dignidade e a saúde. A passagem do Levítico sobre marcas no corpo é lida no contexto das práticas rituais dos povos vizinhos. O Catecismo pede respeito ao corpo. A decisão fica com a consciência e com o contexto cultural.',
    protestant:
      'O protestantismo diverge: igrejas mais rigorosas citam Levítico 19 e pedem que o corpo não seja marcado; a maioria evangélica hoje não trata a tatuagem como pecado e a vê como decoração ou testemunho. O argumento de 1 Coríntios sobre o corpo é usado pelos dois lados. Não há regra comum.',
    orthodox:
      'A ortodoxia não tem proibição específica e trata a tatuagem como questão de costume e de consciência, atenta ao excesso e à vaidade. Os padres costumam recomendar moderação, não condenação. O corpo é templo, e isso pesa na decisão. Não há norma litúrgica sobre o tema.',
    unanswered:
      'Nenhuma tradição explica por que a lei de Levítico vale para uns preceitos e não para outros, nem como separar ornamento de vaidade. O texto antigo fala de uma cultura que não é a nossa. Aqui as tradições divergem sobre a validade da lei ritual.',
    references: ['Levítico 19:28', '1 Coríntios 6:19-20', 'Romanos 14:5']
  },
  {
    id: 'alcool',
    themes: ['corpo'],
    question: 'Cristão pode beber?',
    catholic:
      'O catolicismo não proíbe o vinho e o usa na missa, mas condena a embriaguez, que destrói a liberdade e fere o próximo. O Catecismo fala da temperança como virtude. A Igreja reconhece o alcoolismo como doença e pede cuidado. O limite é o dano, não a taça.',
    protestant:
      'O protestantismo diverge radicalmente: metodistas e batistas históricos pregaram a abstinência total, e muitas igrejas evangélicas ainda a exigem; luteranos e reformados bebem com moderação e advertem contra a embriaguez. O irmão que se escandaliza é levado em conta por Paulo. Não há regra comum.',
    orthodox:
      'A ortodoxia usa vinho na liturgia e recomenda jejum e medida, condenando a embriaguez como paixão. Os padres conheciam o problema e recomendavam abstinência em casos concretos. O critério é a liberdade que não escraviza. O excesso é tratado como vício a combater.',
    unanswered:
      'Nenhuma tradição define onde a bebida legítima se torna perigosa para cada pessoa, nem responde ao risco genético. O texto fala de embriaguez, e o limite é discernimento. Aqui as tradições divergem sobre a abstinência como norma.',
    references: ['Efésios 5:18', '1 Coríntios 6:12', 'João 2:1-11']
  },
  {
    id: 'sabado',
    themes: ['escritura', 'igreja'],
    question: 'Por que o domingo e não o sábado?',
    catholic:
      'A Igreja Católica reúne no primeiro dia da semana desde os apóstolos, por ser o da ressurreição, e fala do domingo como dia do Senhor. A obrigação dominical vem da tradição apostólica, não do sábado judaico. O sábado permanece sinal da aliança. O domingo é celebração, não troca arbitrária.',
    protestant:
      'O protestantismo diverge: adventistas guardam o sábado como mandamento, e a maioria das denominações celebra o domingo como dia da ressurreição e da assembleia, citando Atos 2 e o Apocalipse. Alguns grupos veem a tradição dominical como costume humano legítimo. O descanso é o ponto comum.',
    orthodox:
      'A ortodoxia chama o domingo de oitavo dia e dia do Senhor, celebra a eucaristia semanalmente e guarda os sábados como memória dos santos e dos mortos. O domingo não substitui o sábado por decreto. A liturgia marca o ritmo da semana. O descanso é celebrado, não imposto por lei.',
    unanswered:
      'Nenhuma tradição demonstra de modo aceito por todas que o mandamento sabático foi transferido ao domingo, e o texto não diz isso. A obrigação de descansar também não tem aplicação única. Aqui as tradições divergem sobre o que continua valendo.',
    references: ['Gênesis 2:3', 'Atos 20:7', 'Apocalipse 1:10']
  },
  {
    id: 'diabo',
    themes: ['escritura', 'duvida'],
    question: 'O diabo existe mesmo?',
    catholic:
      'A Igreja Católica afirma a existência do demônio como criatura pessoal que se recusou a Deus, e o Catecismo pede realismo, não superstição. A ação atribuída a ele é tentação e engano, nunca poder igual ao de Deus. O exorcismo existe, é regulado e exige avaliação psiquiátrica. A maioria dos males vem de escolhas humanas.',
    protestant:
      'O protestantismo diverge: pentecostais e evangélicos tratam o demônio como agente real e ativo, e liberais leem o Mal como símbolo. As grandes confissões falam de Satanás em termos pessoais. Todos recusam transformar o inimigo em desculpa. A tentação não elimina a responsabilidade.',
    orthodox:
      'A ortodoxia fala do demônio como criatura caída e difamação de Deus, sem dualismo: ele não é o oposto de Deus. Os padres tratam a tentação com ascese e oração, não com espetáculo. O exorcismo é liturgia, não sensacionalismo. O diabo é derrotado, não disputa o poder.',
    unanswered:
      'Nenhuma tradição explica como uma criatura criada boa escolheu o mal, nem como distinguir ação demoníaca de doença mental no caso concreto. O texto não oferece verificação. Aqui as tradições divergem sobre a pessoalidade do maligno.',
    references: ['Jó 1:6-12', 'Efésios 6:11-12', 'Tiago 4:7']
  }
];

/** Lowercase and strip diacritics so "sofrimento" matches "Sofrimento". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Search across question, the three traditions, the open gap and references.
 * An empty query returns every question.
 */
export function searchQuestions(query: string, questions: Question[] = QUESTIONS): Question[] {
  const needle = normalize(query.trim());
  if (!needle) return questions;

  return questions.filter((item) =>
    normalize(
      [
        item.question,
        item.catholic,
        item.protestant,
        item.orthodox,
        item.unanswered,
        item.references.join(' ')
      ].join(' ')
    ).includes(needle)
  );
}

export function findQuestion(id: string, questions: Question[] = QUESTIONS): Question | undefined {
  return questions.find((item) => item.id === id);
}

/** Crisis routes must show help before any theology. */
export function isCrisis(question: Question): boolean {
  return question.crisis === true;
}

/** Only the chosen theme's questions, in corpus order. */
export function questionsOfTheme(theme: ThemeKey, questions: Question[] = QUESTIONS): Question[] {
  return questions.filter((item) => item.themes.includes(theme));
}

/** Every theme with its count, so the filter row can never claim a number it cannot show. */
export function themeCounts(questions: Question[] = QUESTIONS): ThemeCount[] {
  return THEMES.map((theme) => ({
    ...theme,
    count: questionsOfTheme(theme.key, questions).length
  }));
}
