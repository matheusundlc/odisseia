import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import styles from "./ShootingStar.module.css"

const ease = [0.22, 1, 0.36, 1]

export default function ShootingStar() {
  const [stars, setStars] = useState([])

  useEffect(() => {
    let timeoutId

    function schedule() {
      // One every 40–100 seconds — rare, not decorative
      const delay = Math.random() * 60000 + 40000
      timeoutId = setTimeout(() => {
        const id = Date.now()
        setStars(prev => [...prev, id])
        setTimeout(() => {
          setStars(prev => prev.filter(s => s !== id))
        }, 3500)
        schedule()
      }, delay)
    }

    schedule()
    return () => clearTimeout(timeoutId)
  }, [])

  return (
    <>
      {stars.map(id => <RareStar key={id} />)}
    </>
  )
}

function RareStar() {
  const startX = Math.random() * 75
  const startY = Math.random() * 55
  // Always travel upper-right to lower-left or upper-left to lower-right
  const dx = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 18 + 8)
  const dy = Math.random() * 12 + 6
  const angle = Math.atan2(dy, dx) * (180 / Math.PI)

  return (
    <motion.div
      className={styles.star}
      style={{ rotate: angle }}
      initial={{ opacity: 0, x: `${startX}vw`, y: `${startY}vh` }}
      animate={{ opacity: [0, 0.55, 0], x: `${startX + dx}vw`, y: `${startY + dy}vh` }}
      transition={{ duration: 2.8, ease }}
      aria-hidden="true"
    />
  )
}

