import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const FILLS = {
  brand: 'bg-brand',
  warn: 'bg-warn-fill',
  bad: 'bg-bad-fill',
  saved: 'bg-saved-fill',
  invested: 'bg-invested-fill',
  income: 'bg-income-fill',
  spent: 'bg-spent-fill',
}
export type Fill = keyof typeof FILLS

export function Bar({ value, fill = 'brand' }: { value: number; fill?: Fill }) {
  const width = Math.min(Math.max(value, 0), 100)
  return (
    <div className="h-2.5 overflow-hidden rounded-[5px] bg-sunk" aria-hidden="true">
      <div className={cn('h-full rounded-[5px]', FILLS[fill])} style={{ width: `${width}%` }} />
    </div>
  )
}

/** Label and detail above a bar. The bar is decorative: `detail` must carry the figure as text. */
export function Meter({
  label,
  detail,
  value,
  fill,
}: {
  label: ReactNode
  detail: ReactNode
  value: number
  fill?: Fill
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 font-semibold break-words">{label}</span>
        <span className="shrink-0">{detail}</span>
      </div>
      <Bar value={value} fill={fill} />
    </div>
  )
}
