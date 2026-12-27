import { Plus, type LucideIcon } from 'lucide-react'
import ActionMenu from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import { BigNumber, Card } from '@/components/kit/Card'
import Tile from '@/components/kit/Tile'
import { useDateFormat } from '@/hooks/useDateFormat'
import { cn } from '@/lib/utils'

export interface TransactionRow {
  id: string
  name: string
  date: string
  category: string
  /** Payment method for expenses, note for income. */
  detail: string
  amount: string
  icon: LucideIcon
}

const CELL = 'border-b border-line px-2 py-3 group-last:border-b-0'
const HEAD = 'border-b border-line px-2 pb-3 text-[13px] font-semibold text-ink-2'

/** A month's income or expenses. On phones, date and category move under the name. */
export default function TransactionTable({
  total, summary, addLabel, detailLabel, gain, rows, onAdd, onEdit, onDelete,
}: {
  total: string
  summary: string
  addLabel: string
  detailLabel: string
  /** Money in: green amounts and icons. */
  gain?: boolean
  rows: TransactionRow[]
  onAdd: () => void
  onEdit: (id: string) => void
  onDelete: (target: { id: string; name: string }) => void
}) {
  const { fmtDateShort } = useDateFormat()

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <BigNumber>{total}</BigNumber>
          <p className="text-[13px] text-ink-2">{summary}</p>
        </div>
        <AppButton onClick={onAdd}>
          <Plus className="size-5" aria-hidden="true" />
          {addLabel}
        </AppButton>
      </div>
      <table className="w-full border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, 'pl-0')}>Description</th>
            <th scope="col" className={cn(HEAD, 'w-[12%] max-sm:hidden')}>Date</th>
            <th scope="col" className={cn(HEAD, 'w-[18%] max-sm:hidden')}>Category</th>
            <th scope="col" className={cn(HEAD, 'w-[16%] max-sm:hidden')}>{detailLabel}</th>
            <th scope="col" className={cn(HEAD, 'w-[15%] min-w-[100px] text-right')}>Amount</th>
            <th scope="col" className={cn(HEAD, 'w-[52px] pr-0')}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="group">
              <th scope="row" className={cn(CELL, 'pl-0 font-semibold')}>
                <div className="flex items-center gap-3">
                  <Tile icon={row.icon} tone={gain ? 'success' : 'neutral'} className="max-sm:hidden" />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    {row.name}
                    <span className="block text-[13px] font-normal text-ink-2 sm:hidden">
                      {fmtDateShort(row.date)}{row.category && `, ${row.category}`}
                    </span>
                  </div>
                </div>
              </th>
              <td className={cn(CELL, 'whitespace-nowrap text-ink-2 tabular-nums max-sm:hidden')}>
                {fmtDateShort(row.date)}
              </td>
              <td className={cn(CELL, 'text-ink-2 [overflow-wrap:anywhere] max-sm:hidden')}>{row.category}</td>
              <td className={cn(CELL, 'text-ink-2 [overflow-wrap:anywhere] max-sm:hidden')}>{row.detail}</td>
              <td
                className={cn(CELL, 'text-right font-semibold whitespace-nowrap tabular-nums', gain && 'text-income')}
              >
                {row.amount}
              </td>
              <td className={cn(CELL, 'pr-0')}>
                <ActionMenu name={row.name} onEdit={() => onEdit(row.id)} onDelete={() => onDelete(row)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
