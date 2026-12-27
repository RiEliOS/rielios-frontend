import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { AUTH_LINK, AuthForm } from '@/components/layout/AuthLayout'
import { TextField } from '@/components/kit/Field'
import Note from '@/components/kit/Note'
import SubmitButton from '@/components/kit/SubmitButton'
import { useLogin } from '@/hooks/useAuth'
import { getApiErrorMessage } from '@/lib/api-error'

const schema = z.object({
  email: z.string().email('Enter a full email address'),
  password: z.string().min(1, 'Password is required'),
})
type FormData = z.infer<typeof schema>

function loginErrorMessage(error: unknown) {
  if (isAxiosError(error) && error.response?.status === 401) {
    return 'That email and password do not match. Check them, or reset your password.'
  }
  return getApiErrorMessage(error, 'We could not log you in. Please try again.')
}

export default function LoginPage() {
  const { mutate: login, isPending, error } = useLogin()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Log in to see this month."
      onSubmit={handleSubmit((data) => login(data))}
    >
      {error && <Note tone="error" role="alert">{loginErrorMessage(error)}</Note>}
      <TextField
        id="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <div>
        <TextField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Link to="/forgot-password" className={`${AUTH_LINK} mt-1.5`}>Forgot password?</Link>
      </div>
      <SubmitButton pending={isPending}>Log in</SubmitButton>
      <p className="text-ink-2">
        New here? <Link to="/register" className={AUTH_LINK}>Create an account</Link>
      </p>
    </AuthForm>
  )
}
