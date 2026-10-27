import { describe, expect, it } from 'vitest';
import { CalcError, evaluate, preview } from './engine';

const errorCode = (expr: string) => {
  try {
    evaluate(expr);
  } catch (e) {
    return e instanceof CalcError ? e.code : 'NOT_CALC_ERROR';
  }
  return 'NO_ERROR';
};

describe('basic operations', () => {
  it.each([
    ['2+3', 5],
    ['10-4', 6],
    ['6*7', 42],
    ['20/4', 5],
    ['7/2', 3.5],
    ['0-5', -5],
    ['1000000*1000000', 1e12],
  ])('%s = %d', (expr, expected) => expect(evaluate(expr)).toBe(expected));
});

describe('order of operations and brackets', () => {
  it.each([
    ['2+3*4', 14],
    ['(2+3)*4', 20],
    ['10-2-3', 5],
    ['100/10/2', 5],
    ['2*(3+(4-1))', 12],
    ['((((5))))', 5],
    ['2(3)', 6],
    ['(2)(3)', 6],
    ['(2)3', 6],
    ['2(3+1)', 8],
  ])('%s = %d', (expr, expected) => expect(evaluate(expr)).toBe(expected));
});

describe('negative numbers', () => {
  it.each([
    ['-5', -5],
    ['-5+3', -2],
    ['3*-2', -6],
    ['6/-3', -2],
    ['-(4+1)', -5],
    ['--5', 5],
    ['2-(-3)', 5],
  ])('%s = %d', (expr, expected) => expect(evaluate(expr)).toBe(expected));
});

describe('decimals and rounding', () => {
  it.each([
    ['0.1+0.2', 0.3],
    ['1.1*3', 3.3],
    ['0.3-0.1', 0.2],
    ['.5+.5', 1],
    ['5.', 5],
    ['1/3', 0.333333333333],
    ['2/3', 0.666666666667],
    ['10/3*3', 10],
  ])('%s = %d', (expr, expected) => expect(evaluate(expr)).toBe(expected));

  it('never returns -0', () => expect(Object.is(evaluate('-0*5'), 0)).toBe(true));
});

describe('percentages', () => {
  it.each([
    ['50%', 0.5],
    ['200+10%', 220],
    ['200-10%', 180],
    ['200*10%', 20],
    ['200/10%', 2000],
    ['200+10%*2', 200.2], // the % only applies the "of" rule when it ends the term
    ['(200+10%)*2', 440],
    ['50%*50%', 0.25],
    ['100+(10%)', 100.1], // brackets make it a plain number
    ['80-25%', 60],
    ['-10%', -0.1],
  ])('%s = %d', (expr, expected) => expect(evaluate(expr)).toBeCloseTo(expected, 10));
});

describe('errors', () => {
  it.each([
    ['5/0', 'DIV_ZERO'],
    ['5/(2-2)', 'DIV_ZERO'],
    ['(2+3', 'UNCLOSED_PAREN'],
    ['2+3)', 'UNOPENED_PAREN'],
    [')', 'UNOPENED_PAREN'],
    ['', 'INCOMPLETE'],
    ['5+', 'INCOMPLETE'],
    ['()', 'INCOMPLETE'],
    ['*5', 'INCOMPLETE'],
    ['1e308*10', 'OVERFLOW'],
    ['2&3', 'INVALID'],
    ['alert(1)', 'INVALID'],
    ['1..2', 'INVALID'],
    ['1'.repeat(201), 'TOO_LONG'],
  ])('%s -> %s', (expr, code) => expect(errorCode(expr)).toBe(code));
});

describe('live preview', () => {
  it('auto-closes brackets', () => expect(preview('(2+3')).toBe(5));
  it('returns null for incomplete input', () => expect(preview('5+')).toBeNull());
  it('returns null for division by zero', () => expect(preview('5/0')).toBeNull());
  it('returns null for empty input', () => expect(preview('')).toBeNull());
});
