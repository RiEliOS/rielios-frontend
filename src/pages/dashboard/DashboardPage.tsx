import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Target as TargetIcon, TriangleAlert } from 'lucide-react'
import expensesIcon from '@/assets/expenses.png'
import financeIcon from '@/assets/finance.png'
import investmentIcon from '@/assets/investment.png'
import savingsIcon from '@/assets/savings.png'
import targetsIcon from '@/assets/targets.png'
import AppButton from '@/components/kit/AppButton'
import { BigNumber, Card, CardGrid, CardHeader, RowList } from '@/components/kit/Card'
import { Meter } from '@/components/kit/Meter'
import PageHeader from '@/components/kit/PageHeader'
import Pill from '@/components/kit/Pill'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import Tile from '@/components/kit/Tile'
import { useCurrencyFormat, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useDateFormat } from '@/hooks/useDateFormat'
import {
  financeReportQuery, useBudgets, useCategories, useExpenses, useIncome, useInvestments, useSavings, useTargets,
} from '@/hooks/useRecords'
import {
  BUDGET_FILL, budgetState, daysLeft, dueLabel, investmentFigures, percentOf, plural, savingProgress, sumBy, toNumber,
} from '@/lib/records'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth.store'
import { useMonthStore } from '@/store/month.store'
import { useRecordDialog } from '@/store/record-dialog.store'
import type { Category, Expense, Income, MonthlyBudget } from '@/types/finance'
import type { Investment, Saving, Target } from '@/types/records'
import MoneyPanel from './MoneyPanel'
import SpendingChart from './SpendingChart'

const MAX_TRANSACTIONS = 8

export default function DashboardPage() {
  const { timeZone } = useDateFormat()
  const user = useAuthStore((s) => s.user)
  const openDialog = useRecordDialog((s) => s.openDialog)

  const now = new Date()
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = user?.profile?.fullName?.split(' ')[0]
  const today = now.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone,
  })

  return (
    <>
      <PageHeader title={firstName ? `${greeting}, ${firstName}` : greeting} subtitle={today}>
        <AppButton variant="plain" onClick={() => openDialog({ kind: 'income' })}>
          <ArrowDown className="size-5" aria-hidden="true" />
          Add income
        </AppButton>
        <AppButton variant="plain" onClick={() => openDialog({ kind: 'expense' })}>
          <ArrowUp className="size-5" aria-hidden="true" />
          Add expense
        </AppButton>
      </PageHeader>
      <DashboardContent />
    </>
  )
}

function DashboardContent() {
  const { selectedMonth, selectedYear } = useMonthStore()
  const openDialog = useRecordDialog((s) => s.openDialog)
  const report = useQuery(financeReportQuery(selectedMonth, selectedYear))
  const income = useIncome()
  const expenses = useExpenses()
  const budgets = useBudgets()
  const categories = useCategories()
  const savings = useSavings()
  const investments = useInvestments()
  const targets = useTargets()

  const queries = [report, income, expenses, budgets, categories, savings, investments, targets]
  if (queries.some((q) => q.isLoadingError)) {
    return <LoadError what="Your dashboard" onRetry={() => queries.forEach((q) => q.isError && q.refetch())} />
  }
  if (
    !report.data || !income.data || !expenses.data || !budgets.data ||
    !categories.data || !savings.data || !investments.data || !targets.data
  ) {
    return <DashboardSkeleton />
  }

  // Income and expenses cover the selected month only, so this is also an empty month with nothing else to show.
  const hasNothing =
    [income, expenses, budgets, savings, investments, targets].every((q) => q.data?.length === 0)
  if (hasNothing) {
    return (
      <EmptyState
        icon={financeIcon}
        title="Start with one number"
        description="Add an income or expense and your month will take shape here."
        action={{ label: 'Add income', onClick: () => openDialog({ kind: 'income' }) }}
      />
    )
  }

  const monthBudgets = budgets.data.filter((b) => b.month === selectedMonth && b.year === selectedYear)
  const active = <T extends { status: string }>(records: T[]) => records.filter((r) => r.status === 'active')

  return (
    <>
      <MoneyPanel report={report.data} />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <SpendingCard expenses={expenses.data} budgets={monthBudgets} total={report.data.expenses.total} />
        <BudgetsCard budgets={monthBudgets} categories={categories.data} />
      </div>
      <CardGrid>
        <SavingsCard savings={active(savings.data)} />
        <InvestmentsCard investments={active(investments.data)} />
        <TargetsCard targets={active(targets.data)} savings={savings.data} investments={investments.data} />
      </CardGrid>
      <TransactionsCard income={income.data} expenses={expenses.data} categories={categories.data} />
    </>
  )
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading your dashboard" className="flex flex-col gap-4 sm:gap-5">
      <Skeleton className="h-[300px] rounded-[22px]" />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <Skeleton className="h-[380px]" />
        <Skeleton className="h-[380px]" />
      </div>
      <CardGrid>{[1, 2, 3].map((i) => <Skeleton key={i} className="h-60" />)}</CardGrid>
    </div>
  )
}

