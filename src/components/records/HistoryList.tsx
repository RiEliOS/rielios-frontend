import type { ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import { RowList } from '@/components/kit/Card'
import { useMonthStore } from '@/store/month.store'

export interface HistoryItem {
  id: string
  name: string
  meta: string
  amount: string
  gain?: boolean
  /** Calculated by the app, so it can't be deleted. */
  locked?: boolean
  tile: ReactNode
}

/** The selected month's deposits or entries, inside their dialog. */
export default function HistoryList({ items, isLoading, emptyText, onDelete }: {
  items: HistoryItem[]
  isLoading: boolean
  emptyText: string
  onDelete: (item: HistoryItem) => void
}) {
  const monthLabel = useMonthStore((s) => s.monthLabel())
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-semibold">{monthLabel}</h3>
      {isLoading ? (
        <p className="text-ink-2">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-ink-2">{emptyText}</p>
      ) : (
        <RowList>
          {items.map((item) => (
            <li key={item.id}>
              {item.tile}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.name}</p>
                <p className="text-[13px] text-ink-2">{item.meta}</p>
              </div>
              <span className={`font-semibold whitespace-nowrap tabular-nums ${item.gain ? 'text-income' : ''}`}>
                {item.amount}
              </span>
              {!item.locked && (
                <button
                  type="button"
                  aria-label={`Delete ${item.name}`}
                  onClick={() => onDelete(item)}
                  className="grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink"
                >
                  <Trash2 className="size-5" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </RowList>
      )}
    </div>
  )
}
