import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import ModuleIcon from './ModuleIcon'

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-[18px] border border-line bg-surface p-[18px] sm:p-[22px]',
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      className={cn('font-display text-[19px] leading-tight font-[650] tracking-[-0.015em] text-balance', className)}
      {...props}
    />
  )
}

/** Card heading with an optional module picture and a link to the full page. */
export function CardHeader({ icon, title, link }: { icon?: string; title: string; link?: { to: string; label: string } }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {icon && <ModuleIcon src={icon} />}
        <CardTitle>{title}</CardTitle>
      </div>
      {link && (
        <Link to={link.to} className="inline-flex min-h-8 shrink-0 items-center text-sm font-semibold text-brand-text">
          {link.label}
        </Link>
      )}
    </div>
  )
}

/** Large headline figure. */
export function BigNumber({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] break-words tabular-nums', className)}
      {...props}
    />
  )
}

/** Rows separated by hairlines. */
export function RowList({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <ul
      className={cn(
        '*:flex *:items-center *:gap-3 *:border-t *:border-line *:py-3 *:first:border-t-0 *:first:pt-0 *:last:pb-0',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Three columns from 1280 px; below that the sidebar leaves room for two, and a lone last card fills its row.
 */
export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 sm:max-xl:[&>:last-child:nth-child(odd)]:col-span-full',
        className,
      )}
    >
      {children}
    </div>
  )
}
