// Display formatting only. Values are never parsed back from these strings.
import { site } from '../../config/site';

const LARGE = 1e15;
const SMALL = 1e-9;

const integerFormat = new Intl.NumberFormat(site.locale, { maximumFractionDigits: 0 });
const resultFormat = new Intl.NumberFormat(site.locale, { maximumSignificantDigits: 12 });
const decimalSeparator =
  new Intl.NumberFormat(site.locale).formatToParts(1.5).find((p) => p.type === 'decimal')?.value ?? ',';

const OPERATOR_SYMBOLS: Record<string, string> = {
  '+': ' + ',
  '-': ' − ',
  '*': ' × ',
  '/': ' ÷ ',
};

/** Formats a calculated number, e.g. 1234.5 -> "1234,5", 12345 -> "12.345". */
export function formatNumber(n: number): string {
  if (Object.is(n, -0) || n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= LARGE || abs < SMALL) {
    // Scientific notation for very large or very small values.
    // 12 significant digits, trailing zeros removed. (Re-rounding the mantissa
    // separately could turn 9,99…e+21 into "10e+21".)
    const [mantissa, exp] = n.toExponential(11).split('e');
    const m = mantissa.replace(/\.?0+$/, '').replace('.', decimalSeparator);
    return `${m.replace('-', '−')}e${exp}`;
  }
  return resultFormat.format(n).replace('-', '−');
}

/** Formats one number exactly as typed, keeping a trailing "." or zeros: "1234.50" -> "1234,50". */
function formatTypedNumber(raw: string): string {
  if (raw.includes('e')) return formatNumber(Number(raw));
  const [int, frac] = raw.split('.');
  const intPart = int === '' ? '0' : integerFormat.format(Number(int));
  return frac === undefined ? intPart : `${intPart}${decimalSeparator}${frac}`;
}

/** Formats a canonical expression for display: "1234.5*2" -> "1234,5 × 2". */
export function formatExpression(expr: string): string {
  let out = '';
  const re = /(\d+\.?\d*(?:e[+-]?\d+)?|\.\d*)|([+\-*/])|([%()])/g;
  let m: RegExpExecArray | null;
  let prev = '';
  while ((m = re.exec(expr))) {
    if (m[1]) {
      out += formatTypedNumber(m[1]);
      prev = 'num';
    } else if (m[2]) {
      // A minus at the start or after another operator / "(" is a sign, not subtraction.
      const isSign = m[2] === '-' && (prev === '' || prev === 'op' || prev === '(');
      out += isSign ? '−' : OPERATOR_SYMBOLS[m[2]];
      prev = isSign ? 'sign' : 'op';
    } else {
      out += m[3];
      prev = m[3] === '(' ? '(' : 'num';
    }
  }
  return out;
}
