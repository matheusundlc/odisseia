# Component Rules

Precise specs for ODISSEIA's UI components.

---

## Sections

Every page section follows this base pattern:

```css
.section {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5rem 2.5rem;
  position: relative;
  min-height: 100vh;
  z-index: 1;
  background: transparent;
}
```

**Rules:**

* Sections must be `position: relative` — required for child z-index to work
* `z-index: 1` places them above the universe canvas (z-index 0)
* Background is always `transparent` — the universe shows through
* Content container uses `width: min(760px, 100%)` or similar clamp

---

## Cards

Cards are the primary information surface. Always assign the tier that matches the card's role — never use a single opacity for all cards.

### Primary Card (interactive / navigable / main content surface)

```css
.card {
  border: 1px solid var(--border-strong);  /* rgba(255,255,255,0.16) */
  border-radius: var(--radius-md);         /* 18px */
  background: var(--surface-elevated);     /* rgba(3,4,5,0.75) */
  padding: 1.75rem;
  transition: border-color 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.card:hover {
  border-color: rgba(255, 255, 255, 0.22);
}
```

Examples: Dashboard navigation panels, day cards (Agenda), task list card (Tasks).

### Secondary Card (read-only snapshot or auxiliary data)

Override `.card` with a lower surface token on the specific card class:

```css
.secondaryCard {
  background: var(--surface);   /* rgba(3,4,5,0.55) */
  border-color: var(--border);  /* rgba(255,255,255,0.10) */
}
```

Examples: Dashboard bottom grid ("A Fazer Hoje", "Agenda Semanal", "Histórico").

### Passive / Stat Card (single value, informational only)

```css
.statCard {
  background: var(--surface-subtle);  /* rgba(3,4,5,0.44) */
  border-color: var(--border);        /* rgba(255,255,255,0.10) */
  border-radius: var(--radius-md);
  padding: 1rem;
}
```

Examples: Tasks stat row (Pendentes / Concluídas / Total).

### Opacity Hierarchy

| Tier | Token | Opacity | Use |
|---|---|---|---|
| Passive | `--surface-subtle` | 0.44 | Stat chips, informational only |
| Secondary | `--surface` | 0.55 | Read-only snapshot cards |
| Primary | `--surface-elevated` | 0.75 | Interactive/navigable cards |
| Nav | `--surface-nav` | 0.82 | Sidebar, always-visible panels |

**Rules:**

* No `backdrop-filter` on section cards — blurs the live universe canvas
* Use dark glass backgrounds, not `--glass` (white glass creates fog)
* Border tier follows surface tier: primary uses `--border-strong`, secondary/passive use `--border`
* Hover border on primary cards: `rgba(255,255,255,0.22)` — one step above `--border-strong`

---

## Card Content Anatomy

Every card follows the same internal structure:

```
Eyebrow text
Title
Body copy
(Optional: action, stats grid, CTA)
```

**Eyebrow:**

```css
/* Always: uppercase, letter-spaced, bronze-light */
color: var(--bronze-light);
letter-spacing: 0.30em;
text-transform: uppercase;
font-size: 0.80rem;
margin: 0;
```

**Title:**

```css
/* Heading within a card */
color: var(--text-primary);
font-weight: 500;
margin: 0;
```

**Body copy:**

```css
color: var(--text-secondary);
font-size: 1.04–1.08rem;
line-height: 1.8;
margin: 0;
max-width: 590–620px;
```

---

## Navigation

### QuickNavigation (Homepage)

A circular toggle button fixed to the top-right corner.

**The only interface element that retains `backdrop-filter`:**

```css
.toggle {
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}
```

Justification: small fixed element floating above the animated canvas. Without blur, bright stars appearing directly behind the icon reduce legibility.

**Rules:**

* `position: fixed` — always visible regardless of scroll
* `z-index: 10` — above all page content
* Overlay panel uses `overlayPanel` framer-motion preset

### Sidebar (Inner Pages)

Fixed left-side navigation for `dashboard`, `agenda`, `pomodoro`, `tasks`.

**Rules:**

* `position: fixed`
* Dark glass background: `rgba(3, 4, 5, 0.72)` or similar elevated opacity
* `z-index: 10` — above page content
* No `backdrop-filter` — sidebar occupies a distinct panel, not floating above the canvas

---

## Hero Section

The first section on the homepage.

```css
.hero {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 2.5rem 5rem;
  min-height: 100vh;
  position: relative;
  z-index: 1;
  /* Subtle gradient: text readable at top, universe visible below */
  background: linear-gradient(180deg, rgba(3,4,5,0.04) 0%, rgba(3,4,5,0.45) 100%);
}
```

**Rules:**

* Never render Stars, Nebula, or ShootingStar inside Hero — the universe canvas is global
* Hero content uses `heroEntrance()` motion preset
* Content max-width: `min(760px, 100%)`
* Text is centered

---

## Universe Background

Located at `src/components/Universe/UniverseBackground.jsx`.

Rendered once, at App root level (`src/App.jsx`), outside the Route tree.

**Rules:**

* Never render UniverseBackground inside a page component or section
* Never render it twice
* Stars canvas: `position: fixed`, `z-index: 0`, full viewport
* Nebula: `position: fixed`, `z-index: 0`, full viewport

**Adding future universe elements:**

Use the layer comment system in `UniverseBackground.jsx`:

* Layer 0: Farthest depth (dust, background nebulae)
* Layer 1: Star field (current Stars canvas)
* Layer 2: Close nebulae (current Nebula component)
* Layer 3: Foreground elements (planets, asteroids — future)
* Layer 4: Shooting stars (future)
* Layer 5: Interface-adjacent effects (aurora, horizon glow — future)

---

## Layout Rules

**Inner page layout** (`/dashboard`, `/agenda`, `/pomodoro`, `/tasks`):

```
Fixed sidebar (left) + Main content area (right)
```

Main content should account for sidebar width.

**Homepage layout** (`/`):

```
Full-width sections, no sidebar
QuickNavigation toggle (top-right, fixed)
```

---

## Section Spacing

Between sections on the homepage:

```css
/* The inter-section visual break is provided by: */
/* 1. Minimum 100vh height on each section */
/* 2. Background transparency (universe visible) */
/* 3. fadeUp animation on scroll entry */
```

Do not add horizontal rules or visual dividers between sections.

The universe provides the separation.
