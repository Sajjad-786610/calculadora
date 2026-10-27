import { describe, expect, it } from 'vitest';
import { formatExpression, formatNumber } from './format';

describe('formatNumber (es-ES)', () => {
  it.each([
    [0, '0'],
    [-0, '0'],
    [5, '5'],
    [3.5, '3,5'],
    [-2.25, '−2,25'],
    [1234, '1234'], // es-ES standard: 4-digit numbers are not grouped
    [12345, '12.345'],
    [1234567.89, '1.234.567,89'],
    [0.333333333333, '0,333333333333'],
    [1e20, '1e+20'],
    [1.5e-12, '1,5e-12'],
    [9.9999999998e21, '9,9999999998e+21'], // must not round up to "10e+21"
    [-2e30, '−2e+30'],
  ])('%d -> %s', (n, expected) => expect(formatNumber(n)).toBe(expected));
});

describe('formatExpression', () => {
  it.each([
    ['', ''],
    ['12345.5*2', '12.345,5 × 2'],
    ['5.', '5,'],
    ['1.50', '1,50'],
    ['-5+3', '−5 + 3'],
    ['3*-2', '3 × −2'],
    ['(2+3)/4', '(2 + 3) ÷ 4'],
    ['200+10%', '200 + 10%'],
    ['(-1)', '(−1)'],
  ])('%s -> %s', (expr, expected) => expect(formatExpression(expr)).toBe(expected));
});
