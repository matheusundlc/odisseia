import { useState } from "react"
import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"
import { useTasks, isToday } from "../../useTasks.js"
import { useAuth } from "../../hooks/useAuth.js"
import { sectionReveal } from "../../animations/motionPresets.js"
import styles from "./MissionSection.module.css"

export default function MissionSection() {
  const { tasks, addTask, toggleTask } = useTasks()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [text, setText] = useState("")

  const todayTasks = tasks.filter(t => isToday(t.createdAt))
  const pending = todayTasks.filter(t => !t.done)
  const done = todayTasks.filter(t => t.done)

  function handleSubmit(e) {
    e.preventDefault()
    if (!user) {
      navigate("/auth", { state: { from: { pathname: "/tasks" } } })
      return
    }
    addTask(text)
    setText("")
  }

  function handleToggle(id) {
    if (!user) {
      navigate("/auth", { state: { from: { pathname: "/tasks" } } })
      return
    }
    toggleTask(id)
  }

  return (
    <section id="mission" className={styles.section}>
      <motion.div className={styles.card} {...sectionReveal(28)}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Missão</p>
          <h2 className={styles.title}>Objetivos de hoje.</h2>
          {todayTasks.length > 0 && (
            <p className={styles.stats}>
              {done.length}/{todayTasks.length} concluídos
            </p>
          )}
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            className={styles.input}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Nova missão para hoje..."
          />
          <button className={styles.submit} type="submit" aria-label="Adicionar">+</button>
        </form>

        {todayTasks.length === 0 ? (
          <p className={styles.empty}>Nenhum objetivo definido. Adicione uma missão acima.</p>
        ) : (
          <ul className={styles.list}>
            {todayTasks.map(task => (
              <li
                key={task.id}
                className={`${styles.item} ${task.done ? styles.done : ""}`}
                onClick={() => handleToggle(task.id)}
              >
                <span className={styles.check}>{task.done ? "◆" : "◇"}</span>
                <span className={styles.text}>{task.text}</span>
              </li>
            ))}
          </ul>
        )}

        <Link to="/tasks" className={styles.expand}>↗ Ver todas as tarefas</Link>
      </motion.div>
    </section>
  )
}
