import type { ReactNode } from 'react'
import { CircleAlert, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import AppButton from './AppButton'
import { Card, CardTitle } from './Card'
import ModuleIcon from './ModuleIcon'
import Tile from './Tile'

function StateCard({ visual, title, children, action }: {
  visual: ReactNode; title: string; children: ReactNode; action: ReactNode
}) {
  return (
    <Card className="items-center gap-2.5 px-6 py-12 text-center sm:px-6 sm:py-12">
      {visual}
      <CardTitle>{title}</CardTitle>
      <p className="max-w-[380px] text-ink-2">{children}</p>
      <div className="mt-2">{action}</div>
    </Card>
  )
}

/** Shown when a list has nothing in it, with the button that starts it. */
export function EmptyState({ icon, title, description, action }: {
  icon: string
  title: string
  description: string
  action: { label: string; onClick: () => void }
}) {
  return (
    <StateCard
      visual={<ModuleIcon src={icon} size="lg" />}
      title={title}
      action={
        <AppButton onClick={action.onClick}>
          <Plus className="size-5" aria-hidden="true" />
          {action.label}
        </AppButton>
      }
    >
      {description}
    </StateCard>
  )
}

/** Shown when a page's data could not be loaded. */
export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert">
      <StateCard
        visual={<Tile icon={CircleAlert} tone="spent" size="lg" />}
        title={`${what} did not load`}
        action={<AppButton onClick={onRetry}>Try again</AppButton>}
      >
        Your records are safe. Check your connection, then try again.
      </StateCard>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('rounded-[18px] bg-sunk motion-safe:animate-pulse', className)} />
}
