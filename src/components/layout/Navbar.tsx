import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { LogOut, Plus, Search, Settings } from 'lucide-react'
import { MENU_CONTENT, MENU_ITEM } from '@/components/kit/ActionMenu'
import AppButton from '@/components/kit/AppButton'
import Logo from '@/components/kit/Logo'
import { useLogout } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/auth.store'
import { useRecordDialog } from '@/store/record-dialog.store'
import MonthPicker from './MonthPicker'
import SearchDialog from './SearchDialog'
import UserAvatar, { useDisplayName } from './UserAvatar'

/** Top bar: month, search and quick add on desktop; month, search and account on smaller screens. */
export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false)
  const openDialog = useRecordDialog((s) => s.openDialog)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-1 border-b border-line bg-surface py-2 pr-3 pl-4 sm:gap-2 sm:px-6 lg:top-3.5 lg:mx-auto lg:mt-3.5 lg:w-[calc(100%-64px)] lg:max-w-[1176px] lg:rounded-[20px] lg:border lg:p-2 lg:shadow-soft">
      <Logo to="/dashboard" markOnly="phone" className="lg:hidden" />

      <div className="sm:mx-auto lg:m-0 lg:border-r lg:border-line lg:pr-2">
        <MonthPicker />
      </div>

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="hidden min-h-[46px] min-w-0 flex-1 items-center gap-2.5 rounded-[13px] bg-ground px-3.5 text-left lg:flex"
      >
        <Search className="size-5 shrink-0" aria-hidden="true" />
        <span className="truncate">Search targets, savings and more</span>
        <kbd className="ml-auto font-site text-[13px] font-medium text-ink-3">⌘K</kbd>
      </button>
      <AppButton className="hidden min-h-[46px] rounded-[13px] lg:inline-flex" onClick={() => openDialog({ kind: 'expense' })}>
        <Plus className="size-5" aria-hidden="true" />
        Quick add
      </AppButton>

      <button
        type="button"
        aria-label="Search"
        onClick={() => setSearchOpen(true)}
        className="grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink lg:hidden"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
      <AccountMenu />

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}

function AccountMenu() {
  const navigate = useNavigate()
  const email = useAuthStore((s) => s.user?.email)
  const name = useDisplayName()
  const { mutate: logout } = useLogout()

  return (
    <DropdownMenuPrimitive.Root modal={false}>
      <DropdownMenuPrimitive.Trigger
        aria-label={`Account: ${name}`}
        className="grid size-11 shrink-0 place-items-center rounded-full lg:hidden"
      >
        <UserAvatar />
      </DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content align="end" sideOffset={4} className={`${MENU_CONTENT} max-w-[280px]`}>
          <div className="px-3 py-2">
            <p className="truncate font-semibold">{name}</p>
            <p className="truncate text-[13px] text-ink-2">{email}</p>
          </div>
          <DropdownMenuPrimitive.Item onSelect={() => navigate('/settings')} className={MENU_ITEM}>
            <Settings className="size-5" aria-hidden="true" />
            Settings
          </DropdownMenuPrimitive.Item>
          <DropdownMenuPrimitive.Item onSelect={() => logout()} className={MENU_ITEM}>
            <LogOut className="size-5" aria-hidden="true" />
            Log out
          </DropdownMenuPrimitive.Item>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  )
}
