import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Mail } from 'lucide-react'
import { AUTH_LINK, AuthConfirmation, AuthForm } from '@/components/layout/AuthLayout'
import { TextField } from '@/components/kit/Field'
import Note from '@/components/kit/Note'
import AppButton from '@/components/kit/AppButton'
import SubmitButton from '@/components/kit/SubmitButton'
import { getApiErrorMessage } from '@/lib/api-error'
import { authService } from '@/services/auth.service'

const schema = z.object({ email: z.string().email('Enter a full email address') })
type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
  })
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  if (isSuccess) {
    return (
      <AuthConfirmation
        icon={Mail}
        title="Check your email"
        subtitle="If that address has an account, a reset link is on its way. It can take a minute."
      >
        <AppButton className="w-full" asChild>
          <Link to="/login">Back to log in</Link>
        </AppButton>
      </AuthConfirmation>
    )
  }

  return (
    <AuthForm
      title="Reset your password"
      subtitle="Enter your email and we will send you a link."
      onSubmit={handleSubmit((d) => mutate(d.email))}
    >
      {error && (
        <Note tone="error" role="alert">{getApiErrorMessage(error, 'We could not send the link. Please try again.')}</Note>
      )}
      <TextField
        id="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <SubmitButton pending={isPending}>Send reset link</SubmitButton>
      <div>
        <Link to="/login" className={AUTH_LINK}>Back to log in</Link>
      </div>
    </AuthForm>
  )
}
