/**
 * Honest questions, part 1 — thirty questions, three traditions, equal weight.
 * The app never picks a winner: every divergence is named and left open.
 */

export type TraditionKey = 'catholic' | 'protestant' | 'orthodox';

export type Question = {
  id: string;
  question: string;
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

export const QUESTIONS: Question[] = [
  {
    id: 'deus-existe',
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
