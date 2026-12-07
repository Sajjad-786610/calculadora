import { describe, expect, it } from 'vitest';
import { calculateSocialSecurity, calculateSueldoNeto } from './sueldo-neto';

describe('calculateSocialSecurity', () => {
  it('calculates employee contributions for 30000 gross indefinite', () => {
    const ss = calculateSocialSecurity(30000, 'indefinido');
    // 30000 * (0.047 + 0.0155 + 0.0010 + 0.0013) = 30000 * 0.0648 = 1944
    expect(ss.total).toBe(1944);
    expect(ss.commonContingencies).toBe(1410); // 30000 * 0.047
  });

  it('respects maximum contribution base', () => {
    const ss = calculateSocialSecurity(80000, 'indefinido');
    // Capped at 56700 * 0.0648 = 3674.16
    expect(ss.taxableBase).toBe(56700);
    expect(ss.total).toBe(3674.16);
  });
});

describe('calculateSueldoNeto', () => {
  it('calculates net salary correctly for 30000 € indefinite 14 pays', () => {
    const r = calculateSueldoNeto({
      annualGross: 30000,
      payPeriods: 14,
      employmentType: 'indefinido',
      familySituation: '1',
      children: 0,
      disability: 'ninguna',
    });
    expect(r.annualGross).toBe(30000);
    expect(r.annualNet).toBeGreaterThan(20000);
    expect(r.annualNet).toBeLessThan(26000);
    expect(r.monthlyNet).toBe(roundCents(r.annualNet / 14));
  });

  it('throws on invalid salary', () => {
    expect(() =>
      calculateSueldoNeto({
        annualGross: 0,
        payPeriods: 12,
        employmentType: 'indefinido',
        familySituation: '1',
        children: 0,
        disability: 'ninguna',
      })
    ).toThrow();
  });
});

function roundCents(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
