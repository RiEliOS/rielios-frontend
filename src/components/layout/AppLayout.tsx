import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import RecordDialogs from '@/components/records/RecordDialogs'
import { useMe } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/auth.store'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import TabBar from './TabBar'

function applyTheme(theme: string | null | undefined) {
  const root = document.documentElement
  const resolved = theme ?? 'light'
  if (resolved === 'system') {
    root.classList.toggle('dark', window.matchMedia('(prefers-color-scheme: dark)').matches)
  } else {
    root.classList.toggle('dark', resolved === 'dark')
  }
}

export default function AppLayout() {
  const { data: me } = useMe()
  const { setAuth } = useAuthStore()

  useEffect(() => {
    if (me) setAuth(me)
  }, [me])

  useEffect(() => {
    applyTheme(me?.profile?.theme)
  }, [me?.profile?.theme])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-4 px-4 pt-5 pb-8 sm:gap-5 sm:px-6 sm:pt-6 sm:pb-10 lg:px-8 lg:pb-12">
          <Outlet />
        </main>
        <TabBar />
      </div>
      <RecordDialogs />
    </div>
  )
}
