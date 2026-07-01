import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { overlayPanel } from "../../animations/motionPresets.js"
import { scrollTo } from "../../lib/lenis.js"
import styles from "./QuickNavigation.module.css"

const getLinks = (t) => [
  { id: "universe",       label: t('quickNav.universe'),      route: null },
  { id: "journey",        label: t('quickNav.journey'),       route: "/agenda" },
  { id: "mission",        label: t('quickNav.mission'),       route: "/tasks" },
  { id: "focus",          label: t('quickNav.focus'),         route: "/pomodoro" },
  { id: "mission-control", label: t('quickNav.missionControl'), route: "/dashboard" },
]

function scrollToSection(id) {
  const element = document.getElementById(id)
  if (element) scrollTo(element)
}

export default function QuickNavigation() {
  const [open, setOpen] = useState(false)
  const { t, i18n } = useTranslation()

  function toggleLang() {
    const next = i18n.language === "en" ? "pt-BR" : "en"
    i18n.changeLanguage(next)
    localStorage.setItem("i18nextLng", next)
  }
  const links = getLinks(t)

  return (
    <div className={styles.wrapper}>
      <button className={styles.toggle} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span />
        <span />
      </button>

      <AnimatePresence>
        {open && (
          <motion.nav className={styles.panel} {...overlayPanel}>
            {links.map((link) => (
              <div key={link.id} className={styles.row}>
                <button
                  className={styles.link}
                  onClick={() => {
                    setOpen(false)
                    scrollToSection(link.id)
                  }}
                >
                  {link.label}
                </button>
                {link.route && (
                  <Link
                    to={link.route}
                    className={styles.expand}
                    onClick={() => setOpen(false)}
                    aria-label={`Abrir ${link.label} em tela cheia`}
                  >↗</Link>
                )}
              </div>
            ))}
            <div className={styles.langRow}>
              <button className={styles.langToggle} onClick={toggleLang}>
                {i18n.language === "en" ? "PT" : "EN"}
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  )
}
