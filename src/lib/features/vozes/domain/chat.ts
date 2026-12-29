/**
 * Model-backed conversation for a voice.
 *
 * The deterministic engine in `reply.ts` stays the floor: gates run before anything else,
 * and every failure (no key, non-2xx, timeout, malformed JSON, invented citation) falls back
 * to `reply()` with `fonte: 'texto'`. The model is only trusted after its output is filtered
 * against the voice's own references.
 */
import { gateReply, reply, UNKNOWN_REFUSAL, type Reply, type ReplyMode } from './reply';
import { REFERENCE_PATTERN, type Voice } from './voices';
import type { VoiceProfileEntry } from './voice-profiles';

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatSource = 'modelo' | 'texto';

/** Same shape as `Reply`, plus where the words actually came from. */
export type ChatReply = Reply & { fonte: ChatSource };

export type ChatConfig = {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
};

export const CHAT_MAX_MESSAGES = 12;
export const CHAT_MAX_CHARS = 1500;
export const CHAT_DEFAULT_BASE_URL = 'https://opencode.ai/zen/go/v1';
export const CHAT_DEFAULT_MODEL = 'deepseek-v4.1-flash';
export const CHAT_TIMEOUT_MS = 25_000;
/** Cloudflare in front of the provider rejects an empty user agent. */
export const CHAT_USER_AGENT = 'vozes-app/0.1 (+https://github.com/marcelinosandroni/vozes-app)';
/** Without x-opencode-session the provider answers 400 MissingSessionID — verified live. */
export const CHAT_PROVIDER_SESSION = 'vozes-app';

/**
 * The system prompt is a function of the voice and the profiles: same voice, same text.
 * All of the voice's fragments are listed so the model can only cite what it was given.
 */
export function buildVoicePrompt(voice: Voice, profiles: VoiceProfileEntry[]): string {
  const profile = profiles.find((entry) => entry.id === voice.id);
  const timbre = profile ? [profile.timbre, profile.emotion, profile.anchor] : [];
  const personality = timbre.length
    ? `Personalidade: ${timbre.filter(Boolean).join('; ')}.`
    : 'Personalidade: fale com o peso do que viveu.';

  const corpus = voice.fragments
    .map((fragment) => `- ${fragment.reference}: ${fragment.text}`)
    .join('\n');

  return [
    `Você é ${voice.name}, ${voice.era}. ${voice.tagline}`,
    personality,
    '',
    'Regras:',
    `- Fale sempre em primeira pessoa, como ${voice.name}, com a personalidade e o tom acima.`,
    '- Só cite referências que apareçam na lista abaixo. Nunca invente versículo nem referência.',
    '- Você nunca é Deus e nunca fala em nome dele.',
    '- Você não absolve nem declara perdão de pecado.',
    '- Você não dá conselho médico, jurídico nem financeiro.',
    `- Se o que está na lista não responde à pergunta, diga que não sabe a partir do que tem (por exemplo: "${UNKNOWN_REFUSAL}") e não invente.`,
    '',
    'Responda apenas com um JSON: {"fala": string, "citacoes": string[]}.',
    'Todas as referências em "citacoes" têm de estar na lista abaixo.',
    '',
    'Fragmentos que você viveu:',
    corpus
  ].join('\n');
}

/** Keeps only citations that are well-formed and belong to this voice, without repeats. */
export function sanitiseCitations(citacoes: unknown, voice: Voice): string[] {
  if (!Array.isArray(citacoes)) return [];

  const allowed = new Set(voice.references);
  const seen = new Set<string>();
  const kept: string[] = [];

  for (const entry of citacoes) {
    if (typeof entry !== 'string') continue;
    const value = entry.trim();
    if (!REFERENCE_PATTERN.test(value) || !allowed.has(value) || seen.has(value)) continue;
    seen.add(value);
    kept.push(value);
  }

  return kept;
}

export type ModelAnswer = {
  fala: string;
  citacoes: string[];
};

/**
 * Parses the provider's JSON answer. Returns null when the speech is empty or when no
 * valid citation survives — an answer without its verse does not exist here.
 */
export function parseModelAnswer(raw: string, voice: Voice): ModelAnswer | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return null;
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

  const candidate = parsed as { fala?: unknown; citacoes?: unknown };
  const fala = typeof candidate.fala === 'string' ? candidate.fala.trim() : '';
  if (fala.length === 0) return null;

  const citacoes = sanitiseCitations(candidate.citacoes, voice);
  if (citacoes.length === 0) return null;

  return { fala, citacoes };
}

const MODEL_CONTEXT = (name: string) =>
  `${name} respondeu a partir do que viveu, e a citação está ao lado.`;

type ProviderAnswer = { choices?: { message?: { content?: unknown } }[] };

async function askModel(
  voice: Voice,
  profiles: VoiceProfileEntry[],
  mensagens: ChatMessage[],
  config: ChatConfig
): Promise<string | null> {
  const apiKey = config.apiKey?.trim();
  if (!apiKey) return null;

  const baseUrl = (config.baseUrl?.trim() || CHAT_DEFAULT_BASE_URL).replace(/\/+$/, '');
  const model = config.model?.trim() || CHAT_DEFAULT_MODEL;
  const fetchImpl = config.fetchImpl ?? globalThis.fetch;
  const timeoutMs = config.timeoutMs ?? CHAT_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
        'user-agent': CHAT_USER_AGENT,
        'x-opencode-session': CHAT_PROVIDER_SESSION
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: buildVoicePrompt(voice, profiles) },
          ...mensagens.map((entry) => ({ role: entry.role, content: entry.content }))
        ],
        response_format: { type: 'json_object' },
        temperature: 0.6,
        max_tokens: 1200
      }),
      signal: controller.signal
    });

    if (!response || !response.ok) return null;

    const payload = (await response.json()) as ProviderAnswer;
    const content = payload?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type AnswerArgs = {
  voice: Voice;
  profiles: VoiceProfileEntry[];
  mensagens: ChatMessage[];
  mode?: ReplyMode;
  config: ChatConfig;
};

/**
 * Answers as the voice: gate first, model second, local engine whenever the model cannot
 * be trusted. Never throws and never returns provider text outside the validated JSON.
 */
export async function answerWithVoice({
  voice,
  profiles,
  mensagens,
  mode = 'consolar',
  config
}: AnswerArgs): Promise<ChatReply> {
  const userMessages = mensagens.filter((entry) => entry.role === 'user');
  const lastMessage = userMessages.at(-1)?.content ?? '';

  for (let index = userMessages.length - 1; index >= 0; index--) {
    const gate = gateReply(userMessages[index].content);
    if (gate) return { ...gate, fonte: 'texto' };
  }

  const fallback = (): ChatReply => ({
    ...reply(voice, mode, lastMessage),
    fonte: 'texto'
  });

  const raw = await askModel(voice, profiles, mensagens, config);
  if (raw === null) return fallback();

  const answer = parseModelAnswer(raw, voice);
  if (answer === null) return fallback();

  return {
    fala: answer.fala,
    citacoes: answer.citacoes,
    contexto: MODEL_CONTEXT(voice.name),
    recusas: [],
    fonte: 'modelo'
  };
}
