/**
 * Sign-up — the use case, not the route. Reads like the rule:
 * valid e-mail, acceptable password, store a hash, start a session, never a duplicate.
 */

import { EMAIL_MESSAGES, validateEmail } from '../domain/email';
import { PASSWORD_MESSAGES, checkPassword } from '../domain/password';
import { createSession, hashToken, type Session } from '../domain/session';
import { cleanDisplayName, type User } from '../domain/user';
import type { PasswordHasher, SessionRepository, UserRepository } from './ports';

export type SignUpInput = {
  email: string;
  password: string;
  displayName?: string | null;
  now?: Date;
};

export type SignUpFailure =
  | { ok: false; error: 'email'; message: string }
  | { ok: false; error: 'password'; message: string }
  | { ok: false; error: 'duplicate'; message: string };

export type SignUpSuccess = { ok: true; user: User; session: Session };

export type SignUpResult = SignUpSuccess | SignUpFailure;

/** One message per duplicate: an account is either created or it is not. */
const DUPLICATE_MESSAGE = 'Já existe uma conta com este e-mail. Entre em vez de criar outra.';

export class SignUp {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher
  ) {}

  async execute(input: SignUpInput): Promise<SignUpResult> {
    const email = validateEmail(input.email);
    if (!email.ok) return { ok: false, error: 'email', message: EMAIL_MESSAGES[email.problem] };

    const password = checkPassword(input.password);
    if (!password.ok) {
      return {
        ok: false,
        error: 'password',
        message: PASSWORD_MESSAGES[password.problem]
      };
    }

    const now = input.now ?? new Date();
    const passwordHash = await this.hasher.hash(input.password);

    const user = await this.users.create({
      email: email.email,
      passwordHash,
      displayName: cleanDisplayName(input.displayName)
    });

    // The unique index refused it: another request created the same account first.
    if (user === null) return { ok: false, error: 'duplicate', message: DUPLICATE_MESSAGE };

    const session = createSession(now);
    await this.sessions.create({
      userId: user.id,
      tokenHash: hashToken(session.token),
      expiresAt: session.expiresAt
    });

    return { ok: true, user, session };
  }
}
