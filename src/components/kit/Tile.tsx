import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const TONES = {
  brand: 'bg-brand-soft text-brand-text',
  success: 'bg-income-soft text-income',
  neutral: 'bg-sunk text-ink-2',
  spent: 'bg-spent-soft text-spent',
  saved: 'bg-saved-soft text-saved',
  invested: 'bg-invested-soft text-invested',
}

/** Icon in a tinted rounded square. */
export default function Tile({
  icon: Icon,
  tone = 'brand',
  size = 'default',
  className,
}: {
  icon: LucideIcon
  tone?: keyof typeof TONES
  size?: 'default' | 'lg'
  className?: string
}) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center',
        size === 'lg' ? 'size-14 rounded-[18px]' : 'size-10 rounded-xl',
        TONES[tone],
        className,
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </span>
  )
}
