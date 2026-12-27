import type { Investment, Saving } from '@/types/records'

/** Amounts arrive as decimal strings, and may be missing. */
export const toNumber = (amount: string | number | null | undefined) => Number(amount ?? 0) || 0

export const sumBy = <T>(items: T[], amount: (item: T) => string | number | null) =>
  items.reduce((total, item) => total + toNumber(amount(item)), 0)

/** Percentage of `whole`, or 0 when there is no whole to measure against. Not capped at 100. */
export const percentOf = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0)

export const savingProgress = (saving: Saving) =>
  Math.min(percentOf(toNumber(saving.savedAmount), toNumber(saving.targetAmount)), 100)

export function investmentFigures(investment: Investment) {
  const contributed = toNumber(investment.amountSpent)
  const costs = toNumber(investment.amountExpenses)
  const returned = toNumber(investment.amountReturned)
  const planned = toNumber(investment.plannedBudget)
  const putIn = contributed + costs
  return {
    contributed,
    costs,
    returned,
    planned,
    expected: toNumber(investment.expectedReturn),
    putIn,
    result: returned - putIn,
    overBudget: planned > 0 ? Math.max(putIn - planned, 0) : 0,
  }
}

/** Whole days until the target date, for investments that are still running. */
export function daysLeft(investment: Investment): number | null {
  if (!investment.targetDate || investment.status === 'completed' || investment.status === 'cancelled') return null
  return Math.round((new Date(investment.targetDate).getTime() - Date.now()) / 86_400_000)
}

export function dueLabel(days: number) {
  if (days < 0) return `${-days} ${days === -1 ? 'day' : 'days'} overdue`
  if (days === 0) return 'Due today'
  if (days <= 7) return `Due in ${days} ${days === 1 ? 'day' : 'days'}`
  return `${days} days left`
}

export type BudgetState = 'over' | 'near' | 'ok'

/** Over the limit, near it (80% or more), or fine. */
export function budgetState(spent: number, limit: number): BudgetState {
  if (spent > limit) return 'over'
  return percentOf(spent, limit) >= 80 ? 'near' : 'ok'
}

export const BUDGET_FILL = { over: 'bad', near: 'warn', ok: 'brand' } as const

export const todayIso = () => new Date().toISOString().slice(0, 10)

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`
