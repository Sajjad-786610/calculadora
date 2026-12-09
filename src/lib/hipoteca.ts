// Mortgage calculation engine (Sistema Francés) for Spain.
// Sources: Banco de España / standard Spanish amortization formulas.

import { roundCents } from './number';

export interface HipotecaInput {
  loanAmount: number; // 1.000 to 2.000.000 €
  annualRate: number; // 0 to 20 %
  years: number; // 1 to 40 years
}

export interface AmortizationMonth {
  month: number;
  year: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

export interface AmortizationYear {
  year: number;
  paid: number;
  interest: number;
  principal: number;
  balance: number;
}

export interface HipotecaResult {
  loanAmount: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  months: number;
  schedule: AmortizationMonth[];
  yearly: AmortizationYear[];
}

export class HipotecaInputError extends Error {
  constructor(public code: 'LOAN' | 'RATE' | 'YEARS') {
    super(code);
  }
}

export const MIN_LOAN = 1000;
export const MAX_LOAN = 2000000;
export const MIN_RATE = 0;
export const MAX_RATE = 20;
export const MIN_YEARS = 1;
export const MAX_YEARS = 40;

/**
 * Calculates monthly payment (cuota) using the French amortization system.
 */
export function calculateMonthlyPayment(principal: number, annualRate: number, years: number): number {
  const i = annualRate / 100 / 12;
  const n = years * 12;
  if (i === 0) {
    return roundCents(principal / n);
  }
  const factor = Math.pow(1 + i, n);
  const payment = principal * ((i * factor) / (factor - 1));
  return roundCents(payment);
}

export function calculateHipoteca(input: HipotecaInput): HipotecaResult {
  const { loanAmount, annualRate, years } = input;

  if (!Number.isFinite(loanAmount) || loanAmount < MIN_LOAN || loanAmount > MAX_LOAN) {
    throw new HipotecaInputError('LOAN');
  }
  if (!Number.isFinite(annualRate) || annualRate < MIN_RATE || annualRate > MAX_RATE) {
    throw new HipotecaInputError('RATE');
  }
  if (!Number.isInteger(years) || years < MIN_YEARS || years > MAX_YEARS) {
    throw new HipotecaInputError('YEARS');
  }

  const i = annualRate / 100 / 12;
  const n = years * 12;
  const monthlyPayment = calculateMonthlyPayment(loanAmount, annualRate, years);

  const schedule: AmortizationMonth[] = [];
  let balance = loanAmount;
  let totalPaid = 0;
  let totalInterest = 0;

  for (let m = 1; m <= n; m++) {
    const currentYear = Math.ceil(m / 12);
    let interest = roundCents(balance * i);
    let principalPaid = roundCents(monthlyPayment - interest);

    if (m === n || balance - principalPaid < 0.01) {
      principalPaid = balance;
      interest = roundCents(monthlyPayment - principalPaid);
      if (interest < 0) interest = 0;
    }

    balance = roundCents(Math.max(0, balance - principalPaid));
    const actualPayment = roundCents(interest + principalPaid);

    totalPaid = roundCents(totalPaid + actualPayment);
    totalInterest = roundCents(totalInterest + interest);

    schedule.push({
      month: m,
      year: currentYear,
      payment: actualPayment,
      interest,
      principal: principalPaid,
      balance,
    });
  }

  // Aggregate yearly summary
  const yearlyMap = new Map<number, { paid: number; interest: number; principal: number; balance: number }>();
  for (const row of schedule) {
    let yData = yearlyMap.get(row.year);
    if (!yData) {
      yData = { paid: 0, interest: 0, principal: 0, balance: row.balance };
      yearlyMap.set(row.year, yData);
    }
    yData.paid = roundCents(yData.paid + row.payment);
    yData.interest = roundCents(yData.interest + row.interest);
    yData.principal = roundCents(yData.principal + row.principal);
    yData.balance = row.balance;
  }

  const yearly: AmortizationYear[] = [];
  for (const [y, data] of yearlyMap.entries()) {
    yearly.push({
      year: y,
      paid: data.paid,
      interest: data.interest,
      principal: data.principal,
      balance: data.balance,
    });
  }

  return {
    loanAmount: roundCents(loanAmount),
    monthlyPayment,
    totalPaid,
    totalInterest,
    months: n,
    schedule,
    yearly,
  };
}
