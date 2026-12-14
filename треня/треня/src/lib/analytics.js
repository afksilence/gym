import { epley1RM, volume } from './utils.js'

export function workoutVolume(workout) {
  return (workout.sets || []).reduce((sum, set) => sum + volume(set.weight, set.reps), 0)
}

export function workoutStats(workout) {
  const sets = workout.sets || []
  return {
    sets: sets.length,
    volume: workoutVolume(workout),
    exercises: new Set(sets.map((set) => set.exerciseId)).size,
  }
}

/** По одной точке на тренировку: вес — рабочий максимум, повторения и объём — сумма за день. */
export function exerciseSeries(workouts, exerciseId) {
  const byDate = new Map()
  workouts.forEach((workout) => {
    workout.sets.forEach((set) => {
      if (set.exerciseId !== exerciseId) return
      const entry = byDate.get(workout.date) || { date: workout.date, workoutId: workout.id, sets: [] }
      entry.sets.push(set)
      byDate.set(workout.date, entry)
    })
  })

  return [...byDate.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => {
      const weighted = entry.sets.filter((set) => set.weight > 0)
      return {
        date: entry.date,
        workoutId: entry.workoutId,
        weight: weighted.length ? Math.max(...weighted.map((set) => set.weight)) : 0,
        reps: entry.sets.reduce((sum, set) => sum + set.reps, 0),
        volume: entry.sets.reduce((sum, set) => sum + volume(set.weight, set.reps), 0),
        oneRM: Math.max(0, ...entry.sets.map((set) => epley1RM(set.weight, set.reps))),
        setCount: entry.sets.length,
      }
    })
}

export function exerciseSummaries(workouts) {
  const byExercise = new Map()
  ;[...workouts]
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((workout) => {
      workout.sets.forEach((set) => {
        if (!byExercise.has(set.exerciseId)) byExercise.set(set.exerciseId, [])
        byExercise.get(set.exerciseId).push({ ...set, date: workout.date })
      })
    })

  return [...byExercise.entries()]
    .map(([exerciseId, sets]) => {
      const sorted = [...sets].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
      const last = sorted[sorted.length - 1]
      const prev = sorted[sorted.length - 2]
      return {
        exerciseId,
        setsCount: sorted.length,
        lastWeight: last.weight,
        lastReps: last.reps,
        lastDate: last.date,
        deltaWeight: prev ? last.weight - prev.weight : null,
        best1RM: Math.max(...sorted.map((set) => epley1RM(set.weight, set.reps))),
      }
    })
    .sort((a, b) => b.lastDate.localeCompare(a.lastDate))
}
