/**
 * Sign-out — one row, deleted by the hash of the token the browser sent. A token that is
 * already gone is not an error: signing out twice is a normal thing to do.
 */

import { hashToken } from '../domain/session';
import type { SessionRepository } from './ports';

export class SignOut {
  constructor(private readonly sessions: SessionRepository) {}

  async execute(token: string | null | undefined): Promise<void> {
    if (!token) return;
    await this.sessions.deleteByTokenHash(hashToken(token));
  }
}
