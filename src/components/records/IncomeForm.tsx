import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AmountField, FieldPair, SelectField, TextAreaField, TextField } from '@/components/kit/Field'
import { ModalActions } from '@/components/kit/Modal'
import { stripAmountZeros, useCurrencyCode } from '@/hooks/useCurrencyFormat'
import { useCategories, useRecordMutation } from '@/hooks/useRecords'
import { todayIso } from '@/lib/records'
import { amountSchema } from '@/lib/validation'
import { financeService } from '@/services/finance.service'
import type { Income } from '@/types/finance'

const schema = z.object({
  sourceName: z.string().min(1, 'Enter where the money came from'),
  amount: amountSchema,
  receivedDate: z.string().min(1, 'Choose a date'),
  categoryId: z.string(),
  note: z.string(),
})
type FormData = z.infer<typeof schema>

export default function IncomeForm({ record, onClose }: { record?: Income; onClose: () => void }) {
  const currency = useCurrencyCode()
  const { data: categories = [] } = useCategories()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      sourceName: record?.sourceName ?? '',
      amount: stripAmountZeros(record?.amount),
      receivedDate: record?.receivedDate ?? todayIso(),
      categoryId: record?.categoryId ?? '',
      note: record?.note ?? '',
    },
  })
  const save = useRecordMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data, categoryId: data.categoryId || null }
      return record ? financeService.updateIncome(record.id, payload) : financeService.createIncome(payload)
    },
    success: record ? 'Changes saved' : 'Income added',
    failure: 'The income was not saved. Please try again.',
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <TextField
        id="sourceName"
        label="Source"
        placeholder="For example, monthly salary"
        error={errors.sourceName?.message}
        {...register('sourceName')}
      />
      <FieldPair>
        <AmountField id="amount" label={`Amount (${currency})`} error={errors.amount?.message} {...register('amount')} />
        <TextField
          id="receivedDate"
          label="Date"
          type="date"
          error={errors.receivedDate?.message}
          {...register('receivedDate')}
        />
      </FieldPair>
      <SelectField key={categories.length} id="categoryId" label="Category" optional {...register('categoryId')}>
        <option value="">No category</option>
        {categories.filter((c) => c.type === 'income').map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </SelectField>
      <TextAreaField id="note" label="Note" optional rows={2} placeholder="Anything to remember" {...register('note')} />
      <ModalActions confirmLabel={record ? 'Save changes' : 'Add income'} pending={save.isPending} onCancel={onClose} />
    </form>
  )
}
