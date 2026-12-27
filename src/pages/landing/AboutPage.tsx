import { Link } from 'react-router-dom'
import { Heart, Shield, Target, Zap } from 'lucide-react'
import { Lede, PageTitle, Section, SectionTitle, Wrap } from '@/components/kit/Section'
import AppButton from '@/components/kit/AppButton'
import Tile from '@/components/kit/Tile'

const FACTS = [
  { label: 'Modules built', value: '6' },
  { label: 'Free forever', value: '100%' },
  { label: 'Data ownership', value: 'Yours' },
]

const VALUES = [
  {
    icon: Heart,
    title: 'Built for real people',
    desc: 'Not for Wall Street, not for accountants. RiEliOS is designed for everyday people who want clarity over their money and life.',
  },
  {
    icon: Target,
    title: 'Goals come first',
    desc: 'Your finances should serve your goals, not the other way around. Every feature is built with your ambitions in mind.',
  },
  {
    icon: Shield,
    title: 'Private by design',
    desc: 'Your data belongs to you. We never sell your information and you stay in full control of it.',
  },
  {
    icon: Zap,
    title: 'Simple and fast',
    desc: 'We obsess over removing friction. Logging an expense should take seconds, not minutes.',
  },
]

export default function AboutPage() {
  return (
    <>
      <Wrap className="flex flex-col gap-4 pt-16 pb-12">
        <PageTitle>Money is a tool. The life you want is the point.</PageTitle>
        <Lede className="max-w-[640px]">
          RiEliOS was born from a simple frustration: personal finance apps track numbers, but they don’t help you
          build the life you actually want.
        </Lede>
      </Wrap>

      <Section tone="surface" className="grid gap-x-20 gap-y-10 sm:grid-cols-2">
        <div className="flex flex-col gap-5 text-[17px] leading-[1.6] text-ink-2">
          <SectionTitle className="text-ink">The story</SectionTitle>
          <p>
            Most finance apps treat money in isolation. They show you a balance, maybe a chart, and call it a day. But
            money is a tool, not a destination.
          </p>
          <p>
            RiEliOS connects your income, expenses, budgets, savings, investments and personal targets into a single
            picture. Instead of wondering where your money went, you can see where it is going, and why.
          </p>
        </div>
        <dl className="self-center">
          {FACTS.map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 border-t border-line py-[22px] first:border-t-0"
            >
              <dt className="text-[17px]">{label}</dt>
              <dd className="font-display text-[34px] font-bold tracking-[-0.015em] text-brand-text">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="border-t border-line">
        <Wrap className="flex flex-col gap-9 py-16 min-[820px]:py-24">
          <SectionTitle>What we believe in</SectionTitle>
          <div className="grid gap-x-20 gap-y-8 sm:grid-cols-2">
            {VALUES.map(({ icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <Tile icon={icon} />
                <div className="flex min-w-0 flex-col gap-1">
                  <h3 className="text-lg leading-[1.35] font-semibold">{title}</h3>
                  <p className="text-ink-2">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Wrap>
      </section>

      <Section tone="panel" className="flex flex-col items-start gap-6">
        <SectionTitle>Ready to get started?</SectionTitle>
        <Lede className="text-panel-ink">RiEliOS is free. No cards. No limits. Just you and your goals.</Lede>
        <AppButton size="lg" asChild>
          <Link to="/register">Create your account</Link>
        </AppButton>
      </Section>
    </>
  )
}
