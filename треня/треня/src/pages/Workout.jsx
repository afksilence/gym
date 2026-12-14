import React, { useEffect, useMemo, useState } from 'react'
import { Check, ChevronRight, CircleHelp, Clock3, Dumbbell, Flame, Plus, Trash2, X } from 'lucide-react'
import ExercisePicker from '../components/ExercisePicker.jsx'
import { Card, EmptyState, PageHeader } from '../components/ui.jsx'
import { workoutStats } from '../lib/analytics.js'
import { epley1RM, formatDate, formatNum, formatVolume, volume } from '../lib/utils.js'
import { useApp } from '../state/AppContext.jsx'

const FEELINGS = [
  { value: 1, emoji: '😔', label: 'Тяжело' },
  { value: 2, emoji: '😕', label: 'Так себе' },
  { value: 3, emoji: '😐', label: 'Нормально' },
  { value: 4, emoji: '🙂', label: 'Хорошо' },
  { value: 5, emoji: '🔥', label: 'Отлично' },
]

export default function Workout({ goTo }) {
  const { data, draft, actions } = useApp()
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])

  const stats = useMemo(() => (draft ? workoutStats(draft) : { sets: 0, volume: 0, exercises: 0 }), [draft])

  function lastSetFor(exerciseId) {
    const inDraft = [...draft.sets].reverse().find((set) => set.exerciseId === exerciseId)
    if (inDraft) return inDraft
    for (const workout of data.workouts) {
      const found = [...workout.sets].reverse().find((set) => set.exerciseId === exerciseId)
      if (found) return found
    }
    return null
  }

  function finish() {
    if (!draft?.sets.length) {
      window.alert('Добавьте хотя бы один подход перед завершением тренировки.')
      return
    }
    actions.finishWorkout()
    goTo('dashboard')
  }

  if (!draft) {
    return (
      <>
        <PageHeader title="Тренировка" subtitle="Здесь записываются ваши подходы" />
        <Card>
          <EmptyState
            icon={Dumbbell}
            title="Нет активной тренировки"
            text="Начните новую тренировку — с пустого листа или по готовому шаблону."
            action={
              <div className="empty-actions">
                <button className="btn btn-primary" onClick={() => actions.startWorkout()} type="button">
                  <Plus size={16} /> Новая тренировка
                </button>
                <button className="btn btn-ghost" onClick={() => goTo('templates')} type="button">
                  Выбрать шаблон <ChevronRight size={16} />
                </button>
              </div>
            }
          />
        </Card>
      </>
    )
  }

  const grouped = draft.sets.reduce((acc, set) => {
    if (!acc[set.exerciseId]) acc[set.exerciseId] = []
    acc[set.exerciseId].push(set)
    return acc
  }, {})
  const order = [...new Set(draft.sets.map((set) => set.exerciseId))]
  const minutes = Math.max(0, Math.round((now - new Date(draft.startedAt).getTime()) / 60000))

  return (
    <>
      <PageHeader
        title="Активная тренировка"
        subtitle={`${formatDate(draft.date, { weekday: 'long', day: 'numeric', month: 'long' })} · всё сохраняется автоматически`}
        action={
          <div className="header-actions">
            <button className="btn btn-ghost" onClick={() => { if (window.confirm('Отменить тренировку? Записанные подходы будут удалены.')) { actions.discardDraft(); goTo('dashboard') } }} type="button">
              <X size={16} /> Отменить
            </button>
            <button className="btn btn-primary" onClick={finish} type="button">
              <Check size={17} /> Завершить
            </button>
          </div>
        }
      />

      <div className="workout-layout">
        <div className="workout-main">
          <Card className="panel">
            <div className="panel-header">
              <div>
                <h2>Добавить упражнение</h2>
                <p>Выберите из списка или создайте своё прямо здесь</p>
              </div>
              <CircleHelp size={17} className="muted-icon" />
            </div>
            <ExercisePicker onSelect={(id) => actions.addSet(id, lastSetFor(id)?.weight ?? 0, lastSetFor(id)?.reps ?? 8)} />
          </Card>

          {order.length === 0 ? (
            <Card>
              <EmptyState
                icon={Dumbbell}
                title="Список упражнений пуст"
                text="Найдите упражнение выше — первый подход добавится автоматически."
              />
            </Card>
          ) : (
            order.map((exerciseId, index) => {
              const exercise = data.exercises.find((item) => item.id === exerciseId)
              const sets = grouped[exerciseId]
              const best = Math.max(0, ...sets.map((set) => epley1RM(set.weight, set.reps)))
              const previous = lastSetFor(exerciseId)
              return (
                <Card className="panel exercise-card" key={exerciseId}>
                  <div className="exercise-card-header">
                    <div className="exercise-title">
                      <span className="exercise-number">{index + 1}</span>
                      <div>
                        <h3>{exercise?.name || 'Упражнение'}</h3>
                        <span className="exercise-category">{exercise?.category || 'Другое'}</span>
                      </div>
                    </div>
                    <div className="exercise-metrics">
                      <span>1ПМ ≈ <strong>{formatNum(best)} кг</strong></span>
                      <span>Объём <strong>{formatVolume(sumOfSets(sets))}</strong></span>
                    </div>
                  </div>

                  <div className="sets-head">
                    <span>Подход</span>
                    <span>Вес, кг</span>
                    <span>Повторы</span>
                    <span />
                  </div>
                  <div className="sets-list">
                    {sets.map((set, setIndex) => (
                      <div className="set-row" key={set.id}>
                        <span className="set-index">{setIndex + 1}</span>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={set.weight}
                          onChange={(event) => actions.updateSet(set.id, { weight: event.target.value })}
                          aria-label="Вес"
                        />
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={set.reps}
                          onChange={(event) => actions.updateSet(set.id, { reps: event.target.value })}
                          aria-label="Повторы"
                        />
                        <button className="icon-btn danger" onClick={() => actions.removeSet(set.id)} title="Удалить подход" type="button">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <AddSetRow
                    exerciseId={exerciseId}
                    defaultWeight={previous?.weight ?? 0}
                    defaultReps={previous?.reps ?? 8}
                    onAdd={(weight, reps) => actions.addSet(exerciseId, weight, reps)}
                  />
                </Card>
              )
            })
          )}
        </div>

        <aside className="workout-aside">
          <Card className="panel sticky-panel">
            <div className="panel-header">
              <div>
                <h2>Итоги</h2>
                <p>Обновляются по мере записи подходов</p>
              </div>
            </div>
            <div className="aside-stats">
              <div><span>Упражнений</span><strong>{stats.exercises}</strong></div>
              <div><span>Подходов</span><strong>{stats.sets}</strong></div>
              <div><span>Объём</span><strong>{formatVolume(stats.volume)}</strong></div>
              <div><span>Время</span><strong>{minutes} мин</strong></div>
            </div>

            <div className="field-block">
              <label>Самочувствие</label>
              <div className="feeling-row">
                {FEELINGS.map((item) => (
                  <button
                    className={`feeling-btn ${draft.feeling === item.value ? 'active' : ''}`}
                    key={item.value}
                    onClick={() => actions.setDraftField('feeling', item.value)}
                    title={item.label}
                    type="button"
                  >
                    <span>{item.emoji}</span>
                  </button>
                ))}
              </div>
              {draft.feeling && <small className="field-hint">{FEELINGS.find((item) => item.value === draft.feeling)?.label}</small>}
            </div>

            <div className="field-block">
              <label htmlFor="workout-notes">Заметки к тренировке</label>
              <textarea
                id="workout-notes"
                value={draft.notes}
                onChange={(event) => actions.setDraftField('notes', event.target.value)}
                placeholder="Что получилось, что улучшить…"
                rows={3}
              />
            </div>

            <button className="btn btn-primary btn-block" onClick={finish} type="button">
              <Check size={17} /> Завершить тренировку
            </button>
            <div className="aside-footnote">
              <Clock3 size={14} /> Черновик сохраняется автоматически
            </div>
          </Card>
        </aside>
      </div>
    </>
  )
}

function sumOfSets(sets) {
  return sets.reduce((sum, set) => sum + volume(set.weight, set.reps), 0)
}

function AddSetRow({ exerciseId, defaultWeight, defaultReps, onAdd }) {
  const [weight, setWeight] = useState(defaultWeight)
  const [reps, setReps] = useState(defaultReps)

  useEffect(() => {
    setWeight(defaultWeight)
    setReps(defaultReps)
  }, [exerciseId, defaultWeight, defaultReps])

  function submit() {
    onAdd(weight, reps)
    setReps(reps || 8)
  }

  return (
    <div className="add-set-row">
      <span className="add-set-label"><Flame size={14} /> Новый подход</span>
      <input type="number" min="0" step="0.5" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="Вес" aria-label="Вес нового подхода" />
      <input type="number" min="0" step="1" value={reps} onChange={(event) => setReps(event.target.value)} placeholder="Повт." aria-label="Повторы нового подхода" />
      <button className="btn btn-soft btn-sm" onClick={submit} type="button"><Plus size={15} /> Добавить</button>
    </div>
  )
}
