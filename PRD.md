# PRD — Calcora (working name)

| | |
|---|---|
| **Status** | v3 — MVP built; 5 calculators live; launch pending (domain, hosting, legal) |
| **Date** | 2026-10-26 |
| **Owner** | TBD |
| **Brand name** | Calcora (temporary; must be changeable in one place) |
| **Domain** | TBD |
| **Market / language** | Spain · Spanish (es-ES) |
| **Reference** | https://calculadora.ar/ (functionality only — nothing copied) |

---

## 1. Project overview

### 1.1 Purpose
A fast, trustworthy online calculator for people in Spain. The homepage is a general-purpose calculator that works instantly on any device. The site is structured so specific calculators (percentages, IVA, mortgage, age, unit converters…) can be added one at a time, each with a real purpose.

### 1.2 Target audience
- People doing everyday sums on mobile or desktop (shopping, splitting bills, quick work maths).
- Students who need correct order of operations and brackets.
- Office workers who use the keyboard and want to copy results into other apps.
- Later: people with specific needs (IVA, salary, mortgage, dates) — see §9.

### 1.3 Value proposition
"Una calculadora rápida, clara y fiable, en español de España, sin distracciones."

- Opens and works immediately; no sign-up, no popups.
- Correct maths (order of operations, brackets, percentages, decimals) with clear error messages.
- Full keyboard support, copy result, and history that survives a page reload.
- Spanish number format (`1.234,56`).

### 1.4 Reference site analysis (functionality only)
Observed on calculadora.ar on 2026-10-26, from the page content:

| Area | What the reference has | Gap / opportunity for Calcora |
|---|---|---|
| Keypad | Digits, decimal point, brackets, + − × ÷, = | Add %, clear, backspace, sign handling |
| History | "Historial de cálculos" panel | Persist across reloads, click to reuse, clear history |
| Keyboard | Not mentioned on the page | Full keyboard support, shown discreetly in the UI |
| Copy | Not visible | One-click copy of the result |
| Content | Short description + link to scientific calculator | Short how-to, % rules, a useful FAQ |
| Other tools | Scientific calculator, Argentine income tax, Argentine severance pay | Spain-relevant tools instead (IVA, IRPF/net salary, Spanish severance) — after research |
| Market | Argentina (es-AR) | Spain (es-ES) wording and formats |

**Rules:** we do not copy or translate its name, logo, colours, layout, text, images or code. The analysis above only informs which features users expect.

---

## 2. Goals and scope

### 2.1 Goals
1. A calculator that gives correct results for every supported input and never crashes.
2. A homepage that loads fast on mid-range mobile on 4G (targets in §8.4).
3. Consistent, natural es-ES interface.
4. An architecture where adding a calculator page is a small, repeatable task.

### 2.2 Non-goals (MVP)
- User accounts, login, cloud sync.
- Ads, newsletter sign-ups, popups.
- Multiple languages (es-ES only; architecture must not block adding more later).
- Building future calculators before their search intent is researched.

### 2.3 MVP features
- Homepage with the general calculator (§3).
- Header, navigation, footer.
- Short explanation, category overview, FAQ (§7).
- Light/dark mode (follows system, with manual toggle).
- Legal pages required in Spain: Aviso legal, Política de privacidad, Política de cookies (content TBD — see §8.6).
- SEO basics: titles, descriptions, canonical, sitemap, robots.txt, structured data where appropriate (§6).

### 2.4 Future features (not MVP)
- Calculator pages listed in §9.
- Possibly: memory keys (M+, M−, MR), sharing a calculation by URL. Only if there is evidence users want them.

---

## 3. Core calculator requirements

### 3.1 Operations
| Feature | Requirement |
|---|---|
| Addition, subtraction, multiplication, division | `+ − × ÷`; keyboard `+ - * /` |
| Order of operations | Brackets first, then `× ÷`, then `+ −`, left to right |
| Decimals | Shown with comma (`2,5`). Both `,` and `.` keys enter the decimal separator. Only one separator per number |
| Brackets | `(` `)`; implicit multiplication: `2(3)` = 6, `(2)(3)` = 6 |
| Unary minus | `-5`, `3 × -2`, `-(4+1)` |
| Percentage | See §3.2 |
| Clear (`C`) | Clears the current expression and result |
| Backspace (`⌫`) | Deletes the last character |
| Equals (`=`) | Evaluates; result becomes the start of the next calculation |
| Live preview | Shows the result under the expression while typing, when the expression is valid |

