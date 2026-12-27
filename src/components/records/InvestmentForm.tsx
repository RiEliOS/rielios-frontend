import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AmountField, FieldPair, SelectField, TextAreaField, TextField } from '@/components/kit/Field'
import { ModalActions } from '@/components/kit/Modal'
import { stripAmountZeros, useCurrencyCode } from '@/hooks/useCurrencyFormat'
import { useLifeAspects, useRecordMutation, useTargets } from '@/hooks/useRecords'
import { optionalAmountSchema } from '@/lib/validation'
import { api } from '@/services/api'
import type { Investment } from '@/types/records'
import StatusField, { STATUSES } from './StatusField'

const schema = z.object({
  name: z.string().min(1, 'Enter a name').max(150, 'Use 150 characters or fewer'),
  plannedBudget: optionalAmountSchema,
  expectedReturn: optionalAmountSchema,
  startDate: z.string(),
  targetDate: z.string(),
  personalGoalId: z.string(),
  lifeAreaId: z.string(),
  description: z.string(),
  status: z.enum(STATUSES),
})
type FormData = z.infer<typeof schema>

export default function InvestmentForm({ record, targetId, onClose }: {
  record?: Investment
  /** Target to link a new investment to. */
  targetId?: string
  onClose: () => void
}) {
  const currency = useCurrencyCode()
  const { data: targets = [] } = useTargets()
  const { data: aspects = [] } = useLifeAspects()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: record?.name ?? '',
      plannedBudget: stripAmountZeros(record?.plannedBudget),
      expectedReturn: stripAmountZeros(record?.expectedReturn),
      startDate: record?.startDate?.slice(0, 10) ?? '',
      targetDate: record?.targetDate?.slice(0, 10) ?? '',
      personalGoalId: record?.personalGoalId ?? targetId ?? '',
      lifeAreaId: record?.lifeAreaId ?? '',
      description: record?.description ?? '',
      status: record?.status ?? 'active',
    },
  })
  const save = useRecordMutation({
    mutationFn: ({ status, ...data }: FormData) => {
      const payload = {
        name: data.name,
        // Empty fields go as null, so clearing one while editing really clears it.
        description: data.description || null,
        plannedBudget: data.plannedBudget || null,
        expectedReturn: data.expectedReturn || null,
        personalGoalId: data.personalGoalId || null,
        lifeAreaId: data.lifeAreaId || null,
        startDate: data.startDate || null,
        targetDate: data.targetDate || null,
      }
      // New investments are always active; the API only takes a status on updates.
      return record ? api.patch(`/investments/${record.id}`, { ...payload, status }) : api.post('/investments', payload)
    },
    success: record ? 'Changes saved' : 'Investment added',
    failure: 'The investment was not saved. Please try again.',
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
        placeholder="For example, index fund"
        error={errors.name?.message}
        {...register('name')}
      />
      <FieldPair>
        <AmountField
          id="plannedBudget"
          label={`Planned budget (${currency})`}
          error={errors.plannedBudget?.message}
          {...register('plannedBudget')}
        />
        <AmountField
          id="expectedReturn"
          label={`Expected return (${currency})`}
          error={errors.expectedReturn?.message}
          {...register('expectedReturn')}
        />
      </FieldPair>
      <FieldPair>
        <TextField id="startDate" label="Start date" optional type="date" {...register('startDate')} />
        <TextField id="targetDate" label="Target date" optional type="date" {...register('targetDate')} />
      </FieldPair>
      <FieldPair>
        <SelectField key={`t${targets.length}`} id="personalGoalId" label="Linked target" {...register('personalGoalId')}>
          <option value="">No target</option>
          {targets.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </SelectField>
        <SelectField key={`a${aspects.length}`} id="lifeAreaId" label="Life aspect" {...register('lifeAreaId')}>
          <option value="">No life aspect</option>
          {aspects.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </SelectField>
      </FieldPair>
      <TextAreaField
        id="investmentDescription"
        label="Description"
        optional
        rows={2}
        placeholder="What is the plan?"
        {...register('description')}
      />
      {record && <StatusField {...register('status')} />}
      <ModalActions
        confirmLabel={record ? 'Save changes' : 'Create investment'}
        pending={save.isPending}
        onCancel={onClose}
      />
    </form>
  )
}
