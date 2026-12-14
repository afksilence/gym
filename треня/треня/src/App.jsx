import React, { lazy, Suspense, useState } from 'react'
import {
  Calculator as CalculatorIcon,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  History,
  LayoutDashboard,
  Monitor,
  MoreHorizontal,
  Moon,
  Play,
  Plus,
  Settings as SettingsIcon,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react'
import Calendar from './pages/Calendar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Exercises from './pages/Exercises.jsx'
import HistoryPage from './pages/History.jsx'
import Settings from './pages/Settings.jsx'
import Templates from './pages/Templates.jsx'
import Workout from './pages/Workout.jsx'
import { AppProvider, useApp } from './state/AppContext.jsx'

const Progress = lazy(() => import('./pages/Progress.jsx'))
const Calculator = lazy(() => import('./pages/Calculator.jsx'))

const NAV = [
  { id: 'dashboard', label: 'Обзор', icon: LayoutDashboard },
  { id: 'workout', label: 'Тренировка', icon: Dumbbell },
  { id: 'history', label: 'История', icon: History },
  { id: 'progress', label: 'Прогресс', icon: TrendingUp },
  { id: 'calculator', label: 'Калькулятор 1ПМ', icon: CalculatorIcon },
  { id: 'exercises', label: 'Упражнения', icon: ClipboardList },
  { id: 'templates', label: 'Шаблоны', icon: ClipboardList },
  { id: 'calendar', label: 'Календарь', icon: CalendarDays },
  { id: 'settings', label: 'Настройки', icon: SettingsIcon },
]

const MORE_PAGES = ['history', 'calculator', 'exercises', 'templates', 'settings']

const MOBILE_NAV = [
  { id: 'dashboard', label: 'Обзор', icon: LayoutDashboard },
  { id: 'workout', label: 'Тренировка', icon: Dumbbell },
  { id: 'progress', label: 'Прогресс', icon: TrendingUp },
  { id: 'calendar', label: 'Календарь', icon: CalendarDays },
  { id: 'more', label: 'Ещё', icon: MoreHorizontal },
]

function Shell() {
  const { data, draft, actions, resolvedTheme } = useApp()
  const [page, setPage] = useState('dashboard')
  const [workoutToOpen, setWorkoutToOpen] = useState(null)
  const [selectedExerciseId, setSelectedExerciseId] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)

  function goTo(next) {
    setPage(next)
    setMobileNav(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openWorkout(id) {
    setWorkoutToOpen(id)
    goTo('history')
  }

  function openExercise(id) {
    setSelectedExerciseId(id)
    goTo('progress')
  }

  function startFromTemplate(templateId) {
    actions.startWorkout(templateId)
    goTo('workout')
  }

  function toggleTheme() {
    actions.setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const ThemeIcon = resolvedTheme === 'dark' ? Sun : Moon

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Dumbbell size={20} strokeWidth={2} /></div>
          <div>
            <strong>ТРЕНЯ</strong>
            <span>трекер тренировок</span>
          </div>
          <button className="icon-btn sidebar-close" onClick={() => setMobileNav(false)} type="button" aria-label="Закрыть меню">
            <X size={18} />
          </button>
        </div>

        <nav className="nav">
          {NAV.map((item) => (
            <button
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              key={item.id}
              onClick={() => goTo(item.id)}
              type="button"
            >
              <item.icon size={18} strokeWidth={1.8} />
              <span>{item.label}</span>
              {item.id === 'workout' && draft && <i className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <span>Ваш прогресс — в ваших руках</span>
        </div>
      </aside>

      {mobileNav && <div className="mobile-overlay" onClick={() => setMobileNav(false)} />}

      <div className="main-area">
        <header className="topbar">
          <button className="topbar-brand" onClick={() => goTo('dashboard')} type="button">
            <span className="topbar-brand-mark"><Dumbbell size={16} strokeWidth={2} /></span>
            <strong>ТРЕНЯ</strong>
          </button>
          <div className="topbar-right">
            <button className="icon-btn" onClick={toggleTheme} title="Переключить тему" type="button">
              <ThemeIcon size={18} />
            </button>
            {!draft && (
              <button className="btn btn-primary btn-sm" onClick={() => { actions.startWorkout(); goTo('workout') }} type="button">
                <Plus size={15} /> Тренировка
              </button>
            )}
          </div>
        </header>

        {draft && page !== 'workout' && (
          <button className="draft-banner" onClick={() => goTo('workout')} type="button">
            <Play size={15} />
            <span>Тренировка в процессе · {draft.sets.length} подходов</span>
            <span className="draft-banner-link">Продолжить →</span>
          </button>
        )}

        <main className="content">
          <Suspense fallback={<div className="loading-state">Загрузка…</div>}>
            {page === 'dashboard' && <Dashboard goTo={goTo} openWorkout={openWorkout} openExercise={openExercise} />}
            {page === 'workout' && <Workout goTo={goTo} />}
            {page === 'history' && <HistoryPage workoutToOpen={workoutToOpen} setWorkoutToOpen={setWorkoutToOpen} />}
            {page === 'progress' && <Progress selectedExerciseId={selectedExerciseId} setSelectedExerciseId={setSelectedExerciseId} openWorkout={openWorkout} />}
            {page === 'calculator' && <Calculator />}
            {page === 'exercises' && <Exercises />}
            {page === 'templates' && <Templates startFromTemplate={startFromTemplate} />}
            {page === 'calendar' && <Calendar openWorkout={openWorkout} />}
            {page === 'settings' && <Settings />}
          </Suspense>
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Основная навигация">
        {MOBILE_NAV.map((item) => (
          <button
            className={`mobile-nav-item ${page === item.id || (item.id === 'more' && MORE_PAGES.includes(page)) ? 'active' : ''}`}
            key={item.id}
            onClick={() => (item.id === 'more' ? setMobileNav(true) : goTo(item.id))}
            type="button"
          >
            <span className="mobile-nav-icon">
              <item.icon size={20} strokeWidth={1.8} />
              {item.id === 'workout' && draft && <i className="nav-dot" />}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
