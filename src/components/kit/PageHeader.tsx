import type { ReactNode } from 'react'

export default function PageHeader({ title, subtitle, children }: {
  title: string
  subtitle: string
  /** Page actions. They fill the width on phones. */
  children?: ReactNode
}) {
  return (
    <div className="mb-1 flex flex-wrap items-end justify-between gap-3.5">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="font-display text-3xl leading-[1.15] font-bold tracking-[-0.015em] text-balance sm:text-[34px]">
          {title}
        </h1>
        <p className="text-ink-2">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-1">{children}</div>}
    </div>
  )
}
