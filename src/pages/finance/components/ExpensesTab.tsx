import { useState } from 'react'
import financeIcon from '@/assets/finance.png'
import DeleteDialog from '@/components/kit/DeleteDialog'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import { useCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useCategories, useExpenses, useRecordMutation } from '@/hooks/useRecords'
import { categoryIcon } from '@/lib/category-icon'
import { plural, sumBy, toNumber } from '@/lib/records'
import { financeService } from '@/services/finance.service'
import { useMonthStore } from '@/store/month.store'
import { useRecordDialog } from '@/store/record-dialog.store'
import type { PaymentMethod } from '@/types/finance'
import TransactionTable from './TransactionTable'

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  card: 'Card',
  bank_transfer: 'Bank transfer',
  other: 'Other',
}

export default function ExpensesTab() {
  const fmt = useCurrencyFormat()
  const { monthName } = useMonthStore()
  const openDialog = useRecordDialog((s) => s.openDialog)
  const { data: expenses = [], isLoading, isError, refetch } = useExpenses()
  const { data: categories = [] } = useCategories()
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null)
  const remove = useRecordMutation({
    mutationFn: financeService.deleteExpense,
    success: 'Expense deleted',
    failure: 'The expense was not deleted. Please try again.',
  })

  const add = () => openDialog({ kind: 'expense' })

  if (isLoading) return <Skeleton className="h-96" />
  if (isError) return <LoadError what="Your expenses" onRetry={refetch} />
  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={financeIcon}
        title={`No expenses in ${monthName()}`}
        description="Add what you spent and it will be listed here, newest first."
        action={{ label: 'Add expense', onClick: add }}
      />
    )
  }

  return (
    <>
      <TransactionTable
        total={fmt(sumBy(expenses, (e) => e.amount))}
        summary={`spent in ${monthName()}, ${plural(expenses.length, 'expense')}`}
        addLabel="Add expense"
        detailLabel="Paid with"
        rows={expenses.map((e) => {
          const category = categories.find((c) => c.id === e.categoryId)
          return {
            id: e.id,
            name: e.description || 'Expense',
            date: e.spentDate,
            category: category?.name ?? '',
            detail: PAYMENT_LABELS[e.paymentMethod],
            amount: fmt(-toNumber(e.amount)),
            icon: categoryIcon(category),
          }
        })}
        onAdd={add}
        onEdit={(id) => openDialog({ kind: 'expense', record: expenses.find((e) => e.id === id) })}
        onDelete={setDeleting}
      />
      <DeleteDialog target={deleting} mutation={remove} onClose={() => setDeleting(null)} />
    </>
  )
}
