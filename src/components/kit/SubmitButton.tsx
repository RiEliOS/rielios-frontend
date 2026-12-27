import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import AppButton from './AppButton'

/** Full-width submit button that shows a spinner and blocks repeat clicks while `pending`. */
export default function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <AppButton type="submit" className="w-full" disabled={pending}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </AppButton>
  )
}
