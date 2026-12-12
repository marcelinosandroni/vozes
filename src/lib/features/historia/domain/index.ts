import type { Era, EraId, Station } from './station';
import { eras } from './station';
import { primordios } from './eras/01-primordios';
import { patriarcas } from './eras/02-patriarcas';
import { exodo } from './eras/03-exodo';
import { conquista } from './eras/04-conquista';
import { reino } from './eras/05-reino';
import { profetas } from './eras/06-profetas';
import { exilio } from './eras/07-exilio';
import { retorno } from './eras/08-retorno';
import { silencio } from './eras/09-silencio';
import { encarnacao } from './eras/10-encarnacao';
import { paixao } from './eras/11-paixao';
import { igreja } from './eras/12-igreja';
import { consumacao } from './eras/13-consumacao';

/**
 * A later delivery adds one import and one spread. Nothing else here changes,
 * so `deliveredEras` can never claim an era whose stations do not exist.
 */
export const stations: Station[] = [
  ...primordios,
  ...patriarcas,
  ...exodo,
  ...conquista,
  ...reino,
  ...profetas,
  ...exilio,
  ...retorno,
  ...silencio,
  ...encarnacao,
  ...paixao,
  ...igreja,
  ...consumacao
];

export const deliveredEras: Era[] = eras.filter((era) =>
  stations.some((station) => station.era === era.id)
);

export function stationsOf(era: EraId): Station[] {
  return stations.filter((station) => station.era === era);
}

export { eras };
export type { Era, EraId, Station };
