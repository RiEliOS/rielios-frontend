import { useState } from 'react'
import { Calendar, Compass, Plus, Target as TargetIcon, TriangleAlert } from 'lucide-react'
import investmentIcon from '@/assets/investment.png'
import ActionMenu from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import { BigNumber, Card, CardGrid, CardTitle } from '@/components/kit/Card'
import DeleteDialog from '@/components/kit/DeleteDialog'
import LinkChip from '@/components/kit/LinkChip'
import { Bar, type Fill } from '@/components/kit/Meter'
import Note from '@/components/kit/Note'
import PageHeader from '@/components/kit/PageHeader'
import Pill, { StatusPill } from '@/components/kit/Pill'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import { useCurrencyFormat, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useInvestments, useLifeAspects, useRecordMutation, useTargets } from '@/hooks/useRecords'
import { daysLeft, dueLabel, investmentFigures, percentOf, plural, sumBy } from '@/lib/records'
import { cn } from '@/lib/utils'
import { api } from '@/services/api'
import { useMonthStore } from '@/store/month.store'
import { useRecordDialog } from '@/store/record-dialog.store'
import type { Investment } from '@/types/records'
import CloseInvestmentDialog from './CloseInvestmentDialog'
import EntriesDialog from './EntriesDialog'

export default function InvestmentsPage() {
  const { monthStr } = useMonthStore()
  const openDialog = useRecordDialog((s) => s.openDialog)
  const { data: allInvestments = [], isLoading, isError, refetch } = useInvestments()
  const [entriesFor, setEntriesFor] = useState<Investment | null>(null)
  const [closing, setClosing] = useState<Investment | null>(null)
  const [deleting, setDeleting] = useState<Investment | null>(null)
  const remove = useRecordMutation({
    mutationFn: (id: string) => api.delete(`/investments/${id}`),
    success: 'Investment deleted',
    failure: 'The investment was not deleted. Please try again.',
  })

  // Only investments running at some point in the selected month.
  const investments = allInvestments.filter(
    (i) =>
      (!i.startDate || i.startDate.slice(0, 7) <= monthStr()) &&
      (!i.targetDate || i.targetDate.slice(0, 7) >= monthStr()),
  )
  const add = () => openDialog({ kind: 'investment' })

  return (
    <>
      <PageHeader title="Investments" subtitle="What you planned, what you put in, what came back">
        <AppButton onClick={add}>
          <Plus className="size-5" aria-hidden="true" />
          New investment
        </AppButton>
      </PageHeader>

      {isLoading ? (
        <>
          <Skeleton className="h-28" />
          <CardGrid>{[1, 2, 3].map((i) => <Skeleton key={i} className="h-[480px]" />)}</CardGrid>
        </>
      ) : isError ? (
        <LoadError what="Your investments" onRetry={refetch} />
      ) : investments.length === 0 ? (
        <EmptyState
          icon={investmentIcon}
          title="Track your first investment"
          description="Set a budget and the return you hope for, then record what really happens."
          action={{ label: 'New investment', onClick: add }}
        />
      ) : (
        <>
          <Totals investments={investments} />
          <CardGrid>
            {investments.map((investment) => (
              <InvestmentCard
                key={investment.id}
                investment={investment}
                onEntries={() => setEntriesFor(investment)}
                onClose={() => setClosing(investment)}
                onEdit={() => openDialog({ kind: 'investment', record: investment })}
                onDelete={() => setDeleting(investment)}
              />
            ))}
          </CardGrid>
        </>
      )}

      <EntriesDialog investment={entriesFor} onClose={() => setEntriesFor(null)} />
      <CloseInvestmentDialog investment={closing} onClose={() => setClosing(null)} />
      <DeleteDialog
        target={deleting}
        consequence="Its entries are deleted too."
        mutation={remove}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}

function Totals({ investments }: { investments: Investment[] }) {
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()
  const open = investments.filter((i) => i.status === 'active').map(investmentFigures)
  const closed = investments.filter((i) => i.status === 'completed').map(investmentFigures)
  const result = sumBy(closed, (f) => f.result)

  const figures = [
    {
      label: 'In open investments',
      value: fmt(sumBy(open, (f) => f.putIn)),
      note: `of ${fmt(sumBy(open, (f) => f.planned))} planned`,
    },
    {
      label: 'Returned so far',
      value: fmt(sumBy(open, (f) => f.returned)),
      note: `of ${fmt(sumBy(open, (f) => f.expected))} expected`,
    },
    {
      label: result < 0 ? 'Loss from closed' : 'Profit from closed',
      value: signed(result),
      note: closed.length ? `${plural(closed.length, 'investment')} closed` : 'None closed yet',
      className: result > 0 ? 'text-income' : result < 0 ? 'text-bad' : undefined,
    },
  ]

  return (
    <Card>
      <CardGrid className="gap-[18px] sm:gap-[18px]">
        {figures.map((f) => (
          <div key={f.label} className="min-w-0">
            <p className="text-[13px] text-ink-2">{f.label}</p>
            <BigNumber className={f.className}>{f.value}</BigNumber>
            <p className="text-[13px] text-ink-2">{f.note}</p>
          </div>
        ))}
      </CardGrid>
    </Card>
  )
}

function Figure({ label, amount, of, value, fill }: {
  label: string
  amount: string
  of?: string
  value: number
  fill: Fill
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums">
          <span className="text-lg font-semibold">{amount}</span>
          {of && <span className="text-[13px] text-ink-2"> {of}</span>}
        </span>
      </div>
      {of && <Bar value={value} fill={fill} />}
    </div>
  )
}

function InvestmentCard({ investment, onEntries, onClose, onEdit, onDelete }: {
  investment: Investment
  onEntries: () => void
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const fmt = useCurrencyFormat()
  const { data: targets = [] } = useTargets()
  const { data: aspects = [] } = useLifeAspects()
  const target = targets.find((t) => t.id === investment.personalGoalId)
  const aspect = aspects.find((a) => a.id === investment.lifeAreaId)
  const f = investmentFigures(investment)
  const days = daysLeft(investment)

  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <div className="flex flex-wrap gap-2">
            <StatusPill status={investment.status} />
            {days !== null && (
              <Pill
                tone={days < 0 ? 'bad' : days <= 7 ? 'warn' : 'neutral'}
                icon={days <= 7 ? Calendar : undefined}
              >
                {dueLabel(days)}
              </Pill>
            )}
          </div>
          <CardTitle className="max-w-full break-words">{investment.name}</CardTitle>
        </div>
        <ActionMenu name={investment.name} onEdit={onEdit} onDelete={onDelete} />
      </div>
      {investment.description && <p className="break-words text-ink-2">{investment.description}</p>}
      {(target || aspect) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {target && <LinkChip to="/targets" icon={TargetIcon}>{target.title}</LinkChip>}
          {aspect && <LinkChip to="/life-areas" icon={Compass}>{aspect.name}</LinkChip>}
        </div>
      )}
      <Figure
        label="Put in"
        amount={fmt(f.putIn)}
        of={f.planned ? `of ${fmt(f.planned)} planned` : undefined}
        value={percentOf(f.putIn, f.planned)}
        fill={f.overBudget ? 'bad' : 'invested'}
      />
      <Figure
        label="Returned"
        amount={fmt(f.returned)}
        of={f.expected ? `of ${fmt(f.expected)} expected` : undefined}
        value={percentOf(f.returned, f.expected)}
        fill="income"
      />
      <p className="text-[13px] text-ink-2">
        {fmt(f.contributed)} contributed{f.costs > 0 && `, ${fmt(f.costs)} costs`}
      </p>
      <Outcome investment={investment} />
      <div className={cn('mt-auto flex gap-2.5 *:flex-1')}>
        {investment.status === 'active' ? (
          <>
            <AppButton onClick={onEntries}>
              <Plus className="size-5" aria-hidden="true" />
              Add entry
            </AppButton>
            <AppButton variant="plain" onClick={onClose}>Close</AppButton>
          </>
        ) : (
          <AppButton variant="plain" onClick={onEntries}>See entries</AppButton>
        )}
      </div>
    </Card>
  )
}

function Outcome({ investment }: { investment: Investment }) {
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()
  const { result, putIn, overBudget } = investmentFigures(investment)

  if (investment.status === 'completed') {
    if (result === 0) return <Note tone="neutral">Closed. It broke even.</Note>
    return (
      <Note tone={result > 0 ? 'success' : 'error'}>
        <b className="font-semibold">{signed(result)} {result > 0 ? 'profit' : 'loss'}</b> on {fmt(putIn)} put in.
      </Note>
    )
  }
  if (overBudget > 0) return <Note tone="error" icon={TriangleAlert}>{fmt(overBudget)} over the planned budget.</Note>
  if (investment.status === 'active') {
    return <Note tone="neutral">Still open. Profit or loss is counted when you close it.</Note>
  }
  return null
}
