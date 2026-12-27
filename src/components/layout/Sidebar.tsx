import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LogOut, PanelLeft } from 'lucide-react'
import Logo from '@/components/kit/Logo'
import { useLogout } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth.store'
import {
  DASHBOARD, FINANCE, INVESTMENTS, LIFE_ASPECTS, NavIcon, REPORTS, SAVINGS, SETTINGS, TARGETS,
} from './nav'
import UserAvatar, { useDisplayName } from './UserAvatar'

const GROUPS = [
  { items: [DASHBOARD] },
  { label: 'Money', items: [FINANCE, SAVINGS, INVESTMENTS] },
  { label: 'Life', items: [TARGETS, LIFE_ASPECTS] },
  { label: 'Overview', items: [REPORTS, SETTINGS] },
]

const COLLAPSED_KEY = 'rielios-sidebar-collapsed'
const ICON_BUTTON = 'grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink'

/** Desktop navigation. Phones and tablets use TabBar and the More page. */
export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')
  const email = useAuthStore((s) => s.user?.email)
  const name = useDisplayName()
  const { mutate: logout, isPending } = useLogout()

  function toggle() {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '0' : '1')
    setCollapsed(!collapsed)
  }

  return (
    <aside
      className={cn(
        'sticky top-3.5 my-3.5 ml-3.5 hidden h-[min(calc(100vh-28px),832px)] shrink-0 flex-col gap-3 self-start overflow-y-auto rounded-3xl border border-line bg-surface px-3 pt-4 pb-3 shadow-soft [scrollbar-width:none] lg:flex',
        collapsed ? 'w-[76px]' : 'w-64',
      )}
    >
      <div className={cn('flex items-center justify-between gap-2', collapsed ? 'flex-col' : 'pl-2')}>
        <Logo to="/dashboard" markOnly={collapsed} />
        <button
          type="button"
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          aria-expanded={!collapsed}
          onClick={toggle}
          className={ICON_BUTTON}
        >
          <PanelLeft className="size-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {GROUPS.map(({ label, items }) => (
          <div key={label ?? 'top'} className="flex flex-col gap-1">
            {label && (collapsed
              ? <div className="mx-2.5 my-[7px] border-t border-line" />
              : <p className="px-2 pt-3 pb-1 text-[13px] font-medium text-ink-3">{label}</p>
            )}
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[52px] items-center gap-3 rounded-2xl px-1.5',
                    isActive
                      ? 'bg-brand font-[650] text-on-brand'
                      : 'font-medium text-ink-2 hover:bg-sunk hover:text-ink',
                  )
                }
              >
                <NavIcon item={item} />
                {!collapsed && item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div
        className={cn(
          'mt-auto flex items-center gap-2.5 border-t border-line pt-2.5',
          collapsed ? 'flex-col' : 'pr-1 pl-1.5',
        )}
      >
        <UserAvatar />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{name}</p>
            <p className="truncate text-[13px] text-ink-3">{email}</p>
          </div>
        )}
        <button
          type="button"
          aria-label="Log out"
          title="Log out"
          disabled={isPending}
          onClick={() => logout()}
          className={ICON_BUTTON}
        >
          <LogOut className="size-5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}
