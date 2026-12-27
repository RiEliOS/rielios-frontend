import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDown, ArrowUp, CircleCheck, Pencil, type LucideIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import DeleteDialog from '@/components/kit/DeleteDialog'
import { AmountField, TextField } from '@/components/kit/Field'
import Modal, { ModalActions } from '@/components/kit/Modal'
import Segmented from '@/components/kit/Segmented'
import Tile from '@/components/kit/Tile'
import HistoryList from '@/components/records/HistoryList'
import { useCurrencyCode, useCurrencyFormat, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useDateFormat } from '@/hooks/useDateFormat'
import { useEntries, useRecordMutation } from '@/hooks/useRecords'
import { toNumber } from '@/lib/records'
import { optionalAmountSchema } from '@/lib/validation'
import { api } from '@/services/api'
import { useMonthStore } from '@/store/month.store'
import type { Investment, InvestmentEntry } from '@/types/records'

const schema = z
  .object({
    entryType: z.enum(['contribution', 'expense', 'return', 'note']),
    amount: optionalAmountSchema,
    description: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.entryType !== 'note' && !data.amount) {
      ctx.addIssue({ code: 'custom', path: ['amount'], message: 'Enter an amount' })
    }
    if (data.entryType === 'note' && !data.description.trim()) {
      ctx.addIssue({ code: 'custom', path: ['description'], message: 'Write the note' })
    }
  })
type FormData = z.infer<typeof schema>

const TYPES = [
  { value: 'contribution', label: 'Contribution' },
  { value: 'expense', label: 'Cost' },
  { value: 'return', label: 'Return' },
  { value: 'note', label: 'Note' },
] as const

const LOOKS: Record<InvestmentEntry['entryType'], {
  label: string; icon: LucideIcon; tone: 'invested' | 'spent' | 'success' | 'neutral'
}> = {
  contribution: { label: 'Contribution', icon: ArrowDown, tone: 'invested' },
  expense: { label: 'Cost', icon: ArrowUp, tone: 'spent' },
  return: { label: 'Return', icon: ArrowDown, tone: 'success' },
  note: { label: 'Note', icon: Pencil, tone: 'neutral' },
  realized_pnl: { label: 'Closing result', icon: CircleCheck, tone: 'neutral' },
}

export default function EntriesDialog({ investment, onClose }: { investment: Investment | null; onClose: () => void }) {
  return (
    <Modal open={!!investment} onClose={onClose} title={investment?.name ?? ''}>
      {investment && <EntryForm investment={investment} onClose={onClose} />}
    </Modal>
  )
}

function EntryForm({ investment, onClose }: { investment: Investment; onClose: () => void }) {
  const currency = useCurrencyCode()
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()
  const { fmtDateShort } = useDateFormat()
  const { monthStr } = useMonthStore()
  const { data: entries = [], isLoading } = useEntries(investment.id)
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null)

  const { register, handleSubmit, watch, setValue, clearErrors, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { entryType: 'contribution', amount: '', description: '' },
  })
  const entryType = watch('entryType')

  const add = useRecordMutation({
    mutationFn: (data: FormData) =>
      api.post(`/investments/${investment.id}/entries`, {
        entryType: data.entryType,
        amount: data.entryType === 'note' ? undefined : data.amount,
        description: data.description || undefined,
      }),
    success: 'Entry added',
    failure: 'The entry was not saved. Please try again.',
  })
  const remove = useRecordMutation({
    mutationFn: (id: string) => api.delete(`/investments/entries/${id}`),
    success: 'Entry deleted',
    failure: 'The entry was not deleted. Please try again.',
  })

  const inMonth = entries
    .filter((e) => e.entryDate.startsWith(monthStr()))
    .sort((a, b) => b.entryDate.localeCompare(a.entryDate))

  function amountText({ entryType, amount }: InvestmentEntry) {
    if (!amount) return ''
    const isGain = entryType === 'return' || entryType === 'realized_pnl'
    return isGain ? signed(toNumber(amount)) : fmt(amount)
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => add.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <Segmented
        compact
        label="Type"
        options={TYPES}
        value={entryType}
        onChange={(next) => { setValue('entryType', next); clearErrors() }}
      />
      {entryType !== 'note' && (
        <AmountField id="entryAmount" label={`Amount (${currency})`} error={errors.amount?.message} {...register('amount')} />
      )}
      <TextField
        id="entryDescription"
        label={entryType === 'note' ? 'Note' : 'Description'}
        optional={entryType !== 'note'}
        placeholder={entryType === 'note' ? 'Anything to remember' : 'For example, monthly contribution'}
        error={errors.description?.message}
        {...register('description')}
      />
      <HistoryList
        isLoading={isLoading}
        emptyText="No entries this month."
        onDelete={setDeleting}
        items={inMonth.map((e) => {
          const { label, icon, tone } = LOOKS[e.entryType]
          return {
            id: e.id,
            name: e.description || label,
            meta: `${label}, ${fmtDateShort(e.entryDate)}`,
            amount: amountText(e),
            gain: e.entryType === 'return',
            locked: e.entryType === 'realized_pnl',
            tile: <Tile icon={icon} tone={tone} />,
          }
        })}
      />
      <ModalActions confirmLabel="Add entry" pending={add.isPending} onCancel={onClose} />
      <DeleteDialog target={deleting} mutation={remove} onClose={() => setDeleting(null)} />
    </form>
  )
}
