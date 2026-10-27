import { describe, expect, it } from 'vitest';
import { applyKey, emptyState, keyFromKeyboard, type InputState, type Key } from './input';

/** Types a sequence of keys. "<" = backspace. */
function type(keys: string, start: InputState = emptyState): string {
  let s = start;
  for (const k of keys) s = applyKey(s, (k === '<' ? 'backspace' : k) as Key);
  return s.expr;
}

describe('input rules', () => {
  it.each([
    ['12+3', '12+3'],
    ['5+*', '5*'], // second operator replaces the first
    ['5*-', '5*-'], // minus after × is a negative sign
    ['5*-+', '5+'], // replaces both
    ['5*--', '5*-'],
    ['+5', '5'], // cannot start with +
    ['-5', '-5'],
    ['-+', '-'],
    ['1.2.3', '1.23'], // only one decimal point per number
    ['.5', '0.5'],
    ['5+.', '5+0.'],
    ['007', '7'],
    ['0.07', '0.07'],
    ['5)', '5'], // no unmatched closing bracket
    ['(5+)', '(5+'], // cannot close after an operator
    ['(5)', '(5)'],
    ['2(', '2*('],
    ['(2)3', '(2)*3'],
    ['5%3', '5%*3'],
    ['%', ''],
    ['5%%', '5%'], // a second % is ignored
    ['(+', '('],
    ['(-5)', '(-5)'],
    ['123<', '12'],
    ['5.+', '5.0+'],
  ])('%s -> %s', (keys, expected) => expect(type(keys)).toBe(expected));

  it('clears everything', () => expect(applyKey({ expr: '12+3', fresh: false }, 'clear').expr).toBe(''));

  it('starts fresh after = when a digit is typed', () =>
    expect(type('7', { expr: '42', fresh: true })).toBe('7'));

  it('continues after = when an operator is typed', () =>
    expect(type('+1', { expr: '42', fresh: true })).toBe('42+1'));

  it('removes a scientific result entirely on backspace', () =>
    expect(type('<', { expr: '1e+21', fresh: true })).toBe(''));

  it('enforces the maximum length', () => expect(type('1'.repeat(250)).length).toBe(200));
});

describe('keyboard mapping', () => {
  it.each([
    ['7', '7'],
    [',', '.'],
    ['.', '.'],
    ['Enter', 'equals'],
    ['=', 'equals'],
    ['Escape', 'clear'],
    ['Backspace', 'backspace'],
    ['x', '*'],
    ['a', null],
    ['F5', null],
  ])('%s -> %s', (k, expected) => expect(keyFromKeyboard(k)).toBe(expected));
});
