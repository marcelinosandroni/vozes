/**
 * E-mail — pure domain. Normalise first, then validate.
 *
 * The rule that shapes this file: an address is a small grammar, not a regex. Every
 * rejection below names the part that broke, so the interface can say something true
 * instead of "e-mail inválido".
 */

export type EmailProblem = 'empty' | 'too_long' | 'whitespace' | 'at' | 'local' | 'domain' | 'tld';

export type EmailCheck = { ok: true; email: string } | { ok: false; problem: EmailProblem };

/** Maximum length of an address as delivered over SMTP. */
export const MAX_EMAIL_LENGTH = 254;
/** Maximum length of the part before the `@`. */
export const MAX_LOCAL_LENGTH = 64;
const MAX_DOMAIN_LENGTH = 253;
const MAX_LABEL_LENGTH = 63;

/**
 * Normalisation is deliberately narrow: trim the ends and lower-case. Nothing else,
 * because the local part is technically case-sensitive and silently rewriting it would
 * make an address that works elsewhere fail to match here.
 */
export function normaliseEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

const LOCAL_ALLOWED = /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
const LABEL = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const TLD = /^[a-z]{2,}$/;

export function validateEmail(raw: string): EmailCheck {
  const email = normaliseEmail(raw);

  if (email === '') return { ok: false, problem: 'empty' };
  if (email.length > MAX_EMAIL_LENGTH) return { ok: false, problem: 'too_long' };
  if (/\s/.test(email)) return { ok: false, problem: 'whitespace' };

  const at = email.indexOf('@');
  if (at === -1 || at !== email.lastIndexOf('@')) return { ok: false, problem: 'at' };

  const local = email.slice(0, at);
  const domain = email.slice(at + 1);

  if (
    local.length === 0 ||
    local.length > MAX_LOCAL_LENGTH ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    !LOCAL_ALLOWED.test(local)
  ) {
    return { ok: false, problem: 'local' };
  }

  if (domain.length === 0 || domain.length > MAX_DOMAIN_LENGTH) {
    return { ok: false, problem: 'domain' };
  }

  const labels = domain.split('.');
  // A domain needs at least `example` + `com`: a bare host is not an address.
  if (labels.length < 2) return { ok: false, problem: 'domain' };

  for (const label of labels) {
    if (label.length === 0 || label.length > MAX_LABEL_LENGTH || !LABEL.test(label)) {
      return { ok: false, problem: 'domain' };
    }
  }

  if (!TLD.test(labels[labels.length - 1])) return { ok: false, problem: 'tld' };

  return { ok: true, email };
}

/** The message a person reads. No echo of the address: it is their own input. */
export const EMAIL_MESSAGES: Record<EmailProblem, string> = {
  empty: 'Informe o seu e-mail.',
  too_long: 'E-mail longo demais.',
  whitespace: 'E-mail não pode ter espaços.',
  at: 'Falta o @ no e-mail.',
  local: 'A parte antes do @ tem um caractere inválido.',
  domain: 'O domínio do e-mail parece incompleto.',
  tld: 'O fim do domínio precisa de pelo menos duas letras.'
};
