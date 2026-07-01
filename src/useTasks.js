import { useState, useEffect, useCallback } from "react"
import { supabase } from "./lib/supabaseClient.js"
import { useAuth } from "./hooks/useAuth.js"

function fromRow(row) {
  return { id: row.id, text: row.text, done: row.done, createdAt: row.created_at }
}

export function useTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setTasks([])
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          console.error("[useTasks] falha ao carregar", error)
          setTasks([])
        } else {
          setTasks(data.map(fromRow))
        }
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [user])

  const addTask = useCallback(async (text) => {
    const trimmed = text.trim()
    if (!trimmed || !user) return

    const { data, error } = await supabase
      .from("tasks")
      .insert({ text: trimmed, user_id: user.id })
      .select()
      .single()

    if (error) {
      console.error("[useTasks] falha ao adicionar", error)
      return
    }
    setTasks(prev => [...prev, fromRow(data)])
  }, [user])

  const toggleTask = useCallback(async (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))

    const target = tasks.find(t => t.id === id)
    if (!target) return
    const { error } = await supabase
      .from("tasks")
      .update({ done: !target.done })
      .eq("id", id)

    if (error) {
      console.error("[useTasks] falha ao atualizar", error)
      setTasks(prev => prev.map(t => t.id === id ? { ...t, done: target.done } : t))
    }
  }, [tasks])

  const removeTask = useCallback(async (id) => {
    const prevTasks = tasks
    setTasks(prev => prev.filter(t => t.id !== id))

    const { error } = await supabase.from("tasks").delete().eq("id", id)
    if (error) {
      console.error("[useTasks] falha ao remover", error)
      setTasks(prevTasks)
    }
  }, [tasks])

  const pending = tasks.filter(task => !task.done)
  const completed = tasks.filter(task => task.done)

  return { tasks, pending, completed, loading, addTask, toggleTask, removeTask }
}

export function isToday(dateString) {
  const date = new Date(dateString)
  const today = new Date()
  return date.toDateString() === today.toDateString()
}
