import type { ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import AppButton from './AppButton'

/** Bottom sheet on phones, centred dialog from 640 px. */
export default function Modal({ open, onClose, title, children }: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => { if (!next) onClose() }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-16px)] flex-col gap-4 overflow-y-auto rounded-t-[22px] bg-surface px-4 pt-[18px] pb-[22px] shadow-pop duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 *:shrink-0 sm:inset-x-0 sm:top-10 sm:bottom-auto sm:mx-auto sm:max-h-[calc(100dvh-80px)] sm:w-[520px] sm:rounded-[20px] sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <DialogPrimitive.Title className="min-w-0 font-display text-[22px] leading-tight font-[650] tracking-[-0.015em] break-words">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Close"
              className="grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink"
            >
              <X className="size-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Cancel and confirm, pinned to the bottom of a Modal. Without `onConfirm`, confirm submits the form around it. */
export function ModalActions({ confirmLabel, pending, danger, onCancel, onConfirm }: {
  confirmLabel: string
  pending: boolean
  danger?: boolean
  onCancel: () => void
  onConfirm?: () => void
}) {
  return (
    <div className="sticky -bottom-[22px] -mx-4 -mb-[22px] grid grid-cols-[1fr_2fr] gap-2.5 bg-surface px-4 pt-3 pb-[22px] sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:flex sm:justify-end sm:px-6 sm:pb-6">
      <AppButton variant="plain" onClick={onCancel} type="button">Cancel</AppButton>
      <AppButton
        type={onConfirm ? 'button' : 'submit'}
        variant={danger ? 'danger' : 'primary'}
        disabled={pending}
        onClick={onConfirm}
      >
        {pending ? 'Saving…' : confirmLabel}
      </AppButton>
    </div>
  )
}
