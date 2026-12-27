import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus, Target as TargetIcon } from 'lucide-react'
import savingsIcon from '@/assets/savings.png'
import ActionMenu from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import { BigNumber, Card, CardGrid, CardTitle } from '@/components/kit/Card'
import DeleteDialog from '@/components/kit/DeleteDialog'
import LinkChip from '@/components/kit/LinkChip'
import { Bar } from '@/components/kit/Meter'
import PageHeader from '@/components/kit/PageHeader'
import { StatusPill } from '@/components/kit/Pill'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import { useCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useDateFormat } from '@/hooks/useDateFormat'
import { financeReportQuery, useRecordMutation, useSavings, useTargets } from '@/hooks/useRecords'
import { percentOf, savingProgress, sumBy } from '@/lib/records'
import { api } from '@/services/api'
import { useMonthStore } from '@/store/month.store'
import { useRecordDialog } from '@/store/record-dialog.store'
import type { Saving } from '@/types/records'
import DepositsDialog, { type DepositsTarget } from './DepositsDialog'

export default function SavingsPage() {
  const fmt = useCurrencyFormat()
  const { selectedMonth, selectedYear, monthName, monthStr } = useMonthStore()
  const openDialog = useRecordDialog((s) => s.openDialog)
  const { data: allSavings = [], isLoading, isError, refetch } = useSavings()
  const { data: report } = useQuery(financeReportQuery(selectedMonth, selectedYear))
  const [deposits, setDeposits] = useState<DepositsTarget | null>(null)
  const [deleting, setDeleting] = useState<Saving | null>(null)
  const remove = useRecordMutation({
    mutationFn: (id: string) => api.delete(`/savings/${id}`),
    success: 'Saving deleted',
    failure: 'The saving was not deleted. Please try again.',
  })

  // Savings whose deadline passed before the selected month are left out.
  const savings = allSavings.filter((s) => !s.deadline || s.deadline.slice(0, 7) >= monthStr())
  const saved = sumBy(savings, (s) => s.savedAmount)
  const goal = sumBy(savings, (s) => s.targetAmount)
  const add = () => openDialog({ kind: 'saving' })

  return (
    <>
      <PageHeader title="Savings" subtitle="Money set aside for something specific">
        <AppButton onClick={add}>
          <Plus className="size-5" aria-hidden="true" />
          New saving
        </AppButton>
      </PageHeader>

      {isLoading ? (
        <>
          <Skeleton className="h-40" />
          <CardGrid>{[1, 2, 3].map((i) => <Skeleton key={i} className="h-80" />)}</CardGrid>
        </>
      ) : isError ? (
        <LoadError what="Your savings" onRetry={refetch} />
      ) : savings.length === 0 ? (
        <EmptyState
          icon={savingsIcon}
          title="Save for something you want"
          description="Name it, set an amount, and add to it whenever you can."
          action={{ label: 'New saving', onClick: add }}
        />
      ) : (
        <>
          <Card>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] text-ink-2">Total saved</p>
                <BigNumber className="text-4xl leading-[1.15]">{fmt(saved)}</BigNumber>
              </div>
              <p className="text-ink-2">
                <span className="font-semibold text-ink tabular-nums">{fmt(Math.max(goal - saved, 0))}</span> to go of{' '}
                {fmt(goal)}
              </p>
            </div>
            <Bar value={percentOf(saved, goal)} fill="saved" />
            {report && (
              <p className="text-[13px] text-ink-2">
                In {monthName()}: {fmt(report.totalDeposited)} deposited, {fmt(report.totalWithdrawn)} withdrawn
              </p>
            )}
          </Card>
          <CardGrid>
            {savings.map((saving) => (
              <SavingCard
                key={saving.id}
                saving={saving}
                onDeposit={(type) => setDeposits({ saving, type })}
                onEdit={() => openDialog({ kind: 'saving', record: saving })}
                onDelete={() => setDeleting(saving)}
              />
            ))}
          </CardGrid>
        </>
      )}

      <DepositsDialog target={deposits} onClose={() => setDeposits(null)} />
      <DeleteDialog
        target={deleting}
        consequence="Its deposits are deleted too."
        mutation={remove}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}

function SavingCard({ saving, onDeposit, onEdit, onDelete }: {
  saving: Saving
  onDeposit: (type: DepositsTarget['type']) => void
  onEdit: () => void
  onDelete: () => void
}) {
  const fmt = useCurrencyFormat()
  const { fmtDate } = useDateFormat()
  const { data: targets = [] } = useTargets()
  const target = targets.find((t) => t.id === saving.personalGoalId)
  const progress = savingProgress(saving)

  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <StatusPill status={saving.status} />
          <CardTitle className="max-w-full break-words">{saving.name}</CardTitle>
        </div>
        <ActionMenu name={saving.name} onEdit={onEdit} onDelete={onDelete} />
      </div>
      {saving.description && <p className="break-words text-ink-2">{saving.description}</p>}
      {target && <div><LinkChip to="/targets" icon={TargetIcon}>{target.title}</LinkChip></div>}
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <BigNumber>{fmt(saving.savedAmount)}</BigNumber>
          <span className="font-semibold tabular-nums">{Math.round(progress)}%</span>
        </div>
        <Bar value={progress} fill="saved" />
        <p className="text-[13px] text-ink-2">
          of {fmt(saving.targetAmount)}{saving.deadline && `. Due ${fmtDate(saving.deadline)}`}
        </p>
      </div>
      <div className="flex gap-2.5 *:flex-1">
        {saving.status === 'active' ? (
          <>
            <AppButton variant="plain" onClick={() => onDeposit('deposit')}>
              <Plus className="size-5" aria-hidden="true" />
              Deposit
            </AppButton>
            <AppButton variant="plain" onClick={() => onDeposit('withdrawal')}>Withdraw</AppButton>
          </>
        ) : (
          <AppButton variant="plain" onClick={() => onDeposit('deposit')}>See deposits</AppButton>
        )}
      </div>
    </Card>
  )
}
