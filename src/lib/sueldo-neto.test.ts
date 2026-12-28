import { describe, expect, it } from 'vitest';
import { calculateSocialSecurity, calculateSueldoNeto } from './sueldo-neto';

describe('calculateSocialSecurity', () => {
  it('calculates employee contributions for 30000 gross indefinite', () => {
    const ss = calculateSocialSecurity(30000, 'indefinido');
    // 30000 * (0.047 + 0.0155 + 0.0010 + 0.0015) = 30000 * 0.065 = 1950
    expect(ss.total).toBe(1950);
    expect(ss.commonContingencies).toBe(1410); // 30000 * 0.047
  });

  it('respects maximum contribution base', () => {
    const ss = calculateSocialSecurity(80000, 'indefinido');
    // Capped at 61214.40 * 0.065 = 3978.936 -> 3978.93
    expect(ss.taxableBase).toBe(61214.40);
    expect(ss.total).toBe(3978.93);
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
    expect(r.socialSecurity.total).toBe(1950);
    expect(r.irpf.amount).toBe(4926);
    expect(r.annualNet).toBe(23124);
    expect(r.monthlyNet).toBe(roundCents(23124 / 14));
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

