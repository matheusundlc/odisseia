import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { useAgenda } from "../hooks/useAgenda.js"
import { pageEntrance } from "../animations/motionPresets.js"
import styles from "./Agenda.module.css"

export default function Agenda() {
  const { agenda, addSubject, removeSubject, todayIndex } = useAgenda()
  const [activeDay, setActiveDay] = useState(null)
  const [inputValue, setInputValue] = useState("")
  const inputRef = useRef(null)

  function openInput(dayIndex) {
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

  return (
    <motion.div className={`page ${styles.container}`} {...pageEntrance}>
      <header>
        <h2 className={styles.title}>Jornada</h2>
        <p className={styles.subtitle}>Sua semana de estudos</p>
      </header>

      <div className={styles.grid}>
        {agenda.map((day, dayIndex) => (
          <div
            key={day.day}
            className={`${styles.dayCard}${dayIndex === todayIndex ? ` ${styles.today}` : ""}`}
          >
            <p className={styles.dayName}>{day.day}</p>

            <ul className={styles.subjectList}>
              {day.subjects.map((subject, si) => (
                <li key={si} className={styles.subjectItem}>
                  <span>{subject}</span>
                  <button
                    className={styles.removeBtn}
                    onClick={() => removeSubject(dayIndex, si)}
                    aria-label="Remover"
                  >×</button>
                </li>
              ))}
              {day.subjects.length === 0 && (
                <li className={styles.emptySlot}>—</li>
              )}
            </ul>

            {activeDay === dayIndex ? (
              <input
                ref={inputRef}
                className={styles.addInput}
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => handleKeyDown(e, dayIndex)}
                onBlur={() => confirm(dayIndex)}
                placeholder="Matéria..."
              />
            ) : (
              <button
                className={styles.addBtn}
                onClick={() => openInput(dayIndex)}
              >
                + Adicionar
              </button>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  )
}
