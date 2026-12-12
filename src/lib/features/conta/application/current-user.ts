/**
 * Who is asking — the one question `hooks.server.ts` needs answered, and the profile
 * view the account page needs once it knows.
 *
 * The token comes from a cookie, so it is untrusted input: hash it, look it up, and
 * check the clock. Anything else (unknown token, expired row) is anonymous.
 */

import { hashToken, isExpired } from '../domain/session';
import { toProfile, type Profile, type SessionUser } from '../domain/user';
import type { SessionRepository, UserRepository } from './ports';

export class CurrentUser {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly users: UserRepository
  ) {}

  async execute(
    token: string | null | undefined,
    now: Date = new Date()
  ): Promise<SessionUser | null> {
    if (!token) return null;

    const session = await this.sessions.findByTokenHash(hashToken(token));
    if (session === null || isExpired(session.expiresAt, now)) return null;

    const user = await this.users.findById(session.userId);
    return user === null ? null : { id: user.id, email: user.email };
  }

  /** The public projection of a person, for the account page and the export. */
  async profile(userId: string): Promise<Profile | null> {
    const user = await this.users.findById(userId);
    return user === null ? null : toProfile(user);
  }
}
