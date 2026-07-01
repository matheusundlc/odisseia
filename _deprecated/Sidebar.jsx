import { NavLink } from "react-router-dom"
import { useTranslation } from "react-i18next"
import styles from "./Sidebar.module.css"

const getLinks = (t) => [
  { to: "/dashboard", label: t('navigation.dashboard'), end: true },
  { to: "/agenda", label: t('navigation.agenda') },
  { to: "/pomodoro", label: t('navigation.pomodoro') },
  { to: "/tasks", label: t('navigation.tasks') },
]

export default function Sidebar() {
  const { t } = useTranslation()
  const links = getLinks(t)

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>◆</span>
        <h1>{t('navigation.brand')}</h1>
      </div>

      <nav className={styles.nav}>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
