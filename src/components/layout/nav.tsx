import { LayoutDashboard, Settings, type LucideIcon } from 'lucide-react'
import financeIcon from '@/assets/finance.png'
import investmentIcon from '@/assets/investment.png'
import lifeAspectsIcon from '@/assets/lifeaspects.png'
import reportsIcon from '@/assets/reports.png'
import savingsIcon from '@/assets/savings.png'
import targetsIcon from '@/assets/targets.png'
import ModuleIcon from '@/components/kit/ModuleIcon'

export interface NavItem {
  to: string
  label: string
  img?: string
  icon?: LucideIcon
}

export const DASHBOARD: NavItem = { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }
export const FINANCE: NavItem = { to: '/finance', label: 'Finance', img: financeIcon }
export const SAVINGS: NavItem = { to: '/savings', label: 'Savings', img: savingsIcon }
export const INVESTMENTS: NavItem = { to: '/investments', label: 'Investments', img: investmentIcon }
export const TARGETS: NavItem = { to: '/targets', label: 'Targets', img: targetsIcon }
export const LIFE_ASPECTS: NavItem = { to: '/life-areas', label: 'Life Aspects', img: lifeAspectsIcon }
export const REPORTS: NavItem = { to: '/reports', label: 'Reports', img: reportsIcon }
export const SETTINGS: NavItem = { to: '/settings', label: 'Settings', icon: Settings }

/** Pages without a place in the phone tab bar; the More page lists them. */
export const MORE_ITEMS = [TARGETS, INVESTMENTS, LIFE_ASPECTS, REPORTS, SETTINGS]

export function NavIcon({ item, className }: { item: NavItem; className?: string }) {
  const Icon = item.icon
  return (
    <ModuleIcon src={item.img} className={className}>
      {Icon && <Icon className="size-5" aria-hidden="true" />}
    </ModuleIcon>
  )
}
