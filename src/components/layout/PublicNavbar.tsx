import { Link, NavLink, useLocation } from 'react-router-dom'
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { Menu } from 'lucide-react'
import Logo from '@/components/kit/Logo'
import AppButton from '@/components/kit/AppButton'
import { Wrap } from '@/components/kit/Section'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/contact', label: 'Contact' },
]

const NAV_ITEM = 'inline-flex min-h-11 items-center rounded-[10px] px-3.5 transition-colors'
const NAV_ITEM_IDLE = 'font-medium text-ink-2 hover:bg-sunk hover:text-ink'

export default function PublicNavbar() {
  const { pathname } = useLocation()

  return (
    // The landing hero sits on the tinted panel, so the header band matches it there.
    <header className={cn('sticky top-0 z-50 pt-3.5', pathname === '/' && 'bg-panel')}>
      <Wrap>
        <div className="flex min-h-16 items-center gap-2 rounded-[20px] border border-line bg-surface pr-2.5 pl-4 shadow-header max-[359px]:pl-2.5">
          <Logo />

          <nav aria-label="Site" className="mx-auto hidden min-[820px]:flex">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(NAV_ITEM, isActive ? 'bg-brand-soft font-semibold text-brand-text' : NAV_ITEM_IDLE)
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <Link to="/login" className={cn(NAV_ITEM, NAV_ITEM_IDLE, 'ml-auto max-sm:hidden min-[820px]:ml-0')}>
            Log in
          </Link>
          <AppButton asChild className="max-sm:ml-auto">
            <Link to="/register">Get started</Link>
          </AppButton>

          <DropdownMenuPrimitive.Root modal={false}>
            <DropdownMenuPrimitive.Trigger
              aria-label="Menu"
              className="grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink min-[820px]:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </DropdownMenuPrimitive.Trigger>
            <DropdownMenuPrimitive.Content
              align="end"
              sideOffset={4}
              className="z-50 min-w-[200px] rounded-[14px] border border-line bg-surface p-1.5 shadow-pop min-[820px]:hidden"
            >
              {[...NAV_LINKS, { to: '/login', label: 'Log in' }].map(({ to, label }) => (
                <DropdownMenuPrimitive.Item key={to} asChild>
                  <Link
                    to={to}
                    aria-current={pathname === to ? 'page' : undefined}
                    className="flex min-h-11 items-center rounded-[9px] px-3 font-medium outline-none data-highlighted:bg-sunk"
                  >
                    {label}
                  </Link>
                </DropdownMenuPrimitive.Item>
              ))}
            </DropdownMenuPrimitive.Content>
          </DropdownMenuPrimitive.Root>
        </div>
      </Wrap>
    </header>
  )
}
