import { useAuthStore } from '@/store/auth.store'

export function stripAmountZeros(val: string | null | undefined): string {
  if (!val) return ''
  const n = parseFloat(val)
  return isNaN(n) ? '' : String(n)
}

export function useCurrencyCode() {
  const { user } = useAuthStore()
  return user?.profile?.currency ?? 'USD'
}

export function useCurrencyFormat() {
  const currency = useCurrencyCode()
  // The currency's own number of decimals (2 for USD, 0 for JPY), so columns of amounts line up.
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 })
  return (n: string | number | null | undefined): string => {
    if (n == null || n === '') return '—'
    const num = typeof n === 'number' ? n : parseFloat(n)
    if (isNaN(num)) return '—'
    return formatter.format(num).replace('-', '−')
  }
}

/** Like useCurrencyFormat, with a leading + on gains. */
export function useSignedCurrencyFormat() {
  const fmt = useCurrencyFormat()
  return (n: number) => (n > 0 ? `+${fmt(n)}` : fmt(n))
}

/** Short amounts for chart axes: no decimals, and $1.2M from a million up. */
export function useAxisFormat() {
  const currency = useCurrencyCode()
  return (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: n >= 1_000_000 ? 'compact' : 'standard',
      maximumFractionDigits: n >= 1_000_000 ? 1 : 0,
    }).format(n)
}
