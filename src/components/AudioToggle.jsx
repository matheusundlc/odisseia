import { useAudioPreference } from "../hooks/useAudioPreference.js"
import styles from "./AudioToggle.module.css"

export default function AudioToggle() {
  const { enabled, toggle } = useAudioPreference()

  return (
    <button
      className={styles.toggle}
      onClick={toggle}
      aria-label={enabled ? "Desativar áudio ambiente" : "Ativar áudio ambiente"}
      title={enabled ? "Áudio: ativado" : "Áudio: desativado"}
    >
      {enabled ? (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2 5h2l3-3v10L4 9H2V5Z" fill="currentColor" />
          <path d="M9 4.5c.83.7 1.4 1.7 1.4 2.5s-.57 1.8-1.4 2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none" />
          <path d="M11 2.5c1.4 1.2 2.2 2.8 2.2 4.5s-.8 3.3-2.2 4.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2 5h2l3-3v10L4 9H2V5Z" fill="currentColor" opacity="0.45" />
          <path d="M10 5l3 4M13 5l-3 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}
    </button>
  )
}
