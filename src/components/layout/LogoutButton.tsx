import { LogOut } from 'lucide-react'
import AppButton from '@/components/kit/AppButton'
import { useLogout } from '@/hooks/useAuth'

export default function LogoutButton() {
  const { mutate: logout, isPending } = useLogout()
  return (
    <AppButton variant="plain" disabled={isPending} onClick={() => logout()}>
      <LogOut className="size-5" aria-hidden="true" />
      Log out
    </AppButton>
  )
}
