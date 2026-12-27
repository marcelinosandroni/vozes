/**
 * The conversation of each voice lives in `sessionStorage`, one key per voice, so switching
 * voices never erases the other conversation. Anything unreadable is ignored: a broken
 * session must never take the screen down.
 */
import type { ChatSource } from '../domain/chat';
import type { Reply } from '../domain/reply';

export type StoredTurn = {
  id: number;
  message: string;
  result: Reply;
  fonte?: ChatSource;
};

const keyFor = (voiceId: string) => `vozes:conversa:${voiceId}`;

function openStorage(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

function isReply(value: unknown): value is Reply {
  if (value === null || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.fala === null || typeof candidate.fala === 'string') &&
    Array.isArray(candidate.citacoes) &&
    candidate.citacoes.every((entry) => typeof entry === 'string') &&
    typeof candidate.contexto === 'string' &&
    Array.isArray(candidate.recusas) &&
    candidate.recusas.every((entry) => typeof entry === 'string')
  );
}

function isStoredTurn(value: unknown): value is StoredTurn {
  if (value === null || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.message === 'string' &&
    isReply(candidate.result)
  );
}

export function loadTurns(voiceId: string): StoredTurn[] {
  const storage = openStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(keyFor(voiceId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isStoredTurn) : [];
  } catch {
    return [];
  }
}

export function saveTurns(voiceId: string, turns: StoredTurn[]): void {
  const storage = openStorage();
  if (!storage) return;

  try {
    storage.setItem(keyFor(voiceId), JSON.stringify(turns));
  } catch {
    // Storage full or blocked: the conversation still lives in memory.
  }
}
