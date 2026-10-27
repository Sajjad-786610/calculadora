// Safe expression evaluator. No eval / new Function.
//
// Input is a canonical string using ASCII: digits, "." as decimal point,
// + - * / % ( ). Display formatting (es-ES) is applied elsewhere and is
// never parsed back.
//
// Grammar:
//   expr    := term (("+" | "-") term)*
//   term    := unary (("*" | "/") unary | implicit-mult unary)*
//   unary   := ("-" | "+") unary | postfix
//   postfix := primary "%"*
//   primary := number | "(" expr ")"
//
// Percentage rules (like a desk calculator):
//   a + b%  = a + a*b/100      a - b%  = a - a*b/100
//   a * b%  = a * b/100        a / b%  = a / (b/100)
//   b%      = b/100

import type { ErrorCode } from '../../i18n';

export const MAX_LENGTH = 200;
const SIGNIFICANT_DIGITS = 12;

export class CalcError extends Error {
  constructor(public code: ErrorCode) {
    super(code);
    this.name = 'CalcError';
  }
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' }
  | { type: '%' }
  | { type: '(' }
  | { type: ')' };

const NUMBER_RE = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/;

export function tokenize(input: string): Token[] {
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
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') tokens.push({ type: 'op', value: ch });
    else if (ch === '%') tokens.push({ type: '%' });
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

class Parser {
  private pos = 0;
  constructor(private tokens: Token[]) {}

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
      left = { value: op === '+' ? left.value + amount : left.value - amount };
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
      } else if (t && (t.type === '(' || t.type === 'num')) {
        // Implicit multiplication: 2(3), (2)(3), (2)3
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
    return this.postfix();
  }

  private postfix(): Value {
    let v = this.primary();
    while (this.peek()?.type === '%') {
      this.pos++;
      v = { value: v.value / 100, pctOf: v.value };
    }
    return v;
  }

  private primary(): Value {
    const t = this.peek();
    if (!t) throw new CalcError('INCOMPLETE');
    if (t.type === 'num') {
      this.pos++;
      return { value: t.value };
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
export function evaluate(input: string): number {
  const trimmed = input.trim();
  if (trimmed.length > MAX_LENGTH) throw new CalcError('TOO_LONG');
  if (trimmed === '') throw new CalcError('INCOMPLETE');
  const value = new Parser(tokenize(trimmed)).parse();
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
export function preview(input: string): number | null {
  const closed = input + ')'.repeat(openParenCount(input));
  try {
    return evaluate(closed);
  } catch {
    return null;
  }
}
