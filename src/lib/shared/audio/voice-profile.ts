/**
 * Per-voice speech profile.
 *
 * The app does not ship recorded audio: it uses the system speech synthesiser, so there is no
 * network request and no player to maintain. What makes one voice feel different from another
 * is rate, pitch and what they say — that mapping lives here, pure and testable.
 */

export type VoiceProfile = {
  /** Relative speed, 0.5–2. speechSynthesis clamps outside that range. */
  rate: number;
  /** 0–2, where 1 is the system default. */
  pitch: number;
  /** One line the voice says when you ask to hear it, before the fragment itself. */
  greet: string;
};

const PROFILES: Record<string, VoiceProfile> = {
  moises: {
    rate: 0.82,
    pitch: 0.7,
    greet: 'Eu tirei um povo do Egito e passei quarenta anos no deserto.'
  },
  davi: {
    rate: 0.95,
    pitch: 1.05,
    greet: 'Eu cantei escondido numa caverna antes de cantar num palácio.'
  },
  jo: { rate: 0.78, pitch: 0.72, greet: 'Eu perdi tudo em um dia e ainda escrevi sobre manhã.' },
  ester: { rate: 1.0, pitch: 1.15, greet: 'Eu entrei num salão onde não fui chamada, e falei.' },
  rute: { rate: 1.02, pitch: 1.12, greet: 'Eu era estrangeira e colhi o que sobrava para comer.' },
  jeremias: { rate: 0.84, pitch: 0.75, greet: 'Eu chorei por uma cidade que não quis me ouvir.' },
  'maria-madalena': {
    rate: 1.0,
    pitch: 1.18,
    greet: 'Eu fui a primeira a chegar e a primeira a não acreditar.'
  },
  paulo: { rate: 1.02, pitch: 0.92, greet: 'Eu persegui antes de escrever metade das cartas.' },
  tome: { rate: 0.92, pitch: 0.98, greet: 'Eu pedi para tocar antes de dizer que cria.' }
};

export const DEFAULT_PROFILE: VoiceProfile = { rate: 0.95, pitch: 1, greet: '' };

export function profileFor(voiceId: string): VoiceProfile {
  return PROFILES[voiceId] ?? DEFAULT_PROFILE;
}

/** Which system voice to prefer: Brazilian Portuguese first, then any Portuguese. */
export function pickVoice(available: { lang: string }[]): { lang: string } | null {
  return (
    available.find((voice) => voice.lang === 'pt-BR') ??
    available.find((voice) => voice.lang.startsWith('pt')) ??
    null
  );
}