### 3.2 Percentage rules
Follows common physical calculator behaviour, documented on the page:

| Input | Result | Rule |
|---|---|---|
| `50%` | `0,5` | Alone: divide by 100 |
| `200 + 10%` | `220` | After + or −: percentage of the left-hand value |
| `200 − 10%` | `180` | Same |
| `200 × 10%` | `20` | After × or ÷: divide by 100 |
| `200 ÷ 10%` | `2000` | Same |

### 3.3 History
- Stores the last 20 calculations (expression + result) in the browser (`localStorage`).
- Clicking an entry loads it back into the calculator.
- Button to clear history.
- If storage is unavailable (private mode), the calculator still works; history lasts only for the session.

### 3.4 Copy result
- Button copies the result as displayed (`1.234,5`).
- Brief confirmation text ("Copiado"), announced to screen readers.
- If the clipboard API fails, show a short error message.

### 3.5 Keyboard support
| Key | Action |
|---|---|
| `0–9` | Digits |
| `,` `.` (incl. numpad) | Decimal separator |
| `+ - * /` | Operators |
| `( )` | Brackets |
| `%` | Percentage |
| `Enter`, `=` | Evaluate |
| `Backspace` | Delete last character |
| `Escape`, `Delete` | Clear |
| `Ctrl/Cmd + C` | Copy result (when no text is selected) |

Keyboard input must not fire while focus is in another text field.

### 3.6 Safe evaluation
- **No `eval()`, `new Function()` or similar.**
- Custom tokenizer + recursive-descent parser that accepts only digits, the separator, `+ − × ÷ % ( )`. Anything else is rejected.
- Maximum input length: 200 characters (TBD after testing).
- Pure functions with no access to the DOM, so they can be unit tested.

### 3.7 Accuracy
- JavaScript numbers (IEEE 754 double). Results rounded to 12 significant digits for display, so `0,1 + 0,2` shows `0,3`.
- Very large or small results (|x| ≥ 1e15 or < 1e-9, excluding 0) shown in scientific notation, e.g. `1,23e+20`.
- Limitation stated on the page: not intended for exact financial accounting beyond ~12 significant digits.

### 3.8 Error handling
All errors are shown in Spanish next to the display, never as alerts, and never crash the page.

| Case | Message (draft) |
|---|---|
| Division by zero | "No se puede dividir entre cero" |
| Unclosed / unmatched bracket | "Falta cerrar un paréntesis" / "Paréntesis sin abrir" |
| Incomplete expression (`5 +`) | No error while typing; on `=`: "Expresión incompleta" |
| Result too large (`Infinity`) | "Resultado demasiado grande" |
| Input too long | "La expresión es demasiado larga" |

Invalid key sequences (e.g. `++`, two separators in one number) are prevented at input: a second operator replaces the first.

---

## 4. Design and user experience

### 4.1 Principles
- Original design; does not resemble the reference site's layout, colours or branding.
- Calculator is the visual focus of the homepage, visible without scrolling on mobile and desktop.
- Neutral palette with one accent colour (for `=` and links). No heavy gradients, glows or decorative animations.
- System font stack (no web font download) with tabular figures for the display.
- Motion: only short state feedback (button press, "Copiado"), disabled with `prefers-reduced-motion`.

### 4.2 Layout
| Breakpoint | Layout |
|---|---|
| Mobile (< 640px) | Full-width calculator; history below it, collapsed by default |
| Tablet (640–1023px) | Centred calculator, history below |
| Desktop (≥ 1024px) | Calculator and history side by side |

Minimum supported width: 320px. No horizontal scrolling.

