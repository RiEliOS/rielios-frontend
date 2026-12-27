import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Card } from '@/components/kit/Card'
import PageHeader from '@/components/kit/PageHeader'
import LogoutButton from '@/components/layout/LogoutButton'
import { MORE_ITEMS, NavIcon } from '@/components/layout/nav'

/** The pages that don't fit in the phone tab bar. */
export default function MorePage() {
  return (
    <>
      <PageHeader title="More" subtitle="Everything else in RiEliOS" />
      <Card className="gap-0 p-2 sm:p-2">
        {MORE_ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex min-h-[60px] items-center gap-2.5 rounded-[9px] px-3 font-semibold hover:bg-sunk"
          >
            <NavIcon item={item} />
            <span className="flex-1">{item.label}</span>
            <ChevronRight className="size-5" aria-hidden="true" />
          </Link>
        ))}
      </Card>
      <LogoutButton />
    </>
  )
}
