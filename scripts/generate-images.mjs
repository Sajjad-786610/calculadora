// Generates social sharing images (public/og/*.png, 1200×630) and app icons
// (public/apple-touch-icon.png, public/icon-512.png) from the calculator
// registry. Run after adding a calculator or changing the brand name:
//
//   npm run images
//
// Uses Microsoft Edge if installed, otherwise Playwright's Chromium
// (install it once with: npx playwright install chromium).
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { site } from '../src/config/site.ts';
import { liveCalculators } from '../src/data/calculators.ts';

const ACCENT = '#c2410c';
const SYMBOL = `<path d="M9 12h6M12 9v6M18 12h6M9 21h6M18 19.5h6M18 22.5h6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const ogHtml = (title, subtitle) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  body { margin: 0; width: 1200px; height: 630px; display: flex; flex-direction: column; justify-content: space-between;
    box-sizing: border-box; padding: 72px 80px; background: #f7f6f3; color: #171512;
    font-family: 'Segoe UI', system-ui, -apple-system, Roboto, Arial, sans-serif; border-bottom: 16px solid ${ACCENT}; }
  .brand { display: flex; align-items: center; gap: 18px; font-size: 40px; font-weight: 700; }
  h1 { font-size: 76px; line-height: 1.05; margin: 0 0 20px; letter-spacing: -1.5px; max-width: 1000px; }
  p { font-size: 32px; line-height: 1.35; margin: 0; color: #5d574e; max-width: 980px; }
</style></head><body>
  <div class="brand"><svg width="64" height="64" viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="8" fill="${ACCENT}"/>${SYMBOL}</svg>${escape(site.name)}</div>
  <div><h1>${escape(title)}</h1><p>${escape(subtitle)}</p></div>
</body></html>`;

const iconHtml = (size) => `<!doctype html><html><head><style>body{margin:0}</style></head><body>
  <svg width="${size}" height="${size}" viewBox="0 0 32 32"><rect width="32" height="32" fill="${ACCENT}"/>${SYMBOL}</svg>
</body></html>`;

let browser;
try {
  browser = await chromium.launch({ channel: 'msedge' });
} catch {
  browser = await chromium.launch();
}
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
mkdirSync('public/og', { recursive: true });

const pages = [
  { file: 'home', title: 'Calculadora online', subtitle: 'Gratis, rápida y sin registro. Con historial, teclado y porcentajes.' },
  ...liveCalculators()
    .filter((c) => c.slug)
    .map((c) => ({ file: c.slug, title: c.name, subtitle: c.summary })),
];
for (const p of pages) {
  await page.setContent(ogHtml(p.title, p.subtitle));
  await page.screenshot({ path: `public/og/${p.file}.png` });
  console.log(`public/og/${p.file}.png`);
}

for (const [size, file] of [[180, 'apple-touch-icon.png'], [512, 'icon-512.png']]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(iconHtml(size));
  await page.screenshot({ path: `public/${file}` });
  console.log(`public/${file}`);
}

await browser.close();
