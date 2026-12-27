import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const TONES = {
  plain: '',
  surface: 'border-t border-line bg-surface',
  panel: 'bg-panel',
}

/** Centred page column. */
export function Wrap({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-[1160px] px-5 min-[820px]:px-8', className)} {...props} />
}

/** Full-width band with a centred column inside. `className` styles the column. */
export function Section({
  tone = 'plain',
  className,
  children,
}: {
  tone?: keyof typeof TONES
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={cn('py-16 min-[820px]:py-24', TONES[tone])}>
      <Wrap className={className}>{children}</Wrap>
    </section>
  )
}

export function PageTitle({ className, ...props }: ComponentProps<'h1'>) {
  return (
    <h1
      className={cn(
        'font-display text-[clamp(38px,8vw,64px)] leading-[1.02] font-bold tracking-[-0.03em] text-balance',
        className,
      )}
      {...props}
    />
  )
}

export function SectionTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      className={cn(
        'font-display text-[clamp(28px,6vw,42px)] leading-[1.1] font-bold tracking-[-0.025em] text-balance',
        className,
      )}
      {...props}
    />
  )
}

/** Intro paragraph under a title. */
export function Lede({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('max-w-[560px] text-lg leading-normal text-pretty text-ink-2 lg:text-xl lg:leading-normal', className)} {...props} />
}
