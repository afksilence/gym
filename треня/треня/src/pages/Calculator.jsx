import React, { useState } from 'react'
import { Calculator as CalculatorIcon, Info, TrendingUp } from 'lucide-react'
import { Card, PageHeader } from '../components/ui.jsx'
import { calculate1RM, ONE_RM_FORMULAS, PERCENTAGES, roundToPlates } from '../lib/oneRM.js'
import { formatNum } from '../lib/utils.js'

const REP_PRESETS = [3, 5, 8, 10, 12]

const PERCENT_HINTS = {
  50: 'разминка',
  60: 'лёгкая работа',
  70: 'объём',
  75: 'умеренная нагрузка',
  80: 'силовая работа',
  85: 'тяжёлые подходы',
  90: 'около максимума',
  95: 'пиковый вес',
}

export default function Calculator() {
  const [weight, setWeight] = useState('60')
  const [reps, setReps] = useState('8')
  const [formulaId, setFormulaId] = useState('epley')

  const result = calculate1RM(weight, reps, formulaId)
  const epley = calculate1RM(weight, reps, 'epley')
  const valid = result !== null

  return (
    <>
      <PageHeader title="Калькулятор 1ПМ" subtitle="Примерный одноповторный максимум по весу и числу повторений" />

      <div className="calculator-grid">
        <Card className="panel calculator-panel">
          <div className="panel-header">
            <div>
              <h2>Результат подхода</h2>
              <p>Введите вес и число повторений в последнем подходе</p>
            </div>
            <CalculatorIcon size={18} className="muted-icon" />
          </div>

          <div className="calc-form">
            <div className="form-field">
              <label htmlFor="calc-weight">Вес, кг</label>
              <input
                id="calc-weight"
                type="number"
                min="0"
                step="0.5"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="Например, 60"
              />
            </div>
            <div className="form-field">
              <label htmlFor="calc-reps">Повторения</label>
              <input
                id="calc-reps"
                type="number"
                min="1"
                step="1"
                value={reps}
                onChange={(event) => setReps(event.target.value)}
                placeholder="Например, 8"
              />
              <div className="rep-presets">
                {REP_PRESETS.map((value) => (
                  <button
                    className={Number(reps) === value ? 'active' : ''}
                    key={value}
                    onClick={() => setReps(String(value))}
                    type="button"
                  >
                    {value} повт.
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="form-field">
            <label>Формула расчёта</label>
            <div className="segmented formula-tabs">
              {ONE_RM_FORMULAS.map((item) => (
                <button
                  className={formulaId === item.id ? 'active' : ''}
                  key={item.id}
                  onClick={() => setFormulaId(item.id)}
                  type="button"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="calc-result">
            <span>Примерный 1ПМ</span>
            <strong>{valid ? formatNum(result) : '—'}<small> кг</small></strong>
            {valid && epley && formulaId !== 'epley' && (
              <span className="calc-result-hint">По Эппли: {formatNum(epley)} кг</span>
            )}
          </div>

          {Number(reps) > 10 && (
            <div className="calc-warning">
              <Info size={15} />
              При более чем 10 повторениях формулы дают неточную оценку — ориентируйтесь на результаты 1–10 повторений.
            </div>
          )}
          {!valid && (
            <div className="calc-warning">
              <Info size={15} />
              Введите вес больше нуля и число повторений от 1.
            </div>
          )}
        </Card>

        <div className="calculator-side">
          <Card className="panel">
            <div className="panel-header">
              <div>
                <h2>Сравнение формул</h2>
                <p>Нажмите на строку, чтобы выбрать формулу</p>
              </div>
            </div>
            {valid ? (
              <div className="table-wrap">
                <table className="data-table formula-table">
                  <thead>
                    <tr>
                      <th>Формула</th>
                      <th>Расчёт</th>
                      <th>1ПМ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ONE_RM_FORMULAS.map((item) => {
                      const value = calculate1RM(weight, reps, item.id)
                      return (
                        <tr
                          className={formulaId === item.id ? 'selected' : ''}
                          key={item.id}
                          onClick={() => setFormulaId(item.id)}
                        >
                          <td><strong>{item.name}</strong></td>
                          <td className="formula-expression">{item.formula}</td>
                          <td>{value === null ? '—' : `${formatNum(value)} кг`}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted-text">Заполните вес и повторения, чтобы увидеть сравнение.</p>
            )}
          </Card>

          <Card className="panel">
            <div className="panel-header">
              <div>
                <h2>Проценты от 1ПМ</h2>
                <p>Рабочие веса, округлённые до ближайших 2,5 кг</p>
              </div>
              <TrendingUp size={17} className="muted-icon" />
            </div>
            {valid ? (
              <div className="percent-grid">
                {PERCENTAGES.map((percent) => (
                  <div className="percent-item" key={percent}>
                    <span>{percent}%</span>
                    <strong>{formatNum(roundToPlates((result * percent) / 100))} кг</strong>
                    <small>{PERCENT_HINTS[percent]}</small>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-text">Рассчитайте 1ПМ, чтобы увидеть проценты.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
