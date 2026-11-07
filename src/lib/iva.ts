// IVA (Spanish VAT) for an amount, with optional IRPF withholding for
// freelancers' invoices (factura de autónomo).
//
// Add VAT:     base -> IVA = base × rate; total = base + IVA
// Remove VAT:  total (VAT included) -> base = total ÷ (1 + rate)
// Withholding: retención = base × IRPF rate; amount to collect = base + IVA − retención
//
// Each amount is rounded to cents, as on an invoice.
import { roundCents } from './number';

/** Current rates in Spain (peninsula and Balearic Islands). Source: AEAT. */
export const VAT_RATES = [21, 10, 4] as const;
/** Common IRPF withholding rates on professional invoices. */
export const IRPF_RATES = [15, 7] as const;

export interface VatInput {
  amount: number;
  /** VAT rate in percent, e.g. 21. */
  rate: number;
  /** 'add': amount is the base. 'remove': amount already includes VAT. */
  mode: 'add' | 'remove';
  /** IRPF withholding in percent (0 = none). */
  irpf?: number;
}

export interface VatResult {
  base: number;
  vat: number;
  withholding: number;
  /** Base + VAT. */
  total: number;
  /** What the client pays: total − withholding. */
  toCollect: number;
}

export class VatInputError extends Error {
  constructor(public code: 'AMOUNT' | 'RATE') {
    super(code);
  }
}

export function calculateVat({ amount, rate, mode, irpf = 0 }: VatInput): VatResult {
  if (!Number.isFinite(amount) || amount < 0) throw new VatInputError('AMOUNT');
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new VatInputError('RATE');
  if (!Number.isFinite(irpf) || irpf < 0 || irpf > 100) throw new VatInputError('RATE');

  let base: number;
  let vat: number;
  if (mode === 'add') {
    base = roundCents(amount);
    vat = roundCents((base * rate) / 100);
  } else {
    // Keep base + VAT equal to the amount entered, so the invoice adds up.
    const total = roundCents(amount);
    base = roundCents(total / (1 + rate / 100));
    vat = roundCents(total - base);
  }
  const withholding = roundCents((base * irpf) / 100);
  const total = roundCents(base + vat);
  return { base, vat, withholding, total, toCollect: roundCents(total - withholding) };
}
