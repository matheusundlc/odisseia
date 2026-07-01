import { Link } from "react-router-dom"
import styles from "./Footer.module.css"

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <span className={styles.brand}>Odisseia</span>
      <span className={styles.dot}>·</span>
      <Link to="/privacidade" className={styles.link}>Privacidade</Link>
      <span className={styles.dot}>·</span>
      <Link to="/termos" className={styles.link}>Termos</Link>
    </footer>
  )
}
