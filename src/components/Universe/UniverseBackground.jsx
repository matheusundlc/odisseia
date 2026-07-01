import Stars from "./Stars.jsx"
import Nebula from "./Nebula.jsx"
import Grain from "./Grain.jsx"
import ShootingStar from "./ShootingStar.jsx"
import styles from "./UniverseBackground.module.css"

// The single persistent universe — rendered once at App root, survives all page changes.
//
// Layer order (back to front):
//   Layer 0 — Stars canvas : dust (220) + type A/B/C/D + diffraction spikes
//                            on C/D + constellation lines + radial vignette
//                            — single rAF loop, also writes --ux/--uy for
//                            other layers to read
//   Layer 1 — Nebula       : 10 CSS-only drift orbs (bronze/copper/amber/gold
//                            family), organic edges via SVG turbulence,
//                            zero JS animation — reads --ux/--uy for parallax
//   Layer 2 — Grain        : static photographic noise (SVG turbulence,
//                            zero JS, never repaints after first paint)
//   Layer 3 — ShootingStar : rare CSS transient streak
//   Layer 4 — (future) Parallax dust clouds / large-scale structure
//   Layer 5 — (future) Planets / slow-moving celestial bodies
//   Layer 6 — (future) Interface-adjacent effects (aurora, horizon glow)
//
// Add future celestial elements here, never inside individual page components.
// Never create a second canvas or a second rAF loop — Grain and Nebula both
// piggyback on the existing Stars.jsx loop via CSS custom properties instead
// of running their own.

export default function UniverseBackground() {
  return (
    <div className={styles.universe} aria-hidden="true">
      <Stars />
      <Nebula />
      <Grain />
      <ShootingStar />
    </div>
  )
}
