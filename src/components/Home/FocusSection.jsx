import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { usePomodoro } from "../../hooks/usePomodoro.js"
import { sectionReveal } from "../../animations/motionPresets.js"
import styles from "./FocusSection.module.css"

export default function FocusSection() {
  const { minutes, running, formatTime, setDuration, start, pause, reset, isComplete } = usePomodoro()

  return (
    <section id="focus" className={styles.section}>
      <motion.div className={styles.content} {...sectionReveal(22)}>
        <p className={styles.eyebrow}>Foco</p>

        <p className={`${styles.timer}${running ? ` ${styles.running}` : ""}`}>{formatTime()}</p>

        <div className={styles.duration}>
          <button
            className={styles.durationBtn}
            onClick={() => setDuration(minutes - 5)}
            aria-label="Reduzir"
          >−</button>
          <span className={styles.durationLabel}>{minutes} min</span>
          <button
            className={styles.durationBtn}
            onClick={() => setDuration(minutes + 5)}
            aria-label="Aumentar"
          >+</button>
        </div>

        <div className={styles.controls}>
          {!running && !isComplete && (
            <button className={styles.btn} onClick={start}>Iniciar</button>
          )}
          {running && (
            <button className={styles.btn} onClick={pause}>Pausar</button>
          )}
          {isComplete && (
            <p className={styles.complete}>Sessão concluída.</p>
          )}
          <button className={`${styles.btn} ${styles.btnGhost}`} onClick={reset}>
            Reiniciar
          </button>
        </div>

        <Link to="/pomodoro" className={styles.expand}>↗ Abrir em tela cheia</Link>
      </motion.div>
    </section>
  )
}
