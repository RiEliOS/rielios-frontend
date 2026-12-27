import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export default function Logo({ to = '/', markOnly, className }: {
  to?: string
  /** Hide the name: `true` always, `'phone'` below 640 px. */
  markOnly?: boolean | 'phone'
  className?: string
}) {
  return (
    <Link
      to={to}
      aria-label="RiEliOS"
      className={cn(
        'inline-flex items-center gap-2.5 font-display text-[19px] leading-none font-bold tracking-[-0.02em] text-ink',
        className,
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-brand text-on-brand">R</span>
      {markOnly !== true && <span className={cn(markOnly === 'phone' && 'max-sm:hidden')}>RiEliOS</span>}
    </Link>
  )
}
