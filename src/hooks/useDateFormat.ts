import { useAuthStore } from '@/store/auth.store'

export function useDateFormat() {
  const { user } = useAuthStore()
  const timeZone = user?.profile?.timezone ?? 'UTC'

  const fmtDate = (d: string, opts?: Intl.DateTimeFormatOptions): string => {
    if (d.length === 10) {
      // Plain calendar date (YYYY-MM-DD, e.g. spentDate/receivedDate) — no time-of-day, so
      // format the literal Y/M/D pinned to UTC instead of reprojecting through the profile
      // timeZone, which could shift it to the adjacent day.
      const [y, m, day] = d.split('-').map(Number)
      return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        timeZone: 'UTC',
        ...opts,
      })
    }
    return new Date(d).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      timeZone,
      ...opts,
    })
  }

  const fmtDateShort = (d: string): string =>
    fmtDate(d, { year: undefined as any })

  const fmtDateTime = (d: string): string =>
    new Date(d).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit',
      timeZone,
    })

  return { fmtDate, fmtDateShort, fmtDateTime, timeZone }
}
