/**
 * Personalidade e tipo de voz de cada personagem — a referência que não se perde.
 *
 * O áudio é gerado a partir de `direction` e `transcript` deste arquivo, e a voz do app precisa
 * casar com o que o texto bíblico diz sobre a pessoa: homem com voz de homem, idade, timbre, ritmo
 * e emoção. Mexer aqui é o único jeito de mudar uma voz; regravar sem mudar aqui deixa o app e a
 * gravação discordando.
 */
import data from './voice-profiles.json';

export type VoiceProfileEntry = {
  id: string;
  name: string;
  gender: 'homem' | 'mulher';
  age: string;
  timbre: string;
  pace: string;
  emotion: string;
  anchor: string;
  direction: string;
  transcript: string;
};

export const VOICE_PROFILES: VoiceProfileEntry[] = data.voices as VoiceProfileEntry[];

/**
 * Vozes que não são personagem: a saudação da primeira visita e o narrador das jornadas.
 *
 * Existe como lista nomeada porque a alternativa já custou caro — quando o narrador entrou, dois
 * testes quebraram com mensagem confusa ("todo perfil tem personagem"). Agora quem adiciona uma voz
 * que não é gente declara aqui, e quem adiciona um personagem não mexe.
 */
export const NON_CHARACTER_VOICES = ['convite', 'narrador'] as const;

export function isCharacter(profile: VoiceProfileEntry): boolean {
  return !(NON_CHARACTER_VOICES as readonly string[]).includes(profile.id);
}

/** Só os personagens, na ordem do arquivo — o que a tela mostra e o testes comparam. */
export function characterProfiles(): VoiceProfileEntry[] {
  return VOICE_PROFILES.filter(isCharacter);
}

export function profileOf(id: string): VoiceProfileEntry | null {
  return VOICE_PROFILES.find((voice) => voice.id === id) ?? null;
}

/** Linha curta para a tela: `homem · oitenta anos · grave, rachado`. */
export function describeVoice(profile: VoiceProfileEntry): string {
  return `${profile.gender} · ${profile.age} · ${profile.timbre}`;
}

/**
 * Homem tem de soar homem. O sintetizador aceita direção em texto, e a única garantia barata que
 * existe é o próprio texto dizer o gênero e a idade — por isso a checagem é sobre a direção.
 */
export function directionMatchesGender(profile: VoiceProfileEntry): boolean {
  const esperado = profile.gender === 'homem' ? /\bhomem\b/ : /\bmulher\b/;
  return esperado.test(profile.direction);
}
