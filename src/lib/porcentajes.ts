// Percentage calculations. Each function returns null when the result is
// undefined (e.g. dividing by zero), so the UI can show a message instead.

/** What is p % of x?  p × x ÷ 100 */
export const percentOf = (p: number, x: number): number => (p * x) / 100;

/** What percent is a of b?  a ÷ b × 100 */
export const whatPercent = (a: number, b: number): number | null => (b === 0 ? null : (a / b) * 100);

/** Percentage change from `from` to `to`:  (to − from) ÷ |from| × 100 */
export const percentChange = (from: number, to: number): number | null =>
  from === 0 ? null : ((to - from) / Math.abs(from)) * 100;

/** x increased (or decreased, with a negative p) by p %:  x × (1 + p ÷ 100) */
export const applyPercent = (x: number, p: number): number => x * (1 + p / 100);

/** x is p % of what number?  x × 100 ÷ p */
export const wholeFromPart = (x: number, p: number): number | null => (p === 0 ? null : (x * 100) / p);

/** Removes floating-point noise for display: 0.1 + 0.2 -> 0.3. */
export const clean = (n: number): number => (n === 0 ? 0 : Number(n.toPrecision(12)));
