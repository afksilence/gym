import React, { useMemo, useState } from 'react'
import { Dumbbell, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import Modal from '../components/Modal.jsx'
import { Card, EmptyState, PageHeader } from '../components/ui.jsx'
import { CATEGORIES } from '../data/seed.js'
import { exerciseSummaries } from '../lib/analytics.js'
import { formatDate, formatNum, normalizeText } from '../lib/utils.js'
import { useApp } from '../state/AppContext.jsx'

export default function Exercises() {
  const { data, actions } = useApp()
  const { exercises, workouts } = data
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [newCategory, setNewCategory] = useState('Другое')

  const stats = useMemo(() => {
    const map = new Map()
    exerciseSummaries(workouts).forEach((summary) => map.set(summary.exerciseId, summary))
    return map
  }, [workouts])

  const filtered = exercises
    .filter((exercise) => category === 'all' || exercise.category === category)
    .filter((exercise) => normalizeText(exercise.name).includes(normalizeText(query.trim())))
    .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))

  function openCreate() {
    setEditingId(null)
    setName('')
    setNewCategory('Другое')
    setModalOpen(true)
  }

  function openEdit(exercise) {
    setEditingId(exercise.id)
    setName(exercise.name)
    setNewCategory(exercise.category)
    setModalOpen(true)
  }

  function save() {
    const trimmed = name.trim()
    if (!trimmed) return
    if (editingId) actions.updateExercise(editingId, { name: trimmed, category: newCategory })
    else actions.addExercise(trimmed, newCategory)
    setModalOpen(false)
  }

  function remove() {
    const usage = stats.get(editingId)?.setsCount || 0
    const message = usage
      ? `Упражнение используется в ${usage} подходах. История тренировок останется, но название пропадёт. Удалить?`
      : 'Удалить упражнение?'
    if (window.confirm(message)) {
      actions.deleteExercise(editingId)
      setModalOpen(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Упражнения"
        subtitle="Базовый список уже готов — добавляйте свои при необходимости"
        action={<button className="btn btn-primary" onClick={openCreate} type="button"><Plus size={16} /> Добавить упражнение</button>}
      />

      <Card className="panel filter-panel">
        <div className="filter-row">
          <label className="filter-group grow">
            <span>Поиск</span>
            <div className={`input-with-icon ${query ? 'has-value' : ''}`}>
              {!query && <Search size={16} />}
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Название упражнения" type="text" />
            </div>
          </label>
          <label className="filter-group">
            <span>Категория</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">Все категории</option>
              {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </Card>

      {filtered.length ? (
        <div className="exercise-grid">
          {filtered.map((exercise) => {
            const summary = stats.get(exercise.id)
            return (
              <button className="exercise-tile" key={exercise.id} onClick={() => openEdit(exercise)} type="button">
                <div className="exercise-tile-head">
                  <span className="exercise-tile-icon"><Dumbbell size={18} /></span>
                  <span className="badge badge-neutral">{exercise.category}</span>
                </div>
                <h3>{exercise.name}</h3>
                <div className="exercise-tile-stats">
                  <span>Последний вес <strong>{summary ? `${formatNum(summary.lastWeight)} кг` : '—'}</strong></span>
                  <span>Лучший 1ПМ <strong>{summary ? `${formatNum(summary.best1RM)} кг` : '—'}</strong></span>
                  <span>Подходов <strong>{summary?.setsCount || 0}</strong></span>
                </div>
                <div className="exercise-tile-foot">
                  <span>{summary ? `Последний раз: ${formatDate(summary.lastDate)}` : 'Ещё не выполнялось'}</span>
                  <Pencil size={14} />
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <Card>
          <EmptyState icon={Dumbbell} title="Упражнения не найдены" text="Измените фильтры или добавьте своё упражнение." />
        </Card>
      )}

      {modalOpen && (
        <Modal
          title={editingId ? 'Редактировать упражнение' : 'Новое упражнение'}
          subtitle="Название и категория — чтобы легко находить упражнение в тренировке"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              {editingId && <button className="btn btn-danger-ghost" onClick={remove} type="button"><Trash2 size={15} /> Удалить</button>}
              <button className="btn btn-primary" onClick={save} type="button">Сохранить</button>
            </>
          }
        >
          <div className="form-field">
            <label htmlFor="exercise-name">Название</label>
            <input
              id="exercise-name"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && save()}
              placeholder="Например, Жим гантелей сидя"
              type="text"
            />
          </div>
          <div className="form-field">
            <label htmlFor="exercise-category">Категория</label>
            <select id="exercise-category" value={newCategory} onChange={(event) => setNewCategory(event.target.value)}>
              {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </Modal>
      )}
    </>
  )
}
