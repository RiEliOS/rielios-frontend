import { useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/kit/PageHeader'
import Segmented from '@/components/kit/Segmented'
import BudgetsTab from './components/BudgetsTab'
import CategoriesTab from './components/CategoriesTab'
import ExpensesTab from './components/ExpensesTab'
import IncomeTab from './components/IncomeTab'

const TABS = [
  { value: 'expenses', label: 'Expenses' },
  { value: 'income', label: 'Income' },
  { value: 'budgets', label: 'Budgets' },
  { value: 'categories', label: 'Categories' },
] as const

export default function FinancePage() {
  // The open tab is in the URL so it survives a reload and other pages can link to it.
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((t) => t.value === params.get('tab'))?.value ?? 'expenses'

  return (
    <>
      <PageHeader title="Finance" subtitle="What came in, what went out, and the limits you set" />
      <Segmented
        label="Finance section"
        options={TABS}
        value={tab}
        onChange={(next) => setParams({ tab: next }, { replace: true })}
      />
      {tab === 'expenses' && <ExpensesTab />}
      {tab === 'income' && <IncomeTab />}
      {tab === 'budgets' && <BudgetsTab />}
      {tab === 'categories' && <CategoriesTab />}
    </>
  )
}
