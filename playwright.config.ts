import { defineConfig } from '@playwright/test';

// Browser tests. Run with: npm run test:e2e (builds the site first).
// Uses Microsoft Edge on Windows; elsewhere set PW_CHANNEL="" to use Playwright's Chromium.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4322',
    channel: process.env.PW_CHANNEL ?? 'msedge',
    locale: 'es-ES',
  },
  webServer: {
    command: 'npx astro preview --port 4322',
    url: 'http://localhost:4322',
    reuseExistingServer: true,
  },
});
