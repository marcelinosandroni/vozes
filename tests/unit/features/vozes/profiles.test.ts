import { describe, expect, it } from 'vitest';
import {
  VOICE_PROFILES,
  describeVoice,
  directionMatchesGender,
  profileOf
} from '$features/vozes/domain/voice-profiles';
import { VOICES } from '$features/vozes/domain/voices';

describe('perfis de voz', () => {
  it('todo personagem do app tem perfil, e todo perfil tem personagem', () => {
    const ids = VOICES.map((v) => v.id).sort();
    // convite e narrador não são personagens: um é a saudação, o outro conduz a jornada
    const perfis = VOICE_PROFILES.map((p) => p.id)
      .filter((id) => id !== 'convite' && id !== 'narrador')
      .sort();
    expect(perfis).toEqual(ids);
  });

  it('a direção diz o gênero, senão o sintetizador escolhe por conta', () => {
    for (const perfil of VOICE_PROFILES) {
      expect(directionMatchesGender(perfil), `${perfil.id} sem gênero na direção`).toBe(true);
    }
  });

  it('todo personagem bíblico masculino é homem e toda mulher é mulher', () => {
    const esperado: Record<string, string> = {
      moises: 'homem',
      davi: 'homem',
      jo: 'homem',
      ester: 'mulher',
      rute: 'mulher',
      jeremias: 'homem',
      'maria-madalena': 'mulher',
      paulo: 'homem',
      tome: 'homem'
    };
    for (const [id, genero] of Object.entries(esperado)) {
      expect(profileOf(id)?.gender, id).toBe(genero);
    }
  });

  it('cada perfil guarda âncora bíblica, ritmo e emoção', () => {
    for (const perfil of VOICE_PROFILES) {
      expect(perfil.anchor.length, perfil.id).toBeGreaterThan(4);
      expect(perfil.pace.length, perfil.id).toBeGreaterThan(4);
      expect(perfil.emotion.length, perfil.id).toBeGreaterThan(4);
      expect(perfil.transcript.length, perfil.id).toBeGreaterThan(40);
    }
  });

  it('descreve a voz em uma linha curta para a tela', () => {
    const moises = profileOf('moises')!;
    expect(describeVoice(moises)).toBe('homem · oitenta anos · grave, rachado, seco de deserto');
  });

  it('o Moisés já medido continua sendo homem (F0 de 113 Hz)', () => {
    const moises = profileOf('moises') as unknown as { measured_f0_hz?: number; measured_gender?: string };
    expect(moises.measured_gender).toBe('homem');
    expect(moises.measured_f0_hz).toBeLessThan(158);
  });
});
describe('parâmetros de geração', () => {
  it('toda voz já gerada registra semente e parâmetros completos', () => {
    const geradas = VOICE_PROFILES.filter(
      (v) =>
        v.id !== 'narrador' &&
        (v as unknown as { generation?: { wav_sha256?: string } }).generation?.wav_sha256
    );
    expect(geradas.length).toBeGreaterThan(0);

    for (const voz of geradas) {
      const gen = (voz as unknown as { generation: Record<string, unknown> }).generation;
      for (const campo of [
        'seed',
        'cfg_value',
        'inference_timesteps',
        'model',
        'model_snapshot',
        'text_sha256',
        'wav_sha256',
        'ffmpeg',
        'torch',
        'device'
      ]) {
        expect(gen[campo], `${voz.id} sem ${campo}`).toBeDefined();
      }
      expect(typeof gen.seed).toBe('number');
      expect(gen.reproducible, `${voz.id} não comprovou reprodutibilidade`).toBe(true);
    }
  });

  it('o hash do texto muda se a fala mudar, senão o registro mente', async () => {
    const { createHash } = await import('node:crypto');
    const moises = profileOf('moises')!;
    const hash = (texto: string) => createHash('sha256').update(texto).digest('hex');
    const texto = `${moises.direction} ${moises.transcript}`;
    const gen = (moises as unknown as { generation: { text_sha256: string } }).generation;

    expect(hash(texto)).toBe(gen.text_sha256);
    expect(hash(texto + ' ')).not.toBe(gen.text_sha256);
  });
});
