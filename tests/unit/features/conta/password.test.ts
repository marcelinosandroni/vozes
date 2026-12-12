import { describe, expect, it } from 'vitest';
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  checkPassword
} from '$features/conta/domain/password';

describe('password policy', () => {
  it('accepts a long, unremarkable passphrase', () => {
    expect(checkPassword('cavalo-vermelho-11')).toEqual({ ok: true });
  });

  it('rejects an empty password', () => {
    expect(checkPassword('')).toEqual({ ok: false, problem: 'empty' });
  });

  it('rejects exactly one character short', () => {
    const password = 'a'.repeat(MIN_PASSWORD_LENGTH - 1);
    expect(checkPassword(password)).toEqual({ ok: false, problem: 'too_short' });
  });

  it('accepts exactly the minimum length', () => {
    expect(checkPassword('abc9d8e7f6')).toEqual({ ok: true });
  });

  it('rejects one character past the ceiling', () => {
    expect(checkPassword('a1'.repeat(MAX_PASSWORD_LENGTH / 2 + 1))).toEqual({
      ok: false,
      problem: 'too_long'
    });
  });

  it('counts characters, not UTF-16 units', () => {
    // Nine emoji are eighteen code units and nine characters: still too short.
    expect(checkPassword('🔒🔑🌿🎵📖🌱⛪🙏🕊')).toEqual({ ok: false, problem: 'too_short' });
  });

  it('rejects a password that is in the denylist', () => {
    expect(checkPassword('qwertyuiop')).toEqual({ ok: false, problem: 'denied' });
    expect(checkPassword('QWERTYUIOP')).toEqual({ ok: false, problem: 'denied' });
  });

  it('rejects one character repeated', () => {
    expect(checkPassword('bbbbbbbbbbbb')).toEqual({ ok: false, problem: 'repeat' });
  });

  it('rejects a short block repeated to fill the box', () => {
    expect(checkPassword('abcabcabcabc')).toEqual({ ok: false, problem: 'repeat' });
    expect(checkPassword('senhasenhasenha')).toEqual({ ok: false, problem: 'repeat' });
  });

  it('rejects a three-times repeat inside an otherwise valid password', () => {
    expect(checkPassword('cavalo-aaa-vermelho')).toEqual({ ok: false, problem: 'repeat' });
  });

  it('rejects a straight run of the alphabet, numbers or a keyboard row', () => {
    expect(checkPassword('abcdef-1234')).toEqual({ ok: false, problem: 'sequence' });
    expect(checkPassword('123456-cavalo')).toEqual({ ok: false, problem: 'sequence' });
    expect(checkPassword('qwerty-cavalo')).toEqual({ ok: false, problem: 'sequence' });
    expect(checkPassword('zxcvbn-cavalo')).toEqual({ ok: false, problem: 'sequence' });
  });

  it('rejects a run read backwards', () => {
    expect(checkPassword('654321-cavalo')).toEqual({ ok: false, problem: 'sequence' });
  });

  it('does not silently trim: a password is the bytes that were typed', () => {
    // Nine visible characters plus two spaces: trimming would make this too short.
    expect(checkPassword(' cavalo-11 ')).toEqual({ ok: true });
  });
});
