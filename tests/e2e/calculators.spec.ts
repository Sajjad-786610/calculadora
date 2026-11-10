// Behaviour of each calculator in a real browser.
import { expect, test, type Page } from '@playwright/test';

// Intl uses a non-breaking space before "€"; compare with normal spaces.
const text = async (page: Page, sel: string) => (await page.locator(sel).first().innerText()).replace(/\s/g, ' ');

test.describe('basic calculator', () => {
  test('buttons, keyboard, percentages and errors', async ({ page }) => {
    await page.goto('/');
    for (const k of ['1', '2', '.', '5', '*', '2']) await page.locator(`.keypad [data-key="${k}"]`).click();
    expect(await text(page, '[data-expr]')).toBe('12,5 × 2');
    expect(await text(page, '[data-result]')).toBe('= 25');
    // Enter on a focused key presses that key, so use the "=" button here.
    await page.locator('.keypad [data-key="equals"]').click();
    expect(await text(page, '[data-result]')).toBe('25');
    await page.keyboard.type('+10%');
    await page.keyboard.press('Enter');
    expect(await text(page, '[data-result]')).toBe('27,5');
    await page.keyboard.type('5/0');
    await page.keyboard.press('Enter');
    expect(await text(page, '[data-result]')).toBe('No se puede dividir entre cero');
    await page.keyboard.press('Escape');
    await page.keyboard.type('0,1+0,2');
    await page.keyboard.press('Enter');
    expect(await text(page, '[data-result]')).toBe('0,3');
  });

  test('history survives a reload and can be reused', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.type('6*7');
    await page.keyboard.press('Enter');
    await page.reload();
    await expect(page.locator('[data-history-list] li')).toHaveCount(1);
    await page.locator('[data-history-list] button').click();
    expect(await text(page, '[data-expr]')).toBe('6 × 7');
  });

  test('copy result', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await page.keyboard.type('1234*10');
    await page.keyboard.press('Enter');
    await page.locator('[data-copy]').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('12.340');
  });

  test('500 random keys never crash', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const keys = '0123456789.,+-*/%()'.split('').concat(['Enter', 'Backspace', 'Escape']);
    for (let i = 0; i < 500; i++) await page.keyboard.press(keys[Math.floor(Math.random() * keys.length)]);
    expect(errors).toEqual([]);
  });
});

test.describe('scientific calculator', () => {
  test('functions, inverse, angle mode and Ans', async ({ page }) => {
    await page.goto('/calculadora-cientifica/');
    const press = async (...names: string[]) => {
      for (const n of names) await page.getByRole('button', { name: n, exact: true }).click();
    };
    await press('Seno', '3', '0', 'Calcular resultado');
    expect(await text(page, '[data-result]')).toBe('0,5');
    await press('Funciones inversas', 'Arcoseno', '1', 'Calcular resultado');
    expect(await text(page, '[data-result]')).toBe('90');
    await press('Cambiar entre grados y radianes', 'Coseno', 'Número pi', 'Calcular resultado');
    expect(await text(page, '[data-result]')).toBe('−1');
    await page.keyboard.type('a*-3');
    await page.keyboard.press('Enter');
    expect(await text(page, '[data-result]')).toBe('3');
  });
});

test.describe('IVA', () => {
  test('add and remove VAT, IRPF withholding', async ({ page }) => {
    await page.goto('/calculadora-iva/');
    await expect(page.locator('[data-custom-rate]')).toBeHidden(); // only shown for "Otro"
    await page.fill('#vat-amount', '1.000');
    expect(await text(page, '[data-main]')).toBe('1.210,00 €');
    await page.selectOption('#vat-irpf', '15');
    expect(await text(page, '[data-main]')).toBe('1.060,00 €');
    expect(await text(page, '[data-result-title]')).toBe('Total a cobrar');
    await page.selectOption('#vat-irpf', '0');
    await page.getByText('Quitar IVA').click();
    await page.fill('#vat-amount', '121');
    expect(await text(page, '[data-main]')).toBe('100,00 €');
    const form = page.locator('[data-vat-form]');
    await form.getByText('10 %', { exact: true }).click();
    expect(await text(page, '[data-main]')).toBe('110,00 €');
    await form.getByText('Otro', { exact: true }).click();
    await page.fill('#vat-custom', '7');
    expect(await text(page, '[data-main]')).toBe('113,08 €');
    await page.fill('#vat-amount', 'abc');
    await expect(page.locator('[data-message]')).toHaveClass(/is-error/);
  });
});

