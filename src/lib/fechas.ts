// Date calculations: exact age and the time between two dates.
// All dates are UTC midnights (see parseIsoDate in despido.ts), so daylight
// saving changes never add or remove a day.

const DAY = 86_400_000;

export interface Ymd {
  years: number;
  months: number;
  days: number;
}

const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); // m: 0–11

/**
 * `d` plus `n` months. If the target month is shorter, the last day of that
 * month is used (31/01 + 1 month = 28/02), as in art. 5 of the Código Civil.
 */
export function addMonths(d: Date, n: number): Date {
  const total = d.getUTCMonth() + n;
  const y = d.getUTCFullYear() + Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), daysInMonth(y, m))));
}

/**
 * Calendar difference from `a` to `b` (a ≤ b) in years, months and days:
 * whole months first, then the days left. 15/01 → 14/03 is 1 month and 27 days.
 * Someone born on 29 February turns a year older on 28 February in common years.
 */
export function ymdBetween(a: Date, b: Date): Ymd {
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  let anchor = addMonths(a, months);
  if (anchor.getTime() > b.getTime()) anchor = addMonths(a, --months);
  return { years: Math.floor(months / 12), months: months % 12, days: daysBetween(anchor, b) };
}

/** Whole days from `a` to `b` (negative if b is earlier). */
export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);

/** Monday–Friday days from a to b, both included (a ≤ b). Public holidays are not excluded. */
export function weekdaysBetween(a: Date, b: Date): number {
  const total = daysBetween(a, b) + 1;
  const full = Math.floor(total / 7);
  let count = full * 5;
  const startDow = a.getUTCDay(); // 0 = Sunday
  for (let i = 0; i < total % 7; i++) {
    const dow = (startDow + full * 7 + i) % 7;
    if (dow !== 0 && dow !== 6) count++;
  }
  return count;
}

export const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export class DateInputError extends Error {
  constructor(public code: 'ORDER') {
    super(code);
  }
}

export interface AgeResult extends Ymd {
  totalDays: number;
  totalMonths: number;
  /** Days until the next birthday (0 = today is the birthday). */
  daysToBirthday: number;
  /** Age the person turns on the next birthday. */
  nextAge: number;
  bornWeekday: string;
}

/** Next birthday on or after `from` (29/02 → 28/02 in common years). */
function nextBirthday(birth: Date, from: Date): Date {
  const years = from.getUTCFullYear() - birth.getUTCFullYear();
  const d = addMonths(birth, years * 12);
  return d.getTime() < from.getTime() ? addMonths(birth, (years + 1) * 12) : d;
}

export function calculateAge(birth: Date, on: Date): AgeResult {
  if (birth.getTime() > on.getTime()) throw new DateInputError('ORDER');
  const ymd = ymdBetween(birth, on);
  const next = nextBirthday(birth, on);
  const isToday = next.getTime() === on.getTime();
  return {
    ...ymd,
    totalDays: daysBetween(birth, on),
    totalMonths: ymd.years * 12 + ymd.months,
    daysToBirthday: daysBetween(on, next),
    nextAge: isToday ? ymd.years : ymd.years + 1,
    bornWeekday: WEEKDAYS[birth.getUTCDay()],
  };
}

export interface RangeResult extends Ymd {
  /** Days from start to end; one more when the end day is included. */
  days_total: number;
  weeks: number;
  weekRemainder: number;
  /** Monday–Friday days in the period (end day included if chosen). */
  weekdays: number;
  /** True if the dates were entered in reverse order (they are swapped). */
  swapped: boolean;
}

export function calculateRange(start: Date, end: Date, includeEnd = false): RangeResult {
  const swapped = start.getTime() > end.getTime();
  const [a, b] = swapped ? [end, start] : [start, end];
  const effectiveEnd = includeEnd ? new Date(b.getTime() + DAY) : b;
  const total = daysBetween(a, effectiveEnd);
  return {
    ...ymdBetween(a, effectiveEnd),
    days_total: total,
    weeks: Math.floor(total / 7),
    weekRemainder: total % 7,
    weekdays: total === 0 ? 0 : weekdaysBetween(a, new Date(effectiveEnd.getTime() - DAY)),
    swapped,
  };
}
