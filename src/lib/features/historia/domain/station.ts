export type EraId =
  | 'primordios'
  | 'patriarcas'
  | 'exodo'
  | 'conquista'
  | 'reino'
  | 'profetas'
  | 'exilio'
  | 'retorno'
  | 'silencio'
  | 'encarnacao'
  | 'paixao'
  | 'igreja'
  | 'consumacao';

export type Era = {
  id: EraId;
  label: string;
  /** Reading order, 1..13. Fixed: a later era never precedes an earlier one. */
  order: number;
};

export type Station = {
  /** 1..72, sequential across eras. */
  n: number;
  era: EraId;
  title: string;
  /** "≈ 1446 a.C." or "sem data segura" when the text gives no anchor. */
  period: string;
  place: string;
  /** Real chapter:verse. The product's first rule is a citation that exists. */
  reference: string;
  verse: string;
  summary: string;
  tension: string;
  thread: string;
};

/** All 13 eras, in reading order, whether or not their stations are delivered yet. */
export const eras: Era[] = [
  { id: 'primordios', label: 'Primórdios', order: 1 },
  { id: 'patriarcas', label: 'Patriarcas', order: 2 },
  { id: 'exodo', label: 'Êxodo', order: 3 },
  { id: 'conquista', label: 'Conquista e Juízes', order: 4 },
  { id: 'reino', label: 'Reino', order: 5 },
  { id: 'profetas', label: 'Profetas', order: 6 },
  { id: 'exilio', label: 'Exílio', order: 7 },
  { id: 'retorno', label: 'Retorno', order: 8 },
  { id: 'silencio', label: 'Silêncio', order: 9 },
  { id: 'encarnacao', label: 'Encarnação', order: 10 },
  { id: 'paixao', label: 'Paixão', order: 11 },
  { id: 'igreja', label: 'Igreja', order: 12 },
  { id: 'consumacao', label: 'Consumação', order: 13 }
];

export function eraById(id: EraId): Era {
  const era = eras.find((candidate) => candidate.id === id);
  if (!era) throw new Error(`unknown era: ${id}`);
  return era;
}
