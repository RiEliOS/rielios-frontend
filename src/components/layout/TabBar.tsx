import { Link, useLocation } from 'react-router-dom'
import { Menu, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRecordDialog } from '@/store/record-dialog.store'
import { DASHBOARD, FINANCE, MORE_ITEMS, NavIcon, SAVINGS, type NavItem } from './nav'

const MORE: NavItem = { to: '/more', label: 'More', icon: Menu }

/** Bottom navigation on phones and tablets. */
export default function TabBar() {
  const { pathname } = useLocation()
  const openDialog = useRecordDialog((s) => s.openDialog)

  const isCurrent = (item: NavItem) =>
    pathname.startsWith(item.to) || (item === MORE && MORE_ITEMS.some((m) => pathname.startsWith(m.to)))

  const tab = (item: NavItem) => (
    <Link
      key={item.to}
      to={item.to}
      aria-current={isCurrent(item) ? 'page' : undefined}
      className={cn(
        'flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-[18px] text-xs leading-[1.2] tracking-[-0.01em]',
        isCurrent(item) ? 'bg-brand-soft font-[650] text-brand-text' : 'font-medium text-ink-2',
      )}
    >
      <NavIcon item={item} className="size-8 rounded-[10px] [&>img]:size-6" />
      {item.label}
    </Link>
  )

  return (
    <nav
      aria-label="Main"
      className="sticky bottom-2.5 z-10 mx-2.5 mb-2.5 grid grid-cols-5 gap-0.5 rounded-3xl border border-line bg-surface p-1.5 shadow-[0_10px_30px_rgb(17_27_58/0.16)] sm:bottom-3.5 sm:mx-auto sm:mb-3.5 sm:w-[440px] lg:hidden"
    >
      {tab(DASHBOARD)}
      {tab(FINANCE)}
      <button
        type="button"
        aria-label="Quick add"
        onClick={() => openDialog({ kind: 'expense' })}
        className="grid size-[54px] place-items-center place-self-center rounded-[18px] bg-brand text-on-brand hover:bg-brand-hover"
      >
        <Plus className="size-[26px]" aria-hidden="true" />
      </button>
      {tab(SAVINGS)}
      {tab(MORE)}
    </nav>
  )
}
