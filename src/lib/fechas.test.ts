import { describe, expect, it } from 'vitest';
import { calculateAge, calculateRange, DateInputError, weekdaysBetween, ymdBetween } from './fechas';
import { parseIsoDate } from './despido';

const d = (s: string) => parseIsoDate(s)!;

describe('ymdBetween', () => {
  it.each([
    ['2000-01-15', '2026-11-11', [26, 9, 27]],
    ['2026-01-15', '2026-03-14', [0, 1, 27]],
    ['2026-01-31', '2026-03-01', [0, 1, 1]], // 31/01 + 1 month = 28/02, + 1 day
    ['2026-01-31', '2026-02-28', [0, 1, 0]],
    ['2026-03-31', '2026-04-30', [0, 1, 0]],
    ['2025-12-20', '2026-01-05', [0, 0, 16]],
    ['2026-05-10', '2026-05-10', [0, 0, 0]],
  ])('%s → %s', (a, b, [years, months, days]) => expect(ymdBetween(d(a), d(b))).toEqual({ years, months, days }));
});

describe('calculateAge', () => {
  it('exact age, totals and next birthday', () => {
    const r = calculateAge(d('1990-05-20'), d('2026-11-11'));
    expect([r.years, r.months, r.days]).toEqual([36, 5, 22]);
    expect(r.totalMonths).toBe(437);
    expect(r.totalDays).toBe(13324);
    expect(r.nextAge).toBe(37);
    expect(r.daysToBirthday).toBe(190); // 20/05/2027
    expect(r.bornWeekday).toBe('domingo');
  });
  it('birthday today', () => {
    const r = calculateAge(d('2000-11-11'), d('2026-11-11'));
    expect(r.years).toBe(26);
    expect(r.daysToBirthday).toBe(0);
    expect(r.nextAge).toBe(26);
  });
  it('born on 29 February', () => {
    expect(calculateAge(d('2000-02-29'), d('2001-02-27')).years).toBe(0);
    expect(calculateAge(d('2000-02-29'), d('2001-02-28')).years).toBe(1);
    expect(calculateAge(d('2000-02-29'), d('2001-02-28')).daysToBirthday).toBe(0);
    expect(calculateAge(d('2000-02-29'), d('2023-03-01')).daysToBirthday).toBe(365); // 29/02/2024
    expect(calculateAge(d('2000-02-29'), d('2024-02-29')).years).toBe(24);
  });
  it('rejects a birth date in the future', () => {
    expect(() => calculateAge(d('2030-01-01'), d('2026-11-11'))).toThrow(DateInputError);
  });
});

describe('calculateRange', () => {
  it('days between two dates', () => {
    const r = calculateRange(d('2026-01-01'), d('2026-12-31'));
    expect(r.days_total).toBe(364);
    expect(calculateRange(d('2026-01-01'), d('2026-12-31'), true).days_total).toBe(365);
  });
  it('weeks and remainder', () => {
    const r = calculateRange(d('2026-11-01'), d('2026-11-24'));
    expect(r.days_total).toBe(23);
    expect([r.weeks, r.weekRemainder]).toEqual([3, 2]);
  });
  it('leap years', () => expect(calculateRange(d('2024-01-01'), d('2025-01-01')).days_total).toBe(366));
  it('swaps reversed dates', () => {
    const r = calculateRange(d('2026-03-10'), d('2026-03-01'));
    expect(r.days_total).toBe(9);
    expect(r.swapped).toBe(true);
  });
  it('same day', () => {
    expect(calculateRange(d('2026-03-10'), d('2026-03-10')).days_total).toBe(0);
    expect(calculateRange(d('2026-03-10'), d('2026-03-10'), true).days_total).toBe(1);
  });
  it('weekdays (Mon–Fri)', () => {
    // Mon 02/11/2026 → Sun 15/11/2026, end included: 10 weekdays
    expect(calculateRange(d('2026-11-02'), d('2026-11-15'), true).weekdays).toBe(10);
    // end excluded: 02/11 → 06/11 (Fri) counts Mon–Thu = 4
    expect(calculateRange(d('2026-11-02'), d('2026-11-06')).weekdays).toBe(4);
  });
  it('weekdaysBetween matches a day-by-day count', () => {
    const start = d('2026-01-01');
    for (let len = 0; len < 40; len++) {
      const end = new Date(start.getTime() + len * 86_400_000);
      let slow = 0;
      for (let t = start.getTime(); t <= end.getTime(); t += 86_400_000) {
        const dow = new Date(t).getUTCDay();
        if (dow !== 0 && dow !== 6) slow++;
      }
      expect(weekdaysBetween(start, end)).toBe(slow);
    }
  });
});
