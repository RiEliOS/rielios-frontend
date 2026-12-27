import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AmountField, FieldPair, SelectField, TextAreaField, TextField } from '@/components/kit/Field'
import { ModalActions } from '@/components/kit/Modal'
import Note from '@/components/kit/Note'
import { stripAmountZeros, useCurrencyCode, useCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useBudgets, useCategories, useRecordMutation } from '@/hooks/useRecords'
import { todayIso, toNumber } from '@/lib/records'
import { amountSchema, sanitizeAmountInput } from '@/lib/validation'
import { financeService } from '@/services/finance.service'
import type { Expense } from '@/types/finance'

const schema = z.object({
  description: z.string(),
  amount: amountSchema,
  categoryId: z.string(),
  spentDate: z.string().min(1, 'Choose a date'),
  paymentMethod: z.enum(['card', 'cash', 'bank_transfer', 'other']),
  note: z.string(),
})
type FormData = z.infer<typeof schema>

export default function ExpenseForm({ record, onClose }: { record?: Expense; onClose: () => void }) {
  const currency = useCurrencyCode()
  const { data: categories = [] } = useCategories()
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: record?.description ?? '',
      amount: stripAmountZeros(record?.amount),
      categoryId: record?.categoryId ?? '',
      spentDate: record?.spentDate ?? todayIso(),
      paymentMethod: record?.paymentMethod ?? 'card',
      note: record?.note ?? '',
    },
  })
  const save = useRecordMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data, categoryId: data.categoryId || null }
      return record ? financeService.updateExpense(record.id, payload) : financeService.createExpense(payload)
    },
    success: record ? 'Changes saved' : 'Expense added',
    failure: 'The expense was not saved. Please try again.',
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <TextField id="description" label="Description" optional placeholder="What was it for?" {...register('description')} />
      <FieldPair>
        <AmountField id="amount" label={`Amount (${currency})`} error={errors.amount?.message} {...register('amount')} />
        {/* Remounted when categories arrive, so a saved choice is selected. */}
        <SelectField key={categories.length} id="categoryId" label="Category" {...register('categoryId')}>
          <option value="">No category</option>
          {categories.filter((c) => c.type === 'expense').map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SelectField>
      </FieldPair>
      <BudgetHint
        record={record}
        categoryId={watch('categoryId')}
        categoryName={categories.find((c) => c.id === watch('categoryId'))?.name ?? 'this category'}
        date={watch('spentDate')}
        amount={toNumber(sanitizeAmountInput(watch('amount')))}
      />
      <FieldPair>
        <TextField id="spentDate" label="Date" type="date" error={errors.spentDate?.message} {...register('spentDate')} />
        <SelectField id="paymentMethod" label="Paid with" {...register('paymentMethod')}>
          <option value="card">Card</option>
          <option value="cash">Cash</option>
          <option value="bank_transfer">Bank transfer</option>
          <option value="other">Other</option>
        </SelectField>
      </FieldPair>
      <TextAreaField id="note" label="Note" optional rows={2} placeholder="Anything to remember" {...register('note')} />
      <ModalActions confirmLabel={record ? 'Save changes' : 'Add expense'} pending={save.isPending} onCancel={onClose} />
    </form>
  )
}

/** What the expense would leave in its category's budget for that month. */
function BudgetHint({ record, categoryId, categoryName, date, amount }: {
  record?: Expense
  categoryId: string
  categoryName: string
  date: string
  amount: number
}) {
  const fmt = useCurrencyFormat()
  const { data: budgets = [] } = useBudgets()
  const month = date.slice(0, 7)
  const budget = budgets.find(
    (b) => b.categoryId === categoryId && `${b.year}-${String(b.month).padStart(2, '0')}` === month,
  )
  if (!budget) return null

  // When editing, the saved amount is already in this budget unless it was in another category or month.
  const alreadyCounted = record?.categoryId === categoryId && record.spentDate.startsWith(month)
  const spent = toNumber(budget.actualSpent) - (alreadyCounted ? toNumber(record.amount) : 0) + amount
  const limit = toNumber(budget.plannedBudget)
  const left = limit - spent
  const tone = left < 0 ? 'error' : left < limit * 0.1 ? 'warning' : 'info'

  return (
    <Note tone={tone} role="status">
      <p className="font-semibold">
        {tone === 'error'
          ? amount
            ? `This puts ${categoryName} ${fmt(-left)} over budget`
            : `${categoryName} is already ${fmt(-left)} over budget`
          : tone === 'warning'
            ? `Only ${fmt(left)} would be left for ${categoryName}`
            : `${fmt(left)} left for ${categoryName}`}
      </p>
      <p>{fmt(spent)} of {fmt(limit)} {amount ? 'after this expense' : 'spent so far'}</p>
    </Note>
  )
}
