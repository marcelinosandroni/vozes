import { beforeEach, describe, expect, it } from 'vitest';
import { SignUp } from '$features/conta/application/sign-up';
import { hashToken } from '$features/conta/domain/session';
import {
  MemorySessionRepository,
  MemoryUserRepository,
  RecordingHasher,
  emptyStore,
  type Store
} from './fakes';

const NOW = new Date('2026-12-12T12:00:00.000Z');

function setup() {
  const store: Store = emptyStore();
  const users = new MemoryUserRepository(store);
  const sessions = new MemorySessionRepository(store);
  const hasher = new RecordingHasher();
  const signUp = new SignUp(users, sessions, hasher);
  return { store, users, sessions, hasher, signUp };
}

describe('sign-up', () => {
  let context: ReturnType<typeof setup>;

  beforeEach(() => {
    context = setup();
  });

  it('creates the account and a session for it', async () => {
    const result = await context.signUp.execute({
      email: '  Maria@Exemplo.com ',
      password: 'cavalo-vermelho-11',
      displayName: '  Maria   Silva ',
      now: NOW
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.user.email).toBe('maria@exemplo.com');
    expect(result.user.displayName).toBe('Maria Silva');
    expect(result.session.expiresAt.getTime() - NOW.getTime()).toBe(30 * 24 * 60 * 60 * 1000);

    // The stored row carries a hash of the password and never the password.
    const stored = await context.users.findByEmail('maria@exemplo.com');
    expect(stored?.passwordHash).not.toContain('cavalo-vermelho-11');
    expect(context.hasher.hashed).toEqual(['cavalo-vermelho-11']);

    // The session row is keyed by the hash of the token, never the token.
    const row = context.store.sessions.get(hashToken(result.session.token));
    expect(row?.userId).toBe(result.user.id);
    expect(context.store.sessions.has(result.session.token)).toBe(false);
  });

  it('rejects a duplicate e-mail and creates no second account', async () => {
    const input = { email: 'maria@exemplo.com', password: 'cavalo-vermelho-11', now: NOW };

    const first = await context.signUp.execute(input);
    const second = await context.signUp.execute(input);

    expect(first.ok).toBe(true);
    expect(second).toEqual({
      ok: false,
      error: 'duplicate',
      message: 'Já existe uma conta com este e-mail. Entre em vez de criar outra.'
    });
    expect(context.store.users.size).toBe(1);
    // Only the first attempt opened a session.
    expect(context.store.sessions.size).toBe(1);
  });

  it('treats a differently cased duplicate as the same account', async () => {
    await context.signUp.execute({
      email: 'maria@exemplo.com',
      password: 'cavalo-vermelho-11',
      now: NOW
    });
    const second = await context.signUp.execute({
      email: 'MARIA@Exemplo.COM',
      password: 'cavalo-vermelho-11',
      now: NOW
    });

    expect(second.ok).toBe(false);
    expect(context.store.users.size).toBe(1);
  });

  it('rejects a short password without creating anything', async () => {
    const result = await context.signUp.execute({
      email: 'maria@exemplo.com',
      password: 'curta11',
      now: NOW
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBe('password');
    expect(result.message).toContain('10 caracteres');
    expect(context.store.users.size).toBe(0);
    expect(context.hasher.hashed).toEqual([]);
  });

  it('rejects a malformed e-mail before hashing anything', async () => {
    const result = await context.signUp.execute({
      email: 'maria@exemplo',
      password: 'cavalo-vermelho-11',
      now: NOW
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBe('email');
    expect(context.store.users.size).toBe(0);
    expect(context.hasher.hashed).toEqual([]);
  });

  it('never puts the password in the answer', async () => {
    const result = await context.signUp.execute({
      email: 'maria@exemplo.com',
      password: 'curta11',
      now: NOW
    });

    expect(JSON.stringify(result)).not.toContain('curta11');
  });

  it('accepts an account with no display name', async () => {
    const result = await context.signUp.execute({
      email: 'maria@exemplo.com',
      password: 'cavalo-vermelho-11',
      displayName: '   ',
      now: NOW
    });

    expect(result.ok && result.user.displayName).toBe(null);
  });
});
