// Compound interest with optional monthly contributions.
//
// Without contributions:  final = capital × (1 + r ÷ n)^(n × years)
// With contributions, the balance is simulated month by month: interest
// is applied with the monthly rate equivalent to the chosen compounding,
// and each contribution is added at the end of the month.
//
// Amounts are not rounded during the simulation, only for display.

/** Times per year that interest is added to the balance. */
export const COMPOUNDING = { anual: 1, semestral: 2, trimestral: 4, mensual: 12, diaria: 365 } as const;
export type Compounding = keyof typeof COMPOUNDING;

export interface InterestInput {
  /** Starting amount, in euros. */
  capital: number;
  /** Amount added at the end of every month (0 = none). */
  monthly?: number;
  /** Nominal annual rate in percent, e.g. 5. */
  rate: number;
  /** Whole years, 1–100. */
  years: number;
  compounding?: Compounding;
}

export interface YearRow {
  year: number;
  /** Total contributed so far, including the starting capital. */
  contributed: number;
  /** Interest earned so far. */
  interest: number;
  balance: number;
}

export interface InterestResult {
  final: number;
  contributed: number;
  interest: number;
  /** Effective annual rate (TAE-style), in percent. */
  effectiveRate: number;
  rows: YearRow[];
}

export class InterestInputError extends Error {
  constructor(public code: 'CAPITAL' | 'RATE' | 'YEARS') {
    super(code);
  }
}

export const MAX_YEARS = 100;

export function compoundInterest({
  capital,
  monthly = 0,
  rate,
  years,
  compounding = 'anual',
}: InterestInput): InterestResult {
  if (!Number.isFinite(capital) || capital < 0 || !Number.isFinite(monthly) || monthly < 0) {
    throw new InterestInputError('CAPITAL');
  }
  if (!Number.isFinite(rate) || rate < -100 || rate > 100) throw new InterestInputError('RATE');
  if (!Number.isInteger(years) || years < 1 || years > MAX_YEARS) throw new InterestInputError('YEARS');

  const n = COMPOUNDING[compounding];
  const perPeriod = 1 + rate / 100 / n;
  const yearFactor = perPeriod ** n;
  const monthFactor = perPeriod ** (n / 12);

  const rows: YearRow[] = [];
  let balance = capital;
  let contributed = capital;
  for (let y = 1; y <= years; y++) {
    if (monthly > 0) {
      for (let m = 0; m < 12; m++) balance = balance * monthFactor + monthly;
      contributed += monthly * 12;
    } else {
      // Exact yearly step when there are no contributions.
      balance *= yearFactor;
    }
    rows.push({ year: y, contributed, interest: balance - contributed, balance });
  }
  return {
    final: balance,
    contributed,
    interest: balance - contributed,
    effectiveRate: (yearFactor - 1) * 100,
    rows,
  };
}