### 4.3 Accessibility (WCAG 2.2 AA)
- Every button has an accessible name in Spanish ("Dividir", "Borrar todo", "Borrar último carácter").
- Result is announced through an `aria-live="polite"` region.
- Visible focus outlines; logical tab order.
- Text contrast ≥ 4.5:1, UI controls ≥ 3:1, in both themes.
- Touch targets at least 44 × 44 px.
- Page works with 200% zoom.

### 4.4 Dark/light mode
Follows the system setting by default; manual toggle in the header; choice saved in `localStorage`. No flash of the wrong theme on load.

### 4.5 Not allowed
Popups, cookie walls beyond what the law requires, fake badges ("#1", "usado por millones"), fake reviews, auto-playing media, stock illustrations that add nothing.

---

## 5. Spanish localization (es-ES)

- `<html lang="es-ES">`, `og:locale` = `es_ES`.
- Spain Spanish wording: "ordenador", "móvil", "borrar", "copiar". Avoid Latin-American-only terms.
- Use "tú" form in the interface ("Escribe una operación…").
- **Numbers:** formatted with `Intl.NumberFormat('es-ES')`:
  - Decimal separator: comma (`3,14`).
  - Thousands separator: period (`12.345`). Note: es-ES does not group 4-digit numbers by default (`1234`). Accept this default unless testing shows users prefer `1.234`.
- **Formatting is display-only.** Internally the expression is stored as tokens with plain numeric values; calculations never read back a formatted string. The es-ES format is applied only when showing the expression, preview, result and history. This prevents errors like reading `1.234` as 1,234 instead of 1234.
- **Operators shown:** `×` and `÷` (not `*` `/`).
- **Dates (future pages):** `dd/mm/aaaa`; **currency:** `1.234,56 €`.
- All visible text is Spanish (es-ES): logo text, navigation, homepage, buttons, calculator labels, error messages, explanations, FAQ, page titles and meta descriptions. UI strings live in one strings file, not hard-coded in components.

---

## 6. SEO requirements

### 6.1 Approach
SEO comes from useful pages that answer a real search need. **No ranking results are promised.**

### 6.2 Research before new pages
Before any new calculator page:
1. Check Spanish (Spain) search demand and intent for the topic (e.g. "calcular IVA", "calculadora porcentajes"). Volumes: TBD — not yet researched.
2. Check what users need that current results lack.
3. Build the page only if it can be clearly more useful, and only one page per distinct intent.

### 6.3 Page rules
- One `<h1>` per page; logical `<h2>`/`<h3>`.
- Unique `<title>` (≤ ~60 characters) and meta description (≤ ~155 characters), written for people.
- Canonical URL on every page.
- Clean, lowercase, Spanish URLs with hyphens and no accents, e.g. `/calculadora-porcentajes/`, `/calculadora-iva/`.
- Internal links only where they help (related calculators, category pages).
- `sitemap.xml` and `robots.txt`.
- Homepage title draft: "Calculadora online gratis y fácil de usar | Calcora" (final wording TBD).

### 6.4 Structured data
- `WebSite` and `Organization` on the homepage (once the brand is final).
- `WebApplication` on calculator pages.
- `FAQPage` only when the FAQ is visible on the page. Rich results for it are not expected.
- `BreadcrumbList` on calculator pages once categories exist.

### 6.5 Not allowed
Keyword stuffing, hidden text, doorway pages, near-duplicate pages (e.g. one page per number or city), thin pages, fake reviews/ratings, fake authors, mass-generated content.

### 6.6 AEO (answer engines: Google AI Overviews, ChatGPT, Perplexity…)
- Every calculator page starts its explanation with a short, self-contained answer ("En resumen" box) that can be quoted as is.
- Formulas in tables, one worked example, question-style FAQ answers in plain sentences.
- Pages that depend on law or tax show their official source and a visible "Última revisión" date (also `dateModified` in JSON-LD).
- `/llms.txt` lists every live calculator with a one-line summary, generated from the registry.
- `robots.txt` allows all crawlers, including AI crawlers. At launch, check the host does not block them by default.
- `/acerca-de/` explains how calculations are made and tested, and which sources are used. No invented authors or credentials.
- Keyword data and page decisions: `docs/keyword-research.md`.

