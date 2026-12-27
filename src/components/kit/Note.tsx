import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const TONES = {
  error: { icon: CircleAlert, className: 'bg-bad-soft text-bad' },
  warning: { icon: TriangleAlert, className: 'bg-warn-soft text-warn' },
  info: { icon: Info, className: 'bg-brand-soft text-brand-text' },
  neutral: { icon: Info, className: 'bg-sunk text-ink-2' },
  success: { icon: CircleCheck, className: 'bg-income-soft text-income' },
}

/** Tinted message box. Pass `role="alert"` or `"status"` when it appears in response to an action. */
export default function Note({
  tone,
  icon,
  role,
  className,
  children,
}: {
  tone: keyof typeof TONES
  /** Replaces the tone's usual icon. */
  icon?: LucideIcon
  role?: 'alert' | 'status'
  className?: string
  children: ReactNode
}) {
  const { icon: toneIcon, className: toneClass } = TONES[tone]
  const Icon = icon ?? toneIcon
  return (
    <div
      role={role}
      className={cn('flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm leading-[1.45]', toneClass, className)}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
