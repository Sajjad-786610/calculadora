# DESIGN.md — Calcora

**Direction:** calm, precise, premium, like a well-made instrument. Warm paper neutrals, one burnt-orange accent, and a dark "screen" for results, as on a physical calculator. No gradients on text, no glassmorphism, no decorative animation.

Note: this direction was chosen from the existing brand (logo colour, warm neutrals) and the PRD principles. It was not compared against real reference sites, because UXKIN was not connected.

All values live in `src/styles/global.css` as CSS variables. Pages use the variable names, never raw values.

## Colour

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | #f7f6f3 | #0f0e0d | Page background |
| `--surface` | #ffffff | #181715 | Cards, inputs, keys |
| `--surface-2` | #f1efea | #211f1c | Secondary keys, table headers, segmented control |
| `--border` | #e6e2da | #2e2b27 | Card and divider lines |
| `--border-strong` | #d3cec4 | #3d3933 | Input borders |
| `--text` | #171512 | #f4f1ec | Headings, body |
| `--text-muted` | #5d574e | #a8a196 | Secondary text (≥ 4.5:1) |
| `--accent` | #c2410c | #f28a4a | "=" key, primary actions, links, focus ring |
| `--accent-hover` | #9a3412 | #f6a370 | Hover on accent |
| `--accent-soft` | #fbeee5 | #2b1d14 | Operator keys, selected options, answer box |
| `--accent-text` | #9a3412 | #f6a370 | Text on `--accent-soft` |
| `--screen` | #1c1a17 | #1f1d1a | Calculator display and result panels |
| `--on-screen` | #f7f3ec | #f4f1ec | Text on the screen |
| `--on-screen-muted` | #aaa196 | #a8a196 | Secondary text on the screen |
| `--error` | #b42318 | #ff8a80 | Error messages |

## Typography

- **Geist Variable** (self-hosted) for all text. **Geist Mono Variable** for calculator displays and results (tabular figures).
- Scale: 13 · 14 · 16 (body) · 18 · 22 · 28 · 36–48 (H1, fluid).
- Weights: 400 body, 500 keys and labels, 600 headings and results.
- H1/H2 letter-spacing: −0.025em. Body line-height: 1.65. Prose width: ≤ 70 characters.

## Spacing and layout

- 4px base: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 · 64 · 96.
- Content width 1160px; prose 70ch; side gutter 16px (24px from 640px).
- Sections: 64px vertical padding (48px on phones).
- Headings and intros are left-aligned; the homepage hero is two columns on desktop: text and history on the left, the calculator on the right.

## Shape and depth

- Radius: 8 (inputs, small keys) · 12 (keys, cards) · 16 (panels) · 24 (calculator body).
- `--shadow-sm` for keys and inputs; `--shadow-md` for floating panels (calculator, results). No other shadows.

## Components

- **Keys:** number keys on `--surface`; operators on `--accent-soft`; functions on `--surface-2`; "=" on `--accent`. Pressed: scale 0.97 plus a darker background.
- **Screen:** `--screen` background, Geist Mono, right-aligned, live preview in `--on-screen-muted`.
- **Inputs:** 48px high, `--border-strong`, focus = accent border plus a 4px `--accent-soft` ring.
- **Segmented control:** `--surface-2` track; the selected option on `--surface` with `--shadow-sm`.
- **Option cards:** radio cards; the selected one has an accent border and `--accent-soft` background.
- **Calculator cards:** icon chip plus name and summary; hover = accent border.
- **Answer box ("En resumen"):** `--accent-soft` background with a label.
- **FAQ:** bordered accordion with a chevron.
- **Header:** sticky, translucent `--bg` with a light blur, active page highlighted.
- **Footer:** brand and promise, calculator list, information links.

## Icons and imagery

- Inline SVG line icons, 1.75px stroke, one per category. No emoji, no stock photos, no illustrations.
- Social images are generated from the registry (`npm run images`).
