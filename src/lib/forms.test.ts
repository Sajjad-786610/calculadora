import { describe, expect, it } from 'vitest';
import { formatDecimal, formatEuro, parseSpanishNumber, roundCents } from './number';
import { calculateVat, VatInputError } from './iva';
import { applyPercent, clean, percentChange, percentOf, whatPercent, wholeFromPart } from './porcentajes';

describe('parseSpanishNumber', () => {
  it.each([
    ['30.000', 30000],
    ['30.000,50', 30000.5],
    ['1234,5', 1234.5],
    ['1234.5', 1234.5],
    ['1.234.567', 1234567],
    ['2.500 €', 2500],
    ['21 %', 21],
    [',5', 0.5],
    ['5,', 5],
    ['', NaN],
    ['abc', NaN],
    ['-100', NaN], // negatives only when allowed
    ['1,2,3', NaN],
    ['1.2.3', NaN],
  ])('%s → %d', (s, n) => expect(parseSpanishNumber(s)).toBe(n));

  it('accepts negatives when allowed', () => {
    expect(parseSpanishNumber('-12,5', { allowNegative: true })).toBe(-12.5);
    expect(parseSpanishNumber('−3', { allowNegative: true })).toBe(-3);
  });
});

describe('formatting', () => {
  it('rounds cents correctly', () => {
    expect(roundCents(1.005)).toBe(1.01);
    expect(roundCents(2.675)).toBe(2.68);
    expect(roundCents(-1.005)).toBe(-1.01);
    expect(Object.is(roundCents(-0.001), 0)).toBe(true);
  });
  it('formats euros in Spanish', () => {
    expect(formatEuro(1234.5).replace(/\s/g, ' ')).toBe('1.234,50 €');
    expect(formatEuro(999.5).replace(/\s/g, ' ')).toBe('999,50 €');
    expect(formatEuro(12345).replace(/\s/g, ' ')).toBe('12.345,00 €');
  });
  it('formats decimals', () => {
    expect(formatDecimal(33.33333, 2)).toBe('33,33');
    expect(formatDecimal(-0.001, 2)).toBe('0');
    expect(formatDecimal(-5.5, 2)).toBe('−5,5');
  });
});

describe('calculateVat', () => {
  it('adds 21 % VAT', () => {
    expect(calculateVat({ amount: 100, rate: 21, mode: 'add' })).toEqual({
      base: 100, vat: 21, withholding: 0, total: 121, toCollect: 121,
    });
  });
  it('removes 21 % VAT from a total', () => {
    const r = calculateVat({ amount: 121, rate: 21, mode: 'remove' });
    expect(r.base).toBe(100);
    expect(r.vat).toBe(21);
  });
  it('base + VAT always equals the total entered', () => {
    for (const amount of [0.01, 9.99, 10, 33.33, 99.95, 1234.56, 100000]) {
      for (const rate of [21, 10, 4]) {
        const r = calculateVat({ amount, rate, mode: 'remove' });
        expect(roundCents(r.base + r.vat)).toBe(amount);
      }
    }
  });
  it('10 % and 4 %', () => {
    expect(calculateVat({ amount: 50, rate: 10, mode: 'add' }).total).toBe(55);
    expect(calculateVat({ amount: 2.5, rate: 4, mode: 'add' }).vat).toBe(0.1);
  });
  it('rounds the VAT to cents', () => {
    expect(calculateVat({ amount: 19.99, rate: 21, mode: 'add' }).vat).toBe(4.2); // 4.1979
  });
  it('freelancer invoice: 1000 + 21 % IVA − 15 % IRPF', () => {
    expect(calculateVat({ amount: 1000, rate: 21, mode: 'add', irpf: 15 })).toEqual({
      base: 1000, vat: 210, withholding: 150, total: 1210, toCollect: 1060,
    });
  });
  it('7 % IRPF for new freelancers', () => {
    expect(calculateVat({ amount: 1000, rate: 21, mode: 'add', irpf: 7 }).toCollect).toBe(1140);
  });
  it('rejects negative amounts and impossible rates', () => {
    expect(() => calculateVat({ amount: -1, rate: 21, mode: 'add' })).toThrow(VatInputError);
    expect(() => calculateVat({ amount: 1, rate: 150, mode: 'add' })).toThrow(VatInputError);
    expect(() => calculateVat({ amount: NaN, rate: 21, mode: 'add' })).toThrow(VatInputError);
  });
});

describe('percentages', () => {
  it('p % of x', () => {
    expect(percentOf(15, 200)).toBe(30);
    expect(clean(percentOf(7, 0.1))).toBe(0.007);
  });
  it('what percent is a of b', () => {
    expect(whatPercent(30, 200)).toBe(15);
    expect(clean(whatPercent(1, 3)!)).toBe(33.3333333333);
    expect(whatPercent(5, 0)).toBeNull();
  });
  it('percentage change', () => {
    expect(percentChange(80, 100)).toBe(25);
    expect(percentChange(100, 80)).toBe(-20);
    expect(percentChange(-50, -25)).toBe(50); // from a negative value
    expect(percentChange(0, 10)).toBeNull();
  });
  it('increase / decrease by p %', () => {
    expect(applyPercent(200, 10)).toBeCloseTo(220, 10);
    expect(applyPercent(80, -25)).toBe(60);
  });
  it('whole from part', () => {
    expect(wholeFromPart(30, 15)).toBe(200);
    expect(wholeFromPart(30, 0)).toBeNull();
  });
  it('clean removes binary noise', () => expect(clean(0.1 + 0.2)).toBe(0.3));
});
