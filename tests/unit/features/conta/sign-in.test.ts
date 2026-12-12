import { beforeEach, describe, expect, it } from 'vitest';
import { SIGN_IN_FAILED, SignIn } from '$features/conta/application/sign-in';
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
const EMAIL = 'maria@exemplo.com';
const PASSWORD = 'cavalo-vermelho-11';

function setup() {
  const store: Store = emptyStore();
  const users = new MemoryUserRepository(store);
  const sessions = new MemorySessionRepository(store);
  const hasher = new RecordingHasher();
  return {
    store,
    users,
    sessions,
    hasher,
    signUp: new SignUp(users, sessions, hasher),
    signIn: new SignIn(users, sessions, hasher)
  };
}

describe('sign-in', () => {
  let context: ReturnType<typeof setup>;

  beforeEach(async () => {
    context = setup();
    await context.signUp.execute({ email: EMAIL, password: PASSWORD, now: NOW });
    context.hasher.verified.length = 0;
  });

  it('accepts the right password and opens a fresh session', async () => {
    const result = await context.signIn.execute({ email: EMAIL, password: PASSWORD, now: NOW });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.user.email).toBe(EMAIL);
    expect(result.session.token).not.toBe('');
    expect(context.store.sessions.has(hashToken(result.session.token))).toBe(true);
    // The sign-up session is still valid: a second device does not sign out the first.
    expect(context.store.sessions.size).toBe(2);
  });

  it('accepts an e-mail typed with different case and spaces', async () => {
    const result = await context.signIn.execute({
      email: '  MARIA@Exemplo.com ',
      password: PASSWORD,
      now: NOW
    });

    expect(result.ok).toBe(true);
  });

  it('rejects the wrong password with the generic message', async () => {
    const result = await context.signIn.execute({
      email: EMAIL,
      password: 'cavalo-vermelho-12',
      now: NOW
    });

    expect(result).toEqual({ ok: false, message: SIGN_IN_FAILED });
    expect(SIGN_IN_FAILED).toBe('E-mail ou senha não conferem.');
    expect(context.store.sessions.size).toBe(1);
  });

  it('answers an unknown e-mail with exactly the same message', async () => {
    const unknown = await context.signIn.execute({
      email: 'ninguem@exemplo.com',
      password: PASSWORD,
      now: NOW
    });
    const wrong = await context.signIn.execute({
      email: EMAIL,
      password: 'cavalo-vermelho-12',
      now: NOW
    });

    expect(unknown).toEqual(wrong);
  });

  it('answers a malformed e-mail with the same message', async () => {
    const result = await context.signIn.execute({
      email: 'maria',
      password: PASSWORD,
      now: NOW
    });

    expect(result).toEqual({ ok: false, message: SIGN_IN_FAILED });
  });

  it('does the same work when the account does not exist', async () => {
    await context.signIn.execute({ email: 'ninguem@exemplo.com', password: PASSWORD, now: NOW });
    expect(context.hasher.verified).toHaveLength(1);

    await context.signIn.execute({ email: EMAIL, password: PASSWORD, now: NOW });
    expect(context.hasher.verified).toHaveLength(2);
  });

  it('never echoes the password back', async () => {
    const result = await context.signIn.execute({
      email: EMAIL,
      password: 'cavalo-vermelho-12',
      now: NOW
    });

    expect(JSON.stringify(result)).not.toContain('cavalo-vermelho-12');
  });

  it('drops sessions that have already expired on the way through', async () => {
    const later = new Date(NOW.getTime() + 31 * 24 * 60 * 60 * 1000);
    await context.signIn.execute({ email: EMAIL, password: PASSWORD, now: later });

    // The sign-up session expired a day ago and is gone; only the new one remains.
    expect(context.store.sessions.size).toBe(1);
  });
});
