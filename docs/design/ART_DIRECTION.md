# Art Direction

The visual and atmospheric vision for ODISSEIA.

---

## The Core Image

Every screen of ODISSEIA should feel like this:

A human being sitting at a terminal inside a spacecraft.

Outside the observation window: infinite, silent, star-filled darkness.

Inside: precise, elegant instrumentation.

The window is the universe canvas.

The instrumentation is the interface.

---

## Visual References

These exist as inspiration only. Do not imitate them directly.

**Interstellar (2014)**
* The relationship between infinite darkness and a single point of light
* Instrumentation that feels functional, not decorative
* Silence as a design choice

**Dune (2021)**
* Cinematic scale and weight
* Every surface has texture and purpose
* Bronze and sand tones against darkness

**Modern observatories**
* Extreme precision
* Minimal ornamentation
* Purpose over decoration

**Apple Human Interface Guidelines**
* Typography that breathes
* Whitespace as design
* Functional elegance

**Luxury editorial design (Monocle, Wallpaper)**
* Restrained palettes
* Generous spacing
* Content over chrome

---

## The Universe Layer System

The procedural universe is rendered in `src/components/Universe/`.

It operates independently of the interface.

**Current layers (back to front):**

| Layer | Component | Nature |
|---|---|---|
| 0 | `Stars.jsx` canvas — dust | 120 sub-pixel particles, almost imperceptible depth |
| 1 | `Stars.jsx` canvas — tiny stars | 280 stars, barely visible |
| 2 | `Stars.jsx` canvas — medium stars | 65 stars, subtle parallax |
| 3 | `Stars.jsx` canvas — bright stars | 16 stars, visible parallax at scroll |
| 4 | `Stars.jsx` canvas — constellation lines | Thin lines between bright star pairs, time-based fade |
| 5 | `Stars.jsx` canvas — vignette | Observation-window darkening at edges |
| 6 | `Nebula.jsx` — orbs | 10 orbs in 3 tiers, bronze/copper/amber/gold family only, organic turbulence-distorted edges on the 5 visible clouds |
| 7 | `Grain.jsx` — static noise | Full-viewport SVG turbulence grain, opacity 0.035, painted once, zero per-frame cost |

**Reserved layers for future development:**

| Layer | Description |
|---|---|
| Planets | Slow-moving celestial bodies at extreme depth |
| Shooting stars | Rare, momentary streaks |
| Parallax dust clouds | Large-scale structure, very low opacity |
| Gravitational lens effects | Near massive objects (mission critical events) |

---

## Density and Volume

The universe should feel **dense but not busy**.

The galactic density algorithm generates 3 cluster nodes across the viewport.

Stars concentrate around these nodes, leaving natural voids between them.

This creates the impression of a section of the Milky Way — structured, not random.

**Alpha ranges by layer:**

| Layer | Alpha range | Feeling |
|---|---|---|
| Dust | 0.02–0.06 | Barely there |
| Tiny | 0.03–0.16 | Barely visible |
| Medium | 0.10–0.30 | Present, not dominant |
| Bright | 0.32–0.70 | Visible, with twinkle |

---

## Parallax Depth

Parallax multipliers create the feeling of infinite depth as the user scrolls.

| Layer | X multiplier | Y multiplier |
|---|---|---|
| Dust | 0.012 | 0.008 |
| Tiny | 0.06 | 0.05 |
| Medium | 0.25 | 0.22 |
| Bright | 0.58 | 0.50 |

Dust barely moves. Bright stars arc visibly. This is the depth gradient.

---

## Scroll as Spatial Journey

Scrolling in ODISSEIA is not navigation.

It is travel.

**The metaphor:**

The user is accelerating through space.

Sections are destinations, not pages.

The transition between sections should feel continuous — like emerging from hyperspace into a new region.

**Implementation:**

* Lenis smooth scroll with easeOutCubic at 2.2s duration — gravitational deceleration
* Section reveals use `fadeUp` with `viewport: { once: true, amount: 0.3 }` — elements only appear once, like passing through them
* Section minimum height: `100vh` — each destination fills the viewport completely

---

## The Observation Window Effect

The radial vignette on the canvas darkens the edges of the viewport up to 60% opacity.

This creates the feeling that the user is looking through a window — not at a flat screen.

The universe is seen through a frame.

The interface exists inside that frame.

---

## Color as Atmosphere

The palette is deliberately monochromatic-cold with a single warm accent.

**Cold space** — `#030405` through `#0d1116` — creates the void.

**Warm precision** — `#C89B63` bronze — creates the sense of technology and craftsmanship within it.

**Warm cream text** — `#F2E9DD` — the human element against the infinite.

The bronze appears only on elements that deserve attention: eyebrows, stat values, interactive accents.

It never appears decoratively.

---

## The Glass Cards

Cards are dark glass against dark space.

**Why dark, not light?**

White glass (`rgba(255,255,255,0.04)`) creates fog in front of the universe.

Dark glass (`rgba(3,4,5,0.48)`) absorbs the universe behind it — the card exists within space, not above it.

Cards should look like the interior surfaces of the spacecraft — not like UI elements floating on a wallpaper.

---

## What ODISSEIA Is Not

These help define the aesthetic by negative space:

* Not a dashboard application (the universe is not a background image)
* Not a productivity tool (this is about immersion, not efficiency)
* Not a space game (the aesthetic is observatory, not cockpit)
* Not a sci-fi film UI (those are designed for drama — this is designed for calm)
* Not Apple.app (similar precision, completely different emotional register)
