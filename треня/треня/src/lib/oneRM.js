export const ONE_RM_FORMULAS = [
  {
    id: 'epley',
    name: 'Эппли',
    formula: 'вес × (1 + повторы / 30)',
    calc: (weight, reps) => weight * (1 + reps / 30),
  },
  {
    id: 'brzycki',
    name: 'Бжицки',
    formula: 'вес × 36 / (37 − повторы)',
    calc: (weight, reps) => (reps >= 37 ? null : (weight * 36) / (37 - reps)),
  },
  {
    id: 'lombardi',
    name: 'Ломбарди',
    formula: 'вес × повторы^0,1',
    calc: (weight, reps) => weight * Math.pow(reps, 0.1),
  },
  {
    id: 'oconnor',
    name: "О'Коннор",
    formula: 'вес × (1 + повторы / 40)',
    calc: (weight, reps) => weight * (1 + reps / 40),
  },
]

export function calculate1RM(weight, reps, formulaId = 'epley') {
  const w = Number(weight)
  const r = Number(reps)
  if (!Number.isFinite(w) || !Number.isFinite(r) || w <= 0 || r < 1) return null
  const formula = ONE_RM_FORMULAS.find((item) => item.id === formulaId) || ONE_RM_FORMULAS[0]
  const result = formula.calc(w, r)
  return result !== null && Number.isFinite(result) ? result : null
}

export const PERCENTAGES = [50, 60, 70, 75, 80, 85, 90, 95]

export function roundToPlates(value) {
  return Math.round(value / 2.5) * 2.5
}
