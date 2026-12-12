/**
 * Where a route sits in the story. The same eras the read-through uses, limited to
 * the ones these twenty-six routes actually walk.
 */
export type EraId =
  | 'patriarcas'
  | 'exodo'
  | 'conquista'
  | 'profetas'
  | 'exilio'
  | 'retorno'
  | 'encarnacao'
  | 'paixao'
  | 'igreja';

/**
 * How much the ground backs the route. The UI prints these in words, because a
 * traditional site must never read like an excavated one.
 *
 * - `documented`  the text names the stops and the places are identified;
 * - `debated`     the text names the stops, but route, date or place is disputed;
 * - `traditional` the place is pointed out by tradition, not by excavation.
 */
export type RouteCertainty = 'documented' | 'debated' | 'traditional';

export type Era = { id: EraId; label: string; order: number };

export type RouteStop = {
  /** 1..n, sequential inside the route. */
  n: number;
  place: string;
  /** Real chapter:verse. The product's first rule is a citation that exists. */
  reference: string;
  note: string;
};

export type Route = {
  id: string;
  name: string;
  era: EraId;
  stops: RouteStop[];
  summary: string;
  certainty: RouteCertainty;
};

/** Reading order, so a later era never precedes an earlier one. */
export const eras: Era[] = [
  { id: 'patriarcas', label: 'Patriarcas', order: 1 },
  { id: 'exodo', label: 'Êxodo', order: 2 },
  { id: 'conquista', label: 'Conquista e Juízes', order: 3 },
  { id: 'profetas', label: 'Profetas', order: 4 },
  { id: 'exilio', label: 'Exílio', order: 5 },
  { id: 'retorno', label: 'Retorno', order: 6 },
  { id: 'encarnacao', label: 'Encarnação', order: 7 },
  { id: 'paixao', label: 'Paixão', order: 8 },
  { id: 'igreja', label: 'Igreja', order: 9 }
];

export const certaintyLabels: Record<RouteCertainty, string> = {
  documented: 'Documentada',
  debated: 'Debatida',
  traditional: 'Tradicional'
};

export const certaintyNotes: Record<RouteCertainty, string> = {
  documented: 'O texto nomeia as etapas e os lugares são identificados no terreno.',
  debated: 'O texto nomeia as etapas; a rota, a data ou o lugar exato são discutidos.',
  traditional: 'O lugar é apontado pela tradição, não por escavação — não é fato arqueológico.'
};

