import { useState, useEffect } from "react"
import { init, playAmbientDrone, stopAmbientDrone } from "../lib/audioEngine.js"

const KEY = "odisseia-audio-enabled"

export function useAudioPreference() {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem(KEY) === "true" } catch { return false }
  })

  useEffect(() => {
    try { localStorage.setItem(KEY, String(enabled)) } catch {}
    if (enabled) {
      init()
      playAmbientDrone()
    } else {
      stopAmbientDrone()
    }
  }, [enabled])

  function toggle() {
    setEnabled(v => !v)
  }

  return { enabled, toggle }
}
