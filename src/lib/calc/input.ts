// Input rules: decides how each key press changes the expression.
// Prevents invalid sequences (e.g. "++" or two decimal points) before they happen.
import { MAX_LENGTH, openParenCount } from './engine';

export type Key =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | '.' | '+' | '-' | '*' | '/' | '%' | '(' | ')'
  | 'backspace' | 'clear';

export interface InputState {
  /** Canonical expression, e.g. "12.5*(3+1)". */
  expr: string;
  /** True right after "=": typing a digit starts a new calculation. */
  fresh: boolean;
}

export const emptyState: InputState = { expr: '', fresh: false };

const isDigit = (c: string | undefined) => !!c && c >= '0' && c <= '9';
const isOperator = (c: string | undefined) => c === '+' || c === '-' || c === '*' || c === '/';

/** The number currently being typed at the end of the expression. */
function trailingNumber(expr: string): string {
  return /[\d.]*$/.exec(expr)?.[0] ?? '';
}

export function applyKey(state: InputState, key: Key): InputState {
  if (key === 'clear') return emptyState;

  let expr = state.expr;

  if (key === 'backspace') {
    // A result in scientific notation is removed as a whole.
    if (state.fresh && expr.includes('e')) return emptyState;
    return { expr: expr.slice(0, -1), fresh: false };
  }

  // After "=", digits, "." and "(" start a new calculation; operators continue it.
  if (state.fresh && (isDigit(key) || key === '.' || key === '(')) expr = '';

  // Make implied multiplication visible: "2(" -> "2×(", ")3" -> ")×3", "5%(" -> "5%×(".
  const closesValue = (c: string | undefined) => c === ')' || c === '%';
  if (
    ((isDigit(key) || key === '.') && closesValue(expr.at(-1))) ||
    (key === '(' && (isDigit(expr.at(-1)) || closesValue(expr.at(-1)) || expr.at(-1) === '.'))
  ) {
    expr += '*';
  }

  const last = expr.at(-1);
  let next = expr;

  if (isDigit(key)) {
    const num = trailingNumber(expr);
    // Avoid leading zeros like "007".
    if (num === '0') next = expr.slice(0, -1) + key;
    else next = expr + key;
  } else if (key === '.') {
    const num = trailingNumber(expr);
    if (num.includes('.')) return state;
    next = expr + (num === '' ? '0.' : '.');
  } else if (isOperator(key)) {
    if (expr === '' || last === '(') {
      // Only a minus sign can start an expression or a bracket.
      if (key !== '-') return state;
      next = expr + '-';
    } else if (isOperator(last)) {
      const beforeLast = expr.at(-2);
      if (beforeLast === undefined || beforeLast === '(') {
        // A leading sign ("−" or "(−") can't be followed by another operator.
        return state;
      } else if (isOperator(beforeLast)) {
        // "3 × −": another minus is ignored, any other operator replaces both.
        if (key === '-') return state;
        next = expr.slice(0, -2) + key;
      } else if (key === '-' && (last === '*' || last === '/')) {
        next = expr + '-'; // negative number, e.g. 3 × −2
      } else {
        next = expr.slice(0, -1) + key; // replace the previous operator
      }
    } else if (last === '.') {
      next = expr + '0' + key;
    } else {
      next = expr + key;
    }
  } else if (key === '%') {
    // Only after a number or ")" — so "5%%" is not possible.
    if (!(isDigit(last) || last === ')' || last === '.')) return state;
    if (last === '.') next = expr + '0%';
    else next = expr + '%';
  } else if (key === '(') {
    next = expr + '(';
  } else if (key === ')') {
    if (openParenCount(expr) === 0) return state;
    if (!(isDigit(last) || last === ')' || last === '%')) return state;
    next = expr + ')';
  }

  if (next.length > MAX_LENGTH) return state;
  return { expr: next, fresh: false };
}

/** Maps a keyboard event key to a calculator key. Returns null if not handled. */
export function keyFromKeyboard(k: string): Key | 'equals' | null {
  if (k.length === 1 && k >= '0' && k <= '9') return k as Key;
  switch (k) {
    case '.':
    case ',':
    case 'Decimal':
      return '.';
    case '+':
    case '-':
    case '*':
    case '/':
    case '%':
    case '(':
    case ')':
      return k;
    case 'x':
    case 'X':
      return '*';
    case 'Enter':
    case '=':
      return 'equals';
    case 'Backspace':
      return 'backspace';
    case 'Escape':
    case 'Delete':
      return 'clear';
    default:
      return null;
  }
}
