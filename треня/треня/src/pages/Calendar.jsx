import React, { useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Dumbbell } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '../components/ui.jsx'
import { workoutStats } from '../lib/analytics.js'
import { formatDate, formatVolume, localDate, monthMatrix, plural } from '../lib/utils.js'
import { useApp } from '../state/AppContext.jsx'

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const FEELINGS = [
  { value: 1, emoji: '😔' },
  { value: 2, emoji: '😕' },
  { value: 3, emoji: '😐' },
  { value: 4, emoji: '🙂' },
  { value: 5, emoji: '🔥' },
]

export default function Calendar({ openWorkout }) {
  const { data, actions } = useApp()
  const { workouts, dayNotes, exercises } = data
  const today = localDate()
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selectedDate, setSelectedDate] = useState(today)

  const cells = monthMatrix(cursor.year, cursor.month)
  const byDate = useMemo(() => {
    const map = new Map()
    workouts.forEach((workout) => {
      if (!map.has(workout.date)) map.set(workout.date, [])
      map.get(workout.date).push(workout)
    })
    return map
  }, [workouts])

  const monthWorkouts = workouts.filter((workout) => {
    const d = new Date(workout.date + 'T00:00:00')
    return d.getFullYear() === cursor.year && d.getMonth() === cursor.month
  })
  const monthVolume = monthWorkouts.reduce((sum, workout) => sum + workoutStats(workout).volume, 0)
  const selectedWorkouts = byDate.get(selectedDate) || []
  const note = dayNotes[selectedDate] || { notes: '', feeling: null }
  const nameOf = (id) => exercises.find((exercise) => exercise.id === id)?.name || 'Упражнение'

  function changeMonth(offset) {
    const date = new Date(cursor.year, cursor.month + offset, 1)
    setCursor({ year: date.getFullYear(), month: date.getMonth() })
  }

  function goToday() {
    const now = new Date()
    setCursor({ year: now.getFullYear(), month: now.getMonth() })
    setSelectedDate(today)
  }

  return (
    <>
      <PageHeader title="Календарь" subtitle="Тренировки по дням, заметки и самочувствие" />

      <div className="calendar-layout">
        <Card className="panel calendar-card">
          <div className="calendar-header">
            <div>
              <h2>{new Date(cursor.year, cursor.month, 1).toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</h2>
              <p>{monthWorkouts.length} {plural(monthWorkouts.length, ['тренировка', 'тренировки', 'тренировок'])} · {formatVolume(monthVolume)}</p>
            </div>
            <div className="calendar-nav">
              <button className="icon-btn" onClick={() => changeMonth(-1)} title="Предыдущий месяц" type="button"><ChevronLeft size={18} /></button>
              <button className="btn btn-ghost btn-sm" onClick={goToday} type="button">Сегодня</button>
              <button className="icon-btn" onClick={() => changeMonth(1)} title="Следующий месяц" type="button"><ChevronRight size={18} /></button>
            </div>
          </div>

          <div className="calendar-grid">
            {WEEKDAYS.map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
            {cells.map((date, index) => {
              if (!date) return <div className="calendar-cell empty" key={`empty-${index}`} />
              const key = localDate(date)
              const dayWorkouts = byDate.get(key) || []
              const classes = ['calendar-cell']
              if (key === today) classes.push('today')
              if (key === selectedDate) classes.push('selected')
              if (dayWorkouts.length) classes.push('has-workout')
              return (
                <button className={classes.join(' ')} key={key} onClick={() => setSelectedDate(key)} type="button">
                  <span className="cell-number">{date.getDate()}</span>
                  {dayWorkouts.length > 0 && (
                    <span className="cell-marker">
                      {dayWorkouts.slice(0, 3).map((workout) => <i key={workout.id} />)}
                    </span>
                  )}
                  {dayNotes[key]?.notes && <span className="cell-note">✎</span>}
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="panel day-panel">
          <div className="panel-header">
            <div>
              <h2>{formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
              <p>{selectedWorkouts.length ? `${selectedWorkouts.length} ${plural(selectedWorkouts.length, ['тренировка', 'тренировки', 'тренировок'])} в этот день` : 'Тренировок не было'}</p>
            </div>
          </div>

          {selectedWorkouts.length ? (
            <div className="day-workouts">
              {selectedWorkouts.map((workout) => {
                const stats = workoutStats(workout)
                const names = [...new Set(workout.sets.map((set) => nameOf(set.exerciseId)))].slice(0, 3)
                return (
                  <button className="day-workout" key={workout.id} onClick={() => openWorkout(workout.id)} type="button">
                    <span className="day-workout-icon"><Dumbbell size={16} /></span>
                    <span>
                      <strong>{names.join(', ') || 'Тренировка'}</strong>
                      <small>{stats.sets} подходов · {formatVolume(stats.volume)}</small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                )
              })}
            </div>
          ) : (
            <EmptyState icon={CalendarDays} title="Свободный день" text="Отдых тоже часть прогресса." />
          )}

          <div className="field-block">
            <label>Самочувствие в этот день</label>
            <div className="feeling-row">
              {FEELINGS.map((item) => (
                <button
                  className={`feeling-btn ${note.feeling === item.value ? 'active' : ''}`}
                  key={item.value}
                  onClick={() => actions.setDayNote(selectedDate, { feeling: item.value })}
                  type="button"
                  title={item.label || ''}
                >
                  <span>{item.emoji}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field-block">
            <label htmlFor="day-notes">Заметка на день</label>
            <textarea
              id="day-notes"
              rows={3}
              value={note.notes}
              onChange={(event) => actions.setDayNote(selectedDate, { notes: event.target.value })}
              placeholder="Например: плохо выспался, лёгкая тренировка"
            />
          </div>
        </Card>
      </div>
    </>
  )
}
