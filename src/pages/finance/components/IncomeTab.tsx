import { useState } from 'react'
import financeIcon from '@/assets/finance.png'
import DeleteDialog from '@/components/kit/DeleteDialog'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import { useCurrencyFormat, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useCategories, useIncome, useRecordMutation } from '@/hooks/useRecords'
import { categoryIcon } from '@/lib/category-icon'
import { plural, sumBy, toNumber } from '@/lib/records'
import { financeService } from '@/services/finance.service'
import { useMonthStore } from '@/store/month.store'
import { useRecordDialog } from '@/store/record-dialog.store'
import TransactionTable from './TransactionTable'

export default function IncomeTab() {
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()
  const { monthName } = useMonthStore()
  const openDialog = useRecordDialog((s) => s.openDialog)
  const { data: income = [], isLoading, isError, refetch } = useIncome()
  const { data: categories = [] } = useCategories()
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null)
  const remove = useRecordMutation({
    mutationFn: financeService.deleteIncome,
    success: 'Income deleted',
    failure: 'The income was not deleted. Please try again.',
  })

  const add = () => openDialog({ kind: 'income' })

  if (isLoading) return <Skeleton className="h-96" />
  if (isError) return <LoadError what="Your income" onRetry={refetch} />
  if (income.length === 0) {
    return (
      <EmptyState
        icon={financeIcon}
        title={`No income in ${monthName()}`}
        description="Add what you earned and it will be listed here, newest first."
        action={{ label: 'Add income', onClick: add }}
      />
    )
  }

  return (
    <>
      <TransactionTable
        gain
        total={fmt(sumBy(income, (i) => i.amount))}
        summary={`received in ${monthName()}, ${plural(income.length, 'payment')}`}
        addLabel="Add income"
        detailLabel="Note"
        rows={income.map((i) => {
          const category = categories.find((c) => c.id === i.categoryId)
          return {
            id: i.id,
            name: i.sourceName,
            date: i.receivedDate,
            category: category?.name ?? '',
            detail: i.note ?? '',
            amount: signed(toNumber(i.amount)),
            icon: categoryIcon(category),
          }
        })}
        onAdd={add}
        onEdit={(id) => openDialog({ kind: 'income', record: income.find((i) => i.id === id) })}
        onDelete={setDeleting}
      />
      <DeleteDialog target={deleting} mutation={remove} onClose={() => setDeleting(null)} />
    </>
  )
}
