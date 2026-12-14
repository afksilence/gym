import React, { useEffect, useMemo, useState } from 'react'
import { CalendarDays, ChevronRight, Dumbbell, Layers3, Search, Trash2 } from 'lucide-react'
import Modal from '../components/Modal.jsx'
import { Card, EmptyState, PageHeader } from '../components/ui.jsx'
import { workoutStats, workoutVolume } from '../lib/analytics.js'
import { epley1RM, formatDate, formatNum, formatTime, formatVolume, normalizeText, plural, volume } from '../lib/utils.js'
import { useApp } from '../state/AppContext.jsx'

const FEELINGS = [
  { value: 1, emoji: '😔' },
  { value: 2, emoji: '😕' },
  { value: 3, emoji: '😐' },
  { value: 4, emoji: '🙂' },
  { value: 5, emoji: '🔥' },
]

export default function History({ workoutToOpen, setWorkoutToOpen }) {
  const { data, actions } = useApp()
  const { workouts, exercises } = data
  const [query, setQuery] = useState('')
  const [exerciseFilter, setExerciseFilter] = useState('all')
  const [openId, setOpenId] = useState(null)

  useEffect(() => {
    if (workoutToOpen) {
      setOpenId(workoutToOpen)
      setWorkoutToOpen(null)
    }
  }, [workoutToOpen, setWorkoutToOpen])

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim())
    return workouts.filter((workout) => {
      if (exerciseFilter !== 'all' && !workout.sets.some((set) => set.exerciseId === exerciseFilter)) return false
      if (!q) return true
      const names = workout.sets.map((set) => exercises.find((exercise) => exercise.id === set.exerciseId)?.name || '')
      return normalizeText(names.join(' ')).includes(q) || normalizeText(workout.notes || '').includes(q)
    })
  }, [workouts, exercises, query, exerciseFilter])

  const grouped = filtered.reduce((acc, workout) => {
    const key = new Date(workout.date + 'T00:00:00').toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })
    if (!acc[key]) acc[key] = []
    acc[key].push(workout)
    return acc
  }, {})

  const active = workouts.find((workout) => workout.id === openId)
  const nameOf = (id) => exercises.find((exercise) => exercise.id === id)?.name || 'Упражнение'

  return (
    <>
      <PageHeader title="История тренировок" subtitle={`Всего записей: ${workouts.length}`} />

      <Card className="panel filter-panel">
        <div className="filter-row">
          <label className="filter-group grow">
            <span>Поиск</span>
            <div className={`input-with-icon ${query ? 'has-value' : ''}`}>
              {!query && <Search size={16} />}
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Упражнение или заметка" type="text" />
            </div>
          </label>
          <label className="filter-group">
            <span>Упражнение</span>
            <select value={exerciseFilter} onChange={(event) => setExerciseFilter(event.target.value)}>
              <option value="all">Все упражнения</option>
              {exercises.map((exercise) => (
                <option key={exercise.id} value={exercise.id}>{exercise.name}</option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title={workouts.length ? 'Ничего не найдено' : 'История пуста'}
            text={workouts.length ? 'Попробуйте изменить фильтры.' : 'Завершите первую тренировку — она появится здесь.'}
          />
        </Card>
      ) : (
        Object.entries(grouped).map(([month, items]) => (
          <Card className="panel history-month" key={month}>
            <div className="month-header">
              <h2>{month}</h2>
              <span>{items.length} тренировок</span>
            </div>
            <div className="workout-list">
              {items.map((workout) => {
                const stats = workoutStats(workout)
                const names = [...new Set(workout.sets.map((set) => nameOf(set.exerciseId)))].slice(0, 4)
                return (
                  <button className="workout-row" key={workout.id} onClick={() => setOpenId(workout.id)} type="button">
                    <span className="workout-date">
                      <strong>{formatDate(workout.date, { day: 'numeric', month: 'short' })}</strong>
                      <small>{formatDate(workout.date, { weekday: 'short' })}</small>
                    </span>
                    <span className="workout-main">
                      <strong>{names.join(' · ') || 'Тренировка'}</strong>
                      <small>{stats.exercises} {plural(stats.exercises, ['упражнение', 'упражнения', 'упражнений'])} · {stats.sets} {plural(stats.sets, ['подход', 'подхода', 'подходов'])}{workout.feeling ? ` · ${FEELINGS.find((item) => item.value === workout.feeling)?.emoji}` : ''}</small>
                    </span>
                    <span className="workout-volume">{formatVolume(stats.volume)}</span>
                    <ChevronRight className="row-chevron" size={17} />
                  </button>
                )
              })}
            </div>
          </Card>
        ))
      )}

      {active && (
        <Modal
          title={formatDate(active.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          subtitle={active.startedAt ? `Начало в ${formatTime(active.startedAt)} · объём ${formatVolume(workoutVolume(active))}` : ''}
          onClose={() => setOpenId(null)}
          wide
          footer={
            <>
              <button
                className="btn btn-danger-ghost"
                onClick={() => {
                  if (window.confirm('Удалить эту тренировку? Данные нельзя будет восстановить.')) {
                    actions.deleteWorkout(active.id)
                    setOpenId(null)
                  }
                }}
                type="button"
              >
                <Trash2 size={15} /> Удалить
              </button>
              <button className="btn btn-primary" onClick={() => setOpenId(null)} type="button">Готово</button>
            </>
          }
        >
          <div className="detail-grid">
            <div className="field-block">
              <label>Самочувствие</label>
              <div className="feeling-row">
                {FEELINGS.map((item) => (
                  <button
                    className={`feeling-btn ${active.feeling === item.value ? 'active' : ''}`}
                    key={item.value}
                    onClick={() => actions.updateWorkout(active.id, { feeling: item.value })}
                    type="button"
                  >
                    <span>{item.emoji}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="field-block">
              <label htmlFor="history-notes">Заметки</label>
              <textarea
                id="history-notes"
                value={active.notes || ''}
                onChange={(event) => actions.updateWorkout(active.id, { notes: event.target.value })}
                rows={3}
                placeholder="Добавьте заметку к тренировке"
              />
            </div>
          </div>

          {[...new Set(active.sets.map((set) => set.exerciseId))].map((exerciseId) => {
            const sets = active.sets.filter((set) => set.exerciseId === exerciseId)
            const best = Math.max(0, ...sets.map((set) => epley1RM(set.weight, set.reps)))
            return (
              <div className="detail-exercise" key={exerciseId}>
                <div className="detail-exercise-head">
                  <h3><Dumbbell size={16} /> {nameOf(exerciseId)}</h3>
                  <span>{sets.length} подходов · 1ПМ ≈ {formatNum(best)} кг</span>
                </div>
                <div className="detail-sets">
                  {sets.map((set, index) => (
                    <div className="detail-set" key={set.id}>
                      <span>#{index + 1}</span>
                      <span>{formatNum(set.weight)} кг</span>
                      <span>{formatNum(set.reps)} повт.</span>
                      <span>{formatNum(volume(set.weight, set.reps))} кг</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}

          {active.sets.length === 0 && (
            <EmptyState icon={Layers3} title="Нет подходов" text="В этой тренировке ничего не записано." />
          )}
        </Modal>
      )}
    </>
  )
}
