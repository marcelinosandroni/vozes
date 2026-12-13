import { spawnSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIRST_STAGE, STAGES } from '$features/jornada/domain/stages';

const ESTATICOS = join(process.cwd(), 'static');

function duracaoReal(arquivo: string): number | null {
  const saida = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arquivo],
    { encoding: 'utf8' }
  );
  if (saida.status !== 0) return null;
  const valor = Number.parseFloat(saida.stdout.trim());
  return Number.isFinite(valor) ? valor : null;
}

/**
 * O áudio da jornada é referência, não suposição: se um arquivo faltar, o beat fica mudo e ninguém
 * percebe até alguém ouvir. Se a duração registrada divergir, os controles mentem sobre o tempo.
 */
describe('áudio das etapas', () => {
  const beats = STAGES.flatMap((etapa) => etapa.beats.map((beat) => ({ etapa, beat })));

  it('todo beat aponta para um arquivo que existe e tem tamanho de áudio', () => {
    for (const { etapa, beat } of beats) {
      const caminho = join(ESTATICOS, beat.clip.replace(/^\//, ''));
      expect(beat.clip.startsWith('/vozes/'), `${etapa.id}/${beat.id} fora de /vozes`).toBe(true);

      const info = statSync(caminho, { throwIfNoEntry: false });
      expect(info, `${etapa.id}/${beat.id}: arquivo ausente (${caminho})`).toBeDefined();
      expect(info!.size, `${etapa.id}/${beat.id}: arquivo vazio`).toBeGreaterThan(5_000);
    }
  });

  it('a duração registrada bate com o arquivo, com folga de meio segundo', () => {
    const semFfprobe = beats.every(
      ({ beat }) => duracaoReal(join(ESTATICOS, beat.clip.replace(/^\//, ''))) === null
    );
    if (semFfprobe) {
      // ambiente sem ffprobe (CI mínimo): o teste de existência acima já rodou
      return;
    }

    for (const { etapa, beat } of beats) {
      const real = duracaoReal(join(ESTATICOS, beat.clip.replace(/^\//, '')));
      expect(real, `${etapa.id}/${beat.id}: ffprobe não leu`).not.toBeNull();
      expect(
        Math.abs(real! - beat.seconds),
        `${etapa.id}/${beat.id}: registrado ${beat.seconds}s, arquivo tem ${real!.toFixed(2)}s`
      ).toBeLessThan(0.5);
    }
  });

  it('a etapa curta continua curta: ninguém estica sem perceber', () => {
    const total = FIRST_STAGE.beats.reduce((soma, beat) => soma + beat.seconds, 0);
    expect(total).toBeLessThan(30);
  });
});
