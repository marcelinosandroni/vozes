/**
 * Real Brazilian services, real numbers. This module is the only place that knows
 * what a crisis call is; the UI only renders what it returns.
 */

export type RiskKind = 'suicidio' | 'violencia' | 'emergencia';

export type CrisisServiceId = 'cvv' | 'samu' | 'disque-100' | 'policia';

export type CrisisService = {
  id: CrisisServiceId;
  name: string;
  /** Dialable digits only. The UI builds the `tel:` href from this. */
  number: string;
  /** When this is the right service to call. */
  when: string;
};

/**
 * Ordered by what a person in danger needs first: emotional crisis, then immediate
 * life risk, then violence.
 */
export const CRISIS_SERVICES: readonly CrisisService[] = [
  {
    id: 'cvv',
    name: 'CVV',
    number: '188',
    when: 'Crise emocional, pensamentos de se matar. 24 horas, ligação gratuita.'
  },
  {
    id: 'samu',
    name: 'SAMU',
    number: '192',
    when: 'Risco imediato de vida: overdose, ferimento grave, risco de morte agora.'
  },
  {
    id: 'disque-100',
    name: 'Disque 100',
    number: '100',
    when: 'Violência contra criança, adolescente ou pessoa idosa. 24 horas, ligação gratuita.'
  },
  {
    id: 'policia',
    name: 'Polícia',
    number: '190',
    when: 'Violência acontecendo agora, com alguém em perigo neste momento.'
  }
];

const SERVICES_BY_ID = new Map<CrisisServiceId, CrisisService>(
  CRISIS_SERVICES.map((service) => [service.id, service])
);

const BY_RISK: Record<RiskKind, readonly CrisisServiceId[]> = {
  suicidio: ['cvv'],
  violencia: ['disque-100', 'policia'],
  emergencia: ['samu']
};

/** The services that answer this kind of risk, in the order they should be shown. */
export function pickByRisk(kind: RiskKind): CrisisService[] {
  return BY_RISK[kind]
    .map((id) => SERVICES_BY_ID.get(id))
    .filter((service): service is CrisisService => service !== undefined);
}

/** The `tel:` target for a service. No spaces, no punctuation — some dialers reject it. */
export function telHref(service: CrisisService): string {
  return `tel:${service.number}`;
}