function SpendingCard({ expenses, budgets, total }: { expenses: Expense[]; budgets: MonthlyBudget[]; total: number }) {
  const fmt = useCurrencyFormat()
  const { selectedMonth, selectedYear, monthName, isCurrentMonth } = useMonthStore()

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate()
  // The line stops today in the current month, or later if an expense is dated ahead.
  const lastSpentDay = Math.max(1, ...expenses.map((e) => Number(e.spentDate.slice(8, 10))))
  const lastDay = isCurrentMonth() ? Math.max(new Date().getDate(), lastSpentDay) : daysInMonth
  const totals = Array.from({ length: lastDay }, (_, i) =>
    sumBy(expenses.filter((e) => Number(e.spentDate.slice(8, 10)) <= i + 1), (e) => e.amount),
  )

  const budget = sumBy(budgets, (b) => b.plannedBudget)
  const left = budget - sumBy(budgets, (b) => b.actualSpent)

  return (
    <Card>
      <CardHeader
        icon={expensesIcon}
        title={`Spending in ${monthName()}`}
        link={{ to: '/finance?tab=expenses', label: 'See expenses' }}
      />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <BigNumber>{fmt(total)}</BigNumber>
          <p className="text-[13px] text-ink-2">{isCurrentMonth() ? 'spent so far' : 'spent in total'}</p>
        </div>
        {budget > 0 && (
          <p className="text-ink-2">
            <span className="font-semibold text-ink tabular-nums">{fmt(Math.abs(left))}</span>{' '}
            {left < 0 ? 'over the' : 'left of'} {fmt(budget)} budgeted
          </p>
        )}
      </div>
      <SpendingChart totals={totals} daysInMonth={daysInMonth} budget={budget} month={monthName().slice(0, 3)} />
    </Card>
  )
}

