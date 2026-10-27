import { describe, expect, it } from 'vitest';
import { calculateSeverance, parseIsoDate, parseSpanishAmount, serviceMonths, SeveranceInputError } from './despido';

const d = (s: string) => parseIsoDate(s)!;
const calc = (start: string, end: string, annualSalary: number, type: 'improcedente' | 'objetivo' | 'temporal') =>
  calculateSeverance({ start: d(start), end: d(end), annualSalary, type });

describe('serviceMonths', () => {
  it.each([
    ['2020-03-01', '2021-02-28', 12], // exactly one year
    ['2020-03-01', '2020-03-31', 1],
    ['2020-03-15', '2021-03-20', 13], // a started month counts
    ['2020-01-15', '2020-02-14', 1],
    ['2020-01-15', '2020-02-15', 2], // one day into the second month
    ['2024-05-10', '2024-05-10', 1], // a single day
    ['2015-01-01', '2024-12-31', 120],
  ])('%s → %s = %i months', (a, b, m) => expect(serviceMonths(d(a), d(b))).toBe(m));
});

describe('calculateSeverance', () => {
  it('improcedente after 2012: 33 days/year', () => {
    // 10 years × 33 = 330 days × (30.000 / 365)
    const r = calc('2015-01-01', '2024-12-31', 30000, 'improcedente');
    expect(r.days).toBe(330);
    expect(r.amount).toBe(27123.29);
    expect(r.capped).toBe(false);
  });

  it('improcedente is capped at 720 days (24 months)', () => {
    const r = calc('2012-03-01', '2040-02-28', 36500, 'improcedente');
    expect(r.days).toBe(720);
    expect(r.amount).toBe(72000);
    expect(r.capped).toBe(true);
  });

  it('objetivo: 20 days/year, capped at 360', () => {
    expect(calc('2020-01-01', '2022-12-31', 36500, 'objetivo').days).toBe(60);
    const long = calc('2000-01-01', '2030-12-31', 36500, 'objetivo');
    expect(long.days).toBe(360);
    expect(long.capped).toBe(true);
  });

  it('temporal: 12 days/year, prorated by month', () => {
    const r = calc('2024-01-01', '2024-06-30', 36500, 'temporal'); // 6 months
    expect(r.days).toBe(6);
    expect(r.amount).toBe(600);
  });

  it('improcedente before 2012 reform: 45 days then 33 days, cap 720', () => {
    const r = calc('2000-01-01', '2020-12-31', 36500, 'improcedente');
    // before: 2000-01-01..2012-02-11 = 12 years + 1 month + 11 days → 146 months
    expect(r.split!.monthsBefore).toBe(146);
    expect(r.split!.daysBefore).toBe(547.5);
    expect(r.split!.monthsAfter).toBe(107);
    expect(r.days).toBe(720);
    expect(r.capped).toBe(true);
  });

  it('pre-2012 days above 720 become the cap (max 1260)', () => {
    // 1985-01-01..2012-02-11 ≈ 326 months × 45/12 = 1222.5 days > 720
    const r = calc('1985-01-01', '2020-12-31', 36500, 'improcedente');
    expect(r.split!.daysBefore).toBe(1222.5);
    expect(r.days).toBe(1222.5);
    expect(r.capped).toBe(true);
  });

  it('pre-2012 cap never exceeds 1260 days (42 months)', () => {
    const r = calc('1970-01-01', '2020-12-31', 36500, 'improcedente');
    expect(r.days).toBe(1260);
  });

  it('contract that started and ended before 2012', () => {
    const r = calc('2008-01-01', '2011-12-31', 36500, 'improcedente');
    expect(r.split!.monthsAfter).toBe(0);
    expect(r.days).toBe(180); // 4 years × 45
  });

  it('rejects end before start', () => {
    expect(() => calc('2020-01-01', '2019-01-01', 30000, 'objetivo')).toThrow(SeveranceInputError);
  });
  it('rejects zero or negative salary', () => {
    expect(() => calc('2020-01-01', '2021-01-01', 0, 'objetivo')).toThrow(SeveranceInputError);
  });
});

describe('parseIsoDate', () => {
  it('rejects impossible dates', () => expect(parseIsoDate('2023-02-30')).toBeNull());
  it('rejects bad formats', () => expect(parseIsoDate('30/01/2020')).toBeNull());
});

describe('parseSpanishAmount', () => {
  it.each([
    ['30.000', 30000],
    ['30.000,50', 30000.5],
    ['1234,5', 1234.5],
    ['1234.5', 1234.5],
    ['1.234.567', 1234567],
    ['2.500 €', 2500],
    ['', NaN],
    ['abc', NaN],
    ['-100', NaN],
    ['1,2,3', NaN],
  ])('%s → %d', (s, n) => expect(parseSpanishAmount(s)).toBe(n));
});
