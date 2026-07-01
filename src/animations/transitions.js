// ODISSEIA — shared timing values
// All animation durations and the easing curve live here.
// Import these instead of repeating magic numbers across components.

export const ease = [0.22, 1, 0.36, 1]

export const duration = {
  fast:     1.0,   // card stagger reveals
  base:     1.2,   // standard section reveals
  slow:     1.4,   // emphasis reveals
  entrance: 1.6,   // hero, first impressions
}

// Scroll-trigger fires at 20% visible — animation completes naturally as user arrives
export const viewport = { once: true, amount: 0.2 }
