import { useState } from 'react'
import { Calendar, Compass, Flag, PiggyBank, Plus, TrendingUp } from 'lucide-react'
import targetsIcon from '@/assets/targets.png'
import ActionMenu from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import { Card, CardTitle } from '@/components/kit/Card'
import DeleteDialog from '@/components/kit/DeleteDialog'
import LinkChip, { LINKED_BOX } from '@/components/kit/LinkChip'
import { Meter } from '@/components/kit/Meter'
import Note from '@/components/kit/Note'
import PageHeader from '@/components/kit/PageHeader'
import Pill, { StatusPill } from '@/components/kit/Pill'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import { useCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useDateFormat } from '@/hooks/useDateFormat'
import { useInvestments, useLifeAspects, useRecordMutation, useSavings, useTargets } from '@/hooks/useRecords'
import { investmentFigures, percentOf, savingProgress } from '@/lib/records'
import { api } from '@/services/api'
import { useMonthStore } from '@/store/month.store'
import { useRecordDialog } from '@/store/record-dialog.store'
import type { Priority, Target } from '@/types/records'

const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'High priority',
  medium: 'Medium priority',
  low: 'Low priority',
}

export default function TargetsPage() {
  const { monthStr } = useMonthStore()
  const openDialog = useRecordDialog((s) => s.openDialog)
  const { data: allTargets = [], isLoading, isError, refetch } = useTargets()
  const [deleting, setDeleting] = useState<Target | null>(null)
  const remove = useRecordMutation({
    mutationFn: (id: string) => api.delete(`/goals/${id}`),
    success: 'Target deleted',
    failure: 'The target was not deleted. Please try again.',
  })

  // Targets whose deadline passed before the selected month are left out.
  const targets = allTargets.filter((t) => !t.targetDate || t.targetDate.slice(0, 7) >= monthStr())
  const add = () => openDialog({ kind: 'target' })

  return (
    <>
      <PageHeader title="Targets" subtitle="What you are working towards, and the money behind it">
        <AppButton onClick={add}>
          <Plus className="size-5" aria-hidden="true" />
          New target
        </AppButton>
      </PageHeader>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-64" />)}
        </div>
      ) : isError ? (
        <LoadError what="Your targets" onRetry={refetch} />
      ) : targets.length === 0 ? (
        <EmptyState
          icon={targetsIcon}
          title="What do you want to reach?"
          description="Write it down, give it a date, and link the money that will get you there."
          action={{ label: 'New target', onClick: add }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {targets.map((target) => (
            <TargetCard
              key={target.id}
              target={target}
              onEdit={() => openDialog({ kind: 'target', record: target })}
              onDelete={() => setDeleting(target)}
            />
          ))}
        </div>
      )}

      <DeleteDialog
        target={deleting && { id: deleting.id, name: deleting.title }}
        consequence="Linked savings and investments are kept."
        mutation={remove}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}

function TargetCard({ target, onEdit, onDelete }: { target: Target; onEdit: () => void; onDelete: () => void }) {
  const { fmtDate } = useDateFormat()
  const { data: aspects = [] } = useLifeAspects()
  const aspect = aspects.find((a) => a.id === target.lifeAreaId)

  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <div className="flex flex-wrap gap-2">
            <StatusPill status={target.status} />
            <Pill icon={Flag}>{PRIORITY_LABELS[target.priority]}</Pill>
          </div>
          <CardTitle className="max-w-full break-words">{target.title}</CardTitle>
        </div>
        <ActionMenu name={target.title} onEdit={onEdit} onDelete={onDelete} />
      </div>
      {target.description && <p className="break-words text-ink-2">{target.description}</p>}
      {(aspect || target.targetDate) && (
        <div className="flex flex-wrap gap-x-[18px] gap-y-1">
          {aspect && <LinkChip to="/life-areas" icon={Compass}>{aspect.name}</LinkChip>}
          {target.targetDate && (
            <span className="inline-flex min-h-7 items-center gap-1.5 text-sm text-ink-2">
              <Calendar className="size-4" aria-hidden="true" />
              Due {fmtDate(target.targetDate)}
            </span>
          )}
        </div>
      )}
      <div className="mt-auto flex flex-col gap-2.5">
        <LinkedMoney target={target} />
        {target.status === 'completed' && <Note tone="success">You reached this target.</Note>}
      </div>
    </Card>
  )
}

/** Savings and investments behind a target, or buttons to add some. */
function LinkedMoney({ target }: { target: Target }) {
  const fmt = useCurrencyFormat()
  const openDialog = useRecordDialog((s) => s.openDialog)
  const savingsQuery = useSavings()
  const investmentsQuery = useInvestments()
  // Until both have loaded, "no money linked" could be wrong.
  if (!savingsQuery.data || !investmentsQuery.data) return null

  const savings = savingsQuery.data.filter((s) => s.personalGoalId === target.id)
  const investments = investmentsQuery.data.filter((i) => i.personalGoalId === target.id)

  if (savings.length === 0 && investments.length === 0) {
    if (target.status !== 'active') return null
    return (
      <div className={LINKED_BOX}>
        <p className="text-[13px] text-ink-2">
          No money linked. Link a saving or investment to show progress here.
        </p>
        <div className="flex flex-wrap gap-2">
          <AppButton variant="plain" onClick={() => openDialog({ kind: 'saving', targetId: target.id })}>
            <Plus className="size-5" aria-hidden="true" />
            New saving
          </AppButton>
          <AppButton variant="plain" onClick={() => openDialog({ kind: 'investment', targetId: target.id })}>
            <Plus className="size-5" aria-hidden="true" />
            New investment
          </AppButton>
        </div>
      </div>
    )
  }

  return (
    <>
      {savings.map((s) => {
        const progress = savingProgress(s)
        return (
          <div key={s.id} className={LINKED_BOX}>
            <Meter
              label={<LinkChip to="/savings" icon={PiggyBank} strong>{s.name}</LinkChip>}
              detail={<span className="font-semibold tabular-nums">{Math.round(progress)}%</span>}
              value={progress}
              fill="saved"
            />
            <p className="text-[13px] text-ink-2 tabular-nums">
              {fmt(s.savedAmount)} saved of {fmt(s.targetAmount)}
            </p>
          </div>
        )
      })}
      {investments.map((i) => {
        const { putIn, planned } = investmentFigures(i)
        const progress = percentOf(putIn, planned)
        return (
          <div key={i.id} className={LINKED_BOX}>
            {planned > 0 ? (
              <Meter
                label={<LinkChip to="/investments" icon={TrendingUp} strong>{i.name}</LinkChip>}
                detail={<span className="font-semibold tabular-nums">{Math.round(progress)}%</span>}
                value={progress}
                fill="invested"
              />
            ) : (
              <LinkChip to="/investments" icon={TrendingUp} strong>{i.name}</LinkChip>
            )}
            <p className="text-[13px] text-ink-2 tabular-nums">
              {fmt(putIn)} put in{planned > 0 && ` of ${fmt(planned)}`}
            </p>
          </div>
        )
      })}
    </>
  )
}
