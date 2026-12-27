import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FieldPair, SelectField, TextAreaField, TextField } from '@/components/kit/Field'
import { ModalActions } from '@/components/kit/Modal'
import { useLifeAspects, useRecordMutation } from '@/hooks/useRecords'
import { api } from '@/services/api'
import type { Target } from '@/types/records'
import StatusField, { STATUSES } from './StatusField'

const schema = z.object({
  title: z.string().min(1, 'Enter a title').max(150, 'Use 150 characters or fewer'),
  priority: z.enum(['low', 'medium', 'high']),
  targetDate: z.string(),
  lifeAreaId: z.string(),
  description: z.string(),
  status: z.enum(STATUSES),
})
type FormData = z.infer<typeof schema>

export default function TargetForm({ record, onClose }: { record?: Target; onClose: () => void }) {
  const { data: aspects = [] } = useLifeAspects()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: record?.title ?? '',
      priority: record?.priority ?? 'medium',
      targetDate: record?.targetDate?.slice(0, 10) ?? '',
      lifeAreaId: record?.lifeAreaId ?? '',
      description: record?.description ?? '',
      status: record?.status ?? 'active',
    },
  })
  const save = useRecordMutation({
    mutationFn: ({ status, ...data }: FormData) => {
      // Empty fields go as null, so clearing one while editing really clears it.
      const payload = {
        ...data,
        targetDate: data.targetDate || null,
        lifeAreaId: data.lifeAreaId || null,
        description: data.description || null,
      }
      // New targets are always active; the API only takes a status on updates.
      return record ? api.patch(`/goals/${record.id}`, { ...payload, status }) : api.post('/goals', payload)
    },
    success: record ? 'Changes saved' : 'Target added',
    failure: 'The target was not saved. Please try again.',
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <TextField
        id="title"
        label="Title"
        placeholder="For example, run a half marathon"
        error={errors.title?.message}
        {...register('title')}
      />
      <FieldPair>
        <SelectField id="priority" label="Priority" {...register('priority')}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </SelectField>
        <TextField id="targetDate" label="Deadline" optional type="date" {...register('targetDate')} />
      </FieldPair>
      <SelectField key={aspects.length} id="lifeAreaId" label="Life aspect" optional {...register('lifeAreaId')}>
        <option value="">No life aspect</option>
        {aspects.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </SelectField>
      <TextAreaField
        id="targetDescription"
        label="Description"
        optional
        rows={2}
        placeholder="What does reaching this look like?"
        {...register('description')}
      />
      {record && <StatusField {...register('status')} />}
      <ModalActions confirmLabel={record ? 'Save changes' : 'Create target'} pending={save.isPending} onCancel={onClose} />
    </form>
  )
}
