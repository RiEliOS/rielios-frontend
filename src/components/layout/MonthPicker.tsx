import { useState } from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMonthStore } from '@/store/month.store'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const STEP =
  'grid h-11 w-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink disabled:pointer-events-none disabled:opacity-45'

/** Sets the month every page reads. Future months can't be chosen. */
export default function MonthPicker() {
  const { selectedMonth, selectedYear, prevMonth, nextMonth, monthLabel, isCurrentMonth, setMonth } = useMonthStore()
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(selectedYear)
  const now = new Date()
  const currentYear = now.getFullYear()

  function handleOpenChange(next: boolean) {
    if (next) setYear(selectedYear)
    setOpen(next)
  }

  return (
    <div role="group" aria-label="Selected month" className="flex items-center justify-between">
      <button type="button" aria-label="Previous month" onClick={prevMonth} className={`${STEP} max-sm:w-9`}>
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>

      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <PopoverPrimitive.Trigger className="inline-flex min-h-11 items-center gap-1.5 rounded-[11px] px-0.5 font-semibold whitespace-nowrap sm:px-1.5">
          <Calendar className="size-4 text-brand-text max-[359px]:hidden" aria-hidden="true" />
          <span className="max-sm:hidden">{monthLabel()}</span>
          <span className="sm:hidden">{MONTHS[selectedMonth - 1]} {selectedYear}</span>
          <ChevronDown className="size-4 max-[359px]:hidden" aria-hidden="true" />
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            aria-label="Choose a month"
            sideOffset={4}
            collisionPadding={12}
            className="z-50 w-[280px] rounded-[14px] border border-line bg-surface p-1.5 text-ink shadow-pop outline-none"
          >
            <div className="flex items-center justify-between">
              <button type="button" aria-label="Previous year" onClick={() => setYear(year - 1)} className={STEP}>
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <span className="font-semibold tabular-nums">{year}</span>
              <button
                type="button"
                aria-label="Next year"
                onClick={() => setYear(year + 1)}
                disabled={year >= currentYear}
                className={STEP}
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {MONTHS.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={i + 1 === selectedMonth && year === selectedYear}
                  disabled={year > currentYear || (year === currentYear && i > now.getMonth())}
                  onClick={() => { setMonth(i + 1, year); setOpen(false) }}
                  className="min-h-11 rounded-[9px] hover:bg-sunk disabled:pointer-events-none disabled:opacity-45 aria-pressed:bg-brand aria-pressed:font-semibold aria-pressed:text-on-brand"
                >
                  {name}
                </button>
              ))}
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      <button
        type="button"
        aria-label="Next month"
        onClick={nextMonth}
        disabled={isCurrentMonth()}
        className={`${STEP} max-sm:w-9`}
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  )
}
