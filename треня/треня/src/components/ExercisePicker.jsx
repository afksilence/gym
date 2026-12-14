import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Dumbbell, Plus, Search } from 'lucide-react'
import { CATEGORIES } from '../data/seed.js'
import { useApp } from '../state/AppContext.jsx'

const normalize = (text) => String(text).toLowerCase().replace(/ё/g, 'е')

export default function ExercisePicker({ onSelect, excludeIds = [], placeholder = 'Найти упражнение…', autoFocus = false }) {
  const { data, actions } = useApp()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('Другое')
  const containerRef = useRef(null)

  useEffect(() => {
    const handler = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return data.exercises
      .filter((exercise) => !excludeIds.includes(exercise.id))
      .filter((exercise) => !q || normalize(exercise.name).includes(q) || normalize(exercise.category).includes(q))
      .slice(0, 8)
  }, [data.exercises, query, excludeIds])

  const exactExists = data.exercises.some((exercise) => normalize(exercise.name) === normalize(query.trim()))

  function pick(id) {
    onSelect(id)
    setQuery('')
    setOpen(false)
    setCreating(false)
    setNewName('')
  }

  function createExercise() {
    const name = (newName || query).trim()
    if (!name) return
    const id = actions.addExercise(name, newCategory)
    pick(id)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      if (creating) createExercise()
      else if (filtered.length) pick(filtered[0].id)
      else if (query.trim() && !exactExists) createExercise()
    }
  }

  return (
    <div className="exercise-picker" ref={containerRef}>
      <div className={`input-with-icon ${query ? 'has-value' : ''}`}>
        {!query && <Search size={16} />}
        <input
          value={query}
          autoFocus={autoFocus}
          onChange={(event) => {
            setQuery(event.target.value)
            setCreating(false)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          type="text"
        />
      </div>

      {open && (
        <div className="picker-dropdown">
          {creating ? (
            <div className="picker-create">
              <input
                autoFocus
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Название упражнения"
                type="text"
              />
              <select value={newCategory} onChange={(event) => setNewCategory(event.target.value)}>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <button className="btn btn-primary btn-sm" onClick={createExercise} type="button">Добавить</button>
            </div>
          ) : (
            <>
              <div className="picker-list">
                {filtered.map((exercise) => (
                  <button className="picker-item" key={exercise.id} onClick={() => pick(exercise.id)} type="button">
                    <Dumbbell size={15} />
                    <span className="picker-item-text">
                      <strong>{exercise.name}</strong>
                      <small>{exercise.category}</small>
                    </span>
                  </button>
                ))}
                {filtered.length === 0 && <div className="picker-empty">Ничего не найдено</div>}
              </div>
              <div className="picker-actions">
                <button className="picker-create-link" onClick={() => setCreating(true)} type="button">
                  <Plus size={15} /> Новое упражнение
                </button>
                {query.trim() && !exactExists && (
                  <button className="picker-create-link" onClick={createExercise} type="button">
                    <Plus size={15} /> Добавить «{query.trim()}»
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
