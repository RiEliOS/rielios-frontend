import type { FormEventHandler, ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import ExampleMonth, { EXAMPLE_INCOME } from '@/components/kit/ExampleMonth'
import Logo from '@/components/kit/Logo'
import Tile from '@/components/kit/Tile'

export const AUTH_LINK = 'inline-flex min-h-11 items-center font-semibold text-brand-text underline'

/** Form column on the left; from 1024 px up, an example month beside it. */
export default function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="flex min-w-0 flex-col gap-10 px-5 pt-6 pb-10">
        <div>
          <Logo />
        </div>
        <Outlet />
      </main>
      <aside className="hidden flex-col justify-center gap-10 bg-panel p-16 lg:flex">
        <p className="font-display text-[52px] leading-[1.04] font-bold tracking-[-0.03em] text-balance">
          One app. Every number that matters.
        </p>
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">Example month</span>
            <span className="text-panel-ink tabular-nums">{EXAMPLE_INCOME} in</span>
          </div>
          <ExampleMonth barClassName="h-14" legendClassName="grid-cols-2 xl:grid-cols-4" />
        </div>
      </aside>
    </div>
  )
}

const PANEL = 'm-auto flex w-full max-w-[400px] flex-col gap-[18px]'

function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="font-display text-3xl leading-[1.15] font-bold tracking-[-0.015em] text-balance sm:text-[34px]">
        {title}
      </h1>
      <p className="text-ink-2">{subtitle}</p>
    </div>
  )
}

interface AuthPanelProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthForm({ title, subtitle, onSubmit, children }: AuthPanelProps & { onSubmit: FormEventHandler }) {
  return (
    // noValidate: the zod messages under each field replace the browser's own pop-ups.
    <form noValidate onSubmit={onSubmit} className={PANEL}>
      <AuthHeading title={title} subtitle={subtitle} />
      {children}
    </form>
  )
}

/** Confirmation shown in place of a form once it has succeeded. */
export function AuthConfirmation({ icon, title, subtitle, children }: AuthPanelProps & { icon: LucideIcon }) {
  return (
    <div role="status" className={PANEL}>
      <Tile icon={icon} tone="success" size="lg" />
      <AuthHeading title={title} subtitle={subtitle} />
      {children}
    </div>
  )
}
