import { useState } from "react"
import { motion } from "framer-motion"
import { useTasks } from "../useTasks.js"
import { useAudioPreference } from "../hooks/useAudioPreference.js"
import { playTaskTick } from "../lib/audioEngine.js"
import { pageEntrance } from "../animations/motionPresets.js"
import styles from "./Tasks.module.css"

export default function Tasks() {
  const { tasks, pending, completed, addTask, toggleTask, removeTask } = useTasks()
  const { enabled: audioEnabled } = useAudioPreference()
  const [text, setText] = useState("")

  function handleSubmit(e) {
    e.preventDefault()
    addTask(text)
    setText("")
  }

  return (
    <motion.div className={`page ${styles.container}`} {...pageEntrance}>
      <header>
        <h2 className={styles.title}>Missão</h2>
        <p className={styles.subtitle}>Todas as suas tarefas</p>
      </header>

      <form className="add-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nova missão..."
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <button type="submit">Adicionar</button>
      </form>

      <div className={styles.statsRow}>
        <div className={`card ${styles.statCard}`}>
          <span className={styles.statNumber}>{pending.length}</span>
          <span className={styles.statLabel}>Pendentes</span>
        </div>
        <div className={`card ${styles.statCard}`}>
          <span className={styles.statNumber}>{completed.length}</span>
          <span className={styles.statLabel}>Concluídas</span>
        </div>
        <div className={`card ${styles.statCard}`}>
          <span className={styles.statNumber}>{tasks.length}</span>
          <span className={styles.statLabel}>Total</span>
        </div>
      </div>

      <div className="card">
        <h3 className={styles.allTasksTitle}>Todas as tarefas</h3>
        {tasks.length === 0 ? (
          <p className="empty">Nenhuma tarefa ainda. Adicione uma acima para começar.</p>
        ) : (
          <ul className="task-list">
            {tasks.map(task => (
              <li key={task.id} className={`task-item ${task.done ? "done" : ""}`}>
                <label>
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => {
                      if (audioEnabled && !task.done) playTaskTick()
                      toggleTask(task.id)
                    }}
                  />
                  <span>{task.text}</span>
                </label>
                <button className="btn-remove" onClick={() => removeTask(task.id)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.div>
  )
}
