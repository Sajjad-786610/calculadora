// Unit conversion engine: length, weight, temperature, volume, speed.

export type LengthUnit = 'mm' | 'cm' | 'm' | 'km' | 'pulgada' | 'pie' | 'yarda' | 'milla';
export type WeightUnit = 'g' | 'kg' | 'tonelada' | 'onza' | 'libra';
export type TempUnit = 'celsius' | 'fahrenheit' | 'kelvin';
export type VolumeUnit = 'ml' | 'litro' | 'galon';
export type SpeedUnit = 'kmh' | 'mph' | 'ms';

export type Category = 'longitud' | 'peso' | 'temperatura' | 'volumen' | 'velocidad';
export type Unit = LengthUnit | WeightUnit | TempUnit | VolumeUnit | SpeedUnit;

export class ConversorInputError extends Error {
  constructor(public code: 'AMOUNT' | 'UNIT') {
    super(code);
  }
}

// Exact factors to base unit:
// Longitud base: metros (m)
const LENGTH_TO_METERS: Record<LengthUnit, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  pulgada: 0.0254,          // 1 pulgada = 2,54 cm = 0,0254 m
  pie: 0.3048,              // 1 pie = 12 pulgadas = 0,3048 m
  yarda: 0.9144,            // 1 yarda = 3 pies = 0,9144 m
  milla: 1609.34,           // 1 milla = 1,60934 km = 1609,34 m
};

// Peso base: gramos (g)
const WEIGHT_TO_GRAMS: Record<WeightUnit, number> = {
  g: 1,
  kg: 1000,
  tonelada: 1000000,
  onza: 28.349523125,       // 1 onza = 28,3495 g aprox (standard)
  libra: 453.592,           // 1 libra = 453,592 g
};

// Volumen base: litros (l)
const VOLUME_TO_LITERS: Record<VolumeUnit, number> = {
  ml: 0.001,
  litro: 1,
  galon: 3.78541,           // 1 galón US = 3,78541 litros
};

// Velocidad base: kilómetros por hora (km/h)
const SPEED_TO_KMH: Record<SpeedUnit, number> = {
  kmh: 1,
  mph: 1.609344,            // 1 mph = 1,609344 km/h
  ms: 3.6,                  // 1 m/s = 3,6 km/h
};

export function convertUnits(
  category: Category,
  amount: number,
  from: string,
  to: string
): number {
  if (!Number.isFinite(amount)) throw new ConversorInputError('AMOUNT');

  if (category === 'temperatura') {
    const f = from as TempUnit;
    const t = to as TempUnit;
    let celsius: number;

    // Convert from source to Celsius
    if (f === 'celsius') celsius = amount;
    else if (f === 'fahrenheit') celsius = (amount - 32) * (5 / 9);
    else if (f === 'kelvin') celsius = amount - 273.15;
    else throw new ConversorInputError('UNIT');

    // Convert from Celsius to target
    if (t === 'celsius') return celsius;
    if (t === 'fahrenheit') return celsius * (9 / 5) + 32;
    if (t === 'kelvin') return celsius + 273.15;
    throw new ConversorInputError('UNIT');
  }

  let baseAmount: number;
  if (category === 'longitud') {
    const f = from as LengthUnit;
    const t = to as LengthUnit;
    if (!(f in LENGTH_TO_METERS) || !(t in LENGTH_TO_METERS)) throw new ConversorInputError('UNIT');
    baseAmount = amount * LENGTH_TO_METERS[f];
    return baseAmount / LENGTH_TO_METERS[t];
  }

  if (category === 'peso') {
    const f = from as WeightUnit;
    const t = to as WeightUnit;
    if (!(f in WEIGHT_TO_GRAMS) || !(t in WEIGHT_TO_GRAMS)) throw new ConversorInputError('UNIT');
    baseAmount = amount * WEIGHT_TO_GRAMS[f];
    return baseAmount / WEIGHT_TO_GRAMS[t];
  }

  if (category === 'volumen') {
    const f = from as VolumeUnit;
    const t = to as VolumeUnit;
    if (!(f in VOLUME_TO_LITERS) || !(t in VOLUME_TO_LITERS)) throw new ConversorInputError('UNIT');
    baseAmount = amount * VOLUME_TO_LITERS[f];
    return baseAmount / VOLUME_TO_LITERS[t];
  }

  if (category === 'velocidad') {
    const f = from as SpeedUnit;
    const t = to as SpeedUnit;
    if (!(f in SPEED_TO_KMH) || !(t in SPEED_TO_KMH)) throw new ConversorInputError('UNIT');
    baseAmount = amount * SPEED_TO_KMH[f];
    return baseAmount / SPEED_TO_KMH[t];
  }

  throw new ConversorInputError('UNIT');
}
