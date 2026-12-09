import { describe, expect, it } from 'vitest';
import { calculateHipoteca, calculateMonthlyPayment, HipotecaInputError } from './hipoteca';
import { roundCents } from './number';

describe('calculateMonthlyPayment', () => {
  it('calculates 150.000 € at 3% for 25 years = 711.32 €', () => {
    const p = calculateMonthlyPayment(150000, 3, 25);
    expect(p).toBe(711.32);
  });

  it('calculates 120.000 € at 0% for 10 years = 1.000,00 €', () => {
    const p = calculateMonthlyPayment(120000, 0, 10);
    expect(p).toBe(1000.00);
  });
});

describe('calculateHipoteca', () => {
  it('reference case: 150.000 € at 3% for 25 years', () => {
    const r = calculateHipoteca({ loanAmount: 150000, annualRate: 3, years: 25 });
    expect(r.monthlyPayment).toBe(711.32);
    expect(r.schedule[r.schedule.length - 1].balance).toBe(0);
    expect(r.months).toBe(300);
    expect(r.yearly).toHaveLength(25);
  });

  it('reference case: 120.000 € at 0% for 10 years', () => {
    const r = calculateHipoteca({ loanAmount: 120000, annualRate: 0, years: 10 });
    expect(r.monthlyPayment).toBe(1000.00);
    expect(r.totalInterest).toBe(0);
    expect(r.schedule[r.schedule.length - 1].balance).toBe(0);
  });

  it('total paid and total interest consistency with schedule sums', () => {
    const r = calculateHipoteca({ loanAmount: 200000, annualRate: 3.5, years: 20 });
    const sumPrincipal = r.schedule.reduce((acc, m) => acc + m.principal, 0);
    const sumInterest = r.schedule.reduce((acc, m) => acc + m.interest, 0);
    const sumPaid = r.schedule.reduce((acc, m) => acc + m.payment, 0);

    expect(roundCents(sumPrincipal)).toBe(r.loanAmount);
    expect(roundCents(sumInterest)).toBe(r.totalInterest);
    expect(roundCents(sumPaid)).toBe(r.totalPaid);
  });

  it('rejects invalid inputs', () => {
    expect(() => calculateHipoteca({ loanAmount: 500, annualRate: 3, years: 20 })).toThrow(HipotecaInputError);
    expect(() => calculateHipoteca({ loanAmount: 150000, annualRate: -1, years: 20 })).toThrow(HipotecaInputError);
    expect(() => calculateHipoteca({ loanAmount: 150000, annualRate: 3, years: 0 })).toThrow(HipotecaInputError);
    expect(() => calculateHipoteca({ loanAmount: 150000, annualRate: 3, years: 45 })).toThrow(HipotecaInputError);
  });
});
