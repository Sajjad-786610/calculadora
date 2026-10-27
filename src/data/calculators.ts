// Registry of calculators. Navigation, category cards and (later) page
// templates read from here. Add a calculator: one entry + one page.
//
// status 'planned' = shown as "Próximamente", no link, no page published.
// A planned item is only built after its Spanish search intent is researched.

export type CategoryId = 'matematicas' | 'finanzas' | 'fecha-hora' | 'salud' | 'conversores';
export type Status = 'live' | 'planned';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface CalculatorEntry {
  slug: string; // URL path without slashes; '' = homepage
  name: string;
  category: CategoryId;
  status: Status;
}

export const categories: Category[] = [
  { id: 'matematicas', name: 'Matemáticas', description: 'Operaciones, porcentajes y fracciones.' },
  { id: 'finanzas', name: 'Finanzas', description: 'IVA, descuentos, préstamos e intereses.' },
  { id: 'fecha-hora', name: 'Fecha y hora', description: 'Edad, días entre fechas y horas.' },
  { id: 'salud', name: 'Salud', description: 'Índice de masa corporal y calorías.' },
  { id: 'conversores', name: 'Conversores', description: 'Longitud, peso, temperatura y superficie.' },
];

export const calculators: CalculatorEntry[] = [
  { slug: '', name: 'Calculadora básica', category: 'matematicas', status: 'live' },
  { slug: 'calculadora-porcentajes', name: 'Porcentajes', category: 'matematicas', status: 'planned' },
  { slug: 'calculadora-cientifica', name: 'Científica', category: 'matematicas', status: 'planned' },
  { slug: 'calculadora-fracciones', name: 'Fracciones', category: 'matematicas', status: 'planned' },
  { slug: 'calculadora-iva', name: 'IVA', category: 'finanzas', status: 'planned' },
  { slug: 'calculadora-descuentos', name: 'Descuentos', category: 'finanzas', status: 'planned' },
  { slug: 'calculadora-hipoteca', name: 'Hipoteca', category: 'finanzas', status: 'planned' },
  { slug: 'calculadora-edad', name: 'Edad', category: 'fecha-hora', status: 'planned' },
  { slug: 'dias-entre-fechas', name: 'Días entre fechas', category: 'fecha-hora', status: 'planned' },
  { slug: 'calculadora-imc', name: 'IMC', category: 'salud', status: 'planned' },
  { slug: 'conversor-unidades', name: 'Unidades', category: 'conversores', status: 'planned' },
  { slug: 'conversor-temperatura', name: 'Temperatura', category: 'conversores', status: 'planned' },
];

export const calculatorsIn = (id: CategoryId) => calculators.filter((c) => c.category === id);
export const calcUrl = (c: CalculatorEntry) => (c.slug ? `/${c.slug}/` : '/');
