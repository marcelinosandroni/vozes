import { describe, expect, it } from 'vitest';
import { FIRST_STAGE, STAGE_PLAN, stageOf } from '$features/jornada/domain/stages';
import { createPlayer, remainingSeconds } from '$features/jornada/domain/player';

describe('jornada de Moisés', () => {
  it('o plano cabe em etapas curtas, do Egito ao Nebo', () => {
    expect(STAGE_PLAN.length).toBe(14);
    expect(STAGE_PLAN[0].id).toBe('01-arbusto');
    expect(STAGE_PLAN.at(-1)!.id).toBe('14-nebo');
    expect(new Set(STAGE_PLAN.map((e) => e.id)).size).toBe(14);
  });

  it('a primeira etapa tem narração e a fala do personagem, nesta ordem', () => {
    const kinds = FIRST_STAGE.beats.map((b) => b.kind);
    expect(kinds).toEqual(['narracao', 'narracao', 'fala', 'narracao']);
  });

  it('toda fala do personagem carrega versículo', () => {
    for (const beat of FIRST_STAGE.beats.filter((b) => b.kind === 'fala')) {
      expect(beat.reference, beat.id).toBeTruthy();
    }
  });

  it('todo beat aponta para um arquivo de voz e uma duração medida', () => {
    for (const beat of FIRST_STAGE.beats) {
      expect(beat.clip.startsWith('/vozes/')).toBe(true);
      expect(beat.seconds).toBeGreaterThan(0);
    }
  });

  it('a etapa é curta de propósito: menos de 30 segundos', () => {
    const total = FIRST_STAGE.beats.reduce((soma, b) => soma + b.seconds, 0);
    expect(total).toBeLessThan(30);
  });

  it('avança, volta e termina sem passar do fim', () => {
    const player = createPlayer(FIRST_STAGE);
    expect(player.state.index).toBe(0);

    player.next();
    player.next();
    expect(player.state.index).toBe(2);
    expect(player.beat().kind).toBe('fala');

    player.back();
    expect(player.state.index).toBe(1);

    for (let i = 0; i < 10; i++) player.next();
    expect(player.state.index).toBe(FIRST_STAGE.beats.length);
    expect(player.state.finished).toBe(true);
    expect(player.state.playing).toBe(false);
  });

  it('voltar a tocar depois do fim recomeça', () => {
    const player = createPlayer(FIRST_STAGE);
    for (let i = 0; i < 6; i++) player.next();
    expect(player.state.finished).toBe(true);

    const estado = player.play();
    expect(estado.index).toBe(0);
    expect(estado.finished).toBe(false);
    expect(estado.playing).toBe(true);
  });

  it('o tempo restante encolhe conforme avança', () => {
    const inicio = remainingSeconds(FIRST_STAGE, 0);
    const meio = remainingSeconds(FIRST_STAGE, 2);
    const fim = remainingSeconds(FIRST_STAGE, FIRST_STAGE.beats.length);
    expect(inicio).toBeGreaterThan(meio);
    expect(meio).toBeGreaterThan(fim);
    expect(fim).toBe(0);
  });

  it('etapa desconhecida devolve nulo em vez de inventar', () => {
    expect(stageOf('99-nada')).toBeNull();
    expect(stageOf('01-arbusto')).toBe(FIRST_STAGE);
  });
});
