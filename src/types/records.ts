export type RecordStatus = 'active' | 'completed' | 'paused' | 'cancelled'
export type Priority = 'low' | 'medium' | 'high'

export interface Target {
  id: string
  title: string
  description: string | null
  priority: Priority
  status: RecordStatus
  /** Averaged by the API from linked savings and investments. */
  progress: number
  targetDate: string | null
  lifeAreaId: string | null
}

export interface Saving {
  id: string
  personalGoalId: string | null
  name: string
  description: string | null
  targetAmount: string
  savedAmount: string
  deadline: string | null
  status: RecordStatus
}

export interface Deposit {
  id: string
  savingGoalId: string
  type: 'deposit' | 'withdrawal'
  amount: string
  description: string | null
  depositDate: string
}

export interface Investment {
  id: string
  name: string
  description: string | null
  plannedBudget: string | null
  amountSpent: string
  amountReturned: string
  amountExpenses: string
  expectedReturn: string | null
  status: RecordStatus
  progress: number
  startDate: string | null
  targetDate: string | null
  personalGoalId: string | null
  lifeAreaId: string | null
}

export interface InvestmentEntry {
  id: string
  investmentId: string
  /** `realized_pnl` is written by the API when an investment is closed. */
  entryType: 'contribution' | 'expense' | 'return' | 'note' | 'realized_pnl'
  amount: string | null
  description: string | null
  entryDate: string
}

export interface LifeAspect {
  id: string
  name: string
  description: string | null
  icon: string | null
  color: string | null
}
