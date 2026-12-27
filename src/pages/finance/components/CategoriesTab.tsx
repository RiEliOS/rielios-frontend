import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import financeIcon from '@/assets/finance.png'
import ActionMenu from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import { Card } from '@/components/kit/Card'
import DeleteDialog from '@/components/kit/DeleteDialog'
import { SelectField, TextField } from '@/components/kit/Field'
import Modal, { ModalActions } from '@/components/kit/Modal'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import { useCategories, useRecordMutation } from '@/hooks/useRecords'
import { categoryIcon } from '@/lib/category-icon'
import { financeService } from '@/services/finance.service'
import type { Category, CategoryType } from '@/types/finance'

const TYPE_LABELS: Record<CategoryType, string> = {
  expense: 'Expense',
  income: 'Income',
  saving: 'Saving',
  investment: 'Investment',
}

const SWATCHES = [
  { name: 'Blue', hex: '#2347D9' },
  { name: 'Green', hex: '#129377' },
  { name: 'Orange', hex: '#D9652A' },
  { name: 'Purple', hex: '#8059D6' },
  { name: 'Sky', hex: '#2590C7' },
  { name: 'Gold', hex: '#B08A12' },
  { name: 'Pink', hex: '#C2477F' },
  { name: 'Grey', hex: '#5A657D' },
]

export default function CategoriesTab() {
  const { data: categories = [], isLoading, isError, refetch } = useCategories()
  const [form, setForm] = useState<{ category?: Category } | null>(null)
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null)
  const remove = useRecordMutation({
    mutationFn: financeService.deleteCategory,
    success: 'Category deleted',
    failure: 'The category was not deleted. Please try again.',
  })

  return (
    <>
      {isLoading ? (
        <Skeleton className="h-96" />
      ) : isError ? (
        <LoadError what="Your categories" onRetry={refetch} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={financeIcon}
          title="Group your money"
          description="Categories group what you earn and spend, and give budgets something to measure."
          action={{ label: 'New category', onClick: () => setForm({}) }}
        />
      ) : (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-[200px] flex-1 text-ink-2">
              Categories group your money and give budgets something to measure.
            </p>
            <AppButton onClick={() => setForm({})}>
              <Plus className="size-5" aria-hidden="true" />
              New category
            </AppButton>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {categories.map((c) => {
              const Icon = categoryIcon(c)
              return (
                <li
                  key={c.id}
                  className="flex items-center gap-3 border-t border-line py-3 first:border-t-0 sm:nth-2:border-t-0"
                >
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-xl text-white"
                    style={{ background: c.color ?? '#5A657D' }}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold break-words">{c.name}</p>
                    <p className="text-[13px] text-ink-2">{TYPE_LABELS[c.type]}</p>
                  </div>
                  <ActionMenu name={c.name} onEdit={() => setForm({ category: c })} onDelete={() => setDeleting(c)} />
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.category ? 'Edit category' : 'New category'}>
        {form && <CategoryForm category={form.category} onClose={() => setForm(null)} />}
      </Modal>
      <DeleteDialog target={deleting} mutation={remove} onClose={() => setDeleting(null)} />
    </>
  )
}

const schema = z.object({
  name: z.string().min(1, 'Enter a name').max(50, 'Use 50 characters or fewer'),
  type: z.enum(['expense', 'income', 'saving', 'investment']),
  color: z.string(),
})
type FormData = z.infer<typeof schema>

function CategoryForm({ category, onClose }: { category?: Category; onClose: () => void }) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      type: category?.type ?? 'expense',
      color: category ? category.color ?? '' : SWATCHES[0].hex,
    },
  })
  const save = useRecordMutation({
    mutationFn: ({ name, type, color }: FormData) =>
      category
        ? financeService.updateCategory(category.id, { name, color: color || null })
        : financeService.createCategory({ name, type, color: color || null, icon: null }),
    success: category ? 'Changes saved' : 'Category added',
    failure: 'The category was not saved. Please try again.',
  })

  const color = watch('color')
  // Keep a colour picked before these swatches existed.
  const saved = category?.color
  const isCustom = saved && !SWATCHES.some((s) => s.hex.toLowerCase() === saved.toLowerCase())
  const swatches = isCustom ? [{ name: 'Current colour', hex: saved }, ...SWATCHES] : SWATCHES

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <TextField
        id="categoryName"
        label="Name"
        placeholder="For example, groceries"
        error={errors.name?.message}
        {...register('name')}
      />
      {!category && (
        <SelectField id="type" label="Type" hint="The type cannot be changed later." {...register('type')}>
          {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </SelectField>
      )}
      <div role="group" aria-labelledby="colour-label" className="flex flex-col gap-1.5">
        <span id="colour-label" className="text-sm font-semibold">Colour</span>
        <div className="flex flex-wrap gap-2">
          {swatches.map((s) => (
            <button
              key={s.hex}
              type="button"
              aria-label={s.name}
              aria-pressed={color.toLowerCase() === s.hex.toLowerCase()}
              onClick={() => setValue('color', s.hex)}
              className="size-11 rounded-xl border-[3px] border-surface outline-1 outline-line aria-pressed:outline-3 aria-pressed:outline-brand"
              style={{ background: s.hex }}
            />
          ))}
        </div>
      </div>
      <ModalActions confirmLabel={category ? 'Save changes' : 'Create category'} pending={save.isPending} onCancel={onClose} />
    </form>
  )
}
