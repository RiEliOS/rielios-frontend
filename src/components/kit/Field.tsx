import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const CONTROL =
  // `block` rather than the base `flex`, which pulls a date field's calendar icon away from the edge.
  'block rounded-[11px] border-field bg-surface px-[13px] text-base placeholder:text-ink-3 ring-offset-surface focus-visible:ring-[3px] focus-visible:ring-brand aria-invalid:border-2 aria-invalid:border-bad-fill'

interface FieldProps {
  id: string
  label: string
  /** Marks the label as "(optional)". */
  optional?: boolean
  hint?: string
  error?: string
}

function describedBy({ id, hint, error }: FieldProps) {
  const ids = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ')
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': ids || undefined }
}

function FieldShell({ id, label, optional, hint, error, children }: FieldProps & { children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm leading-normal font-semibold">
        {label}
        {optional && <span className="font-normal text-ink-3"> (optional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="text-sm font-medium text-bad">{error}</p>}
      {hint && <p id={`${id}-hint`} className="text-[13px] text-ink-2">{hint}</p>}
    </div>
  )
}

export function TextField({
  id, label, optional, hint, error, className, type, ...props
}: FieldProps & ComponentProps<'input'>) {
  const field = { id, label, optional, hint, error }
  const shared = { id, ...describedBy(field), ...props }
  return (
    <FieldShell {...field}>
      {type === 'password' ? (
        // PasswordInput sets its own type so it can show and hide the value.
        <PasswordInput className={cn(CONTROL, 'h-[46px] pr-[52px]', className)} {...shared} />
      ) : (
        <Input type={type} className={cn(CONTROL, 'h-[46px]', className)} {...shared} />
      )}
    </FieldShell>
  )
}

/** Amount input: a text box with a decimal keypad, since number inputs reject pasted "1,200.00". */
export function AmountField(props: FieldProps & ComponentProps<'input'>) {
  return <TextField type="text" inputMode="decimal" placeholder="0.00" autoComplete="off" {...props} />
}

export function TextAreaField({
  id, label, optional, hint, error, className, ...props
}: FieldProps & ComponentProps<'textarea'>) {
  const field = { id, label, optional, hint, error }
  return (
    <FieldShell {...field}>
      <Textarea
        id={id}
        className={cn(CONTROL, 'min-h-[76px] resize-y py-[11px] leading-[1.45]', className)}
        {...describedBy(field)}
        {...props}
      />
    </FieldShell>
  )
}

export function SelectField({
  id, label, optional, hint, error, className, children, ...props
}: FieldProps & ComponentProps<'select'>) {
  const field = { id, label, optional, hint, error }
  return (
    <FieldShell {...field}>
      <select
        id={id}
        className={cn(CONTROL, 'h-[46px] w-full min-w-0 border', className)}
        {...describedBy(field)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  )
}

/** Two fields side by side. */
export function FieldPair({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3.5">{children}</div>
}
