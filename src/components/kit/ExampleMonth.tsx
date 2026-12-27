import { cn } from '@/lib/utils'

// Fictional figures: the four parts add up to the $5,510.00 of income.
const PARTS = [
  { label: 'Spent', amount: '$2,049.94', share: 37.2, fill: 'bg-spent-fill' },
  { label: 'Invested', amount: '$510.00', share: 9.3, fill: 'bg-invested-fill' },
  { label: 'Saved', amount: '$550.00', share: 10, fill: 'bg-saved-fill' },
  { label: 'Still available', amount: '$2,400.06', share: 43.5, fill: 'bg-available' },
]

export const EXAMPLE_INCOME = '$5,510.00'

/** Bar and legend showing where an example month's income went. */
export default function ExampleMonth({
  barClassName,
  legendClassName,
}: {
  barClassName: string
  legendClassName: string
}) {
  return (
    <>
      <div
        role="img"
        aria-label="37% spent, 9% invested, 10% saved, 44% still available"
        className={cn('flex gap-1', barClassName)}
      >
        {PARTS.map((p) => (
          <span key={p.label} className={cn('min-w-1.5 basis-0 rounded-lg', p.fill)} style={{ flexGrow: p.share }} />
        ))}
      </div>
      <dl className={cn('grid gap-x-3.5 gap-y-[18px]', legendClassName)}>
        {PARTS.map((p) => (
          <div key={p.label}>
            <dt className="flex items-center gap-2 text-sm font-medium">
              <span className={cn('size-3 shrink-0 rounded-[4px]', p.fill)} />
              {p.label}
            </dt>
            <dd className="mt-0.5 text-lg leading-[1.3] font-semibold tabular-nums lg:text-[22px]">{p.amount}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
