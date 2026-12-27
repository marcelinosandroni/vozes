/**
 * POST /api/vozes/chat — model-backed answer in the voice's own personality.
 *
 * Env is read at runtime (`$env/dynamic/private`), never inlined at build: the Vercel
 * deployment sets it per environment. With no key the endpoint still answers — through
 * the local engine in `reply.ts`, with `fonte: 'texto'`.
 */
import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import { chatEndpoint } from '$features/vozes/application/chat-endpoint';
import type { RequestHandler } from './$types';

export const prerender = false;

export const POST: RequestHandler = async ({ request }) => {
  const response = await chatEndpoint(request, {
    apiKey: env.OPENCODE_GO_API_KEY,
    baseUrl: env.OPENCODE_GO_BASE_URL,
    model: env.VOZES_CHAT_MODEL
  });

  return json(await response.json(), {
    status: response.status,
    headers: { 'cache-control': 'no-store' }
  });
};
