import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/services/api'
import { financeService } from '@/services/finance.service'
import { useMonthStore } from '@/store/month.store'
import type { Deposit, Investment, InvestmentEntry, LifeAspect, Saving, Target } from '@/types/records'
import type { FinanceReport } from '@/types/reports'

const get = <T>(url: string, params?: object) => api.get<T>(url, { params }).then((r) => r.data)

export const useTargets = () => useQuery({ queryKey: ['goals'], queryFn: () => get<Target[]>('/goals') })
export const useSavings = () => useQuery({ queryKey: ['savings'], queryFn: () => get<Saving[]>('/savings') })
export const useInvestments = () =>
  useQuery({ queryKey: ['investments'], queryFn: () => get<Investment[]>('/investments') })
export const useLifeAspects = () =>
  useQuery({ queryKey: ['life-areas'], queryFn: () => get<LifeAspect[]>('/life-areas') })
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: financeService.getCategories })
export const useBudgets = () => useQuery({ queryKey: ['budgets'], queryFn: financeService.getBudgets })

/** The selected month's income, newest first. */
export function useIncome() {
  const { selectedMonth: month, selectedYear: year } = useMonthStore()
  return useQuery({ queryKey: ['income', month, year], queryFn: () => financeService.getIncome(month, year) })
}
/** The selected month's expenses, newest first. */
export function useExpenses() {
  const { selectedMonth: month, selectedYear: year } = useMonthStore()
  return useQuery({ queryKey: ['expenses', month, year], queryFn: () => financeService.getExpenses(month, year) })
}

export const useDeposits = (savingId: string) =>
  useQuery({
    queryKey: ['saving-deposits', savingId],
    queryFn: () => get<Deposit[]>(`/savings/${savingId}/deposits`),
  })
export const useEntries = (investmentId: string) =>
  useQuery({
    queryKey: ['investment-entries', investmentId],
    queryFn: () => get<InvestmentEntry[]>(`/investments/${investmentId}/entries`),
  })

/** Options for one month's finance report, shared by the dashboard, Savings and Reports. */
export const financeReportQuery = (month: number, year: number) => ({
  queryKey: ['reports-finance', month, year],
  queryFn: () => get<FinanceReport>('/reports/finance', { month, year }),
})

export function useMonthReport<T>(name: 'investments' | 'savings' | 'budgets', month: number, year: number) {
  return useQuery({
    queryKey: [`reports-${name}`, month, year],
    queryFn: () => get<T>(`/reports/${name}`, { month, year }),
  })
}

/**
 * A mutation that shows a toast and refreshes the records on screen.
 * Records feed each other (an expense changes budgets, reports and the dashboard), so everything
 * except the signed-in user is marked stale; only queries in use are fetched again.
 */
export function useRecordMutation<TInput>({ mutationFn, success, failure }: {
  mutationFn: (input: TInput) => Promise<unknown>
  success: string | ((input: TInput) => string)
  failure: string
}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (_data, input) => {
      queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'me' })
      toast.success(typeof success === 'string' ? success : success(input))
    },
    onError: () => toast.error(failure),
  })
}
