import { createDefaultData } from '../data/seed.js'

const DATA_KEY = 'trenirovki.data.v1'
const DRAFT_KEY = 'trenirovki.draft.v1'

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export function normalizeData(raw) {
  const defaults = createDefaultData()
  if (!raw || typeof raw !== 'object') return defaults

  const exercises = Array.isArray(raw.exercises)
    ? raw.exercises
        .filter((e) => e && e.id && e.name)
        .map((e) => ({ id: String(e.id), name: String(e.name), category: e.category || 'Другое' }))
    : defaults.exercises

  const templates = Array.isArray(raw.templates)
    ? raw.templates
        .filter((t) => t && t.id && t.name)
        .map((t) => ({
          id: String(t.id),
          name: String(t.name),
          exerciseIds: Array.isArray(t.exerciseIds) ? t.exerciseIds.map(String) : [],
        }))
    : defaults.templates

  const workouts = Array.isArray(raw.workouts)
    ? raw.workouts
        .filter((w) => w && w.date)
        .map((w) => ({
          id: String(w.id || `workout-${Math.random().toString(36).slice(2)}`),
          date: String(w.date),
          startedAt: w.startedAt || null,
          finishedAt: w.finishedAt || null,
          templateId: w.templateId ? String(w.templateId) : null,
          notes: typeof w.notes === 'string' ? w.notes : '',
          feeling: w.feeling ? num(w.feeling) : null,
          sets: Array.isArray(w.sets)
            ? w.sets
                .filter((s) => s && s.exerciseId)
                .map((s) => ({
                  id: String(s.id || `set-${Math.random().toString(36).slice(2)}`),
                  exerciseId: String(s.exerciseId),
                  weight: num(s.weight),
                  reps: num(s.reps),
                  createdAt: num(s.createdAt) || Date.now(),
                }))
            : [],
        }))
    : []

  const theme = raw.settings?.theme
  return {
    version: 1,
    exercises: exercises.length ? exercises : defaults.exercises,
    templates,
    workouts,
    dayNotes: raw.dayNotes && typeof raw.dayNotes === 'object' ? raw.dayNotes : {},
    settings: { theme: ['light', 'dark', 'system'].includes(theme) ? theme : 'light' },
  }
}

export function loadData() {
  try {
    return normalizeData(safeParse(localStorage.getItem(DATA_KEY), null))
  } catch {
    return createDefaultData()
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data))
  } catch {
    // Браузер может запретить запись — приложение продолжает работать в памяти.
  }
}

export function loadDraft() {
  try {
    return safeParse(localStorage.getItem(DRAFT_KEY), null)
  } catch {
    return null
  }
}

export function saveDraft(draft) {
  try {
    if (draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    else localStorage.removeItem(DRAFT_KEY)
  } catch {
    // Игнорируем ошибки приватного режима.
  }
}

export function downloadJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `trenirovki-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        resolve(normalizeData(JSON.parse(String(reader.result))))
      } catch {
        reject(new Error('Не удалось прочитать файл. Проверьте, что это JSON-выгрузка приложения.'))
      }
    }
    reader.onerror = () => reject(new Error('Не удалось открыть файл.'))
    reader.readAsText(file)
  })
}
