# Calcora

Online calculators in Spanish (Spain). Built with [Astro](https://astro.build) as a static site: every page is plain HTML, and only the calculators load a small amount of JavaScript.

Product requirements: [PRD.md](PRD.md). Keyword research and page decisions: [docs/keyword-research.md](docs/keyword-research.md).

## Run it

Requires Node.js 22 or newer.

```sh
npm install
npm run dev        # local site at http://localhost:4321 (reloads on save)
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Tests

```sh
npm test           # unit tests: maths engine, IVA, percentages, severance, formatting
npm run test:e2e   # builds, then browser tests: every calculator, accessibility (axe),
                   # no horizontal scroll, broken links, SEO basics
```

Browser tests use Microsoft Edge. On a machine without Edge, run `npx playwright install chromium` and set `PW_CHANNEL=""`.

## Project structure

```
src/config/site.ts        brand name, domain, language — change them here only
src/i18n/es-ES.ts         interface text for the calculators (Spanish)
src/data/calculators.ts   list of calculators: drives the menu, cards, related links, llms.txt and share images
src/lib/                  calculation logic, no browser code (tested in *.test.ts)
  calc/                   safe expression parser for the basic and scientific calculators (no eval)
  iva.ts, porcentajes.ts, despido.ts, number.ts
src/components/           calculators and page parts
src/layouts/              BaseLayout (head, SEO tags), CalculatorLayout (shared calculator page)
src/pages/                one file per URL; robots.txt and llms.txt are generated here
src/styles/               global.css (colours, light/dark), forms.css (form calculators)
scripts/generate-images.mjs   share images (public/og) and app icons
tests/e2e/                browser tests
```

## Add a calculator

1. Write the logic in `src/lib/<name>.ts`, with tests in `src/lib/<name>.test.ts`.
2. Build the form in `src/components/`, using the shared `fc-` classes from `src/styles/forms.css`.
3. Create `src/pages/<slug>.astro` with `CalculatorLayout`: a unique title and description, an "En resumen" answer, the formula, an example and, if the rules come from law, the source.
4. Add the entry to `src/data/calculators.ts` with `status: 'live'` (and `reviewed` for legal or tax rules).
5. Run `npm run images`, `npm test` and `npm run test:e2e`.

Before building a new page, check there is real search demand and that it is not a near-duplicate of an existing page (see `docs/keyword-research.md`).

## Before launch

- [ ] Final brand name and domain: update `src/config/site.ts`, then run `npm run images`.
- [x] Owner details in `src/pages/aviso-legal.astro`, `privacidad.astro` and `cookies.astro`; then remove `noindex` and the paths from `noindexPaths` in `site.ts`.
- [ ] Contact email.
- [ ] Hosting on Hostinger: run `npm run build` and upload the **contents** of `dist/` (including the hidden `.htaccess`) to `public_html/`. `.htaccess` adds HTTPS and non-www redirects, security headers, caching and the 404 page. Turn on SSL in hPanel first. In hPanel, check that AI crawlers are not blocked (CDN / bot protection).
- [ ] Test on a real iPhone, Android phone and Firefox.
- [ ] Google Search Console: add a *Domain* property (DNS TXT record in Hostinger), submit `sitemap-index.xml`, request indexing of the homepage and each calculator, and check structured data with the Rich Results Test.
- [ ] Bing Webmaster Tools: import from Search Console (Bing also feeds ChatGPT search).
