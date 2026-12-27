import type { Investment, RecordStatus } from './records'

export interface FinanceReport {
  income: { total: number; count: number }
  expenses: { total: number; count: number }
  /** Contributions only; costs are `invExpenses`. */
  invested: number
  invExpenses: number
  invReturned: number
  realizedPnl: number
  totalDeposited: number
  totalWithdrawn: number
  netSaved: number
  /** Income + realized profit or loss − expenses − investment costs. */
  netBalance: number
  availableCash: number
  expensesByCategory: { categoryId: string | null; categoryName: string | null; total: string }[]
}

export interface InvestmentsReport {
  total: number
  totalBudget: number
  totalInvested: number
  totalExpenses: number
  totalReturned: number
  totalExpectedReturn: number
  investments: Investment[]
}

export interface SavingsReport {
  total: number
  totalSaved: number
  totalTarget: number
  overallPct: number
  goals: { id: string; name: string; status: RecordStatus; pct: number }[]
}

export interface LifeAspectsReport {
  total: number
  lifeAreas: {
    id: string
    name: string
    goals: { total: number; active: number; completed: number }
    investments: { total: number; active: number; completed: number }
  }[]
  unlinkedGoals: number
  unlinkedInvs: number
}

export interface BudgetReport {
  total: number
  overCount: number
  totalPlanned: number
  totalSpent: number
  items: {
    id: string
    categoryName: string | null
    plannedBudget: string
    actualSpent: string
    usedPct: number
    isOver: boolean
  }[]
}
