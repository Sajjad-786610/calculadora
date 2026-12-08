// Net salary calculation engine (IRPF + Social Security) for Spain - 2026 rules.
// Sources: Agencia Tributaria (AEAT) withholding algorithm and Seguridad Social contribution rates.

import { roundCents } from './number';

export type EmploymentType = 'indefinido' | 'temporal';
export type FamilySituation = '1' | '2' | '3'; // 1: soltero/a sin hijos, 2: casado con dos ingresos..., 3: casado con un solo ingreso / monoparental
export type DisabilityLevel = 'ninguna' | '33' | '65';

export interface SueldoNetoInput {
  annualGross: number;
  payPeriods: 12 | 14;
  employmentType: EmploymentType;
  familySituation: FamilySituation;
  children: number;
  disability: DisabilityLevel;
}

export interface SueldoNetoResult {
  annualGross: number;
  annualNet: number;
  monthlyNet: number;
  payPeriods: 12 | 14;
  socialSecurity: {
    total: number;
    commonContingencies: number;
    unemployment: number;
    training: number;
    mei: number;
  };
  irpf: {
    amount: number;
    effectiveRate: number;
  };
  monthlySocialSecurity: number;
  monthlyIrpf: number;
}

export class SueldoNetoInputError extends Error {
  constructor(public code: 'GROSS_SALARY') {
    super(code);
  }
}

export function calculateSocialSecurity(annualGross: number, employmentType: EmploymentType) {
  const MAX_BASE_ANNUAL = 61214.40;
  const taxableBase = Math.min(annualGross, MAX_BASE_ANNUAL);

  const commonRate = 0.047;
  const unemploymentRate = employmentType === 'indefinido' ? 0.0155 : 0.0160;
  const trainingRate = 0.0010;
  const meiRate = 0.0015;

  const commonContingencies = roundCents(taxableBase * commonRate);
  const unemployment = roundCents(taxableBase * unemploymentRate);
  const training = roundCents(taxableBase * trainingRate);
  const mei = roundCents(taxableBase * meiRate);
  
  const total = roundCents(commonContingencies + unemployment + training + mei);

  return { taxableBase, total, commonContingencies, unemployment, training, mei };
}


export function calculateIrpf(
  annualGross: number,
  socialSecurityTotal: number,
  familySituation: FamilySituation,
  children: number,
  disability: DisabilityLevel
): { amount: number; effectiveRate: number } {
  const deductibleExpenses = 2000;
  const netWorkIncome = Math.max(0, annualGross - socialSecurityTotal - deductibleExpenses);

  let reduction = 0;
  if (netWorkIncome <= 14852) {
    reduction = 7302;
  } else if (netWorkIncome < 19247.5) {
    reduction = 7302 - 1.65 * (netWorkIncome - 14852);
  }
  const taxableIncome = Math.max(0, netWorkIncome - reduction);

  let personalMinimum = 5550;
  if (familySituation === '3') personalMinimum += 3400;

  let childrenMinimum = 0;
  const childWeights = [2400, 2700, 4000, 4500];
  for (let i = 0; i < children; i++) {
    childrenMinimum += childWeights[Math.min(i, childWeights.length - 1)];
  }

  let disabilityMinimum = 0;
  if (disability === '33') disabilityMinimum = 3000;
  else if (disability === '65') disabilityMinimum = 9000;

  const totalMinimum = personalMinimum + childrenMinimum + disabilityMinimum;

  const brackets = [
    { limit: 12450, rate: 0.19 },
    { limit: 20200, rate: 0.24 },
    { limit: 35200, rate: 0.30 },
    { limit: 60000, rate: 0.37 },
    { limit: 300000, rate: 0.45 },
    { limit: Infinity, rate: 0.47 },
  ];

  function taxOn(base: number): number {
    let tax = 0;
    let prevLimit = 0;
    for (const b of brackets) {
      if (base <= prevLimit) break;
      const taxableInBracket = Math.min(base, b.limit) - prevLimit;
      tax += taxableInBracket * b.rate;
      prevLimit = b.limit;
    }
    return tax;
  }

  const taxOnIncome = taxOn(taxableIncome);
  const taxOnMinimum = taxOn(totalMinimum);

  const rawIrpf = Math.max(0, taxOnIncome - taxOnMinimum * 0.19);
  const finalIrpf = roundCents(rawIrpf);

  const effectiveRate = annualGross > 0 ? Number(((finalIrpf / annualGross) * 100).toFixed(2)) : 0;

  return { amount: finalIrpf, effectiveRate };
}

export function calculateSueldoNeto(input: SueldoNetoInput): SueldoNetoResult {
  const { annualGross, payPeriods, employmentType, familySituation, children, disability } = input;

  if (!(annualGross > 0) || !Number.isFinite(annualGross)) {
    throw new SueldoNetoInputError('GROSS_SALARY');
  }

  const ss = calculateSocialSecurity(annualGross, employmentType);
  const irpf = calculateIrpf(annualGross, ss.total, familySituation, children, disability);

  const annualNet = roundCents(annualGross - ss.total - irpf.amount);
  const monthlyNet = roundCents(annualNet / payPeriods);
  const monthlySocialSecurity = roundCents(ss.total / payPeriods);
  const monthlyIrpf = roundCents(irpf.amount / payPeriods);

  return {
    annualGross: roundCents(annualGross),
    annualNet,
    monthlyNet,
    payPeriods,
    socialSecurity: {
      total: ss.total,
      commonContingencies: ss.commonContingencies,
      unemployment: ss.unemployment,
      training: ss.training,
      mei: ss.mei,
    },
    irpf: {
      amount: irpf.amount,
      effectiveRate: irpf.effectiveRate,
    },
    monthlySocialSecurity,
    monthlyIrpf,
  };
}
