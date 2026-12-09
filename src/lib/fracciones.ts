// Fraction calculation engine: addition, subtraction, multiplication, division,
// simplification, mixed numbers, decimals and percentages.

export interface Fraction {
  numerator: number;
  denominator: number;
  whole?: number;
}

export class FractionInputError extends Error {
  constructor(public code: 'ZERO_DENOMINATOR' | 'INVALID_NUMBER') {
    super(code);
  }
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % t;
    x = t;
  }
  return x === 0 ? 1 : x;
}

export function simplifyFraction(numerator: number, denominator: number): { numerator: number; denominator: number } {
  if (denominator === 0) throw new FractionInputError('ZERO_DENOMINATOR');
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    throw new FractionInputError('INVALID_NUMBER');
  }

  let num = Math.trunc(numerator);
  let den = Math.trunc(denominator);

  if (den < 0) {
    num = -num;
    den = -den;
  }

  if (num === 0) {
    return { numerator: 0, denominator: 1 };
  }

  const common = gcd(num, den);
  return {
    numerator: num / common,
    denominator: den / common,
  };
}

export function toImproper(fraction: Fraction): { numerator: number; denominator: number } {
  const den = fraction.denominator;
  if (den === 0) throw new FractionInputError('ZERO_DENOMINATOR');
  if (!Number.isFinite(fraction.numerator) || !Number.isFinite(den) || (fraction.whole !== undefined && !Number.isFinite(fraction.whole))) {
    throw new FractionInputError('INVALID_NUMBER');
  }

  let num = Math.trunc(fraction.numerator);
  const whole = fraction.whole !== undefined ? Math.trunc(fraction.whole) : 0;

  if (whole !== 0) {
    const absWhole = Math.abs(whole);
    const absNum = Math.abs(num);
    const improperNum = absWhole * Math.abs(den) + absNum;
    num = whole < 0 ? -improperNum : improperNum;
  }

  return simplifyFraction(num, den);
}

export function toMixed(numerator: number, denominator: number): { whole: number; numerator: number; denominator: number } {
  const simplified = simplifyFraction(numerator, denominator);
  const num = simplified.numerator;
  const den = simplified.denominator;

  const whole = Math.trunc(num / den);
  const remNum = Math.abs(num % den);

  return {
    whole,
    numerator: remNum,
    denominator: den,
  };
}

export function addFractions(a: Fraction, b: Fraction) {
  const impA = toImproper(a);
  const impB = toImproper(b);

  const commonDen = impA.denominator * impB.denominator;
  const newNum = impA.numerator * impB.denominator + impB.numerator * impA.denominator;

  const simplified = simplifyFraction(newNum, commonDen);
  const decimal = simplified.numerator / simplified.denominator;
  const percentage = decimal * 100;
  const mixed = toMixed(simplified.numerator, simplified.denominator);

  return {
    numerator: simplified.numerator,
    denominator: simplified.denominator,
    decimal,
    percentage,
    mixed,
  };
}

export function subtractFractions(a: Fraction, b: Fraction) {
  const impA = toImproper(a);
  const impB = toImproper(b);

  const commonDen = impA.denominator * impB.denominator;
  const newNum = impA.numerator * impB.denominator - impB.numerator * impA.denominator;

  const simplified = simplifyFraction(newNum, commonDen);
  const decimal = simplified.numerator / simplified.denominator;
  const percentage = decimal * 100;
  const mixed = toMixed(simplified.numerator, simplified.denominator);

  return {
    numerator: simplified.numerator,
    denominator: simplified.denominator,
    decimal,
    percentage,
    mixed,
  };
}

export function multiplyFractions(a: Fraction, b: Fraction) {
  const impA = toImproper(a);
  const impB = toImproper(b);

  const newNum = impA.numerator * impB.numerator;
  const newDen = impA.denominator * impB.denominator;

  const simplified = simplifyFraction(newNum, newDen);
  const decimal = simplified.numerator / simplified.denominator;
  const percentage = decimal * 100;
  const mixed = toMixed(simplified.numerator, simplified.denominator);

  return {
    numerator: simplified.numerator,
    denominator: simplified.denominator,
    decimal,
    percentage,
    mixed,
  };
}

export function divideFractions(a: Fraction, b: Fraction) {
  const impA = toImproper(a);
  const impB = toImproper(b);

  if (impB.numerator === 0) {
    throw new FractionInputError('ZERO_DENOMINATOR');
  }

  const newNum = impA.numerator * impB.denominator;
  const newDen = impA.denominator * impB.numerator;

  const simplified = simplifyFraction(newNum, newDen);
  const decimal = simplified.numerator / simplified.denominator;
  const percentage = decimal * 100;
  const mixed = toMixed(simplified.numerator, simplified.denominator);

  return {
    numerator: simplified.numerator,
    denominator: simplified.denominator,
    decimal,
    percentage,
    mixed,
  };
}

