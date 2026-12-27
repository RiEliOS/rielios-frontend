import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, Plus, TriangleAlert } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import cashIcon from '@/assets/cash.png'
import ActionMenu from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import { BigNumber, Card, CardTitle } from '@/components/kit/Card'
import DeleteDialog from '@/components/kit/DeleteDialog'
import { AmountField, FieldPair, SelectField, TextField } from '@/components/kit/Field'
import { Bar } from '@/components/kit/Meter'
import Modal, { ModalActions } from '@/components/kit/Modal'
import Pill from '@/components/kit/Pill'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import Tile from '@/components/kit/Tile'
import { stripAmountZeros, useCurrencyCode, useCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useBudgets, useCategories, useRecordMutation } from '@/hooks/useRecords'
import { categoryIcon } from '@/lib/category-icon'
import { BUDGET_FILL, budgetState, percentOf, sumBy, toNumber } from '@/lib/records'
import { amountSchema } from '@/lib/validation'
import { financeService } from '@/services/finance.service'
import { useMonthStore } from '@/store/month.store'
import type { Category, MonthlyBudget } from '@/types/finance'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export default function BudgetsTab() {
  const fmt = useCurrencyFormat()
  const { selectedMonth, selectedYear, monthName } = useMonthStore()
  const { data: allBudgets = [], isLoading, isError, refetch } = useBudgets()
  const { data: categories = [] } = useCategories()
  const [form, setForm] = useState<{ budget?: MonthlyBudget } | null>(null)
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null)
  const remove = useRecordMutation({
    mutationFn: financeService.deleteBudget,
    success: 'Budget deleted',
    failure: 'The budget was not deleted. Please try again.',
  })

  const budgets = allBudgets
    .filter((b) => b.month === selectedMonth && b.year === selectedYear)
    .map((b) => {
      const spent = toNumber(b.actualSpent)
      const limit = toNumber(b.plannedBudget)
      return { ...b, spent, limit, used: percentOf(spent, limit), category: categories.find((c) => c.id === b.categoryId) }
    })
    .sort((a, b) => b.used - a.used)
  const totalLimit = sumBy(budgets, (b) => b.limit)
  const totalSpent = sumBy(budgets, (b) => b.spent)
  const left = totalLimit - totalSpent

  return (
    <>
      {isLoading ? (
        <Skeleton className="h-96" />
      ) : isError ? (
        <LoadError what="Your budgets" onRetry={refetch} />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={cashIcon}
          title={`No budgets for ${monthName()}`}
          description="Set a limit for a category and see how close you are as you spend."
          action={{ label: 'New budget', onClick: () => setForm({}) }}
        />
      ) : (
        <>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <BigNumber>{fmt(Math.abs(left))}</BigNumber>
                <p className="text-[13px] text-ink-2">
                  {left < 0 ? 'over the' : 'left of'} {fmt(totalLimit)} budgeted for {monthName()}
                </p>
              </div>
              <AppButton onClick={() => setForm({})}>
                <Plus className="size-5" aria-hidden="true" />
                New budget
              </AppButton>
            </div>
            <Bar value={percentOf(totalSpent, totalLimit)} fill={left < 0 ? 'bad' : 'brand'} />
          </Card>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            {budgets.map((b) => {
              const name = b.category?.name ?? 'Deleted category'
              const state = budgetState(b.spent, b.limit)
              return (
                <Card key={b.id}>
                  <div className="flex items-center gap-3">
                    <Tile icon={categoryIcon(b.category)} tone="neutral" />
                    <CardTitle className="min-w-0 flex-1 break-words">{name}</CardTitle>
                    <ActionMenu
                      name={name}
                      onEdit={() => setForm({ budget: b })}
                      onDelete={() => setDeleting({ id: b.id, name: `the ${name} budget` })}
                    />
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-x-3">
                    <div className="flex flex-wrap items-baseline gap-x-1">
                      <BigNumber>{fmt(b.spent)}</BigNumber>
                      <span className="text-ink-2">of {fmt(b.limit)}</span>
                    </div>
                    <span className="font-semibold tabular-nums">{Math.round(b.used)}%</span>
                  </div>
                  <Bar value={b.used} fill={BUDGET_FILL[state]} />
                  <div>
                    {state === 'over' && (
                      <Pill tone="bad" icon={TriangleAlert}>{fmt(b.spent - b.limit)} over budget</Pill>
                    )}
                    {state === 'near' && (
                      <Pill tone="warn" icon={CircleAlert}>Near limit, {fmt(b.limit - b.spent)} left</Pill>
                    )}
                    {state === 'ok' && <Pill>{fmt(b.limit - b.spent)} left</Pill>}
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.budget ? 'Edit budget' : 'New budget'}>
        {form && <BudgetForm budget={form.budget} categories={categories} onClose={() => setForm(null)} />}
      </Modal>
      <DeleteDialog target={deleting} mutation={remove} onClose={() => setDeleting(null)} />
    </>
  )
}

const schema = z.object({
  categoryId: z.string().min(1, 'Choose a category'),
  month: z.coerce.number(),
  year: z.coerce.number({ message: 'Enter a year' }).int().min(2000, 'Enter a year from 2000').max(2100, 'Enter a year up to 2100'),
  plannedBudget: amountSchema,
})
type FormData = z.infer<typeof schema>

function BudgetForm({ budget, categories, onClose }: {
  budget?: MonthlyBudget
  categories: Category[]
  onClose: () => void
}) {
  const currency = useCurrencyCode()
  const { selectedMonth, selectedYear } = useMonthStore()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      categoryId: budget?.categoryId ?? '',
      month: budget?.month ?? selectedMonth,
      year: budget?.year ?? selectedYear,
      plannedBudget: stripAmountZeros(budget?.plannedBudget),
    },
  })
  const save = useRecordMutation({
    mutationFn: async ({ month, year, categoryId, plannedBudget }: FormData) => {
      if (budget) return financeService.updateBudget(budget.id, { plannedBudget })
      const { id: monthId } = await financeService.getOrCreateMonth(month, year)
      return financeService.createBudget({ monthId, categoryId, plannedBudget })
    },
    success: budget ? 'Changes saved' : 'Budget added',
    failure: 'The budget was not saved. Please try again.',
  })
  const expenseCategories = categories.filter((c) => c.type === 'expense')

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      {budget ? (
        // The API can only change a budget's limit.
        <p className="text-ink-2">
          {categories.find((c) => c.id === budget.categoryId)?.name}, {MONTHS[budget.month - 1]} {budget.year}
        </p>
      ) : (
        <>
          <SelectField
            id="categoryId"
            label="Category"
            error={errors.categoryId?.message}
            hint={expenseCategories.length === 0 ? 'Add an expense category first, in the Categories tab.' : undefined}
            {...register('categoryId')}
          >
            <option value="">Choose a category</option>
            {expenseCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </SelectField>
          <FieldPair>
            <SelectField id="month" label="Month" {...register('month')}>
              {MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
            </SelectField>
            <TextField id="year" label="Year" inputMode="numeric" error={errors.year?.message} {...register('year')} />
          </FieldPair>
        </>
      )}
      <AmountField
        id="plannedBudget"
        label={`Monthly limit (${currency})`}
        error={errors.plannedBudget?.message}
        {...register('plannedBudget')}
      />
      <ModalActions confirmLabel={budget ? 'Save changes' : 'Create budget'} pending={save.isPending} onCancel={onClose} />
    </form>
  )
}
