import { describe, expect, it } from 'vitest';
import { compoundInterest, InterestInputError } from './interes';
import { BmiInputError, calculateBmi } from './imc';
import { roundCents } from './number';

describe('compoundInterest', () => {
  it('10.000 € at 5 % for 10 years, yearly compounding', () => {
    const r = compoundInterest({ capital: 10000, rate: 5, years: 10 });
    expect(roundCents(r.final)).toBe(16288.95);
    expect(roundCents(r.interest)).toBe(6288.95);
    expect(r.contributed).toBe(10000);
    expect(r.rows).toHaveLength(10);
    expect(roundCents(r.rows[0].balance)).toBe(10500);
  });

  it('monthly compounding', () => {
    const r = compoundInterest({ capital: 10000, rate: 5, years: 10, compounding: 'mensual' });
    expect(roundCents(r.final)).toBe(16470.09);
    expect(r.effectiveRate).toBeCloseTo(5.1162, 4);
  });

  it('monthly contributions match the annuity formula', () => {
    // Monthly compounding: FV = C(1+i)^N + A((1+i)^N − 1) ÷ i
    const i = 0.06 / 12;
    const N = 240;
    const expected = 5000 * (1 + i) ** N + (200 * ((1 + i) ** N - 1)) / i;
    const r = compoundInterest({ capital: 5000, monthly: 200, rate: 6, years: 20, compounding: 'mensual' });
    expect(r.final).toBeCloseTo(expected, 6);
    expect(r.contributed).toBe(5000 + 200 * 240);
  });

  it('0 % interest only adds contributions', () => {
    const r = compoundInterest({ capital: 1000, monthly: 100, rate: 0, years: 2 });
    expect(r.final).toBe(3400);
    expect(r.interest).toBe(0);
  });

  it('negative rates are allowed (e.g. after inflation)', () => {
    expect(roundCents(compoundInterest({ capital: 1000, rate: -2, years: 1 }).final)).toBe(980);
  });

  it('rejects bad input', () => {
    expect(() => compoundInterest({ capital: -1, rate: 5, years: 1 })).toThrow(InterestInputError);
    expect(() => compoundInterest({ capital: 1, monthly: -5, rate: 5, years: 1 })).toThrow(InterestInputError);
    expect(() => compoundInterest({ capital: 1, rate: 500, years: 1 })).toThrow(InterestInputError);
    expect(() => compoundInterest({ capital: 1, rate: 5, years: 0 })).toThrow(InterestInputError);
    expect(() => compoundInterest({ capital: 1, rate: 5, years: 2.5 })).toThrow(InterestInputError);
    expect(() => compoundInterest({ capital: 1, rate: 5, years: 101 })).toThrow(InterestInputError);
  });
});

describe('calculateBmi', () => {
  it('70 kg, 175 cm → 22,9 normal', () => {
    const r = calculateBmi(70, 175);
    expect(r.bmi).toBe(22.9);
    expect(r.category.name).toBe('Peso normal');
    expect(r.healthyMin).toBe(56.7);
    expect(r.healthyMax).toBe(76.3);
  });

  it.each([
    [50, 180, 'Bajo peso'],
    [85, 175, 'Sobrepeso'],
    [95, 175, 'Obesidad de grado I'],
    [110, 175, 'Obesidad de grado II'],
    [130, 175, 'Obesidad de grado III'],
  ])('%d kg, %d cm → %s', (w, h, name) => expect(calculateBmi(w, h).category.name).toBe(name));

  it('classifies by the value shown (rounded to one decimal)', () => {
    // 76,5 ÷ 1,75² = 24,98 → shown as 25,0 → Sobrepeso
    expect(calculateBmi(76.5, 175).bmi).toBe(25);
    expect(calculateBmi(76.5, 175).category.name).toBe('Sobrepeso');
    // exactly 18,5 is normal
    expect(calculateBmi(59.94, 180).category.name).toBe('Peso normal');
  });

  it('rejects impossible values', () => {
    expect(() => calculateBmi(0, 170)).toThrow(BmiInputError);
    expect(() => calculateBmi(70, 17)).toThrow(BmiInputError); // metres instead of cm
    expect(() => calculateBmi(NaN, 170)).toThrow(BmiInputError);
  });
});
