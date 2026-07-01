# Design Principles

These are the decision-making rules for ODISSEIA.

When you face a design choice, these principles resolve it.

---

## The One Principle

**ODISSEIA is designed to immerse, not to impress.**

Every design decision that makes the interface MORE noticeable is wrong.

Every design decision that makes the universe MORE present is right.

---

## Six Governing Principles

### 1. The Interface Disappears

The user should not notice the interface.

They should notice the space around them.

When in doubt, reduce. Simplify. Remove.

### 2. Silence Is the Default

Empty space is not wasted space.

White space (in this case, deep-space-black space) is what makes the stars visible.

Do not fill emptiness.

### 3. Restraint Over Expression

One accent color. Two typefaces. No gradients.

Every element that does not serve a functional or atmospheric purpose must be removed.

### 4. Movement Is Celestial

Animations must resemble natural phenomena — star twinkle, nebula drift, gravitational arc.

Never bouncing. Never shaking. Never pulsing in ways that demand attention.

### 5. Everything Has Weight

Every addition must justify its presence.

Before adding any element, ask:

* Does this help the user complete their mission?
* Or does this help the universe feel more real?

If neither, do not add it.

### 6. Warmth Through Restraint

The bronze accent (`#C89B63`) is the only warmth in the palette.

It exists to create a sense of precision and luxury against the cold deep space.

Use it for emphasis — eyebrows, stat values, accents — never for decoration.

---

## Decision Framework

When making a design decision, ask in order:

**1. Does this contradict the project philosophy?**

If yes, stop. Do not implement it.

**2. Does this add visual complexity?**

If yes, justify it. Every added element should earn its place.

**3. Does this distract from the universe?**

If yes, reduce it, simplify it, or remove it.

**4. Has this been approved?**

If the change is cosmetic and was not requested, do not make it.

---

## Emotional Targets

The user must feel, in this order:

1. **Calm** — the universe is quiet and vast
2. **Purposeful** — they have a mission
3. **Focused** — there is nothing competing for their attention
4. **Immersed** — the interface has disappeared

They must never feel:
- Anxious
- Distracted
- Overwhelmed
- Rushed
- Entertained (this is not entertainment)

---

## What Never Changes

These decisions are permanent unless the product owner explicitly changes them:

* The universe renders on every screen, forever
* The color palette remains restrained — no new accent colors without explicit approval
* Animations remain subtle — no bouncing, no neon glow, no gaming-style effects
* Cards remain dark glass — white glass against dark space creates visual fog
* Backdrop-filter blur is avoided on section cards — it conflicts with the animated canvas behind

---

## Relationship to the Design System

These principles are the WHY.

`DESIGN_SYSTEM.md` is the HOW.

When the HOW doesn't cover your case, return to the WHY and derive the answer.
