/**
 * Sign-in — the use case. Two rules shape it:
 *
 * 1. The answer is always the same sentence, whether the e-mail is unknown or the
 *    password is wrong. The interface cannot tell the two apart because the use case
 *    does not either.
 * 2. The hasher runs even when the account does not exist. Returning early would make
 *    "unknown e-mail" measurably faster than "wrong password" — a timing oracle.
 */

import { validateEmail } from '../domain/email';
import { createSession, hashToken, type Session } from '../domain/session';
import type { User } from '../domain/user';
import type { PasswordHasher, SessionRepository, UserRepository } from './ports';

export const SIGN_IN_FAILED = 'E-mail ou senha não conferem.';

export type SignInInput = {
  email: string;
  password: string;
  now?: Date;
};

export type SignInResult =
  { ok: true; user: User; session: Session } | { ok: false; message: string };

export class SignIn {
  /**
   * A hash of a password nobody has, computed once per hasher instance and then reused.
   * It is what the comparison runs against when the account is unknown, so both paths
   * cost the same scrypt.
   */
  private dummy: Promise<string> | null = null;

  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher
  ) {}

  async execute(input: SignInInput): Promise<SignInResult> {
    const now = input.now ?? new Date();
    const email = validateEmail(input.email);

    // A malformed address cannot match an account, but the hasher still runs.
    const user = email.ok ? await this.users.findByEmail(email.email) : null;
    const stored = user?.passwordHash ?? (await this.dummyHash());
    const matches = await this.hasher.verify(input.password, stored);

    if (!email.ok || user === null || !matches) {
      return { ok: false, message: SIGN_IN_FAILED };
    }

    // Housekeeping on the way through: expired sessions are rows nobody can use.
    await this.sessions.deleteExpired(now);

    const session = createSession(now);
    await this.sessions.create({
      userId: user.id,
      tokenHash: hashToken(session.token),
      expiresAt: session.expiresAt
    });

    return { ok: true, user, session };
  }

  private dummyHash(): Promise<string> {
    this.dummy ??= this.hasher.hash('vozes-placeholder-that-is-never-a-password');
    return this.dummy;
  }
}
