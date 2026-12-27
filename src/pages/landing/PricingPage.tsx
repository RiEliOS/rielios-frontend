import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Lede, PageTitle, Section, SectionTitle, Wrap } from '@/components/kit/Section'
import AppButton from '@/components/kit/AppButton'

const FEATURES = [
  'Income and expense tracking',
  'Budgets by category',
  'Unlimited savings',
  'Investment tracking',
  'Personal targets',
  'Life aspects',
  'Reports',
  'Secure account',
  'All future features included',
]

const QUESTIONS = [
  {
    q: 'Is RiEliOS really free?',
    a: 'Yes, completely. All features are available at no cost and we have no plans to charge for core functionality.',
  },
  {
    q: 'Will my data be private?',
    a: 'Absolutely. Your financial data is stored securely and is never sold or shared with third parties.',
  },
  {
    q: 'Can I export my data?',
    a: 'Data export is on our roadmap. Your data always belongs to you.',
  },
  {
    q: 'What happens if I delete my account?',
    a: 'All your data is permanently deleted from our servers. No backups are kept.',
  },
]

export default function PricingPage() {
  return (
    <>
      <Wrap className="grid items-center gap-x-20 gap-y-10 pt-16 pb-22 sm:grid-cols-2">
        <div className="flex flex-col gap-5">
          <PageTitle>One plan. Everything in it. Free.</PageTitle>
          <Lede>No credit card. No catch. No expiry.</Lede>
        </div>
        <div className="flex flex-col gap-6 rounded-3xl border border-line bg-surface px-7 py-8 shadow-pop">
          <p className="flex items-baseline gap-3">
            <span className="font-display text-[72px] leading-none font-[750] tracking-[-0.015em]">$0</span>
            <span className="text-ink-2">forever</span>
          </p>
          <ul className="flex flex-col gap-3">
            {FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <Check className="size-5 shrink-0 text-income" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <AppButton size="lg" className="w-full" asChild>
            <Link to="/register">Get started free</Link>
          </AppButton>
        </div>
      </Wrap>

      <Section tone="surface" className="flex flex-col gap-7">
        <SectionTitle>Questions people ask</SectionTitle>
        <ul>
          {QUESTIONS.map(({ q, a }) => (
            <li key={q} className="grid gap-x-15 gap-y-2 border-t border-line py-6 sm:grid-cols-2">
              <h3 className="text-lg leading-[1.35] font-semibold">{q}</h3>
              <p className="text-ink-2">{a}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
