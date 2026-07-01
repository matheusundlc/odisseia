import { motion } from "framer-motion"
import { useTranslation } from "react-i18next"
import { heroEntrance } from "../../animations/motionPresets.js"
import styles from "./Hero.module.css"

export default function Hero() {
  const { t } = useTranslation()

  return (
    <section id="universe" className={styles.hero}>
      <div className={styles.content}>
        <motion.p
          className={styles.eyebrow}
          {...heroEntrance(18, 0, 1.2)}
        >
          {t('hero.odisseia')}
        </motion.p>

        <motion.h1
          className={styles.title}
          {...heroEntrance(24, 0.15, 1.4)}
        >
          {t('hero.title')}
        </motion.h1>

        <motion.p
          className={styles.subtitle}
          {...heroEntrance(22, 0.3, 1.3)}
        >
          {t('hero.subtitle')}
        </motion.p>
      </div>

      <motion.p
        className={styles.scrollHint}
        {...heroEntrance(12, 0.45, 1.2)}
      >
        {t('hero.scrollHint')}
      </motion.p>
    </section>
  )
}
