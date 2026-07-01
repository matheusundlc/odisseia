// ODISSEIA — composable motion prop presets
// Spread these directly onto <motion.*> elements.
// Example: <motion.div {...sectionReveal(20)}>

import { ease, duration, viewport } from "./transitions.js"

// For sections that animate in on scroll
export const sectionReveal = (y = 28, dur = duration.base) => ({
  initial: { opacity: 0, y },
  whileInView: { opacity: 1, y: 0 },
  viewport,
  transition: { duration: dur, ease },
})

// For elements that animate on mount (Hero, above the fold)
export const heroEntrance = (y = 20, delay = 0, dur = duration.slow) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: dur, delay, ease },
})

// For staggered cards revealed on scroll
export const cardReveal = (index = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: duration.fast, delay: index * 0.14, ease },
})

// For inner page wrappers (Dashboard, Agenda, Pomodoro, Tasks)
// Explicit 0.8s — inner pages should appear promptly, not inherit the slower scroll durations
export const pageEntrance = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease },
}

// For AnimatePresence overlay panels (nav menus, drawers)
export const overlayPanel = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 10 },
  transition: { duration: 0.6, ease },
}