export const routes: Route[] = [
  {
    id: 'abraao',
    name: 'O caminho de Abraão',
    era: 'patriarcas',
    certainty: 'debated',
    summary:
      'De Ur à terra que Deus mostra. A rota que abre o povo: sai de uma cidade, sobe o Crescente Fértil e chega a Canaã sem mapa pronto.',
    stops: [
      {
        n: 1,
        place: 'Ur dos caldeus',
        reference: 'Gênesis 11:31',
        note: 'A cidade de origem é discutida: Ur, no sul da Mesopotâmia, ou uma Ur mais ao norte, perto de Harã.'
      },
      {
        n: 2,
        place: 'Harã',
        reference: 'Gênesis 11:32',
        note: 'Onde Terá morre; a família para antes da etapa decisiva.'
      },
      {
        n: 3,
        place: 'Siquém',
        reference: 'Gênesis 12:6',
        note: 'Primeira parada em Canaã, junto ao carvalho de Moré, onde a terra é prometida.'
      },
      {
        n: 4,
        place: 'Betel',
        reference: 'Gênesis 12:8',
        note: 'A tenda entre Betel e Ai; o altar é a marca do caminho.'
      },
      {
        n: 5,
        place: 'Egito',
        reference: 'Gênesis 12:10',
        note: 'A fome força a descida; a rota sai de Canaã e volta pelo deserto do Neguebe.'
      },
      {
        n: 6,
        place: 'Mamre, em Hebrom',
        reference: 'Gênesis 13:18',
        note: 'Depois da separação de Ló, a tenda se fixa junto aos carvalhos de Mamre.'
      },
      {
        n: 7,
        place: 'Moriá',
        reference: 'Gênesis 22:2',
        note: 'O destino do último caminho do patriarca; o texto não diz qual monte é.'
      }
    ]
  },
  {
    id: 'jaco',
    name: 'Jacó: de Betel ao Egito',
    era: 'patriarcas',
    certainty: 'debated',
    summary:
      'O neto de Abraão sai sozinho, trabalha vinte anos fora e volta com a família que vai descer ao Egito. A rota da promessa passando por fora.',
    stops: [
      {
        n: 1,
        place: 'Berseba',
        reference: 'Gênesis 28:10',
        note: 'Sai da casa do pai em direção ao norte, com uma pedra por travesseiro.'
      },
      {
        n: 2,
        place: 'Betel',
        reference: 'Gênesis 28:19',
        note: 'A escada no sonho; o lugar recebe o nome de Betel, casa de Deus.'
      },
      {
        n: 3,
        place: 'Harã',
        reference: 'Gênesis 29:4',
        note: 'Vinte anos de trabalho pelos parentes que se tornam esposas.'
      },
      {
        n: 4,
        place: 'Vau do Jaboque',
        reference: 'Gênesis 32:22',
        note: 'A travessia noturna e a luta que troca o nome para Israel.'
      },
      {
        n: 5,
        place: 'Siquém',
        reference: 'Gênesis 33:18',
        note: 'Retorno a Canaã; a terra é comprada, não tomada.'
      },
      {
        n: 6,
        place: 'Betel',
        reference: 'Gênesis 35:1',
        note: 'Segunda subida, para levantar o altar prometido no primeiro sonho.'
      },
      {
        n: 7,
        place: 'Hebrom',
        reference: 'Gênesis 35:27',
        note: 'Reencontro com Isaque, um capítulo antes de a casa se dividir.'
      },
      {
        n: 8,
        place: 'Egito',
        reference: 'Gênesis 46:6',
        note: 'A rota termina fora da terra: a fome leva a família inteira ao delta.'
      }
    ]
  },
  {
    id: 'exodo',
    name: 'Êxodo: do Egito a Moabe',
    era: 'exodo',
    certainty: 'debated',
    summary:
      'Da casa da servidão ao monte e dali à planície diante de Jericó. Quarenta anos de acampamentos que o texto lista e a arqueologia não alcança.',
    stops: [
      {
        n: 1,
        place: 'Ramessés',
        reference: 'Êxodo 12:37',
        note: 'A partida em massa; a cidade é localizada de modo geral no delta oriental.'
      },
      {
        n: 2,
        place: 'Sucote',
        reference: 'Êxodo 13:20',
        note: 'Primeiro acampamento nomeado, na borda do deserto.'
      },
      {
        n: 3,
        place: 'Mar Vermelho',
        reference: 'Êxodo 14:22',
        note: 'A travessia acontece; o ponto exato nunca foi fixado, e há mais de uma hipótese.'
      },
      {
        n: 4,
        place: 'Mara',
        reference: 'Êxodo 15:23',
        note: 'Três dias sem água, e a água amarga que é tornada potável.'
      },
      {
        n: 5,
        place: 'Elim',
        reference: 'Êxodo 15:27',
        note: 'Doze fontes e setenta palmeiras: o alívio do caminho.'
      },
      {
        n: 6,
        place: 'Deserto de Sim',
        reference: 'Êxodo 16:1',
        note: 'O maná começa quando a comida acaba e a queixa cresce.'
      },
      {
        n: 7,
        place: 'Refidim',
        reference: 'Êxodo 17:1',
        note: 'Água tirada da rocha e a primeira guerra no deserto.'
      },
      {
        n: 8,
        place: 'Sinai',
        reference: 'Êxodo 19:2',
        note: 'O acampamento diante do monte. Qual monte seja é uma das questões mais discutidas do Antigo Testamento.'
      },
      {
        n: 9,
        place: 'Cades',
        reference: 'Números 20:1',
        note: 'A morte de Míriam e a água que Moisés tira da rocha sem permissão.'
      },
      {
        n: 10,
        place: 'Planície de Moabe',
        reference: 'Números 22:1',
        note: 'À beira do Jordão, diante de Jericó: fim da marcha e começo da espera.'
      }
    ]
  },
  {
    id: 'conquista',
    name: 'A conquista da terra',
    era: 'conquista',
    certainty: 'debated',
    summary:
      'Do acampamento no Jordão à assembleia de Siquém. As cidades são nomeadas, os tells foram escavados, e as datas continuam em disputa.',
    stops: [
      {
        n: 1,
        place: 'Sitim',
        reference: 'Josué 3:1',
        note: 'Acampamento na margem leste, antes da travessia do rio.'
      },
      {
        n: 2,
        place: 'Jordão',
        reference: 'Josué 4:1',
        note: 'As águas param e o povo atravessa atrás da arca.'
      },
      {
        n: 3,
        place: 'Jericó',
        reference: 'Josué 6:20',
        note: 'A cidade cai no sétimo dia. O tell foi escavado; a data da destruição é uma das discussões centrais.'
      },
      {
        n: 4,
        place: 'Ai',
        reference: 'Josué 8:28',
        note: 'A primeira derrota e a emboscada que a corrige.'
      },
      {
        n: 5,
        place: 'Gibeão',
        reference: 'Josué 9:3',
        note: 'A aliança obtida por engano muda o mapa da campanha.'
      },
      {
        n: 6,
        place: 'Bete-Horom',
        reference: 'Josué 10:11',
        note: 'A coalizão do sul é derrotada na descida da serra.'
      },
      {
        n: 7,
        place: 'Hazor',
        reference: 'Josué 11:10',
        note: 'A capital do norte, queimada; o tell é um dos sítios escavados da região.'
      },
      {
        n: 8,
        place: 'Siquém',
        reference: 'Josué 24:1',
        note: 'A assembleia final, onde a aliança é renovada antes da morte de Josué.'
      }
    ]
  },
  {
    id: 'arca',
    name: 'A arca perdida e devolvida',
    era: 'conquista',
    certainty: 'documented',
    summary:
      'A arca é levada à guerra, capturada, devolvida por carro de bois e guardada por vinte anos antes de subir a Jerusalém. A rota é contada cidade por cidade.',
    stops: [
      {
        n: 1,
        place: 'Eben-Ézer',
        reference: '1 Samuel 4:1',
        note: 'O acampamento de Israel diante dos filisteus.'
      },
      {
        n: 2,
        place: 'Afeque',
        reference: '1 Samuel 4:2',
        note: 'A batalha em que a arca é capturada da mão dos sacerdotes.'
      },
      {
        n: 3,
        place: 'Asdode',
        reference: '1 Samuel 5:1',
        note: 'A arca no templo de Dagom, e a imagem que amanhece no chão.'
      },
      {
        n: 4,
        place: 'Gate',
        reference: '1 Samuel 5:8',
        note: 'A cidade seguinte também é atingida, e os filisteus decidem mover a arca.'
      },
      {
        n: 5,
        place: 'Ecrom',
        reference: '1 Samuel 5:10',
        note: 'Terceira cidade filisteia, e a decisão de devolver o que não é deles.'
      },
      {
        n: 6,
        place: 'Bete-Semes',
        reference: '1 Samuel 6:12',
        note: 'O carro com duas vacas chega à fronteira de Judá sem condutor.'
      },
      {
        n: 7,
        place: 'Quiriate-Jearim',
        reference: '1 Samuel 7:1',
        note: 'Vinte anos de guarda na casa de Abinadabe, longe do santuário.'
      },
      {
        n: 8,
        place: 'Jerusalém',
        reference: '2 Samuel 6:12',
        note: 'Davi sobe a arca à cidade, com dança e um primeiro tropeço pelo caminho.'
      }
    ]
  },
  {
    id: 'rute',
    name: 'Rute: de Moabe a Belém',
    era: 'conquista',
    certainty: 'documented',
    summary:
      'Três viúvas na estrada, e uma delas insiste em ir. A rota curta de uma estrangeira que termina na genealogia de Davi.',
    stops: [
      {
        n: 1,
        place: 'Belém de Judá',
        reference: 'Rute 1:1',
        note: 'A família sai por causa da fome e vai morar nos campos de Moabe.'
      },
      {
        n: 2,
        place: 'Campos de Moabe',
        reference: 'Rute 1:6',
        note: 'Onde as três viúvas ouvem que a fome terminou na terra do marido.'
      },
      {
        n: 3,
        place: 'A estrada de volta',
        reference: 'Rute 1:7',
        note: 'Orfa volta atrás; Rute diz que o povo de Noemi é o povo dela.'
      },
      {
        n: 4,
        place: 'Belém',
        reference: 'Rute 1:19',
        note: 'A cidade inteira se comove com a chegada, e Noemi pede outro nome.'
      },
      {
        n: 5,
        place: 'O campo de Boaz',
        reference: 'Rute 2:3',
        note: 'A respiga que sustenta duas mulheres e muda a história da família.'
      },
      {
        n: 6,
        place: 'A eira',
        reference: 'Rute 3:2',
        note: 'O pedido feito em silêncio, dentro do costume do seu tempo.'
      },
      {
        n: 7,
        place: 'A porta da cidade',
        reference: 'Rute 4:1',
        note: 'O resgate legal, com testemunhas, diante dos anciãos.'
      }
    ]
  },
  {
    id: 'elias',
    name: 'Elias: do Carmelo a Horebe',
    era: 'profetas',
    certainty: 'debated',
    summary:
      'Um profeta atravessa o reino do norte, desafia o rei e os profetas de Baal, e foge para o mesmo monte onde a lei foi dada.',
    stops: [
      {
        n: 1,
        place: 'Ribeiro de Querite',
        reference: '1 Reis 17:3',
        note: 'A leste do Jordão, onde o profeta é alimentado durante a seca.'
      },
      {
        n: 2,
        place: 'Sarepta',
        reference: '1 Reis 17:9',
        note: 'Terra de Sidom: a viúva, a farinha e o óleo que não acabam.'
      },
      {
        n: 3,
        place: 'Monte Carmelo',
        reference: '1 Reis 18:19',
        note: 'O monte onde os profetas de Baal são convocados. A tradição aponta o promontório; não há escavação que fixe o altar.'
      },
      {
        n: 4,
        place: 'Ribeiro de Quisom',
        reference: '1 Reis 18:40',
        note: 'A descida do monte depois do fogo, na base da encosta.'
      },
      {
        n: 5,
        place: 'Berseba',
        reference: '1 Reis 19:3',
        note: 'A fuga para o sul, para fora do alcance de Acabe e Jezabel.'
      },
      {
        n: 6,
        place: 'Horebe',
        reference: '1 Reis 19:8',
        note: 'Quarenta dias até o monte de Deus — o mesmo nó de localização do Sinai.'
      }
    ]
  },
  {
    id: 'jonas',
    name: 'Jonas: do mar a Nínive',
    era: 'profetas',
    certainty: 'debated',
    summary:
      'Um profeta foge para o lado oposto do mundo conhecido, é jogado ao mar e termina pregando na capital do império que todos temiam.',
    stops: [
      {
        n: 1,
        place: 'Jope',
        reference: 'Jonas 1:3',
        note: 'O porto onde encontra o navio que parte para Társis, na direção contrária.'
      },
      {
        n: 2,
        place: 'Mar aberto',
        reference: 'Jonas 1:4',
        note: 'A tempestade que separa o profeta do caminho que ele recusa.'
      },
      {
        n: 3,
        place: 'O fundo do mar',
        reference: 'Jonas 2:3',
        note: 'A oração de dentro da cova; o texto não permite saber onde o peixe parou.'
      },
      {
        n: 4,
        place: 'Nínive',
        reference: 'Jonas 3:3',
        note: 'Cidade de três dias de caminhada; o sítio é a atual Mossul, escavada em parte.'
      },
      {
        n: 5,
        place: 'A pregação na cidade',
        reference: 'Jonas 3:5',
        note: 'Quarenta dias e o povo responde — o arrependimento não vem de Israel.'
      },
      {
        n: 6,
        place: 'Leste da cidade',
        reference: 'Jonas 4:5',
        note: 'A cabana fora do muro, onde a misericórdia é discutida até o fim do livro.'
      }
    ]
  },
  {
    id: 'exilio-assirio',
    name: 'O exílio assírio',
    era: 'exilio',
    certainty: 'documented',
    summary:
      'A capital do norte cai em 722 a.C. e as dez tribos são levadas para o norte da Mesopotâmia. As crônicas assírias contam a mesma deportação.',
    stops: [
      {
        n: 1,
        place: 'Samaria',
        reference: '2 Reis 17:5',
        note: 'O cerco de três anos, e a cidade que cai no nono ano de Oseias.'
      },
      {
        n: 2,
        place: 'Gozã e Habor',
        reference: '2 Reis 17:6',
        note: 'Os rios do norte da Mesopotâmia, onde as tribos são assentadas.'
      },
      {
        n: 3,
        place: 'Cidades da Média',
        reference: '2 Reis 18:11',
        note: 'O cronista repete a lista no reinado de Ezequias, para quem lê depois.'
      },
      {
        n: 4,
        place: 'Nínive',
        reference: '2 Reis 19:36',
        note: 'A capital para onde Senaqueribe volta; os anais assírios registram a campanha de 701 a.C.'
      },
      {
        n: 5,
        place: 'Além do Eufrates',
        reference: '1 Crônicas 5:26',
        note: 'Onde o cronista situa parte das tribos levadas, sem prometer retorno.'
      }
    ]
  },
  {
    id: 'exilio-babilonico',
    name: 'O exílio babilônico',
    era: 'exilio',
    certainty: 'documented',
    summary:
      'Jerusalém é desmontada em 586 a.C. e a elite é levada a Babilônia. Tábuas de rações da cidade nomeiam judeus exilados e o próprio rei.',
    stops: [
      {
        n: 1,
        place: 'Jerusalém',
        reference: '2 Reis 25:8',
        note: 'O templo queimado e a cidade desmontada pelo oficial de Nabucodonosor.'
      },
      {
        n: 2,
        place: 'Ribla',
        reference: '2 Reis 25:6',
        note: 'O tribunal do rei da Babilônia, onde a sorte de Zedequias é decidida.'
      },
      {
        n: 3,
        place: 'Babilônia',
        reference: '2 Reis 25:11',
        note: 'A rota dos cativos. As tábuas de rações registram a presença dos exilados na cidade.'
      },
      {
        n: 4,
        place: 'Canal Quebar',
        reference: 'Ezequiel 1:1',
        note: 'O canal junto ao qual Ezequiel vê o carro; o texto nomeia o lugar.'
      },
      {
        n: 5,
        place: 'Tel-Abibe',
        reference: 'Ezequiel 3:15',
        note: 'O assentamento dos exilados, de onde o profeta fala contra o templo distante.'
      },
      {
        n: 6,
        place: 'Babilônia, setenta anos',
        reference: 'Jeremias 29:10',
        note: 'A carta aos exilados fixa o prazo e manda construir casas e plantar hortas.'
      }
    ]
  },
  {
    id: 'retorno-zorobabel',
    name: 'Retorno: a primeira onda',
    era: 'retorno',
    certainty: 'documented',
    summary:
      'Ciro decreta a volta em 538 a.C. Zorobabel leva o primeiro grupo, levanta o altar sobre os escombros e termina o templo em 516.',
    stops: [
      {
        n: 1,
        place: 'Babilônia',
        reference: 'Esdras 1:11',
        note: 'O decreto de Ciro e os vasos do templo devolvidos, contados um por um.'
      },
      {
        n: 2,
        place: 'A lista dos que voltam',
        reference: 'Esdras 2:1',
        note: 'Nome por nome, o grupo que reconstitui Judá.'
      },
      {
        n: 3,
        place: 'O altar',
        reference: 'Esdras 3:3',
        note: 'Antes do templo, o altar levantado sobre o medo dos vizinhos.'
      },
      {
        n: 4,
        place: 'Fundamento do templo',
        reference: 'Esdras 3:10',
        note: 'O alicerce com trombetas; os velhos choram ao lembrar do primeiro templo.'
      },
      {
        n: 5,
        place: 'A oposição',
        reference: 'Esdras 4:4',
        note: 'A obra para por pressão dos povos da região, e fica parada por anos.'
      },
      {
        n: 6,
        place: 'Templo concluído',
        reference: 'Esdras 6:15',
        note: 'Dario confirma o decreto de Ciro e a obra termina no sexto ano.'
      }
    ]
  },
  {
    id: 'retorno-esdras',
    name: 'Retorno: Esdras e a Torá',
    era: 'retorno',
    certainty: 'documented',
    summary:
      'A segunda onda, em 458 a.C., chega com escriba, prata e a lei na mão. A viagem de quatro meses vira o centro de uma reforma.',
    stops: [
      {
        n: 1,
        place: 'Babilônia',
        reference: 'Esdras 7:9',
        note: 'Quatro meses de viagem, com a prata e o ouro entregues por carta do rei.'
      },
      {
        n: 2,
        place: 'Rio Aava',
        reference: 'Esdras 8:15',
        note: 'O acampamento onde falta gente preparada para o serviço do templo.'
      },
      {
        n: 3,
        place: 'O jejum',
        reference: 'Esdras 8:23',
        note: 'A oração que troca a escolta militar por confiança, e a rota segue sem tropa.'
      },
      {
        n: 4,
        place: 'Jerusalém',
        reference: 'Esdras 8:32',
        note: 'A chegada, três dias de descanso e a pesagem dos vasos.'
      },
      {
        n: 5,
        place: 'A denúncia',
        reference: 'Esdras 9:1',
        note: 'Os casamentos com os povos vizinhos são trazidos à luz; o texto mostra a crise, não a esconde.'
      },
      {
        n: 6,
        place: 'A praça do templo',
        reference: 'Esdras 10:9',
        note: 'A assembleia debaixo da chuva, que decide o futuro do grupo.'
      }
    ]
  },
  {
    id: 'retorno-neemias',
    name: 'Retorno: Neemias e o muro',
    era: 'retorno',
    certainty: 'documented',
    summary:
      'O copeiro do rei persa pede licença, chega em 445 a.C. e reconstrói o muro em cinquenta e dois dias, com uma ferramenta em cada mão.',
    stops: [
      {
        n: 1,
        place: 'Susã',
        reference: 'Neemias 1:1',
        note: 'O palácio de inverno, e a notícia de que o muro continua em ruínas.'
      },
      {
        n: 2,
        place: 'A viagem',
        reference: 'Neemias 2:9',
        note: 'Cartas para os sátrapas e uma escolta de cavalaria até o Eufrates.'
      },
      {
        n: 3,
        place: 'Inspeção noturna',
        reference: 'Neemias 2:13',
        note: 'O muro visto de noite, antes de qualquer discurso ou convocação.'
      },
      {
        n: 4,
        place: 'O muro',
        reference: 'Neemias 6:15',
        note: 'Cinquenta e dois dias de obra, com metade do grupo armada.'
      },
      {
        n: 5,
        place: 'Praça da Água',
        reference: 'Neemias 8:1',
        note: 'O livro da lei lido em voz alta, do amanhecer ao meio-dia, com tradução.'
      },
      {
        n: 6,
        place: 'A dedicação',
        reference: 'Neemias 12:27',
        note: 'Dois coros sobre o muro, um caminho sem armas.'
      }
    ]
  },
  {
    id: 'ester',
    name: 'Ester em Susã',
    era: 'retorno',
    certainty: 'debated',
    summary:
      'Uma judia no harém do rei persa, e um decreto de morte revogado dentro do palácio. A festa de Purim nasce dessa rota curta e fechada.',
    stops: [
      {
        n: 1,
        place: 'Susã',
        reference: 'Ester 1:2',
        note: 'O palácio de inverno persa, escavado no atual Irã.'
      },
      {
        n: 2,
        place: 'A casa das mulheres',
        reference: 'Ester 2:8',
        note: 'Onde Ester entra no harém e ganha a confiança do eunuco.'
      },
      {
        n: 3,
        place: 'O pátio interno',
        reference: 'Ester 4:11',
        note: 'A entrada sem convite, que custa a vida se o rei não estender o cetro.'
      },
      {
        n: 4,
        place: 'O primeiro banquete',
        reference: 'Ester 5:4',
        note: 'O pedido é adiado: a rainha convida duas vezes antes de falar.'
      },
      {
        n: 5,
        place: 'A forca',
        reference: 'Ester 7:9',
        note: 'O fim do plano de Hamã, dentro da fortaleza e sem batalha.'
      },
      {
        n: 6,
        place: 'Purim',
        reference: 'Ester 9:26',
        note: 'A festa que nasce do sorteio invertido; a data exata dos fatos é discutida pelos historiadores.'
      }
    ]
  },
  {
    id: 'magos',
    name: 'Os magos do Oriente',
    era: 'encarnacao',
    certainty: 'traditional',
    summary:
      'Do Oriente a Jerusalém e dali a Belém. O texto não diz quantos são nem de onde vêm: a rota existe no escrito, não no mapa.',
    stops: [
      {
        n: 1,
        place: 'O Oriente',
        reference: 'Mateus 2:1',
        note: 'Sem número, sem nome e sem país: qualquer mapa da origem deles é invenção posterior.'
      },
      {
        n: 2,
        place: 'Jerusalém',
        reference: 'Mateus 2:3',
        note: 'A cidade onde a pergunta sobre o rei recém-nascido incomoda o trono.'
      },
      {
        n: 3,
        place: 'O palácio de Herodes',
        reference: 'Mateus 2:7',
        note: 'Consultas a escribas e a data do nascimento calculada em segredo.'
      },
      {
        n: 4,
        place: 'Belém',
        reference: 'Mateus 2:8',
        note: 'O destino indicado pelos profetas; a estrela vai à frente do grupo.'
      },
      {
        n: 5,
        place: 'A casa',
        reference: 'Mateus 2:11',
        note: 'O texto diz casa, não estábulo — é ali que os presentes são abertos.'
      },
      {
        n: 6,
        place: 'Outro caminho',
        reference: 'Mateus 2:12',
        note: 'A volta por estrada diferente, depois do aviso em sonho.'
      }
    ]
  },
  {
    id: 'fuga-egito',
    name: 'A fuga para o Egito',
    era: 'encarnacao',
    certainty: 'traditional',
    summary:
      'De Belém ao delta do Nilo e de volta à Galileia. Mateus conta a rota sem nomear uma única cidade egípcia.',
    stops: [
      {
        n: 1,
        place: 'Belém',
        reference: 'Mateus 2:13',
        note: 'O aviso à noite, antes da matança dos meninos.'
      },
      {
        n: 2,
        place: 'O Egito',
        reference: 'Mateus 2:14',
        note: 'Destino sem cidade nomeada; o texto cita o Êxodo ao contrário.'
      },
      {
        n: 3,
        place: 'O retorno',
        reference: 'Mateus 2:19',
        note: 'O aviso só vem depois da morte de Herodes.'
      },
      {
        n: 4,
        place: 'A Judeia',
        reference: 'Mateus 2:22',
        note: 'O medo de Arquelau desvia a família da região do pai.'
      },
      {
        n: 5,
        place: 'Nazaré',
        reference: 'Mateus 2:23',
        note: 'A Galileia como refúgio; o nome do lugar se torna o nome do menino.'
      }
    ]
  },
  {
    id: 'nazare',
    name: 'A infância em Nazaré',
    era: 'encarnacao',
    certainty: 'documented',
    summary:
      'Uma aldeia de pedra na Galileia, uma subida anual a Jerusalém e dezoito anos que o texto resume em dois versículos.',
    stops: [
      {
        n: 1,
        place: 'Nazaré',
        reference: 'Lucas 2:39',
        note: 'Aldeia pequena, escavada em parte: casas, cisternas e sepulturas do século I.'
      },
      {
        n: 2,
        place: 'Jerusalém',
        reference: 'Lucas 2:41',
        note: 'A subida anual para a Páscoa, o costume de toda a família.'
      },
      {
        n: 3,
        place: 'O templo, aos doze',
        reference: 'Lucas 2:42',
        note: 'A idade em que se assume a maioridade religiosa no judaísmo do tempo.'
      },
      {
        n: 4,
        place: 'Três dias',
        reference: 'Lucas 2:46',
        note: 'O menino encontrado entre os mestres, não perdido no caminho.'
      },
      {
        n: 5,
        place: 'De volta a Nazaré',
        reference: 'Lucas 2:51',
        note: 'Sujeito aos pais; a casa retomada e o silêncio do texto.'
      },
      {
        n: 6,
        place: 'O crescimento',
        reference: 'Lucas 2:52',
        note: 'O resumo dos anos seguintes, sem nenhum episódio narrado.'
      }
    ]
  },
  {
    id: 'galileia',
    name: 'Galileia: chamado e milagres',
    era: 'encarnacao',
    certainty: 'documented',
    summary:
      'Da sinagoga de Cafarnaum à fronteira norte. O lago, a cidade e a casa de Pedro foram escavados; o chão confirma o que o texto descreve.',
    stops: [
      {
        n: 1,
        place: 'Cafarnaum',
        reference: 'Marcos 1:21',
        note: 'A cidade à beira do lago, com sinagoga e casas de pedra escavadas.'
      },
      {
        n: 2,
        place: 'O lago',
        reference: 'Marcos 1:16',
        note: 'O mar da Galileia, cuja margem rendeu um barco do século I preservado no lodo.'
      },
      {
        n: 3,
        place: 'O chamado',
        reference: 'Marcos 1:17',
        note: 'Pescadores que deixam as redes: a rota nasce de um trabalho, não de um santuário.'
      },
      {
        n: 4,
        place: 'A casa de Pedro',
        reference: 'Marcos 1:29',
        note: 'A casa da sogra, identificada por escavação em Cafarnaum.'
      },
      {
        n: 5,
        place: 'O leproso',
        reference: 'Marcos 1:40',
        note: 'O primeiro toque proibido, fora da sinagoga.'
      },
      {
        n: 6,
        place: 'Gerasa',
        reference: 'Marcos 5:1',
        note: 'A outra margem, território gentio; o lugar exato oscila entre Gerasa e Gadara nos manuscritos.'
      },
      {
        n: 7,
        place: 'Cesareia de Filipe',
        reference: 'Marcos 8:27',
        note: 'A fronteira norte, onde a pergunta sobre quem ele é abre a subida a Jerusalém.'
      }
    ]
  },
  {
    id: 'caminho-jerusalem',
    name: 'O caminho para Jerusalém',
    era: 'encarnacao',
    certainty: 'documented',
    summary:
      'Do norte da Galileia à entrada pelo monte das Oliveiras. A subida é anunciada três vezes antes de acontecer.',
    stops: [
      {
        n: 1,
        place: 'Cesareia de Filipe',
        reference: 'Marcos 8:27',
        note: 'Onde a subida começa, com o primeiro anúncio da morte.'
      },
      {
        n: 2,
        place: 'O monte da transfiguração',
        reference: 'Marcos 9:2',
        note: 'Seis dias depois; o monte não é nomeado no texto e a tradição aponta o Tabor.'
      },
      {
        n: 3,
        place: 'Cafarnaum',
        reference: 'Marcos 9:33',
        note: 'A passagem de volta à Galileia, onde o tema é quem é o maior.'
      },
      {
        n: 4,
        place: 'A fronteira da Samaria',
        reference: 'Lucas 9:52',
        note: 'A aldeia que recusa a passagem; o caminho contorna a região.'
      },
      {
        n: 5,
        place: 'Jericó',
        reference: 'Lucas 19:1',
        note: 'A última cidade antes da subida, com Zaqueu na árvore.'
      },
      {
        n: 6,
        place: 'Betânia',
        reference: 'João 12:1',
        note: 'Seis dias antes da Páscoa, na casa de Marta e Maria.'
      },
      {
        n: 7,
        place: 'Jerusalém',
        reference: 'Marcos 11:1',
        note: 'Betfagé e o monte das Oliveiras: a entrada final, sem carruagem.'
      }
    ]
  },
  {
    id: 'paixao',
    name: 'A paixão em Jerusalém',
    era: 'paixao',
    certainty: 'traditional',
    summary:
      'Do olival ao túmulo vazio, dentro de uma cidade que mudou de nome duas vezes. Os lugares são apontados pela tradição e por datas tardias.',
    stops: [
      {
        n: 1,
        place: 'Getsêmani',
        reference: 'Marcos 14:32',
        note: 'O olival no vale do Cedron; a localização é apontada pela tradição.'
      },
      {
        n: 2,
        place: 'Casa de Caifás',
        reference: 'Marcos 14:53',
        note: 'O julgamento noturno, na parte alta da cidade antiga.'
      },
      {
        n: 3,
        place: 'O pretório',
        reference: 'Marcos 15:16',
        note: 'A sentença romana e a guarda que se reúne no pátio.'
      },
      {
        n: 4,
        place: 'A via',
        reference: 'Marcos 15:21',
        note: 'Simão de Cirene é requisitado no caminho; o traçado da Via Dolorosa é tradição posterior.'
      },
      {
        n: 5,
        place: 'Gólgota',
        reference: 'Marcos 15:22',
        note: 'O lugar da caveira, dentro ou fora do muro; escavações confirmam sepulturas fora da cidade.'
      },
      {
        n: 6,
        place: 'O sepulcro',
        reference: 'Marcos 15:46',
        note: 'Um túmulo novo, aberto na rocha, com a pedra rolada.'
      },
      {
        n: 7,
        place: 'O túmulo vazio',
        reference: 'Marcos 16:6',
        note: 'O anúncio às mulheres; o lugar é vazio, não visitado.'
      }
    ]
  },
  {
    id: 'emaus',
    name: 'Emaús: o caminho de volta',
    era: 'paixao',
    certainty: 'traditional',
    summary:
      'Dois discípulos saem de Jerusalém no mesmo dia da morte e voltam correndo de noite. O lugar da aldeia tem três candidatos.',
    stops: [
      {
        n: 1,
        place: 'Jerusalém',
        reference: 'Lucas 24:13',
        note: 'A partida no mesmo dia, com o assunto ainda quente.'
      },
      {
        n: 2,
        place: 'A estrada',
        reference: 'Lucas 24:15',
        note: 'A conversa que começa com um estranho, sem ser reconhecido.'
      },
      {
        n: 3,
        place: 'A mesa',
        reference: 'Lucas 24:30',
        note: 'O pão partido abre os olhos; sessenta estádios, mas o sítio é discutido.'
      },
      {
        n: 4,
        place: 'De volta, de noite',
        reference: 'Lucas 24:33',
        note: 'O retorno imediato a Jerusalém, contra o medo da estrada.'
      },
      {
        n: 5,
        place: 'O relato aos onze',
        reference: 'Lucas 24:35',
        note: 'Como o reconheceram ao partir o pão — a primeira pregação da ressurreição.'
      }
    ]
  },
  {
    id: 'paulo-1',
    name: 'Primeira viagem de Paulo',
    era: 'igreja',
    certainty: 'documented',
    summary:
      'De Antioquia a Chipre e ao interior da Ásia Menor, e de volta pelo mesmo caminho. A primeira rota que leva o anúncio para fora da sinagoga.',
    stops: [
      {
        n: 1,
        place: 'Antioquia da Síria',
        reference: 'Atos 13:1',
        note: 'A igreja que jejua, ora e envia, sem pedir nada em troca.'
      },
      {
        n: 2,
        place: 'Selêucia',
        reference: 'Atos 13:4',
        note: 'O porto no rio Orontes, de onde o grupo embarca.'
      },
      {
        n: 3,
        place: 'Salamina',
        reference: 'Atos 13:5',
        note: 'Chipre, a primeira ilha; o ensino começa nas sinagogas.'
      },
      {
        n: 4,
        place: 'Pafos',
        reference: 'Atos 13:6',
        note: 'O outro extremo da ilha, diante do procônsul romano.'
      },
      {
        n: 5,
        place: 'Perge',
        reference: 'Atos 13:13',
        note: 'A costa da Panfília, onde João Marcos deixa o grupo e volta.'
      },
      {
        n: 6,
        place: 'Antioquia da Pisídia',
        reference: 'Atos 13:14',
        note: 'O interior da Ásia Menor, e a primeira sinagoga da rota continental.'
      },
      {
        n: 7,
        place: 'Icônio',
        reference: 'Atos 14:1',
        note: 'A cidade seguinte, onde a divisão entre os ouvintes começa.'
      },
      {
        n: 8,
        place: 'Listra',
        reference: 'Atos 14:8',
        note: 'O coxo curado e o risco de ser tomado por deus.'
      },
      {
        n: 9,
        place: 'Derbe',
        reference: 'Atos 14:20',
        note: 'O limite leste, e a volta por todas as cidades já visitadas.'
      },
      {
        n: 10,
        place: 'Antioquia',
        reference: 'Atos 14:26',
        note: 'O retorno à igreja que os entregou à graça de Deus.'
      }
    ]
  },
  {
    id: 'paulo-2',
    name: 'Segunda viagem de Paulo',
    era: 'igreja',
    certainty: 'documented',
    summary:
      'A rota que atravessa para a Europa: Trôade, Filipos, Tessalônica, Atenas, Corinto. Dezoito meses em uma cidade, e uma igreja em cada porto.',
    stops: [
      {
        n: 1,
        place: 'Antioquia',
        reference: 'Atos 15:36',
        note: 'A proposta de revisitar as igrejas fundadas na primeira viagem.'
      },
      {
        n: 2,
        place: 'Derbe e Listra',
        reference: 'Atos 16:1',
        note: 'Onde Timóteo se junta ao grupo, com boa reputação nas duas cidades.'
      },
      {
        n: 3,
        place: 'Trôade',
        reference: 'Atos 16:8',
        note: 'A porta para a Macedônia, aberta por uma visão e não por um plano.'
      },
      {
        n: 4,
        place: 'Filipos',
        reference: 'Atos 16:12',
        note: 'A primeira cidade da Europa; a prisão, o terremoto e o carcereiro batizado de madrugada.'
      },
      {
        n: 5,
        place: 'Tessalônica',
        reference: 'Atos 17:1',
        note: 'Três sábados na sinagoga e o tumulto que obriga a saída noturna.'
      },
      {
        n: 6,
        place: 'Bereia',
        reference: 'Atos 17:10',
        note: 'Os que conferem as Escrituras todos os dias para ver se é assim.'
      },
      {
        n: 7,
        place: 'Atenas',
        reference: 'Atos 17:16',
        note: 'O discurso no Areópago, diante dos filósofos e do altar ao deus desconhecido.'
      },
      {
        n: 8,
        place: 'Corinto',
        reference: 'Atos 18:1',
        note: 'Dezoito meses de trabalho com Priscila e Áquila, no mesmo ofício.'
      },
      {
        n: 9,
        place: 'Éfeso',
        reference: 'Atos 18:19',
        note: 'Uma parada curta, que abre a porta da terceira viagem.'
      },
      {
        n: 10,
        place: 'Cesareia',
        reference: 'Atos 18:22',
        note: 'A volta à Síria, com a igreja saudada no caminho.'
      }
    ]
  },
  {
    id: 'paulo-3',
    name: 'Terceira viagem de Paulo',
    era: 'igreja',
    certainty: 'documented',
    summary:
      'Três anos em Éfeso e a coleta levada a Jerusalém. A viagem termina não num porto, mas numa prisão.',
    stops: [
      {
        n: 1,
        place: 'Antioquia',
        reference: 'Atos 18:23',
        note: 'A partida que atravessa a Galácia e a Frígia, fortalecendo os discípulos.'
      },
      {
        n: 2,
        place: 'Éfeso',
        reference: 'Atos 19:1',
        note: 'Três anos na cidade, o maior período em um só lugar.'
      },
      {
        n: 3,
        place: 'A escola de Tirano',
        reference: 'Atos 19:9',
        note: 'O ensino diário que muda o comércio dos ídolos na província inteira.'
      },
      {
        n: 4,
        place: 'Trôade',
        reference: 'Atos 20:6',
        note: 'A semana dos pães asmos e o discurso que atravessa a meia-noite.'
      },
      {
        n: 5,
        place: 'Mileto',
        reference: 'Atos 20:17',
        note: 'O adeus aos presbíteros de Éfeso, feito fora da cidade.'
      },
      {
        n: 6,
        place: 'Cesareia',
        reference: 'Atos 21:8',
        note: 'A casa de Filipe, com as filhas que profetizam.'
      },
      {
        n: 7,
        place: 'Jerusalém',
        reference: 'Atos 21:17',
        note: 'O fim da viagem e o começo da prisão, sete dias depois da chegada.'
      }
    ]
  },
  {
    id: 'roma',
    name: 'A viagem a Roma',
    era: 'igreja',
    certainty: 'documented',
    summary:
      'Dois anos preso em Cesareia, um naufrágio em Malta e a chegada a Roma. Lucas conta a travessia com nomes de porto e ventos.',
    stops: [
      {
        n: 1,
        place: 'Jerusalém',
        reference: 'Atos 21:31',
        note: 'O tumulto no templo e a intervenção do tribuno romano.'
      },
      {
        n: 2,
        place: 'Cesareia',
        reference: 'Atos 23:23',
        note: 'Dois anos de prisão e a escolta de duzentos soldados para a estrada.'
      },
      {
        n: 3,
        place: 'Sidom',
        reference: 'Atos 27:3',
        note: 'A primeira escala, com permissão para ver os amigos.'
      },
      {
        n: 4,
        place: 'Mira',
        reference: 'Atos 27:5',
        note: 'A troca de navio, na costa da Lícia.'
      },
      {
        n: 5,
        place: 'Bons Portos',
        reference: 'Atos 27:8',
        note: 'O abrigo onde o jejum acontece e o aviso do perigo é dado.'
      },
      {
        n: 6,
        place: 'Malta',
        reference: 'Atos 28:1',
        note: 'O naufrágio e os três meses na ilha, hoje escavada em parte.'
      },
      {
        n: 7,
        place: 'Siracusa',
        reference: 'Atos 28:12',
        note: 'Três dias na Sicília, antes da última travessia.'
      },
      {
        n: 8,
        place: 'Puteoli',
        reference: 'Atos 28:13',
        note: 'O porto de Nápoles, com irmãos já esperando na estrada.'
      },
      {
        n: 9,
        place: 'Roma',
        reference: 'Atos 28:16',
        note: 'O fim da rota: pregação em casa alugada, sob guarda, por dois anos.'
      }
    ]
  },
  {
    id: 'patmos',
    name: 'Patmos e as sete igrejas',
    era: 'igreja',
    certainty: 'traditional',
    summary:
      'Uma ilha de exílio e sete cidades na costa da Ásia. As igrejas são lugares reais e escavados; a gruta do vidente é apontada pela tradição.',
    stops: [
      {
        n: 1,
        place: 'Patmos',
        reference: 'Apocalipse 1:9',
        note: 'A ilha do exílio. A gruta é apontada pela tradição, sem escavação que a confirme.'
      },
      {
        n: 2,
        place: 'Éfeso',
        reference: 'Apocalipse 2:1',
        note: 'A primeira carta, à igreja do porto principal.'
      },
      {
        n: 3,
        place: 'Esmirna',
        reference: 'Apocalipse 2:8',
        note: 'A cidade que permanece fiel sob pressão, e a única sem repreensão.'
      },
      {
        n: 4,
        place: 'Pérgamo',
        reference: 'Apocalipse 2:12',
        note: 'Onde está o trono de Satanás, nas palavras do próprio texto.'
      },
      {
        n: 5,
        place: 'Tiatira',
        reference: 'Apocalipse 2:18',
        note: 'A igreja que tolera a profetisa, e ainda assim guarda o amor e o serviço.'
      },
      {
        n: 6,
        place: 'Sardes',
        reference: 'Apocalipse 3:1',
        note: 'A cidade que tem nome de viva e está morta.'
      },
      {
        n: 7,
        place: 'Filadélfia',
        reference: 'Apocalipse 3:7',
        note: 'A porta aberta que ninguém fecha.'
      },
      {
        n: 8,
        place: 'Laodiceia',
        reference: 'Apocalipse 3:14',
        note: 'A última carta: morna, e ainda assim amada.'
      }
    ]
  }
];

export function eraLabel(id: EraId): string {
  const era = eras.find((candidate) => candidate.id === id);
  if (!era) throw new Error(`unknown era: ${id}`);
  return era.label;
}

export function routeById(id: string): Route | undefined {
  return routes.find((route) => route.id === id);
}

export function routesOf(era: EraId): Route[] {
  return routes.filter((route) => route.era === era);
}

export type RouteGroup = { id: EraId; label: string; routes: Route[] };

/** The list, grouped by era in reading order. Empty eras are left out. */
export function groupByEra(list: Route[] = routes): RouteGroup[] {
  return eras
    .map((era) => ({
      id: era.id,
      label: era.label,
      routes: list.filter((route) => route.era === era.id)
    }))
    .filter((group) => group.routes.length > 0);
}
