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
    const perfis = VOICE_PROFILES.map((p) => p.id)
      .filter((id) => id !== 'convite')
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
