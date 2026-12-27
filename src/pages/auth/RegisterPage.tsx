import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { AUTH_LINK, AuthForm } from '@/components/layout/AuthLayout'
import { TextField } from '@/components/kit/Field'
import Note from '@/components/kit/Note'
import SubmitButton from '@/components/kit/SubmitButton'
import { useRegister } from '@/hooks/useAuth'
import { getApiErrorMessage } from '@/lib/api-error'

const schema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a full email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})
type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const { mutate: createAccount, isPending, error } = useRegister()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = ({ fullName, email, password }: FormData) =>
    createAccount({ fullName, email, password })

  return (
    <AuthForm
      title="Create your account"
      subtitle="Free forever. No credit card."
      onSubmit={handleSubmit(onSubmit)}
    >
      {error && (
        <Note tone="error" role="alert">
          {getApiErrorMessage(error, 'We could not create your account. Please try again.')}
        </Note>
      )}
      <TextField
        id="fullName"
        label="Full name"
        placeholder="Your name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField
        id="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        id="confirmPassword"
        label="Repeat password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <SubmitButton pending={isPending}>Create account</SubmitButton>
      <p className="text-ink-2">
        Already have an account? <Link to="/login" className={AUTH_LINK}>Log in</Link>
      </p>
    </AuthForm>
  )
}
