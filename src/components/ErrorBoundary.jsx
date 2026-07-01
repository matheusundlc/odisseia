import { Component } from "react"

// Rede de segurança para erros inesperados em qualquer parte da árvore de
// componentes — sem isso, um erro em runtime derruba o app inteiro para uma
// tela branca sem explicação nenhuma para quem está usando.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary] erro não tratado:", error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            padding: "2rem",
            textAlign: "center",
            fontFamily: "system-ui, sans-serif",
            color: "#f2e9dd",
            background: "#030405",
          }}
        >
          <p style={{ fontSize: "0.8rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "#e5bc87", margin: 0 }}>
            Odisseia
          </p>
          <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 500 }}>
            Algo deu errado.
          </h1>
          <p style={{ margin: 0, color: "#beb4a6", fontSize: "0.9rem", maxWidth: "420px" }}>
            Tente recarregar a página. Se o problema continuar, seus dados estão seguros —
            eles vivem no banco de dados, não no navegador.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: "0.5rem",
              padding: "0.7rem 1.6rem",
              border: "1px solid rgba(200, 155, 99, 0.24)",
              borderRadius: "12px",
              background: "rgba(200, 155, 99, 0.06)",
              color: "#e5bc87",
              fontSize: "0.8rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Recarregar
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
