import { useEffect, useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Camera, Loader2, Monitor, Moon, Sun } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import AppButton from '@/components/kit/AppButton'
import { Card } from '@/components/kit/Card'
import { SelectField, TextField } from '@/components/kit/Field'
import PageHeader from '@/components/kit/PageHeader'
import Segmented from '@/components/kit/Segmented'
import LogoutButton from '@/components/layout/LogoutButton'
import UserAvatar from '@/components/layout/UserAvatar'
import { useMe } from '@/hooks/useAuth'
import { useDateFormat } from '@/hooks/useDateFormat'
import { getApiErrorMessage } from '@/lib/api-error'
import { api } from '@/services/api'
import { authService } from '@/services/auth.service'
import { useAuthStore } from '@/store/auth.store'

const CURRENCIES = [
  { code: 'USD', name: 'US dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British pound' },
  { code: 'JPY', name: 'Japanese yen' },
  { code: 'CHF', name: 'Swiss franc' },
  { code: 'CAD', name: 'Canadian dollar' },
  { code: 'AUD', name: 'Australian dollar' },
  { code: 'CNY', name: 'Chinese yuan' },
  { code: 'INR', name: 'Indian rupee' },
  { code: 'BRL', name: 'Brazilian real' },
  { code: 'ZAR', name: 'South African rand' },
  { code: 'NGN', name: 'Nigerian naira' },
  { code: 'KES', name: 'Kenyan shilling' },
  { code: 'TZS', name: 'Tanzanian shilling' },
  { code: 'SEK', name: 'Swedish krona' },
  { code: 'NOK', name: 'Norwegian krone' },
  { code: 'DKK', name: 'Danish krone' },
]

const TIMEZONES = [
  'UTC',
  'Africa/Johannesburg', 'Africa/Lagos', 'Africa/Nairobi',
  'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Mexico_City', 'America/New_York', 'America/Sao_Paulo',
  'Asia/Dubai', 'Asia/Kolkata', 'Asia/Shanghai', 'Asia/Tokyo',
  'Australia/Sydney',
  'Europe/Berlin', 'Europe/Ljubljana', 'Europe/London', 'Europe/Paris',
  'Pacific/Auckland',
]

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const

const SECTIONS = [
  { value: 'profile', label: 'Profile' },
  { value: 'preferences', label: 'Preferences' },
  { value: 'security', label: 'Security' },
] as const

export default function SettingsPage() {
  const [params, setParams] = useSearchParams()
  const section = SECTIONS.find((s) => s.value === params.get('section'))?.value ?? 'profile'

  return (
    <>
      <PageHeader title="Settings" subtitle="Your account and how RiEliOS looks" />
      <div className="flex w-full max-w-[640px] flex-col gap-4 sm:gap-5">
        <Segmented
          label="Settings section"
          options={SECTIONS}
          value={section}
          onChange={(next) => setParams({ section: next }, { replace: true })}
        />
        <Card className="gap-5">
          {section === 'profile' && <ProfileForm />}
          {section === 'preferences' && <PreferencesForm />}
          {section === 'security' && <PasswordForm />}
        </Card>
        <LogoutButton />
      </div>
    </>
  )
}

/** Saves a profile change, then refreshes the signed-in user everywhere. */
function useProfileMutation<TInput>(mutationFn: (input: TInput) => Promise<unknown>, success: string, failure: string) {
  const queryClient = useQueryClient()
  const setAuth = useAuthStore((s) => s.setAuth)
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      setAuth(await authService.getMe())
      queryClient.invalidateQueries({ queryKey: ['me'] })
      toast.success(success)
    },
    onError: () => toast.error(failure),
  })
}

function SaveButton({ pending, children }: { pending: boolean; children: string }) {
  return (
    <div>
      <AppButton type="submit" disabled={pending}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        {children}
      </AppButton>
    </div>
  )
}

const profileSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Use 100 characters or fewer'),
  phone: z.string().max(30, 'Use 30 characters or fewer'),
})
type ProfileData = z.infer<typeof profileSchema>

