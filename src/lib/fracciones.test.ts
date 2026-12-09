import { describe, expect, it } from 'vitest';
import {
  addFractions,
  subtractFractions,
  multiplyFractions,
  divideFractions,
  simplifyFraction,
  FractionInputError,
} from './fracciones';

describe('fracciones', () => {
  it('1/2 + 1/3 = 5/6', () => {
    const r = addFractions({ numerator: 1, denominator: 2 }, { numerator: 1, denominator: 3 });
    expect(r.numerator).toBe(5);
    expect(r.denominator).toBe(6);
  });

  it('3/4 − 1/2 = 1/4', () => {
    const r = subtractFractions({ numerator: 3, denominator: 4 }, { numerator: 1, denominator: 2 });
    expect(r.numerator).toBe(1);
    expect(r.denominator).toBe(4);
  });

  it('2/3 × 3/5 = 2/5', () => {
    const r = multiplyFractions({ numerator: 2, denominator: 3 }, { numerator: 3, denominator: 5 });
    expect(r.numerator).toBe(2);
    expect(r.denominator).toBe(5);
  });

  it('8/12 simplifies to 2/3', () => {
    const r = simplifyFraction(8, 12);
    expect(r.numerator).toBe(2);
    expect(r.denominator).toBe(3);
  });

  it('1 1/2 + 2 1/3 = 3 5/6', () => {
    const r = addFractions(
      { whole: 1, numerator: 1, denominator: 2 },
      { whole: 2, numerator: 1, denominator: 3 }
    );
    expect(r.numerator).toBe(23);
    expect(r.denominator).toBe(6);
    expect(r.mixed).toEqual({ whole: 3, numerator: 5, denominator: 6 });
  });

  it('zero denominator throws FractionInputError', () => {
    expect(() => simplifyFraction(1, 0)).toThrow(FractionInputError);
    expect(() => addFractions({ numerator: 1, denominator: 0 }, { numerator: 1, denominator: 2 })).toThrow(FractionInputError);
    expect(() => divideFractions({ numerator: 1, denominator: 2 }, { numerator: 0, denominator: 1 })).toThrow(FractionInputError);
  });
});
