# Design System — Tokens

This document contains the precise implementation values for ODISSEIA's visual design.

For design philosophy and principles, see [`../ODISSEIA_DESIGN_SYSTEM.md`](../ODISSEIA_DESIGN_SYSTEM.md).

---

## CSS Variables

All tokens live in `src/styles/odisseia.css` under `:root`.

```css
/* Color */
--bg:              #030405
--bg-secondary:    #08090c

--bronze:          #c89b63
--bronze-light:    #e5bc87

--text-primary:    #f2e9dd
--text-secondary:  #beb4a6

--glass:           rgba(255, 255, 255, 0.04)
--border:          rgba(255, 255, 255, 0.08)

/* Elevation */
--shadow-soft:     0 24px 80px rgba(0, 0, 0, 0.28)

/* Shape */
--radius-lg:       28px
--radius-md:       18px

/* Spacing */
--space-1:   0.75rem   /* 12px */
--space-2:   1rem      /* 16px */
--space-3:   1.5rem    /* 24px */
--space-4:   2rem      /* 32px */
--space-5:   3rem      /* 48px */
--space-6:   5rem      /* 80px */

/* Transition */
--transition: 600ms cubic-bezier(0.22, 1, 0.36, 1)
```

---

## Color Reference

| Token | Value | Use |
|---|---|---|
| `--bg` | `#030405` | Page background |
| `--bg-secondary` | `#08090c` | Elevated surfaces, sidebar |
| `--bronze` | `#c89b63` | Interactive accents |
| `--bronze-light` | `#e5bc87` | Eyebrows, stat values, highlights |
| `--text-primary` | `#f2e9dd` | Headings, primary content |
| `--text-secondary` | `#beb4a6` | Body copy, labels, secondary info |
| `--glass` | `rgba(255,255,255,0.04)` | Subtle white glass (use sparingly) |
| `--border` | `rgba(255,255,255,0.08)` | Default card border |

### Dark Glass (Cards)

Cards use dark glass, not the `--glass` variable. There are three tiers of card surface — always use the tier that matches the card's role, never a single flat opacity for everything.

```css
/* PRIMARY card — interactive, navigable, or the main content surface of a page */
/* Token: --surface-elevated = rgba(3, 4, 5, 0.75) */
/* Examples: panelsGrid panels (Dashboard), dayCard (Agenda), task list card (Tasks) */
background: var(--surface-elevated);
border: 1px solid var(--border-strong);   /* rgba(255,255,255,0.16) */

/* SECONDARY card — read-only snapshot or auxiliary data */
/* Token: --surface = rgba(3, 4, 5, 0.55) */
/* Examples: bottomCard (Dashboard — "A Fazer Hoje", "Agenda Semanal", "Histórico") */
background: var(--surface);
border: 1px solid var(--border);          /* rgba(255,255,255,0.10) */

/* PASSIVE / stat card — single value, purely informational */
/* Token: --surface-subtle = rgba(3, 4, 5, 0.44) */
/* Examples: statCard (Tasks), mini-stat chips */
background: var(--surface-subtle);
border: 1px solid var(--border);

/* Hover state border — one step above the card's resting border */
/* Primary hover: */
border-color: rgba(255, 255, 255, 0.22);
/* Secondary/passive hover: */
border-color: var(--border-strong);
```

**Hierarchy rationale:** `--surface` (0.55) is the same RGB as `--bg` (#030405) with only opacity separating them. Against a dark region of sky the card nearly disappeared. Raising primary cards to 0.75 gives them a real surface presence at any point of the sky. Secondary and passive cards stay at lower opacities to create readable information hierarchy — the more important/interactive the card, the more solid it is.

**Never use `backdrop-filter` on cards** — it blurs the live star canvas. Depth is achieved through opacity contrast alone.

---

## Typography

### Fonts

| Font | Role | Import |
|---|---|---|
| Cormorant Garamond | Primary — headings, display, body | Google Fonts |
| Inter | Secondary — labels, UI text, small caps | Google Fonts |

```css
font-family: "Cormorant Garamond", serif;
font-family: "Inter", sans-serif;
```

### Scale

| Role | Size | Notes |
|---|---|---|
| Hero title | `clamp(2.5rem, 5vw, 4.6rem)` | Line-height 0.95, letter-spacing 0.02em |
| Section title | `clamp(1.8rem, 3vw, 2.6rem)` | Weight 500 |
| Large section title | `clamp(1.9rem, 3.2vw, 2.8rem)` | Weight 500 |
| Stat value | `1.8rem` | Weight 600, bronze-light color |
| Body copy | `1.04–1.08rem` | Line-height 1.8 |
| Eyebrow | `0.80–0.84rem` | Uppercase, letter-spacing 0.28–0.32em |
| Small label | `0.85rem` | Uppercase, letter-spacing 0.15em |

### Eyebrow Style (Standard)

```css
letter-spacing: 0.30em;
text-transform: uppercase;
font-size: 0.80rem;
color: var(--bronze-light);
```

---

## Body Background

```css
body {
  background: radial-gradient(
    circle at top,
    #0d1116 0%,
    var(--bg) 48%,
    #020304 100%
  );
}
```

The universe canvas renders on top of this via `position: fixed`.

---

## Z-Index Stack

| Layer | z-index | Element |
|---|---|---|
| Universe background | 0 | Stars canvas, Nebula orbs |
| Sections | 1 | All `section` elements |
| Section content | 2 | Text, cards inside sections |
| Navigation | 10 | Sidebar, QuickNavigation toggle |

---

## Transition

The global timing function:

```css
--transition: 600ms cubic-bezier(0.22, 1, 0.36, 1);

/* For hover states on cards */
transition: all 0.6s cubic-bezier(0.22, 1, 0.36, 1);

/* For shorter UI interactions */
transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
```

The cubic-bezier `(0.22, 1, 0.36, 1)` is an ease-out-quint curve.

It decelerates quickly — the feeling of something settling into place, not stopping abruptly.

---

## Shadow

```css
/* Standard card elevation */
box-shadow: var(--shadow-soft);
/* = 0 24px 80px rgba(0, 0, 0, 0.28) */

/* Hover state enhancement */
box-shadow: 0 12px 32px rgba(200, 155, 99, 0.08);
```

The hover shadow uses bronze at very low opacity — warmth without color.
