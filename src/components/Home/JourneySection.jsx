import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"
import { useAgenda } from "../../hooks/useAgenda.js"
import { useAuth } from "../../hooks/useAuth.js"
import { sectionReveal } from "../../animations/motionPresets.js"
import styles from "./JourneySection.module.css"

export default function JourneySection() {
  const { agenda, addSubject, removeSubject, todayIndex } = useAgenda()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeDay, setActiveDay] = useState(null)
  const [inputValue, setInputValue] = useState("")
  const inputRef = useRef(null)

  // Sem sessão: qualquer tentativa de edição leva para o login,
  // em vez de editar um estado que não vai ser salvo em lugar nenhum.
  function requireAuth() {
    navigate("/auth", { state: { from: { pathname: "/agenda" } } })
  }

  function openInput(dayIndex) {
    if (!user) { requireAuth(); return }
    setActiveDay(dayIndex)
    setInputValue("")
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function confirm(dayIndex) {
    addSubject(dayIndex, inputValue)
    setInputValue("")
    setActiveDay(null)
  }

  function handleKeyDown(e, dayIndex) {
    if (e.key === "Enter") confirm(dayIndex)
    if (e.key === "Escape") { setInputValue(""); setActiveDay(null) }
  }

  function handleRemove(dayIndex, subjectIndex) {
    if (!user) { requireAuth(); return }
    removeSubject(dayIndex, subjectIndex)
  }

  return (
    <section id="journey" className={styles.section}>
      <motion.div className={styles.card} {...sectionReveal(28)}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Jornada</p>
          <h2 className={styles.title}>A sua semana de estudos.</h2>
        </div>

        <div className={styles.grid}>
          {agenda.map((day, dayIndex) => (
            <div
              key={day.day}
              className={`${styles.day} ${dayIndex === todayIndex ? styles.today : ""}`}
            >
              <p className={styles.dayName}>{day.day}</p>

              <ul className={styles.subjects}>
                {day.subjects.map((subject, si) => (
                  <li key={si} className={styles.subject}>
                    <span>{subject}</span>
                    <button
                      className={styles.remove}
                      onClick={() => handleRemove(dayIndex, si)}
                      aria-label="Remover"
                      tabIndex={-1}
                    >×</button>
                  </li>
                ))}
                {day.subjects.length === 0 && (
                  <li className={styles.empty}>—</li>
                )}
              </ul>

              {activeDay === dayIndex ? (
                <input
                  ref={inputRef}
                  className={styles.input}
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  onKeyDown={e => handleKeyDown(e, dayIndex)}
                  onBlur={() => { confirm(dayIndex) }}
                  placeholder="Matéria..."
                />
              ) : (
                <button className={styles.add} onClick={() => openInput(dayIndex)}>
                  + Adicionar
                </button>
              )}
            </div>
          ))}
        </div>

        <Link to="/agenda" className={styles.expand}>↗ Ver agenda completa</Link>
      </motion.div>
    </section>
  )
}
