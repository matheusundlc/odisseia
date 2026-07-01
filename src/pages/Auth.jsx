import { useState } from "react"
import { motion } from "framer-motion"
import { Navigate, Link, useLocation } from "react-router-dom"
import { useAuth } from "../hooks/useAuth.js"
import { pageEntrance } from "../animations/motionPresets.js"
import styles from "./Auth.module.css"

export default function Auth() {
  const { user, loading, signIn, signUp } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState("signin") // "signin" | "signup"
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) {
    const from = location.state?.from?.pathname || "/dashboard"
    return <Navigate to={from} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)

    const action = mode === "signin" ? signIn : signUp
    const { error: authError } = await action(email, password)

    setSubmitting(false)

    if (authError) {
      setError(traduzErro(authError.message))
      return
    }

    if (mode === "signup") {
      setNotice("Conta criada! Verifique seu e-mail para confirmar antes de entrar.")
    }
  }

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>← Início</Link>

      <motion.div {...pageEntrance} className={styles.container}>
        <header>
          <p className={styles.eyebrow}>Odisseia</p>
          <h2 className={styles.title}>
            {mode === "signin" ? "Entrar" : "Criar conta"}
          </h2>
          <p className={styles.subtitle}>
            {mode === "signin"
              ? "Acesse sua jornada de estudos"
              : "Comece sua jornada de estudos"}
          </p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            type="email"
            className={styles.field}
            placeholder="E-mail"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <input
            type="password"
            className={styles.field}
            placeholder="Senha"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            minLength={6}
            required
          />

          {error && <p className={styles.error}>{error}</p>}
          {notice && <p className={styles.notice}>{notice}</p>}

          <button type="submit" className={styles.btnPrimary} disabled={submitting}>
            {submitting ? "Aguarde..." : mode === "signin" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <button
          type="button"
          className={styles.toggle}
          onClick={() => {
            setMode(m => m === "signin" ? "signup" : "signin")
            setError(null)
            setNotice(null)
          }}
        >
          {mode === "signin" ? "Não tem conta? Criar uma" : "Já tem conta? Entrar"}
        </button>
      </motion.div>
    </div>
  )
}

function traduzErro(message) {
  if (message.includes("Invalid login credentials")) return "E-mail ou senha incorretos."
  if (message.includes("User already registered")) return "Este e-mail já está cadastrado."
  if (message.includes("Password should be")) return "A senha precisa ter pelo menos 6 caracteres."
  return message
}
