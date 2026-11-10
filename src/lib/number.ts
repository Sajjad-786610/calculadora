// Shared number parsing and formatting for form-based calculators.
// Calculations use plain numbers; formatting is for display only.
import { site } from '../config/site';

/**
 * Parses a number typed the Spanish way: "30.000", "30.000,50", "1234,5".
 * Also accepts "1234.5" and a leading minus when `allowNegative` is true.
 * Returns NaN if the text is not a valid number.
 */
export function parseSpanishNumber(raw: string, { allowNegative = false } = {}): number {
  let s = raw.trim().replace(/[\s€%]/g, '').replace('−', '-');
  if (s === '') return NaN;
  let sign = 1;
  if (s.startsWith('-')) {
    if (!allowNegative) return NaN;
    sign = -1;
    s = s.slice(1);
  }
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, ''); // "30.000" = thirty thousand
  }
  return /^(\d+(\.\d*)?|\.\d+)$/.test(s) ? sign * Number(s) : NaN;
}

/** Rounds to cents, avoiding binary errors such as 1.005 -> 1.00. */
export function roundCents(n: number): number {
  return Math.round((n + Math.sign(n) * Number.EPSILON) * 100) / 100 || 0;
}

// Amounts of money always group thousands (1.234,50 €), so the figures in a
// result or a table line up and read the same way.
const euroFormat = new Intl.NumberFormat(site.locale, { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const decimalFormats = new Map<number, Intl.NumberFormat>();

/** 1234.5 -> "1.234,50 €" (es-ES). */
export function formatEuro(n: number): string {
  return euroFormat.format(n).replace('-', '−');
}

/** Formats with up to `maxDecimals` decimals, Spanish style: 1234.5678 -> "1234,57". */
export function formatDecimal(n: number, maxDecimals = 2): string {
  let f = decimalFormats.get(maxDecimals);
  if (!f) {
    f = new Intl.NumberFormat(site.locale, { maximumFractionDigits: maxDecimals });
    decimalFormats.set(maxDecimals, f);
  }
  const out = f.format(n === 0 ? 0 : n);
  return out === '-0' ? '0' : out.replace('-', '−');
}
