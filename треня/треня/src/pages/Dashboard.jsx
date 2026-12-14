import React from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Dumbbell,
  Layers3,
  Play,
  Plus,
  Smile,
  TrendingUp,
} from 'lucide-react'
import { exerciseSummaries, workoutStats } from '../lib/analytics.js'
import { addDays, formatNum, formatVolume, localDate, plural, relativeDate, sumBy } from '../lib/utils.js'
import { useApp } from '../state/AppContext.jsx'
import { Card, EmptyState, PageHeader, StatCard } from '../components/ui.jsx'

export default function Dashboard({ goTo, openWorkout, openExercise }) {
  const { data, draft, actions } = useApp()
  const { workouts, templates, exercises } = data

  const totalSets = sumBy(workouts, (workout) => workout.sets.length)
  const monthVolume = sumBy(
    workouts.filter((workout) => workout.date >= addDays(localDate(), -30)),
    (workout) => workoutStats(workout).volume
  )
  const feelings = workouts.filter((workout) => workout.feeling)
  const avgFeeling = feelings.length ? sumBy(feelings, (workout) => workout.feeling) / feelings.length : null
  const summaries = exerciseSummaries(workouts).slice(0, 4)
  const exerciseName = (id) => exercises.find((exercise) => exercise.id === id)?.name || 'Упражнение'

  return (
    <>
      <PageHeader
        title="Обзор"
        subtitle={`${new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })} — хорошего дня и удачной тренировки`}
        action={
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!draft) actions.startWorkout()
              goTo('workout')
            }}
            type="button"
          >
            {draft ? <Play size={16} /> : <Plus size={16} />}
            {draft ? 'Продолжить тренировку' : 'Начать тренировку'}
          </button>
        }
      />

      <div className="stats-grid">
        <StatCard label="Тренировок" value={workouts.length} hint="всего в истории" icon={CalendarDays} />
        <StatCard label="Подходов" value={totalSets} hint="за всё время" icon={Layers3} tone="indigo" />
        <StatCard label="Объём за 30 дней" value={formatVolume(monthVolume)} hint="вес × повторения" icon={TrendingUp} tone="amber" />
        <StatCard
          label="Самочувствие"
          value={avgFeeling ? `${formatNum(avgFeeling)} / 5` : '—'}
          hint="средняя оценка"
          icon={Smile}
          tone="rose"
        />
      </div>

      <div className="dashboard-grid">
        <Card className="panel">
          <div className="panel-header">
            <div>
              <h2>Быстрый старт</h2>
              <p>Начните по готовому шаблону или с пустого листа</p>
            </div>
            <button className="text-btn" onClick={() => goTo('templates')} type="button">
              Все шаблоны <ChevronRight size={15} />
            </button>
          </div>
          <div className="template-chips">
            {templates.slice(0, 5).map((template) => (
              <button
                className="template-chip"
                key={template.id}
                onClick={() => {
                  actions.startWorkout(template.id)
                  goTo('workout')
                }}
                type="button"
              >
                <Play size={13} />
                {template.name}
              </button>
            ))}
          </div>
        </Card>

        <Card className="panel">
          <div className="panel-header">
            <div>
              <h2>Последние результаты</h2>
              <p>Что вы делали недавно и как изменился вес</p>
            </div>
            <button className="text-btn" onClick={() => goTo('progress')} type="button">
              Графики <ChevronRight size={15} />
            </button>
          </div>
          {summaries.length ? (
            <div className="mini-list">
              {summaries.map((summary) => (
                <button className="mini-row" key={summary.exerciseId} onClick={() => openExercise(summary.exerciseId)} type="button">
                  <span className="mini-icon"><Dumbbell size={16} /></span>
                  <span className="mini-main">
                    <strong>{exerciseName(summary.exerciseId)}</strong>
                    <small>{relativeDate(summary.lastDate)} · {formatNum(summary.lastWeight)} кг × {summary.lastReps}</small>
                  </span>
                  {summary.deltaWeight !== null && (
                    <span className={`delta ${summary.deltaWeight >= 0 ? 'delta-up' : 'delta-down'}`}>
                      {summary.deltaWeight >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {formatNum(Math.abs(summary.deltaWeight))} кг
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <EmptyState icon={Dumbbell} title="Пока нет результатов" text="Запишите первую тренировку — здесь появится ваш прогресс." />
          )}
        </Card>
      </div>

      <Card className="panel">
        <div className="panel-header">
          <div>
            <h2>Последние тренировки</h2>
            <p>Ваша история в обратном хронологическом порядке</p>
          </div>
          <button className="text-btn" onClick={() => goTo('history')} type="button">
            Вся история <ChevronRight size={15} />
          </button>
        </div>
        {workouts.length ? (
          <div className="workout-list">
            {workouts.slice(0, 5).map((workout) => {
              const stats = workoutStats(workout)
              const names = [...new Set(workout.sets.map((set) => exerciseName(set.exerciseId)))].slice(0, 3)
              return (
                <button className="workout-row" key={workout.id} onClick={() => openWorkout(workout.id)} type="button">
                  <span className="workout-date">
                    <strong>{relativeDate(workout.date)}</strong>
                    <small>{new Date(workout.date + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</small>
                  </span>
                  <span className="workout-main">
                    <strong>{names.length ? names.join(' · ') : 'Тренировка'}</strong>
                    <small>{stats.exercises} {plural(stats.exercises, ['упражнение', 'упражнения', 'упражнений'])} · {stats.sets} {plural(stats.sets, ['подход', 'подхода', 'подходов'])}</small>
                  </span>
                  <span className="workout-volume">{formatVolume(stats.volume)}</span>
                  <ChevronRight className="row-chevron" size={17} />
                </button>
              )
            })}
          </div>
        ) : (
          <EmptyState
            icon={CalendarDays}
            title="История пуста"
            text="Нажмите «Начать тренировку», чтобы записать первый подход."
            action={<button className="btn btn-primary btn-sm" onClick={() => { actions.startWorkout(); goTo('workout') }} type="button">Начать тренировку</button>}
          />
        )}
      </Card>
    </>
  )
}
