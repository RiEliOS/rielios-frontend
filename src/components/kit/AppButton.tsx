import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const appButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[11px] border font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-60',
  {
    variants: {
      variant: {
        primary: 'border-brand bg-brand text-on-brand hover:border-brand-hover hover:bg-brand-hover',
        plain: 'border-line bg-surface text-ink hover:border-field',
        danger: 'border-bad-fill bg-bad-fill text-on-bad hover:opacity-90',
        outline: 'border-field bg-surface text-ink hover:border-ink-2',
      },
      size: {
        default: 'min-h-11 px-4',
        lg: 'min-h-13 px-6',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
)

interface AppButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof appButtonVariants> {
  asChild?: boolean
}

export default function AppButton({ className, variant, size, asChild = false, ...props }: AppButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(appButtonVariants({ variant, size }), className)} {...props} />
}
