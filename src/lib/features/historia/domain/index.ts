import type { Era, EraId, Station } from './station';
import { eras } from './station';
import { primordios } from './eras/01-primordios';
import { patriarcas } from './eras/02-patriarcas';
import { exodo } from './eras/03-exodo';
import { conquista } from './eras/04-conquista';
import { reino } from './eras/05-reino';

/**
 * A later delivery adds one import and one spread. Nothing else here changes,
 * so `deliveredEras` can never claim an era whose stations do not exist.
 */
export const stations: Station[] = [...primordios, ...patriarcas, ...exodo, ...conquista, ...reino];

export const deliveredEras: Era[] = eras.filter((era) =>
  stations.some((station) => station.era === era.id)
);

export function stationsOf(era: EraId): Station[] {
  return stations.filter((station) => station.era === era);
}

export { eras };
export type { Era, EraId, Station };
