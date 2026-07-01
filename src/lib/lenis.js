// Exporta a instância do Lenis para uso fora do React.
// Inicializada em main.jsx via setLenis().

let _lenis = null

export function setLenis(instance) {
  _lenis = instance
}

export function scrollTo(target, options = {}) {
  if (_lenis) {
    _lenis.scrollTo(target, { offset: 0, ...options })
  } else {
    // Fallback se Lenis ainda não inicializou
    const el = typeof target === "string" ? document.getElementById(target) : target
    el?.scrollIntoView({ block: "start" })
  }
}
