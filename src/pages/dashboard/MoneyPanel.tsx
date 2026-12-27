import cashIcon from '@/assets/cash.png'
import financeIcon from '@/assets/finance.png'
import investmentIcon from '@/assets/investment.png'
import netflowIcon from '@/assets/netflow.png'
import ModuleIcon from '@/components/kit/ModuleIcon'
import { useCurrencyFormat, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { percentOf } from '@/lib/records'
import { cn } from '@/lib/utils'
import type { FinanceReport } from '@/types/reports'

/** The month at a glance: cash available, and where the money that came in went. */
export default function MoneyPanel({ report }: { report: FinanceReport }) {
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()

  const moneyIn = report.income.total + report.invReturned
  const spent = report.expenses.total
  const invested = report.invested + report.invExpenses
  const available = report.availableCash
  const share = (amount: number) =>
    moneyIn > 0 ? `${Math.round(percentOf(amount, moneyIn))}% of money in` : 'nothing came in yet'

  const parts = [
    { label: 'Spent', amount: spent, fill: 'bg-spent-fill', note: share(spent) },
    {
      label: 'Invested',
      amount: invested,
      fill: 'bg-invested-fill',
      note: report.invExpenses > 0 ? `includes ${fmt(report.invExpenses)} costs` : share(invested),
    },
    {
      label: 'Saved',
      amount: report.netSaved,
      fill: 'bg-saved-fill',
      note: `${fmt(report.totalDeposited)} in, ${fmt(report.totalWithdrawn)} out`,
    },
    {
      label: 'Available',
      amount: available,
      fill: 'bg-available',
      note: available < 0 ? 'more went out than came in' : share(available),
    },
  ]
  // Negative parts (overspent, or more withdrawn than saved) can't be drawn, so the bar leaves them out.
  const drawn = parts.filter((p) => p.amount > 0)
  const facts = [
    { label: 'Income', value: fmt(report.income.total), icon: financeIcon },
    { label: 'Returns', value: fmt(report.invReturned), icon: investmentIcon },
    { label: 'Net flow', value: signed(report.netBalance), icon: netflowIcon },
  ]
  const cash = fmt(available)

  return (
    <section
      aria-label="Money this month"
      className="flex flex-col gap-[22px] rounded-[22px] bg-panel px-[18px] py-[22px] sm:p-7 lg:p-8"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-3">
            <ModuleIcon src={cashIcon} />
            <h2 className="font-display text-[17px] font-[650] tracking-[-0.015em] text-panel-ink">Cash available</h2>
          </div>
          {/* Long amounts, such as TZS 12,500,000.00, need a smaller size to fit a phone. */}
          <p
            className={cn(
              'font-semibold tracking-[-0.035em] whitespace-nowrap tabular-nums',
              cash.length > 11 ? 'text-[clamp(26px,8vw,52px)]' : 'text-[clamp(36px,10vw,60px)]',
              // After the size: a font size class resets the line height.
              'leading-none',
              available < 0 && 'text-bad',
            )}
          >
            {cash}
          </p>
          <p className="text-panel-ink">left from {fmt(moneyIn)} that came in this month</p>
        </div>
        <dl className="flex flex-wrap justify-between gap-3 border-t border-panel-line pt-4 xl:gap-9 xl:border-0 xl:pt-0">
          {facts.map((f) => (
            <div key={f.label} className="flex gap-2.5 max-sm:flex-col max-sm:gap-1.5 sm:items-center">
              <ModuleIcon src={f.icon} size="sm" />
              <div>
                <dt className="text-[13px] text-panel-ink">{f.label}</dt>
                <dd className="font-semibold tabular-nums lg:text-xl lg:leading-[1.5]">{f.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      <div
        role="img"
        aria-label={drawn.length ? drawn.map((p) => `${p.label} ${fmt(p.amount)}`).join(', ') : 'No money moved yet'}
        className="flex h-11 gap-1 overflow-hidden rounded-lg lg:h-14"
      >
        {drawn.length === 0 && <span className="flex-1 rounded-lg bg-panel-line" />}
        {drawn.map((p) => (
          <span key={p.label} className={cn('min-w-1.5 basis-0 rounded-lg', p.fill)} style={{ flexGrow: p.amount }} />
        ))}
      </div>

      <dl className="grid grid-cols-2 gap-x-3.5 gap-y-[18px] sm:grid-cols-4">
        {parts.map((p) => (
          <div key={p.label} className="min-w-0">
            <dt className="flex items-center gap-2 text-sm font-medium">
              <span className={cn('size-3 shrink-0 rounded-[4px]', p.fill)} />
              {p.label}
            </dt>
            <dd className="mt-0.5 text-lg leading-[1.3] font-semibold break-words tabular-nums lg:text-[22px]">
              {fmt(p.amount)}
            </dd>
            <dd className="text-[13px] text-panel-ink">{p.note}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
