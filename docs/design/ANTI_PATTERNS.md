# Anti-Patterns

Things that must never appear in ODISSEIA, with explanations.

---

## Visual Anti-Patterns

### ❌ Gradients as decoration

```css
/* Wrong */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

ODISSEIA has exactly one accent color: bronze `#C89B63`.

Gradients are reserved for opacity fades and the body background. Not for decoration.

---

### ❌ Neon colors

```css
/* Wrong */
color: #00ff88;
border-color: #7b2dff;
box-shadow: 0 0 20px rgba(0, 255, 136, 0.5);
```

Neon belongs to cyberpunk and gaming aesthetics. ODISSEIA is an observatory, not an arcade.

---

### ❌ Glow effects on UI elements

```css
/* Wrong */
text-shadow: 0 0 20px rgba(255, 255, 255, 0.8);
filter: drop-shadow(0 0 8px rgba(200, 155, 99, 0.9));
```

The stars already glow. The interface does not compete.

A faint bronze hover shadow at `rgba(200, 155, 99, 0.08)` is the maximum allowed warmth.

---

### ❌ White glass on dark backgrounds

```css
/* Wrong — creates fog over the universe */
background: rgba(255, 255, 255, 0.08);
backdrop-filter: blur(20px);
```

White glass against deep-space black creates a milky fog that obscures the star field.

Use dark glass instead:

```css
/* Correct */
background: rgba(3, 4, 5, 0.48);
```

---

### ❌ Backdrop-filter blur on section cards

```css
/* Wrong — blurs the live canvas behind it */
.card {
  backdrop-filter: blur(12px);
}
```

The animated star canvas renders behind the interface. Backdrop-filter on cards blurs the stars visible through the card — creating a frosted glass that competes with and obscures the universe.

Backdrop-filter is allowed only on the QuickNavigation toggle (small fixed element, functional justification).

---

### ❌ Multiple backgrounds or overlays

```css
/* Wrong */
body::before {
  content: "";
  background: rgba(255, 150, 90, 0.1);  /* ← orange tint over everything */
}
```

The universe canvas is the background. Any additional overlay layer fights it.

The body has one radial-gradient. Nothing renders above it except the canvas.

---

### ❌ Oversized, colorful buttons

```css
/* Wrong */
.button {
  background: linear-gradient(90deg, #764ba2, #667eea);
  border-radius: 50px;
  padding: 16px 40px;
  font-size: 1.2rem;
  font-weight: 700;
}
```

Buttons should be minimal, elegant, and understated.

---

### ❌ Visual clutter

Avoid:

* Multiple competing colors on the same surface
* Icons that are decorative rather than functional
* Badges, ribbons, or notification dots that are not actively informational
* Borders within borders
* Drop shadows on already-elevated elements

---

## Animation Anti-Patterns

### ❌ Bouncing

```js
// Wrong
transition: { type: "spring", stiffness: 400, damping: 10 }
```

Bounce animations feel playful and energetic. ODISSEIA should feel gravitational and calm.

---

### ❌ Short durations

```js
// Wrong — too snappy
transition: { duration: 0.2 }
```

Minimum duration: `0.6s`. Standard: `1.0s`. Entrance: `1.4s`.

Fast animations feel cheap. ODISSEIA has weight.

---

### ❌ Scale on entrance

```js
// Wrong
initial: { scale: 0.85, opacity: 0 }
```

Scaling creates a pop-in effect — too dramatic, too flashy.

Use `translateY` + `opacity`. Elements rise from slightly below, like emerging from depth.

---

### ❌ Multiple simultaneous animation loops

```js
// Wrong — three separate rAF loops
useEffect(() => { /* stars rAF */ }, [])
useEffect(() => { /* nebula rAF */ }, [])
useEffect(() => { /* dust rAF */ }, [])
```

All canvas animation shares a single rAF loop in `Stars.jsx`.

Nebula uses pure CSS — zero JavaScript animation.

Do not create new animation loops.

---

### ❌ Looping attention-seeking animations on UI elements

```css
/* Wrong */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
.indicator { animation: pulse 1.5s infinite; }
```

Looping animations on interface elements compete with the universe.

The universe provides the motion. The interface is still.

---

## Architecture Anti-Patterns

### ❌ Rendering the universe inside page components

```jsx
// Wrong
function Hero() {
  return (
    <section>
      <Stars />       {/* ← duplicate */}
      <Nebula />      {/* ← duplicate */}
      <h1>ODISSEIA</h1>
    </section>
  )
}
```

The universe renders once at App root via `UniverseBackground`.

Page components receive the universe as their environment — they do not create it.

---

### ❌ Using `position: absolute` on the star canvas

```css
/* Wrong — canvas is scoped to the section's height */
.starsCanvas {
  position: absolute;
}
```

The canvas must be `position: fixed`. Otherwise it disappears when the user scrolls past the section that renders it.

---

### ❌ Inline animation values

```jsx
// Wrong — inconsistent with the animation system
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, ease: "easeOut" }}
>
```

Import from `src/animations/`. Inline values fragment the timing feel across the application.

---

### ❌ Modifying unrelated code during a task

If a task asks to fix one component, fix only that component.

Do not refactor, rename, or clean up nearby code unless explicitly requested.

Untested changes in unrelated areas are how stable code breaks.

---

## Content Anti-Patterns

### ❌ Urgency language

```
// Wrong
⚡ Limited time! Start your mission NOW
🔥 Your streak is about to expire!
```

ODISSEIA does not pressure the user.

The tone is calm, deliberate, and confident.

---

### ❌ Gamification aesthetics

```
// Wrong
Achievement Unlocked! 🏆
Level 5 Scholar!
XP: +200
```

Study sessions are missions, not game levels.

Progress is distance traveled, not points accumulated.

The metaphor is exploration, not competition.

---

### ❌ Information overload

Every screen should contain only what the user needs right now.

No dashboard widgets for features that don't exist yet.

No placeholder content that creates visual noise.

Empty states should feel intentional — like quiet space, not an error.
