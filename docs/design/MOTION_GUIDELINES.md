# Motion Guidelines

All animation values and rules for ODISSEIA.

---

## The Animation System

Shared animation utilities live in `src/animations/`.

**Do not write inline timing values.** Import from the animation system.

```
src/animations/
├── transitions.js     — easing curves, duration scale, viewport config
├── variants.js        — framer-motion variant objects
└── motionPresets.js   — ready-made motion prop objects
```

---

## Core Values (`transitions.js`)

```js
// The ODISSEIA easing curve — ease-out-quint
export const ease = [0.22, 1, 0.36, 1]

// Duration scale (in seconds)
export const duration = {
  fast:     0.8,   // Quick UI interactions
  base:     1.0,   // Standard reveals
  slow:     1.2,   // Emphasis reveals
  entrance: 1.4,   // Hero, first impressions
}

// Viewport trigger for scroll animations
export const viewport = { once: true, amount: 0.3 }
```

---

## Variant Library (`variants.js`)

```js
// Fade + rise from below
export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { ease, duration: duration.base } }
}

// Fade only
export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { ease, duration: duration.base } }
}

// Stagger container
export const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } }
}
```

---

## Motion Presets (`motionPresets.js`)

Pre-built `motion` component prop objects. Spread directly onto motion components.

```js
// Scroll-triggered section reveal
sectionReveal(y = 24, dur = duration.base)

// Hero entrance with delay
heroEntrance(y = 32, delay = 0, dur = duration.entrance)

// Card reveal with index-based stagger
cardReveal(index = 0)

// Overlay panel (QuickNavigation, modals)
overlayPanel
```

**Usage pattern:**

```jsx
import { sectionReveal, cardReveal } from "../../animations/motionPresets"

// Section container
<motion.section {...sectionReveal(20)}>

// Staggered card
<motion.div {...cardReveal(index)}>
```

---

## Animation Philosophy

**Movement is celestial.**

Every animation should resemble a natural phenomenon:

* Stars twinkling (slow, irregular, organic)
* Nebulae drifting (imperceptibly slow, continuous)
* Objects entering a gravitational field (deceleration, no bounce)

---

## Approved Patterns

| Pattern | Use case |
|---|---|
| Fade + translateY | Section reveals, card entrances |
| Fade only | Overlays, subtle elements |
| Stagger children | Lists, card grids |
| CSS `transition` on hover | Cards, buttons (not framer-motion) |
| CSS `animation` keyframes | Nebula drift (pure CSS, zero JS) |
| Canvas rAF loop | Stars, dust, constellations (single shared loop) |

---

## Forbidden Patterns

| Pattern | Why |
|---|---|
| `spring` with bounce | Feels physical, gamey — wrong register for space |
| `scale` on entrance | Creates pop-in — too flashy |
| `rotate` on entrance | Disorienting |
| Simultaneous animations | Creates visual noise |
| Short durations (< 0.6s) | Too snappy — loses the cinematic quality |
| `cubic-bezier` values that aren't `[0.22, 1, 0.36, 1]` | Inconsistent feel |
| Looping attention-grabbing animations on UI elements | Competes with the universe |
| Multiple rAF loops | Performance and synchronization issues |

---

## Universe Animation System

The universe background has its own animation layer, separate from component animations.

### Stars Canvas (single rAF loop)

Located in `src/components/Universe/Stars.jsx`.

Four rendering layers in a single `requestAnimationFrame` loop:

1. **Dust** (120 particles) — parallax `x: 0.012, y: 0.008`
2. **Tiny stars** (280) — parallax `x: 0.06, y: 0.05`
3. **Medium stars** (65) — parallax `x: 0.25, y: 0.22`
4. **Bright stars** (16) — parallax `x: 0.58, y: 0.50`
5. **Constellation lines** — time-based alpha with breathe sine
6. **Vignette** — drawn last, cached gradient

**Never add a second rAF loop.** Always add to the existing loop.

### Nebula (pure CSS)

Located in `src/components/Universe/Nebula.jsx` + `Nebula.module.css`.

Five orbs with individual keyframes (`driftOne`–`driftFive`):

* Duration: 26–40s
* Opacity: 0.07–0.12
* Blur: 90px
* Movement: unique direction per orb, no two synchronized

**Zero JavaScript.** This is GPU-composited CSS only.

Do not add a JavaScript animation loop to Nebula.

---

## Scroll Animation

Lenis smooth scroll is configured in `src/main.jsx`:

```js
{
  duration: 2.2,
  easing: (t) => 1 - Math.pow(1 - t, 3),  // easeOutCubic
  orientation: "vertical",
  smoothWheel: true,
  wheelMultiplier: 0.8,
  smoothTouch: true,
  touchMultiplier: 1.5,
}
```

Do not modify these values without understanding the cinematic scroll feel they produce.

`html { scroll-behavior: auto }` must remain in `odisseia.css` to prevent native scroll from conflicting with Lenis.

---

## Reduced Motion

Always respect `prefers-reduced-motion`.

When adding new animations, include:

```css
@media (prefers-reduced-motion: reduce) {
  /* Disable or reduce animation */
}
```

Framer-motion respects this automatically if you use `AnimatePresence` correctly.
