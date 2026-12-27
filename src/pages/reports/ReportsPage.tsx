import type { ReactNode } from 'react'
import { useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query'
import { Card, CardGrid, CardTitle, RowList } from '@/components/kit/Card'
import { Bar, FILLS, Meter } from '@/components/kit/Meter'
import Note from '@/components/kit/Note'
import PageHeader from '@/components/kit/PageHeader'
import Pill from '@/components/kit/Pill'
import { LoadError, Skeleton } from '@/components/kit/States'
import { useCurrencyFormat, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { financeReportQuery, useMonthReport } from '@/hooks/useRecords'
import { budgetState, investmentFigures, percentOf, plural, sumBy, toNumber } from '@/lib/records'
import { cn } from '@/lib/utils'
import { api } from '@/services/api'
import { useMonthStore } from '@/store/month.store'
import type {
  BudgetReport, FinanceReport, InvestmentsReport, LifeAspectsReport, SavingsReport,
} from '@/types/reports'

const HISTORY_MONTHS = 6
const CELL = 'border-b border-line px-2 py-3 first:pl-0 last:pr-0 group-last:border-b-0'
const HEAD = 'border-b border-line px-2 pb-3 text-[13px] font-semibold text-ink-2 first:pl-0 last:pr-0'

export default function ReportsPage() {
  const { selectedMonth, selectedYear, monthLabel } = useMonthStore()
  const finance = useQuery(financeReportQuery(selectedMonth, selectedYear))
  const investments = useMonthReport<InvestmentsReport>('investments', selectedMonth, selectedYear)
  const savings = useMonthReport<SavingsReport>('savings', selectedMonth, selectedYear)
  const budgets = useMonthReport<BudgetReport>('budgets', selectedMonth, selectedYear)
  const aspects = useQuery({
    queryKey: ['reports-life-areas'],
    queryFn: () => api.get<LifeAspectsReport>('/reports/life-areas').then((r) => r.data),
  })

  return (
    <>
      <PageHeader title="Reports" subtitle={`Everything in one read, for ${monthLabel()}`} />
      <div className="grid gap-4 sm:gap-5 xl:grid-cols-2">
        <HistoryCard />
        <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
          <Loaded query={finance} what="Your spending">{(data) => <SpendingCard report={data} />}</Loaded>
          <Loaded query={budgets} what="Your budgets">{(data) => <BudgetsCard report={data} />}</Loaded>
        </div>
      </div>
      <CardGrid>
        <Loaded query={finance} what="Your month">{(data) => <MonthCard report={data} />}</Loaded>
        <Loaded query={investments} what="Your investments">{(data) => <InvestmentsCard report={data} />}</Loaded>
        <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
          <Loaded query={savings} what="Your savings">{(data) => <SavingsCard report={data} />}</Loaded>
          <Loaded query={aspects} what="Your life aspects">{(data) => <LifeAspectsCard report={data} />}</Loaded>
        </div>
      </CardGrid>
    </>
  )
}

/** Each report loads, and can fail, on its own. */
function Loaded<T>({ query, what, children }: {
  query: UseQueryResult<T>
  what: string
  children: (data: T) => ReactNode
}) {
  if (query.data) return children(query.data)
  if (query.isError) return <LoadError what={what} onRetry={() => query.refetch()} />
  return <Skeleton className="min-h-72 flex-1" />
}

/** The selected month and the five before it, oldest first. */
function recentMonths(month: number, year: number) {
  return Array.from({ length: HISTORY_MONTHS }, (_, i) => {
    const date = new Date(year, month - HISTORY_MONTHS + i, 1)
    return {
      month: date.getMonth() + 1,
      year: date.getFullYear(),
      label: date.toLocaleDateString('en-US', { month: 'short' }),
    }
  })
}

function HistoryCard() {
  const fmt = useCurrencyFormat()
  const { selectedMonth, selectedYear } = useMonthStore()
  const months = recentMonths(selectedMonth, selectedYear)
  const reports = useQueries({ queries: months.map((m) => financeReportQuery(m.month, m.year)) })

  if (reports.some((r) => r.isLoadingError)) {
    return (
      <LoadError what="Your income and spending" onRetry={() => reports.forEach((r) => r.isError && r.refetch())} />
    )
  }
  if (reports.some((r) => !r.data)) return <Skeleton className="min-h-[600px]" />

  const rows = months.map((m, i) => ({
    ...m,
    income: reports[i].data?.income.total ?? 0,
    spent: reports[i].data?.expenses.total ?? 0,
  }))
  // A little headroom above the tallest column.
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent])) * 1.06

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>Income and spending</CardTitle>
        <div className="flex gap-3 text-sm font-medium">
          <span className="flex items-center gap-2"><span className={cn('size-3 rounded-[4px]', FILLS.income)} />Income</span>
          <span className="flex items-center gap-2"><span className={cn('size-3 rounded-[4px]', FILLS.spent)} />Spent</span>
        </div>
      </div>
      <div>
        <div
          role="img"
          aria-label={`Income and spending from ${rows[0].label} to ${rows[rows.length - 1].label}. The table below has the figures.`}
          className="grid h-[200px] grid-cols-6 items-end gap-2 border-b border-field xl:h-[326px]"
        >
          {rows.map((r) => (
            <div key={r.label} className="flex h-full items-end justify-center gap-0.5">
              {([['income', r.income], ['spent', r.spent]] as const).map(([fill, amount]) => (
                <span
                  key={fill}
                  className={cn('w-[min(26px,42%)] rounded-t-[4px]', FILLS[fill])}
                  style={{ height: `${percentOf(amount, max)}%` }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-6 gap-2 pt-1.5 text-center text-[13px] text-ink-2" aria-hidden="true">
          {rows.map((r) => <span key={r.label}>{r.label}</span>)}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th scope="col" className={HEAD}>Month</th>
              <th scope="col" className={cn(HEAD, 'w-[26%] text-right')}>Income</th>
              <th scope="col" className={cn(HEAD, 'w-[26%] text-right')}>Spent</th>
              <th scope="col" className={cn(HEAD, 'w-[26%] text-right')}>Kept</th>
            </tr>
          </thead>
          <tbody>
            {[...rows].reverse().map((r) => (
              <tr key={r.label} className="group">
                <th scope="row" className={cn(CELL, 'font-semibold')}>{r.label}</th>
                <td className={cn(CELL, 'text-right whitespace-nowrap tabular-nums')}>{fmt(r.income)}</td>
                <td className={cn(CELL, 'text-right whitespace-nowrap tabular-nums')}>{fmt(r.spent)}</td>
                <td className={cn(CELL, 'text-right font-semibold whitespace-nowrap tabular-nums')}>
                  {fmt(r.income - r.spent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function SpendingCard({ report }: { report: FinanceReport }) {
  const fmt = useCurrencyFormat()
  const monthName = useMonthStore((s) => s.monthName())
  const total = report.expenses.total
  const categories = report.expensesByCategory
    .map((c) => ({ id: c.categoryId ?? 'none', name: c.categoryName ?? 'No category', amount: toNumber(c.total) }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  return (
    <Card className="flex-1">
      <div className="flex items-center justify-between gap-3">
        <CardTitle>Where {monthName} went</CardTitle>
        <span className="font-semibold tabular-nums">{fmt(total)}</span>
      </div>
      {categories.length === 0 ? (
        <p className="text-ink-2">Nothing spent this month.</p>
      ) : (
        <ul className="flex flex-1 flex-col justify-between gap-4">
          {categories.map((c) => (
            <li key={c.id}>
              <Meter
                label={c.name}
                // Relative to the largest category, so the small ones can still be compared.
                value={percentOf(c.amount, categories[0].amount)}
                fill="spent"
                detail={
                  <span className="tabular-nums">
                    <span className="font-semibold">{fmt(c.amount)}</span>{' '}
                    <span className="text-[13px] text-ink-2">{Math.round(percentOf(c.amount, total))}%</span>
                  </span>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

const BUDGET_STATUS = {
  over: { tone: 'bad', label: 'over' },
  near: { tone: 'warn', label: 'near limit' },
  ok: { tone: 'success', label: 'on track' },
} as const

function BudgetsCard({ report }: { report: BudgetReport }) {
  const fmt = useCurrencyFormat()
  const left = report.totalPlanned - report.totalSpent

  if (report.total === 0) {
    return (
      <Card>
        <CardTitle>Budgets</CardTitle>
        <p className="text-ink-2">No budgets for this month.</p>
      </Card>
    )
  }

  return (
    <Card>
      <CardTitle>Budgets</CardTitle>
      <p className="text-ink-2">
        <span className="font-semibold text-ink tabular-nums">{fmt(Math.abs(left))}</span>{' '}
        {left < 0 ? 'over the' : 'left of'} {fmt(report.totalPlanned)}.{' '}
        {report.overCount === 0
          ? 'None are over.'
          : `${plural(report.overCount, 'budget')} ${report.overCount === 1 ? 'is' : 'are'} over.`}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th scope="col" className={HEAD}>Category</th>
              <th scope="col" className={cn(HEAD, 'text-right max-sm:hidden')}>Limit</th>
              <th scope="col" className={cn(HEAD, 'text-right')}>Spent</th>
              <th scope="col" className={cn(HEAD, 'text-right')}>Status</th>
            </tr>
          </thead>
          <tbody>
            {[...report.items].sort((a, b) => b.usedPct - a.usedPct).map((b) => {
              const { tone, label } = BUDGET_STATUS[budgetState(toNumber(b.actualSpent), toNumber(b.plannedBudget))]
              return (
                <tr key={b.id} className="group">
                  <th scope="row" className={cn(CELL, 'font-semibold [overflow-wrap:anywhere]')}>
                    {b.categoryName ?? 'Deleted category'}
                  </th>
                  <td className={cn(CELL, 'text-right whitespace-nowrap text-ink-2 tabular-nums max-sm:hidden')}>
                    {fmt(b.plannedBudget)}
                  </td>
                  <td className={cn(CELL, 'text-right font-semibold whitespace-nowrap tabular-nums')}>
                    {fmt(b.actualSpent)}
                  </td>
                  <td className={cn(CELL, 'text-right')}><Pill tone={tone}>{b.usedPct}%, {label}</Pill></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

/** Label and amount rows; the last one is the total. */
function Statement({ rows, total }: {
  rows: { label: string; value: string }[]
  total: { label: string; note?: string; value: string }
}) {
  return (
    <RowList className="*:justify-between">
      {rows.map((r) => (
        <li key={r.label}>
          <span>{r.label}</span>
          <span className="font-semibold whitespace-nowrap tabular-nums">{r.value}</span>
        </li>
      ))}
      <li>
        <div>
          <p className="font-semibold">{total.label}</p>
          {total.note && <p className="text-[13px] text-ink-2">{total.note}</p>}
        </div>
        <span className="text-xl font-semibold tabular-nums">{total.value}</span>
      </li>
    </RowList>
  )
}

function MonthCard({ report }: { report: FinanceReport }) {
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()
  const monthName = useMonthStore((s) => s.monthName())
  return (
    <Card>
      <CardTitle>{monthName} in full</CardTitle>
      <Statement
        rows={[
          { label: 'Income', value: fmt(report.income.total) },
          { label: 'Expenses', value: signed(-report.expenses.total) },
          { label: 'Put into investments', value: signed(-report.invested) },
          { label: 'Investment costs', value: signed(-report.invExpenses) },
          { label: 'Returned from investments', value: signed(report.invReturned) },
          { label: 'Deposited to savings', value: signed(-report.totalDeposited) },
          { label: 'Withdrawn from savings', value: signed(report.totalWithdrawn) },
        ]}
        total={{ label: 'Cash available', value: fmt(report.availableCash) }}
      />
    </Card>
  )
}

function InvestmentsCard({ report }: { report: InvestmentsReport }) {
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()
  const open = report.investments.filter((i) => i.status === 'active').map(investmentFigures)
  const closed = report.investments.filter((i) => i.status === 'completed').map(investmentFigures)
  const result = sumBy(closed, (f) => f.result)

  if (report.total === 0) {
    return (
      <Card>
        <CardTitle>Investments</CardTitle>
        <p className="text-ink-2">No investments in this month.</p>
      </Card>
    )
  }

  return (
    <Card>
      <CardTitle>Investments</CardTitle>
      <Statement
        rows={[
          { label: 'Planned budget', value: fmt(report.totalBudget) },
          { label: 'Contributed', value: fmt(report.totalInvested) },
          { label: 'Costs', value: fmt(report.totalExpenses) },
          { label: 'Returned', value: fmt(report.totalReturned) },
          { label: 'Expected return', value: fmt(report.totalExpectedReturn) },
        ]}
        total={{
          label: result < 0 ? 'Loss from closed' : 'Profit from closed',
          note: closed.length ? `${closed.length} closed` : 'None closed yet',
          value: signed(result),
        }}
      />
      {open.length > 0 && (
        <Note tone="neutral" className="mt-auto">
          {open.length} {open.length === 1 ? 'is' : 'are'} still open, with {fmt(sumBy(open, (f) => f.putIn))} put in
          and {fmt(sumBy(open, (f) => f.returned))} returned. {open.length === 1 ? 'It counts' : 'They count'} as profit
          or loss once closed.
        </Note>
      )}
    </Card>
  )
}

function SavingsCard({ report }: { report: SavingsReport }) {
  const fmt = useCurrencyFormat()
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <CardTitle>Savings</CardTitle>
        {report.total > 0 && <span className="font-semibold tabular-nums">{report.overallPct}%</span>}
      </div>
      {report.total === 0 ? (
        <p className="text-ink-2">No savings in this month.</p>
      ) : (
        <>
          <Bar value={report.overallPct} fill="saved" />
          <p className="text-ink-2">{fmt(report.totalSaved)} of {fmt(report.totalTarget)}</p>
          <ul className="flex flex-col gap-2">
            {report.goals.map((g) => (
              <li key={g.id} className="flex justify-between gap-3">
                <span className="min-w-0 break-words">{g.name}</span>
                <span className="font-semibold tabular-nums">{g.pct}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}

function LifeAspectsCard({ report }: { report: LifeAspectsReport }) {
  return (
    <Card className="flex-1">
      <CardTitle>Targets by life aspect</CardTitle>
      {report.lifeAreas.length === 0 ? (
        <p className="text-ink-2">No life aspects yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {report.lifeAreas.map(({ id, name, goals, investments }) => {
            const other = goals.total - goals.active - goals.completed
            const parts = [
              goals.active > 0 && `${goals.active} active`,
              goals.completed > 0 && `${goals.completed} completed`,
              other > 0 && `${other} paused or cancelled`,
              investments.total > 0 && plural(investments.total, 'investment'),
            ].filter(Boolean)
            return (
              <li key={id} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 break-words">{name}</span>
                <span className="text-right text-[13px] text-ink-2">{parts.join(', ') || 'Nothing linked'}</span>
              </li>
            )
          })}
        </ul>
      )}
      {(report.unlinkedGoals > 0 || report.unlinkedInvs > 0) && (
        <p className="text-[13px] text-ink-2">
          Not linked to a life aspect:{' '}
          {[
            report.unlinkedGoals > 0 && plural(report.unlinkedGoals, 'target'),
            report.unlinkedInvs > 0 && plural(report.unlinkedInvs, 'investment'),
          ].filter(Boolean).join(', ')}
        </p>
      )}
    </Card>
  )
}
