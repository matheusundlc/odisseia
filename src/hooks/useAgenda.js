import { useState, useEffect, useCallback } from "react"
import { supabase } from "../lib/supabaseClient.js"
import { useAuth } from "./useAuth.js"

const DEFAULT_AGENDA = [
  { day: "Segunda", subjects: ["Matemática", "Inglês"] },
  { day: "Terça", subjects: ["Física", "Biologia"] },
  { day: "Quarta", subjects: ["Química", "Geografia"] },
  { day: "Quinta", subjects: ["Informática", "Matemática"] },
  { day: "Sexta", subjects: ["Inglês", "Literatura"] },
  { day: "Sábado", subjects: [] },
  { day: "Domingo", subjects: [] },
]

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
    .insert({ user_id: userId, agenda: DEFAULT_AGENDA })
    .select()
    .single()

  if (insertError) throw insertError
  return created
}

// Returns index 0–6 (Mon=0 … Sun=6)
function getTodayIndex() {
  const d = new Date().getDay() // 0=Sun … 6=Sat
  return d === 0 ? 6 : d - 1
}

export function useAgenda() {
  const { user } = useAuth()
  const [agenda, setAgenda] = useState(DEFAULT_AGENDA)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setAgenda(DEFAULT_AGENDA)
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    fetchOrCreateSettings(user.id)
      .then(row => {
        if (cancelled) return
        setAgenda(row.agenda?.length ? row.agenda : DEFAULT_AGENDA)
      })
      .catch(err => console.error("[useAgenda] falha ao carregar", err))
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [user])

  const persist = useCallback(async (nextAgenda) => {
    if (!user) return
    const { error } = await supabase
      .from("user_settings")
      .update({ agenda: nextAgenda, updated_at: new Date().toISOString() })
      .eq("user_id", user.id)
    if (error) console.error("[useAgenda] falha ao salvar", error)
  }, [user])

  function addSubject(dayIndex, subject) {
    const trimmed = subject.trim()
    if (!trimmed) return
    setAgenda(prev => {
      const next = prev.map((d, i) =>
        i === dayIndex ? { ...d, subjects: [...d.subjects, trimmed] } : d
      )
      persist(next)
      return next
    })
  }

  function removeSubject(dayIndex, subjectIndex) {
    setAgenda(prev => {
      const next = prev.map((d, i) =>
        i === dayIndex
          ? { ...d, subjects: d.subjects.filter((_, si) => si !== subjectIndex) }
          : d
      )
      persist(next)
      return next
    })
  }

  const todayIndex = getTodayIndex()
  const todaySubjects = agenda[todayIndex]?.subjects ?? []

  return { agenda, addSubject, removeSubject, todayIndex, todaySubjects, loading }
}
