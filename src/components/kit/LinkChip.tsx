import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Small icon-and-name link to a related record's page. */
export default function LinkChip({ to, icon: Icon, strong, children }: {
  to: string
  icon: LucideIcon
  /** For links inside a Linked box. */
  strong?: boolean
  children: string
}) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex min-h-7 min-w-0 items-center gap-1.5 text-sm underline',
        strong ? 'font-semibold text-ink' : 'text-brand-text',
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </Link>
  )
}

/** Tinted box for records linked to the card they sit in. */
export const LINKED_BOX = 'flex flex-col gap-2 rounded-[13px] bg-ground p-3.5'
