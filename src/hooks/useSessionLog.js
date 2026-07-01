import { useState, useEffect, useMemo, useCallback } from "react"
import { supabase } from "../lib/supabaseClient.js"
import { useAuth } from "./useAuth.js"

function isToday(timestamp) {
  const d = new Date(timestamp)
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

function fromRow(row) {
  return {
    id: row.id,
    completedAt: new Date(row.completed_at).getTime(),
    duration: row.duration,
    subject: row.subject,
    taskIds: row.task_ids ?? [],
  }
}

export function useSessionLog() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    if (!user) {
      setSessions([])
      return
    }
    let cancelled = false
    supabase
      .from("sessions")
      .select("*")
      .order("completed_at", { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          console.error("[useSessionLog] falha ao carregar", error)
          return
        }
        setSessions(data.map(fromRow))
      })
    return () => { cancelled = true }
  }, [user])

  const logSession = useCallback(async ({ duration, subject = null, taskIds = [] }) => {
    if (!user) return

    const { data, error } = await supabase
      .from("sessions")
      .insert({
        user_id: user.id,
        duration,
        subject: subject || null,
        task_ids: taskIds,
      })
      .select()
      .single()

    if (error) {
      console.error("[useSessionLog] falha ao salvar", error)
      return
    }
    setSessions(prev => [fromRow(data), ...prev])
  }, [user])

  const todaySessions = useMemo(
    () => sessions.filter(s => isToday(s.completedAt)),
    [sessions]
  )

  const totalMinutesToday = useMemo(
    () => todaySessions.reduce((acc, s) => acc + s.duration, 0),
    [todaySessions]
  )

  const tasksDoneInSessions = useMemo(
    () => [...new Set(todaySessions.flatMap(s => s.taskIds))],
    [todaySessions]
  )

  return { sessions, todaySessions, totalMinutesToday, tasksDoneInSessions, logSession }
}
