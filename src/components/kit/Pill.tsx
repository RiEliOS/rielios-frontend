import type { ReactNode } from 'react'
import { CircleCheck, CircleDot, CircleSlash, Pause, type LucideIcon } from 'lucide-react'
import type { RecordStatus } from '@/types/records'
import { cn } from '@/lib/utils'

const TONES = {
  neutral: 'bg-sunk text-ink-2',
  brand: 'bg-brand-soft text-brand-text',
  success: 'bg-income-soft text-income',
  warn: 'bg-warn-soft text-warn',
  bad: 'bg-bad-soft text-bad',
}

export default function Pill({
  tone = 'neutral',
  icon: Icon,
  children,
}: {
  tone?: keyof typeof TONES
  icon?: LucideIcon
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[13px] leading-[1.4] font-semibold whitespace-nowrap',
        TONES[tone],
      )}
    >
      {Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  )
}

const STATUS: Record<RecordStatus, { label: string; tone: keyof typeof TONES; icon: LucideIcon }> = {
  active: { label: 'Active', tone: 'brand', icon: CircleDot },
  completed: { label: 'Completed', tone: 'success', icon: CircleCheck },
  paused: { label: 'Paused', tone: 'neutral', icon: Pause },
  cancelled: { label: 'Cancelled', tone: 'neutral', icon: CircleSlash },
}

/** One look per status, shared by targets, savings and investments. */
export function StatusPill({ status }: { status: RecordStatus }) {
  const { label, tone, icon } = STATUS[status]
  return <Pill tone={tone} icon={icon}>{label}</Pill>
}
