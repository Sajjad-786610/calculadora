// Severance pay (indemnización por despido) under Spanish law.
// Sources: Estatuto de los Trabajadores (RDLeg. 2/2015): arts. 49.1.c, 53.1.b,
// 56.1 and transitional provision 11ª (contracts signed before 12/02/2012).
//
// Rules used:
//  - Daily salary = gross annual salary / 365.
//  - Periods shorter than a year are prorated by months; a started month
//    counts as a full month (Supreme Court criterion).
//  - Improcedente: 33 days/year, max 720 days (24 monthly payments).
//    Service before 12/02/2012: 45 days/year for that period. The cap is 720
//    days, unless the pre-2012 part alone exceeds 720 days: then that amount
//    is the cap, never more than 1260 days (42 monthly payments).
//  - Objetivo (procedente): 20 days/year, max 360 days (12 monthly payments).
//  - End of temporary contract: 12 days/year, no cap.

export type DismissalType = 'improcedente' | 'objetivo' | 'temporal';

export interface SeveranceInput {
  start: Date; // first day of work
  end: Date; // last day of work (dismissal date)
  annualSalary: number; // gross, including extra payments
  type: DismissalType;
}

export interface SeveranceResult {
  amount: number; // euros, rounded to cents
  days: number; // days of salary paid
  dailySalary: number;
  months: number; // months of service counted
  capped: boolean;
  capDays: number | null;
  /** Only for improcedente contracts that started before 12/02/2012. */
  split?: { monthsBefore: number; daysBefore: number; monthsAfter: number; daysAfter: number };
}

export type SeveranceError = 'DATES_ORDER' | 'SALARY' | 'DATE_INVALID';

export class SeveranceInputError extends Error {
  constructor(public code: SeveranceError) {
    super(code);
  }
}

const REFORM_DATE = utc(2012, 2, 12); // 12/02/2012

function utc(y: number, m: number, d: number): Date {
  return new Date(Date.UTC(y, m - 1, d));
}

/** Parses "aaaa-mm-dd" (from <input type="date">) as a UTC date. */
export function parseIsoDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const d = utc(+m[1], +m[2], +m[3]);
  return d.getUTCDate() === +m[3] ? d : null;
}

const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

/**
 * Months of service from `start` to `end` (both days included).
 * A started month counts as a full month.
 */
export function serviceMonths(start: Date, end: Date): number {
  const until = addDays(end, 1); // end day is worked
  let months =
    (until.getUTCFullYear() - start.getUTCFullYear()) * 12 + (until.getUTCMonth() - start.getUTCMonth());
  const dayDiff = until.getUTCDate() - start.getUTCDate();
  if (dayDiff < 0) months -= 1;
  if (dayDiff !== 0) months += 1; // partial month counts as full
  return Math.max(0, months);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateSeverance(input: SeveranceInput): SeveranceResult {
  const { start, end, annualSalary, type } = input;
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) throw new SeveranceInputError('DATE_INVALID');
  if (end < start) throw new SeveranceInputError('DATES_ORDER');
  if (!(annualSalary > 0) || !Number.isFinite(annualSalary)) throw new SeveranceInputError('SALARY');

  const dailySalary = annualSalary / 365;
  const months = serviceMonths(start, end);
  let days: number;
  let capDays: number | null;
  let split: SeveranceResult['split'];

  if (type === 'improcedente' && start < REFORM_DATE) {
    const lastOldDay = addDays(REFORM_DATE, -1);
    const monthsBefore = serviceMonths(start, end < REFORM_DATE ? end : lastOldDay);
    const monthsAfter = end >= REFORM_DATE ? serviceMonths(REFORM_DATE, end) : 0;
    const daysBefore = (45 * monthsBefore) / 12;
    const daysAfter = (33 * monthsAfter) / 12;
    days = daysBefore + daysAfter;
    capDays = daysBefore > 720 ? Math.min(daysBefore, 1260) : 720;
    split = { monthsBefore, daysBefore, monthsAfter, daysAfter };
  } else {
    const perYear = type === 'improcedente' ? 33 : type === 'objetivo' ? 20 : 12;
    days = (perYear * months) / 12;
    capDays = type === 'improcedente' ? 720 : type === 'objetivo' ? 360 : null;
  }

  const capped = capDays !== null && days > capDays;
  if (capped) days = capDays!;

  return {
    amount: round2(days * dailySalary),
    days: round2(days),
    dailySalary: round2(dailySalary),
    months: split ? split.monthsBefore + split.monthsAfter : months,
    capped,
    capDays,
    split,
  };
}

/**
 * Parses an amount typed the Spanish way: "30.000", "30.000,50", "1234,5".
 * Also accepts "1234.5". Returns NaN if it is not a number.
 */
export function parseSpanishAmount(raw: string): number {
  let s = raw.trim().replace(/\s|€/g, '');
  if (s === '') return NaN;
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, ''); // "30.000" = thirty thousand
  }
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}
