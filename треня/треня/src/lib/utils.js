export function normalizeText(text) {
  return String(text).toLowerCase().replace(/ё/g, 'е')
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function localDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseLocalDate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(str, amount) {
  const d = parseLocalDate(str)
  d.setDate(d.getDate() + amount)
  return localDate(d)
}

export function formatDate(str, options = { day: 'numeric', month: 'long' }) {
  if (!str) return '—'
  return parseLocalDate(str).toLocaleDateString('ru-RU', options)
}

export function formatWeekday(str) {
  return parseLocalDate(str).toLocaleDateString('ru-RU', { weekday: 'short' })
}

export function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export function plural(count, forms) {
  const n = Math.abs(count) % 100
  const n1 = n % 10
  if (n > 10 && n < 20) return forms[2]
  if (n1 > 1 && n1 < 5) return forms[1]
  if (n1 === 1) return forms[0]
  return forms[2]
}

export function formatNum(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return Number(value).toLocaleString('ru-RU', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : digits,
    maximumFractionDigits: digits,
  })
}

export function volume(weight, reps) {
  return (Number(weight) || 0) * (Number(reps) || 0)
}

export function formatVolume(value) {
  if (value >= 1000) return `${formatNum(value / 1000)} т`
  return `${formatNum(value)} кг`
}

/** Примерный 1ПМ по формуле Эппли. */
export function epley1RM(weight, reps) {
  const w = Number(weight) || 0
  const r = Number(reps) || 0
  if (!w || r <= 0) return 0
  if (r === 1) return w
  return w * (1 + r / 30)
}

export function sumBy(items, fn) {
  return items.reduce((acc, item) => acc + (Number(fn(item)) || 0), 0)
}

export function monthMatrix(year, month) {
  const first = new Date(year, month, 1)
  const startOffset = (first.getDay() + 6) % 7 // понедельник — первый день
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < startOffset; i += 1) cells.push(null)
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function relativeDate(str) {
  if (!str) return ''
  const today = localDate()
  if (str === today) return 'Сегодня'
  if (str === addDays(today, -1)) return 'Вчера'
  return formatDate(str)
}
