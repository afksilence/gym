import React, { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Dumbbell, Gauge, Layers3, TrendingUp } from 'lucide-react'
import { Card, EmptyState, PageHeader, StatCard } from '../components/ui.jsx'
import { exerciseSeries, exerciseSummaries } from '../lib/analytics.js'
import { addDays, formatDate, formatNum } from '../lib/utils.js'
import { useApp } from '../state/AppContext.jsx'

const METRICS = [
  { key: 'weight', label: 'Вес', unit: 'кг', color: 'var(--chart-1)' },
  { key: 'reps', label: 'Повторы', unit: '', color: 'var(--chart-2)' },
  { key: 'volume', label: 'Объём', unit: 'кг', color: 'var(--chart-3)' },
  { key: 'oneRM', label: '1ПМ', unit: 'кг', color: 'var(--chart-4)' },
]

const PERIODS = [
  { value: 30, label: '30 дней' },
  { value: 90, label: '90 дней' },
  { value: 'all', label: 'Всё время' },
]

function ChartTooltip({ active, payload, metric }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="chart-tooltip">
      <strong>{formatDate(point.date, { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
      <span>
        {metric.label}: <b>{formatNum(point[metric.key])} {metric.unit}</b>
      </span>
      <small>{point.setCount} подходов · {formatNum(point.volume)} кг объёма</small>
    </div>
  )
}

export default function Progress({ selectedExerciseId, setSelectedExerciseId, openWorkout }) {
  const { data } = useApp()
  const { workouts, exercises } = data
  const summaries = exerciseSummaries(workouts)
  const [metricKey, setMetricKey] = useState('weight')
  const [period, setPeriod] = useState('all')

  const selectedId = selectedExerciseId && exercises.some((exercise) => exercise.id === selectedExerciseId)
    ? selectedExerciseId
    : summaries.find((summary) => summary.lastWeight > 0)?.exerciseId || summaries[0]?.exerciseId || exercises[0]?.id || null

  const metric = METRICS.find((item) => item.key === metricKey) || METRICS[0]
  const selectedExercise = exercises.find((exercise) => exercise.id === selectedId)

  const allSeries = useMemo(() => (selectedId ? exerciseSeries(workouts, selectedId) : []), [workouts, selectedId])
  const series = useMemo(() => {
    if (period === 'all') return allSeries
    const from = addDays(new Date().toISOString().slice(0, 10), -Number(period))
    return allSeries.filter((point) => point.date >= from)
  }, [allSeries, period])

  const chartData = series.map((point) => ({
    ...point,
    label: formatDate(point.date, { day: 'numeric', month: 'short' }),
  }))

  const first = series[0]
  const last = series[series.length - 1]
  const delta = first && last ? last[metricKey] - first[metricKey] : null
  const best1RM = allSeries.length ? Math.max(...allSeries.map((point) => point.oneRM)) : 0
  const totalSets = series.reduce((sum, point) => sum + point.setCount, 0)

  const groupedExercises = [...exercises].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
  const categories = [...new Set(groupedExercises.map((exercise) => exercise.category))]

  return (
    <>
      <PageHeader title="Прогресс" subtitle="Динамика веса, повторений, объёма и примерного 1ПМ" />

      <Card className="panel filter-panel">
        <div className="filter-row">
          <label className="filter-group grow">
            <span>Упражнение</span>
            <select
              value={selectedId || ''}
              onChange={(event) => setSelectedExerciseId(event.target.value)}
              disabled={!exercises.length}
            >
              {categories.map((category) => (
                <optgroup key={category} label={category}>
                  {groupedExercises.filter((exercise) => exercise.category === category).map((exercise) => (
                    <option key={exercise.id} value={exercise.id}>{exercise.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <div className="filter-group">
            <span>Показатель</span>
            <div className="segmented">
              {METRICS.map((item) => (
                <button
                  className={metricKey === item.key ? 'active' : ''}
                  key={item.key}
                  onClick={() => setMetricKey(item.key)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <span>Период</span>
            <div className="segmented">
              {PERIODS.map((item) => (
                <button
                  className={period === item.value ? 'active' : ''}
                  key={item.value}
                  onClick={() => setPeriod(item.value)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="stats-grid stats-grid-4">
        <StatCard
          label="Последнее значение"
          value={last ? `${formatNum(last[metricKey])} ${metric.unit}` : '—'}
          hint={last ? formatDate(last.date) : 'нет данных'}
          icon={TrendingUp}
        />
        <StatCard
          label="Изменение за период"
          value={delta === null ? '—' : `${delta >= 0 ? '+' : '−'}${formatNum(Math.abs(delta))} ${metric.unit}`}
          hint={series.length > 1 ? `между ${series.length} тренировками` : 'нужно минимум 2 точки'}
          icon={Gauge}
          tone={delta !== null && delta < 0 ? 'rose' : 'accent'}
        />
        <StatCard label="Лучший 1ПМ" value={best1RM ? `${formatNum(best1RM)} кг` : '—'} hint="по формуле Эппли" icon={Dumbbell} tone="indigo" />
        <StatCard label="Подходов" value={totalSets} hint="в выбранном периоде" icon={Layers3} tone="amber" />
      </div>

      <Card className="panel chart-panel">
        <div className="panel-header">
          <div>
            <h2>{selectedExercise?.name || 'Выберите упражнение'}</h2>
            <p>{metric.label} по тренировкам · {PERIODS.find((item) => item.value === period)?.label}</p>
          </div>
        </div>
        {chartData.length ? (
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={chartData} margin={{ top: 10, right: 18, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={metric.color} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={metric.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} width={50} />
                <Tooltip content={<ChartTooltip metric={metric} />} />
                <Area
                  type="monotone"
                  dataKey={metricKey}
                  stroke={metric.color}
                  strokeWidth={2.5}
                  fill="url(#chartFill)"
                  dot={{ r: 3, fill: 'var(--surface)', stroke: metric.color, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            icon={TrendingUp}
            title="Нет данных за этот период"
            text="Запишите тренировки с этим упражнением или выберите другой период."
          />
        )}
      </Card>

      <Card className="panel">
        <div className="panel-header">
          <div>
            <h2>История подходов</h2>
            <p>Последние тренировки по выбранному упражнению</p>
          </div>
        </div>
        {series.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Вес, кг</th>
                  <th>Повторы</th>
                  <th>Объём, кг</th>
                  <th>1ПМ, кг</th>
                  <th>Подходов</th>
                </tr>
              </thead>
              <tbody>
                {[...series].reverse().slice(0, 12).map((point) => (
                  <tr key={`${point.date}-${point.workoutId}`} onClick={() => openWorkout(point.workoutId)}>
                    <td>{formatDate(point.date, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td>{formatNum(point.weight)}</td>
                    <td>{formatNum(point.reps)}</td>
                    <td>{formatNum(point.volume)}</td>
                    <td>{formatNum(point.oneRM)}</td>
                    <td>{point.setCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Layers3} title="Пока пусто" text="Здесь появятся все подходы выбранного упражнения." />
        )}
      </Card>
    </>
  )
}
