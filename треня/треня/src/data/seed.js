export const CATEGORIES = [
  'Грудь',
  'Спина',
  'Ноги',
  'Плечи',
  'Бицепс',
  'Трицепс',
  'Кор',
  'Кардио',
  'Другое',
]

export const BASE_EXERCISES = [
  { id: 'ex-bench', name: 'Жим лёжа', category: 'Грудь' },
  { id: 'ex-incline-bench', name: 'Жим лёжа под углом', category: 'Грудь' },
  { id: 'ex-dumbbell-bench', name: 'Жим гантелей лёжа', category: 'Грудь' },
  { id: 'ex-pushups', name: 'Отжимания', category: 'Грудь' },
  { id: 'ex-squat', name: 'Присед со штангой', category: 'Ноги' },
  { id: 'ex-legpress', name: 'Жим ногами', category: 'Ноги' },
  { id: 'ex-lunge', name: 'Выпады', category: 'Ноги' },
  { id: 'ex-legcurl', name: 'Сгибание ног лёжа', category: 'Ноги' },
  { id: 'ex-calves', name: 'Подъёмы на носки', category: 'Ноги' },
  { id: 'ex-deadlift', name: 'Становая тяга', category: 'Спина' },
  { id: 'ex-row', name: 'Тяга штанги в наклоне', category: 'Спина' },
  { id: 'ex-pulldown', name: 'Тяга вертикального блока', category: 'Спина' },
  { id: 'ex-seated-row', name: 'Тяга горизонтального блока', category: 'Спина' },
  { id: 'ex-pullups', name: 'Подтягивания', category: 'Спина' },
  { id: 'ex-overhead', name: 'Жим над головой', category: 'Плечи' },
  { id: 'ex-lateral', name: 'Боковые подъёмы', category: 'Плечи' },
  { id: 'ex-curl', name: 'Сгибание рук со штангой', category: 'Бицепс' },
  { id: 'ex-dumbbell-curl', name: 'Сгибание рук с гантелями', category: 'Бицепс' },
  { id: 'ex-tricep', name: 'Разгибание рук в блоке', category: 'Трицепс' },
  { id: 'ex-close-bench', name: 'Жим узким хватом', category: 'Трицепс' },
  { id: 'ex-plank', name: 'Планка', category: 'Кор' },
  { id: 'ex-crunch', name: 'Скручивания', category: 'Кор' },
]

export const BASE_TEMPLATES = [
  { id: 'tpl-chest', name: 'Грудь и трицепс', exerciseIds: ['ex-bench', 'ex-incline-bench', 'ex-tricep', 'ex-close-bench'] },
  { id: 'tpl-back', name: 'Спина и бицепс', exerciseIds: ['ex-pullups', 'ex-row', 'ex-seated-row', 'ex-curl'] },
  { id: 'tpl-legs', name: 'Ноги', exerciseIds: ['ex-squat', 'ex-legpress', 'ex-legcurl', 'ex-calves'] },
  { id: 'tpl-full', name: 'Всё тело', exerciseIds: ['ex-squat', 'ex-bench', 'ex-row', 'ex-overhead', 'ex-plank'] },
]

export function createDefaultData() {
  return {
    version: 1,
    exercises: BASE_EXERCISES.map((item) => ({ ...item })),
    templates: BASE_TEMPLATES.map((item) => ({ ...item, exerciseIds: [...item.exerciseIds] })),
    workouts: [],
    dayNotes: {},
    settings: { theme: 'light' },
  }
}

/** Примерная история, чтобы было на что посмотреть графики. Добавляется только по кнопке. */
export function createDemoData() {
  const data = createDefaultData()
  const plans = [
    { ids: ['ex-bench', 'ex-incline-bench', 'ex-tricep'], base: { 'ex-bench': 60, 'ex-incline-bench': 44, 'ex-tricep': 24 } },
    { ids: ['ex-squat', 'ex-legpress', 'ex-calves'], base: { 'ex-squat': 80, 'ex-legpress': 130, 'ex-calves': 40 } },
    { ids: ['ex-pullups', 'ex-row', 'ex-curl'], base: { 'ex-pullups': 0, 'ex-row': 55, 'ex-curl': 20 } },
  ]

  const start = new Date()
  start.setDate(start.getDate() - 56)

  for (let session = 0; session < 12; session += 1) {
    const plan = plans[session % plans.length]
    const date = new Date(start)
    date.setDate(date.getDate() + session * 5)
    const week = Math.floor(session / 3)
    const sets = []

    plan.ids.forEach((exerciseId, exerciseIndex) => {
      const base = plan.base[exerciseId]
      const weight = base === 0 ? 0 : Math.round((base + week * (2.5 + exerciseIndex)) * 2) / 2
      const reps = exerciseId === 'ex-pullups' ? 8 + Math.min(week, 4) : 8 + (session % 3)
      for (let setIndex = 0; setIndex < 3; setIndex += 1) {
        sets.push({
          id: `demo-${session}-${exerciseIndex}-${setIndex}`,
          exerciseId,
          weight: setIndex === 2 ? Math.max(0, weight - 2.5) : weight,
          reps: setIndex === 2 ? reps - 1 : reps,
          createdAt: date.getTime(),
        })
      }
    })

    data.workouts.push({
      id: `demo-workout-${session}`,
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      startedAt: date.toISOString(),
      finishedAt: date.toISOString(),
      templateId: session % 3 === 0 ? 'tpl-chest' : session % 3 === 1 ? 'tpl-legs' : 'tpl-back',
      notes: session === 3 ? 'Хорошая тренировка, прибавил в жиме.' : '',
      feeling: [4, 5, 4, 3, 5, 4][session % 6],
      sets,
    })
  }

  data.workouts.sort((a, b) => b.date.localeCompare(a.date) || (b.startedAt || '').localeCompare(a.startedAt || ''))
  return data
}
