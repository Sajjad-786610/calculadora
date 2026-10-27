// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/config/site.ts';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Legal pages stay out of the sitemap until their content is final.
      filter: (page) => !site.noindexPaths.some((p) => page.endsWith(p)),
    }),
  ],
});
