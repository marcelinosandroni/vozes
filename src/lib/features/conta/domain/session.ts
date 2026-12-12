/**
 * Session — pure domain. A token the browser keeps, a hash the database keeps, and the
 * arithmetic that decides when both stop mattering.
 *
 * `randomUUID` comes from the platform's crypto, not from a framework: 122 bits, no
 * dependency, no seeded state to get wrong.
 */

import { createHash, randomUUID } from 'node:crypto';

export const SESSION_TTL_DAYS = 30;
/** The cookie carries the token; the name is stable so a stale one can be cleared. */
export const SESSION_COOKIE = 'vozes.sessao';
export const SESSION_MAX_AGE_SECONDS = SESSION_TTL_DAYS * 24 * 60 * 60;

export type Session = {
  token: string;
  expiresAt: Date;
};

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function createSessionToken(): string {
  return randomUUID();
}

/** A brand new session: opaque token, thirty days from now. */
export function createSession(now: Date = new Date()): Session {
  return {
    token: createSessionToken(),
    expiresAt: addDays(now, SESSION_TTL_DAYS)
  };
}

/** Expiry is inclusive of the instant: at `expiresAt` the session is already dead. */
export function isExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt.getTime() <= now.getTime();
}

/** Only the hash is stored, so a leaked table is not a leaked set of sessions. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Cookie settings, in one place so no route can quietly relax one of them:
 * `httpOnly` keeps it away from scripts, `lax` survives a normal link but not a
 * cross-site POST, and `secure` is on wherever the transport is HTTPS.
 */
export function sessionCookieOptions(secure: boolean) {
  return {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure,
    maxAge: SESSION_MAX_AGE_SECONDS
  } as const;
}

/** A session is only usable when both halves agree. */
export function isUsable(session: { expiresAt: Date } | null, now: Date = new Date()): boolean {
  return session !== null && !isExpired(session.expiresAt, now);
}
