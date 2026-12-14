import React, { useRef, useState } from 'react'
import { Database, Download, HardDrive, Moon, RotateCcw, Sparkles, Sun, Upload } from 'lucide-react'
import { Card, PageHeader } from '../components/ui.jsx'
import { downloadJson, readJsonFile } from '../lib/storage.js'
import { useApp } from '../state/AppContext.jsx'

const THEMES = [
  { value: 'light', label: 'Светлая', icon: Sun },
  { value: 'dark', label: 'Тёмная', icon: Moon },
  { value: 'system', label: 'Как в системе', icon: Database },
]

export default function Settings() {
  const { data, actions, resolvedTheme } = useApp()
  const fileRef = useRef(null)
  const [message, setMessage] = useState('')

  async function handleImport(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const imported = await readJsonFile(file)
      if (window.confirm(`Загрузить ${imported.workouts.length} тренировок? Текущие данные будут заменены.`)) {
        actions.replaceData(imported)
        setMessage('Данные успешно загружены.')
      }
    } catch (error) {
      setMessage(error.message)
    }
    event.target.value = ''
  }

  return (
    <>
      <PageHeader title="Настройки" subtitle="Внешний вид и управление данными" />

      {message && <div className="notice" role="status">{message}<button className="icon-btn" onClick={() => setMessage('')} type="button">×</button></div>}

      <Card className="panel">
        <div className="panel-header">
          <div>
            <h2>Тема оформления</h2>
            <p>Сейчас активна {resolvedTheme === 'dark' ? 'тёмная' : 'светлая'} тема</p>
          </div>
        </div>
        <div className="theme-options">
          {THEMES.map((item) => (
            <button
              className={`theme-option ${data.settings.theme === item.value ? 'active' : ''}`}
              key={item.value}
              onClick={() => actions.setTheme(item.value)}
              type="button"
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="panel">
        <div className="panel-header">
          <div>
            <h2>Данные</h2>
            <p>Хранятся в этом браузере. Регулярно делайте выгрузку — это ваша страховка.</p>
          </div>
        </div>
        <div className="data-stats">
          <div><span>Тренировок</span><strong>{data.workouts.length}</strong></div>
          <div><span>Упражнений</span><strong>{data.exercises.length}</strong></div>
          <div><span>Шаблонов</span><strong>{data.templates.length}</strong></div>
        </div>
        <div className="settings-actions">
          <button className="btn btn-soft" onClick={() => { downloadJson(data); setMessage('Файл с данными скачан.') }} type="button">
            <Download size={16} /> Выгрузить JSON
          </button>
          <button className="btn btn-soft" onClick={() => fileRef.current?.click()} type="button">
            <Upload size={16} /> Загрузить JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImport} hidden />
        </div>
      </Card>

      <Card className="panel">
        <div className="panel-header">
          <div>
            <h2>Демо-данные и сброс</h2>
            <p>Чтобы посмотреть, как работают графики, или начать с чистого листа</p>
          </div>
        </div>
        <div className="settings-actions">
          <button
            className="btn btn-ghost"
            onClick={() => {
              if (window.confirm('Заменить текущие данные примерной историей тренировок?')) {
                actions.loadDemo()
                setMessage('Демо-данные загружены.')
              }
            }}
            type="button"
          >
            <Sparkles size={16} /> Загрузить демо
          </button>
          <button
            className="btn btn-danger-ghost"
            onClick={() => {
              if (window.confirm('Удалить все тренировки и вернуть базовый список упражнений?')) {
                actions.resetData()
                setMessage('Данные сброшены.')
              }
            }}
            type="button"
          >
            <RotateCcw size={16} /> Сбросить всё
          </button>
        </div>
      </Card>

      <Card className="panel info-panel">
        <HardDrive size={18} />
        <div>
          <h3>О хранении данных</h3>
          <p>
            Сейчас всё хранится локально в браузере на этом устройстве. Приложение спроектировано так,
            чтобы позже подключить облачную синхронизацию (Supabase) и открывать одну и ту же историю
            на компьютере и телефоне — без переделки интерфейса.
          </p>
        </div>
      </Card>
    </>
  )
}
