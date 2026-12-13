/**
 * A máquina de beats da jornada: onde estou, o que está falando, já acabou.
 *
 * Pura de propósito — dá para testar a narrativa sem áudio, sem GPU e sem navegador.
 */
import type { Beat, Stage } from './stages';

export type PlayerState = {
  stage: Stage;
  index: number;
  playing: boolean;
  finished: boolean;
};

export function createPlayer(stage: Stage): {
  get state(): PlayerState;
  next(): PlayerState;
  back(): PlayerState;
  play(): PlayerState;
  pause(): PlayerState;
  restart(): PlayerState;
  beat(): Beat;
} {
  let index = 0;
  let playing = false;

  const snapshot = (): PlayerState => ({
    stage,
    index,
    playing,
    finished: index >= stage.beats.length
  });

  return {
    get state() {
      return snapshot();
    },
    beat() {
      return stage.beats[Math.min(index, stage.beats.length - 1)];
    },
    next() {
      index = Math.min(index + 1, stage.beats.length);
      if (index >= stage.beats.length) playing = false;
      return snapshot();
    },
    back() {
      index = Math.max(0, index - 1);
      return snapshot();
    },
    play() {
      if (index >= stage.beats.length) index = 0;
      playing = true;
      return snapshot();
    },
    pause() {
      playing = false;
      return snapshot();
    },
    restart() {
      index = 0;
      playing = false;
      return snapshot();
    }
  };
}

/** Quanto falta, aproximado: soma das durações medidas a partir do beat atual. */
export function remainingSeconds(stage: Stage, index: number): number {
  return stage.beats.slice(index).reduce((total, beat) => total + (beat.seconds || 0), 0);
}