---

## 7. Content requirements

- Original Spanish written for people in Spain; concise.
- Each calculator page includes only what helps:
  1. What it does (1–2 sentences).
  2. How to use it (short steps).
  3. Formula, if there is one.
  4. One worked example, if useful.
  5. Limitations, if any (e.g. "orientativo, no sustituye asesoramiento fiscal").
- **Homepage content:**
  - Short intro.
  - "Cómo funciona" including the % rules and keyboard shortcuts.
  - Category overview.
  - 3–5 genuine FAQs (e.g. how % works, whether history is stored, privacy).
- Finance/tax/health pages must cite the official source and date of any rate or rule (e.g. Agencia Tributaria, BOE). Content that depends on law is reviewed yearly.
- No filler written to increase word count.

---

## 8. Technical architecture

### 8.1 Existing project (inspected 2026-10-26)
- Project folder is **empty** — nothing to reuse or preserve.
- Not a git repository yet.
- Installed: Git 2.55, Python 3.13. **Node.js is not installed — blocker for implementation.**

### 8.2 Stack (agreed)
| Part | Choice | Reason |
|---|---|---|
| Framework | Astro + TypeScript | Static HTML per page, very little JavaScript, good for SEO and speed, scales to many pages |
| Calculator UI | Vanilla TypeScript loaded only by the calculator component | No UI framework needed for one widget |
| Styling | Plain CSS with custom properties (design tokens) | No dependency |
| Tests | Vitest (dev only) for the maths engine | Fast, works with TS |
| Runtime dependencies | None beyond Astro | Minimal |
| Hosting | TBD (any static host) | |

### 8.3 Structure
```
src/
  config/site.ts            brand name, domain, locale, default meta — single source
  i18n/es-ES.ts             all UI strings
  data/calculators.ts       registry: slug, title, category, description, status (live | planned)
  lib/calc/                 tokenizer, parser, evaluate, format (+ *.test.ts)
  layouts/BaseLayout.astro       <head>, SEO tags, header, footer, theme
  layouts/CalculatorLayout.astro shared page template for future calculators
  components/               Header, Footer, ThemeToggle, Calculator, History,
                            CategoryGrid, CalculatorCard, Faq
  styles/                   tokens.css, base.css
  pages/                    index.astro, legal pages
public/                     favicon, robots.txt
```
- The navigation, category cards and sitemap read from `calculators.ts`, so adding a calculator means one registry entry + one page.
- "Planned" calculators can appear as "Próximamente" without a link. No empty pages are published.

### 8.4 Performance targets (homepage, mobile)
- Lighthouse Performance ≥ 95.
- LCP < 2.0 s, CLS < 0.05, INP < 200 ms.
- JavaScript for the homepage < 20 KB gzipped.
- No web fonts, no third-party scripts and no analytics in the MVP.

### 8.5 Security
- No `eval` / `new Function` (enforced by a lint rule or code review).
- Strict input allow-list in the tokenizer.
- History rendered as text, never as HTML.
- Content-Security-Policy header if the host supports it (TBD).
- No personal data collected in the MVP.

### 8.6 Privacy and legal (Spain)
- **Decision:** no analytics in the MVP. The MVP uses no cookies. `localStorage` is used only for history and theme, which are functional and needed for the features the user asked for.
- Aviso legal (LSSI-CE), Política de privacidad (RGPD/LOPDGDD) and Política de cookies pages needed. Owner details and legal text: **TBD — needs owner information and legal review.**
- If analytics or ads are added later, consent requirements must be reviewed first.

### 8.7 Testing
- **Unit tests** for the maths engine: all operations, precedence, brackets, implicit multiplication, unary minus, every % rule, decimals with `,`/`.`, rounding (`0,1+0,2`), division by zero, unbalanced brackets, empty/incomplete input, overflow, max length, rejected characters.
- **Formatting tests:** es-ES output for integers, decimals, negatives, large and small numbers.
- **Manual checks:**
  - Keyboard-only use.
  - Screen reader smoke test (NVDA or VoiceOver).
  - Widths 320 / 375 / 768 / 1024 / 1440 px.
  - Light and dark themes.
  - Latest Chrome, Firefox, Safari and Edge, plus Safari on iOS and Chrome on Android.
