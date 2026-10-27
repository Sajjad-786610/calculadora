// Safe expression evaluator. No eval / new Function.
//
// Input is a canonical string using ASCII where possible: digits, "." as
// decimal point, + - * / ^ % ! ( ), function names followed by "("
// (sin, cos, tan, asin, acos, atan, ln, log, sqrt) and single-character
// constants: π, ℯ (Euler's number) and A (previous answer).
// Display formatting (es-ES) is applied elsewhere and is never parsed back.
//
// Grammar:
//   expr    := term (("+" | "-") term)*
//   term    := unary (("*" | "/") unary | implicit-mult unary)*
//   unary   := ("-" | "+") unary | power
//   power   := postfix ("^" unary)?           right-associative, -2^2 = -4
//   postfix := primary ("%" | "!")*
//   primary := number | constant | func "(" expr ")" | "(" expr ")"
//
// Percentage rules (like a desk calculator):
//   a + b%  = a + a*b/100      a - b%  = a - a*b/100
//   a * b%  = a * b/100        a / b%  = a / (b/100)
//   b%      = b/100

import type { ErrorCode } from '../../i18n';

export const MAX_LENGTH = 200;
const SIGNIFICANT_DIGITS = 12;
/** Values this close to zero (relative to the inputs) are treated as zero. */
const EPSILON = 1e-12;

export const FUNCTIONS = ['asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'ln', 'log', 'sqrt'] as const;
export type FunctionName = (typeof FUNCTIONS)[number];
export const CONSTANTS = { 'π': Math.PI, 'ℯ': Math.E } as const;
export const ANS = 'A';

export interface EvalOptions {
  /** Angle unit for trigonometric functions. Default: degrees. */
  angle?: 'deg' | 'rad';
  /** Value of the previous answer (A). */
  ans?: number;
}

export class CalcError extends Error {
  constructor(public code: ErrorCode) {
    super(code);
    this.name = 'CalcError';
  }
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'const'; value: number }
  | { type: 'func'; name: FunctionName }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: '%' }
  | { type: '!' }
  | { type: '(' }
  | { type: ')' };

const NUMBER_RE = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/;
const FUNC_RE = new RegExp(`^(${FUNCTIONS.join('|')})\\(`);

export function tokenize(input: string, ans = 0): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === ' ') {
      i++;
      continue;
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      const match = NUMBER_RE.exec(input.slice(i));
      // Two numbers in a row (e.g. "1..2") is a typo, not a multiplication.
      if (!match || tokens.at(-1)?.type === 'num') throw new CalcError('INVALID');
      tokens.push({ type: 'num', value: Number(match[0]) });
      i += match[0].length;
      continue;
    }
    if (ch >= 'a' && ch <= 'z') {
      const match = FUNC_RE.exec(input.slice(i));
      if (!match) throw new CalcError('INVALID');
      tokens.push({ type: 'func', name: match[1] as FunctionName }, { type: '(' });
      i += match[0].length;
      continue;
    }
    if (ch in CONSTANTS) tokens.push({ type: 'const', value: CONSTANTS[ch as keyof typeof CONSTANTS] });
    else if (ch === ANS) tokens.push({ type: 'const', value: ans });
    else if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') tokens.push({ type: 'op', value: ch });
    else if (ch === '%') tokens.push({ type: '%' });
    else if (ch === '!') tokens.push({ type: '!' });
    else if (ch === '(') tokens.push({ type: '(' });
    else if (ch === ')') tokens.push({ type: ')' });
    else throw new CalcError('INVALID');
    i++;
  }
  return tokens;
}

/** A parsed value. `pctOf` is set when the value came directly from "x%". */
interface Value {
  value: number;
  pctOf?: number;
}

const toRadians = (x: number, angle: 'deg' | 'rad') => (angle === 'deg' ? (x * Math.PI) / 180 : x);
const fromRadians = (x: number, angle: 'deg' | 'rad') => (angle === 'deg' ? (x * 180) / Math.PI : x);
/** Removes floating-point noise like sin(180°) = 1.2e-16. */
const snap = (x: number) => (Math.abs(x) < EPSILON ? 0 : x);

function applyFunction(name: FunctionName, x: number, angle: 'deg' | 'rad'): number {
  switch (name) {
    case 'sin':
      return snap(Math.sin(toRadians(x, angle)));
    case 'cos':
      return snap(Math.cos(toRadians(x, angle)));
    case 'tan': {
      const r = toRadians(x, angle);
      if (Math.abs(Math.cos(r)) < EPSILON) throw new CalcError('DOMAIN'); // tan(90°)
      return snap(Math.tan(r));
    }
    case 'asin':
    case 'acos':
      if (x < -1 || x > 1) throw new CalcError('DOMAIN');
      return fromRadians(name === 'asin' ? Math.asin(x) : Math.acos(x), angle);
    case 'atan':
      return fromRadians(Math.atan(x), angle);
    case 'ln':
    case 'log':
      if (x <= 0) throw new CalcError('DOMAIN');
      return name === 'ln' ? Math.log(x) : Math.log10(x);
    case 'sqrt':
      if (x < 0) throw new CalcError('DOMAIN');
      return Math.sqrt(x);
  }
}

