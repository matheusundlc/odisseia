import { Outlet, Link } from "react-router-dom"
import LanguageSwitcher from "../LanguageSwitcher.jsx"
import ProtectedRoute from "./ProtectedRoute.jsx"
import { useAuth } from "../../hooks/useAuth.js"
import styles from "./LayoutPage.module.css"

export default function LayoutPage() {
  const { signOut } = useAuth()

  return (
    <ProtectedRoute>
      <div className={styles.wrapper}>
        <Link to="/" className={styles.back}>← Início</Link>
        <LanguageSwitcher />
        <button type="button" className={styles.signOut} onClick={signOut}>
          Sair
        </button>
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </ProtectedRoute>
  )
}
