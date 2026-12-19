/**
 * A jornada de Moisés em etapas curtas.
 *
 * Cada etapa é o que cabe numa respiração: uma cena, três a seis beats, um versículo no fim. A
 * narração conduz e o personagem fala em primeira pessoa — nunca Deus, nunca uma doutrina.
 *
 * Só a primeira etapa está escrita; as outras existem como roteiro para não perdermos o recorte.
 */

export type BeatKind = 'narracao' | 'fala';

export type Beat = {
  id: string;
  kind: BeatKind;
  /** O que aparece na tela. */
  text: string;
  /** Referência bíblica, presente quando o beat é a fala do personagem. */
  reference?: string;
  /** Arquivo em /static/vozes. */
  clip: string;
  /** Duração medida na geração, em segundos — o app não adivinha. */
  seconds: number;
};

export type Stage = {
  id: string;
  title: string;
  era: string;
  /** Onde a cena acontece, para o desenho. */
  scene: 'deserto' | 'mar' | 'monte' | 'sarça';
  beats: Beat[];
  /** Só a etapa pronta aparece na navegação; as outras são plano. */
  ready: boolean;
};

/** O recorte completo da jornada, do Egito ao monte Nebo. */
export const STAGE_PLAN = [
  { id: '01-arbusto', title: 'O arbusto que ardia', verses: 'Êxodo 3:1-6' },
  { id: '02-ordem', title: 'Tirei o povo do Egito', verses: 'Êxodo 3:7-12' },
  { id: '03-nome', title: 'O nome que não se pronuncia', verses: 'Êxodo 3:13-15' },
  { id: '04-sinais', title: 'A mão, o cajado e a lepra', verses: 'Êxodo 4:1-9' },
  { id: '05-lingua', title: 'Não sei falar', verses: 'Êxodo 4:10-17' },
  { id: '06-egito', title: 'De volta ao lugar de onde fugi', verses: 'Êxodo 4:18-31' },
  { id: '07-pragas', title: 'O que o faraó não quis ver', verses: 'Êxodo 7-11' },
  { id: '08-pascoa', title: 'O sangue na porta', verses: 'Êxodo 12:1-14' },
  { id: '09-mar', title: 'O mar na frente, o exército atrás', verses: 'Êxodo 14:10-31' },
  { id: '10-mana', title: 'Pão que vinha um dia por vez', verses: 'Êxodo 16:1-21' },
  { id: '11-monte', title: 'As tábuas que eu quebrei', verses: 'Êxodo 32:1-20' },
  { id: '12-gloria', title: 'Pedi ver a glória', verses: 'Êxodo 33:12-23' },
  { id: '13-deserto', title: 'Quarenta anos, e o povo reclamou', verses: 'Números 14' },
  { id: '14-nebo', title: 'Vi a terra de longe', verses: 'Deuteronômio 34:1-8' }
] as const;

export const STAGES: Stage[] = [
  {
    id: '01-arbusto',
    title: 'O arbusto que ardia',
    era: 'Êxodo 3:1-6',
    scene: 'sarça',
    ready: true,
    beats: [
      {
        id: 'a',
        kind: 'narracao',
        text: 'Oitenta anos. O rebanho do sogro. Um monte qualquer no deserto.',
        clip: '/vozes/j-01-arbusto-a.mp3',
        seconds: 4.8
      },
      {
        id: 'b',
        kind: 'narracao',
        text: 'E então o fogo que não gastava a madeira.',
        clip: '/vozes/j-01-arbusto-b.mp3',
        seconds: 2.6
      },
      {
        id: 'c',
        kind: 'fala',
        text: 'Eu estava com o rebanho quando vi um arbusto que ardia e não se consumia. Tirei o calçado, porque o chão tinha mudado de dono.',
        reference: 'Êxodo 3:1-4',
        clip: '/vozes/moises-01.mp3',
        seconds: 8
      },
      {
        id: 'd',
        kind: 'narracao',
        text: 'Ele tirou o calçado. O chão tinha mudado de dono.',
        clip: '/vozes/j-01-arbusto-c.mp3',
        seconds: 3.7
      }
    ]
  }
];

export function stageOf(id: string): Stage | null {
  return STAGES.find((stage) => stage.id === id) ?? null;
}

export const FIRST_STAGE = STAGES[0];
