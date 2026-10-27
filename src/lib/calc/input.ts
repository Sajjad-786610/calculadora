// Input rules: decides how each key press changes the expression.
// Prevents invalid sequences (e.g. "++" or two decimal points) before they happen.
import { ANS, CONSTANTS, FUNCTIONS, MAX_LENGTH, openParenCount, type FunctionName } from './engine';

export type FuncKey = `${FunctionName}(`;
export type Key =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | '.' | '+' | '-' | '*' | '/' | '^' | '%' | '!' | '(' | ')'
  | 'π' | 'ℯ' | 'A' | FuncKey
  | 'backspace' | 'clear';

export interface InputState {
  /** Canonical expression, e.g. "12.5*(3+1)". */
  expr: string;
  /** True right after "=": typing a digit starts a new calculation. */
  fresh: boolean;
}

export const emptyState: InputState = { expr: '', fresh: false };

const isDigit = (c: string | undefined) => !!c && c >= '0' && c <= '9';
const isOperator = (c: string | undefined) => c === '+' || c === '-' || c === '*' || c === '/' || c === '^';
const isConstant = (c: string | undefined) => !!c && (c in CONSTANTS || c === ANS);
const isFuncKey = (k: string): k is FuncKey => k.endsWith('(') && k.length > 1;
/** Characters that end a complete value: "5", ")", "5%", "5!", "π". */
const endsValue = (c: string | undefined) => isDigit(c) || c === ')' || c === '%' || c === '!' || isConstant(c);
/** Like endsValue, but not a digit — a digit typed after these needs a "×". */
const closesValue = (c: string | undefined) => endsValue(c) && !isDigit(c);
const FUNC_AT_END = new RegExp(`(${FUNCTIONS.join('|')})\\($`);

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
    // "sin(" is removed as one unit.
    const fn = FUNC_AT_END.exec(expr);
    return { expr: expr.slice(0, fn ? -fn[0].length : -1), fresh: false };
  }

  const startsValue = isDigit(key) || key === '.' || key === '(' || isConstant(key) || isFuncKey(key);

  // After "=", a new value starts a new calculation; operators continue it.
  if (state.fresh && startsValue) expr = '';
  // Squaring a negative result means (−5)², not −(5²).
  if (state.fresh && (key === '^' || key === '!') && expr.startsWith('-')) expr = `(${expr})`;

  // Make implied multiplication visible: "2(" -> "2×(", ")3" -> ")×3", "2π" -> "2×π".
  const prev = expr.at(-1);
  if (
    ((isDigit(key) || key === '.') && closesValue(prev)) ||
    ((key === '(' || isConstant(key) || isFuncKey(key)) && (endsValue(prev) || prev === '.'))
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
      } else if (key === '-' && (last === '*' || last === '/' || last === '^')) {
        next = expr + '-'; // negative number, e.g. 3 × −2 or 2^−1
      } else {
        next = expr.slice(0, -1) + key; // replace the previous operator
      }
    } else if (last === '.') {
      next = expr + '0' + key;
    } else {
      next = expr + key;
    }
  } else if (key === '%' || key === '!') {
    // Only after a value (not after another % or !): "5%%" is not possible.
    if (!(isDigit(last) || last === ')' || last === '.' || isConstant(last))) return state;
    next = expr + (last === '.' ? '0' : '') + key;
  } else if (key === '(' || isConstant(key) || isFuncKey(key)) {
    next = expr + key;
  } else if (key === ')') {
    if (openParenCount(expr) === 0) return state;
    if (!endsValue(last)) return state;
    next = expr + ')';
  }

  if (next.length > MAX_LENGTH) return state;
  return { expr: next, fresh: false };
}

/** Extra keyboard shortcuts on the scientific calculator. */
const SCIENTIFIC_KEYS: Record<string, Key> = {
  '^': '^',
  '!': '!',
  s: 'sin(',
  c: 'cos(',
  t: 'tan(',
  l: 'ln(',
  g: 'log(',
  r: 'sqrt(',
  p: 'π',
  e: 'ℯ',
  a: 'A',
};

/** Maps a keyboard event key to a calculator key. Returns null if not handled. */
export function keyFromKeyboard(k: string, scientific = false): Key | 'equals' | null {
  if (k.length === 1 && k >= '0' && k <= '9') return k as Key;
  if (scientific && k in SCIENTIFIC_KEYS) return SCIENTIFIC_KEYS[k];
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