test.describe('porcentajes', () => {
  const fill = async (page: Page, mode: string, a: string, b: string) => {
    const form = page.locator(`[data-pc="${mode}"]`);
    await form.locator('[name="a"]').fill(a);
    await form.locator('[name="b"]').fill(b);
    return (await form.locator('[data-result]').innerText()).replace(/\s/g, ' ');
  };
  test('all five modes', async ({ page }) => {
    await page.goto('/calculadora-porcentajes/');
    expect(await fill(page, 'of', '15', '200')).toBe('30');
    expect(await fill(page, 'what', '30', '200')).toBe('15 %');
    expect(await fill(page, 'what', '1', '3')).toBe('33,3333 %');
    expect(await fill(page, 'change', '80', '100')).toBe('Aumento del 25 %');
    expect(await fill(page, 'change', '100', '80')).toBe('Disminución del 20 %');
    expect(await fill(page, 'apply', '200', '15')).toBe('170');
    expect(await fill(page, 'whole', '30', '15')).toBe('200');
    expect(await fill(page, 'whole', '30', '0')).toBe('El porcentaje no puede ser 0.');
    expect(await fill(page, 'of', '12,5', '1.000')).toBe('125');
  });
});

test.describe('despido', () => {
  test('improcedente, objetivo and legal cap', async ({ page }) => {
    await page.goto('/calculadora-indemnizacion-despido/');
    await page.fill('#sev-start', '2015-01-01');
    await page.fill('#sev-end', '2024-12-31');
    await page.fill('#sev-salary', '30.000');
    expect(await text(page, '[data-amount]')).toBe('27.123,29 €');
    await page.getByLabel(/Despido objetivo/).check();
    expect(await text(page, '[data-amount]')).toBe('16.438,36 €');
    await page.getByLabel(/Despido improcedente/).check();
    await page.fill('#sev-start', '2000-01-01');
    await page.fill('#sev-end', '2020-12-31');
    await page.fill('#sev-salary', '36500');
    expect(await text(page, '[data-amount]')).toBe('72.000,00 €');
    await expect(page.locator('[data-cap]')).toBeVisible();
  });
});

test.describe('interés compuesto', () => {
  test('capital, contributions, table and errors', async ({ page }) => {
    await page.goto('/calculadora-interes-compuesto/');
    await page.fill('#int-capital', '10.000');
    await page.fill('#int-rate', '5');
    await page.fill('#int-years', '10');
    expect(await text(page, '[data-main]')).toBe('16.288,95 €');
    expect(await text(page, '[data-interest]')).toBe('6.288,95 €');
    await page.selectOption('#int-comp', 'mensual');
    expect(await text(page, '[data-main]')).toBe('16.470,09 €');
    await page.locator('[data-years] summary').click();
    await expect(page.locator('[data-rows] tr')).toHaveCount(10);
    await page.fill('#int-monthly', '100');
    expect(await text(page, '[data-contributed]')).toBe('22.000,00 €');
    await page.fill('#int-years', '2,5');
    await expect(page.locator('[data-message]')).toHaveClass(/is-error/);
  });
});

test.describe('IMC', () => {
  test('value, category, healthy range and metres', async ({ page }) => {
    await page.goto('/calculadora-imc/');
    await page.fill('#bmi-weight', '70');
    await page.fill('#bmi-height', '175');
    expect(await text(page, '[data-main]')).toBe('22,9');
    expect(await text(page, '[data-category]')).toBe('Peso normal');
    expect(await text(page, '[data-healthy]')).toBe('56,7 – 76,3 kg');
    await expect(page.locator('[data-scale] .is-current')).toContainText('Peso normal');
    await page.fill('#bmi-height', '1,75'); // metres are accepted too
    expect(await text(page, '[data-main]')).toBe('22,9');
    await page.fill('#bmi-weight', '5');
    await expect(page.locator('[data-message]')).toHaveClass(/is-error/);
  });
});

test.describe('edad', () => {
  test('exact age, totals and birthday', async ({ page }) => {
    await page.goto('/calculadora-edad/');
    await page.fill('#age-on', '2026-11-11');
    await page.fill('#age-birth', '1990-05-20');
    expect(await text(page, '[data-main]')).toBe('36 años');
    expect(await text(page, '[data-exact]')).toBe('36 años, 5 meses y 22 días');
    expect(await text(page, '[data-days]')).toBe('13.324 días');
    expect(await text(page, '[data-next]')).toBe('En 190 días (37 años)');
    expect(await text(page, '[data-weekday]')).toBe('domingo');
    await page.fill('#age-birth', '2030-01-01');
    await expect(page.locator('[data-message]')).toHaveClass(/is-error/);
  });
});

test.describe('días entre fechas', () => {
  test('days, weeks, weekdays and include end', async ({ page }) => {
    await page.goto('/dias-entre-fechas/');
    await page.fill('#range-start', '2026-01-01');
    await page.fill('#range-end', '2026-12-31');
    expect(await text(page, '[data-main]')).toBe('364 días');
    expect(await text(page, '[data-weeks]')).toBe('52 semanas');
    await page.getByLabel(/Incluir el último día/).check();
    expect(await text(page, '[data-main]')).toBe('365 días');
    expect(await text(page, '[data-ymd]')).toBe('1 año');
    expect(await text(page, '[data-weekdays]')).toBe('261 días');
    await page.fill('#range-end', '2025-12-31');
    await expect(page.locator('[data-swapped]')).toBeVisible();
  });
});
