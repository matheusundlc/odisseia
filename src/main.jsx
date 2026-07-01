import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import Lenis from "lenis"
import { setLenis } from "./lib/lenis.js"
import ErrorBoundary from "./components/ErrorBoundary.jsx"
import "./i18n"
import "./index.css"
import App from "./App.jsx"

// Lenis smooth scroll — drift lento e contínuo, como flutuar no espaço profundo
const lenis = new Lenis({
  // Duração reduzida = inércia presente mas não pesada; para mais cedo sem perder o glide
  duration: 1.8,
  // easeOutCubic: desaceleração suave e previsível, sem o "snap" da exponencial
  easing: (t) => 1 - Math.pow(1 - t, 3),
  orientation: "vertical",
  smoothWheel: true,
  // Levemente mais rápido = cada giro cobre mais distância, sensação mais leve
  wheelMultiplier: 0.9,
  // Touch habilitado para consistência entre dispositivos
  smoothTouch: true,
  touchMultiplier: 1.5,
})

function raf(time) {
  lenis.raf(time)
  requestAnimationFrame(raf)
}

requestAnimationFrame(raf)

// Expõe a instância para componentes que precisam de scroll programático
setLenis(lenis)

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
