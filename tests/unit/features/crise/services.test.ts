import { describe, expect, it } from 'vitest';
import { CRISIS_SERVICES, pickByRisk, telHref } from '$features/crise/domain/services';

describe('crisis services', () => {
  it('lists the four real services', () => {
    expect(CRISIS_SERVICES).toHaveLength(4);
    expect(CRISIS_SERVICES.map((service) => service.name)).toEqual([
      'CVV',
      'SAMU',
      'Disque 100',
      'Polícia'
    ]);
  });

  it('uses a dialable three-digit number for every service', () => {
    for (const service of CRISIS_SERVICES) {
      expect(service.number).toMatch(/^\d{3}$/);
    }
  });

  it('sends suicide risk to CVV', () => {
    expect(pickByRisk('suicidio').map((service) => service.number)).toEqual(['188']);
  });

  it('sends violence to Disque 100 and to the police', () => {
    const numbers = pickByRisk('violencia').map((service) => service.number);

    expect(numbers).toEqual(['100', '190']);
  });

  it('gives every service a reason to call', () => {
    for (const service of CRISIS_SERVICES) {
      expect(service.when.trim().length).toBeGreaterThan(0);
    }
  });

  it('builds a bare tel: href from the number', () => {
    const [cvv] = pickByRisk('suicidio');

    expect(telHref(cvv)).toBe('tel:188');
  });
});
