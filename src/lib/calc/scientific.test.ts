import { describe, expect, it } from 'vitest';
import { CalcError, evaluate } from './engine';
import { formatExpression } from './format';
import { applyKey, emptyState, keyFromKeyboard, type InputState, type Key } from './input';

const code = (expr: string, opts = {}) => {
  try {
    evaluate(expr, opts);
  } catch (e) {
    return e instanceof CalcError ? e.code : 'NOT_CALC_ERROR';
  }
  return 'NO_ERROR';
};

describe('trigonometry (degrees by default)', () => {
  it.each([
    ['sin(30)', 0.5],
    ['sin(90)', 1],
    ['sin(180)', 0], // no 1.2e-16 noise
    ['cos(60)', 0.5],
    ['cos(90)', 0],
    ['tan(45)', 1],
    ['asin(0.5)', 30],
    ['acos(0)', 90],
    ['atan(1)', 45],
    ['2sin(30)', 1],
  ])('%s = %d', (e, v) => expect(evaluate(e)).toBe(v));

  it('radians', () => {
    expect(evaluate('sin(π/2)', { angle: 'rad' })).toBe(1);
    expect(evaluate('cos(π)', { angle: 'rad' })).toBe(-1);
    expect(evaluate('asin(1)', { angle: 'rad' })).toBe(1.57079632679);
  });
  it('tan(90°) is undefined', () => expect(code('tan(90)')).toBe('DOMAIN'));
  it('asin(2) is undefined', () => expect(code('asin(2)')).toBe('DOMAIN'));
});

describe('powers, roots, logs, factorial, constants', () => {
  it.each([
    ['2^10', 1024],
    ['2^3^2', 512], // right-associative
    ['-2^2', -4], // standard convention
    ['(-2)^2', 4],
    ['2^-1', 0.5],
    ['(-8)^(1/3)', 'DOMAIN'],
    ['0^-1', 'DIV_ZERO'],
    ['sqrt(16)', 4],
    ['sqrt(2)', 1.41421356237],
    ['sqrt(-1)', 'DOMAIN'],
    ['log(1000)', 3],
    ['ln(ℯ)', 1],
    ['ln(0)', 'DOMAIN'],
    ['log(-5)', 'DOMAIN'],
    ['5!', 120],
    ['0!', 1],
    ['3!!', 720],
    ['170!', 7.25741561531e306],
    ['171!', 'OVERFLOW'],
    ['2.5!', 'DOMAIN'],
    ['(-3)!', 'DOMAIN'],
    ['π', 3.14159265359],
    ['2π', 6.28318530718],
    ['ℯ^2', 7.38905609893],
    ['10^2+5%', 105],
    ['3*10^(5)', 300000], // EXP key
  ])('%s -> %s', (e, v) => (typeof v === 'number' ? expect(evaluate(e)).toBe(v) : expect(code(e)).toBe(v)));

  it('uses the previous answer', () => expect(evaluate('A*2', { ans: 21 })).toBe(42));
  it('rejects unknown words', () => expect(code('foo(2)')).toBe('INVALID'));
  it('rejects a function without bracket', () => expect(code('sin30')).toBe('INVALID'));
});

describe('precision', () => {
  it('0.1 + 0.2 - 0.3 = 0', () => expect(evaluate('0.1+0.2-0.3')).toBe(0));
  it('1 - 0.9 = 0.1', () => expect(evaluate('1-0.9')).toBe(0.1));
});

describe('scientific input rules', () => {
  const type = (keys: Key[], start: InputState = emptyState) => keys.reduce(applyKey, start).expr;
  it.each<[Key[], string]>([
    [['2', 'sin('], '2*sin('],
    [['2', 'π'], '2*π'],
    [['π', '2'], 'π*2'],
    [['5', '!', '!'], '5!'],
    [['2', '^', '-', '1'], '2^-1'],
    [['2', '^', '*'], '2*'],
    [['sin(', 'backspace'], ''],
    [['2', 'sqrt(', 'backspace'], '2*'],
    [['A', '+', '1'], 'A+1'],
  ])('%j -> %s', (keys, expected) => expect(type(keys)).toBe(expected));

  it('squaring a negative result wraps it', () =>
    expect(type(['^', '2'], { expr: '-5', fresh: true })).toBe('(-5)^2'));
  it('a function after = starts fresh', () => expect(type(['cos('], { expr: '5', fresh: true })).toBe('cos('));

  it('keyboard letters only in scientific mode', () => {
    expect(keyFromKeyboard('s', true)).toBe('sin(');
    expect(keyFromKeyboard('s')).toBeNull();
    expect(keyFromKeyboard('^', true)).toBe('^');
  });
});

describe('scientific display', () => {
  it.each([
    ['2*sin(30)', '2 × sin(30)'],
    ['asin(0.5)', 'sin⁻¹(0,5)'],
    ['sqrt(16)+π', '√(16) + π'],
    ['ℯ^2', 'e^2'],
    ['A*2', 'Ans × 2'],
    ['2^-1', '2^−1'],
    ['5!', '5!'],
  ])('%s -> %s', (e, d) => expect(formatExpression(e)).toBe(d));
});
