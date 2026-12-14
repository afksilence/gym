import React, { useState } from 'react'
import { ClipboardList, Pencil, Play, Plus, Trash2, X } from 'lucide-react'
import ExercisePicker from '../components/ExercisePicker.jsx'
import Modal from '../components/Modal.jsx'
import { Card, EmptyState, PageHeader } from '../components/ui.jsx'
import { useApp } from '../state/AppContext.jsx'

export default function Templates({ startFromTemplate }) {
  const { data, actions } = useApp()
  const { templates, exercises } = data
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [exerciseIds, setExerciseIds] = useState([])

  const nameOf = (id) => exercises.find((exercise) => exercise.id === id)?.name || 'Упражнение'

  function openCreate() {
    setEditingId(null)
    setName('')
    setExerciseIds([])
    setModalOpen(true)
  }

  function openEdit(template) {
    setEditingId(template.id)
    setName(template.name)
    setExerciseIds([...template.exerciseIds])
    setModalOpen(true)
  }

  function save() {
    const trimmed = name.trim()
    if (!trimmed || !exerciseIds.length) return
    if (editingId) actions.updateTemplate(editingId, { name: trimmed, exerciseIds })
    else actions.addTemplate(trimmed, exerciseIds)
    setModalOpen(false)
  }

  function remove() {
    if (window.confirm('Удалить этот шаблон?')) {
      actions.deleteTemplate(editingId)
      setModalOpen(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Шаблоны тренировок"
        subtitle="Соберите программу один раз и начинайте её в один клик"
        action={<button className="btn btn-primary" onClick={openCreate} type="button"><Plus size={16} /> Создать шаблон</button>}
      />

      {templates.length ? (
        <div className="template-grid">
          {templates.map((template, index) => (
            <Card className="template-card" key={template.id}>
              <div className="template-card-head">
                <span className="template-number">{String(index + 1).padStart(2, '0')}</span>
                <h2>{template.name}</h2>
                <button className="icon-btn" onClick={() => openEdit(template)} title="Редактировать" type="button">
                  <Pencil size={15} />
                </button>
              </div>
              <ol className="template-exercises">
                {template.exerciseIds.map((id, exerciseIndex) => (
                  <li key={`${id}-${exerciseIndex}`}>{nameOf(id)}</li>
                ))}
              </ol>
              <button className="btn btn-soft btn-block" onClick={() => startFromTemplate(template.id)} type="button">
                <Play size={15} /> Начать тренировку
              </button>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState icon={ClipboardList} title="Шаблонов пока нет" text="Создайте шаблон и начинайте тренировку в один клик." />
        </Card>
      )}

      {modalOpen && (
        <Modal
          title={editingId ? 'Редактировать шаблон' : 'Новый шаблон'}
          subtitle="Добавьте упражнения в нужном порядке"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              {editingId && <button className="btn btn-danger-ghost" onClick={remove} type="button"><Trash2 size={15} /> Удалить</button>}
              <button className="btn btn-primary" onClick={save} type="button">Сохранить</button>
            </>
          }
        >
          <div className="form-field">
            <label htmlFor="template-name">Название</label>
            <input
              id="template-name"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Например, Грудь и спина"
              type="text"
            />
          </div>
          <div className="form-field">
            <label>Упражнения</label>
            <ExercisePicker
              excludeIds={exerciseIds}
              onSelect={(id) => setExerciseIds((prev) => (prev.includes(id) ? prev : [...prev, id]))}
              placeholder="Найти упражнение и добавить в шаблон…"
            />
          </div>
          <div className="template-editor-list">
            {exerciseIds.length ? exerciseIds.map((id, index) => (
              <div className="template-editor-item" key={`${id}-${index}`}>
                <span>{index + 1}. {nameOf(id)}</span>
                <button className="icon-btn" onClick={() => setExerciseIds((prev) => prev.filter((item, itemIndex) => itemIndex !== index))} type="button" title="Убрать">
                  <X size={15} />
                </button>
              </div>
            )) : <div className="picker-empty">Добавьте хотя бы одно упражнение</div>}
          </div>
        </Modal>
      )}
    </>
  )
}
