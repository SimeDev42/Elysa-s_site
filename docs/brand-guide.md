# Elysa's Secret — Brand Guide

> **Canonical brand name:** Elysa's Secret  
> **Tagline:** Applied AI research team · Danish national champions  
> **Domain:** [elysasecret.com](https://elysasecret.com/)  
> **Base:** Vejle, Denmark (University of Southern Denmark)  
> **Contact:** `elysassecret@gmail.com` · [github.com/elysassecret](https://github.com/elysassecret)

---

## 1. Brand Positioning & Story

**Elysa's Secret** is an applied AI research and engineering team based in Vejle, Denmark. Born out of competition performance—1st place in Denmark and 2nd overall in the Nordic AI Cup 2026, 1st / 239 at HyperBloom, 5-USV swarm engineering at EDTH Copenhagen, and podium finishes at Junction 2026—the team builds machine learning systems, multi-agent simulations, and fixed-price AI prototypes (2–4 weeks) for industry partners.

### Core Pillars
- **Applied AI Research:** Speech, NLP, and model ensembles evaluated on deterministic harnesses.
- **Competitions:** Representing Denmark across Nordic and European AI benchmarks.
- **Partner Projects:** Data pipelines, physics and agent simulations, and computer vision.
- **Fast Prototypes:** Working AI proofs of concept delivered in 2 to 4 weeks.

### Brand Personality
- **Technical & Grounded:** Engineering-first, verifiable, and allergic to hype.
- **Nordic Editorial:** High-contrast, structured, unhurried whitespace paired with sharp obsidian and signal-green accents.
- **Candid:** Benchmarks, validation-to-evaluation gaps, and trade-offs are stated plainly rather than smoothed over.

---

## 2. Logo & Mark

The primary brand mark is the illustrated portrait emblem located at [`public/images/logo.png`](../public/images/logo.png).

### Usage Guidelines
- **Placement:** Used as the site favicon (`<link rel="icon" type="image/png" href="./images/logo.png" />`) and in the site footer (`44 × 44 px` rendered size) alongside the **Elysa's Secret** wordmark and tagline.
- **Clear Space:** Maintain at least `0.5×` the mark's width around the emblem when paired with text or placed near container edges.
- **Minimum Size:** Do not render smaller than `16 × 16 px` (favicon) or `32 × 32 px` in UI contexts.
- **Integrity:** Do not stretch, recolor, apply drop shadows, or crop the portrait hair silhouette.
- **Wordmark Pairing:** When set as text, always spell **Elysa's Secret** (never "Secrete"). Set in `Bricolage Grotesque` (weights 600–800) with tight negative tracking (`-0.025em` to `-0.042em`).

---

## 3. Color System

All colors are defined as CSS custom properties in [`public/styles.css`](../public/styles.css). The palette pairs stark **Obsidian** dark bands and crisp **White / Cool Stone** editorial sheets with a high-energy **Signal Green** accent (tokenized as `--fox`).

### Surfaces
| Token | Hex | Usage |
|---|---|---|
| `--bg` | `#FFFFFF` | Primary light editorial background, cards, contact sheet |
| `--surface` | `#F4F5F7` | Subtle light surface / secondary button hover |
| `--surface-cool` | `#F2F4F7` | Cool architectural stone sheet (e.g., Team section) |
| `--obsidian` | `#0A0B0D` | Hero, Work Theater, dark sheets, `theme-color` |
| `--obsidian-2` | `#12151B` | Elevated dark surfaces |
| `--obsidian-3` | `#1A1F28` | Interactive dark card/panel states |

### Ink (Typography & Foreground)
| Token | Hex | Usage |
|---|---|---|
| `--ink` | `#0A0B0D` | Primary headings & body text on light surfaces |
| `--ink-2` | `#2F353E` | Secondary body copy, section leads on light surfaces |
| `--ink-3` | `#575F6B` | Captions, metadata, muted labels on light surfaces |
| `--ink-on-dark` | `#F6F7F9` | Primary headings & text on Obsidian surfaces |
| `--ink-muted-dk` | `#B4BCC8` | Secondary copy, eyebrows, and leads on Obsidian |

### Borders & Rules
| Token | Hex | Usage |
|---|---|---|
| `--line` | `#DFE3E8` | Standard dividers and card borders on light surfaces |
| `--line-strong` | `#B0B8C4` | Secondary button borders, stronger structural rules |
| `--line-dark` | `#252A34` | Hairline dividers on Obsidian surfaces |

### Primary Accent — Signal Green (`--fox`)
| Token | Hex | Usage |
|---|---|---|
| `--fox` | `#00D77F` | Primary CTA fills, scroll progress bar, statement band, caret |
| `--fox-hover` | `#00BD70` | Hover state for primary Signal Green buttons |
| `--fox-tint` | `#E8FBF2` | Text selection highlight (`::selection`) and subtle tints |
| `--fox-on` | `#0A0B0D` | Text/icons placed *on* Signal Green backgrounds |
| `--fox-on-dark` | `#00D77F` | Accent links, kickers, taglines, and focus rings on Obsidian |
| `--fox-ink` | `#007544` | Accessible green text/links/kickers on light (`#FFFFFF`) backgrounds |
| `--fox-ink-hover` | `#005934` | Hover state for green links on light backgrounds |

### Data & Status Tones
| Token | Hex | Usage |
|---|---|---|
| `--gold` | `#7A4F08` | 1st place / gold rank indicator on light surfaces |
| `--silver` | `#4E5560` | 2nd place / silver rank indicator |
| `--bronze` | `#7D431E` | 3rd place / bronze rank indicator |
| `--warn` | `#96480B` | Warning text on light surfaces |
| `--warn-dk` | `#F2AC57` | Warning text on Obsidian surfaces |
| `--ok-dk` | `#5FD49D` | Positive/passing state on Obsidian surfaces |

> **Accessibility Rule:** Never use `--fox` (`#00D77F`) for body text or links on white (`#FFFFFF`) backgrounds; always use `--fox-ink` (`#007544`) on light surfaces and `--fox-on` (`#0A0B0D`) on Signal Green surfaces.

---

## 4. Typography

Three Google Fonts work together to balance architectural display presence, technical readability, and data precision:

| Role | Token | Font Family | Weights |
|---|---|---|---|
| **Display** | `--font-display` | `Bricolage Grotesque` | `500`, `600`, `700`, `800` |
| **Body** | `--font-body` | `IBM Plex Sans` | `400`, `500`, `600` |
| **Mono / Data** | `--font-mono` | `IBM Plex Mono` | `400`, `500` |

### Type Scale & Treatment
- **Hero Title (`.hero__title`):** `Bricolage Grotesque`, `800`, `clamp(4.2rem, 11.2vw, 9.75rem)`, line-height `0.88`, letter-spacing `-0.042em`, optical sizing `auto`.
- **Hero Tagline (`.hero__tagline`):** `Bricolage Grotesque`, `600`, `clamp(1.35rem, 2.5vw, 2.1rem)`, line-height `1.2`, letter-spacing `-0.025em`, colored `--fox-on-dark`.
- **Section Title (`.section-title`):** `Bricolage Grotesque`, `800`, `clamp(2.35rem, 4.8vw, 3.65rem)`, line-height `0.98`, letter-spacing `-0.038em`, `text-wrap: balance`.
- **Section Lead (`.section-lead`):** `IBM Plex Sans`, `400`, `1.08rem`, line-height `1.58`, max-width `54ch`.
- **Body Copy:** `IBM Plex Sans`, `400`, `1rem` (`16px`), line-height `1.6`.
- **Eyebrows & Kickers (`.hero__eyebrow`, `.section-kicker`):** `IBM Plex Mono`, `500`, `0.76rem–0.78rem`, uppercase, letter-spacing `0.12em`, preceded by a `2px` horizontal accent bar.

---

## 5. Layout & Surface Rhythm

- **Max Container Width:** `--max-w: 76rem` (`1216px`), centered with `1.5rem` horizontal padding.
- **Border Radii:**
  - `--radius-sm`: `4px` (buttons, focus outlines, small controls)
  - `--radius-md`: `8px` (cards, inputs, panels)
  - `--sheet-radius`: `28px` (top corners of stacked full-bleed sheets)
- **Sticky Sheet Cadence:** The flagship page alternates surfaces using overlapping rounded sheets (`.section--sheet` + `.stack-card`):
  1. **Hero** (`--obsidian`)
  2. **Proof Bridge** (elevated overlapping card)
  3. **What We Do** (`--bg` white)
  4. **The Team** (`--surface-cool` stone sheet)
  5. **Work Theater** (`--obsidian` dark sheet)
  6. **Partner Offer** (`--fox` Signal Green statement sheet)
  7. **Contact** (`--bg` white sheet)

---

## 6. Components & UI Patterns

### Buttons (`.btn`)
Set in `Bricolage Grotesque` `600`, `0.95rem`, `4px` radius, `0.85rem 1.55rem` padding, with an animated trailing arrow (`.btn__arrow` shifts `+4px` on hover).

- **`.btn--primary`:** Signal Green (`--fox`) fill with Obsidian (`--fox-on`) text; hovers to `--fox-hover`.
- **`.btn--on-dark`:** White (`--bg`) fill with Obsidian (`--ink`) text; hovers to Signal Green (`--fox`).
- **`.btn--ink`:** Obsidian fill with white text; hovers to Signal Green (`--fox`).
- **`.btn--secondary`:** White fill with `--line-strong` border and `--ink` text.
- **`.btn--on-vermilion`:** Obsidian fill with white text on Signal Green bands; hovers to white.

### Links & Focus
- **Inline Links:** Underlined with `1px` thickness, `0.22em` offset, and subtle translucent green underline (`rgba(0, 122, 72, 0.35)` on light, `rgba(0, 215, 127, 0.45)` on dark).
- **Focus Ring:** `2px solid var(--fox-on-dark)` with `3px` offset and `4px` radius on `:focus-visible`.

---

## 7. Motion & Interaction

Motion is purposeful, fast-settling, and strictly progressive (`.js-motion`). Without JavaScript or when `prefers-reduced-motion: reduce` is active, all content renders immediately at full opacity and natural position.

### Timing Tokens
| Token | Value | Role |
|---|---|---|
| `--ease-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Primary reveals, line masks, magnetic buttons, arrow nudges |
| `--ease-quart` | `cubic-bezier(0.25, 1, 0.5, 1)` | Secondary transitions |
| `--dur-fast` | `180ms` | Color, border, hover states |
| `--dur-med` | `420ms` | Component transitions |
| `--dur-slow` | `780ms` | Scroll reveals (`translateY(24px)` → `0`) |

### Signature Interactions
- **Masked Line Reveals (`.reveal-mask`):** Headlines slide up from `110%` over `860ms` using `--ease-expo`.
- **Scroll Progress Bar (`.scroll-progress`):** Fixed `3px` Signal Green bar pinned to the top viewport edge.
- **Interactive Hero Field:** Subtle canvas field behind the Obsidian hero.

---

## 8. Voice, Tone & Editorial Rules

1. **Fact-First Honesty:** Every number published (scores, ranks, participant counts, prototype timelines) must be directly verified from source repositories or official competition results. Never round up, extrapolate, or imply unverified metrics.
2. **No Team Member Ranking:** Public team bios state each member's name, origin, discipline, and links—never individual competition scores or relative rankings.
3. **Clear CTAs:** Primary calls to action use direct, action-oriented phrasing: *"Partner with us"*, *"Book a prototype"*, *"Send message"*.
4. **Concise Copy:** Prefer short, active sentences. Avoid buzzwords, superlatives, and generic AI marketing tropes.
