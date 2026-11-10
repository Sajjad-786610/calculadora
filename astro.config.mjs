// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/config/site.ts';
import { calculators } from './src/data/calculators.ts';

// Pages whose rules were reviewed on a known date get <lastmod> in the sitemap.
const reviewed = new Map(
  calculators.filter((c) => c.reviewed).map((c) => [`${site.url}/${c.slug}/`, c.reviewed]),
);

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  // The CSS is small, so inlining it avoids a render-blocking request.
  build: { inlineStylesheets: 'always' },
  // Compression removed the space at line breaks before links ("la<a>"), gluing words together.
  compressHTML: false,
  integrations: [
    sitemap({
      // Legal pages stay out of the sitemap until their content is final.
      filter: (page) => !site.noindexPaths.some((p) => page.endsWith(p)),
      serialize: (item) => {
        const date = reviewed.get(item.url);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ],
});
