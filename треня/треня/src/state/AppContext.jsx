import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createDefaultData, createDemoData } from '../data/seed.js'
import { loadData, loadDraft, saveData, saveDraft } from '../lib/storage.js'
import { localDate, uid } from '../lib/utils.js'

const AppContext = createContext(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp должен использоваться внутри AppProvider')
  return ctx
}

function sortWorkouts(workouts) {
  return [...workouts].sort(
    (a, b) => b.date.localeCompare(a.date) || String(b.startedAt || '').localeCompare(String(a.startedAt || ''))
  )
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadData)
  const [draft, setDraft] = useState(loadDraft)
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
  )

  useEffect(() => saveData(data), [data])
  useEffect(() => saveDraft(draft), [draft])

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!query) return undefined
    const handler = (event) => setSystemDark(event.matches)
    query.addEventListener?.('change', handler)
    return () => query.removeEventListener?.('change', handler)
  }, [])

  const resolvedTheme = data.settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : data.settings.theme

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'dark' ? '#15181c' : '#f6f5f2')
  }, [resolvedTheme])

  const actions = useMemo(
    () => ({
      addExercise(name, category = 'Другое') {
        const id = uid('ex')
        setData((prev) => ({
          ...prev,
          exercises: [...prev.exercises, { id, name: String(name).trim(), category }],
        }))
        return id
      },
      updateExercise(id, patch) {
        setData((prev) => ({
          ...prev,
          exercises: prev.exercises.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        }))
      },
      deleteExercise(id) {
        setData((prev) => ({
          ...prev,
          exercises: prev.exercises.filter((item) => item.id !== id),
          templates: prev.templates.map((tpl) => ({
            ...tpl,
            exerciseIds: tpl.exerciseIds.filter((exerciseId) => exerciseId !== id),
          })),
        }))
      },
      addTemplate(name, exerciseIds) {
        const id = uid('tpl')
        setData((prev) => ({
          ...prev,
          templates: [...prev.templates, { id, name: String(name).trim(), exerciseIds: [...exerciseIds] }],
        }))
        return id
      },
      updateTemplate(id, patch) {
        setData((prev) => ({
          ...prev,
          templates: prev.templates.map((tpl) => (tpl.id === id ? { ...tpl, ...patch } : tpl)),
        }))
      },
      deleteTemplate(id) {
        setData((prev) => ({ ...prev, templates: prev.templates.filter((tpl) => tpl.id !== id) }))
      },
      startWorkout(templateId = null) {
        const workout = {
          id: uid('workout'),
          date: localDate(),
          startedAt: new Date().toISOString(),
          finishedAt: null,
          templateId,
          notes: '',
          feeling: null,
          sets: [],
        }
        setDraft(workout)
        return workout
      },
      addSet(exerciseId, weight, reps) {
        setDraft((prev) =>
          prev
            ? {
                ...prev,
                sets: [
                  ...prev.sets,
                  {
                    id: uid('set'),
                    exerciseId,
                    weight: Number(weight) || 0,
                    reps: Number(reps) || 0,
                    createdAt: Date.now(),
                  },
                ],
              }
            : prev
        )
      },
      updateSet(setId, patch) {
        setDraft((prev) =>
          prev
            ? {
                ...prev,
                sets: prev.sets.map((set) => {
                  if (set.id !== setId) return set
                  return {
                    ...set,
                    ...(patch.weight !== undefined ? { weight: Number(patch.weight) || 0 } : {}),
                    ...(patch.reps !== undefined ? { reps: Number(patch.reps) || 0 } : {}),
                  }
                }),
              }
            : prev
        )
      },
      removeSet(setId) {
        setDraft((prev) => (prev ? { ...prev, sets: prev.sets.filter((set) => set.id !== setId) } : prev))
      },
      setDraftField(field, value) {
        setDraft((prev) => (prev ? { ...prev, [field]: value } : prev))
      },
      finishWorkout() {
        if (!draft || draft.sets.length === 0) return false
        const finished = { ...draft, finishedAt: new Date().toISOString() }
        setData((prev) => ({ ...prev, workouts: sortWorkouts([finished, ...prev.workouts]) }))
        setDraft(null)
        return true
      },
      discardDraft() {
        setDraft(null)
      },
      updateWorkout(id, patch) {
        setData((prev) => ({
          ...prev,
          workouts: sortWorkouts(prev.workouts.map((workout) => (workout.id === id ? { ...workout, ...patch } : workout))),
        }))
      },
      deleteWorkout(id) {
        setData((prev) => ({ ...prev, workouts: prev.workouts.filter((workout) => workout.id !== id) }))
      },
      setDayNote(date, patch) {
        setData((prev) => ({
          ...prev,
          dayNotes: { ...prev.dayNotes, [date]: { ...(prev.dayNotes[date] || {}), ...patch } },
        }))
      },
      setTheme(theme) {
        setData((prev) => ({ ...prev, settings: { ...prev.settings, theme } }))
      },
      replaceData(next) {
        setData(next)
      },
      loadDemo() {
        setData(createDemoData())
        setDraft(null)
      },
      resetData() {
        setData(createDefaultData())
        setDraft(null)
      },
    }),
    [draft]
  )

  const value = useMemo(() => ({ data, draft, actions, resolvedTheme }), [data, draft, actions, resolvedTheme])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
