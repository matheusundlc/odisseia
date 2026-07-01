# ODISSEIA Architecture

## Purpose

This document defines the project structure and technical rules.

Every AI assistant must respect this architecture.

Never reorganize folders unless explicitly requested.

---

## Root Structure

```
docs/               Documentation
docs/design/        Design reference library
public/             Static assets
src/                Application source code
```

---

## src/ Structure

```
src/
├── animations/         Shared framer-motion utilities
├── assets/             Images, icons, fonts, static resources
├── components/         Reusable UI components
├── hooks/              Custom React hooks (data, preferences, session)
├── lib/                Non-React singletons (audio engine, utilities)
├── locales/            Translations (i18n)
├── pages/              Application pages (if extracted from components)
├── styles/             Global styles
└── main.jsx            App entry point (Lenis, Router)
```

---

## animations/

The global animation system. All framer-motion timing lives here.

```
animations/
├── transitions.js      ease curve, duration scale, viewport config
├── variants.js         framer-motion variant objects (fadeUp, fadeIn, stagger)
└── motionPresets.js    ready-made motion prop spreads (sectionReveal, cardReveal, etc.)
```

**Rule:** Never write inline `transition` values in components. Import from this system.

See `docs/design/MOTION_GUIDELINES.md` for usage.

---

## components/

```
components/
├── Universe/
│   ├── UniverseBackground.jsx    App-level universe container (renders once at root)
│   ├── Stars.jsx                 Canvas-based procedural starfield (single rAF loop)
│   ├── Stars.module.css          position: fixed, full viewport
│   ├── Nebula.jsx                10-orb CSS/SVG ambient light layer, bronze family only
│   ├── Nebula.module.css         Individual drift keyframes per orb
│   ├── Grain.jsx                 Static SVG-turbulence photographic grain (zero JS, paints once)
│   ├── Grain.module.css          Fixed full-viewport overlay, opacity 0.035
│   └── ShootingStar.jsx          Rare CSS-animated shooting star (future use)
│
├── Home/
│   ├── Hero.jsx                  Homepage hero section
│   ├── Hero.module.css
│   ├── JourneySection.jsx        "Your Study Journey" section
│   ├── JourneySection.module.css
│   ├── FocusSection.jsx          Focus/Pomodoro intro section
│   └── FocusSection.module.css
│
├── Mission/
│   ├── MissionSection.jsx        Mission intro section
│   └── MissionSection.module.css
│
├── MissionControl/
│   ├── Dashboard.jsx             Main dashboard (route: /dashboard)
│   └── Dashboard.module.css
│
├── Navigation/
│   ├── QuickNavigation.jsx       Homepage floating nav toggle
│   └── QuickNavigation.module.css
│
├── Layout/
│   └── Layout.jsx                Inner pages layout wrapper (Sidebar + Outlet)
│
└── AudioToggle.jsx               Fixed ambient-audio toggle button (beside LanguageSwitcher)
    AudioToggle.module.css
```

---

## lib/

Non-React singletons. No hooks, no JSX.

```
lib/
├── audioEngine.js    Web Audio API singleton — all sounds synthesized, no external files
└── lenis.js          Lenis smooth-scroll instance
```

**Rule:** `lib/` files must not import React. They are plain JS modules consumed by hooks or components.

---

## styles/

```
styles/
├── odisseia.css    CSS variables (:root tokens), body background, base resets
└── background.css  Stub — stale overlay removed; file kept as documentation note
```

**Rule:** Global variables belong in `odisseia.css`. Component-specific styles belong in `ComponentName.module.css`.

---

## locales/

```
locales/
├── en.json         English strings
└── pt-BR.json      Brazilian Portuguese strings
```

Used via `react-i18next` and `useTranslation()` hook.

---

## Routing (App.jsx)

```jsx
<>
  <UniverseBackground />     {/* Renders once, outside all routes */}
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route element={<Layout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/agenda" element={<Agenda />} />
      <Route path="/pomodoro" element={<Pomodoro />} />
      <Route path="/tasks" element={<Tasks />} />
    </Route>
  </Routes>
</>
```

**Critical rule:** `UniverseBackground` is always outside the Route tree. It must never be inside a page component.

---

## Universe Architecture

The procedural universe is the application's defining visual feature.

It operates independently of routing and page state.

**Rendering principle:** One component, one canvas, one rAF loop.

```
UniverseBackground
├── Stars (canvas, position: fixed)     ← single rAF: dust, tiny, medium, bright, constellations, vignette
└── Nebula (CSS, position: fixed)       ← pure CSS keyframe animation, zero JS
```

**Adding to the universe:**

* New canvas elements: add to the existing rAF loop in `Stars.jsx`
* New CSS layers: add new components to `UniverseBackground.jsx` following the layer comment system
* Never create a second canvas or a second rAF loop

---

## Component Rules

* Components must be small and single-responsibility
* If a component exceeds ~150 lines, consider splitting it
* Never duplicate components
* Never duplicate CSS

---

## Styling Rules

* Global styles belong in `styles/`
* Component styles belong in `ComponentName.module.css` co-located with the component
* All visual tokens are CSS variables from `odisseia.css` — never hardcode hex values in component CSS

---

## Logic Rules

* Avoid placing business logic inside UI components
* Keep presentation and data logic separated
* Side effects belong in `useEffect`, not in render

---

## File Naming

* PascalCase for components: `UniverseBackground.jsx`, `Dashboard.jsx`
* camelCase for utilities: `motionPresets.js`, `transitions.js`
* Kebab-case for CSS modules: `Stars.module.css`
* UPPER_SNAKE for docs: `START_HERE.md`, `DESIGN_SYSTEM.md`

---

## Performance

* One rAF loop for the entire universe canvas
* Nebula is pure CSS (GPU-composited, zero JS overhead)
* Vignette gradient cached per resize — not redrawn every frame
* `viewport: { once: true }` on all scroll animations — triggers only once

---

## Future Growth

The architecture should remain easy to understand for any new contributor.

Every new folder must have a clear purpose.

Never create folders "just in case."

Simplicity is a feature.
