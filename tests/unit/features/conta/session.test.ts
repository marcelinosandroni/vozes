import { describe, expect, it } from 'vitest';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  SESSION_TTL_DAYS,
  createSession,
  createSessionToken,
  hashToken,
  isExpired,
  isUsable,
  sessionCookieOptions
} from '$features/conta/domain/session';

const NOW = new Date('2026-12-12T12:00:00.000Z');
const DAY = 24 * 60 * 60 * 1000;

describe('session tokens', () => {
  it('issues a UUIDv4 and never the same one twice', () => {
    const tokens = new Set(Array.from({ length: 500 }, () => createSessionToken()));
    expect(tokens.size).toBe(500);
    for (const token of tokens) {
      expect(token).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      );
    }
  });

  it('stores only a hash: the same token always hashes the same way', () => {
    const token = createSessionToken();
    const hash = hashToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).toBe(hash);
    expect(hash).not.toContain(token);
    expect(hashToken(`${token}x`)).not.toBe(hash);
  });
});

describe('session expiry', () => {
  it('expires thirty days after it is created', () => {
    const session = createSession(NOW);
    expect(session.expiresAt.getTime() - NOW.getTime()).toBe(30 * DAY);
    expect(SESSION_TTL_DAYS).toBe(30);
  });

  it('is alive one millisecond before and dead at the exact instant', () => {
    const expiresAt = new Date(NOW.getTime() + DAY);
    expect(isExpired(expiresAt, new Date(expiresAt.getTime() - 1))).toBe(false);
    expect(isExpired(expiresAt, expiresAt)).toBe(true);
    expect(isExpired(expiresAt, new Date(expiresAt.getTime() + 1))).toBe(true);
  });

  it('treats a missing session as unusable and a live one as usable', () => {
    expect(isUsable(null, NOW)).toBe(false);
    expect(isUsable({ expiresAt: new Date(NOW.getTime() + DAY) }, NOW)).toBe(true);
    expect(isUsable({ expiresAt: NOW }, NOW)).toBe(false);
  });

  it('survives a clock that steps backwards instead of deleting the session', () => {
    const session = createSession(NOW);
    const earlier = new Date(NOW.getTime() - 1000);
    expect(isExpired(session.expiresAt, earlier)).toBe(false);
  });
});

describe('session cookie', () => {
  it('is httpOnly, lax and thirty days long', () => {
    const options = sessionCookieOptions(true);
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe('lax');
    expect(options.maxAge).toBe(SESSION_MAX_AGE_SECONDS);
    expect(options.maxAge).toBe(2_592_000);
    expect(options.path).toBe('/');
    expect(SESSION_COOKIE).toBe('vozes.sessao');
  });

  it('is secure in production and only then', () => {
    expect(sessionCookieOptions(true).secure).toBe(true);
    expect(sessionCookieOptions(false).secure).toBe(false);
  });
});