function factorial(x: number): number {
  const n = Math.round(x);
  if (x < 0 || Math.abs(x - n) > EPSILON) throw new CalcError('DOMAIN');
  if (n > 170) throw new CalcError('OVERFLOW');
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

class Parser {
  private pos = 0;
  constructor(
    private tokens: Token[],
    private angle: 'deg' | 'rad',
  ) {}

  parse(): number {
    const result = this.expr();
    const next = this.peek();
    if (next) throw new CalcError(next.type === ')' ? 'UNOPENED_PAREN' : 'INVALID');
    return result.value;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private isOp(t: Token | undefined, ...ops: string[]): boolean {
    return !!t && t.type === 'op' && ops.includes(t.value);
  }

  private expr(): Value {
    let left = this.term();
    while (this.isOp(this.peek(), '+', '-')) {
      const op = (this.tokens[this.pos++] as { value: string }).value;
      const right = this.term();
      // "a + b%" means a plus b percent of a.
      const amount = right.pctOf !== undefined ? (left.value * right.pctOf) / 100 : right.value;
      const sum = op === '+' ? left.value + amount : left.value - amount;
      // 0.1 + 0.2 - 0.3 should be 0, not 5.5e-17.
      const scale = Math.max(Math.abs(left.value), Math.abs(amount));
      left = { value: Math.abs(sum) < scale * EPSILON ? 0 : sum };
    }
    return left;
  }

  private term(): Value {
    let left = this.unary();
    for (;;) {
      const t = this.peek();
      if (this.isOp(t, '*', '/')) {
        const op = (this.tokens[this.pos++] as { value: string }).value;
        const right = this.unary();
        if (op === '/') {
          if (right.value === 0) throw new CalcError('DIV_ZERO');
          left = { value: left.value / right.value };
        } else {
          left = { value: left.value * right.value };
        }
      } else if (t && (t.type === '(' || t.type === 'num' || t.type === 'const' || t.type === 'func')) {
        // Implicit multiplication: 2(3), (2)(3), 2π, 3sin(30)
        left = { value: left.value * this.unary().value };
      } else {
        return left;
      }
    }
  }

  private unary(): Value {
    const t = this.peek();
    if (this.isOp(t, '-', '+')) {
      this.pos++;
      const inner = this.unary();
      if ((t as { value: string }).value === '+') return inner;
      return {
        value: -inner.value,
        pctOf: inner.pctOf !== undefined ? -inner.pctOf : undefined,
      };
    }
    return this.power();
  }

  private power(): Value {
    const base = this.postfix();
    if (!this.isOp(this.peek(), '^')) return base;
    this.pos++;
    const exponent = this.unary(); // right-associative: 2^3^2 = 2^9
    const value = Math.pow(base.value, exponent.value);
    if (Number.isNaN(value)) throw new CalcError('DOMAIN'); // e.g. (-8)^0.5
    if (base.value === 0 && exponent.value < 0) throw new CalcError('DIV_ZERO');
    return { value };
  }

  private postfix(): Value {
    let v = this.primary();
    for (;;) {
      const t = this.peek()?.type;
      if (t === '%') {
        this.pos++;
        v = { value: v.value / 100, pctOf: v.value };
      } else if (t === '!') {
        this.pos++;
        v = { value: factorial(v.value) };
      } else {
        return v;
      }
    }
  }

  private primary(): Value {
    const t = this.peek();
    if (!t) throw new CalcError('INCOMPLETE');
    if (t.type === 'num' || t.type === 'const') {
      this.pos++;
      return { value: t.value };
    }
    if (t.type === 'func') {
      this.pos++;
      const inner = this.primary(); // the "(" token follows the name
      return { value: applyFunction(t.name, inner.value, this.angle) };
    }
    if (t.type === '(') {
      this.pos++;
      if (this.peek()?.type === ')') throw new CalcError('INCOMPLETE');
      const inner = this.expr();
      if (this.peek()?.type !== ')') {
        throw new CalcError(this.peek() ? 'INVALID' : 'UNCLOSED_PAREN');
      }
      this.pos++;
      // Brackets end a percentage: (10%) behaves like 0.1.
      return { value: inner.value };
    }
    if (t.type === ')') throw new CalcError(this.pos === 0 ? 'UNOPENED_PAREN' : 'INCOMPLETE');
    throw new CalcError('INCOMPLETE');
  }
}

/** Rounds away binary noise, e.g. 0.1 + 0.2 -> 0.3. */
export function roundResult(n: number): number {
  if (n === 0) return 0; // also turns -0 into 0
  return Number(n.toPrecision(SIGNIFICANT_DIGITS));
}

/** Evaluates a canonical expression. Throws CalcError on any problem. */
export function evaluate(input: string, options: EvalOptions = {}): number {
  const trimmed = input.trim();
  if (trimmed.length > MAX_LENGTH) throw new CalcError('TOO_LONG');
  if (trimmed === '') throw new CalcError('INCOMPLETE');
  const value = new Parser(tokenize(trimmed, options.ans ?? 0), options.angle ?? 'deg').parse();
  if (Number.isNaN(value)) throw new CalcError('DOMAIN');
  if (!Number.isFinite(value)) throw new CalcError('OVERFLOW');
  return roundResult(value);
}

/** Missing closing brackets, so the live preview can auto-close them. */
export function openParenCount(input: string): number {
  let depth = 0;
  for (const ch of input) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
  }
  return Math.max(0, depth);
}

/**
 * Result for the live preview while typing. Returns null when there is
 * nothing useful to show (incomplete or invalid input) instead of an error.
 */
export function preview(input: string, options: EvalOptions = {}): number | null {
  const closed = input + ')'.repeat(openParenCount(input));
  try {
    return evaluate(closed, options);
  } catch {
    return null;
  }
}
