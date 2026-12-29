/**
 * POST /api/vozes/chat — the HTTP shell around `answerWithVoice`.
 *
 * Kept apart from the route file so the request contract (400s, never leaking provider
 * text) is testable without a server. Errors are always the fixed local refusal.
 */
import { z } from 'zod';
import {
  answerWithVoice,
  CHAT_MAX_CHARS,
  CHAT_MAX_MESSAGES,
  type ChatConfig
} from '../domain/chat';
import { reply, type ReplyMode } from '../domain/reply';
import { VOICE_PROFILES } from '../domain/voice-profiles';
import { VOICES } from '../domain/voices';

const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(CHAT_MAX_CHARS)
});

const chatBodySchema = z.object({
  voiceId: z.string().min(1),
  mensagens: z
    .array(chatMessageSchema)
    .min(1)
    .max(CHAT_MAX_MESSAGES)
    .refine((mensagens) => mensagens.at(-1)?.role === 'user', {
      message: 'a última mensagem precisa ser do usuário'
    }),
  modo: z.enum(['consolar', 'entender', 'perguntar']).optional()
});

const jsonResponse = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });

export async function chatEndpoint(request: Request, config: ChatConfig): Promise<Response> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonResponse({ erro: 'corpo inválido' }, 400);
  }

  const parsed = chatBodySchema.safeParse(raw);
  if (!parsed.success) return jsonResponse({ erro: 'corpo inválido' }, 400);

  const voice = VOICES.find((entry) => entry.id === parsed.data.voiceId);
  if (!voice) return jsonResponse({ erro: 'voz desconhecida' }, 400);

  const modo: ReplyMode = parsed.data.modo ?? 'consolar';

  try {
    const answer = await answerWithVoice({
      voice,
      profiles: VOICE_PROFILES,
      mensagens: parsed.data.mensagens,
      mode: modo,
      config
    });
    return jsonResponse(answer, 200);
  } catch {
    const lastUser = [...parsed.data.mensagens].reverse().find((entry) => entry.role === 'user');
    const local = reply(voice, modo, lastUser?.content ?? '');
    return jsonResponse({ ...local, fonte: 'texto' }, 200);
  }
}
