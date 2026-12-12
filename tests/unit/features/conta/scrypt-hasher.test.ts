import { describe, expect, it } from 'vitest';
import { ScryptPasswordHasher } from '$features/conta/infrastructure/scrypt-hasher';

const PASSWORD = 'cavalo-vermelho-11';

describe('scrypt hasher', () => {
  const hasher = new ScryptPasswordHasher();

  it('verifies the password it hashed', async () => {
    const stored = await hasher.hash(PASSWORD);
    expect(await hasher.verify(PASSWORD, stored)).toBe(true);
  });

  it('rejects the wrong password and any prefix of it', async () => {
    const stored = await hasher.hash(PASSWORD);
    expect(await hasher.verify('cavalo-vermelho-12', stored)).toBe(false);
    expect(await hasher.verify('cavalo-vermelho-1', stored)).toBe(false);
    expect(await hasher.verify('', stored)).toBe(false);
  });

  it('salts every hash, so two equal passwords look different', async () => {
    const first = await hasher.hash(PASSWORD);
    const second = await hasher.hash(PASSWORD);

    expect(first).not.toBe(second);
    expect(await hasher.verify(PASSWORD, second)).toBe(true);
  });

  it('never stores the password itself', async () => {
    const stored = await hasher.hash(PASSWORD);
    expect(stored).not.toContain(PASSWORD);
    expect(stored.startsWith('scrypt$16384$8$1$')).toBe(true);
  });

  it('treats a malformed stored value as a failed login, never as a pass', async () => {
    for (const broken of [
      '',
      'nonsense',
      'scrypt$1$2$3',
      'bcrypt$a$b$c$d$e',
      'scrypt$x$8$1$c2FsdA==$a2V5'
    ]) {
      await expect(hasher.verify(PASSWORD, broken)).resolves.toBe(false);
    }
  });

  it('refuses a hash whose stored parameters do not match the algorithm', async () => {
    const stored = await hasher.hash(PASSWORD);
    const weakened = stored.replace('$16384$', '$1024$');
    expect(await hasher.verify(PASSWORD, weakened)).toBe(false);
  });

  it('normalises nothing away: a trailing space is a different password', async () => {
    const stored = await hasher.hash(PASSWORD);
    expect(await hasher.verify(`${PASSWORD} `, stored)).toBe(false);
  });
});
