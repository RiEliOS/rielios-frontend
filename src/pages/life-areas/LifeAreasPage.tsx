import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Target as TargetIcon, TrendingUp } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import lifeAspectsIcon from '@/assets/lifeaspects.png'
import ActionMenu from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import { Card, CardGrid, CardTitle } from '@/components/kit/Card'
import DeleteDialog from '@/components/kit/DeleteDialog'
import { TextAreaField, TextField } from '@/components/kit/Field'
import LinkChip, { LINKED_BOX } from '@/components/kit/LinkChip'
import Modal, { ModalActions } from '@/components/kit/Modal'
import PageHeader from '@/components/kit/PageHeader'
import { EmptyState, LoadError, Skeleton } from '@/components/kit/States'
import { useInvestments, useLifeAspects, useRecordMutation, useTargets } from '@/hooks/useRecords'
import { plural } from '@/lib/records'
import { api } from '@/services/api'
import type { LifeAspect } from '@/types/records'

export default function LifeAreasPage() {
  const { data: aspects = [], isLoading, isError, refetch } = useLifeAspects()
  const { data: targets = [] } = useTargets()
  const { data: investments = [] } = useInvestments()
  const [form, setForm] = useState<{ aspect?: LifeAspect } | null>(null)
  const [deleting, setDeleting] = useState<LifeAspect | null>(null)
  const remove = useRecordMutation({
    mutationFn: (id: string) => api.delete(`/life-areas/${id}`),
    success: 'Life aspect deleted',
    failure: 'The life aspect was not deleted. Please try again.',
  })
  const add = () => setForm({})

  return (
    <>
      <PageHeader title="Life Aspects" subtitle="The parts of your life your targets and investments belong to">
        <AppButton onClick={add}>
          <Plus className="size-5" aria-hidden="true" />
          New life aspect
        </AppButton>
      </PageHeader>

      {isLoading ? (
        <CardGrid>{[1, 2, 3].map((i) => <Skeleton key={i} className="h-60" />)}</CardGrid>
      ) : isError ? (
        <LoadError what="Your life aspects" onRetry={refetch} />
      ) : aspects.length === 0 ? (
        <EmptyState
          icon={lifeAspectsIcon}
          title="Name the parts of your life"
          description="Health, career, family. Targets and investments can then belong to one."
          action={{ label: 'New life aspect', onClick: add }}
        />
      ) : (
        <>
          <CardGrid>
            {aspects.map((aspect) => {
              const links = [
                ...targets
                  .filter((t) => t.lifeAreaId === aspect.id)
                  .map((t) => ({ id: t.id, name: t.title, to: '/targets', icon: TargetIcon })),
                ...investments
                  .filter((i) => i.lifeAreaId === aspect.id)
                  .map((i) => ({ id: i.id, name: i.name, to: '/investments', icon: TrendingUp })),
              ]
              return (
                <Card key={aspect.id}>
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-[52px] shrink-0 place-items-center rounded-xl bg-sunk text-[26px] font-semibold text-ink-2"
                    >
                      {aspect.icon || aspect.name[0]?.toUpperCase()}
                    </span>
                    <CardTitle className="min-w-0 flex-1 break-words">{aspect.name}</CardTitle>
                    <ActionMenu
                      name={aspect.name}
                      onEdit={() => setForm({ aspect })}
                      onDelete={() => setDeleting(aspect)}
                    />
                  </div>
                  {aspect.description && <p className="break-words text-ink-2">{aspect.description}</p>}
                  <div className={`${LINKED_BOX} mt-auto gap-1`}>
                    {links.length === 0 ? (
                      <p className="text-[13px] text-ink-2">No targets or investments linked yet.</p>
                    ) : (
                      <ul>
                        {links.map((link) => (
                          <li key={link.id} className="flex min-h-10 items-center">
                            <LinkChip to={link.to} icon={link.icon} strong>{link.name}</LinkChip>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Card>
              )
            })}
            <button
              type="button"
              onClick={add}
              className="flex min-h-40 flex-col items-center justify-center gap-4 rounded-[18px] border-2 border-dashed border-field font-semibold text-ink-2 hover:text-ink"
            >
              <Plus className="size-5" aria-hidden="true" />
              New life aspect
            </button>
          </CardGrid>
          <Unlinked
            noun="target"
            to="/targets"
            names={targets.filter((t) => !t.lifeAreaId).map((t) => t.title)}
          />
          <Unlinked
            noun="investment"
            to="/investments"
            names={investments.filter((i) => !i.lifeAreaId).map((i) => i.name)}
          />
        </>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.aspect ? 'Edit life aspect' : 'New life aspect'}>
        {form && <LifeAspectForm aspect={form.aspect} onClose={() => setForm(null)} />}
      </Modal>
      <DeleteDialog
        target={deleting}
        consequence="Linked targets and investments are kept."
        mutation={remove}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}

function Unlinked({ noun, to, names }: { noun: string; to: string; names: string[] }) {
  if (names.length === 0) return null
  const shown = names.slice(0, 3).join(', ')
  return (
    <p className="text-[13px] text-ink-2">
      {plural(names.length, noun)} {names.length === 1 ? 'is' : 'are'} not linked to a life aspect:{' '}
      <Link to={to} className="text-brand-text underline">
        {shown}{names.length > 3 && ` and ${names.length - 3} more`}
      </Link>
    </p>
  )
}

const EMOJIS = [
  '💪','🏋️','🧘','🏃','🚴','🥗','❤️','🧠',
  '💼','🖥️','📊','📝','🚀','🏢','🔧','📱',
  '💰','💵','📈','🏦','💎','🪙','💳','🤑',
  '🎯','🏆','⭐','🌟','💡','🔥','✨','🥇',
  '📚','🎓','🔬','📖','✏️','🧪','🗒️','🖊️',
  '✈️','🌍','🗺️','🧳','🏖️','🚂','🏕️','🌄',
  '🏠','🌱','🌿','🛋️','🔑','🐾','🌺','🌙',
  '👫','🤝','🗣️','🎉','🎊','🎶','🎨','📸',
  '🧭','👪','🎵','🚗','🐶','🍎','🏊','⚽',
  '🎮','📷','🎬','🛠️','💻','🌊','🌳','🌸',
  '🍳','🍵','🎁','💍','👶','👵','💬','📅',
  '🏡','🛒','🧾','🩺','💊','🦷','😴','🙏',
  '🕊️','🧩','🎤','🎭','🧵',
]

const schema = z.object({
  name: z.string().min(1, 'Enter a name').max(80, 'Use 80 characters or fewer'),
  description: z.string(),
  icon: z.string(),
})
type FormData = z.infer<typeof schema>

function LifeAspectForm({ aspect, onClose }: { aspect?: LifeAspect; onClose: () => void }) {
  const [picking, setPicking] = useState(false)
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: aspect?.name ?? '', description: aspect?.description ?? '', icon: aspect?.icon ?? '' },
  })
  const icon = watch('icon')
  const save = useRecordMutation({
    mutationFn: (data: FormData) => {
      // Empty fields go as null, so clearing one while editing really clears it.
      const payload = { name: data.name, description: data.description || null, icon: data.icon || null }
      return aspect ? api.patch(`/life-areas/${aspect.id}`, payload) : api.post('/life-areas', payload)
    },
    success: aspect ? 'Changes saved' : 'Life aspect added',
    failure: 'The life aspect was not saved. Please try again.',
  })

  function pick(emoji: string) {
    setValue('icon', emoji)
    setPicking(false)
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: onClose }))}
      className="flex flex-col gap-4"
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          aria-label={icon ? `Emoji ${icon}. Choose another` : 'Choose an emoji'}
          aria-expanded={picking}
          onClick={() => setPicking(!picking)}
          className="mt-[27px] grid h-[46px] w-[60px] shrink-0 place-items-center rounded-xl border border-field bg-sunk text-2xl font-semibold text-ink-2"
        >
          {icon || watch('name')[0]?.toUpperCase() || '🌱'}
        </button>
        <div className="min-w-0 flex-1">
          <TextField
            id="aspectName"
            label="Name"
            placeholder="For example, family"
            error={errors.name?.message}
            {...register('name')}
          />
        </div>
      </div>
      {picking && (
        <div className={LINKED_BOX}>
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold">Choose an emoji</p>
            {icon && (
              <button type="button" onClick={() => pick('')} className="min-h-8 text-[13px] font-semibold text-brand-text underline">
                Use the first letter instead
              </button>
            )}
          </div>
          <div className="grid max-h-[190px] grid-cols-8 gap-0.5 overflow-y-auto">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                aria-label={emoji}
                aria-pressed={icon === emoji}
                onClick={() => pick(emoji)}
                className="grid h-11 place-items-center rounded-[11px] text-[22px] hover:bg-sunk focus-visible:-outline-offset-2 aria-pressed:bg-brand-soft"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
      <TextAreaField
        id="aspectDescription"
        label="Description"
        optional
        rows={2}
        placeholder="What does this part of life cover?"
        {...register('description')}
      />
      <ModalActions confirmLabel={aspect ? 'Save changes' : 'Create life aspect'} pending={save.isPending} onCancel={onClose} />
    </form>
  )
}
