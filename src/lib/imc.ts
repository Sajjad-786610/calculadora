// Body mass index (IMC) for adults, with the WHO classification.
//
// IMC = weight (kg) ÷ height (m)²
// The category uses the IMC rounded to one decimal, the same value the
// page shows, so 24,96 is shown as 25,0 and classed as "Sobrepeso".

export interface BmiCategory {
  /** Lower limit (inclusive). */
  min: number;
  name: string;
}

/** WHO adult categories. Source: Organización Mundial de la Salud. */
export const BMI_CATEGORIES: BmiCategory[] = [
  { min: 0, name: 'Bajo peso' },
  { min: 18.5, name: 'Peso normal' },
  { min: 25, name: 'Sobrepeso' },
  { min: 30, name: 'Obesidad de grado I' },
  { min: 35, name: 'Obesidad de grado II' },
  { min: 40, name: 'Obesidad de grado III' },
];

export const HEALTHY_MIN = 18.5;
export const HEALTHY_MAX = 24.9;

export interface BmiResult {
  /** Rounded to one decimal. */
  bmi: number;
  category: BmiCategory;
  /** Index in BMI_CATEGORIES. */
  index: number;
  /** Weight range (kg) with a normal IMC for this height. */
  healthyMin: number;
  healthyMax: number;
}

export class BmiInputError extends Error {
  constructor(public code: 'WEIGHT' | 'HEIGHT') {
    super(code);
  }
}

/** Accepted ranges, wide enough for any adult. */
export const WEIGHT_RANGE = [20, 400] as const; // kg
export const HEIGHT_RANGE = [100, 250] as const; // cm

export function calculateBmi(weightKg: number, heightCm: number): BmiResult {
  if (!Number.isFinite(weightKg) || weightKg < WEIGHT_RANGE[0] || weightKg > WEIGHT_RANGE[1]) {
    throw new BmiInputError('WEIGHT');
  }
  if (!Number.isFinite(heightCm) || heightCm < HEIGHT_RANGE[0] || heightCm > HEIGHT_RANGE[1]) {
    throw new BmiInputError('HEIGHT');
  }
  const m = heightCm / 100;
  const bmi = Math.round((weightKg / (m * m)) * 10) / 10;
  let index = 0;
  for (let i = 0; i < BMI_CATEGORIES.length; i++) if (bmi >= BMI_CATEGORIES[i].min) index = i;
  return {
    bmi,
    category: BMI_CATEGORIES[index],
    index,
    healthyMin: Math.round(HEALTHY_MIN * m * m * 10) / 10,
    healthyMax: Math.round(HEALTHY_MAX * m * m * 10) / 10,
  };
}
