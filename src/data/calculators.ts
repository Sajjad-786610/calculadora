// Registry of calculators. Navigation, category cards, related links and
// breadcrumbs read from here. Add a calculator: one entry + one page.
//
// status 'planned' = shown as "Próximamente", no link, no page published.
// A planned item is only built when it can be genuinely useful and accurate.

export type CategoryId = 'matematicas' | 'finanzas' | 'fecha-hora' | 'salud' | 'conversores';
export type Status = 'live' | 'planned';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface CalculatorEntry {
  slug: string; // URL path without slashes; '' = homepage
  name: string; // full name, used in cards and breadcrumbs
  navLabel?: string; // short label for the header (live calculators only)
  category: CategoryId;
  status: Status;
}

export const categories: Category[] = [
  { id: 'matematicas', name: 'Matemáticas', description: 'Operaciones, porcentajes y funciones científicas.' },
  { id: 'finanzas', name: 'Finanzas y trabajo', description: 'IVA, nómina, despidos y préstamos.' },
  { id: 'fecha-hora', name: 'Fecha y hora', description: 'Edad, días entre fechas y horas.' },
  { id: 'salud', name: 'Salud', description: 'Índice de masa corporal y calorías.' },
  { id: 'conversores', name: 'Conversores', description: 'Longitud, peso, temperatura y superficie.' },
];

export const calculators: CalculatorEntry[] = [
  { slug: '', name: 'Calculadora básica', navLabel: 'Básica', category: 'matematicas', status: 'live' },
  { slug: 'calculadora-cientifica', name: 'Calculadora científica', navLabel: 'Científica', category: 'matematicas', status: 'live' },
  { slug: 'calculadora-porcentajes', name: 'Porcentajes', category: 'matematicas', status: 'planned' },
  { slug: 'calculadora-fracciones', name: 'Fracciones', category: 'matematicas', status: 'planned' },
  { slug: 'calculadora-indemnizacion-despido', name: 'Indemnización por despido', navLabel: 'Despido', category: 'finanzas', status: 'live' },
  { slug: 'calculadora-sueldo-neto', name: 'Sueldo neto (IRPF)', category: 'finanzas', status: 'planned' },
  { slug: 'calculadora-iva', name: 'IVA', category: 'finanzas', status: 'planned' },
  { slug: 'calculadora-hipoteca', name: 'Hipoteca', category: 'finanzas', status: 'planned' },
  { slug: 'calculadora-edad', name: 'Edad', category: 'fecha-hora', status: 'planned' },
  { slug: 'dias-entre-fechas', name: 'Días entre fechas', category: 'fecha-hora', status: 'planned' },
  { slug: 'calculadora-imc', name: 'IMC', category: 'salud', status: 'planned' },
  { slug: 'conversor-unidades', name: 'Unidades', category: 'conversores', status: 'planned' },
  { slug: 'conversor-temperatura', name: 'Temperatura', category: 'conversores', status: 'planned' },
];

export const calculatorsIn = (id: CategoryId) => calculators.filter((c) => c.category === id);
export const liveCalculators = () => calculators.filter((c) => c.status === 'live');
export const calcUrl = (c: CalculatorEntry) => (c.slug ? `/${c.slug}/` : '/');
export const findCalculator = (slug: string) => {
  const c = calculators.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown calculator: ${slug}`);
  return c;
};
export const categoryOf = (c: CalculatorEntry) => categories.find((x) => x.id === c.category)!;
