import { useState, useEffect, useRef } from "react"
import { supabase } from "../lib/supabaseClient.js"
import { useAuth } from "./useAuth.js"

const DEFAULT_MINUTES = 25

async function fetchOrCreateSettings(userId) {
  const { data, error } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw error
  if (data) return data

  const { data: created, error: insertError } = await supabase
    .from("user_settings")
    .insert({ user_id: userId })
    .select()
    .single()

  if (insertError) throw insertError
  return created
}

export function usePomodoro() {
  const { user } = useAuth()
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES)
  const [seconds, setSeconds] = useState(DEFAULT_MINUTES * 60)
  const [running, setRunning] = useState(false)
  const loadedRef = useRef(false)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    fetchOrCreateSettings(user.id)
      .then(row => {
        if (cancelled) return
        const mins = row.pomodoro_minutes ?? DEFAULT_MINUTES
        setMinutes(mins)
        setSeconds(mins * 60)
        loadedRef.current = true
      })
      .catch(err => console.error("[usePomodoro] falha ao carregar", err))
    return () => { cancelled = true }
  }, [user])

  useEffect(() => {
    if (!user || !loadedRef.current) return
    supabase
      .from("user_settings")
      .update({ pomodoro_minutes: minutes, updated_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .then(({ error }) => {
        if (error) console.error("[usePomodoro] falha ao salvar", error)
      })
  }, [minutes, user])

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          setRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running])

  function formatTime() {
    const min = Math.floor(seconds / 60)
    const sec = seconds % 60
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  }

  function setDuration(value) {
    const num = Math.max(1, Math.min(60, Number(value) || 1))
    setMinutes(num)
    if (!running) setSeconds(num * 60)
  }

  function start() { if (seconds > 0) setRunning(true) }
  function pause() { setRunning(false) }
  function reset() { setRunning(false); setSeconds(minutes * 60) }

  const progress = seconds === 0 ? 0 : 1 - seconds / (minutes * 60)
  const isComplete = seconds === 0

  return { minutes, seconds, running, formatTime, setDuration, start, pause, reset, progress, isComplete }
}
