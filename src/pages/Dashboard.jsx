import { useMemo } from "react"
import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { useTasks, isToday } from "../useTasks.js"
import { useAgenda } from "../hooks/useAgenda.js"
import { usePomodoro } from "../hooks/usePomodoro.js"
import { useSessionLog } from "../hooks/useSessionLog.js"
import { pageEntrance } from "../animations/motionPresets.js"
import styles from "./Dashboard.module.css"

export default function Dashboard() {
  const { tasks } = useTasks()
  const { todaySubjects, agenda, todayIndex } = useAgenda()
  const { formatTime, running } = usePomodoro()
  const { sessions, todaySessions, totalMinutesToday, tasksDoneInSessions } = useSessionLog()

  const recentSessions = useMemo(() => sessions.slice(0, 6), [sessions])

  function sessionWhen(completedAt) {
    const d = new Date(completedAt)
    const now = new Date()
    if (d.toDateString() === now.toDateString()) return "hoje"
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    if (d.toDateString() === yesterday.toDateString()) return "ontem"
    const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24))
    return `${diff}d atrás`
  }

  const todayTasks = useMemo(() => tasks.filter(t => isToday(t.createdAt)), [tasks])
  const pending = useMemo(() => todayTasks.filter(t => !t.done), [todayTasks])
  const done = useMemo(() => todayTasks.filter(t => t.done), [todayTasks])

  const panels = [
    {
      id: "jornada",
      label: "Jornada",
      route: "/agenda",
      stat: `${todaySubjects.length} matérias hoje`,
      items: todaySubjects.slice(0, 4),
      empty: "Nenhuma matéria configurada.",
      more: todaySubjects.length > 4 ? `+ ${todaySubjects.length - 4} mais` : null,
    },
    {
      id: "missao",
      label: "Missão",
      route: "/tasks",
      stat: todayTasks.length > 0 ? `${done.length}/${todayTasks.length} concluídas` : "Nenhuma tarefa hoje",
      items: pending.slice(0, 4).map(t => t.text),
      empty: "Sem missões pendentes.",
      more: pending.length > 4 ? `+ ${pending.length - 4} mais` : null,
    },
    {
      id: "foco",
      label: "Foco",
      route: "/pomodoro",
      stat: todaySessions.length > 0
        ? `${todaySessions.length} ${todaySessions.length === 1 ? "sessão" : "sessões"} · ${totalMinutesToday}min focados`
        : running ? "Sessão em andamento" : "Timer pronto",
      items: [],
      empty: null,
      timer: formatTime(),
      note: tasksDoneInSessions.length > 0
        ? `${tasksDoneInSessions.length} task${tasksDoneInSessions.length !== 1 ? "s" : ""} concluída${tasksDoneInSessions.length !== 1 ? "s" : ""} em sessões`
        : null,
    },
  ]

  return (
    <motion.div {...pageEntrance} className={styles.container}>
      <header>
        <h2 className={styles.title}>Central de Controle</h2>
        <p className={styles.subtitle}>Visão geral da sua missão</p>
      </header>

      <div className={styles.panelsGrid}>
        {panels.map(panel => (
          <Link key={panel.id} to={panel.route} className={`card ${styles.panel}`}>
            <div className={styles.panelHeader}>
              <p className={styles.panelLabel}>{panel.label}</p>
              <span className={styles.panelLink} aria-hidden="true">↗</span>
            </div>

            <p className={styles.panelStat}>{panel.stat}</p>

            {panel.id === "foco" ? (
              <>
                <p className={`${styles.panelTimer}${running ? ` ${styles.running}` : ""}`}>
                  {panel.timer}
                </p>
                {panel.note && (
                  <p className={styles.panelNote}>{panel.note}</p>
                )}
              </>
            ) : panel.items.length > 0 ? (
              <ul className={styles.panelList}>
                {panel.items.map((item, i) => (
                  <li key={i} className={styles.panelItem}>◇ {item}</li>
                ))}
                {panel.more && (
                  <li className={styles.panelMore}>{panel.more}</li>
                )}
              </ul>
            ) : (
              <p className={styles.panelEmpty}>{panel.empty}</p>
            )}
          </Link>
        ))}
      </div>

      <div className={styles.bottomGrid}>
        <div className={`card ${styles.bottomCard}`}>
          <p className={styles.bottomLabel}>A Fazer Hoje</p>
          {pending.length === 0 ? (
            <p className="empty">Nenhuma tarefa pendente!</p>
          ) : (
            <ul className="task-list">
              {pending.map(task => (
                <li key={task.id} className="task-item">
                  <label><span>{task.text}</span></label>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`card ${styles.bottomCard}`}>
          <p className={styles.bottomLabel}>Agenda Semanal</p>
          <ul className={styles.agendaList}>
            {agenda.map((day, i) => (
              <li key={i} className={`${styles.agendaItem}${i === todayIndex ? ` ${styles.today}` : ""}`}>
                <span className={styles.agendaDay}>{day.day}</span>
                <span className={styles.agendaCount}>{day.subjects.length} matérias</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`card ${styles.bottomCard}`}>
          <p className={styles.bottomLabel}>Histórico de Foco</p>
          {recentSessions.length === 0 ? (
            <p className="empty">Nenhuma sessão concluída ainda.</p>
          ) : (
            <ul className={styles.sessionList}>
              {recentSessions.map(s => (
                <li key={s.id} className={styles.sessionItem}>
                  <span className={styles.sessionSubject}>{s.subject || "Foco"}</span>
                  <span className={styles.sessionMeta}>{s.duration}min · {sessionWhen(s.completedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </motion.div>
  )
}
