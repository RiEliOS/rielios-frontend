import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import DeleteDialog from '@/components/kit/DeleteDialog'
import { AmountField, FieldPair, TextField } from '@/components/kit/Field'
import Modal, { ModalActions } from '@/components/kit/Modal'
import Segmented from '@/components/kit/Segmented'
import Tile from '@/components/kit/Tile'
import HistoryList from '@/components/records/HistoryList'
import { useCurrencyCode, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useDateFormat } from '@/hooks/useDateFormat'
import { useDeposits, useRecordMutation } from '@/hooks/useRecords'
import { todayIso, toNumber } from '@/lib/records'
import { amountSchema } from '@/lib/validation'
import { api } from '@/services/api'
import { useMonthStore } from '@/store/month.store'
import type { Deposit, Saving } from '@/types/records'

const schema = z.object({
  type: z.enum(['deposit', 'withdrawal']),
  amount: amountSchema,
  depositDate: z.string().min(1, 'Choose a date'),
  description: z.string(),
})
type FormData = z.infer<typeof schema>

const TYPES = [
  { value: 'deposit', label: 'Deposit' },
  { value: 'withdrawal', label: 'Withdraw' },
] as const

export interface DepositsTarget {
  saving: Saving
  type: Deposit['type']
}

export default function DepositsDialog({ target, onClose }: { target: DepositsTarget | null; onClose: () => void }) {
  return (
    <Modal open={!!target} onClose={onClose} title={target?.saving.name ?? ''}>
      {target && <DepositForm {...target} onClose={onClose} />}
    </Modal>
  )
}

function DepositForm({ saving, type: initialType, onClose }: DepositsTarget & { onClose: () => void }) {
  const currency = useCurrencyCode()
  const signed = useSignedCurrencyFormat()
  const { fmtDateShort } = useDateFormat()
  const { monthStr } = useMonthStore()
  const { data: deposits = [], isLoading } = useDeposits(saving.id)
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: initialType, amount: '', depositDate: todayIso(), description: '' },
  })
  const type = watch('type')

  const add = useRecordMutation({
    mutationFn: (data: FormData) =>
      api.post(`/savings/${saving.id}/deposits`, { ...data, description: data.description || undefined }),
    success: ({ type }) => (type === 'deposit' ? 'Deposit added' : 'Withdrawal saved'),
    failure: 'It was not saved. Please try again.',
  })
  const remove = useRecordMutation({
    mutationFn: (id: string) => api.delete(`/savings/deposits/${id}`),
    success: 'Deleted',
    failure: 'It was not deleted. Please try again.',
  })

  const inMonth = deposits
    .filter((d) => d.depositDate.startsWith(monthStr()))
    .sort((a, b) => b.depositDate.localeCompare(a.depositDate))

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => add.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <Segmented label="Type" options={TYPES} value={type} onChange={(next) => setValue('type', next)} />
      <FieldPair>
        <AmountField id="depositAmount" label={`Amount (${currency})`} error={errors.amount?.message} {...register('amount')} />
        <TextField
          id="depositDate"
          label="Date"
          type="date"
          error={errors.depositDate?.message}
          {...register('depositDate')}
        />
      </FieldPair>
      <TextField
        id="depositNote"
        label="Note"
        optional
        placeholder="Anything to remember"
        {...register('description')}
      />
      <HistoryList
        isLoading={isLoading}
        emptyText="Nothing added or withdrawn this month."
        onDelete={setDeleting}
        items={inMonth.map((d) => {
          const isDeposit = d.type === 'deposit'
          return {
            id: d.id,
            name: d.description || (isDeposit ? 'Deposit' : 'Withdrawal'),
            // The date was picked as a calendar day, so format it as one.
            meta: fmtDateShort(d.depositDate.slice(0, 10)),
            amount: signed(isDeposit ? toNumber(d.amount) : -toNumber(d.amount)),
            gain: isDeposit,
            tile: <Tile icon={isDeposit ? ArrowDown : ArrowUp} tone={isDeposit ? 'saved' : 'neutral'} />,
          }
        })}
      />
      <ModalActions
        confirmLabel={type === 'deposit' ? 'Add deposit' : 'Withdraw'}
        pending={add.isPending}
        onCancel={onClose}
      />
      <DeleteDialog target={deleting} mutation={remove} onClose={() => setDeleting(null)} />
    </form>
  )
}
