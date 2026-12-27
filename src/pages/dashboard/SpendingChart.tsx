import { useState, type PointerEvent } from 'react'
import { FILLS } from '@/components/kit/Meter'
import { useAxisFormat, useCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { cn } from '@/lib/utils'

const WIDTH = 640
const HEIGHT = 200
const NICE_STEPS = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10]

/** Smallest round number at or above `value`, so the axis labels stay readable. */
function niceCeiling(value: number) {
  if (value <= 0) return 100
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return (NICE_STEPS.find((step) => step * magnitude >= value) ?? 10) * magnitude
}

/** Running total of a month's spending, against its total budget. */
export default function SpendingChart({ totals, daysInMonth, budget, month }: {
  /** Running total for each day so far; index 0 is day 1. */
  totals: number[]
  daysInMonth: number
  budget: number
  /** Short month name for the labels. */
  month: string
}) {
  const fmt = useCurrencyFormat()
  const axis = useAxisFormat()
  const [hovered, setHovered] = useState<number | null>(null)

  const total = totals[totals.length - 1] ?? 0
  const max = niceCeiling(Math.max(total, budget))
  const x = (day: number) => ((day - 1) / (daysInMonth - 1)) * WIDTH
  const y = (amount: number) => HEIGHT - (amount / max) * HEIGHT

  const line = totals.reduce(
    (path, amount, i) => (i === 0 ? `M0 ${HEIGHT}V${y(amount)}` : `${path}H${x(i + 1)}V${y(amount)}`),
    '',
  )

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const position = Math.min(Math.max((e.clientX - box.left) / box.width, 0), 1)
    setHovered(Math.min(1 + Math.round(position * (daysInMonth - 1)), totals.length))
  }

  const hoveredAt = hovered ? (x(hovered) / WIDTH) * 100 : 0

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-stretch gap-2.5">
          <div className="flex flex-col justify-between text-right text-[13px] text-ink-2 tabular-nums" aria-hidden="true">
            <span>{axis(max)}</span>
            <span>{axis(max / 2)}</span>
            <span>{axis(0)}</span>
          </div>
          <div
            className="relative min-w-0 flex-1"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHovered(null)}
          >
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              preserveAspectRatio="none"
              className="block h-[210px] w-full"
              role="img"
              aria-label={`Running total of spending in ${month}: ${fmt(total)} by day ${totals.length}${budget > 0 ? `, against a total budget of ${fmt(budget)}` : ''}.`}
            >
              <path
                d={`M0 0H${WIDTH}M0 ${HEIGHT / 2}H${WIDTH}M0 ${HEIGHT}H${WIDTH}`}
                className="stroke-line"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
              <path d={`${line}V${HEIGHT}Z`} className="fill-spent-soft" />
              <path
                d={line}
                fill="none"
                className="stroke-spent-fill"
                strokeWidth="3"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {budget > 0 && (
                <path
                  d={`M0 ${y(budget)}H${WIDTH}`}
                  fill="none"
                  className="stroke-ink-2"
                  strokeWidth="2"
                  strokeDasharray="6 5"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>
            {hovered && (
              <>
                <span className="pointer-events-none absolute inset-y-0 w-px bg-ink-2" style={{ left: `${hoveredAt}%` }} />
                <span
                  className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-[9px] border border-line bg-surface px-2.5 py-1.5 text-[13px] font-semibold whitespace-nowrap shadow-soft"
                  style={{ left: `${Math.min(78, Math.max(22, hoveredAt))}%` }}
                >
                  {month} {hovered}: {fmt(totals[hovered - 1])}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="flex justify-between pl-[52px] text-[13px] text-ink-2" aria-hidden="true">
          {[1, 11, 21, daysInMonth].map((day) => <span key={day}>{month} {day}</span>)}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-ink-2">
        <span className="flex items-center gap-2">
          <span className={cn('size-3 rounded-[4px]', FILLS.spent)} />
          Spent, running total
        </span>
        {budget > 0 && (
          <span className="flex items-center gap-2">
            <svg width="22" height="4" aria-hidden="true">
              <path d="M0 2H22" className="stroke-ink-2" strokeWidth="2" strokeDasharray="6 4" />
            </svg>
            Total budget
          </span>
        )}
      </div>
    </>
  )
}
