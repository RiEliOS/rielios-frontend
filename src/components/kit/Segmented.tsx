import { cn } from '@/lib/utils'

/** Row of mutually exclusive buttons. */
export default function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  compact,
}: {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** Tighter on phones, for five options in a dialog. */
  compact?: boolean
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 gap-1 overflow-x-auto rounded-[13px] bg-sunk p-1 [scrollbar-width:none]"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-11 flex-[1_0_auto] rounded-[10px] font-medium whitespace-nowrap text-ink-2 sm:px-3.5 sm:text-[15px]',
            'focus-visible:-outline-offset-2 aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-ink aria-pressed:shadow-[0_1px_3px_rgb(17_27_58/0.16)]',
            compact ? 'px-1.5 text-[13px]' : 'px-2.5 text-sm',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
