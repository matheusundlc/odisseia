import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { usePomodoro } from "../hooks/usePomodoro.js"
import { useTasks } from "../useTasks.js"
import { useSessionLog } from "../hooks/useSessionLog.js"
import { useAudioPreference } from "../hooks/useAudioPreference.js"
import { playStartChime, playCompleteChime } from "../lib/audioEngine.js"
import { pageEntrance } from "../animations/motionPresets.js"
import styles from "./Pomodoro.module.css"

export default function Pomodoro() {
  const { minutes, running, formatTime, setDuration, start, pause, reset, isComplete, progress } = usePomodoro()
  const { tasks } = useTasks()
  const { logSession } = useSessionLog()
  const { enabled: audioEnabled } = useAudioPreference()

  const [subject, setSubject] = useState("")

  // Refs so the completion effect reads current values without stale closures
  const snapshotRef    = useRef(new Set())   // done task IDs at session start
  const wasRunningRef  = useRef(false)
  const subjectRef     = useRef(subject)
  const minutesRef     = useRef(minutes)
  const tasksRef       = useRef(tasks)

  subjectRef.current = subject
  minutesRef.current = minutes
  tasksRef.current   = tasks

  function handleStart() {
    snapshotRef.current = new Set(tasks.filter(t => t.done).map(t => t.id))
    if (audioEnabled) playStartChime()
    start()
  }

  // Detect natural timer completion (running flipped to false with isComplete=true)
  useEffect(() => {
    const justCompleted = wasRunningRef.current && !running && isComplete
    if (justCompleted) {
      if (audioEnabled) playCompleteChime()
      const tasksDone = tasksRef.current
        .filter(t => t.done && !snapshotRef.current.has(t.id))
        .map(t => t.id)
      logSession({
        duration:  minutesRef.current,
        subject:   subjectRef.current.trim() || null,
        taskIds:   tasksDone,
      })
      setSubject("")
    }
    wasRunningRef.current = running
  }, [running, isComplete, logSession])

  return (
    <motion.div {...pageEntrance} className={styles.container}>
      <div>
        <p className={styles.eyebrow}>Foco</p>
        <p className={styles.subtitle}>Sessões cronometradas</p>
      </div>

      <p className={`${styles.timer}${isComplete ? ` ${styles.complete}` : ""}`}>
        {formatTime()}
      </p>

      <div className={styles.progressTrack}>
        <div className={styles.progressBar} style={{ width: `${progress * 100}%` }} />
      </div>

      <div className={styles.duration}>
        <button
          className={styles.durationBtn}
          disabled={running}
          onClick={() => setDuration(minutes - 5)}
        >−</button>
        <span className={styles.durationLabel}>{minutes} min</span>
        <button
          className={styles.durationBtn}
          disabled={running}
          onClick={() => setDuration(minutes + 5)}
        >+</button>
      </div>

      {!running && !isComplete && (
        <input
          type="text"
          className={styles.subjectInput}
          placeholder="Para qual matéria? (opcional)"
          value={subject}
          onChange={e => setSubject(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleStart()}
        />
      )}

      <div className={styles.controls}>
        {isComplete ? (
          <p className={styles.complete}>Sessão concluída.</p>
        ) : !running ? (
          <button className={styles.btnPrimary} onClick={handleStart}>Iniciar</button>
        ) : (
          <button className={styles.btnSecondary} onClick={pause}>Pausar</button>
        )}
        <button className={styles.btnGhost} onClick={reset}>Reiniciar</button>
      </div>
    </motion.div>
  )
}
