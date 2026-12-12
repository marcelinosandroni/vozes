/**
 * scrypt hashing, from `node:crypto`. No bcrypt dependency, no native build.
 *
 * Stored format — `scrypt$N$r$p$salt$key`, base64 — carries its own parameters, so old
 * hashes keep verifying after the cost is raised. Verification is `timingSafeEqual`,
 * never `===`: a comparison that stops at the first wrong byte tells an attacker how
 * many bytes were right.
 */

import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { PasswordHasher } from '../application/ports';

const scryptAsync = promisify(scrypt) as (
  password: string | Buffer,
  salt: string | Buffer,
  keylen: number
) => Promise<Buffer>;

/** 2^14 · 8 · 1 — about 16 MiB and a few dozen milliseconds. OWASP's floor. */
export const SCRYPT_N = 16_384;
export const SCRYPT_R = 8;
export const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;
const PREFIX = 'scrypt';

async function derive(password: string, salt: Buffer): Promise<Buffer> {
  return scryptAsync(password.normalize('NFKC'), salt, KEY_LENGTH);
}

export class ScryptPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES);
    const key = await derive(password, salt);
    return [
      PREFIX,
      SCRYPT_N,
      SCRYPT_R,
      SCRYPT_P,
      salt.toString('base64'),
      key.toString('base64')
    ].join('$');
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const parsed = parse(stored);
    // A malformed row is a failed login, never a thrown error and never a passing one.
    if (parsed === null) return false;

    const key = await derive(password, parsed.salt);
    if (key.length !== parsed.key.length) return false;
    return timingSafeEqual(key, parsed.key);
  }
}

type ParsedHash = { salt: Buffer; key: Buffer };

function parse(stored: string): ParsedHash | null {
  const parts = stored.split('$');
  if (parts.length !== 6) return null;
  const [prefix, n, r, p, salt, key] = parts;
  if (prefix !== PREFIX) return null;
  if (Number(n) !== SCRYPT_N || Number(r) !== SCRYPT_R || Number(p) !== SCRYPT_P) {
    // Parameters other than ours would need a different scrypt call; refuse rather than
    // verify something weaker than the row claims.
    return null;
  }
  if (salt === '' || key === '') return null;
  return { salt: Buffer.from(salt, 'base64'), key: Buffer.from(key, 'base64') };
}
