# Visual Language

Surface treatment, hierarchy, and composition rules for ODISSEIA.

---

## Surface Hierarchy

ODISSEIA has three types of surfaces, from deepest to highest:

| Level | Surface | Background | Example |
|---|---|---|---|
| 0 | Universe | Canvas (procedural) | Stars, nebulae |
| 1 | Page | `radial-gradient(#0d1116 → #030405 → #020304)` | Body |
| 2 | Card | `rgba(3, 4, 5, 0.38–0.52)` | Section cards, panels |
| 3 | Navigation | `rgba(3, 4, 5, 0.72+)` | Sidebar, overlays |

Higher levels are darker-opaque, not lighter.

This inverts typical light-mode UI conventions — in ODISSEIA, elevated surfaces are MORE opaque against the void.

---

## Dark Glass Treatment

ODISSEIA uses dark glass, not white glass.

**Why:** White glass creates a frosted fog that obscures the star field. Dark glass absorbs the void — the card exists within space.

### Dark Glass Variants

```css
/* Light — for subtle containers */
background: rgba(3, 4, 5, 0.38);

/* Standard — for section cards */
background: rgba(3, 4, 5, 0.48);

/* Elevated — for primary panels */
background: rgba(3, 4, 5, 0.52);

/* Navigation — for persistent UI */
background: rgba(3, 4, 5, 0.72);
```

### Borders

```css
/* Default border */
border: 1px solid rgba(255, 255, 255, 0.10);

/* Hover state */
border: 1px solid rgba(255, 255, 255, 0.12);

/* Subtle border (mini cards) */
border: 1px solid rgba(255, 255, 255, 0.08);
```

### What NOT to use

```css
/* White glass — creates fog */
background: rgba(255, 255, 255, 0.04);

/* Heavy blur over canvas — obscures universe */
backdrop-filter: blur(12px);

/* Colored borders — foreign to the palette */
border: 1px solid rgba(200, 155, 99, 0.3);
```

---

## Shape System

### Border Radii

```css
--radius-lg: 28px   /* Primary cards, section panels */
--radius-md: 18px   /* Secondary cards, mini elements */
```

Rules:

* Use `--radius-lg` for the dominant surface in a section
* Use `--radius-md` for elements within that surface
* Do not mix radius sizes arbitrarily — follow the hierarchy
* Never use `border-radius: 50%` on rectangular elements (reserved for icons or avatars if needed)
* Never use sharp corners (`border-radius: 4px` or less)

---

## Typography Composition

### Breathing

Text inside cards must breathe.

Use `line-height: 1.8` on body copy.

Maximum body copy width: `590–620px` — prevents long lines that are hard to read in a calm, deliberate way.

### Eyebrow Pattern

Every card section opens with an eyebrow label above the title.

```
MISSION LOG          ← eyebrow (uppercase, letter-spaced, bronze-light, 0.80rem)
Your Study Journey   ← title (Cormorant Garamond, weight 500)
```

### Hierarchy Within a Card

1. Eyebrow (bronze-light, small, uppercase)
2. Title (text-primary, large, weight 500)
3. Body copy (text-secondary, 1.04rem, line-height 1.8)
4. Stat values (bronze-light, larger, weight 600)
5. Stat labels (text-secondary, small, uppercase)

---

## Icons

Icons should be:

* Minimal — one or two geometric shapes maximum
* Thin strokes — not filled
* Monochrome — `currentColor` or `text-secondary`
* Never colorful
* Never decorative (exists only if it helps the user understand something)

Preferred icon sets: Lucide, Phosphor (thin variant), or custom SVG.

Icon size: 18–22px in most contexts. 16px minimum.

---

## Text Treatments

### Uppercase Labels

For eyebrows and stat labels only.

```css
text-transform: uppercase;
letter-spacing: 0.28–0.32em;
```

Do not use uppercase on body copy or titles.

### Text Shadow

Allowed only on Hero title to maintain legibility against bright stars:

```css
text-shadow: 0 2px 40px rgba(0, 0, 0, 0.7);
```

Do not use text-shadow on body copy or card content.

---

## Elevation and Depth

ODISSEIA's depth reads as follows (back to front):

```
Universe canvas (position: fixed, z-index: 0)
    ↓
Body background
    ↓
Section content (z-index: 1)
    ↓
Card content (z-index: 2)
    ↓
Navigation (z-index: 10)
```

Cards do not rise from the page by shadow alone.

They hover — `transform: translateY(-6px)` on hover — but only on interaction.

At rest, all cards sit flush in their section.

---

## Composition Rules

### Centering

Content containers use:

```css
display: flex;
align-items: center;
justify-content: center;
```

All inner pages and homepage sections center their content.

### Content Width

```css
/* Section content container */
width: min(760px, 100%);

/* Dashboard panel */
width: min(920px, 100%);
```

The constraint is not about mobile breakpoints — it is about line length and breathing room.

### Section Padding

```css
/* Standard section */
padding: 5rem 2.5rem;

/* Hero */
padding: 4rem 2.5rem 5rem;

/* Card internal padding */
padding: 2.4rem;
```

Vertical padding is generous. This creates the feeling of content floating in space, not crammed onto a page.
