import {
  Briefcase, Car, GraduationCap, HeartPulse, House, Landmark, PiggyBank, Plug, ShoppingBag, Tag, Ticket,
  TrendingUp, Utensils, type LucideIcon,
} from 'lucide-react'
import type { Category } from '@/types/finance'

// Categories have no icon of their own, so one is picked from common words in the name.
const BY_NAME: [RegExp, LucideIcon][] = [
  [/hous|rent|home|mortgage/i, House],
  [/food|grocer|restaurant|dining|eat/i, Utensils],
  [/utilit|electric|water|internet|bill/i, Plug],
  [/transport|car\b|fuel|travel|taxi|bus/i, Car],
  [/entertain|fun|leisure|movie|subscription/i, Ticket],
  [/health|medic|fitness|gym/i, HeartPulse],
  [/school|educat|course|book/i, GraduationCap],
  [/shop|cloth/i, ShoppingBag],
  [/salary|wage|pay/i, Landmark],
  [/freelance|business|work|consult/i, Briefcase],
]

export function categoryIcon(category: Pick<Category, 'name' | 'type'> | undefined): LucideIcon {
  if (!category) return Tag
  const match = BY_NAME.find(([pattern]) => pattern.test(category.name))
  if (match) return match[1]
  return { income: Landmark, expense: Tag, saving: PiggyBank, investment: TrendingUp }[category.type]
}
