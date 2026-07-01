import styles from "./Nebula.module.css"

// Pure CSS nebula — zero JS, zero per-frame cost.
// 10 orbs in 3 structural tiers, all within the bronze/copper/amber/gold family.
// Tier 1 (structural): large warm haze, barely perceptible, sets color mood.
// Tier 2 (clouds): main visible nebulae, elliptical, dual-gradient for density variation.
// Tier 3 (hot spots): small bright detail suggesting stellar activity.
export default function Nebula({ className = "" }) {
  return (
    <div className={`${styles.aurora} ${className}`.trim()} aria-hidden="true">
      {/* Tier 1 — structural warm haze */}
      <div className={styles.orbSix} />
      <div className={styles.orbSeven} />

      {/* Tier 2 — emission clouds */}
      <div className={styles.orbOne} />
      <div className={styles.orbTwo} />
      <div className={styles.orbThree} />
      <div className={styles.orbFour} />
      <div className={styles.orbFive} />

      {/* Tier 3 — hot spots */}
      <div className={styles.orbEight} />
      <div className={styles.orbNine} />
      <div className={styles.orbTen} />
    </div>
  )
}
