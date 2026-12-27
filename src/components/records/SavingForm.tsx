import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AmountField, FieldPair, SelectField, TextAreaField, TextField } from '@/components/kit/Field'
import { ModalActions } from '@/components/kit/Modal'
import { stripAmountZeros, useCurrencyCode } from '@/hooks/useCurrencyFormat'
import { useRecordMutation, useTargets } from '@/hooks/useRecords'
import { amountSchema } from '@/lib/validation'
import { api } from '@/services/api'
import type { Saving } from '@/types/records'
import StatusField, { STATUSES } from './StatusField'

const schema = z.object({
  name: z.string().min(1, 'Enter a name').max(100, 'Use 100 characters or fewer'),
  targetAmount: amountSchema,
  deadline: z.string(),
  personalGoalId: z.string(),
  description: z.string(),
  status: z.enum(STATUSES),
})
type FormData = z.infer<typeof schema>

export default function SavingForm({ record, targetId, onClose }: {
  record?: Saving
  /** Target to link a new saving to. */
  targetId?: string
  onClose: () => void
}) {
  const currency = useCurrencyCode()
  const { data: targets = [] } = useTargets()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: record?.name ?? '',
      targetAmount: stripAmountZeros(record?.targetAmount),
      deadline: record?.deadline?.slice(0, 10) ?? '',
      personalGoalId: record?.personalGoalId ?? targetId ?? '',
      description: record?.description ?? '',
      status: record?.status ?? 'active',
    },
  })
  const save = useRecordMutation({
    // Empty fields go as null, so clearing one while editing really clears it.
    mutationFn: (data: FormData) => {
      const payload = {
        ...data,
        deadline: data.deadline || null,
        personalGoalId: data.personalGoalId || null,
        description: data.description || null,
      }
      return record ? api.patch(`/savings/${record.id}`, payload) : api.post('/savings', payload)
    },
    success: record ? 'Changes saved' : 'Saving added',
    failure: 'The saving was not saved. Please try again.',
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <TextField
        id="name"
        label="Name"
        placeholder="For example, emergency fund"
        error={errors.name?.message}
        {...register('name')}
      />
      <FieldPair>
        <AmountField
          id="targetAmount"
          label={`Goal amount (${currency})`}
          placeholder="5,000.00"
          error={errors.targetAmount?.message}
          {...register('targetAmount')}
        />
        <TextField id="deadline" label="Deadline" optional type="date" {...register('deadline')} />
      </FieldPair>
      <SelectField key={targets.length} id="personalGoalId" label="Linked target" optional {...register('personalGoalId')}>
        <option value="">No target</option>
        {targets.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
      </SelectField>
      <TextAreaField
        id="savingDescription"
        label="Description"
        optional
        rows={2}
        placeholder="What are you saving for?"
        {...register('description')}
      />
      {record && <StatusField {...register('status')} />}
      <ModalActions confirmLabel={record ? 'Save changes' : 'Create saving'} pending={save.isPending} onCancel={onClose} />
    </form>
  )
}