- `astro build` passes with no warnings; no console errors in the browser.

---

## 9. Future calculator categories (not MVP)
Each requires the research in §6.2 before being built. Spain-specific tools need official sources and yearly review.

| Category | Candidates |
|---|---|
| Matemáticas | Calculadora científica, porcentajes, fracciones, regla de tres / proporciones |
| Finanzas | IVA, descuentos, interés simple y compuesto, préstamo, hipoteca, sueldo neto (IRPF), indemnización por despido |
| Fecha y hora | Edad, días entre fechas, sumar/restar tiempo |
| Salud | IMC, calorías (with health disclaimers) |
| Conversores | Longitud, peso, temperatura, superficie; divisas (needs a live rate source — TBD) |

Age calculator lives in "Fecha y hora" only (one page, no duplicate in Salud).

---

## 10. Acceptance criteria (MVP)
Automated checks: `npm test` (unit) and `npm run test:e2e` (browser, axe, links, SEO basics).

- [x] All unit tests pass; results match the tables in §3.1–3.2.
- [x] No input sequence crashes the calculator (500 random keys test).
- [x] Every keypad action works by touch, mouse and keyboard (§3.5).
- [x] Copy and history work; history survives reload; app works when storage is blocked.
- [x] No horizontal scroll from 320px to 1440px.
- [x] All visible text is consistent es-ES; numbers use es-ES format.
- [x] No browser console errors; no broken internal links.
- [x] One H1 per page, unique title and description, canonical, sitemap, robots.txt present.
- [x] Structured data is valid JSON and matches visible content. (Google Rich Results Test: after launch.)
- [x] Performance targets met (Lighthouse 100 on the pages tested).
- [x] Automated accessibility checks pass in light and dark mode. Manual screen-reader test: pending.
- [x] Design does not imitate the reference site.
- [x] No `eval`/`new Function` anywhere in the code.
- [ ] Tested on a real iPhone (Safari), Android and Firefox — after launch.

---

## 11. Development roadmap
| Phase | Work | Status |
|---|---|---|
| 1 | Inspect project, document findings | Done |
| 2 | PRD and MVP scope | Done |
| 3 | Astro setup, maths engine, basic calculator, homepage | Done |
| 4 | Testing: calculations, accessibility, responsiveness, performance | Done |
| 5 | Calculators missing vs. the reference: scientific, severance (Spain) | Done |
| 6 | Keyword research; IVA and percentages calculators; SEO + AEO; share images; browser tests in the project | Done |
| 7 | Compound interest and BMI calculators; FAQ on the scientific page; titles ≤ 60 and descriptions ≤ 155 characters (tested); sitemap `lastmod`; `.htaccess` for Hostinger | Done |
| 7b | Age and days-between-dates calculators; thousands grouping for all euro amounts | Done |
| 7c | Net salary (IRPF) with verified 2026 data | Next |
| 8 | Launch: domain, hosting, legal details, contact email, real-device tests, Search Console | Waiting for owner decisions |

Changes from the original plan:
- The scientific and severance calculators were built earlier than planned, to match the reference site's tools for Spain.
- Missing closing brackets are closed automatically on "=" instead of showing an error.
- "Coming soon" items are no longer shown; only working calculators are listed.

---

## 12. Open questions (TBD)
1. Final brand name and domain.
2. Owner/legal details for Aviso legal and privacy pages.
3. Hosting provider.
4. Analytics after the MVP: none, or a cookieless option? (affects legal pages). Not in the MVP — decided.
5. Thousands grouping for 4-digit numbers: euro amounts always grouped (`1.234,50 €`); the basic calculator keeps the es-ES default (`1234`). Decided.
6. Which calculators next — see `docs/keyword-research.md` (recommended: interés compuesto, IMC, then sueldo neto).
7. Ads in the future? If yes, a cookie consent banner and privacy changes are required first.
8. Contact email for users to report errors (also needed for Aviso legal).
