import { describe, expect, it } from 'vitest';
import {
  NON_CHARACTER_VOICES,
  VOICE_PROFILES,
  characterProfiles,
  describeVoice,
  directionMatchesGender,
  isCharacter,
  profileOf
} from '$features/vozes/domain/voice-profiles';
import { VOICES } from '$features/vozes/domain/voices';

describe('perfis de voz', () => {
  it('todo personagem do app tem perfil, e todo perfil tem personagem', () => {
    const ids = VOICES.map((v) => v.id).sort();
    const perfis = characterProfiles()
      .map((p) => p.id)
      .sort();
    expect(perfis).toEqual(ids);
  });

  it('perfil sem personagem precisa estar declarado como não-personagem', () => {
    // a falha anterior vinha daqui: uma voz nova que não é gente quebrava a bijeção sem dizer por quê
    const orfaos = VOICE_PROFILES.filter(
      (perfil) => isCharacter(perfil) && !VOICES.some((voz) => voz.id === perfil.id)
    );
    expect(
      orfaos.map((p) => p.id),
      'declare a voz em NON_CHARACTER_VOICES se ela não for personagem'
    ).toEqual([]);

    for (const id of NON_CHARACTER_VOICES) {
      expect(profileOf(id), `${id} declarado mas ausente do arquivo`).not.toBeNull();
    }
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
    const moises = profileOf('moises') as unknown as {
      measured_f0_hz?: number;
      measured_gender?: string;
    };
    expect(moises.measured_gender).toBe('homem');
    expect(moises.measured_f0_hz).toBeLessThan(158);
  });
});
describe('parâmetros de geração', () => {
  it('toda voz já gerada registra semente e parâmetros completos', () => {
    // só entra quem tem áudio próprio provado; narrador e convite gravam por etapa/página
    const geradas = characterProfiles().filter(
      (v) => (v as unknown as { generation?: { wav_sha256?: string } }).generation?.wav_sha256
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