function ProfileForm() {
  const user = useAuthStore((s) => s.user)
  const { data: me } = useMe()
  const { fmtDate } = useDateFormat()
  const fileInput = useRef<HTMLInputElement>(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.profile?.fullName ?? '', phone: user?.profile?.phone ?? '' },
  })

  useEffect(() => {
    if (me?.profile) reset({ fullName: me.profile.fullName ?? '', phone: me.profile.phone ?? '' })
  }, [me, reset])

  const save = useProfileMutation(
    (data: ProfileData) => api.patch('/users/profile', data),
    'Profile saved',
    'Your profile was not saved. Please try again.',
  )
  const upload = useProfileMutation(
    (file: File) => {
      const body = new FormData()
      body.append('avatar', file)
      return api.post('/users/avatar', body, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    'Photo updated',
    'Your photo was not uploaded. Use a JPEG, PNG or WebP image up to 5 MB.',
  )

  return (
    <form noValidate onSubmit={handleSubmit((data) => save.mutate(data))} className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <UserAvatar className="size-[72px] text-2xl" />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <p className="font-semibold">Your photo</p>
          <AppButton type="button" variant="plain" disabled={upload.isPending} onClick={() => fileInput.current?.click()}>
            {upload.isPending
              ? <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              : <Camera className="size-5" aria-hidden="true" />}
            {upload.isPending ? 'Uploading…' : 'Change photo'}
          </AppButton>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Choose a photo"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) upload.mutate(file)
              e.target.value = ''
            }}
          />
        </div>
      </div>
      <TextField
        id="fullName"
        label="Full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField
        id="email"
        label="Email"
        type="email"
        value={user?.email ?? ''}
        readOnly
        className="bg-sunk"
        hint="Your email is how you sign in, so it cannot be changed here."
      />
      <TextField
        id="phone"
        label="Phone"
        optional
        type="tel"
        autoComplete="tel"
        error={errors.phone?.message}
        {...register('phone')}
      />
      <SaveButton pending={save.isPending}>Save profile</SaveButton>
      {user?.createdAt && <p className="text-[13px] text-ink-2">Member since {fmtDate(user.createdAt, { month: 'long' })}</p>}
    </form>
  )
}

const preferencesSchema = z.object({
  currency: z.string().min(1),
  timezone: z.string().min(1),
  theme: z.enum(['light', 'dark', 'system']),
})
type PreferencesData = z.infer<typeof preferencesSchema>

function PreferencesForm() {
  const user = useAuthStore((s) => s.user)
  const { data: me } = useMe()
  const toValues = (profile: { currency: string | null; timezone: string | null; theme: string | null } | undefined) => ({
    currency: profile?.currency ?? 'USD',
    timezone: profile?.timezone ?? 'UTC',
    theme: (profile?.theme as PreferencesData['theme'] | null | undefined) ?? 'light',
  })
  const { register, handleSubmit, reset, watch, setValue } = useForm<PreferencesData>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: toValues(user?.profile),
  })

  useEffect(() => {
    if (me?.profile) reset(toValues(me.profile))
  }, [me, reset])

  const save = useProfileMutation(
    (data: PreferencesData) => api.patch('/users/profile', data),
    'Preferences saved',
    'Your preferences were not saved. Please try again.',
  )
  const theme = watch('theme')
  const timezone = watch('timezone')

  return (
    <form noValidate onSubmit={handleSubmit((data) => save.mutate(data))} className="flex flex-col gap-5">
      <SelectField id="currency" label="Currency" {...register('currency')}>
        {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}, {c.name}</option>)}
      </SelectField>
      <SelectField id="timezone" label="Time zone" {...register('timezone')}>
        {(TIMEZONES.includes(timezone) ? TIMEZONES : [timezone, ...TIMEZONES]).map((tz) => (
          <option key={tz} value={tz}>{tz}</option>
        ))}
      </SelectField>
      <div role="group" aria-labelledby="theme-label" className="flex flex-col gap-1.5">
        <span id="theme-label" className="text-sm font-semibold">Theme</span>
        <div className="grid grid-cols-3 gap-2.5">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={theme === value}
              onClick={() => setValue('theme', value)}
              className="flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-[14px] border border-field bg-surface font-medium aria-pressed:border-2 aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:font-semibold aria-pressed:text-brand-text"
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <SaveButton pending={save.isPending}>Save preferences</SaveButton>
    </form>
  )
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })
type PasswordData = z.infer<typeof passwordSchema>

function PasswordForm() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PasswordData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })
  const change = useMutation({
    mutationFn: (data: PasswordData) => authService.changePassword(data.currentPassword, data.newPassword),
    onSuccess: () => { reset(); toast.success('Password changed') },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Your password was not changed. Please try again.')),
  })

  return (
    <form noValidate onSubmit={handleSubmit((data) => change.mutate(data))} className="flex flex-col gap-5">
      <TextField
        id="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <TextField
        id="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <TextField
        id="confirmPassword"
        label="Repeat new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <SaveButton pending={change.isPending}>Change password</SaveButton>
    </form>
  )
}
