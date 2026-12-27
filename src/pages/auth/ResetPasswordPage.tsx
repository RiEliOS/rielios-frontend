import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { AuthConfirmation, AuthForm } from '@/components/layout/AuthLayout'
import { TextField } from '@/components/kit/Field'
import Note from '@/components/kit/Note'
import AppButton from '@/components/kit/AppButton'
import SubmitButton from '@/components/kit/SubmitButton'
import { getApiErrorMessage } from '@/lib/api-error'
import { authService } from '@/services/auth.service'

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})
type FormData = z.infer<typeof schema>

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: (password: string) => authService.resetPassword(token, password),
  })
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  if (isSuccess) {
    return (
      <AuthConfirmation
        icon={Check}
        title="Password changed"
        subtitle="You can log in with your new password now."
      >
        <AppButton className="w-full" asChild>
          <Link to="/login">Log in</Link>
        </AppButton>
      </AuthConfirmation>
    )
  }

  return (
    <AuthForm
      title="Choose a new password"
      subtitle="You will use it the next time you log in."
      onSubmit={handleSubmit((d) => mutate(d.password))}
    >
      {error && (
        <Note tone="error" role="alert">
          {getApiErrorMessage(error, 'We could not change your password. The link may have expired.')}
        </Note>
      )}
      <TextField
        id="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        id="confirmPassword"
        label="Repeat new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <SubmitButton pending={isPending}>Save new password</SubmitButton>
    </AuthForm>
  )
}
