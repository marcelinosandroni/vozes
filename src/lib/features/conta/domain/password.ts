/**
 * Password policy — pure domain. Deliberately small.
 *
 * What it refuses: too short, a password everybody uses, a character repeated until it
 * fills the box, the same block repeated, and a straight run of the alphabet, numbers or
 * a keyboard row. What it does not do: demand a capital, a digit and a symbol. That rule
 * produces `Senha123!` for every person on earth and buys nothing.
 */

export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 200;

export type PasswordProblem = 'empty' | 'too_short' | 'too_long' | 'denied' | 'repeat' | 'sequence';

export type PasswordCheck = { ok: true } | { ok: false; problem: PasswordProblem };

/**
 * Tiny on purpose: a denylist that tries to be complete is a denylist that is always
 * behind. These are the passwords that clear the length rule and still lose.
 */
export const DENYLIST = [
  '1234567890',
  'password10',
  'password12',
  'qwertyuiop',
  'senha123456',
  'trocarsenha',
  'minhasenha',
  'aaaaaaaaaa'
];

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];
const MIN_RUN = 6;

/** A run of `MIN_RUN` steps in one direction along a known sequence. */
function hasRun(password: string): boolean {
  const sequences = [ALPHABET, DIGITS, ...ROWS];
  const lower = password.toLowerCase();

  for (let start = 0; start + MIN_RUN <= lower.length; start++) {
    const window = lower.slice(start, start + MIN_RUN);
    for (const sequence of sequences) {
      for (let index = 0; index + MIN_RUN <= sequence.length; index++) {
        const forward = sequence.slice(index, index + MIN_RUN);
        const backward = [...forward].reverse().join('');
        if (window === forward || window === backward) return true;
      }
    }
  }

  return false;
}

/** `aaaaaaaaaaaa`, `abcabcabcabc`, `senhasenhasenha` — repetition disguised as length. */
function hasRepeat(password: string): boolean {
  const characters = [...password];
  if (new Set(characters).size === 1) return true;

  if (/(.)\1{2,}/u.test(password)) return true;

  // Same block repeated to the end of the string, block shorter than half of it.
  for (let size = 1; size <= Math.floor(characters.length / 2); size++) {
    const block = characters.slice(0, size).join('');
    const repeats = Math.ceil(characters.length / size);
    if (block.repeat(repeats).slice(0, characters.length) === password) return true;
  }

  return false;
}

export function checkPassword(raw: string): PasswordCheck {
  // Never trimmed: a password is the bytes the person typed, and sign-in compares
  // exactly those. Trimming here would create a password nobody can type again.
  const password = raw ?? '';

  if (password === '') return { ok: false, problem: 'empty' };
  if (password.length > MAX_PASSWORD_LENGTH) return { ok: false, problem: 'too_long' };
  if ([...password].length < MIN_PASSWORD_LENGTH) return { ok: false, problem: 'too_short' };

  const lower = password.toLowerCase();
  if (DENYLIST.includes(lower)) return { ok: false, problem: 'denied' };
  if (hasRepeat(password)) return { ok: false, problem: 'repeat' };
  if (hasRun(password)) return { ok: false, problem: 'sequence' };

  return { ok: true };
}

export const PASSWORD_MESSAGES: Record<PasswordProblem, string> = {
  empty: 'Informe uma senha.',
  too_short: `A senha precisa de pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
  too_long: 'A senha é longa demais.',
  denied: 'Essa senha é das primeiras que alguém tenta. Escolha outra.',
  repeat: 'Repetir o mesmo trecho não deixa a senha mais forte.',
  sequence: 'Uma sequência do teclado não é segredo. Escolha outra.'
};
