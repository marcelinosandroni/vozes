import { describe, expect, it } from 'vitest';
import { normaliseEmail, validateEmail } from '$features/conta/domain/email';

describe('e-mail normalisation', () => {
  it('trims the ends and lower-cases the whole address', () => {
    expect(normaliseEmail('  Maria.Silva@Exemplo.COM  ')).toBe('maria.silva@exemplo.com');
  });

  it('leaves an already normalised address untouched', () => {
    expect(normaliseEmail('maria@exemplo.com')).toBe('maria@exemplo.com');
  });
});

describe('e-mail validation', () => {
  it.each([
    'maria@exemplo.com',
    'maria.silva@exemplo.com.br',
    'maria+boletim@sub.exemplo.co',
    "o'neil@exemplo.com",
    'a@b.co'
  ])('accepts %s', (address) => {
    expect(validateEmail(address)).toEqual({ ok: true, email: address });
  });

  it('accepts an address with surrounding spaces by normalising first', () => {
    expect(validateEmail('  Maria@Exemplo.com ')).toEqual({ ok: true, email: 'maria@exemplo.com' });
  });

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['maria', 'at'],
    ['maria@', 'domain'],
    ['@exemplo.com', 'local'],
    ['maria@@exemplo.com', 'at'],
    ['maria silva@exemplo.com', 'whitespace'],
    ['maria\t@exemplo.com', 'whitespace'],
    ['.maria@exemplo.com', 'local'],
    ['maria.@exemplo.com', 'local'],
    ['ma..ria@exemplo.com', 'local'],
    ['maria@exemplo', 'domain'],
    ['maria@.com', 'domain'],
    ['maria@exemplo.', 'domain'],
    ['maria@exemplo..com', 'domain'],
    ['maria@-exemplo.com', 'domain'],
    ['maria@exemplo-.com', 'domain'],
    ['maria@exemplo.c', 'tld'],
    ['maria@exemplo.c0m', 'tld'],
    ['maria@exemplo.com9', 'tld'],
    ['josé@exemplo.com', 'local']
  ])('rejects %s naming %s', (address, problem) => {
    expect(validateEmail(address)).toEqual({ ok: false, problem });
  });

  it('accepts a local part of 64 characters and rejects 65', () => {
    const local = 'a'.repeat(64);
    expect(validateEmail(`${local}@exemplo.com`).ok).toBe(true);
    expect(validateEmail(`${'a'.repeat(65)}@exemplo.com`)).toEqual({ ok: false, problem: 'local' });
  });

  it('accepts a label of 63 characters and rejects 64', () => {
    const label = 'a'.repeat(63);
    expect(validateEmail(`maria@${label}.com`).ok).toBe(true);
    expect(validateEmail(`maria@${'a'.repeat(64)}.com`)).toEqual({ ok: false, problem: 'domain' });
  });

  it('rejects an address past the SMTP ceiling before anything else', () => {
    const tooLong = `${'a'.repeat(70)}@${'b'.repeat(180)}.com`;
    expect(validateEmail(tooLong)).toEqual({ ok: false, problem: 'too_long' });
  });

  it('returns the normalised address, never the raw one', () => {
    const result = validateEmail(' Maria@Exemplo.com');
    expect(result.ok && result.email).toBe('maria@exemplo.com');
  });
});
