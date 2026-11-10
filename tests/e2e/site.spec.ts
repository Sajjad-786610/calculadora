// Checks every public page: no console errors, no horizontal scroll,
// accessibility (axe, WCAG 2.2 AA) in light and dark mode, and SEO basics.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  '/',
  '/calculadora-cientifica/',
  '/calculadora-porcentajes/',
  '/calculadora-iva/',
  '/calculadora-indemnizacion-despido/',
  '/calculadora-interes-compuesto/',
  '/calculadora-imc/',
  '/calculadora-edad/',
  '/dias-entre-fechas/',
  '/acerca-de/',
  '/aviso-legal/',
  '/privacidad/',
  '/cookies/',
];

for (const path of pages) {
  test.describe(path, () => {
    test('no console errors, one H1, title, description, canonical', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(path);
      expect(errors).toEqual([]);
      await expect(page.locator('h1')).toHaveCount(1);
      // Short enough not to be cut off in Google results.
      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(title.length, title).toBeLessThanOrEqual(60);
      const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      expect(description.length).toBeGreaterThanOrEqual(30);
      expect(description.length, description).toBeLessThanOrEqual(155);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path}$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');
      // No words glued to a link or bold text ("la<a>Agencia").
      expect((await page.content()).match(/[a-záéíóúñ,]<(a |strong>|code>|kbd>)/g)).toBeNull();
    });

    for (const width of [320, 768, 1280]) {
      test(`no horizontal scroll at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`accessibility (${colorScheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
      });
    }
  });
}

test('legal pages with pending content are not indexed', async ({ page }) => {
  for (const path of ['/aviso-legal/', '/privacidad/', '/cookies/']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  }
});

test('structured data is valid JSON on every calculator page', async ({ page }) => {
  for (const path of pages.slice(0, 9)) {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.length).toBeGreaterThan(0);
    for (const b of blocks) expect(() => JSON.parse(b)).not.toThrow();
  }
});

test('every internal link works', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    for (const href of hrefs) seen.add(href.split('#')[0] || '/');
  }
  for (const href of seen) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('llms.txt and robots.txt', async ({ request }) => {
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('/calculadora-iva/');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap:');
});

test('sitemap lists every calculator, with lastmod for reviewed pages', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  for (const path of pages.slice(0, 9)) expect(xml).toContain(`${path}</loc>`);
  expect(xml).not.toContain('/aviso-legal/');
  expect(xml).toMatch(/calculadora-iva\/<\/loc><lastmod>/);
});
