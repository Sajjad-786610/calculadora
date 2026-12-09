// Registry of calculators. Navigation, category cards, related links,
// breadcrumbs, llms.txt and social images read from here.
// Add a calculator: one entry here + one page in src/pages.
//
// status 'planned' = not shown anywhere on the site yet. A planned item is
// built only when it can be useful and accurate (see docs/keyword-research.md).

export type CategoryId = 'matematicas' | 'finanzas' | 'fecha-hora' | 'salud' | 'conversores';
export type Status = 'live' | 'planned';

export interface Category {
  id: CategoryId;
  name: string;
}

export interface CalculatorEntry {
  slug: string; // URL path without slashes; '' = homepage
  name: string; // full name, used in cards and breadcrumbs
  navLabel?: string; // short label for the header
  /** One plain sentence: what it does. Used in cards and llms.txt. */
  summary: string;
  category: CategoryId;
  status: Status;
  /** ISO date of the last review of legal/tax rules (pages that depend on law). */
  reviewed?: string;
}

export const categories: Category[] = [
  { id: 'matematicas', name: 'Matemáticas' },
  { id: 'finanzas', name: 'Finanzas y trabajo' },
  { id: 'fecha-hora', name: 'Fecha y hora' },
  { id: 'salud', name: 'Salud' },
  { id: 'conversores', name: 'Conversores' },
];

export const calculators: CalculatorEntry[] = [
  {
    slug: '',
    name: 'Calculadora básica',
    navLabel: 'Básica',
    summary: 'Operaciones con paréntesis y porcentajes, con historial y teclado.',
    category: 'matematicas',
    status: 'live',
  },
  {
    slug: 'calculadora-cientifica',
    name: 'Calculadora científica',
    navLabel: 'Científica',
    summary: 'Trigonometría en grados o radianes, logaritmos, potencias, raíces y factorial.',
    category: 'matematicas',
    status: 'live',
  },
  {
    slug: 'calculadora-porcentajes',
    name: 'Calculadora de porcentajes',
    navLabel: 'Porcentajes',
    summary: 'El porcentaje de una cantidad, qué porcentaje representa, aumentos, descuentos y más.',
    category: 'matematicas',
    status: 'live',
  },
  {
    slug: 'calculadora-iva',
    name: 'Calculadora de IVA',
    navLabel: 'IVA',
    summary: 'Añade o quita el IVA (21 %, 10 % o 4 %) y calcula la retención de IRPF de una factura.',
    category: 'finanzas',
    status: 'live',
    reviewed: '2026-11-07',
  },
  {
    slug: 'calculadora-indemnizacion-despido',
    name: 'Calculadora de indemnización por despido',
    navLabel: 'Despido',
    summary: 'Indemnización por despido improcedente, objetivo o fin de contrato temporal en España.',
    category: 'finanzas',
    status: 'live',
    reviewed: '2026-10-27',
  },
  {
    slug: 'calculadora-sueldo-neto',
    name: 'Calculadora de sueldo neto',
    navLabel: 'Sueldo neto',
    summary: 'Sueldo neto mensual y anual a partir del bruto, con desglose de IRPF y Seguridad Social.',
    category: 'finanzas',
    status: 'live',
    reviewed: '2026-11-07',
  },
  {
    slug: 'calculadora-interes-compuesto',
    name: 'Calculadora de interés compuesto',
    navLabel: 'Interés',
    summary: 'Cuánto crece un ahorro con interés compuesto y aportaciones mensuales, año a año.',
    category: 'finanzas',
    status: 'live',
  },
  {
    slug: 'calculadora-hipoteca',
    name: 'Calculadora de hipoteca',
    navLabel: 'Hipoteca',
    summary: 'Cuota mensual de una hipoteca a tipo fijo, intereses totales y tabla de amortización anual.',
    category: 'finanzas',
    status: 'live',
    reviewed: '2026-12-08',
  },
  {
    slug: 'calculadora-fracciones',
    name: 'Calculadora de fracciones',
    navLabel: 'Fracciones',
    summary: 'Suma, resta, multiplicación, división y simplificación de fracciones y números mixtos.',
    category: 'matematicas',
    status: 'live',
    reviewed: '2026-12-09',
  },
  {
    slug: 'calculadora-edad',
    name: 'Calculadora de edad',
    navLabel: 'Edad',
    summary: 'Edad exacta en años, meses y días, y cuánto falta para tu cumpleaños.',
    category: 'fecha-hora',
    status: 'live',
  },
  {
    slug: 'dias-entre-fechas',
    name: 'Días entre fechas',
    navLabel: 'Días',
    summary: 'Días entre dos fechas, en semanas o en años, meses y días, y cuántos son laborables.',
    category: 'fecha-hora',
    status: 'live',
  },
  {
    slug: 'calculadora-imc',
    name: 'Calculadora de IMC',
    navLabel: 'IMC',
    summary: 'Índice de masa corporal con la clasificación de la OMS y el peso normal para tu altura.',
    category: 'salud',
    status: 'live',
  },
  {
    slug: 'conversor-unidades',
    name: 'Conversor de unidades',
    navLabel: 'Conversor',
    summary: 'Conversión de unidades de longitud, peso, temperatura, volumen y velocidad.',
    category: 'conversores',
    status: 'live',
    reviewed: '2026-12-09',
  },
];

export const liveCalculators = () => calculators.filter((c) => c.status === 'live');
export const liveIn = (id: CategoryId) => liveCalculators().filter((c) => c.category === id);
export const calcUrl = (c: CalculatorEntry) => (c.slug ? `/${c.slug}/` : '/');
export const findCalculator = (slug: string) => {
  const c = calculators.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown calculator: ${slug}`);
  return c;
};
export const categoryOf = (c: CalculatorEntry) => categories.find((x) => x.id === c.category)!;
/** Categories that have at least one live calculator, in order. */
export const liveCategories = () => categories.filter((cat) => liveIn(cat.id).length > 0);

/** "2026-11-07" -> "noviembre de 2026" (es-ES). */
export const formatReviewDate = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
