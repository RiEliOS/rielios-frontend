import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuthStore } from '@/store/auth.store'
import { cn } from '@/lib/utils'

export function useDisplayName() {
  const user = useAuthStore((s) => s.user)
  return user?.profile?.fullName || user?.email || 'Your account'
}

export default function UserAvatar({ className }: { className?: string }) {
  const user = useAuthStore((s) => s.user)
  const name = useDisplayName()
  const initials = user?.profile?.fullName
    ? name.split(' ').filter(Boolean).map((word) => word[0]).join('').slice(0, 2)
    : name[0]
  return (
    <Avatar className={cn('size-9 text-[13px]', className)}>
      <AvatarImage src={user?.profile?.avatarUrl ?? undefined} alt="" className="object-cover" />
      <AvatarFallback className="bg-brand-soft font-semibold text-brand-text uppercase">{initials}</AvatarFallback>
    </Avatar>
  )
}
