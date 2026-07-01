import styles from "./Grain.module.css"

// Static photographic grain — the one thing that separates a rendered
// starfield from something that reads as captured. feTurbulence is a
// generator primitive: it ignores any source content and produces noise
// directly, so an empty div with this filter is enough — no canvas,
// no per-frame JS, nothing to add to the Stars.jsx rAF loop.
//
// Sits above Stars/Nebula but is still painted before all page content
// (UniverseBackground mounts once at the App root, ahead of <Routes>),
// so it textures the universe window without touching the interface.
export default function Grain() {
  return (
    <div className={styles.grain} aria-hidden="true">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="grainNoise">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          </filter>
        </defs>
      </svg>
    </div>
  )
}
