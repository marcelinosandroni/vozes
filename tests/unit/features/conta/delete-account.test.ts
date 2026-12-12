import { beforeEach, describe, expect, it } from 'vitest';
import { DeleteAccount } from '$features/conta/application/delete-account';
import { CurrentUser } from '$features/conta/application/current-user';
import { SaveProgress } from '$features/conta/application/save-progress';
import { SignIn } from '$features/conta/application/sign-in';
import { SignUp } from '$features/conta/application/sign-up';
import {
  MemoryProgressRepository,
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
  const progress = new MemoryProgressRepository(store, () => NOW);
  const hasher = new RecordingHasher();

  return {
    store,
    users,
    sessions,
    hasher,
    signUp: new SignUp(users, sessions, hasher),
    signIn: new SignIn(users, sessions, hasher),
    saveProgress: new SaveProgress(progress),
    deleteAccount: new DeleteAccount(users),
    currentUser: new CurrentUser(sessions, users)
  };
}

describe('delete account', () => {
  let context: ReturnType<typeof setup>;
  let userId: string;
  let token: string;

  beforeEach(async () => {
    context = setup();
    const signedUp = await context.signUp.execute({ email: EMAIL, password: PASSWORD, now: NOW });
    if (!signedUp.ok) throw new Error('sign-up failed in setup');
    userId = signedUp.user.id;
    token = signedUp.session.token;

    await context.saveProgress.execute({
      userId,
      kind: 'path',
      ref: 'state',
      payload: { day: 4 }
    });
  });

  it('removes the person, their sessions and their progress', async () => {
    expect(context.store.users.size).toBe(1);
    expect(context.store.sessions.size).toBe(1);
    expect(context.store.progress.size).toBe(1);

    await context.deleteAccount.execute(userId);

    expect(context.store.users.size).toBe(0);
    expect(context.store.sessions.size).toBe(0);
    expect(context.store.progress.size).toBe(0);
  });

  it('leaves the account unusable: the password no longer opens anything', async () => {
    await context.deleteAccount.execute(userId);

    const attempt = await context.signIn.execute({ email: EMAIL, password: PASSWORD, now: NOW });
    expect(attempt).toEqual({ ok: false, message: 'E-mail ou senha não conferem.' });
  });

  it('leaves a stale cookie with no power', async () => {
    await context.deleteAccount.execute(userId);

    expect(await context.currentUser.execute(token, NOW)).toBe(null);
  });

  it('frees the e-mail for a new account', async () => {
    await context.deleteAccount.execute(userId);

    const again = await context.signUp.execute({ email: EMAIL, password: PASSWORD, now: NOW });
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    expect(again.user.id).not.toBe(userId);
  });

  it('is idempotent: deleting twice is not an error', async () => {
    await context.deleteAccount.execute(userId);
    await expect(context.deleteAccount.execute(userId)).resolves.toBeUndefined();
  });
});
