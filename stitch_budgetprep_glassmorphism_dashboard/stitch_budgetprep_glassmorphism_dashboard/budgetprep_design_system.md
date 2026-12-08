---
name: "BudgetPrep Editorial Fintech"
description: "Luxury editorial, modern fintech, deep forest green and warm parchment design system with selective glassmorphism and asymmetrical Bento layouts for BudgetPrep."
---

## Overview

BudgetPrep is an Indian Union Budget study and competitive-exam preparation platform for UPSC, Banking (IBPS/SBI/RBI), and SSC aspirants. The aesthetic pairs British editorial elegance with modern fintech precision: **Deep Forest Green** (`#183C32`) anchors navigation, hero compositions, and dark dashboard panels; **Warm Parchment** (`#F2EEE4`) creates calm, high-contrast reading and study surfaces; **Muted Copper** (`#B47752`) marks selected highlights, progress indicators, and achievement accents; and **Soft Sage** (`#A7B5A1`) signals verified mastery and positive momentum. Selective frosted-glass panels (`backdrop-filter: blur(14px)`) layer over opaque parchment and forest surfaces—never making every card transparent.

## Colors

All colors derive strictly from the finalized brand palette: Deep Forest Green (`#183C32`), Warm Parchment (`#F2EEE4`), Muted Copper (`#B47752`), Soft Sage (`#A7B5A1`), Charcoal (`#252D29`), Warm Stone (`#D8CDBB`), and Pure White (`#FFFFFF`). Purple, neon blue, bright pink, and gold gradients are strictly excluded.

```yaml
colors:
  deep-forest-green: "#183C32"
  on-forest: "#FFFFFF"
  warm-parchment: "#F2EEE4"
  on-parchment: "#252D29"
  muted-copper: "#B47752"
  on-copper: "#151D1A"
  copper-deep: "#87512F"
  on-copper-deep: "#FFFFFF"
  soft-sage: "#A7B5A1"
  on-sage: "#131E11"
  sage-container: "#283425"
  on-sage-container: "#D8E7D1"
  sage-tint: "#E7F5DF"
  on-sage-tint: "#131E11"
  charcoal: "#252D29"
  warm-stone: "#D8CDBB"
  pure-white: "#FFFFFF"
  light:
    primary: "#183C32"
    on-primary: "#FFFFFF"
    primary-container: "#D2F9EA"
    on-primary-container: "#002018"
    secondary: "#87512F"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDBC9"
    on-secondary-container: "#321200"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F2EEE4"
    on-background: "#252D29"
    surface: "#F2EEE4"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EAE4D6"
    surface-container: "#E3DCCB"
    surface-container-high: "#D8CDBB"
    on-surface: "#252D29"
    on-surface-variant: "#404944"
    outline: "#58605B"
    outline-variant: "#D8CDBB"
    scrim: "#151D1A"
  dark:
    primary: "#A8CFC1"
    on-primary: "#002018"
    primary-container: "#183C32"
    on-primary-container: "#FFFFFF"
    secondary: "#DF9C74"
    on-secondary: "#321200"
    secondary-container: "#6B3A1A"
    on-secondary-container: "#FFEDE5"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#122620"
    on-background: "#F2EEE4"
    surface: "#183C32"
    surface-container-lowest: "#0F241E"
    surface-container-low: "#152E27"
    surface-container: "#1D3B32"
    surface-container-high: "#25483E"
    surface-container-highest: "#2F564A"
    on-surface: "#F2EEE4"
    on-surface-variant: "#D8CDBB"
    outline: "#A7B5A1"
    outline-variant: "#42655A"
    scrim: "#000000"
```

## Typography

**DM Serif Display** brings editorial gravitas to hero statements and major section titles. **Manrope** governs UI navigation, labels, badges, and buttons. **DM Sans** renders study summaries, verbatim speech quotes, and MCQ options with crisp legibility. All scores, timers, percentages, and XP values use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "DM Serif Display"
    fontSize: 44px
    fontWeight: 400
    lineHeight: 52px
    letterSpacing: -0.4px
  display-lg-mobile:
    fontFamily: "DM Serif Display"
    fontSize: 30px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "DM Serif Display"
    fontSize: 30px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "DM Serif Display"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Asymmetrical Bento Grid compositions on desktop (`max-w-7xl`, 24px margins, 20px–24px gaps) collapse gracefully to tablet and mobile (`375px+` with zero horizontal overflow). Never repeat identical 3-column card grids across screens; vary card spans and mix Deep Forest Green hero/anchor bands with Warm Parchment editorial reading sections.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Visual depth blends **opaque editorial surfaces** (Warm Parchment `#F2EEE4` and Deep Forest Green `#183C32`), **selective frosted-glass panels** (`backdrop-blur-md` with 1px `warm-stone` or `sage` hairline borders), and **tactile 3D material lighting**: crisp top specular rims, layered forest-green shadows, recessed quote wells, and subtle pointer-responsive glass reflections. Hero and editorial document compositions use 3D perspective layering with copper detailing and soft forest-green ambient lighting.

## Shapes

Cards and editorial panels use `16px` (`rounded-lg`) or `24px` (`rounded-xl`) corners; interactive buttons, selectors, and exam options use `12px` (`rounded-md`); status pills and streak dots use `9999px` (`rounded-full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Purposeful, understated 3D motion: mouse-responsive perspective card tilt (`±3.5deg` on desktop hover, adapted off for touch/mobile), tactile button-press bevels, staggered entrance reveals, sticky dashboard progress anchors, animated SVG chart drawing, and smooth score/progress transitions. All motion respects `prefers-reduced-motion: reduce`, and the Examination Screen suppresses decorative tilt and continuous animations to preserve focus.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Authoritative, calm, British-editorial tone tailored to serious UPSC, Banking, and SSC aspirants. No search bars, no chat inputs, and no childish gamification. Exact paragraph/page citations (`Para 22 · Page 9`), `₹` lakh/crore figures, and honest exam rules are presented with clarity.

## Components

- `components/button.html`
- `components/card.html`
- `components/badge.html`
- `components/modal.html`
