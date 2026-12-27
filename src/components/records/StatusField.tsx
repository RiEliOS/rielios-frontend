import type { ComponentProps } from 'react'
import { SelectField } from '@/components/kit/Field'

export const STATUSES = ['active', 'completed', 'paused', 'cancelled'] as const

export default function StatusField(props: ComponentProps<'select'>) {
  return (
    <SelectField id="status" label="Status" {...props}>
      <option value="active">Active</option>
      <option value="completed">Completed</option>
      <option value="paused">Paused</option>
      <option value="cancelled">Cancelled</option>
    </SelectField>
  )
}