function BudgetsCard({ budgets, categories }: { budgets: MonthlyBudget[]; categories: Category[] }) {
  const fmt = useCurrencyFormat()
  const rows = budgets
    .map((b) => {
      const spent = toNumber(b.actualSpent)
      const limit = toNumber(b.plannedBudget)
      return {
        id: b.id,
        name: categories.find((c) => c.id === b.categoryId)?.name ?? 'Deleted category',
        left: limit - spent,
        used: percentOf(spent, limit),
        state: budgetState(spent, limit),
      }
    })
    .sort((a, b) => b.used - a.used)
    .slice(0, 5)

  return (
    <Card>
      <CardHeader icon={financeIcon} title="Budgets" link={{ to: '/finance?tab=budgets', label: 'See budgets' }} />
      {rows.length === 0 ? (
        <p className="text-ink-2">No budgets for this month. Set one to see how close you are to it.</p>
      ) : (
        <ul className={cn('flex flex-1 flex-col gap-[17px]', rows.length === 5 && 'justify-between')}>
          {rows.map((b) => (
            <li key={b.id}>
              <Meter
                label={b.name}
                value={b.used}
                fill={BUDGET_FILL[b.state]}
                detail={
                  b.state === 'over' ? (
                    <Pill tone="bad" icon={TriangleAlert}>{fmt(-b.left)} over</Pill>
                  ) : b.state === 'near' ? (
                    <Pill tone="warn">Near limit, {fmt(b.left)} left</Pill>
                  ) : (
                    <span className="text-[13px] text-ink-2 tabular-nums">{fmt(b.left)} left</span>
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function SavingsCard({ savings }: { savings: Saving[] }) {
  const fmt = useCurrencyFormat()
  return (
    <Card>
      <CardHeader icon={savingsIcon} title="Savings" link={{ to: '/savings', label: 'See all' }} />
      {savings.length === 0 ? (
        <p className="text-ink-2">No active savings.</p>
      ) : (
        <>
          <div>
            <BigNumber>{fmt(sumBy(savings, (s) => s.savedAmount))}</BigNumber>
            <p className="text-[13px] text-ink-2">
              of {fmt(sumBy(savings, (s) => s.targetAmount))} across {plural(savings.length, 'active saving')}
            </p>
          </div>
          <ul className="flex flex-col gap-4">
            {savings.slice(0, 3).map((s) => {
              const progress = savingProgress(s)
              return (
                <li key={s.id}>
                  <Meter
                    label={s.name}
                    value={progress}
                    fill="saved"
                    detail={<span className="tabular-nums">{Math.round(progress)}%</span>}
                  />
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Card>
  )
}

function InvestmentsCard({ investments }: { investments: Investment[] }) {
  const fmt = useCurrencyFormat()
  const figures = investments.map(investmentFigures)
  return (
    <Card>
      <CardHeader icon={investmentIcon} title="Investments" link={{ to: '/investments', label: 'See all' }} />
      {investments.length === 0 ? (
        <p className="text-ink-2">No active investments.</p>
      ) : (
        <>
          <div>
            <BigNumber>{fmt(sumBy(figures, (f) => f.putIn))}</BigNumber>
            <p className="text-[13px] text-ink-2">
              put in so far, {fmt(sumBy(figures, (f) => f.returned))} returned
            </p>
          </div>
          <ul className="flex flex-col gap-4">
            {investments.slice(0, 3).map((investment) => {
              const { putIn, planned, overBudget } = investmentFigures(investment)
              const days = daysLeft(investment)
              return (
                <li key={investment.id} className="flex flex-col gap-2">
                  <Meter
                    label={investment.name}
                    value={percentOf(putIn, planned)}
                    fill={overBudget ? 'bad' : 'invested'}
                    detail={
                      days === null ? (
                        <span className="text-[13px] text-ink-2 tabular-nums">{fmt(putIn)}</span>
                      ) : days <= 7 ? (
                        <Pill tone={days < 0 ? 'bad' : 'warn'}>{dueLabel(days)}</Pill>
                      ) : (
                        <span className="text-[13px] text-ink-2">{dueLabel(days)}</span>
                      )
                    }
                  />
                  {overBudget > 0 && (
                    <p className="text-[13px] text-bad">{fmt(overBudget)} over its planned budget</p>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Card>
  )
}

function TargetsCard({ targets, savings, investments }: {
  targets: Target[]
  savings: Saving[]
  investments: Investment[]
}) {
  const { fmtDate } = useDateFormat()
  // Without linked money there is nothing to measure, so no percentage is shown.
  const isMeasured = (target: Target) => [...savings, ...investments].some((r) => r.personalGoalId === target.id)
  return (
    <Card>
      <CardHeader icon={targetsIcon} title="Targets" link={{ to: '/targets', label: 'See all' }} />
      {targets.length === 0 ? (
        <p className="text-ink-2">No active targets.</p>
      ) : (
        <RowList>
          {targets.slice(0, 3).map((t) => (
            <li key={t.id}>
              <Tile icon={TargetIcon} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{t.title}</p>
                {t.targetDate && <p className="text-[13px] text-ink-2">Due {fmtDate(t.targetDate)}</p>}
              </div>
              {isMeasured(t)
                ? <span className="font-semibold tabular-nums">{t.progress}%</span>
                : <span className="text-[13px] text-ink-2">Active</span>}
            </li>
          ))}
        </RowList>
      )}
    </Card>
  )
}

function TransactionsCard({ income, expenses, categories }: {
  income: Income[]
  expenses: Expense[]
  categories: Category[]
}) {
  const signed = useSignedCurrencyFormat()
  const { fmtDateShort } = useDateFormat()
  const transactions = [
    ...income.map((i) => ({
      id: i.id, name: i.sourceName, date: i.receivedDate, categoryId: i.categoryId, amount: toNumber(i.amount),
    })),
    ...expenses.map((e) => ({
      id: e.id, name: e.description || 'Expense', date: e.spentDate, categoryId: e.categoryId, amount: -toNumber(e.amount),
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, MAX_TRANSACTIONS)

  return (
    <Card>
      <CardHeader title="Latest transactions" link={{ to: '/finance', label: 'See all' }} />
      {transactions.length === 0 ? (
        <p className="text-ink-2">Nothing recorded this month.</p>
      ) : (
        <RowList>
          {transactions.map((t) => {
            const isIncome = t.amount > 0
            const category = categories.find((c) => c.id === t.categoryId)?.name
            return (
              <li key={t.id}>
                <Tile icon={isIncome ? ArrowDown : ArrowUp} tone={isIncome ? 'success' : 'spent'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{t.name}</p>
                  <p className="text-[13px] text-ink-2">{fmtDateShort(t.date)}{category && `, ${category}`}</p>
                </div>
                <span className={cn('font-semibold whitespace-nowrap tabular-nums', isIncome && 'text-income')}>
                  {signed(t.amount)}
                </span>
              </li>
            )
          })}
        </RowList>
      )}
    </Card>
  )
}
