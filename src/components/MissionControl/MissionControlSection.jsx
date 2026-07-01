import { useMemo } from "react"
import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { useAgenda } from "../../hooks/useAgenda.js"
import { useTasks, isToday } from "../../useTasks.js"
import { usePomodoro } from "../../hooks/usePomodoro.js"
import { scrollTo } from "../../lib/lenis.js"
import { sectionReveal, cardReveal } from "../../animations/motionPresets.js"
import styles from "./MissionControlSection.module.css"

export default function MissionControlSection() {
  const { todaySubjects } = useAgenda()
  const { tasks } = useTasks()
  const { formatTime, running: focusRunning } = usePomodoro()

  const todayTasks = useMemo(() => tasks.filter(t => isToday(t.createdAt)), [tasks])
  const pending = useMemo(() => todayTasks.filter(t => !t.done), [todayTasks])
  const done = useMemo(() => todayTasks.filter(t => t.done), [todayTasks])

  const panels = [
    {
      id: "jornada",
      label: "Jornada",
      scrollTarget: "journey",
      route: "/agenda",
      content: todaySubjects.length > 0
        ? todaySubjects
        : null,
      empty: "Nenhuma matéria hoje.",
    },
    {
      id: "missao",
      label: "Missão",
      scrollTarget: "mission",
      route: "/tasks",
      content: null,
      tasks: pending.slice(0, 4),
      stats: `${done.length}/${todayTasks.length} concluídas`,
      empty: "Nenhuma missão para hoje.",
    },
    {
      id: "foco",
      label: "Foco",
      scrollTarget: "focus",
      route: "/pomodoro",
      content: null,
      isFocus: true,
    },
  ]

  return (
    <section id="mission-control" className={styles.section}>
      <motion.div className={styles.card} {...sectionReveal(28)}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Central de Controle</p>
          <h2 className={styles.title}>Visão geral da missão.</h2>
        </div>

        <div className={styles.grid}>
          {panels.map((panel, index) => (
            <motion.div
              key={panel.id}
              className={styles.panel}
              {...cardReveal(index)}
            >
              <div className={styles.panelHeader}>
                <p className={styles.panelLabel}>{panel.label}</p>
                <Link to={panel.route} className={styles.panelLink}>↗</Link>
              </div>

              {/* Jornada */}
              {panel.id === "jornada" && (
                panel.content ? (
                  <ul className={styles.panelList}>
                    {panel.content.map((s, i) => (
                      <li key={i} className={styles.panelItem}>◇ {s}</li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.panelEmpty}>{panel.empty}</p>
                )
              )}

              {/* Missão */}
              {panel.id === "missao" && (
                <>
                  {todayTasks.length > 0 && (
                    <p className={styles.panelStat}>{panel.stats}</p>
                  )}
                  {panel.tasks.length > 0 ? (
                    <ul className={styles.panelList}>
                      {panel.tasks.map(t => (
                        <li key={t.id} className={styles.panelItem}>◇ {t.text}</li>
                      ))}
                      {pending.length > 4 && (
                        <li className={styles.panelMore}>+ {pending.length - 4} mais</li>
                      )}
                    </ul>
                  ) : (
                    <p className={styles.panelEmpty}>{panel.empty}</p>
                  )}
                </>
              )}

              {/* Foco */}
              {panel.id === "foco" && (
                <div className={styles.focusPanel}>
                  <p className={`${styles.focusTimer}${focusRunning ? ` ${styles.focusTimerRunning}` : ""}`}>
                    {formatTime()}
                  </p>
                  <p className={styles.focusHint}>
                    {focusRunning ? "Sessão em andamento." : "Inicie uma sessão de foco."}
                  </p>
                  <button
                    className={styles.focusBtn}
                    onClick={() => scrollTo(document.getElementById("focus"))}
                  >
                    Ir para Foco
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <Link to="/dashboard" className={styles.cta}>
          Acessar Central de Controle →
        </Link>
      </motion.div>
    </section>
  )
}
